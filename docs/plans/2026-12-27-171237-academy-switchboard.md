---
schema: "codex-work-plan/v1"
created_at: "2026-12-27T17:12:37+01:00"
timezone: "Europe/Amsterdam"
status: "planned"
baseline_commit: "76f7017f07b1ab1a4b14bd1427e86b29a78e17c1"
supersedes: []
superseded_by: []
related: []
---

# academy-switchboard

## Purpose

Teach AND, OR and NOT through seven increasingly independent ride-control puzzles.

## Approach and alternatives

Reuse the R0 bit strip and block editor. Add exact per-bit step feedback and use the registered 32-bit instruction semantics. Keep the low-byte display and explain the full-word NOT result before masking. Append IDs 52–58 and keep the original codec and stars.

- No alternative selected yet; record any material tradeoff before implementation.

## Scope and documentation

Identify affected files, contracts and documentation before implementation.

## Verification

- Test equivalent solutions, all starting fixtures, instruction unlock boundaries, draft round trip, 32-bit NOT, and browser layout and replay. Run make test, Praetor, evidence and HTTPS checks. Evidence in ~/.local/state/assemblock-verification/academy-switchboard.

## Results and evidence

Record actual outcomes, affected contracts/docs, commits and evidence links as work completes.

## Change history

- 2026-12-27T17:12:37+01:00 — Plan created before implementation.

- 2026-12-27T17:16:40+01:00 — Appended assignments 52–58 and a second chapter drawer under Volume II. Reused the canonical AND, OR and NOT encoding and execution, with a matching Academy document validator. Existing compact register cards show operand bytes, and Step reports the result using the same bit order as R0. Kept NOT at machine word width and checked saved drafts and alternate programs. Final evidence and release logs remain outside the repository. Physical phone testing is pending.
