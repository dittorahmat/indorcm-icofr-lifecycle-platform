import { describe, it, expect, vi } from 'vitest';
import type {
  ESignatureConfigInput,
  ESignatureConfigView,
  SignatureRequestView,
  SignedDocumentSnapshotMeta,
} from '../../../../shared/types/esignature';
import { maskNik } from '../crypto';
import {
  BsreESignatureProvider,
  createESignatureProvider,
  MockESignatureProvider,
  NoneESignatureProvider,
} from '../provider';
import {
  ESignatureService,
  type ESignatureAuditEvent,
  type ESignatureRepository,
  type StoredSnapshotRecord,
} from '../service';

function createInMemoryRepo(): ESignatureRepository & { audits: ESignatureAuditEvent[]; snapshots: StoredSnapshotRecord[] } {
  let config: ESignatureConfigView = {
    provider: 'none',
    baseUrl: null,
    hasCredentials: false,
    visualMode: 'visible',
  };
  let rawCredentials: string | null = null;
  const requests = new Map<string, SignatureRequestView>();
  const snapshots: StoredSnapshotRecord[] = [];
  const audits: ESignatureAuditEvent[] = [];

  return {
    audits,
    snapshots,
    async getConfig() {
      return { ...config };
    },
    async getRawCredentials() {
      return rawCredentials;
    },
    async saveConfig(_orgId: string, input: ESignatureConfigInput) {
      if (input.credentials !== undefined) rawCredentials = input.credentials ?? null;
      config = {
        provider: input.provider,
        baseUrl: input.baseUrl ?? null,
        hasCredentials: Boolean(rawCredentials),
        visualMode: input.visualMode,
        updatedAt: new Date().toISOString(),
      };
      return { ...config };
    },
    async createRequest(input) {
      const id = `req-${requests.size + 1}`;
      const now = new Date().toISOString();
      const view: SignatureRequestView = {
        id,
        sourceDocType: input.sourceDocType,
        sourceDocId: input.sourceDocId,
        provider: input.provider,
        visualMode: input.visualMode,
        status: 'pending',
        currentStepIndex: 0,
        steps: input.signers.map((s, idx) => ({
          id: `${id}-step-${idx}`,
          stepIndex: idx,
          signerUserId: s.userId,
          signerRole: s.role,
          status: 'pending',
          providerRefId: null,
          failureReason: null,
          signedAt: null,
        })),
        snapshots: [],
        createdAt: now,
        updatedAt: now,
      };
      requests.set(id, view);
      return structuredClone(view);
    },
    async getRequest(_orgId, requestId) {
      const r = requests.get(requestId);
      return r ? structuredClone(r) : null;
    },
    async saveSnapshot(_orgId, requestId, bytes, sha256, stepIndex) {
      const req = requests.get(requestId)!;
      const version = req.snapshots.length + 1;
      const meta: SignedDocumentSnapshotMeta = {
        id: `${requestId}-snap-${version}`,
        requestId,
        version,
        sha256,
        byteSize: bytes.byteLength,
        mimeType: 'application/pdf',
        stepIndex,
        createdAt: new Date().toISOString(),
      };
      req.snapshots.push(meta);
      snapshots.push({ meta, bytes: new Uint8Array(bytes) });
      return meta;
    },
    async getSnapshot(_orgId, requestId, version) {
      return snapshots.find((s) => s.meta.requestId === requestId && s.meta.version === version) ?? null;
    },
    async getLatestSnapshot(_orgId, requestId) {
      const matching = snapshots.filter((s) => s.meta.requestId === requestId);
      return matching.at(-1) ?? null;
    },
    async markStepSigned(_orgId, requestId, stepIndex, providerRefId) {
      const req = requests.get(requestId)!;
      const step = req.steps[stepIndex];
      step.status = 'signed';
      step.providerRefId = providerRefId;
      step.failureReason = null;
      step.signedAt = new Date().toISOString();
      if (stepIndex + 1 >= req.steps.length) {
        req.status = 'completed';
      } else {
        req.currentStepIndex = stepIndex + 1;
        req.status = 'pending';
      }
      req.updatedAt = new Date().toISOString();
      return structuredClone(req);
    },
    async markStepFailed(_orgId, requestId, stepIndex, reason) {
      const req = requests.get(requestId)!;
      const step = req.steps[stepIndex];
      step.status = 'failed';
      step.failureReason = reason;
      req.status = 'failed';
      req.updatedAt = new Date().toISOString();
      return structuredClone(req);
    },
    async recordAudit(event) {
      audits.push(event);
    },
  };
}

describe('ESignatureService & Providers', () => {
  it('masks Indonesian NIK preserving only first and last 4 digits', () => {
    expect(maskNik('3175012345670001')).toBe('3175********0001');
    expect(maskNik('12345')).toBe('****');
  });

  it('creates MockESignatureProvider for mock mode and emits mock- providerRefId', async () => {
    const provider = createESignatureProvider({ provider: 'mock' });
    expect(provider).toBeInstanceOf(MockESignatureProvider);
    const input = new Uint8Array([7, 8, 9]);
    const result = await provider.sign({
      pdfBytes: input,
      nik: '3175012345670001',
      passphrase: 'demo-passphrase',
      visualMode: 'visible',
    });
    expect(result.signedPdfBytes).toEqual(input);
    expect(result.providerRefId).toMatch(/^mock-\d+$/);
  });

  it('defaults to none mode and completes internal approval without modifying bytes', async () => {
    const repo = createInMemoryRepo();
    const service = new ESignatureService(repo, () => new NoneESignatureProvider());

    const cfg = await service.getConfig('org-1');
    expect(cfg.provider).toBe('none');

    const pdf = new Uint8Array([1, 2, 3, 4]);
    const req = await service.createRequestWithInitialSnapshot({
      organizationId: 'org-1',
      actorUserId: 'u-1',
      sourceDocType: 'dod_lampiran_10',
      sourceDocId: 'dod-1',
      signers: [{ userId: 'u-1', role: 'Preparer' }],
      pdfBytes: pdf,
    });

    const signed = await service.signActiveStep({
      organizationId: 'org-1',
      requestId: req.id,
      actorUserId: 'u-1',
      nik: '3175012345670001',
      passphrase: '',
    });

    expect(signed.status).toBe('completed');
    expect(signed.snapshots).toHaveLength(2);
    expect(signed.steps[0].providerRefId).toMatch(/^internal-/);
  });

  it('performs incremental serial signing across multiple signers', async () => {
    const repo = createInMemoryRepo();
    let callCount = 0;
    const service = new ESignatureService(repo, () => ({
      type: 'bsre',
      async sign(input) {
        callCount += 1;
        const next = new Uint8Array(input.pdfBytes.length + 1);
        next.set(input.pdfBytes);
        next[next.length - 1] = callCount;
        return { signedPdfBytes: next, providerRefId: `bsre-ref-${callCount}` };
      },
    }));

    await service.updateConfig('org-1', 'admin-1', {
      provider: 'bsre',
      baseUrl: 'https://besign.example.go.id',
      credentials: 'secret-token',
      visualMode: 'visible',
    });

    const req = await service.createRequestWithInitialSnapshot({
      organizationId: 'org-1',
      actorUserId: 'u-1',
      sourceDocType: 'dod_lampiran_10',
      sourceDocId: 'dod-2',
      signers: [
        { userId: 'u-1', role: 'Preparer' },
        { userId: 'u-2', role: 'Approver' },
      ],
      pdfBytes: new Uint8Array([10, 20]),
    });

    const afterFirst = await service.signActiveStep({
      organizationId: 'org-1',
      requestId: req.id,
      actorUserId: 'u-1',
      nik: '3175012345670001',
      passphrase: 'super-secret-passphrase',
    });
    expect(afterFirst.status).toBe('pending');
    expect(afterFirst.currentStepIndex).toBe(1);
    expect(afterFirst.snapshots).toHaveLength(2);

    const afterSecond = await service.signActiveStep({
      organizationId: 'org-1',
      requestId: req.id,
      actorUserId: 'u-2',
      nik: '3175012345670002',
      passphrase: 'another-secret-passphrase',
    });
    expect(afterSecond.status).toBe('completed');
    expect(afterSecond.snapshots).toHaveLength(3);
    expect(afterSecond.snapshots[0].sha256).not.toBe(afterSecond.snapshots[1].sha256);
    expect(afterSecond.snapshots[1].sha256).not.toBe(afterSecond.snapshots[2].sha256);
  });

  it('keeps prior snapshot intact on failure, redacts passphrase, and allows retry', async () => {
    const repo = createInMemoryRepo();
    let shouldFail = true;
    const mockFetch = vi.fn(async () => {
      if (shouldFail) {
        return new Response('Invalid passphrase: my-secret-passphrase', { status: 401 });
      }
      return new Response(new Uint8Array([9, 9, 9]), {
        status: 200,
        headers: { id_dokumen: 'bsre-ok-1' },
      });
    });

    const service = new ESignatureService(
      repo,
      () => new BsreESignatureProvider('https://besign.example.go.id', 'basic-auth', mockFetch as typeof fetch)
    );

    await service.updateConfig('org-1', 'admin-1', {
      provider: 'bsre',
      baseUrl: 'https://besign.example.go.id',
      credentials: 'basic-auth',
      visualMode: 'visible',
    });

    const req = await service.createRequestWithInitialSnapshot({
      organizationId: 'org-1',
      actorUserId: 'u-1',
      sourceDocType: 'dod_lampiran_10',
      sourceDocId: 'dod-3',
      signers: [{ userId: 'u-1', role: 'Preparer' }],
      pdfBytes: new Uint8Array([1, 2, 3]),
    });

    await expect(
      service.signActiveStep({
        organizationId: 'org-1',
        requestId: req.id,
        actorUserId: 'u-1',
        nik: '3175012345670001',
        passphrase: 'my-secret-passphrase',
      })
    ).rejects.toThrow(/redacted|BSrE signing failed/);

    const afterFailure = await repo.getRequest('org-1', req.id);
    expect(afterFailure?.snapshots).toHaveLength(1);
    expect(afterFailure?.currentStepIndex).toBe(0);
    expect(JSON.stringify(repo.audits)).not.toContain('my-secret-passphrase');
    expect(JSON.stringify(afterFailure)).not.toContain('my-secret-passphrase');

    // Retry succeeds cleanly
    shouldFail = false;
    const afterRetry = await service.signActiveStep({
      organizationId: 'org-1',
      requestId: req.id,
      actorUserId: 'u-1',
      nik: '3175012345670001',
      passphrase: 'my-secret-passphrase',
    });
    expect(afterRetry.status).toBe('completed');
    expect(afterRetry.snapshots).toHaveLength(2);
    expect(afterRetry.steps[0].providerRefId).toBe('bsre-ok-1');
  });
});
