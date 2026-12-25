# R4 slice: pure bit lab / bit frame controller

Date: 2026-12-25 11:32:26 +0100 CET (Europe/Amsterdam)

Purpose: extract the bit builder + bit frame (shift/logic) logic from index.rbv
into a pure controller module, leaving the root transactions as thin adapters.

Baseline: `main` at 249b6f8 + promotion cutover commit 840ab64.

Scope: bitLab/bitFrame state (value, supported, visible, width, binary, hex,
unsigned, signed, summary, notice, tiles, shift count) and the bit frame
(before/other/after/summary/neighbor/visible) transitions, plus tests.

Approach:
- src/controllers/bit_lab.bv: typed state (value, shift_count, frame?), view.
  Pure functions: buildBitLabViewFor(state, mode, academyIndex),
  toggleBitState(state, index), applyShift(op, state, value_b).
- index.rbv: replace the inline txn bodies with adapters that call the pure
  functions and assign the same flat display scalars.

Non-goals: no change to persistence, DOM IDs, b-bind writers, layout.

Verification: brievc check index.rbv, controller tests, make format-check,
full Chromium smoke.
