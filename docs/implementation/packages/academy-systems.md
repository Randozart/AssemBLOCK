# Academy · systems

Apply the [shared delivery contract](../ACADEMY.md) and [acceptance gates](../ACCEPTANCE.md) to every card. Files are starting points. Include the shared view and matching tests where applicable.

## DATA-001

**First memory sidecar** · Phase III

- **Requires** ISAED-002 MEM-007
- **Files** `src/memory.bv`, `src/execution.bv`, `src/inspect.bv`
- **Interface** address + action → memory delta and register effects
- **Deliver** Expose a numbered strip beside the track. Teach one load, one store, read-modify-write and a guarded sale. Keep register and memory identities distinct.
- **Pass** Use data unequal to addresses. Rejected sale writes nothing. Reopen with same selection.
- **Reject or recover** An invalid address faults without partial mutation. No dedicated replacement lab.

## DATA-002

**Bytes to structured records** · Phase III

- **Requires** DATA-001 MEM-006
- **Files** `src/memory.bv`, `src/layout.bv`, `src/profiles.bv`
- **Interface** base + index × stride + field offset → checked address
- **Deliver** Teach word order, alignment policy, pointers, layouts, padding, stride and bounds separately.
- **Pass** Decode known bytes under both orders. Exercise first, last and padded records and profile-specific alignment.
- **Reject or recover** Reject negative, wrapped and one-past-end access before writing.

## DATA-003

**Inventory in the editor** · Phase III

- **Requires** DATA-002 ACA-003
- **Files** `src/academy.bv`, `src/history.bv`, `src/debug.bv`
- **Interface** program + seeded inventory → checked changes and reversible trace
- **Deliver** Replace the mandatory form with block-authored record updates. Introduce watchpoint and rewind in distinct repairs. Retain legacy replay.
- **Pass** Change record 7 and then a different record. Compare all unrelated bytes, rewind and replay.
- **Reject or recover** A hard-coded offset fails a varied index. A watchpoint on an unrelated field must stay silent.

## DATA-004

**Search and complexity** · Phase III

- **Requires** DATA-003
- **Files** `src/execution.bv`, `src/trace.bv`, `src/profiler.bv`
- **Interface** ordered and unordered arrays → index and operation counts
- **Deliver** Walk, scan, handle absence, maintain sorted order and halve an interval. Plot reads as input doubles.
- **Pass** Test empty, singleton, duplicates under a declared tie rule and absent keys. Count actual comparisons.
- **Reject or recover** Require the sorted precondition. Do not equate fewer reads with faster hardware.

## FUNC-001

**Definitions and calls** · Phase IV

- **Requires** DATA-003 DEF-001 ABI-001
- **Files** `src/definitions.bv`, `src/abi.bv`, `src/execution.bv`
- **Interface** routine + call site → expansion or call trace
- **Deliver** Extract pricing, parameterize it, compare inlining with a real call, then break a nested return deliberately.
- **Pass** Inspect two callers with different arguments and a changed definition. Show exact return site.
- **Reject or recover** Reject missing references, recursion outside budget and silent inlining presented as a call.

## FUNC-002

**Frames and calling conventions** · Phase IV

- **Requires** FUNC-001 MEM-008
- **Files** `src/stack.bv`, `src/abi.bv`, `src/profiles.bv`
- **Interface** caller contract + callee → frame trace and violations
- **Deliver** Teach reserve, restore, nested return address, empty pop, exhausted stack, alignment and saved registers. Contrast AArch64 and RV64 conventions.
- **Pass** Run a sentinel caller through success and refusal paths. Verify stack pointer, preserved registers and return PC.
- **Reject or recover** Report the first broken obligation and retain the pre-fault state.

## FUNC-003

**Modules, linking and reuse** · Phase IV

- **Requires** FUNC-002 PROJ-001 LIB-001 ACA-004
- **Files** `src/modules.bv`, `src/library.bv`, `src/emit.bv`, `src/project.bv`
- **Interface** modules + layout → linked booth with inventory
- **Deliver** Teach exports, references, sections, relocation, entry and zeroed storage. Wire the learner’s routine to a supplied caller and a reusable library. Migrate Tickets.
- **Pass** Relocate to two valid bases and replay a receipt with stock, money and preservation checks.
- **Reject or recover** Reject duplicate and unresolved symbols. Never silently replace a learner routine with a supplied solution.

## POOLLAB-001

**Bounded data structures** · Phase IV

- **Requires** DATA-004 FUNC-003 POOL-001
- **Files** `src/memory.bv`, `src/machine.bv`, `src/history.bv`
- **Interface** arena + operations → handles, occupancy and FIFO order
- **Deliver** Allocate, free, reuse, detect stale handles and build a bounded ring queue. Make the byte cost visible.
- **Pass** Seat a queue through multiple wraps, draining and filling to capacity.
- **Reject or recover** Reject double release, stale handle and full enqueue without changing the queue.

## DEVICE-001

**Devices and deterministic time** · Phase V

- **Requires** POOLLAB-001 VM-001 INPUT-001 TIME-001
- **Files** `src/machine.bv`, `src/execution.bv`, `src/trace.bv`
- **Interface** device profile + timed inputs → tick log
- **Deliver** Teach pressed versus held, polling, ready bits, serial output, ticks and replay. Finish with a timed gate.
- **Pass** Compare identical events at two redraw schedules and verify stable state and output order.
- **Reject or recover** Bound a never-ready device. Keep guest time independent of host render cadence.

## CORELAB-001

**Shared foundation graduation** · Phase V

- **Requires** DEVICE-001 START-004
- **Files** `src/academy.bv`, `src/project.bv`, `src/storage.bv`
- **Interface** saved routines + unseen gate workload → reproducible project
- **Deliver** Integrate a timed admission queue, inventory and reusable pricing. Provide entry snapshots for skipped practice. Deliver both branch launch points.
- **Pass** Reopen after a chapter change and reproduce receipts, remaining stock and FIFO order. Run fresh and returning learner journeys.
- **Reject or recover** Do not award authored credit for supplied components. Missing prerequisites offer focused practice without erasing work.
