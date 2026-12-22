---
schema: "codex-work-plan/v1"
created_at: "2026-12-22T17:49:52+01:00"
timezone: "Europe/Amsterdam"
status: "completed"
baseline_commit: "d906f0f"
supersedes: []
superseded_by: []
related: ["docs/implementation/packages/academy-machine.md", "docs/academy-curriculum.md"]
---

# bits-002-bit-representation

## Purpose

Make one stored value legible and editable three ways — individual bits, nibble slices and hexadecimal — at the active width, and drive the same tiles from register writes without letting inspection mutate a program or an attempt.

## Approach and alternatives

- Extend `src/inspect.bv` with a pure `BitView` model: exact-width binary, hex, unsigned/signed text, ordered `BitTile` values and labelled `BitNibble` slices. 8/16/32-bit values are supported; unsupported widths and out-of-width stored values fail explicitly instead of truncating.
- Add `toggleBit(value, width, bit)` using canonical two's-complement arithmetic. The 32-bit sign bit is handled without constructing an out-of-range positive literal, preserving browser i32 semantics.
- Add a Developer bit-builder panel to the existing word calculator. Manual toggles update only a preview value and never edit the document or saved Academy evidence; `publish_exec_state` copies the current r0 bit pattern into the same tiles so Step/Run drive the display.
- Keep the existing low-byte `#bits` and `wideBits` readouts intact for established layout and tests; the new `#bitLab` panel provides full-width nibble grouping and accessible per-bit buttons.

Alternatives rejected: making the existing low-byte strip the editor would hide upper bits at 16/32 bits; mutating the execution fixture from inspection would change attempts and violate the contract; rendering a non-interactive string would not teach bit lighting.

## Scope and documentation

Affected contracts: pure bit representation and reversible toggling in `src/inspect.bv`; Developer calculator state/handlers/rendering and responsive CSS in `index.rbv`; focused tests in `tests/inspect.bv` and `smoke.cjs`; Academy/README architecture notes. Existing low-byte/calculator display and saved-attempt storage stay intact.

## Verification

- Focused `tests/inspect.bv`: 0x26, leading zeroes, all 256 byte values, every-bit double-toggle round trip, 16-bit non-truncation, 32-bit sign-bit toggle, unsupported 64-bit and invalid values.
- `brievc check index.rbv`, `make build`, browser smoke covering 0x26, toggling, register-write synchronization, focus, 320/390 px layout and existing calculator/theme flows.
- `make format-check`, `praetor validate --warn`, queue check, `git diff --check`.

## Results and evidence

Completed on baseline `d906f0f`:

- `src/inspect.bv` exposes `BitView`, ordered `BitTile`/`BitNibble` slices and reversible `toggleBit`. 8/16/32-bit patterns preserve exact binary and leading zeroes; 64-bit and out-of-width values are explicit failures.
- The Developer/Calculator bit builder renders active-width compounds with byte/nibble labels, hex, unsigned/signed decimal and keyboard-focusable toggles. It is preview-only; register writes from Step/Run synchronize the same tiles without touching program or attempt state.
- Existing low-byte `#bits`, `wideBits`, calculator presets, flags and export refusal remain unchanged.
- Verification: `tests/inspect.bv` 11/11; `make build` (no view warnings); full Chromium + QEMU smoke passed the bit-builder flow and all existing suites; format, Praetor, queue and diff checks passed.

## Change history

- 2026-12-22T17:49:52+01:00 — Plan recorded before UI integration; focused pure-model tests already running.
- 2026-12-22T19:10:22+01:00 — Completed and verified BITS-002; queue advanced to BITS-003.
