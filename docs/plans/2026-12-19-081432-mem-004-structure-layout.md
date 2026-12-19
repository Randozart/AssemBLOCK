---
schema: "codex-work-plan/v1"
created_at: "2026-12-19T08:14:32+01:00"
timezone: "Europe/Amsterdam"
status: "completed"
baseline_commit: "d2062da5258d3edfc99222c92c8b21322d21ff15"
supersedes: []
superseded_by: []
related: ["docs/plans/2026-12-18-235004-mem-003-endianness-alignment.md"]
---

# mem-004-structure-layout

## Purpose

Implement MEM-004 structure layout: ordered field offsets, natural/packed padding, profile-aware base alignment, stride and checked array indexing.

## Approach and alternatives

Add pure src/layout.bv records and APIs over validated field specifications. Natural layout aligns each field to its declared alignment and rounds the tail to the layout's maximum alignment; packed layout places fields contiguously with effective alignment 1. Validate the profile, packing mode, nonempty unique names, supported 1/2/4/8-byte widths and positive power-of-two alignments up to 8. Compute overflow-checked field addresses and indexed offsets with strict-profile base alignment.

- Do not hard-code guest fields or fold layout into src/memory.bv: layout facts are shared by compiler/UI/inspector and must stay independent of byte storage. Do not make packed layout implicit: misaligned access remains explicit and governed later by MEM-003 policy.

## Scope and documentation

src/layout.bv; tests/layout/*; Makefile; README, architecture memory model and implementation queue/progress; no UI or memory access-instruction wiring yet.

## Verification

- Focused Briev checks/tests, exercise guest 7 hunger offset 89, 12-byte teaching layout and 24-byte compiler fixture, plus make test, docs check, syntax/diff checks and Praetor.

## Results and evidence

Record actual outcomes, affected contracts/docs, commits and evidence links as work completes.

## Change history

- 2026-12-19T08:14:32+01:00 — Plan created before implementation.

- 2026-12-19T09:02:35+01:00 — Implemented src/layout.bv and tests/layout/structure-layout.bv (5/5). Full make test passed 6/6 format checks and 112/112 Briev tests across 17 suites, then the unchanged Chromium smoke gate hit its 3s action timeout under host load average 125-280 from concurrent Briev suites; direct retries timed out at different steps with no assertion failures. Docs check, smoke syntax, git diff --check and Praetor passed. MEM-004 remains in review until unmodified make test completes at normal host load.

- 2026-12-19T09:02:48+01:00 — Implementation and focused tests complete; full make test Briev portion passed 112/112, browser smoke remains pending normal host load. Card is in review.

- 2026-12-19T09:08:23+01:00 — Final verification complete on commit 3b9ca0d: make test passed 6/6 format-checks and 112/112 Briev tests across 17 suites; the unchanged node smoke.cjs command then passed all Chromium and QEMU checks once concurrent host load subsided. Docs check, smoke syntax, diff check and Praetor passed.
