# Academy · machine

Apply the [shared delivery contract](../ACADEMY.md) and [acceptance gates](../ACCEPTANCE.md) to every card. Files are starting points. Include the shared view and matching tests where applicable.

## BITS-001

**Exact arithmetic workshop** · Phase I

- **Requires** START-003 ISA-002
- **Files** `src/instructions.bv`, `src/execution.bv`, `src/emit.bv`
- **Interface** bounded integer operands → product, quotient, remainder
- **Deliver** Audit catalogue, model and both backends. Teach repeated groups, variable prices, whole cars and leftovers with nonnegative inputs and positive divisors.
- **Pass** Test zero riders, exact multiples, leftovers and largest declared product against independent arithmetic.
- **Reject or recover** Keep divide-by-zero out of beginner fixtures. Reject invalid operands and unqualified emissions explicitly.

## BITS-002

**Represent one value three ways** · Phase I

- **Requires** START-003
- **Files** `src/instructions.bv`, `src/inspect.bv`
- **Interface** value + active width → synchronized tiles
- **Deliver** Let the learner light bits to form numbers, then drive the same display from register writes. Add nibble grouping and hex, with labelled slices.
- **Pass** Toggle each position and round-trip all byte values. Check 0x26, leading zeroes, focus and narrow screens.
- **Reject or recover** A sliced display must never silently truncate the stored value or alter an attempt through inspection.

## BITS-003

**Shift, mask and pack** · Phase I

- **Requires** BITS-002
- **Files** `src/instructions.bv`, `src/execution.bv`, `src/emit.bv`
- **Interface** operands + width → bit movement and result
- **Deliver** Teach logical shifts, AND, OR, XOR and bounded complement before packing and extracting two settings. Provide static movement frames.
- **Pass** Trace 6 left, 13 right and every pair of nibbles. Repeat with motion off and check neighbors.
- **Reject or recover** Specify counts at zero, width and beyond per model. Never rely on host shift defaults.

## BITS-004

**Finite width and Calculator** · Phase I

- **Requires** BITS-001 BITS-003
- **Files** `src/academy.bv`, `src/instructions.bv`, `src/profiles.bv`
- **Interface** same bit pattern + interpretation → mathematical and stored results
- **Deliver** Teach unsigned wrap, two’s complement, carry versus overflow and arithmetic right shift. Restore the legacy Calculator challenge here.
- **Pass** Compare 255+1 and 127+1 at eight and sixteen bits, then shift negative four and replay old Calculator.
- **Reject or recover** Never display undefined flags as false or attribute teaching indicators to every target.

## CHIP-001

**Follow data through the processor** · Phase I

- **Requires** BITS-004
- **Files** `src/trace.bv`, `src/execution.bv`, `src/instructions.bv`
- **Interface** step event → register reads, ALU path, writeback and PC
- **Deliver** Build the progressive machine lens, one-bit majority carry, four-bit ripple and instruction fetch/decode sequence. Link each stage to the selected block.
- **Pass** Exercise all eight full-adder inputs, register copy bypass, aliased addition and a write-free step.
- **Reject or recover** No invented clock timings or fabricated physical addresses. Collapse the lens without losing position.

## PATH-001

**Next, labels and detours** · Phase II

- **Requires** CHIP-001 FLOW-001
- **Files** `src/flow.bv`, `src/execution.bv`, `src/editor.bv`
- **Interface** ordered blocks → predicted and actual successor
- **Deliver** Teach overwrite order, movable labels and unconditional jump in separate jobs. Tie PC marker to the stable instruction identity.
- **Pass** Insert above a label, move the destination, skip a reset and undo. Labels cost no executed step.
- **Reject or recover** Unresolved and duplicate labels point to the source edit. Never jump by stale row index.

## PATH-002

**Compare, branch and rejoin** · Phase II

- **Requires** PATH-001 DBG-001
- **Files** `src/flow.bv`, `src/trace.bv`, `src/academy.bv`
- **Interface** relation + branch → taken or fall-through trace
- **Deliver** Separate relation preview, branch choice, accidental overwrite, rejoin and equality boundary. Qualify equality form before exposing it.
- **Pass** Exercise less, equal and greater with both operand orders. Repair the door that closes immediately.
- **Reject or recover** Reject a final-state-only explanation when replay shows a later overwrite. Do not invent persistent flags.

## PATH-003

**First independent programs** · Phase II

- **Requires** PATH-002 ACA-002
- **Files** `src/academy.bv`, `src/execution.bv`, `src/flow.bv`
- **Interface** wallet and price or guess and secret → classified result
- **Deliver** Give a blank booth track, then adapt existing Guess fixtures. Add capacity placement with preserved arrivals and explicit boundary cases.
- **Pass** Test short, exact and surplus payment, both branch layouts and three guess outcomes. Retain secret and unchanged refusal state.
- **Reject or recover** Fixed guesses, mutated prices and fall-through corruption receive different trace feedback.

## PATH-004

**Loops and interactive guessing** · Phase II

- **Requires** PATH-003 INPUT-001
- **Files** `src/execution.bv`, `src/machine.bv`, `src/trace.bv`
- **Interface** bounded input stream + program → outputs and stop reason
- **Deliver** Teach backward edges, progress, zero trips, sum and repeated multiplication. Introduce input and output separately before repeated guesses.
- **Pass** Check immediate win, misses then win, exhausted input and deterministic replay from Reset.
- **Reject or recover** Budget exhaustion pauses safely with state intact. Distinguish waiting for input, halt, fault and budget.

## ISAED-001

**From blocks to instruction bytes** · Phase II

- **Requires** PATH-004 SYS-002
- **Files** `src/emit.bv`, `src/compare.bv`, `src/profiles.bv`
- **Interface** block ID → source spans, real bytes and disassembly
- **Deliver** Use a trusted booth fixture to teach assembly, encoding, labels, pseudo-operations and physical registers. Start with one target then expose the second.
- **Pass** Trace a constant, register copy and multi-instruction expansion. Decode one documented field and demonstrate RV64 x0.
- **Reject or recover** If only a preview exists label it. Never fabricate disassembly or execute untrusted native input.

## ISAED-002

**Port the booth with .bad** · Phase II

- **Requires** ISAED-001
- **Files** `src/emit.bv`, `src/compare.bv`, `src/runner.bv`, `src/profiles.bv`
- **Interface** portable contract + qualified targets → comparison report
- **Deliver** Compare AArch64 flag-based branches and RV64 register branches, constant materialization, upper bits and signedness. Add a targ override and portable fallback exercise.
- **Pass** Validate common outputs and preserved state on boundary fixtures. Change one target arm and locate the first divergence.
- **Reject or recover** Retain hidden overrides. Unsupported features stay unavailable. No claim of equivalence or speed from examples.
