---
schema: "codex-work-plan/v1"
created_at: "2026-12-27T22:09:33+01:00"
timezone: "Europe/Amsterdam"
status: "planned"
baseline_commit: "ed4fc4347d8e1a1c8dcf1394a847f7a0f1fde7af"
supersedes: []
superseded_by: []
related: ["docs/plans/2026-12-27-211634-academy-beyond-register.md"]
---

# academy-word-lens

## Purpose

Make word changes, product halves and protected bits visible in the Academy.

## Approach and alternatives

Use Briev view data derived from pre-write operands and current registers. Keep details inline and optional.

- Prefer one expandable word below the register strip over a permanent inspector. Use Step feedback for transient visualizations and retain static text for reduced motion.

## Scope and documentation

index.rbv, Academy view models, styles and browser tests. Document in CHANGES.md. Preserve 86 assignments, draft format, grading and .bad exports. Keep Chapter 13 separate.

## Verification

- make test, praetor validate --warn, roadmap, evidence runner, desktop and 320px browser checks, HTTPS replay and seven asset hashes.

## Results and evidence

External logs in ~/.local/state/assemblock-verification/academy-lens/.

## Change history

- 2026-12-27T22:09:33+01:00 — Plan created before implementation.

- 2026-12-27T22:16:58+01:00 — Implemented the inline inspector, panel warnings relative to the selected starting sample, product halves and word-wide Step comparisons. The focused replay passed from MOV to graduation at 320px and all 38 model tests passed. Adjusted fill animation and contrast for the final run. Run all make test recipes, with the independent native tests in parallel with make build, then both browser suites. Physical device verification remains pending.
