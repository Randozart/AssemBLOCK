---
schema: "codex-work-plan/v1"
created_at: "2026-12-21T12:14:24+01:00"
timezone: "Europe/Amsterdam"
status: "completed"
baseline_commit: "96f796f101b7737cc74fdeff57ca15b51b3080de"
supersedes: []
superseded_by: []
related: []
---

# guess-guided-workbench

## Purpose

Keep the Academy workspace familiar at Guess and make the tutorial pulse perceptible after reading.

## Approach and alternatives

Share the programming layout and picker through Guess. Support editing named flow blocks and show concise instructions in the field manual. Sustain the pulse with a reduced-motion fallback.

- Keeping the separate palette forces a second editor workflow. Keep dedicated later labs for non-program activities.

## Scope and documentation

RBV controls, assignment wording, browser tests, README. Preserve grading and project formats.

## Verification

- Use portrait and desktop campaign checks including full Guess through the picker, edits, timeout, pulse timing and reduced motion. Build, run make test, formatting, Praetor and source checks in /tmp/ab-guess.

## Results and evidence

Record actual outcomes, affected contracts/docs, commits and evidence links as work completes.

## Change history

- 2026-12-21T12:14:24+01:00 — Plan created before implementation.

- 2026-12-21T12:45:10+01:00 — Unified the four programming jobs, added label choices, retained stable IDs on rename, and used native fragment navigation to show the next heading. Verified sustained halo after four cycles and reduced motion. All native test files passed. The first browser run exposed a Next handler bug. Corrected and verified direct Guess navigation and the full Academy campaign at phone and desktop widths. Evidence in /tmp/ab-guess.
