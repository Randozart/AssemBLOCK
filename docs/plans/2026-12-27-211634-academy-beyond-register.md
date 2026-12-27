---
schema: "codex-work-plan/v1"
created_at: "2026-12-27T21:16:34+01:00"
timezone: "Europe/Amsterdam"
status: "planned"
baseline_commit: "e9b68b168008e8e70466f067d145d161c21a8c86"
supersedes: []
superseded_by: []
related: []
---

# academy-beyond-register

## Purpose

Finish Volume II with upper-half multiplication and a packed control panel challenge.

## Approach and alternatives

Maintain 32-bit Academy registers. Teach high-half multiplication with changing fixtures and an independent 64-bit target lowering. Keep the existing register area and use the feedback area to show product halves. Add a compact live field readout for the graduation. Append four puzzles.

- No alternative selected yet; record any material tradeoff before implementation.

## Scope and documentation

Identify affected files, contracts and documentation before implementation.

## Verification

- Test signed and unsigned boundaries, overflow-free product evaluation, portable lowering execution on AArch64 and RV64, equivalent graduation solutions, draft compatibility, live portrait and the full repository suite. Evidence in ~/.local/state/assemblock-verification/academy-beyond-register.

## Results and evidence

Record actual outcomes, affected contracts/docs, commits and evidence links as work completes.

## Change history

- 2026-12-27T21:16:34+01:00 — Plan created before implementation.

- 2026-12-27T21:22:59+01:00 — Appended three product puzzles and the control panel graduation at IDs 82–85. The existing bit strip carries the panel state. The browser exposed a width-sensitive intermediate in the first high-product implementation. The replacement accumulates eight-bit columns and tests both signed and unsigned boundaries. Academy MUL returns the low 32 bits. The product export adapts the 32-bit operands to Briev's 64-bit target operations and uses r6 and r7 as scratch registers. Six cases executed on each of AArch64 and RV64. The focused browser replay and 37 Academy model tests passed. Final evidence is under ~/.local/state/assemblock-verification/academy-beyond-register. Physical phone testing is pending.
