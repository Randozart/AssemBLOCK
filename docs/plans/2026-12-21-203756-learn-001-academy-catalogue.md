---
schema: "codex-work-plan/v1"
created_at: "2026-12-21T20:37:56+01:00"
timezone: "Europe/Amsterdam"
status: "completed"
baseline_commit: "6534d75a7f9e9d57bb41ee7ca28a125c9f736005"
supersedes: []
superseded_by: []
related: ["docs/plans/2026-12-21-202858-academy-delivery.md", "docs/implementation/packages/academy-core.md"]
---

# learn-001-academy-catalogue

## Purpose

Make Academy identity independent of display order without changing existing learner-visible routing.

## Approach and alternatives

Add a versioned catalogue, explicit validation, and legacy adapters in src/academy.bv, with order-independence tests in tests/academy.bv.

A separate chapter/job/skill/capability catalogue gives migration code stable keys. Keeping lookup derived from assignment array indexes would make reordering unsafe. Rewriting every legacy lab in this package would mix storage and UI migration into an identity change; legacy adapters remain until their dependent packages replace them.

## Scope and documentation

Affected files: `src/academy.bv`, `tests/academy.bv` and this plan. No existing assignment text, current order, evaluator, save key or UI control changes in this package.

Baseline inventory:

- Jobs and legacy order are defined by `assignmentAt`, `assignmentById` and `assignmentIndexById`. Their current order is `mov`, `double`, `calculator`, `guess`, `inventory`, `tickets`, `pixels`, `arcade`, `world`, `crowds`, `saves`.
- Picker gates are `academyBlockAvailable` and its eligibility/tooltip consumers in `index.rbv`. They currently use `practiceStep` and legacy stage index 0–3 rather than job identity.
- Practice state is `practiceStep`, `open_practice`, `check_practice`, `continue_practice` and the topic controls. Steps 1–3 are attached to legacy stage 0 and advance to stage 1; they remain frozen in this package.
- The saved-selection preference uses `current.id`, and attempt keys already include `assignmentId`, version and seat. Fixture lookup and scoring are keyed by ID/version. No legacy key format changes here.
- Lab routing still uses `academyIndex == 4..10` with hard-coded `assignmentAt` calls in `index.rbv`; those are the migration adapters for LEARN-002 onward, not stable identity.
- Developer entry remains separate from Academy mastery and is unchanged.

## Verification

- Run `../briev-lang/target/release/brievc check tests/academy.bv`.
- Run focused `brievc test tests/academy.bv`; 16 tests cover catalogue integrity, reorder independence, invalid references, cycles and unknown versions.
- Run `make test`, `make format-check`, `node docs/implementation/check.cjs --test`, `praetor validate --warn` and `git diff --check` on the final tree. Preserve old assignment order and saved keys.

## Results and evidence

Implemented stable chapter, job, skill and capability catalogues in `src/academy.bv`, with `academyResolveJob`, `academyLookupJob`, ordered-key helpers and `academyCatalogDiagnostic`. Existing `assignmentAt`, `assignmentById`, `assignmentIndexById`, evaluator, keys and UI order remain compatible. Tests cover all eleven legacy mappings, reordering, inserting a synthetic job before Guess, unknown versions, duplicate IDs, missing skills/capabilities and chapter cycles.

Focused verification passed: `brievc check tests/academy.bv`, format check, and 16/16 tests in `tests/academy.bv`. Full repository gates are recorded in the external evidence record for `learn-001-academy-catalogue`; no UI or storage contract changed.

## Change history

- 2026-12-21T20:37:56+01:00 — Plan created before implementation.

- 2026-12-21T20:57:06+01:00 — Stable catalogue implemented; focused Academy suite 16/16 passed. Final repository gates pending on frozen tree.
