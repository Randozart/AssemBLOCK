---
schema: "codex-work-plan/v1"
created_at: "2026-12-27T17:57:12+01:00"
timezone: "Europe/Amsterdam"
status: "planned"
baseline_commit: "1322fb677ea28b37c726ec7201b1211b6d60e6c2"
supersedes: []
superseded_by: []
related: []
---

# canonical-blueprint

## Purpose

Use the Academy Blueprint look as the default in both Academy and Workspace. Prevent the launch flash.

## Approach and alternatives

Hide the interactive roots until Briev applies their visibility and show a small branded loading shell until boot_project finishes. Share the Academy paper, ink, primary action and canvas tokens with the Workspace Blueprint theme. Keep explicit alternate theme selections. Preserve workspace tools and zoom.

- No alternative selected yet; record any material tradeoff before implementation.

## Scope and documentation

Identify affected files, contracts and documentation before implementation.

## Verification

- Pause WebAssembly before startup to prove the old roots cannot paint, then resume and assert the Academy course map. Compare shared colors and layout at narrow and desktop widths. Exercise saved theme choices, run full make test, Praetor, evidence and HTTPS release checks.

## Results and evidence

Record actual outcomes, affected contracts/docs, commits and evidence links as work completes.

## Change history

- 2026-12-27T17:57:12+01:00 — Plan created before implementation.

- 2026-12-27T18:00:46+01:00 — At baseline 1322fb6, delayed WebAssembly exposed both full app roots before Briev applied visibility. Both roots now start hidden. The Blueprint loading shell hands off to the selected root after boot. Shared CSS supplies the Academy and Workspace canvas, surface, ink, primary action and add-button colors. Browser preferences still recognize each explicit theme value. Local legacy regression mode retains its original default for fixtures. The focused startup probe and 320, 390 and 1280 px palette previews passed. Full-build startup, regressions and release evidence go to ~/.local/state/assemblock-verification/canonical-blueprint.

- 2026-12-27T18:21:51+01:00 — Full view compilation rejected a second writer for the theme selector's b-bind. Restored theme selection through the existing transaction so it remains the only writer. An empty preference uses the initial Blueprint value in normal mode. Restarted the full suite.
