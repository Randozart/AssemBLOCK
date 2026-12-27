---
schema: "codex-work-plan/v1"
created_at: "2026-12-27T20:10:07+01:00"
timezone: "Europe/Amsterdam"
status: "planned"
baseline_commit: "39b9617157b50799d2d7800d6d5e22891dd6d2a7"
supersedes: []
superseded_by: []
related: []
---

# academy-signed-containers

## Purpose

Teach two’s complement, carry, signed overflow, arithmetic shift and byte and halfword extension in two Academy chapters.

## Approach and alternatives

Append IDs 70–81. Keep 32-bit machine semantics and label the byte arithmetic preview separately. Reuse the fixed-width evaluator and sign extension helpers, share the chapter-specific operation gates, and use Academy encodings for extensions absent from the Workbench. Use the existing bit strip, compact readout and feedback.

- No alternative selected yet; record any material tradeoff before implementation.

## Scope and documentation

Identify affected files, contracts and documentation before implementation.

## Verification

- Test two’s complement boundaries, carry versus overflow, logical and arithmetic shifts, signed rounding, extension and stale draft rejection. Check .bad compilation, full make test, Praetor, evidence and HTTPS. Evidence in ~/.local/state/assemblock-verification/academy-signed-containers.

## Results and evidence

Record actual outcomes, affected contracts/docs, commits and evidence links as work completes.

## Change history

- 2026-12-27T20:10:07+01:00 — Plan created before implementation.

- 2026-12-27T20:15:10+01:00 — Appended five signed arithmetic puzzles and seven extension puzzles. The byte preview uses the existing fixed-width evaluator while the machine retains 32-bit registers. Chapter-specific draft and editor gates introduce the extensions in order. The halving finale requires shifts and addition, and the packed-word finale checks both outputs across eight words. Focused model tests passed 34/34. The portrait replay finished all 82 puzzles through the two new chapters, and the new exported instructions compiled for AArch64 and RV64. Physical phone testing is pending.
