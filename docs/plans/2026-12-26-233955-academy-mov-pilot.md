---
schema: "codex-work-plan/v1"
created_at: "2026-12-26T23:39:55+01:00"
timezone: "Europe/Amsterdam"
status: "active"
baseline_commit: "c1bc959311bd8308c2a69a8ea8b1e379d133eb57"
supersedes: []
superseded_by: []
related: ["docs/plans/2026-12-26-233329-academy-kishotenketsu.md"]
---

# academy-mov-pilot

## Purpose

Deliver the thirteen-puzzle MOV chapter with a fresh Academy campaign and a dedicated play screen.

## Approach and alternatives

Use shared instruction semantics, typed blocks and edit history. Add a register bank for the opening chapter, including five named registers for reversal. Verify counterexamples over a basis of independent inputs.

- Extending the three-register legacy Academy evaluator and view would couple the new chapter to the old navigation. A separate application would complicate transitions and Workbench ownership.

## Scope and documentation

New Academy entry, typed MOV editor and challenges, fresh drafts and mastery, responsive blueprint, preservation of independent Workbench data and regression coverage. Prior Academy features remain as engineering fixtures.

## Verification

- Run focused Briev and Chromium checks, make test and format, and source-bound verification. A first-time playtest remains the test of enjoyment.

## Results and evidence

Record actual outcomes, affected contracts/docs, commits and evidence links as work completes.

## Change history

- 2026-12-26T23:39:55+01:00 — Plan created before implementation.

- 2026-12-26T23:53:28+01:00 — Implemented the dedicated MOV screen and chapter, using independent Academy storage without legacy migration. Preserved previous browser regressions through a file-only fixture entry. Five-register teaching documents use the shared edit history and MOV ISA operation. Export is portable .bad source. Typed Workbench round-trip for R3/R4 and learner playtesting remain open. Final gates are make test, Praetor, diff hygiene and verified-development evidence in ~/.local/state/assemblock-verification/academy-mov-pilot/.
