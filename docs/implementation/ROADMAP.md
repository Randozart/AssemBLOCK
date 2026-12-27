# Delivery roadmap

For Academy implementation start with the [DeepSeek delivery handbook](ACADEMY.md). Select a teaching goal separately from the underlying engine milestones.

**Proposed target expansion.** [Performance portability](../architecture/performance-portability.md) connects the Briev ledger, WASM and PTX tracks, lowering inspector and Universal Renderer. Start with existing CPU evidence. Qualify inspection, simulation and execution separately before adding target-specific learning goals to the queue.

Read [the agent guide](../AGENT_GUIDE.md) first. The [master plan](../plans/2026-12-17-111426-assemblock-academy-and-developer-environment.md) defines the product. The [capstone plan](../plans/2026-12-17-125140-theme-park-capstone.md) explains the two graduation goals and the experiments. This roadmap breaks those goals into verifiable assignments. All packages are planned until recorded otherwise in [the queue](DEPENDENCIES.md).

For Academy work, follow [Academy grows into Developer](../decisions/2026-12-20-academy-one-editor.md). Use one progressively revealed block editor across phases. Each assignment should contribute to the learner's own project. Existing lab milestones describe capabilities, not completion of this interface migration.

| Phase | Package group | Exit demonstration |
|---|---|---|
| I | [Editor foundations](packages/foundation.md) | CORE-001 freezes current behavior. Replace encoded slots with typed operations, grow beyond four instructions, save a project and solve the calculator job in ACA-001. |
| II | [Control flow](packages/control.md) | ACA-002 runs a seeded guessing game with graph and breakpoint inspection. |
| III | [Memory](packages/memory.md) | ACA-003 lets the learner inspect an inventory record, watch it change and reverse a store. |
| IV | [Projects](packages/projects.md) | ACA-004 runs a modular ticket economy. SRC-002 evaluated lossless import and deferred source-first storage; structured projects remain authoritative. |
| V | [Hosted machine](packages/machine.md) | ACA-005 draws a reproducible picture from input. |
| VI | [Time and audio](packages/machine.md) | ACA-006 replays an arcade game at different frame rates. |
| VII | [Geometry](packages/world.md) | ACA-007 supports isometric construction. |
| VIII | [Simulation](packages/world.md) | ACA-008 reroutes crowds and inspects a blocked guest. |
| IX | [Persistence](packages/world.md) | ACA-009 restores a world and survives a damaged save. |
| X | [Native and park](packages/capstones.md) | PARK-001 ships a reproducible original simulation. UX-001 tests productivity separately. |
| XI | [Boot](packages/capstones.md) | BOOT-002 transfers control to a second stage. BOOT-003 adds graphics. |

Use the [Academy design](../academy-design.md) for learner order and the [curriculum](../academy-curriculum.md) for detailed placement criteria. Phase numbers group delivery milestones. Only the dependency table gates engineering. A bootloader request can bypass the park branch. A park request does not require bare-metal work. Neither waits for a successful source-first migration. Until its decision gate passes, continue exporting from the structured model.

## Workbench visual direction

The [Light Blueprint adoption plan](../plans/2026-12-21-151545-light-blueprint-workbench.md)
records the white frame, larger blueprint editing field, register tiles and
staged trial of spatial control flow. It applies to the shared Academy and
Developer workbench.

## Queue commands

Run these from the repository root with Node. The checker has no third-party dependencies and never changes the queue.

```sh
node docs/implementation/check.cjs
node docs/implementation/check.cjs BOOT-002
node docs/implementation/check.cjs PARK-001
node docs/implementation/check.cjs --test
```

The first command reports the next eligible package, outstanding active or review work and any blockers. Inspect those records first. An empty eligible list with unfinished packages means resolve or resume outstanding work. When a contract changes, amend the relevant plan, update its contract, revise affected cards and add a reproducer. Preserve older rationale.

## Reading a package

Interface lines give logical inputs and outputs, not established Briev syntax or required function names. Reuse an existing implementation when the contract matches. Document a deviation where it changes observable behavior. The listed files identify the starting scope. Each package includes its own tests and documentation even when those paths are implicit.

## Cutover policy

Keep the existing editor usable after every card. During model migration compare legacy and candidate paths on trusted fixtures. For longer programs, expose growth only after editor, simulator, download, source maps and persistence boundaries in use all consume the ordered model. Remove the compatibility path after parity. Never run two competing semantic engines indefinitely.

A proposal to change Briev belongs in [language gaps](LANGUAGE-GAPS.md). No known compiler defect is asserted by a future requirement. Start with local evidence.

## Low-level coverage after ABI-001

Use real assembly jobs to select capabilities. ABI-001 is the foundational
package. These are deferred extensions at the existing milestones. Compiler
capabilities require a Briev fixture before the editor advertises them.

| Milestone | Coverage to qualify |
|---|---|
| [LIB-001](packages/projects.md#lib-001) | Expose inspectable Briev library routines with signatures, effects, and source. Start with fill and overlap-safe move, byte search, saturating byte arithmetic, and pixel blending. Use a scalar reference and verify each optimized implementation against it. |
| [SYS-002](packages/projects.md#sys-002) and [NATIVE-001](packages/capstones.md#native-001) | Verify exact forms and CPU feature requirements for each target. Expose register banks and aliases, flags, operand widths, ABI boundaries, and available instructions. CPU feature variants within one architecture need separate selection from the current family-level `targ` dispatch. |
| [PERF-002](packages/capstones.md#perf-002) | Use the sprite blitter to qualify fixed-width SIMD on x86-64 and AArch64. Show lane types, shuffles, masks, and tail behavior. Qualify scalable SVE and RVV separately so vector length, predicates, and inactive lanes can be inspected. Compare scalar and target variants on the same fixtures, including odd lengths and unaligned buffers. |
| [BOOT-001](packages/capstones.md#boot-001) and [BOOT-003](packages/capstones.md#boot-003) | Qualify sections, alignment, relocation and image layout, then register effects for device I/O, barriers, interrupt entry and return on a documented board. |
| Future Briev Wasm target | Qualify scalar locals, the operand stack, typed structured branches, calls and linear memory. Add Wasm SIMD after scalar parity. AssemBLOCK can expose this target after the backend emits and executes a standalone module from a trusted fixture. |

Use portable operations where the observable behavior agrees. Give target-only
instructions explicit operands and feature requirements. Use `targ` for a
local override and a branch definition for a reusable one. Register and
memory effects must be modeled before claiming simulation or verification
coverage. Raw blocks remain available for exact assembler syntax.

Reference workloads include [Linux syscall entry](https://codebrowser.dev/linux/linux/arch/x86/entry/entry_64.S.html),
[Go stack switching](https://github.com/golang/go/blob/master/src/runtime/asm_amd64.s),
[Pico startup](https://github.com/raspberrypi/pico-sdk/blob/master/src/rp2_common/pico_crt0/crt0.S),
and [FFmpeg's VP9 SIMD dispatch](https://github.com/FFmpeg/FFmpeg/blob/master/libavcodec/x86/vp9dsp_init.c).
