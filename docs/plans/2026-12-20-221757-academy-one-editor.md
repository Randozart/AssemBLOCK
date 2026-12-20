---
schema: "codex-work-plan/v1"
created_at: "2026-12-20T22:17:57+01:00"
timezone: "Europe/Amsterdam"
status: "planned"
baseline_commit: "72af29e8ee881a333d5b8ff4bd1de04bb0916a7c"
supersedes: ["docs/plans/2026-12-20-202724-academy-first-actions.md", "docs/plans/2026-12-20-211719-academy-investigation.md"]
superseded_by: []
related: ["docs/plans/2026-12-17-111426-assemblock-academy-and-developer-environment.md", "docs/plans/2026-12-17-125140-theme-park-capstone.md"]
---

# academy-one-editor

## Purpose

Document the decision to teach assembly by growing one playable simulation in the Developer editor.

## Approach and alternatives

Record a design decision with a worked progression, migration boundaries and falsifiable learner and program checks. Link from README and the delivery roadmap.

- Standalone forms expose an action quickly but bypass the skills needed to build programs. Opening every Developer panel would overwhelm beginners.

## Scope and documentation

Documentation only. Preserve existing lessons, saves, package statuses and both graduation paths.

## Verification

- Check claims against index.rbv, src/academy.bv and smoke.cjs. Run node docs/implementation/check.cjs, git diff --check and offline link and source gates under /tmp/ab-editor-docs.

## Results and evidence

Record actual outcomes, affected contracts/docs, commits and evidence links as work completes.

## Change history

- 2026-12-20T22:17:57+01:00 — Plan created before implementation.

## Decision record

[Academy grows into Developer](../decisions/2026-12-20-academy-one-editor.md)
is the canonical design decision. Supersession applies to the bespoke starting
interfaces and missing-rule puzzles. Preserve the earlier work on discoverability,
undo, saves and optional references. The README and roadmap point to the decision.
No implementation or delivery status changes. At baseline the queue checker
reported 59 packages and three unfinished. Verify the same after publication
of the document in the local repository.
