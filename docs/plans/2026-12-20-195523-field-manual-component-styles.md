---
schema: "codex-work-plan/v1"
created_at: "2026-12-20T19:55:23+01:00"
timezone: "Europe/Amsterdam"
status: "planned"
baseline_commit: "c213fce5587e49aafbe6a05b768ab58aec48c89d"
supersedes: []
superseded_by: []
related: []
---

# field-manual-component-styles

## Purpose

Carry the workbench palette through blocks, text, controls and readouts in Academy and Developer.

## Approach and alternatives

Use shared theme tokens for component surfaces, text and interaction states. Keep semantic differences for instruction families and preserve simulated pixel and hardware data. Reuse component selectors rather than adding a theme mode or changing layouts.

- No alternative selected yet; record any material tradeoff before implementation.

## Scope and documentation

Identify affected files, contracts and documentation before implementation.

## Verification

- Check computed colors and contrast across all three themes in portrait Academy and desktop Developer, then run the compiled browser smoke and repository static gates.

## Results and evidence

Record actual outcomes, affected contracts/docs, commits and evidence links as work completes.

## Change history

- 2026-12-20T19:55:23+01:00 — Plan created before implementation.

At `c213fce`, palette blocks use fixed dark fills and some override the page's
text token locally. The calculator, debugger, graph, register banks, inspector,
stack, layout, and project panels mix fixed dark colors with themed text. Replace
those colors at their existing declarations so state and hover specificity remain
local to each component. Use paper, sheet and wash for hierarchy, signal for reads
and successful outcomes, and dedicated review and fault tokens for changed and
fault states. Keep simulated image data and the meaning of graphics intact.

The alternative of layering universal overrides would leave two competing sets of
styles and flatten distinct states. This change affects `index.rbv` styles only,
with browser coverage in `smoke.cjs`. Use `/tmp/assemblock-theme-*` for evidence.
The visual result fails if tabs, selection, reads, writes or faults become hard to
distinguish, a block's primary text falls below 4.5:1 contrast, or the document
widens at portrait widths.

- 2026-12-20T19:59:36+01:00 — Moved fixed component colors to shared theme roles, with MOV, arithmetic and control/target blocks retaining distinct styling. Verified the preview in Chromium at 390 and 1280 pixels, with palette/listing color parity and 4.5:1 text contrast across all three themes. Final compiled verification will use the same test.

- 2026-12-20T20:03:46+01:00 — User requested a wider Academy. Increase its desktop cap from 940 to 1180 pixels, maintain outer gutters, and keep the existing prompt measure and mobile layout. Extend the browser check to verify both viewport sizes.

- 2026-12-20T20:05:09+01:00 — User requested independent panel toggles. Keep Program, Blocks and Inspect mounted when hidden, allow all eight combinations, use Show all as a restore action, and give the empty workspace a recovery hint. Use normal grid flow for desktop pairs and the existing stacked mobile layout. Smoke checks visibility, ARIA, document retention, empty recovery and responsive zoom.

- 2026-12-20T20:06:23+01:00 — User identified the redundant Register lab heading. Remove it and its old page title, keep target and Academy actions in the toolbar, and assert the former heading is absent.
