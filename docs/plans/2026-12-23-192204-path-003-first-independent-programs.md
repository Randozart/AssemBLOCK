---
schema: "codex-work-plan/v1"
created_at: "2026-12-23T19:22:04+01:00"
timezone: "Europe/Amsterdam"
status: "completed"
baseline_commit: "554b2b6"
supersedes: []
superseded_by: []
related: ["docs/implementation/packages/academy-machine.md, docs/architecture/execution-model.md, docs/academy-curriculum.md"]
---

# path-003-first-independent-programs

## Purpose

Complete PATH-003, First independent programs: add a blank ticket-booth program, a capacity placement challenge that preserves arrivals, and an independent Guess classifier that reuses the existing seeded Guess fixtures. Keep the legacy Guess job and all prior attempt keys unchanged.

## Approach and alternatives

Append an *Opening · Independent programs* chapter with three jobs at indices 34–36: `booth.pay`, `capacity.placement` and `guess.classify`. `booth.pay` starts blank and asks for a conditional subtraction that leaves the wallet unchanged on refusal and preserves the price. `capacity.placement` is a blank placement challenge that admits a whole group only when arrivals fit capacity, preserves arrivals and capacity, and reports the boundary case. `guess.classify` reuses `guessFixtures()` and asks for the three-way classifier while preserving the secret. Extend the guide so all branch forms are available, recommend the first branch for each job, and keep the final opening stage at 36. Add job-specific browser-grade failure text for fixed guesses, mutated prices and fall-through corruption.

- Reuse the legacy `guess` job as the new classifier (rejected: it would move a legacy key and mix the early control-flow lesson with the independent-program chapter). Add a separate capacity lab (rejected: the placement challenge is an assembly program and must be graded through the same document harness). Invent a new comparison flag (rejected: PATH-002 established direct compare-and-branch without persistent flags).

## Scope and documentation

src/academy.bv, src/academy-guide.bv, src/academy-grade.bv, index.rbv, tests/academy.bv, tests/academy-grade.bv, tests/academy-guide.bv, tests/academy-store.bv, smoke.cjs, docs/architecture/execution-model.md, docs/academy-curriculum.md, docs/implementation/DEPENDENCIES.md, docs/implementation/PROGRESS.md.

## Verification

- Focused Briev suites for academy, academy-grade, academy-guide, academy-store, flow, trace, execution and debug.
- `booth.pay` passes short, exact, surplus, zero-price and large-sentinel fixtures; rejects a fixed subtraction, a mutated price and a missing branch.
- `capacity.placement` passes empty, exact, spare and insufficient capacity; preserves arrivals and capacity; rejects a fixed admission and a fall-through that admits an oversized group.
- `guess.classify` reuses the six seeded Guess fixtures; rejects a fixed verdict and preserves the secret.
- `brievc check index.rbv`, `make build`, `make format-check`, `praetor validate --warn`, queue check, `node --check smoke.cjs`, `git diff --check` and full Chromium smoke including the three new stages.

## Results and evidence

- `src/academy.bv`: added `booth.pay`, `capacity.placement` and `guess.classify` at indices 34–36 with blank starters, seven booth fixtures, eight capacity fixtures and the six reused Guess fixtures; added R1/R2 goal handling, limits, structural checks and job-specific mismatch explanations.
- `src/academy-guide.bv`: stages 34–36 expose all branch forms, recommend JLT/JGT/JLT, require 4/6/10 blocks and keep the final opening stage at 36.
- `src/academy-grade.bv`: browser grading now reports job-specific failure text for fixed booth subtraction, oversized capacity admission and fixed Guess verdicts, and applies the shared structural checks.
- `index.rbv`: extended the stage map to 37 jobs with stage buttons, best/mastery/stars state, progress sync and blank-track labels.
- Tests: `tests/academy.bv` 30/30, `tests/academy-grade.bv` 14/14, `tests/academy-guide.bv` 11/11, `tests/academy-store.bv` 5/5.
- Build/validation: `brievc check index.rbv` printed `OK`; `make build` wrote `build/index.html`, `build/index.ll` and `build/index.wasm`; `make format-check` passed (133 files); `praetor validate --warn` passed; `node --check smoke.cjs`, queue check and `git diff --check` passed.
- Chromium: full `smoke.cjs` passed, including `Passed independent Academy: booth, capacity placement and Guess classifier` and the portrait editor/target checks.
- Compiler-boundary note: verification used the validated Dec 22 release binary `../briev-lang/target/release/deps/brievc-997cd94a0f8bef01` with `BRIEV_HOME=../briev-lang`; the current sibling release binary enforces the in-progress integer-division proof migration and rejects unchanged baseline AssemBLOCK.

AI usage note: no benchmark claim is made; this slice adds Academy programs and grading, not measured execution speed.

## Change history

- 2026-12-23T19:22:04+01:00 — Plan created before implementation.

- 2026-12-23T20:10:00+01:00 — Implemented the independent-program chapter, guide gating, browser-grade failure text and stage map; focused suites, build, format, Praetor, queue check and full Chromium smoke passed.
