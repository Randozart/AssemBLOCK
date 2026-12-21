---
schema: "codex-work-plan/v1"
created_at: "2026-12-21T21:57:58+01:00"
timezone: "Europe/Amsterdam"
status: "completed"
baseline_commit: "31d317e684bcf016f8390e088feb562f1d29dc3f"
supersedes: []
superseded_by: []
related: ["docs/plans/2026-12-21-212351-learn-002-attempt-storage.md", "docs/implementation/packages/academy-core.md"]
---

# learn-003-grading-harness

## Purpose

Grade Academy attempts by observable effects, with revision-bound per-case evidence and explicit stale/unsupported outcomes.

## Approach and alternatives

Add a pure grader returning per-case observations and criteria, binding results to job, program revision and fixture version; reuse existing execution and fixture oracles without trusting stored scores.

Grade from fresh execution results and retain per-case observations instead of returning only an aggregate score. A score-only result cannot explain which input broke or whether preservation or cost failed. Reuse the existing deterministic execution model and canonical fixtures so the harness cannot invent a second semantics.

## Scope and documentation

- `src/academy-grade.bv`: revision-bound document grader with typed per-case observations, stop/output/preservation/cost criteria, explicit unsupported results, and stale-result rejection.
- `src/academy.bv`: exposes `academyFixtureVersion()` alongside the canonical fixture model.
- `tests/academy-grade.bv` and `Makefile`: focused behavior, failure-order and stale-result tests in the normal suite.
- No runtime UI switch occurs in this package; LEARN-005 consumes this grader for Step/Run and attempt saving.

## Verification

- Two valid sums, constant, clobber, empty, budget-exhausted, unsupported, stale-after-edit/navigation, and full repository gates.

## Results and evidence

Implemented `academyGradeAttempt`, per-case `AcademyCaseObservation`, `academyGradeStaleReason`, and `academyVisibleGrade`. Results include job/version, document revision and fixture version, so edits, navigation and fixture changes invalidate old evidence. Stop failures and output mismatches take precedence over preservation failures, which take precedence over optional cost criteria; unsupported jobs, versions, fixture versions and domain-lab execution are reported without a learner failure.

Focused verification passed: `brievc check`, and 6/6 tests in `tests/academy-grade.bv` covering two distinct valid sums, changed-input constant failure, clobber preservation, empty program, budget exhaustion, unsupported execution and stale results after edit/navigation. Full repository gates are recorded in the external evidence record for `learn-003-grading-harness`.

## Change history

- 2026-12-21T21:57:58+01:00 — Plan created before implementation.

- 2026-12-21T22:03:01+01:00 — Observable grading harness implemented; focused 6/6 suite passes. Final repository gates pending on frozen tree.
