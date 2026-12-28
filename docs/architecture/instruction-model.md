# Instructions, operands and targets

## The shared catalogue

Each operation has a stable key, aliases, category, searchable description, ordered operand roles, width and type rules, read/write sets, flag and memory effects, availability predicate, simulator handler and portable emitter. A profile identifies ISA, extensions, ABI, register aliases, reserved and special registers, alignment and byte order. Track support for edit, emit, assemble, link, emulate and trace independently. Unknown means unavailable until tested. A target adapter may supply a lowering or require an explicit alternative.

Use the Briev checkout's config/bad-isa.dbvl and config/bad-registers.dbvl and compiler fixtures as candidate inputs. Confirm their schema and version. Do not assume a complete machine-readable semantic API. Keep reviewed supplementary semantics in one BV catalogue, with provenance and drift tests. The palette, picker, inspector, Academy hints and simulator consume that catalogue. A target-specific rendering belongs in one adapter, never in the UI.

## Current catalogue (ISA-001, 2026-12-17)

`src/instructions.bv` is the reviewed supplementary catalogue. It preserves the CORE-001 legacy encodings while exposing stable operation keys (`mov.imm`, `add`, `add.double.aarch64`, `call.defined` ...), `lookup`, `validate`, `effects`, draft roles, simulation and target rendering. `catalogueProvenance()` records the review source: CORE-001's frozen fixtures, Briev's `.bad` core ISA and register configs (bad-dialect plan dated 2026-09-21), and compiler commit `b68306ffa`. For that review, the release compiler `brievc` SHA-256 was `3df3ececf927858526662f8cdfca9a30fee1c97b100db20cabe7056692b275e0`, `config/bad-isa.dbvl` was `ac047b04fc8551eb6d05f349ee062ed41b65f5d0b9c6802708a657355983da57`, and `config/bad-registers.dbvl` was `0322f922f880c362bfa1b255c1b83c4242b6e188ad34c9428bd4615907d60e9e`. `tests/instructions.bv` pins every starter form, availability state, draft role, alias effect and emission spelling; update the provenance and fixtures when these compiler inputs change.

## Fixed-width evaluation (ISA-002, 2026-12-17)

`src/instructions.bv` now separates the legacy CORE-001 integer oracle
(`executeEncoded`) from fixed-width evaluation:

- `supportedIntegerWidths()` returns `[8, 16, 32]`. `widthSupported(width)`
  recognises those widths, and `signednessSupported(width, signedness)` accepts
  `0` unsigned and `1` signed at 8/16 bits and signed-only at 32 bits.
- `widthSupport(width, signedness)` returns a `WidthSupport` with explicit
  `supported`, `portable`, `aarch64`, `riscv64` and `exportable` flags plus a
  reason. `exportableWidth` gates downloads, and `widthSupportSummary` renders
  the user-facing support sentence.
- `evaluate(op, width, signedness, inputs)` accepts `EvalInputs { a, b, shift }`
  and returns an `EvalResult` with `ok`, canonical two's-complement `bits`,
  exact-width `binary` and `hex`, unsigned decimal `unsignedText`,
  `signedValue`, `EvalFlags` and a fault code. `0` is unsigned and `1` signed.
  Inputs are validated against that domain before normalization.
- Supported operations are the catalogue's move, add, subtract, bitwise,
  SEXTH and shift keys, plus the ADD-double site variants. ADD/SUB define
  carry/borrow and signed overflow; moves, bitwise operations and shifts leave
  carry and overflow explicitly undefined. Zero and negative are computed for
  every successful result. SEXTH requires at least 16 bits. Shifts reject
  `shift < 0` or `shift >= width`. Unknown operations, unspecified widths,
  unsupported widths/signedness, out-of-domain operands and illegal shifts
  return faults rather than inventing a result.
- `evaluateEncoded(op, x, y, width, signedness)` is the execution-facing
  adapter. Registers are already canonical bit patterns; authored MOV
  immediates are range-checked for the selected width. Encoded empty/call
  sentinels are not arithmetic steps. `executeEncoded` remains the frozen
  32-bit legacy reference used by CORE-001 tests.

The browser/WASM `Int` is a signed 32-bit value. Therefore 8-bit and 16-bit
signed/unsigned evaluation and 32-bit signed evaluation are complete, while
32-bit unsigned input domains and 64-bit evaluation are explicit unsupported
boundaries. A 32-bit signed result still reports its full unsigned decimal
interpretation (for example `-1` also reads as `4294967295`) without claiming
that an unsigned 32-bit input range is supported.

## Finite width and arithmetic shift (BITS-004, 2026-12-22)

Instruction kind 30 adds `sar` (arithmetic right shift) beside kinds 24–29. It
uses the three-register `(destination, value, count)` layout with the same
high-coded encoding and project/definition/ABI/emission paths. Counts obey the
shift contract: zero is identity, negative or at/beyond-width counts return
`illegal-shift` without writing, and widths 8/16/32 are handled by the
evaluator rather than host shift defaults. `sar` fills vacated high bits from
the active width's sign bit; signedness controls interpretation, not the bit
movement. Carry and overflow remain explicitly undefined for `sar`.

Target lowering is portable `sar`, AArch64 `asr`, and RV64 `sra`. The compiled
target forms are accepted wherever another high-coded three-register operation
is accepted.

`src/inspect.bv` adds `bitArithmeticShiftFrame(value, width, count)` without
changing the existing `BitShiftFrame` shape. Its `BitStep` rows identify sign
fill as `1 (sign fill)` or `0 (zero fill)`, and its summary contrasts the
arithmetic result with logical `SHR` (at 8 bits, −4 >>a 1 is −2; logical SHR
would give 126). The Developer bit builder exposes SAR and a static sign-fill
frame; the Calculator adds `127 + 1 · s16` and `−4 SAR 1 · s8` presets.

Academy BITS-004 adds the *Opening · Finite width* chapter at stable indices
25–27: `width.wrap@1`, `width.sar@1`, and the versioned opening capstone
`calculator@2`. The latter compares 255+1 and 127+1 at eight and sixteen bits
with carry and overflow expectations, while legacy `calculator@1` fixtures and
storage keys remain unchanged. Academy grading compares expected and actual
register values by active-width bit pattern, so unsigned expectations such as
255 are not rewritten as canonical signed −1.

### Catalogue-backed step projection (CHIP-001, 2026-12-23)

The same catalogue now exposes four small pure projections for trace consumers:
`instructionReads`, `instructionWrites`, `instructionEffectKnown` and
`instructionIsBypass`. They retain both operand reads when an instruction aliases
the same register in A and B, report a destination write only when the catalogue
marks `writesDst`, and leave calls or unknown forms explicitly effect-unknown.
`src/trace.bv` uses these helpers to build the instructional machine lens; no
second effect table or per-architecture special case was added.

## Logical shifts, masks and static movement (BITS-003, 2026-12-22)

Instruction kinds 27–29 extend the high-coded form with `shl`, `shr` and `not`.
`shl` and `shr` use the three-register layout `(destination, value, count)`;
`not` uses `(destination, value)`. Existing kinds 4–6 supply the bounded
bitwise `and`, `or` and `xor` operations. Counts are canonical register bit
patterns: zero leaves the status unchanged, a negative count or any count at or
above the active width returns `illegal-shift`, and execution writes no
register on a fault. The evaluator never delegates to host shift defaults.
`not` complements inside the selected width; at 8 bits, `not 0x26` is
`0xD9`, and at 32 bits its operand is not sign-extended.

Target lowering follows the reviewed `.bad` core ISA: portable `shl`/`shr`/
`not`, AArch64 `lsl`/`lsr`/`mvn`, and RV64 `sll`/`srl`/`xori ..., -1`. The
project encoder, definitions, ABI destination tracking and both source
emitters accept the same high-coded fields as kinds 24–26.

`src/inspect.bv` exposes static `bitShiftFrame(value, width, count, left)` and
`bitLogicResult(a, b, width, op)` values. Each shift frame records ordered
`BitStep` rows with destination, source, resulting bit and adjacent destination
(`neighbor`), plus moved, zero-filled and shifted-out counts. `bitLogicResult`
records both inputs and the result bit pattern for `and`, `or`, `xor` and
bounded `not`; `packNibbles`/`unpackLowNibble`/`unpackHighNibble` cover all
16×16 nibble pairs. The Developer bit builder renders these values as static
Before/B/After frames, with an explicit neighbor rule and reduced-motion-safe
presentation.

## Bit representation and editing (BITS-002, 2026-12-22)

`src/inspect.bv` now exposes a pure `bitView(value, width)` projection for the
active width. It returns exact-width binary and hexadecimal strings, both
unsigned and signed decimal readings, ordered `BitTile` values and labelled
`BitNibble` slices (each with its four bits, bit indices, accessibility title
and hex digit). 8, 16 and 32 bits are supported; a value that does not fit the
selected width and a 64-bit request return an explicit unsupported view rather
than keeping only a low byte.

`toggleBit(value, width, bit)` flips one canonical active-width bit and returns
`{ ok, value, fault }`. It rejects out-of-range indices, unsupported widths and
out-of-width values without changing the input. The 32-bit sign bit uses
two's-complement arithmetic rather than constructing an out-of-range positive
literal, so the result stays a canonical browser i32.

The Developer calculator renders this model as the preview-only bit builder.
Manual toggles change only that preview; they never edit the document or saved
Academy attempts. `publish_exec_state` copies the written r0 bit pattern into
the same builder, so Step and Run drive the tiles from register writes. The
existing low-byte `#bits` readout and the calculator’s full-width `wideBits`
string remain intact for prior tests and narrow layouts.

## Profile register banks (REG-001, 2026-12-17)

`src/profiles.bv` is the reviewed profile metadata source consumed by the
instruction naming, editor inspector and operand-option labels:

- `profileSpec(profile)` describes Portable (logical), AArch64 (AAPCS64) and
  RV64 (LP64). `bankRegisters(profile)` returns the full-width target bank:
  AArch64 x0–x30 plus sp, xzr/wzr and pc; RV64 x0–x31 with their ABI names
  (zero, ra, sp, gp, tp, t0–t6, s0–s11, a0–a7), plus pc. Portable exposes
  logical r0, r1 and r2.
- `resolveRegister(profile, operand)` accepts logical names (`r0`/`r1`/`r2`),
  canonical names and aliases and returns `ResolvedRegister` with `ok`,
  `profile`, requested `operand`, `name`, `canonical`, `storageId`, `logical`
  input, `bitLo`/`bitHi`, `access`, `aliases`, `reserved`,
  `destinationAllowed`, `tracked`, `preserved`, `abi`, `fault` and `message`.
  AArch64 x0/r0 shares storage with the overlapping w0 alias (bits 0–31);
  RV64 a0/r0 shares storage with x10 (bits 0–63), a1/r1 with x11, and
  a2/r2 with x12.
  Unknown profiles, cross-profile names, unknown aliases and malformed
  register names fail explicitly.
- Reserved and special locations are described as metadata:
  AArch64 x18 (platform), sp, xzr/wzr (read-only zero) and pc; RV64 zero/x0
  (read-only), sp, gp, tp and pc. ABI roles record caller/callee preservation
  and argument/result/return/frame/global roles. Only the logical r0/r1/r2
  aliases are `tracked`; untracked registers never receive invented live
  values in the UI or execution state.
- `pinRegister(profile, operand, physical)` and `validatePin` accept a pin only
  when it names the selected profile's canonical full-width storage for that
  logical input (portable r0/r1/r2; AArch64 x0/x1/x2; RV64 a0/x10, a1/x11 and a2/x12).
  Partial aliases such as w0, wrong logical registers, unsupported remaps,
  unknown/cross-profile names and reserved or read-only destinations are
  rejected. `validatePinSet` additionally rejects duplicate storage pins.
- `operandLabel`, `registerMeta` and `reservedSummary` publish compact labels
  and metadata for the editor. `src/instructions.bv` delegates register naming
  to `logicalRegisterSpec`, so listing, emission and the inspector share one
  register source of truth.

The reviewed facts come from Briev's `config/bad-registers.dbvl` portable map
and ABI rows plus `config/abi/aapcs64.dbvl` and `config/abi/riscv64.dbvl`;
these are static application metadata, not a claim that the compiler exposes a
complete machine-readable register API.

## Decode today's values once

The following are temporary input fixtures, never a project format.

| Encoded value | Meaning |
|---|---|
| 0 | Empty slot, absent from the model |
| 601 | MOV r0, 6 |
| 611 | MOV r1, 6 |
| 2 | ADD r0, r0, r0 |
| 1112 | ADD r1, r1, r1 |
| 109 | Internal copy r0 from r1 in the symbolic sample |
| 10 | Inline call referencing the existing body |
| 10008, 20008, 30008 | Double r0 with RV64, AArch64 or both shifts |

Read the low digit first, handling the empty and call sentinels. Destination is the tens digit. MOV uses the whole remaining quotient as an unsigned literal. Ordinary register operands are the hundreds and thousands digits. Only kind 8 uses the high digits for override bits. Normalize unused operands, including SEXTH's spare B field, without rejecting reachable legacy values. Preserve the symbolic sample's authored text separately from its simulated copies.

## Validation and display

- Operands distinguish symbolic values, portable registers, physical registers scoped to a profile, special registers, integer literals with explicit width and signedness, label and definition references and structured addresses. Reject truncation and unresolved names. Unknown effects prevent unsupported execution and equivalence claims.
- The prototype accepts one to five decimal digits from 0 to 65535 for MOV. Binary operations read both inputs before writing the destination. SEXTH sign-extends the low 16 bits. Keep publication of writes atomic, including when a source aliases the destination.
- Portable r0, r1 and r2 map to AArch64 x0/x1/x2 and RV64 a0/a1/a2 (x10/x11/x12). The draft inspector shows prospective reads and writes. The last-write marker belongs to execution. Show the low byte separately from full-width values. Never synthesize unseen registers.
- An ADD with equal inputs may carry the existing LSL and SLLI alternatives. Changing one input must fail until all conflicting alternatives are removed. Check hidden targets too. The fact that two results agree does not establish matching live flags or clobbers.
- Symbols are allocated by the compiler. Report the allocated register only where trace or allocation evidence exists. Account for aliasing, preservation across calls, spills and raw clobbers. Pinning a physical register constrains that target. Reject conflicts and profile changes that invalidate pins.
- Specify fixed-width modular arithmetic, signed interpretation, shifts at and beyond width, rounding, saturation and floating-point exceptions per operation before exposing it. An implementation unable to represent the required width must report unsupported.

## Control catalogue (FLOW-001, 2026-12-18)

`src/instructions.bv` now catalogues the Briev-reviewed portable control family
with keys `label`, `jmp`, `jeq`, `jne`, `jlt`, `jle`, `jgt`, `jge`, `jlo`,
`jls`, `jhi` and `jhs` (kinds 11–22). `label` takes a name; `jmp` takes a
stable label ID; each conditional row takes register A, register B and a stable
label ID through the instruction's `symbol` operand. Conditional rows read both
registers before the branch and report the `compare` flag effect; label and
jump rows have no register writes. Equality and signed/unsigned ordering follow
the same width-aware relations used by `nextPC`.

The target columns match Briev's `.bad` core ISA: AArch64 renders `cmp` followed
by `b`/`b.eq`/`b.ne`/`b.lt`/`b.le`/`b.gt`/`b.ge`/`b.lo`/`b.ls`/`b.hi`/`b.hs`;
RV64 renders direct `beq`/`bne`/`blt`/`ble`/`bgt`/`bge`/`bltu`/`bgeu` branches
(with the reviewed swapped-operand forms for `jls` and `jhi`) and `j` for the
unconditional transfer. Portable source uses the mnemonic plus `r0`/`r1` and
the resolved label name.

`lookup` scans the twelve-row base catalogue first and materializes the control
rows only when the key is not found there. This keeps the straight-line editor
hot path at the same allocation profile as before FLOW-001; `catalogue()` still
returns the complete reviewed list for inspection and tests.


## Exact arithmetic workshop (BITS-001, 2026-12-22)

`src/instructions.bv` adds `mul` (kind 24), `div` (kind 25) and `mod` (kind 26)
as three-register operations on portable, AArch64 and RV64 profiles. They use a
shared high-coded integer representation — `kind * 50_000_000 + dst * 10_000 +
lhs * 100 + rhs` — so the legacy one-to-nine digit encodings stay frozen. The
same layout is accepted by the typed decoder, definitions, ABI destination
tracking and project exchange.

Evaluation and execution share `evaluateNormalizedMode`:

- MUL stores the low selected-width product (wrapping through `canonicalBits`).
- DIV returns a truncating-to-zero signed quotient; MOD returns a remainder
  with the dividend’s sign. Signed `MIN / -1` faults with `division-overflow`
  for both operations, and any zero divisor faults with `divide-by-zero`.
- With unsigned mode at 8 or 16 bits, DIV and MOD interpret the raw register
  bits as unsigned before dividing. Signedness 32 unsigned remains unsupported.
- Zero and negative describe the stored result. Carry and overflow remain
  explicitly undefined, matching moves, bitwise operations and shifts.

Portable emission spells `mul`, `div` and `mod`. AArch64 emits `mul`, `sdiv`
and `sdiv` + `msub`; the remainder sequence needs a destination distinct from
both sources, so `emit` rejects an aliased direct or substituted remainder with
`unqualified-remainder-alias` instead of publishing incorrect code. RV64 emits
`mul`, `div` and `rem`. AArch64 supports ordinary aliasing for MUL and DIV.

For definitions, the same three-register operand substitution applies to kinds
24–26. ABI signatures count a destination in r2 and track the resulting
clobbers. The bounded beginner domain is 0–12 riders, 0–9 credits, a largest
declared product of 108, and positive four-seat or three-seat capacities;
fixtures exclude division by zero.


## Memory forms (MEM-006, 2026-12-19)

`src/instructions.bv` adds a separate memory-form catalogue so the existing
legacy instruction encoding and v1 project fixtures stay unchanged.
`AddressExpression` form `0` is raw `base + index*scale + displacement` (only
`1/2/4/8` scales are legal); form `1` is a layout-typed field expression whose
stride and field offset come from MEM-004. `addressPlan` derives a single
shared formula for validation, emission and execution; `resolveAddress`
returns `ResolvedAddress` with the block ID, layout type, field identity,
address, width, row/field/relative offsets and effective alignment.

`memoryCatalogue()` contains `load.u8`, `load.s8`, `load.u16`, `load.s16`,
`load.u32`, `load.s32`, `store.u8`, `store.s8`, `store.u16`, `store.s16`,
`store.u32` and `store.s32`, all with profile mask `3` (Portable, AArch64 and
RV64) and 1/2/4-byte widths. `memoryLookup` applies profile availability;
`validateMemoryOp` rejects unknown or unavailable forms, invalid value
registers, unsupported widths and typed width mismatches. Target spellings
follow Briev's `.bad` core memory family (`ldrb`/`ldrsb`/`ldrh`/`ldrsh`,
`lbu`/`lb`/`lhu`/`lh`, `strb`/`strh`/`str`, `sb`/`sh`/`sw`) and portable
mnemonics (`ldub`, `lduh`, `lduw`, `stb`, `sth`, `stw`).

`Pointer` is a layout-typed liveness token. Before a typed access, execution
checks the pointer's layout generation, stride, region identity/bounds and
base-register agreement. Stale, unmapped, edited-layout and out-of-range
pointers fail before reading or writing any byte. Saturation lives in explicit
`saturateValue`/`saturatingAdd` helpers, so stores never silently clamp or
widen a field.
