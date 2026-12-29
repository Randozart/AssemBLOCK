# Build changes

## 2026-12-17 11:25 CET

Added a bundled RBV build and an external Chromium and QEMU test. See [README](README.md) for dependencies.

## 2026-12-17 11:59 CET

Added searchable Developer operations, two-register simulation, reverse stepping and independent AArch64 and RV64 alternatives. Browser tests compare target previews with compiler output and check 64-bit results in QEMU.

## 2026-12-17 12:25 CET

Developer now opens a portable-only block canvas with optional architecture previews, ordered moves, patching, insertion, deletion and one edit of undo. Added a reusable inline definition and complete shipment.bad downloads.

## 2026-12-17 12:37 CET

Added in-place operand drafts for portable instructions and a two-column register map. Matched-input shift overrides survive compatible edits. Other input combinations require removing the overrides first.

## 2026-12-18 00:00 CET

Added SAVE-002 local persistence: debounced generation autosave with verified read-back, previous-generation recovery, stale-write conflict protection, quota/denial handling, independent `copy-N` forks and explicit `.assemblock` export/import in the Source panel. Project content stays separate from active-copy and view/session keys. Large browser drafts are guarded at 16 KiB until the Briev webstack JSON parser defect recorded in ISSUES.md is fixed; they remain editable and exportable.

## 2026-12-18 14:30 CET

Removed the browser workarounds for Briev GAP-2026-12-17-07/08/09 after the fixed compiler branch landed: project/storage decimal fields use `to_int` after canonical validation, the 16 KiB JSON-parser guard and **Large draft** state are gone, and transactions consume typed `SaveAttempt`/`RecoveryAttempt`/`ImportAttempt` values instead of primitive status snapshots. The 512-instruction browser autosave, reload, export and paste-import path is covered end to end.


## 2026-12-19 10:00 CET

Added MEM-006 typed address and pointer operands. Raw checked LEA expressions,
layout-typed field expressions, pointer liveness/generation checks, profile
load/store catalogue and emission, explicit saturating arithmetic helpers and
bounded memory execution with exact record-preservation tests.


## 2026-12-19 10:40 CET

Added MEM-007 memory inspector: pure windowed byte cells with zero/value/unknown/unmapped states, typed field offsets and pointer navigation, committed read/write event highlights, guest 7 hunger jump to byte 89 with one-byte saturating update, and scroll-safe responsive UI.

## 2026-12-19 12:00 CET

Added MEM-008 stack visualization: profile-defined stack regions and pointers
for Portable, AArch64 and RV64; pure atomic push/pop/frame operations with
aligned little-endian words; observed versus inferred frame markers; fault
preservation; focused engine tests; and a responsive Developer Stack visualizer
with profile selection, reset, bad-alignment probing and internal scrolling.

## 2026-12-19 12:26 CET

Added MEM-009 memory watchpoints: committed access/subscription matching by
half-open range and read/write kind, unique ordered hit IDs, partial-overlap
handling, after-commit pause wrapping over MEM-006 memory sessions, and tests
for failed stores, adjacent ranges, inspector reads and overlapping watches.

## 2026-12-19 13:07 CET

Added MEM-010 reversible memory history: bounded snapshots and deltas for
memory bytes, initialization, registers, PC and stack; exact rewind with
branch truncation and retained-history boundaries; non-destructive replay;
monotonic external-effect tracking; and MEM-006 memory-session adapters.

## 2026-12-19 13:53 CET

Added ACA-003 Inventory project: an 8-byte structure layout with a ten-record
indexed array, a watched quantity store, MEM-010 rewind and unrelated-byte
comparison fixture, a fifth Academy stage and responsive Inventory lab with
saved-attempt scoring and safe out-of-range rejection.

## 2026-12-19 15:30 CET

Reconciled the issue ledger with Briev main `f14bb8549`: removed dead `oneFault` selective imports, restored the private `oneError` helper now that #307 is fixed, corrected the FLOW-001 both-successor fixture to actually exercise `jz`/`jnz`, and recorded current upstream issues #280/#287/#289/#312/#313 plus newly reproduced defects #314–#316.


## 2026-12-19 17:45 CET

Added DEF-001 reusable parameterized definitions: named `reg`/`imm16`
signatures, typed positional call arguments, nested inline calls, hygienic
per-expansion labels and deterministic expansion IDs in a shared
`src/definitions.bv` projection. Wrong argument types, argument counts and
recursive cycles are rejected before mutation. Emission and execution consume
the same expansion, project JSON persists optional parameters and typed call
arguments while keeping legacy fixtures byte-identical, and Developer now
manages multiple callable definitions with an argument strip and signature
input. The full browser and Briev suites pass at the 512-instruction limit.

## 2026-12-19 19:05 CET

Added ABI-001 callable routines distinct from inline definitions: profile
argument/result lanes, 16-byte aligned stack frames, link-register preservation
for nested calls, argument staging, declared clobbers and first clobbered-live
faults, callable-body project persistence, real `call`/`bl` target emission,
browser call/return replay, the callable extraction control and AArch64/RV64
QEMU stack/preserved-register checks.

## 2026-12-19 22:20 CET

Added PROJ-001 multi-file project resolution: optional relative module paths
and explicit import aliases, deterministic dependency-first module graphs,
qualified definition names, derived build manifests, cross-module call import
enforcement, cycle/collision/traversal diagnostics, module-preserving storage
and a portrait-safe Developer project tree with module navigation and rename.
Legacy single-module project fixtures remain byte-identical.

## 2026-12-19 23:45 CET

Added the GPL-2.0-only license, filed the reproduced Briev nested-list
`foreach` compiler panic as upstream issue #327, published the public source
repository at https://github.com/Randozart/AssemBLOCK, and deployed the
PROJ-001 build to https://assemblock.randoz.art.

## 2026-12-20 08:15 CET

Added the SRC-002 lossless import experiment: byte-exact source snapshots with
owned ranges, opaque macro/raw/unknown regions that disable simulation,
isolated range patches that preserve CRLF/comments/site rows, deterministic
external-change detection with dual-copy conflicts, and layout-free candidate
rebuilds. Recorded a deferred source-first adoption decision; structured
`.assemblock` projects remain authoritative.

## 2026-12-20 10:30 CET

Added LIB-001 inspectable library packages: an immutable catalog of six
versioned semantic Briev packages with reference and optimized strategies,
explicit signatures, effects, dependencies and fixtures. Resolution validates
package/version/profile, signatures, effects, target implementation labels,
dependency versions and cycles before returning a resolved block. The
Developer panel exposes package source and metadata, binds or replaces a call
target only when the signature, return shape and required effects are
compatible, traces calls to source, verifies fixtures (including input-state
immutability on success and fault paths) and keeps deduplicated bindings in
per-project local storage. Library routines are not yet lowered to native ISA
output or run by the isolated native runner.

## 2026-12-20 11:20 CET

Added SYS-001 local isolated worker boundary: strict v1 request protocol and
policy validation in `src/runner.bv`, fixed trusted profile metadata, bounded
submission and cancellation results, and a Bubblewrap + `prlimit` host worker
in `tools/isolated-worker.cjs` with cleared environment, no network, disposable
staging, captured output bounds, wall timeout, process-tree termination and
mandatory cleanup. Added 7 pure protocol tests and 8 real host isolation tests
covering the harmless probe, no ambient credentials or home, blocked network,
applied limits, output flood, timeout, cancellation, cleanup and denial cases.

## 2026-12-20 12:07 CET

Added SYS-002 local target comparison. Developer exports the exact portable
source with byte spans and revision. The isolated runner records compilation,
linking, disassembly and execution separately for AArch64 and RV64, with
fixture boundary traces and declared-effect comparisons. Missing tools,
incomplete results and stale exports cannot report a current match.

## 2026-12-20 12:14 CET

Added the ACA-004 Ticket Economy lab. The guest wallet, booth till and
receipt advance together, duplicates are refused, and rewind restores the
prior ledger. The Academy saves scored event sequences and can export
both wallet-guard outcomes for the isolated AArch64 and RV64 runner.

## 2026-12-20 13:16 CET

Added the VM-001 hosted machine profile with capability discovery, bounded RGBA framebuffer access, virtual ticks, recorded inputs and seeded simulation randomness.

## 2026-12-20

Added GFX-001 framebuffer drawing and INPUT-001 recorded input. The
Developer workbench shows a live RGBA fixture with clipped indexed sprites,
alpha, pixel inspection, frame checksum and deterministic tile replay.

## 2026-12-20

Added Academy's Pixel Editor with a runway painting fixture, raw RGBA
inspection, keyboard and touch interaction, and replayable saved attempts.
Recorded the Wasm aggregate-result and keyed-row presentation limitations
in the implementation issue log.

## 2026-12-20

Added the fixed-tick scheduler, deterministic mono PCM mixing, and Academy
Grid Catch with pause, replay checkpoints and a user-controlled catch sound.
Linked the three Briev compiler findings to their GitHub issues.

## 2026-12-20

Added signed fixed-point arithmetic, an integer isometric scene and the
Academy World Editor with atomic path and ride construction, pan and zoom,
stable object IDs, and saved construction replay.

## 2026-12-20

Added generational pools, deterministic queues and spatial indexing,
bounded crowd routing and ride dispatch, the Academy route repair
assignment, and a versioned world recovery fixture.


Added native asset import and content identities for checked RGBA and PCM,
a fixed x86-64 ADD/LEA ABI comparison, and a QEMU RV64 bootloader fixture
with a verified second-stage handoff. Added the Academy save recovery lab,
Developer’s recorded profiler sample, and a parity gate for comparing
candidate state, ledger and pixels before timing.

## 2026-12-27 22:16 CET

Tap any Academy register to see the same 32 bits in binary, hexadecimal,
signed and unsigned decimal. Tap again to close. Step through bitwise
operations to compare the first input with the result. Shifts mark discarded
and incoming bits. Steady mode and reduced motion keep both rows static.
Beyond the Register shows which half of a product reaches the destination.
The Control Panel flags reserved bits that differ from the starting case,
including changes outside the low byte.

## 2026-12-27 23:11 CET

Volume III opens with Chapter 13, The next instruction. The PC counts
Academy blocks from zero. END marks the end of the exercise. Neither
represents a native byte address or cycle count. Two prediction traces
introduce fall-through and NOP. The two editable programs check intermediate
register values as well as final results across eight inputs. Use MOV, ADD,
SUB and NOP here. NOP exports directly to .bad. Older drafts and scores
retain their original puzzle IDs.

## 2026-12-28 08:58 CET

Chapter 14 introduces a forward JMP and labels. Follow the violet arrow
to a teal flag. Labels name the next executable instruction without taking
a PC number. A dashed block sits outside the executed path. The four puzzles
use one forward jump and two available names, finish and relay. Incomplete
routes remain editable and save locally. Resolve them before stepping or
downloading .bad. All prior puzzle IDs remain unchanged.

## 2026-12-28 · Equality branches

JEQ and JNE compare two registers. The picker, developer blocks, source
export and branch inspector use the same names. Historical schema 1
projects retain both registers and the target when reopened. Their next
export uses the new names. Briev reserves JZ and JNZ for zero tests.

## 2026-12-28 · BAD-005

Developer can place, edit and step through JZ, JNZ, JSET and JCLEAR.
Bit numbers start at zero on the right. The picker checks the selected
width. Project saves distinguish direct tests from older comparisons.
Academy Chapter 15 remains a separate release.

## 2026-12-28 · Equal or different

Chapter 15 adds four assignments. Predict the same JEQ twice with a
different pair of tickets, reverse the gate, repair a fall-through and
build a two-way calculation. Change pair restarts an editable program with
new inputs. Step shows the values compared and the PC movement. Run checks
eight pairs. The previous 94 assignments keep their IDs and scores.

## 2026-12-28 · Greater and smaller

Chapter 16 adds four assignments for signed `JLT`, `JLE`, `JGT` and `JGE`.
Predict a signed path, repair strict and inclusive boundaries, then build a
three-way comparison that writes 1, 0 or 2 into R2 and rejoins. The editor
now offers a third label name, `check`, for the capstone. Eight fixture
pairs include negative values and both 32-bit boundaries. All earlier
assignment IDs and scores remain unchanged.

## 2026-12-28 · Unsigned territory

Chapter 17 adds four assignments for unsigned `JLO`, `JLS`, `JHI` and `JHS`.
It reuses the Chapter 16 boundary pairs so the same bits produce opposing
verdicts. Step reports full unsigned decimals alongside the branch choice.
The blank-track capstone classifies unsigned order into R2 and rejoins.
Earlier assignment IDs and scores remain unchanged.

## 2026-12-29 · Academy toolbox and execution budgets

Add block now offers quick picks, grouped operations and case-insensitive
search. Solving a later puzzle carries its tools into earlier puzzles, subject
to the displayed restrictions. Flow retains binary register previews.
The emergency bypass, Reverse the gate and Settle the accounts award stars
for the longest executed path across eight cases. Other editable puzzles
keep their existing block targets. No assignment IDs changed.

## 2026-12-29 · Build the flow of execution

Chapters 13–17 now have 36 editable assignments, including a timing strip, detours, a division guard, a median, overflow detection and a dual maximum. Change case keeps the program in place. Old compatible programs retain their save keys. See the [Academy design](docs/academy-design.md) and [implementation plan](docs/plans/2026-12-29-112851-academy-flow-construction.md).

## 2026-12-29 · Processor programs

Volume II grows from 42 to 54 assignments. Two solved ADD traces become blank sensor programs. Players can now change cases, swap without arithmetic, decode two controller layouts, scale a fractional fare and save the old mode during a panel repair. Existing compatible IDs keep their programs. See the [course design](docs/academy-design.md) and [implementation plan](docs/plans/2026-12-29-153937-processor-programs.md).

## 2026-12-29 · Optional register mastery

Volume I now offers five independent programs alongside the original 44 assignments. Each uses the chapter’s tools and keeps its own draft and stars. The final ticket calculator returns four results while preserving the car capacity. See the [register contract](docs/academy-design.md) and [implementation plan](docs/plans/2026-12-29-162346-register-mastery.md).

## 2026-12-29 · Decisions as values

Academy Chapter 18 adds six programs using SLT and SLTU. Players compare the same bits both ways, count readings and revisit the carry exercise with a straight-line program. See the [course design](docs/academy-design.md).

## 2026-12-29 · First comparison with flags

Academy Chapter 19 opens with an x86-64 CMP assignment. Build a comparison, step between equal and unequal inputs, and watch the zero flag beside the source registers. The BAD export can be assembled for x86-64. See the [course design](docs/academy-design.md).
