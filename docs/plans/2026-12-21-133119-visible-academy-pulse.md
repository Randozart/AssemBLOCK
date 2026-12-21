---
schema: "codex-work-plan/v1"
created_at: "2026-12-21T13:31:19+01:00"
timezone: "Europe/Amsterdam"
status: "completed"
baseline_commit: "a81cd68b62867c9d686545394da677a348eb8abf"
supersedes: []
superseded_by: []
related: ["docs/plans/2026-12-21-121424-guess-guided-workbench.md"]
---

# visible-academy-pulse

## Purpose

Make the suggested action visually unmistakable, including on clipped phone controls.

## Approach and alternatives

Animate a contrasting full surface and expanding halo, keep text legible, respect system motion by default and allow a local explicit choice.

- A shadow alone is subtle and can be clipped. Avoid moving the hit area or flashing.

## Scope and documentation

RBV Academy styles, manual motion preference, README, smoke checks. Keep saved programs and grading unchanged.

## Verification

- Compare rendered live and local frames, all themes, reduced motion and opt-in, controls after retry, phone/desktop Chromium, format, Praetor, evidence in /tmp/ab-pulse.

## Results and evidence

Record actual outcomes, affected contracts/docs, commits and evidence links as work completes.

## Change history

- 2026-12-21T13:31:19+01:00 — Plan created before implementation.

- 2026-12-21T13:43:10+01:00 — Live frames showed a clipped shadow and unchanged fill. Switched to a 1.35 s high-contrast surface pulse plus inset glow, added one-block retry cue and saved motion choice. Inspected frames for three themes. Autonomous animation sampled at 320 and 1280 px beyond five seconds. Full Chromium/QEMU smoke, formatting and Praetor passed.
