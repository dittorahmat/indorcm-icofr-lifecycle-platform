import { describe, it, expect, vi } from 'vitest';
import { render, screen, fireEvent, waitFor } from '@testing-library/react';
import { strictT } from '../../../test/mock-i18n';
import { DoDSignOff } from '../dod/DoDSignOff';

vi.mock('react-i18next', () => ({
  useTranslation: () => ({
    t: strictT,
  }),
}));

describe('DoDSignOff', () => {
  it('hides BSrE passphrase input when provider is none', () => {
    render(<DoDSignOff provider="none" />);
    expect(screen.queryByLabelText('esignature.passphraseLabel')).toBeNull();
    expect(screen.queryByRole('button', { name: 'esignature.signButton' })).toBeNull();
  });

  it('shows ephemeral passphrase input and submits in bsre mode', async () => {
    const onSign = vi.fn().mockResolvedValue(undefined);
    render(<DoDSignOff provider="bsre" onSign={onSign} />);

    const input = screen.getByLabelText('esignature.passphraseLabel') as HTMLInputElement;
    fireEvent.change(input, { target: { value: 'ephemeral-pass' } });

    const button = screen.getByRole('button', { name: 'esignature.signButton' });
    fireEvent.click(button);

    await waitFor(() => {
      expect(onSign).toHaveBeenCalledWith('ephemeral-pass');
    });
    expect(input.value).toBe('');
  });

  it('shows retry button and alert when signing fails', () => {
    const onSign = vi.fn();
    render(
      <DoDSignOff
        provider="bsre"
        onSign={onSign}
        errorMessage="BSrE timeout"
      />
    );

    expect(screen.getByRole('alert')).toHaveTextContent('BSrE timeout');
    expect(screen.getByRole('button', { name: 'esignature.retryButton' })).toBeInTheDocument();
  });
});
