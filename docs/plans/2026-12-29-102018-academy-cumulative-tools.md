---
schema: "codex-work-plan/v1"
created_at: "2026-12-29T10:20:18+01:00"
timezone: "Europe/Amsterdam"
status: "completed"
baseline_commit: "d46f3683d3159dd9d30b3707fcd873271aa0f284"
supersedes: []
superseded_by: []
related: ["docs/plans/2026-12-29-093850-academy-programming-review.md"]
---

# academy-cumulative-tools

## Purpose

Restore earlier tools to flow, enable learning across replays and make optimisation goals measurable.

## Approach and alternatives

Share an operation policy across picker and decoder. Add compact categories, search, word inspection and measured step budgets while retaining saved solutions.

Keep stage-based defaults for new players and record solved progress for replay. Avoid a permanently expanded grid or unrestricted fresh starts. Keep timing challenges linear. Count actual executed steps in the existing interpreter rather than estimate from source length.

## Scope and documentation

Academy model, index.rbv, styles, model and browser tests, design notes and CHANGES. Preserve IDs, drafts and existing star floors. Chapter rewrites follow separately.

## Verification

- Model tests including restrictions and alternative programs, make test and format, portrait and desktop replay, Praetor, evidence and public release checks.

## Results and evidence

Evidence under ~/.cache/assemblock-toolbox. Run make test, praetor validate --warn, verified-development changed scope and release replay. Reject if a hidden operation is selectable, save round trips lose blocks or stars decline.

## Change history

- 2026-12-29T10:20:18+01:00 — Plan created before implementation.

- 2026-12-29T10:34:09+01:00 — Implemented a searchable Briev picker with learned replay, profile recovery, low-byte readouts and longest-path grading on IDs 93, 95 and 97. Fixed single-writer binding ambiguity. Initial 56 model checks and a browser run passed. Added a skipped-demo migration regression after an older-profile probe. Final suite, release and evidence recorded externally.
