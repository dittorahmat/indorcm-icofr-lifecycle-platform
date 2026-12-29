import { describe, it, expect } from 'vitest';
import {
  DEFAULT_APPROVAL_POLICY,
  resolveApprovalMode,
  resolveLockedProvider,
} from './approval-policy';

describe('resolveApprovalMode', () => {
  it('defaults to esignature with mock provider', () => {
    expect(resolveApprovalMode(DEFAULT_APPROVAL_POLICY, 'dod_lampiran_10')).toEqual({
      mode: 'esignature',
      provider: 'mock',
      isOverride: false,
    });
  });

  it('always resolves built_in mode to none provider', () => {
    const resolved = resolveApprovalMode(
      { defaultMode: 'built_in', defaultProvider: 'bsre' },
      'dod_lampiran_10'
    );
    expect(resolved).toEqual({
      mode: 'built_in',
      provider: 'none',
      isOverride: false,
    });
  });

  it('applies per-document override over organization default', () => {
    const resolved = resolveApprovalMode(
      {
        defaultMode: 'built_in',
        defaultProvider: 'mock',
        overrides: {
          dod_lampiran_10: { mode: 'esignature', provider: 'bsre' },
        },
      },
      'dod_lampiran_10'
    );
    expect(resolved).toEqual({
      mode: 'esignature',
      provider: 'bsre',
      isOverride: true,
    });
  });

  it('preserves locked provider on existing pending requests when org config changes', () => {
    const policyAfterChange = { defaultMode: 'built_in' as const, defaultProvider: 'mock' as const };
    expect(resolveLockedProvider({ provider: 'bsre' }, policyAfterChange, 'dod_lampiran_10')).toBe('bsre');
    expect(resolveLockedProvider(null, policyAfterChange, 'dod_lampiran_10')).toBe('none');
  });
});
