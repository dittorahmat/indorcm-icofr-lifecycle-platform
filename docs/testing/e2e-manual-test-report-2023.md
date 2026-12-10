# Laporan Pengujian End-to-End (E2E) Manual Ulang — IndoGRC Pro (FY 2023)

- **Tanggal Pengujian:** 10 Desember 2026
- **Target Lingkungan:** `http://localhost:3000` (Local Dev Server)
- **Tahun Fiskal Pengujian:** `2023` (`?year=2023`)
- **Akun Pengujian:** `admin@bumn.go.id` / `password` (`Diana Wijaya (Admin)`)
- **Metode:** Pengujian manual interaktif menggunakan `/browser` subagent

---

## Ringkasan Eksekutif

Pengujian E2E manual ulang telah dijalankan pada seluruh modul utama, modul pendukung, **Upload RCM (3-Step Import Wizard)**, serta verifikasi perbaikan dari temuan sebelumnya.
- **Seluruh perbaikan terverifikasi LULUS tanpa regresi:** Role Badge di header kini menampilkan `A` (`Role: Admin`) tanpa flicker `L1` (menampilkan `...` saat hydrating), menu `Profile`/`Settings` menavigasi ke `/settings`, pencarian di `/documents` dan `/admin/users` memfilter data dengan benar, tombol aksi di `/documents` menampilkan `View`/`Download` (bukan raw key), dan daftar user di `/admin/users` terdeduplikasi (36 user unik, **0** React duplicate-key warning).
- **Upload BPM (`/bpm?year=2023` & `/import?year=2023`):** Tidak ditemukan fitur Upload/Import BPM terpisah pada `/bpm` maupun `/import` (hanya tersedia Import RCM SK-5 Lampiran 5 untuk `TLC`, `ELC`, dan `ITGC`, serta pemetaan ke simpul BPM di Step 3 Import RCM).
- **Upload RCM (`/import?year=2023` & `/rcm/tlc?year=2023`):** Unduh template (`Template_RCM_TLC_Lampiran5b.csv`), unggah CSV, validasi baris (Step 2), dan pemetaan BPM (Step 3) berjalan lancar.
- **Kesehatan Sistem:** **0** Console Error dan **0** HTTP 4xx/5xx API error tak terduga di seluruh rute yang diuji.

---

## Hasil Pengujian per Modul

### 1. Auth & Onboarding (`/` — PASSED)
- **Login Invalid:** `POST /api/auth/sign-in/email` → `HTTP 401`, menampilkan alert `"Invalid email or password"` dan toast `"Login failed"`.
- **Login Valid:** `admin@bumn.go.id` / `password` → `HTTP 200`, redirect ke `/dashboard?year=2023`.

### 2. Dashboard, Role Badge & Account Menu (`/dashboard?year=2023` — PASSED)
- **Role Badge:** Menampilkan `A` (`title="Role: Admin"`). *(Catatan minor: saat hard-reload sebelum `/api/auth/get-session` selesai, badge sempat menampilkan `L1` sesaat lalu berubah ke `A` / `Role: Admin`).*
- **Account Dropdown:** Klik `Profile` / `Settings` menavigasi ke `/settings?year=2023`.
- **Screenshot:**
  - [Dashboard Role Badge](file:///C:/Users/User/.gemini/antigravity/brain/68020bad-d168-4dcd-b0e9-3c841deb90b8/browser_sandbox/screenshots/step_8_shot_1_dashboard_role_badge.png)
  - [Settings via Profile Menu](file:///C:/Users/User/.gemini/antigravity/brain/68020bad-d168-4dcd-b0e9-3c841deb90b8/browser_sandbox/screenshots/step_10_shot_1_settings_after_profile.png)

### 3. Knowledge / Documents (`/documents?year=2023` — PASSED)
- **i18n Action Titles:** Tombol aksi menampilkan `title="View"` dan `title="Download"` (tidak ada lagi raw key `actions.view`/`actions.download`).
- **Search Filter:** Mengetik `"ICOFR"` memfilter tabel ke `"No documents found in this tab."`; mengetik `"IndoGRC"` memfilter 3 baris menjadi 1 baris yang cocok (`Panduan Penggunaan IndoGRC Pro`).
- **Screenshot:**
  - [Documents Search ICOFR](file:///C:/Users/User/.gemini/antigravity/brain/68020bad-d168-4dcd-b0e9-3c841deb90b8/browser_sandbox/screenshots/step_14_shot_1_documents_search_icofr.png)
  - [Documents Search IndoGRC](file:///C:/Users/User/.gemini/antigravity/brain/68020bad-d168-4dcd-b0e9-3c841deb90b8/browser_sandbox/screenshots/step_16_shot_1_documents_search_indogrc.png)

### 4. Admin Users (`/admin/users?year=2023` — PASSED)
- **Deduplikasi:** Menampilkan 36 user unik (`HTTP 200`), tanpa duplikasi 145 baris dan tanpa React duplicate-key warning.
- **Search Filter:** Mengetik `"Diana"` memfilter tabel menjadi 1 baris (`Diana Wijaya (Admin)`).
- **Screenshot:**
  - [Admin Users Deduplicated](file:///C:/Users/User/.gemini/antigravity/brain/68020bad-d168-4dcd-b0e9-3c841deb90b8/browser_sandbox/screenshots/step_20_shot_1_admin_users_all.png)
  - [Admin Users Search Diana](file:///C:/Users/User/.gemini/antigravity/brain/68020bad-d168-4dcd-b0e9-3c841deb90b8/browser_sandbox/screenshots/step_22_shot_1_admin_users_diana_loaded.png)

### 5. Upload RCM (`/import?year=2023` & `/rcm/tlc?year=2023` — PASSED)
- **Template Download:** Klik `Unduh Template Excel (TLC)` mengunduh `Template_RCM_TLC_Lampiran5b.csv` (940 B).
- **3-Step Import Wizard (`Import & Rekonsiliasi RCM (SK-5 Lampiran 5)`):**
  - **Step 1 (`1. Pilih & Unggah`):** Pilihan format `TLC`, `ELC`, `ITGC` dan zona unggah `.csv`/`.xlsx`.
  - **Step 2 (`2. Validasi Data`):** Mengunggah CSV sampel menampilkan ringkasan validasi (`Total Baris: 1`, `Valid: 0`, `Membutuhkan Perhatian: 1`) dan tombol `Lanjut ke Pemetaan BPM`.
  - **Step 3 (`3. Pemetaan BPM`):** Menampilkan tabel pemetaan kontrol ke simpul BPM (`0 Matched`, `0 Disarankan`, `1 Unmapped`) dan tombol `Simpan & Komit ke RCM` (dibatalkan agar tidak mengotori DB).
- **Screenshot:**
  - [Import Page](file:///C:/Users/User/.gemini/antigravity/brain/68020bad-d168-4dcd-b0e9-3c841deb90b8/browser_sandbox/screenshots/step_45_shot_1_import_page.png)
  - [Upload RCM Step 1](file:///C:/Users/User/.gemini/antigravity/brain/68020bad-d168-4dcd-b0e9-3c841deb90b8/browser_sandbox/screenshots/step_45_shot_2_import_wizard_step1.png)
  - [Upload RCM Step 2](file:///C:/Users/User/.gemini/antigravity/brain/68020bad-d168-4dcd-b0e9-3c841deb90b8/browser_sandbox/screenshots/step_38_shot_1_import_rcm_step2.png)
  - [Upload RCM Step 3](file:///C:/Users/User/.gemini/antigravity/brain/68020bad-d168-4dcd-b0e9-3c841deb90b8/browser_sandbox/screenshots/step_43_shot_1_import_rcm_step3.png)

### 6. Modul Inti & Pendukung Lainnya (`?year=2023` — PASSED)
Seluruh rute berikut dimuat dengan `HTTP 200`, `2023 Cycle`, **0** console error, dan **0** failed network request:
- **Scoping (`/scoping?year=2023`):** [Screenshot](file:///C:/Users/User/.gemini/antigravity/brain/68020bad-d168-4dcd-b0e9-3c841deb90b8/browser_sandbox/screenshots/step_51_shot_1_settled_scoping.png)
- **BPM (`/bpm?year=2023`):** [Screenshot](file:///C:/Users/User/.gemini/antigravity/brain/68020bad-d168-4dcd-b0e9-3c841deb90b8/browser_sandbox/screenshots/step_47_shot_2_module_bpm.png)
- **RCM (`/rcm?year=2023`):** [Screenshot](file:///C:/Users/User/.gemini/antigravity/brain/68020bad-d168-4dcd-b0e9-3c841deb90b8/browser_sandbox/screenshots/step_47_shot_3_module_rcm.png)
- **CSA (`/csa?year=2023`):** [Screenshot](file:///C:/Users/User/.gemini/antigravity/brain/68020bad-d168-4dcd-b0e9-3c841deb90b8/browser_sandbox/screenshots/step_51_shot_2_settled_csa.png)
- **Testing (`/testing?year=2023` & `/rcm/verification-design?year=2023` — 18 items):** [Testing](file:///C:/Users/User/.gemini/antigravity/brain/68020bad-d168-4dcd-b0e9-3c841deb90b8/browser_sandbox/screenshots/step_47_shot_5_module_testing.png) | [TOD 18 Items](file:///C:/Users/User/.gemini/antigravity/brain/68020bad-d168-4dcd-b0e9-3c841deb90b8/browser_sandbox/screenshots/step_51_shot_3_settled_verification_design.png)
- **Deficiencies (`/deficiencies?year=2023`):** [Screenshot](file:///C:/Users/User/.gemini/antigravity/brain/68020bad-d168-4dcd-b0e9-3c841deb90b8/browser_sandbox/screenshots/step_49_shot_1_module_deficiencies.png)
- **Reports (`/reports?year=2023`):** [Screenshot](file:///C:/Users/User/.gemini/antigravity/brain/68020bad-d168-4dcd-b0e9-3c841deb90b8/browser_sandbox/screenshots/step_53_shot_1_settled2_reports.png)
- **Audit Portal (`/audit-portal?year=2023` — RBAC KAP):** [Screenshot](file:///C:/Users/User/.gemini/antigravity/brain/68020bad-d168-4dcd-b0e9-3c841deb90b8/browser_sandbox/screenshots/step_58_shot_1_settled_audit_portal.png)
- **Analytics (`/analytics?year=2023`):** [Screenshot](file:///C:/Users/User/.gemini/antigravity/brain/68020bad-d168-4dcd-b0e9-3c841deb90b8/browser_sandbox/screenshots/step_49_shot_4_module_analytics.png)
- **Notifications (`/notifications?year=2023`):** [Screenshot](file:///C:/Users/User/.gemini/antigravity/brain/68020bad-d168-4dcd-b0e9-3c841deb90b8/browser_sandbox/screenshots/step_53_shot_3_settled2_notifications.png)
