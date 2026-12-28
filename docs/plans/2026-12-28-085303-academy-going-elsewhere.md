---
schema: "codex-work-plan/v1"
created_at: "2026-12-28T08:53:03+01:00"
timezone: "Europe/Amsterdam"
status: "planned"
baseline_commit: "70d215225020822368b0ce5d5853e8a0576d09be"
supersedes: []
superseded_by: []
related: ["docs/academy-design.md", "docs/plans/2026-12-27-230549-academy-next-instruction.md"]
---

# academy-going-elsewhere

## Purpose

Teach forward JMP and labels through prediction and program repair. Visually distinguish destinations, transfers and data operations.

## Approach and alternatives

Use a violet arrow block, teal flag label and a continuous gutter route. Labels name the next executable instruction. Share PC resolution between Step, Run and grading.

- Limit Chapter 14 to one forward transfer and named markers finish and relay. Avoid cycles before bounded loops. A marker occupies a row but costs no step. Keep invalid drafts editable and diagnose before execution.

## Scope and documentation

IDs 90–93, Academy validation, codec, Step and Run, map, editor, CSS and CHANGES.md. Preserve earlier scores and the Workbench operand model.

## Verification

- Model and browser negative and positive checks, native .bad export via QEMU, full make test recipes, Praetor, roadmap, evidence, seven-file publication and public replay.

## Results and evidence

Evidence under ~/.local/state/assemblock-verification/academy-jump/.

## Change history

- 2026-12-28T08:53:03+01:00 — Plan created before implementation.

- 2026-12-28T09:00:23+01:00 — Implemented four assignments, two marker slots and one forward route. The model tests and focused browser replay passed. Corrected the route selector to use one writer and kept row actions horizontal at 320px. Final gates cover every make test recipe with native tests parallel to the bundled build, QEMU for both .bad targets, browser replays and seven deployed assets. Physical phone testing remains pending.
