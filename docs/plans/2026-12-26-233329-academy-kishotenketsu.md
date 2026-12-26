---
schema: "codex-work-plan/v1"
created_at: "2026-12-26T23:33:29+01:00"
timezone: "Europe/Amsterdam"
status: "completed"
baseline_commit: "c1bc959311bd8308c2a69a8ea8b1e379d133eb57"
supersedes: []
superseded_by: []
related: ["docs/plans/2026-12-26-232008-academy-workbench.md"]
---

# academy-kishotenketsu

## Purpose

Preserve the accepted seven-volume Academy redesign and its playable MOV pilot at c1bc959.

## Approach and alternatives

Keep one canonical design and link the existing detailed curriculum as implementation material. Give every registered mnemonic one identifiable introduction.

- Replacing the old curriculum would lose its prerequisites and acceptance evidence. A standalone proposal without links risks competing instructions.

## Scope and documentation

Design, curriculum, decision history and implementation guidance. Preserve the existing five pending documentation changes. No runtime edits.

## Verification

- Compare the mapped mnemonics against Briev 5c0087736, check seven volumes and thirteen MOV assignments, review the diff, run git diff --check and changed-scope evidence including offline links.

## Results and evidence

Record actual outcomes, affected contracts/docs, commits and evidence links as work completes.

## Change history

- 2026-12-26T23:33:29+01:00 — Plan created before implementation.

- 2026-12-26T23:37:12+01:00 — Wrote docs/academy-design.md and linked the existing curriculum, navigation, decision history and delivery guides. The chapter map matches all 94 registry operations exactly once. Seven volumes and 13 pilot rows checked. Final git diff --check, check.py and verified-development evidence live outside the repo under ~/.local/state/assemblock-verification/academy-kishotenketsu/. No runtime changes.
