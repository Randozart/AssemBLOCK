# Performance portability in AssemBLOCK

**Proposal · 27 December 2026** · [Academy](../academy-design.md) · [Roadmap](../implementation/ROADMAP.md)

A player should be able to select a block, predict what each machine will do, inspect the compiler's choice and test a better idea. Keep the same program open throughout. Ask three questions independently.

| Question | Evidence |
|---|---|
| Semantic portability · Does it produce the promised result? | Compare outputs, preserved registers, flags where promised, memory effects and traps over an explicit input domain. Record the first difference. |
| Instruction portability · How is the computation expressed? | Trace a block into a target recipe, emitted text and, where available, final instructions. Include expansions, missing capabilities and extra work. |
| Performance portability · What does it cost here? | Compare equivalent variants on the same target and workload. Report size, dynamic work and measured time separately. |

The ambition for `.bad` is predictable defaults, visible costs and explicit control over expensive cases. A portable program can be correct everywhere and still waste most of a GPU. Efficient implementation sometimes requires changing the algorithm or data layout.

## Baseline and ownership

The [Briev Portability Ledger](https://github.com/Randozart/briev-lang/blob/bcb8d8e85df83dabe91af4bf7f78e2ce7811e4d3/docs/architecture/bad-portability-ledger.md) at `bcb8d8e85` describes strict lowering. Regenerate machine-readable evidence with `brievc bad --portability --format json` using the matching compiler. Record compiler revision, registry digest, target, features, ABI and selected policy with each comparison.

- The ledger lists x86-64, AArch64, RV64, Thumb and PTX. It documents PTX text generation. A browser running AssemBLOCK's own WebAssembly does not establish a WASM backend for a player's `.bad` program. That backend is proposed.
- Strict lowering selects registered forms. An immediate that cannot be encoded directly can require scratch registers and extra instructions. Missing forms or exhausted scratch space can reject a program. Declared rewrites are currently intent only. No external LLVM optimisation switch is assumed.
- Briev owns legality, register allocation, target recipes and any future optional optimisations. AssemBLOCK consumes the ledger and actual build output. Never silently fill gaps with another architecture's recipe. A mismatched ledger revision invalidates the comparison.
- A CPU assembler or linker may encode, expand or relax instructions. PTX is a virtual ISA whose final NVIDIA instructions and register assignment depend on the backend. A WASM engine can optimise validated bytecode differently across hosts. Label each stage and expose unavailable final code explicitly.

## Workbench tracks

Add targets on request alongside the existing program. Hiding a track preserves its overrides. Keep the portable register strip visible. Selecting a block highlights all associated target operations. On a phone, switch between the source and one selected machine at the same step. Keep the Academy surface focused on the current puzzle.

| Target | Machine view and optimisation questions |
|---|---|
| x86-64 | Implicit operands, flags, two-address overlap, scaled addressing, fusion and SIMD. Which inputs must survive? |
| AArch64 | Load/store discipline, shifted operands, paired transfers and NEON. Can an addition absorb a shift? |
| RV64 | Base instructions, register branches and optional extensions. Does the target actually provide multiply or compressed encodings? |
| Thumb | Low registers, flags and narrow encodings. Does moving an operand cost more than a smaller encoding saves? |
| WebAssembly | Typed operand stack, locals, structured control, bounded linear memory and optional SIMD128. Which values must outlive the stack expression? |
| PTX | Per-thread virtual registers, active lanes, memory spaces and barriers. Are neighbouring threads doing useful work on neighbouring addresses? |

Expose **Inspect**, **Simulate** and **Execute** independently for each operation, target profile and environment. Inspect requires real emitted output. Simulate requires an implemented model with stated limits. Execute requires evidence from a named runtime, emulator or device. A simulator can teach a warp without a GPU. An assembled kernel alone earns no execution claim. Show the missing feature or tool beside unavailable actions.

### WebAssembly experiment

Start with the familiar portable fragment.

```asm
mov r0, 6
mov r1, 4
add r2, r0, r1
```

For a proposed 32-bit profile, this illustrative WAT function returns the sum. The names denote locals. The example is independent of current Briev emission.

```wat
(module
  (func (export "sum") (result i32)
    (local $r0 i32) (local $r1 i32) (local $r2 i32)
    i32.const 6
    local.set $r0
    i32.const 4
    local.set $r1
    local.get $r0
    local.get $r1
    i32.add
    local.set $r2
    local.get $r2))
```

Step through the two reads. The stack grows from empty to `[6]` to `[6, 4]`. Addition consumes both values and leaves `[10]`. Storing the result empties the stack. Ask the player to remove redundant stores, then require a later read of R0. Explain why an observable register or debug snapshot can constrain elimination. Compare strict and optimised traces at corresponding source boundaries.

Next translate a branch into structured blocks and loops. Show linear-memory bounds and a reproducible trap. For browser execution validate generated bytes, restrict imports, bound memory and run in a terminable worker. Refuse unsupported control flow with a block-specific explanation. Test a malformed module, an out-of-bounds access and a nonterminating loop.

### PTX experiment

Start with a per-thread index, a multiplier of two and an output per lane. Display eight lanes of one 32-lane NVIDIA warp, with a way to inspect the others.

```text
Lane      00 01 02 03 04 05 06 07
R0         0  1  2  3  4  5  6  7
R1         2  2  2  2  2  2  2  2
R2         0  2  4  6  8 10 12 14
```

Extend to multiple blocks. Make duplicate writes visible when the player forgets the block index. Then introduce a partial final warp, predicates and divergent paths. Highlight the active mask, per-lane addresses and shared versus global storage. Compare contiguous and strided accesses. Finish with a shared-memory reduction and a barrier reached by all required participants. Explain why a divergent barrier is unsafe. Diagnose it in simulation before offering a device run.

Keep PTX text, model traces, assembler diagnostics, final SASS and hardware measurements distinct. Report occupancy from actual resource and launch constraints when available. A virtual register count alone cannot predict it. Browser-only sessions must remain useful without a CUDA installation.

## Lowering inspector

Tap a source operation to see the selected target, portable operands, strict expansion, optional candidate and final artifact if captured. Preserve source IDs across one-to-many and many-to-one mappings. Selecting a register shows fixed bindings, symbolic assignments, live ranges, ABI reservations, implicit clobbers, temporaries, spills and unused target-specific registers. Show when a value has been eliminated.

The pinned register rows map R0 and R1 to `%rax/%rcx`, `x0/x1`, `a0/a1`, `r0/r1` and virtual `%rd0/%rd1` respectively in the table's first four CPU targets and PTX. The allocator uses a restricted portable window. Extra architectural registers are not automatically available. A proposed WASM mapping may use locals or stack positions. Keep the distinction between an explicit binding and an allocator decision visible.

### Worked comparison

Select `mul r1, r0, 8`. The pinned strict policy keeps multiplication. Offer strength reduction as a separate experiment. These are candidate fragments in the indicated syntax, with a wrapping low-word result and no required flag changes observable by the caller.

| Target | Candidate | Inspect before accepting |
|---|---|---|
| x86-64, Intel syntax | `lea rcx, [rax*8]` | Scaled addressing, encoded length, flags and actual latency on the selected CPU |
| AArch64 | `lsl x1, x0, #3` | 64-bit shift and final encoding |
| RV64 | `slli a1, a0, 3` | XLEN, shift range and enabled extensions |
| Thumb | `lsls r1, r0, #3` | 32-bit result and changed condition flags |
| WASM, proposed i32 | `local.get $r0`, `i32.const 3`, `i32.shl`, `local.set $r1` | Stack types, local lifetime and engine output |
| PTX, 64-bit | `shl.b64 %rd1, %rd0, 3;` | Virtual operand widths and final device code |

For AArch64 the candidate card should say **power-of-two constant, shift 3, 64-bit wrapping result, no scratch, one instruction, four encoded bytes, execution cost unmeasured**. Show why a candidate was rejected alongside the original. Test zero, high bits, a negative bit pattern and a non-power-of-two constant. A live flag, checked overflow, different width or observable clobber can invalidate an otherwise tempting substitution. Only compare across widths under a shared result contract.

Offer three choices in order of increasing programmer control.

1. Inspect deterministic defaults, immediate forms and materialisation. Compare a single-operation target with an expansion such as AArch64 remainder via divide and multiply-subtract. The pinned PTX row for remainder is absent. Its unsigned divide also differs from signed CPU division. Surface both cases before ranking.
2. Experiment with a named, optional rewrite. Record eligibility, rejected alternatives and profitability evidence. Always retain a reproducible strict baseline. Introduce automatic selection only after Briev can report and validate the decision.
3. Author a `targ` override with a portable default, a specialised definition or a standard-library operation with a tested scalar reference. Try a vector routine, a masked tail or a different GPU work partition. Show which target arm was selected at compile time. Recheck every affected contract.

## Academy progression

Introduce the stack experiment after control flow. Return to it during [Volume VI](../academy-design.md#vi--the-portable-machine). Introduce parallel work after memory, then develop GPU-specific execution in Volume VII. Preserve chapters 45–57 and the portable library graduation. Use the following sequence as practical assignments within and beyond chapter 47. Reveal each tool through a small experiment, vary the inputs, break an assumption and finish with an independent transfer puzzle.

| Assignment | What the learner must discover |
|---|---|
| Count the work | A short source program can expand into loads, constants and multiple instructions. |
| Multiply by eight | Test strength reduction, then identify a case where flags or overflow forbid it. |
| One register short | Change value lifetimes to remove a spill while preserving the caller's state. |
| Fold a shift | Compare instruction selection with and without a legal shifted operand. |
| Walk an image | Keep output identical while changing cache locality and stride. |
| Split the crowd | Contrast CPU branch prediction with GPU lane divergence on the same decisions. |
| Four pixels at once | Use SIMD with a scalar tail and verify an odd-width row. |
| Leave it on the stack | Eliminate a WASM local, then restore a value needed across a branch. |
| Feed a warp | Compare layouts, coalescing and resource pressure with a partial block. |
| Specialise one target | Use `targ` to improve one path and retain a tested fallback. |
| Defend the result | Reproduce a benchmark and explain a smaller variant that ran slower. |

**Advanced graduation · The Universal Renderer.** Reuse the portable library to draw the same clipped sprite into a padded framebuffer on CPU, WASM and GPU. Supply an integer pixel contract, deterministic inputs, transparent pixels, non-aligned widths and sentinel padding. Start with a scalar reference. Try SIMD, stack-local elimination and a lane-per-pixel kernel. Let each target keep its own winner. Feed the routine into the isometric park.

Compare every pixel, padding and promised machine state before scoring. A mismatch identifies the first differing coordinate or state and blocks ranking. Separate compilation, warm-up, transfers, kernel execution and end-to-end frame time. Synchronise GPU completion. Record hardware, runtime, features, build digest, recording, clock, repetitions, median and tail. Keep ties and regressions visible. Never award speed stars for emulator wall time, fewer instructions or missing hardware. Make a correctness-only route available without a GPU.

## Delivery order and acceptance

These are proposed slices, outside the active dependency queue. Reuse [ISAED-002](../implementation/packages/academy-machine.md#isaed-002) for target comparisons and [PERF-001 and PERF-002](../implementation/packages/capstones.md#perf-001) for attribution and equivalent workloads.

1. **Ledger and inspector.** Start on existing CPU targets. Trace MOV, an immediate expansion, MUL and a missing form. Reject stale records and show an explicit divergence after changing one override.
2. **PTX inspection and WASM feasibility.** In parallel, qualify a real PTX kernel and establish a minimal Briev WASM lowering for typed MOV and ADD. Validate bytes and compare results against the reference. Keep unsupported targets unavailable until the relevant gate passes.
3. **Machine views.** Add stack and lane stepping independently. Verify stack depth, malformed control flow, lane masks, bounds and barrier diagnostics. Hiding a target and reopening the project must preserve source and overrides.
4. **Execution adapters.** Run the same fixtures through a bounded browser worker and an optional qualified GPU runner. Record missing runtimes explicitly. Invalidate old results after source, target or toolchain changes.
5. **Optimisation and teaching.** Require identical observable results before exposing comparisons. Test one legal rewrite, one rejected rewrite and one slower candidate. Deliver the renderer once its prerequisite lessons can be completed in Academy without opening Workbench.
