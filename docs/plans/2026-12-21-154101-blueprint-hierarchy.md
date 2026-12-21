---
schema: "codex-work-plan/v1"
created_at: "2026-12-21T15:41:01+01:00"
timezone: "Europe/Amsterdam"
status: "active"
baseline_commit: "06634ca810b4c82290df076864e2918ca558542f"
supersedes: []
superseded_by: []
related: ["docs/plans/2026-12-21-151545-light-blueprint-workbench.md"]
---

# blueprint-hierarchy

## Purpose

Reduce repeated Blueprint workbench labels and unify colors outside the canvas.

## Approach and alternatives

Keep one primary program toolbar, show native lane headings only with extra lanes, simplify fixed listing boundaries and put detailed register inspection behind a disclosure in Blueprint.

- A global restyle risks undoing the Field Manual layout. Keep the cleanup centered on Blueprint and preserve controls and instructional status.

## Scope and documentation

Blueprint layout, shared redundant live-register bar, theme tokens, browser regression checks.

## Verification

- Check one register readout before the canvas, access to architecture and inspection controls, program counters and export parity. Inspect desktop and portrait screenshots and run the existing formatting, browser and native checks.

## Results and evidence

Record actual outcomes, affected contracts/docs, commits and evidence links as work completes.

## Change history

- 2026-12-21T15:41:01+01:00 — Plan created before implementation.

- 2026-12-21T15:42:53+01:00 — Removed the duplicate Developer register bar and Instructions heading. Blueprint hides the secondary Academy shortcut and decorative function boundaries. Register details remain in Inspect with one live numeric readout above the canvas. Kept amber on Run and arithmetic, with neutral chrome and consistent teal write highlights. Evidence in /tmp/ab-blueprint-clean.
