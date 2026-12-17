# Panduan Demo Upload BPM (OCR) & RCM — Tahun 2025

Folder ini berisi dataset demo **Tahun 2025** yang disesuaikan dengan daftar **FSLI** dan **No. GL** yang tampil di halaman BPM Workflow 2025.

---

## 1. Instruksi Upload Gambar BPM (OCR)

Upload masing-masing gambar BPM berikut melalui menu **BPM Visualization / Upload OCR** pada **Tahun 2025** sesuai pasangan **FSLI** dan **No. GL** di bawah ini:

| No | File Gambar BPM | FSLI | No. GL / Account | Nama Proses Bisnis |
|---|---|---|---|---|
| 1 | `01-bpm-penempatan-bank-indonesia.png` | `PENEMPATAN PADA BANK INDONESIA` | `10008-000324` (`Giro Bank Indonesia`) | Pengelolaan Giro & Penempatan Bank Indonesia |
| 2 | `02-bpm-aset-tetap-inventaris.png` | `ASET TETAP DAN INVENTARIS` | `10020-000102` (`Aset Tetap dan Inventaris`) | Pengadaan & Kapitalisasi Aset Tetap |
| 3 | `03-bpm-pendapatan-bunga.png` | `1. PENDAPATAN BUNGA/IMBALAN HASIL` | `40013-000104` | Pengakuan & Rekonsiliasi Pendapatan Bunga |

> **Catatan:** Setelah upload OCR selesai, pastikan kode langkah BPM (`1.1`–`1.4`, `2.1`–`2.4`, `3.1`–`3.4`) terbaca sesuai gambar agar otomatis terhubung saat upload RCM TLC.

---

## 2. Instruksi Upload File RCM (Dipisah per Kategori)

Setelah ke-3 BPM di atas tersimpan di Tahun 2025, upload file RCM berikut pada menu **RCM Upload** (periode efektif `2025`):

1. **`rcm-tlc-2025.csv`** (Transaction Level Controls)
   - Terhubung langsung ke 3 BPM & FSLI/GL di atas.
   - **Highlight Demo:** Node **`1.2` (Otorisasi & Settlement BI-RTGS)** pada BPM 1 memiliki **2 risiko & 2 kontrol** (`CTRL-TLC-BI-01A` dan `CTRL-TLC-BI-01B`).
2. **`rcm-itgc-2025.csv`** (IT General Controls)
   - Mencakup domain *Access Management*, *Change Management*, dan *Computer Operations*.
3. **`rcm-elc-2025.csv`** (Entity Level Controls)
   - Mencakup Prinsip COSO `1`, `6`, dan `16`.
