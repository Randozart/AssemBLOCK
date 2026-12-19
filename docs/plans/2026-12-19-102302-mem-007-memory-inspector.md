---
schema: "codex-work-plan/v1"
created_at: "2026-12-19T10:23:02+01:00"
timezone: "Europe/Amsterdam"
status: "completed"
baseline_commit: "5ab9595762265ec4a07c0b7f156805f528bd7d89"
supersedes: []
superseded_by: []
related: ["docs/plans/2026-12-19-100021-mem-006-address-pointer-operands.md"]
---

# mem-007-memory-inspector

## Purpose

Implement MEM-007 memory inspector: pure inspect rendering over immutable memory, typed field view, pointer/guest navigation and committed read/write highlights integrated into the Developer workspace.

## Approach and alternatives

Add src/inspect.bv with InspectEvent, InspectByteCell, InspectFieldCell, InspectResult, InspectSample, InspectWorkspace and InspectUpdateResult. inspect(space, regionId, offset, length, event) resolves a bounded window from the in-memory AddressSpace, distinguishes unmapped, uninitialized/unknown, zero and initialized values, maps absolute addresses and highlights committed write/read ranges using an explicit changed-byte mask (no device access on scroll). inspectFields derives per-field reads from the same pure inspect pass; inspectBuildSample constructs a deterministic ten-guest RAM sample from the current guest Layout, leaving selected bytes uninitialized and tail bytes unmapped; inspectUpdateGuestHunger executes MEM-006 load.u8 + saturatingAdd + store.u8 and returns the committed space/events. Integrate a responsive memoryLab in index.rbv with guest pointer chips, typed field jump buttons, windowed horizontally-scrollable byte grid, offset input/window controls, read/write event selection and reset, wired to layout changes and existing Developer flow.

- Could alter the Document simulator to execute memory instructions directly, but MEM-006 deliberately keeps typed memory in a separate session so existing RUN-001 fixtures stay stable. MEM-007 therefore owns a deterministic sample memory space and uses MEM-006 execution for the committed hunger update while reusing the same pure inspect renderer for browser cells and tests. A scroll handler that re-reads device memory would violate the card; scrolling only reveals already-rendered cells and updates presentation state.

## Scope and documentation

src/inspect.bv, index.rbv, tests/inspect.bv, Makefile, docs/architecture/memory-model.md, docs/architecture/execution-model.md, README.md, CHANGES.md, docs/implementation/DEPENDENCIES.md, docs/implementation/PROGRESS.md and this plan.

## Verification

- brievc check src/inspect.bv/index.rbv; tests/inspect.bv for guest 7 hunger at relative 89/address 4185, distinct zero/unknown/unmapped cells, pure repeated inspection and scroll-equivalent no-mutation, read and write highlights, 254->255 saturation and exactly one changed byte across the visible window; Playwright smoke through Developer: select guest[7], jump to hunger byte 89, run read/saturate/store, verify one changed byte and read/write event highlighting, confirm zero/unknown/unmapped states, scroll grid without new events/mutations, and check portrait widths; then make test, docs check, smoke syntax, diff check and praetor validate --warn.

## Results and evidence

Record actual outcomes, affected contracts/docs, commits and evidence links as work completes.

## Change history

- 2026-12-19T10:23:02+01:00 — Plan created before implementation.

- 2026-12-19T11:07:30+01:00 — Implemented src/inspect.bv snapshot inspection, typed field mapping, event highlights, sample memory and committed saturating hunger update; integrated Developer Byte inspector with guest pointer chips, field jumps, fixed 24-byte horizontally scrollable grid, event selection and responsive styles; added tests/inspect.bv (8/8) and smoke memoryInspector coverage. Focused compiler checks, Briev suites, reviewed-compiler Chromium memory flow and portrait geometry passed. Full make test under reviewed compiler hit a 3-second Playwright click timeout in pre-existing recoveryConflictAndLayout under host load average >100; rerun pending normal host load.

- 2026-12-19T11:12:26+01:00 — Implemented MEM-007: src/inspect.bv pure snapshot inspection with zero/value/unknown/unmapped distinctions, committed read/write changed-mask highlights, typed field mapping and ten-guest sample plus committed hunger update; index.rbv Byte inspector with guest pointer chips, field-to-byte-89 jump, 24-cell horizontally scrollable strip, event selection, reset and responsive styles; tests/inspect.bv 8/8 and Chromium smoke memoryInspector. Full make test with reviewed Briev dce1ec30 passed 6/6 format tests, 132/132 Briev tests across 19 suites, 20 legacy fixtures with 38 QEMU target runs, and all Chromium smoke checks including MEM-007; docs, smoke syntax, diff and Praetor passed. The sibling checkout's newer default compiler 335a4687 regresses unchanged baseline tests/flow.bv and was not used for the final gate.
