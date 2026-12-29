---
schema: "codex-work-plan/v1"
created_at: "2026-12-29T09:38:50+01:00"
timezone: "Europe/Amsterdam"
status: "completed"
baseline_commit: "c3167c060df9cb6ab188d51552cb713fa5712965"
supersedes: []
superseded_by: []
related: ["docs/plans/2026-12-28-222634-academy-unsigned.md"]
---

# academy-programming-review

## Purpose

Record the review of 106 assignments and the proposed return to independent programming before Chapter 18.

## Approach and alternatives

Link a standalone design review from the curriculum and delivery guides. Preserve shipped chapter descriptions as historical evidence.

Rewriting live descriptions in place would obscure the gap between current behavior and proposals. Keep one review and short cross-links.

## Scope and documentation

Add docs/academy-programming-review.md and link from academy-design.md, academy-curriculum.md and implementation/ACADEMY.md. No changes to puzzles, grading, storage or delivery.

## Verification

- Recount starters and fixed exercises at c3167c0, check chapter coverage, links, whitespace and Praetor.

## Results and evidence

Use git diff --check, source inventory, praetor validate --warn and verified-development evidence.py run and status. Store evidence under ~/.cache/assemblock-review-20261229.

## Change history

- 2026-12-29T09:38:50+01:00 — Plan created before implementation.

- 2026-12-29T09:40:59+01:00 — Documented the chapter inventory, 36 proposed flow assignments, toolbox and grading contracts, playtest criteria and delivery order. Curriculum changes remain proposals.
