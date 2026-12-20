---
schema: "codex-work-plan/v1"
created_at: "2026-12-20T21:17:19+01:00"
timezone: "Europe/Amsterdam"
status: "superseded"
baseline_commit: "6ceef816e8b5a280fdacf197e10f3171db8dfcb3"
supersedes: []
superseded_by: ["docs/plans/2026-12-20-221757-academy-one-editor.md"]
related: []
---

# academy-investigation

## Purpose

Let players infer the shipment rule from examples, choose their tools and test hypotheses.

## Approach and alternatives

Keep MOV guided. Give Double and Calculator inspectable records, an optional reference and an unfilled instruction with real operand choices.

- No alternative selected yet; record any material tradeoff before implementation.

## Scope and documentation

Identify affected files, contracts and documentation before implementation.

## Verification

- Check blind entry, wrong rules, unsigned and signed results, retry, persistence, full editor and portrait in Chromium. Run project suite and source gates.

## Results and evidence

Record actual outcomes, affected contracts/docs, commits and evidence links as work completes.

## Change history

- 2026-12-20T21:17:19+01:00 — Plan created before implementation.

## Scope and rationale

Related to 2026-12-20-202724-academy-first-actions.md. Its Run ADD shortcut
fixed discoverability but supplied the operation and destination. The player
could win without inspecting the machine. Keep that guided introduction for
MOV only. Replace the next two shortcuts with real MOV, ADD and SUB choices,
blank operand slots, a field manual with unrelated examples, and shipment
records drawn from the existing fixtures. Use neutral titles. Observe inputs
and outputs before coding, test one case, then check all cases. Wrong guesses
show observed behavior. Keep the editor, attempts, stage IDs and scoring.
A mandatory reference quiz would interrupt play. Reject the design if default
clicks solve either fresh puzzle, the reference gives a solution, or the tools
leave the portrait viewport. Confirm perceived challenge with the player.

Update index.rbv, src/academy.bv, smoke.cjs and README. Verify with the
previous release toolchain, make test including Chromium, Praetor, git diff
and verified-development --base 6ceef81 under /tmp/ab-inquiry-evidence.

## Implementation and verification

The packing rule and The short counter retain the existing double and calculator
IDs. The single-block draft resets on assignment entry. Run starts from the
selected input. The first Chromium pass confirmed that a constant 12 fails
the second dispatch, SUB can write r1, incomplete drafts do not run, signedness
is preserved and multi-block programs keep the editor. The field manual and
clue are optional. The first compiled screenshot at 390 × 844 shows all three
instructions and the Run control without scrolling. The wider campaign,
animated demonstrations and player assessment remain separate work.
Use make build followed by make -o build test on the same hashed HTML,
with final logs in /tmp/ab-inquiry-suite and /tmp/ab-inquiry-evidence.

- 2026-12-20T22:17:57+01:00 — Superseded by [2026-12-20-221757-academy-one-editor.md](2026-12-20-221757-academy-one-editor.md). Original rationale retained.
