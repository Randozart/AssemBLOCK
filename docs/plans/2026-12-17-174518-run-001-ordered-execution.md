---
schema: "codex-work-plan/v1"
created_at: "2026-12-17T17:45:18+01:00"
timezone: "Europe/Amsterdam"
status: "completed"
baseline_commit: "06275e699137c921bc324d7d63654b8fd61240ec"
supersedes: []
superseded_by: []
related: ["docs/plans/2026-12-17-173518-edit-001-ordered-commands.md"]
---

# run-001-ordered-execution

## Purpose

Implement deterministic straight-line execution over ordered instruction IDs, including inline calls, with resumable budgets, undo/replay and revision separation from view state.

## Approach and alternatives

Add src/execution.bv with Fixture, Limits, Session, prepare, step(unit), back, reset and run; pre-expand each source block into ordered ExecSteps so inline bodies are traversed by ID; keep the Session revision separate from view state; replace index.rbv fixed-slot advance with session calls and reset the session only on program edits.

- Replaying the four legacy slot arrays in index.rbv was rejected because it is fixed-slot dispatch and cannot drive ordered IDs or inline expansion. A snapshot log for reverse execution was deferred because RUN-001 explicitly keeps simple prefix replay.

## Scope and documentation

src/execution.bv, index.rbv, tests/execution.bv, Makefile, smoke.cjs, execution-model documentation, implementation records and the RUN-001 plan.

## Verification

- tests/execution.bv prefix states (0,1,5,100), two inline calls and replay, resumable budget and stale revision; full make test (23+ Briev tests, 20 legacy fixtures, 38 QEMU runs, portrait/editor and execution browser checks); node docs/implementation/check.cjs --test; praetor validate --warn; git diff --check.

## Results and evidence

- Added `src/execution.bv` with `Fixture`, `Limits`, `ExecStep`, `ExecBlock`, `Session`, `StepResult`, `RunResult`, `ExecState`, `prepare`, `step` (source-block and expanded-instruction units), `back`, `reset`, `run`, `revisionMatches` and the primitive `replayPrefix` adapter. Inline call bodies expand under the call ID with explicit call markers and depth provenance.
- `tests/execution.bv` passes 3/3: prefix states for 0/1/5/100 ordered instructions, two inline calls with source-block and expanded step/replay, resumable budget stops, and revision invalidation after an applied edit.
- `index.rbv` removes the fixed-slot `advance` replay and `execute` wrapper. Execution state is view state (`pc`, registers, `runRevision`) reset only by program edits; view changes preserve it. `advance` calls `replayPrefix` over the ordered Document; step/back/run/reset retain their existing controls.
- Added `executionView` browser coverage: run to 12, exercise view changes, back/step replay prefixes, edit program to reset history and advance revision, rerun to 14.
- Compiler issue filed at https://github.com/Randozart/briev-lang/issues/300; additional RUN-001 struct/list handle manifestations recorded in comment 7813553803 and `ISSUES.md` GAP-2026-12-17-02.
- Verification on the final review tree: `make test` passed 26 Briev tests, 20 legacy fixtures, 38 QEMU target runs, portrait/editor check and both new browser checks; `node docs/implementation/check.cjs --test`, `node --check smoke.cjs`, `git diff --check`, `praetor validate --warn --target src` and root Praetor validation passed.

## Change history

- 2026-12-17T17:45:18+01:00 — Plan created before implementation.
- 2026-12-17T17:54:52+01:00 — Completed — ordered execution, resumable budgets, inline expansion, prefix replay and revision separation verified; next package SRC-001.
