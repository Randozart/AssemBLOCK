---
schema: "codex-work-plan/v1"
created_at: "2026-12-21T19:50:00+01:00"
timezone: "Europe/Amsterdam"
status: "active"
baseline_commit: "17ef009b654e72442c1c6a51abc047e1d9bc09e0"
supersedes: []
superseded_by: []
related: ["docs/plans/2026-12-21-191652-blueprint-canvas-first.md"]
---

# blueprint-viewport-zoom

## Purpose

Fill the available Developer viewport with the Blueprint field and support independent canvas zoom.

## Approach and alternatives

Use a bounded scrolling field with a scaled inner surface and keep headers and controls at native size. Keep other themes on their existing workspace zoom. Show debugging controls on demand and during a run or breakpoint stop.

- Scaling the whole workspace consumes room and shrinks controls. A fixed viewport fraction leaves unused height.

## Scope and documentation

Blueprint Developer layout, zoom controls and virtualization, contextual debug panel, browser checks and release.

## Verification

- Verify 50 to 200 percent, scrolling beyond the virtual window, keyboard zoom, reset, no outer overflow, viewport bottom and contextual debugging in Chromium. Run project gates, gather evidence under /tmp/ab-viewport and deploy after verification.

## Results and evidence

Record actual outcomes, affected contracts/docs, commits and evidence links as work completes.

## Change history

- 2026-12-21T19:50:00+01:00 — Plan created before implementation.

- 2026-12-21T20:00:56+01:00 — The first rendered check exposed a 40 px gap caused by a visually unintended resize event button. Explicitly hide it and remove extra view-switch margin. Desktop field now reaches the viewport edge; portrait keeps the execution bar within the initial viewport. Rebuild and test the final artifact.
