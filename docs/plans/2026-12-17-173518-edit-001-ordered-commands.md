---
schema: "codex-work-plan/v1"
created_at: "2026-12-17T17:35:18+01:00"
timezone: "Europe/Amsterdam"
status: "completed"
baseline_commit: "6316a06b6511285fa82499d787fe76343bbdc062"
supersedes: []
superseded_by: []
related: ["docs/plans/2026-12-17-142746-core-002-typed-program-identities.md", "docs/plans/2026-12-17-165713-isa-001-instruction-catalogue.md"]
---

# edit-001-ordered-commands

## Purpose

Replace legacy slot mutations with ordered program commands, revision checks, inverses and undo/redo while preserving every CORE-001 UI fixture.

## Approach and alternatives

Add src/edits.bv with typed command payloads, EditResult, History and apply/undo/redo; keep the typed Document authoritative in index.rbv inside a List to avoid an RBV root-state struct ABI bug; derive the four-slot view, source and previews from the Document; route palette, move, delete, clear, override, definition extraction, apply-edit and symbolic gestures through commands; add model tests for the A,C,B fixture and a browser test for replacement undo/redo and selection by ID.

- Keeping the legacy slot arrays as the authoritative program was rejected because identities, inverses and stale-edit semantics could not be preserved. Full multi-slot UI virtualization remains UI-001; EDIT-001 keeps the four-slot view adapter while making commands authoritative.

## Scope and documentation

src/program.bv, src/edits.bv, index.rbv, tests/edits.bv, Makefile, smoke.cjs, architecture/implementation docs and plan.

## Verification

- brievc tests for core-002, instructions and edits; make test (20 legacy fixtures, 38 QEMU target runs, portrait/editor check and the new edit model browser test); node docs/implementation/check.cjs --test; praetor validate --warn; git diff --check.

## Results and evidence

- Added `src/edits.bv` and `tests/edits.bv`: typed commands, `EditResult`, validation, inverses and `History`. The A,C,B identity fixture, stale revision rejection, insert/replace/delete inverses, extraction/unextraction, dangling-call rejection, definition-reference rejection and redo-branch discard all pass.
- `index.rbv` now treats the typed Document in `documents[0]` as authoritative and derives the four-slot view, source, target previews and inline definition. All existing palette, move, delete, clear, override, definition, symbolic, apply-edit, undo and redo gestures dispatch commands. Redo and instruction-ID/revision bindings were added for observable verification.
- `smoke.cjs` adds `editModel`: A= MOV 6, B= ADD self with both overrides, C= MOV 9; move C before B (A,C,B IDs intact); replace A with MOV 17; undo/redo retains B's overrides and selects A by ID; a new edit after undo discards the redo branch.
- Compiler workarounds for two RBV/WASM struct/string handoff failures are recorded in `ISSUES.md` as GAP-2026-12-17-02 and documented in the architecture note.
- Verification on the final review tree: `make test` passed 23 Briev tests, 20 legacy fixtures, 38 QEMU target runs, the portrait/editor check and the new browser test; `node docs/implementation/check.cjs --test`, `node --check smoke.cjs`, `git diff --check`, `praetor validate --warn --target src` and root Praetor validation passed.
- Labels do not exist in the model yet, so label-specific dangling checks remain for FLOW-001; call/definition dangling references are enforced by `validateDocument`.

## Change history

- 2026-12-17T17:35:18+01:00 — Plan recorded for the ordered-command implementation (implementation proceeded immediately against the DESIGN-002 core model).
- 2026-12-17T17:36:23+01:00 — Completed — ordered commands, UI integration and model/browser regressions verified; next package RUN-001.
