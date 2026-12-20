---
schema: "codex-work-plan/v1"
created_at: "2026-12-20T19:09:50+01:00"
timezone: "Europe/Amsterdam"
status: "planned"
baseline_commit: "c0ccbfef8dd1b48663a73979c2071ffe2dd583a0"
supersedes: []
superseded_by: []
related: []
---

# academy-assignment-blocks

## Purpose

Make MOV, Double, Calculator and Guess playable with the operands and instructions visible in their own Academy workbenches.

## Approach and alternatives

Reuse the shared operand controls and document commands. Introduce MOV first, ADD in Double, carry it into Calculator, and add labels and signed comparisons in Guess. Keep the guided MOV form and let its operands be set before insertion. Remove the fixed demonstration tray from Academy; preserve Developer shortcuts. Stage fixtures continue to supply inputs, word widths and signedness.

- No alternative selected yet; record any material tradeoff before implementation.

## Scope and documentation

Identify affected files, contracts and documentation before implementation.

## Verification

- Run make test with the pinned Briev toolchain, format/Praetor checks and Chromium portrait campaign coverage for operand setup, visible instruction progression, scoring and flags without entering Developer.

## Results and evidence

Record actual outcomes, affected contracts/docs, commits and evidence links as work completes.

## Change history

- 2026-12-20T19:09:50+01:00 — Plan created before implementation.

The baseline (`c0ccbfe`) exposes fixed shortcut encodings in Academy, so Calculator
cannot read r1 through its visible ADD. The Developer detour also hides Academy
fixture context. Expose the shared palette and allow existing row replacement and
seam insertion in the programming jobs. Scope the palette and picker to each job;
Guess receives LABEL, JMP, JLT and JGT. Show the real calculator readout without
Developer presets that replace the fixture program. Preserve saved attempts and
scoring. Adding another fixed shortcut would solve one fixture but would leave
operand setup and subsequent jobs fragmented. Final evidence is recorded under
`/tmp/assemblock-academy-blocks*`.

- 2026-12-20T19:15:47+01:00 — Reuse the existing operand panel for changing an ADD carried forward from Double. Render binary and hex from the active fixture word width while preserving Developer’s settings. The existing Chromium campaign now checks both edit and insert paths and builds Guess in Academy.
