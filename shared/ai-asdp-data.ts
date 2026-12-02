import { AIUseCaseDrilldown } from './types';

export interface AsdpOperationalTrend {
  name: string;
  volume: number; // Thousand vehicles/passengers (Ferizy)
  billed: number; // IDR Billions
}

export interface AsdpQualityBenchmark {
  cluster: string;
  rate: number; // Control & reconciliation pass rate %
}

export interface AsdpCcmAlert {
  time: string;
  type: 'ALERT' | 'LOG';
  msg: string;
  severity: 'HIGH' | 'MEDIUM' | 'INFO';
}

export const ASDP_OPERATIONAL_TRENDS: AsdpOperationalTrend[] = [
  { name: 'Jan', volume: 512, billed: 348 },
  { name: 'Feb', volume: 486, billed: 332 },
  { name: 'Mar', volume: 564, billed: 389 },
  { name: 'Apr', volume: 638, billed: 445 },
  { name: 'May', volume: 590, billed: 412 },
  { name: 'Jun', volume: 615, billed: 429 },
];

export const ASDP_QUALITY_BENCHMARKS: AsdpQualityBenchmark[] = [
  { cluster: 'Merak - Bakauheni', rate: 99.6 },
  { cluster: 'Ketapang - Gilimanuk', rate: 99.4 },
  { cluster: 'Padangbai - Lembar', rate: 98.9 },
  { cluster: 'Rute Perintis (PSO)', rate: 98.2 },
];

export const ASDP_CCM_ALERTS: AsdpCcmAlert[] = [
  {
    time: '10:42 AM',
    type: 'ALERT',
    msg: 'Ferizy Gate #04 Pelabuhan Merak: Selisih golongan kendaraan (Gol IV-A vs Gol V-B) terdeteksi pada 12 transaksi boarding - Diteruskan ke Lini 1 untuk verifikasi tarif.',
    severity: 'HIGH',
  },
  {
    time: '10:15 AM',
    type: 'ALERT',
    msg: 'Bunker BBM KMP Portlink III: Konsumsi solar aktual +16.4% di atas baseline mil laut pada lintasan Merak–Bakauheni - Flagged untuk audit flowmeter.',
    severity: 'HIGH',
  },
  {
    time: '09:30 AM',
    type: 'LOG',
    msg: 'Rekonsiliasi Settlement Ferizy: 42.850 transaksi e-ticketing lintas Jawa–Sumatera cocok 100% dengan mutasi rekening escrow bank mitra.',
    severity: 'INFO',
  },
  {
    time: '08:45 AM',
    type: 'ALERT',
    msg: 'Klaim Subsidi PSO Cabang Kupang: 2 trip rute perintis mengalami deviasi jadwal >3 jam akibat cuaca - Dokumen berita acara syahbandar diminta.',
    severity: 'MEDIUM',
  },
  {
    time: 'Yesterday',
    type: 'ALERT',
    msg: 'Pengadaan Suku Cadang Galangan: Terdeteksi potensi duplikasi PO #PO-ASDP-2026-884 untuk overhaul mesin induk KMP Jatra II - Auto-hold sebelum approval Lini 2.',
    severity: 'HIGH',
  },
  {
    time: 'Yesterday',
    type: 'LOG',
    msg: 'Inspeksi Dermaga Eksekutif Bakauheni: Sensor beban movable bridge & sistem gate RFID beroperasi normal (Uptime: 99.9%).',
    severity: 'INFO',
  },
  {
    time: '2 days ago',
    type: 'LOG',
    msg: 'Penutupan Buku Bulanan Cabang Ketapang: Seluruh jurnal pendapatan penyeberangan & bagi hasil mitra pelabuhan tervalidasi sesuai SK-5.',
    severity: 'INFO',
  },
];

export const AI_ASDP_DRILLDOWN_DATA: Record<string, AIUseCaseDrilldown> = {
  'ferizy-manifest-recon': {
    id: 'ferizy-manifest-recon',
    metrics: [
      { label: 'Ferizy-Manifest Match Rate', value: '99.64%', trend: 'up' },
      { label: 'Unreconciled Boarding', value: '18 Tiket', trend: 'down' },
      { label: 'Tariff Class Accuracy', value: '99.82%', trend: 'up' },
    ],
    chart: {
      type: 'bar',
      title: 'Volume Kendaraan Tervalidasi per Lintasan Utama (Ribu Unit)',
      data: [
        { route: 'Merak-Bakauheni', yield: 310 },
        { route: 'Ketapang-Gilimanuk', yield: 245 },
        { route: 'Padangbai-Lembar', yield: 98 },
        { route: 'Kayangan-Pototano', yield: 76 },
        { route: 'Bajoe-Kolaka', yield: 54 },
      ],
    },
    findings: [
      {
        trip_id: 'FRZ-MRK-2026-081',
        route: 'Merak - Bakauheni',
        vessel: 'KMP Portlink',
        anomaly_type: 'Selisih Golongan Kendaraan (IV vs V)',
        risk: 'High',
        status: 'Inspection Required',
      },
      {
        trip_id: 'FRZ-KTG-2026-114',
        route: 'Ketapang - Gilimanuk',
        vessel: 'KMP Tunu Pratama Jaya',
        anomaly_type: 'Gate Scan Offline Delay (14 menit)',
        risk: 'Medium',
        status: 'Under Review',
      },
      {
        trip_id: 'FRZ-PDB-2026-039',
        route: 'Padangbai - Lembar',
        vessel: 'KMP Roditha',
        anomaly_type: 'Manifest & Escrow Match 100%',
        risk: 'Low',
        status: 'Verified Reconciled',
      },
    ],
  },
  'vessel-bunker-maintenance': {
    id: 'vessel-bunker-maintenance',
    metrics: [
      { label: 'Armada Siap Operasi', value: '97.8%', trend: 'up' },
      { label: 'Anomali Konsumsi BBM', value: '3 Kapal', trend: 'down' },
      { label: 'Akurasi Anggaran Docking', value: '98.4%', trend: 'up' },
    ],
    chart: {
      type: 'scatter',
      title: 'Jarak Tempuh (Mil Laut) vs Konsumsi Solar (Liter/Trip)',
      data: [
        { speed: 15, defect_area: 1180, consumption: 1180, label: 'KMP Legundi (Normal)' },
        { speed: 18, defect_area: 1390, consumption: 1390, label: 'KMP Sebuku (Normal)' },
        { speed: 16, defect_area: 1240, consumption: 1240, label: 'KMP Batumandi (Normal)' },
        { speed: 17, defect_area: 1680, consumption: 1680, label: 'KMP Portlink III (Anomali +16%)' },
        { speed: 22, defect_area: 2150, consumption: 2150, label: 'KMP Jatra II (Overconsumption)' },
        { speed: 14, defect_area: 1050, consumption: 1050, label: 'KMP Munic I (Optimal)' },
      ],
    },
    findings: [
      {
        vessel: 'KMP Portlink III',
        component: 'Main Engine & Flowmeter #2',
        variance: '+16.4% Konsumsi BBM',
        issue: 'Deviasi Kalibrasi Flowmeter Bunker',
        risk: 'High',
      },
      {
        vessel: 'KMP Jatra II',
        component: 'Auxiliary Generator & Hull',
        variance: '+11.2% Biaya Docking',
        issue: 'Penambahan Scope Penggantian Pelat Lambung',
        risk: 'Medium',
      },
      {
        vessel: 'KMP Legundi',
        component: 'Propulsion System',
        variance: '-1.2% Konsumsi BBM',
        issue: 'Operasi Dalam Batas Normal',
        risk: 'Low',
      },
    ],
  },
  'pso-subsidy-audit': {
    id: 'pso-subsidy-audit',
    metrics: [
      { label: 'Verifikasi Trip PSO', value: '99.1%', trend: 'up' },
      { label: 'Klaim Perlu Dokumen', value: '4 Trip', trend: 'down' },
      { label: 'Kepatuhan Realisasi Jadwal', value: '96.5%', trend: 'up' },
    ],
    chart: {
      type: 'bar',
      title: 'Realisasi Subsidi PSO per Wilayah Operasional (Miliar IDR)',
      data: [
        { region: 'Cabang Kupang', realized: 48 },
        { region: 'Cabang Ambon', realized: 36 },
        { region: 'Cabang Ternate', realized: 29 },
        { region: 'Cabang Sorong', realized: 24 },
        { region: 'Cabang Bitung', realized: 19 },
      ],
    },
    findings: [
      {
        claim_id: 'PSO-KPG-2026-019',
        route: 'Kupang - Rote (Perintis)',
        schedule_status: 'Delay 3.5 Jam (Cuaca)',
        variance: 'Menunggu Berita Acara Syahbandar',
        risk: 'Medium',
        status: 'Under Audit',
      },
      {
        claim_id: 'PSO-AMB-2026-044',
        route: 'Ambon - Banda Naira',
        schedule_status: 'Sesuai Jadwal Kemenhub',
        variance: '0.0% (Within SLA)',
        risk: 'Low',
        status: 'Verified Reconciled',
      },
      {
        claim_id: 'PSO-TRN-2026-027',
        route: 'Ternate - Sofifi',
        schedule_status: 'Sesuai Jadwal Kemenhub',
        variance: '0.0% (Within SLA)',
        risk: 'Low',
        status: 'Verified Reconciled',
      },
    ],
  },
  'sparepart-port-procurement': {
    id: 'sparepart-port-procurement',
    metrics: [
      { label: 'Kepatuhan Harga Kontrak', value: '99.2%', trend: 'up' },
      { label: 'Potensi Duplikasi PO', value: '2 Dokumen', trend: 'down' },
      { label: 'Akurasi Aset Dermaga', value: '99.5%', trend: 'up' },
    ],
    chart: {
      type: 'radar',
      title: 'Evaluasi Kontrol Pengadaan & Aset Pelabuhan',
      data: [
        { subject: '3-Way Match PO', A: 94, B: 95, fullMark: 100 },
        { subject: 'Harga Kontrak Vendor', A: 88, B: 92, fullMark: 100 },
        { subject: 'Stok Suku Cadang', A: 91, B: 90, fullMark: 100 },
        { subject: 'Kapitalisasi Capex', A: 85, B: 90, fullMark: 100 },
        { subject: 'Otorisasi Lini 1-2', A: 96, B: 95, fullMark: 100 },
      ],
    },
    findings: [
      {
        po_number: 'PO-ASDP-2026-884',
        category: 'Suku Cadang Mesin Induk',
        vendor: 'PT Galangan Nusantara',
        variance: 'Terdeteksi Duplikasi Nomor Item',
        risk: 'High',
        status: 'Quarantined',
      },
      {
        po_number: 'PO-ASDP-2026-901',
        category: 'Perawatan Movable Bridge',
        vendor: 'CV Teknik Dermaga',
        variance: '+6.2% di Atas HPS Kontrak',
        risk: 'Medium',
        status: 'Under Review',
      },
      {
        po_number: 'PO-ASDP-2026-915',
        category: 'Peralatan Keselamatan Pelayaran',
        vendor: 'PT Maritim Jaya',
        variance: 'Sesuai Kontrak Payung',
        risk: 'Low',
        status: 'Within Contract Pricing',
      },
    ],
  },
};
