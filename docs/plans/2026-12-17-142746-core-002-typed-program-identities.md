---
schema: "codex-work-plan/v1"
created_at: "2026-12-17T14:27:46+01:00"
timezone: "Europe/Amsterdam"
status: "completed"
baseline_commit: "161bd5f36f7124408b7998bd40fbbec424d4db27"
supersedes: []
superseded_by: []
related: ["docs/plans/2026-12-17-131117-core-001-legacy-boundary.md", "docs/plans/2026-12-17-125545-implementation-handbook.md"]
---

# core-002-typed-program-identities

## Purpose

Introduce the first typed ordered program model and legacy decoder so AssemBLOCK can migrate from four encoded slots without losing stable identities or the current UI behavior.

## Approach and alternatives

Define value records for Document, Body, Definition, Instruction, LegacySlot, LegacyDefinition and Diagnostic. decodeLegacy(slots, definitions) -> Result<Document, List<Diagnostic>> normalizes all reachable legacy encodings (including symbolic authored text, custom-call binding and kind-8 override masks), allocates fresh decimal-string IDs from a monotonic counter, and validates unbound definitions and invalid masks/registers. Add encodeLegacy/encodeBody and moveInstruction(document, expectedRevision, bodyId, instructionId, beforeId) so stable IDs survive reordering and stale revisions are rejected. Wire the module into index.rbv without replacing slot mutations, and run unit tests from the normal make target.

- Putting the typed records directly into index.rbv would avoid a module import but would break the migration boundary and make later EDIT-001/SRC-001 extraction harder. Reusing slot positions as IDs was rejected because the program-model contract forbids array-index or legacy-integer identities. Replacing the UI slot path now was rejected because EDIT-001 owns command-based mutation and CORE-002 must keep existing behavior working.

## Scope and documentation

src/program.bv, index.rbv integration boundary, focused Briev tests, Makefile test wiring, and CORE-002 queue/handoff records. Preserve the existing legacy slot path as the current UI oracle and keep the published app behavior unchanged.

## Verification

- Run brievc test for the new CORE-002 suite, brievc check/build of index.rbv, make test (existing 20 legacy fixtures + 38 QEMU runs), node docs/implementation/check.cjs --test, praetor validate --warn, compiler freshness and git diff checks; confirm all reachable legacy encodings round-trip, MOV 65535 has mask 0, stale revisions and unbound definitions are rejected, and moves preserve instruction IDs.

## Results and evidence

Record actual outcomes, affected contracts/docs, commits and evidence links as work completes.

## Change history

- 2026-12-17T14:27:46+01:00 — Plan created before implementation.

- 2026-12-17T14:45:35+01:00 — Implementation — added src/program.bv with typed Document/Body/Definition/Instruction records, decodeLegacy, encodeLegacy/encodeBodyById, stable monotonic string IDs and revision-checked moveInstruction. tests/core-002.bv covers 9 cases: empty, all legacy kinds, MOV 65535 mask isolation, symbolic authored text, custom call binding, both override bits, unbound/invalid definitions, invalid masks/encodings and move identity/stale revision/no-op semantics; brievc test passes 9/9. Makefile test now runs the Briev suite before the Chromium/QEMU harness. index.rbv imports the module and defines legacySlots/legacyDefinitions/currentModelStatus as the compiled boundary while leaving the legacy mutations authoritative; live refresh was removed after observing GAP-2026-12-17-01 (decoder call inside edit txn rolled back state), recorded in ISSUES.md. The full make test exposed a 3 s page.goto timeout in exercise under load; explicit 15 s navigation/readiness waits were added without changing assertions, and the full suite then passed. Final gates remain.

- 2026-12-17T14:48:17+01:00 — Completed — CORE-002 delivers src/program.bv plus 9 passing Briev tests wired into make test; full make test passes 20 legacy fixtures and 38 QEMU target runs; review-state evidence passed conflict-markers, behavior-and-contracts, secrets and documentation-links; the legacy UI path is unchanged. GAP-2026-12-17-01 records why live decoder invocation in the edit txn is deferred. Final validation remains to be rerun on the final recorded tree under portable label core-002-typed-program-identities/final. Next eligible package: ISA-001.
