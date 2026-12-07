import { Background, BackgroundVariant } from 'reactflow';

/**
 * Draw.io-style square grid background with minor (16px) and major (80px) lines.
 * Uses CSS custom property `--border` with alpha so it stays crisp in both light and dark themes.
 */
export function BPMCanvasGridBackground() {
  return (
    <>
      <Background
        id="bpm-grid-minor"
        variant={BackgroundVariant.Lines}
        gap={16}
        lineWidth={0.5}
        color="hsl(var(--border) / 0.45)"
      />
      <Background
        id="bpm-grid-major"
        variant={BackgroundVariant.Lines}
        gap={80}
        lineWidth={1}
        color="hsl(var(--border) / 0.85)"
      />
    </>
  );
}
