---
schema: "codex-work-plan/v1"
created_at: "2026-12-19T11:43:59+01:00"
timezone: "Europe/Amsterdam"
status: "completed"
baseline_commit: "e80beaa3f221ed2bc9c6256d3bc98401ce252660"
supersedes: []
superseded_by: []
related: ["docs/plans/2026-12-19-102302-mem-007-memory-inspector.md"]
---

# mem-008-stack-visualization

## Purpose

Implement MEM-008 stack visualization: profile-defined stack regions, pointers, growth direction and alignment, observed/inferred frame markers, atomic push/pop/frame operations and a responsive Developer stack workbench.

## Approach and alternatives

Add src/stack.bv with StackProfile metadata for Portable, AArch64 and RV64 (region, pointer name, downward growth, alignment, initial pointer and pre-existing inferred caller slot), StackMachine/StackFrame/StackOp/StackEventResult and pure stackEvent(profile, operation, machine). Push allocates an aligned slot, writes a little-endian 32-bit value and records an observed push frame; pop verifies the top observed slot, reads its bytes, restores the pointer and leaves memory unchanged; enter/leave allocate/restore aligned frame markers; inferStackFrames/stackFrames distinguish observed entries from inferred live initialized slots not covered by an observed frame. Faults (underflow, overflow, bad alignment, invalid value, uninitialized slot, frame mismatch) return unchanged pointer/bytes/initialization/observed frames and an empty delta. Integrate a MEM-008 Stack lab in index.rbv with profile selection, pointer/region summary, push 42, push 99, pop, frame enter/leave, reset, a bad-alignment probe, observed/inferred/current frame rows and responsive styling. Use local view row objects in index.rbv to stay safe with the reviewed WASM compiler.

- Could add stack state to AddressSpace or execution sessions, but MEM-007 kept a primitive snapshot boundary and existing RUN-001 fixtures must stay byte-identical. A dedicated pure stack snapshot with flat event results gives the same UI coverage without risking compiler struct-copy defects. Could rely only on observed frames, but the card explicitly requires observed and inferred distinction; scanning unclaimed live initialized slots models a pre-existing caller frame and any stack bytes written without an observed record.

## Scope and documentation

src/stack.bv, index.rbv, tests/stack.bv, Makefile, smoke.cjs, docs/architecture/memory-model.md, README.md, CHANGES.md, docs/implementation/DEPENDENCIES.md, docs/implementation/PROGRESS.md and this plan.

## Verification

- brievc check src/stack.bv/index.rbv and tests/stack.bv; tests for all three profiles, pre-existing inferred caller frame, push 42/push 99 pointing to distinct aligned addresses, pop values 99/42 restoring the initial pointer, observed/inferred rows, frame enter/leave, and faults for underflow, overflow, bad alignment and uninitialized slots leaving all state intact. Browser smoke selects profiles, pushes 42 and 99, inspects addresses and frame counts, pops both and checks pointer restoration, shows inferred vs observed markers, tries bad alignment and confirms state remains, checks reset and portrait geometry. Then reviewed-compiler make test, docs check, smoke syntax, diff check and praetor validate --warn.

## Results and evidence

Record actual outcomes, affected contracts/docs, commits and evidence links as work completes.

## Change history

- 2026-12-19T11:43:59+01:00 — Plan created before implementation.

- 2026-12-19T12:17:32+01:00 — Implemented MEM-008 in src/stack.bv, index.rbv, tests/stack.bv, Makefile and smoke.cjs; added architecture and usage docs. Final review-tree make test with reviewed Briev dce1ec30 passed 6/6 format tests, 139/139 Briev tests across 20 suites, 20 legacy fixtures with 38 QEMU target runs, and all Chromium smoke checks including MEM-008. Docs check, smoke syntax, format check, diff check and Praetor validate --warn passed.
