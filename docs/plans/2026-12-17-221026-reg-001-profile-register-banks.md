---
schema: "codex-work-plan/v1"
created_at: "2026-12-17T22:10:26+01:00"
timezone: "Europe/Amsterdam"
status: "completed"
baseline_commit: "8ea6c7d"
supersedes: []
superseded_by: []
related: ["docs/plans/2026-12-17-212837-isa-002-width-aware-calculator.md", "docs/plans/2026-12-17-123458-operand-inspector.md"]
---

# reg-001-profile-register-banks

## Purpose

Replace hardcoded register labels and bank rows with validated profile register metadata for portable, AArch64 and RV64 profiles. Expose storage identities, aliases, bit ranges, reserved locations and ABI effects; generate the editor's inspector rows and operand-option labels from that data; reject invalid pins and reserved destinations.

## Approach and alternatives

Add `src/profiles.bv` with profile descriptors, full register-bank metadata, `resolveRegister`, logical-register lookup, operand-option labels and pin validation. AArch64 maps tracked logical r0/r1 to x0/x1 with overlapping w0/w1 aliases; RV64 maps them to a0/a1 with x10/x11 aliases. Reserved/special registers (zero, stack and program-counter locations, plus ABI-reserved platform/global registers) resolve as metadata without inventing live values. The UI builds object rows from `register_rows` and labels operand selects through profile helpers; `src/instructions.bv` reads target register names from the same metadata.

- Keeping the existing hardcoded bank rows and separate `registerName` prefix logic would duplicate target facts and fail when aliases or ABI roles change. A full live physical register file was rejected because the simulator tracks only r0/r1; untracked rows show metadata only, never fabricated values.
- Pins are validated at the boundary against canonical full-width storage. Remapping an operand to another general register is not yet emitted or executed, so unsupported physical pins are rejected rather than silently accepted. Partial-width aliases such as w0 are described for inspection but rejected as full operand pins.

## Scope and documentation

`src/profiles.bv`, `src/instructions.bv` (shared register-name lookup), `index.rbv`, `tests/profiles.bv`, `Makefile`, `smoke.cjs`, `README.md`, `docs/architecture/instruction-model.md` and implementation/queue records.

## Baseline and constraints

- AssemBLOCK baseline `8ea6c7d` (ISA-002 complete) with a clean tracked tree.
- Briev checkout `ebfa36c74` has unrelated external dirty edits and a pinned release binary SHA-256 `3df3ececf927858526662f8cdfca9a30fee1c97b100db20cabe7056692b275e0`; do not rebuild or modify it.
- Reviewed register facts come from Briev's `config/bad-registers.dbvl` (2026-09-21 register mapping and ABI rows), `config/abi/aapcs64.dbvl`, `config/abi/riscv64.dbvl`, and the current AArch64/RV64 assembler spellings. Briev's register config is a candidate input, not an API.
- The current program model exposes logical r0/r1 only. Register metadata is broader than the simulator: untracked registers remain metadata-only and do not claim live physical values.
- Relevant contracts: [instruction model](../../docs/architecture/instruction-model.md) (profiles, aliases, pinning, no invented state), [execution model](../../docs/architecture/execution-model.md) (tracked register state) and the [REG-001 card](../implementation/packages/foundation.md#reg-001).

## Interfaces and risks

- `src/profiles.bv` publishes `ProfileSpec`, `RegisterSpec`, `ResolvedRegister`, `RegisterPin`, `PinResult`, `profileSpec(profile)`, `bankRegisters(profile)`, `resolveRegister(profile, operand) -> ResolvedRegister`, `logicalRegisterSpec(profile, logical)`, `operandLabel(profile, logical)`, `reservedSummary(profile)`, `pinRegister(profile, operand, physical) -> PinResult`, `validatePin(profile, operand, physical) -> List<Diagnostic>` and `validatePinSet(profile, pins) -> List<Diagnostic>`.
- `resolveRegister` accepts logical names (`r0`/`r1`), canonical names and aliases for the selected profile. AArch64 exposes xN/wN full/partial overlap and xzr/wzr, sp, x18 and pc special locations. RV64 exposes ABI aliases (zero, ra, sp, gp, tp, t0-t6, s0-s11, a0-a7) with xN aliases and pc. Unknown or cross-profile names fault; valid special locations resolve metadata with `access`/`reserved`/`destinationAllowed` but are not tracked.
- A valid pin names the profile's canonical full-width storage for that logical operand (AArch64 x0/x1; RV64 a0/x10 and a1/x11; portable r0/r1). Rejections cover unknown profiles/registers, invalid operand IDs, wrong-logical conflicts, partial-width alias pins, unsupported remaps, read-only/reserved destinations and duplicate pin storage. No live values are inferred for untracked registers.
- `index.rbv` replaces the hardcoded bank rows with `b-each` object rows built from profile metadata, displays profile aliases/ranges/ABI roles and reserved summaries without target names when tracks are hidden, and generates the operand select labels from the same data. `registerName` in `src/instructions.bv` delegates to profile metadata so listing/emission and the inspector share one source of truth.
- Falsifying tests: r0 must resolve to AArch64 x0 and RV64 a0 while both retain logical 0; w0 must share x0 storage with bit range 0-31; x10 must share a0 storage with 0-63; reserved destinations and partial/conflicting/invalid pins must produce diagnostics; operand labels must include only enabled target aliases; the real browser must show alias metadata and highlight the last committed write on the generated logic row without reporting unseen values.

## Verification

- Focused: `brievc test tests/profiles.bv`, existing `tests/instructions.bv`, `tests/execution.bv`.
- Full: `make test` (Briev suites, legacy fixtures, QEMU, browser `registerBanks`/`inspectOperands` checks, portrait/desktop geometry); `node docs/implementation/check.cjs --test`; `node --check smoke.cjs`; `git diff --check`; `praetor validate --warn --target src`; root `praetor validate --warn`.

## Results and evidence

- Added `src/profiles.bv` with `ProfileSpec`, `RegisterSpec`, `ResolvedRegister`, `RegisterPin`, `PinResult`, profile/bank metadata, `resolveRegister`, logical-register lookup, operand labels, register metadata, reserved summaries, `pinRegister`, `validatePin` and `validatePinSet`. AArch64 maps tracked r0/r1 to x0/x1 with overlapping w0/w1 partial aliases; RV64 maps them to a0/a1 with x10/x11 aliases and exposes the full ABI-named x0–x31 bank. Reserved/special locations and caller/callee/ABI roles are metadata; only tracked r0/r1 aliases can carry live values.
- `src/instructions.bv` now obtains target register names from `logicalRegisterSpec` so listing/emission and the inspector share the profile source of truth. `index.rbv` derives `register_rows` and operand-select labels from profile metadata, renders generated inspector rows with target chips/ranges/ABI roles, shows reserved-location summaries only for enabled profiles, and highlights the logical row of the last committed write. The profile hot path builds only the two tracked descriptors and caches reserved summaries, preserving the 512-instruction UI budget.
- Added `tests/profiles.bv` (5 tests: profile identity/ABI, aliases and bit ranges, reserved/ABI metadata, unknown/cross-profile faults, and pin rejection for partial/conflicting/unsupported/reserved destinations). Extended `smoke.cjs` with `registerBanks` (default operand labels, generated rows, MOV r1 last-write highlight, AArch64 x0/w0 and RV64 a0/x10 mappings, reserved summaries, target-aware option labels and 320/390/1280-pixel geometry) and updated the existing operand-inspector row assertions. `Makefile` now runs the profile suite.
- Final review-tree verification: `make test` passed 49 Briev tests (9 CORE-002 + 8 ISA-001 + 6 ISA-002 calculator + 5 REG-001 profiles + 6 EDIT-001 + 7 RUN-001 + 4 SRC-001 + 4 UI-001), 20 legacy fixtures with 38 QEMU AArch64/RV64 target runs, five-instruction real-target checks, the portrait editor suite, `registerBanks` and the calculator/legacy browser checks. `node docs/implementation/check.cjs --test`, `node --check smoke.cjs`, `git diff --check`, `praetor validate --warn --target src` and root Praetor validation passed.
- Briev was not rebuilt or modified; pinned release binary remains SHA-256 `3df3ececf927858526662f8cdfca9a30fee1c97b100db20cabe7056692b275e0`. The RBV b-each nested-div template truncation and `spec` reserved-identifier findings are recorded as GAP-2026-12-17-05 in `ISSUES.md`.

## Change history

- 2026-12-17T22:10:26+01:00 — Plan created before implementation; REG-001 claimed active.
- 2026-12-17T22:31:00+01:00 — Completed — profile register banks, aliases, reserved/ABI metadata, generated inspector/operand labels, pin validation and browser verification complete; next package SAVE-001.
