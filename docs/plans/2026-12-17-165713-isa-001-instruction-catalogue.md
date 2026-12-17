---
schema: "codex-work-plan/v1"
created_at: "2026-12-17T16:57:13+01:00"
timezone: "Europe/Amsterdam"
status: "completed"
baseline_commit: "60340a5e61ad91761b2c990bbe46a3ae214a92db"
supersedes: []
superseded_by: []
related: ["docs/plans/2026-12-17-142746-core-002-typed-program-identities.md", "docs/plans/2026-12-17-164506-gap-2026-12-17-01-live-typed-model.md"]
---

# isa-001-instruction-catalogue

## Purpose

Centralize AssemBLOCK instruction semantics in one reviewed catalogue and route palette search, draft roles, validation, simulation and emission through stable operation keys.

## Approach and alternatives

Add src/instructions.bv with OpSpec, OpArgs and EffectSet; catalogue every existing legacy kind including target alternatives and the defined-call sentinel; preserve CORE-001 spellings and encodings while routing index.rbv helpers through lookup/validate/effects/role/listing/emit/execute; add tests/instructions.bv for availability, arity, register class, literal range, override masks, aliasing and unknown effects.

- Keeping the switches spread across index.rbv was rejected because palette, roles, simulation and emission would drift; moving target rendering into the UI was rejected because the catalogue owns target spelling.

## Scope and documentation

src/instructions.bv, index.rbv, tests/instructions.bv, Makefile, docs/implementation records and plans.

## Verification

- brievc test tests/core-002.bv and tests/instructions.bv; make test passes 20 legacy fixtures, 38 QEMU target runs and the portrait/editor check; node docs/implementation/check.cjs --test; praetor validate --warn; git diff --check.

## Results and evidence

- Added `src/instructions.bv` with `OpSpec`, `OpArgs`, `EffectSet`, `catalogue`, `lookup`, `lookupByKind`, `validate`, `effects`, `roleForKind`, `overrideMask`, `executeEncoded`, `listingEncoded`, `emitEncoded` and `searchMatches`. Every legacy kind (1-10), both ADD-double target alternatives and the symbolic sample are catalogued; unknown operations and unknown effects remain explicit.
- Routed `index.rbv` palette search visibility, draft roles, edit validation, simulation, listing and emission through the catalogue while preserving CORE-001 source bytes and interaction behavior.
- Provenance reviewed against Briev commit `b68306ffa`: release `brievc` SHA-256 `3df3ececf927858526662f8cdfca9a30fee1c97b100db20cabe7056692b275e0`; `config/bad-isa.dbvl` `ac047b04fc8551eb6d05f349ee062ed41b65f5d0b9c6802708a657355983da57`; `config/bad-registers.dbvl` `0322f922f880c362bfa1b255c1b83c4242b6e188ad34c9428bd4615907d60e9e`. Recorded in `docs/architecture/instruction-model.md`.
- Verification on the final review tree: `brievc test tests/instructions.bv` 8/8, `tests/core-002.bv` 9/9; `make test` 17 Briev tests, 20 legacy fixtures, 38 QEMU target runs and the portrait/editor shipment check; `node docs/implementation/check.cjs --test`, `node --check smoke.cjs`, `git diff --check`; Praetor validation on `src` and root passed.

## Change history

- 2026-12-17T16:57:13+01:00 — Plan created before implementation.
- 2026-12-17T16:59:38+01:00 — Completed — catalogue built, UI routed and verified; next package EDIT-001.
