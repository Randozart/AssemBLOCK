# Source generation and round trips

## Output contract

`emit(document, profileSet) → sourceBytes, sourceMap, diagnostics`. Validate entry points, names, references, operand kinds and effects. Emit deterministic UTF-8 with LF separators. Use fixed section and global declaration ordering, source order within a body and stable target order within a site. Never interpolate unchecked user-controlled text as an instruction or filename. Downloads must equal the bytes shown, including all newlines and assembler hash signs.

Freeze the first parity fixture without a final newline, matching the current source pane.

```asm
section .text
global shipment
shipment:
    mov r0, 6
    add r0, r0, r0
    ret
```

With both overrides, replace only the ADD line with this region.

```asm
    site
    add r0, r0, r0
    aarch64 => lsl r0, r0, #1
    riscv64 => slli r0, r0, 1
    end site
```

Hiding a track preserves its authored alternative. Removing an alternative keeps the others. Drop the wrapper only when the last alternative is removed. New target requirements must fail explicitly on unsupported profiles. Validate live effects, including flags and clobbers, before claiming a substitute. Retain the existing symbolic sample and inline definition output, including its current trailing newline. Capture them as fixtures before refactoring.

## Provenance

Map instruction ID plus expansion path to zero or more half-open UTF-8 byte ranges. Attach generated target ranges only where the actual compiler or assembler provides evidence. Record eliminated, fused, expanded, ambiguous and unknown mappings explicitly. A range can belong to several IDs. A cursor on SEXTH may illuminate two RV64 instructions. Never infer a one-to-one mapping by line count. Keep target preview rules separate from compiler observations.

## Current implementation (SRC-001, 2026-12-17)

`src/emit.bv` implements `emit(document, profiles) -> EmitResult`. The result
carries deterministic portable UTF-8 source bytes, `byteLength`, half-open
`SourceSpan` ranges (`instructionId`, `callPath`, `start`, `end`, `target`,
`kind`), one `ProfileSource` per requested target (`aarch64`, `riscv64`) with
its own expanded source and spans, and diagnostics. Portable rendering includes
the fixed header, authored symbolic text, call names, grouped ADD-double site
regions with both target alternatives, the fixed `ret`, and referenced inline
definition sections. Calls are rejected with `unresolved-call` before any
source is published. Target-profile rendering expands inline calls into their
body instructions with the call ID as provenance, so repeated calls map to
distinct byte ranges. Unknown profile names produce `unsupported-profile`
diagnostics while portable bytes remain available.

`index.rbv` uses `emit` for the source pane and download bytes, `instructionLine`
for row text and `renderPreview` for target previews. Edit handlers no longer
assemble source themselves.

## Source-first decision gate

Initially the structured project is authoritative and source is a deterministic export. A lossless import experiment stores original bytes, trivia, unknown constructs and ownership of changed ranges. Test exact no-edit output, one isolated patch, rename, comments, macros, raw text, alternative syntax, CRLF and external edits. Unknown or invalid text remains editable as opaque source, with simulation disabled across unknown effects. Reject ambiguous merges without overwriting either side. Require a rebuild without the layout companion and a dated migration decision before adopting source-first storage. See [project format](project-format.md).

### SRC-002 experiment and adoption decision (2026-12-20)

`src/import.bv` implements the prototype: exact source bytes, ordered half-open
`SourceRange` ownership, opaque/raw/macro diagnostics, content digest,
`patch(originalBytes, expectedDigest, ownedRanges, edits)` and
`rebuildImported` without layout state. `tests/roundtrip/import.bv` covers
no-edit parity, CRLF/trivia/macros/raw/site rows, isolated and multi-edit
rebuilds, opaque-source conversion, stale external conflicts and invalid edit
negatives. The [adoption decision](../decisions/2026-12-20-src-002-source-first-adoption.md)
defers source-first storage: structured v1 JSON remains authoritative until a
complete semantic rebuild, cryptographic digest and merge workflow exist.

## Control-flow emission (FLOW-001, 2026-12-18)

`src/emit.bv` resolves stable branch targets to label names after flow
validation. Portable output places labels at column zero and renders
compare-and-branch rows at four spaces:

```asm
loop:
    sub r0, r0, r1
    jge r0, r1, loop
```

AArch64 output renders the same branch as `cmp x0, x1` followed by `b.ge loop`;
RV64 renders `bge a0, a1, loop`. `jmp` becomes portable `jmp`, AArch64 `b` and
RV64 `j`; a label becomes `name:`. Every label and branch has a half-open
`SourceSpan` (`kind` `label` or `branch`) in both the portable and requested
profile span lists. A missing target, duplicate label or invalid control shape rejects emission
before source bytes are published. Inline definition control flow is accepted
and expanded with DEF-001 hygiene for target profiles. Existing straight-line bytes and spans remain unchanged.


## Typed load/store emission (MEM-006, 2026-12-19)

`src/emit.bv` now exposes `renderMemoryInstruction(instruction, layout, target)`
and `emitMemory(instructions, layout, profiles) -> MemoryEmitResult`. Both
consume `addressPlan`, so source emission and execution share the exact
validated formula and field width. Portable output uses the readable form
`ldub r0, [r1 + guest[7].hunger]` (or a raw bracket expression). AArch64 and
RV64 lower an address into an explicit scratch (`x16` on AArch64, `t0` on
RV64): power-of-two scales use a shift/add, non-power-of-two layout strides
use a multiply/add sequence, and the final access uses the narrowest profile
instruction (`ldrb`/`strb`, `lbu`/`sb`, etc.). Typed field width mismatches are
rejected before any source line is returned, so a store never widens beyond
the requested field.


## Parameterized definitions and hygienic expansion (DEF-001, 2026-12-19)

Portable source keeps definitions as templates. A parameterized header reads
`defn BlockSet(x: reg, n: imm16)` and its body renders placeholders by parameter
name (`mov x, n`). Calls render `BlockSet(r0, 6)`; zero-parameter calls remain
`BlockTwice` with no parentheses so previously reviewed portable bytes stay
unchanged. `instructionLine` and `renderPreview` use the same call-expression
rules.

Target profiles consume `expandDocument`: nested calls are inlined with
substituted arguments, every operation carries a distinct `expansionId`, and
definition-local labels use their hygienic per-expansion names. Call spans
cover each expansion while inner instruction spans carry the call path, so two
calls of the same definition remain distinguishable. Portable-only emission
does not build the full expansion, preserving the 512-instruction browser
working set.


## Callable ABI emission (ABI-001, 2026-12-19)

Portable output keeps callable routines as real labels named
`assemblock_abi_<definition-id>` rather than inline `defn` macros. A call
renders argument staging plus `call assemblock_abi_<id>`; the entry body gets a
frame prologue/epilogue when it calls a callable routine. Because the released
compiler has no portable link-register name, the portable source uses typed
`site` rows to save and restore AArch64 `x30` and RV64 `ra`; frame arithmetic
uses `sub`/`add` and is lowered per target. Target profile sources render the
same structure as direct `bl`/`call`, `sub`/`addi` stack adjustments and link
save/restore instructions. Nested routines preserve their caller's link
register, so a leaf call inside a caller returns to the right instruction.
The portable source is byte-pinned by `tests/abi.bv`, and `smoke.cjs` compiles
it through `brievc bad` for both targets before checking the result, stack
pointer and callee-saved registers under QEMU.

## Multi-module source projection (PROJ-001, 2026-12-19)

Source emission remains one deterministic program built from the resolved entry
and flattened body/definition graph. Module relative paths identify inputs and
form the build manifest; they do not introduce extra output files or module
syntax into `.bad` source. Calls to definitions in imported modules resolve
through their stable IDs and retain the existing target/portable call rules.
