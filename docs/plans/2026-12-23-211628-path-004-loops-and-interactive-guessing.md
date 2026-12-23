---
schema: "codex-work-plan/v1"
created_at: "2026-12-23T21:16:28+01:00"
timezone: "Europe/Amsterdam"
status: "completed"
baseline_commit: "15159be"
supersedes: []
superseded_by: []
related: ["docs/implementation/packages/academy-machine.md, docs/architecture/execution-model.md, docs/academy-curriculum.md"]
---

# path-004-loops-and-interactive-guessing

## Purpose

Complete PATH-004, Loops and interactive guessing: add a real backward-edge loop primitive (`djnz`), three loop programs (countdown, sum, repeated multiplication), a bounded input/output stream runner, and an interactive Higher-or-Lower program that stops on exact, reports exhausted input, preserves state on budget exhaustion and replays deterministically.

## Approach and alternatives

Add one portable pseudo-instruction, `djnz rN, label` (kind 31): decrement the register and branch when the result is non-zero. It writes the register, counts as one executed step, has no persistent flags and lowers to `subs`+`b.ne` on AArch64 and `addi`+`bnez` on RV64. Use existing compare branches as zero-trip guards; `djnz` follows classic decrement-and-jump semantics, so an unguarded zero count loops and is teachable as a counterexample.

Model interactive input/output at the execution boundary rather than inventing target I/O opcodes: `runStream` executes the current program once per input value from a fresh fixture, records r0 as each output, and stops with `halted` when a configured output reaches the terminal value or `input` when the bounded stream is exhausted. It distinguishes `fault` and `budget` and preserves the last session. This gives the Academy a truthful bounded input stream and output log while keeping `.bad` target emission honest. Rejected alternatives: adding `in`/`out` opcodes with no portable target lowering; keeping the old two-register guess replay; treating exhausted input as a program fault.

## Scope and documentation

src/instructions.bv, src/program.bv, src/flow.bv, src/execution.bv, src/emit.bv, src/project.bv, src/academy.bv, src/academy-guide.bv, src/academy-grade.bv, src/trace.bv, index.rbv, tests/instructions.bv, tests/flow.bv, tests/execution.bv, tests/emit.bv, tests/project.bv, tests/academy.bv, tests/academy-grade.bv, tests/academy-guide.bv, tests/academy-store.bv, smoke.cjs, docs/architecture/execution-model.md, docs/academy-curriculum.md, docs/implementation/DEPENDENCIES.md, docs/implementation/PROGRESS.md.

## Verification

- `djnz` encoding, validation, execution, backward successor, written register and exact target lowering on AArch64/RV64; missing target faults; zero/unbounded guard behavior is explicit.
- Loop jobs: `loop.countdown` (zero and positive counts), `loop.sum` (zero trips and positive sums), `loop.multiply` (zero, one and positive multipliers, preserved multiplicand).
- Stream runner: `io.double` over bounded inputs; `guess.interactive` immediate win, misses then win, exhausted input, budget exhaustion with state intact, fault distinction and deterministic replay.
- Focused Briev suites, `brievc check index.rbv`, `make build`, `make format-check`, `praetor validate --warn`, queue check, `node --check smoke.cjs`, `git diff --check`, full Chromium smoke including the three loop stages and interactive Guess.

## Results and evidence

- `src/instructions.bv`, `src/program.bv`, `src/flow.bv`, `src/emit.bv`, `src/project.bv`: added `djnz` (kind 31) to the catalogue, high-coded encoding, validation, branch trace, flow successor, execution and AArch64/RV64 emission; project JSON round-trips `{"op":"djnz","args":[{"reg":"r0"},{"label":"..."}]}`.
- `src/execution.bv`: `djnz` decrements/writes its register and branches on non-zero; `runStream` runs a bounded input stream from fresh fixtures and returns outputs, consumed count, longest steps, last session and stop reason (`halted`, `input`, `budget`, `fault`).
- `src/academy.bv`, `src/academy-guide.bv`, `src/academy-grade.bv`: appended five loop/input jobs at indices 37–41, stream fixtures and grading, stream-aware `evaluateAttempt`, guide gating through stage 41 and job-specific failure text.
- `index.rbv`: added the DJNZ picker/editor flow, stage map to 42 jobs, stream input/output/stop panel and stream-grade integration.
- Tests: `tests/instructions.bv` 16/16, `tests/flow.bv` 15/15, `tests/execution.bv` 16/16, `tests/emit.bv` 13/13, `tests/project.bv` 20/20, `tests/academy.bv` 31/31, `tests/academy-grade.bv` 15/15, `tests/academy-guide.bv` 12/12, `tests/academy-store.bv` 5/5.
- Build/validation: `brievc check index.rbv` printed `OK`; `make build` wrote `build/index.html`, `build/index.ll` and `build/index.wasm`; `make format-check` passed (133 files); `praetor validate --warn` passed; `node --check smoke.cjs`, queue check and `git diff --check` passed.
- Chromium: full `smoke.cjs` passed, including `Passed loop and interactive Academy: DJNZ, sum, multiply and bounded stream` and the portrait editor/target checks.
- Compiler-boundary note: verification used the validated Dec 22 release binary `../briev-lang/target/release/deps/brievc-997cd94a0f8bef01` with `BRIEV_HOME=../briev-lang`; the current sibling release binary enforces the in-progress integer-division proof migration and rejects unchanged baseline AssemBLOCK.

AI usage note: no benchmark claim is made; this slice adds a loop pseudo-instruction and stream harness, not measured execution speed.

## Change history

- 2026-12-23T21:16:28+01:00 — Plan created before implementation.

- 2026-12-23T23:05:00+01:00 — Implemented `djnz`, loop jobs, bounded stream runner, interactive Guess, stream UI and project format support; focused suites, build, format, Praetor, queue check and full Chromium smoke passed.
