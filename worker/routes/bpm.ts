import { Hono } from "hono";
import type { HonoEnv } from '../app';
import { ok, bad, notFound, AppError } from '../lib/utils';
import { getDb } from '../db';
import { BpmService } from "../services/bpm-service";
import * as diagramStore from "../services/bpm/bpm-diagrams";
import { runWorkflowTransition } from "../services/workflow/workflow-drizzle-adapter";
import { rbac } from "../lib/guard";
import type { WorkflowAction } from "@shared/types";
import { AIService } from "../services/ai-service";
import {
  BPM_OCR_AI_FAILED,
  BPM_OCR_RESPONSE_SCHEMA,
  buildOcrPrompt,
  parseOcrResponse,
} from "../services/bpm/bpm-ocr";
import { getStorageBucket } from "../lib/storage";
import {
  MAX_OVERLAY_IMAGE_BYTES,
  OVERLAY_IMAGE_ERRORS,
  resolveOverlayImageExtension,
} from "@shared/bpm-overlay";

const bpm = new Hono<HonoEnv>();

// --- BPM Diagram Routes ---

bpm.get('/bpm-diagrams', async (c) => {
  const db = getDb(c.env.DATABASE_URL);
  const orgId = c.get('organizationId')!;
  const year = c.req.query('year');

  const items = await diagramStore.getAllDiagrams(db, orgId, year ? parseInt(year) : undefined);
  return ok(c, { items });
});

// Maintenance: strips the legacy `Flow: ` prefix from every diagram name in the
// tenant. POST — not ALL — because it writes, Admin-gated because it rewrites the
// whole tenant's diagrams, and it requires a real org context instead of silently
// falling back to a default tenant.
bpm.post('/bpm-diagrams/cleanup-flow-prefix', rbac(['Admin']), async (c) => {
  const db = getDb(c.env.DATABASE_URL);
  const orgId = c.get('organizationId');
  if (!orgId) return bad(c, 'ORG_CONTEXT_REQUIRED', 400, 'Missing organization context');
  const result = await diagramStore.cleanupFlowPrefixes(db, orgId);
  return ok(c, result);
});

// Upload As-Is Overlay Canvas reference image to R2 (Worker) or local disk (on-prem)
bpm.post('/bpm-diagrams/overlay-image', rbac(['Line 1', 'Admin']), async (c) => {
  const orgId = c.get('organizationId');
  if (!orgId) return bad(c, 'ORG_CONTEXT_REQUIRED', 400, 'Missing organization context');

  const formData = await c.req.formData();
  const file = formData.get('file');
  if (!file || typeof file === 'string') {
    return bad(c, OVERLAY_IMAGE_ERRORS.REQUIRED, 400, 'Image file is required');
  }

  const ext = resolveOverlayImageExtension(file.type, file.name);
  if (!ext) {
    return bad(c, OVERLAY_IMAGE_ERRORS.INVALID_TYPE, 400, 'Only PNG, JPG, and WebP images are supported');
  }
  if (file.size > MAX_OVERLAY_IMAGE_BYTES) {
    return bad(c, OVERLAY_IMAGE_ERRORS.TOO_LARGE, 400, 'Image exceeds 10 MB limit');
  }

  const contentType = ext === 'png' ? 'image/png' : ext === 'webp' ? 'image/webp' : 'image/jpeg';
  const key = `bpm-overlay/${orgId}/${crypto.randomUUID()}.${ext}`;
  const buffer = await file.arrayBuffer();
  const bucket = getStorageBucket(c);
  await bucket.put(key, buffer, { httpMetadata: { contentType } });

  return ok(c, {
    key,
    url: `/api/bpm-diagrams/overlay-image?key=${encodeURIComponent(key)}`,
    contentType,
    size: file.size,
  });
});

// Serve As-Is Overlay Canvas reference image scoped to the caller's organization
bpm.get('/bpm-diagrams/overlay-image', async (c) => {
  const orgId = c.get('organizationId');
  if (!orgId) return bad(c, 'ORG_CONTEXT_REQUIRED', 400, 'Missing organization context');

  const key = c.req.query('key');
  const expectedPrefix = `bpm-overlay/${orgId}/`;
  if (!key || !key.startsWith(expectedPrefix) || key.includes('..')) {
    return bad(c, OVERLAY_IMAGE_ERRORS.INVALID_KEY, 400, 'Invalid image key');
  }

  const bucket = getStorageBucket(c);
  const obj = await bucket.get(key);
  if (!obj) return notFound(c, OVERLAY_IMAGE_ERRORS.NOT_FOUND);

  const headers = new Headers();
  obj.writeHttpMetadata(headers);
  headers.set('Cache-Control', 'private, max-age=3600');
  return new Response(obj.body, { status: 200, headers });
});

bpm.get('/bpm-diagrams/:id', async (c) => {
  const db = getDb(c.env.DATABASE_URL);
  const id = c.req.param('id');
  const orgId = c.get('organizationId')!;
  const noGL = c.req.query('noGL');
  
  const diagram = await diagramStore.getDiagramById(diagramStore.makeDiagramContext(db), orgId, id!, noGL);
  if (!diagram) return notFound(c);
  
  return ok(c, diagram);
});

bpm.post('/bpm-diagrams', rbac(['Line 1', 'Admin']), async (c) => {
  const db = getDb(c.env.DATABASE_URL);
  const body = await c.req.json<any>();
  const newItem = await diagramStore.createDiagram(diagramStore.makeDiagramContext(db), c.get('organizationId')!, c.get('userId')!, body);
  return ok(c, newItem);
});

bpm.put('/bpm-diagrams/:id', rbac(['Line 1', 'Admin']), async (c) => {
  const db = getDb(c.env.DATABASE_URL);
  const id = c.req.param('id');
  const body = await c.req.json<any>();

  const result = await diagramStore.withDiagramTx(db, (ctx) => diagramStore.updateDiagram(ctx, c.get('organizationId')!, c.get('userId')!, id!, body));
  if (!result) return notFound(c, 'Diagram not found');
  return ok(c, result);
});

bpm.delete('/bpm-diagrams/:id', rbac(['Line 1', 'Admin']), async (c) => {
  const db = getDb(c.env.DATABASE_URL);
  const id = c.req.param('id');
  const orgId = c.get('organizationId')!;
  const result = await diagramStore.withDiagramTx(db, async (ctx) => { await diagramStore.cascadeDeleteDiagram(ctx, orgId, id!); return { success: true }; });
  return ok(c, result);
});

bpm.get('/bpm-diagrams/by-control/:controlId', async (c) => {
  const db = getDb(c.env.DATABASE_URL);
  const controlId = c.req.param('controlId');
  const orgId = c.get('organizationId')!;

  const result = await diagramStore.getDiagramByControlId(db, orgId, controlId);
  if (!result) return notFound(c, 'Diagram not found for this control');
  
  return ok(c, result);
});

bpm.get('/bpm-diagrams/by-gl/:noGL', async (c) => {
  const db = getDb(c.env.DATABASE_URL);
  const noGL = c.req.param('noGL');
  const subProcessName = c.req.query('subProcess');
  const orgId = c.get('organizationId')!;

  const diagram = await diagramStore.getDiagramByGL(diagramStore.makeDiagramContext(db), orgId, noGL, subProcessName);
  if (!diagram) return notFound(c, 'Diagram not found');

  return ok(c, diagram);
});

bpm.post('/bpm-diagrams/ocr', rbac(['Line 1', 'Admin']), async (c) => {
  const apiKey = c.env.GEMINI_API_KEY;
  if (!apiKey || apiKey === 'YOUR_GEMINI_API_KEY_HERE') {
    return bad(c, 'AI API Key is not configured.');
  }

  const body = await c.req.json<{ image: string }>();
  if (!body.image) {
    return bad(c, 'Image data is required');
  }

  const aiService = new AIService({
    provider: c.env.AI_PROVIDER === 'openai-compatible' ? 'openai-compatible' : 'gemini',
    apiKey: apiKey,
    baseUrl: c.env.AI_BASE_URL,
    embeddingModel: c.env.AI_EMBEDDING_MODEL,
    chatModel: c.env.AI_OCR_MODEL || c.env.AI_CHAT_MODEL,
  });

  const { systemInstruction, messages, temperature } = buildOcrPrompt({ image: body.image });

  try {
    const result = await aiService.generateChatResponse({
      systemInstruction,
      messages,
      temperature,
      responseSchema: BPM_OCR_RESPONSE_SCHEMA,
    });

    return ok(c, parseOcrResponse(result.content ?? ""));
  } catch (err) {
    if (err instanceof AppError) {
      return bad(c, err.code, err.status, err.message);
    }
    const message = err instanceof Error ? err.message : String(err);
    console.error("[BPM OCR API] Error:", message);
    return bad(c, BPM_OCR_AI_FAILED, 500, message);
  }
});

// --- BPM Process Routes ---

bpm.get('/bpm-processes', async (c) => {
  const db = getDb(c.env.DATABASE_URL);
  const bpmService = new BpmService(db);
  const orgId = c.get('organizationId')!;
  const yearStr = c.req.query('year');
  const idStr = c.req.query('id');
  
  if (!yearStr && !idStr) {
    return c.json({ success: false, error: 'Year parameter is required' }, 400);
  }

  const items = await bpmService.getAllProcesses(
    orgId, 
    c.req.query('noGL'), 
    idStr,
    yearStr ? parseInt(yearStr) : undefined
  );
  return ok(c, { items });
});

bpm.get('/bpm-processes/:id/controls', async (c) => {
  const db = getDb(c.env.DATABASE_URL);
  const bpmService = new BpmService(db);
  const id = c.req.param('id');
  const orgId = c.get('organizationId')!;

  const items = await bpmService.getControlsByProcess(orgId, id!);
  return ok(c, { items });
});

bpm.get('/bpm-processes/:id/next-sequences', async (c) => {
  const db = getDb(c.env.DATABASE_URL);
  const bpmService = new BpmService(db);
  const id = c.req.param('id');
  const orgId = c.get('organizationId')!;

  const result = await bpmService.getNextSequences(orgId, id!);
  return ok(c, result);
});

bpm.post('/bpm-processes', rbac(['Line 1', 'Admin']), async (c) => {
  const db = getDb(c.env.DATABASE_URL);
  const bpmService = new BpmService(db);
  const body = await c.req.json();
  const newItem = await bpmService.createProcess(c.get('organizationId')!, c.get('userId')!, body);
  return ok(c, newItem);
});

bpm.post('/bpm-processes/batch-reorganize', rbac(['Line 1', 'Admin']), async (c) => {
  const db = getDb(c.env.DATABASE_URL);
  const bpmService = new BpmService(db);
  const body = await c.req.json();

  const result = await bpmService.batchReorganizeProcesses(
    c.get('organizationId')!,
    c.get('userId')!,
    body
  );
  return ok(c, result);
});

bpm.patch('/bpm-processes/:id', rbac(['Line 1', 'Admin']), async (c) => {
  const db = getDb(c.env.DATABASE_URL);
  const bpmService = new BpmService(db);
  const id = c.req.param('id');
  const body = await c.req.json();

  const result = await bpmService.updateProcess(c.get('organizationId')!, id!, body);
  return ok(c, result);
});

// The workflow module enforces which action a role may take (runWorkflowTransition
// gets the caller's role); this guard only has to admit the roles an action can
// belong to, so a transition is never blocked by a route-level list. Same union
// `remediation` uses on its workflow endpoint.
bpm.post('/bpm-processes/:id/workflow', rbac(['Line 1', 'Line 2', 'Admin']), async (c) => {
  const db = getDb(c.env.DATABASE_URL);
  const id = c.req.param('id');
  const body = await c.req.json<{ action: WorkflowAction; note?: string; assigneeId?: string }>();

  const result = await runWorkflowTransition(db, c.env, {
    entityType: 'BPM',
    entityId: id,
    organizationId: c.get('organizationId'),
    userId: c.get('userId'),
    role: c.get('userRole'),
    action: body.action,
    note: body.note,
    assigneeId: body.assigneeId,
  });
  return ok(c, result);
});

bpm.get('/bpm-processes/:id/delete-impact', rbac(['Line 1', 'Admin']), async (c) => {
  const orgId = c.get('organizationId');
  const id = c.req.param('id');
  if (!orgId || !id) {
    return bad(c, 'BPM_DELETE_IMPACT_INVALID', 400);
  }
  const db = getDb(c.env.DATABASE_URL);
  const bpmService = new BpmService(db);
  const result = await bpmService.getDeleteImpact(orgId, id);
  return ok(c, result);
});

bpm.delete('/bpm-processes/:id', rbac(['Line 1', 'Admin']), async (c) => {
  const db = getDb(c.env.DATABASE_URL);
  const bpmService = new BpmService(db);
  const id = c.req.param('id');
  const result = await bpmService.deleteProcess(c.get('organizationId')!, id!);
  return ok(c, result);
});

bpm.get('/legacy/bpm-summary', async (c) => {
  const db = getDb(c.env.DATABASE_URL);
  const orgId = c.get('organizationId')!;
  const items = await diagramStore.getAllDiagrams(db, orgId);
  return ok(c, { items });
});

export default bpm;
