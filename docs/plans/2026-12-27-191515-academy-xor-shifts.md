---
schema: "codex-work-plan/v1"
created_at: "2026-12-27T19:15:15+01:00"
timezone: "Europe/Amsterdam"
status: "planned"
baseline_commit: "b40cfa8dad8805330864109657d97b14f1b11689"
supersedes: []
superseded_by: []
related: []
---

# academy-xor-shifts

## Purpose

Teach XOR and logical shifts through progressively harder register puzzles.

## Approach and alternatives

Append four XOR and seven shift assignments. Preserve drafts and the shared Blueprint layout. Teach toggling before comparing lineups. Distinguish the low byte from the 32-bit word and show shift outcomes and discarded bits within the existing feedback area. Use the existing fixed-width evaluator and canonical draft encodings.

- No alternative selected yet; record any material tradeoff before implementation.

## Scope and documentation

Identify affected files, contracts and documentation before implementation.

## Verification

- Test all puzzles, equivalent solutions, operation availability, source export, saved drafts, invalid shift counts, logical right shift of the top bit, and chapter navigation on 320px Chromium. Run full make test, Praetor, evidence and HTTPS checks. Evidence in ~/.local/state/assemblock-verification/academy-xor-shifts.

## Results and evidence

Record actual outcomes, affected contracts/docs, commits and evidence links as work completes.

## Change history

- 2026-12-27T19:15:15+01:00 — Plan created before implementation.

- 2026-12-27T19:20:26+01:00 — Appended assignments 59–69 with two drawers under Volume II. Verified stable draft encodings and operation unlocks. The restoration exercise checks the intermediate flip, while the other exercises grade outcomes across starting cases. The shift evaluator zero-fills SHR and refuses counts outside the word width before writing. Step reuses the feedback area to show low bits, the full word for high-bit cases and discarded nonzero bits. Focused model tests passed 31/31. Physical phone testing remains open.
