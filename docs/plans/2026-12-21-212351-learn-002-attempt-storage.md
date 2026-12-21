---
schema: "codex-work-plan/v1"
created_at: "2026-12-21T21:23:51+01:00"
timezone: "Europe/Amsterdam"
status: "completed"
baseline_commit: "d8719c4f336607c187a403cf59e664df88379065"
supersedes: []
superseded_by: []
related: ["docs/plans/2026-12-21-203756-learn-001-academy-catalogue.md", "docs/implementation/packages/academy-core.md"]
---

# learn-002-attempt-storage

## Purpose

Preserve Academy attempts and evidence across curriculum changes without overwriting legacy data.

## Approach and alternatives

Add a versioned Academy attempt store with typed lab/document records, non-destructive migration, independent drafts, forks and derived best evidence; leave legacy keys readable.

A new versioned record layer keeps legacy keys as the recovery floor during upgrades. Rewriting old keys would make quota, interruption and version upgrades destructive. Scores are recomputed from payloads rather than copied, so a schema or fixture change cannot silently preserve stale stars. Existing Academy UI continues reading legacy keys until LEARN-005 connects the shared run path; this package supplies and proves the migration boundary rather than switching live storage mid-package.

## Scope and documentation

- `src/academy.bv`: `academyLabAssignment` gives the storage boundary a pure job-kind predicate without importing UI state.
- `src/academy-store.bv`: v2 attempt/draft envelopes, legacy key adapters, fault-aware reads, migration, fork and rescored evidence for document and lab jobs.
- `tests/academy-store.bv` and `Makefile`: focused coverage added to the normal suite.
- Legacy keys use `assemblock:v1:academy:<id>:v<version>:attempt:<seat>` and remain byte-for-byte readable. New writes use `assemblock:v2:academy:<id>:v<version>:attempt:<seat>` and `:draft`.
- All 11 assignments use one storage contract; document attempts validate through project decode/to-document and `evaluateAttempt`, while labs keep their compact proof strings and validate through their domain scorers. Scores are derived and never stored.
- No browser schema switch or release is included in this package.

## Verification

- Storage tests cover all eleven routes, eight seats, changed order, quota/corruption/future/mismatch recovery, interrupted migration, draft isolation, fork and rescore after reopen; plus full repository gates.

## Results and evidence

Implemented non-destructive legacy reads, validated v2 envelopes, distinction of `ATTEMPT_DOCUMENT` and `ATTEMPT_LAB`, `academyMigrateLegacy`, `academySaveAttempt`, `academyReadAttempt`, `academyForkAttempt`, draft create/read/save, and `academyBestEvidence`. Interrupted migrations preserve original bytes and resume from the migrated prefix. Corrupt, future-version, mismatched and quota-rejected writes leave prior readable evidence intact.

Focused verification passed: `brievc check`, `make format-check`, and 5/5 tests in `tests/academy-store.bv`: all 11 legacy routes × eight seats, chapter reordering, interrupted migration, two reloads, document rescoring, independent drafts, fork, quota denial, corruption, future schema, mismatched keys, invalid lab proofs and lab rescoring. Full repository gates are recorded in the external evidence record for `learn-002-attempt-storage`.

## Change history

- 2026-12-21T21:23:51+01:00 — Plan created before implementation.

- 2026-12-21T21:38:23+01:00 — Attempt store and migration implemented; focused 5/5 suite passes. Final repository gates pending on frozen tree.
