# Memory and reversible state

[memory-model](../../architecture/memory-model.md) · [execution-model](../../architecture/execution-model.md) · [instruction-model](../../architecture/instruction-model.md)

[Queue and state](../DEPENDENCIES.md) · [Required completion checks](../ACCEPTANCE.md) · [Record a handoff](../PROGRESS.md)

Paths are relative to the repository root. Add focused regression fixtures under tests/ or extend smoke.cjs. Every card inherits the shared acceptance rules. Keep proposed modules aligned with existing boundaries when earlier packages have established different paths.

## MEM-001

**Virtual address space** · Phase III

- **Requires** RUN-001
- **Files** `src/memory.bv`, `tests/memory/`
- **Interface** map(space, region) → new space or fault. locate(space, address, width) → region and offset
- **Deliver** Implement map, locate and unmap with checked unsigned address arithmetic and region permissions. Start with RAM.
- **Pass** Map adjacent regions and resolve their first and last bytes exactly.
- **Reject or recover** Reject overlapping mappings, wraparound, zero length and use after unmap.

## MEM-002

**Typed reads and writes** · Phase III

- **Requires** MEM-001 ISA-002
- **Files** `src/memory.bv`
- **Interface** load(space, address, width, signedness) → bits or fault. store(space, address, bytes) → delta or fault
- **Deliver** Implement atomic load and store of supported widths with byte initialization masks and signed extension.
- **Pass** Store 0x80 as one byte. Load it as 128 unsigned and −128 signed. Check untouched neighbors.
- **Reject or recover** A cross-boundary store or write to read-only memory changes no bytes. Reject uninitialized reads.

## MEM-003

**Endianness and alignment** · Phase III

- **Requires** MEM-002
- **Files** `src/memory.bv`, `src/profiles.bv`
- **Interface** accessPolicy(profile, address, type) → alignment result, order and extension
- **Deliver** Pass byte order and alignment policy into each typed access. Surface precise faults in the run event.
- **Pass** 0x1234 yields 34 12 in little-endian and 12 34 in big-endian hex. Verify unaligned access on a permissive profile.
- **Reject or recover** Strict alignment faults before changing PC or data. Reject unknown byte order.

## MEM-004

**Structure layout engine** · Phase III

- **Requires** MEM-003
- **Files** `src/layout.bv`, `tests/layout/`
- **Interface** layout(fields, packing, profile) → offsets, padding, alignment and stride
- **Deliver** Compute field offsets, padding, stride and checked array indexing for natural and explicit packed layouts.
- **Pass** Reproduce the 12-byte teaching layout and the distinct 24-byte compiler fixture. Guest 7 hunger is at relative offset 89.
- **Reject or recover** Reject duplicate names, overflow, invalid alignment and unsupported packing.

## MEM-005

**Visual structure editor** · Phase III

- **Requires** MEM-004 SAVE-001
- **Files** `src/layout.bv`, `index.rbv`, `src/project.bv`
- **Interface** previewLayoutEdit(typeId, draft) → layout diff and affected references
- **Deliver** Edit and persist field order, widths and alignment. Show byte ruler and padding. Revalidate dependent uses before applying.
- **Pass** Reorder a field, preview changed addresses, undo and reopen the layout.
- **Reject or recover** Deleting a referenced field produces a repairable diagnostic without corrupting the last valid layout.

## MEM-006

**Address and pointer operands** · Phase III

- **Requires** MEM-004 REG-001 SRC-001
- **Files** `src/instructions.bv`, `src/emit.bv`, `src/execution.bv`
- **Interface** resolveAddress(expression, registers, layout) → address, access width and field identity
- **Deliver** Add typed address expressions and profile-supported load/store forms. Map each access to the block and field.
- **Pass** Read guest hunger, saturate 254 at 255 and compare the complete surrounding record on supported targets.
- **Reject or recover** Reject invalid scale, stale pointer and address overflow. Never emit a wider store than requested.

## MEM-007

**Memory inspector** · Phase III

- **Requires** MEM-005 MEM-006
- **Files** `index.rbv`, `src/inspect.bv`
- **Interface** inspect(regionId, offset, length, event) → byte cells, initialization and highlights
- **Deliver** Render a windowed byte grid, typed field view and register pointer navigation. Highlight reads and writes from committed events.
- **Pass** Select guest 7 and jump to byte 89. Show exactly one changed byte after the update.
- **Reject or recover** Display unmapped and unknown bytes distinctly from zero. Scrolling never triggers device reads.

## MEM-008

**Stack visualization** · Phase III

- **Requires** MEM-007 REG-001
- **Files** `src/stack.bv`, `index.rbv`
- **Interface** stackEvent(profile, operation, machine) → frame and memory delta or fault
- **Deliver** Introduce a profile-defined stack region, pointer, direction, alignment and frame markers. Distinguish observed from inferred frames.
- **Pass** Push and pop two values, inspect addresses and verify restoration of the starting pointer.
- **Reject or recover** Underflow, overflow and bad alignment leave memory intact.

## MEM-009

**Memory watchpoints** · Phase III

- **Requires** MEM-007 DBG-001
- **Files** `src/debug.bv`, `src/memory.bv`
- **Interface** matchWatchpoints(access, subscriptions) → unique hit IDs
- **Deliver** Filter committed access events by address range, read/write kind and overlap. Pause once after the access.
- **Pass** A two-byte store partly overlapping a one-byte watch stops exactly once at the responsible block.
- **Reject or recover** A failed store, adjacent range or inspector read never triggers a committed-write watch.

## MEM-010

**Reversible memory history** · Phase III

- **Requires** MEM-008 MEM-009
- **Files** `src/history.bv`, `src/execution.bv`
- **Interface** rewind(session, eventIndex) → restored state or retained-history boundary
- **Deliver** Store bounded snapshots and deltas for bytes, initialization, registers, PC and stack. Replay with a branch after edit.
- **Pass** Rewind a sale and restore wallet, ledger, stack and previously uninitialized bytes. Replay reproduces the same state.
- **Reject or recover** Reject reversal beyond retained history. Replaying a device event cannot duplicate external effects.

## ACA-003

**Inventory project** · Phase III

- **Requires** ACA-002 MEM-010
- **Files** `lessons/inventory/`, `src/academy.bv`
- **Interface** inventoryFixture(layout, index, operation) → expected byte deltas and score
- **Deliver** Build an inventory assignment with a structure, indexed array and watched store.
- **Pass** Inspect record 7, perform an update and reverse it. Compare all unrelated records.
- **Reject or recover** Out-of-range selection produces a useful explanation and leaves the saved attempt intact.
