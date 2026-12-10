# Architecture deepening rounds

How this repo pays down shallow/tangled modules, and what is left to do.
Read this before starting an architecture round; it replaces per-session
re-discovery of hot-spots.

## What a round is

**Deepening** = move behaviour behind a narrow interface at a clean seam, test
through that interface, and delete the shallow tests it replaces
(replace-don't-layer). Vocabulary: `.agents/skills/codebase-design/SKILL.md`
(module / interface / seam / adapter / depth-as-leverage / deletion test) and
`DEEPENING.md` (dependency categories → test strategy).

Trigger rules that force a touch to deepen: `AGENTS.md` §"Penghapusan Tech
Debt" and the code-smell catalog (soft 400 / hard 600 non-empty LOC, twin
views, duplicated normalizers, mirror server-state).

## The round process (proven over rounds 5–7)

1. **Recon, two parallel read-only agents** — client (`src/**` + client-side
   `shared/**`) and worker (`worker/**` + server-side `shared/**`). Each writes
   a hot-spot report: evidence (`file:line`), deletion test, dependency
   category, proposed narrow interface, blast radius, test plan, risk, LOC
   delta, ranked table, environment ideas, rejected list.
2. **Triage by the coordinator** into 4–6 workstreams with **disjoint file
   ownership** (parallel editors share one working copy — `heavy-cli.md`).
3. **Each workstream** gets its report section as the brief (context pointer,
   never a copy), an explicit owned-file list, and runs only *scoped* gates
   (`check:loc` / `check:any-delta` / `check:i18n` / `eslint` / `vitest` on its
   own files). It does not commit.
4. **Join** — the coordinator runs the full sequence once, sequentially:
   `check:loc` → `check:any-delta` → `check:i18n` → `type-check` → `lint` →
   `build` → `test`; then commits per workstream and opens the PR.
5. **Retro** — fold the recon's "environment ideas" into real gates and docs,
   then update the backlog below. Every round must leave the environment
   stricter than it found it.

**Rounds 8+ skip recon when the previous round left unlanded candidates with
evidence.** Round 7's reports still described five unfixed hot-spots in full
(evidence, seam, test plan, blast radius), so round 8 used the report sections
*directly* as the workstream briefs — no re-discovery, no new recon agents. Only
run a fresh recon when the backlog is exhausted or a new area is in scope.

**Concurrency ceiling (learned the hard way in round 9).** Spawning agents is
rate-limited by the provider: 5 of 5 spawns died in round 9, and 4 of 5 in round
8. Budget a round for **at most 1–2 concurrent subagents**, expect some to die
mid-task, and have the coordinator take bounded high-value slices directly
instead. A killed agent is worse than no agent — its partial work still has to be
read, verified and finished. Never report a round as complete because agents were
*dispatched*; report it complete when the join gates pass on what actually
landed, and shrink the round rather than shipping a broken one.

**Branch before you edit (after every merge).** The coordinator lands on `main`
each time a PR merges and syncs it, so the next slice starts with `main` checked
out. Create the branch FIRST — editing on `main` and then pushing would bypass the
PR process the repo's own `verify.yml` note guards against (observed round 10: the
#96 edits were made on `main` and only caught by checking `git branch
--show-current` before committing).

**Verify the write, not the appearance.** A commit can silently not happen
(PowerShell quoting) and a CI run that reports failure can merely have been
cancelled as superseded. Check `git log`/`rev-list` after committing and
`status/conclusion/headSha` before diagnosing a red run. Details:
`docs/agents/heavy-cli.md`.

## Hot-spot reports (context pointers)

- `docs/agents/arch-hotspots-client.md` — `src/**` + client `shared/**`.
- `docs/agents/arch-hotspots-worker.md` — `worker/**` + worker `shared/**`.

When a candidate lands, tick it here rather than editing the reports; the
reports stay as the evidence snapshot of the round that produced them.

## Round log

| Round | Branch / PR | Landed |
| --- | --- | --- |
| 5 | `arch/deepen-5-plus-retro` / #90 | suggest normalize seam, CSA record-row twin seam, worklist grouping, view-transition lock, unversioned cache TTL |
| 6 | `arch/deepen-6-plus-retro` / #91 | CSA assessed-detail (Row/Card thin adapters), findings presentation seam, materiality `getGroupMultiplier` via `entityCount`, scoping `buildView`, RCM ingestion contract |
| 7 | `arch/deepen-7-review` | worker C5 effectiveness single-source · worker C3 BPM OCR seam + node-type parity · worker C1 `migration.ts` route split + materiality seam + guarded rollover · client C1 worksheet control-scope seam · client C5 year-scoped CSA keys + single evidence compressor · client C2 role/level single-source |
| 8 | `arch/deepen-8-review` (stacked on #92) | worker C6 `bpm-service.ts` 559 → 306 + `bpm-match` / `bpm-process-hierarchy` / `bpm-diagrams` seams · worker C4 simulation lifecycle on the canonical table, `as never` 9 → 0 · client C3 one testing-row + column owner · client C6 `SettingsPage` 478 → 59, cache-as-draft · client C4 one IDR owner. Gate added: `check:worker-strings` |
| 9 | `arch/deepen-9-review` / #94 | worker C2 `users.ts` 471 → 351 (dev-route split + ONE owner for the three webhook payload shapes) · worker C7 `rcm-matrix-service.ts` 327 → 132 (one builder; per-kind difference as data). Round deliberately cut short — the provider rate limit killed 5 of 5 spawned agents |
| 10 | `arch/round10-queue` / #108 | backlog published to the tracker (13 issues, `ready-for-agent` + `ready-for-human`), then the queue worked: **#98** `SOCMonitoringPage` 513 → 146 + one badge seam (zero tests → 21) · **#101** the mutating flow-prefix GET → POST + `rbac(['Admin'])` + tenant-explicit. Issue **#107** filed for the `rcm:soc.*` bundle entries |
| 11 | `arch/round11-bpm-node-registry` | scope: BPM editor + worksheet, 8 candidates landed as 4 batches. **C4** one handle-alias table (`normalizeSide` delegates) · **C7** one severity/rating tone owner `src/lib/badge-tone.ts` (Medium no longer renders as Low in `ControlTestCard`) · **C8** node inspector asks `groupPairsByRisk` instead of re-grouping (5 `any` → 0) · **C6** `useBPMPage` 394 → deleted, split into scoping-selection/hierarchy/mutation hooks + `BPMPage` 452 → 283 · **C1** `shared/bpm-node-registry.ts` one node-type owner (`output` removed, `risk`/`control` renderers added, palette 32 buttons → config array, `useBPMNodeOperations` 4 → 3 `any`) · **C2** `canvas-hydration.ts` one node/edge seam, auto-layout writes canonical handles · **C3** `bpm-diagram-projection.ts` owns signatures + dirty set + save payload (`useBPMEditorState` 324 → 244) · **C5** `worksheet-row.ts` one row shape + one row commit seam (columns `any` 7 → 0, `BPMWorksheet` 390 → 342). Docs: ADR 0008, 8 glossary terms |
| 12 | `arch/round12-queue` | queue slice from the tracker (rounds 8+ skip recon): **#100** `CustomizableDashboard` 488 → 186 non-empty LOC, `any` 16 → 0. `dashboard-layout.ts` owns the layout algebra (catalog, `defaultLayouts`, `readStoredLayouts` with the id filter + nearest-larger breakpoint fill, `toggleWidget`/`addCustomWidget`/`patchWidget`/`reconcileLayout`, option arrays as data) · the view splits into orchestrator + `DashboardWidgetCard` + `dashboard-widget-body` (typed `DashboardSummary`) · `useDashboardDraft` makes the draft BE the `['user-preferences']` cache entry (mirror removed, `onError` added, the `/api/user/me` role gate retired, `useUserPreferences.ts` deleted). Tests: 18 algebra cases + 4 page cases (mutation-checked). **#97 first pass** (17 guards on `remediation`/`infrastructure`/`transactions`, unguarded in `worker/routes` 61 → 44; C10's `/migration/rollover`, `bpm.ts` cleanup and `dev-guard.ts` were already landed, so two-thirds of its file list was stale) + `check:rbac-delta` (runs the real eslint rule in memory over the working tree and the base blob) + `rbac` retyped as `MiddlewareHandler<HonoEnv, P>` so a guard no longer degrades the handler's path params into `string \| undefined` (one under-indented line in `verify.yml` had also silently disabled CI for four commits — the file would not parse, so every run was a zero-job startup failure; `check:workflows` now owns that failure mode). **#99** extends the C7 tone owner instead of adding a second one: `severityLabelKey`/`severityShortLabelKey` + `SEVERITY_SOLID_CLASS`/`SEVERITY_PANEL_CLASS` replace five local copies (labels as bundle keys, the DoD table's cell converges on the same `dodReport.summary.*` the KPI cards use, and an unknown severity can no longer throw through `config.color`). **#97 second pass** (unguarded 44 → 28: nine guards — both workflow endpoints, `rcm-controls` ×3, `notifications` POST, `license`, `account-assertions`, `scoping` simulations — plus seven *documented* exemptions for session-scoped writes via the new `// rbac-exempt: <reason>` directive, which the rule requires a reason for and reports as stale when left on a guarded route; coverage mechanics extracted to `worker/routes/__tests__/rbac-coverage.ts` and asserted by eight barrels). Two client-supplied authorization bypasses removed: `?bypassWorkflow=true` let any Line 1 caller delete an Approved control or simulation, and no client ever sent it. **#97 third pass** (unguarded 28 → 0; the policy per area came from the owner, not from me: scoping snapshots/account-mapping/lifecycle-deletion `Line 2, Admin`, `PUT /gl-rows/:noGL/owner-acceptance` `Line 1, Line 2, Admin` because the worksheet enables that cell for a Lini 1 manager, `POST /simulations/:id/workflow` the SCOPING table's `requiredRole` union, CSA records/testing `Line 1, Admin` with `/csa/:id/workflow` all lines and the schedule cycle `Line 2, Admin`, sign-off `CFO, Commissioner, Admin` while exports stay any reporting line. `POST`/`DELETE /documents` only *moved* their existing inline `Admin/Line 2` check into `rbac`, so deletion did not widen. The sweep also turned up the assistant: `POST /ai/chat` inserts a `csaSchedules` row from `actionConfirmation`, so it keeps its exemption **and** re-checks the schedule write roles in the handler (`SCHEDULE_WRITE_FORBIDDEN`) — `POST /ai/suggest-risk-controls` is the one genuine exemption, listed in its barrel test rather than silently skipped. Coverage assertions now run in fourteen barrels) |

## Round 12 follow-ups

**#116** (`arch/issue-81-i18n-keys` — #81's raw-key backlog plus the scoping
materiality fix cherry-picked from `430c20f`). Code review found three drift
classes in the cherry-picked half; all three closed on the branch:

- **The "single owner" comment claimed more than the code delivered.**
  `computeSimulationMateriality` said the client editor's live view shared it, but
  the view re-composed the same `benchmark → OM → PM` chain from the primitives.
  `deriveMateriality` now owns that chain and the view calls it; the view still
  classifies significance over its department/scope-enriched rows on purpose, and
  the seam comment says so.
- **A declared benchmark with no rows still derived PM 0.** Membership in
  `benchmarkFsliNames` alone passed validation, so the stored zero the commit set
  out to prevent was still reachable. `basisProblemForSnapshot` is now the single
  producer of both codes (`MATERIALITY_BASIS_NOT_IN_SNAPSHOT`,
  `MATERIALITY_BASIS_HAS_NO_VALUE`), the create route maps the returned code to its
  400, and the backfill script dropped its private copy of the check.
- **Submit was guarded by `sim.glSnapshotId && !sim.pmValue`**, so a simulation with
  no snapshot at all reached CFO review at 0. The guard is now `!sim.pmValue`.

Deliberately kept (disclosed):

- **`onQuickAddApp` stays.** It feeds `MultiSelect.onCreateNew` in the worksheet's
  app column — a live affordance whose handler only points the user at the
  worksheet — so it is not the no-consumer prop the YAGNI rule targets.
- **`AuditService.logAction` on `POST /simulations`** is unclaimed by the
  cherry-picked message but required by the auditability rule.
- **The behaviour only a database can lock** (the editor's auto-save before the
  transition, the backfill run itself) is covered by seam + handler tests rather
  than end-to-end: `worker/routes/__tests__/scoping-materiality.test.ts` pins the
  three code literals through a drizzle stub (the cast-free `Object.create(null)`
  pattern from `reporting.test.ts`), because a new test file starts at a zero
  `check:any-delta` baseline and cannot carry the grandfathered `as any` idiom.

**#103 — the rollover's role policy now has one owner.** The guard travelled as a
route literal (`['Line 1', 'Line 2', 'Admin']`) while the three entry cards
(`ScopingPage`, `RCMELCPage`, `RCMTLCPage`) rendered to everyone, so a
CFO/Commissioner/Line 3/External Auditor could only collect a 403.
`shared/rollover-roles.ts` owns the list plus `canRunRollover`; the guard reads it
and `RolloverCard` (one component, three pages — the card's markup was a triple
copy before this) renders nothing for the rest. Owner decision: internal audit and
the super admin (`Line 3`, `Admin`) — a **deliberate exception** to
`OVERSIGHT_ROLES` ("Line 3 may not write operational data anywhere"): the preparers
do not clone their own year. The exception is therefore pinned *per role* in
`migration.test.ts` and not by the generic coverage assertion every other barrel
carries — a generic "Line 3 reaches nothing" assertion would now be false, so
adding the coverage helper to `migration` later means exempting `/migration/rollover`
explicitly. `finalize` keeps its own `['Line 2', 'Admin']`.

Two disclosed edges of that change:

- **The guard and the client read the role from different rows.** `rbac` runs on
  `c.get('userRole')`, which `worker/app.ts` derives from the active organization's
  `member.role`; `RolloverCard` reads `/api/user/me` → `user.role` (same source as
  the sidebar). Today a seeded user's `member.role` is Better Auth's
  `'admin'|'member'`, so the two disagree and the card can appear over a 403 —
  exactly the class of bug **#106** owns, and the interim fix there (prefer
  `member.role` when it is a real `UserRole`, else fall back to `user.role`) is what
  makes the card and the guard agree.
- **The card's button converged on the ScopingPage idiom** (`h-11 sm:h-10
  min-h-[44px] … rounded-lg`): the RCM copies carried `h-9 … rounded-xl`, which
  misses the 44px touch target and the institutional radius both mandates name.
  Its `p-6 pb-2` wrapper went away with the extraction — the placement margin now
  rides on the card, so a hidden card cannot leave an empty padded box behind.

**#106 — the ICOFR role has a source again.** Two columns held a role and the
writers disagreed about which: the seed wrote the ICOFR role to `user.role` and
Better Auth's `'admin'|'member'` to `member.role`, while `POST /users` did the
opposite (role on the membership, `user.role` left NULL). The request gate read
`member.role` and cast whatever it found to `UserRole`, so every seeded non-Admin
ran as `'member'` — 403 on every guarded route — and app-created users had no role
on the row every client surface reads. `shared/member-role.ts` now owns both
halves: `toMemberRole` (what Better Auth's column holds), `resolveUserRole` (which
one wins per request: a `member.role` that IS a `UserRole`, else the session's
`user.role`, floored at `Line 1`) and `planRoleRepair` (the backfill's sparse
update). `worker/services/request-role.ts` holds the gate's half — the middleware
around it needs a live Better Auth session, so the seam is what makes the rule
testable — and `worker/app.ts` calls it. `POST`/`PUT /users` write `user.role`
plus Better Auth's vocabulary, `GET /users` and the CSA Line-2 notification query
read `user.role`, and `npm run db:backfill-role` repairs existing rows
(idempotent; `user.role` converges on what the gate grants *today* before the
membership is normalised, so no repair can move a user's effective role).

Two disclosed edges:

- **A global Admin short-circuits the membership lookup** (`request-role.ts`): one
  query fewer on the admin hot path, and it cannot demote an Admin whose
  membership row is stale mid-transition. It also means a per-organization ICOFR
  role would not scope an Admin — the line to drop the day that is needed.
- **`member.role` has exactly one reader** (`schema.member.role` appears in
  `worker/services/request-role.ts` and nowhere else in `worker/**`), pinned by a
  repo scan in `worker/routes/__tests__/user-role-source.test.ts`; that scan locks
  a call shape rather than the invariant, so a second reader written through a
  descriptor would slip past it.

**#105 — the IPO/assertion label scheme has one owner.** The seven assertions of
Tabel 8 and the four IPOs of Tabel 13 were declared in ten modules under three
label schemes: the RCM tab and both matrices printed the regulation's
`E/O · C · A · CO · R&O · V/A · PD`, the CSA TOD form printed a drifted
`E · C · A · CO · VA · RO · PD` (spelled from the column key with
`f.replace('assertion','')`, behind two `name={f as any}` casts), and the RCM /
verification dialogs carried long labels with `&`/`/` spellings the regulation
does not use. The same drift sat in the two bundles that render the long labels
(`bpm:assertions.tooltip.*.label` and `dodReport.tooltips.*.title`, the latter
with a plural `Rights & Obligations`); both now read exactly as Tabel 8, and a
test asserts each bundle label byte-equals its canonical value. Meanwhile the
unions the screens were meant to derive from (`ControlAssertion`, nine members
incl. `Validity`/`Classification`/`Occurrence`;
`InformationProcessingObjective`, five incl. `Availability`) were imported by no
screen, so a new member was invisible everywhere.

`shared/assertion-fields.ts` now owns the scheme: `ASSERTION_FIELDS`/`IPO_FIELDS`
in legend order, the short codes, the `bpm:assertions.tooltip.*` /
`bpm:ipo.tooltip.*` keys, and the exhaustive `Record<union, …>` indexes
(`ASSERTION_FIELD_OF`, `IPO_FIELD_OF` plus the per-field code/tip/value maps) that
make a new member a `tsc` error. The unions shrank to the regulation — labels
verified against `docs/2024peraturan tk eselon i005.pdf` (Tabel 8, printed p.24;
Tabel 13, printed p.28); `Availability` was dead. The DoD table's column keys
(`DoDAssertions`) now *are* the scheme's tooltip keys (`Record<AssertionTip,
boolean>`), and the migration prompt derives its enum list from the module.

Owner decision (recorded): the two contexts do **not** legitimately differ — the
CSA `E · …` spelling was drift — so one scheme serves both and no predicate needs
a documented option.

Legacy values: `toControlAssertion`/`toInformationProcessingObjective` (and the
list forms) resolve, case-insensitively, the names and short codes written before
the alignment (`Validity → Existence/Occurrence`, `Existence`/`Occurrence` → E/O,
the pre-#105 lowercase `Cut-off` → `Cut-Off`, `Valuation → Valuation and
Allocation`, `Presentation`/`Classification` → PD) and drop the removed
`Availability`. `ControlEditor` and the DoD worksheet dialog decode on load, so an
old row normalises the next time it is saved.

Deliberately not changed (disclosed):

- **The jsonb `controls.assertions`/`ipos` shape disagrees with itself** — the
  RCM import writes `{type,value}[]`, the editor writes `string[]`, while
  `Control.assertions` types it as `ControlAssertion[]`. Pre-existing, and
  orthogonal to the label scheme.
- **`ControlService.create` writes `ipo:` where the column is `ipos`** (and its
  comment claims a schema mapping that does not exist), so a control created
  through that path persists no IPO. A one-line bug, left out of a label-scheme
  change.
- **The IT-assertion vocabulary is a different table.** `properties/ITGCForm.tsx`
  (Confidentiality/Integrity/Availability/Authenticity) and the ITGC illustration
  in `reports/mock-regulatory-data.ts` are Tabel 14's CIA set, not Tabel 8's —
  so they keep their own words and are deliberately not routed through the module.
- **`useDoDReport`'s matcher stays** its own tolerant predicate (it also accepts
  Indonesian aliases); it is a decoder, not a label declaration.

## Round 12 follow-ups

**#104 — the SCOPING lifecycle lives in the canonical table.** Round 8 had to
converge only the Approved edge, because production and
`WORKFLOW_TRANSITION_RULES.SCOPING` described different flows: the table rejected
at `Pending CFO`/`Pending Komut` to `Draft` under `Line 2`/`Admin`, while the
routes had CFO acting at `Pending CFO`, the Commissioner at `Pending Komut`,
rejections landing on `Rejected` (a status the table did not know), and a
`Pending Deletion Approval` status no row described. The client panel was worse
off: `/workflow` admitted only `Line 1`/`Line 2`/`Admin`, so the roles the flow is
built around could never drive it, and the table offered an `Approved → Rollback`
edge production has no endpoint for.

Owner decision (recorded): extend the table to the production lifecycle, not the
other way round. The SCOPING rows now carry `Rejected` (resubmittable, so the lock
derives correctly), `Approved → Request Deletion`, `Pending Deletion Approval →
Reject Deletion`, the CFO/Commissioner authority per stage, and the
`Approve Deletion` roles even though that action has no `nextStatus` (it removes
the row). `allowedRolesFor`/`allowedRolesAt` read that authority, so
`decideSimulationTransition` no longer keeps its own `SIMULATION_STAGES` role
arrays, `/request-deletion` validates through `decideTransition`, and
`ApprovalPage` filters its queue from the table instead of a second role→status
map. `isEditorLocked` is now literally "the table allows no Submit here".

Two status columns (`simulations.status` and the legacy `workflowStatus`) were
written by different paths — `/submit` and the approve/reject/deletion routes
touched only `status`, `/workflow` touched both, and the UI read
`workflowStatus || status` with the editor locked from `workflowStatus` alone.
`simulationStatusColumns` now produces both columns at every lifecycle-route write
(create, submit, approve/reject, deletion request, and the panel's local status
update) while `/workflow` keeps doing it through `extraFor`, the workflow adapter
loads through `resolveSimulationStatus` (authoritative `status` first, mirror as
fallback), and the screens (list, editor header, shell, approval queue, sidebar
badge) read the same resolver. The panel also receives
`simulationTimeline(simState)` — the approval log and the generic workflow log
merged and deduped — so a CFO decision taken in the panel is visible where the
approval decision is, and the approval queue derives its stages from the table
(`simulationApprovalStages`) instead of a third status list. The `/workflow`
route's `rbac` union comes from `entityRoles('SCOPING')` for the same reason.

Tests lock the new matrix end to end: the decision contract (`kind:
'transition' | 'delete'`), the table literals the routes read through,
`allowedRolesAt` including the non-transition deletion authority, the status
set/resolver, the two-column writer, the derived approval stages, the timeline
merge, and the blueprint labels for the two deletion steps.

Deliberately not changed (disclosed):

- **Deletion approval stays on `ApprovalPage`, not in `WorkflowPanel`.** The
  panel drives status transitions through `/workflow`; approving a deletion
  removes the row, so it keeps its own destructive surface (and its
  `APPROVE_DELETION` audit entry). The panel exposes the `Reject Deletion` step.
- **`/simulations/:id/submit` keeps its narrower `rbac(['Line 2','Admin'])`**
  while the table still admits `Line 1` (the panel's submit path allowed it).
  Submission policy was not the issue; the route now at least rejects any status
  outside `Draft`/`Rejected` through the table.
- **`DELETE /simulations/:id` still hard-deletes a row**, including an Approved
  one for `Admin` (the documented bypass), while the UI's trash button routes an
  Approved row to `/request-deletion`. That is a data purge, not a workflow
  transition, and it keeps its own audit.
- **`/simulations/:id/workflow` and `/approve|/reject` remain two entry points**
  for the same transitions; both now read the same table and write the same
  columns. Collapsing them is a route-surface change, not an architecture one.
- **`Pending Update Approval` stays in the `SimulationStatus` union as a
  reserved member** (no writer produces it). Removing it would make
  `resolveSimulationStatus` downgrade a legacy row to `Draft` — unlocked and
  resubmittable — which is worse than a dead member.
- **The route wiring is not locked by a database test.** The repo has no scoping
  lifecycle integration harness; the decision matrix, the two-column writer and
  the derived stages are unit-tested, and the routes call them.

## Round 11 follow-ups

Landed in a follow-up pass on the same branch:

- **The desktop worksheet's `bpmCode` column now binds `Control.code`.** It had
  bound `bpmCode`, which is a `bpmProcesses` column, so the cell always rendered
  empty (`getValue()` → `undefined`) and every blur sent `{ bpmCode }` to
  `PUT /controls/:id`, whose service spreads the body into Drizzle's `.set()`
  over a table without that column. `WorksheetTextField` is now
  `keyof Pick<Control, …>`, so a field the entity does not own fails to compile
  instead of reaching the endpoint, and `BPMWorksheetColumns.test.ts` locks the
  accessor, the write surface and the header keys (mutation-checked: reverting
  the accessor to `bpmCode` fails the suite).
- **`BPMWorksheetColumns.tsx` dropped its ~14 hardcoded headers, 5 placeholders
  and the ELC picker copy** into `worksheet.columns|placeholders|elc|options` in
  both bundles. `check:i18n` counts `toast.*` literals only and reported a clean
  pass the whole time — the class is ungateable (a detector fires 804 times
  across 138 files on enum values, dates and tokens), so the replacement is the
  reviewer rule in `CODING_STANDARDS.md` → "Hardcoded copy outside the toast
  gate is a reviewer call", plus the header-key assertion in the column test.

Open (deliberately not landed):

- **OCR badge copy stayed on `ocr.shapes.*`** (descriptive: "Decision (Diamond)")
  instead of converging on the editor's short node labels. ADR 0008 records why.
- **`canvasNodeChrome` unified two `zIndex` dialects.** The OCR path used
  `node.zIndex ?? 10`, the loader added the `badge_` → 20 rule; the seam keeps the
  badge rule for both. Identical on every path that exists today, but it is a
  behaviour merge rather than a pure move.
- **`bpm-node-registry.ts` covers 40 types but not the OCR option roster.** The
  `OCR_NODE_TYPE_OPTIONS` member set was left untouched; only a parity test ties
  its keys to known node types.
- **Non-Lampiran-3 palette shapes were not trimmed** (C1 was consistency-only).
  The palette still offers flowchart shapes beyond the six Lampiran 3 symbols.

## Round 9 follow-ups (disclosed, deliberately not landed)

- **`POST /settings/test-webhook` now sends the production payload** the channel
  adapters send, so the Slack body gained the severity line + action button and
  the generic body's `event` is `icofr.notification` (was `icorf.webhook.test`).
  That is the point of a test endpoint — one shape, not two — but it is a visible
  change for anyone whose receiver filtered on the old event name.
- **`users.ts` still declares 8 `c.req.json<any>()`** (pre-existing; invisible to
  `check:any-delta` because its regex matches `: any`/`as any`, not a type
  argument). Typing each route's body is the remaining `any` work there.
- **`worker/routes/users.ts` holds six unrelated sub-domains** (profile, admin,
  departments, settings, notification prefs). Only `/dev/*` was split out; the
  rest of the route-split pattern is still owed.

## Round 8 follow-ups (disclosed, deliberately not landed)
- **Integration-test mocks must mirror the service's transaction handle.** Round
  8 wrapped `createDiagram`/`deleteDiagram`/`deleteProcess`/
  `batchReorganizeProcesses` in one transaction; the two hand-rolled `src/test`
  mocks predated that and lacked `db.transaction`. When a service gains an
  `inTransaction` wrapper, its mocks need `transaction: vi.fn((cb) => cb(db))`.
- **`deleteProcess` no longer calls the public `deleteDiagram`** (it calls the
  diagram seam directly), so tests assert the cascade's *effect*, not a spy on
  the sibling method. `dod-format.ts#getSeverityMeta`'s hardcoded labels are the
  client-C8 item, untouched here.


## Round 7 follow-ups (disclosed, deliberately not landed)

- **Mutating GET in `worker/routes/bpm.ts`** — flagged `FIXME(arch)`. Fixing it
  needs a verb change plus a client-caller update; `check:api-contract` has an
  empty allowlist, so it is not a drive-by fix.
- **Non-prod env guard on the rollover route** — deliberately NOT added: the
  year-end rollover is a live production feature, so `rbac` is the correct
  guard. Adding a confirmation token would change the client contract.
- [x] **`check:loc` failure text** now names the split target (barrel ≤15 LOC +
  ≤350 LOC files) instead of only the violation — landed in round 8.
- **`csaWorklistKey` still has three local owners** (`csa-assessed-detail.ts`,
  `use-csa-worklist.ts`, `CSAWorklistTab.tsx`) — all now carry the year, so it
  is not the round-5 bug, but worklist-only callers need a
  `csaWorklistKey(year)` export on `src/hooks/csa/csa-keys.ts`.
- **`worker/app.ts:312`** reads the ICOFR role from `member.role` while
  `worker/db/seed.ts:81` writes `'admin'|'member'` there — possible pre-existing
  role-source mismatch, outside every workstream's owned files. **Resolved by
  #106** (`shared/member-role.ts`; see the Round 12 follow-ups entry).
- **`shared/workflow-transitions.ts` SCOPING row does not describe the
  materiality-simulation lifecycle.** The table declares `Pending CFO` →
  `Reject: 'Draft'` with `requiredRole: Line 2/Admin`, while production (and the
  UI) uses CFO at `Pending CFO`, Commissioner at `Pending Komut`, and rejects to
  `'Rejected'`; `Rejected` and `Pending Deletion Approval` are absent from its
  SCOPING rows. Round 8 converged only the *Approved* path onto the table and
  preserved production behaviour. Resolving it is a domain decision (extend the
  table vs change the flow), not an architecture drive-by.
- **Grandfathered hardcoded string** `use-evidence-upload.ts:114`
  (`toast.success('Bukti berhasil diunggah')`, key already exists): the
  `check:i18n` toast rule forces its fix on the next touch of that file.


## Open backlog

**The backlog lives in the GitHub issue tracker — deliberately not duplicated
here.** Per-issue state changes every time a PR merges, and a copied list rots
within a round (this section was already stale once). Query it instead:

- `gh issue list --state open --label ready-for-agent` — self-contained briefs;
  every body points at its `arch-hotspots-*` section for the frozen evidence.
- `gh issue list --state open --label ready-for-human` — a domain decision gates
  the work before an agent can proceed.

The round log below records what **landed**; the reports hold the evidence. If
the tracker is ever unreachable, `docs/agents/issue-tracker.md` has the fallback.

## Environment backlog (mechanical guards these rounds earned)

Each item names the drift it would have caught. Do not add a guard without a
precedent that failed in production or shipped green-but-wrong.

- [x] **Banned-cast parity.** `scripts/check-any-delta.mjs` already counts
  `as never` / `as unknown as` alongside `any` and skips non-code files
  (lines 12–13, 53); wired into `.githooks/pre-commit`. Landed in an earlier
  round — the round-7 inventory (11 production casts) is grandfathered by the
  delta baseline.
- [x] **Route-split note.** Now in `docs/agents/guardrails.md` §"Route splits
  keep the barrel and the mount line", including the Hono duplicate-route trap.
- [x] **`check:loc` scope.** Touched mode now applies the same `src`/`worker`/
  `shared` `.ts`/`.tsx` scope as `--all`, and prints `SKIP (out of LOC scope)`
  for locale/data JSON instead of failing it.
- [x] **Literal-union parity.** Round 7 landed the pattern for the OCR node-type
  enum: `shared/bpm-node-types.ts` is an `as const satisfies` array plus a
  compile-checked exhaustive flag, and `shared/bpm-node-types.test.ts` locks it
  (it was 6 members short of `BPMNode['type']`). A repo-wide gate for every
  hand-copied enum is still open; precedent pattern: `workflowStatusesFor`
  iterating the canonical table.
- [ ] **`no-restricted-syntax`: no writing GET, and writes must pass `rbac(`.**
  A `no-restricted-syntax` selector cannot express this (it needs flow analysis
  of the handler body), so it wants a `eslint-local/` rule like
  `local/mutation-requires-onerror`: warn-first, escalate once the baseline
  hits zero. Precedent: the `bpm.ts` mutating `all` endpoint and the unguarded
  `migration.ts` year-clone.
- [x] **Worker string gate.** `scripts/check-worker-strings.mjs` (delta mode,
  `npm run check:worker-strings`) fails on new prose in a worker code slot
  (`bad(c, '…')`, `throw new Error('…')`) — wired into `.githooks/pre-commit`
  and the CI "Repo gates" step. Baseline 81 findings, grandfathered by the
  delta; whole-tree inventory via report mode. Landed in round 8.
- [x] **Duplicate-body detector — deferred with reason** (round 9). Its cited
  precedents (3 matrix selects, 2 webhook payload sets, 2 year clones) were fixed
  by rounds 8–9, so a fuzzy similarity detector would ship with no live precedent
  — the speculative abstraction `AGENTS.md`'s YAGNI rule bans. Re-open it when a
  real duplicate-body drift escapes review again.
- [ ] **Two tsconfigs, two narrowing semantics.** `src/test/**` integration
  tests pull the `worker/app` chain into `tsconfig.app.json` (`strict: false`),
  so worker code is checked under settings where boolean discriminants stop
  narrowing (round-7 rollover: worker project green, app project red). The real
  fix is a dedicated project for the integration tests (strict settings) or
  narrowing those imports; until then the trap is a `CODING_STANDARDS.md` rule.


## Architecture Invariants (Round 13)
- **Client authority:** `shared/entity-authority.ts` (server di `worker/lib/guard.ts`).
- **Significance:** `shared/scoping-materiality.ts` + `gl-data-grid-export.ts` (dilarang hitung ulang `|balance| >= PM`).
- **Cooling-off (Bab II):** `shared/cooling-off.ts` (rolling 12-month, injected `now`).
- **Worker write seams:** `bpm-sync.ts` → `bpm-sync-cleanup.ts` & `bpm-sync-cascade.ts`; `worker/routes/users.ts` barrel.
