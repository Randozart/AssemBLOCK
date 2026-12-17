---
schema: "codex-work-plan/v1"
created_at: "2026-12-17T11:14:26+01:00"
timezone: "Europe/Amsterdam"
status: "planned"
baseline_commit: null
supersedes: []
superseded_by: []
related: ["../../../briev-lang/docs/plans/2026-12-16-121033-bad-portable-selection.md", "docs/plans/2026-12-17-125140-theme-park-capstone.md"]
---

# AssemBLOCK · Academy and developer environment

## Purpose

Build real assembly programs visually and learn how the same program runs on different machines.

## Approach and alternatives

Two entry points share a Briev editor, project model, .bad exporter and execution evidence.

- Separate teaching and development editors simplify onboarding initially but duplicate semantics and make graduation a rewrite.

## Scope and documentation

AssemBLOCK Academy and the standalone developer environment, from first block to executable artifact.

## Two graduation goals

From MOV, a learner can work toward a bootloader or a substantial original theme park simulator. The bootloader tests machine control and handoff. The [theme park capstone](2026-12-17-125140-theme-park-capstone.md) tests large programs, memory layouts, reusable blocks, live graphics, audio, persistent worlds and measured native optimization. Its eleven phases add project-based Academy milestones to the delivery gates below. Both paths use the same Developer workspace.

## Two front doors

The start screen offers **Academy** and **Developer environment** as equal choices. Give each a direct URL and a separate recent-work list. A returning user can reopen their last project or assignment in one action. No account required.

| | Academy | Developer environment |
|---|---|---|
| First action | Pick a campaign or resume an assignment | New project, open file or try a sample |
| Central question | Can you make this machine do the job? | What exactly does my program do on each target? |
| Surrounding UI | Compact goal, test inputs, optional hints, stars | Files, target profiles, test vectors, build and trace tools |
| Access | All campaign starting points open | All supported operations and tools available immediately |
| Saved state | Attempts, personal bests, hints and campaign progress | Editable projects, fixtures, target choices and layout |

**Open in Developer** forks the current attempt, including unfinished work, test cases and target settings. Editing that copy leaves the original attempt and score intact. **Try against assignment** runs a developer project against a chosen compatible assignment, explains incompatibilities and saves a new attempt on request. Only the Academy evaluator awards stars. A developer can ignore Academy entirely.

## Academy · learn by changing a running machine

Start inside the editor with a concrete task, visible inputs and a destination. Introduce a new instruction when it solves the problem on screen. Show the operation, operands, effects and a tiny before/after example beside the block. Keep deeper reference material optional. Let the learner predict a result, step, undo, reset and retry without losing progress. Fade highlights as they gain confidence.

Each campaign starts with a self-contained first job. Offer a short playable refresher for prerequisite skills. A campaign map opens jobs directly. Stars unlock later stages within that campaign. Set thresholds below a perfect score so learners can revisit older jobs with new techniques. Never gate developer tools.

| Campaign | Opening job | Later application |
|---|---|---|
| Registers | Put a parcel count into the requested register | Swap two live values without losing either |
| Bits and bytes | Turn on one status light | Decode a packed signed sensor reading |
| Control flow | Route a value based on a comparison | Scan a buffer with a bounded loop |
| Memory and stack | Read the marked byte | Write a callable routine that preserves its caller's state |
| Machine families | Match logical operands to physical registers | Compare two lowerings and justify a target override |
| Bare metal | Inspect the first instruction after reset | Boot a small image on one documented emulated board |

**First job — Double the shipment.** The incoming count is in r0. Return twice that count in r0. Start with 6 and a fixed return block. Highlight the two read sockets of ADD, let the learner reuse r0 and animate the write from 6 to 12. Change the input to 9 to expose hard-coded answers. Later show the shift solution and compare the actual encodings. Let either valid solution pass.

**Scoring contract.** Each assignment declares input domain, initial state, observable outputs, allowed effects, execution budget and three visible criteria. The first star requires correctness on the assignment suite. Additional stars require correctness plus distinct job-specific goals, such as preserving a scratch register or meeting a byte budget on a named target. Show the first failing input and expected versus actual effects. Track best scores by challenge version and keep the program that earned them. A finite suite establishes tested cases only. Make exhaustive checks explicit when the domain permits them.

## Developer environment · a visual assembly workbench

- Drag instructions from a searchable palette into an ordered program. Tap to insert on phones. Support keyboard insertion, reordering, undo and redo. Use sockets for registers, immediates and labels. Draw optional branch edges over explicit instruction order, including fallthrough.
- Keep the active instruction, reads, writes and clobbers visible. Show register values in binary, hex and signed or unsigned decimal at the selected width. Animate shifted bits, sign extension and discarded bits. Inspect memory, stack and target-specific condition state where applicable.
- Provide reset, step by block, step by machine instruction, run, pause and breakpoints. Clearly mark unavailable controls for a given execution backend. On portrait screens keep the active block visible above a switchable state, source or target panel.
- Select a block to inspect its emitted .bad lines, target assembly, disassembled bytes and trace. Allow one-to-many mappings and mark ambiguous or optimized-away ranges. Never invent a one-to-one relationship.
- Compare code bytes, static instructions, executed instructions and measured memory accesses for the same fixture. Add register pressure when analysis supports it. Show target, ISA extensions, ABI, compiler version and input. QEMU instruction counts cannot establish hardware speed.
- Export readable .bad independently of the editor. Offer assembly, object files and runnable binaries when the chosen harness or entry point supports them. Document how to rebuild outside AssemBLOCK.

### Three depths of control

1. **Portable.** Generic operations, symbolic values and logical registers. Let the compiler allocate where possible. Show which targets support this program and why a target is unavailable.
2. **Architectural.** Reveal physical registers, ABI obligations and instruction selection. Allow explicit .bad site alternatives with a generic fallback. Surface clobbers, width differences and observable effects before comparing variants.
3. **Bare metal.** Add sections, addresses, entry points, raw instructions, linker layout and a board profile. Use system emulation and a bounded boot test. Keep raw target-specific regions visible when switching targets.

“Universal” means a common interface with explicit capability boundaries. The target matrix distinguishes emit, assemble, link, emulate and trace. No silent substitution for unsupported operations. Start with AArch64 and RV64, then add x86-64 and other profiles as each passes its own fixtures.

### Full IDE design · 17 December 2026 amendment

The [first workbench](2026-12-17-112120-first-workbench.md) and [visual redesign](2026-12-17-112916-workbench-ui.md) establish the starting point at `c80f654`. They share four slots, preset operands, one simulated register and a generated source preview. The following design describes planned capabilities. The four-slot limit and preset buttons belong to the prototype.

#### Workspace layout

Keep the program in the center while the user changes tools. Selecting an operation synchronizes the operand inspector, register highlights, source range and trace position wherever a mapping is known.

| Area | Contents |
|---|---|
| Top bar | Project and file actions, undo and redo, target profiles, build, run, pause, stop, step and reverse step |
| Left panel | Searchable instruction library, favorites, project files and reusable functions |
| Center | Ordered portable program with adjacent, independently selectable architecture tracks. Toggle the control-flow graph without losing selection. |
| Right panel | Machine state for the selected target, register lifetimes, flags, stack, memory and the selected instruction's operands, effects and documentation |
| Bottom panel | Generated `.bad`, target assembly, bytes, diagnostics, metrics and execution trace |
| Portrait | Keep the current block and compact register readout visible. Switch target tracks at the same operation. Open the library, inspectors and output in drawers. Provide tap and keyboard equivalents for dragging. |

#### Instruction catalogue and operands

Build the library from versioned Briev instruction and target definitions wherever available. Track coverage against each supported profile. Supplement gaps with reviewed descriptions and tested examples. Keep a compact favorites tray for common operations.

- Browse portable movement, arithmetic, bitwise, comparisons, branching, memory, stack, SIMD and system operations. Browse native instructions separately by architecture and extension. Show whether each can be emitted, simulated, assembled or traced in the selected environment.
- Search by mnemonic, alias or intent. For “multiply by two”, show applicable ADD, SHL and MUL forms with width, flag and overflow differences. Explain missing features and incompatible forms.
- Every entry describes operand roles and widths, reads, writes, flags, clobbers, extension requirements, plain-language behavior and a small animated example. Link alternatives on other targets with their conditions for equivalence.
- Drag a register into a socket or open a searchable picker. Distinguish compiler-allocated symbolic values (`counter`), portable registers (`r0`), target registers (`rax`, `x0`, `a0`) and special registers with target-specific restrictions. Include immediates, labels and structured addresses where legal. Explain invalid selections and never silently reinterpret a physical register on a target change.
- Trace a value from its defining write to its uses and next overwrite. Show register aliases and partial writes. Distinguish possible paths through a branch from what the current execution actually did.

#### Architecture tracks and generated source

Each target column represents a profile including ISA extensions and ABI. Align groups by the portable operation or region they implement. For the packed sample below, selecting SEXTH highlights one AArch64 instruction and both RV64 shifts. Stepping by block reaches the same boundary on both machines. Stepping by instruction exposes the RV64 intermediate value.

| Track state | What the user can do | Effect on source |
|---|---|---|
| Automatic | Inspect compiler-selected instructions and their provenance | Keep only the portable operation for this target |
| Overridden | Drop or edit a target-specific implementation and inspect the resulting diff | Emit the explicit target alternative and retain the fallback |
| Unsupported | Inspect the missing capability, change profile or supply a valid implementation | Preserve the program, block the affected build and explain why |

For example, dropping an x86-64 LEA implementation onto a portable sum produces this region from Briev's [portable sum example](../../../briev-lang/examples/bad/portable-sum.bad).

```asm
site
    add r0, r0, r1
    x86_64 => leaq (r0,r1), r0
end site
```

Here only the sum is observable. LEA leaves flags unchanged, so recheck the choice if flags become live. Validate operand order, widths, clobbers, memory effects and calling conventions. Show the generated diff before accepting an override. Removing it restores automatic selection, preserving other targets. Remove an empty site wrapper when the last override disappears.

Map stable block IDs to source spans and sets of emitted instruction ranges. Support expansion, fusion, elimination and unknown mappings. For fused regions require an unambiguous source selection before editing. When the portable program changes, invalidate affected traces and revalidate overrides. Preserve invalid edits for repair. Never copy automatic disassembly into the source as an override.

#### Beyond straight-line programs

- **Control flow.** Link labels, conditional branches, fallthrough, loops and calls. Keep the linear listing and basic-block graph synchronized. Moving a block must expose changes to fallthrough before acceptance.
- **Memory.** Inspect sections, symbols, stack frames and byte ranges. Build addresses from legal base, index, scale and displacement combinations. Drag a pointer onto the inspector to highlight touched bytes. Explain byte order, alignment and invalid accesses.
- **Calls.** Show parameters, returns, ABI, stack alignment, saved registers and declared effects at each call. Illustrated failure case — a caller stores a live value in a caller-saved register, then calls a routine that overwrites it.
- **Diagnostics.** Attach findings to blocks and targets. Check undefined reads, overwritten values, widths, extensions, stack balance, unreachable instructions, missing returns and override effects. Label guaranteed errors, possible hazards, runtime observations and unknowns separately.
- **Reverse execution.** Begin with bounded simulator snapshots including memory changes, flags and program counter. Rewind, edit and replay from a valid state. Discard invalid future history. Offer native reverse stepping only when recorded state or deterministic replay supports it.
- **Optimization.** Fork two variants and compare the same fixtures, initial state and observable effects. Display the metrics above per target, including unavailable fields. Show a counterexample before ranking an incorrect variant. Distinguish sampled agreement, exhaustive checks and proof.

#### Project files and the source of truth

Support multi-file projects, reusable functions, libraries, target profiles, linker configuration, test fixtures and reproducible artifacts. Keep versioned project data readable and diffable in Git. Keep private progress and machine-local preferences out of shared build inputs.

Start with the structured document and deterministic export described below. Investigate making `shipment.bad` authoritative for program semantics, `shipment.assemblock` a disposable companion for visual layout, grouping and annotations, and `folio.toml` the build configuration where supported. Keep fixtures under `tests/` and resources under `assets/`. Avoid two independently editable copies of program logic.

Adopt source-first storage only after an untouched file survives a byte-identical open/save cycle, an isolated block edit preserves unrelated text, external edits reconcile safely and deleting the companion leaves builds unchanged. Include comments, whitespace, labels, macros, raw regions, unknown syntax and target alternatives in the tests. On ambiguity, preserve the original and request reconciliation. Until then keep unrestricted import experimental.

Provide a source block for operations the visual library cannot express. Preserve its exact text, target requirements and declared effects. Mark unknown effects conservatively and stop unsupported preview or analysis at that boundary. Keep export available even when simulation is incomplete.

#### Academy progression and implementation checkpoints

Academy reveals the same tools as each assignment needs them. Developer exposes all supported tools immediately. Switching modes must preserve the work and require no conversion.

| Milestone | Demonstration required |
|---|---|
| Registers and arithmetic | Replace presets with sockets. Use MOV, select a register, change a width and inspect signedness, overflow and individual bits. |
| Control flow, memory and calls | Follow a loop in both views, inspect a pointer, diagnose a clobber and rewind a stack write. |
| Portability | Compare SEXTH across two machines. Add and remove the sum override, compile the generated source and confirm unaffected targets retain their behavior. Exercise a missing extension and a stale override. |
| Optimization and projects | Compare variants against identical fixtures, reopen a project, rebuild outside the IDE and demonstrate a safe source round trip before adopting source-first storage. |
| Systems and bare metal | Configure sections, linking, interrupts and a board. Boot the image and observe control transfer to a second stage inside AssemBLOCK. |

## Shared implementation and contracts

Author application logic in Briev. Use .rbv for the interface, .bv for project data, validation, simulation, grading and tool coordination, and .bad for generated assembly. Compiler-generated browser bindings are expected. Keep handwritten JavaScript out of the application. Treat brievc, assemblers, linkers and QEMU as external tools. Prototype pointer events, file access, subprocess handling and trace capture early. Record missing Briev capabilities before committing to workarounds.

- **Project.** A versioned portable document stores stable block IDs, ordered operations, typed operands, labels, target profiles, input fixtures and optional layout. Keep Academy metadata separate. Autosave locally with explicit export and import. Validate before replacing existing work. Reject unknown versions safely.
- **Source.** Generate deterministic .bad and a block-to-line map from the document. Use compiler vocabulary and target data where available. Start with a read-only source preview. Free-form source import requires a later round-trip design that preserves comments, raw regions and unsupported syntax.
- **Execution.** Run immediate browser previews with explicit integer widths and a step limit. Label them simulated. Compile the exact exported bytes locally, link a fixture harness, execute under QEMU and compare observable state. Identify stale results after any edit or target change. Explain a disagreement at the earliest mapped boundary.
- **Isolation.** Keep native execution local and opt-in. Treat imported programs as untrusted. Use an isolated worker, fixed tool arguments, restricted filesystem, no network, resource limits and termination on timeout. QEMU alone is insufficient isolation. Defer public execution until separately reviewed.
- **Documentation.** Maintain the project schema, operation effects, target capability table, assignment format, reproducible build instructions and execution threat model alongside their implementations.

## Baseline and first cross-target demonstration

No AssemBLOCK application exists at planning time. The existing [packed sample](../../../briev-lang/examples/bad/packed-sample.bad) establishes a useful test case. See also the [portable selection plan](../../../briev-lang/docs/plans/2026-12-16-121033-bad-portable-selection.md).

```asm
section .text
global unpack_sample
unpack_sample:
    sexth r0, r0
    and r0, r1, r0
    ret
```

With r0 = 0x8001 and r1 = 0x1ffff, the observed AArch64 build used SXTH. RV64 used SLLI then SRAI by 48. The RV64 intermediate was 0x8001000000000000. Both reached 0xffffffffffff8001 before AND and returned 0x18001 in the QEMU register traces. The test harness shifted the result before exiting. Check the full return register, not the process exit code. Different target extensions may change the sequence.

Make this an Academy challenge and a developer sample. Highlight the same SEXTH block while stepping through both RV64 instructions. Let the learner change the input to 0x7fff and explain why the upper bits stay clear.

## Delivery sequence and acceptance gates

1. **Prove the interaction.** Build a portrait-friendly .rbv spike for dragging, tapping and keyboard placement. Save, reload and emit the packed sample. Verify the same program order and .bad bytes through each input method.
2. **Deliver both entry points.** Ship Double the shipment, a blank developer project and the packed sample with shared editing, bounded preview, persistent attempts and clean export. Verify that a learner can fork a failed attempt, solve it, submit a copy and recover both originals after reload.
3. **Connect real machines.** Run the local two-target pipeline. Check zero, 0x7fff, 0x8000, 0x8001, 0xffff and values carrying high bits with multiple masks. Compare full results and preserved state against an independent expected-value fixture. Test invalid operands, absent tools, stale traces, timeouts and isolation failures.
4. **Expand from evidence.** Introduce branches, memory, stack, functions, architecture-specific sites and x86-64 with paired Academy jobs and developer fixtures. Require boundary cases, unsupported-target diagnostics and reproducible metrics for every new operation family.
5. **Boot a program.** Export one documented board image, boot it in QEMU system mode and assert a visible output within a fixed budget. Preserve a minimal standalone rebuild recipe.

## Verification

- Open an Academy solution in the developer environment, reproduce its result on two machines and check emitted source, disassembly and traces. Confirm a fresh developer session requires no tutorial or unlocks.
- Test keyboard-only and touch workflows, narrow portrait layouts, reduced motion, non-color state cues, interrupted saves, corrupt imports and backwards-compatible project loading.
- Test the original hypothesis with matched tasks in block and text editors, alternating the starting tool. Record time to first correct solution, operand mistakes, ability to predict register changes and ability to modify exported code. If blocks increase errors or learners cannot explain the text, revise the mapping before expanding the curriculum.
- Keep the first release small. Defer unrestricted source round trips, hosted execution, cycle estimates and broad architecture claims until each has independent evidence.

## Results and evidence

Record actual outcomes, affected contracts/docs, commits and evidence links as work completes.

## Change history

- 2026-12-17T11:14:26+01:00 — Plan created before implementation.

- 2026-12-17T11:18:20+01:00 — User-confirmed guiding goal — “The ambition is that someone could start by learning what MOV does and eventually build a bootloader without ever leaving AssemBLOCK.” Make MOV the first playable action before Double the shipment. Test the entire path from a blank learner profile through Academy into Developer. The learner must be able to build a bootloader, load a second stage, transfer control and see that stage produce a recognizable result in the emulator, all from within AssemBLOCK. A boot screen alone does not demonstrate the handoff. After toolchain setup, no external editor, terminal command or manual project conversion should be required.

- 2026-12-17T11:43:06+01:00 — User-confirmed IDE direction. Extend the developer workbench design in this plan with parallel editable target tracks, operand selection, a full instruction catalogue and a path from guided lessons to systems projects. Preserve the existing staged delivery. Investigate lossless .bad editing before changing project storage. Check against compiler examples, local links and Git diff. Evidence belongs under ~/.cache/assemblock/ide-plan.

- 2026-12-17T12:53:29+01:00 — User approved the original theme park simulation as a second graduation goal. The linked capstone plan adds engineering and productivity tests while retaining the bootloader path.
