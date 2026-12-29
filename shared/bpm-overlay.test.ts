import { describe, it, expect } from 'vitest';
import {
  resolveOverlayImageExtension,
  isOverlayNode,
  MAX_OVERLAY_IMAGE_BYTES,
} from './bpm-overlay';

describe('bpm-overlay shared helpers', () => {
  it('accepts png, jpeg, and webp MIME types', () => {
    expect(resolveOverlayImageExtension('image/png')).toBe('png');
    expect(resolveOverlayImageExtension('image/jpeg')).toBe('jpg');
    expect(resolveOverlayImageExtension('image/webp')).toBe('webp');
  });

  it('falls back to filename extension when MIME is missing', () => {
    expect(resolveOverlayImageExtension('', 'flowchart.PNG')).toBe('png');
    expect(resolveOverlayImageExtension(undefined, 'diagram.jpeg')).toBe('jpg');
    expect(resolveOverlayImageExtension(null, 'pic.webp')).toBe('webp');
  });

  it('rejects unsupported file types', () => {
    expect(resolveOverlayImageExtension('application/pdf', 'doc.pdf')).toBeNull();
    expect(resolveOverlayImageExtension('image/svg+xml', 'vec.svg')).toBeNull();
    expect(resolveOverlayImageExtension('text/plain', 'notes.txt')).toBeNull();
  });

  it('identifies controlPin overlay nodes correctly', () => {
    expect(isOverlayNode({ type: 'controlPin' })).toBe(true);
    expect(isOverlayNode({ type: 'activity' })).toBe(false);
    expect(isOverlayNode(null)).toBe(false);
  });

  it('enforces a 10 MB max image size constant', () => {
    expect(MAX_OVERLAY_IMAGE_BYTES).toBe(10 * 1024 * 1024);
  });
});
