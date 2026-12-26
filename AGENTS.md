# IndoGRC Pro - ICOFR Lifecycle Platform

## Project Overview
IndoGRC Pro adalah platform digitalisasi siklus hidup ICOFR (Internal Control over Financial Reporting) untuk BUMN, selaras dengan **Regulasi SK-5/DKU.MBU/11/2024** (5-step ICOFR process: BPM Visualization Lampiran 3, Risk Library 11 Klaster BUMN Lampiran 2, Scoping & Materiality OM/PM + Equity Investee FAQ No. 5, WBS Recap Lampiran 1, Change Log Lampiran 6, Asesmen Manajemen Lampiran 11, Auditor Cooling-off Bab II).

## Technology Stack & Directory Structure
- **Frontend:** React 18+ (Vite), TypeScript, TanStack Query, Zustand, React Flow, Tailwind CSS, Shadcn/UI, Framer Motion, React Hook Form + Zod.
- **Backend:** Cloudflare Workers / Node.js, Hono, PostgreSQL / Cloudflare Durable Objects, Drizzle ORM.
- **`src/pages/`:** `scoping/`, `rcm/`, `audit/`, `csa/`, `testing/`, `deficiencies/`, `reports/`.
- **`shared/`:** `types/*` + barrel `types.ts` (Source of Truth), `constants/`, compliance & pure-logic utilities.

## Mandat Penyelesaian Tahap (CRITICAL)

Setiap penambahan komponen, modifikasi UI, fitur, atau perbaikan bug **WAJIB** melewati urutan validasi berikut tanpa perlu diminta ulang:

1. **UI & Anti-AI Slop (`src/**/*.tsx`):** Patuhi [`docs/standards/ui-checklist.md`](docs/standards/ui-checklist.md) dan [`docs/standards/ui-pattern-guardrails.md`](docs/standards/ui-pattern-guardrails.md). Wajib gunakan token semantik Shadcn/Tailwind (`bg-card`, `bg-muted`, `border-border`, `text-foreground`, `text-muted-foreground`) — dilarang warna hardcoded (`slate-*`, `bg-mancity-pattern`) pada work-card light theme. Setiap kontrol toggle/sidebar baru wajib memiliki `aria-label` aksi yang akurat & locking component test. Aktivasi eksplisit `design-taste-frontend` & `better-interface` hanya untuk surface marketing/landing/empty-state. Edit logika-only: cantumkan `no visual change`. Detail gate mekanis: [`docs/agents/guardrails.md`](docs/agents/guardrails.md).
2. **Sinkronisasi Skema Database (`worker/db/schema.ts`):** Satu-satunya sumber DDL adalah `drizzle/*.sql` versioned (`docs/adr/0009-schema-sync-push-and-fresh-db-bootstrap.md`). `drizzle-kit push` hanya untuk bootstrap DB kosong. Jalankan `npm run db:extensions` lalu `npm run db:check`.
3. **Lokalisasi Penuh (i18n):** Dilarang teks hardcoded; gunakan `useTranslation` & `src/i18n/locales/**`. Jalankan `npm run check:i18n -- <file-tersentuh...>`. Kunci dinamis wajib dikunci unit test (`en` & `id`).
4. **Batas LOC (`scripts/check-loc.mjs`):** Soft limit **400 LOC**, hard limit **600 LOC** (beku total sampai dipecah `<400 LOC`), file baru maks **350 LOC**. Jalankan `npm run check:loc -- <file-tersentuh...>` sebelum `type-check`.
5. **Integritas Tipe:** Jalankan `npm run type-check:worker` saat iterasi `worker/`-only, dan `npm run type-check` penuh sebelum commit (plus `npm run type-check:scripts` jika menyentuh `scripts/**`).
6. **Standar Kode (Lint):** `npx eslint <file-tersentuh...>` saat iterasi; `npm run lint` penuh sebelum commit.
7. **Kompilasi (Build):** `npm run build` (atau `npm run build:app` di sandbox tanpa akses DB).
8. **Pengujian Otomatis (Test):** `npx vitest run <path>` saat iterasi; `npm test` penuh sebelum commit. Wajib locking test untuk setiap fitur/spec/komponen baru.

## Global Invariants & Conventions

- **Regulatory & Auditability:** Semua perubahan UI/model merujuk SK-5/DKU.MBU/11/2024; setiap mutasi entitas mencatat `auditTrail` & `ChangeLog`.
- **Type Safety & Layering:** Import dari `shared/types/<domain>`; dilarang cross-import `src/` ↔ `worker/` di product code. Standar kode: `CODING_STANDARDS.md`.
- **Role Fail-Closed:** `useCurrentRole()` (`/api/user/me`); `mockRole` DEV-only. Header/badge role display wajib memakai `useCurrentRole()` (dilarang membaca `localStorage.getItem('mockRole')` langsung).
- **UI Search, Keys & i18n Completeness:** Setiap input pencarian UI wajib terhubung ke state & logika filter aktif; setiap key `t('...')` wajib tersedia di `en` dan `id` (dilarang raw i18n key); render list/table wajib memastikan `key` unik (deduplikasi berdasarkan `id` bila perlu, dan sinkronkan dengan backend untuk list berpaginasi agar `total`/`totalPages` akurat); setiap perbaikan bug UI/filter/role wajib disertai locking test.
- **API & Analytics Contracts:** `api<T>()` di `src/lib/api-client.ts` otomatis unwrap `json.data` — dilarang `api<ApiResponse<T>>` (`scripts/check-api-contract.mjs`). Endpoint analitik dilarang mengembalikan kelas Tailwind (`docs/agents/analytics-standards.md`).
- **SPA Routing & Hook Seam:** Dilarang `<a href="...">` internal (pakai `<Link>`/`useNavigate()`). Lifecycle hook dilarang membocorkan `queryClient` mentah. Ingestion & evaluasi tunggal di `@shared/ingestion` & `@shared/evaluation/testing-compliance-evaluator`.
- **Architecture Review Guardrails (2026-12-21):** (a) **Materiality:** semua logika OM/PM, fingerprint draft/original, dirty & lock/justification wajib melalui Materiality Session module (`src/pages/scoping/materiality-session.ts`) — dilarang menambah kalkulasi/fingerprint baru di `useScopingPage`, `MaterialityParamsCard`, atau `ApprovalPage`; `scoping-materiality-view.ts` hanya shim re-export. (b) **Tabular list (ADR-0011):** setiap daftar tabular wajib memakai `useTabularList` (`src/hooks/useTabularList.ts`) — pagination + reset-on-search tidak boleh di-wire manual per halaman; pengecualian hanya grouped compliance view (ELC COSO) dengan alasan tertulis di PR. (c) **Theme:** dilarang branching `isDark`/`useTheme` di komponen — varian tema wajib via token semantik/`dark:` di `src/index.css`; file tersentuh tidak boleh menambah kelas `slate-*`/`indigo-*` hardcoded baru; saat menghapus branching `isDark`, pertahankan utility gradient resmi (mis. `bg-outlook-pastel` di `MainHeader`, jangan diganti `bg-background` polos) dan pasangkan dengan `dark:bg-none`. (d) **Worker façade:** dilarang menambah delegasi pass-through baru di `BpmService` — route memanggil capability module (`worker/services/bpm/*`) langsung; façade hanya boleh menampung cluster yang butuh transaction ownership (process cascade), dan diagram write dibungkus `withDiagramTx`. (e) **RCM Matrix:** halaman tier baru wajib descriptor di `RcmMatrixPage` (dilarang menyalin shell lifecycle/search/export baru). (f) **Grouped Table Pagination & Scroll Accessibility:** tabel grouped/expandable (`getGroupedRowModel` + `getExpandedRowModel`) wajib memaginasi per baris top-level (`row.depth === 0`) bersama seluruh turunannya (dilarang memotong flat rows agar child hasil expand tidak tergeser ke halaman berikutnya), dan setiap kontainer `overflow-auto` yang di-constraint tingginya wajib menyertakan `role="region"`, `tabIndex={0}`, `aria-label`/`aria-labelledby`, `focus-visible:ring-1 focus-visible:ring-ring focus-visible:outline-none`, serta `@container` (`docs/standards/ui-checklist.md` §2).
- **Workflow & Data Loss:** `WorkflowPanel` tidak boleh memblokir aksi dengan "Unsaved Changes" jika `beforeAction` sudah menangani persistensi/validasi. Gunakan `useUnsavedChanges` pada form/editor.
- **Dependency Lockfiles:** Sinkronkan `package-lock.json` dan `bun.lock` setiap perubahan dependency (`bun install --frozen-lockfile` di Cloudflare).
- **Regulatory Exports:** Dilarang `window.print()` (`check:no-window-print`); PDF via `src/lib/pdf/regulatory-pdf-builder.ts` (`docs/agents/regulatory-pdf.md`); Excel via `src/lib/rcm-excel-export.ts` (`docs/agents/regulatory-excel.md`).
- **Testing Discipline:** Gunakan fixture terpusat `src/test/fixtures/*` (dilarang `as unknown as Type`) dan wrapper `renderWithProviders` (`src/test/render.tsx`) untuk komponen yang butuh `QueryClientProvider`/`MemoryRouter`. Gunakan `npx vitest run --silent=true <path>` saat suite komponen mengeluarkan warning Radix/jsdom yang panjang. Untuk test pagination tabel grouped, buat fixture dengan jumlah grup top-level > `pageSize` secara eksplisit. Dilarang tautological assertion; dual-render mobile/desktop di jsdom wajib pakai `getAllByText` & `closest()`. Perubahan `worker/app.ts` atau `worker/middleware/*` wajib disertai locking test (`npx vitest run worker/`).
- **Edit & Spec Verification:** Setelah `edit_file` gagal atau sebelum menyatakan selesai, wajib verifikasi `git status` / `git diff` agar tidak ada bagian spec yang tertinggal tidak teraplikasi.
- **Scoping Snapshot Query:** Saat mengecek FSLI/GL dari DB (`icofr.gl_rows`), selalu filter ke `gl_snapshots` aktif/terbaru untuk tahun target agar tidak mengambil data dari snapshot lama.
- **BPM Traceability:** Routing & edge options tunggal di `bridgeEdgeOptions` & `src/utils/bpm-constants.ts` (`docs/agents/bpm-routing.md`); komponen node `EightConnectionHandles` wajib kelas `group` dan menerima `isLocked={data.isLocked} selected={selected}`. Setiap `BpmNodeType` baru wajib ditambahkan ke `shared/bpm-node-types.test.ts`, membaca dimensi dari `BPM_NODE_REGISTRY`, dan memiliki component test. Ketertelusuran BPM↔RCM pakai FK `bpm_node_rcms` & `step-ref-utils.ts` (dilarang `LIKE '%...'`).

## Agent Skills & Pointers
- **Issue tracker & Triage:** `docs/agents/issue-tracker.md`, `docs/agents/triage-labels.md`
- **Domain docs:** `GLOSSARY.md` + `docs/adr/` (`docs/agents/domain.md`)
- **Architecture & Hotspots:** `docs/agents/architecture.md`
- **CSA hub flow:** `docs/agents/csa-hub.md`
- **Multi-instance deployment:** `docs/agents/deployment.md`
- **Tooling, Guardrails & Heavy CLI (Windows, `rg`, worktree, git lock):** `docs/agents/guardrails.md`, `docs/agents/heavy-cli.md`

## Local Dev & Browser Verification
- **Dev Server:** `http://localhost:3000` | **Demo:** `admin@bumn.go.id` / `password`
- **Startup & Shell (Windows):** Tunggu log `vite` siap sebelum mengakses `localhost:3000` via `/browser` (cold start Cloudflare Vite plugin butuh ~15–20 detik). Di PowerShell, gunakan `Select-Object -First N` (bukan `head`).
