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

## Current implementation (MEM-001, 2026-12-18)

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
mapping. Byte storage, initialization masks, typed loads/stores and layout
belong to MEM-002 and later packages.
