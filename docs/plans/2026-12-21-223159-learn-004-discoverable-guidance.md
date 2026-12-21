---
schema: "codex-work-plan/v1"
created_at: "2026-12-21T22:31:59+01:00"
timezone: "Europe/Amsterdam"
status: "completed"
baseline_commit: "dd8a5fdfb216aacce148208761b6fb79a286ae86"
supersedes: []
superseded_by: []
related: ["docs/plans/2026-12-21-215758-learn-003-grading-harness.md", "docs/implementation/packages/academy-core.md"]
---

# learn-004-discoverable-guidance

## Purpose

Make the next Academy gesture obvious in the real editor without opening the Field Manual.

## Approach and alternatives

Centralize capability and guide decisions, surface one visible cue with motion controls and stable target signal, and verify touch/keyboard, cancellation focus, reduced motion and picker flows in smoke.

Compute the next step from job capabilities and actual editor state, then bind it to the real control. Adding a separate tutorial panel or auto-filling an operand would duplicate the editor and undermine discovery. A compact inline cue preserves the existing workbench and keeps motion settings beside the guidance. It must remain short enough that phone Run feedback stays inside the viewport.

## Scope and documentation

- `src/academy-guide.bv` and `tests/academy-guide.bv`: pure capability list, recommended instruction form, one cue action/target and stable copy.
- `index.rbv`: visible compact cue, on-cue Follow device/Pulse/Steady selector, stable integer/boolean view targets, picker open/close state, per-result picker target, and removal of the Field Manual-only motion control.
- `smoke.cjs`: phone and desktop motion checks, manual-closed guidance, touch and keyboard picker cancel/reopen, focus return, operand edit and Run, plus one-keyboard journey.
- Existing editor picker, inline operand form and undo remain the actual editing mechanisms. No operand answers or hidden controls are highlighted.

## Verification

- Pure guide tests for action/target availability and existing smoke extended for manual-closed cue, motion modes, picker cancel/reopen by keyboard and touch, edit/step/run and no duplicate/animated hidden cues; full repository gates.

## Results and evidence

Implemented pure `academyGuideAllows`, `academyGuideAvailableCommands`, `academyGuideRecommendedCommand` and `academyGuideFor`. The Academy workbench now shows one compact `tutorialCue` with the motion selector attached, one real target at a time (Add, append, Step, Run, Continue, next stage, edit row, one picker result, operand field or Place), and clears it when the target is unavailable or the picker closes. Follow-device respects reduced-motion; Pulse overrides it; Steady keeps the text and solid outline without animation.

Focused verification passed: `tests/academy-guide.bv` 3/3, `make build`, and `smoke.cjs` including all pre-existing browser/QEMU checks plus the new phone/keyboard guidance journey. A full `make test` run remains the final gate recorded in the external evidence for `learn-004-discoverable-guidance`.

## Change history

- 2026-12-21T22:31:59+01:00 — Plan created before implementation.

- 2026-12-21T23:12:12+01:00 — Guided capability and cue implementation complete; focused tests, build and expanded smoke pass. Full repository gate pending on frozen tree.
