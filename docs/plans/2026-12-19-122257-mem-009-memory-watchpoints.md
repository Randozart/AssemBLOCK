---
schema: "codex-work-plan/v1"
created_at: "2026-12-19T12:22:57+01:00"
timezone: "Europe/Amsterdam"
status: "completed"
baseline_commit: "b37a0e4a8ce1f20193d67866fa1fe2a68b554635"
supersedes: []
superseded_by: []
related: ["docs/plans/2026-12-19-102302-mem-007-memory-inspector.md", "docs/plans/2026-12-19-114359-mem-008-stack-visualization.md"]
---

# mem-009-memory-watchpoints

## Purpose

Implement MEM-009 memory watchpoints: filter committed memory accesses by address range, read/write kind and overlap, return unique hit IDs, and pause once after the responsible committed access without firing on failed stores, adjacent ranges or inspector reads.

## Approach and alternatives

Add MemoryAccess and WatchpointSubscription records plus matchWatchpoints and overlap/matching helpers in src/memory.bv. Match only enabled, nonempty subscriptions with valid positive ranges against committed read/write accesses; support read, write and any/either kinds, partial overlap once, and stable unique hit IDs in subscription order. Add a MemoryWatchResult and executeMemoryWatched wrapper in src/debug.bv around MEM-006 executeMemory: a successful access is converted to MemoryAccess, matched, and returns stop='watchpoint' with pauseCount=1 after the memory delta is committed even when several subscriptions match; faults return stop='fault' with no hits. Keep memory, register and debug state unchanged on failure. Add tests and docs; no UI is added because the package files are src/debug.bv and src/memory.bv.

- Could extend the register Session debugger directly or add UI controls, but MEM-006 keeps typed memory execution in MemorySession and the MEM-009 package lists only src/debug.bv and src/memory.bv; a pure matcher plus a thin MemorySession wrapper preserves existing RUN/DBG behavior and lets later packages or UI consume the same API. Matching per byte would risk duplicate pauses on partial overlap, so match ranges/subscriptions and dedupe IDs instead.

## Scope and documentation

src/memory.bv, src/debug.bv, tests/memory/watchpoints.bv, Makefile, docs/architecture/memory-model.md, docs/architecture/execution-model.md, README.md, CHANGES.md, docs/implementation/DEPENDENCIES.md, docs/implementation/PROGRESS.md, and this plan.

## Verification

- brievc check src/memory.bv src/debug.bv; tests/memory/watchpoints.bv covers a two-byte store partly overlapping a one-byte watch pausing once at its block, duplicate subscription IDs deduped, distinct overlapping subscriptions yielding unique ordered IDs but one pause, read/write/any kind filtering, adjacent and invalid/disabled ranges, failed stores and inspector reads not triggering, and committed read versus write matching; then reviewed-compiler make test, docs check, format check, diff check and praetor validate --warn.

## Results and evidence

Record actual outcomes, affected contracts/docs, commits and evidence links as work completes.

## Change history

- 2026-12-19T12:22:57+01:00 — Plan created before implementation.

- 2026-12-19T12:29:55+01:00 — Implemented MEM-009 in src/memory.bv and src/debug.bv with tests/memory/watchpoints.bv, Makefile wiring and model/API docs. Final review-tree make test with reviewed Briev dce1ec30 passed 6/6 format tests, 143/143 Briev tests across 21 suites, 20 legacy fixtures with 38 QEMU target runs, and all Chromium smoke checks. Docs check, smoke syntax, format, diff check and Praetor validate --warn passed.
