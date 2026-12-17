---
schema: "codex-work-plan/v1"
created_at: "2026-12-17T12:34:58+01:00"
timezone: "Europe/Amsterdam"
status: "completed"
baseline_commit: "ef102819ea35c6c475583f97210929b8bf93ff79"
supersedes: []
superseded_by: []
related: ["docs/plans/2026-12-17-121440-block-canvas.md"]
---

# operand-inspector

## Purpose

Edit existing operands and anchor logical registers to visible target mappings.

## Approach and alternatives

Selected block opens an operand inspector with prefilled fields. Derive register highlights from decoded operands and map each visible target to its two supported physical registers.

- A full physical register file would imply unavailable simulator state. Limit the display to tracked values.

## Scope and documentation

RBV, tests and README on ef10281. Preserve stack, target opt-in and undo.

## Verification

- Check edits, cancellations, override validity, undo, register state, mobile layout, QEMU, Praetor and evidence.

## Results and evidence

Record actual outcomes, affected contracts/docs, commits and evidence links as work completes.

## Change history

- 2026-12-17T12:34:58+01:00 — Plan created before implementation.

- 2026-12-17T12:37:41+01:00 — Implemented draft edits, invalid-input diagnostics, undo and register mappings. Checked desktop and phone layouts, repeated edits, both target overrides and QEMU. Final gates are make test, Praetor, Git whitespace and all-scope evidence in ~/.cache/assemblock/inspector. Local only.
