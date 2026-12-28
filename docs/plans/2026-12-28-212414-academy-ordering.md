---
schema: "codex-work-plan/v1"
created_at: "2026-12-28T21:24:14+01:00"
timezone: "Europe/Amsterdam"
status: "completed"
baseline_commit: "ac4c9fe8993fb7a2475eb11ed0ca2dc8ce568887"
supersedes: []
superseded_by: []
related: ["docs/academy-design.md", "docs/plans/2026-12-28-204628-academy-equality.md"]
---

# academy-ordering

## Purpose

Chapter 16 teaches signed `JLT`, `JLE`, `JGT` and `JGE` through prediction,
boundary repair and a three-way classification capstone. It extends the
existing Academy flow track without changing assignments 0-97 or their saved
scores.

## Approach and alternatives

Reuse the Chapter 14-15 label, PC, prediction and route engine. Extend the
shared conditional predicate, encoding range and decoding to include the four
signed ordering operations. Compare `academySignedWord` values so the high bit
is interpreted as a sign. Expand the Academy label vocabulary from two names
to three (`finish`, `relay`, `check`) so a capstone can classify with two
comparisons and two forward joins.

Assignments 98-101:

- 98: predict the next block after a signed `JLT`; another pair follows.
- 99: repair a strict boundary so `JLE` includes equal values.
- 100: repair a strict `JGT` test where an inclusive comparison clears an
  equal pair.
- 101: from a blank track, classify `R0` against `R1` into `R2` as 1, 0 or 2
  and rejoin. Two comparisons and two jumps are allowed only here.

Use eight signed pairs including equal positive and negative values, opposite
signs and both 32-bit boundaries. Reject self-comparisons and unconditional
shortcuts. Accept equivalent branch polarity and operand orders.

Rejected alternatives: a separate flags panel (the roadmap places flags with
Chapter 19 and Chapter 15 already teaches direct branch semantics); a fixed
side line or fixed bypass marker (the route differs per input); requiring one
specific mnemonic for every solution (equivalent programs are accepted, though
the starters and copy teach the intended op).

## Scope and documentation

- `src/program.bv`: ordering constants and equality/ordering predicates.
- `src/mov_academy.bv`: puzzles 98-101, inputs and targets, signed branch and
  decision text, codec range, three label markers, source emission, per-puzzle
  route limits and structural feedback.
- `src/definitions.bv`: allow third Academy label slot.
- `index.rbv`: chapter map and progress, picker and route controls, prediction
  guidance, success text and ordering chapter state.
- `tests/mov-academy.bv` and `tests/mov-academy-smoke.cjs`.
- `docs/academy-design.md` and `CHANGES.md`.

## Verification

- Focused `brievc test tests/mov-academy.bv` while iterating.
- Full `make test` recipes and Praetor checks.
- Portrait Chromium replay through Chapter 16, including reload and save.
- Export representative signed branch programs and execute the generated
  `.bad` output under QEMU for AArch64 and RV64.
- Confirm prior chapters still pass and the Chapter 16 map shows progress.
- Store raw logs outside the repository and record the evidence location.

## Results and evidence

Implemented. Private evidence is in `bad-branch.J4Mr/ch16`:
`make-test.log`, `qemu.log`, `ordering.bad`, `ordering-run.bad`,
`boundaries.bad`, plus the full portrait Chromium replay through Chapter 16.
Focused `tests/mov-academy.bv` passed 49/49. Full `make test` passed
including format, all Briev suites, browser suites and the Academy replay.
Praetor validation passed with no unproven diagnostics. The generated
signed-order programs assembled and executed for both AArch64 and RV64 under
QEMU across the same eight signed pairs.

## Change history

- 2026-12-28T21:24:14+01:00 — Plan created before implementation.

- 2026-12-28T22:05:29+01:00 — Implemented assignments 98-101 across the shared model, codec, three label slots, RBV chapter map, editor, prediction prompts and portrait CSS. Added signed unit fixtures and a full Chromium replay through Chapter 16. Focused tests passed 49/49, full make test passed, Praetor passed, and exported signed branch programs executed on AArch64 and RV64 under QEMU. Private evidence is in bad-branch.J4Mr/ch16.
