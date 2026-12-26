# UI & Frontend Compliance Checklist

> Dokumen ini adalah pindahan detail checklist UI dari `AGENTS.md` agar `AGENTS.md` tetap ringkas. Seluruh aturan mekanis di bawah ditegakkan oleh script `npm run check:*` dan `npm run lint`.

## 1. Anti-AI Slop & Visual Sovereign Standards

- **Scope Skill:** Aktivasi eksplisit `design-taste-frontend` dan `better-interface` hanya untuk surface marketing/landing/empty-state yang butuh arahan desain. Untuk UI enterprise regulasi (tabel, toolbar filter, kartu KPI), cukup terapkan checklist di bawah. Edit logika-only tanpa perubahan JSX/visual cukup mencantumkan `no visual change`.
- **Minimum Font Size (`npm run check:font-slop`):** Dilarang menggunakan utility arbitrer di bawah 12px (`text-[10px]`, `text-[11px]`). Semua badge, chip, caption, data cell, dan subscript wajib minimal `text-xs` (12px).
- **Batas Atas Skala Display & KPI (`docs/standards/ui-density.md`):** `PageHeader` maks `text-lg sm:text-xl`, Executive Banner maks `text-base sm:text-lg`, KPI Card maks `text-xl`.
- **Kontras & Anti-Washed Out (`npm run check:contrast`):**
  - Dilarang `text-white/50`..`text-white/80` tanpa prefix `dark:` pada surface terang.
  - Dilarang container gelap (`bg-primary-container text-on-primary`) sebagai surface kartu kerja pada tema terang.
  - Gunakan `SOVEREIGN_CARD_CONTAINER` (`bg-white dark:bg-card border border-border/80`) atau `SOVEREIGN_SKY_BANNER_CONTAINER` (`@/components/ui/sovereign-banner`).
  - Dilarang gradien multi-stop ad-hoc pada markup komponen dan aksen border tebal sepihak (`border-l-4 border-l-*`, ditegakkan ESLint `ANTISLOP`).
  - Tombol aksi/navigasi penting wajib memakai `bg-primary text-primary-foreground` (dilarang `bg-primary` + `text-on-primary` pada tema terang).
- **No Decorative Italic:** Dilarang `italic` pada data tabel audit, label regulasi, keterangan status, atau watermark audit.
- **Design System Tokens:** Gunakan token Shadcn/Tailwind semantik (`--primary`, `--muted`, `--border`), dilarang hardcoded warna neon/gradien ungu-pink acak. Saat menambah custom property baru di `src/index.css` dari kode hex (light `:root` & `.dark`), hitung HSL presisi (1 desimal agar tidak melenceng), pastikan tidak ada duplikasi nama token dalam blok yang sama, dan kunci kelas tokennya di component test terkait. Saat menghapus branching `isDark`, pertahankan utility gradient resmi (mis. `bg-outlook-pastel` di `MainHeader`, jangan diganti `bg-background` polos) dan pasangkan dengan `dark:bg-none`.
- **Densitas UI (`npm run check:density`):** Patuhi [`docs/standards/ui-density.md`](./ui-density.md) dan selaraskan seluruh sub-komponen anak dalam satu paket perubahan.

## 2. Mobile-Responsive Checklist (320px → Desktop)

- **Mobile-first grid:** Base selalu satu kolom (`grid-cols-1` / `flex-col`); tambah kolom hanya di breakpoint (`sm:` / `md:` / `lg:` atau `min-[420px]:`). Dilarang `grid-cols-2/3/4` tetap di base 320px.
- **Anti-Vertical-Overflow:** Panel kontrol samping harus muat di viewport kerja (~450–550px) tanpa nested `overflow-y-auto` yang menenggelamkan tombol submit primer.
- **Tabel & Chart lebar aman:** Tabel dengan `min-w-[...]`, Recharts (`<ResponsiveContainer>`, `<BarChart>`, `<PieChart>`), atau `ResponsiveGridLayout` wajib di dalam wrapper `overflow-x-auto max-w-full touch-pan-x overscroll-x-contain min-w-0`. Pie/Donut Chart wajib simetris (`cx="50%"`, `cy="50%"`).
- **Aksesibilitas Scroll Keyboard & Region Tabel:** Pembungkus scroll tabel (`Table`) wajib menyematkan `role="region"`, `tabIndex={0}`, `focus-visible:ring-1 focus-visible:ring-ring focus-visible:outline-none`, `aria-label`/`aria-labelledby` (tanpa duplikasi ke `<table>` anak), serta konteks `@container`.
- **Tabel Multi-Level Header (`npm run check:table-semantics` & `docs/standards/table-architecture.md`):**
  - Tabel multi-level wajib menyematkan `<colgroup>` dengan `<col style={{ width: ... }}>` eksplisit.
  - `<col>` hanya boleh menyematkan `width` (dilarang `minWidth`/`min-w-*`). `width` dan `minWidth` wajib pada `<th>` dan `<td>` dengan fallback aman.
  - Gunakan konstanta/konfigurasi kolom bersama (dilarang duplikasi hardcoded antara `TableHead` dan `TableCell`).
- **Sticky Table Columns & Headers:** `stickyLeft` dan `sticky` header wajib memakai latar opaque lintas-tema (`bg-slate-50 dark:bg-card` untuk header/persimpangan, `bg-white dark:bg-card` untuk body). Elevasi: `z-20` (persimpangan kiri atas) > `z-10` (sticky header) > `z-[2]` (sticky column body). Sel dengan `truncate`/`line-clamp-2` wajib menyertakan `title={...}` atau tooltip.
- **Standar Kolom Actions-Left (`docs/adr/0013-applications-table-and-edit-dialog-standard.md`):** Kolom Actions pada tabel kepatuhan wajib di kolom paling kiri (`TableHead stickyLeft` & `TableCell stickyLeft`), palet `/applications` (`hover:bg-indigo-50/30`, `py-2 px-3`), `aria-label` terlokalisasi (`t(...)`), dikunci unit test urutan kolom.
- **Anti-Clipping Shell:** Dilarang menumpuk `overflow-x-clip` dan `overflow-hidden` di container level atas (`RootLayout`, `AppLayout`, `SidebarInset`). Pembungkus halaman wajib `min-w-0 max-w-full w-full`.
- **Dialog/Sheet Footer & Padding (`npm run check:dialog-padding`):**
  - Footer: `flex-col-reverse sm:flex-row`; tombol `w-full sm:w-auto` dengan tinggi sentuh min 44px (`h-11 sm:h-10 min-h-[44px]`).
  - Konten: `p-4 sm:p-6`. `DialogHeader`, `DialogFooter`, `SheetHeader`, `SheetFooter` wajib minimal `p-4 sm:p-5` (serta `pb-[calc(1rem+env(safe-area-inset-bottom,0px))] sm:pb-4` pada `DialogFooter`). Dilarang padding di bawah `p-4` atau padding satu sisi saja.
- **Header/Toolbar Anti-Jepit & Desktop Anti-Squeeze (ESLint `HEADER_SQUEEZE`):**
  - Baris judul + aksi memakai `flex-col sm:flex-row` dengan `gap`, `min-w-0` + `truncate` pada teks, dan `flex-wrap` untuk badge. Hindari `SidebarTrigger` ganda di `PageHeader` pada mobile (`<md`).
  - Desktop: blok judul `flex-1 min-w-[200px]`; blok aksi capped (`sm:max-w-[58%]` di `PageHeader`) + `flex-wrap`/`justify-end` (dilarang `[&>*]:shrink-0` global).
- **Tab Bar & Filter Chips:** `TabsList` dan pill/chips filter wajib dibungkus `overflow-x-auto max-w-full touch-pan-x overscroll-x-contain no-scrollbar`, menggunakan `justify-start sm:justify-center` dan child `shrink-0 whitespace-nowrap`.
- **Kalender/Heatmap & Bottom Nav:** Matriks risiko 5x5 wajib dalam scrollable container (`min-w-[480px]`). Konten layout wajib aman dari `MobileBottomNav` (`pb-[calc(3.5rem+env(safe-area-inset-bottom,0px))] md:pb-0`).
- **Verifikasi Viewport:** `npm test` (jsdom) tidak menghitung layout CSS nyata. Periksa bounding box di 320px, 360px, dan 1024–1440px secara analitis; scroll horizontal halaman dilarang keras.

## 3. Standar Web Modern & Modal Layout

- **IME-Safe Enter Submission:** Listener `onKeyDown` yang mengintersepsi `Enter` wajib memeriksa `if (e.nativeEvent.isComposing) return;` dan dikunci unit test.
- **Declarative Content-Fitting:** Dilarang manipulasi `scrollHeight` untuk auto-expand textarea; gunakan `[field-sizing:content]` dengan `min-h-[...]` dan `max-h-[...]`.
- **Credential Form Autofill:** Input password/identitas wajib menyematkan `autoComplete` eksplisit (`new-password`, `current-password`, `name`, `email`) dan dikunci unit test.
- **Platform Color-Scheme Sync:** `:root` CSS mendeklarasikan `color-scheme: light` dan `index.html` menyertakan `<meta name="color-scheme" content="light">`.
- **Isolasi Layout Tab Modal Dialog (`npm run check:modal-layout` & `docs/standards/modal-and-overlay-standards.md`):**
  - Seluruh flex ancestor pada modal yang meng-embed tabel lebar wajib menyematkan `min-w-0 max-w-full w-full overflow-hidden`.
  - `TabsContent` (`src/components/ui/tabs.tsx`) wajib menyematkan `data-[state=inactive]:hidden`.
  - Sub-tab internal modal memakai `overflow-x-auto max-w-full touch-pan-x overscroll-x-contain no-scrollbar` dan tombol `h-8 min-h-[44px] sm:min-h-[32px] shrink-0 whitespace-nowrap`.
