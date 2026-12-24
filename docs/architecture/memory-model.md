# Address spaces, layout and memory effects

Model a machine address as an unsigned value with an explicit target width and address space. A region owns start, byte length, permissions, alignment policy, bytes, initialization state, lifetime and a stable region ID. Keep mappings ordered and nonoverlapping for the initial RAM implementation. Separate RAM, read-only data, executable code, stack and devices. Do not expose host addresses.

## Access protocol

1. Evaluate base, index, scale and displacement according to profile rules. Reject unrepresentable arithmetic before indexing storage. Locate the containing region using the original address.
2. Check liveness, permissions and the entire half-open access using offset within region and width no greater than length minus offset. Reject zero width, wraparound or crossing a region boundary. Validate alignment per profile. Diagnose unknown or unsupported device access.
3. Reads check initialization and decode bytes with explicit endianness. Apply sign or zero extension after decoding. Writes stage all bytes before commit, record old initialization bits and mark only written bytes initialized. A rejected access leaves bytes, PC and committed history unchanged.
4. A watchpoint observes touched ranges and stops after the committed access in the initial design. Handle partial overlap once. A reverse step restores data and initialization state and suppresses duplicate external effects.

## Layout contract

A layout supplies ordered field names, types, sizes, alignments, byte offsets and final stride. Natural layout rounds each field up to its alignment and the final size to maximum alignment. Packed layout is explicit. Check duplicate fields, overflow, invalid alignment and unsupported misalignment. Rerun dependent validation when layout changes. Show padding and generated addresses in the inspector.

Reference guest uses offsets 0, 2, 4, 5, 6, 7 and 8 with widths 2, 2, 1, 1, 1, 1 and 4. With maximum alignment 4 the stride is 12. Guest 7 hunger is byte 89 relative to base. Updating 254 twice with saturation yields 255, leaving every other byte unchanged. This teaching fixture differs from the compiler example's 24-byte record.

## Stack and allocations

A profile specifies growth direction, frame alignment, return mechanism and preserved registers. Check stack bounds on push, frame entry and return. Distinguish saved state from inferred views. Pools and arenas invalidate outstanding handles on release or reset. Track generation or equivalent evidence to catch stale handles. Device-backed memory must declare replay behavior before permitting reversal. See [memory packages](../implementation/packages/memory.md).

## Current implementation (MEM-001 + MEM-002 + MEM-003 + MEM-004 + MEM-005 + MEM-006 + MEM-007, 2026-12-19)

`src/memory.bv` is the first pure address-space implementation. Addresses are
nonnegative unsigned values in Briev's `Int` carrier with explicit widths 8,
16 or 32 bits; no host pointer or native address is exposed. A `Permissions`
record carries `canRead`, `canWrite` and `canExecute`. A `Region` owns a
stable `id`, display `name`, `kind` (`"ram"` in this package), `start`,
positive `length`, permissions and a positive power-of-two `alignment`. An
`AddressSpace` owns an id, address width and regions kept in ascending start
order. Values are immutable: rejected or successful mappings return new space
values without mutating the input.

`map(space, region) -> Result<AddressSpace, List<Diagnostic>>` validates the
supported width, RAM kind, nonempty unique region id, positive length,
alignment, start-in-width, alignment of the start and half-open interval fit.
For width 32, regions may occupy the final bytes and end exactly at `2^32`;
any actual wrap past `2^32` is `address-wrap`. Overlap is tested by unsigned
membership of one region's start inside the other, so adjacent regions
`[a,b)` and `[b,c)` map cleanly while overlapping starts/ranges return
`region-overlap`. Error codes include `unsupported-address-width`,
`unsupported-region-kind`, `missing-region-id`, `duplicate-region-id`,
`zero-length`, `invalid-length`, `invalid-alignment`, `address-out-of-range`,
`misaligned-region` and `address-wrap`.

`locate(space, address, width) -> Result<Location, List<Diagnostic>>` resolves
a positive byte width using checked unsigned arithmetic. Zero width is
`invalid-access-width`; an access extending past the address-space limit is
`address-wrap`; absent regions are `unmapped`; an access that starts inside a
region but crosses its exclusive end is `region-boundary`. Successful results
return the containing `Region`, exact byte `offset` and `width`. The first byte
of a region has offset `0`, the last byte has offset `length - 1`, and the
shared boundary between adjacent regions belongs to the higher region.
`locateFor(space, address, width, access)` adds `read`/`write`/`execute`
permission checks (`permission-denied` or `invalid-access`); `regionAllows`
exposes the same predicate for later MEM-002 operations.

`unmap(space, regionId) -> Result<AddressSpace, List<Diagnostic>>` removes only
the named region and returns `missing-region` when absent. A locate after unmap
returns `unmapped`, and the original space value still contains its prior
mapping.

MEM-002 stores bytes in sparse 32-byte `MemoryPage` records owned by each
`Region`. A page has a region-relative `index`, a 32-entry `bytes` list and a
32-bit `initializedMask`; absent pages and clear mask bits are uninitialized,
not zero. Writes rebuild only the page and containing lists, so mapped and
stored values remain immutable. Mapping preserves supplied pages and `unmap`
removes the region together with its storage.

`load(space, address, width, signedness) -> Result<LoadedValue,
List<Diagnostic>>` accepts byte widths `1`, `2` and `4` and signedness `0`
(unsigned) or `1` (signed). It locates the whole range with `"read"`
permission, rejects any clear initialization bit as `uninitialized`, and
decodes little-endian bytes into `LoadedValue.bits` (canonical raw value) and
`LoadedValue.value` (the same value or sign-extended for signed reads).
Invalid signedness, zero/unsupported widths, wrapping or mismatched ranges and
permission faults reuse the typed diagnostic path. Storing byte `0x80` yields
bits `128` with unsigned value `128` and signed value `-128`.

MEM-003 makes byte order and alignment profile policy explicit in
`src/profiles.bv`. `accessProfile(profile)` maps Portable (0) to little-endian,
permissive alignment; AArch64 (1) and RV64 (2) to little-endian, strict natural
alignment; and unknown profiles to `unknown` byte order with strict alignment.
`byteOrderedProfile(profile, order)` derives an explicit candidate (for
example big-endian) without renumbering profiles, while
`byteOrderSupported` accepts only `little` and `big`. `AccessType` carries
width and signedness, and `accessPolicy(profile, address, type)` returns
`AccessPolicy` with the required alignment (1, 2 or 4 bytes), `aligned`,
extension mode (`zero` or `sign`), `allowed`, and a precise
`fault`/`message`. Unknown byte order, unsupported width, invalid signedness
and strict misalignment are rejected there before any storage lookup.

`loadWithPolicy(space, address, width, signedness, profile)` and
`storeWithPolicy(space, address, bytes, profile)` use that policy before
locating or staging data. `storeValueWithPolicy(space, address, bits, width,
profile)` and `encodeForProfile(bits, width, profile)` first reject a value
outside the selected width as `value-out-of-range`, then encode canonical bits
in profile order; `bytesToHex` renders bytes (`0x1234` is `3412` little and
`1234` big). Loads decode in the profile order before sign/zero extension, so
raw `bits` stays canonical and signed values match across byte orders.
`load` and `store` remain backward-compatible wrappers over the Portable
little-endian permissive policy. Faults return no delta and leave the input
space, pages, masks and neighbors unchanged.

`store(space, address, bytes) -> Result<StoreResult, List<Diagnostic>>` treats
`bytes::Length` as width, accepts the same 1/2/4-byte widths, and requires each
input byte in `0..255`. It validates width, bytes and `"write"` location before
staging page replacements. Success returns a new `AddressSpace` and a
`MemoryDelta` containing the region id, address, width, previous bytes,
previous initialization flags and new bytes. A fault returns no delta and
leaves the input space, its pages, neighbors and masks unchanged.

MEM-004 adds the pure layout engine in `src/layout.bv`. `FieldSpec` carries a
name, byte width (`1`, `2`, `4` or `8`) and an explicit positive power-of-two
alignment up to 8. `layout(fields, packing, profile)` validates the known
profile, packing mode, nonempty unique names, widths and alignments before
returning ordered `FieldLayout` records with `offset`, `paddingBefore`,
declared and effective alignment. Natural layouts align each field to its
declared alignment and round the final stride up to the maximum field
alignment. Explicit packed layouts place fields contiguously with effective
alignment 1, maximum alignment 1 and no padding. Each layout records payload
bytes, padding bytes, stride, and the selected profile's id, name, byte order
and strict-alignment bit.

The 12-byte teaching layout places `position_x`, `position_y`, `happiness`,
`hunger`, `energy`, `state` and `money` at offsets 0, 2, 4, 5, 6, 7 and 8 with
stride 12; guest 7 hunger is relative offset 89. The compiler Guest fixture
(`happiness` 8 bytes, `wallet` 8 bytes, `visits` 2 bytes) has natural offsets
0, 8 and 16 with stride 24 and six padding bytes; the same fixture packed has
stride 18 with effective alignment 1.

`indexedOffset(layout, index, count) -> Result<Int, List<Diagnostic>>` rejects
negative counts, out-of-range indices and stride multiplication overflow.
`fieldAddress(layout, base, index, count, fieldName)` returns a `FieldAddress`
with base/index/row/relative offsets, width and effective alignment. It rejects
negative bases, unknown fields and address overflow; strict profiles also
require the array base to be aligned to the layout's maximum alignment. Faults
leave all callers and layout values untouched.

MEM-005 adds persisted `LayoutType` and `LayoutUse` records plus the pure
`previewLayoutEdit(types, typeId, draft, uses)` operation. A preview validates
the draft, computes field shifts (offset, width, alignment and padding),
stride/padding deltas, and the subset of dependent uses affected by a field or
stride change. Deleting a field named by a use returns
`deleted-referenced-field` with the offending expression and leaves the
committed layout unchanged.

The Developer workbench edits a draft's order, width and alignment, renders a
byte ruler with field and padding cells, highlights changed field rows and
affected uses, and commits only through validation. Apply records an in-session
undo snapshot and autosaves; Undo restores the snapshot and autosaves; reload
rehydrates layouts and uses from the project. The optional project `layout`
extension uses stable slug ids (`guest`, `guest-compiler`,
`use-guest-hunger`, …) and is omitted when empty. Typed field accesses remain
MEM-006.


## Typed address expressions and pointers (MEM-006, 2026-12-19)

`src/instructions.bv` now defines `AddressExpression`, `AddressPlan`,
`ResolvedAddress`, `RegisterValues`, `MemoryInstruction`, `MemoryOpSpec` and
`Pointer`, plus `addressPlan`, `resolveAddress`, `memoryCatalogue`,
`memoryLookup`, `validateMemoryOp`, `saturateValue`, `saturatingAdd` and
`memoryStoreBits`. Address form `0` is an explicit raw LEA:
`base + index*scale + displacement`, with the architectural scale set
`1/2/4/8` enforced as `invalid-scale` and checked unsigned/index arithmetic
returning `address-overflow` or `address-underflow` before any memory lookup.
Form `1` is a typed layout field expression: it names a layout type, field,
base/index registers (or an immediate index) and array count; stride and field
offset are derived from the selected MEM-004 `Layout`, so callers cannot widen
or shift a field by accident. Typed resolution returns the block ID, layout
type, field name, exact address, field width, row/field/relative offsets and
effective alignment. Guest 7 hunger resolves to relative offset 89
(`7*12 + 5`), absolute `4096 + 89 = 4185` with width 1.

A `Pointer` records its id, region id, base, region start/length, layout type,
layout generation, stride and element count. `validatePointer` checks the
pointer's generation, region liveness/bounds and stride before an access.
Unmapped regions, replaced bounds, edited layout generations, pointer bases
outside the region, a span crossing the region end, or a pointer base that
disagrees with the live base register fail with `stale-pointer`,
`pointer-out-of-range`, `misaligned-layout-base`, `address-overflow`, `layout-mismatch` or
`pointer-base-mismatch`. No register, byte or initialization bit changes on a
fault.

`memoryCatalogue()` publishes twelve profile-supported typed forms:
`load.u8/s8/u16/s16/u32/s32` and `store.u8/s8/u16/s16/u32/s32`. Portable
rendering uses `ldub/ldb/lduh/ldh/lduw/ldw` and
`stb/stb/sth/sth/stw/stw`; AArch64 renders `ldrb/ldrsb/ldrh/ldrsh/ldr/ldrsw`
and `strb/strh/str`, while RV64 renders `lbu/lb/lhu/lh/lwu/lw` and
`sb/sh/sw`. Validation rejects unavailable profiles, unsupported widths,
bad registers and any typed access whose requested width differs from the
field width (`width-mismatch`), so a store can never silently emit wider than
requested. The runtime applies MEM-003 alignment and byte-order policy through
the existing `loadWithPolicy`/`storeValueWithPolicy` paths. Saturation is
explicit rather than an implicit truncation: `saturateValue(254, 1, 0)` stays
254, `saturatingAdd(254, 1, 1, 0)` yields 255, and further increments clamp at
255.


## Memory inspector (MEM-007, 2026-12-19)

`src/inspect.bv` provides a pure byte-window inspector over an immutable
`InspectMemory` snapshot (`regionId`, `regionStart`, `regionLength`,
`regionMapped`, `bytes`, `initialized`). `inspectMemoryFromSpace` adapts a
MEM-003 `AddressSpace` region once; `inspect(memory, offset, length, event)`
renders at most 64 cells without touching live storage or any device. Each
`InspectByteCell` carries an explicit state (`zero`, `value`, `unknown` for
mapped-but-uninitialized or `unmapped` for addresses outside the snapshot),
initialization and mapping flags, a hex display (`00` for zero, `??` for
unknown, `--` for unmapped), and read/write/changed/current-selection facts.
Unknown and unmapped bytes are therefore never rendered as zero.

`InspectEvent` records a committed access (`instructionId`, `blockId`,
`layoutTypeId`, `fieldName`, `op`, `address`, `width`, read/written bits, kind
`read`/`write` and a per-byte `changedMask`). The inspector highlights only the
matching range; `inspectFields` maps a selected layout's field specs to exact
byte offsets and value readouts, and `inspectWorkspace` combines cells, fields,
counts and a summary. `inspectUpdateGuestHunger` performs an explicit
read/saturate/store against the snapshot: it reads guest 7 hunger at offset 89
(address 4185), increments 254 to 255 with `saturatingAdd`, records read and
write events with a one-byte changed mask and leaves all other bytes
untouched. A second update at 255 records zero changed bytes.

Developer includes a **Byte inspector** workbench (MEM-007) using the current
guest layout: guest-pointer chips select `guest[i]` and move the pointer
summary, typed field rows show offset/width/value and jump directly to their
bytes (guest 7 hunger jumps to byte 89), and a fixed 24-cell horizontal byte
strip distinguishes zero, value, unknown and unmapped cells with read/write
event selection. The strip scrolls internally; scrolling only changes
presentation state and never calls `inspect`, issues a read or mutates the
event history or bytes. The workbench rebuilds its deterministic sample when
the committed layout signature changes and stays inside portrait and desktop
widths.

## Stack visualization (MEM-008, 2026-12-19)

`src/stack.bv` defines the profile stack model: `StackProfile`, `StackFrame`,
`StackMachine`, `StackOp`, `StackEventResult` and `StackRow`, plus
`stackProfile`, `newStackMachine`, `stackEvent`, `stackFrames` and
`stackRows`. Portable (0) uses `sp`/`fp`, region `portable-stack`
`0x7F00–0x8000`, 8-byte alignment and initial `sp = 0x7FF8`; AArch64 (1) uses
`sp`/`x29`, region `aarch64-stack`, 16-byte alignment and initial
`sp = 0x7FF0`; RV64 (2) uses `sp`/`s0`, region `rv64-stack`, 16-byte
alignment and the same initial `sp`. All three grow downward and carry 4-byte
little-endian words. Each new machine initializes the caller return word
`0x401000` at its initial pointer without recording an observed frame, so the
caller appears as an inferred slot.

`stackEvent(profile, operation, machine) -> StackEventResult` is pure. Push
allocates `pointer + direction * alignment`, checks the full region, alignment
and 32-bit value, writes four little-endian bytes, marks exactly those bytes
initialized and appends an observed `push` frame. Pop requires the observed top
to be a push, reads the aligned initialized word, restores the pointer by one
alignment step and leaves the bytes (lazy pop). Enter allocates an aligned
frame marker with a return address and an observed `frame` record covering the
whole frame size; leave restores the pointer and removes that observed marker.
Underflow, overflow, bad alignment, invalid values or frame sizes,
uninitialized slots and mismatched frame operations return `ok == false` with
the original pointer, bytes, initialization flags and observed frames intact
and an empty delta.

`stackFrames` merges observed frames with inferred frames found by scanning
aligned initialized 4-byte slots not covered by an observed record.
`stackRows` orders rows from higher to lower addresses for downward stacks,
marks `observed`, `inferred` and `current`, and adds a current-pointer row when
no frame covers the pointer.

The Developer **Stack visualizer** starts on Portable and shows profile chips,
pointer and region metadata, push/pop, enter/leave frame, reset and a
non-mutating bad-alignment probe. AArch64 and RV64 chips follow the existing
hidden-until-added architecture tracks; removing the active architecture
restores Portable. It renders observed and inferred frames distinctly with an orange SP
edge and scrolls internally in portrait and desktop layouts. The current WASM
backend lowers Briev `Int` to signed 32-bit; the lab therefore documents a
decimal input domain of `0–2147483647` while continuing to store full 4-byte
little-endian words, so native tests and the browser share identical semantics.

## Memory watchpoints (MEM-009, 2026-12-19)

`src/memory.bv` defines `MemoryAccess` and `WatchpointSubscription` plus the
pure range/kind matcher. A `MemoryAccess` carries its instruction and block
identity, address, width, `read`/`write` kind, committed flag, read/written
bits and `MemoryDelta`. A subscription carries a stable ID, half-open address
range, kind (`read`, `write`, `any` or `either`) and enabled flag.

`matchWatchpoints(access, subscriptions) -> List<String>` returns unique,
ordered subscription IDs. It matches only committed read/write accesses with
valid positive ranges against enabled, identified subscriptions whose kind is
compatible and whose half-open range overlaps the access. A two-byte access
partly overlapping a one-byte subscription yields one hit ID; overlapping
duplicate IDs are collapsed once while distinct matching IDs retain
subscription order. Adjacent ranges, zero/negative lengths, invalid kinds,
disabled subscriptions and uncommitted inspector reads never match.
`watchOverlapLength` exposes the exact overlapping byte count for valid ranges.
The matcher uses the shared signed-safe address bound so the browser's signed
i32 `Int` never wraps a range comparison.

`src/debug.bv` adds `MemoryWatchResult` and
`executeMemoryWatched(session, instruction, pointer, subscriptions)` around
MEM-006's `executeMemory`. A successful memory step is converted to a
committed `MemoryAccess`, matched after its delta has been staged and accepted,
and returns `stop == "watchpoint"` with `pauseCount == 1` even when several
distinct subscriptions overlap. The result carries the post-access session,
unique `hitIds`, the responsible `access.blockId`/`instructionId`, and a
message. A failed store returns `ok == false`, `stop == "fault"`,
`pauseCount == 0` and no hit IDs while leaving memory and registers unchanged.
This provides one pause per committed access rather than one per matching byte
or subscription; no workbench UI is added by this package.

## Reversible memory history (MEM-010, 2026-12-19)

`src/history.bv` defines `HistorySnapshot`, `HistoryDelta`, `HistoryEvent`,
`ReversibleSession`, `HistoryRecord`, `HistoryRewind` and `HistoryReplay`.
A snapshot captures revision, PC, `r0`/`r1`, the immutable `AddressSpace`
(including every page's bytes and initialization mask) and the complete
`StackMachine` (pointer, bytes, initialization flags and observed frames).
A `HistoryDelta` records the `MemoryDelta` list plus before/after PC,
registers, stack pointer, stack bytes and stack initialization flags.

`historyRecord(session, record)` appends an event whose index is the new
committed prefix length, computes its deltas from the previous and recorded
snapshots, increments the monotonic `externalEffects` count for external
device events, and enforces the session's event limit. When the limit is
exceeded the oldest event is dropped, its snapshot becomes the new base and
the retained-history boundary advances. The public state after every write,
initialization change and stack operation is therefore exact, including bytes
that were previously uninitialized.

`rewind(session, eventIndex)` restores the snapshot after `eventIndex`
committed events and truncates later events so subsequent recording forms a
branch after an edit. An index below `dropped` returns `history-boundary` with
the retained bounds; an index above `nextIndex` returns `future-boundary`.
Discarded external events are reported in `suppressedExternal` but
`externalEffects` stays monotonic. `historyReplay(session, eventIndex)` is the
non-destructive equivalent for deterministic replay: it reconstructs the exact
prefix, reports retained events replayed and suppressed external events in that
prefix, and never increments or reissues external effects. `MemorySession`
adapters live in `src/execution.bv`; `memorySnapshotForHistory` captures a
memory session with caller-supplied PC/revision and `memorySessionFromHistory`
restores exact space bytes, initialization, registers and preserves profile and
layout metadata. No workbench UI is added by this package.

## Inventory project and reversible sale (ACA-003, 2026-12-19)

`inventoryLayout()` in `src/academy.bv` defines the teaching structure
(`sku` u16 @0, `quantity` u8 @2, one padding byte, `price` u32 @4; stride 8,
max alignment 4). `inventoryFixture(layout, index, operation)` validates the
record range and operation, seeds a deterministic ten-record `AddressSpace` at
base 4096, loads `record[index].quantity` through a typed MEM-006 indexed
address, commits a watched store through MEM-009, records the event in
MEM-010 history, rewinds to the base snapshot and compares every byte outside
the target quantity field. The result carries the expected `MemoryDelta`,
before/after/restored values and record hex snapshots, watch hit IDs, rewind
and unrelated-record flags, a compared-byte count and a 0–3 score.

For record 7 the field address is `4096 + 7*8 + 2 = 4154`; a Restock +2
changes quantity 65 → 67 and the rewind restores 65 with all 79 unrelated
bytes identical, including the previously initialized padding and other
records. Invalid indices (`index-out-of-range`), operations, amounts, sale
underflow and quantity overflow return zero-score explanations without a
memory delta. Academy's Inventory lab exposes the same operation, watchpoint
and rewind steps; out-of-range checks leave the saved best and attempt list
unchanged.

## First memory sidecar (DATA-001, 2026-12-24)

`MemoryAction { kind, address, amount }` in `src/memory.bv` names an
absolute byte address plus one sidecar action (`load`, `store`, `rmw` or
`sale`). `mapByteRegion` seeds one RAM region atomically through the ordinary
immutable `map`/`store` path. The sidecar's seed region at `0x1000` contains
eight data bytes deliberately unlike their addresses: `0x1003` holds `37`,
`0x1002` holds `8`, `0x1001` holds `20` and `0x1004` holds stock `3`.

`applyMemoryAction(session, action)` in `src/execution.bv` keeps the
`MemorySession` register carrier and the immutable `AddressSpace` separate.
Load changes `r0` and reports no memory delta; store writes one byte from `r0`
and returns the exact `MemoryDelta`; read-modify-write loads, adds the explicit
operand, validates the 0–255 byte range and only then stores; sale pre-reads
stock, commits `request -> stock - request` and sets `r0` to the sold count
while preserving `r1`/`r2`, or returns `status == "refused"` with the original session, empty delta
and no write when stock is insufficient. Every invalid address, out-of-range
store/RMW result, invalid request or unknown action returns `status == "fault"`
with the original state byte-for-byte unchanged. `src/inspect.bv` projects the
same snapshot into numbered `InspectStripCell` rows carrying address text,
data, hex and selected/highlight facts without reading devices.
