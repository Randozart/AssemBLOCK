---
schema: "codex-work-plan/v1"
created_at: "2026-12-18T21:03:18+01:00"
timezone: "Europe/Amsterdam"
status: "completed"
baseline_commit: "779bcb554d28c7f9fe97f86217ca883c1f831f78"
supersedes: []
superseded_by: []
related: ["docs/plans/2026-12-18-204748-aca-002-number-guessing-campaign.md"]
---

# mem-001-virtual-address-space

## Purpose

Implement MEM-001: a pure, typed virtual address-space foundation in
`src/memory.bv` with explicit address widths, permissions, stable region IDs,
mapping, lookup and unmapping. Mapping must reject zero/negative lengths,
overflow or wraparound, misalignment, duplicates, unsupported kinds and
overlapping regions; locating an access must reject zero width, wraparound,
cross-region access, unmapped addresses and permission violations. Start with
RAM and keep unmapped access recoverable.

## Baseline and scope

Baseline is clean `main` at `779bcb554d28c7f9fe97f86217ca883c1f831f78`
(ACA-002 complete and deployed). `src/memory.bv` does not yet exist; memory is
only described in `docs/architecture/memory-model.md` and `EffectSet.memory`
metadata. This package adds the address-space model and its focused fixtures in
`tests/memory/`, wires them into `make test`, and documents the implemented
contract. Typed byte reads/writes, structure layout, stacks and device windows
belong to MEM-002 and later packages.

## Design

- `Permissions { read, write, execute }`, `Region { id, name, kind, start,
  length, permissions, alignment }`, `Location { region, offset, width }` and
  `AddressSpace { id, addressWidth, regions }`. Supported address widths are
  8, 16 and 32 bits; `kind` is `"ram"` for this package. Regions are stored in
  ascending unsigned start order and the input space is immutable.
- Briev's `Int` is a signed 32-bit carrier. Address helpers implement unsigned
  ordering without casting to host pointers: nonnegative values precede
  negative 32-bit bit patterns; both-negative ordering matches signed order.
  For 16/32-bit address widths, arithmetic checks the exact half-open interval
  and rejects any carry/wrap past the address-space limit. The boundary case
  where a 32-bit region ends exactly at 2^32 is accepted as a valid exclusive
  end while mid-space wraps are rejected.
- Membership uses `start <= addr` plus unsigned `(addr - start) < length`, so
  adjacent regions meet at an exact boundary without overlap and a region
  ending at 2^32 remains unambiguous. `map(space, region) -> Result<AddressSpace,
  List<Diagnostic>>` validates width, kind, ID, length, alignment, start range,
  wraparound and overlap; `unmap(space, regionId)` removes a live region and
  faults when missing; `locate(space, address, width)` checks access width and
  wraparound and returns the containing region plus exact offset. A crossing
  access faults with `region-boundary`.
- `locateFor(space, address, width, access)` adds read/write/execute permission
  validation (`permission-denied`). `regionAllows` is reusable by MEM-002's
  load/store. RAM helpers supply read/write permissions with execute disabled
  by default; read-only and executable variants can be constructed explicitly.
- All failures use the existing typed `Diagnostic { code, message, subject }`
  so later project/UI adapters can present them without host exceptions.
  Unmapping removes the region so subsequent `locate` calls return `unmapped`;
  rejected operations leave the prior space value available (pure values).

## Alternatives and tradeoffs

- **Host pointers or 64-bit Int addresses** — unavailable/unrepresentable in
  the browser Int model; explicit 8/16/32-bit unsigned bit-pattern helpers
  keep the contract portable and testable now.
- **Storing a computed `end` in every region** — ambiguous for a 32-bit
  region ending exactly at 2^32 (`end` bit pattern becomes 0). Membership via
  `(address - start) < length` avoids that ambiguity and simplifies exact
  adjacency checks.
- **Allowing regions with arbitrary `kind` now** — rejected: MEM-001 starts
  with RAM; unknown kinds fail `unsupported-region-kind` until device adapters
  declare their semantics.
- **Rejecting all top-of-address-space regions** — rejected: a valid region
  can occupy the final bytes; only actual wrap or end beyond the limit faults.
- **Deferring permissions to MEM-002** — rejected: the region contract includes
  permissions now, so `locateFor` exercises read/write/execute checks without
  committing storage bytes.

## Affected contracts and documentation

- `docs/architecture/memory-model.md` — implemented MEM-001 types, unsigned
  arithmetic, mapping invariants, locate/unmap and permission behavior.
- `README.md` — memory model status and examples.
- `Makefile` — wire `tests/memory/address-space.bv` into `make test`.
- `docs/implementation/PROGRESS.md`, `DEPENDENCIES.md` — claim, checks and
  final transition.

## Verification and falsifiers

- New `tests/memory/address-space.bv`: map adjacent 16-bit RAM regions and
  resolve first/last bytes exactly; width-32 top-of-space region and
  exclusive-end boundary; overlap and duplicate-ID rejection; zero/negative
  length; wrap and out-of-range start; unsupported kind/width and misalignment;
  unmap then locate (use-after-unmap) faults while neighbor remains mapped;
  locate width zero, wrap, cross-boundary and unmapped faults; read/write/
  execute permission checks; input space unchanged on rejection.
- Run `make test` (all Briev suites, legacy/QEMU, browser smoke),
  `node docs/implementation/check.cjs --test`, `node --check smoke.cjs`,
  `git diff --check`, `praetor validate --warn`.
- Falsifiers: adjacent regions overlap or resolve the boundary byte to the
  wrong region; a 32-bit high address or end-at-2^32 fails; zero-length,
  wrap, overlap, or use-after-unmap is accepted; a rejected map mutates the
  existing space; a permission check permits a denied access.

## Results and evidence

- `src/memory.bv` now exposes `Permissions`, `Region`, `Location`,
  `AddressSpace`, `newAddressSpace`, `ramRegion`/`ramRegionAligned`,
  `map`, `locate`, `locateFor`, `unmap`, `regionAllows`, `regionContains` and
  typed diagnostic faults. Supported widths are 8/16/32 bits; only `"ram"`
  regions are accepted initially; alignment and permissions are explicit.
- Mapping validates ids, kind, positive length, power-of-two alignment,
  start-in-width, start alignment, wraparound and overlap before returning a
  new sorted space. 32-bit top-of-space regions ending exactly at `2^32` are
  valid; actual wrap is `address-wrap`. `locate` checks positive width,
  address width, access wrap, region membership and exclusive end; adjacent
  regions resolve first/last bytes exactly and crossing/zero-width/unmapped
  access faults. `unmap` removes only the named region and leaves the input
  space unchanged; subsequent lookup is `unmapped`.
- `tests/memory/address-space.bv` has 5 tests covering adjacent regions,
  first/last bytes, exact boundaries, overlap/duplicate/zero/negative length,
  wrap and high 32-bit addresses ending at `2^32`, sign-boundary contiguity,
  misalignment, unsupported width/kind, permissions, invalid access kinds,
  unmapped/boundary violations and use after unmap. The suite is wired into
  `make test`.
- `docs/architecture/memory-model.md` and `README.md` document the implemented
  MEM-001 contract and explicitly leave byte storage/typed load/store to
  MEM-002. `node docs/implementation/check.cjs --test`, `node --check
  smoke.cjs`, `git diff --check` and `praetor validate --warn` passed.
- Final **`make test` passed**: **94/94 Briev tests across 14 suites**,
  including the new memory suite plus all legacy/QEMU targets, FLOW-002,
  DBG-001, ACA-002 and browser smoke checks. Briev release binary SHA-256
  `07b33918669cd9cc18e9b74ebcb9c679d304984eb4d9069420547426608d84c9`;
  sibling checkout remains externally dirty and was not modified.

## Change history

- 2026-12-18T21:03:18+01:00 — Plan created before implementation.
- 2026-12-18T21:16:18+01:00 — Completed MEM-001 address spaces, tests and
  documentation. The current toolchain carries Int as a 64-bit value, so
  addresses are validated directly as nonnegative 0..2^width-1 rather than
  requiring bit-pattern normalization; wrapper checks remain explicit.
