import { describe, expect, it } from 'vitest';
import {
  draftFingerprint,
  originalFingerprint,
  materialitySessionState,
  normalizeFingerprint,
} from './materiality-session';
import type { MaterialityJustification, MaterialitySimulation } from '@shared/types';

const SIM = {
  basis: 'PBT', omPercentage: 5, haircutPercentage: 25, locationCount: 2,
  assessmentData: {}, significantAccounts: [], materialityJustification: null, workflowStatus: 'Draft',
} as MaterialitySimulation;

describe('Materiality Session module', () => {
  it('draft and original fingerprints share one normalization', () => {
    const draft = draftFingerprint({
      assessmentData: {}, locationCount: 2, draftBasis: 'PBT', draftOmPercentage: 5,
      draftHaircutPercentage: 25, appMappings: {}, deptMappings: {},
      materialityJustification: null,
    });
    expect(draft).toEqual(originalFingerprint({ initial: SIM, initialAppMappings: {} }));
    expect(normalizeFingerprint({})).toEqual(normalizeFingerprint({ omPercentage: 0 }));
  });

  it('session state combines dirty + editor lock + justification state', () => {
    const original = originalFingerprint({ initial: SIM, initialAppMappings: {} });
    const clean = materialitySessionState({
      status: 'Draft', draft: original, original,
      justification: { justificationText: 'documented' } satisfies MaterialityJustification,
    });
    expect(clean).toEqual({ dirty: false, editorLocked: false, justificationLocked: false, justificationComplete: true });

    const dirty = materialitySessionState({
      status: 'Approved',
      draft: { ...original, omPercentage: 6 },
      original,
      justification: null,
    });
    expect(dirty.dirty).toBe(true);
    expect(dirty.justificationLocked).toBe(true);
    expect(dirty.justificationComplete).toBe(false);
  });
});
