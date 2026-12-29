// ocr-layout.ts — deterministic OCR auto-layout orchestrator (pure TS, no deps).
//
// Two engines, one selector: coordinate-anchored rows (default) keeps the source
// drawing's geometry; the rank fallback (ocr-layout-rank.ts) preserves the legacy
// output when coordinates are degenerate. Both return the same `EngineResult`.
import {
  DEFAULT_SWIMLANE_DIMENSIONS,
  OCR_TOP_HEADER_MAX_SPREAD_Y,
  OCR_TOP_HEADER_MAX_START_Y,
} from './bpm-constants';
import { validateOcrResponse, deriveLabelFromId } from './ocr-validate';
import type { OcrRawNode, OcrRawEdge, OcrLayoutWarning } from './ocr-validate';
import { orderLanes } from './ocr-lane-geometry';
import { hasUsableGeometry, layoutCoordinateLanes } from './ocr-layout-rows';
import { layoutRankLanes } from './ocr-layout-rank';
import { resolveEdgeHandles } from './ocr-layout-edges';
import { estimateNodeBox } from './ocr-node-box';
import { deoverlapLane, MIN_NODE_CLEARANCE_X, MIN_NODE_CLEARANCE_Y } from './ocr-layout-deoverlap';
import type { EngineResult, PlacedNode } from './ocr-layout-types';

export type { OcrRawNode, OcrRawEdge, OcrLayoutWarning } from './ocr-validate';
export { deriveLabelFromId, validateOcrResponse } from './ocr-validate';

export interface OcrLayoutNode {
  id: string;
  type: string;
  label: string;
  position: { x: number; y: number };
  parentId?: string;
  width: number;
  height: number;
  department?: string;
  function?: string;
}

export interface OcrLayoutResult {
  nodes: OcrLayoutNode[];
  edges: OcrRawEdge[];
  warnings: OcrLayoutWarning[];
}

const GAP_X = DEFAULT_SWIMLANE_DIMENSIONS.gapX;
const TOP_OFFSET = 60;
const TOP_LEVEL_GAP = 80;
/** Source-space bucket sizes (0–1000) used to estimate no-swimlane column/row counts. */
const LOOSE_COL_BUCKET_X = 120;
const LOOSE_ROW_BUCKET_Y = 80;
const NON_FLOW_LEGEND_RE =
  /^(decision\s*point|cakupan\s*aset|output\s*utama|kontrol\s*penting|legenda|legend|keterangan)\b/i;

interface ResolvedDiagram {
  lanes: OcrRawNode[];
  childMap: Map<string, OcrRawNode[]>;
  /** Children that ended up inside a lane; the input to the geometry check. */
  laneChildren: OcrRawNode[];
  /** Every node after parent downgrades, lanes included. */
  allNodes: OcrRawNode[];
}

function getNodeCenterX(n: OcrRawNode): number {
  return n.position.x + (n.width ? n.width / 2 : 0);
}

/**
 * Normalize parents: drop unknown lane references, snap orphans whose x falls
 * nearest a lane column, order lanes left-to-right, then bucket children.
 */
function resolveDiagram(nodes: OcrRawNode[]): ResolvedDiagram {
  const swimlaneIdSet = new Set<string>(nodes.filter((n) => n.type === 'swimlane').map((n) => n.id));
  // Duplicate ids would corrupt every id-keyed map downstream (React Flow keys,
  // edge endpoints, the audit's id lookup), so only the first occurrence wins.
  const seenIds = new Set<string>();
  const downgraded: OcrRawNode[] = nodes
    .filter((n) => {
      if (seenIds.has(n.id)) return false;
      seenIds.add(n.id);
      return true;
    })
    .map((n) => (n.parentId && !swimlaneIdSet.has(n.parentId) ? { ...n, parentId: undefined } : { ...n }));

  const lanesRaw = downgraded.filter((n) => n.type === 'swimlane');
  const initialChildMap = new Map<string, OcrRawNode[]>(lanesRaw.map((lane) => [lane.id, []]));
  for (const n of downgraded) {
    if (n.type !== 'swimlane' && n.parentId) initialChildMap.get(n.parentId)?.push(n);
  }

  const lanes = orderLanes(lanesRaw, initialChildMap);
  const anyExplicitChildren = downgraded.some((n) => n.type !== 'swimlane' && n.parentId);

  // Determine if lanes form a top header row (e.g. swimlane cards across the top
  // where flow nodes sit physically below them, as in multi-column BPM diagrams).
  const minLaneY = lanes.length > 0 ? Math.min(...lanes.map((l) => l.position.y)) : 0;
  const maxLaneY = lanes.length > 0 ? Math.max(...lanes.map((l) => l.position.y)) : 0;
  const isTopHeaderLanes =
    lanes.length > 1 &&
    maxLaneY - minLaneY < OCR_TOP_HEADER_MAX_SPREAD_Y &&
    minLaneY < OCR_TOP_HEADER_MAX_START_Y;

  if (lanes.length > 0) {
    for (const n of downgraded) {
      if (n.type === 'swimlane' || n.parentId) continue;
      // A node that already named an unknown lane is left unparented on purpose.
      const rawParent = nodes.find((candidate) => candidate.id === n.id)?.parentId;
      if (rawParent) continue;
      // If there are explicit children OR the lanes are clearly top headers,
      // snap unparented process nodes to their corresponding column lane.
      const isBelowTopHeader = isTopHeaderLanes && n.position.y >= minLaneY;
      if (!anyExplicitChildren && !isBelowTopHeader) continue;

      // Snap to closest lane by horizontal center (or x origin if width missing)
      const firstLane = lanes[0];
      if (!firstLane) continue;

      const nodeCenterX = getNodeCenterX(n);
      let closest = firstLane.id;
      const firstLaneCenterX = getNodeCenterX(firstLane);
      let minDistance = Math.abs(nodeCenterX - firstLaneCenterX);
      for (let i = 1; i < lanes.length; i += 1) {
        const lane = lanes[i];
        if (!lane) continue;
        const laneCenterX = getNodeCenterX(lane);
        const distance = Math.abs(nodeCenterX - laneCenterX);
        if (distance < minDistance) {
          minDistance = distance;
          closest = lane.id;
        }
      }
      n.parentId = closest;
    }
  }

  const childMap = new Map<string, OcrRawNode[]>(lanes.map((lane) => [lane.id, []]));
  for (const n of downgraded) {
    if (n.type !== 'swimlane' && n.parentId) childMap.get(n.parentId)?.push(n);
  }

  return {
    lanes,
    childMap,
    laneChildren: downgraded.filter((n) => n.type !== 'swimlane' && n.parentId),
    allNodes: downgraded,
  };
}

function toLayoutNode(node: PlacedNode): OcrLayoutNode {
  const { x, y, ...rest } = node;
  return { ...rest, position: { x, y } };
}

export function layoutOcrDiagram(raw: { nodes: OcrRawNode[]; edges: OcrRawEdge[] }): OcrLayoutResult {
  const warnings = validateOcrResponse(raw);
  const idSet = new Set<string>(raw.nodes.map((n) => n.id));
  const edges = raw.edges.filter((e) => idSet.has(e.source) && idSet.has(e.target));
  const connectedIds = new Set<string>();
  for (const e of edges) {
    connectedIds.add(e.source);
    connectedIds.add(e.target);
  }
  const filteredNodes = raw.nodes.filter(
    (n) => n.type === 'swimlane' || connectedIds.has(n.id) || !NON_FLOW_LEGEND_RE.test(n.label.trim()),
  );
  const { lanes, childMap, laneChildren, allNodes } = resolveDiagram(filteredNodes);

  const engineName = hasUsableGeometry(laneChildren) ? 'coordinate' : 'rank';
  const isDev = (import.meta as ImportMeta & { env?: { DEV?: boolean } }).env?.DEV;
  if (isDev) {
    console.debug('[OCR Layout]', { engine: engineName, nodes: filteredNodes.length, edges: edges.length });
  }
  const engine: EngineResult =
    engineName === 'coordinate'
      ? layoutCoordinateLanes(laneChildren, lanes.map((lane) => lane.id))
      : layoutRankLanes(lanes, childMap, edges);

  // Shapes without a swimlane keep the drawing's own arrangement (a flow chart
  // plus a sign-off table is a common single-column BPM sheet). They form one
  // block; the block that sits higher in the source stays on top.
  const laneHeight = Math.max(0, ...engine.lanes.map((lane) => lane.height));
  const laneIds = new Set(engine.lanes.map((lane) => lane.laneId));
  const topLevel = allNodes
    .filter((n) => n.type !== 'swimlane' && !laneIds.has(n.parentId ?? ''))
    .sort((a, b) => a.position.y - b.position.y || a.position.x - b.position.x);
  const looseSourceMinX = topLevel.length > 0 ? Math.min(...topLevel.map((node) => node.position.x)) : 0;
  const looseSourceMinY = topLevel.length > 0 ? Math.min(...topLevel.map((node) => node.position.y)) : 0;
  // Source coordinates arrive normalized (0–1000), while rendered boxes are in
  // pixels. Scale the loose block proportionally from node box dimensions so
  // multi-column, no-swimlane flowcharts keep their column/row geometry before
  // the deterministic clearance sweep runs.
  const looseBoxes = topLevel.map((node) => estimateNodeBox(node.type, node.label));
  const avgLooseW =
    looseBoxes.length > 0 ? looseBoxes.reduce((sum, b) => sum + b.width, 0) / looseBoxes.length : 0;
  const avgLooseH =
    looseBoxes.length > 0 ? looseBoxes.reduce((sum, b) => sum + b.height, 0) / looseBoxes.length : 0;
  const looseSpanX =
    topLevel.length > 1 ? Math.max(...topLevel.map((node) => node.position.x)) - looseSourceMinX : 0;
  const looseSpanY =
    topLevel.length > 1 ? Math.max(...topLevel.map((node) => node.position.y)) - looseSourceMinY : 0;

  // Estimate column/row count from distinct source buckets in 0–1000 space.
  const estCols = Math.max(1, new Set(topLevel.map((node) => Math.round(node.position.x / LOOSE_COL_BUCKET_X))).size);
  const estRows = Math.max(1, new Set(topLevel.map((node) => Math.round(node.position.y / LOOSE_ROW_BUCKET_Y))).size);
  const targetWidth = estCols > 1 ? (estCols - 1) * (avgLooseW + MIN_NODE_CLEARANCE_X) : 0;
  const targetHeight = estRows > 1 ? (estRows - 1) * (avgLooseH + MIN_NODE_CLEARANCE_Y) : 0;
  // Scale vertically just enough to avoid stacking collisions, and keep horizontal
  // spread at least proportional to the source aspect ratio so tall activity cards
  // do not turn a ~1:1 flowchart into a skinny vertical strip.
  const looseScaleX = looseSpanX > 0 ? Math.max(1, targetWidth / looseSpanX) : 1;
  const looseScaleY = looseSpanY > 0 ? Math.max(1, targetHeight / looseSpanY) : 1;
  const looseScale = Math.max(looseScaleX, looseScaleY);
  const sourceAspect = looseSpanX > 0 && looseSpanY > 0 ? looseSpanX / looseSpanY : 1;
  const finalScaleY = looseScale;
  const finalScaleX = Math.max(looseScale, looseSpanY > 0 ? (targetHeight * sourceAspect) / Math.max(1, looseSpanX) : looseScale);

  const loose = deoverlapLane(
    topLevel.map((node, idx) => {
      const box = looseBoxes[idx] ?? estimateNodeBox(node.type, node.label);
      return {
        id: node.id,
        node,
        x: Math.round((node.position.x - looseSourceMinX) * finalScaleX),
        y: Math.round((node.position.y - looseSourceMinY) * finalScaleY),
        width: box.width,
        height: box.height,
      };
    }),
  ).boxes;
  const looseHeight = loose.reduce((max, box) => Math.max(max, box.y + box.height), 0);
  const laneSourceY = lanes.length > 0 ? Math.min(...lanes.map((lane) => lane.position.y)) : Number.POSITIVE_INFINITY;
  const looseFirst = loose.length > 0 && looseSourceMinY < laneSourceY;

  const laneOriginY = looseFirst ? TOP_OFFSET + looseHeight + TOP_LEVEL_GAP : TOP_OFFSET;
  const lanePos = new Map<string, { x: number; y: number; width: number; height: number }>();
  let cursorX = 0;
  for (const lane of engine.lanes) {
    lanePos.set(lane.laneId, { x: cursorX, y: laneOriginY, width: lane.width, height: lane.height });
    cursorX += lane.width + GAP_X;
  }

  const nodesOut: OcrLayoutNode[] = [];
  for (const lane of lanes) {
    const placement = engine.lanes.find((candidate) => candidate.laneId === lane.id);
    const pos = lanePos.get(lane.id);
    if (!placement || !pos) continue;
    const department = lane.department?.trim() || lane.label?.trim() || deriveLabelFromId(lane.id);
    nodesOut.push({
      id: lane.id,
      type: lane.type,
      label: lane.label?.trim() || department,
      position: { x: pos.x, y: pos.y },
      parentId: undefined,
      width: placement.width,
      height: placement.height,
      department,
      function: lane.function?.trim() || '',
    });
    nodesOut.push(...placement.nodes.map(toLayoutNode));
  }

  const looseOriginY = looseFirst ? TOP_OFFSET : TOP_OFFSET + laneHeight + TOP_LEVEL_GAP;
  for (const box of loose) {
    nodesOut.push({
      id: box.node.id,
      type: box.node.type,
      label: box.node.label,
      position: { x: box.x, y: box.y + looseOriginY },
      parentId: undefined,
      width: box.width,
      height: box.height,
      department: box.node.department,
      function: box.node.function,
    });
  }

  const centers = new Map<string, { x: number; y: number; parentId?: string }>();
  for (const node of nodesOut) {
    const parent = node.parentId ? lanePos.get(node.parentId) : undefined;
    centers.set(node.id, {
      x: (parent?.x ?? 0) + node.position.x + node.width / 2,
      y: (parent?.y ?? 0) + node.position.y + node.height / 2,
      parentId: node.parentId,
    });
  }

  return { nodes: nodesOut, edges: resolveEdgeHandles(edges, centers), warnings };
}
