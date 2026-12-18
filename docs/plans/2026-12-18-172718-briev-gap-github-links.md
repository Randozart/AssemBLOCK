---
schema: "codex-work-plan/v1"
created_at: "2026-12-18T17:27:18+01:00"
timezone: "Europe/Amsterdam"
status: "done"
baseline_commit: "b1b793c8a64f424e4be1e30350ec92a88030380f"
supersedes: []
superseded_by: []
related: ["docs/plans/2026-12-18-163910-aca-001-academy-shared-project.md"]
---

# briev-gap-github-links

## Purpose

Track every open AssemBLOCK-recorded Briev compiler gap in the briev-lang GitHub issue tracker and link it back from ISSUES.md.

## Approach and alternatives

File the five missing issues for GAP-2026-12-17-03/04/05/06 and the remaining GAP-09 namespace collision, then append issue links and current-main verification notes to the records.

- No alternative selected yet; record any material tradeoff before implementation.

## Scope and documentation

ISSUES.md and this plan.

## Verification

- Issues #303-#307 resolve on github.com/Randozart/briev-lang; ISSUES.md links match; node docs/implementation/check.cjs --test, git diff --check and Praetor docs validation pass.

## Results and evidence

Record actual outcomes, affected contracts/docs, commits and evidence links as work completes.

## Change history

- 2026-12-18T17:27:18+01:00 — Plan created before implementation.

## Results and evidence

- Filed five GitHub issues in `Randozart/briev-lang`:
  - `#303` — b-each plain-struct projection and String item triggers (GAP-03)
  - `#304` — b-show/b-hide negation and conjunctions (GAP-04)
  - `#305` — b-each nested div sibling loss (GAP-05)
  - `#306` — reserved identifiers `spec` and `reg` (GAP-05/GAP-06)
  - `#307` — private helper names colliding in the shared root namespace (remaining GAP-09 limitation)
- Before filing, rechecked each against current Briev main `a7ef77c8a` and confirmed existing `#300` for GAP-02 is closed.
- Linked each issue back from the corresponding `ISSUES.md` record with the recheck result. `spec`/`reg`, b-show negation, nested-div loss, String item triggers, and namespace collision all reproduced; the struct-return field-access part of GAP-03 now passes and was excluded from `#303`.

## Change history

- 2026-12-18T17:27:18+01:00 — Plan created before filing and linking issues.
