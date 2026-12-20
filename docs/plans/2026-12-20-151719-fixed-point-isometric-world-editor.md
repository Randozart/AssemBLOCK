---
schema: "codex-work-plan/v1"
created_at: "2026-12-20T15:17:19+01:00"
timezone: "Europe/Amsterdam"
status: "completed"
baseline_commit: "73b2f44be4b022ccd5c2a8fe42d2e255ac184f59"
supersedes: []
superseded_by: []
related: ["docs/plans/2026-12-20-144631-fixed-tick-audio-arcade.md"]
---

# fixed-point-isometric-world-editor

## Purpose

Deliver portable fixed-point math, deterministic isometric picking, and Academy ride construction.

## Approach and alternatives

Use signed 16-bit fixed point with explicit rounding and saturation; integer diamond projection and deterministic painter ties; immutable construction with path access, atomic footprint and stable ids; browser vector view over the same editor state.

- Floating-point picking makes shared edges target-sensitive. Restrict exact arithmetic to bounded integer formats and document backend limits.

## Scope and documentation

MATH-001, WORLD-001, ACA-007. Independent pure components, Academy world lab, tests and docs. Baseline 73b2f44.

## Verification

- Independent half-tie and overflow vectors, cross-zoom/elevation/edge picking and reference painter order, atomic budget and footprint checks, saved browser construction replay, full make test, queue, formatting, Praetor, Git and source-bound checks.

## Results and evidence

Record actual outcomes, affected contracts/docs, commits and evidence links as work completes.

## Change history

- 2026-12-20T15:17:19+01:00 — Plan created before implementation.

- 2026-12-20T15:27:56+01:00 — Two OpenCode Go DeepSeek briefs completed, informing shared-edge tie tests and the small teaching construction contract. The numerical brief timed out; the signed format and independent ties were verified locally. Browser uses coordinate tile buttons and vector top faces; screen-point picking is verified through the geometry API. Final evidence label: assemblock-world.

- 2026-12-20T15:36:36+01:00 — Full make test passed with 248 Briev tests, 16 isolation tests, and all Chromium/QEMU smoke. Only progress and plan records changed after the full gate.
