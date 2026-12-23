---
schema: "codex-work-plan/v1"
created_at: "2026-12-23T17:09:38+01:00"
timezone: "Europe/Amsterdam"
status: "completed"
baseline_commit: "024ee9cf8e402e467781e86e629eac678a473a7e"
supersedes: []
superseded_by: []
related: ["docs/implementation/packages/academy-machine.md, docs/architecture/execution-model.md, docs/academy-curriculum.md"]
---

# path-002-compare-branch-rejoin

## Purpose

Complete PATH-002, Compare, branch and rejoin: surface a truthful relation preview and taken/fall-through branch trace, qualify equality before exposing it, and add three separate Academy jobs for compare, branch choice and rejoin that leave registers unchanged and invent no persistent flags.

## Approach and alternatives

Add a pure BranchTrace projection in src/flow.bv over compareRelations/branchTaken and expose it through src/trace.bv and the Inspect machine lens. Derive equality qualification from both signed and unsigned relations, never from a persistent flag. Add path.compare, path.choose and path.rejoin as the Opening · Compare and choose chapter (indices 31-33), with canonical signed/equality fixtures, one starter that demonstrates an immediate close overwrite, structural branch/jump/label requirements, and guide gating that exposes JLT/JGT before JZ/JNZ. Update the stage map from 31 to 34 jobs.

- Reuse the legacy Guess job (rejected: it mixes comparison, three-way classification and saved behavior). Add a persistent compare register or flags (rejected: the portable model combines compare and branch and must not invent flags). Expose JZ/JNZ in the same job as JLT/JGT (rejected: equality qualification belongs after the relational compare job).

## Scope and documentation

src/flow.bv, src/trace.bv, src/academy.bv, src/academy-guide.bv, index.rbv, tests/flow.bv, tests/trace.bv, tests/academy.bv, tests/academy-guide.bv, tests/academy-store.bv, smoke.cjs, docs/architecture/execution-model.md, docs/academy-curriculum.md, docs/implementation/DEPENDENCIES.md, docs/implementation/PROGRESS.md.

## Verification

- Focused Briev suites for flow, trace, academy, academy-guide, academy-store, execution, debug; branch trace covers less/equal/greater in both operand orders, signed vs unsigned, JZ/JNZ equality qualification, taken and fall-through, and no persistent flag claim. Academy jobs pass with reference and alternate solutions and reject wrong overwrite order, missing equality branch, and missing rejoin detour. make build; brievc check index.rbv; format-check; praetor validate --warn; queue check; git diff --check; full Chromium smoke including the three new stages, relation preview and branch marker.

## Results and evidence

- `src/flow.bv`: added `BranchTrace`, `isConditionalBranchKind`, `relationLabel`, `equalityQualified` and `branchTraceFor`. The trace computes signed/unsigned relations from current operands, reports the branch-relevant relation, taken/fall-through successor and equality qualification, and never reads or writes a persistent flag.
- `src/trace.bv`: added `branchTraceForInstruction` (preview from active fixture/register state) and `branchTraceForEvent` (committed `DebugEvent` before-state).
- `src/academy.bv`: added `path.compare`, `path.choose` and `path.rejoin` at indices 31–33 with six fixtures each, always-zero and open-then-close starters, structural branch/jump/label requirements, job-specific mismatch explanations and R2 goal handling.
- `src/academy-guide.bv`: stages 31–33 allow relational branches before equality branches, recommend JLT/JZ/JLT, require six blocks and keep the opening range through stage 33.
- `src/academy-grade.bv`: browser grading now applies `pathStructureFailure` and reports job-specific relation/equality/rejoin failure text, including the later-overwrite explanation for the rejoin starter.
- `index.rbv`: added branch relation/successor/detail cells to the machine lens, extended the stage map to 34 jobs and added starter labels/notices for the three new jobs.
- Tests: `tests/flow.bv` 14/14, `tests/trace.bv` 7/7, `tests/academy.bv` 29/29, `tests/academy-grade.bv` 13/13, `tests/academy-guide.bv` 10/10, `tests/academy-store.bv` 5/5, `tests/execution.bv` 14/14, `tests/debug.bv` 6/6.
- Build/validation: `brievc check index.rbv` printed `OK`; `make build` wrote `build/index.html`, `build/index.wasm` and `build/index.ll`; `make format-check` passed (133 files); `praetor validate --warn` passed; `node --check smoke.cjs`, queue check and `git diff --check` passed.
- Chromium: full `smoke.cjs` passed, including `Passed compare Academy: relational/equality branches, relation preview and rejoin overwrite feedback` and the portrait editor/target checks.
- Compiler-boundary note: verification used the validated Dec 22 release binary `../briev-lang/target/release/deps/brievc-997cd94a0f8bef01` with `BRIEV_HOME=../briev-lang`; the current sibling release binary enforces the in-progress integer-division proof migration and rejects unchanged baseline AssemBLOCK.

AI usage note: no benchmark claim is made; this slice adds a pure branch projection and Academy grading, not measured execution speed.

## Change history

- 2026-12-23T17:09:38+01:00 — Plan created before implementation.

- 2026-12-23T17:09:46+01:00 — Scope, branch-trace contract, equality qualification and three job contracts fixed before source edits.

- 2026-12-23T19:15:00+01:00 — Implemented branch trace, machine-lens relation/successor display, three Academy jobs, guide gating, browser-grade failure text and structural checks; focused suites, build, format, Praetor, queue check and full Chromium smoke passed.
