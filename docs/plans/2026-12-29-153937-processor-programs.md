---
schema: "codex-work-plan/v1"
created_at: "2026-12-29T15:39:37+01:00"
timezone: "Europe/Amsterdam"
status: "completed"
baseline_commit: "4cde8be9fd3dff644a73b76b4a74afe6943a2609"
supersedes: []
superseded_by: []
related: ["docs/plans/2026-12-29-112851-academy-flow-construction.md"]
---

# processor-programs

## Purpose

Make Chapters 6–12 teach independent assembly through executable processor problems.

## Approach and alternatives

Keep the working progression and add changing inputs, a restricted swap, packed fields, calibration and fixed-point scaling. Replace completed ADD traces. Map prior positions to new positions and retain compatible program keys.

- Appending a separate drill bank would leave the weak progression on the main path. Keep the existing blueprint and expose Change case for programs.

## Scope and documentation

Briev Academy model, editor, save mapping, curriculum notes, model and browser replays. Baseline 4cde8be with 42 processor jobs.

## Verification

- Check all new solutions and wrong programs, profile migration, exports under QEMU, phone and desktop replay, make test, Praetor, evidence, deploy and public replay. Reject if a starter wins, later unlocks bypass restrictions or a changed job inherits stars.

## Results and evidence

Record actual outcomes, affected contracts/docs, commits and evidence links as work completes.

## Change history

- 2026-12-29T15:39:37+01:00 — Plan created before implementation.

- 2026-12-29T15:56:26+01:00 — Expanded Volume II to 54 jobs. Stable IDs use a local order list because a constant list produced incorrect browser navigation. Separate keys for 71/72. Fixed wide-target shift normalization and replay limits. Focused 109/109 model tests and formatting passed. Prior browser replay and QEMU checks passed before final replay adjustment. Freeze at commit and run make test, praetor validate --warn, verified-development against 4cde8be, AArch64 and RV64 exports, deployment checks and public replay. Evidence in ~/.cache/assemblock-processor.
