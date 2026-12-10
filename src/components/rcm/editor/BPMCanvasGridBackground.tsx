/**
 * Plain white canvas background without grid lines.
 */
export function BPMCanvasGridBackground() {
  return (
    <div
      data-testid="bpm-plain-white-bg"
      className="pointer-events-none absolute inset-0 bg-white"
      aria-hidden="true"
    />
  );
}
