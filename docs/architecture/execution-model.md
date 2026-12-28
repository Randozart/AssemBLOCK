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
locations as metadata, but only tracked logical r0/r1/r2 carry live values.
Untracked physical registers are never synthesised from the simulator. This
keeps the Session inside the execution module while the current RBV/WASM
backend's imported-struct handle issues (`GAP-2026-12-17-02`, GitHub #300) are
unresolved.

## Backends and trust

| Backend | Evidence and limits |
|---|---|
| Browser preview | Deterministic BV semantics. Initial r0, r1 and r2 are zero in the starter fixture. A caller of exported code controls input values. Previewed assembly is labeled as such. |
| Compiler and disassembler | Compile the exact exported bytes. Record text, bytes, relocation and map provenance. No runtime claims. |
| QEMU user mode | Link a profile-specific harness. Compare full declared registers, flags and memory where observable. A missing observable stays unverified. |
| QEMU system mode | Explicit board, memory map, image layout, boot timeout and observable handoff signal. |
| Native | Explicit local opt-in and isolated worker. Measure warm and cold runs separately on named hardware. |

The current smoke test compiles trusted fixtures only. Do not turn it into a public compiler endpoint. Before running external projects require sandboxed compilation and execution, a fresh restricted working directory, no ambient credentials or network, argument vectors from allowlisted tools and profiles, bounded process tree, CPU, memory, wall time and output, cancellation and cleanup. Deny execution if isolation cannot be established. QEMU alone provides no such guarantee.

## Local isolated worker boundary (SYS-001, 2026-12-20)

`src/runner.bv` now defines the versioned local request protocol, isolation
policy, fixed trusted profile metadata, bounded job handle and cleanup result.
`tools/isolated-worker.cjs` enforces the boundary with Bubblewrap namespaces,
read-only `/usr`, disposable `/work` staging, cleared environment, no network,
`prlimit` ceilings, bounded output capture, wall timeout and cancellation with
process-tree and staging cleanup. `tests/isolation/` proves the harmless probe
and its denial paths. The browser still does not invoke the host worker;
SYS-002 `buildAndRun` consumes this boundary for artifact compilation and
execution, and trusted fixtures remain the only programs the smoke harness
compiles. See [the isolation contract](isolation.md).

## Two-target comparison (SYS-002, 2026-12-20)

Developer's native export pairs the exact portable `.bad` download bytes
with the project id, document revision and emitter's half-open UTF-8 byte
spans. Preparing it is explicit. Document refreshes and forks invalidate
the prepared download. This bundle has a separate schema from
`.assemblock` v1.

The local `buildAndRun(job, fixture)` lowers those exact bytes with Briev,
assembles and statically links a bundled harness, disassembles the ELF, and
runs the same ELF in QEMU user mode. Each phase has a separate result and
fixed SYS-001 profile. The report retains assembly, ELF, disassembly,
digests of direct stage tools and artifact inputs/outputs, and the
portable source-map digest. The source map identifies spans in the portable
export. Native instruction-to-source attribution is unavailable.

The signed SEXTH fixture expects `r0 = -32767` as a signed 64-bit value.
The ADD fixture expects `r0 = 12` when either architecture overrides ADD
with its shift form, with the other target using portable ADD. Both start
with `r0 = r1 = 0`, check `r1 = 0`, verify the original stack pointer,
and check two callee-saved canaries. The complete trace has two entries:
fixture-specified input and a 32-byte harness result. It covers the
declared effects at the harness boundary. Instruction stepping, CPU
flags, and whole-register-bank or arbitrary memory assertions remain
outside this comparison. The executable shares the harness address space,
so this harness report is evidence for trusted fixtures.

Failed stages and missing or partial observations block a match. The
local caller supplies the current export at completion. The CLI rereads
the export file and requires a new browser export to compare against
subsequent editor changes. For an existing report, callers use
`reportStatus(report, currentExport, fixture)` to check project, revision,
source/map digests, and fixture before displaying a current result.

## Hosted machine profile (VM-001)

`openMachine(manifest, limits)` in [machine.bv](../../src/machine.bv)
validates a typed v1 manifest and returns a session with six ordered
capability descriptors. Clock and seed are always ready. Framebuffer and
input are optional. Declared audio output and project storage report
`unavailable` until their adapters exist. Requests to omitted devices report
`missing-capability`. A declared but unavailable service returns
`service-unavailable`. Audio will be a tick-stamped sample boundary and
storage will use project-scoped logical objects. This profile grants access
only to its own state values. It cannot reach host memory, files, clocks,
entropy, audio outputs or input devices.

The clock begins at tick 0. The manifest declares a rate of 1–240 Hz for
presentation adapters. Only `Control("advance-tick")` advances the virtual
clock. It delivers all inputs for the current tick, returns that tick number,
and advances the session to the next tick. The seed is an unsigned 16-bit
value. Each `Control("next-random")` draw applies
`(state × 25173 + 13849) mod 65536` exactly once. Clock reads and input
delivery consume no random values. This stream is for simulation.

`RecordInput` accepts normalized key and pointer events in strict ascending
`(tick, sequence)` order. Ticks before the current tick or beyond the run
budget are rejected. Sequences are unique within each tick. The recording
retains delivered inputs up to the per-session limit, then rejects new
entries. The session's immutable recording, delivery cursor, tick and seed
make replay and snapshot continuation deterministic. Browser event
normalization and focus ownership belong to INPUT-001. Wall-time pacing and
catch-up belong to TIME-001.

The v1 framebuffer is RGBA8888 with dimensions of 1–512 pixels per axis,
four-byte-aligned stride at least `width × 4`, and row padding inside the
allocation. Row `y` starts at `y × stride`. The plane is initially zero and
is backed by a separate sparse virtual address space. `ReadFrame` and
`WriteFrame` transfer 1, 2 or 4 bytes in memory order. Offset validation
uses the complete access range before any write, including accesses that
cross the final byte. Unrelated bytes and padding stay intact unless
explicitly addressed. Drawing and presentation belong to GFX-001.

`deviceRequest(session, request)` returns a replacement session with the
applicable value, bytes or inputs, or an error before publishing any change.
Limits are fixed at boot with ceilings of 1,000,000 ticks, 4,096 recorded
inputs, and 1,048,576 framebuffer bytes. The two-tick fixture in
[tests/machine.bv](../../tests/machine.bv) checks enumeration, replay,
snapshot continuation, and state preservation on rejected requests. The
machine API is independent of the current browser register simulator.

## Framebuffer drawing and recorded input (GFX-001 and INPUT-001)

[`draw(surface, primitive, clip)`](../../lib/graphics/framebuffer.bv)
validates a fill or a palette-indexed sprite, clips to the supplied
half-open rectangle and the screen, and returns a replacement session
and the bounds of actual pixel changes. A single-pixel fill provides a
pixel write. The destination is straight-alpha RGBA8888. Sprite indices
resolve to RGBA palette entries before integer source-over composition.
Drawing leaves row padding intact. `present(surface)` checksums visible
row-major RGBA bytes with `h = (h × 251 + byte) mod 65521`, starting at
zero. Pixel inspection reports exact bytes and device-local offsets.

[`normalizeInput(raw, viewport, stamp)`](../../lib/input/recording.bv)
admits keyboard, pointer and touch events. Pointer and touch coordinates
are scaled from half-open viewport bounds into integer tile coordinates.
Events carry logical tick and sequence. The optional held-input reducer
tracks contact identity, suppresses repeated presses, and emits ordered
releases when the active focus token is lost. A stale focus token cannot
release the current owner's inputs. A contact lifting outside the viewport
releases its held tile. Out-of-view presses produce a refusal.

Developer's **Framebuffer workbench** uses accessible tile buttons. A
completed activation paints and records one tick. Native browser button
activation covers keyboard, touch and mouse. The recording stores the
resolved tile, so replay is independent of page size. The lab starts from
a deterministic demo sprite and exposes raw pixel values, the corresponding
20-byte-stride address, and the frame checksum. The browser uses a fixed
4 × 4 Briev view model because the current Wasm compiler cannot reliably
lower the hosted machine's aggregate results. The native tests exercise
the hosted framebuffer and check its demo pixels against the browser
fixture. ACA-005 uses the same browser presentation and pixel operations
with its own palette, exact image criteria and saved command replay.

## Fixed ticks, PCM and Grid Catch (TIME-001, AUDIO-001, ACA-006)

[advanceTime](../../lib/time/clock.bv) converts elapsed wall milliseconds
to integer simulation debt at a configured tick rate. One tick consumes
1000 units. A per-call budget bounds catch-up, and unpaid accepted debt
remains available to drain. Excessive elapsed input returns a limit without
consuming it. Pausing freezes scheduled work. Explicit paused steps
advance one tick and consume one whole unit of queued tick work if available.

[mix](../../lib/audio/mixer.bv) converts half-open tick intervals to exact
sample offsets and sums up to 16 timestamped square voices before clipping
to signed 16-bit mono PCM. A presentation watermark excludes already played
samples from later output and suppresses replay, inactive output, or an
unavailable device. The Arcade app exposes a manually played WAV cue on a
new collision. Replay and saved-match restoration emit no cue.

[Grid Catch](../../lessons/arcade/README.md) uses the compact image view
model with explicit player actions that advance one tick. The deterministic
match runner consumes those same recorded moves using the fixed clock at
30 and 60 presentation FPS and compares every checkpoint.

## Fixed point and isometric construction (MATH-001, WORLD-001, ACA-007)

[Fixed point](../../lib/math/fixed.bv) uses signed 16-bit raw values and
0–14 fractional bits. Multiply, interpolation and square root select
toward-zero or nearest-even rounding explicitly. Multiply and interpolation
round the complete numerator once. Out-of-range results saturate with an
overflow flag. Negative square roots and unsupported format/rounding return
a fault. The oracle operates on integer bit patterns in all targets. The
AArch64/RV64 assembly previews expose no portable floating-point equivalence
claim for these routines.

[Isometric geometry](../../lib/geometry/isometric.bv) projects a tile centre
using the camera translation, whole-number zoom and elevation. Diamond edges
are inclusive. When more than one contains a point, the frontmost
ground-coordinate depth wins, then row and column order. The browser scene
uses that same paint order and clips to the view. Coordinate controls provide
an accessible selection path.

[World Editor](../../lessons/world/README.md) applies each path or ride as
one construction delta with stable IDs, bounded footprint, credit validation
and a replayable teaching log. Native tests exercise the geometry and
construction contracts, while Chromium checks the live pan, selection and
saved world.

## Replay and profiling

Keep simple prefix replay until a bounded snapshot and event log passes equivalent forward, reverse and branch-after-edit tests. Invalidate the future on edits. Do not reissue external I/O when replaying. State outside the captured boundary disables reverse step with a reason. Show inline expansion steps separately from a call-level step.

The hosted machine specifies pixel format, stride, frame boundaries, input timestamps, audio sample clock, seed streams and project-scoped file operations. Simulation advances on fixed ticks independent of presentation. Compare state at tick boundaries across presentation rates. Attach profile samples to source identities through the build map, retaining unknown attribution. Emulated instruction counts cannot predict native time.

## Control flow and replay (FLOW-001, 2026-12-18)

`prepare` records each control step's stable target label identity, condition
operands and control kind into the ordered `ExecStep` payload; PATH-001
resolves that identity against the session at execution time rather than baking
in a row index. Straight-line programs keep a single preparation pass and do
not retain a label table in the session. Entry control flow is prevalidated, so
a missing or duplicate symbol fails before any instruction executes.

Branch forms have no register write and count as one executed step; a label
marker is a zero-cost destination name and never counts as a step (PATH-001).
After a block or expanded step commits, the execution module asks
`nextPCResolved` for the successor: a taken conditional branch jumps to the
resolved label's current block, a false condition falls through, `jmp` always
jumps, and falling past the entry body halts. Arithmetic flags and the last
write are unchanged by a branch, and a fault publishes no partial offending
write.

`run` counts committed units against its budget. A loop that keeps taking its
back edge returns `stop == "budget"` with an unhalted session whose exact block
or micro cursor can be resumed by another `run`/`step`. `Session` tracks the
committed unit count and last unit; `back` deterministically replays
`unitSteps - 1` units and `reset` replays zero, preserving exact state across
loop iterations and both stepping units. DEF-001 expands inline definitions
with substituted parameters and hygienic local labels; local branches resolve
their stable hygienic label identity inside the call block while entry branches
resolve the stable label instruction ID in the session blocks.

## Graph projection and replay (FLOW-002, 2026-12-18)

The control-flow graph in `src/flow.bv` is a read-only projection of the same
ordered `Document` and resolved label boundaries used by execution. It never
owns PC, register, flag or history state. `buildGraph` traverses cycles with
indexed fixed-point visits, so rendering a self-loop preserves the single
self-successor without expanding it; `Session.run` still applies the real
execution budget to an executing loop.

Developer graph selection reuses `selectedId`: a block focuses its terminator
when it has one, otherwise the block start, and switching views does not
change the program or execution state. A block move is previewed by computing
a candidate `Restore` and comparing `fallthroughDescription` before and after;
the preview alone changes no revision, history, save or execution state.
Applying the move goes through the shared command boundary and
`commit_change`, so the revision advances once, traces are invalidated,
execution rewinds, undo has the inverse and autosave queues normally. Moves
that would strand a label or leave an interior anchor are rejected before
publication and leave the live trace untouched.

## Breakpoints and deterministic stepping (DBG-001, 2026-12-18)

`src/debug.bv` defines the pure debugger contract:
`Breakpoint { instructionId }`, `DebugLimits { maxUnits, maxEvents }`,
`DebugEvent`, `DebugResult` and `DebugRun`. `resume(session, breakpoints,
limits)` validates every breakpoint ID against the current session's source
blocks before executing anything. Empty, deleted or unknown IDs become
`unresolved`; the run stops before execution and never retargets the old row.
The session revision and JSON-compatible event key
`revision:cursor:instructionId` keep trace entries attributable to the
program revision and stable instruction identity.

For each resolved source unit, `resume` checks the breakpoint before
executing. A match returns `stop == "breakpoint"`, `hitId` and the unchanged
cursor, so the branch or instruction has not partially run. Otherwise it
commits one ordered `step(session, 0)` and appends a `DebugEvent` carrying the
unit cursor, revision, instruction ID, before/after `r0`/`r1`, last write,
next block and stop/error. `maxUnits` and `maxEvents` independently bound the
loop, returning `budget` when either is reached. Halted and faulted sessions
return terminal `halted`/`fault` stops with no execution. `appendDebugEvents`
keeps the newest bounded tail, and `beginDebugRun`/`cancelDebugRun`/
`canPublishDebug` model a run token and revision freshness; a cancelled or
stale run cannot publish pending state.

`ExecState` now exposes `unitSteps` (exact committed units) alongside
`blockIndex`. `sessionAt(document, fixture, limits, units)` reconstructs the
same deterministic cursor across loops and `execStateFromSession` publishes
it through the shared execution view. Developer Step and Back use unit counts,
so a taken backward branch does not make a later step replay the wrong prefix.

In the browser, control-flow programs run in bounded 128-unit timer slices
using `event_after`; straight-line programs keep the synchronous completion
used by legacy fixtures. Pause cancels the pending timer while keeping the
current cursor and session, Run resumes from `unitSteps`, and Cancel increments
the run token, clears pending sessions and publishes no stale tick. Editing or
replaying with a moved revision cancels the timer and clears the active run
and trace through `reset_execution`; source breakpoints keep their stable IDs.
The visible trace is bounded to the newest 12 events.

## Instructional machine lens (CHIP-001, 2026-12-23)

`src/trace.bv` projects one existing `DebugEvent` step into `MachineLens`:
catalogue-derived register reads, ALU/bypass label, optional writeback, logical
PC before/after and the Fetch → Decode → Read → Execute → Writeback → Next
sequence. `machineLensForInstruction(document, instructionId)` supplies the
selected-block anchor before a Step and never invents a read or write.
`latestTraceEventIndex(events, instructionId, revision)` selects the newest
event for the selected block (or the newest event when nothing is selected), so
stale-revision events are ignored. `MachineLens` keeps raw canonical integer
values; `index.rbv` formats them in the active fixture's width and signedness
(for example, raw `-1` at unsigned 8 bits displays as `255`).

`src/instructions.bv` now exposes the same catalogue read/write projection used
by the lens: `instructionReads` preserves duplicate reads for aliased inputs such
as `ADD r0, r0, r0`, `instructionWrites` reports a destination only when the
catalogue says it writes, and `instructionEffectKnown` keeps calls and unknown
forms explicit rather than claiming zero effects. A MOV-register step reports
the bypass path; a label, jump or conditional branch reports `writeFree` when
its effects are known; a call boundary reports an unknown fixed register path.
There is no fabricated timing or address: PC fields are source-block indices
shown as logical slots, and `FullAdder`/`Ripple4Result` are arithmetic models,
not cycle-accurate hardware.

## Academy guess evaluation and bounded timeout (ACA-002, 2026-12-18)

`guessFixture(seed, guesses)` replays a seeded secret sequence and returns the
expected low/exact/high branch trace, final branch and terminal status without
touching the editor. `evaluateAttempt` evaluates each Academy fixture through
`prepare`/`run`; for the `guess` assignment it uses a scoped 4,096-step
`Limits.runBudget` instead of the general 100,000-step budget. A looping
program therefore returns `RunResult.stop == "budget"` promptly, which is
reported as `timeout: execution budget exhausted` and earns no stars. The
evaluator is pure and `check_academy` stores only positive-star snapshots, so a
timeout leaves the current program and the saved best attempt intact.


## Bounded memory execution (MEM-006, 2026-12-19)

`src/execution.bv` adds a separate `MemorySession`, `MemoryAccessEvent`,
`MemoryStepResult` and `executeMemory(session, instruction, pointer)` API
alongside the existing RUN-001 `Session` (which remains unchanged for legacy
programs). `MemorySession` carries the profile, immutable `AddressSpace`,
selected `Layout`, layout type/generation and logical registers. `executeMemory`
validates the address expression, memory form and pointer before any state is
published, resolves the typed/raw address, then invokes MEM-003's
`loadWithPolicy` or `storeValueWithPolicy` under the selected profile policy.

A successful step returns the new session and a `MemoryAccessEvent` containing
the instruction ID, block ID, layout type, field name, address, width, op key,
read/written bits and the exact `MemoryDelta`. A fault returns `ok == false`, a
typed code such as `stale-pointer`, `invalid-scale`, `address-overflow`,
`width-mismatch` or `misaligned-access`, and leaves registers, pages,
initialization masks and neighbor bytes unchanged. The focused suite seeds a
complete surrounding 12-byte guest record plus adjacent bytes, reads hunger
254 through a pointer and typed expression, increments with `saturatingAdd` to
255, stores one byte and verifies the complete 36-byte window and every other
field across Portable, AArch64 and RV64.

## Memory watchpoint pauses (MEM-009, 2026-12-19)

`src/memory.bv` now owns the pure `MemoryAccess`, `WatchpointSubscription`,
`watchOverlapLength`, `watchpointMatches` and `matchWatchpoints` contract.
`src/debug.bv` wraps the separate MEM-006 memory session with
`MemoryWatchResult` and `executeMemoryWatched`. The wrapper derives whether
the instruction is a read or write from the MEM-006 op catalogue, calls
`executeMemory`, and only matches hits after a successful committed step. It
returns `stop == "watchpoint"` with `pauseCount == 1` and deduplicated hit IDs;
all matching subscriptions belong to that single pause and the responsible
block is carried on `access.blockId`. Failed memory steps stop with `"fault"`,
zero hits and an uncommitted access, so neither failed stores nor uncommitted
inspector reads can trigger the debugger. Existing register-session debugging
in DBG-001 remains unchanged.

## Reversible memory history (MEM-010, 2026-12-19)

`src/history.bv` adds a bounded `ReversibleSession` independent of the legacy
register `Session` and the MEM-006 `MemorySession`. It retains a movable base
snapshot plus per-event post-snapshots and explicit deltas for memory bytes,
initialization masks, PC, registers, stack pointer, stack bytes and stack
initialization. `rewind(session, eventIndex)` restores the exact prefix,
truncates the future (so a new edit records a branch), rejects beyond the
retained boundary with `history-boundary` or ahead of the tip with
`future-boundary`, and reports external events in `suppressedExternal` without
changing the monotonic `externalEffects` count. `historyReplay` performs the
same reconstruction without modifying the session, so deterministic dry-run
replay cannot duplicate device events.

`src/execution.bv` provides `memorySnapshotForHistory(session, stack, pc,
revision)` and `memorySessionFromHistory(session, snapshot)` adapters. The
focused suite records a sale that moves a wallet, writes previously
uninitialized ledger bytes, pushes a stack value and advances registers/PC;
rewinding restores the wallet, restores ledger bytes to uninitialized, clears
the pushed stack slot and restores the pointer/registers/PC exactly. Replay
reproduces the post-sale state, bounded history rejects old prefixes, and a
branch recorded after a rewind/edit replaces the discarded future.

## Inventory evaluation and recovery (ACA-003, 2026-12-19)

The fifth Academy assignment is evaluated by `inventoryFixture(layout, index,
operation)` rather than the register-program evaluator. It composes the MEM-006
typed indexed load/store, the MEM-009 watched-store pause and the MEM-010
history rewind into one deterministic fixture: the update is committed, the
watchpoint fires once, and the rewind restores the target quantity plus every
unrelated byte. The browser Inventory lab issues the same pure bridge,
persists compact star results under the existing Academy attempt keys, and
reports out-of-range selections before any store, leaving the previous saved
best and attempts intact. The existing register `Session` and `Document`
evaluator remain unchanged for stages 1–4.


## Parameterized definition execution (DEF-001, 2026-12-19)

`prepare` validates the document, obtains `expandDocument`, and groups expanded
operations by top-level entry block. Each `ExecStep` records its original
instruction id, call path, depth, call marker flag and, for a
definition-local branch, a `localTarget` step index. Entry branches continue to
target block boundaries; inline branches stay inside their call's expanded
steps. Expanded stepping enters a local twice as one source block (bounded by
the session budget, with `definition-step-budget` if it cannot finish) or as
individual steps with unit 1. Replay and `back` retain exact loop positions.
Call markers surface as non-writing steps and nested definitions keep their
depth/path provenance.


## ABI callable execution and replay (ABI-001, 2026-12-19)

`src/execution.bv` keeps a profile-specific `StackMachine` in each `Session`
alongside the existing register state. `prepareWithProfile(document, fixture,
limits, profile)` selects Portable, AArch64 or RV64; `prepare` remains the
Portable wrapper. Call markers for callable routines enter a 16-byte frame
through `stackEnterFrame`, stage scalar arguments from the caller's original
lanes, and commit once; synthetic return markers leave the frame through
`stackLeaveFrame`. Inline definition calls remain marker-only expansions with
no frame. A stack fault rejects the call before changing registers or bytes.

Argument staging captures both caller lanes before writing them, so swapped
arguments and one-argument calls cannot destroy a live source value. The first
live-through register overwritten by setup or declared effects is reported by
`planCall`; native-preserved registers are listed as obligations and checked by
the target harness. `ExecState` exposes `profile`, `stackPointer` and
`callDepth`, while `step`, `run`, `back` and `reset` replay the exact
call/return sequence deterministically. Browser smoke checks a nested call's
result and stack restoration, and the AArch64/RV64 QEMU harness also validates
stack pointer restoration and callee-saved register survival.

## Multi-module project execution (PROJ-001, 2026-12-19)

`projectToDocument` flattens validated modules in dependency-first resolution
order while keeping the project entry body authoritative. Cross-module calls
therefore enter the existing definition expansion and callable ABI machinery
unchanged. Opening another module in Developer changes only the active editor
body; the project entry, execution root and autosave export remain tied to
`projectEntryBodyId`. Switching modules or returning to Academy resets the
execution readout so it can never describe the previously opened body.

## Simulation collections and closed routes

[Generational collections](../../lib/collections/pool.bv) separate a
12-byte teaching record from slot lifetime and free-list metadata. Initial
batch fill is linear in record count. Incremental allocation and release
preserve earlier value snapshots. Release advances a slot generation and
retires a slot at the generation ceiling. FIFO removal and the bounded
sparse spatial index retain deterministic order.

[Crowd routing](../../lib/guests/routes.bv) selects shortest paths with
a fixed neighbor order. Walking work is bounded by the tick budget.
[Rides](../../lib/rides/crowd.bv) advance a stable FIFO with an explicit
per-tick boarding capacity. The Academy corridor fixture inspects a
blocked position, reopens a path and checks both guests arrive in order.

[World generation serialization](../../lib/storage/world-save.bv) records a
bounded construction log, crowd starting paths, seed, elapsed tick count
and identified asset dependencies. It reconstructs the teaching simulation
by deterministic replay and recovers from malformed or future generations
using the previous copy. Missing referenced assets are reported by path.
A recovery fixture exercises this contract separately from the browser
project save format.


## Labels, detours and stable PC identity (PATH-001, 2026-12-23)

`ExecStep` no longer stores a pre-resolved target row index. A jump or
conditional branch carries the stable target label identity (`targetId`), and
entry or inline control flow resolves it at execution time by matching the
current session's block or step identity. A moved label therefore changes where
the same branch lands without any stale index surviving an edit. Duplicate and
unresolved label diagnostics carry the source instruction ID, so the editor can
point at the edit that owns the problem.

Labels are destination names, not executed operations. `prepare` starts at the
first executable block after any leading labels, and `nextExecutableBlockIndex`
/ `nextExecutableMicroIndex` skip label steps on every successor, loop back edge
and inline expansion. `executeStep` reports zero committed steps for a label
marker; normal `step`, `run`, `back` and `reset` never emit a label event or
consume a budget unit for one. `ExecState.blockId` publishes the current stable
instruction identity, and the browser's PC marker compares that identity rather
than an ordinal, so moving source blocks cannot transfer the marker to an
unrelated instruction. `reset_execution` anchors the initial marker at the first
executable instruction.

The Academy's *Opening · Next and detours* chapter uses this contract directly:
`path.next` grades overwrite order, `path.address` requires a label and rewards
two executed instructions with the label free, and `path.detour` requires a
label plus an unconditional `JMP` that skips a reset. The starter programs are
wrong-order, label-missing and reset-present respectively, and the evaluator
rejects a missing required label or jump before awarding stars.

## Compare, branch and rejoin (PATH-002, 2026-12-23)

`branchTraceFor(kind, a, b, width)` projects a conditional branch without
reading or writing a persistent flag. It computes signed and unsigned
relations from the current operands, reports the relation relevant to the
branch form, and records whether the branch is taken or falls through. Equality
forms (`JEQ`/`JNE`) are qualified only when both signed and unsigned views agree
on equality or inequality; the trace exposes that qualification explicitly
instead of pretending a flag was stored. Non-branch instructions return an
empty trace.

`branchTraceForInstruction` previews the selected branch from the active
fixture/register state, while `branchTraceForEvent` projects a committed
`DebugEvent` from its before-state. The Inspect machine lens shows the relation,
taken/fall-through successor and a detail line that states the comparison was
computed for that branch and no persistent flags exist. The Academy's *Opening ·
Compare and choose* chapter uses the same contract: `path.compare` introduces
relational branches, `path.choose` introduces equality branches only after the
relational form, and `path.rejoin` repairs an open-then-close starter with a
branch, detour and shared exit. The evaluator rejects missing branch, equality
and rejoin structure without inventing flags or changing registers.

## Independent programs (PATH-003, 2026-12-23)

The *Opening · Independent programs* chapter turns the earlier control-flow
contract into three blank-track programs. `booth.pay` compares wallet and price,
subtracts once only when the wallet is affordable, leaves a short wallet
unchanged and preserves the price. `capacity.placement` is a placement
challenge that admits a whole group only when arrivals fit capacity, preserves
both inputs and routes both outcomes to one shared exit. `guess.classify`
reuses the seeded Guess fixtures and requires low, exact and high verdicts while
preserving the secret. No new execution semantics are introduced: the jobs use
the same direct compare-and-branch, zero-cost labels and stable PC identity as
PATH-001/002. Browser grading applies the same structural checks and reports
job-specific failure text for fixed verdicts, mutated prices and fall-through
corruption.

## Loops and interactive input (PATH-004, 2026-12-23)

`djnz rN, target` (kind 31) is the portable loop pseudo-instruction: it writes
`rN - 1` back to the register, counts as one executed step, leaves carry and
overflow undefined, and branches to the stable target label when the result is
non-zero. A zero-trip guard remains explicit in the program (`JLT`/`JEQ` against
a known zero or one register), so the counterexample "unguarded zero loops" is
teachable rather than hidden. AArch64 lowers to `subs` plus `b.ne`; RV64 lowers
to `addi -1` plus `bnez`. The instruction is encoded with the same stable label
identity as other branches and participates in graph edges, replay and source
spans.

Bounded interactive input is modeled at the execution boundary rather than with
target-specific I/O opcodes. `runStream(document, inputs, r1, r2, ...)` executes
the current program once per input value from a fresh fixture, records `r0` as
each output, and returns `outputs`, `consumed`, `longestSteps`, the last
`Session` and a stop reason. It stops with `halted` when a configured terminal
output is reached, `input` when the bounded stream is exhausted, `budget` when a
case exhausts its step budget with the last session intact, or `fault` with the
program error. This supports immediate wins, misses then wins, exhausted input
and deterministic replay from Reset without pretending that AArch64 or RV64 has
a portable stream instruction. The Academy surfaces the input stream, output log
and stop reason for `io.double` and `guess.interactive`.

## Trusted encoding fixture (ISAED-001, 2026-12-23)

`src/encoding.bv` records a small ticket-booth program with real machine bytes
and disassembly captured from `aarch64-linux-gnu-as`/`objdump` and
`riscv64-linux-gnu-as`/`objdump`. Each row carries a source block ID, byte
address, little-endian bytes, disassembly and an explicit `assembled` status.
AArch64 shows a constant as a literal load plus literal-pool word, a register
copy as `orr x1, xzr, x0`, and JLT as `subs` plus `b.lt`; RV64 shows the
equivalent `addi`, register copy and `blt`. Unknown or unassembled text is a
source preview and is never presented as machine code.

The encoding panel decodes documented bit fields from the fixture bytes
(AArch64 Rd/Rn/Rm/cond and RV64 rd/rs1/imm/opcode) and displays the physical
register mapping from `src/profiles.bv`. RV64 `x0` resolves to `zero` with
read-only access and `destinationAllowed=false`, while logical `r0` maps to
`a0 (x10)`. The fixture is display-only: the browser never executes these
native bytes.

## Target comparison and overrides (ISAED-002, 2026-12-24)

`src/compare.bv` compares eight trusted booth boundary fixtures in order:
exact, surplus, short, free-ticket, empty-wallet, large-exact, signed-below
and signed-above. Each row records the AArch64 and RV64 `r0`/`r1` outputs,
whether they agree, and a divergence status. The report says explicitly that
this is an observational comparison, not a proof of equivalence or speed.

The Inspect panel exposes normal arms, a changed RV64 branch arm (`bgt`
instead of `blt`), and an unavailable-arm state. Changing one arm locates the
first divergence: the surplus-payment fixture reports AArch64 `r0=2` versus
RV64 `r0=9`. An unavailable arm reports `unavailable` and makes no equivalence
claim. The retained `targ` override is shown in full next to the target arms;
unsupported features remain unavailable rather than being silently replaced
by the portable fallback.

Real QEMU smoke runs compile the trusted booth `.bad` source for both targets,
check every boundary fixture's `r0` and preserved `r1` through a generated
harness, and run a `targ` override exercise. The normal override targets agree
(`lsl`/`slli` on input 3 -> 6); a changed RV64 arm (`addi a0, a0, 1`) yields 4
on RV64 versus 6 on AArch64, proving the first divergence on a real target run.

## First memory sidecar (DATA-001, 2026-12-24)

The Academy's first memory sidecar complements, rather than replaces, the
track. A numbered strip beside the register tiles displays each cell's ordinal,
address text, decimal data and hex data as distinct fields. The four new jobs
(`memory.load`, `memory.store`, `memory.rmw`, `memory.sale`) each apply one
`MemoryAction` to an absolute address and render the resulting register and
memory delta facts: load `0x1003` (data `37`) into `r0`; store `r0 = 58` at
`0x1002`; read `0x1001` (`20`), add `r2 = 5` and store `25`; commit a sale of
`2` from stock `3`, then request `5` and observe refusal with no byte or
register change. The pointer/selection is persisted per job and saved attempts
store a `stars:selection` proof, so reopening restores the same numbered cell.
Faults and refusals return the original `MemorySession` without partial
mutation; the old Inventory lab and Developer memory/stack inspectors remain
unchanged. Block-authored load/store lowering remains a later DATA package.

### Single-register tests

JZ and JNZ inspect the active-width value. JSET and JCLEAR read one bit
of that value, counting from zero at the least significant bit. A narrower
width can make a saved index invalid. Execution then stops at that block
with `bit-index-out-of-range`. A valid test takes the named edge or falls
through without modifying registers. The trace reports zero/nonzero or
set/clear from the value before the step. The RV64 preview uses t2 for the
shift because the editor models r0–r2. The compiler checks scratch liveness.
