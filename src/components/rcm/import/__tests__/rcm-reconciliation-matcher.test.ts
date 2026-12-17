import { describe, it, expect } from 'vitest';
import { reconcileRcmWithBpmNodes } from '../rcm-reconciliation-matcher';
import type { BPMNodeOption, RCMImportParsedRow } from '../rcm-import-types';

describe('reconcileRcmWithBpmNodes', () => {
  const mockBpmNodes: BPMNodeOption[] = [
    { id: 'node-1', label: '1.1 Pembuatan Permintaan Pembelian (PR)', type: 'activity' },
    { id: 'node-2', label: '1.2 Verifikasi Vendor Due Diligence', type: 'activity' },
    { id: 'node-3', label: '1.3 Persetujuan Purchase Order (PO)', type: 'activity' },
  ];

  it('matches exactly by bpmNodeRef prefix', () => {
    const rows: RCMImportParsedRow[] = [
      {
        id: 'row-1',
        processName: 'Procure-to-Pay',
        subProcessName: 'Pengadaan',
        bpmNodeRef: '1.2',
        riskDescription: 'Risiko vendor fiktif',
        controlName: 'Uji Tuntas Rekanan',
      },
    ];

    const result = reconcileRcmWithBpmNodes(rows, mockBpmNodes);
    expect(result[0].matchStatus).toBe('matched');
    expect(result[0].targetBpmNodeId).toBe('node-2');
  });

  it('matches exactly by explicit stepRef property on BPM node', () => {
    const nodesWithStepRef: BPMNodeOption[] = [
      { id: 'node-x', label: 'Verifikasi Berkas Tagihan', type: 'activity', stepRef: 'ACT-09' },
    ];
    const rows: RCMImportParsedRow[] = [
      {
        id: 'row-x',
        processName: 'Finance',
        subProcessName: 'AP',
        bpmNodeRef: 'ACT-09',
        riskDescription: 'Risiko double payment',
        controlName: 'Three way matching',
      },
    ];

    const result = reconcileRcmWithBpmNodes(rows, nodesWithStepRef);
    expect(result[0].matchStatus).toBe('matched');
    expect(result[0].targetBpmNodeId).toBe('node-x');
  });

  it('matches matched via high token similarity when bpmNodeRef is missing', () => {
    const rows: RCMImportParsedRow[] = [
      {
        id: 'row-2',
        processName: 'Procure-to-Pay',
        subProcessName: 'Pengadaan',
        riskDescription: 'Risiko PO tidak sah',
        controlName: 'Persetujuan Purchase Order Manager',
      },
    ];

    const result = reconcileRcmWithBpmNodes(rows, mockBpmNodes);
    expect(result[0].matchStatus).toBe('matched');
    expect(result[0].targetBpmNodeId).toBe('node-3');
  });

  it('matches suggested via partial token similarity', () => {
    const rows: RCMImportParsedRow[] = [
      {
        id: 'row-2b',
        processName: 'Procure-to-Pay',
        subProcessName: 'Pengadaan',
        riskDescription: 'Risiko umum pengadaan',
        controlName: 'Verifikasi Tim Pengadaan Barang',
        controlDescription: 'Prosedur operasional standar kepatuhan administrasi',
      },
    ];

    const result = reconcileRcmWithBpmNodes(rows, mockBpmNodes);
    expect(result[0].matchStatus).toBe('suggested');
    expect(result[0].targetBpmNodeId).toBe('node-2');
  });

  it('returns unmatched when no tokens or refs correlate', () => {
    const rows: RCMImportParsedRow[] = [
      {
        id: 'row-3',
        processName: 'Record-to-Report',
        subProcessName: 'Penyusunan Neraca',
        riskDescription: 'Risiko salah saji jurnal',
        controlName: 'Rekonsiliasi Bank Harian',
      },
    ];

    const result = reconcileRcmWithBpmNodes(rows, mockBpmNodes);
    expect(result[0].matchStatus).toBe('unmatched');
    expect(result[0].targetBpmNodeId).toBeUndefined();
  });

  it('supports 1:N cardinality (multiple controls linked to the exact same BPM step)', () => {
    const rows: RCMImportParsedRow[] = [
      {
        id: 'row-1a',
        processName: 'Procure-to-Pay',
        subProcessName: 'Pengadaan',
        bpmNodeRef: '1.2',
        riskDescription: 'Risiko vendor fiktif',
        controlName: 'Verifikasi Due Diligence Manual',
      },
      {
        id: 'row-1b',
        processName: 'Procure-to-Pay',
        subProcessName: 'Pengadaan',
        bpmNodeRef: '1.2',
        riskDescription: 'Risiko vendor fiktif',
        controlName: 'Screening Otomatis Blacklist Vendor ERP',
      },
    ];

    const result = reconcileRcmWithBpmNodes(rows, mockBpmNodes);
    expect(result).toHaveLength(2);
    expect(result[0].matchStatus).toBe('matched');
    expect(result[0].targetBpmNodeId).toBe('node-2');
    expect(result[1].matchStatus).toBe('matched');
    expect(result[1].targetBpmNodeId).toBe('node-2');
  });

  it('demotes direct match to suggested if provided bpmNodeName contradicts node label', () => {
    const rows: RCMImportParsedRow[] = [
      {
        id: 'row-conflict',
        processName: 'Procure-to-Pay',
        subProcessName: 'Pengadaan',
        bpmNodeRef: '1.2',
        bpmNodeName: 'Penyusunan Anggaran Tahunan', // Contradicts 'Verifikasi Vendor' on node-2
        riskDescription: 'Risiko vendor',
        controlName: 'Kontrol Anggaran',
      },
    ];

    const result = reconcileRcmWithBpmNodes(rows, mockBpmNodes);
    expect(result[0].matchStatus).toBe('suggested');
    expect(result[0].targetBpmNodeId).toBe('node-2');
  });

  it('filters candidate BPM nodes by FSLI, GL, and processName when context metadata is present', () => {
    const multiBpmNodes = [
      {
        id: 'n-bi-12',
        label: 'Otorisasi & Settlement BI-RTGS',
        type: 'activity',
        stepRef: '1.2',
        fsliName: 'Penempatan pada Bank Indonesia',
        noGL: '10008-000324',
        processName: 'Pengelolaan Giro & Penempatan Bank Indonesia',
      },
      {
        id: 'n-at-12',
        label: 'Penerimaan Aset & BAST',
        type: 'activity',
        stepRef: '1.2',
        fsliName: 'Aset Tetap dan Inventaris',
        noGL: '10020-000102',
        processName: 'Pengadaan & Kapitalisasi Aset Tetap',
      },
    ];
    const rows = [
      {
        id: 'row-at-1',
        processName: 'Pengadaan & Kapitalisasi Aset Tetap',
        subProcessName: 'Penerimaan Aset & BAST',
        affectedFsliItem: 'Aset Tetap dan Inventaris (10020-000102)',
        bpmNodeRef: '1.2',
        bpmNodeName: 'Penerimaan Aset & BAST',
        riskDescription: 'Penerimaan aset tetap dicatat tanpa BAST',
        controlName: 'Verifikasi Fisik & Otorisasi BAST Aset Tetap',
      },
    ];

    const result = reconcileRcmWithBpmNodes(rows, multiBpmNodes);
    expect(result[0].matchStatus).toBe('matched');
    expect(result[0].targetBpmNodeId).toBe('n-at-12');
  });
});
