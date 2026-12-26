created: 2026-12-26T09:59:51+01:00
timezone: Europe/Amsterdam
topic: academy-attempt-rows-controller
status: done
baseline: 501dd71 (main, after module-tree slice)

Purpose — extract the pure Academy attempt/status projection (best-attempt text and next-requirement text) out of index.rbv into a pure controller.
Scope — move `bestAttemptText` and `nextRequirementText` into `src/controllers/academy_attempt_rows.bv`; `index.rbv` keeps only thin callers. Gate — `brievc check`, `make format-check`, full `make test` including Chromium smoke.
Alternatives — leaving the two defn bodies in index.rbv (no new file); broader extraction of attempt rows (fixture/attempt builders + storage-backed reads) deferred as the R5 slice.
Tradeoff — small, focused slice; zero-risk extraction of pure text helpers. Storage-backed parts stay in root.
Verification — `tests/controllers/academy_attempt_rows.bv` must pass; `make test` incl. smoke; brievc check index.rbv OK.
Next — remaining composition-root lookups and R5 documentation cleanup.
