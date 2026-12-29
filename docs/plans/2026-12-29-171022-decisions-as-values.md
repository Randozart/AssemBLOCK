---
schema: "codex-work-plan/v1"
created_at: "2026-12-29T17:10:22+01:00"
timezone: "Europe/Amsterdam"
status: "completed"
baseline_commit: "bf79ade9dd83860f6058682b7c43e35ffd72a633"
supersedes: []
superseded_by: []
related: ["docs/plans/2026-12-29-162346-register-mastery.md"]
---

# decisions-as-values

## Purpose

Teach SLT and SLTU through independent assembly programs in Chapter 18.

## Approach and alternatives

Reuse the Academy editor and 32-bit simulation. Append six jobs on the main path, keep existing keys and mastery numbering, and use BAD width normalization for export. A separate Workbench operation rollout would expand the scope and can follow independently.

- No alternative selected yet; record any material tradeoff before implementation.

## Scope and documentation

Identify affected files, contracts and documentation before implementation.

## Verification

- Test equality, mixed signs, register aliasing, all fixtures, blank and faulty starters, legacy navigation, draft replay, desktop and portrait authoring, exported native comparisons on AArch64 and RV64, and the full repository suite. Fail if grading accepts the wrong ordering, or export disagrees with 32-bit simulation.

## Results and evidence

Record actual outcomes, affected contracts/docs, commits and evidence links as work completes.

## Change history

- 2026-12-29T17:10:22+01:00 — Plan created before implementation.

- 2026-12-29T17:19:20+01:00 — Six blank assignments append to Volume III. Saved positions map forward from job 121, mastery remains outside the main course, and codecs keep prior keys. Both comparisons use an Academy-only block and sign-insensitive operand alignment for 64-bit BAD export. Focused 117 model tests, formatting, portrait authoring and native QEMU boundary tests passed. Final gates on the committed source are make test, Praetor, verified-development against bf79ade, fresh native export runs and public replay. Evidence in ~/.cache/assemblock-ch18.
