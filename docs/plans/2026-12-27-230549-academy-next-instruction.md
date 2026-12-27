---
schema: "codex-work-plan/v1"
created_at: "2026-12-27T23:05:49+01:00"
timezone: "Europe/Amsterdam"
status: "planned"
baseline_commit: "c802c31ef7f032513d8525b9d6020e0efd201967"
supersedes: []
superseded_by: []
related: ["docs/academy-design.md", "docs/plans/2026-12-27-220933-academy-word-lens.md"]
---

# academy-next-instruction

## Purpose

Teach fall-through, the program counter and NOP through four Chapter 13 puzzles before introducing jumps.

## Approach and alternatives

Read PC from movCursor. Two fixed prediction traces lead to two editable checkpoint problems. Reuse Step, grading, drafts and the Blueprint board.

- Keep prediction programs immutable so edits cannot reveal or skip the answer. Count block positions from zero, not target addresses. Use the existing cursor rather than a parallel CPU model.

## Scope and documentation

IDs 86–89, Academy-only NOP, validation and codec, map and Step UI, browser and model tests, CHANGES.md. Preserve earlier bests and exports. No jumps in this chapter.

## Verification

- Model positive and negative traces, browser predictions and saved solutions, 320/390/1280 layout, make test recipes, Praetor, roadmap, evidence runner, seven-file publication and live replay.

## Results and evidence

Evidence under ~/.local/state/assemblock-verification/academy-next/.

## Change history

- 2026-12-27T23:05:49+01:00 — Plan created before implementation.

- 2026-12-27T23:12:26+01:00 — Implemented four assignments and the Academy PC gutter. The prediction handler uses a single ordered when after the pinned compiler emitted invalid LLVM for early transaction exits. The 40 model tests and focused browser replay passed. The starter .bad function ran on both AArch64 and RV64 under QEMU. Final gates run all make test recipes with independent model tests parallel to the bundled build, then both browser tests. Physical phone testing remains pending.
