---
schema: "codex-work-plan/v1"
created_at: "2026-12-21T10:53:17+01:00"
timezone: "Europe/Amsterdam"
status: "completed"
baseline_commit: "66c5ca535af5276d8b68394faed0b20f5de9e470"
supersedes: []
superseded_by: []
related: ["docs/plans/2026-12-21-090119-academy-block-guidance.md"]
---

# academy-run-feedback

## Purpose

One Run executes, explains and credits Academy program attempts.

## Approach and alternatives

Use bounded selected-input execution and the existing all-input evaluator. Place the result by Run. Distinguish the immediate task from bonus criteria and preserve duplicate detection.

- Grading Step or using only visible registers would spoil exploration or accept hard-coded answers.

## Scope and documentation

RBV program jobs and practice, evaluator copy, browser and unit tests, README. Preserve Developer debug and activity-specific lab checks.

## Verification

- Test wrong MOV, partial credit, repeated saves, Step, retries, differing inputs, timeout and phone visibility. Run make test, format, Praetor, evidence in /tmp/ab-run.

## Results and evidence

Record actual outcomes, affected contracts/docs, commits and evidence links as work completes.

## Change history

- 2026-12-21T10:53:17+01:00 — Plan created before implementation.

- 2026-12-21T10:54:50+01:00 — User requested a pulsing glow for the next tutorial action. Highlight one control at a time, with a steady reduced-motion fallback. Test focus progression and reduced motion.

- 2026-12-21T11:04:48+01:00 — Also emit braced targ in .bad exports and import matching delimiters while keeping legacy site source readable. Preserve span tags. Verify golden outputs, import and compiled target behavior using the sibling Briev feature branch.

- 2026-12-21T11:10:13+01:00 — User supersedes compatibility. Remove site syntax and migrate owned programs, native fixtures, tests and docs. Keep internal AST and map tags stable. Check std and reject retired spelling.

- 2026-12-21T11:18:35+01:00 — Implemented immediate Run feedback and one pulsing action with reduced-motion fallback. Focused Chromium checks and all 48 Academy, instruction, emission, ABI and import tests passed. Migrated native programs and golden output to targ. Compiler branch feat/bad-targ required. Logs /tmp/ab-run.
