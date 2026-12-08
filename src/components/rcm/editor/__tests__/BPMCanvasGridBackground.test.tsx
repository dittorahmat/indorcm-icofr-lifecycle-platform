import { describe, it, expect, vi } from 'vitest';
import { render, screen } from '@testing-library/react';
import { BPMCanvasGridBackground } from '../BPMCanvasGridBackground';

vi.mock('reactflow', () => ({
  Background: ({
    id,
    variant,
    gap,
    lineWidth,
    color,
  }: {
    id?: string;
    variant?: string;
    gap?: number;
    lineWidth?: number;
    color?: string;
  }) => (
    <div
      data-testid={`rf-bg-${id ?? 'default'}`}
      data-variant={variant}
      data-gap={String(gap)}
      data-line-width={String(lineWidth)}
      data-color={color}
    />
  ),
  BackgroundVariant: {
    Lines: 'lines',
    Dots: 'dots',
    Cross: 'cross',
  },
}));

describe('BPMCanvasGridBackground', () => {
  it('renders minor and major draw.io-style line grid layers with distinct IDs', () => {
    render(<BPMCanvasGridBackground />);

    const minor = screen.getByTestId('rf-bg-bpm-grid-minor');
    const major = screen.getByTestId('rf-bg-bpm-grid-major');

    expect(minor.getAttribute('data-variant')).toBe('lines');
    expect(minor.getAttribute('data-gap')).toBe('16');
    expect(minor.getAttribute('data-line-width')).toBe('0.5');
    expect(minor.getAttribute('data-color')).toContain('--border');

    expect(major.getAttribute('data-variant')).toBe('lines');
    expect(major.getAttribute('data-gap')).toBe('80');
    expect(major.getAttribute('data-line-width')).toBe('1');
    expect(major.getAttribute('data-color')).toContain('--border');
  });
});
