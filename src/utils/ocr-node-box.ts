// ocr-node-box.ts — rendered-size estimate for OCR layout (pure TS, no DOM).
//
// Why this exists: the node registry stores the *minimum* box per type, but the
// activity renderer grows with a wrapped label (role row + wrapped lines). The
// OCR layout reserves vertical space from these numbers, so using the registry
// height alone let a 97px node sit 29px above its successor.
//
// Measurement is deliberately not used: layout runs in `stageRawDiagram` before
// render, and jsdom reports zero layout, so a DOM measurement would make the
// result non-deterministic and untestable.

import { nodeDimensionsOf, type NodeDimension } from '@shared/bpm-node-registry';

/** Label metrics mirrored from the 12px semibold activity renderer. */
const AVG_CHAR_PX = 6.6;
const HORIZONTAL_PADDING_PX = 32;
/** Extra height each additional wrapped line adds (registry height covers line 1). */
const EXTRA_LINE_PX = 18;
/** Rendered min-height for compact activity cards (matches visual card height so handles stay attached). */
const ACTIVITY_CARD_MIN_HEIGHT_PX = 84;
/** Extra vertical buffer when a card wraps onto multiple lines. */
const MULTI_LINE_BUFFER_PX = 8;
const ACTIVITY_CARD_TYPES: ReadonlySet<string> = new Set([
  'activity',
  'external-process',
  'automated-activity',
]);

/**
 * Types whose renderer grows vertically with the label. Every other type keeps a
 * fixed box (decision diamond, archive, document, terminators, …), so the
 * registry height is already the rendered height.
 */
const WRAPPING_TEXT_BOX_TYPES: ReadonlySet<string> = new Set([
  'activity',
  'external-process',
  'automated-activity',
  'alternate-process',
  'decision',
  'document',
  'multi-document',
  'data-media',
  'data',
]);

function estimateTextLineCount(label: string, boxWidth: number): number {
  const contentWidth = Math.max(AVG_CHAR_PX, boxWidth - HORIZONTAL_PADDING_PX);
  const maxChars = Math.max(1, Math.floor(contentWidth / AVG_CHAR_PX));
  const paragraphs = label.trim().split(/\r?\n/);
  if (paragraphs.length === 0 || (paragraphs.length === 1 && !paragraphs[0])) return 1;

  let lines = 0;
  for (const para of paragraphs) {
    const words = para.trim().split(/\s+/).filter(Boolean);
    if (words.length === 0) {
      lines += 1;
      continue;
    }
    lines += 1;
    let current = 0;
    for (const word of words) {
      const candidate = current === 0 ? word.length : current + 1 + word.length;
      if (current === 0 || candidate <= maxChars) {
        current = candidate;
        continue;
      }
      lines += 1;
      current = word.length;
    }
  }
  return Math.max(1, lines);
}

/** Rendered box for a node type + label, never smaller than the registry box. */
export function estimateNodeBox(type: string, label: string): NodeDimension {
  const base = nodeDimensionsOf(type);
  if (!WRAPPING_TEXT_BOX_TYPES.has(type)) return base;

  const lines = estimateTextLineCount(label, base.width);
  const minHeight = ACTIVITY_CARD_TYPES.has(type)
    ? Math.max(base.height, ACTIVITY_CARD_MIN_HEIGHT_PX)
    : base.height;
  const multiLineBuffer = lines > 1 ? MULTI_LINE_BUFFER_PX : 0;
  return { width: base.width, height: minHeight + (lines - 1) * EXTRA_LINE_PX + multiLineBuffer };
}
