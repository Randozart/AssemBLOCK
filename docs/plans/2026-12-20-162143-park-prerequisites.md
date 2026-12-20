---
schema: "codex-work-plan/v1"
created_at: "2026-12-20T16:21:43+01:00"
timezone: "Europe/Amsterdam"
status: "planned"
baseline_commit: "631eb323d2133e06c0b4c9d5e0a7574d2285fe28"
supersedes: []
superseded_by: []
related: ["docs/plans/2026-12-20-154409-parallel-frontier.md"]
---

# park-prerequisites

## Purpose

Complete ACA-008, WORLD-002 and PERF-001 toward the park capstone from 631eb32.

## Approach and alternatives

Implement debugger-backed inspection, versioned runtime state and staged recovery, and a bounded fixed-ELF native capture concurrently. Prefer existing debugger/storage contracts and a non-PIE fixture over address normalization or a general native runner.

- A stable assembly breakpoint and one-byte position mirror let Academy exercise the real debugger without changing the general crowd state representation.
- A snapshot preserves post-start world edits and live guest state. Keep v1 replay imports and old Academy attempts readable.
- A fixed static executable makes address attribution independently auditable. Measure unprofiled repetitions separately from the sample capture.

## Scope and documentation

ACA-008 owns the crowd lesson adapter and debugger evidence. WORLD-002 owns archive schema, stage/read-back/publish, and restore. ACA-009 consumes it in the browser checkpoint cabinet. PERF-001 owns the fixed native profile and provenance. Integrate in index.rbv, Makefile, smoke.cjs and the handbook. Keep PERF-002 measurements contingent on parity and checked timings.

## Verification

- Focused Briev, isolated Linux profiling and portrait Chromium; full make test, queue, Praetor, Git and source-bound checks. A mismatch after resume, missing or accidental debug hit, or wrongly attributed fixture falsifies the design.

## Results and evidence

Save final command logs and source-bound review outside the checkout under /tmp/assemblock-park-evidence.

## Change history

- 2026-12-20T16:21:43+01:00 — Plan created before implementation.

- 2026-12-20T16:25:32+01:00 — Prepare PERF-002 parity evidence while prerequisites are under test. Exercise an opaque/transparent indexed sprite fast path with the shared scalar renderer as oracle. Include negative placement, clip edges, odd widths and partial-alpha fallback. An independently measured fixed x86 SIMD fixture may narrow to pre-expanded runs; record its exact contract and retain the reference on loss. Keep the queue dependency until prerequisite checks pass.

- 2026-12-20T16:29:53+01:00 — Focused native capture generated exact fixed-ELF attribution (1,200 hot and 100 cold samples) and seven separate timing observations. Schema 2 archive and lesson suites passed 13 tests, including malformed runtime and staged failure. The browser cabinet additionally tests the earlier generation after a failed publish and a reload before recovery. The optimized Briev sprite path and native SSE2 fixture use separate dispatch contracts and evidence.

- 2026-12-20T16:33:19+01:00 — Focused browser run caught an Academy score regression after grouping old and new save tokens in match alternatives. Use explicit string arms and preserve both historical and new recovery routes. Verify score, unlock, reopen and full suite against the fix.
