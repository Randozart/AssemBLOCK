# Instructions, operands and targets

## The shared catalogue

Each operation has a stable key, aliases, category, searchable description, ordered operand roles, width and type rules, read/write sets, flag and memory effects, availability predicate, simulator handler and portable emitter. A profile identifies ISA, extensions, ABI, register aliases, reserved and special registers, alignment and byte order. Track support for edit, emit, assemble, link, emulate and trace independently. Unknown means unavailable until tested. A target adapter may supply a lowering or require an explicit alternative.

Use the Briev checkout's config/bad-isa.dbvl and config/bad-registers.dbvl and compiler fixtures as candidate inputs. Confirm their schema and version. Do not assume a complete machine-readable semantic API. Keep reviewed supplementary semantics in one BV catalogue, with provenance and drift tests. The palette, picker, inspector, Academy hints and simulator consume that catalogue. A target-specific rendering belongs in one adapter, never in the UI.

## Current catalogue (ISA-001, 2026-12-17)

`src/instructions.bv` is the reviewed supplementary catalogue. It preserves the CORE-001 legacy encodings while exposing stable operation keys (`mov.imm`, `add`, `add.double.aarch64`, `call.defined` ...), `lookup`, `validate`, `effects`, draft roles, simulation and target rendering. `catalogueProvenance()` records the review source: CORE-001's frozen fixtures, Briev's `.bad` core ISA and register configs (bad-dialect plan dated 2026-09-21), and compiler commit `b68306ffa`. For that review, the release compiler `brievc` SHA-256 was `3df3ececf927858526662f8cdfca9a30fee1c97b100db20cabe7056692b275e0`, `config/bad-isa.dbvl` was `ac047b04fc8551eb6d05f349ee062ed41b65f5d0b9c6802708a657355983da57`, and `config/bad-registers.dbvl` was `0322f922f880c362bfa1b255c1b83c4242b6e188ad34c9428bd4615907d60e9e`. `tests/instructions.bv` pins every starter form, availability state, draft role, alias effect and emission spelling; update the provenance and fixtures when these compiler inputs change.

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
- Portable r0 and r1 currently map to AArch64 x0 and x1 and RV64 a0 and a1 (x10 and x11). The draft inspector shows prospective reads and writes. The last-write marker belongs to execution. Show the low byte separately from full-width values. Never synthesize unseen registers.
- An ADD with equal inputs may carry the existing LSL and SLLI alternatives. Changing one input must fail until all conflicting alternatives are removed. Check hidden targets too. The fact that two results agree does not establish matching live flags or clobbers.
- Symbols are allocated by the compiler. Report the allocated register only where trace or allocation evidence exists. Account for aliasing, preservation across calls, spills and raw clobbers. Pinning a physical register constrains that target. Reject conflicts and profile changes that invalidate pins.
- Specify fixed-width modular arithmetic, signed interpretation, shifts at and beyond width, rounding, saturation and floating-point exceptions per operation before exposing it. An implementation unable to represent the required width must report unsupported.
