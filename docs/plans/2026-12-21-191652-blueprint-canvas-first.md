---
schema: "codex-work-plan/v1"
created_at: "2026-12-21T19:16:52+01:00"
timezone: "Europe/Amsterdam"
status: "active"
baseline_commit: "c8bb28a0978459dab8a14008b8d70667092f7ff8"
supersedes: []
superseded_by: []
related: ["docs/plans/2026-12-21-151545-light-blueprint-workbench.md", "docs/plans/2026-12-21-154101-blueprint-hierarchy.md"]
---

# blueprint-canvas-first

## Purpose

Give Blueprint Developer a canvas-first layout with a compact toolbar and accessible tools.

## Approach and alternatives

Combine app and workspace tools, fit program tools and live registers into one desktop band, put quick blocks in the library, and expose selection and debug controls only when useful.

- Leaving the editor controls in separate stacked sections preserves their visual independence but keeps the canvas too far down.

## Scope and documentation

Blueprint Developer layout and shared markup used by Academy and the other themes.

## Verification

- Measure canvas position and visible area at desktop and portrait sizes. Test Run, Step, block selection, breakpoints, native lanes, zoom, and panel toggles. Run the existing browser suite and capture comparison frames under /tmp/ab-canvas-first.

## Results and evidence

Record actual outcomes, affected contracts/docs, commits and evidence links as work completes.

## Change history

- 2026-12-21T19:16:52+01:00 — Plan created before implementation.

- 2026-12-21T19:23:59+01:00 — Moved quick blocks into the library and made the compact toolbar, canvas-first phone order and contextual edit row available in Blueprint Developer. Collapsed execution trace behind a disclosure. Compared against c8bb28a and corrected CSS grid placement so the debugger stays below the canvas.
