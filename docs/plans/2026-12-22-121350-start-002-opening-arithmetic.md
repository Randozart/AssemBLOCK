---
schema: "codex-work-plan/v1"
created_at: "2026-12-22T12:13:50+01:00"
timezone: "Europe/Amsterdam"
status: "done"
baseline_commit: "c6e24bb"
supersedes: []
superseded_by: []
related: ["docs/plans/2026-12-22-104531-start-001-mov-opening.md", "docs/implementation/packages/academy-core.md", "docs/implementation/ACADEMY.md"]
---

# start-002-opening-arithmetic

## Purpose

Deliver opening jobs 5–8: repair the broken visitor counter with ADD, deliberately reset a counter with MOV, combine two changing queues, and integrate the prior Double mission through versioned routing. Keep ADD operands editable, including repeated reads, and reject fixed totals or clobbered preserved state.

## Approach and alternatives

Append the new opening arithmetic jobs at indices 15–18 so all existing assignment IDs, indices, attempts and chapters remain addressable until the START-004 cutover.

- `gate.arrival@1` — the worked counter job. It supplies a broken `mov r0, 1` starter to repair with ADD. Fixtures include the handbook's 7+1, 0+3, 19+4, 30+9 and 4+4 cases; a model test covers all 279 pairs in the handbook domain.
- `gate.reset@1` — reset the counter to zero while preserving r1.
- `queue.join@1` — combine two changing queues while preserving r1; both ADD operand orders pass.
- `double@2` — integrate the prior Double mission as a new version of the same job ID. Legacy `double@1` remains at index 1 with its saved attempts; `double@2` is the opening arithmetic route at index 18 and has separate attempt keys.

Add version-aware routing helpers (`assignmentByKey`, `assignmentIndexByKey`, selection tokens) and update lookup, evaluation, catalogue validation, storage reads and UI selection/bookmark persistence so duplicate job IDs are allowed only when their versions differ. Version 2 of `double` reuses `doubleFixtures` and the same observable contract; old v1 attempts remain replayable under `double:v1`.

Ship the broken counter by:
- adding a pure starter-op source for `gate.arrival`,
- auto-loading it only when selecting that lesson from an empty track,
- loading it for that lesson's Challenge, and
- offering an explicit **Load broken counter** reset button so a learner can revisit the starter without silently destroying other work.

Guide and field-manual availability remain cumulative: opening arithmetic exposes MOV, MOV copy and ADD, but not SUB, width flags or stack concepts. The map gains four cells, persisted bests, mastery counts and next-stage links. The guide recommends ADD for counter/queues/double and MOV for reset; after placing the first block it still steps, runs and then targets editing rather than prescribing operands.

Alternatives rejected:
- Reusing `double@1` directly in the opening chapter would collide with the legacy route and make versioned storage ambiguous.
- Creating an unrelated duplicate double job would not exercise versioned routing.
- Loading the starter over any nonempty program without consent would destroy unsaved work between lessons.

## Scope and documentation

Affected contracts: assignment routing/version lookup, catalogue uniqueness and definitions, evaluator/grade/store routing, opening guide, starter source and UI action, map/progress, README and curriculum status. No execution-engine change is expected: ADD already reads both inputs before writing, including aliased operands; this card must prove that behavior with repeated-read and 279-pair tests.

## Verification

- Focused Briev tests: versioned double lookup/evaluation, 279 counter pairs, reset, queue permutations, repeated reads, fixed-total rejection, clobbered r1 handling, starter decoding and guide availability.
- Store tests: legacy migration now includes 19 job routes, old `double:v1` attempts remain readable alongside fresh `double:v2` evidence.
- Browser smoke: fresh stage-15 entry with broken counter, Step showing replacement, edit to ADD, later reset/queues/double jobs, separate legacy Double route, 4-of-19 (then 5-of-19) mastery display and portrait fit.
- `make build`, full Chromium + QEMU smoke, focused Academy suites, `make format-check`, Praetor, queue check and `git diff --check`.

## Results and evidence

Implemented the four opening arithmetic routes, including the broken-counter starter, explicit starter reset action, 279-pair model coverage, version-aware assignment routing and separate `double:v1` / `double:v2` storage and grading. The UI keeps the opening arithmetic chapter's picker to MOV, MOV copy and ADD and shows the target-aware guide and next links.

Verification passed:

- `brievc test tests/academy.bv` — 22/22
- `brievc test tests/academy-grade.bv` — 9/9
- `brievc test tests/academy-guide.bv` — 5/5
- `brievc test tests/academy-store.bv` — 5/5
- `make build` — succeeded (`build/index.html`, `index.wasm`, `index.ll`)
- Full Chromium + AArch64/RV64 smoke — passed, including 38 QEMU target runs and the new opening arithmetic/versioned Double flow
- `make format-check`, Praetor, queue checker and `git diff --check` — passed

The first Briev build emitted an invalid-IR compiler defect after direct struct-return field access inside a txn; the workaround assigns the returned list/struct to a local scalar/list first (`starterOps`, `openingDouble`) and the subsequent build passed. This is recorded as a compiler-boundary workaround, not a program behavior change.

The complete `make test` aggregate was not rerun because the app build, full browser/QEMU smoke and every changed Academy suite were run directly.

## Change history

- 2026-12-22T12:13:50+01:00 — Plan created before implementation.
- 2026-12-22T13:11:54+01:00 — Implementation and verification completed; queue and handoff updated.
