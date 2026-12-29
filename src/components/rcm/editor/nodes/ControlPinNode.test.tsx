import { describe, it, expect } from 'vitest';
import { render, screen } from '@testing-library/react';
import { ControlPinNode } from './ControlPinNode';

describe('ControlPinNode', () => {
  it('renders stepRef and linked status when regulatoryPairs are present', () => {
    render(
      <ControlPinNode
        id="pin-1"
        data={{
          stepRef: '1.2',
          label: 'Invoice Approval',
          regulatoryPairs: [{ riskDescription: 'Fraud', controlDescription: 'Dual sign-off' }],
        }}
      />,
    );

    expect(screen.getByText('1.2')).toBeInTheDocument();
    expect(screen.getByRole('button')).toHaveAttribute('aria-label', 'Ref 1.2 Invoice Approval (1)');
  });

  it('renders unlinked placeholder when no controls are linked', () => {
    render(<ControlPinNode id="pin-2" data={{ label: 'Unmapped Step' }} />);

    expect(screen.getByText('?')).toBeInTheDocument();
    expect(screen.getByRole('button')).toHaveAttribute('aria-label', 'Unmapped Step (unlinked)');
  });

  it('applies focus ring classes when selected', () => {
    render(<ControlPinNode id="pin-3" data={{ stepRef: '2.1', controlCount: 2 }} selected />);

    expect(screen.getByRole('button').className).toContain('ring-2');
  });
});
