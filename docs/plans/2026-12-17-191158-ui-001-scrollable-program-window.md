---
schema: "codex-work-plan/v1"
created_at: "2026-12-17T19:11:58+01:00"
timezone: "Europe/Amsterdam"
status: "completed"
baseline_commit: "ed06f05e618f320ad3a00b4e8ade9e586885238e"
supersedes: []
superseded_by: []
related: ["docs/plans/2026-12-17-182317-src-001-ordered-source-emission.md", "docs/plans/2026-12-17-173518-edit-001-ordered-commands.md"]
---

# ui-001-scrollable-program-window

## Purpose

Remove the four-block ceiling by binding a virtualized, scrollable program canvas to stable instruction IDs while preserving selection, drafts, profiles and execution readouts.

## Approach and alternatives

Add src/editor.bv for deterministic window calculation and gesture-to-Command dispatch; render only the visible ID window through a Briev b-each over object rows with a fixed-height spacer and native scroll offset binding; route insert, replace, move, delete and patch through the ordered edit boundary; retire the four-slot derived adapter; declare an explicit 512-instruction UI limit.

- Rendering every instruction with b-each and native CSS overflow is simpler, but violates the bounded visible-window contract and scales poorly; retaining four hand-coded slots was rejected by the package.

## Scope and documentation

index.rbv, src/editor.bv, tests/editor.bv, Makefile, smoke.cjs, architecture and implementation records.

## Baseline and constraints

- AssemBLOCK baseline `ed06f05`; clean tracked tree.
- Briev source HEAD `ebfa36c74` has pre-existing unrelated backend changes and `benchmarks/RUNS.md` modifications. Preserve them. Do not edit or rebuild Briev for UI-001.
- Release `target/release/brievc` SHA-256 `3df3ececf927858526662f8cdfca9a30fee1c97b100db20cabe7056692b275e0` was compiled before those external edits. `brievc freshness` therefore reports stale; the existing binary is the pinned toolchain for this package and is copied outside the checkout for verification.
- Relevant contracts: [program model](../../docs/architecture/program-model.md) (stable IDs, offscreen edits, bounded rendering), [acceptance](../implementation/ACCEPTANCE.md) (pointer/touch/keyboard parity, portrait and desktop, no overflow), and [foundation card](../implementation/packages/foundation.md#ui-001).

## Interfaces and technical risks

- `src/editor.bv` publishes `window(order, anchorId, viewport) -> EditorWindow` with visible stable IDs, start/end indices, top/bottom offsets and adjusted scroll top. It also publishes `dispatch(gesture) -> EditCommand`, `maxInstructions()`, `rowHeight()` and `overscanRows()`.
- Briev `b-each` projects fields correctly for `obj` items, not plain `struct` items. Dynamic rows therefore use an `obj EditorRow`; item trigger parameters use the numeric row ordinal because string item triggers are unsafe in the current runtime. The handler resolves that ordinal to the current stable instruction ID before building a command.
- Native scroll position is passed from the RBV binding into a txn; virtualization keeps a fixed-height spacer and absolute row window so scroll height never jumps while the visible slice changes.
- Resource limit is explicit: 512 entry instructions. Insertion beyond it is rejected with a visible notice; replacement, move, patch and delete remain available.
- Falsifying tests: the fifth insert must render without overflow; the hundredth instruction must move to the start with identity intact; an offscreen row must patch and run; a 513th insert must be rejected; dropping outside the canvas or cancelling a draft during scroll must leave the document unchanged.

## Verification

- Focused: `brievc test tests/editor.bv`. Full: make test (all Briev suites, legacy fixtures, QEMU, browser growth, virtual scroll, offscreen edit, drop-outside, draft-during-scroll and portrait/desktop checks); node docs/implementation/check.cjs --test; praetor validate --warn; git diff --check.

## Results and evidence

- Added `src/editor.bv` with bounded `window(order, anchorId, viewport) -> EditorWindow`, anchor reveal, `dispatch(gesture) -> EditCommand`, `orderIds`, and explicit display limits (`maxInstructions() == 512`, `rowHeight() == 72`, overscan 3).
- Replaced the four hand-coded program slots in `index.rbv` with a virtualized object-row canvas. Native scroll position and client height drive the bounded row window; a fixed-height spacer preserves scrolling while only visible rows plus overscan are rendered. Stable IDs are retained in `EditorRow.id`, selection persists across scroll, target-profile visibility and execution readouts survive scrolling, and moving the hundredth instruction to the start keeps its identity and follows the anchor link.
- Routed palette, drag/drop, move, delete, replace, patch and override gestures through `src/editor.bv` dispatch and `src/edits.bv`; retired the four-slot derived adapter and the legacy decoder round-trip from the live UI. The UI now accepts 512 entry instructions and rejects the 513th with a visible notice; definitions can hold the full portable stack.
- Added `tests/editor.bv` (4 tests: window bounds/clamping, anchor reveal, limit policy and dispatch round-trips) and wired it into `Makefile`. Extended `smoke.cjs` with fifth-block growth, 100-instruction virtual window, hidden-profile scroll, hundredth-to-start identity, offscreen patch/run, draft-during-scroll cancel, outside-canvas drop, 512/513 resource-limit and portrait/desktop geometry checks.
- Verification on the UI-001 review tree: `make test` passed 34 Briev tests (9 CORE-002 + 8 ISA-001 + 6 EDIT-001 + 3 RUN-001 + 4 SRC-001 + 4 UI-001), 20 legacy fixtures with 38 QEMU target runs, the five-instruction AArch64/RV64 checks, the portrait/editor, `editModel`, `executionView` and UI-001 browser checks. `node docs/implementation/check.cjs --test`, `node --check smoke.cjs`, `git diff --check`, `praetor validate --warn --target src` and root Praetor validation passed.
- Pinned Briev binary SHA-256: `3df3ececf927858526662f8cdfca9a30fee1c97b100db20cabe7056692b275e0`; unrelated external Briev edits were preserved and not rebuilt. Compiler/ABI findings and workarounds are recorded in `ISSUES.md` GAP-2026-12-17-03.

## Change history

- 2026-12-17T19:11:58+01:00 — Plan created before implementation.
- 2026-12-17T19:49:27+01:00 — Completed — virtualized window, stable-ID gestures, viewport persistence, 512 limit and browser coverage verified; next package ISA-002.
