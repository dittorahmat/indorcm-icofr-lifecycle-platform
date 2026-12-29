import { describe, expect, it } from 'vitest';

import { estimateNodeBox } from '../ocr-node-box';

describe('estimateNodeBox', () => {
  it('keeps the compact rendered height for a short single-line label', () => {
    expect(estimateNodeBox('activity', 'Input')).toEqual({ width: 160, height: 84 });
  });

  it('grows tall enough for the wrapped KUR approval label', () => {
    const box = estimateNodeBox('activity', 'MEMBUAT PERTIMBANGAN DAN PERSETUJUAN');
    expect(box.height).toBeGreaterThanOrEqual(90);
    expect(box.width).toBe(160);
  });

  it('adds one line of height per wrapped line', () => {
    const oneLine = estimateNodeBox('activity', 'KEPUTUSAN').height;
    const twoLines = estimateNodeBox('activity', 'MENERIMA USULAN KREDIT KONSUMEN').height;
    expect(twoLines).toBeGreaterThan(oneLine);
  });

  it('grows decision diamond height for long multi-word labels (#290)', () => {
    expect(estimateNodeBox('document', 'SURAT PERSETUJUAN KREDIT YANG SANGAT PANJANG SEKALI')).toEqual({
      width: 130,
      height: 128,
    });
    const shortDecision = estimateNodeBox('decision', 'OK');
    const longDecision = estimateNodeBox('decision', 'MEMENUHI SYARAT DAN KETENTUAN YANG BERLAKU');
    expect(longDecision.width).toBe(110);
    expect(longDecision.height).toBeGreaterThan(shortDecision.height);
  });

  it('is deterministic for identical input', () => {
    const first = estimateNodeBox('external-process', 'VERIFIKASI BI CHECKING DAN SLIK OJK');
    const second = estimateNodeBox('external-process', 'VERIFIKASI BI CHECKING DAN SLIK OJK');
    expect(second).toEqual(first);
  });
});
