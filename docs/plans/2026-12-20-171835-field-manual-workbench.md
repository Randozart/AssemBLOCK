---
schema: "codex-work-plan/v1"
created_at: "2026-12-20T17:18:35+01:00"
timezone: "Europe/Amsterdam"
status: "planned"
baseline_commit: "6c46a54f034f820b95f46c1f915582d529b10512"
supersedes: []
superseded_by: []
related: ["docs/plans/2026-12-20-170836-academy-workbench-themes.md"]
---

# field-manual-workbench

## Purpose

Implement the Field Manual Academy workbench and test Blueprint and Digital Field Manual on its shared layout.

## Approach and alternatives

Parallel Academy markup and MOV onboarding with root-owned CSS and theme selector. Keep existing execution and project model. Preserve Developer entry and all lessons.

- Use three Academy palettes on the same markup and program state. This isolates
  visual choices from workflow changes. Persist the theme as a view preference.
- Keep the existing shared editor reachable while placing the guided MOV
  controls next to the assignment. The tutorial writes normal program edits.
  A separate lesson simulator would drift from the Developer program.
- Move the long stage map behind Jobs and attempt history behind Saved attempts.
  Keep Stars and Check within the active lesson.

## Scope and documentation

Change the RBV view and styles, keep the Developer entry and all Academy
jobs, and extend Chromium smoke for portrait use and theme persistence. Scope
the new palettes to Academy for this first implementation. The full Developer
layout design stays in the linked design plan.

## Verification

- Portrait and desktop Chromium for first action, Step feedback, theme switching and Crowds, plus repository test and formatting gates.

## Results and evidence

Use a private validation directory under /tmp for logs. The design is
unsuccessful if the first actionable control falls below the portrait fold,
the first Step does not expose a register write, or the theme switch modifies
the program or Academy progress.

## Change history

- 2026-12-20T17:18:35+01:00 — Plan created before implementation.

- 2026-12-20T17:27:40+01:00 — Added the Academy palette selector, guided MOV with real program
  edits and register feedback, Jobs and Saved attempts disclosures, and a
  full editor toggle for the first job. Added portrait touch, focus, reset,
  theme persistence and desktop visibility checks. The Developer redesign
  remains a separate pass. Validate the compiled HTML, the existing
  Makefile suites, Praetor, queue audit and Git hygiene.

- 2026-12-20T17:34:10+01:00 — Portrait Chromium verified the guided program path and all
  palettes. It also exposed that restoring the RBV state does not initialize
  the browser select value. The existing Briev browser control adapter now
  synchronizes the theme and destination controls with loaded state.

- 2026-12-20T17:36:19+01:00 — The initial compiled prototype completed the Academy campaign
  through Crowds and Saves. Visual inspection used 390 × 844 Chromium
  captures of all three palettes. The menu restoration correction passed
  a reduced browser fixture and is included in the final compiled build.
  Keep native and browser evidence in /tmp/assemblock-field-evidence.
