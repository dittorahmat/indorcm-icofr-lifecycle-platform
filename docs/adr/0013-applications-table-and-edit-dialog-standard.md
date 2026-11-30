# 0013: Standardize Table Color Palette, Actions-Left, and Edit Dialog Pattern

- **Status:** Accepted
- **Date:** 2026-11-30
- **Context:** Users strongly preferred the visual clarity, color palette, compact row density, and edit dialog structure of the `/applications` (`SignificantApplicationInventory`) page over other tables and dialogs in the platform (especially RCM). Additionally, having the Actions column (edit pencil & delete trash) on the far right forced users to scroll horizontally on wide compliance matrices.

## Decision

1. **Shared Table Palette:** The `/applications` table palette (`bg-slate-50 dark:bg-card` header, `border-slate-300` header divider, `border-slate-200` row divider, `hover:bg-indigo-50/30` row hover, `py-2 px-3 text-xs` cell density) is standardized in `src/components/ui/table.tsx` (`TableRow` default hover) and documented in `docs/standards/table-architecture.md`.
2. **Actions-Left (`stickyLeft`):** The Actions column (edit & delete icon buttons) is placed as the **first column on the far left** across `/applications` and RCM tables, using `stickyLeft` on wide horizontally-scrollable tables so actions remain immediately accessible.
3. **Edit Dialog Alignment:** `RCMEditDialog` and future entity edit dialogs adopt the clean header, grouped form layout, `p-4 sm:p-5`+ padding, and `flex-col-reverse sm:flex-row` footer structure of the `/applications` edit popup while preserving all domain-specific regulatory fields and validations.

## Consequences

- **Positive:** Consistent visual language across `/applications` and RCM; faster access to row actions on wide matrices without horizontal scrolling.
- **Negative:** Existing tests that assert column order (e.g., Actions as last column) must be updated to expect Actions as the first column.
