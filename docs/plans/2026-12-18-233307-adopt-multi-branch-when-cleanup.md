---
schema: "codex-work-plan/v1"
created_at: "2026-12-18T23:33:07+01:00"
timezone: "Europe/Amsterdam"
status: "completed"
baseline_commit: "dabf03b"
supersedes: []
superseded_by: []
related: ["docs/plans/2026-12-18-214520-code-cleanup-and-format-gate.md"]
---

# adopt-multi-branch-when-cleanup

## Purpose

Adopt Briev's new first-match `when { condition => action, _ => {} }` table in
AssemBLOCK's transaction handlers to remove the manual `handled` and
`blockedSymbolic` flags and make command selection read as a decision table.

## Baseline and scope

Baseline is clean `main` at `dabf03b` (cleanup and formatting gate complete).
Briev now supports condition tables and guarded match arms; the release
compiler was rebuilt before this change. Scope is limited to `index.rbv`:
`drop_on_row`, `drop_before`, `drop_canvas`, and `edit`, plus focused
interaction regression coverage and documentation/queue records. No behaviour
or UI layout change is intended.

## Design

- Replace each `when movingRow > 0 { ... }; when handled == 0 && ...; ...`
  chain with one ordered `when { ... };` table. The table's first matching
  arm replaces the old `handled = 1` guard; an explicit final `_ => {}` is the
  intentional no-op.
- Preserve original ordering and precedence exactly:
  - active drags take priority over palette/command insertion;
  - `symbolic` blocks commands except Clear (4), Undo (5), Redo (6) and the
    no-command path (0);
  - draft operand editing (46) runs only while editing;
  - extract (44), clear (4), symbolic sample (19), undo (5), redo (6),
    palette commands and control-flow commands keep their existing internal
    validation and state updates.
- Use the same table form for the paired `withinInstructionLimit` / negation
  paths inside insertion handlers where it removes a complementary branch.
- Do not convert ordinary validation guards or inner `when` statements merely
  for style; the goal is first-match predicate dispatch, not churn.
- Keep `make format-check` green (including 120-column code width) and keep the
  new source inside `index.rbv`'s code section before `<view>`.

## Alternatives and tradeoffs

- **Leave flag chains** — rejected: they require remembering every later
  guard's `handled == 0` and make precedence ordering implicit.
- **Extract pure command-intent functions now** — deferred: a valuable larger
  refactor, but first use the new language construct to remove the flags
  inside the existing transaction boundary without changing transaction APIs.
- **Convert every `when` chain to a table** — rejected: one-sided validation
  guards and nested state updates remain clearer as `when`/`match`.

## Affected contracts and documentation

- `index.rbv` handlers listed above; no public data/project format changes.
- Add focused behavior coverage if the existing smoke suite does not exercise
  all four transaction branches (drag move, insert, limit notice, symbolic
  commands, palette, control flow, undo/redo).
- Update `docs/implementation/PROGRESS.md` with the user-directed cleanup
  outcome; no queue package transition is required.

## Verification and falsifiers

- Run `make format-check`, `make build`, and focused `smoke.cjs` scenarios for
  editor drag/drop, symbolic sample, palette/control insertion, undo/redo.
- Run full `make test` (Briev suites, legacy/QEMU, Chromium smoke) and
  `node docs/implementation/check.cjs --test`, `node --check smoke.cjs`,
  `git diff --check`, `praetor validate --warn`.
- Falsifiers: a symbolic command other than Clear/Undo/Redo mutates state; a
  palette/control command is dropped or inserted twice; dropping a row no
  longer reorders/notifies correctly; the 512 limit notice disappears; undo or
  redo stops updating derived views; `when` tables reorder branches relative
  to the old `handled` chain.

## Results and evidence

- `index.rbv` now expresses `drop_on_row`, `drop_before`, `drop_canvas` and
  `edit` as ordered `when { ... }` tables with explicit `_ => {}` fallbacks.
  The manual `handled` and `blockedSymbolic` flags are gone; nested limit checks
  and replace/insert choices also use first-match tables where that removes a
  complementary branch.
- Precedence and behavior were preserved: drag moves take priority, invalid or
  same-row drags are intentional no-ops, symbolic mode blocks commands except
  Clear (4), Undo (5), Redo (6) and no-op (0), and every existing validation,
  commit notice, view sync, autosave and Academy refresh remains in its arm.
- `docs/AGENT_GUIDE.md` now documents the supported multi-branch `when` form.
- Verification passed: `make test` with 6/6 format-checker tests, **100/100
  Briev tests across 15 suites**, 20 legacy fixtures with 38 QEMU target runs,
  and all Chromium smoke cases; plus `node docs/implementation/check.cjs --test`,
  `node --check smoke.cjs`, `git diff --check` and `praetor validate --warn`.

## Change history

- 2026-12-18T23:33:07+01:00 — Plan created before implementation.
- 2026-12-18T23:38:34+01:00 — Refactor complete and verified with the full gate.
