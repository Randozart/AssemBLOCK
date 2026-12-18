---
schema: "codex-work-plan/v1"
created_at: "2026-12-18T23:50:04+01:00"
timezone: "Europe/Amsterdam"
status: "completed"
baseline_commit: "5896241"
supersedes: []
superseded_by: []
related: ["docs/plans/2026-12-18-212145-mem-002-typed-reads-writes.md"]
---

# mem-003-endianness-alignment

## Purpose

Implement MEM-003: make byte order and alignment explicit profile policy for
typed memory accesses, preserve the default little-endian behavior of MEM-002,
and reject unknown byte order or strict-profile misalignment atomically before
any bytes change.

## Baseline and scope

Baseline is clean `main` at `5896241` (multi-branch `when` adoption complete).
MEM-002 provides sparse page storage, initialized masks, little-endian
`load`/`store`, signed extension and `MemoryDelta`. MEM-003 affects
`src/memory.bv`, `src/profiles.bv`, focused memory/profile fixtures, Makefile
wiring and the memory/README/implementation docs. It does not add an instruction
operand or run-event field to `src/execution.bv`; instruction-level loads and
stores arrive in MEM-006, which will call these policy-aware primitives and
surface their typed diagnostic codes/messages in the run event.

## Design

### Profile policy (`src/profiles.bv`)

Add pure profile records without changing the existing register `ProfileSpec`
shape:

- `AccessProfile { id, name, byteOrder, strictAlignment }` — the policy attached
  to a logical or target profile. `accessProfile(profile)` maps:
  - 0 Portable: `"little"`, permissive (`strictAlignment = false`);
  - 1 AArch64: `"little"`, strict (AAPCS-style natural alignment);
  - 2 RV64: `"little"`, strict (explicit teaching profile);
  - unknown profile: `"unknown"`, strict.
  These are AssemBLOCK's declared profile policies, not claims that every
  hardware implementation behaves identically. `byteOrderedProfile(profile,
  order)` supplies explicit alternate-order profiles (for example big-endian
  teaching checks) without renaming or renumbering existing profiles.
- `AccessType { width, signedness }` — typed access descriptor (`width` is a
  byte count 1/2/4; `signedness` is 0 unsigned or 1 signed).
- `AccessPolicy { profileId, profileName, address, byteOrder, width, signedness,
  requiredAlignment, aligned, strictAlignment, extension, allowed, fault,
  message }` — the result of `accessPolicy(profile, address, type)`.
  `requiredAlignment` is 1/2/4 for byte/halfword/word accesses; `aligned`
  reports whether the absolute address satisfies it; `extension` is `"zero"` or
  `"sign"`; `allowed` is false and `fault`/`message` are populated for unknown
  byte order, invalid type, invalid signedness or strict misalignment.
- `byteOrderSupported(order)` accepts only `"little"` and `"big"`.

### Typed memory (`src/memory.bv`)

- Keep `load(space, address, width, signedness)` and
  `store(space, address, bytes)` as backward-compatible wrappers using
  `accessProfile(0)` (portable, little-endian, permissive), so every MEM-001/002
  fixture remains valid.
- Add `loadWithPolicy(space, address, width, signedness, profile)`,
  `storeWithPolicy(space, address, bytes, profile)` and
  `storeValueWithPolicy(space, address, bits, width, profile)`.
  `accessPolicy` is evaluated before locating or staging any bytes; an
  unknown-order, invalid-type or strict-misalignment fault returns typed
  diagnostics with no delta and no page mutation.
- Add `encodeForProfile(bits, width, profile) -> Result<List<Int>,
  List<Diagnostic>>` (canonical raw `bits` in `[0, 2^(8*width))`, rejected as
  `value-out-of-range` otherwise) and `bytesToHex(bytes)` for inspection:
  storing/encoding `0x1234` in two bytes yields `34 12` little-endian and
  `12 34` big-endian hex.
- `loadWithPolicy` decodes in profile order via explicit `decodeBigEndian`
  alongside the existing little-endian decoder, then applies the existing
  sign/zero extension. Raw `LoadedValue.bits` remains canonical; signed
  `value` is negative for top-bit-set signed reads in either byte order.
- Stores continue to stage all pages before publishing the new immutable
  space. `storeValueWithPolicy` encodes a canonical value according to policy
  and uses the same atomic staging; `storeWithPolicy` validates raw memory
  order bytes under the same alignment/order policy.

### Fault surface

The policy result and memory operations use existing `Diagnostic { code,
message, subject }` values with codes `unknown-byte-order`,
`misaligned-access`, `unsupported-access-width`, `invalid-signedness` and
`value-out-of-range`, plus MEM-002's existing boundary/permission/uninitialized
codes. MEM-006's address/pointer execution will copy those precise codes and
messages into the run event; this package keeps the surface stable and tested
in `memory.bv`/`profiles.bv` rather than adding unused execution fields before
load/store instructions exist.

## Alternatives and tradeoffs

- **Change `load`/`store` signatures to require a policy** — rejected: breaks
  all MEM-002 callers and adds churn to existing fixtures; policy-aware variants
  plus a portable default preserve compatibility while making policy explicit
  at new call sites.
- **Encode big-endian only in tests** — rejected: profile-selected byte order
  belongs in the memory contract so MEM-004/MEM-006 can reuse one encoder and
  decoder.
- **Treat unaligned accesses as always legal** — rejected by the package
  contract; policy distinguishes permissive portable memory from strict target
  profiles and faults before mutation.
- **Put policy calculation in execution** — rejected: policy is a pure profile
  property shared by the editor, inspector and future execution, so it belongs
  beside profile facts and before byte staging.
- **Dense/endianness-blind byte storage** — unchanged: pages keep raw bytes;
  only typed decoding/encoding depends on byte order.

## Affected contracts and documentation

- `src/profiles.bv` — access profiles, type descriptors, policy result and
  `accessPolicy`.
- `src/memory.bv` — policy-aware load/store/value encoding, big-endian decode,
  bytes-to-hex inspection and wrappers.
- `tests/memory/endianness-alignment.bv` (new) and `tests/profiles.bv` — profile
  and endianness/alignment behavior.
- `Makefile` — wire the new fixture into `make test`.
- `docs/architecture/memory-model.md`, `README.md`,
  `docs/implementation/DEPENDENCIES.md`, `docs/implementation/PROGRESS.md`.

## Verification and falsifiers

- New tests cover:
  - `accessProfile(0/1/2)` byte order/strictness and unknown profile order;
  - `accessPolicy` required alignment, aligned boolean, strict vs permissive
    result, zero/sign extension and precise unknown-order/invalid-type faults;
  - `encodeForProfile(0x1234, 2, ...)` => `34 12` little, `12 34` big, plus
    round-trip load/store in both byte orders and width 1/2/4;
  - strict unaligned load/store/value-store faults with source bytes, masks,
    pages and delta unchanged; permissive unaligned access succeeds;
  - neighbors remain unchanged and signed values decode correctly in both
    byte orders;
  - unknown byte order rejects load, raw store and value store before mutation.
- Focused: `brievc check src/profiles.bv`, `brievc check src/memory.bv`,
  `tests/profiles.bv`, `tests/memory/address-space.bv`,
  `tests/memory/typed-access.bv`, `tests/memory/endianness-alignment.bv`.
- Final: `make format-check`, full `make test` (Briev, legacy/QEMU, Chromium),
  `node docs/implementation/check.cjs --test`, `node --check smoke.cjs`,
  `git diff --check`, `praetor validate --warn`.
- Falsifiers: `0x1234` emits the same byte order under little and big policies;
  strict misalignment mutates a page or returns a delta; unknown byte order is
  accepted; a permissive profile wrongly faults; encoded signed values or
  neighbors drift.

## Results and evidence

Implemented and verified on 2026-12-19. `src/profiles.bv` now publishes
`AccessProfile`, `AccessType`, `AccessPolicy`, `accessProfile`,
`byteOrderedProfile` and `accessPolicy`; `src/memory.bv` adds policy-aware
loads, raw stores, value encoding and `bytesToHex`, with portable little-endian
permissive wrappers preserved. Focused checks passed (`profiles` 7/7, MEM-001
5/5, MEM-002 6/6, new MEM-003 5/5), and the full `make test` gate passed
(6/6 format tests, 107/107 Briev tests across 16 suites, 20 legacy fixtures with
38 QEMU target runs, and all Chromium smoke checks). Docs, smoke syntax, diff
and Praetor checks passed. Detailed evidence is recorded in the change history
and `docs/implementation/PROGRESS.md`.

## Change history

- 2026-12-18T23:50:04+01:00 — Plan created before implementation.

- 2026-12-19T00:54:09+01:00 — Implemented access profiles and AccessPolicy in src/profiles.bv, policy-aware load/store/value encoding and big-endian decoding in src/memory.bv, focused profile and endianness/alignment fixtures, Makefile wiring, and README/architecture docs. Focused checks passed: profiles 7/7, MEM-001 5/5, MEM-002 6/6 and MEM-003 5/5. Full make test passed 6/6 format tests, 107/107 Briev tests across 16 suites, 20 legacy fixtures with 38 QEMU target runs, and all Chromium smoke cases. docs check, node --check smoke.cjs, git diff --check and praetor validate --warn passed. Verification compiler: clean Briev 65201050a worktree plus the guard-preserving when-table fix already present in the sibling working tree (binary SHA-256 dce1ec3077ec7c9122ac2afcdb07a54c600687ad6c05fb331ae62784cab6b23e); sibling checkout left untouched.
