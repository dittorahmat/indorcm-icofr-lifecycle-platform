import {
  calculateScopingCompliance,
  deriveMateriality,
  getRowScopeClassification,
  identifySignificantAccounts,
} from './services/materiality-calc';
import type { GLRow, MaterialitySimulation, SimulationStatus } from '@shared/types';
import { isWorkflowLockedFor } from '@shared/workflow-transitions';
import { isJustificationComplete, isJustificationLocked } from './services/materiality-justification';

export { isJustificationComplete, isJustificationLocked };

export function apiErrorMessage(err: unknown, fallback: string): string {
  if (err instanceof Error && err.message) return err.message;
  if (typeof err === 'string' && err) return err;
  return fallback;
}

interface MappingItem {
  accountCode: string;
  applicationId: string;
}

export function appMappingsFromItems(items: MappingItem[] | undefined): Record<string, string[]> {
  const map: Record<string, string[]> = {};
  for (const m of items ?? []) {
    if (!map[m.accountCode]) map[m.accountCode] = [];
    map[m.accountCode].push(m.applicationId);
  }
  return map;
}

interface AccountWithDept {
  fsliCode?: string | null;
  assignedDepartmentIds?: string[] | null;
}

export function deptMappingsFromAccounts(accounts: readonly AccountWithDept[] | undefined): Record<string, string[]> {
  const map: Record<string, string[]> = {};
  for (const sa of accounts ?? []) {
    if (sa.fsliCode && sa.assignedDepartmentIds) map[sa.fsliCode] = sa.assignedDepartmentIds;
  }
  return map;
}

export interface MaterialityViewInputs {
  filteredRows: GLRow[];
  allRows: GLRow[];
  snapshotPresent: boolean;
  basis: string;
  omPercentage: number;
  haircutPercentage: number;
  assessmentData: MaterialitySimulation['assessmentData'];
  selectedEntityCodes: string[];
  deptMappings: Record<string, string[]>;
  /** Group size for Table-25 multiplier. Falls back to selected entities when omitted. */
  entityCount?: number;
}

export function computeMaterialityView(inputs: MaterialityViewInputs) {
  const { filteredRows, allRows, snapshotPresent, basis, omPercentage, haircutPercentage, assessmentData, selectedEntityCodes, deptMappings } = inputs;
  if (filteredRows.length === 0 || !snapshotPresent) {
    return { omValue: 0, pmValue: 0, multiplier: 1, benchmarkValue: 0, mergedGlData: [], significantAccounts: [], scopingCompliance: null };
  }
  const entityCount = inputs.entityCount ?? selectedEntityCodes.length ?? 1;
  const { benchmarkValue, multiplier, omValue, pmValue } = deriveMateriality({
    rows: filteredRows,
    basis,
    omPercentage,
    haircutPercentage,
    locationCount: entityCount,
  });
  const mergedGlData = filteredRows.map((row) => ({
    ...row,
    assignedDepartmentIds: deptMappings[row.noGL] || [],
    scopeClassification: getRowScopeClassification({ row, pmValue, assessmentData, selectedEntityCodes, allGlRows: allRows }),
  }));
  const significantAccounts = identifySignificantAccounts({ glData: mergedGlData, pmValue, assessmentData });
  const scopingCompliance = calculateScopingCompliance(allRows, selectedEntityCodes);
  return { omValue, pmValue, multiplier, benchmarkValue, mergedGlData, significantAccounts, scopingCompliance };
}

export interface DraftFingerprintInputs {
  assessmentData: MaterialitySimulation['assessmentData'];
  locationCount: MaterialitySimulation['locationCount'];
  draftBasis: string;
  draftOmPercentage: number;
  draftHaircutPercentage: number;
  appMappings: Record<string, string[]>;
  deptMappings: Record<string, string[]>;
  materialityJustification: MaterialitySimulation['materialityJustification'];
}

export interface OriginalFingerprintInputs {
  initial: MaterialitySimulation;
  initialAppMappings: Record<string, string[]>;
}

export function normalizeFingerprint(p: {
  assessmentData?: MaterialitySimulation['assessmentData'] | null;
  locationCount?: MaterialitySimulation['locationCount'] | null;
  omPercentage?: number | null;
  haircutPercentage?: number | null;
  basis?: string | null;
  appMappings?: Record<string, string[]> | null;
  deptMappings?: Record<string, string[]> | null;
  materialityJustification?: MaterialitySimulation['materialityJustification'] | null;
}) {
  return {
    assessmentData: p.assessmentData || {},
    locationCount: p.locationCount || 0,
    omPercentage: p.omPercentage || 0,
    haircutPercentage: p.haircutPercentage || 0,
    basis: p.basis || '',
    appMappings: p.appMappings || {},
    deptMappings: p.deptMappings || {},
    materialityJustification: p.materialityJustification || null,
  };
}

export function draftFingerprint(inputs: DraftFingerprintInputs) {
  return normalizeFingerprint({
    assessmentData: inputs.assessmentData,
    locationCount: inputs.locationCount,
    omPercentage: inputs.draftOmPercentage,
    haircutPercentage: inputs.draftHaircutPercentage,
    basis: inputs.draftBasis,
    appMappings: inputs.appMappings,
    deptMappings: inputs.deptMappings,
    materialityJustification: inputs.materialityJustification,
  });
}

export function originalFingerprint({ initial, initialAppMappings }: OriginalFingerprintInputs) {
  return normalizeFingerprint({
    assessmentData: initial.assessmentData,
    locationCount: initial.locationCount,
    omPercentage: initial.omPercentage,
    haircutPercentage: initial.haircutPercentage,
    basis: initial.basis,
    appMappings: initialAppMappings,
    deptMappings: deptMappingsFromAccounts(initial.significantAccounts),
    materialityJustification: initial.materialityJustification,
  });
}

function stableStringify(value: unknown): string {
  if (value === null || value === undefined) return JSON.stringify(value);
  if (Array.isArray(value)) return `[${value.map((v) => stableStringify(v)).join(',')}]`;
  if (typeof value === 'object') {
    const entries = Object.entries(value as Record<string, unknown>)
      .sort(([a], [b]) => (a < b ? -1 : a > b ? 1 : 0))
      .map(([k, v]) => `${JSON.stringify(k)}:${stableStringify(v)}`);
    return `{${entries.join(',')}}`;
  }
  return JSON.stringify(value);
}

export function isScopingDirty(draft: ReturnType<typeof draftFingerprint>, original: ReturnType<typeof originalFingerprint>): boolean {
  return stableStringify(draft) !== stableStringify(original);
}

export function isEditorLocked(status: SimulationStatus): boolean {
  // The lock is not a scoping opinion: it is exactly where the canonical table
  // still allows a Submit.
  return isWorkflowLockedFor('SCOPING', status);
}

export interface MaterialitySessionState {
  dirty: boolean;
  editorLocked: boolean;
  justificationLocked: boolean;
  justificationComplete: boolean;
}

/** Single entry point for draft-vs-original + lock + justification state. */
export function materialitySessionState(input: {
  status: SimulationStatus;
  draft: ReturnType<typeof draftFingerprint>;
  original: ReturnType<typeof originalFingerprint>;
  justification?: MaterialitySimulation['materialityJustification'];
}): MaterialitySessionState {
  return {
    dirty: isScopingDirty(input.draft, input.original),
    editorLocked: isEditorLocked(input.status),
    justificationLocked: isJustificationLocked(input.status),
    justificationComplete: isJustificationComplete(input.justification),
  };
}
