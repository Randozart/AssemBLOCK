created: 2026-12-26T11:15:00+01:00
timezone: Europe/Amsterdam
topic: academy-storage-rows-controller
status: done
baseline: c809346 (main, after academy attempt-rows slice)

Purpose — extract the remaining pure storage-backed Academy row projections out of index.rbv into src/controllers/academy_storage_rows.bv, leaving storage access in thin root adapters.
Scope — the three Academy row structs (AcademyFixtureRow, AcademyAttemptRow, AttemptStats) move into the controller; pure functions fixtureRowsFor, attemptStatsFromEvidence, attemptRowsForReads, savedAttemptSlotIn, freeAttemptSlotFrom become reusable; root adapters own local_get/storage reads and remain single-writer for flat display bindings.
Alternatives — leaving the defn bodies in index.rbv (no file, no reuse); keeping rows storage-bound.
Tradeoff — storage reads stay in root; pure row computation and structs move into the controller.
Verification — `tests/controllers/academy_storage_rows.bv` 4/4; `brievc check index.rbv` OK; `make format-check` passed (180 files); full `make test` including Chromium smoke passed.
Next — R5 composition-root/documentation cleanup; remaining composition-root lookups.
