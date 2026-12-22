---
schema: "codex-work-plan/v1"
created_at: "2026-12-22T13:24:10+01:00"
timezone: "Europe/Amsterdam"
status: "completed"
baseline_commit: "cbe24b37a0a3c443bd22742accace3681fef0d3d"
supersedes: []
superseded_by: []
related: ["docs/plans/2026-12-22-121350-start-002-opening-arithmetic.md", "docs/implementation/packages/academy-core.md", "docs/implementation/ACADEMY.md"]
---

# start-003-subtraction-scratch-swap

## Purpose

Deliver opening jobs 9–11: ordered subtraction, a real third scratch register end to end, and swap with exact/unequal cases, without conflating r2 with template parameter placeholders.

## Approach and alternatives

Reserve a sentinel range for definition/ABI template register placeholders before exposing logical r2. Map r2 through profiles, validation, execution, flow/debug/history, serialization, emission and target lowering, then append three versioned Academy jobs at indices 19–21 with fixtures, grading, guide rules, map progress, picker/trace UI and field-manual copy. Preserve legacy r0/r1 behavior and two-lane ABI semantics.

- Moving template-register placeholders to a dedicated sentinel range (10–12) was chosen over keeping 2–4 and special-casing r2 contextually. The sentinel keeps definition extraction and instantiation unambiguous through inline and callable expansion.
- A two-lane ABI remains the contract; r2 is available as a tracked caller-saved logical register and call-argument source, without silently expanding callable arity.
- The first swap-fixture implementation returned a direct inline array literal of `AcademyFixture`; a Briev compiler bug reported the element type as an invalid array dimension. The fixture builder now appends to a typed list, preserving behavior.

## Scope and documentation

Affected contracts: logical register banks (`r0`–`r2`), definition/ABI template placeholders, instruction validation/effects/evaluation, ordered execution and prefix replay, flow comparison, debug/history snapshots, portable project serialization, source emission and target mapping. Academy gained three versioned jobs, required r2 output in the backup job, optional scratch retention in swap, guide recommendations, map/progress state, picker/trace controls and field-manual copy. README, curriculum, architecture and Academy handoff docs were updated.

## Verification

- Focused Briev suites for instructions, definitions, ABI, project round-trip/emission, execution, flow, debug, Academy model/grade/guide/store; make build; browser smoke including save/reload and target emission; format, queue and final validation gates.

## Results and evidence

Implemented START-003 on the `cbe24b3` baseline. Focused verification passed: `tests/academy.bv` 24/24, `tests/academy-grade.bv` 10/10, `tests/academy-guide.bv` 6/6, `tests/academy-store.bv` 5/5 (22 routes and 176 migrated legacy routes), `tests/project.bv` 16/16 (three-register save/reload and identical emitted effects), `tests/execution.bv` 10/10, `tests/instructions.bv` 8/8, `tests/profiles.bv` 8/8, `tests/definitions.bv` 6/6, `tests/abi.bv` 11/11, `tests/emit.bv` 6/6, `tests/flow.bv` 11/11, `tests/debug.bv` 6/6 and `tests/memory/address-pointer.bv` 8/8. `make build` produced the bundled `build/index.html`; full Chromium + AArch64/RV64 smoke passed 38 QEMU target runs and the new ordered-subtraction, r2 trace, swap and three-register save/reload flow. `make format-check`, `praetor validate --warn`, queue checker and `git diff --check` passed. No remote publish or deployment was performed.

## Change history

- 2026-12-22T13:24:10+01:00 — Plan created before implementation.

- 2026-12-22T15:39:23+01:00 — Implemented and verified START-003: real r2 through profiles, execution, serialization, emission and Academy; template placeholders moved to 10–12; three opening jobs appended. Focused suites, build, full Chromium/QEMU smoke, format, queue and diff checks passed. A direct inline AcademyFixture array-return literal hit a Briev invalid-array-dimension compiler bug and was rewritten as a typed append list without behavior change.
