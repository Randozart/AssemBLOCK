# R4 slice: pure calculator projection controller

Date: 2026-12-25 21:15:00 +0100 CET (Europe/Amsterdam)
Baseline: main at 03a1fff

Purpose: move the word-calculator flat projections (wide binary/hex/unsigned,
export allowance, support summary, register display) out of index.rbv into a
pure controller module, leaving refresh_calculator as a thin adapter that owns
fixture/sidecar/mode inputs and flat display bindings.

Scope: src/controllers/calculator.bv with typed CalculatorView and
calculatorViewFor plus tests under tests/controllers/calculator.bv.

Invariants: persistence, DOM IDs, b-bind single writer, conditional academy
register display unchanged.

Verification: controller tests, brievc check index.rbv, full make test, smoke.
