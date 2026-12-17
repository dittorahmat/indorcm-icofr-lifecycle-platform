import { describe, it, expect } from 'vitest';
import { render, screen } from '@testing-library/react';
import { NodeRiskControlBadge } from '../NodeRiskControlBadge';

describe('NodeRiskControlBadge', () => {
  it('renders nothing when regulatoryPairs is empty', () => {
    const { container } = render(<NodeRiskControlBadge data={{ regulatoryPairs: [] }} />);
    expect(container.firstChild).toBeNull();
  });

  it('renders unique risk and control counts', () => {
    render(
      <NodeRiskControlBadge
        data={{
          regulatoryPairs: [
            { riskId: 'R-1', controlId: 'C-1' },
            { riskId: 'R-1', controlId: 'C-2' },
            { riskId: 'R-2', controlId: 'C-TBD' },
          ],
        }}
      />
    );
    expect(screen.getByText('2R')).toBeInTheDocument();
    expect(screen.getByText('2C')).toBeInTheDocument();
  });
});
