---
schema: "codex-work-plan/v1"
created_at: "2026-12-17T23:23:32+01:00"
timezone: "Europe/Amsterdam"
status: "completed"
baseline_commit: "5e9baae"
supersedes: []
superseded_by: []
related: ["docs/plans/2026-12-17-224901-save-001-portable-project-exchange.md"]
---

# save-002-autosave-independent-copies

## Purpose

Implement SAVE-002: generation-based local autosave with read-back verification, previous-generation recovery, stale-write conflict protection, quota/denial handling, independent project copies (forks), and explicit `.assemblock` project import/export. Keep project content separate from view/layout preferences and from future Academy progress.

## Approach and alternatives

Add `src/storage.bv` as the pure persistence boundary. A project namespace has a small index record (`current` and `previous` generation numbers) and immutable per-generation payloads stored under distinct keys. Each payload is a strict envelope containing only schema, project ID, generation and the canonical SAVE-001 project JSON; the project object itself is not extended with storage metadata. `save(state, projectId, project, expectedGeneration)` validates/encodes the project, rejects a stale expected generation without changing state, writes a new generation, decodes it back for verification, and only then publishes a new index pointing at it. `recover(state, projectId)` verifies the current generation, falls back to the previous verified generation, repairs the index and reports what happened. Forking writes a fresh generation 1 under a new project ID; it never mutates the source namespace.

- Storing a single mutable key was rejected because an interrupted write loses the only project copy and cannot expose concurrent revisions. Storing project metadata inside the v1 JSON was rejected because SAVE-001 rejects unknown fields and the exchange format must remain portable. Browser-only logic was rejected because quota/conflict/recovery decisions need deterministic native tests; `src/storage.bv` therefore operates on an in-memory key/value state and `index.rbv` only adapts it to `local_get`/`local_set`/`local_remove`.
- The live editor adapter keeps a stable module ID and explicit project profiles/fixtures/assets so repeated saves do not allocate a new module ID each time. Liquid layout, track visibility, word width and execution state stay in separate preference/session keys, not in project generations. `localStorage` is origin-local; export/import remains the browser boundary.
- Explicit import will be a paste-and-validate project panel using the existing SAVE-001 `decode`; no hand-written JavaScript file-reader glue is introduced. Export uses a percent-encoded data URL so arbitrary project JSON is valid. A browser file input can be added later if Briev supplies a host binding.

## Scope and documentation

Primary code: `src/storage.bv`, `index.rbv`, `tests/storage.bv`, `Makefile`, `smoke.cjs`. Documentation: `README.md`, `docs/AGENT_GUIDE.md`, `docs/architecture/project-format.md`, `ISSUES.md` for new compiler/ABI workarounds, plus queue/handoff records.

## Interfaces

- `src/storage.bv` exports the key namespace (`activeProjectKey`, `preferencesKey`, `indexKey`, `generationKey`), strict index/envelope encode/decode helpers, an in-memory `StorageState` with quota/denial controls, `save(state, projectId, project, expectedGeneration)`, `recover(state, projectId)`, `forkProject(state, sourceProjectId, targetProjectId, project)` and `projectFromDocumentStable(...)`.
- `SaveOutcome` distinguishes success, stale revision conflict and storage failure; a conflict carries the current generation and leaves both state and index untouched. `RecoveryOutcome` reports the verified generation, whether a previous copy was used and a user-facing notice.
- `index.rbv` boots from the active namespace, loads the verified generation, autosaves after every committed edit/undo/redo, tracks a visible Saved/Unsaved state, offers recovery/export after failure, forks to `copy-N`, and imports only after a valid SAVE-001 decode.

## Baseline and constraints

- AssemBLOCK baseline `5e9baae` (SAVE-001 complete), clean tracked tree.
- Briev checkout `ebfa36c74` has unrelated external dirty edits and a pinned release binary SHA-256 `3df3ececf927858526662f8cdfca9a30fee1c97b100db20cabe7056692b275e0`; do not rebuild or modify Briev.
- Browser storage glue exposes `local_get`, `local_set`, `local_remove`; browser foreign bindings cannot run in the native test harness. Pure persistence logic therefore lives in `src/storage.bv`.
- Project v1 remains canonical and closed; generation metadata is confined to storage envelopes. Unknown project schemas must remain unimported and unchanged.
- Current `Document` flattening is the live adapter; imported multi-module content is loaded through the SAVE-001 adapter and the repository remains single-module until PROJ-001.

## Risks and falsifying checks

- A stale writer must not overwrite a newer index: save with `expectedGeneration != current` must return conflict and preserve the newer generation/index. A test will publish generation 2, reject a generation-1 writer, and verify the stored project remains generation 2.
- A failed write must not publish the pointer: with a tiny quota or denied state, `save` must fail and the old index/current payload must be byte-identical; the UI must show an unsaved state while export remains usable.
- A truncated current payload must recover the previous generation: corrupt the current generation envelope after two saves, call `recover`, and verify the prior project, repaired index and notice.
- A fork must be independent: save original generation 1, fork to another project ID, save an edit to the fork, and verify the original index and generation payload are unchanged.
- Explicit export/import must round-trip; malformed JSON and future schema imports must produce a diagnostic without changing live program or stored generation.
- Portrait checks must confirm the added status/I/O controls do not create horizontal document overflow.

## Verification

- Focused: `brievc test tests/storage.bv` plus existing project/editor/instruction suites.
- Browser: reload restores an autosaved draft; fork/edit preserves original; explicit export/import round-trip; malformed/future import rejected unchanged; quota/denied storage sets unsaved and keeps export; truncated current recovers previous with notice; concurrent revision conflicts without clobbering; portrait/desktop no horizontal overflow.
- Final: `make test`, `node docs/implementation/check.cjs --test`, `node --check smoke.cjs`, `git diff --check`, `praetor validate --warn --target src`, root `praetor validate --warn`.

## Results and evidence

- Added `src/storage.bv` with strict index and generation envelopes, immutable per-generation keys, in-memory quota/denial simulation, `save`, `recover`, `forkProject` and `projectFromDocumentStable`. Saves stage and decode back a payload before publishing the index; stale expected generations return a conflict without writes; recovery verifies current, then previous, then scan fallback, repairs the index and reports a notice; forks use independent namespaces.
- Added `tests/storage.bv` (7 tests): generation creation/read-back, stale conflict, quota and denied preservation, truncated-current previous recovery, damaged-index scan repair, fork independence, envelope strictness/preference separation and stable module-ID adapter.
- Wired SAVE-002 into `index.rbv`: boot recovery, debounced autosave after committed edits/undo/redo/presets, visible save status/unload guard, active copy ID, Project I/O disclosure with `.assemblock` export, paste import validation, recovery export, `copy-N` forks, quota/conflict notices and separate active/preference keys. The browser adapter keeps complex struct/Result handling outside transactions due Briev WASM ABI constraints.
- Browser coverage in `smoke.cjs`: draft reload, independent fork edit/reload, `.assemblock` export/import round-trip, malformed/future import unchanged, quota failure with export retained, truncated current recovery with export, stale revision conflict without clobbering, portrait/desktop I/O geometry, and the 512-instruction large-draft guard.
- Compiler limitations recorded in `ISSUES.md`: GAP-2026-12-17-07 (`to_int` returns `-1` for `"9"`/multi-digit on webstack; byte parsers used), GAP-2026-12-17-08 (`std/json` crashes Chromium around 254 parsed array entries; 16 KiB browser guard while encode/export continues), GAP-2026-12-17-09 (WASM transaction/struct ABI and namespace workarounds).
- Browser project decode is deliberately guarded at `MAX_BROWSER_PROJECT_BYTES = 16384`; drafts above it remain editable and exportable but autosave pauses and paste-import is refused with a diagnostic until the parser defect is fixed. Native project/storage tests retain the 2 MiB contract.
- Final frozen-tree verification: `make test` passed 64 Briev tests (9 CORE-002 + 8 ISA-001 + 6 ISA-002 + 5 REG-001 + 8 SAVE-001 + 7 SAVE-002 storage + 6 EDIT-001 + 7 RUN-001 + 4 SRC-001 + 4 UI-001), 20 legacy fixtures with 38 QEMU AArch64/RV64 target runs, five-instruction real-target checks, portrait/editor checks, calculator/register checks, and SAVE-002 browser checks for autosave reload, independent fork, `.assemblock` import/export, quota failure, conflict handling, truncated-current recovery, layout geometry and the 512-instruction large-draft guard. `node docs/implementation/check.cjs --test`, `node --check smoke.cjs`, `git diff --check`, `praetor validate --warn --target src` and root `praetor validate --warn` passed.
- Evidence is recorded outside the checkout under the portable label `save-002-autosave-independent-copies`. This package intentionally leaves the browser 16 KiB decode guard in place pending the Briev `std/json` defect; larger drafts remain editable and explicitly exportable.

## Change history

- 2026-12-17T23:23:32+01:00 — Plan created before implementation; SAVE-002 claimed active.
- 2026-12-18T00:00:00+01:00 — Implementation and browser/compiler findings recorded; status set to review pending final frozen-tree gates.
- 2026-12-18T00:03:31+01:00 — Completed — SAVE-002 verified and handoff recorded; next package ACA-001.
