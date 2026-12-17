import fs from 'node:fs';
import path from 'node:path';
import sharp from 'sharp';

const outDir = path.resolve('demo-2025');
fs.mkdirSync(outDir, { recursive: true });

function escapeXml(text) {
  return text.replace(/&/g, '&amp;').replace(/</g, '&lt;').replace(/>/g, '&gt;');
}

function wrapLines(text, maxChars = 20) {
  const words = text.split(' ');
  const lines = [];
  let current = '';
  for (const word of words) {
    if ((current + ' ' + word).trim().length > maxChars && current) {
      lines.push(current);
      current = word;
    } else {
      current = (current + ' ' + word).trim();
    }
  }
  if (current) lines.push(current);
  return lines;
}

function drawText(x, y, text, { size = 14, weight = '600', fill = '#0F172A', maxChars = 20 } = {}) {
  const lines = wrapLines(text, maxChars);
  const lineHeight = size * 1.25;
  const startY = y - ((lines.length - 1) * lineHeight) / 2 + size * 0.35;
  return lines
    .map(
      (line, idx) =>
        `<text x="${x}" y="${startY + idx * lineHeight}" text-anchor="middle" font-family="Arial, Helvetica, sans-serif" font-size="${size}" font-weight="${weight}" fill="${fill}">${escapeXml(line)}</text>`
    )
    .join('\n');
}

function drawColumnSwimlanes(lanes) {
  const startX = 24;
  const topY = 112;
  const headerHeight = 56;
  const laneHeight = 764;
  const colWidth = 1552 / lanes.length;
  return lanes
    .map((laneName, idx) => {
      const x = startX + idx * colWidth;
      const bg = idx % 2 === 0 ? '#FFFFFF' : '#F8FAFC';
      return `
        <rect x="${x}" y="${topY}" width="${colWidth}" height="${laneHeight}" fill="${bg}" stroke="#94A3B8" stroke-width="2"/>
        <rect x="${x}" y="${topY}" width="${colWidth}" height="${headerHeight}" fill="#E2E8F0" stroke="#94A3B8" stroke-width="2"/>
        ${drawText(x + colWidth / 2, topY + headerHeight / 2, laneName, { size: 16, weight: '700', fill: '#0F172A', maxChars: 28 })}
      `;
    })
    .join('\n');
}

function oval(cx, cy, rx, ry, label) {
  return `
    <ellipse cx="${cx}" cy="${cy}" rx="${rx}" ry="${ry}" fill="#ECFDF5" stroke="#059669" stroke-width="3"/>
    ${drawText(cx, cy, label, { size: 14, weight: '700', fill: '#065F46', maxChars: 18 })}
  `;
}

function taskBox(x, y, w, h, code, title, isControl = false) {
  const fill = isControl ? '#EFF6FF' : '#FFFFFF';
  const stroke = isControl ? '#1D4ED8' : '#334155';
  const badgeFill = isControl ? '#1D4ED8' : '#475569';
  return `
    <rect x="${x}" y="${y}" width="${w}" height="${h}" rx="12" fill="${fill}" stroke="${stroke}" stroke-width="2.5"/>
    <rect x="${x + 10}" y="${y + 10}" width="54" height="24" rx="6" fill="${badgeFill}"/>
    <text x="${x + 37}" y="${y + 26}" text-anchor="middle" font-family="Arial, Helvetica, sans-serif" font-size="12" font-weight="700" fill="#FFFFFF">${escapeXml(code)}</text>
    ${drawText(x + w / 2, y + h / 2 + 12, title, { size: 14, weight: '600', fill: '#0F172A', maxChars: 22 })}
  `;
}

function diamond(cx, cy, r, label) {
  const pts = `${cx},${cy - r} ${cx + r},${cy} ${cx},${cy + r} ${cx - r},${cy}`;
  return `
    <polygon points="${pts}" fill="#FEF3C7" stroke="#D97706" stroke-width="2.5"/>
    ${drawText(cx, cy, label, { size: 13, weight: '700', fill: '#92400E', maxChars: 14 })}
  `;
}

function arrow(x1, y1, x2, y2, label = '') {
  const midX = (x1 + x2) / 2;
  const midY = (y1 + y2) / 2;
  return `
    <line x1="${x1}" y1="${y1}" x2="${x2}" y2="${y2}" stroke="#334155" stroke-width="2.5" marker-end="url(#arrow)"/>
    ${label ? `<rect x="${midX - 24}" y="${midY - 12}" width="48" height="22" rx="4" fill="#FFFFFF"/><text x="${midX}" y="${midY + 4}" text-anchor="middle" font-family="Arial, Helvetica, sans-serif" font-size="12" font-weight="700" fill="#334155">${escapeXml(label)}</text>` : ''}
  `;
}

function buildSvg({ title, subtitle, lanes, nodes, edges }) {
  return `<?xml version="1.0" encoding="UTF-8"?>
<svg xmlns="http://www.w3.org/2000/svg" width="1600" height="900" viewBox="0 0 1600 900">
  <defs>
    <marker id="arrow" viewBox="0 0 10 10" refX="9" refY="5" markerWidth="8" markerHeight="8" orient="auto-start-reverse">
      <path d="M 0 1 L 10 5 L 0 9 z" fill="#334155"/>
    </marker>
  </defs>
  <rect width="1600" height="900" fill="#F1F5F9"/>
  <rect x="24" y="20" width="1552" height="76" rx="10" fill="#0F172A"/>
  <text x="48" y="54" font-family="Arial, Helvetica, sans-serif" font-size="22" font-weight="700" fill="#FFFFFF">${escapeXml(title)}</text>
  <text x="48" y="80" font-family="Arial, Helvetica, sans-serif" font-size="14" font-weight="500" fill="#CBD5E1">${escapeXml(subtitle)}</text>
  ${drawColumnSwimlanes(lanes)}
  ${edges.join('\n')}
  ${nodes.join('\n')}
</svg>`;
}

const diagrams = [
  {
    filename: '01-bpm-biaya-pengadaan-it.png',
    title: 'BPM 1: Pengadaan & Pembayaran Jasa IT (TSI)',
    subtitle: 'FSLI: 1. Jasa Pengolahan Teknologi, Sistem, dan Informasi (TSI) | GL: 9401-0002 | Tahun 2025',
    lanes: ['Divisi IT / User', 'Divisi Pengadaan', 'Akuntansi & Keuangan'],
    nodes: [
      oval(280, 225, 95, 38, 'Mulai'),
      taskBox(160, 315, 240, 100, '1.1', 'Permintaan Pengadaan Jasa IT'),
      taskBox(680, 315, 240, 100, '1.2', 'Otorisasi Anggaran & Vendor IT', true),
      diamond(800, 505, 58, 'Disetujui?'),
      taskBox(160, 625, 240, 100, '1.3', 'Penerimaan Jasa & BAST'),
      taskBox(1200, 625, 240, 100, '1.4', 'Verifikasi Invoice & Beban TSI', true),
      oval(1320, 795, 95, 38, 'Selesai'),
    ],
    edges: [
      arrow(280, 263, 280, 315),
      arrow(400, 365, 680, 365),
      arrow(800, 415, 800, 447),
      arrow(742, 505, 280, 625, 'Ya'),
      arrow(400, 675, 1200, 675),
      arrow(1320, 725, 1320, 757),
    ],
  },
  {
    filename: '02-bpm-pendapatan-bunga-pembiayaan.png',
    title: 'BPM 2: Pengakuan & Penagihan Pendapatan Bunga',
    subtitle: 'FSLI: (1) PENDAPATAN | GL: 40010-000100 | Tahun 2025',
    lanes: ['Operasional Pembiayaan', 'Treasury / Risk', 'Akuntansi Keuangan'],
    nodes: [
      oval(280, 225, 95, 38, 'Mulai'),
      taskBox(160, 315, 240, 100, '2.1', 'Perhitungan Akrual Bunga Pembiayaan'),
      taskBox(680, 315, 240, 100, '2.2', 'Validasi Suku Bunga & Jadwal', true),
      diamond(800, 505, 58, 'Sesuai?'),
      taskBox(1200, 455, 240, 100, '2.3', 'Jurnal Pendapatan Bunga'),
      taskBox(1200, 625, 240, 100, '2.4', 'Rekonsiliasi Pendapatan Bulanan', true),
      oval(1320, 795, 95, 38, 'Selesai'),
    ],
    edges: [
      arrow(280, 263, 280, 315),
      arrow(400, 365, 680, 365),
      arrow(800, 415, 800, 447),
      arrow(858, 505, 1200, 505, 'Ya'),
      arrow(1320, 555, 1320, 625),
      arrow(1320, 725, 1320, 757),
    ],
  },
  {
    filename: '03-bpm-penempatan-bank-indonesia.png',
    title: 'BPM 3: Pengelolaan Beban & Kewajiban Bank Indonesia',
    subtitle: 'FSLI: 1. Dari Bank Indonesia | GL: 50010-000100 | Tahun 2025',
    lanes: ['Treasury Front Office', 'Back Office Settlement', 'Akuntansi Keuangan'],
    nodes: [
      oval(280, 225, 95, 38, 'Mulai'),
      taskBox(160, 315, 240, 100, '3.1', 'Identifikasi Kewajiban & Biaya BI'),
      taskBox(680, 315, 240, 100, '3.2', 'Otorisasi Settlement BI-RTGS', true),
      diamond(800, 505, 58, 'Otorisasi?'),
      taskBox(1200, 455, 240, 100, '3.3', 'Rekonsiliasi Rekening Giro BI', true),
      taskBox(1200, 625, 240, 100, '3.4', 'Jurnal Penyesuaian Akhir Bulan'),
      oval(1320, 795, 95, 38, 'Selesai'),
    ],
    edges: [
      arrow(280, 263, 280, 315),
      arrow(400, 365, 680, 365),
      arrow(800, 415, 800, 447),
      arrow(858, 505, 1200, 505, 'Ya'),
      arrow(1320, 555, 1320, 625),
      arrow(1320, 725, 1320, 757),
    ],
  },
];

for (const d of diagrams) {
  const svg = buildSvg(d);
  const outPath = path.join(outDir, d.filename);
  await sharp(Buffer.from(svg)).png().toFile(outPath);
  console.log('Generated:', outPath);
}
