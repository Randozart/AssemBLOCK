---
schema: "codex-work-plan/v1"
created_at: "2026-12-28T20:46:28+01:00"
timezone: "Europe/Amsterdam"
status: "planned"
baseline_commit: "962dcaa2e1b4386363b53f044a496532bdd8c99b"
supersedes: []
superseded_by: []
related: ["docs/academy-design.md", "docs/plans/2026-12-28-085303-academy-going-elsewhere.md"]
---

# academy-equality

## Purpose

Chapter 15 compares two registers using JEQ and JNE, then joins two paths.

## Approach and alternatives

Reuse the Chapter 14 editor, labels and PC. Predict, reverse a test, repair fall-through and build a fork. Keep forward targets and one comparison plus one JMP. Score eight varied fixtures, rejecting unconditional shortcuts.

- Use direct comparisons instead of a separate flags panel. Preserve existing scores. A differing Step and Run path or a constant solution passing mixed inputs falsifies the design.

## Scope and documentation

Academy IDs 94–97, program and definition validation, mov1 codec, .bad output, map, RBV editor and CSS. Update CHANGES and Academy design.

## Verification

- Model negatives and both edges, portrait browser replay, full make test recipes, Praetor, seven hashes and production replay.

## Results and evidence

Private evidence in bad-branch.J4Mr/ch15.

## Change history

- 2026-12-28T20:46:28+01:00 — Plan created before implementation.
- 2026-12-28T20:53:18+01:00 — Implemented four assignments with two predictions, direct comparisons, conditional feedback, changed inputs and forward joins. DeepSeek Flash suggested mixed signs, swapped operands and negative tests. Focused Chromium and QEMU on the downloaded fork passed for AArch64 and RV64. Adjusted narrow controls and the prediction transition. Final checks in private ch15 cover make test recipes, branch export with QEMU, Praetor, evidence and public Chromium replay.
