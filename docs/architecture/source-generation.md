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

## Source-first decision gate

Initially the structured project is authoritative and source is a deterministic export. A lossless import experiment stores original bytes, trivia, unknown constructs and ownership of changed ranges. Test exact no-edit output, one isolated patch, rename, comments, macros, raw text, alternative syntax, CRLF and external edits. Unknown or invalid text remains editable as opaque source, with simulation disabled across unknown effects. Reject ambiguous merges without overwriting either side. Require a rebuild without the layout companion and a dated migration decision before adopting source-first storage. See [project format](project-format.md).
