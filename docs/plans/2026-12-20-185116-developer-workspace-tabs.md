---
schema: "codex-work-plan/v1"
created_at: "2026-12-20T18:51:16+01:00"
timezone: "Europe/Amsterdam"
status: "planned"
baseline_commit: "bf2dbef53f7cb668a90e3be8a91eb71ea197f904"
supersedes: []
superseded_by: []
related: ["docs/plans/2026-12-20-170836-academy-workbench-themes.md"]
---

# developer-workspace-tabs

## Purpose

Bring AssemBLOCK workspace palettes, panel switching and native zoom to Developer.

## Approach and alternatives

Use RBV workspace state and existing editor DOM. Focus one panel on phone and allow a combined desktop workspace. Use mobile browser zoom and desktop scaling without suppressing input.

- No alternative selected yet; record any material tradeoff before implementation.

## Scope and documentation

Identify affected files, contracts and documentation before implementation.

## Verification

- Verify tab switching preserves program, palette persists, mobile width and zoom constraints, and desktop retains full editor access.

## Results and evidence

Record actual outcomes, affected contracts/docs, commits and evidence links as work completes.

## Change history

- 2026-12-20T18:51:16+01:00 — Plan created before implementation.

- 2026-12-20T18:53:45+01:00 — Earlier picker build passed the focused picker and Academy
  campaign. The broader smoke exposed a Developer issue after moving the
  editor above the palette on phones: clicking a selected row, scrolling to
  the palette, and choosing ADD could append rather than patch. Preserve
  canonical panel order in All, and use Program, Blocks and Inspect to
  switch on demand. Check that the selected row remains the edit target.

- 2026-12-20T18:54:10+01:00 — Added All, Program, Blocks and Inspect panels while keeping the
  editor mounted. The chosen Academy palette also applies to Developer.
  Scale only the workspace with browser CSS zoom. The viewport metadata
  preserves native browser zoom and the document reflows at narrower
  widths. Verification includes program preservation and a phone viewport.
