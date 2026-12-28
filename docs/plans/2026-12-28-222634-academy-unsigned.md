---
schema: "codex-work-plan/v1"
created_at: "2026-12-28T22:26:34+01:00"
timezone: "Europe/Amsterdam"
status: "completed"
baseline_commit: "3de4764"
supersedes: []
superseded_by: []
related: ["docs/academy-design.md", "docs/plans/2026-12-28-212414-academy-ordering.md"]
---

# academy-unsigned

## Purpose

Chapter 17 teaches `JLO`, `JLS`, `JHI` and `JHS` by reusing the signed-boundary
bit patterns from Chapter 16 and showing that the same bits have a different
unsigned order. Assignments 0-101 and their saved scores remain unchanged.

## Approach and alternatives

Extend the shared conditional predicate and Academy comparison encoding to
kinds 115-118. Add an unsigned comparison helper that uses the sign boundary
rather than constructing a positive value above the signed range. Display
the unsigned decimal alongside the branch decision so the learner sees both
interpretations of the same bits.

Assignments 102-105:

- 102 predicts the next block after `JLO` using −4 and 1, then 4 and −1.
- 103 replaces a strict `JLO` starter with `JLS` so equal values stay alive.
- 104 replaces an inclusive `JHS` starter with `JHI` so equal values keep R1.
- 105 starts blank and classifies unsigned order into R2 as 1, 0 or 2 using
  `JHS` and `JHI`, then rejoins at a shared finish.

Use the same eight boundary pairs as Chapter 16 so signed and unsigned results
can be compared directly. Keep the three label names from Chapter 16. The
unsigned capstone allows two comparisons and two forward joins.

Rejected alternatives: separate input ranges (would hide the point that the
same bits produce a different verdict); a new panel for unsigned values (the
existing register and step readouts can carry the contrast); forcing one
mnemonic per assignment (equivalent polarity and operand order remain valid).

## Scope and documentation

- `src/program.bv`: unsigned ordering constants and predicate.
- `src/mov_academy.bv`: puzzles 102-105, shared boundary inputs, unsigned
  comparison and decision text, codec range, source emission, per-puzzle limits
  and structural feedback.
- `index.rbv`: chapter map and progress, picker buttons, prediction guidance,
  success text and unsigned chapter state.
- `tests/mov-academy.bv` and `tests/mov-academy-smoke.cjs`.
- `docs/academy-design.md` and `CHANGES.md`.

## Verification

- Focused `brievc test tests/mov-academy.bv` while iterating.
- Full `make test` recipes and Praetor checks.
- Portrait Chromium replay through Chapter 17.
- Exported unsigned branch programs executed under QEMU for AArch64 and RV64.
- Public release replay after the authorized deployment.
- Raw logs stored outside the repository.

## Results and evidence

Implemented. Private evidence is in `bad-branch.J4Mr/ch17`:
`make-test-2.log`, `qemu.log`, `unsigned-capstone.bad`,
`unsigned-capstone-run.bad` and `unsigned-boundaries.bad`, plus the portrait
Chromium replay through Chapter 17. Focused `tests/mov-academy.bv` passed
53/53. The first full run lost the pinned `brievc` build artifacts mid-suite
during `tests/academy-grade.bv`; the compiler was rebuilt and a clean
`make test` passed through every Briev, browser and Academy gate. Praetor
passed with no unproven diagnostics. The unsigned capstone and boundary
programs assembled and executed for both AArch64 and RV64 under QEMU across
the same eight boundary pairs.

## Change history

- 2026-12-28T22:26:34+01:00 — Plan created before implementation.

- 2026-12-28T23:17:40+01:00 — Implemented assignments 102-105, shared boundary pairs, unsigned comparison/display, chapter 17 map and editor controls, and portrait replay. Focused tests passed 53/53, the clean full make test run passed, Praetor passed, and exported unsigned programs executed on AArch64 and RV64 under QEMU. The first full run lost the pinned compiler artifacts mid-run and was repeated cleanly; the clean evidence is ch17/make-test-2.log.
