---
schema: "codex-work-plan/v1"
created_at: "2026-12-27T09:34:11+01:00"
timezone: "Europe/Amsterdam"
status: "active"
baseline_commit: "9f02bba4104dac3656e21bcc5f8c482a32af8705"
supersedes: []
superseded_by: []
related: ["docs/plans/2026-12-26-233955-academy-mov-pilot.md"]
---

# academy-add-chapter

## Purpose

Extend the verified MOV campaign at 9f02bba with the Accumulation chapter after positive player feedback.

## Approach and alternatives

Maintain one Academy screen and extend its existing typed document, validator and evaluator. Use register operands initially, with MOV supplying constants. Use changed inputs and independent basis cases to distinguish the intended calculation. Keep direct chapter entry.

- A separate ADD editor would duplicate interactions. Adding immediate ADD now would hide the role MOV can play when composing instructions.

## Scope and documentation

Nine ADD puzzles, interactive demo, dual-source trace, chapter navigation, compatible drafts and stars, portable export and tests.

## Verification

- Test all nine solutions, overwritten source and hard-coded failures, preservation, draft compatibility, browser chapter navigation and live portrait. Run make test, Praetor, evidence and artifact verification.

## Results and evidence

Record actual outcomes, affected contracts/docs, commits and evidence links as work completes.

## Change history

- 2026-12-27T09:34:11+01:00 — Plan created before implementation.

- 2026-12-27T09:38:18+01:00 — Implemented nine playable challenges, MOV plus register-register ADD, a demonstration with editable inputs, chapter picker, trace and compatible drafts. Extended existing Briev and Chromium suites. Final evidence is under ~/.local/state/assemblock-verification/academy-add-chapter/. Human playtesting remains open.
