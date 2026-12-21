---
schema: "codex-work-plan/v1"
created_at: "2026-12-21T09:01:19+01:00"
timezone: "Europe/Amsterdam"
status: "completed"
baseline_commit: "7277e7864ad37ad0afac397c474415067a8f5ba7"
supersedes: []
superseded_by: []
related: ["docs/plans/2026-12-20-225935-instruction-composer.md"]
---

# academy-block-guidance

## Purpose

Teach newly available block types in context and make attempts legible on phones.

## Approach and alternatives

Mark unfamiliar operations in the picker, explain highlighted operands with independent examples, move attention to Step and Check, show explicit results next to the action and reset on edits.

- A blocking tutorial or prefilling answers would take choices away. Avoid both.

## Scope and documentation

RBV Academy, smoke tests, README. Keep Developer, saves and scoring intact.

## Verification

- Portrait and desktop Chromium including retries, transitions and overflow. Reject stale results or offscreen controls. make test, formatting, Praetor, evidence in /tmp/ab-coach.

## Results and evidence

Record actual outcomes, affected contracts/docs, commits and evidence links as work completes.

## Change history

- 2026-12-21T09:01:19+01:00 — Plan created before implementation.

- 2026-12-21T09:16:22+01:00 — Built session-scoped first-use highlighting and reversible tips for the seven Academy picker commands, track prompts and explicit check results. Compact MOV portrait checks cover 320 and 390 widths, edits and retries. The first screenshot exposed clipped failure text, so both verdicts now precede Check on narrow screens. Wrapped a baseline overlong import in tests/hosted-machine.rbv to restore the format gate. Focused Chromium passed. Final evidence in /tmp/ab-coach (build.log, focus, full, hash, evidence). Physical phone keyboards and comprehension remain unverified.
