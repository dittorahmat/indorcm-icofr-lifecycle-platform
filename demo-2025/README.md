# Panduan Demo Upload BPM (OCR) & RCM — Tahun 2025

Folder ini berisi dataset demo **Tahun 2025** yang disesuaikan dengan daftar **FSLI** dan **No. GL** yang masih kosong (belum memiliki BPM) pada database scoping 2025 (`org-bumn-default`).

---

## 1. Instruksi Upload Gambar BPM (OCR)

Upload masing-masing gambar BPM berikut melalui menu **BPM Visualization / Upload OCR** pada **Tahun 2025** sesuai pasangan **FSLI** dan **No. GL** di bawah ini:

| No | File Gambar BPM | FSLI | No. GL / Account | Nama Proses Bisnis |
|---|---|---|---|---|
| 1 | `01-bpm-biaya-pengadaan-it.png` | `1. Jasa Pengolahan Teknologi, Sistem, dan Informasi (TSI)` | `9401-0002` (`Biaya Pengadaan IT`) | Pengadaan & Pembayaran Jasa IT (TSI) |
| 2 | `02-bpm-pendapatan-bunga-pembiayaan.png` | `(1) PENDAPATAN` | `40010-000100` (`Pendapatan Bunga Pembiayaan Langsung`) | Pengakuan & Penagihan Pendapatan Bunga |
| 3 | `03-bpm-penempatan-bank-indonesia.png` | `1. Dari Bank Indonesia` | `50010-000100` | Pengelolaan Beban & Kewajiban Bank Indonesia |

> **Catatan:** Setelah upload OCR selesai, pastikan kode langkah BPM (`1.1`–`1.4`, `2.1`–`2.4`, `3.1`–`3.4`) terbaca sesuai gambar agar otomatis terhubung saat upload RCM TLC.

---

## 2. Instruksi Upload File RCM (Dipisah per Kategori)

Setelah ke-3 BPM di atas tersimpan di Tahun 2025, upload file RCM berikut pada menu **RCM Upload** (periode efektif `2025`):

1. **`rcm-tlc-2025.csv`** (Transaction Level Controls)
   - Terhubung langsung ke 3 BPM & FSLI/GL di atas.
   - **Highlight Demo:** Node **`1.2` (Otorisasi Anggaran & Vendor IT)** pada BPM 1 memiliki **2 risiko & 2 kontrol** (`CTRL-TLC-TSI-01A` dan `CTRL-TLC-TSI-01B`).
2. **`rcm-itgc-2025.csv`** (IT General Controls)
   - Mencakup domain *Access Management*, *Change Management*, dan *Computer Operations* untuk `Core Banking System`, `ERP Procurement`, dan `ERP Finance`.
3. **`rcm-elc-2025.csv`** (Entity Level Controls)
   - Mencakup Prinsip COSO `1`, `6`, dan `16`.
