---
schema: "codex-work-plan/v1"
created_at: "2026-12-19T10:00:21+01:00"
timezone: "Europe/Amsterdam"
status: "completed"
baseline_commit: "5a7ef2dd4682a47aab21968fe9c3f64d4adde66d"
supersedes: []
superseded_by: []
related: ["docs/plans/2026-12-19-091408-mem-005-visual-structure-editor.md"]
---

# mem-006-address-pointer-operands

## Purpose

Implement MEM-006 address and pointer operands: typed layout-aware address expressions, pointer liveness checks, profile-supported load/store forms, saturation helpers and bounded memory execution/emission.

## Approach and alternatives

Add pure typed AddressExpression/ResolvedAddress/AddressPlan and Pointer records plus resolveAddress, memoryCatalogue/lookup/validate and saturating arithmetic helpers to src/instructions.bv. Typed expressions derive stride/field offsets from MEM-004 layouts, preserve block/layout/field identity, and validate counts; raw expressions use checked base + index*scale + displacement arithmetic with only 1/2/4/8 scales. Pointer liveness compares region identity, generation, stride and layout identity before access. Add profile-aware load/store rendering and width checks in src/emit.bv (Portable symbolic address forms, AArch64/RV64 lowering through an explicit address scratch), and a separate MEM-006 memory session/executeMemory API in src/execution.bv over MEM-003 policy-aware load/store that emits access events with block/field identity and never widens a typed access. Keep the existing RUN-001 Session and legacy instruction encodings untouched.

- Could encode memory instructions into the existing nine-field Instruction record, but that would require changing the closed v1 project schema and legacy encodings. Instead keep MEM-006 as a separate typed memory instruction layer that MEM-007/ABI work can integrate without falsifying existing fixtures. Could lower typed addresses directly to raw LEA scales only, but 12-byte layout strides are not power-of-two; the typed plan therefore derives stride/offset from the layout and target emission uses an explicit scratch sequence for non-power-of-two strides.

## Scope and documentation

src/instructions.bv, src/emit.bv, src/execution.bv, tests/memory/address-pointer.bv, Makefile, docs/architecture/memory-model.md, docs/architecture/instruction-model.md, docs/architecture/execution-model.md, docs/architecture/source-generation.md, README.md, docs/implementation/PROGRESS.md, docs/implementation/DEPENDENCIES.md and this plan.

## Verification

- brievc check focused modules; new tests for guest 7 hunger at base+89, typed and raw resolution, invalid scale, address overflow, stale/unmapped pointer, width mismatch; execute load 254 plus saturating +1 to 255 and store on all supported target profiles while comparing the full 12-byte guest record and adjacent bytes; assert profile-specific emission lines and store widths; then node tools/check-format.cjs, make test, node docs/implementation/check.cjs --test, node --check smoke.cjs, git diff --check and praetor validate --warn.

## Results and evidence

Record actual outcomes, affected contracts/docs, commits and evidence links as work completes.

## Change history

- 2026-12-19T10:00:21+01:00 — Plan created before implementation.

- 2026-12-19T10:13:00+01:00 — Implemented MEM-006 in src/instructions.bv, src/emit.bv and src/execution.bv. Added raw checked LEA and layout-typed address plans/resolution, Pointer liveness tokens, 12 profile-supported load/store forms, explicit saturating arithmetic helpers, profile-specific emission with explicit address scratch lowering, and bounded execution with block/field access events and exact deltas. Added tests/memory/address-pointer.bv (7/7) covering guest 7 hunger at byte 89/4185, invalid scale/overflow, stale/unmapped/layout-mismatch pointers, exact-width store emission, width-mismatch refusal, saturation 254+1->255 and full 36-byte surrounding record preservation across Portable/AArch64/RV64. Full make test passed 6/6 format tests, 124/124 Briev tests across 18 suites, 20 legacy fixtures with 38 QEMU target runs and all Chromium smoke checks; docs check, smoke syntax, diff check and Praetor passed.
