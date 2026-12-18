---
schema: "codex-work-plan/v1"
created_at: "2026-12-18T21:21:45+01:00"
timezone: "Europe/Amsterdam"
status: "completed"
baseline_commit: "050a2de6e891ff648d8ba416e3dad4aaaf663165"
supersedes: []
superseded_by: []
related: ["docs/plans/2026-12-18-210318-mem-001-virtual-address-space.md"]
---

# mem-002-typed-reads-writes

## Purpose

Implement MEM-002: typed, atomic byte loads and stores over the immutable
virtual address spaces introduced by MEM-001. A complete access is validated
against address width, region boundaries and permissions before any byte is
read or any page state is published. Reads reject uninitialized bytes and
decode 1, 2 or 4 bytes with explicit unsigned or signed interpretation; stores
validate every byte and return a new address space plus an exact before/after
delta while leaving rejected input untouched.

## Baseline and scope

Baseline is clean `main` at `050a2de6e891ff648d8ba416e3dad4aaaf663165`
(MEM-001 complete). An uncommitted handoff in `src/memory.bv` has begun page
scaffolding; this plan adopts and completes that work rather than discarding
it. Scope is the pure memory module, focused memory fixtures, Makefile wiring,
and the memory/README/implementation records. Browser rendering, profile-based
endianness/alignment policy (MEM-003), structure layout (MEM-004) and history
integration (MEM-010) remain out of scope.

## Design

- Extend each `Region` with sparse 32-byte `MemoryPage` records indexed relative
  to the region: `index`, a 32-byte `bytes` list, and a 32-bit
  `initializedMask`. Writes allocate/replace only the affected page and rebuild
  containing lists, so address-space values stay immutable. Reads never
  allocate bytes and never turn an uninitialized byte into zero.
- Define `load(space, address, width, signedness) -> Result<LoadedValue,
  List<Diagnostic>>`. `width` is a byte count; supported widths are 1, 2 and 4.
  `signedness` is `0` (unsigned) or `1` (signed). Multi-byte decoding uses
  explicit little-endian byte order for this leg; MEM-003 will pass profile
  policy through the same interface. `LoadedValue.bits` is the canonical raw
  value in `[0, 2^(8*width))`; `LoadedValue.value` is `bits` for unsigned or
  sign-extended `bits - 2^(8*width)` when the top bit is set for signed.
- Define `store(space, address, bytes) -> Result<StoreResult, List<Diagnostic>>`.
  Width is `bytes::Length`; only 1, 2 or 4 bytes are supported and every byte
  must be in `0..255`. The operation locates the target with `"write"`
  permission, verifies boundaries and all input bytes, then stages replacement
  pages. On success it returns a new `AddressSpace` and a `MemoryDelta` holding
  region id, address, width, old bytes, old initialization flags and new bytes.
  On any fault it returns `Err` and no delta; the input space is unchanged.
- `load` locates with `"read"` permission, rejects any uninitialized requested
  byte (including pages that do not yet exist), and computes `beforeBytes`/
  `beforeInitialized` only for successful stores. Untouched sibling bytes and
  pages retain their existing values and masks. `map` preserves any pages on
  the supplied region; `unmap` removes the region and its storage together.
- Reuse typed `Diagnostic` faults for `unsupported-access-width`,
  `invalid-signedness`, `invalid-byte`, `uninitialized`, `permission-denied`,
  `unmapped`, `region-boundary`, `address-wrap` and existing address-width
  validation. Do not import built-in `Ok`/`Err`; only import `is_ok` where
  tests need it.

## Alternatives and tradeoffs

- **A dense byte per region** — rejected: wastes browser heap and initialization
  tracking for large sparse regions. Sparse 32-byte pages keep page metadata
  bounded and make deltas simple.
- **Sentinel values inside byte storage** — rejected: every 0..255 value is a
  valid byte. A separate initialization mask distinguishes uninitialized bytes
  from zero deterministically.
- **Mutating pages in place** — rejected: MEM-001 already promises immutable
  values, enabling reversible deltas, atomic failure and straightforward tests.
  Rebuilding only affected page/list containers is acceptable for this model.
- **Big-endian or profile-selected byte order now** — deferred to MEM-003.
  Little-endian is explicit and tested for 1/2/4-byte values so later policy
  can change the decode without changing the atomic access protocol.
- **Treating uninitialized bytes as zero** — rejected by the acceptance card;
  loads must fault until every requested byte has been written.

## Affected contracts and documentation

- `src/memory.bv` — page representation, typed load/store, helpers and faults.
- `tests/memory/address-space.bv` — update direct `Region` literals for `pages`.
- `tests/memory/typed-access.bv` — new focused MEM-002 fixture.
- `Makefile` — run the new memory test in `make test`.
- `docs/architecture/memory-model.md` — document implemented byte storage,
  initialization, little-endian decoding, sign extension and atomic deltas.
- `README.md` — update memory model status and examples.
- `docs/implementation/DEPENDENCIES.md`, `docs/implementation/PROGRESS.md` —
  transition MEM-002 through active/review/done with evidence.

## Verification and falsifiers

- New `tests/memory/typed-access.bv` covers:
  - store `0x80` as one byte; load unsigned `128` and signed `-128`; verify
    untouched neighbors and initialization masks;
  - 16/32-bit little-endian round trips and sign extension (`0x1234`, `-2`,
    `-1`, `0x80000000`, max unsigned 32-bit);
  - partial initialization faults on multi-byte loads; zero-valued written
    bytes load as initialized zero;
  - rejected zero/unsupported widths, invalid signedness, invalid bytes
    (`<0`, `>255`), cross-boundary stores, unmapped addresses, read-only writes
    and wrapping accesses leave source space, bytes and masks unchanged;
  - successful `MemoryDelta` records exact old/new bytes and flags; failed
    stores return no delta; neighboring bytes and pages remain intact;
  - unmapping removes storage, and remapping the same ID starts uninitialized.
- Focused commands: Briev `check src/memory.bv`, `test
  tests/memory/address-space.bv`, `test tests/memory/typed-access.bv`.
- Final gates: `make test` (full Briev suites, legacy/QEMU, Chromium smoke),
  `node docs/implementation/check.cjs --test`, `node --check smoke.cjs`,
  `git diff --check`, `praetor validate --warn`.
- Falsifiers: a signed load returns a positive 8/16/32-bit top-bit value; an
  uninitialized byte reads as zero; a failed store changes any page or delta;
  a cross-boundary/read-only write commits partial bytes; a 4-byte value decodes
  in the wrong byte order; adjacent bytes change when only one is written.

## Results and evidence

- `src/memory.bv` now stores bytes in sparse 32-byte `MemoryPage` records with
  `initializedMask`, exposes `LoadedValue`, `MemoryDelta` and `StoreResult`,
  and implements `load`/`store`. Supported widths are 1, 2 and 4 bytes with
  explicit little-endian decode and signedness `0`/`1`; failed validation or
  permission checks leave the input value untouched, and successful stores
  return a new space plus exact before/after bytes and initialization flags.
- `tests/memory/typed-access.bv` has 6 passing tests covering signed/unsigned
  byte `0x80`, 16/32-bit little-endian and sign extension, partial
  initialization, page-crossing writes, invalid widths/bytes/signedness,
  boundary/unmapped/wrap/read-only faults without mutation, deltas and
  unmap/remap storage reset. `Makefile` runs the suite.
- `docs/architecture/memory-model.md` and `README.md` document the implemented
  MEM-002 contract. `docs/implementation/DEPENDENCIES.md` and `PROGRESS.md`
  record active, review and done transitions.
- Final **`make test` passed**: **100/100 Briev tests across 15 suites**, 20
  legacy fixtures with 38 QEMU target runs, and all Chromium smoke cases. The
  first sandboxed attempt passed every Briev suite but Chromium launch was
  blocked by the sandbox; the authorized unsandboxed rerun completed the full
  gate. `node docs/implementation/check.cjs --test`, `node --check smoke.cjs`,
  `git diff --check` and `praetor validate --warn` passed. Observed Briev
  release binary SHA-256: `ae418b9b1cc75f045540297521b791b1a1db0600266474afba6533ca29cff0d2`;
  the sibling checkout was not modified.

## Change history

- 2026-12-18T21:21:45+01:00 — Plan created before implementation.
- 2026-12-18T21:31:34+01:00 — MEM-002 implemented and verified; sparse pages,
  typed 1/2/4-byte little-endian loads/stores, atomic deltas and documentation
  completed. Full `make test` and supporting checks passed.
