---
schema: "codex-work-plan/v1"
created_at: "2026-12-22T16:00:10+01:00"
timezone: "Europe/Amsterdam"
status: "completed"
baseline_commit: "c1af9d267481b260927c60ae14c727b2e781c6c8"
supersedes: []
superseded_by: []
related: ["docs/plans/2026-12-22-132410-start-003-subtraction-scratch-swap.md", "docs/implementation/packages/academy-machine.md"]
---

# bits-001-arithmetic-workshop

## Purpose

Add exact multiply, quotient and remainder operations to the instruction catalogue, simulator, portable project model and both target emitters, with an explicit bounded workshop domain.

## Approach and alternatives

Reserve instruction kinds 24–26 and a shared high-coded arithmetic encoding so the legacy 1–9 digit format remains frozen. Add signed MUL/DIV/MOD semantics with truncation toward zero, explicit divide-by-zero and signed-range faults, and AArch64 remainder lowering that rejects aliased destinations rather than emitting an invalid sequence. Extend definitions, ABI effect tracking, project serialization, emission and tests. Keep division-by-zero out of beginner workshop fixtures and document the nonnegative domain.

- No alternative selected yet; record any material tradeoff before implementation.

## Scope and documentation

Affected contracts: catalogue and fixed-width evaluation, ordered execution and
fault state, definition substitution, ABI destination/clobber accounting,
portable project exchange, source emission and both target profiles; Academy
grade/store/guide, picker and command bridge, map cells, field manual and the
browser/QEMU harness. Documentation covers README, academy curriculum, delivery
handbook, instruction model and program model.

## Verification

- Focused instruction, execution, emission, definitions, ABI, project and
  Academy suites; independent arithmetic oracles including zero, exact
  multiples, leftovers and the largest declared product; make build; targeted
  AArch64/RV64 assembler/QEMU checks; format, queue and diff checks.

## Results and evidence

Implementation completed in the working tree on baseline `c1af9d2`:

- `mul` (kind 24), `div` (kind 25) and `mod` (kind 26) are catalogued for
  Portable, AArch64 and RV64 and round-trip through the high-coded arithmetic
  layout.
- Evaluation implements wrapping MUL, truncating signed DIV/MOD, unsigned
  8/16-bit raw-bit division, explicit `divide-by-zero` and `division-overflow`
  faults. `src/execution.bv` writes the decoded destination and preserves state
  on fault.
- Definitions substitute all three register operands; ABI destination tracking
  counts r2; project decode/encode and compact instruction output cover all
  three operations.
- Portable emission uses `mul`/`div`/`mod`; AArch64 uses `mul`, `sdiv`, and
  `sdiv` + `msub` with explicit rejection of aliased remainder destinations;
  RV64 uses `mul`/`div`/`rem`.
- Three opening workshop jobs append at indices 22–24 (`workshop.price`,
  `workshop.cars`, `workshop.leftovers`) with bounded fixtures, one-at-a-time
  instruction unlock, guide rules, map cells, trace and field manual. The
  picker exposes only the workshop operations earned at each stage.
- README, curriculum, architecture and Academy handbooks document the model.

Verification completed on the second frozen build:

- Focused suites: instructions 12/12, execution 12/12, emit 9/9, project
  17/17, definitions 7/7, ABI 12/12, Academy 25/25, Academy grade 11/11,
  Academy guide 7/7 and Academy store 5/5 (25 routes, 200 legacy migrations).
- `make build` wrote `build/index.html`, `build/index.wasm` and
  `build/index.ll`.
- Full `smoke.cjs` passed Chromium, the existing 38 QEMU target runs, the new
  workshop browser flow (picker gating, MUL/DIV/MOD, r2 remainder trace), and
  direct and portable AArch64/RV64 arithmetic target execution.
- `make format-check`, `praetor validate --warn`, `node docs/implementation/check.cjs`,
  `node --check smoke.cjs` and `git diff --check` passed.
- Evidence logs remain outside the checkout; no remote publish or deployment
  was performed.

## Change history

- 2026-12-22T16:00:10+01:00 — Plan created before implementation.
- 2026-12-22T16:28:00+01:00 — Implemented arithmetic catalogue/model, both backends, project/definition/ABI integration and three Academy workshop jobs; focused suites and target tooling checks underway.
- 2026-12-22T16:40:00+01:00 — Completed and verified BITS-001; queue advanced to BITS-002.
