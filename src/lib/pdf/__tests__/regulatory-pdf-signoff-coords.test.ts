import { describe, it, expect } from 'vitest';
import {
  createRegulatoryPdfDoc,
  computeSignoffCoordinates,
} from '../regulatory-pdf-builder';

describe('computeSignoffCoordinates', () => {
  it('returns empty coordinates for empty signoffs', () => {
    const builder = createRegulatoryPdfDoc();
    const result = computeSignoffCoordinates(builder, { startY: 100, signoffs: [] });
    expect(result.coordinates).toEqual([]);
    expect(result.y).toBe(100);
  });

  it('computes non-overlapping signature block coordinates within page bounds for DoD Lampiran 10', () => {
    const builder = createRegulatoryPdfDoc({ orientation: 'portrait', format: 'a4' });
    const result = computeSignoffCoordinates(builder, {
      startY: 120,
      signoffs: [
        { roleTitle: 'Disusun oleh (Lini 1)', name: 'Ketua Tim Audit Internal', title: 'Preparer' },
        { roleTitle: 'Disetujui oleh (Lini 2)', name: 'Ketua Komite Audit', title: 'Approver' },
      ],
    });

    expect(result.coordinates).toHaveLength(2);
    const [first, second] = result.coordinates;

    expect(first.page).toBe(1);
    expect(second.page).toBe(1);
    expect(first.x).toBeGreaterThanOrEqual(builder.margin);
    expect(second.x).toBeGreaterThan(first.x + first.width);
    expect(second.x + second.width).toBeLessThanOrEqual(builder.pageWidth - builder.margin + 0.01);
    expect(first.y + first.height).toBeLessThanOrEqual(builder.pageHeight - builder.margin);
    expect(first.width).toBeGreaterThan(0);
    expect(first.height).toBe(28);
  });

  it('moves signature blocks to the next page when startY is near the bottom margin', () => {
    const builder = createRegulatoryPdfDoc({ orientation: 'portrait', format: 'a4' });
    const result = computeSignoffCoordinates(builder, {
      startY: builder.pageHeight - 20,
      signoffs: [
        { roleTitle: 'Preparer', name: 'A', title: 'Preparer' },
      ],
    });

    expect(result.page).toBe(2);
    expect(result.coordinates[0].page).toBe(2);
    expect(result.coordinates[0].y).toBeGreaterThanOrEqual(builder.margin);
  });
});
