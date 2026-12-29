import { describe, it, expect, vi } from 'vitest';
import { render, screen, fireEvent } from '@testing-library/react';
import { strictT } from '../../../test/mock-i18n';
import { ApprovalModeSettings } from '../dod/ApprovalModeSettings';

vi.mock('react-i18next', () => ({
  useTranslation: () => ({
    t: strictT,
  }),
}));

describe('ApprovalModeSettings', () => {
  it('hides provider selector when default mode is built_in', () => {
    const onChange = vi.fn();
    render(
      <ApprovalModeSettings
        policy={{ defaultMode: 'built_in', defaultProvider: 'mock' }}
        onChange={onChange}
      />
    );

    expect(screen.queryByLabelText('approvalMode.providerLabel')).toBeNull();
    fireEvent.click(screen.getByRole('radio', { name: /approvalMode\.eSignature/i }));
    expect(onChange).toHaveBeenCalledWith({ defaultMode: 'esignature', defaultProvider: 'mock' });
  });

  it('shows provider selector in esignature mode and updates per-document override', () => {
    const onChange = vi.fn();
    render(
      <ApprovalModeSettings
        policy={{ defaultMode: 'esignature', defaultProvider: 'mock' }}
        onChange={onChange}
      />
    );

    const providerSelect = screen.getByLabelText('approvalMode.providerLabel');
    fireEvent.change(providerSelect, { target: { value: 'bsre' } });
    expect(onChange).toHaveBeenCalledWith({ defaultMode: 'esignature', defaultProvider: 'bsre' });

    const overrideSelect = screen.getByLabelText('approvalMode.overrideLabel');
    fireEvent.change(overrideSelect, { target: { value: 'built_in' } });
    expect(onChange).toHaveBeenCalledWith({
      defaultMode: 'esignature',
      defaultProvider: 'mock',
      overrides: { dod_lampiran_10: { mode: 'built_in' } },
    });
  });
});
