import fs from 'node:fs';
import path from 'node:path';
import sharp from 'sharp';

const outDir = path.resolve('demo-2027');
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
    <ellipse cx="${cx}" cy="${cy}" rx="${rx}" ry="${ry}" fill="#EFF6FF" stroke="#1D4ED8" stroke-width="2.5"/>
    ${drawText(cx, cy, label, { size: 14, weight: '700', fill: '#1E3A8A', maxChars: 14 })}
  `;
}

function rect(cx, cy, w, h, code, label) {
  const x = cx - w / 2;
  const y = cy - h / 2;
  return `
    <rect x="${x}" y="${y}" width="${w}" height="${h}" rx="8" fill="#FFFFFF" stroke="#0F172A" stroke-width="2.5"/>
    <rect x="${x}" y="${y}" width="44" height="22" rx="4" fill="#0F172A"/>
    <text x="${x + 22}" y="${y + 16}" text-anchor="middle" font-family="Arial, sans-serif" font-size="12" font-weight="700" fill="#FFFFFF">${escapeXml(code)}</text>
    ${drawText(cx, cy + 8, label, { size: 13.5, weight: '600', maxChars: 22 })}
  `;
}

function diamond(cx, cy, w, h, code, label) {
  const pts = `${cx},${cy - h / 2} ${cx + w / 2},${cy} ${cx},${cy + h / 2} ${cx - w / 2},${cy}`;
  return `
    <polygon points="${pts}" fill="#FEF3C7" stroke="#B45309" stroke-width="2.5"/>
    ${drawText(cx, cy, `${code}: ${label}`, { size: 12.5, weight: '700', fill: '#78350F', maxChars: 16 })}
  `;
}

function hexagon(cx, cy, w, h, label) {
  const dx = w * 0.2;
  const pts = `${cx - w / 2 + dx},${cy - h / 2} ${cx + w / 2 - dx},${cy - h / 2} ${cx + w / 2},${cy} ${cx + w / 2 - dx},${cy + h / 2} ${cx - w / 2 + dx},${cy + h / 2} ${cx - w / 2},${cy}`;
  return `
    <polygon points="${pts}" fill="#FEE2E2" stroke="#B91C1C" stroke-width="2.5"/>
    ${drawText(cx, cy, label, { size: 12.5, weight: '700', fill: '#7F1D1D', maxChars: 18 })}
  `;
}

function cylinder(cx, cy, w, h, label) {
  const x = cx - w / 2;
  const y = cy - h / 2;
  const ry = 9;
  return `
    <path d="M${x},${y + ry} L${x},${y + h - ry} A${w / 2},${ry} 0 0,0 ${x + w},${y + h - ry} L${x + w},${y + ry}" fill="#ECFDF5" stroke="#047857" stroke-width="2.5"/>
    <ellipse cx="${cx}" cy="${y + ry}" rx="${w / 2}" ry="${ry}" fill="#D1FAE5" stroke="#047857" stroke-width="2.5"/>
    ${drawText(cx, cy + 6, label, { size: 12.5, weight: '700', fill: '#065F46', maxChars: 18 })}
  `;
}

function archive(cx, cy, w, h, label) {
  const pts = `${cx - w / 2},${cy - h / 2} ${cx + w / 2},${cy - h / 2} ${cx},${cy + h / 2}`;
  return `
    <polygon points="${pts}" fill="#F3F4F6" stroke="#374151" stroke-width="2.5"/>
    ${drawText(cx, cy - 12, label, { size: 11.5, weight: '700', fill: '#111827', maxChars: 14 })}
  `;
}

function arrow(points, label = '') {
  const ptsStr = points.map(([x, y]) => `${x},${y}`).join(' ');
  const mid = points[Math.floor(points.length / 2)];
  const prev = points[Math.floor(points.length / 2) - 1] ?? mid;
  const lx = (mid[0] + prev[0]) / 2;
  const ly = (mid[1] + prev[1]) / 2;
  return `
    <polyline points="${ptsStr}" fill="none" stroke="#334155" stroke-width="2.2" marker-end="url(#arrow)"/>
    ${label ? `<rect x="${lx - 18}" y="${ly - 10}" width="36" height="18" fill="#FFFFFF"/><text x="${lx}" y="${ly + 4}" text-anchor="middle" font-family="Arial, sans-serif" font-size="12" font-weight="700" fill="#334155">${escapeXml(label)}</text>` : ''}
  `;
}

function buildSvg({ title, subtitle, lanes, body }) {
  return `<?xml version="1.0" encoding="UTF-8"?>
<svg xmlns="http://www.w3.org/2000/svg" width="1600" height="900" viewBox="0 0 1600 900">
  <defs>
    <marker id="arrow" viewBox="0 0 10 10" refX="9" refY="5" markerWidth="7" markerHeight="7" orient="auto-start-reverse">
      <path d="M 0 1 L 10 5 L 0 9 z" fill="#334155"/>
    </marker>
  </defs>
  <rect width="1600" height="900" fill="#FFFFFF"/>
  <rect x="24" y="18" width="1552" height="76" rx="8" fill="#F8FAFC" stroke="#CBD5E1" stroke-width="2"/>
  <text x="48" y="50" font-family="Arial, Helvetica, sans-serif" font-size="24" font-weight="700" fill="#0F172A">${escapeXml(title)}</text>
  <text x="48" y="76" font-family="Arial, Helvetica, sans-serif" font-size="15" font-weight="600" fill="#475569">${escapeXml(subtitle)}</text>
  ${drawColumnSwimlanes(lanes)}
  ${body}
</svg>`;
}

// 3 vertical columns: Col 0 center x = 282, Col 1 center x = 800, Col 2 center x = 1317
const COL_X = [282, 800, 1317];

const diagrams = [
  {
    file: '01-bpm-penempatan-bank-lain.png',
    title: 'BPM: Penempatan & Rekonsiliasi Antarbank',
    subtitle: 'FSLI: Penempatan pada Bank Lain | GL: 12070-000318 | Tahun 2027',
    lanes: ['Treasury Dealer', 'Kepala Divisi Treasury', 'Back Office Treasury'],
    body: [
      oval(COL_X[0], 240, 68, 34, 'Mulai'),
      arrow([[COL_X[0], 274], [COL_X[0], 330]]),
      rect(COL_X[0], 380, 220, 96, '1.1', 'Pengajuan & Deal Ticket Penempatan'),
      archive(COL_X[0], 545, 145, 70, 'Arsip Deal Ticket'),
      arrow([[COL_X[0], 428], [COL_X[0], 510]]),
      arrow([[COL_X[0] + 110, 380], [COL_X[1] - 105, 380]]),
      diamond(COL_X[1], 380, 210, 114, '1.2', 'Otorisasi Limit Counterparty'),
      hexagon(COL_X[1], 560, 230, 84, 'Risiko: Limit Counterparty Terlampaui'),
      arrow([[COL_X[1], 437], [COL_X[1], 518]]),
      arrow([[COL_X[1] + 105, 380], [COL_X[2] - 110, 380]], 'Ya'),
      rect(COL_X[2], 380, 220, 96, '1.3', 'Eksekusi Transfer RTGS / BI-FAST'),
      cylinder(COL_X[2] - 120, 560, 185, 72, 'Treasury System & Core Banking'),
      arrow([[COL_X[2], 428], [COL_X[2], 515]]),
      rect(COL_X[2], 565, 220, 96, '1.4', 'Rekonsiliasi Rekening Nostro Harian'),
      arrow([[COL_X[2], 613], [COL_X[2], 680]]),
      oval(COL_X[2], 720, 68, 34, 'Selesai'),
    ].join('\n'),
  },
  {
    file: '02-bpm-surat-berharga.png',
    title: 'BPM: Pembelian, Valuasi & Pencatatan Surat Berharga',
    subtitle: 'FSLI: Surat Berharga yang dimiliki | GL: 12071-000090 | Tahun 2027',
    lanes: ['Treasury / Investment Dealer', 'Komite Investasi', 'Settlement & Akuntansi'],
    body: [
      oval(COL_X[0], 240, 68, 34, 'Mulai'),
      arrow([[COL_X[0], 274], [COL_X[0], 330]]),
      rect(COL_X[0], 380, 220, 96, '2.1', 'Analisis & Pembelian Surat Berharga'),
      archive(COL_X[0], 545, 150, 70, 'Arsip Trade Confirmation'),
      arrow([[COL_X[0], 428], [COL_X[0], 510]]),
      arrow([[COL_X[0] + 110, 380], [COL_X[1] - 105, 380]]),
      diamond(COL_X[1], 380, 210, 114, '2.2', 'Persetujuan Komite Investasi'),
      arrow([[COL_X[1] + 105, 380], [COL_X[2] - 110, 380]], 'Ya'),
      rect(COL_X[2], 380, 220, 96, '2.3', 'Settlement KSEI / BI-SSSS'),
      cylinder(COL_X[2] - 120, 560, 185, 72, 'Treasury System & Bloomberg'),
      arrow([[COL_X[2], 428], [COL_X[2], 515]]),
      rect(COL_X[2], 565, 220, 96, '2.4', 'Valuasi Mark-to-Market & Jurnal'),
      hexagon(COL_X[1], 565, 230, 84, 'Risiko: Salah Valuasi Harga Pasar'),
      arrow([[COL_X[2] - 110, 565], [COL_X[1] + 115, 565]]),
      arrow([[COL_X[2], 613], [COL_X[2], 680]]),
      oval(COL_X[2], 720, 68, 34, 'Selesai'),
    ].join('\n'),
  },
  {
    file: '03-bpm-deposito-konvensional.png',
    title: 'BPM: Pembukaan, Perpanjangan & Pencairan Deposito',
    subtitle: 'FSLI: Deposito Berdasarkan Prinsip Konvensional | GL: 20002-000104 | Tahun 2027',
    lanes: ['Customer Service / Cabang', 'Pemimpin Cabang / Treasury', 'Operasional Dana'],
    body: [
      oval(COL_X[0], 240, 68, 34, 'Mulai'),
      arrow([[COL_X[0], 274], [COL_X[0], 330]]),
      rect(COL_X[0], 380, 220, 96, '3.1', 'Verifikasi KYC & Aplikasi Deposito'),
      archive(COL_X[0], 545, 150, 70, 'Arsip Bilyet & Form KYC'),
      arrow([[COL_X[0], 428], [COL_X[0], 510]]),
      arrow([[COL_X[0] + 110, 380], [COL_X[1] - 105, 380]]),
      diamond(COL_X[1], 380, 210, 114, '3.2', 'Otorisasi Suku Bunga Khusus'),
      hexagon(COL_X[1], 560, 230, 84, 'Risiko: Suku Bunga Tanpa Otorisasi'),
      arrow([[COL_X[1], 437], [COL_X[1], 518]]),
      arrow([[COL_X[1] + 105, 380], [COL_X[2] - 110, 380]], 'Ya'),
      rect(COL_X[2], 380, 220, 96, '3.3', 'Penerbitan Bilyet & Posting Core'),
      cylinder(COL_X[2] - 120, 560, 185, 72, 'Core Banking System'),
      arrow([[COL_X[2], 428], [COL_X[2], 515]]),
      rect(COL_X[2], 565, 220, 96, '3.4', 'Akrual Bunga & Pencairan Jatuh Tempo'),
      arrow([[COL_X[2], 613], [COL_X[2], 680]]),
      oval(COL_X[2], 720, 68, 34, 'Selesai'),
    ].join('\n'),
  },
];

for (const diagram of diagrams) {
  const svg = buildSvg(diagram);
  const outPath = path.join(outDir, diagram.file);
  await sharp(Buffer.from(svg)).png().toFile(outPath);
  console.log('Generated:', outPath);
}
