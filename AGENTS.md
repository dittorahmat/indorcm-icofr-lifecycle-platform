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

1. **UI & Anti-AI Slop (`src/**/*.tsx`):** Patuhi [`docs/standards/ui-checklist.md`](docs/standards/ui-checklist.md) (Anti-AI Slop, Mobile-Responsive 320px→desktop, Modern Web, Modal Layout). Aktivasi eksplisit `design-taste-frontend` & `better-interface` hanya untuk surface marketing/landing/empty-state; UI enterprise regulasi cukup checklist. Edit logika-only: cantumkan `no visual change`. Gate mekanis: `npm run check:font-slop`, `npm run check:contrast`, `npm run check:density`, `npm run check:table-semantics`, `npm run check:dialog-padding`, `npm run check:modal-layout`.
2. **Sinkronisasi Skema Database (`worker/db/schema.ts`):** Satu-satunya sumber DDL adalah `drizzle/*.sql` versioned (`docs/adr/0009-schema-sync-push-and-fresh-db-bootstrap.md`). `drizzle-kit push` hanya untuk bootstrap DB kosong. Jalankan `npm run db:extensions` lalu `npm run db:check`.
3. **Lokalisasi Penuh (i18n):** Dilarang teks hardcoded; gunakan `useTranslation` & `src/i18n/locales/**`. Jalankan `npm run check:i18n -- <file-tersentuh...>`. Kunci dinamis wajib dikunci unit test (`en` & `id`).
4. **Integritas Tipe:** Jalankan `npm run type-check` (mencakup `src/`, `worker/`, `scripts/**`, `vite.config.ts`). Perhatikan `noUncheckedIndexedAccess: true` di `tsconfig.scripts.json` (`npm run type-check:scripts`).
5. **Standar Kode (Lint):** `npx eslint <file-tersentuh...>` saat iterasi; `npm run lint` penuh sebelum commit.
6. **Kompilasi (Build):** `npm run build` (atau `npm run build:app` di sandbox tanpa akses DB).
7. **Pengujian Otomatis (Test):** `npx vitest run <path>` saat iterasi; `npm test` penuh sebelum commit. Wajib locking test untuk setiap fitur/spec/komponen baru.
8. **Code Smell & Batas LOC (`scripts/check-loc.mjs` — baris non-kosong):**
   - **Soft Limit 400 LOC** (`src/**/*.tsx`, `src/**/*.ts`, `worker/**/*.ts`): file tersentuh `>400 LOC` wajib dipecah dalam PR yang sama (orkestrator `≤150 LOC` + hook + types + sub-komponen; backend route split di `worker/routes/<domain>/`).
   - **Hard Limit 600 LOC:** beku total sampai didekomposisi `<400 LOC`. File baru maks **350 LOC**.
   - Jalankan `npm run check:loc -- <file-tersentuh...>` sebelum `type-check`.

## Development Conventions & Invariants

- **Regulatory & Auditability:** Semua perubahan UI/model merujuk SK-5/DKU.MBU/11/2024; setiap mutasi entitas mencatat `auditTrail` & `ChangeLog`.
- **Type Safety & Import Layering:** Import dari `shared/types/<domain>`; dilarang cross-import `src/` ↔ `worker/` di product code (hanya `shared/` yang bersama). Review standards: `CODING_STANDARDS.md`.
- **Architecture Invariants (Round 13):**
  - **Client authority:** `shared/entity-authority.ts` (server di `worker/lib/guard.ts`).
  - **Significance:** `shared/scoping-materiality.ts` + `gl-data-grid-export.ts` (dilarang hitung ulang `|balance| >= PM`).
  - **Cooling-off (Bab II):** `shared/cooling-off.ts` (rolling 12-month, injected `now`).
  - **CSA view state & Sample Init:** reducer `src/hooks/csa/csa-session.ts`; inisialisasi sampel tunggal di `createDefaultSampleControlResults` (`src/hooks/csa/csa-sample-init.ts`, `implemented: true`); Zero Tolerance hanya memicu saat `isDirty` & `implemented === false`.
  - **Role fail-closed:** `useCurrentRole()` (`/api/user/me`); `mockRole` DEV-only.
  - **Worker write seams:** `bpm-sync.ts` → `bpm-sync-cleanup.ts` & `bpm-sync-cascade.ts`; `worker/routes/users.ts` barrel.
- **Workflow & Data Loss:** `WorkflowPanel` tidak boleh memblokir aksi dengan "Unsaved Changes" jika `beforeAction` sudah menangani persistensi/validasi. Gunakan `useUnsavedChanges` pada form/editor.
- **Dependency Lockfiles:** Repo memakai `package-lock.json` dan `bun.lock` (Cloudflare builds via `bun install --frozen-lockfile`). Setiap perubahan dependency wajib sinkron keduanya.
- **API & Analytics Contracts:** `api<T>()` di `src/lib/api-client.ts` otomatis unwrap `json.data` — dilarang `api<ApiResponse<T>>` (dijaga `scripts/check-api-contract.mjs`). Endpoint analitik dilarang mengembalikan kelas Tailwind (`docs/agents/analytics-standards.md`).
- **Multi-Instance Deployment:** Setiap instance (`wrangler.<instance>.jsonc`) wajib terisolasi penuh (DB, R2 bucket, secret), terdaftar di `scripts/__tests__/deployment-config.test.ts` & `.env.example` (`npm run check:env-drift`). Auto-deploy Workers Builds adalah Dashboard-Only. Scaffold via `pwsh -File scripts/new-wrangler-env.ps1 -EnvName <name>`.
- **Regulatory Exports:** Dilarang `window.print()` (`check:no-window-print`); PDF via `src/lib/pdf/regulatory-pdf-builder.ts` (`docs/agents/regulatory-pdf.md`); Excel via `src/lib/rcm-excel-export.ts` (`docs/agents/regulatory-excel.md`).
- **Testing Discipline:** Gunakan fixture terpusat `src/test/fixtures/*` (dilarang `as unknown as Type`). Dilarang tautological assertion; uji domain seam nyata di `shared/*` & hashing SHA-256 nyata. Dual-render mobile/desktop di jsdom wajib pakai `getAllByText` & `closest()`.
- **BPM & OCR Layout:** Routing & edge options tunggal di `bridgeEdgeOptions` & `src/utils/bpm-constants.ts` (`docs/agents/bpm-routing.md`); komponen node `EightConnectionHandles` wajib kelas `group`. Ketertelusuran BPM↔RCM pakai FK `bpm_node_rcms` & `step-ref-utils.ts` (dilarang `LIKE '%...'`).
- **SPA Routing & Hook Seam:** Dilarang `<a href="...">` internal (pakai `<Link>`/`useNavigate()`). Lifecycle hook dilarang membocorkan `queryClient` mentah. Ingestion & evaluasi tunggal di `@shared/ingestion` & `@shared/evaluation/testing-compliance-evaluator`.
- **Tooling & Git:**
  - **Guardrails & Heavy CLI:** Detail semua gate di `docs/agents/guardrails.md`. Pada Windows, redirect output `type-check`/`lint`/`build`/`test` ke file dan jangan jalankan paralel (`docs/agents/heavy-cli.md`).
  - **Windows Search & Visual:** Gunakan `rg` / `git grep` (bukan GNU `grep`). Inspeksi screenshot/PDF langsung secara multimodal (dilarang skrip Python ad-hoc).
  - **Worktree & Release:** Buat worktree via `pwsh -File scripts/worktree-new.ps1 -Slot <1|2|3> -Branch <branch>` (`BypassSandbox: true`); fallback ke integration branch `feat/<slug>` jika terhalang. Dilarang menjalankan perintah `git` paralel (anti-`index.lock`). Siklus rilis wajib tuntas sampai `origin/main` atau PR GitHub.

## Agent Skills & Pointers
- **Issue tracker & Triage:** `docs/agents/issue-tracker.md`, `docs/agents/triage-labels.md`.
- **Domain docs:** `GLOSSARY.md` + `docs/adr/` (`docs/agents/domain.md`).
- **CSA hub flow:** `docs/agents/csa-hub.md` (baca sebelum menyentuh `shared/csa-worklist.ts`, `useCsaWorklist`, `CSARecordRow/Card`, `useCSA`).
- **Architecture rounds:** `docs/agents/architecture.md` (hot-spot reports & backlog).

## Local Dev & Browser Verification
- **Dev Server:** `http://localhost:3000` | **Demo:** `admin@bumn.go.id` / `password`
- **UI & CSS Guardrails:** `docs/standards/ui-pattern-guardrails.md`
- **OCR BPM Constants:** `ACTIVITY_CARD_MIN_HEIGHT_PX = 200`, `MULTI_LINE_BUFFER_PX = 32`, `MIN_NODE_CLEARANCE_Y = 52`, `MIN_NODE_CLEARANCE_X = 60` (`ocr-layout-rows.ts` & `ocr-layout-rank.ts`).
