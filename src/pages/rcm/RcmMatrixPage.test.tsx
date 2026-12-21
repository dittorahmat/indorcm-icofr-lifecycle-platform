import { describe, it, expect } from 'vitest';
import { filterMatrixItems } from './rcm-matrix-search';
import { tlcMatrixDescriptor } from './tlc-matrix-descriptor';
import { elcMatrixDescriptor } from './elc-matrix-descriptor';
import { itgcMatrixDescriptor } from './itgc-matrix-descriptor';

interface SearchableRow { processName: string; riskDescription: string; mappedControlName: string; baseControlName: string }
const items: SearchableRow[] = [
  { processName: 'Procure to Pay', riskDescription: 'Fraud risk', mappedControlName: 'Approval', baseControlName: '' },
  { processName: 'Order to Cash', riskDescription: 'Credit risk', mappedControlName: '', baseControlName: 'Credit check' },
];
const fields = [
  (i: SearchableRow) => i.processName,
  (i: SearchableRow) => i.riskDescription,
  (i: SearchableRow) => i.mappedControlName || i.baseControlName,
];

describe('RcmMatrixPage search (descriptor-declared)', () => {
  it('empty term returns all', () => {
    expect(filterMatrixItems(items, '', fields)).toHaveLength(2);
  });
  it('matches mapped control name case-insensitively', () => {
    expect(filterMatrixItems(items, 'approval', fields)).toHaveLength(1);
  });
  it('falls back to base control name', () => {
    expect(filterMatrixItems(items, 'credit check', fields)).toHaveLength(1);
  });
  it('matches process and risk fields', () => {
    expect(filterMatrixItems(items, 'order', fields)).toHaveLength(1);
    expect(filterMatrixItems(items, 'fraud', fields)).toHaveLength(1);
  });
  it('every tier descriptor declares real search fields (no dead search)', () => {
    expect(tlcMatrixDescriptor.searchFields.length).toBeGreaterThan(0);
    expect(elcMatrixDescriptor.searchFields.length).toBeGreaterThan(0);
    expect(itgcMatrixDescriptor.searchFields.length).toBeGreaterThan(0);
  });
});
