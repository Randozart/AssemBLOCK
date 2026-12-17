# Execution and live machines

## One run contract

`prepare(programRevision, profile, fixture, limits) → session | diagnostics`. A fixture supplies initial registers, mapped memory, seed, virtual clock, input recording, asset hashes and observables. Record compiler, runner, profile and artifact versions. Refuse stale results if revision, profile, fixture, build or artifact digest differs. Changing visibility alone does not invalidate a run.

`step(session, unit) → event | halted | fault | budgetReached`. Units are source block, machine instruction, simulation tick and frame, each explicitly supported by the backend. A committed event records sequence, source ID and expansion path if known, previous and next PC, reads, register and memory deltas, flags, device events and tick. A fault records cause, offending access and PC without partial instruction writes. Report halt, breakpoint, pause, cancellation and limit stops separately. PC initially addresses the first operation. In the straight-line prototype PC counts completed blocks.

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
