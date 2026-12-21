---
schema: "codex-work-plan/v1"
created_at: "2026-12-21T20:19:15+01:00"
timezone: "Europe/Amsterdam"
status: "completed"
baseline_commit: "7b45e2d8e265d05b4fe9edaf1fa505e0071343bf"
supersedes: []
superseded_by: []
related: ["docs/decisions/2026-12-20-academy-one-editor.md", "docs/plans/2026-12-17-125140-theme-park-capstone.md"]
---

# academy-curriculum

## Purpose

Design an accessible assembly curriculum from MOV through an original park simulator and a bootloader.

## Approach and alternatives

Map executable challenges to prerequisites and observable mastery in the shared editor.

- Prefer a portable machine with progressively exposed internals over gate-first prerequisites or several simultaneous ISAs. Check transfer with unseen inputs and target-specific counterexamples.

## Scope and documentation

Add docs/academy-curriculum.md and link the teaching order from the roadmap. Design only. Preserve assignment IDs, runtime, release and queue. Baseline assignmentAt goes directly from double to width flags, Guess and indexed inventory.

## Verification

- Check prerequisite continuity, source evidence, links, handbook consistency and diff.

## Results and evidence

See curriculum for evidence and unrun learner trials.

## Change history

- 2026-12-21T20:19:15+01:00 — Plan created before implementation.

- 2026-12-21T20:22:30+01:00 — Curriculum drafted and linked from the roadmap. Reviewed prerequisite order and both graduation contracts. Handbook checker reports 59 packages and the same three outstanding. No runtime changes or learner tests.
