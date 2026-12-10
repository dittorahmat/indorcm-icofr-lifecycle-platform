import { describe, it, expect } from 'vitest';
import { render, screen } from '@testing-library/react';
import { BPMCanvasGridBackground } from '../BPMCanvasGridBackground';

describe('BPMCanvasGridBackground', () => {
  it('renders a plain white background without grid lines', () => {
    render(<BPMCanvasGridBackground />);

    const bg = screen.getByTestId('bpm-plain-white-bg');
    expect(bg).toHaveClass('bg-white');
    expect(bg.querySelector('svg')).toBeNull();
  });
});
