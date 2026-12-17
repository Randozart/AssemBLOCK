# Execution and live machines

## One run contract

`prepare(programRevision, profile, fixture, limits) → session | diagnostics`. A fixture supplies initial registers, mapped memory, seed, virtual clock, input recording, asset hashes and observables. Record compiler, runner, profile and artifact versions. Refuse stale results if revision, profile, fixture, build or artifact digest differs. Changing visibility alone does not invalidate a run.

`step(session, unit) → event | halted | fault | budgetReached`. Units are source block, machine instruction, simulation tick and frame, each explicitly supported by the backend. A committed event records sequence, source ID and expansion path if known, previous and next PC, reads, register and memory deltas, flags, device events and tick. A fault records cause, offending access and PC without partial instruction writes. Report halt, breakpoint, pause, cancellation and limit stops separately. PC initially addresses the first operation. In the straight-line prototype PC counts completed blocks.

## Current implementation (RUN-001, 2026-12-17)

`src/execution.bv` provides `prepare(document, fixture, limits) -> Session`,
`step(session, unit) -> StepResult`, `back(session)`, `reset(session)`,
`run(session, unit, budget) -> RunResult` and `revisionMatches(session,
document)`. `prepare` validates the Document and expands every entry
instruction into an ordered `ExecBlock`; an inline call contributes a call
marker plus its body's instructions with the call ID as `callPath`. `step`
supports unit 0 (one source block, expanding its inline body) and unit 1 (one
expanded instruction/call marker). `run` stops with `stop == "budget"` and a
partially advanced session that can be resumed by another `run`/`step`; a
fault or exhausted block list stops with `halted`/`fault`. `back` and `reset`
replay from the fixture to an exact block/micro prefix.

`Fixture` now carries `width` and `signedness` alongside `r0` and `r1`.
`starterFixture()` remains 32-bit signed, `runtimeFixture(width, signedness)`
provides the zero-initialised interactive fixture and
`calculatorFixture(width, signedness)` supplies the reviewed 255 + 1
(unsigned) or 127 + 1 (signed) inputs. `prepare` rejects unspecified,
unsupported or invalid width/signedness configurations with explicit faults
before executing instructions, and canonicalises fixture registers to the
selected width. Each committed non-call instruction is evaluated through
`evaluateEncoded`; writes are width-normalized, and `Session` records the last
operation's `carry`, `overflow`, `carryDefined` and `overflowDefined` flags.
MOV, bitwise and shift steps leave carry/overflow undefined; ADD/SUB define
them. A faulting instruction does not write a register or replace the previous
flags. `back`, `reset` and `replayPrefix` preserve the width, mode and defined
flag state at the replayed prefix. `run` on an errored halted session returns
`fault` rather than masking the error as a normal halt.

For the RBV view, `replayPrefix(document, fixture, limits, blocks)` returns a
primitive-only `ExecState` snapshot (`blockIndex`, width/signedness, registers,
last write, carry/overflow and definedness, halt, stop and total blocks).
`index.rbv` stores `pc`, registers, width, interpretation, flag labels and
`runRevision` as view state; a program edit or width/mode change resets
execution, while non-semantic view changes (tracks, search, mode) leave
readouts untouched. The REG-001 register inspector is generated from
`src/profiles.bv`; it shows target aliases, bit ranges, ABI roles and reserved
locations as metadata, but only tracked logical r0/r1 carry live values.
Untracked physical registers are never synthesised from the simulator. This
keeps the Session inside the execution module while the current RBV/WASM
backend's imported-struct handle issues (`GAP-2026-12-17-02`, GitHub #300) are
unresolved.

## Backends and trust

| Backend | Evidence and limits |
|---|---|
| Browser preview | Deterministic BV semantics. Initial r0 and r1 are zero in the starter fixture. A caller of exported code controls input values. Previewed assembly is labeled as such. |
| Compiler and disassembler | Compile the exact exported bytes. Record text, bytes, relocation and map provenance. No runtime claims. |
| QEMU user mode | Link a profile-specific harness. Compare full declared registers, flags and memory where observable. A missing observable stays unverified. |
| QEMU system mode | Explicit board, memory map, image layout, boot timeout and observable handoff signal. |
| Native | Explicit local opt-in and isolated worker. Measure warm and cold runs separately on named hardware. |

The current smoke test compiles trusted fixtures only. Do not turn it into a public compiler endpoint. Before running external projects require sandboxed compilation and execution, a fresh restricted working directory, no ambient credentials or network, argument vectors from allowlisted tools and profiles, bounded process tree, CPU, memory, wall time and output, cancellation and cleanup. Deny execution if isolation cannot be established. QEMU alone provides no such guarantee.

## Replay and profiling

Keep simple prefix replay until a bounded snapshot and event log passes equivalent forward, reverse and branch-after-edit tests. Invalidate the future on edits. Do not reissue external I/O when replaying. State outside the captured boundary disables reverse step with a reason. Show inline expansion steps separately from a call-level step.

The hosted machine specifies pixel format, stride, frame boundaries, input timestamps, audio sample clock, seed streams and project-scoped file operations. Simulation advances on fixed ticks independent of presentation. Compare state at tick boundaries across presentation rates. Attach profile samples to source identities through the build map, retaining unknown attribution. Emulated instruction counts cannot predict native time.
