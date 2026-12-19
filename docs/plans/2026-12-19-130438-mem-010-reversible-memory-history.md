---
schema: "codex-work-plan/v1"
created_at: "2026-12-19T13:04:38+01:00"
timezone: "Europe/Amsterdam"
status: "completed"
baseline_commit: "2ab0b800604c80012fbed7831de2851b5d472ee3"
supersedes: []
superseded_by: []
related: ["docs/plans/2026-12-19-122257-mem-009-memory-watchpoints.md", "docs/plans/2026-12-19-114359-mem-008-stack-visualization.md"]
---

# mem-010-reversible-memory-history

## Purpose

Implement MEM-010 reversible memory history: bounded snapshots and deltas over bytes, initialization, registers, PC and stack; rewind to a retained prefix; replay deterministic state; and branch after rewind/edit without duplicating external device effects.

## Approach and alternatives

Add src/history.bv with HistorySnapshot (revision, pc, r0, r1, AddressSpace, StackMachine), HistoryDelta (memory deltas, register/PC and stack before/after), HistoryEvent, ReversibleSession, HistoryRecord, HistoryRewind and HistoryReplay. Store a base snapshot plus bounded post-event snapshots and deltas; historyRecord appends events, computes register/PC/stack deltas from current and recorded states, increments a monotonic externalEffects counter for external events, and drops oldest events while moving the base snapshot and retained boundary. rewind(session, eventIndex) restores the state after eventIndex retained events, truncates future events so a subsequent record is a branch, rejects eventIndex below dropped with history-boundary and above nextIndex with future-boundary, and reports suppressed external events. historyReplay performs the same prefix lookup non-destructively and reports events replayed, suppressed external events and unchanged externalEffects. Add MemorySession adapters in src/execution.bv (snapshot and restore) without changing existing RUN/DBG semantics. Add tests/memory/history.bv covering a sale writing wallet and a previously uninitialized ledger, stack/register/PC restoration, exact replay, bounded_history rejection, branch replacement after rewind/edit and device external-effect suppression. Update docs and queue; no workbench UI is required by the package files.

- Could replay from the initial fixture and recompute all prior operations, but external effects and edits make that unsafe and unbounded. Could snapshot every step without deltas, but the package asks for bounded snapshots and deltas; keeping a movable base snapshot, per-event post-snapshots and explicit deltas supports exact restoration while bounding retained history. A separate reversible session avoids changing the legacy register Session or MemorySession APIs.

## Scope and documentation

src/history.bv, src/execution.bv, tests/memory/history.bv, Makefile, docs/architecture/memory-model.md, docs/architecture/execution-model.md, README.md, CHANGES.md, docs/implementation/DEPENDENCIES.md, docs/implementation/PROGRESS.md, and this plan.

## Verification

- brievc check src/history.bv src/execution.bv; tests/memory/history.bv covers sale rewind restoring wallet/ledger/stack/uninitialized bytes/registers/PC, replay determinism, bounded history rejection, branch after rewind/edit and no duplicate external device effects; then reviewed-compiler make test, docs check, format check, diff check and praetor validate --warn.

## Results and evidence

Record actual outcomes, affected contracts/docs, commits and evidence links as work completes.

## Change history

- 2026-12-19T13:04:38+01:00 — Plan created before implementation.

- 2026-12-19T13:11:35+01:00 — Implemented MEM-010 in src/history.bv and src/execution.bv with tests/memory/history.bv, Makefile wiring and architecture/API docs. Final review-tree make test with reviewed Briev dce1ec30 passed 6/6 format tests, 147/147 Briev tests across 22 suites, 20 legacy fixtures with 38 QEMU target runs, and all Chromium smoke checks. Docs check, smoke syntax, format, diff check and Praetor validate --warn passed.
