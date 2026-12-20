# SRC-002 source-first adoption decision

- **Date:** 2026-12-20
- **Decision:** Defer source-first storage; keep structured `.assemblock` v1 JSON authoritative.
- **Status:** Deferred; retain the lossless importer as an experimental boundary.
- **Plan:** [src-002-lossless-import-experiment](../plans/2026-12-20-080633-src-002-lossless-import-experiment.md)
- **Baseline:** `69d4751652761a06ad1c2425a7d37c44749f860d`

## Context

SRC-002 tested whether AssemBLOCK can import `.bad` bytes without normalizing them, map known rows to owned byte ranges, patch isolated ranges, expose unknown macro/raw syntax as opaque editable source, detect external changes and rebuild candidate bytes without editor layout state.

## Evidence

The experiment lives in `src/import.bv` and `tests/roundtrip/import.bv`. Its focused suite passes 11/11 tests covering byte-exact no-edit parity, CRLF, trailing trivia, comments, macros, raw blocks, target site rows, label rename, isolated edits across every region class, multi-edit rebuild without layout input, opaque-to-known conversion restoring simulation eligibility, stale-digest conflicts preserving current and candidate copies, invalid range/edit refusal, empty/final-newline edges and alternate branch syntax.

## Decision

Do **not** migrate the canonical project store to source-first bytes in this package. The structured project model and v1 JSON exchange remain authoritative; `index.rbv` and `src/project.bv` continue to emit and persist the structured representation.

## Reasons

1. The experiment intentionally classifies macros, raw blocks and unknown constructs as opaque and disables simulation across their effects. It proves preservation and editing mechanics, not a complete executable rebuild of ABI routines, parameterized definitions, memory layouts, modules or target semantics.
2. The change detector is a portable 64-bit content fingerprint, not a cryptographic digest. Source-first persistence needs a stronger identity and an explicit policy for authored source versus generated targets.
3. Digest mismatches are strictly rejected. A production source-first store also needs a user-visible merge path for safe non-overlapping external edits and a retention policy for conflicting versions.
4. Existing project exchange, recovery, forks, modules and Academy attempts already depend on the structured snapshot contract. Migrating before a full semantic rebuild exists would fork storage behavior without evidence.

## What would reopen the decision

- A source parser that rebuilds a complete validated `Document` from `.bad` bytes, including labels, callable ABI routines, parameterized inline definitions, typed memory operands and target sites.
- End-to-end parity from imported source through validation, simulation and emission, with opaque effects remaining non-simulatable until understood.
- A portable cryptographic digest and explicit conflict/merge UX, including tests for external edits before/between/inside owned ranges.
- A migration design for project import/export, autosave generations, forks and multi-module projects that preserves current recovery guarantees.

Until those gates pass, source remains a deterministic export, and `src/import.bv` is an experimental engine rather than a storage migration.
