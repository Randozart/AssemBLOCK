---
schema: "codex-work-plan/v1"
created_at: "2026-12-19T20:21:13+01:00"
timezone: "Europe/Amsterdam"
status: "completed"
baseline_commit: "56ac228b3d0d9063bee27393d186d42f8ee7b2c0"
supersedes: []
superseded_by: []
related: []
---

# proj-001-multi-file-projects

## Purpose

Implement PROJ-001 multi-file projects with relative module files, import graph resolution, qualified names, build inputs, project-tree navigation and module-preserving persistence without breaking v1 single-module fixtures.

## Approach and alternatives

Keep stable global numeric IDs and flatten resolved modules into `Document` only at build/execution boundaries. Add optional module `path`/`imports` metadata, a pure `src/modules.bv` resolver, module-aware project storage/UI, and additive diagnostics.

- **Global numeric IDs, qualified display names.** Body, instruction, definition, fixture and module IDs remain project-unique and stable across imports and renames. A definition remains referenced by its stable ID; `moduleName.defName` is a qualified resolver/UI projection. This preserves existing project v1 fixtures, ABI calls and edit behavior. Allowing duplicate definition names in separate modules would require rewriting emission and model validation; defer that to LIB-001 or a later schema decision.
- **Inline module files in the project exchange.** The existing `.assemblock` document remains the export/import artifact. Each module carries a relative `path` and import list; `resolveProject(manifest, files)` receives the derived manifest plus module files. This supports relative inputs and reproducible build ordering without adding a second file-bundle format before SRC-002.
- **Derived build manifest.** `BuildManifest` is projected from the project entry, modules, profiles and assets rather than stored as a duplicate top-level JSON object. Independent modules with no dependency edge resolve in `manifest.files` order, so reordering the supplied file list cannot change build inputs or build order.
- **Editable active module without changing project entry.** The flattened `Document` stays authoritative for execution/emission. Opening a module changes the editor's active body (`documents[0].entryBodyId`) while `projectEntryBodyId` preserves the project root used by export, autosave and Academy. Module bodies are reconstructed from stable body IDs on save, so edits/undo do not drift from module metadata.
- **Additive schema.** Module `path` and `imports`, and any build manifest data, are optional and omitted when empty. Existing `shipment.json` and `long.json` must remain byte-identical.

## Scope and documentation

- New `src/modules.bv`: `ModuleImport`, `ProjectModule`, `ModuleFile`, `BuildManifest`, `ModuleEdge`, `ModuleGraph`, `BuildInput`, `QualifiedName`, `ResolvedProject`, safe relative paths, import resolution/cycle detection, deterministic topological ordering, cross-module import checks, qualified-name helpers and `resolveProject(manifest, files)`.
- `src/project.bv`: move module types to the new module, decode/encode optional module fields, validate module paths/imports/build graph, enforce cross-module calls declare an import, flatten modules in resolved build order, and keep single-module encoding unchanged.
- `src/storage.bv`: module-preserving save adapter that reconstructs current module bodies from the live Document and assigns newly extracted bodies to the active module instead of collapsing the project.
- `index.rbv`: module tree rows, open/select module, active module name/path, rename module with uniqueness validation, module-preserving recovery/import/autosave, and a build summary of module files/targets/assets. Preserve the project root entry when browsing another module.
- `tests/modules.bv`, `tests/project.bv`, `tests/projects/README.md`, `smoke.cjs`, architecture docs, README, CHANGES and queue/handoff records.
- Keep ABI-001 callable and DEF-001 inline semantics unchanged; cross-module calls use the existing global definition IDs after resolution.

## Verification

- Legacy byte parity: `shipment.json`, `long.json` and all existing project tests encode identically.
- Resolver unit tests: two-file dependency order, qualified names, cross-module call with/without import, cycles, self import, duplicate module name/path/alias, traversal/absolute/backslash paths, missing manifest file and dangling imports.
- Project tests: two-module project with relative paths/imports and a cross-module definition call round-trips through encode/decode/resolve/`projectToDocument`; rename preserves IDs; invalid graph rejects before live state changes; single-module output unchanged.
- Browser smoke: import two-module project, verify tree rows and relative paths, execute root cross-module call, open second module, rename it, verify autosave/reload/export still contains both modules, and reject cycle/traversal/missing import with the previous project intact at portrait widths.
- Gates: focused `brievc test`, `make test`, `node docs/implementation/check.cjs --test`, `node --check smoke.cjs`, `praetor validate --warn`, compiler freshness, `git diff --check`, then verified-development final evidence on a frozen commit.

## Results and evidence

Implemented and verified on the final tree. `make test` passed: build, 6/6 format tests over 50 files, all 25 Briev suites (186/186 tests), Chromium smoke including PROJ-001 import/navigation/rename/reload/rejection, Academy execution reset and cross-module undo/redo ownership, 20 legacy fixtures with 38 QEMU AArch64/RV64 target runs, and portrait/editor checks. `node docs/implementation/check.cjs --test`, `node --check smoke.cjs`, `praetor validate --warn` and `git diff --check` passed.

Review corrections applied before final evidence:

- Returning to Academy from a non-root module now resets execution when restoring the project entry, so the readout cannot describe the previously opened module.
- Live module ownership retains in-session records for bodies temporarily absent after undo, derives visible counts and entry selection from the flattened `Document`, and claims newly created unowned bodies for the active module. This prevents stale module-tree counts without reassigning a redone body after switching modules.
- Tie order in the module graph, build inputs and qualified-name rows follows `manifest.files`, with an inverted-input regression in `tests/modules.bv`.
- The README now describes row selection and resolver-qualified names accurately; architecture docs record manifest tie order, live reconciliation and execution reset.

Compiler workaround: Briev `08e9211b6394d947cdc6b77541d7d1b0abfa22e4` panicked when an RBV transaction iterated a nested struct-field list directly. PROJ-001 binds typed locals and uses indexed loops in transaction paths; the finding is recorded as GAP-2026-12-19-04 in `ISSUES.md`.

## Change history

- 2026-12-19T20:21:13+01:00 — Plan created before implementation.
- 2026-12-19T22:59:00+01:00 — Recorded derived-manifest and manifest-order decisions, review corrections and the nested-list transaction workaround after implementation and parallel review.
- 2026-12-19T23:18:38+01:00 — Final full gate, documentation checks and queue handoff passed; PROJ-001 marked completed.
