---
schema: "codex-work-plan/v1"
created_at: "2026-12-24T12:41:37+01:00"
timezone: "Europe/Amsterdam"
status: "active"
baseline_commit: "75fcd13208d83b306ee6d83f2954423bf092cb2b"
supersedes: []
superseded_by: []
related: ["docs/implementation/PROGRESS.md", "docs/implementation/DEPENDENCIES.md", "../briev-lang/docs/plans/2026-12-24-124137-rbv-test-scaling-and-view-fixes.md"]
---

# index-rbv-modularization

## Purpose

Split the 13,015-line `index.rbv` into testable view models and component controllers without changing behaviour, externalize its inline stylesheet through Briev's existing CSS import, and replace hand-unrolled per-stage Academy state and markup with typed row collections.

The aim is not a smaller file for its own sake. The aim is a composition root with explicit state ownership, pure projections that can be tested without a browser, and feature code that can move into component scope once the companion compiler work supports it.

## Current baseline

- Baseline commit: `75fcd13208d83b306ee6d83f2954423bf092cb2b` (DATA-001 complete).
- `index.rbv` is 13,015 lines with 47 `import` statements.
- The inline `<style>` occupies lines 11,344–13,015.
- `academyBest0..45`, `academyMastered0..45`, and `academyStars0..45` are 46 scalar declarations each, and the stage map contains 46 hand-written `.academyMapCell` blocks.
- Verification currently uses the validated Briev compiler at `../briev-lang/target/release/deps/brievc-997cd94a0f8bef01` with `BRIEV_HOME=../briev-lang`; a candidate compiler must pass the upgrade gate in the companion plan before replacing it.
- `tests/academy-store.bv` currently exceeds 50 minutes in the validated compiler; the full suite becomes a required gate once compiler work package C1 restores sane compile time.

## Approach and alternatives

Proceed in independently verifiable slices:

1. Record a clean baseline and inventory the file's state, bindings, persistence, and styles.
2. Move the stylesheet out through the existing CSS import path.
3. Introduce typed Academy stage rows and replace the 46 scalar sets and hand-written stage cards with one row collection and one `b-each`.
4. Extract pure view builders into `src/view` modules, passing state snapshots explicitly.
5. Group remaining domain state into typed snapshots and move logic into pure controllers behind thin root transaction adapters, starting with the smallest labs.
6. Leave `index.rbv` as the composition root. Adopt component-scoped state only after the compiler supports one-writer-per-component semantics.

Rejected alternatives:

- **Mechanical line-for-line moves into many modules while coupled root state remains.** This hides the coupling and makes state ownership harder to see.
- **One heterogeneous global state array.** It replaces named scalars with index arithmetic and weakens type safety.
- **Weakening `b-bind` single-writer enforcement.** This trades a real correctness guarantee for convenience.
- **Adding a new CSS language feature.** Briev already supports importing a `.css` asset.
- **Using plain `struct` rows where `obj` rows are required by `b-each`.** Use `obj` rows and test the exact shape first.
- **Permanent workarounds for compiler gaps.** Land or coordinate the compiler fix when a missing expression or nested row form blocks a clean design.
- **A new template layer or JavaScript helper.** Keep the application in RBV/RBV components and Briev modules.

## Non-negotiable invariants

- Preserve all 46 Academy job IDs, ordering, versions, attempt keys, saved-proof schemas, selection keys, and localStorage compatibility.
- Preserve single-writer `b-bind` behaviour. Do not add a second writer transaction to an existing binding.
- Preserve Developer mode, portrait layout, theme selection, saved-attempt reopen, failed-attempt migration, and keyboard/focus behaviour.
- Keep all new application code in `.rbv`/`.bv`. CSS remains CSS; no application logic moves to JavaScript.
- Each work package must leave the application buildable and smoke-testable. Do not leave a half-migrated state model on `main`.

## Ordered work packages

### R0 — Baseline, inventory, and safety net

1. Create a dedicated worktree/branch from baseline `75fcd13`; do not mix this refactor with compiler changes or unrelated game work.
2. Record the baseline build, `make format-check`, Praetor result, queue check, full Chromium smoke, and portrait/editor checks with the validated compiler.
3. Inventory:
   - top-level mutable state and every `b-bind` writer;
   - persistence keys and saved-attempt/proof paths;
   - Academy update functions that write the three per-stage scalar families;
   - inline CSS selectors and their order dependencies;
   - markup regions that can become typed row projections.
4. Capture the exact baseline visual state at desktop and phone widths for the main workspace, Academy map, memory sidecar, and each lab panel affected later.

**Exit:** the unmodified baseline has repeatable green evidence and the inventory links each state variable to its writers, readers, and persisted form.

### R1 — Externalize the inline stylesheet

1. Move the complete `<style>...</style>` content from `index.rbv` into `styles/assemblock.css` without reordering or rewriting rules.
2. Import it with the existing Briev CSS asset mechanism at the same logical position in the document, for example:
   ```briev
   import "styles/assemblock.css";
   ```
3. Verify the built artifact contains the stylesheet exactly once and that the cascade still places application overrides after any imported base styles.
4. Remove the inline `<style>` block and re-run the visual baselines.

**Exit:** `index.rbv` contains no inline `<style>` element; bundled and split builds both load the same CSS; desktop, portrait, theme, modal, and print/selection states are visually unchanged.

### R2 — Academy stage rows and one rendered map

First validate the row shape in a tiny RBV fixture: an `obj` row type stored in a `List`, a single `b-each`, keyed rendering, and helper updates by index. If the compiler cannot compile that shape, record the exact issue against the companion compiler plan and land that fix first rather than flattening the design.

1. Add `src/view/academy_rows.bv` with `obj AcademyStageRow` containing the data the map actually renders: index, display number, title, stars text, chosen state, mastered state, and any job identity needed by the challenge button. Use snake_case field and state names.
2. Replace the 46 `academyBestN`, `academyMasteredN`, and `academyStarsN` declarations with one authoritative list-backed stage-row state plus helpers that update by stage index.
3. Keep persisted records and attempt keys as the source of truth. The row list is the in-memory projection; reopening saved progress must reconstruct the same rows. Do not introduce a second persisted schema.
4. Replace all 46 `.academyMapCell` HTML blocks with one `b-each:academy_stage_rows` template preserving:
   - exact numbering, titles, and order;
   - `chosen` and `mastered` classes/visibility;
   - star text;
   - stage selection and challenge actions;
   - stable keys so updates do not destroy button focus.
5. Precompute derived booleans (`chosen`, `mastered`) on the row object. Do not rely on item-scoped comparison expressions inside `b-class` or `b-show`; those are a known compiler gap.
6. Rewrite Academy update paths to use row helpers. Remove every reference to the old scalar families rather than leaving compatibility aliases in `index.rbv`.

**Exit:** exactly one `b-each` renders all 46 stages; no scalar `academyBestN`/`academyMasteredN`/`academyStarsN` names remain; choosing, completing, replaying, challenging, saving, reopening, and migrating attempts produce the same stars, mastery ticks, and focus behaviour as baseline.

### R3 — Pure view models

Create `src/view/` as a one-way layer: it may depend on domain types and formatting helpers, but it must not read global state, mutate transactions, or touch the DOM.

1. `src/view/academy_rows.bv` — build ordered stage rows and map labels from a typed Academy snapshot.
2. `src/view/editor_rows.bv` — build instruction-picker, inspector, register, trace, and flow-row projections currently formatted inline in `index.rbv`.
3. `src/view/lab_rows.bv` — build row projections for the compact lab surfaces, starting with the memory sidecar and target-comparison tables.

For each module:

- pass an explicit snapshot/inputs;
- return typed rows or strings with no side effects;
- move formatting rules into pure helpers so labels and states are tested once;
- add focused Briev tests under `tests/view/` for ordering, labels, derived booleans, empty states, signed/unsigned or width edge cases that apply, and stable identity;
- keep the browser template responsible only for binding those values.

**Exit:** the migrated markup contains no nontrivial row formatting or item-scoped condition logic; `tests/view/*.bv` covers each extracted projection; `index.rbv` shrinks by the corresponding state-to-markup logic rather than duplicating it in helpers.

### R4 — Domain state snapshots and pure controllers

Do not move 13k lines into modules merely to reduce `index.rbv`. Move behaviour only where ownership is clear.

1. Define typed snapshot/input objects for the domains being extracted (`AcademyState`, the active lab state, and later editor state). Group related scalars into named fields while leaving the storage format unchanged.
2. Extract pure controller functions that map `(state, event) -> (next_state, effects/result)`. Keep persistence, timers, DOM focus/scroll, and Web APIs in thin root transaction adapters.
3. Start with the smallest independent surface whose state and persistence are already isolated: the memory sidecar, then the calculator/target-comparison labs. Do not start with the editor's cross-cutting history, selection, and playback state.
4. Keep the root binding surface intact until compiler component scope exists. One binding still has one writer transaction; adapters should call one pure transition and commit its result once.
5. After compiler work package C5 lands, move extracted feature state into its owning component/module scope and enforce one writer per scope. Treat that as a separate follow-up commit series, not a prerequisite hidden inside this refactor.

**Exit:** at least the chosen small labs have pure controller tests and no root-level per-field mutation in `index.rbv`; no binding has multiple writers; browser behaviour and persistence remain identical.

### R5 — Composition-root finish and documentation

1. Keep `index.rbv` limited to head/title, imports, root state and bindings, layout/template composition, and thin transaction adapters. Move any remaining pure labeling, ordering, grouping, or formatting into `src/view/` or controllers.
2. Add `docs/architecture/ui-structure.md` describing module layers, state ownership, single-writer rules, persistence boundaries, and where new UI work belongs.
3. Update `docs/implementation/PROGRESS.md` with each landed package and the verification evidence. Update any `ISSUES.md` entries whose compiler workarounds are actually removed; do not close them merely because a workaround was relocated.
4. Add simple source checks to the project's existing test/format workflow where practical:
   - no inline `<style>` in `index.rbv`;
   - no `academyBest[0-9]+`, `academyMastered[0-9]+`, or `academyStars[0-9]+` state;
   - exactly one Academy `b-each` map block;
   - no `.js` application behavior reintroduced.

**Exit:** the architecture document matches the tree, all source checks pass, and a reviewer can identify each state owner and module boundary without tracing through 13k lines.

## Scope and documentation

Primary files: `index.rbv`, `styles/assemblock.css`, new `src/view/*.bv` and controller modules, focused tests under `tests/view/` and the existing lab/Academy suites, and `docs/architecture/ui-structure.md`.

Documentation to update as work lands: `docs/implementation/PROGRESS.md`, `docs/implementation/DEPENDENCIES.md`, `ISSUES.md` where a removed workaround maps to an upstream issue, and this plan's results/evidence section.

Out of scope: game-rule or curriculum changes, visual redesign, new lessons, new compiler language features (those belong to the companion Briev plan), and changes to the persisted attempt format.

## Verification

For every package:

- run the repository's format check, Briev checks/build, Praetor validation, queue check, `node --check smoke.cjs`, and `git diff --check`;
- run the focused native tests for the affected modules;
- run the full Chromium smoke when the package reaches a browser-visible surface;
- verify desktop and portrait layouts, focus retention during keyed row updates, and save/reload/reopen behaviour;
- record exact command outcomes and any unavailable gate rather than claiming a pass.

Baseline and final gates must include the full Chromium smoke with Academy navigation, challenge/replay, all four memory actions, reload/reopen selection restoration, Developer isolation, target-panel switching, and legacy fixtures.

Before compiler C1 is available, use the focused test subset and explicitly carry the `tests/academy-store.bv` gap. Once C1 is available, run the full `tests/academy-store.bv` suite and the promoted compiler gate as part of final acceptance.

## Risks and rollback

- **Compiler gaps in `b-each`/row lowering:** solve the minimal fixture with compiler tests first; do not permanently encode a less capable UI shape.
- **Persistence regression:** capture save/reopen/migration tests before replacing scalar state; keep old keys readable and avoid changing attempt schemas.
- **CSS cascade drift:** move rules verbatim and retain import order; use visual baselines before removing `<style>`.
- **Oversized “refactor” commits:** land R0–R5 as small commits, each independently buildable and revertible.
- **Hidden state coupling:** if a controller extraction requires global setters or duplicate writers, stop and narrow the extraction instead of weakening the writer rule.

## Results and evidence

Record actual outcomes, affected contracts/docs, commits, and evidence links as work completes. Do not mark a package complete from line-count reduction alone.

## Results and evidence (interim)

- **R0/R1 — done, merged at `a95ee4a` (`Externalize AssemBLOCK stylesheet through CSS import`).** The complete 1,670-line inline stylesheet moved verbatim to `styles/assemblock.css`; `index.rbv` now imports it and dropped from 13,015 to 11,344 lines. `make format-check`, `git diff --check`, bundled and `--split` builds, stylesheet byte/order checks, and the full Chromium `smoke.cjs` suite passed. Verification used the temporary CSS-enabled compatibility compiler at `/home/randozart/Desktop/Projects/briev-lang-r1-compat` because the clean candidate compiler still fails unchanged AssemBLOCK on the separate integer-division proof migration.
- **R2 — done, commit `78fd1fe` (`Render Academy map from typed stage rows`).** Added `src/view/academy_rows.bv` with `obj AcademyStageRow`, pure builders/updaters, and shared `starText`; removed all 46 `academyBestN`, `academyMasteredN`, and `academyStarsN` scalar families and replaced 46 hand-written `.academyMapCell` blocks with one keyed `b-each:academy_stage_rows`. Job IDs/order/versions, persistence keys, saved proofs, selection, mastery, challenge actions, focus, and Academy navigation were preserved. Verification: `tests/view/academy_rows.bv` 3/3, `tests/academy.bv` 34/34, `tests/academy-grade.bv` 15/15, `tests/academy-guide.bv` 12/12, `brievc check index.rbv` OK, full build, `make format-check` (139 files), `git diff --check`, and full Chromium smoke including portrait and memory/QEMU coverage passed. `tests/academy-store.bv` remains deferred until compiler promotion.
- **R3 — basic and follow-up slices merged (`41f60f0`, `25f11e2`, `497fd49`, `4d0177a`, `909fb93`).** Extracted pure Academy, trace/inspector/register, target-comparison/memory-sidecar, layout, machine, picker, graph, definition, library, editor, and stack projections under `src/view/` plus `src/program_queries.bv`; added 27 view tests. `index.rbv` fell from 11,344 to 9,912 lines. Verification per slice: all `tests/view/*.bv` 27/27, focused debug/inspect/profiles/lab suites, `brievc check index.rbv`, full build, `make format-check` (156 files), `git diff --check`, and full Chromium smoke passed. Remaining before closing R3 completely: `ModuleTreeRow`/module presentation lookups still inline; storage-backed `AcademyFixtureRow`/`AcademyAttemptRow` belong with R4 controller extraction.
- **Compiler-promotion prerequisite — done (`cf6c8f4`, merged at `2c4c7506`).** Migrated all 16 reported integer-division obligations plus test-only stricter diagnostics in machine/board/ABI: explicit nonzero guards/contracts/postconditions and clamp helpers without weakening runtime semantics or compiler proofs. Candidate `brievc` from compiler main `a5feaf765` changed `brievc check index.rbv` from 16 `UnprovenIntegerDivision` errors to `OK`; all 52 Briev test files (including `tests/academy-store.bv` 5/5), full build, full Chromium smoke including QEMU/portrait, `make format-check`, and `git diff --check` passed. The upgrade gate is being rerun against this migrated baseline.
- **R4 first slice — done (`e2b0bc5`, merged).** Added pure `src/controllers/memory_sidecar.bv` and `src/controllers/target_compare.bv` state machines/view projections, moving memory-sidecar and target-comparison transitions out of `index.rbv`; persistence keys, DOM storage, timers and transaction dispatch remain thin root adapters. Focused controller tests 8/8 plus memory sidecar 7/7, compare 3/3, Academy 34/34, execution 16/16, inspect 17/17 and lab rows 3/3 passed; `make format-check` (160 files), `git diff --check`, `brievc check index.rbv`, `make build`, and full Chromium smoke including portrait/QEMU passed. Other labs and editor state still need typed snapshots/controller extraction.
- **R4 second slice — done (`encoding_lab`).** Added pure `src/controllers/encoding_lab.bv` state (`profile`, `lab_open`, `field_id`) and view projection (visibility, fixture title/summary/provenance/note, register note, field result, encoding pieces and field options), moving `encodingFieldResultFor` and encoding-lab transitions/formatting out of `index.rbv`. Root adapters preserve the existing flat display projections and DOM IDs; invalid/stale profile and field values normalize exactly as before. Controller tests 2/2 and existing `tests/encoding.bv` 2/2; `brievc check index.rbv` OK, `make build`, `make format-check` (162 files), `git diff --check`, and full Chromium smoke including encoding lab, portrait, memory sidecar, Academy and QEMU passed.
- **R4 third slice — done (`machine_adder`, `machine_ripple`).** Added pure `src/controllers/machine_adder.bv` and `src/controllers/machine_ripple.bv` state/projection modules for the full-adder and four-bit ripple-carry labs. Input bits, operands, carry-in, presets, bit toggles, table rows, bit controls and summary/result text are now pure transitions/projections; root transactions remain thin adapters and publish the same flat display scalars and DOM IDs. Focused tests `machine_adder` 2/2 and `machine_ripple` 2/2; all controller tests 14/14; `brievc check index.rbv` OK; `make build`, `make format-check` (166 files), `git diff --check`, and full Chromium smoke including machine lens, portrait, Academy, memory sidecar and QEMU target runs passed.
- **Promotion prerequisite — gate passed (`10956c923`, integrated on compiler branch).** Against migrated AssemBLOCK baseline `2c4c7506`, candidate compiler `5716a55a1` (`brievc` SHA-256 `35132d6e...`) passed all gate phases: check 134.1 s, build 625.8 s, full Chromium smoke 442.9 s. The compiler gate is now pinned to the migrated commit; compiler-main merge waits for unrelated active PE work in that checkout to settle.
- **Current state:** AssemBLOCK `main` contains R0–R4 first slice and division-proof migration. Compiler `integration/compiler-followups` contains C4 closing regressions, C5 scoped-state slices, and promoted gate evidence, ready to merge once compiler main is clean. Remaining: the rest of R4 controller/state extraction and R5 composition-root/docs/source checks.

## Change history

- 2026-12-24T12:41:37+01:00 — Plan created before implementation.
- 2026-12-24T12:41:37+01:00 — Expanded into ordered work packages R0–R5 with baseline inventory, ownership boundaries, compiler dependencies, verification, and rollback criteria.
- 2026-12-24 — Recorded R0–R2 completion, verification evidence, promotion caveat, and remaining R3–R5 work.
- 2026-12-24 — Recorded R3 slices and division-proof migration evidence; R4 started and compiler promotion gate rerun pending.
- 2026-12-24 — Recorded R4 first slice and passing compiler promotion gate; updated remaining R4/R5 work.
- 2026-12-24 — Recorded R4 second slice (pure encoding-lab controller/projection).
- 2026-12-24 — Recorded R4 third slice (pure full-adder and ripple-carry lab controllers/projections).
