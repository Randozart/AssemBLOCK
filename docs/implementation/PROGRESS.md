# Implementation handoffs

The [queue](DEPENDENCIES.md) owns package state. This append-only log explains changes. For each new state add a heading in the form `## ID · state · ISO timestamp with offset · owner`. Include the baseline, plan link, changed files, behavior, checks and failures, evidence reference, outstanding decision or gap ID and the next concrete action. Keep local absolute paths, private logs and credentials out. Record a portable evidence label and keep the final manifest privately under that label.

## Baseline · 2026-12-17 · e196edf

The two-register editor, four-block canvas, one inline definition, target previews and external QEMU fixtures are working starting points. See the [usage guide](../../README.md). No future package is marked complete on the strength of the prototype. Begin with the checker output. The first handoff should include the legacy decoding fixture and a before/after source comparison.

## Entry example

Copy the following shape, substituting the actual ID, state, time, owner and evidence label. Use a new entry at each transition. The text below is an example, not a claim.

```text
## ID · active · YYYY-MM-DDTHH:MM:SS+01:00 · owner

Baseline and plan — revision, dirty paths, link to dated plan
Scope — files claimed, expected observable
Checks — baseline, focused checks, gate outcomes or pending
Evidence — portable label and relevant tool revisions
Blockers — gap ID, reproduction or none
Next — exact command or test to resume
```


## CORE-001 · active · 2026-12-17T13:11:27+01:00 · codex

Baseline and plan — `161bd5f36f7124408b7998bd40fbbec424d4db27`; clean tracked tree; Briev compiler `28adb130c1aed35877f1f66ab4106fc5eddfde38632a765a7405b33f8c820593`; baseline `make test` passed. Plan: [core-001-legacy-boundary](../plans/2026-12-17-131117-core-001-legacy-boundary.md).
Scope — `smoke.cjs`, `tests/legacy/`, queue and handoff records. Freeze current UI behavior through `legacyCase(actions, profiles)`; leave `index.rbv` unchanged.
Checks — baseline `node docs/implementation/check.cjs --test`, `make test` and `praetor validate --warn` passed. Focused legacy fixture checks pending.
Evidence — portable label `core-001-legacy-boundary`; private logs remain outside the checkout.
Blockers — none.
Next — capture reviewed legacy fixtures and wire the external UI harness into `make test`.


## CORE-001 · review · 2026-12-17T13:23:48+01:00 · codex

Baseline and plan — `161bd5f36f7124408b7998bd40fbbec424d4db27`; plan [core-001-legacy-boundary](../plans/2026-12-17-131117-core-001-legacy-boundary.md). No production file changed; `index.rbv` remains byte-identical.
Scope — `smoke.cjs` adds the external `legacyCase(actions, profiles)` harness and switches `compareTracks` to inspect only visible target cells for selected profiles. `tests/legacy/` holds a static manifest, 15 exact `.bad` sources and a parity/assumptions README covering 20 cases.
Checks — `make test` passed: 20 legacy fixtures, 38 QEMU AArch64/RV64 target runs and the existing portrait editor + shipment check; `node --check smoke.cjs` passed. Source fixtures, downloads, track lines, return bits/values/hex, visible PC, notices, alerts, cancelled draft and pointer/keyboard equivalence are compared against reviewed static expectations rather than generated from `index.rbv`.
Evidence — portable label `core-001-legacy-boundary`; final validation logs will be kept outside the checkout.
Blockers — none.
Next — freeze this review state, run the full required gates and verified-development final validation, then record the done handoff and re-verify the final recorded tree.


## CORE-001 · active · 2026-12-17T14:06:33+01:00 · codex

Reopened after a final-gate failure — the first frozen review run of `make test` hit `page.goto` 3 s timeout inside `legacyCase` after repeated reloads. The navigation and Briev-ready waits now have explicit 15 s limits in the external harness; no assertion or production behavior was weakened. The earlier review evidence is stale.
Checks — post-fix `make test` passed: 20 legacy fixtures, 38 QEMU target runs, plus the existing portrait/editor shipment check.
Next — freeze the repaired review state, rerun the full project gates and verified-development validation, then record done and verify the final tree.


## CORE-001 · review · 2026-12-17T14:06:44+01:00 · codex

Repaired state for final validation — baseline `161bd5f36f7124408b7998bd40fbbec424d4db27` plus the CORE-001 test/fixture work and the 15 s legacy navigation/readiness waits; `index.rbv` unchanged. Plan [core-001-legacy-boundary](../plans/2026-12-17-131117-core-001-legacy-boundary.md).
Checks — post-fix `make test` passed (20 fixtures, 38 QEMU target runs, existing portrait/editor check); full project gates and verified-development evidence are being rerun from this frozen state.
Next — when the rerun passes, set done, amend the plan and rerun the final checks against the final recorded tree.


## CORE-001 · done · 2026-12-17T14:08:05+01:00 · codex

Baseline and plan — `161bd5f36f7124408b7998bd40fbbec424d4db27`; clean baseline; Briev compiler `28adb130c1aed35877f1f66ab4106fc5eddfde38632a765a7405b33f8c820593`; plan [core-001-legacy-boundary](../plans/2026-12-17-131117-core-001-legacy-boundary.md).
Changed files — `smoke.cjs`, `tests/legacy/manifest.json`, `tests/legacy/README.md`, `tests/legacy/expected/*.bad`, and the CORE-001 queue/handoff/plan records. `index.rbv` is unchanged.
Behavior — external `legacyCase(actions, profiles)` freezes 20 cases across 15 byte-exact source fixtures: empty, MOV, ADD, SUB, AND, OR, XOR, SEXTH, one/two/both/hidden target overrides, symbolic cargo, inline double, trailing-newline behavior, pointer/keyboard parity, Cancel draft caching, invalid literal rejection, conflicting override edit and rejected non-matching override toggle. The README's parity table records full-program returns, captured value/bits/hex, visible PC and visible tracks; unsupported prototype assumptions are listed there.
Checks — review-state `make test` passed (20 legacy fixtures, 38 QEMU AArch64/RV64 target runs, existing portrait/editor + shipment check); `make build`, `node docs/implementation/check.cjs --test`, `praetor validate --warn`, compiler freshness, `git diff --check` and `git diff --cached --check` passed. Verified-development review run under portable label `core-001-legacy-boundary/review2` passed conflict-markers, behavior-and-contracts, secrets and documentation-links. A first review run exposed a 3 s `page.goto` timeout after repeated reloads; the harness now waits up to 15 s only for navigation/readiness and the full suite passed again.
Evidence — review evidence label `core-001-legacy-boundary/review2`; final validation on this recorded tree is stored under `core-001-legacy-boundary/final`; logs remain private and outside the checkout.
Blockers — none.
Next — CORE-002 (`packages/foundation.md#core-002`), *Introduce typed program identities*.


## CORE-002 · active · 2026-12-17T14:27:46+01:00 · codex

Baseline and plan — baseline `161bd5f36f7124408b7998bd40fbbec424d4db27` with CORE-001 changes retained uncommitted; Briev compiler `28adb130c1aed35877f1f66ab4106fc5eddfde38632a765a7405b33f8c820593`; plan [core-002-typed-program-identities](../plans/2026-12-17-142746-core-002-typed-program-identities.md).
Scope — add `src/program.bv` value records, `decodeLegacy`, stable ID allocation, round-trip helpers and revision-checked move; wire the module into `index.rbv` without replacing the legacy slot mutations or changing the visible UI; add focused Briev tests to the normal `make test` path.
Checks — baseline `make test` and CORE-001 final evidence passed before this claim; CORE-002 focused checks pending.
Evidence — portable label `core-002-typed-program-identities`; private logs will remain outside the checkout.
Blockers — none.
Next — implement the typed model and focused tests, then integrate and verify.


## CORE-002 · review · 2026-12-17T14:45:40+01:00 · codex

Baseline and plan — `161bd5f36f7124408b7998bd40fbbec424d4db27` plus uncommitted CORE-001 work; plan [core-002-typed-program-identities](../plans/2026-12-17-142746-core-002-typed-program-identities.md).
Changed files — `src/program.bv`, `tests/core-002.bv`, `Makefile`, `.gitignore`, `index.rbv` (compiled typed boundary; legacy mutation path retained), `ISSUES.md` (`GAP-2026-12-17-01`) and queue/handoff records.
Behavior — `decodeLegacy(slots, definitions)` returns `Result<Document, List<Diagnostic>>`; allocates decimal-string IDs for entry body, instructions, definitions, inline bodies and body instructions from a monotonic high-water mark; normalizes unused operands; preserves symbolic authored text; binds inline calls or rejects unbound/ambiguous definitions; validates masks, registers and literals; `MOV 65535` decodes to literal 65535 with `overrideMask == 0`; `moveInstruction` preserves IDs and overrides, treats self/next-anchor moves as no-ops and rejects stale revisions. The legacy slot path remains the CORE-001 oracle and UI behavior is unchanged.
Checks — `brievc check src/program.bv` and `brievc check index.rbv` pass; `brievc test tests/core-002.bv` passes 9/9; full `make test` passed 9 Briev tests, 20 legacy fixtures, 38 QEMU target runs and the existing portrait/editor shipment check after adding explicit 15 s browser navigation waits. Briev decoder live-wiring is deferred under `GAP-2026-12-17-01`; no silent fallback was added to `edit`.
Evidence — portable label `core-002-typed-program-identities`; final validation pending.
Blockers — `GAP-2026-12-17-01` affects only live txn integration, not the CORE-002 decoder/identity acceptance criteria.
Next — freeze this review state, run full project gates and verified-development validation, then record done and re-verify the final tree.


## CORE-002 · done · 2026-12-17T14:48:17+01:00 · codex

Baseline and plan — `161bd5f36f7124408b7998bd40fbbec424d4db27` plus the retained CORE-001 work; plan [core-002-typed-program-identities](../plans/2026-12-17-142746-core-002-typed-program-identities.md).
Changed files — `src/program.bv`, `tests/core-002.bv`, `Makefile`, `.gitignore`, `index.rbv` (typed boundary compiled; legacy mutation/emission/execution path retained), `smoke.cjs` (15 s navigation/readiness waits), `ISSUES.md` (`GAP-2026-12-17-01`) and queue/handoff records.
Behavior — `decodeLegacy(slots, definitions) -> Result<Document, List<Diagnostic>>` decodes every legacy kind into ordered records, allocates fresh decimal-string IDs for entry/inline bodies, instructions and definitions from a monotonic high-water mark, preserves symbolic authored text, binds or rejects inline calls, normalizes spare operands, validates masks/registers/literals, and decodes MOV 65535 as literal 65535 with zero override mask. `encodeLegacy`/`encodeBodyById` provide round-trip checks. `moveInstruction` preserves IDs and overrides, treats self/next-anchor moves as no-ops and rejects stale revisions.
Checks — `brievc check src/program.bv` and `index.rbv` passed; `brievc test tests/core-002.bv` passed 9/9; full `make test` passed the Briev suite, 20 CORE-001 legacy fixtures, 38 QEMU AArch64/RV64 target runs and the existing portrait/editor shipment check; queue self-tests, compiler freshness, Praetor and diff checks passed. Verified-development review run under `core-002-typed-program-identities/review-run` passed conflict-markers, behavior-and-contracts, secrets and documentation-links. A full-suite run exposed a 3 s initial `page.goto` timeout in `exercise` under load; explicit 15 s navigation/readiness waits were added without changing assertions and the suite passed again.
Evidence — review evidence label `core-002-typed-program-identities/review-run`; final validation on this recorded tree is stored under `core-002-typed-program-identities/final`; logs remain private outside the checkout.
Blockers — `GAP-2026-12-17-01`: calling the state-derived decoder from inside a reactive RBV txn currently rolls back legacy writes in this Briev backend. It is recorded in `ISSUES.md` and does not affect the CORE-002 decoder/identity criteria; the legacy path remains the live oracle.
Next — ISA-001 (`packages/foundation.md#isa-001`), *Centralize the instruction catalogue*.


## ISA-001 · active · 2026-12-17T16:57:13+01:00 · codex

Baseline and plan — `60340a5` (GAP-2026-12-17-01 closed); clean tracked tree; Briev release compiler `b68306ffa`; plan [isa-001-instruction-catalogue](../plans/2026-12-17-165713-isa-001-instruction-catalogue.md).
Scope — add `src/instructions.bv` with `OpSpec`, `OpArgs` and `EffectSet`; route palette search availability, draft roles, edit validation, simulation and emission through stable operation keys; add `tests/instructions.bv` and wire it into `make test`.
Checks — CORE-002 and CORE-001 baselines green; catalogue implementation and focused checks pending.
Evidence — portable label `isa-001-instruction-catalogue`; private logs remain outside the checkout.
Blockers — none.
Next — implement the catalogue, route `index.rbv`, and run the focused and full suites.


## ISA-001 · review · 2026-12-17T16:58:20+01:00 · codex

Baseline and plan — `60340a5`; plan [isa-001-instruction-catalogue](../plans/2026-12-17-165713-isa-001-instruction-catalogue.md).
Changed files — `src/instructions.bv`, `index.rbv`, `tests/instructions.bv`, `Makefile`, `docs/architecture/instruction-model.md` and queue/handoff records.
Behavior — `lookup(key, profile) -> OpSpec` catalogues every existing legacy kind plus AArch64/RV64 double alternatives, the defined-call sentinel and the symbolic sample, with per-profile availability and recorded provenance. `validate(spec, args)` returns diagnostics for unknown keys, unavailable profiles, wrong arity, bad register classes, out-of-range literals and invalid override masks/inputs. `effects(spec, args)` preserves duplicate reads when operands alias the destination; unknown effects stay unknown. Draft roles, interpretation (`executeSpec`/`executeEncoded`), search, listing and emission now resolve through operation keys while preserving CORE-001 source spellings. `edit` validates palette and applied candidates through the catalogue.
Checks — `brievc test tests/instructions.bv` passed 8/8 and `tests/core-002.bv` passed 9/9; full `make test` passed 17 Briev tests, 20 legacy fixtures with 38 QEMU AArch64/RV64 target runs, and the portrait/editor shipment check. `node docs/implementation/check.cjs --test`, `node --check smoke.cjs`, `git diff --check` and Praetor validation on `src` and root passed.
Evidence — portable label `isa-001-instruction-catalogue`; final validation pending on the recorded review tree.
Blockers — none.
Next — freeze this review state, rerun the required checks, then record done and select EDIT-001.


## ISA-001 · done · 2026-12-17T16:59:38+01:00 · codex

Baseline and plan — `60340a5`; plan [isa-001-instruction-catalogue](../plans/2026-12-17-165713-isa-001-instruction-catalogue.md).
Changed files — `src/instructions.bv`, `index.rbv`, `tests/instructions.bv`, `Makefile`, `docs/architecture/instruction-model.md`, `docs/implementation/DEPENDENCIES.md`, `docs/implementation/PROGRESS.md` and the ISA-001 plan.
Behavior — the shared catalogue now owns operation keys, search terms, CORE-001-compatible encodings, usability and arity rules, read/write effects (including duplicate reads for aliased ADD inputs), draft roles, interpretation and target-specific listing/emission. Unknown keys, wrong arity, bad register classes, out-of-range literals, unavailable profiles and invalid override masks/inputs are rejected through `validate`; unknown effects remain unknown. Compiler provenance is recorded in `catalogueProvenance()` and the instruction-model contract.
Checks — final review-tree `make test` passed 17 Briev tests (9 CORE-002 + 8 ISA-001), 20 legacy fixtures with 38 QEMU AArch64/RV64 target runs, and the portrait/editor shipment check; `node docs/implementation/check.cjs --test`, `node --check smoke.cjs`, `git diff --check` and Praetor validation on `src` and root passed. Final build is from the merged Briev release compiler `b68306ffa`.
Evidence — portable label `isa-001-instruction-catalogue`; complete logs remain private outside the checkout.
Blockers — none.
Next — EDIT-001 (`packages/foundation.md#edit-001`), *Replace slot mutations with ordered commands*.


## EDIT-001 · active · 2026-12-17T17:35:18+01:00 · codex

Baseline and plan — `6316a06` (ISA-001 complete); clean tracked tree; Briev release compiler `b68306ffa`; plan [edit-001-ordered-commands](../plans/2026-12-17-173518-edit-001-ordered-commands.md).
Scope — make the typed `Document` authoritative; add `src/edits.bv` commands, inverses, revision checks and undo/redo; derive the four-slot view and route palette, move, delete, clear, override, extraction, apply-edit and symbolic gestures through commands; add model and browser coverage.
Checks — CORE-002, ISA-001, 20 legacy fixtures and 38 QEMU runs are the baseline; implementation and new tests pending.
Evidence — portable label `edit-001-ordered-commands`; private logs remain outside the checkout.
Blockers — none.
Next — implement the command model, integrate `index.rbv`, and run the focused and full suites.


## EDIT-001 · review · 2026-12-17T17:36:00+01:00 · codex

Baseline and plan — `6316a06`; plan [edit-001-ordered-commands](../plans/2026-12-17-173518-edit-001-ordered-commands.md).
Changed files — `src/program.bv`, `src/edits.bv`, `index.rbv`, `tests/edits.bv`, `Makefile`, `smoke.cjs`, `docs/architecture/program-model.md`, `ISSUES.md` and queue/handoff records.
Behavior — `apply(document, expectedRevision, command)` handles insert, patch, move, replace, delete, extraction/unextraction, definition deletion/restoration and full-body restore with revision checks, unique-ID validation and dangling-call rejection. Accepted edits return inverses, changed/invalidated IDs and a focus ID; no-ops and rejections keep the revision unchanged. `History`/`historyUndo`/`historyRedo` implement multi-step undo/redo and discard the redo branch after a new edit. `index.rbv` now keeps the typed Document authoritative, derives the four-slot UI/source/previews, records selection by `selectedId`, exposes `data-instruction-id`/`data-model-revision`, and dispatches every existing edit gesture through commands. The palette has a redo control; extraction uses an atomic call replacement; clear keeps definitions.
Checks — `tests/edits.bv` passed 6/6 (A,C,B identity fixture, patch undo/no-op, stale edits, insert/replace/delete inverses, extract/unextract and dangling references, history redo-branch discard); `tests/core-002.bv` 9/9 and `tests/instructions.bv` 8/8. Full `make test` passed 23 Briev tests, 20 legacy fixtures with 38 QEMU AArch64/RV64 target runs, the portrait/editor check and the new `editModel` browser test (replacement undo/redo, overrides retained, selection by ID, redo-branch discard, no overflow).
Evidence — portable label `edit-001-ordered-commands`; final validation pending on the recorded review tree. Compiler workarounds are recorded in `ISSUES.md` as GAP-2026-12-17-02.
Blockers — none; label-specific dangling checks await FLOW-001 because the model has no labels yet (call/definition references are enforced).
Next — freeze the review state, rerun the full suite and checks, then record done and select RUN-001.


## EDIT-001 · done · 2026-12-17T17:36:23+01:00 · codex

Baseline and plan — `6316a06`; plan [edit-001-ordered-commands](../plans/2026-12-17-173518-edit-001-ordered-commands.md).
Changed files — `src/program.bv`, `src/edits.bv`, `index.rbv`, `tests/edits.bv`, `Makefile`, `smoke.cjs`, `docs/architecture/program-model.md`, `ISSUES.md`, `docs/implementation/DEPENDENCIES.md`, `docs/implementation/PROGRESS.md` and the EDIT-001 plan.
Behavior — the typed Document in `documents[0]` is authoritative; `src/edits.bv` publishes `apply`, `historyUndo`, `historyRedo`, `historyRecord` and typed commands for insert, patch, move, replace, delete, extraction/unextraction, definition deletion/restoration and full-body restore. Every accepted edit advances the revision once, returns an inverse, changed/invalidated IDs and a focus ID, and validates unique identities and call/definition references atomically. No-ops and stale edits change nothing; a new edit clears the redo branch. The four visible slots, source, target previews and inline definition are derived from the Document. Selection is remembered by `selectedId`, redo restores the selected identity, and existing pointer/keyboard gestures dispatch the same commands. Extraction is an atomic contiguous replacement by a call; clear keeps definitions.
Checks — final review-tree `make test` passed 23 Briev tests (9 CORE-002 + 8 ISA-001 + 6 EDIT-001), 20 legacy fixtures with 38 QEMU AArch64/RV64 target runs, the portrait/editor check and the `editModel` browser test (A,C,B identities, replacement undo/redo, retained overrides, selection by ID, redo-branch discard, no overflow). `node docs/implementation/check.cjs --test`, `node --check smoke.cjs`, `git diff --check`, `praetor validate --warn --target src` and root Praetor validation passed.
Evidence — portable label `edit-001-ordered-commands`; complete logs remain private outside the checkout.
Blockers — none. Label-specific dangling checks remain for FLOW-001 because labels are not yet in the program model; call/definition references are validated now. Briev WASM struct/string workarounds are recorded as GAP-2026-12-17-02.
Next — RUN-001 (`packages/foundation.md#run-001`), *Execute arbitrary straight-line sequences*.


## RUN-001 · active · 2026-12-17T17:45:18+01:00 · codex

Baseline and plan — `06275e6` (EDIT-001 complete); clean tracked tree; Briev release compiler `b68306ffa`; plan [run-001-ordered-execution](../plans/2026-12-17-174518-run-001-ordered-execution.md).
Scope — add `src/execution.bv` with `Session`, `prepare`, `step`, `back`, `reset`, `run`, ordered-ID inline expansion, resumable budgets and revision checks; replace the fixed-slot `advance` replay in `index.rbv`; add `tests/execution.bv` and browser view/revision coverage.
Checks — CORE-002, ISA-001, EDIT-001, 20 legacy fixtures and 38 QEMU runs are the baseline; implementation and new tests pending.
Evidence — portable label `run-001-ordered-execution`; private logs remain outside the checkout.
Blockers — none; compiler struct-handle workarounds are tracked as GAP-2026-12-17-02 / GitHub #300.
Next — implement the execution session, integrate the view, and run the focused and full suites.


## RUN-001 · review · 2026-12-17T17:55:00+01:00 · codex

Baseline and plan — `06275e6`; plan [run-001-ordered-execution](../plans/2026-12-17-174518-run-001-ordered-execution.md).
Changed files — `src/execution.bv`, `index.rbv`, `tests/execution.bv`, `Makefile`, `smoke.cjs`, `docs/architecture/execution-model.md`, `ISSUES.md` and queue/handoff records.
Behavior — `prepare` validates the ordered Document and expands entry instructions into source blocks with call markers and inline-body steps carrying provenance. `step` supports source-block (unit 0) and expanded-instruction (unit 1) units; `run` returns a resumable `budget` stop; `back`/`reset` replay exact prefixes; `revisionMatches` detects program edits. The RBV view stores only `pc`, register/result state and `runRevision`; view changes preserve execution state, while program edits reset it. The old fixed-slot replay loop and `execute` wrapper are removed; the view calls the ordered execution module through `replayPrefix` and a primitive `ExecState` snapshot.
Checks — `tests/execution.bv` passed 3/3 (prefix states at 0/1/5/100, two inline calls with expanded call/inline provenance and replay, resumable budget and revision invalidation). Full `make test` passed 26 Briev tests, 20 legacy fixtures with 38 QEMU AArch64/RV64 target runs, the portrait/editor check, `editModel` and the new `executionView` browser test (view changes preserve value/pc, edit resets history and advances revision, step/back/run work).
Evidence — portable label `run-001-ordered-execution`; final validation pending on the recorded review tree. The compiler issue is filed as GitHub #300 with a RUN-001 addendum.
Blockers — none in AssemBLOCK; compiler workarounds are recorded in GAP-2026-12-17-02.
Next — freeze the review state, rerun the full suite and checks, then record done and select the next eligible package.


## RUN-001 · done · 2026-12-17T17:54:52+01:00 · codex

Baseline and plan — `06275e6`; plan [run-001-ordered-execution](../plans/2026-12-17-174518-run-001-ordered-execution.md).
Changed files — `src/execution.bv`, `index.rbv`, `tests/execution.bv`, `Makefile`, `smoke.cjs`, `docs/architecture/execution-model.md`, `ISSUES.md`, `docs/implementation/DEPENDENCIES.md`, `docs/implementation/PROGRESS.md` and the RUN-001 plan.
Behavior — `src/execution.bv` implements ordered straight-line execution over Document instruction IDs: `prepare` validates and expands source blocks (call markers plus inline-body steps with provenance); `step` supports source-block and expanded-instruction units; `run` returns a resumable budget stop; `back`/`reset` replay exact prefixes; `revisionMatches` detects program edits. `index.rbv` no longer has the fixed-slot replay loop or `execute` wrapper: `pc`, registers and `runRevision` are view state, view changes preserve them, program edits reset them, and the view calls `replayPrefix` returning a primitive `ExecState` snapshot.
Checks — final review-tree `make test` passed 26 Briev tests (9 CORE-002 + 8 ISA-001 + 6 EDIT-001 + 3 RUN-001), 20 legacy fixtures with 38 QEMU AArch64/RV64 target runs, the portrait/editor check, `editModel` and the new `executionView` browser test (view changes preserve value/pc, edit resets history and advances revision, step/back/run work). `node docs/implementation/check.cjs --test`, `node --check smoke.cjs`, `git diff --check`, `praetor validate --warn --target src` and root Praetor validation passed.
Evidence — portable label `run-001-ordered-execution`; complete logs remain private outside the checkout. Compiler issue filed at https://github.com/Randozart/briev-lang/issues/300 with the RUN-001 addendum.
Blockers — none in AssemBLOCK; RBV/WASM struct-handle workarounds are recorded in GAP-2026-12-17-02.
Next — SRC-001 (`packages/foundation.md#src-001`), *Emit ordered programs with source spans*.


## SRC-001 · active · 2026-12-17T18:23:17+01:00 · codex

Baseline and plan — `bbec3ce` (RUN-001 complete); clean tracked tree; Briev release compiler `b68306ffa`; plan [src-001-ordered-source-emission](../plans/2026-12-17-182317-src-001-ordered-source-emission.md).
Scope — add `src/emit.bv` with deterministic portable bytes, byte spans, target profiles and diagnostics; route `index.rbv` source/previews/download through it; add `tests/emit.bv` and a fifth-instruction target compile check.
Checks — CORE-002, ISA-001, EDIT-001, RUN-001, 20 legacy fixtures and 38 QEMU runs are the baseline; implementation and new tests pending.
Evidence — portable label `src-001-ordered-source-emission`; private logs remain outside the checkout.
Blockers — none.
Next — implement the emitter, integrate the UI, and run the focused and full suites.


## SRC-001 · review · 2026-12-17T18:24:00+01:00 · codex

Baseline and plan — `bbec3ce`; plan [src-001-ordered-source-emission](../plans/2026-12-17-182317-src-001-ordered-source-emission.md).
Changed files — `src/emit.bv`, `index.rbv`, `tests/emit.bv`, `Makefile`, `smoke.cjs`, `docs/architecture/source-generation.md` and queue/handoff records.
Behavior — `emit(document, profiles)` produces deterministic portable UTF-8 bytes, byte length, half-open instruction/call-path/target spans, typed AArch64/RV64 profile sources with their own spans, and diagnostics. Grouped ADD-double sites expose both target alternatives as bytes and spans; inline calls expand into target profile sources with call-path provenance so repeated calls have distinct ranges; unresolved calls reject emission; unsupported profiles are diagnosed without dropping portable bytes. `index.rbv` now uses the emitter for source/download bytes, row text and previews, and no longer assembles source in edit handlers.
Checks — `tests/emit.bv` passed 4/4 (CORE-001 golden bytes, both target alternatives, symbolic authored bytes, inline calls with repeated distinct sites, fifth-instruction spans, unresolved-call rejection, unsupported profile). Full `make test` passed 30 Briev tests, 20 legacy fixtures with 38 QEMU AArch64/RV64 target runs, five-instruction AArch64/RV64 real-target compilation checks, portrait/editor, editModel and executionView checks.
Evidence — portable label `src-001-ordered-source-emission`; final validation pending on the recorded review tree.
Blockers — none; compiler workaround note is GAP-2026-12-17-02 / GitHub #300.
Next — freeze the review state, rerun the full suite and checks, then record done and select the next eligible package.

## SRC-001 · done · 2026-12-17T18:24:56+01:00 · codex

Baseline and plan — `bbec3ce` (RUN-001 complete); Briev release compiler `b68306ffa`; plan [src-001-ordered-source-emission](../plans/2026-12-17-182317-src-001-ordered-source-emission.md).
Changed files — `src/emit.bv`, `index.rbv`, `tests/emit.bv`, `Makefile`, `smoke.cjs`, `docs/architecture/source-generation.md`, `docs/implementation/DEPENDENCIES.md`, `docs/implementation/PROGRESS.md` and the SRC-001 plan.
Behavior — `emit(document, profiles)` produces deterministic portable UTF-8 source bytes, byte length, half-open instruction/call-path/target spans, typed AArch64/RV64 profile sources with their own spans, and diagnostics. Grouped ADD-double sites expose both target alternatives as bytes and spans; inline calls expand into target profile sources with call-path provenance so repeated calls have distinct ranges; unresolved calls reject emission; unsupported profiles are diagnosed without dropping portable bytes. `index.rbv` uses the emitter for the source pane/download, row text and target previews, removes duplicated source assembly helpers, and surfaces emitter diagnostics through `modelError`.
Checks — final review-tree `make test` passed 30 Briev tests (9 CORE-002 + 8 ISA-001 + 6 EDIT-001 + 3 RUN-001 + 4 SRC-001), 20 legacy fixtures with 38 QEMU AArch64/RV64 target runs, the five-instruction AArch64/RV64 real-target checks, the portrait/editor check and the `editModel` and `executionView` browser checks. `node docs/implementation/check.cjs --test`, `node --check smoke.cjs`, `git diff --check`, `praetor validate --warn --target src` and root Praetor validation passed.
Evidence — portable label `src-001-ordered-source-emission`; complete logs remain private outside the checkout. Compiler issue is tracked at https://github.com/Randozart/briev-lang/issues/300 and in `ISSUES.md` GAP-2026-12-17-02.
Blockers — none; RBV/WASM struct-handle workarounds remain recorded in GAP-2026-12-17-02.
Next — UI-001 (`packages/foundation.md#ui-001`), *Remove the four-block ceiling*.

## UI-001 · active · 2026-12-17T19:11:58+01:00 · codex

Baseline and plan — `ed06f05` (SRC-001 complete); plan [ui-001-scrollable-program-window](../plans/2026-12-17-191158-ui-001-scrollable-program-window.md). Briev source `ebfa36c74` has unrelated external edits (including `benchmarks/RUNS.md`); they are preserved. Pinned compiler binary SHA-256 `3df3ececf927858526662f8cdfca9a30fee1c97b100db20cabe7056692b275e0` is used without rebuilding Briev.
Scope — add `src/editor.bv` window/gesture boundary and `tests/editor.bv`; replace the four fixed slots in `index.rbv` with a virtualized object-row canvas over stable IDs; add browser coverage in `smoke.cjs`; update docs and queue records.
Checks — baseline `make test` passed at `ed06f05`; implementation and focused checks pending. Compiler freshness is unavailable because Briev's unrelated dirty sources are newer than the pinned binary.
Evidence — portable label `ui-001-scrollable-program-window`; private logs remain outside the checkout.
Blockers — none in AssemBLOCK; do not rebuild or modify the concurrently dirty Briev checkout.
Next — implement the editor boundary and virtualized canvas, then run focused and full verification.

## UI-001 · review · 2026-12-17T19:49:27+01:00 · codex

Baseline and plan — `ed06f05` (SRC-001 complete); plan [ui-001-scrollable-program-window](../plans/2026-12-17-191158-ui-001-scrollable-program-window.md). Briev source `ebfa36c74` with unrelated external edits preserved; pinned release binary SHA-256 `3df3ececf927858526662f8cdfca9a30fee1c97b100db20cabe7056692b275e0`.
Changed files — `src/editor.bv`, `tests/editor.bv`, `index.rbv`, `Makefile`, `smoke.cjs`, `README.md`, `docs/AGENT_GUIDE.md`, `docs/architecture/program-model.md`, `ISSUES.md` and implementation/plan records.
Behavior — `src/editor.bv` computes bounded visible windows with anchor reveal and dispatches insert/replace/move/delete/patch gestures. `index.rbv` renders a virtualized object-row canvas over stable IDs, keeps selection/drafts/profiles/readouts across native scroll, exposes 512-instruction limit diagnostics, routes gestures through ordered commands and removes the four-slot adapter.
Checks — `brievc test tests/editor.bv` passed 4/4. Full `make test` passed 34 Briev tests, 20 legacy fixtures with 38 QEMU AArch64/RV64 target runs, five-instruction real-target checks, portrait/editor, `editModel`, `executionView` and UI-001 browser checks (fifth insert, 100-row window, hidden profiles, move hundredth to start, offscreen patch/run, draft across scroll, outside drop, 512 limit and portrait/desktop geometry). Compiler findings are recorded in `ISSUES.md` GAP-2026-12-17-03.
Evidence — portable label `ui-001-scrollable-program-window`; private logs remain outside the checkout.
Blockers — none; Briev checkout remains externally dirty, so its release binary is pinned and `brievc freshness` is unavailable.
Next — freeze the final recorded tree, commit UI-001 and rerun the final checks.

## UI-001 · done · 2026-12-17T19:49:44+01:00 · codex

Baseline and plan — `ed06f05` (SRC-001 complete); plan [ui-001-scrollable-program-window](../plans/2026-12-17-191158-ui-001-scrollable-program-window.md). Briev source `ebfa36c74` with unrelated external edits preserved; pinned release binary SHA-256 `3df3ececf927858526662f8cdfca9a30fee1c97b100db20cabe7056692b275e0`.
Changed files — `src/editor.bv`, `tests/editor.bv`, `index.rbv`, `Makefile`, `smoke.cjs`, `README.md`, `docs/AGENT_GUIDE.md`, `docs/architecture/program-model.md`, `ISSUES.md`, `docs/implementation/DEPENDENCIES.md`, `docs/implementation/PROGRESS.md` and the UI-001 plan.
Behavior — `src/editor.bv` exposes the bounded `window(order, anchorId, viewport) -> EditorWindow` contract and `dispatch(gesture) -> EditCommand`. `index.rbv` renders a virtualized object-row canvas over stable instruction IDs, keeps selection, drafts, hidden target profiles and execution readouts across native scroll, routes palette/drag/move/delete/replace/patch/override gestures through ordered commands, retires the four-slot adapter and enforces an explicit 512-instruction UI limit with a visible rejection notice. Definitions retain the full portable stack.
Checks — full review-tree `make test` passed 34 Briev tests (9 CORE-002 + 8 ISA-001 + 6 EDIT-001 + 3 RUN-001 + 4 SRC-001 + 4 UI-001), 20 legacy fixtures with 38 QEMU AArch64/RV64 target runs, five-instruction real-target checks, the portrait/editor, `editModel`, `executionView` and UI-001 browser checks (fifth insert, 100-row bounded window, hidden profiles across scroll, move hundredth to start with identity, offscreen patch/run, draft cancellation during scroll, outside-canvas drop, 512/513 limit and portrait/desktop geometry). `node docs/implementation/check.cjs --test`, `node --check smoke.cjs`, `git diff --check`, `praetor validate --warn --target src` and root Praetor validation passed.
Evidence — portable label `ui-001-scrollable-program-window`; complete logs remain private outside the checkout. Compiler/ABI workarounds are recorded in `ISSUES.md` GAP-2026-12-17-03.
Blockers — none; Briev checkout remains externally dirty and is not rebuilt by this package.
Next — ISA-002 (`packages/foundation.md#isa-002`), *Width-aware calculator*.

## ISA-002 · active · 2026-12-17T21:28:37+01:00 · codex

Baseline and plan — `ac04752` (UI-001 complete); plan [isa-002-width-aware-calculator](../plans/2026-12-17-212837-isa-002-width-aware-calculator.md). Briev `ebfa36c74` external dirty edits preserved; pinned release binary SHA-256 `3df3ececf927858526662f8cdfca9a30fee1c97b100db20cabe7056692b275e0`.
Scope — add width/signedness evaluation, carry/overflow and support flags to `src/instructions.bv`; make ordered execution width-aware and expose flag snapshots in `src/execution.bv`; add width controls, wide bits, signed/unsigned values, calculator presets and export refusal to `index.rbv`; extend unit and browser coverage.
Checks — baseline UI-001 suite passed; focused checks pending. The browser Int width is 32-bit signed, so 8/16-bit signed and unsigned plus 32-bit signed are supported; 32-bit unsigned and 64-bit are explicit faults/refusals.
Evidence — portable label `isa-002-width-aware-calculator`; private logs remain outside the checkout.
Blockers — none in AssemBLOCK; do not rebuild the externally dirty Briev checkout.
Next — implement `evaluate` and width support, then wire execution and the calculator UI.


## ISA-002 · review · 2026-12-17T22:00:00+01:00 · codex

Baseline and plan — `ac04752` (UI-001 complete); plan [isa-002-width-aware-calculator](../plans/2026-12-17-212837-isa-002-width-aware-calculator.md). Briev `ebfa36c74` external dirty edits preserved; pinned release binary SHA-256 `3df3ececf927858526662f8cdfca9a30fee1c97b100db20cabe7056692b275e0`.
Changed files — `src/instructions.bv`, `src/execution.bv`, `index.rbv`, `tests/calculator.bv`, `tests/execution.bv`, `Makefile`, `smoke.cjs`, `README.md`, `docs/architecture/instruction-model.md`, `docs/architecture/execution-model.md`, `ISSUES.md` and queue/handoff records.
Behavior — `evaluate` publishes exact-width two's-complement results, binary/hex, unsigned text, signed value, zero/negative, carry/overflow definedness, per-target support flags and explicit faults for 8/16/32-bit supported modes; 32-bit unsigned and 64-bit evaluation are refused. Execution fixtures/sessions carry width and signedness, route committed instructions through `evaluateEncoded`, record the last operation's carry/overflow flags and expose them in `ExecState`. The Developer panel exposes width/mode buttons, 255 + 1 and signed 127 + 1 presets, wide binary/hex, dual readouts, flags, target/export support and export refusal. Legacy defaults stay 32-bit signed.
Checks — `tests/calculator.bv` passed 6/6; `tests/execution.bv` passed 7/7; `tests/instructions.bv` remains 8/8. Full `make test` passed 44 Briev tests, 20 legacy fixtures with 38 QEMU target runs, five-instruction real-target checks, the portrait/editor suite and `calculatorView` (presets, wrap at 8 versus 256 at 16, signed overflow, defined flags, width-change replay, unsupported-width/signedness faults, export refusal without download, and 320/390/1280-pixel layout without clipping). `node docs/implementation/check.cjs --test`, `node --check smoke.cjs`, `git diff --check`, `praetor validate --warn --target src` and root Praetor validation passed.
Evidence — portable label `isa-002-width-aware-calculator`; private logs remain outside the checkout. No Briev source changes; the `b-show` negation limitation is recorded as GAP-2026-12-17-04.
Blockers — none in AssemBLOCK; do not rebuild the externally dirty Briev checkout.
Next — freeze the final recorded tree, commit ISA-002 and select REG-001.

## ISA-002 · done · 2026-12-17T22:00:00+01:00 · codex

Baseline and plan — `ac04752` (UI-001 complete); plan [isa-002-width-aware-calculator](../plans/2026-12-17-212837-isa-002-width-aware-calculator.md). Briev `ebfa36c74` external dirty edits preserved; pinned release binary SHA-256 `3df3ececf927858526662f8cdfca9a30fee1c97b100db20cabe7056692b275e0`.
Changed files — `src/instructions.bv`, `src/execution.bv`, `index.rbv`, `tests/calculator.bv`, `tests/execution.bv`, `Makefile`, `smoke.cjs`, `README.md`, `docs/architecture/instruction-model.md`, `docs/architecture/execution-model.md`, `ISSUES.md`, `docs/implementation/DEPENDENCIES.md`, `docs/implementation/PROGRESS.md` and the ISA-002 plan.
Behavior — `src/instructions.bv` provides width/signedness support metadata, per-target/export flags, fixed-width `evaluate`, canonical bit normalization, exact binary/hex and unsigned formatting, flags, fault codes and the execution adapter. Supported evaluation is 8/16-bit signed and unsigned plus 32-bit signed; 32-bit unsigned input ranges and 64-bit evaluation fault explicitly. `src/execution.bv` carries width/signedness and last-operation carry/overflow definedness in `Session`/`ExecState`, canonicalises fixtures, rejects invalid configurations before execution, preserves flags across back/reset and keeps legacy 32-bit signed defaults. `index.rbv` adds the Developer word calculator with width/mode controls, three presets, wide binary/hex, signed/unsigned readouts, carry/overflow readouts, target/export support text and export refusal without a download; unsupported configurations fault visibly on Run.
Checks — final review-tree `make test` passed 44 Briev tests (9 CORE-002 + 8 ISA-001 + 6 ISA-002 calculator + 6 EDIT-001 + 7 RUN-001 + 4 SRC-001 + 4 UI-001), 20 legacy fixtures with 38 QEMU AArch64/RV64 target runs, the five-instruction real-target checks, the portrait/editor suite and `calculatorView` (255 + 1 wraps at 8 and reaches 256 at 16, signed 127 + 1 overflows independently, flags distinguish defined/undefined, width changes replay, 64-bit and 32-bit unsigned fault/refuse export, and controls fit 320/390/1280 px without clipping). `node docs/implementation/check.cjs --test`, `node --check smoke.cjs`, `git diff --check`, `praetor validate --warn --target src` and root Praetor validation passed.
Evidence — portable label `isa-002-width-aware-calculator`; complete logs remain private outside the checkout. Briev source was not rebuilt; the `b-show` negation limitation is recorded in GAP-2026-12-17-04.
Blockers — none; the Briev checkout remains externally dirty and is preserved.
Next — REG-001 (`packages/foundation.md#reg-001`), *Profile register banks*.


## REG-001 · active · 2026-12-17T22:10:26+01:00 · codex

Baseline and plan — `8ea6c7d` (ISA-002 complete); clean tracked tree; plan [reg-001-profile-register-banks](../plans/2026-12-17-221026-reg-001-profile-register-banks.md). Briev checkout `ebfa36c74` with unrelated external edits preserved; pinned release binary SHA-256 `3df3ececf927858526662f8cdfca9a30fee1c97b100db20cabe7056692b275e0`.
Scope — add `src/profiles.bv` with profile register banks, storage identities, overlapping aliases, reserved locations, ABI effects, logical resolution and pin validation; route `src/instructions.bv` register names and `index.rbv` inspector rows/operand labels through it; add `tests/profiles.bv` and browser coverage for alias metadata, reserved locations and last-write highlighting.
Checks — baseline 44-test suite, 20 legacy fixtures, 38 QEMU runs and browser checks passed at `8ea6c7d`; implementation and focused REG-001 checks pending.
Evidence — portable label `reg-001-profile-register-banks`; private logs remain outside the checkout.
Blockers — none in AssemBLOCK; do not rebuild the externally dirty Briev checkout.
Next — implement profile metadata and wire the shared inspector/operand surfaces, then run focused and full verification.


## REG-001 · review · 2026-12-17T22:31:00+01:00 · codex

Baseline and plan — `8ea6c7d` (ISA-002 complete); plan [reg-001-profile-register-banks](../plans/2026-12-17-221026-reg-001-profile-register-banks.md). Briev checkout `ebfa36c74` with unrelated external edits preserved; pinned release binary SHA-256 `3df3ececf927858526662f8cdfca9a30fee1c97b100db20cabe7056692b275e0`.
Changed files — `src/profiles.bv`, `src/instructions.bv`, `index.rbv`, `tests/profiles.bv`, `Makefile`, `smoke.cjs`, `README.md`, `docs/architecture/instruction-model.md`, `docs/architecture/execution-model.md`, `ISSUES.md` and queue/handoff records.
Behavior — `src/profiles.bv` publishes reviewed Portable/AArch64/RV64 profiles, full target register banks, storage identities, xN/wN and a0/x10 aliases, bit ranges, access and ABI preservation roles, reserved locations and pin validation. `resolveRegister` matches x0 and a0 to logical r0 and exposes overlapping aliases; special locations resolve as metadata without live values. `src/instructions.bv` delegates register naming to the profile bank. `index.rbv` generates inspector rows and target-aware operand labels from that metadata, shows reserved summaries for enabled tracks and highlights the logical row of the last committed write.
Checks — `tests/profiles.bv` passed 5/5; existing instruction, execution and emission suites remained green. Full `make test` passed 49 Briev tests, 20 legacy fixtures with 38 QEMU AArch64/RV64 target runs, five-instruction real-target checks, the portrait/editor suite and `registerBanks` (default labels, generated rows, r1 last-write highlight, x0/w0 and a0/x10 mappings, reserved summaries, target-aware operand labels and 320/390/1280-pixel geometry). `node docs/implementation/check.cjs --test`, `node --check smoke.cjs`, `git diff --check`, `praetor validate --warn --target src` and root Praetor validation passed.
Evidence — portable label `reg-001-profile-register-banks`; private logs remain outside the checkout. No Briev source changes; b-each nested-div and `spec` identifier findings are recorded as GAP-2026-12-17-05.
Blockers — none in AssemBLOCK; do not rebuild the externally dirty Briev checkout.
Next — freeze the final recorded tree, commit REG-001 and select SAVE-001.

## REG-001 · done · 2026-12-17T22:31:00+01:00 · codex

Baseline and plan — `8ea6c7d` (ISA-002 complete); plan [reg-001-profile-register-banks](../plans/2026-12-17-221026-reg-001-profile-register-banks.md). Briev checkout `ebfa36c74` with unrelated external edits preserved; pinned release binary SHA-256 `3df3ececf927858526662f8cdfca9a30fee1c97b100db20cabe7056692b275e0`.
Changed files — `src/profiles.bv`, `src/instructions.bv`, `index.rbv`, `tests/profiles.bv`, `Makefile`, `smoke.cjs`, `README.md`, `docs/architecture/instruction-model.md`, `docs/architecture/execution-model.md`, `ISSUES.md`, `docs/implementation/DEPENDENCIES.md`, `docs/implementation/PROGRESS.md` and the REG-001 plan.
Behavior — Portable r0/r1 map to AArch64 x0/x1 (overlapping w0/w1 aliases) and RV64 a0/a1 (with x10/x11 aliases); full target banks describe ABI roles, preservation, special/reserved locations and access. `resolveRegister` exposes storage identity, bit range, flags, aliases and faults; pin validation accepts only canonical full-width storage and rejects partial, conflicting, unsupported and reserved/read-only destinations. The register inspector and operand labels are generated from the reviewed profile data; only tracked r0/r1 have live values, and the last committed write is highlighted on the matching logical row.
Checks — final review-tree `make test` passed 49 Briev tests (9 CORE-002 + 8 ISA-001 + 6 ISA-002 calculator + 5 REG-001 profiles + 6 EDIT-001 + 7 RUN-001 + 4 SRC-001 + 4 UI-001), 20 legacy fixtures with 38 QEMU AArch64/RV64 target runs, the five-instruction real-target checks, the portrait/editor suite, `registerBanks` and the calculator/legacy browser checks. `node docs/implementation/check.cjs --test`, `node --check smoke.cjs`, `git diff --check`, `praetor validate --warn --target src` and root Praetor validation passed.
Evidence — portable label `reg-001-profile-register-banks`; complete logs remain private outside the checkout. Briev source was not rebuilt; GAP-2026-12-17-05 records the b-each nested-div and reserved-identifier workarounds.
Blockers — none; the Briev checkout remains externally dirty and is preserved.
Next — SAVE-001 (`packages/foundation.md#save-001`), *Portable project exchange*.


## SAVE-001 · active · 2026-12-17T22:49:01+01:00 · codex

Baseline and plan — `bd1546c` (REG-001 complete); clean tracked tree; plan [save-001-portable-project-exchange](../plans/2026-12-17-224901-save-001-portable-project-exchange.md). Briev checkout `ebfa36c74` with unrelated external edits preserved; pinned release binary SHA-256 `3df3ececf927858526662f8cdfca9a30fee1c97b100db20cabe7056692b275e0`.
Scope — add `src/project.bv` for deterministic v1 project JSON encoding, bounded decoding, path diagnostics, ID/reference/nextId validation, unsafe-path/digest checks, version migration boundaries and Document adapters; add `tests/project.bv` and `tests/projects/` fixtures including the shipment example and a >4-instruction project.
Checks — baseline 49-test suite, 20 legacy fixtures, 38 QEMU runs and browser checks passed at `bd1546c`; implementation and focused SAVE-001 checks pending.
Evidence — portable label `save-001-portable-project-exchange`; private logs remain outside the checkout.
Blockers — none in AssemBLOCK; do not rebuild the externally dirty Briev checkout.
Next — implement the v1 project module and fixtures, then run focused and full verification.


## SAVE-001 · review · 2026-12-17T23:02:00+01:00 · codex

Baseline and plan — `bd1546c` (REG-001 complete); plan [save-001-portable-project-exchange](../plans/2026-12-17-224901-save-001-portable-project-exchange.md). Briev checkout `ebfa36c74` with unrelated external edits preserved; pinned release binary SHA-256 `3df3ececf927858526662f8cdfca9a30fee1c97b100db20cabe7056692b275e0`.
Changed files — `src/project.bv`, `tests/project.bv`, `tests/projects/shipment.json`, `tests/projects/long.json`, `tests/projects/README.md`, `Makefile`, `README.md`, `docs/AGENT_GUIDE.md`, `docs/architecture/project-format.md`, `ISSUES.md` and queue/handoff records.
Behavior — `src/project.bv` implements the v1 Project model, canonical deterministic JSON encoding, bounded decoding with JSON-path diagnostics, duplicate-key/unknown-field rejection, typed operand and target-override validation, global ID/nextId/reference checks, explicit profiles, typed fixtures, safe asset paths/digests and Document adapters. The reviewed shipment fixture re-encodes byte-identically and the long fixture restores six instructions.
Checks — `tests/project.bv` passed 8/8. Full `make test` passed 57 Briev tests, 20 legacy fixtures with 38 QEMU AArch64/RV64 target runs, five-instruction real-target checks, `registerBanks`, calculator and legacy browser checks. `node docs/implementation/check.cjs --test`, `node --check smoke.cjs`, `git diff --check`, `praetor validate --warn --target src` and root Praetor validation passed.
Evidence — portable label `save-001-portable-project-exchange`; private logs remain outside the checkout. No Briev source changes; the `reg` reserved identifier is recorded as GAP-2026-12-17-06.
Blockers — none in AssemBLOCK; do not rebuild the externally dirty Briev checkout.
Next — freeze the final recorded tree, commit SAVE-001 and select SAVE-002.

## SAVE-001 · done · 2026-12-17T23:02:00+01:00 · codex

Baseline and plan — `bd1546c` (REG-001 complete); plan [save-001-portable-project-exchange](../plans/2026-12-17-224901-save-001-portable-project-exchange.md). Briev checkout `ebfa36c74` with unrelated external edits preserved; pinned release binary SHA-256 `3df3ececf927858526662f8cdfca9a30fee1c97b100db20cabe7056692b275e0`.
Changed files — `src/project.bv`, `tests/project.bv`, `tests/projects/shipment.json`, `tests/projects/long.json`, `tests/projects/README.md`, `Makefile`, `README.md`, `docs/AGENT_GUIDE.md`, `docs/architecture/project-format.md`, `ISSUES.md`, `docs/implementation/DEPENDENCIES.md`, `docs/implementation/PROGRESS.md` and the SAVE-001 plan.
Behavior — v1 portable project exchange is implemented: deterministic UTF-8 JSON encoding, strict bounded decoding, duplicate-key and unknown-field rejection, canonical decimal IDs/values, nextId high-water validation, module/body/instruction/definition/call references, typed operands, one-step target-override sequences with declared effects, explicit profile arrays, typed fixtures, safe relative asset paths/digests/sizes and Document adapters. The documented shipment example round-trips byte-for-byte and a six-instruction fixture restores into an ordered Document. Non-v1 schemas are rejected at the migration boundary without changing live state.
Checks — final review-tree `make test` passed 57 Briev tests (9 CORE-002 + 8 ISA-001 + 6 ISA-002 + 5 REG-001 + 8 SAVE-001 + 6 EDIT-001 + 7 RUN-001 + 4 SRC-001 + 4 UI-001), 20 legacy fixtures with 38 QEMU AArch64/RV64 target runs, five-instruction real-target checks, `registerBanks`, calculator and legacy browser checks. `node docs/implementation/check.cjs --test`, `node --check smoke.cjs`, `git diff --check`, `praetor validate --warn --target src` and root Praetor validation passed.
Evidence — portable label `save-001-portable-project-exchange`; complete logs remain private outside the checkout. Briev source was not rebuilt; GAP-2026-12-17-06 records the `reg` reserved-identifier workaround.
Blockers — none; the Briev checkout remains externally dirty and is preserved.
Next — SAVE-002 (`packages/foundation.md#save-002`), *Autosave and independent copies*.

## SAVE-002 · active · 2026-12-17T23:23:32+01:00 · codex

Baseline and plan — `5e9baae` (SAVE-001 complete); clean tracked tree; plan [save-002-autosave-independent-copies](../plans/2026-12-17-232332-save-002-autosave-independent-copies.md). Briev checkout `ebfa36c74` with unrelated external edits preserved; pinned release binary SHA-256 `3df3ececf927858526662f8cdfca9a30fee1c97b100db20cabe7056692b275e0`.
Scope — add a pure generation store in `src/storage.bv`, browser `localStorage` lifecycle and explicit project import/export/fork controls in `index.rbv`, unit coverage in `tests/storage.bv`, and browser coverage in `smoke.cjs`. Keep project content separate from layout/session preferences.
Checks — baseline SAVE-001 suite passed at `5e9baae`; SAVE-002 implementation and focused checks pending.
Evidence — portable label `save-002-autosave-independent-copies`; private logs remain outside the checkout.
Blockers — none in AssemBLOCK; do not rebuild or modify the externally dirty Briev checkout.
Next — implement generation envelopes and recovery, wire browser persistence/project I/O, then run focused and full verification.

## SAVE-002 · review · 2026-12-18T00:00:00+01:00 · codex

Baseline and plan — `5e9baae` (SAVE-001 complete); plan [save-002-autosave-independent-copies](../plans/2026-12-17-232332-save-002-autosave-independent-copies.md). Briev checkout `ebfa36c74` external edits preserved; pinned release binary SHA-256 `3df3ececf927858526662f8cdfca9a30fee1c97b100db20cabe7056692b275e0`.

Changed files — `src/storage.bv`, `src/project.bv` (private `oneError` rename and byte-wise decimal parsing), `index.rbv`, `tests/storage.bv`, `Makefile`, `smoke.cjs`, `README.md`, `docs/AGENT_GUIDE.md`, `docs/architecture/project-format.md`, `ISSUES.md`, `CHANGES.md` and queue/plan records.

Behavior — generation-based autosave writes a new immutable envelope, verifies it through the recovery decoder and only then moves the index; previous generation is retained for truncated-current recovery with a visible notice and export; stale writes return conflict without clobbering; quota/denial leave the prior pointer intact and an unsaved indicator with export available. Forks use independent `copy-N` namespaces. Explicit `.assemblock` export percent-encodes canonical SAVE-001 JSON; paste import validates before changing live state and rejects malformed/future documents unchanged. Active project and preference keys stay outside project content. Browser edits debounce to one autosave; large drafts beyond 16 KiB pause autosave and remain exportable due the Briev webstack `std/json` parser cliff.

Checks — `tests/storage.bv` passed 7/7; `tests/project.bv` passed 8/8; browser probes/Chromium smoke covered autosave reload, fork independence, export/import, quota, conflict, recovery, portrait geometry and 512-instruction large-draft guard (final full-suite gate pending after the added assertion). Briev findings recorded as GAP-2026-12-17-07/08/09 in `ISSUES.md`.

Evidence — portable label `save-002-autosave-independent-copies`; private logs remain outside the checkout.

Blockers — none in AssemBLOCK; Briev remains externally dirty and is not rebuilt. Large browser project decode remains intentionally guarded until the recorded `std/json` defect is fixed.

Next — run the frozen-tree final gates, commit SAVE-002 and select ACA-001.


## SAVE-002 · done · 2026-12-18T00:03:31+01:00 · codex

Baseline and plan — `5e9baae` (SAVE-001 complete); plan [save-002-autosave-independent-copies](../plans/2026-12-17-232332-save-002-autosave-independent-copies.md). Briev checkout `ebfa36c74` external edits preserved; pinned release binary SHA-256 `3df3ececf927858526662f8cdfca9a30fee1c97b100db20cabe7056692b275e0`.

Changed files — `src/storage.bv`, `src/project.bv` (private `oneError` rename and byte-wise decimal parsing), `index.rbv`, `tests/storage.bv`, `Makefile`, `smoke.cjs`, `README.md`, `docs/AGENT_GUIDE.md`, `docs/architecture/project-format.md`, `ISSUES.md`, `CHANGES.md`, `docs/implementation/DEPENDENCIES.md`, `docs/implementation/PROGRESS.md` and the SAVE-002 plan.

Behavior — `src/storage.bv` defines key namespaces, strict index and generation envelopes, an in-memory quota/denial store, verified generation `save`, conflict-safe `recover` and independent `forkProject`. Browser `index.rbv` now debounces committed edits to one verified generation, restores the newest verified active copy on reload, recovers the previous copy from a truncated current generation with notice/export, keeps an unsaved indicator and unload warning on quota/conflict, forks to independent `copy-N` namespaces and exposes explicit `.assemblock` export plus validated paste import. Active project and view/session preferences stay outside project content. Large drafts above the 16 KiB browser decode guard pause autosave but remain editable/exportable and can still download `.bad`.

Checks — final review-tree `make test` passed 64 Briev tests (9 CORE-002 + 8 ISA-001 + 6 ISA-002 + 5 REG-001 + 8 SAVE-001 + 7 SAVE-002 storage + 6 EDIT-001 + 7 RUN-001 + 4 SRC-001 + 4 UI-001), 20 legacy fixtures with 38 QEMU AArch64/RV64 target runs, five-instruction real-target checks, portrait/editor checks, calculator/register checks, and SAVE-002 auto/reload, fork, import/export, quota, conflict, recovery, layout and 512-instruction large-draft browser checks. `node docs/implementation/check.cjs --test`, `node --check smoke.cjs`, `git diff --check`, `praetor validate --warn --target src` and root `praetor validate --warn` passed.

Evidence — portable label `save-002-autosave-independent-copies`; complete logs remain private outside the checkout. Briev source was not rebuilt. GAP-2026-12-17-07, GAP-2026-12-17-08 and GAP-2026-12-17-09 in `ISSUES.md` record the webstack cast, JSON-parser crash and transaction/ABI workarounds.

Blockers — none in AssemBLOCK; browser autosave/import above 16 KiB remains intentionally guarded until the Briev `std/json` defect is fixed. The Briev checkout remains externally dirty and is preserved.

Next — ACA-001 (`packages/foundation.md#aca-001`), *Make Academy use the shared project*.

## SAVE-002 cleanup · done · 2026-12-18T14:40:00+01:00 · codex

Baseline and plan — `a381ee2`; plan [save-002-remove-webstack-workarounds](../plans/2026-12-18-125321-save-002-remove-webstack-workarounds.md). Fixed compiler branch `fix/webstack-project-persistence-gaps` at `793ad7ecb` (quick gate 4593/4593; manifest `target/gate-results/20261218T132425Z-bd632184839e/manifest.json`; `wasm32_parity` 9/9; `ir_skeleton` 3/3; conformance sweep 1 passed).

Changed files — `index.rbv`, `src/project.bv`, `src/storage.bv`, `smoke.cjs`, `ISSUES.md`, `README.md`, `CHANGES.md`, `docs/AGENT_GUIDE.md`, `docs/architecture/project-format.md`, `docs/implementation/PROGRESS.md` and this cleanup plan.

Behavior — removed byte-wise `parseDecimalInt`/`parseStatusInt` in favour of `to_int` after canonical validation; removed `MAX_BROWSER_PROJECT_BYTES`, the 16 KiB autosave pause and **Large draft** state; replaced primitive snapshot/status adapters with typed `SaveAttempt`, `RecoveryAttempt` and `ImportAttempt` flow. The full 512-instruction browser path now autosaves, reloads, recovers, exports, clears and paste-imports without the old guard.

Checks — 64/64 Briev tests across CORE-002, ISA-001, ISA-002, REG-001, SAVE-001, SAVE-002, EDIT-001, RUN-001, SRC-001 and UI-001; Chromium smoke passed including 512-instruction autosave/reload/import, 20 legacy fixtures with 38 QEMU target runs, five-instruction AArch64/RV64 checks, calculator/register/storage/recovery/conflict/layout checks; `node docs/implementation/check.cjs --test`, `node --check smoke.cjs`, `git diff --check`, `praetor validate --warn --target src` and `--target docs` passed.

Evidence — portable label `save-002-remove-webstack-workarounds`; full logs remain outside the checkout.

Blockers — none in AssemBLOCK. The separate Briev shared-root namespace collision between identical private helper names remains open and is preserved via the `projectError` rename.

Next — ACA-001 (`packages/foundation.md#aca-001`), *Make Academy use the shared project*.

## ACA-001 · active · 2026-12-18T16:40:00+01:00 · codex

Baseline and plan — `841a5bd`; plan [aca-001-academy-shared-project](../plans/2026-12-18-163910-aca-001-academy-shared-project.md). Clean main tree after SAVE-002 workaround cleanup; compiler `briev-lang` merged main `db9e439a5` (release built; wasm32 parity 9/9).
Scope — pure assignment evaluator in `src/academy.bv` for MOV, Double and Calculator; shared-Document Academy UI, visible criteria, fixture-driven live stepping, persisted attempts/bests by assignment version, 2-star stage thresholds, and Developer return/rescore.
Checks — baseline not yet run for this package; focused tests and Chromium smoke to follow.
Evidence — pending; private logs remain outside the checkout.
Next — add `src/academy.bv` and its unit suite, then wire the campaign into `index.rbv` and browser smoke.

## ACA-001 · done · 2026-12-18T17:10:00+01:00 · codex

Baseline and plan — `841a5bd`; plan [aca-001-academy-shared-project](../plans/2026-12-18-163910-aca-001-academy-shared-project.md). Briev main `db9e439a5` (merged webstack fixes; release compiler built; quick gate 4593/4593 previously recorded).
Changed files — `src/academy.bv`, `index.rbv`, `tests/academy.bv`, `Makefile`, `smoke.cjs`, `README.md`, `docs/architecture/project-format.md`, `docs/implementation/DEPENDENCIES.md`, `docs/implementation/PROGRESS.md` and the ACA-001 plan.
Behavior — Academy now uses the shared typed Document/editor and has a three-stage versioned campaign: MOV load, Double the shipment on varied inputs, and Word calculator across widths/flags. Each job exposes three visible criteria, fixture-driven live Step/Run inputs, first-failing-fixture diagnostics, current stars and best stars. Two-star thresholds unlock the next stage. Credited attempts are separate canonical project snapshots under `assemblock:v1:academy:<assignment>/v<version>:attempt:<slot>` (max eight); no score is stored, so every read/list re-evaluates the program. Reopening an earlier attempt, improving it and checking again updates the best while retaining the older copy. Opening Developer awards nothing; returning to Academy rechecks and saves a distinct credited attempt. Fork copy keeps its project namespace and leaves attempts/bests unchanged. Project import and fake progress keys cannot award stars or unlock stages; Developer remains unrestricted.
Checks — final review-tree `make test BRIEV_ROOT=/home/randozart/Desktop/Projects/briev-lang` passed **69/69 Briev tests** across 11 files (including `tests/academy.bv` 5/5) plus full Chromium smoke: Academy campaign/attempts/stage locks/Developer return/import isolation, 512-instruction autosave/import, fork/conflict/recovery/quota, 20 legacy fixtures with 38 QEMU target runs and five-instruction AArch64/RV64 checks. `node docs/implementation/check.cjs --test`, `node --check smoke.cjs`, `git diff --check`, `praetor validate --warn --target src` and `--target docs` passed. Geometry probes at 320/390/768/1280 reported no horizontal overflow and no Academy content/scene overlap; screenshots captured to `/tmp/aca-*.png` (direct image inspection unavailable in this harness).
Evidence — portable label `aca-001-academy-shared-project`; logs/screenshots remain outside the checkout.
Blockers — none in AssemBLOCK. Older compiler workarounds GAP-2026-12-17-02..06 and the shared-root private-helper namespace collision remain tracked in `ISSUES.md`; this package introduced no new compiler gap.
Next — FLOW-001 (`packages/control.md#flow-001`), *Labels and branches*.


## FLOW-001 · active · 2026-12-18T17:38:49+01:00 · codex

Baseline and plan — `9bf7880f3d40a6e1e2f8246f617bccc6b485ed7f`; clean `main`; plan [flow-001-labels-branches](../plans/2026-12-18-173849-flow-001-labels-branches.md).
Scope — add stable labels and portable compare-and-branch control flow to `src/program.bv`, new `src/flow.bv`, the instruction catalogue, edit/project validation, execution, emission/source maps, tests and architecture docs; preserve legacy encodings and v1 fixtures.
Checks — existing CORE/ISA/EDIT/RUN/SRC/UI/REG/SAVE/ACA baselines are the starting point; focused FLOW-001 tests and full gates pending.
Evidence — portable label `flow-001-labels-branches`; private logs remain outside the checkout.
Blockers — none; use the existing Briev release binary without modifying the sibling repository.
Next — implement label/branch model and validation, then execution, emission, tests and final verification.


## FLOW-001 · review · 2026-12-18T18:40:54+01:00 · codex

Baseline and plan — `9bf7880f3d40a6e1e2f8246f617bccc6b485ed7f`; plan [flow-001-labels-branches](../plans/2026-12-18-173849-flow-001-labels-branches.md).
Changed files — `src/flow.bv` (new), `src/program.bv`, `src/instructions.bv`, `src/edits.bv`, `src/project.bv`, `src/execution.bv`, `src/emit.bv`, `tests/flow.bv` (new), affected test fixtures, `Makefile`, `smoke.cjs`, `index.rbv` (empty-instruction shape only), architecture docs, `README.md` and queue/handoff records.
Behavior — Instruction `symbol` carries the op's symbol operand (definition ID for calls, display name for labels, stable label ID for branches); kinds 11–22 are `label`, `jmp`, `jz`, `jnz`, `jlt`, `jle`, `jgt`, `jge`, `jlo`, `jls`, `jhi`, `jhs`. `resolveLabels` maps stable label IDs to boundaries and rejects duplicates; `validateBodyFlow` rejects missing targets, malformed shapes and inline-body control flow before publication/execution. `nextPC` selects explicit taken/fallthrough/halt successors. Execution pre-resolves entry targets, runs signed/equality/unsigned branches, returns resumable `budget` stops for infinite loops and replays exact `unitSteps`/`lastUnit` prefixes. Emission supports portable, AArch64 and RV64 spelling with half-open label/branch spans; project v1 round-trips control records while legacy fixtures stay byte-identical. The base catalogue remains 12 rows and control rows are materialized only when needed, preserving the 512-instruction browser allocation profile.
Checks — `make test` passed 77/77 Briev tests across 12 suites, 20 legacy fixtures with 38 QEMU target runs, five-instruction AArch64/RV64 checks, new countdown control-flow AArch64/RV64 QEMU runs, 512-instruction autosave/import and portrait/Academy smoke checks. `node docs/implementation/check.cjs --test`, `node --check smoke.cjs`, `git diff --check` and `praetor validate --warn` on src, docs and root passed.
Evidence — portable label `flow-001-labels-branches`; logs remain private outside the checkout. Briev release binary SHA-256 `07b33918669cd9cc18e9b74ebcb9c679d304984eb4d9069420547426608d84c9`; the sibling checkout has unrelated dirty work and `freshness` reports stale, so this is recorded as a toolchain limitation and was not modified.
Blockers — none in AssemBLOCK.
Next — freeze this review tree, rerun final required checks against the recorded state, then mark FLOW-001 done and select FLOW-002.


## FLOW-001 · done · 2026-12-18T18:42:39+01:00 · codex

Baseline and plan — `9bf7880f3d40a6e1e2f8246f617bccc6b485ed7f`; plan [flow-001-labels-branches](../plans/2026-12-18-173849-flow-001-labels-branches.md).
Changed files — `src/flow.bv`, `src/program.bv`, `src/instructions.bv`, `src/edits.bv`, `src/project.bv`, `src/execution.bv`, `src/emit.bv`, `tests/flow.bv`, affected test fixtures, `Makefile`, `smoke.cjs`, `index.rbv`, architecture docs, `README.md`, queue and handoff records.
Behavior — stable label identities and boundaries, duplicate/missing/inline-control validation before publication or execution, portable compare-and-branch kinds 11–22 with a typed `symbol` operand, explicit `nextPC` taken/fallthrough/halt successors, resumable bounded loops, deterministic unit replay, and portable/AArch64/RV64 emission with label/branch source spans. Legacy integer encodings and all reviewed v1 project bytes remain unchanged; the 512-instruction UI/autosave/import path remains green.
Checks — review-state `make test` passed 77/77 Briev tests across 12 suites, 20 legacy fixtures with 38 QEMU target runs, five-instruction and new countdown control-flow AArch64/RV64 QEMU runs, the 512-instruction browser/autosave check, Academy, portrait and layout smoke checks. `node docs/implementation/check.cjs --test`, `node --check smoke.cjs`, `git diff --check`, and Praetor validation on src, docs and root passed. Final done-state queue/docs checks were rerun on this recorded tree.
Evidence — portable label `flow-001-labels-branches`; private logs remain outside the checkout. Briev release binary SHA-256 `07b33918669cd9cc18e9b74ebcb9c679d304984eb4d9069420547426608d84c9`; the sibling checkout has unrelated dirty work and freshness reports stale, which is recorded as an external toolchain limitation and was not modified.
Blockers — none in AssemBLOCK.
Next — FLOW-002 (`packages/control.md#flow-002`), *Synchronized control-flow graph*.


## FLOW-002 · active · 2026-12-18T18:53:16+01:00 · codex

Baseline and plan — `9f12a6da844a0652ce3a4bdc1fede2c874d8e383`; clean `main`; plan [flow-002-control-flow-graph](../plans/2026-12-18-185316-flow-002-control-flow-graph.md).
Scope — add `buildGraph(body, labels)`, basic blocks, typed successors, iterative reachability and block-move translation to `src/flow.bv`; add Developer Listing/Graph views, selection preservation, fallthrough preview/apply and compact label/branch controls to `index.rbv`; extend tests and smoke.
Checks — FLOW-001 and existing suites are the baseline; graph tests, browser loop edit and final gates pending.
Evidence — portable label `flow-002-control-flow-graph`; private logs remain outside the checkout.
Blockers — none; the sibling Briev checkout remains externally dirty and is not modified.
Next — implement graph derivation and validated block moves, then the Developer graph UI and focused verification.


## FLOW-002 · done · 2026-12-18T19:39:32+01:00 · codex

Baseline and plan — `9f12a6da844a0652ce3a4bdc1fede2c874d8e383`; plan [flow-002-control-flow-graph](../plans/2026-12-18-185316-flow-002-control-flow-graph.md). Briev release binary SHA-256 `07b33918669cd9cc18e9b74ebcb9c679d304984eb4d9069420547426608d84c9`; sibling checkout remains externally dirty and was not modified.

Changed files — `src/flow.bv`, `tests/flow.bv`, `index.rbv`, `smoke.cjs`, `docs/architecture/program-model.md`, `docs/architecture/execution-model.md`, `README.md`, `docs/implementation/DEPENDENCIES.md`, `docs/implementation/PROGRESS.md` and the FLOW-002 plan.

Behavior — `buildGraph(body, labels) -> FlowGraph` derives basic blocks from entry, label markers and post-terminator boundaries; `GraphBlock`/`GraphEdge` expose stable IDs, ranges, labels, terminators, typed successors (`jump`, `taken`, `fallthrough`, `halt`, `unresolved`), diagnostics and bounded fixed-point reachability. `moveBlockInstructions` translates a whole-block move into a `Restore` candidate, revalidates it and rejects interior anchors with `stranded-label`. Developer has Listing/Graph views, bounded graph rows, a compact LABEL/JMP/JZ–JHS control library with validated label/target fields, and preview/apply/cancel block moves through the shared edit/history/autosave boundary. Graph selection reuses the instruction ID, a block focuses its terminator when present, and switching views reopens the same instruction; preview alone changes no revision/execution state and applying resets execution and preserves undo.

Checks — `make build`; **80/80 Briev tests across 12 suites** (FLOW-002 graph tests make `tests/flow.bv` 11/11); unmodified Chromium smoke including the new FLOW-002 countdown build, missing-target rejection, typed successors/reachability/self-loop, preview/cancel/apply, exact moved source, ID selection round-trip, undo and 320/390/768 portrait geometry; 20 legacy fixtures with 38 QEMU target runs; five-instruction and countdown AArch64/RV64 target runs; `node docs/implementation/check.cjs --test`; `node --check smoke.cjs`; `git diff --check`; `praetor validate --warn` passed. Two full runs during a shared-host load spike above 100 hit only browser/QEMU timeouts; a temporary timeout-only copy passed every assertion under that load and the unmodified smoke suite passed when load dropped, with no assertions relaxed in the repository.

Evidence — portable label `flow-002-control-flow-graph`; private logs remain outside the checkout. Final done-state queue/docs checks were rerun on this recorded tree.

Blockers — none in AssemBLOCK. The external Briev checkout remains dirty/stale and was not rebuilt or modified; the pinned release binary above is recorded as a toolchain limitation.

Next — `DBG-001` (`packages/control.md#dbg-001`), *Breakpoints and deterministic stepping*.


## DBG-001 · active · 2026-12-18T20:06:46+01:00 · codex

Baseline and plan — `409c972d875a4441cf1191d4054ab9c3104f39e2`; clean `main`; plan [dbg-001-breakpoints-deterministic-stepping](../plans/2026-12-18-200646-dbg-001-breakpoints-deterministic-stepping.md).
Scope — add `src/debug.bv` with bounded source breakpoints, deterministic resume, event keys and cancellation guards; expose exact unit cursor/session replay from `src/execution.bv`; add Developer breakpoint/trace/pause/cancel UI and smoke coverage.
Checks — existing FLOW-001/FLOW-002 and legacy suites are the baseline; focused debugger tests and gates pending.
Evidence — portable label `dbg-001-breakpoints-deterministic-stepping`; private logs remain outside the checkout.
Blockers — none; sibling Briev checkout remains externally dirty and is not modified.
Next — implement the pure debugger model and execution cursor helpers, then wire the Developer controls and run focused checks.


## DBG-001 · done · 2026-12-18T20:33:59+01:00 · codex

Baseline and plan — `409c972d875a4441cf1191d4054ab9c3104f39e2`; plan [dbg-001-breakpoints-deterministic-stepping](../plans/2026-12-18-200646-dbg-001-breakpoints-deterministic-stepping.md). Briev release binary SHA-256 `07b33918669cd9cc18e9b74ebcb9c679d304984eb4d9069420547426608d84c9`; sibling checkout remains externally dirty/stale and was not modified.

Changed files — new `src/debug.bv`, new `tests/debug.bv`; `src/execution.bv`, `tests/execution.bv`, `index.rbv`, `Makefile`, `smoke.cjs`, `docs/architecture/execution-model.md`, `docs/architecture/program-model.md`, `README.md`, `docs/implementation/DEPENDENCIES.md`, `docs/implementation/PROGRESS.md` and the DBG-001 plan.

Behavior — `Breakpoint { instructionId }` addresses a stable source ID, not a row. `resume(session, breakpoints, limits) -> DebugResult` validates targets against current session blocks (deleted/unknown IDs stop as `unresolved` with no partial execution), checks breakpoints before each source unit, and returns ordered `DebugEvent` records keyed by `revision:cursor:instructionId` with before/after registers and next block. `maxUnits`/`maxEvents` independently bound the run (`budget`), and halted/faulted sessions return terminal stops. `ExecState.unitSteps`, `sessionAt` and `execStateFromSession` make Step/Back exact across backward branches. Developer adds selected-instruction breakpoint toggle, listing/graph indicators, unresolved notice, bounded 12-row event trace, and Pause/Cancel. Control-flow runs use chunked `event_after` ticks with revision checks; pause keeps the cursor, cancel clears pending sessions, and edits cancel timers/clear trace while retaining breakpoint IDs so deleted targets stay unresolved. Straight-line runs remain synchronous for legacy fixture compatibility.

Checks — final **`make test` passed**: **87/87 Briev tests across 13 suites** (`tests/debug.bv` 6/6, `tests/execution.bv` 8/8, `tests/flow.bv` 11/11), unmodified Chromium smoke including the new DBG-001 breakpoint/step/resume, pause/cancel and stale-edit case, 20 legacy fixtures with 38 QEMU AArch64/RV64 target runs, five-instruction/countdown target checks, 512-instruction autosave and portrait checks. `node docs/implementation/check.cjs --test`, `node --check smoke.cjs`, `git diff --check` and `praetor validate --warn` passed. A temporary timeout-only run was also used while shared-host load exceeded 100; no repository assertion or timeout was relaxed. The final unmodified suite passed when load eased.

Evidence — portable label `dbg-001-breakpoints-deterministic-stepping`; private logs remain outside the checkout. Final done-state queue/docs checks were rerun on this recorded tree.

Blockers — none in AssemBLOCK. External Briev checkout limitation recorded above.

Next — `ACA-002` (`packages/control.md#aca-002`), *Number guessing campaign*.


## ACA-002 · active · 2026-12-18T20:47:48+01:00 · codex

Baseline and plan — `44a2ed001ae3536a7f73d4bf127d19579648d098`; plan [aca-002-number-guessing-campaign](../plans/2026-12-18-204748-aca-002-number-guessing-campaign.md).
Scope — add the seeded number-guessing Academy assignment and trace fixtures, bounded timeout scoring, a fourth stage, lesson material and an Academy layout fix for the overlapping stage strip.
Checks — focused implementation tests and geometry probes are in progress; full gates pending.
Evidence — portable label `aca-002-number-guessing-campaign`; private logs remain outside the checkout.
Blockers — none.
Next — finish docs/queue records and run the full final gate.


## ACA-002 · done · 2026-12-18T20:57:55+01:00 · codex

Baseline and plan — `44a2ed001ae3536a7f73d4bf127d19579648d098`; plan [aca-002-number-guessing-campaign](../plans/2026-12-18-204748-aca-002-number-guessing-campaign.md). Briev release binary SHA-256 `07b33918669cd9cc18e9b74ebcb9c679d304984eb4d9069420547426608d84c9`; sibling checkout remains externally dirty/stale and was not modified.

Changed files — `src/academy.bv`, `tests/academy.bv`, `index.rbv`, `smoke.cjs`, new `lessons/guess/README.md` and `lessons/guess/example.bad`, `README.md`, `docs/architecture/execution-model.md`, `docs/implementation/DEPENDENCIES.md`, `docs/implementation/PROGRESS.md` and the ACA-002 plan.

Behavior — Academy now has a fourth **Guess · Number guessing: higher or lower** stage. `guessSecret(seed)` deterministically derives a secret from `((seed * 37 + 11) mod 50) + 1`; `guessFixture(seed, guesses)` returns expected low/exact/high branch traces, verdicts, final branch and `exact`/`exhausted` terminal status. Six fixtures cover seeds 7 (secret 21) and 23 (secret 13) across low/exact/high guesses. A reference decision tree scores 3 stars; low/high/exact verdicts are `r0=0/1/2`, `r1` is preserved, and each guess exits via a shared `done:` label within the 8-step compact budget. Guess evaluation uses a scoped 4,096-step run budget so an endless loop reports `timeout: execution budget exhausted`, awards no stars, leaves the program in the editor and does not overwrite the saved best. The fourth stage unlocks after two Calculator stars and persists/reloads its stars and unlock state. The Academy level strip no longer inherits the global centered `nav` absolute positioning: it is static flow with 4 columns (2 below 930 px), with a verified gap before the assignment card and no overlap with title/prompt/hint.

Checks — final **`make test` passed**: **89/89 Briev tests across 13 suites** (`tests/academy.bv` 7/7 including guess trace and timeout tests), 20 legacy fixtures with 38 QEMU AArch64/RV64 target runs, all Chromium smoke cases including the new Guess build/replay/timeout flow and Academy geometry at 320/390/768/1024/1280 (plus FLOW-002 and DBG-001 cases). `node docs/implementation/check.cjs --test`, `node --check smoke.cjs`, `git diff --check` and `praetor validate --warn` passed.

Evidence — portable label `aca-002-number-guessing-campaign`; private logs remain outside the checkout. Final done-state queue/docs checks were rerun on this recorded tree.

Blockers — none in AssemBLOCK. External Briev checkout limitation recorded above.

Next — `MEM-001` (`packages/memory.md#mem-001`), *Virtual address space*.


## MEM-001 · active · 2026-12-18T21:03:18+01:00 · codex

Baseline and plan — `779bcb554d28c7f9fe97f86217ca883c1f831f78`; clean `main`; plan [mem-001-virtual-address-space](../plans/2026-12-18-210318-mem-001-virtual-address-space.md).
Scope — add `src/memory.bv` with RAM regions, explicit address-width unsigned arithmetic, permissions, map/locate/locateFor/unmap and typed diagnostics; add `tests/memory/address-space.bv` and wire it into `make test`; document the implemented contract.
Checks — baseline ACA-002 gates passed; focused memory tests and final gates pending.
Evidence — portable label `mem-001-virtual-address-space`; private logs remain outside the checkout.
Blockers — none; sibling Briev checkout remains externally dirty and is not modified.
Next — implement address-space mapping/lookup/unmapping, run focused tests, then document and run final gates.


## MEM-001 · done · 2026-12-18T21:16:18+01:00 · codex

Baseline and plan — `779bcb554d28c7f9fe97f86217ca883c1f831f78`; plan [mem-001-virtual-address-space](../plans/2026-12-18-210318-mem-001-virtual-address-space.md). Briev release binary SHA-256 `07b33918669cd9cc18e9b74ebcb9c679d304984eb4d9069420547426608d84c9`; sibling checkout remains externally dirty/stale and was not modified.

Changed files — new `src/memory.bv`, new `tests/memory/address-space.bv`, `Makefile`, `README.md`, `docs/architecture/memory-model.md`, `docs/implementation/DEPENDENCIES.md`, `docs/implementation/PROGRESS.md` and the MEM-001 plan.

Behavior — typed 8/16/32-bit virtual address spaces hold ordered nonoverlapping RAM regions with stable ids, names, start, positive length, power-of-two alignment and read/write/execute permissions. `map` returns a new immutable sorted space or typed diagnostics for unsupported width/kind, missing/duplicate id, zero/negative length, invalid alignment, out-of-range/misaligned start, wrap (including 32-bit top-of-space handling where a region ending exactly at 2^32 is valid) and overlap. `locate` resolves positive-width accesses through exact unsigned bounds and returns region/offset or faults for invalid width, out-of-range, wrap, unmapped and region-boundary crossings; `locateFor` adds read/write/execute permission validation and invalid-access checks. `unmap` removes only the named region; use-after-unmap returns `unmapped`, and rejected calls do not mutate the input space. Current toolchain Int is 64-bit, so addresses are directly validated as unsigned nonnegative values.

Checks — final **`make test` passed**: **94/94 Briev tests across 14 suites** (new `tests/memory/address-space.bv` 5/5), 20 legacy fixtures with 38 QEMU AArch64/RV64 target runs, and all Chromium smoke cases including ACA-002, FLOW-002, DBG-001 and Academy layout. `node docs/implementation/check.cjs --test`, `node --check smoke.cjs`, `git diff --check` and `praetor validate --warn` passed.

Evidence — portable label `mem-001-virtual-address-space`; private logs remain outside the checkout. Final done-state queue/docs checks were rerun on this recorded tree.

Blockers — none in AssemBLOCK. External Briev checkout limitation recorded above.

Next — `MEM-002` (`packages/memory.md#mem-002`), *Typed reads and writes*.


## MEM-002 · active · 2026-12-18T21:23:13+01:00 · codex

Baseline and plan — `050a2de6e891ff648d8ba416e3dad4aaaf663165`; plan [mem-002-typed-reads-writes](../plans/2026-12-18-212145-mem-002-typed-reads-writes.md).
Scope — complete sparse page-backed byte storage, initialized-mask checks, supported 1/2/4-byte little-endian reads/writes, signed extension, atomic failure and before/after deltas; add focused tests and documentation.
Checks — focused implementation and verification pending.
Evidence — portable label `mem-002-typed-reads-writes`; private logs remain outside the checkout.
Blockers — none.
Next — finish `src/memory.bv`, add `tests/memory/typed-access.bv` and update direct `Region` fixtures.


## MEM-002 · review · 2026-12-18T21:26:50+01:00 · codex

Baseline and plan — `050a2de6e891ff648d8ba416e3dad4aaaf663165`; plan [mem-002-typed-reads-writes](../plans/2026-12-18-212145-mem-002-typed-reads-writes.md).
Scope — sparse 32-byte pages and initialization masks, 1/2/4-byte little-endian load/store, signed extension, atomic `MemoryDelta` publication, tests and documentation are implemented.
Checks — focused `brievc check src/memory.bv`, MEM-001 suite 5/5 and new `typed-access.bv` 6/6 passed; full final gates pending.
Evidence — portable label `mem-002-typed-reads-writes`; private logs remain outside the checkout.
Blockers — none.
Next — run full `make test`, queue/docs checks, syntax and diff validation before marking done and committing.


## MEM-002 · done · 2026-12-18T21:31:34+01:00 · codex

Baseline and plan — `050a2de6e891ff648d8ba416e3dad4aaaf663165`; plan [mem-002-typed-reads-writes](../plans/2026-12-18-212145-mem-002-typed-reads-writes.md). Observed Briev release binary SHA-256 `ae418b9b1cc75f045540297521b791b1a1db0600266474afba6533ca29cff0d2`; sibling checkout remains externally dirty/stale and was not modified.

Changed files — `src/memory.bv`, new `tests/memory/typed-access.bv`, `Makefile`, `README.md`, `docs/architecture/memory-model.md`, `docs/implementation/DEPENDENCIES.md`, `docs/implementation/PROGRESS.md` and the MEM-002 plan.

Behavior — RAM regions now own sparse 32-byte pages with per-byte initialization masks. `load(space, address, width, signedness)` supports 1/2/4-byte little-endian reads, rejects uninitialized requested bytes, returns raw `bits` and unsigned or sign-extended `value`, and rejects invalid signedness, widths, wrap/boundary, unmapped and permission faults. `store(space, address, bytes)` validates width, each byte in `0..255` and write permission before staging page replacements; success returns a new immutable space plus `MemoryDelta` with exact before/after bytes and initialization flags, while every failure leaves input pages, masks and neighbors untouched. `unmap` removes storage with the region; remapping begins uninitialized.

Checks — focused `brievc check src/memory.bv` plus MEM-001 5/5 and MEM-002 6/6 passed. Final **`make test` passed**: **100/100 Briev tests across 15 suites**, 20 legacy fixtures with 38 QEMU target runs, and all Chromium smoke cases. The initial sandboxed run passed every Briev suite but could not launch Chromium; the unsandboxed rerun passed the full gate. `node docs/implementation/check.cjs --test`, `node --check smoke.cjs`, `git diff --check` and `praetor validate --warn` passed.

Evidence — portable label `mem-002-typed-reads-writes`; private logs remain outside the checkout. Final done-state queue/docs checks are rerun on the recorded tree.

Blockers — none in AssemBLOCK. External Briev checkout limitation recorded above.

Next — `MEM-003` (`packages/memory.md#mem-003`), *Endianness and alignment*.


## MULTI-BRANCH-WHEN · user-directed cleanup · done · 2026-12-18T23:38:34+01:00 · codex

Plan — [adopt-multi-branch-when-cleanup](../plans/2026-12-18-233307-adopt-multi-branch-when-cleanup.md). Briev implementation refs: plan `a23447c93`, compiler/spec `3fe39a7c8`, backend test fix `c3565b6f5`, completed plan `65201050a`.

Changed files — `index.rbv`, `docs/AGENT_GUIDE.md`, `docs/implementation/PROGRESS.md` and the plan.

Behavior — replaced the `handled`/`blockedSymbolic` guard chains in `drop_on_row`, `drop_before`, `drop_canvas` and `edit` with ordered `when { ... }` tables. Active drags still outrank palette insertion, symbolic examples still allow only Clear/Undo/Redo/no-op, draft operand editing, extraction, clear, sample restore, history, palette and control-flow branches keep their validation and state updates. Nested limit checks now use the same first-match form; formatting gate remains green.

Checks — `make test` passed with 6/6 format-checker tests, **100/100 Briev tests across 15 suites**, 20 legacy fixtures with 38 QEMU target runs, and all Chromium smoke cases; `node docs/implementation/check.cjs --test`, `node --check smoke.cjs`, `git diff --check` and `praetor validate --warn` passed.

Blockers — none in AssemBLOCK. Briev's concurrently modified unrelated paths remain outside these commits.


## MEM-003 · active · 2026-12-18T23:50:34+01:00 · codex

Baseline and plan — `5896241`; plan [mem-003-endianness-alignment](../plans/2026-12-18-235004-mem-003-endianness-alignment.md).
Scope — add profile byte-order/alignment policy, policy-aware load/store/value encoding, big-endian decode, precise policy faults and focused fixtures while preserving MEM-002 default behavior.
Checks — focused implementation and full gates pending.
Evidence — portable label `mem-003-endianness-alignment`; private logs remain outside the checkout.
Blockers — none.
Next — extend `src/profiles.bv` and `src/memory.bv`, add `tests/memory/endianness-alignment.bv`, then run the full gate.

## MEM-003 · review · 2026-12-19T00:54:29+01:00 · codex

Baseline and plan — `5896241`; plan [mem-003-endianness-alignment](../plans/2026-12-18-235004-mem-003-endianness-alignment.md).
Scope — explicit profile byte-order/alignment policy, policy-aware load/store/value encoding, big-endian decode, `bytesToHex` and atomic policy faults are implemented with focused tests and documentation.
Checks — focused `brievc check src/profiles.bv` and `src/memory.bv`, `profiles` 7/7, MEM-001 5/5, MEM-002 6/6 and MEM-003 5/5 passed. Full `make test` passed 6/6 format tests, **107/107 Briev tests across 16 suites**, 20 legacy fixtures with 38 QEMU target runs, and all Chromium smoke cases. `node docs/implementation/check.cjs --test`, `node --check smoke.cjs`, `git diff --check` and `praetor validate --warn` pending the done-state rerun.
Evidence — portable label `mem-003-endianness-alignment`; private logs remain outside the checkout. Verification compiler: clean Briev `65201050a` worktree plus the guard-preserving when-table fix already present in the sibling working tree (binary SHA-256 `dce1ec3077ec7c9122ac2afcdb07a54c600687ad6c05fb331ae62784cab6b23e`); the sibling checkout was left untouched.
Blockers — none in AssemBLOCK.
Next — record done state and commit.


## MEM-003 · done · 2026-12-19T00:54:29+01:00 · codex

Baseline and plan — `5896241`; plan [mem-003-endianness-alignment](../plans/2026-12-18-235004-mem-003-endianness-alignment.md).

Changed files — `src/profiles.bv`, `src/memory.bv`, `tests/profiles.bv`, new `tests/memory/endianness-alignment.bv`, `Makefile`, `README.md`, `docs/architecture/memory-model.md`, `docs/implementation/DEPENDENCIES.md`, `docs/implementation/PROGRESS.md` and the MEM-003 plan.

Behavior — `AccessProfile` maps Portable to little-endian permissive alignment, AArch64/RV64 to little-endian strict natural alignment, and unknown profiles to unknown byte order with strict alignment; `byteOrderedProfile` derives explicit order candidates. `accessPolicy` reports required alignment, alignment state, extension, allowance and precise faults. `loadWithPolicy`, `storeWithPolicy`, `storeValueWithPolicy` and `encodeForProfile` enforce policy before locating or staging pages; `load`/`store` remain portable little-endian permissive defaults. `0x1234` encodes as bytes `34 12` little and `12 34` big, signed values extend after decode in either order, and unknown byte order, unsupported widths, invalid signedness, misalignment and out-of-range values fault without changing bytes, masks, pages or deltas.

Checks — focused checks passed: `brievc check src/profiles.bv`, `brievc check src/memory.bv`, `profiles` 7/7, MEM-001 5/5, MEM-002 6/6 and MEM-003 5/5. Full `make test` passed: 6/6 format tests, **107/107 Briev tests across 16 suites**, 20 legacy fixtures with 38 QEMU target runs, and all Chromium smoke cases. `node docs/implementation/check.cjs --test`, `node --check smoke.cjs`, `git diff --check` and `praetor validate --warn` passed.

Evidence — portable label `mem-003-endianness-alignment`; private logs remain outside the checkout. Verification compiler: clean Briev `65201050a` worktree plus the guard-preserving when-table fix already present in the sibling working tree (binary SHA-256 `dce1ec3077ec7c9122ac2afcdb07a54c600687ad6c05fb331ae62784cab6b23e`); the sibling checkout was left untouched.

Blockers — none in AssemBLOCK. External note: the sibling Briev checkout remains dirty and its shared binary is stale/broken for unrelated concurrent work; the verification compiler was built separately with the guard-preservation fix already present in that working tree.

Next — `MEM-004` (`packages/memory.md#mem-004`), *Structure layout engine*.

## MEM-004 · active · 2026-12-19T08:18:13+01:00 · codex

Baseline and plan — `d2062da`; plan [mem-004-structure-layout](../plans/2026-12-19-081432-mem-004-structure-layout.md).
Scope — add pure structure layout engine with natural/packed padding, profile metadata, checked array indexing and field address resolution, plus focus fixtures and docs.
Checks — focused implementation and full gates pending.
Evidence — portable label `mem-004-structure-layout`; private logs remain outside the checkout.
Blockers — none.
Next — finish `src/layout.bv` and `tests/layout/structure-layout.bv`, then run the full gate.

## MEM-004 · review · 2026-12-19T09:02:48+01:00 · codex

Baseline and plan — `d2062da`; plan [mem-004-structure-layout](../plans/2026-12-19-081432-mem-004-structure-layout.md).

Changed files — new `src/layout.bv`, new `tests/layout/structure-layout.bv`, `Makefile`, `README.md`, `docs/architecture/memory-model.md`, `docs/implementation/DEPENDENCIES.md`, `docs/implementation/PROGRESS.md` and the plan.

Behavior — `FieldSpec` widths 1/2/4/8 and power-of-two alignments up to 8 feed `layout(fields, packing, profile)`. Natural layout aligns fields and rounds stride to maximum alignment; explicit packed layout places fields contiguously with effective alignment 1. The 12-byte teaching layout puts guest 7 hunger at base + 89; the compiler Guest fixture is 24 bytes natural (18 packed). Strict-profile base alignment, unknown profiles/fields, duplicate or empty names, unsupported widths/alignment/packing, nonpositive or overflowing counts/indices and address overflow return typed faults. `FieldLayout`, `Layout` and `FieldAddress` carry offsets, padding, profile byte order/strictness, stride and field identity for MEM-005/MEM-006.

Checks — focused `brievc check src/layout.bv` and `structure-layout` 5/5 passed. The full `make test` Briev portion passed **112/112 tests across 17 suites** and 6/6 format-checker tests. `node docs/implementation/check.cjs --test`, `node --check smoke.cjs`, `git diff --check` and `praetor validate --warn` passed.

Blocker — Chromium/QEMU smoke has not passed on this exact tree yet. `make test` reached smoke after all 112 Briev tests, then Playwright's unchanged 3-second action timeout expired under heavy concurrent host load (8 cores, load average 125–280 from unrelated Briev test suites); two direct smoke retries timed out at different steps with no assertion failures. Reproduce with `NODE_PATH=../briev-lang/node_modules BRIEVC=../briev-lang/target/release/brievc node smoke.cjs` at normal host load. MEM-004 does not yet wire layout into the browser app, so the smoke failure is environmental, but the gate remains open.

Next — rerun unmodified `make test` when host load is normal; if green, mark MEM-004 done and commit that state. Then start MEM-005 / MEM-006.

## Sibling Briev guard fix · done · 2026-12-19T09:02:48+01:00 · codex

Commit — Briev `18f4c06bf` (`Preserve when-table guards in statement-position codegen`). Staged only the guard-preservation hunk in `src/backend/llvm/emit_stmt.rs` and new `tests/when_condition_table_codegen.rs`; all unrelated dirty Briev files were left unstaged.

Behavior — statement-position `when { cond => ... }` tables now pass arm guards into `emit_statement_match` instead of dropping them. Verified manually with the clean patched compiler: regression fixture prints `2` then `20`; the pre-fix compiler prints `1` then `10`. Rebuilt shared compiler SHA-256 `dce1ec3077ec7c9122ac2afcdb07a54c600687ad6c05fb331ae62784cab6b23e`; `brievc freshness` reports up to date.

## MEM-004 · done · 2026-12-19T09:08:23+01:00 · codex

Baseline and plan — `d2062da`; plan [mem-004-structure-layout](../plans/2026-12-19-081432-mem-004-structure-layout.md).

Final verification — On frozen commit `3b9ca0d`, `make test` passed 6/6 format-checks and **112/112 Briev tests across 17 suites**; the same unchanged Playwright/QEMU smoke command invoked by the Makefile (`node smoke.cjs`) then passed after concurrent host load fell (20 legacy fixtures with 38 QEMU target runs, all Chromium smoke cases, and the portrait/editor/Academy assertions). `node docs/implementation/check.cjs --test`, `node --check smoke.cjs`, `git diff --check` and `praetor validate --warn` also pass.

Result — MEM-004 is complete. The 12-byte teaching layout, 24-byte compiler Guest layout, 18-byte packed variant, guest 7 hunger offset 89, strict/permissive base alignment, schema faults and checked indexing/address overflow are covered.

Next — `MEM-005` (`packages/memory.md#mem-005`), *Visual structure editor*.

## MEM-005 · active · 2026-12-19T09:45:05+01:00 · codex

Baseline and plan — `7ce2073`; plan [mem-005-visual-structure-editor](../plans/2026-12-19-091408-mem-005-visual-structure-editor.md).
Scope — persisted layout types/uses, pure preview diffs and draft operations, optional project layout extension, Developer byte-ruler workbench, apply/undo/reopen and reference-protected deletion.
Checks — focused implementation and full gates pending.
Evidence — portable label `mem-005-visual-structure-editor`; private logs remain outside the checkout.
Blockers — none.
Next — verify the workbench and full repository gates, then mark done.

## MEM-005 · review · 2026-12-19T09:45:05+01:00 · codex

Baseline and plan — `7ce2073`; plan [mem-005-visual-structure-editor](../plans/2026-12-19-091408-mem-005-visual-structure-editor.md).

Changed files — `src/layout.bv`, `src/project.bv`, `src/storage.bv`, `index.rbv`, `tests/layout/structure-layout.bv`, `tests/project.bv`, `tests/flow.bv`, `Makefile`, `smoke.cjs`, `README.md`, `docs/architecture/memory-model.md`, `docs/architecture/project-format.md`, `docs/implementation/DEPENDENCIES.md`, `docs/implementation/PROGRESS.md` and the plan.

Behavior — `LayoutType`/`LayoutUse` records persist in the optional project `layout` extension; empty extension is omitted so existing fixtures stay byte-identical. `previewLayoutEdit` reports field offsets, padding, width/alignment and stride deltas plus affected dependent uses, and rejects deleting a referenced field. The Developer layout lab edits order, width and alignment, displays a 12/24-byte ruler with padding cells and affected-use highlights, applies only after revalidation, records undo snapshots and autosaves; reload rehydrates layouts. Layout type selection uses an integer ordinal to avoid the web string-event parameter gap.

Checks — focused `brievc check src/layout.bv`, `src/project.bv`, `src/storage.bv`; suites: `structure-layout` 8/8, `project` 10/10, `storage` 7/7, `flow` 11/11. Chromium workbench flow passed isolated checkout: preview move 5→6, apply generation 1, undo generation 2, reapply/reload generation 3, compiler padding 6 and width/alignment apply/reload generation 4, referenced-delete block with unchanged generation and reset-draft repair, portrait widths 320/390/768/1280 no overflow and internally scrolling ruler. Full `make test`/docs/Praetor gates pending.

Next — run full gates and commit review state; then mark done.

## MEM-005 · done · 2026-12-19T09:52:34+01:00 · codex

Baseline and plan — `7ce2073`; plan [mem-005-visual-structure-editor](../plans/2026-12-19-091408-mem-005-visual-structure-editor.md).

Final verification — `make test` passed: 6/6 format tests, **117/117 Briev tests across 17 suites**, 20 legacy fixtures with 38 QEMU target runs, and all Chromium smoke cases including the new MEM-005 editor scenario and final responsive widths 320/390/768/801/1024/1152/1366. `node docs/implementation/check.cjs --test`, `node --check smoke.cjs`, `git diff --check` and `praetor validate --warn` passed.

Result — MEM-005 is complete: optional validated project layout persistence, a pure layout preview API for diffs and affected uses, draft controls for order, width and alignment, field/padding byte ruler, apply/undo/autosave/reopen, hidden-profile track behavior and repairable blocked deletion are all verified. `nextId` and existing project fixtures are unchanged when layout data is absent; default sample layouts use stable slug ids.

Next — `MEM-006` (`packages/memory.md#mem-006`), *Address and pointer operands*.

## MEM-006 · active · 2026-12-19T10:00:21+01:00 · codex

Baseline and plan — `5a7ef2d` (MEM-005 complete); clean tracked tree; plan [mem-006-address-pointer-operands](../plans/2026-12-19-100021-mem-006-address-pointer-operands.md).
Scope — typed address expressions, pointer liveness checks, profile-supported load/store validation/rendering and bounded memory execution with saturation helpers; preserve existing RUN-001 sessions, legacy instruction encodings and project fixtures.
Checks — focused Briev checks and new memory tests pending; full `make test`, docs check, syntax/diff checks and Praetor pending.
Evidence — portable label `mem-006-address-pointer-operands`; logs remain private outside the checkout.
Blockers — none.
Next — implement `src/instructions.bv`, `src/emit.bv`, `src/execution.bv` and `tests/memory/address-pointer.bv`, then run focused and full gates.

## MEM-006 · review · 2026-12-19T10:11:00+01:00 · codex

Baseline and plan — `5a7ef2d` (MEM-005 complete); plan [mem-006-address-pointer-operands](../plans/2026-12-19-100021-mem-006-address-pointer-operands.md).
Changed files — `src/instructions.bv`, `src/emit.bv`, `src/execution.bv`, `tests/memory/address-pointer.bv`, `Makefile`, architecture docs, README and `CHANGES.md`.
Behavior — `AddressExpression` raw/typed forms resolve through a shared `addressPlan`; typed guest 7 hunger maps to block `block-guest`, layout `guest`, field `hunger`, relative offset 89 (address 4185) and width 1. Checked scale/overflow resolution, `Pointer` liveness checks, 12 profile-supported load/store forms, width-mismatch rejection, target-specific emission with explicit address scratches and explicit `saturateValue`/`saturatingAdd` helpers are implemented. `executeMemory` runs over the immutable MEM-003 space and returns block/field events plus exact deltas; the focused test reads hunger 254, saturates +1 to 255, stores one byte and verifies the full 36-byte surrounding region across Portable, AArch64 and RV64.
Checks — focused `brievc check` on modules/tests, `tests/memory/address-pointer.bv` 7/7, full Briev suite 124/124 across 18 suites, `make build`, `node tools/check-format.cjs`, `node docs/implementation/check.cjs --test`, `node --check smoke.cjs` and `praetor validate --warn` passed. Chromium smoke was not runnable in the sandbox and still needs the escalated full `make test` gate.
Evidence — portable label `mem-006-address-pointer-operands`; local logs remain outside the checkout.
Blockers — none in code; full Chromium/QEMU smoke gate pending.
Next — freeze the review state, run escalated `make test` and final checks, then record done.

## MEM-006 · done · 2026-12-19T10:13:00+01:00 · codex

Baseline and plan — `5a7ef2d` (MEM-005 complete); clean baseline plus this package; plan [mem-006-address-pointer-operands](../plans/2026-12-19-100021-mem-006-address-pointer-operands.md).
Changed files — `src/instructions.bv`, `src/emit.bv`, `src/execution.bv`, `tests/memory/address-pointer.bv`, `Makefile`, `docs/architecture/memory-model.md`, `docs/architecture/instruction-model.md`, `docs/architecture/execution-model.md`, `docs/architecture/source-generation.md`, `README.md`, `CHANGES.md`, queue/handoff records and the plan.
Behavior — implemented typed and raw `AddressExpression` planning/resolution with block/layout/field identity, checked raw scales/overflow, layout-typed guest 7 hunger at relative 89/address 4185, `Pointer` liveness tokens that reject stale/unmapped/generation-mismatched bases and layout mismatches, twelve profile-supported load/store forms with width-mismatch refusal, explicit `saturateValue`/`saturatingAdd` helpers, profile-specific source emission with explicit address scratches and `executeMemory` over the immutable MEM-003 space returning block/field access events and exact deltas. The preservation test loads hunger 254, saturates +1 to 255 and stores one byte while comparing a complete 36-byte surrounding window on Portable, AArch64 and RV64.
Checks — focused Briev checks and `tests/memory/address-pointer.bv` 7/7; full `make test` passed 6/6 format tests, 124/124 Briev tests across 18 suites, 20 legacy byte-exact fixtures with 38 QEMU AArch64/RV64 target runs, and all Chromium smoke checks (including MEM-005 layout, FLOW-002, DBG-001 and Academy); `node docs/implementation/check.cjs --test`, `node --check smoke.cjs`, `git diff --check` and `praetor validate --warn` passed.
Evidence — portable label `mem-006-address-pointer-operands`; complete logs remain private outside the checkout.
Blockers — none. The MEM-006 layer is intentionally not yet wired into the browser canvas or project schema; MEM-007 owns the memory inspector/UI integration and the existing v1 project fixtures remain byte-identical.
Next — MEM-007 (`packages/memory.md#mem-007`), *Memory inspector*, or DEF-001 on the independent branch.

## MEM-007 · active · 2026-12-19T10:23:02+01:00 · codex

Baseline and plan — `5ab9595` (MEM-006 complete); clean tracked tree; plan [mem-007-memory-inspector](../plans/2026-12-19-102302-mem-007-memory-inspector.md).
Scope — pure `src/inspect.bv` byte/typed-field inspection with unknown/unmapped/zero states and event highlights; deterministic guest sample and MEM-006 hunger update; Developer memory lab in `index.rbv`; focused tests and docs.
Checks — implementation and focused tests pending; full `make test`, docs check, syntax/diff checks and Praetor pending.
Evidence — portable label `mem-007-memory-inspector`; logs remain private outside the checkout.
Blockers — none.
Next — implement `src/inspect.bv`, `index.rbv`, `tests/inspect.bv` and responsive smoke coverage.

## MEM-007 · review · 2026-12-19T11:07:30+01:00 · codex

Baseline and plan — `5ab9595` (MEM-006 complete); plan [mem-007-memory-inspector](../plans/2026-12-19-102302-mem-007-memory-inspector.md).
Changed files — `src/inspect.bv`, `index.rbv`, `tests/inspect.bv`, `Makefile`, `smoke.cjs`, memory architecture docs, README and `CHANGES.md`.
Behavior — added pure `InspectMemory`/`InspectByteCell`/`InspectFieldCell`/`InspectEvent`/`InspectWorkspace` snapshot inspection with distinct zero, value, unknown (mapped-uninitialized), and unmapped states; committed read/write event highlighting with per-byte changed masks; guest pointer/typed-field navigation; deterministic ten-record sample; and MEM-006 load/saturate/store update producing one changed byte at guest[7].hunger byte 89/address 4185. Developer now renders the MEM-007 Byte inspector with guest chips, field jumps, a fixed 24-cell horizontal byte strip, event selection, reset, unmapped/unknown display and responsive internal scrolling. Scrolling only updates presentation state and never calls `inspect`, reads memory, or mutates events.
Checks — focused `brievc check` on `src/inspect.bv` and `index.rbv`; `tests/inspect.bv` 8/8; Briev suite all passed with reviewed compiler `dce1ec3077ec7c9122ac2afcdb07a54c600687ad6c05fb331ae62784cab6b23e`; build and MEM-007 Chromium flow/geometry passed against that reviewed binary. The current sibling Briev default binary (`335a4687...`, post-`da79d6e48`) causes an unrelated pre-existing `tests/flow.bv` failure on baseline `5ab9595` as well. Full `make test` with the reviewed compiler hit a 3 s Playwright click timeout in pre-existing `recoveryConflictAndLayout` under shared-host load average >100; rerun pending.
Evidence — portable label `mem-007-memory-inspector`; logs remain private outside the checkout.
Blockers — full `make test` browser gate pending normal host load; sibling compiler regression is recorded for the next Briev maintenance pass.
Next — rerun full reviewed-compiler `make test` when shared load drops, then record done and commit.

## MEM-007 · done · 2026-12-19T11:12:26+01:00 · codex

Baseline and plan — `5ab9595` (MEM-006 complete); plan [mem-007-memory-inspector](../plans/2026-12-19-102302-mem-007-memory-inspector.md).
Changed files — `src/inspect.bv`, `index.rbv`, `tests/inspect.bv`, `Makefile`, `smoke.cjs`, `docs/architecture/memory-model.md`, `README.md`, `CHANGES.md`, queue/handoff records and the plan.
Behavior — `src/inspect.bv` exposes a pure primitive `InspectMemory` snapshot, `inspect(...)` windowed byte cells with distinct zero/value/unknown/unmapped states, committed read/write changed-mask highlights, `inspectFields` typed field mapping, `inspectWorkspace` counts/summary, deterministic ten-guest sample generation, `inspectMemoryFromSpace` integration and the committed 254→255 hunger update that records one changed byte at guest[7].hunger byte 89/address 4185 and saturates at 255. Developer now shows the MEM-007 Byte inspector with guest pointer chips, typed field jumps, a fixed 24-byte horizontal strip, read/write event selection, reset and responsive internal scrolling. Scrolling changes only presentation state; it never calls inspection or mutates memory/events.
Checks — `tests/inspect.bv` 8/8; full `make test` with reviewed compiler `dce1ec3077ec7c9122ac2afcdb07a54c600687ad6c05fb331ae62784cab6b23e` passed 6/6 format tests, **132/132 Briev tests across 19 suites**, 20 legacy fixtures with 38 QEMU AArch64/RV64 target runs, and all Chromium smoke checks including the MEM-007 guest 7/byte 89/one-changed-byte/event/unknown-zero-unmapped/scroll/portrait cases. `node docs/implementation/check.cjs --test`, `node --check smoke.cjs`, `git diff --check` and `praetor validate --warn` passed. The current sibling default compiler `335a4687...` (post-`da79d6e48`) was found to regress the unchanged baseline `tests/flow.bv`; baseline `5ab9595` fails the same test under it, so final verification used the reviewed binary above. Chromium smoke also reproduced the known 3 s action-timeout sensitivity under host load >100 before passing at lower load with unchanged timeouts.
Evidence — portable label `mem-007-memory-inspector`; complete logs remain private outside the checkout.
Blockers — none for MEM-007; record the sibling compiler regression in the next Briev maintenance pass.
Next — MEM-008 (`packages/memory.md#mem-008`), *Stack visualization*, or DEF-001 on the independent branch.

## MEM-008 · active · 2026-12-19T11:43:59+01:00 · codex

Baseline and plan — `e80beaa` (MEM-007 complete); clean tracked tree; plan [mem-008-stack-visualization](../plans/2026-12-19-114359-mem-008-stack-visualization.md).
Scope — pure `src/stack.bv` profile stack metadata, push/pop/frame operations, observed/inferred frame scanning and fault preservation; Developer stack workbench in `index.rbv`; focused tests and docs.
Checks — implementation and focused tests pending; full reviewed-compiler `make test`, docs check, syntax/diff checks and Praetor pending.
Evidence — portable label `mem-008-stack-visualization`; logs remain private outside the checkout.
Blockers — none.
Next — implement `src/stack.bv`, `tests/stack.bv`, `index.rbv` stack lab and smoke coverage.

## MEM-008 · review · 2026-12-19T12:07:28+01:00 · codex

Baseline and plan — `e80beaa` (MEM-007 complete); plan [mem-008-stack-visualization](../plans/2026-12-19-114359-mem-008-stack-visualization.md).
Changed files — `src/stack.bv`, `index.rbv`, `tests/stack.bv`, `Makefile`, `smoke.cjs`, `docs/architecture/memory-model.md`, `README.md`, `CHANGES.md` and queue/handoff records.
Behavior — added profile stack metadata and pure atomic `stackEvent` operations for Portable, AArch64 and RV64; aligned 4-byte little-endian push/pop, frame enter/leave, observed/inferred frame scanning, current-pointer rows and fault preservation; Developer Stack visualizer with profile chips, pointer/region metadata, push/pop, frame controls, reset, non-mutating bad-alignment probe and internal scrolling. The browser's signed i32 `Int` is handled by documenting the 0–2147483647 decimal input domain while storage remains four bytes. Local `StackViewRow` objects keep imported structs out of `b-each`.
Checks — focused `brievc check src/stack.bv` and `index.rbv`; `tests/stack.bv` 7/7; isolated MEM-008 Chromium smoke passed against reviewed compiler `dce1ec3077ec7c9122ac2afcdb07a54c600687ad6c05fb331ae62784cab6b23e`; full `make test`, docs check, syntax/diff checks and Praetor pending on this review tree.
Evidence — portable label `mem-008-stack-visualization`; logs remain private outside the checkout.
Blockers — none; full-gate results pending.
Next — run full reviewed-compiler `make test`, documentation checks, syntax/diff checks and Praetor, then record done and commit.

## MEM-008 · done · 2026-12-19T12:17:32+01:00 · codex

Baseline and plan — `e80beaa` (MEM-007 complete); plan [mem-008-stack-visualization](../plans/2026-12-19-114359-mem-008-stack-visualization.md).
Changed files — `src/stack.bv`, `index.rbv`, `tests/stack.bv`, `Makefile`, `smoke.cjs`, `docs/architecture/memory-model.md`, `README.md`, `CHANGES.md`, `docs/implementation/DEPENDENCIES.md`, `docs/implementation/PROGRESS.md` and the MEM-008 plan.
Behavior — added profile stack metadata and pure atomic `stackEvent` operations for Portable, AArch64 and RV64; aligned 4-byte little-endian push/pop, frame enter/leave, observed/inferred frame scanning, ordered current-pointer rows and atomic fault preservation. Developer now includes a responsive Stack visualizer starting on Portable, with architecture profile chips following the existing hidden-until-added tracks, pointer/region/alignment metadata, push/pop/frame controls, reset, non-mutating bad-alignment probe and internal scrolling. A removed active architecture restores Portable. The browser's signed i32 `Int` constraint is documented as a 0–2147483647 decimal input domain while words remain four bytes wide.
Checks — final review-tree `make test` with reviewed compiler `dce1ec3077ec7c9122ac2afcdb07a54c600687ad6c05fb331ae62784cab6b23e` passed 6/6 format tests, **139/139 Briev tests across 20 suites**, 20 legacy fixtures with 38 QEMU AArch64/RV64 target runs, and all Chromium smoke checks including MEM-008 profiles, aligned pushes, inferred/observed frames, pops, frame enter/leave, atomic bad-alignment fault, reset and portrait scrolling. `node docs/implementation/check.cjs --test`, `node --check smoke.cjs`, `node tools/check-format.cjs`, `git diff --check` and `praetor validate --warn` passed.
Evidence — portable label `mem-008-stack-visualization`; complete logs remain private outside the checkout.
Blockers — none. The current web backend's signed i32 `Int` bounds the lab's decimal input range; the documented range is shared by native tests and browser, while stack words remain 4-byte little-endian.
Next — MEM-009 (`packages/memory.md#mem-009`), *Memory watchpoints*.

## MEM-009 · active · 2026-12-19T12:23:05+01:00 · codex

Baseline and plan — `b37a0e4` (MEM-008 complete); clean tracked tree; plan [mem-009-memory-watchpoints](../plans/2026-12-19-122257-mem-009-memory-watchpoints.md).
Scope — pure watchpoint subscriptions and matching in `src/memory.bv`; committed-access pause wrapper in `src/debug.bv`; focused watchpoint tests and architecture documentation.
Checks — implementation and focused tests pending; full reviewed-compiler gates pending.
Evidence — portable label `mem-009-memory-watchpoints`; logs remain private outside the checkout.
Blockers — none.
Next — implement `matchWatchpoints`, the watched memory-step wrapper, `tests/memory/watchpoints.bv`, and docs.

## MEM-009 · review · 2026-12-19T12:26:01+01:00 · codex

Baseline and plan — `b37a0e4` (MEM-008 complete); plan [mem-009-memory-watchpoints](../plans/2026-12-19-122257-mem-009-memory-watchpoints.md).
Changed files — `src/memory.bv`, `src/debug.bv`, `tests/memory/watchpoints.bv`, `Makefile`, architecture/model docs, README, CHANGES and queue/handoff records.
Behavior — added pure committed-access and watchpoint-subscription matching in `src/memory.bv` (half-open overlap, read/write/any/either kinds, unique ordered IDs, partial overlap once, disabled/invalid/adjacent/uncommitted rejection). `src/debug.bv` now wraps MEM-006 `executeMemory` in `executeMemoryWatched`, returning `MemoryWatchResult` with `stop == "watchpoint"`, `pauseCount == 1`, unique `hitIds` and responsible block after a committed access; faults return `stop == "fault"` with no hits and unchanged state.
Checks — focused `brievc check src/memory.bv` and `src/debug.bv`; `tests/memory/watchpoints.bv` 4/4; full reviewed-compiler `make test`, docs check, syntax/format/diff checks and Praetor pending on this review tree.
Evidence — portable label `mem-009-memory-watchpoints`; logs remain private outside the checkout.
Blockers — none; no workbench UI is added by this package because its files are `src/debug.bv` and `src/memory.bv`.
Next — run the full reviewed-compiler gates, record done, amend the plan and commit.

## MEM-009 · done · 2026-12-19T12:29:55+01:00 · codex

Baseline and plan — `b37a0e4` (MEM-008 complete); plan [mem-009-memory-watchpoints](../plans/2026-12-19-122257-mem-009-memory-watchpoints.md).
Changed files — `src/memory.bv`, `src/debug.bv`, `tests/memory/watchpoints.bv`, `Makefile`, `docs/architecture/memory-model.md`, `docs/architecture/execution-model.md`, `README.md`, `CHANGES.md`, queue/handoff records and the MEM-009 plan.
Behavior — added pure committed-access and watchpoint-subscription matching in `src/memory.bv` (half-open overlap, read/write/any/either kinds, unique ordered IDs, partial overlap once, disabled/invalid/adjacent/uncommitted rejection). `src/debug.bv` wraps MEM-006 `executeMemory` in `executeMemoryWatched`, returning `MemoryWatchResult` with `stop == "watchpoint"`, `pauseCount == 1`, unique `hitIds` and the responsible block after a committed access; faults return `stop == "fault"` with no hits and unchanged memory/register state.
Checks — final review-tree `make test` with reviewed compiler `dce1ec3077ec7c9122ac2afcdb07a54c600687ad6c05fb331ae62784cab6b23e` passed 6/6 format tests, **143/143 Briev tests across 21 suites**, 20 legacy fixtures with 38 QEMU AArch64/RV64 target runs, and all Chromium smoke checks. `node docs/implementation/check.cjs --test`, `node --check smoke.cjs`, `node tools/check-format.cjs`, `git diff --check` and `praetor validate --warn` passed.
Evidence — portable label `mem-009-memory-watchpoints`; complete logs remain private outside the checkout.
Blockers — none. This package adds the engine/debugger API only; no workbench UI was added because its files are `src/debug.bv` and `src/memory.bv`.
Next — MEM-010 (`packages/memory.md#mem-010`), *Reversible memory history*.

## MEM-010 · active · 2026-12-19T13:05:14+01:00 · codex

Baseline and plan — `2ab0b80` (MEM-009 complete); plan [mem-010-reversible-memory-history](../plans/2026-12-19-130438-mem-010-reversible-memory-history.md).
Scope — bounded snapshots/deltas over bytes, initialization, registers, PC and stack in `src/history.bv`; memory-session adapters in `src/execution.bv`; history tests and docs.
Checks — implementation and focused tests pending; full reviewed-compiler gates pending.
Evidence — portable label `mem-010-reversible-memory-history`; logs remain private outside the checkout.
Blockers — none.
Next — implement exact snapshots, deltas, rewind/replay and branch handling, then verify sale restoration and external-effect suppression.

## MEM-010 · review · 2026-12-19T13:07:44+01:00 · codex

Baseline and plan — `2ab0b80` (MEM-009 complete); plan [mem-010-reversible-memory-history](../plans/2026-12-19-130438-mem-010-reversible-memory-history.md).
Changed files — `src/history.bv`, `src/execution.bv`, `tests/memory/history.bv`, `Makefile`, architecture/model docs, README, CHANGES and queue/handoff records.
Behavior — added bounded `ReversibleSession` snapshots and deltas over memory bytes, initialization masks, registers, PC and stack; `historyRecord` enforces retention and tracks monotonic external effects; `rewind` restores exact prefixes, truncates futures for branches, reports `history-boundary`/`future-boundary`, and suppresses external reissue; `historyReplay` is deterministic and non-destructive. `memorySnapshotForHistory`/`memorySessionFromHistory` adapt MEM-006 sessions without changing legacy execution.
Checks — focused `brievc check src/history.bv` and `src/execution.bv`; `tests/memory/history.bv` 4/4; full reviewed-compiler `make test`, docs check, syntax/format/diff checks and Praetor pending on this review tree.
Evidence — portable label `mem-010-reversible-memory-history`; logs remain private outside the checkout.
Blockers — none; this package is engine/history-level and adds no workbench UI.
Next — run the full reviewed-compiler gates, record done, amend the plan and commit.

## MEM-010 · done · 2026-12-19T13:11:35+01:00 · codex

Baseline and plan — `2ab0b80` (MEM-009 complete); plan [mem-010-reversible-memory-history](../plans/2026-12-19-130438-mem-010-reversible-memory-history.md).
Changed files — `src/history.bv`, `src/execution.bv`, `tests/memory/history.bv`, `Makefile`, `docs/architecture/memory-model.md`, `docs/architecture/execution-model.md`, `README.md`, `CHANGES.md`, queue/handoff records and the MEM-010 plan.
Behavior — added bounded `ReversibleSession` snapshots and deltas over memory bytes, initialization masks, registers, PC and stack; `historyRecord` enforces retention and tracks monotonic external effects; `rewind` restores exact prefixes, truncates futures for branches, rejects `history-boundary`/`future-boundary`, and suppresses external reissue; `historyReplay` is deterministic and non-destructive. `memorySnapshotForHistory`/`memorySessionFromHistory` adapt MEM-006 sessions without changing legacy execution.
Checks — final review-tree `make test` with reviewed compiler `dce1ec3077ec7c9122ac2afcdb07a54c600687ad6c05fb331ae62784cab6b23e` passed 6/6 format tests, **147/147 Briev tests across 22 suites**, 20 legacy fixtures with 38 QEMU AArch64/RV64 target runs, and all Chromium smoke checks. `node docs/implementation/check.cjs --test`, `node --check smoke.cjs`, `node tools/check-format.cjs`, `git diff --check` and `praetor validate --warn` passed.
Evidence — portable label `mem-010-reversible-memory-history`; complete logs remain private outside the checkout.
Blockers — none. This package adds the engine/history API only; no workbench UI was added.
Next — ACA-003 (`packages/memory.md#aca-003`), *Inventory project*.

## ACA-003 · active · 2026-12-19T13:24:40+01:00 · codex

Baseline and plan — `c71c8e9` (MEM-010 complete); plan [aca-003-inventory-project](../plans/2026-12-19-132408-aca-003-inventory-project.md).
Scope — inventory layout/fixture simulation in `src/academy.bv`, `lessons/inventory/`, fifth Academy stage and interactive Inventory lab in `index.rbv`, saved-attempt integration and smoke coverage.
Checks — implementation and focused tests pending; full reviewed-compiler gates pending.
Evidence — portable label `aca-003-inventory-project`; logs remain private outside the checkout.
Blockers — none.
Next — implement `inventoryFixture`, inventory lesson content, fifth stage UI and tests.

## ACA-003 · review · 2026-12-19T13:53:15+01:00 · codex

Baseline and plan — `c71c8e9` (MEM-010 complete); plan [aca-003-inventory-project](../plans/2026-12-19-132408-aca-003-inventory-project.md).
Changed files — `src/academy.bv`, `index.rbv`, `lessons/inventory/`, `tests/academy.bv`, `smoke.cjs`, README, architecture docs, CHANGES and queue/handoff records.
Behavior — added the fifth Academy assignment and `inventoryFixture(layout,index,operation)` using an 8-byte inventory structure, ten-record indexed array, MEM-006 typed load/store, MEM-009 quantity watchpoint and MEM-010 rewind. The Inventory lab supports inspect/restock/sell/set/watched-update/rewind, byte/value readouts, criteria, compact score attempts and useful out-of-range rejection. The fixture verifies 79 unrelated bytes and rejects invalid indices, operations, amounts, underflow and overflow. The compiler-safe split helpers avoid the aggregate-parameter WASM lowering defect and local `fieldAddress` shadowing.
Checks — focused `brievc check src/academy.bv` and `index.rbv`; `tests/academy.bv` 9/9; focused Chromium Academy campaign including the new Inventory stage passed; full reviewed-compiler `make test`, docs check, syntax/format/diff checks and Praetor pending on this review tree.
Evidence — portable label `aca-003-inventory-project`; logs remain private outside the checkout.
Blockers — none.
Next — run the full reviewed-compiler gates, record done, amend the plan and commit.

## ACA-003 · done · 2026-12-19T13:57:28+01:00 · codex

Baseline and plan — `c71c8e9` (MEM-010 complete); plan [aca-003-inventory-project](../plans/2026-12-19-132408-aca-003-inventory-project.md).
Changed files — `src/academy.bv`, `index.rbv`, `lessons/inventory/`, `tests/academy.bv`, `smoke.cjs`, `README.md`, `CHANGES.md`, architecture docs, queue/handoff records and the ACA-003 plan.
Behavior — added the fifth Academy assignment and `inventoryFixture(layout,index,operation)` over an 8-byte structure (`sku` u16 @0, `quantity` u8 @2, padding, `price` u32 @4), ten-record indexed array, MEM-006 typed store, MEM-009 quantity watchpoint and MEM-010 history rewind. The Inventory lab supports inspect, restock/sell/set, watched update, rewind, byte/value readouts, criteria, compact attempt scores and safe out-of-range rejection. Record 7 updates quantity 65 → 67 (example), the watchpoint fires once, rewind restores 65 and 79 unrelated bytes; invalid index/operation/amount, underflow and overflow leave score zero with explanations.
Checks — final review-tree `make test` with reviewed compiler `dce1ec3077ec7c9122ac2afcdb07a54c600687ad6c05fb331ae62784cab6b23e` passed 6/6 format tests, **149/149 Briev tests across 22 suites**, 20 legacy fixtures with 38 QEMU AArch64/RV64 target runs, and all Chromium smoke checks including the Inventory stage. `node docs/implementation/check.cjs --test`, `node --check smoke.cjs`, `node tools/check-format.cjs`, `git diff --check` and `praetor validate --warn` passed.
Evidence — portable label `aca-003-inventory-project`; complete logs remain private outside the checkout.
Blockers — none. The new browser-reachable memory path required splitting aggregate-heavy helpers and avoiding the Briev WASM parameter/IR defects; no compiler change was made in this package.
Next — DEF-001 (`packages/projects.md#def-001`), *Reusable parameterized definitions*.


## DEF-001 · active · 2026-12-19T17:10:39+01:00 · codex

Baseline and plan — `90274a9ca079993dd53c579779a9708e7b0906b4`; plan [def-001-parameterized-definitions](../plans/2026-12-19-171039-def-001-parameterized-definitions.md).
Scope — named parameter signatures, typed positional call arguments, nested inline expansion, per-call label hygiene, project persistence, shared emission/execution projection and Developer definition-library UI.
Checks — focused definitions/edits/emit/execution/flow/project suites and Chromium definitions-lab smoke passed during implementation; full gate pending on the final recorded tree.
Evidence — portable label `def-001-parameterized-definitions`; complete logs remain private outside the checkout.
Blockers — none.
Next — freeze the reviewed tree, run `make test`, documentation, format, Praetor and diff gates, then record done.

## DEF-001 · review · 2026-12-19T18:06:00+01:00 · codex

Baseline and plan — `90274a9ca079993dd53c579779a9708e7b0906b4`; plan [def-001-parameterized-definitions](../plans/2026-12-19-171039-def-001-parameterized-definitions.md).
Changed files — `src/program.bv`, `src/definitions.bv`, `src/flow.bv`, `src/edits.bv`, `src/emit.bv`, `src/execution.bv`, `src/project.bv`, `index.rbv`, `tests/definitions.bv`, `tests/edits.bv`, `tests/emit.bv`, `tests/execution.bv`, `tests/flow.bv`, `tests/project.bv`, `Makefile`, `smoke.cjs`, architecture docs, README, CHANGES and queue/handoff records.
Behavior — definitions carry up to three named `reg`/`imm16` parameters; calls store typed argument tags and exact arity in existing instruction slots; template operands use explicit placeholders. `src/definitions.bv` owns deterministic parameterization, instantiation, static validation and `expandDocument`/`expandDefinition`. Expansion substitutes and forwards arguments, inlines nested definitions, assigns stable `callPath:instructionId` expansion ids and hygienic per-call local label names. Recursion, depth, argument-count and argument-type failures reject before publication. Emission renders signatures/templates portably and hygienic targets; execution runs local label branches inside call blocks; project v1 persists optional `params` and typed call/template operands while keeping legacy fixtures byte-identical. Developer manages multiple definitions with an argument strip.
Checks — focused `brievc test` suites pass for definitions, edits, emit, execution, flow, project and all other existing Briev suites; Chromium smoke passes definitions-lab, 512-instruction persistence, legacy fixtures and all existing UI checks. Final full gate pending.
Evidence — portable label `def-001-parameterized-definitions`; logs remain private outside the checkout.
Blockers — none.
Next — execute the final full gate on this review tree and record completion.


## DEF-001 · done · 2026-12-19T18:20:00+01:00 · codex

Baseline and plan — `90274a9ca079993dd53c579779a9708e7b0906b4`; plan [def-001-parameterized-definitions](../plans/2026-12-19-171039-def-001-parameterized-definitions.md).
Changed files — `src/program.bv`, `src/definitions.bv`, `src/flow.bv`, `src/edits.bv`, `src/emit.bv`, `src/execution.bv`, `src/project.bv`, `index.rbv`, `tests/definitions.bv`, `tests/edits.bv`, `tests/emit.bv`, `tests/execution.bv`, `tests/flow.bv`, `tests/project.bv`, `Makefile`, `smoke.cjs`, architecture docs, README, CHANGES, tests/projects/README and queue/handoff records.
Behavior — `Definition` now carries up to three named `reg`/`imm16` parameters. Calls store typed positional arguments and exact arity in existing operand slots; templates use explicit reg/imm placeholders. `src/definitions.bv` owns deterministic parameterization, instantiation, static model validation, cycle/type rejection and the shared `expandDocument`/`expandDefinition` projection with stable `callPath:instructionId` expansion ids and per-call hygienic local labels. Emission renders signatures, call expressions and hygienic targets; execution runs local label branches inside expanded call blocks; project v1 persists optional `params` plus typed call/template operands while legacy zero-parameter fixtures remain byte-identical. Developer manages multiple definitions with signature and positional-argument inputs and retains `#call`/`#define` access.
Checks — `make build` and `make format-check` passed; all 23 Briev suites passed **161/161 tests** (including new definitions, parameterized extraction/undo, cycle rejection, target label hygiene, execution of parameterized/nested calls and project reload expansion IDs). Chromium smoke passed every phase, including DEF-001 multiple definitions, call arguments, repeated calls, reload persistence and the existing 512-instruction/portrait/legacy/QEMU checks. A full `make test` run hit one external 10 s `brievc bad` compile timeout in smoke while system load averaged ~159; the identical built artifact and unchanged smoke suite then passed rerun in full when load dropped. `node docs/implementation/check.cjs --test`, `node --check smoke.cjs`, Praetor and whitespace checks recorded below.
Evidence — portable label `def-001-parameterized-definitions`; full logs remain private outside the checkout.
Blockers — none. Undoing/flattening a definition that contains local control flow is explicitly rejected as `labeled-definition-unextract`; calls within definitions are inlined and ABI stack frames remain ABI-001.
Next — ABI-001 (`packages/projects.md#abi-001`) or PROJ-001 (`packages/projects.md#proj-001`).

## ABI-001 · active · 2026-12-19T18:29:40+01:00 · codex

Baseline and plan — `f604ac79c365c88fe809c6910d2bee8a7d720640`; [callable functions plan](../plans/2026-12-19-182940-abi-001-callable-functions.md).
Scope — actual nested calls distinct from inline definitions, including argument/result locations, register effects, aligned frames, replay and matching target emission.
Behavior — `src/abi.bv` plans scalar arguments and an optional result for the two tracked lanes. It rejects bad alignment, invalid clobbers, violations of callee preservation and the first clobbered live value. Register alias checks compare storage identities.
Checks — the focused planner suite covers both native profiles, stack alignment, aliasing and callee preservation. The package remains active until model, editor, persistence, execution and native harness gates are complete.
Blockers — the released Briev compiler rejects link-register operands in checked portable stack operations. The isolated upstream change adds a portable name for the AArch64 and RV64 link registers.
Next — integrate the planner into a persisted callable-routine model and the debugger, then verify AssemBLOCK's emitted nested call against the emulator and the browser.

## ABI-001 · review · 2026-12-19T19:52:00+01:00 · codex

Baseline and plan — `f604ac79c365c88fe809c6910d2bee8a7d720640`; [callable functions plan](../plans/2026-12-19-182940-abi-001-callable-functions.md).
Changed files — `src/abi.bv`, `src/definitions.bv`, `src/edits.bv`, `src/emit.bv`, `src/execution.bv`, `src/project.bv`, `src/stack.bv`, `index.rbv`, `smoke.cjs`, `tests/abi.bv`, `tests/edits.bv`, `tests/project.bv`, `tests/projects/README.md`, architecture docs, README, CHANGES and queue/handoff records.
Behavior — callable bodies are distinct from DEF-001 inline definitions. Signatures derive scalar argument/result lanes and clobbers; call planning validates frame/stack alignment, first live clobber and callee preservation; execution enters/leaves 16-byte frames, stages arguments from original lanes and replays deterministically. Portable/target emission uses real `call`/`bl`/`ret`, saves the profile link register and preserves DEF-001 parameterized inline expansion in mixed documents. Project v1 persists callable bodies. Developer exposes callable extraction and the smoke harness exercises nested browser stepping/replay plus native AArch64/RV64 preservation.
Checks — focused ABI, edits, project, execution and emit suites passed; `make build`, format, 24 Briev suites (174/174 tests), Chromium smoke, both QEMU targets, queue self-tests, Praetor and whitespace checks passed on the review tree. Final source-bound evidence pending.
Blockers — none.
Next — run the final verification gate on the frozen commit and record completion.

## ABI-001 · done · 2026-12-19T20:04:40+01:00 · codex

Baseline and plan — `f604ac79c365c88fe809c6910d2bee8a7d720640`; [callable functions plan](../plans/2026-12-19-182940-abi-001-callable-functions.md).
Changed files — `src/abi.bv`, `src/definitions.bv`, `src/edits.bv`, `src/emit.bv`, `src/execution.bv`, `src/project.bv`, `src/stack.bv`, `index.rbv`, `smoke.cjs`, `tests/abi.bv`, `tests/edits.bv`, `tests/project.bv`, `tests/projects/README.md`, architecture docs, README, CHANGES and queue/handoff records.
Behavior — callable routines now have profile argument/result lanes, clobber and callee-preservation planning, 16-byte frames, AArch64 `x30` / RV64 `ra` link preservation, argument staging, browser nested call stepping/replay, v1 project persistence, portable/target real-call emission and mixed inline/callable target expansion. Emission rejects inline/callable cross-kind calls, and the planner reports misaligned frames/calls and the first live clobbered value.
Checks — `make build` and `make format-check` passed; all 24 Briev suites passed **174/174 tests**; Chromium smoke passed ABI-001 extraction, imported nested execution, step/back/reload and all existing portrait/legacy phases; AArch64/RV64 QEMU nested calls returned 13 with restored SP and preserved callee-saved registers. The first full run hit an unchanged legacy 10 s compiler timeout under host load ~172; the identical suite passed in full when load dropped. `node docs/implementation/check.cjs --test`, `node --check smoke.cjs`, `praetor validate --warn`, compiler freshness (`70130f0b...`) and `git diff --check` passed.
Evidence — portable label `abi-001-callable-functions`; final logs remain private outside the checkout.
Blockers — none.
Next — PROJ-001 (`packages/projects.md#proj-001`), *Multi-file projects*.

## PROJ-001 · done · 2026-12-19T23:18:38+01:00 · codex

Baseline and plan — `56ac228b3d0d9063bee27393d186d42f8ee7b2c0`; plan [proj-001-multi-file-projects](../plans/2026-12-19-202113-proj-001-multi-file-projects.md); Briev compiler `08e9211b6394d947cdc6b77541d7d1b0abfa22e4` (scratch release `brievc` SHA-256 `cf2121299b5cd55a6f0675b5425f528d421a63c21e2f4e4df7427428e081402b`).
Changed files — `Makefile`, `README.md`, `CHANGES.md`, `ISSUES.md`, `index.rbv`, `smoke.cjs`, `src/modules.bv`, `src/project.bv`, `src/storage.bv`, `tests/modules.bv`, `tests/project.bv`, `tests/storage.bv`, `tests/projects/README.md`, architecture docs, queue/handoff records and the PROJ-001 plan.
Behavior — added optional relative module paths and explicit import aliases, deterministic dependency-first resolution with independent ties in `manifest.files` order, qualified-name projections, derived build manifests, cross-module call import enforcement, cycle/collision/traversal diagnostics, module-preserving storage, and a portrait-safe Developer project tree with module selection, live body counts, navigation and validated rename. Execution resets when Academy restores the project entry; in-session ownership records preserve redone bodies across module switches while live counts and entry selection follow the authoritative Document. Legacy single-module fixtures remain byte-identical.
Checks — `make test` passed on the final tree: build, 6/6 format tests over 50 files, all 25 Briev suites (**186/186 tests**), Chromium smoke including PROJ-001 import/navigation/rename/reload/rejection, Academy execution reset and cross-module undo/redo ownership, 20 legacy fixtures with 38 QEMU AArch64/RV64 target runs, and portrait/editor checks. A focused PROJ-001 browser run also passed. `node docs/implementation/check.cjs --test`, `node --check smoke.cjs`, `praetor validate --warn` and `git diff --check` passed.
Evidence — portable label `proj-001-multi-file-projects`; complete logs remain private outside the checkout.
Blockers — none. Recorded Briev GAP-2026-12-19-04 in `ISSUES.md`: nested struct-field list `foreach` panics during RBV transaction lowering, so transaction loops bind typed locals or use indexed ranges. No upstream issue was filed.
Next — SRC-002 (`packages/projects.md#src-002`), *Lossless import experiment*.

## SRC-002 · done · 2026-12-20T08:24:23+01:00 · codex

Baseline and plan — `69d4751652761a06ad1c2425a7d37c44749f860d`; plan [src-002-lossless-import-experiment](../plans/2026-12-20-080633-src-002-lossless-import-experiment.md); Briev compiler `08e9211b6394d947cdc6b77541d7d1b0abfa22e4` (scratch release `brievc` SHA-256 `cf2121299b5cd55a6f0675b5425f528d421a63c21e2f4e4df7427428e081402b`).
Changed files — `src/import.bv`, `tests/roundtrip/import.bv`, `tests/roundtrip/README.md`, `Makefile`, `README.md`, `CHANGES.md`, `docs/decisions/2026-12-20-src-002-source-first-adoption.md`, `docs/architecture/source-generation.md`, `docs/architecture/project-format.md`, queue/handoff records and the SRC-002 plan.
Behavior — added an experimental lossless `.bad` import boundary that retains original bytes, assigns ordered half-open ranges for indentation, body and line endings, and classifies headers, labels, instructions, declared calls, definitions, comments and site rows while marking macro, raw and unknown bodies opaque with diagnostics and simulation disabled. `patch(originalBytes, expectedDigest, ownedRanges, edits)` validates unique sorted non-overlapping ranges and exact expected bytes, composes untouched slices verbatim, returns deterministic content digests, and refuses stale external bytes with both current and tentative candidate copies. Candidate rebuilds use only source bytes, ranges, edits and digest—no editor layout state. No project-store or `index.rbv` behavior changed.
Decision — [SRC-002 adoption decision](../decisions/2026-12-20-src-002-source-first-adoption.md): defer source-first storage; structured `.assemblock` v1 JSON remains authoritative. Opaque macro/raw/unknown semantics, a noncryptographic freshness fingerprint and conservative digest-mismatch rejection do not yet support a production semantic rebuild or merge workflow.
Checks — `brievc check src/import.bv`; focused `tests/roundtrip/import.bv` 11/11; full `make test` passed with format tests 6/6 over 52 files, all 26 Briev suites (**197/197 tests**), Chromium smoke and 20 legacy fixtures with 38 QEMU AArch64/RV64 target runs. `node docs/implementation/check.cjs --test`, `node --check smoke.cjs`, `praetor validate --warn` and `git diff --check` passed.
Evidence — portable label `src-002-lossless-import-experiment`; complete logs remain private outside the checkout.
Blockers — none for the experiment; adoption remains deferred pending semantic rebuild, cryptographic digest and merge UX.
Next — LIB-001 (`packages/projects.md#lib-001`), *Inspectable library interface*.

## LIB-001 · review · 2026-12-20T10:12:00+01:00 · codex

Baseline and plan — `2e61c44333cf32a1be6e6fd54d94495ec2374c71`; [inspectable library interface plan](../plans/2026-12-20-085735-lib-001-inspectable-library-interface.md); Briev compiler `08e9211b6394d947cdc6b77541d7d1b0abfa22e4` (scratch release `brievc` SHA-256 `cf2121299b5cd55a6f0675b5425f528d421a63c21e2f4e4df7427428e081402b`).
Changed files — `lib/library_model.bv`, `lib/memory.bv`, `lib/math.bv`, `lib/pixel.bv`, `src/library.bv`, `tests/library.bv`, `Makefile`, `index.rbv`, `smoke.cjs`, `README.md`, `CHANGES.md`, `docs/architecture/library-model.md`, queue/handoff records and the LIB-001 plan.
Behavior — added an immutable catalog of six versioned semantic packages (`memory.fill`, `memory.move`, `memory.search`, `math.saturating-add8`, `math.saturating-sub8`, `pixel.blend`) with reference and optimized strategies, explicit signatures/effects/dependencies/fixtures and inspectable Briev source. `resolveBlock(packageId, version, profile)` validates package/version/profile, metadata, target implementation/profile pairs, dependency presence/versions/cycles and fixture-backed target availability. The Developer panel lists packages, selects track-gated profiles, exposes source/metadata and effects, binds or replaces a compatible call target in project-local storage, traces calls to source, reruns fixtures and shows diagnostic rejections without mutation. Fixture verification checks reference/optimized outputs and input-state immutability on success and fault paths; source strings match the executed routines and include their helpers. Bindings stay at one record per definition, decode deduplicates, and forks/projects isolate namespaces. Legacy `.assemblock` v1 JSON is unchanged.
Checks — focused `brievc check` on changed modules, `brievc test tests/library.bv` **17/17**, build and full Chromium smoke passed (including LIB-001 inspection, binding, trace, fixtures, persistence, fork isolation, 320/390 px geometry, legacy fixtures and QEMU targets). Final full `make test` and closing docs/Praetor/diff gates pending on this review tree.
Evidence — portable label `lib-001-inspectable-library-interface`; complete logs remain private outside the checkout.
Blockers — none.
Next — run final `make test`, record completion and commit.

## LIB-001 · done · 2026-12-20T10:30:00+01:00 · codex

Baseline and plan — `2e61c44333cf32a1be6e6fd54d94495ec2374c71`; [inspectable library interface plan](../plans/2026-12-20-085735-lib-001-inspectable-library-interface.md); Briev compiler `08e9211b6394d947cdc6b77541d7d1b0abfa22e4` (scratch release `brievc` SHA-256 `cf2121299b5cd55a6f0675b5425f528d421a63c21e2f4e4df7427428e081402b`).
Changed files — `lib/library_model.bv`, `lib/memory.bv`, `lib/math.bv`, `lib/pixel.bv`, `src/library.bv`, `tests/library.bv`, `Makefile`, `index.rbv`, `smoke.cjs`, `README.md`, `CHANGES.md`, `docs/architecture/library-model.md`, queue/handoff records and the LIB-001 plan.
Behavior — added an immutable catalog of six versioned semantic packages (`memory.fill`, `memory.move`, `memory.search`, `math.saturating-add8`, `math.saturating-sub8`, `pixel.blend`) with reference and optimized Briev routines, inspectable source matching the executed routines and helpers, explicit signatures/effects/dependencies/fixtures and target metadata. `resolveBlock(packageId, version, profile)` validates package/version/profile, signature/effect/implementation metadata, target implementation/profile pairs, dependency presence/versions/cycles and fixture-backed target availability. The Developer panel lists packages, selects profile targets, displays source/metadata/effects, binds or replaces compatible call targets in project-local storage, traces calls to source, reruns fixtures and reports rejection diagnostics without mutation. Profile 0 is always available; AArch64/RV64 profile buttons follow the existing hidden-architecture track rule. Fixture verification checks reference-vs-optimized outputs and input-state immutability on success and fault paths; dispatch fails closed; bindings decode with one record per definition and isolate by project/fork. The 64-byte fill fixture, malformed-metadata negatives and effect-summary memory prefix are covered. Legacy `.assemblock` v1 JSON remains byte-identical.
Checks — final `make test` passed on the recorded tree: build, format tests 6/6 over 58 files, all 27 Briev suites (**214/214 tests**), Chromium smoke including LIB-001 inspection/binding/trace/fixtures/persistence/fork isolation/320 and 390 px geometry, 20 legacy fixtures with 38 QEMU AArch64/RV64 target runs, and final portrait/legacy checks. `node docs/implementation/check.cjs --test`, `node --check smoke.cjs`, `praetor validate --warn` and `git diff --check` passed after recording completion.
Evidence — portable label `lib-001-inspectable-library-interface`; complete logs remain private outside the checkout.
Blockers — none.
Next — SYS-001 (`packages/projects.md#sys-001`), *Local isolated worker boundary*.

## SYS-001 · active · 2026-12-20T10:46:32+01:00 · codex

Baseline and plan — `2bce3fc6a034e696a7147b893a422ef3cb79afe2`; [local isolated worker plan](../plans/2026-12-20-104632-sys-001-local-isolated-worker.md).
Scope — v1 runner request/policy/cancellation contract in `src/runner.bv`; Bubblewrap-backed fixed-profile host worker in `tools/isolated-worker.cjs`; pure protocol and real isolation tests under `tests/isolation/`; Makefile/docs/queue integration.
Checks — implementation and focused isolation tests pending; full gate pending on the final tree.
Evidence — `tests/isolation/` and private logs; real isolation requires the installed unprivileged Bubblewrap mechanism.
Blockers — none.
Next — implement the Briev protocol contract and real host worker, then run the harmless fixture and negative-limit tests.

## SYS-001 · review · 2026-12-20T11:07:47+01:00 · codex

Baseline and plan — `2bce3fc6a034e696a7147b893a422ef3cb79afe2`; [local isolated worker plan](../plans/2026-12-20-104632-sys-001-local-isolated-worker.md); Briev compiler `08e9211b6394d947cdc6b77541d7d1b0abfa22e4` (scratch release `brievc`).
Changed files — `src/runner.bv`, `tools/isolated-worker.cjs`, `tests/isolation/runner.bv`, `tests/isolation/host.test.cjs`, `tests/isolation/README.md`, `Makefile`, `README.md`, `CHANGES.md`, `docs/architecture/isolation.md`, `docs/architecture/execution-model.md`, queue/handoff records and the SYS-001 plan.
Behavior — added the strict v1 local runner request protocol and policy/handle/cleanup contract in Briev, nine fixed trusted profile metadata entries, and a host worker backed by Bubblewrap namespaces plus `prlimit`. `submit` validates closed request/policy objects, clears ambient environment, rejects unavailable isolation/unknown or disallowed profiles/insecure policy/limit overflows before staging, and returns a bounded handle. The host uses read-only `/usr`, disposable `/work` staging, no host home/checkout, no external network, CPU/address-space/file-size/open-file rlimits, incremental combined output capture with a hard cap, wall timeout, process-group cancellation and mandatory staging cleanup. A harmless fixed probe fixture verifies no parent secret, no home/host temp access, blocked network and loopback-only interfaces, applied limits, read-only `/usr`, captured stdout/stderr and isolated staging; real tests cover output flood, timeout, cancellation and all denial paths. Browser code still does not invoke native execution; SYS-002 will consume this boundary.
Checks — focused `brievc check src/runner.bv`, `tests/isolation/runner.bv` **7/7**, real host `node --test tests/isolation/host.test.cjs` **8/8**, `node --check tools/isolated-worker.cjs`, format and docs checks passed on the review tree. Full `make test` pending.
Evidence — `tests/isolation/` and private logs; real isolation requires Linux with unprivileged Bubblewrap and util-linux `prlimit`.
Blockers — none.
Next — run final `make test` and closing gates, then record done and commit.

## SYS-001 · done · 2026-12-20T11:19:49+01:00 · codex

Baseline and plan — `2bce3fc6a034e696a7147b893a422ef3cb79afe2`; [local isolated worker plan](../plans/2026-12-20-104632-sys-001-local-isolated-worker.md); Briev compiler `08e9211b6394d947cdc6b77541d7d1b0abfa22e4` (scratch release `brievc` SHA-256 `cf2121299b5cd55a6f0675b5425f528d421a63c21e2f4e4df7427428e081402b`).
Changed files — `src/runner.bv`, `tools/isolated-worker.cjs`, `tests/isolation/runner.bv`, `tests/isolation/host.test.cjs`, `tests/isolation/README.md`, `Makefile`, `README.md`, `CHANGES.md`, `docs/architecture/isolation.md`, `docs/architecture/execution-model.md`, queue/handoff records and the SYS-001 plan.
Behavior — added the strict v1 local runner request protocol and policy/handle/cleanup contract in Briev, nine fixed trusted profile metadata entries, and a host worker backed by Bubblewrap namespaces plus `prlimit`. `submit` validates closed request/policy objects, rejects unavailable isolation, unknown/disallowed profiles, insecure policy (network or ambient environment), invalid/over-limit bounds and staging failures before creating staging or spawning. The host uses read-only `/usr`, disposable `/work` staging, no host home/checkout, no external network, cleared fixed environment, CPU/address-space/file-size/open-file rlimits, combined bounded stdout/stderr capture, wall timeout, process-group cancellation and mandatory staging cleanup. A harmless fixed probe verifies no parent secret, no home or host temp access, blocked network and loopback-only interfaces, applied limits, read-only `/usr`, captured stderr/stdout and isolated staging; real tests cover output flood, timeout, cancellation, repeated cancel, all denial paths and cleanup. Browser code still does not invoke native execution; SYS-002 consumes this boundary.
Checks — final `make test` passed on the recorded tree: build, format tests 6/6 over 62 files, **28 Briev suites with 221/221 tests** (including `tests/isolation/runner.bv` **7/7**), **8/8 real host isolation tests** (`tests/isolation/host.test.cjs`), Chromium smoke, and 20 legacy fixtures with 38 QEMU AArch64/RV64 target runs. `node docs/implementation/check.cjs --test`, `node --check tools/isolated-worker.cjs`, `node --check tests/isolation/host.test.cjs`, `node --check smoke.cjs`, `praetor validate --warn` and `git diff --check` passed after recording completion.
Evidence — `tests/isolation/` and private logs; real isolation requires Linux with unprivileged Bubblewrap and util-linux `prlimit`.
Blockers — none.
Next — SYS-002 (`packages/projects.md#sys-002`), *Compile and compare two targets*.

## SYS-002 · active · 2026-12-20T11:42:04+01:00 · codex

Baseline and plan — `ce041b1`; [compile and compare plan](../plans/2026-12-20-114204-sys-002-compile-compare.md).
Scope — Developer export and local worker comparison for exact .bad bytes, with separated native build stages and source-map provenance.
Checks — focused and full checks pending.
Evidence — local runner and integration suites, with full logs retained privately.
Blockers — none.
Next — implement the isolated toolchain, portable export and acceptance fixtures.

## SYS-002 · review · 2026-12-20T11:51:15+01:00 · codex

Baseline and plan — `ce041b1`; [compile and compare plan](../plans/2026-12-20-114204-sys-002-compile-compare.md).
Behavior — Developer exports identical .bad bytes with source spans and revision. The isolated local runner lowers, links, disassembles and executes both profiles with separate artifacts and provenance. Fixed harnesses observe full-width r0/r1, stack restoration and two saved-register canaries.
Checks — focused runs matched signed SEXTH and both ADD variants across AArch64 and RV64. Chromium confirmed source-map bytes and invalidation on document edit. Full repository gate pending.
Evidence — `tests/isolation/native.test.cjs` and private logs under the SYS-002 evidence label.
Blockers — none.
Next — final validation and commit.

## SYS-002 · done · 2026-12-20T12:07:38+01:00 · codex

Baseline and plan — `ce041b1`; [compile and compare plan](../plans/2026-12-20-114204-sys-002-compile-compare.md).
Behavior — Local target comparison exports source and portable byte spans, compiles the exact export, and records separate compilation, linking, disassembly, execution and map provenance. The native runner gates declared-effect success on complete harness records and current export identity.
Checks — `make test` passed 28 Briev suites with 221 tests, 16 Node isolation and native tests, formatting and Chromium smoke including 20 legacy fixtures with 38 QEMU runs. Earlier runs recorded wall and browser timeouts under host contention. The unchanged native retry and full suite passed.
Evidence — SYS-002 full build and test logs are retained outside the checkout. Final docs and shared checks run against the committed tree.
Blockers — none.
Next — SYS-002 unblocks ACA-004, NATIVE-001 and BOOT-001.

## ACA-004 · active · 2026-12-20T12:10:34+01:00 · codex

Baseline and plan — `cb955d5`; [ticket economy plan](../plans/2026-12-20-121034-aca-004-ticket-economy.md).
Scope — immutable economy library and Academy booth, reproducible native wallet fixtures, saved attempts.
Checks — pending.
Evidence — repository suites and private execution logs.
Blockers — none.
Next — implement the ledger, replay and native lesson surfaces.

## ACA-004 · review · 2026-12-20T12:21:55+01:00 · codex

Baseline and plan — `cb955d5`; [ticket economy plan](../plans/2026-12-20-121034-aca-004-ticket-economy.md).
Behavior — Academy unlocks the booth after Inventory. A typed ledger event moves the guest debit, booth credit and receipt together. A duplicate is rejected before affordability, and rewind restores the previous balances and event set. Saved attempts replay their criteria. Two deterministic wallet leaf exports exercise both compare-and-subtract branches.
Checks — ticket suite 5/5, Academy suite 9/9, browser sale/refusal/replay and format/queue/Praetor checks passed. Full gate running with browser export and both target runs.
Evidence — private ACA-004 logs and source-bound checks. DeepSeek provided two tool-free design briefs through OpenCode Go.
Blockers — none.
Next — close the package after the full gate.

## ACA-004 · done · 2026-12-20T12:46:16+01:00 · codex

Baseline and plan — `cb955d5`; [ticket economy plan](../plans/2026-12-20-121034-aca-004-ticket-economy.md).
Behavior — Academy ticket booth, immutable economy ledger, rewind and saved attempts, and two reproducible SYS-002 wallet guard exports.
Checks — `make test` built the browser app and passed all 226 Briev and 16 isolation tests. New accordions exposed broad browser test selectors. After scoping those selectors, the complete standalone Chromium smoke gate passed, including 20 legacy fixtures with 38 QEMU runs and both wallet exports on both targets. An earlier isolated probe timed out under host load; the unchanged focused repeat passed.
Evidence — private ACA-004 logs and source-bound checks. DeepSeek brief results informed the design, with independent integration and verification.
Blockers — none.
Next — VM-001 remains the first eligible queued package.

## VM-001 · active · 2026-12-20T13:12:54+01:00 · codex

Baseline and plan — `c2dc795`; [hosted machine plan](../plans/2026-12-20-131254-vm-001-hosted-machine.md).
Scope — pure hosted-machine profile, device capability discovery, bounded framebuffer and deterministic input/tick/seed state.
Checks — pending.
Evidence — repository suites and private execution logs.
Blockers — none.
Next — implement the manifest and verify the two-tick replay fixture.

## VM-001 · review · 2026-12-20T13:16:46+01:00 · codex

Baseline and plan — `c2dc795`; [hosted machine plan](../plans/2026-12-20-131254-vm-001-hosted-machine.md).
Behavior — pure capability discovery, private sparse RGBA plane, bounded tick/input state and seeded stream with explicit missing and unimplemented services.
Checks — six focused Briev cases passed. Full gate pending.
Evidence — machine fixture and private logs. Two DeepSeek briefs informed bounds and replay semantics through OpenCode Go.
Blockers — none.
Next — final validation and commit.

## VM-001 · done · 2026-12-20T13:26:20+01:00 · codex

Baseline and plan — `c2dc795`; [hosted machine plan](../plans/2026-12-20-131254-vm-001-hosted-machine.md).
Behavior — typed hosted-machine v1 profile, R/G/B/A framebuffer with stride, strict recorded input order and cursor, virtual ticks, seeded simulation stream and explicit missing/unavailable device outcomes.
Checks — full `make test` passed, with 232 Briev tests across 30 suites, 16 isolation tests and complete Chromium/QEMU smoke. Format, queue, Praetor and source-bound checks passed.
Evidence — private VM-001 logs and six focused fixtures. Two DeepSeek briefs informed design; results were verified independently.
Blockers — none.
Next — GFX-001 and INPUT-001 are now independently eligible and together unlock ACA-005. TIME-001 is also eligible.

## GFX-001 · active · 2026-12-20T13:49:53+01:00 · codex

Baseline and plan — `be9d0ac`; [pixel workbench plan](../plans/2026-12-20-134953-gfx-001-input-001-pixel-workbench.md).
Scope — framebuffer drawing and normalized input on the VM-001 profile, with a shared Developer workbench.
Checks — pending.
Evidence — repository suites and private execution logs.
Blockers — none.
Next — implement and integrate the shared fixture.

## INPUT-001 · active · 2026-12-20T13:49:53+01:00 · codex

Baseline and plan — `be9d0ac`; [pixel workbench plan](../plans/2026-12-20-134953-gfx-001-input-001-pixel-workbench.md).
Scope — framebuffer drawing and normalized input on the VM-001 profile, with a shared Developer workbench.
Checks — pending.
Evidence — repository suites and private execution logs.
Blockers — none.
Next — implement and integrate the shared fixture.

## GFX-001 · review · 2026-12-20T14:00:20+01:00 · codex

Baseline and plan — `be9d0ac`; [pixel workbench plan](../plans/2026-12-20-134953-gfx-001-input-001-pixel-workbench.md).
Behavior — bounded RGBA drawing and deterministic normalized input libraries, plus a fixed Developer framebuffer workbench.
Checks — six focused Briev cases passed. A standalone Briev browser build decoded exact display pixels. Full gate running.
Evidence — private pixel workbench logs. DeepSeek reviewed palette/alpha and focus/viewport behavior in two bounded OpenCode Go briefs.
Blockers — full hosted state is kept out of the RBV view pending compiler aggregate-result fixes.
Next — close the package after the full project gate.

## INPUT-001 · review · 2026-12-20T14:00:20+01:00 · codex

Baseline and plan — `be9d0ac`; [pixel workbench plan](../plans/2026-12-20-134953-gfx-001-input-001-pixel-workbench.md).
Behavior — bounded RGBA drawing and deterministic normalized input libraries, plus a fixed Developer framebuffer workbench.
Checks — six focused Briev cases passed. A standalone Briev browser build decoded exact display pixels. Full gate running.
Evidence — private pixel workbench logs. DeepSeek reviewed palette/alpha and focus/viewport behavior in two bounded OpenCode Go briefs.
Blockers — full hosted state is kept out of the RBV view pending compiler aggregate-result fixes.
Next — close the package after the full project gate.

## GFX-001 · done · 2026-12-20T14:10:02+01:00 · codex

Baseline and plan — `be9d0ac`; [pixel workbench plan](../plans/2026-12-20-134953-gfx-001-input-001-pixel-workbench.md).
Behavior — bounded RGBA drawing and deterministic input libraries, with a Developer demo that shows pixel bytes and replays tile selections after resize.
Checks — full `make test` passed 238 Briev and 16 isolation tests, complete Chromium smoke with decoded display bytes and keyboard/touch parity, and 20 legacy fixtures with 38 QEMU runs.
Evidence — private pixel workbench logs and six focused fixtures; source-bound review records the Briev Wasm boundary.
Blockers — none for this package. The browser uses a fixed Briev view model due to hosted aggregate-result lowering.
Next — ACA-005 is eligible.

## INPUT-001 · done · 2026-12-20T14:10:02+01:00 · codex

Baseline and plan — `be9d0ac`; [pixel workbench plan](../plans/2026-12-20-134953-gfx-001-input-001-pixel-workbench.md).
Behavior — bounded RGBA drawing and deterministic input libraries, with a Developer demo that shows pixel bytes and replays tile selections after resize.
Checks — full `make test` passed 238 Briev and 16 isolation tests, complete Chromium smoke with decoded display bytes and keyboard/touch parity, and 20 legacy fixtures with 38 QEMU runs.
Evidence — private pixel workbench logs and six focused fixtures; source-bound review records the Briev Wasm boundary.
Blockers — none for this package. The browser uses a fixed Briev view model due to hosted aggregate-result lowering.
Next — ACA-005 is eligible.

## ACA-005 · active · 2026-12-20T14:11:35+01:00 · codex

Baseline and plan — `9e12e41`; [pixel editor plan](../plans/2026-12-20-141135-aca-005-pixel-editor.md).
Scope — compiler gap documentation and Academy Pixel Editor with exact pixel evaluation and replay.
Checks — pending.
Evidence — repository suites and private execution logs.
Blockers — none.
Next — implement the lesson on the established pixel view model.

## ACA-005 · review · 2026-12-20T14:15:05+01:00 · codex

Baseline and plan — `9e12e41`; [pixel editor plan](../plans/2026-12-20-141135-aca-005-pixel-editor.md).
Behavior — exact teal runway stencil with palette, byte inspection, replay and saved commands. Logged three prior Briev Wasm/view findings with closing regressions.
Checks — three focused lesson tests passed. Full browser and project gate running.
Evidence — private ACA-005 logs and the reproductions described in ISSUES.md.
Blockers — none.
Next — close the package after the full project gate.

## ACA-005 · done · 2026-12-20T14:32:01+01:00 · codex

Baseline and plan — `9e12e41`; [pixel editor plan](../plans/2026-12-20-141135-aca-005-pixel-editor.md).
Behavior — Academy paints and inspects a deterministic runway image, rejects invalid coordinates, and saves replayable palette/tile commands. Three Briev compiler/view observations are now recorded in ISSUES.md.
Checks — full build, 241 Briev tests and 16 isolation tests passed. The full Chromium/QEMU smoke gate passed after scoping a Developer tile test selector to that workbench.
Evidence — private ACA-005 test logs and source-bound checks.
Blockers — none.
Next — TIME-001 fixed-tick scheduler.

## TIME-001 · active · 2026-12-20T14:46:31+01:00 · codex

Baseline and plan — `9447a90`; [scheduler, audio and Arcade plan](../plans/2026-12-20-144631-fixed-tick-audio-arcade.md).
Scope — fixed-tick clock and dependent Arcade components.
Checks — pending.
Evidence — repository suites and private execution logs.
Blockers — none.
Next — implement and verify the integer clock.

## TIME-001 · done · 2026-12-20T15:07:48+01:00 · codex

Baseline and plan — `9447a90`; [scheduler, audio and Arcade plan](../plans/2026-12-20-144631-fixed-tick-audio-arcade.md).
Behavior — bounded integer clock, tick-indexed PCM and Academy Grid Catch with pause, save and replay. Live buttons advance one tick and the catch emits an optional WAV resource. Native playback remains user-controlled.
Checks — full build, 245 Briev tests and 16 isolation tests passed. A first smoke pass timed out in the existing stack lab. The unchanged standalone Chromium/QEMU repeat passed completely, including the Arcade stage, 20 legacy fixtures and 38 QEMU runs.
Evidence — private Arcade logs and source-bound checks; three OpenCode Go DeepSeek design briefs, verified independently.
Blockers — none.
Next — MATH-001, Numerical library.

## AUDIO-001 · done · 2026-12-20T15:07:48+01:00 · codex

Baseline and plan — `9447a90`; [scheduler, audio and Arcade plan](../plans/2026-12-20-144631-fixed-tick-audio-arcade.md).
Behavior — bounded integer clock, tick-indexed PCM and Academy Grid Catch with pause, save and replay. Live buttons advance one tick and the catch emits an optional WAV resource. Native playback remains user-controlled.
Checks — full build, 245 Briev tests and 16 isolation tests passed. A first smoke pass timed out in the existing stack lab. The unchanged standalone Chromium/QEMU repeat passed completely, including the Arcade stage, 20 legacy fixtures and 38 QEMU runs.
Evidence — private Arcade logs and source-bound checks; three OpenCode Go DeepSeek design briefs, verified independently.
Blockers — none.
Next — MATH-001, Numerical library.

## ACA-006 · done · 2026-12-20T15:07:48+01:00 · codex

Baseline and plan — `9447a90`; [scheduler, audio and Arcade plan](../plans/2026-12-20-144631-fixed-tick-audio-arcade.md).
Behavior — bounded integer clock, tick-indexed PCM and Academy Grid Catch with pause, save and replay. Live buttons advance one tick and the catch emits an optional WAV resource. Native playback remains user-controlled.
Checks — full build, 245 Briev tests and 16 isolation tests passed. A first smoke pass timed out in the existing stack lab. The unchanged standalone Chromium/QEMU repeat passed completely, including the Arcade stage, 20 legacy fixtures and 38 QEMU runs.
Evidence — private Arcade logs and source-bound checks; three OpenCode Go DeepSeek design briefs, verified independently.
Blockers — none.
Next — MATH-001, Numerical library.

## MATH-001 · active · 2026-12-20T15:17:19+01:00 · codex

Baseline and plan — `73b2f44`; [fixed point, isometric scene and world editor plan](../plans/2026-12-20-151719-fixed-point-isometric-world-editor.md).
Scope — fixed-point arithmetic and the dependent world packages.
Checks — pending.
Evidence — repository suites and private execution logs.
Blockers — none.
Next — implement independent component contracts, then integrate them in dependency order.

## MATH-001 · done · 2026-12-20T15:36:15+01:00 · codex

Baseline and plan — `73b2f44`; [fixed point, isometric scene and world editor plan](../plans/2026-12-20-151719-fixed-point-isometric-world-editor.md).
Behavior — bounded signed fixed-point contract, integer isometric projection/picking, and Academy path/ride construction with credits, stable IDs, camera and saved replay.
Checks — full `make test` passed 248 Briev tests across 35 suites, 16 isolation tests and Chromium/QEMU smoke including the World Editor.
Evidence — private world-editor logs and source-bound checks. Isometric and construction DeepSeek briefs returned. Numerical brief timed out and was resolved using local verification.
Blockers — none.
Next — POOL-001, Simulation collections.

## WORLD-001 · done · 2026-12-20T15:36:15+01:00 · codex

Baseline and plan — `73b2f44`; [fixed point, isometric scene and world editor plan](../plans/2026-12-20-151719-fixed-point-isometric-world-editor.md).
Behavior — bounded signed fixed-point contract, integer isometric projection/picking, and Academy path/ride construction with credits, stable IDs, camera and saved replay.
Checks — full `make test` passed 248 Briev tests across 35 suites, 16 isolation tests and Chromium/QEMU smoke including the World Editor.
Evidence — private world-editor logs and source-bound checks. Isometric and construction DeepSeek briefs returned. Numerical brief timed out and was resolved using local verification.
Blockers — none.
Next — POOL-001, Simulation collections.

## ACA-007 · done · 2026-12-20T15:36:15+01:00 · codex

Baseline and plan — `73b2f44`; [fixed point, isometric scene and world editor plan](../plans/2026-12-20-151719-fixed-point-isometric-world-editor.md).
Behavior — bounded signed fixed-point contract, integer isometric projection/picking, and Academy path/ride construction with credits, stable IDs, camera and saved replay.
Checks — full `make test` passed 248 Briev tests across 35 suites, 16 isolation tests and Chromium/QEMU smoke including the World Editor.
Evidence — private world-editor logs and source-bound checks. Isometric and construction DeepSeek briefs returned. Numerical brief timed out and was resolved using local verification.
Blockers — none.
Next — POOL-001, Simulation collections.

## POOL-001 · active · 2026-12-20T15:44:09+01:00 · codex

Baseline and plan — `ebbd911`; [parallel frontier plan](../plans/2026-12-20-154409-parallel-frontier.md).
Scope — independent frontier package implementation and focused verification.
Checks — pending.
Evidence — repository suites and private execution logs.
Blockers — none.
Next — implement the package contract and verify its acceptance fixture.

## ASSET-001 · active · 2026-12-20T15:44:09+01:00 · codex

Baseline and plan — `ebbd911`; [parallel frontier plan](../plans/2026-12-20-154409-parallel-frontier.md).
Scope — independent frontier package implementation and focused verification.
Checks — pending.
Evidence — repository suites and private execution logs.
Blockers — none.
Next — implement the package contract and verify its acceptance fixture.

## NATIVE-001 · active · 2026-12-20T15:44:09+01:00 · codex

Baseline and plan — `ebbd911`; [parallel frontier plan](../plans/2026-12-20-154409-parallel-frontier.md).
Scope — independent frontier package implementation and focused verification.
Checks — pending.
Evidence — repository suites and private execution logs.
Blockers — none.
Next — implement the package contract and verify its acceptance fixture.

## BOOT-001 · active · 2026-12-20T15:44:09+01:00 · codex

Baseline and plan — `ebbd911`; [parallel frontier plan](../plans/2026-12-20-154409-parallel-frontier.md).
Scope — independent frontier package implementation and focused verification.
Checks — pending.
Evidence — repository suites and private execution logs.
Blockers — none.
Next — implement the package contract and verify its acceptance fixture.

## POOL-001 · done · 2026-12-20T16:00:01+01:00 · codex

Baseline and plan — `ebbd911`; [parallel frontier plan](../plans/2026-12-20-154409-parallel-frontier.md).
Behavior — Bounded arena, stale-handle rejection, FIFO and sparse spatial index. Record and field-array offsets cover 10,000 records and a 120,000-byte payload.
Checks — Three focused tests.
Evidence — focused suites under `tests/` and private frontier logs.
Blockers — None.
Next — Extend via the crowd workloads.

## CROWD-001 · done · 2026-12-20T16:00:01+01:00 · codex

Baseline and plan — `ebbd911`; [parallel frontier plan](../plans/2026-12-20-154409-parallel-frontier.md).
Behavior — Bounded routing and round-robin guest movement, FIFO ride queue, capacity and deterministic replay.
Checks — Two focused tests cover closure, repair, bounded walking and duplicate tick refusal.
Evidence — focused suites under `tests/` and private frontier logs.
Blockers — None.
Next — Connect the Academy inspection to debugger events.

## ACA-008 · review · 2026-12-20T16:00:01+01:00 · codex

Baseline and plan — `ebbd911`; [parallel frontier plan](../plans/2026-12-20-154409-parallel-frontier.md).
Behavior — Playable crowd repair lesson with position inspection, capacity replay and saved attempts.
Checks — Portrait Chromium covers disconnected route, successful repair, replay and reopening.
Evidence — focused suites under `tests/` and private frontier logs.
Blockers — Position readout is a fixture observation. Breakpoint and memory-watch integration is still open.
Next — Wire the lesson to committed watchpoint events.

## ASSET-001 · done · 2026-12-20T16:00:01+01:00 · codex

Baseline and plan — `ebbd911`; [parallel frontier plan](../plans/2026-12-20-154409-parallel-frontier.md).
Behavior — Native project-owned RGBA and PCM importer, bounded reads, relative manifest identity and SHA-256.
Checks — Five Briev tests and compiled clean-copy test.
Evidence — focused suites under `tests/` and private frontier logs.
Blockers — None for the native pipeline. A browser file picker is separate.
Next — Use assets in the park build.

## WORLD-002 · review · 2026-12-20T16:00:01+01:00 · codex

Baseline and plan — `ebbd911`; [parallel frontier plan](../plans/2026-12-20-154409-parallel-frontier.md).
Behavior — Bounded v1 teaching archive restores construction, crowd clock, seed and referenced assets through replay.
Checks — Two Briev tests compare the next tick and exercise corruption, future schema and missing assets.
Evidence — focused suites under `tests/` and private frontier logs.
Blockers — General park entities, handle persistence, migration and staged durable writes remain open.
Next — Expand the save contract when the park schema is defined.

## ACA-009 · queued · 2026-12-20T16:00:01+01:00 · codex

Baseline and plan — `ebbd911`; [parallel frontier plan](../plans/2026-12-20-154409-parallel-frontier.md).
Behavior — Save project builds a path and fixed ride, exports generation 2 and recovers generation 1 from an earlier checkpoint.
Checks — Three Briev tests plus browser lowering probe; end-to-end checks are in smoke.cjs.
Evidence — focused suites under `tests/` and private frontier logs.
Blockers — ACA-008 and WORLD-002 retain open acceptance criteria.
Next — Complete prerequisite contracts and test arbitrary world continuation.

## NATIVE-001 · done · 2026-12-20T16:00:01+01:00 · codex

Baseline and plan — `ebbd911`; [parallel frontier plan](../plans/2026-12-20-154409-parallel-frontier.md).
Behavior — Opt-in fixed Linux x86-64 SysV addition, ADD and LEA fixtures under the isolated worker boundary.
Checks — Twenty host/native tests and Briev runner/profile suites. Eight vectors, ABI canaries and disassembly match.
Evidence — focused suites under `tests/` and private frontier logs.
Blockers — No open acceptance for the fixed fixture. Arbitrary host executable inputs remain outside the runner contract.
Next — Use independently recorded native profiles when available.

## PERF-001 · review · 2026-12-20T16:00:01+01:00 · codex

Baseline and plan — `ebbd911`; [parallel frontier plan](../plans/2026-12-20-154409-parallel-frontier.md).
Behavior — Revision-bound attribution from a capture and explicit instruction-range map; Developer displays a deterministic example.
Checks — Five Briev tests and a standalone Chromium lowering check. Synthetic fixture identifies the guest-moving call and reports merged and unknown samples.
Evidence — focused suites under `tests/` and private frontier logs.
Blockers — Real native sampling and relocation-aware build-map capture are unverified.
Next — Capture a real isolated workload with hardware, clock, input and revision provenance.

## PERF-002 · queued · 2026-12-20T16:00:01+01:00 · codex

Baseline and plan — `ebbd911`; [parallel frontier plan](../plans/2026-12-20-154409-parallel-frontier.md).
Behavior — Bounded parity gate compares replay state, ledger and RGBA bytes and reports the first divergence before returning paired timings.
Checks — Six tests, including a faster synthetic variant rejected for a one-byte pixel difference.
Evidence — focused suites under `tests/` and private frontier logs.
Blockers — PERF-001 and WORLD-002 remain open. No SIMD blitter, layout benchmark or native timing.
Next — Run the gate on independently generated clipped sprite outputs and real timings.

## BOOT-001 · done · 2026-12-20T16:00:01+01:00 · codex

Baseline and plan — `ebbd911`; [parallel frontier plan](../plans/2026-12-20-154409-parallel-frontier.md).
Behavior — Fixed QEMU virt address map and checked RV64 raw image packing.
Checks — Five Briev tests and QEMU firmware and reset trace. Raw Briev and GNU images agree byte for byte.
Evidence — focused suites under `tests/` and private frontier logs.
Blockers — None.
Next — Proceed to second-stage handoff.

## BOOT-002 · done · 2026-12-20T16:00:01+01:00 · codex

Baseline and plan — `ebbd911`; [parallel frontier plan](../plans/2026-12-20-154409-parallel-frontier.md).
Behavior — Guided fixed bootloader exercise loads a separate payload, validates its header and checksum, copies and enters it.
Checks — QEMU executed at 0x80008000 and emitted independently rebuilt A/B markers. Missing and corrupt payloads never reached the entry.
Evidence — focused suites under `tests/` and private frontier logs.
Blockers — The checksum detects corruption in the fixture.
Next — Proceed to bootable graphical fixture.

## BOOT-003 · done · 2026-12-20T16:00:01+01:00 · codex

Baseline and plan — `ebbd911`; [parallel frontier plan](../plans/2026-12-20-154409-parallel-frontier.md).
Behavior — Fixed second stage configures QEMU virt RAMFB from Briev-rendered pixels and advances through three hardware timebase intervals.
Checks — Focused QEMU readback matches rendered RGB. Missing RAMFB has a separate rejection witness.
Evidence — focused suites under `tests/` and private frontier logs.
Blockers — None for the bounded QEMU witness. No hardware run.
Next — Retain these checks when broadening the board profile.

## ACA-008 · done · 2026-12-20T16:30:43+01:00 · codex

Baseline and plan — `631eb32`; [park prerequisites](../plans/2026-12-20-162143-park-prerequisites.md).
Behavior — The blocked route hits the stable source breakpoint. Repair triggers a byte write watch and replay preserves FIFO and capacity. The watched byte mirrors guest position for the teaching fixture.
Checks — Four focused Briev tests and portrait Chromium; blocked route has no write and either valid repair produces one committed watch hit.
Evidence — repository suites and private park validation logs.
Blockers — None.
Next — Recover a saved running world in ACA-009.

## WORLD-002 · done · 2026-12-20T16:30:43+01:00 · codex

Baseline and plan — `631eb32`; [park prerequisites](../plans/2026-12-20-162143-park-prerequisites.md).
Behavior — Schema 2 stores bounded live crowd state, FIFO handles, scheduler and RNG state, provenance and the construction ledger. Migrates v1 through replay, and publishes two generations after staging and readback.
Checks — Nine focused archive tests cover migration, changed route continuation, durable recovery, invalid runtime, quota and stale writes. Browser exercise publishes and reopens its cabinet.
Evidence — repository suites and private park validation logs.
Blockers — The current model has at most 64 guests and generation-one handles into stable slots.
Next — Apply the schema and limits to future park runtime.

## ACA-009 · done · 2026-12-20T16:30:43+01:00 · codex

Baseline and plan — `631eb32`; [park prerequisites](../plans/2026-12-20-162143-park-prerequisites.md).
Behavior — Academy downloads schema 2 checkpoint bytes and recovers the earlier archive after damage and a fresh reload. Legacy attempts retain their v1 verification path.
Checks — Four focused lesson tests and portrait browser build, export, damage, reopen, matching credits, IDs and seeded draw.
Evidence — repository suites and private park validation logs.
Blockers — None for the teaching scenario.
Next — Integrate save and recovery into the park graduation project.

## PERF-001 · done · 2026-12-20T16:30:43+01:00 · codex

Baseline and plan — `631eb32`; [park prerequisites](../plans/2026-12-20-162143-park-prerequisites.md).
Behavior — Fixed Linux x86-64 ELF yields real retired-instruction samples and exact digest-bound mapping via compiled Briev. Timing runs separately; Developer teaches attribution with its compact recorded example.
Checks — Captured 1,200 hot and 100 cold samples with zero unknown/lost in the focused run. Tests check ELF ranges, denials, counts and timing parity.
Evidence — repository suites and private park validation logs.
Blockers — Native sampling requires supported Linux hardware counters and uses the fixed static fixture.
Next — Use checked cost attribution to choose an optimization target.

## PERF-002 · review · 2026-12-20T16:30:43+01:00 · codex

Baseline and plan — `631eb32`; [park prerequisites](../plans/2026-12-20-162143-park-prerequisites.md).
Behavior — Briev binary-alpha sprite fast path retains the reference for partial alpha. Isolated native fixed SSE2 fixture compares scalar, interleaved and planar replay outputs plus independent checkpoint bytes before reporting timings.
Checks — Briev exact framebuffer and changed-region tests; six native pixel checkpoints and padded rows, followed by 21 samples per variant.
Evidence — repository suites and private park validation logs.
Blockers — Native benchmark is a pre-expanded kernel. Connecting real native measurements to portable ledger plus world checkpoint evidence and packaging them with a block remain open.
Next — Attach native observations to the verified comparison and block export path.

## LEARN-001 · active · 2026-12-21T20:42:00+01:00 · codex

Baseline and plan — `6534d75a7f9e9d57bb41ee7ca28a125c9f736005`; clean tracked tree; plan: [learn-001-academy-catalogue](../plans/2026-12-21-203756-learn-001-academy-catalogue.md).
Scope — Add a versioned Academy chapter/job/skill/capability catalogue and validation in `src/academy.bv`; preserve all legacy order, lookup, scoring and keys through adapters.
Checks — `brievc check`, format check and focused catalogue tests run during development; full gate pending.
Evidence — portable label `learn-001-academy-catalogue`; logs remain outside the checkout.
Blockers — none.
Next — complete final validation and record the completed handoff.

## LEARN-001 · done · 2026-12-21T20:56:58+01:00 · codex

Baseline and plan — `6534d75a7f9e9d57bb41ee7ca28a125c9f736005`; plan: [learn-001-academy-catalogue](../plans/2026-12-21-203756-learn-001-academy-catalogue.md).
Scope — `src/academy.bv` now exposes chapter, skill and capability catalogues alongside versioned job keys, order-independent lookups and validated diagnostics. Legacy assignment order, evaluator, saved selection and attempts remain unchanged.
Checks — `brievc check tests/academy.bv`, `make format-check`, focused `tests/academy.bv` (16/16) and queue self-tests pass. Full `make test` and final static checks are the freeze gate.
Evidence — portable label `learn-001-academy-catalogue`; logs remain outside the checkout.
Blockers — none.
Next — run final validation on the committed tree, then start LEARN-002.

## LEARN-002 · done · 2026-12-21T21:38:14+01:00 · codex

Baseline and plan — `d8719c4f336607c187a403cf59e664df88379065`; plan: [learn-002-attempt-storage](../plans/2026-12-21-212351-learn-002-attempt-storage.md).
Scope — Add `src/academy-store.bv` with versioned envelopes, legacy read/migration, draft isolation, fork, and rescored best evidence for all eleven routes; preserve old keys.
Checks — Focused `tests/academy-store.bv` 5/5, type checks, format and queue checks pass. Full repository gate runs on the frozen tree.
Evidence — portable label `learn-002-attempt-storage`; logs remain outside the checkout.
Blockers — none.
Next — run final validation and continue LEARN-003.

## LEARN-003 · done · 2026-12-21T22:02:53+01:00 · codex

Baseline and plan — `31d317e`; plan: [learn-003-grading-harness](../plans/2026-12-21-215758-learn-003-grading-harness.md).
Scope — Add `src/academy-grade.bv` with deterministic per-case observations, stop/output/preservation/cost grading, fixture-version and revision binding, unsupported outcomes, and stale result rejection.
Checks — Focused `tests/academy-grade.bv` 6/6, type check, format and queue checks pass. Full repository gates run on the frozen tree.
Evidence — portable label `learn-003-grading-harness`; logs remain outside the checkout.
Blockers — none.
Next — run final validation and continue LEARN-004.

## LEARN-004 · done · 2026-12-21T23:11:59+01:00 · codex

Baseline and plan — `dd8a5fdfb216aacce148208761b6fb79a286ae86`; plan: [learn-004-discoverable-guidance](../plans/2026-12-21-223159-learn-004-discoverable-guidance.md).
Scope — Add `src/academy-guide.bv` and a visible Academy cue with on-cue motion control; bind one exact available editor/picker target and preserve focus after cancellation.
Checks — Focused guide tests, `make build`, format check and browser smoke pass. Full repository gates run on the frozen tree.
Evidence — portable label `learn-004-discoverable-guidance`; logs remain outside the checkout.
Blockers — none.
Next — run final validation and continue LEARN-005.

## LEARN-005 · done · 2026-12-22T08:51:32+01:00 · codex

Baseline and plan — `b87c9eaa42ba754595bb512a1badd290b93d3800`; plan: [learn-005-run-feedback](../plans/2026-12-22-075631-learn-005-run-feedback.md).
Scope — Run grades with the LEARN-003 harness and autosaves immutable attempts through LEARN-002 storage; Step reports reads before writes and the next block; save failures expose retry/export; default guidance motion is Pulse.
Checks — Focused grade/store/guide tests, app build, browser smoke and queue/format checks pass. Full repository gates run on the frozen tree.
Evidence — portable label `learn-005-run-feedback`; logs remain outside the checkout.
Blockers — none.
Next — run final validation and continue LEARN-006.

## LEARN-006 · done · 2026-12-22T10:06:59+01:00 · codex

Baseline and plan — `ff78c2f`; plan: [learn-006-open-chapters](../plans/2026-12-22-092511-learn-006-open-chapters.md).
Scope — Open every Academy chapter directly, separate mastery badges from navigation, add per-chapter challenge mode, guided practice after a miss, persisted bookmarks/returns, and Resume best attempt.
Checks — Type-check, format check and expanded browser smoke pass. Full repository gates run on the frozen tree.
Evidence — portable label `learn-006-open-chapters`; logs remain outside the checkout.
Blockers — none.
Next — run final validation and continue START-001.


## START-001 · done · 2026-12-22T11:54:46+01:00 · codex

Baseline and plan — `267f84b`; plan: [start-001-mov-opening](../plans/2026-12-22-104531-start-001-mov-opening.md).
Scope — Append four opening MOV assignments at stable indices 11–14; expose MOV immediate (command 11) and MOV copy (command 29 → kind 9) as distinct picker and Developer forms; keep legacy IDs, order and attempt keys unchanged. Fixtures vary zero and unequal sentinel prices. `academyR1IsGoal` makes keep/copy/copy-change require the receipt, so wrong or reversed copies fail with `receipt-mismatch` and zero stars; write keeps r1 as a preserved bystander. Add map cells, persisted bests, guide block counts/recommendations and opening field-manual isolation.
Checks — `tests/academy.bv` 19/19, `tests/academy-grade.bv` 8/8, `tests/academy-guide.bv` 4/4, `tests/academy-store.bv` 5/5, `make build`, full Chromium + AArch64/RV64 smoke (38 QEMU target runs, including opening MOV entry, Step, Run and rejection examples), format, Praetor, queue and diff checks pass.
Evidence — logs outside the checkout (`/tmp/academy*-test.log`, `/tmp/smoke3.log`); portrait browser flow at 390 px.
Blockers — none.
Next — START-002.


## START-002 · done · 2026-12-22T13:11:54+01:00 · codex

Baseline and plan — `c6e24bb`; plan: [start-002-opening-arithmetic](../plans/2026-12-22-121350-start-002-opening-arithmetic.md).
Scope — Append opening arithmetic at indices 15–18: `gate.arrival@1` with a broken `mov r0, 1` starter repaired with ADD, `gate.reset@1`, `queue.join@1`, and `double@2` as the versioned opening route for the prior Double contract. Add version-aware assignment lookup, selection tokens, catalogue uniqueness/definition lookup, and separate storage/evaluation routing for `double@1` and `double@2`. Keep MOV, MOV copy and ADD available in opening arithmetic; hide SUB, width and stack concepts. Add starter auto-loading from an empty track and Challenge plus an explicit starter action, map cells, mastery counts, guide steps and next links.
Checks — `tests/academy.bv` 22/22 (including all 279 counter pairs and starter decoding), `tests/academy-grade.bv` 9/9, `tests/academy-guide.bv` 5/5, `tests/academy-store.bv` 5/5 (19 routes, 152 legacy migrations, separate v1/v2 Double keys), `make build`, full Chromium + AArch64/RV64 smoke (38 QEMU target runs, including broken-counter Step/repair, reset, queues, versioned Double and old-attempt reopen), format, Praetor, queue and diff checks pass.
Evidence — logs outside the checkout (`/tmp/academy-start2.log`, `/tmp/grade-start2.log`, `/tmp/guide-start2.log`, `/tmp/store-start2b.log`, `/tmp/smoke-start2.log`); portrait browser flow at 390 px.
Blockers — none.
Next — START-003.

## START-003 · done · 2026-12-22T15:39:09+01:00 · codex

Baseline and plan — `cbe24b3`; plan [start-003-subtraction-scratch-swap](../plans/2026-12-22-132410-start-003-subtraction-scratch-swap.md).
Scope — Append opening jobs 19–21: `gate.change@1` (ordered subtraction with exact, surplus and free-ticket cases), `start-r2-backup@1` (copy before overwrite into tracked r2) and `start-swap@1` (equal and unequal swaps through r2). Move definition/ABI template register placeholders to the explicit 10–12 sentinel range, then carry logical r2 through profiles, validation, execution, flow, debug/history, project serialization, emission, target lowering (`x2`/`a2`), picker, live register tiles, trace, guide, map progress, field manual and Academy grading. Legacy r0/r1 behavior and the two-lane ABI contract remain intact.
Checks — `tests/academy.bv` 24/24, `tests/academy-grade.bv` 10/10, `tests/academy-guide.bv` 6/6, `tests/academy-store.bv` 5/5 (22 routes and 176 legacy migrations), `tests/project.bv` 16/16 (three-register save/reload and identical portable/AArch64/RV64 emission), `tests/execution.bv` 10/10, `tests/instructions.bv` 8/8, `tests/profiles.bv` 8/8, `tests/definitions.bv` 6/6, `tests/abi.bv` 11/11, `tests/emit.bv` 6/6, `tests/flow.bv` 11/11, `tests/debug.bv` 6/6, `tests/memory/address-pointer.bv` 8/8, `make build`, full Chromium + AArch64/RV64 smoke (including ordered subtraction, r2 trace, swap fixtures and three-register save/reload; 38 QEMU target runs), `make format-check`, queue check and `git diff --check` pass.
Compiler-boundary note — A direct inline array literal returned from `startSwapFixtures` after adding r2 fixtures triggered Briev's invalid-array-dimension diagnostic; it was rewritten as a typed list built with append operations, with no behavior change. This is a compiler workaround, not a weaker test.
Evidence — focused command outputs and final bundled build `build/index.html`; no remote deployment.
Blockers — none.
Next — START-004.

## START-004 · review · 2026-12-22T16:00:18+01:00 · codex

Baseline and plan — `c1af9d2`; plan [start-004-opening-pilot](../plans/2026-12-22-160000-start-004-opening-pilot.md).
Scope — The opening curriculum now reaches eleven jobs through subtraction, r2 backup and swap. The default entry remains the archived legacy campaign and all opening chapters stay directly open; no cutover was performed without participant evidence.
Pilot protocol — With the field manual closed, observe a newcomer repairing the broken counter on touch and desktop; ask for a prediction before changing the input, then vary context to test preservation of a second value. Separately test direct chapter entry for an experienced learner and a returning v1 learner with preserved attempts. Record anonymous observations, interventions, counterexamples and retest outcomes. Automated smoke cannot establish comprehension.
Blocker — No participant sessions or consented anonymous observations are available yet, so the four required observations and parity review remain pending. Default start is intentionally unchanged.
Next — Resume this pilot when participant evidence is available; independent BITS-001 engine work proceeds meanwhile.

## BITS-001 · done · 2026-12-22T16:40:00+01:00 · codex

Baseline and plan — `c1af9d2`; plan [bits-001-arithmetic-workshop](../plans/2026-12-22-160010-bits-001-arithmetic-workshop.md).
Scope — Add `mul`, `div` and `mod` as catalogue kinds 24–26 with a shared high-coded 3-register encoding, fixed-width evaluation (wrapping MUL, truncating signed DIV/MOD, unsigned 8/16 raw-bit division, divide-by-zero and signed MIN÷−1 faults), ordered execution and fault preservation, definition substitution, ABI destination/clobber tracking, v1 project round-trip, portable/AArch64/RV64 emission and explicit AArch64 remainder alias rejection. Append workshop jobs 22–24 (`workshop.price`, `workshop.cars`, `workshop.leftovers`) with bounded fixtures, one-operation-at-a-time picker availability, guide/map/field-manual integration and a remainder trace into r2. Preserve all legacy encodings and existing attempts; do not expose divide-by-zero in beginner fixtures.
Checks — `tests/instructions.bv` 12/12, `tests/execution.bv` 12/12, `tests/emit.bv` 9/9, `tests/project.bv` 17/17, `tests/definitions.bv` 7/7, `tests/abi.bv` 12/12, `tests/academy.bv` 25/25, `tests/academy-grade.bv` 11/11, `tests/academy-guide.bv` 7/7, `tests/academy-store.bv` 5/5 (25 routes, 200 legacy migrations); `make build` produced `build/index.html`; full Chromium + AArch64/RV64 smoke passed including all three workshop jobs, picker gating, r2 trace, MUL/DIV/MOD portable lowering, direct target assembly/QEMU runs and existing 38 legacy QEMU runs; `make format-check`, `praetor validate --warn`, queue check and `git diff --check` pass.
Next — BITS-002: represent one value three ways.


## BITS-002 · done · 2026-12-22T19:10:22+01:00 · codex

Baseline and plan — `d906f0f`; plan [bits-002-bit-representation](../plans/2026-12-22-174952-bits-002-bit-representation.md).
Scope — Add `bitView(value, width)` and `toggleBit(value, width, bit)` to `src/inspect.bv`: exact-width binary/hex, unsigned/signed text, ordered bit tiles and labelled `BitNibble` slices for 8/16/32 bits. Refuse 64-bit and out-of-width values instead of truncating; handle the 32-bit sign bit without out-of-range positive literals. Add a preview-only Developer/Calculator bit builder in `index.rbv` with clickable, keyboard-focusable bit tiles, nibble grouping, byte labels and full-width readouts. Step/Run synchronize the same tiles from written r0; manual toggles never edit the program or saved Academy evidence. Preserve old `#bits`, `wideBits` and calculator behavior.
Checks — `tests/inspect.bv` 11/11 (0x26, 32 leading-zero/width cases, all 256 byte values and every-bit double-toggle round trips, sign-bit and invalid/unsupported cases); `brievc check index.rbv`; `make build` wrote `build/index.html`, `build/index.wasm`, `build/index.ll` without view warnings; full Chromium + AArch64/RV64 smoke passed including the bit-builder interaction (0x26 nibbles/hex, focus/Space/Enter, register-write resync, 16-bit leading zeroes, 64-bit refusal, 320/390/1280 layouts) and existing 38 QEMU runs; `make format-check`, `praetor validate --warn`, queue check and `git diff --check` pass.
Next — BITS-003: shift, mask and pack.

## BITS-003 · done · 2026-12-22T21:24:00+01:00 · codex

Baseline and plan — `209087f`; plan [bits-003-shift-mask-pack](../plans/2026-12-22-192251-bits-003-shift-mask-pack.md).
Scope — Extend the high-coded catalogue with `shl`, `shr` and bounded `not` (kinds 27–29), with width-aware evaluator semantics (zero count is identity; negative/at-width/beyond count faults `illegal-shift` without writing), definition/ABI/project round-trips, portable/AArch64/RV64 lowering, and pure static movement/logic frame helpers plus exhaustive nibble pack/unpack in `src/inspect.bv`. Extend the Developer bit builder with a shift-count field, six operation previews, Before/After frames and neighbor explanations that stay visible under reduced motion. Preserve legacy encodings, project IDs, calculator presets and Academy attempt keys.
Checks — `tests/instructions.bv` 14/14, `tests/execution.bv` 13/13, `tests/inspect.bv` 15/15, `tests/emit.bv` 11/11, `tests/project.bv` 18/18, `tests/definitions.bv` 8/8, `tests/abi.bv` 12/12; `brievc check index.rbv`, `make build`, full Chromium + AArch64/RV64 smoke passing the new bit-movement flow, direct SHL/SHR/AND/OR/XOR/NOT QEMU runs, and existing 512-instruction autosave/import and 38 legacy QEMU runs; `make format-check`, `praetor validate --warn`, queue check and `git diff --check` pass.
Full gate also corrected three `Fixture` literals missed by START-003 (missing `r2` in `lessons/crowds/inspect.bv` and two `index.rbv` execution fixtures), restoring the crowd debugger tests.
Compiler-boundary note — The 512-instruction browser stress path failed because Briev's wasm32 target skipped the proof-directed reclamation pass; temporary allocations accumulated past 2 GB and wrapped signed i32 string pointers. Briev commit `055ad1f37` enables reclamation for wasm32 web builds and adds a repeated-transaction bounded-heap regression test (`tests/wasm_reclamation.rs`). The validated build peaks around 512 MB on the rapid-edit path instead of failing.
Next — BITS-004: finite width and Calculator.

## BITS-004 · done · 2026-12-23T07:30:11+01:00 · codex

Baseline and plan — `490ba3f`; plan [bits-004-finite-width-calculator](../plans/2026-12-22-224143-bits-004-finite-width-calculator.md).
Scope — Add `SAR` (arithmetic right shift) as high-coded instruction kind 30 with width-aware sign fill, count faults, definition/ABI/project/emission coverage (`asr` on AArch64, `sra` on RV64), static `bitArithmeticShiftFrame` sign-fill rows, Developer bit-builder and Calculator presets (`127 + 1 · s16`, `−4 SAR 1 · s8`). Add the *Opening · Finite width* Academy chapter at indices 25–27 (`width.wrap@1`, `width.sar@1`, versioned `calculator@2`) while preserving legacy `calculator@1` fixtures/keys. Compare Academy outcomes by active-width bit pattern so unsigned and signed interpretations grade consistently.
Checks — `tests/instructions.bv` 15/15, `tests/execution.bv` 14/14, `tests/inspect.bv` 16/16, `tests/emit.bv` 12/12, `tests/project.bv` 19/19, `tests/definitions.bv` 9/9, `tests/abi.bv` 13/13, `tests/calculator.bv` 6/6, `tests/academy.bv` 26/26, `tests/academy-guide.bv` 8/8, `tests/academy-grade.bv` 12/12, `tests/academy-store.bv` 5/5; `brievc check index.rbv`, `make build`; full Chromium + AArch64/RV64 smoke passes including finite-width Academy, SAR/preset interactions, legacy/QEMU and 512-instruction checks; `make format-check`, `praetor validate --warn`, queue check and `git diff --check` pass.
Compiler-boundary note — Adding fields to `BitShiftFrame` triggered a Briev invalid-array-dimension diagnostic naming `BitStep`; the frame shape was left unchanged and a separate `bitArithmeticShiftFrame` path added.
Next — CHIP-001: follow data through the processor.

## CHIP-001 · active · 2026-12-23T07:50:00+01:00 · codex

Baseline and plan — `5cfaec3`; BITS-004 complete; plan [chip-001-machine-lens](../plans/2026-12-23-074941-chip-001-machine-lens.md).
Scope — Add a pure step-trace machine lens and full-adder/ripple models in `src/trace.bv` backed by catalogue read/write helpers in `src/instructions.bv`; expose a collapsible progressive lens in `index.rbv` inside Inspect from the finite-width chapter onward and in Developer. Preserve the 28-job catalog, attempt keys and execution semantics.
Checks — BITS-004 baseline green; CHIP-001 focused and full gates pending.
Evidence — portable label `chip-001-machine-lens`; private logs remain outside the checkout.
Blockers — none.
Next — Implement the pure models, wire the lens into the view and run focused plus full verification.


## CHIP-001 · done · 2026-12-23T10:30:00+01:00 · codex

Baseline and plan — `5cfaec3`; plan [chip-001-machine-lens](../plans/2026-12-23-074941-chip-001-machine-lens.md).
Scope — Add catalogue-backed read/write projections (`instructionReads`, `instructionWrites`, `instructionEffectKnown`, `instructionIsBypass`) and pure step-lens/full-adder/ripple models in `src/trace.bv`; expose a collapsible progressive **Inside the processor** lens in `index.rbv` at the top of Inspect for Developer and finite-width Academy stages. Preserve the 28-job catalogue, attempt keys, legacy fixtures and execution semantics.
Behavior — The Data path stage follows the selected block's latest `DebugEvent`, lists register reads with duplicate aliased lanes, distinguishes immediate/ALU/MOV-register bypass and effect-unknown call boundaries, reports writeback only when the catalogue says the instruction writes, marks labels/branches/jumps write-free and shows logical slot transitions. Additional stages show all eight full-adder input triples, four-bit ripple carry with toggleable nibble bits/carry-in and presets, and Fetch → Decode → Read → Execute → Writeback → Next-slot. Display values use the active fixture width/signedness (unsigned 8-bit 255, not raw -1); collapsing retains the selected stage.
Checks — `tests/trace.bv` 6/6; `make build` wrote `build/index.html`, `build/index.wasm` and `build/index.ll`; `make -o build test` passed the full Briev suite, Chromium smoke including `Passed machine lens`, 38 legacy QEMU target runs, boot/isolation, target ABI/arithmetic/shift/control tests and portrait/overflow checks; `brievc check index.rbv` on the validated Dec 22 release binary printed `OK`; `make format-check`, `praetor validate --warn`, queue check and `git diff --check` pass.
Compiler-boundary note — The sibling Briev checkout contains unrelated in-progress integer-division proof work (uncommitted typechecker changes and a release binary built 09:00). That binary rejects unchanged baseline AssemBLOCK HEAD with unproven-divisor diagnostics; verification used the existing validated Dec 22 release binary `../briev-lang/target/release/deps/brievc-997cd94a0f8bef01` with `BRIEV_HOME=../briev-lang`. No baseline or compiler work was weakened; division-proof migration remains separate.
Evidence — portable label `chip-001-machine-lens`; private logs remain outside the checkout.
Blockers — none for CHIP-001; the sibling compiler's in-progress division-proof migration is a separate baseline dependency.
Next — PATH-001: labels, movable detours and stable instruction identity.

## PATH-001 · done · 2026-12-23T17:05:00+01:00 · codex

Baseline and plan — `02768f176320299e561a71e73e51bc5339fb7a52`; plan [path-001-labels-detours](../plans/2026-12-23-142956-path-001-labels-detours.md); CHIP-001 and FLOW-001 complete.
Scope — Add `path.next`, `path.address` and `path.detour` as the *Opening · Next and detours* chapter (indices 28–30) with canonical fixtures, wrong-order/label/reset starters and guide gating; make label markers zero-cost in execution and replay; replace pre-resolved jump row indices with stable label identities resolved at execution time; publish the current stable instruction ID for the PC marker; and point duplicate/unresolved label diagnostics at the source edit. Preserve the legacy 28 jobs, old attempt keys, Developer tools and execution semantics other than zero-cost labels.
Behavior — `ExecStep.targetId` plus `localControl` resolve jumps against session block/step identity. `nextExecutableBlockIndex` and `nextExecutableMicroIndex` skip labels before first execution, on branch targets, after every block, and inside inline expansions. `executeStep` reports zero committed steps for a label; `step`/`run`/`back`/`reset` never count or emit a label event. `ExecState.blockId` and the browser `pcInstructionId` mark the stable instruction, not an ordinal. Flow diagnostics use instruction IDs as subjects. The three path jobs grade overwrite order, a required label, and a required label plus unconditional JMP; the address/detour jobs reward two executed instructions with the label free.
Checks — `tests/execution.bv` 14/14, `tests/flow.bv` 13/13, `tests/debug.bv` 6/6, `tests/trace.bv` 6/6, `tests/definitions.bv` 9/9, `tests/academy.bv` 28/28, `tests/academy-grade.bv` 12/12, `tests/academy-guide.bv` 9/9, `tests/academy-store.bv` 5/5. `brievc check index.rbv` printed `OK`; `make build` wrote `build/index.html`, `build/index.wasm`, `build/index.ll`; `make format-check` passed (133 files); `praetor validate --warn` passed; `node --check smoke.cjs`, queue check and `git diff --check` pass. Full Chromium `smoke.cjs` passed after the fix, including stages 28–30, undo/redo, three stars and the stable PC marker.
Compiler-boundary note — Verification used the validated Dec 22 release binary `../briev-lang/target/release/deps/brievc-997cd94a0f8bef01` with `BRIEV_HOME=../briev-lang`; the current sibling release binary enforces the in-progress integer-division proof migration and rejects unchanged baseline AssemBLOCK. No compiler or baseline behavior was weakened.
Evidence — portable label `path-001-labels-detours`; private logs remain outside the checkout.
Blockers — none.
Next — PATH-002: compare, branch and rejoin.


## PATH-002 · done · 2026-12-23T18:40:00+01:00 · codex

Baseline and plan — `024ee9cf8e402e467781e86e629eac678a473a7e`; plan [path-002-compare-branch-rejoin](../plans/2026-12-23-170938-path-002-compare-branch-rejoin.md); PATH-001 complete.
Scope — Add a pure `BranchTrace` relation/taken/fall-through projection in `src/flow.bv`, expose instruction previews and committed-event traces through `src/trace.bv`, and show relation, successor and equality qualification in the Inspect machine lens. Add `path.compare`, `path.choose` and `path.rejoin` as the *Opening · Compare and choose* chapter (indices 31–33), with canonical signed/equality fixtures, always-zero and open-then-close starters, structural branch/jump/label requirements, and guide gating that exposes relational branches before equality branches. Extend the stage map to 34 jobs.
Behavior — `branchTraceFor` computes signed and unsigned relations from current operands and reports the branch-relevant relation, taken/fall-through successor and equality qualification without reading or writing a persistent flag. `branchTraceForInstruction` previews the selected branch from the active fixture/register state; `branchTraceForEvent` projects a committed `DebugEvent` from its before-state. The machine lens displays Relation, Successor and a detail line stating the comparison is computed for the branch and no persistent flags exist. `path.compare` grades a relational branch and fall-through; `path.choose` requires an equality branch only after the relational form; `path.rejoin` requires a branch, detour and shared exit and explains the starter's later overwrite. The evaluator rejects missing branch, equality and rejoin structure without changing registers.
Checks — `tests/flow.bv` 14/14, `tests/trace.bv` 7/7, `tests/academy.bv` 29/29, `tests/academy-grade.bv` 13/13, `tests/academy-guide.bv` 10/10, `tests/academy-store.bv` 5/5, `tests/execution.bv` 14/14, `tests/debug.bv` 6/6. `brievc check index.rbv` printed `OK`; `make build` wrote `build/index.html`, `build/index.wasm`, `build/index.ll`; `make format-check` passed (133 files); `praetor validate --warn` passed; `node --check smoke.cjs`, queue check and `git diff --check` pass. Full Chromium `smoke.cjs` passed, including `Passed compare Academy: relational/equality branches, relation preview and rejoin overwrite feedback` and the portrait editor/target checks.
Compiler-boundary note — Verification used the validated Dec 22 release binary `../briev-lang/target/release/deps/brievc-997cd94a0f8bef01` with `BRIEV_HOME=../briev-lang`; the current sibling release binary enforces the in-progress integer-division proof migration and rejects unchanged baseline AssemBLOCK. No compiler or baseline behavior was weakened.
Evidence — portable label `path-002-compare-branch-rejoin`; private logs remain outside the checkout.
Blockers — none.
Next — PATH-003: first independent programs.


## PATH-003 · done · 2026-12-23T20:10:00+01:00 · codex

Baseline and plan — `554b2b6`; plan [path-003-first-independent-programs](../plans/2026-12-23-192204-path-003-first-independent-programs.md); PATH-002 and ACA-002 complete.
Scope — Append an *Opening · Independent programs* chapter with `booth.pay`, `capacity.placement` and `guess.classify` at indices 34–36. Add blank-track booth and capacity programs, reuse the six seeded Guess fixtures for the independent classifier, extend guide gating through stage 36, and add job-specific browser-grade failure text for fixed verdicts, mutated prices and fall-through corruption. Preserve the legacy Guess job and all prior attempt keys.
Behavior — `booth.pay` compares wallet and price, subtracts once only when affordable, leaves a short wallet unchanged and preserves the price. `capacity.placement` admits a whole group only when arrivals fit capacity, preserves both inputs and routes both outcomes to one shared exit. `guess.classify` reuses the seeded Guess cases and requires low/exact/high verdicts while preserving the secret. All three start from blank tracks; the guide exposes all branch forms and recommends JLT/JGT/JLT. Browser grading applies `pathStructureFailure` and reports job-specific failure text.
Checks — `tests/academy.bv` 30/30, `tests/academy-grade.bv` 14/14, `tests/academy-guide.bv` 11/11, `tests/academy-store.bv` 5/5. `brievc check index.rbv` printed `OK`; `make build` wrote `build/index.html`, `build/index.ll` and `build/index.wasm`; `make format-check` passed (133 files); `praetor validate --warn` passed; `node --check smoke.cjs`, queue check and `git diff --check` pass. Full Chromium `smoke.cjs` passed, including `Passed independent Academy: booth, capacity placement and Guess classifier` and the portrait editor/target checks.
Compiler-boundary note — Verification used the validated Dec 22 release binary `../briev-lang/target/release/deps/brievc-997cd94a0f8bef01` with `BRIEV_HOME=../briev-lang`; the current sibling release binary enforces the in-progress integer-division proof migration and rejects unchanged baseline AssemBLOCK. No compiler or baseline behavior was weakened.
Evidence — portable label `path-003-first-independent-programs`; private logs remain outside the checkout.
Blockers — none.
Next — PATH-004: loops and interactive guessing.


## PATH-004 · done · 2026-12-23T23:05:00+01:00 · codex

Baseline and plan — `15159be`; plan [path-004-loops-and-interactive-guessing](../plans/2026-12-23-211628-path-004-loops-and-interactive-guessing.md); PATH-003 and INPUT-001 complete.
Scope — Add `djnz rN, label` (kind 31) as the portable decrement-and-branch loop primitive; add `loop.countdown`, `loop.sum`, `loop.multiply`, `io.double` and `guess.interactive` as the *Opening · Loops and input* chapter (indices 37–41); add a bounded `runStream` execution boundary, stream grading, guide gating, stream UI and project format support. Preserve all prior jobs, attempt keys and target semantics.
Behavior — `djnz` writes the decremented register, counts as one executed step, leaves carry/overflow undefined and branches while non-zero; AArch64 emits `subs`+`b.ne`, RV64 emits `addi -1`+`bnez`. Loop jobs use explicit zero-trip guards and show backward edges, queue sums and repeated addition. `runStream` executes the current program once per input from a fresh fixture, records `r0` outputs and distinguishes `halted`, `input`, `budget` and `fault` while preserving the last session. `io.double` doubles each stream value; `guess.interactive` stops on output 1, reports exhausted input and replays deterministically. `academyAttemptStars` and browser grading both score stream jobs.
Checks — `tests/instructions.bv` 16/16, `tests/flow.bv` 15/15, `tests/execution.bv` 16/16, `tests/emit.bv` 13/13, `tests/project.bv` 20/20, `tests/academy.bv` 31/31, `tests/academy-grade.bv` 15/15, `tests/academy-guide.bv` 12/12, `tests/academy-store.bv` 5/5. `brievc check index.rbv` printed `OK`; `make build` wrote `build/index.html`, `build/index.ll` and `build/index.wasm`; `make format-check` passed (133 files); `praetor validate --warn` passed; `node --check smoke.cjs`, queue check and `git diff --check` pass. Full Chromium `smoke.cjs` passed, including `Passed loop and interactive Academy: DJNZ, sum, multiply and bounded stream` and the portrait editor/target checks.
Compiler-boundary note — Verification used the validated Dec 22 release binary `../briev-lang/target/release/deps/brievc-997cd94a0f8bef01` with `BRIEV_HOME=../briev-lang`; the current sibling release binary enforces the in-progress integer-division proof migration and rejects unchanged baseline AssemBLOCK. No compiler or baseline behavior was weakened.
Evidence — portable label `path-004-loops-and-interactive-guessing`; private logs remain outside the checkout.
Blockers — none.
Next — ISAED-001: from blocks to instruction bytes.


## ISAED-001 · done · 2026-12-24T00:15:00+01:00 · codex

Baseline and plan — `31c97c5`; plan [isaed-001-from-blocks-to-bytes](../plans/2026-12-23-235429-isaed-001-from-blocks-to-bytes.md); PATH-004 and SYS-002 complete.
Scope — Add a trusted encoding fixture for the ticket-booth program with real cross-assembled AArch64 and RV64 bytes, addresses, disassembly and source-block mapping; decode documented fields from the bytes; expose physical register mapping and RV64 x0; add the *From blocks to bytes* panel in Inspect. Never execute native fixture bytes and never fabricate disassembly.
Behavior — `src/encoding.bv` records ten AArch64 pieces (including literal-pool words and JLT's `subs`+`b.lt` expansion) and six RV64 pieces (`addi`/`blt`). The panel shows provenance, an explicit assembled/display-only note, row bytes and disassembly, field decoding for AArch64 `Rd/Rn/Rm/cond` and RV64 `rd/rs1/imm/opcode`, and a register note proving logical `r0` maps to `a0 (x10)` while physical `x0` resolves to read-only `zero`. The panel is opened from Inspect in Developer and appears automatically from Academy stage 37.
Checks — `tests/encoding.bv` 2/2; `brievc check index.rbv` printed `OK`; `make build` wrote `build/index.html`, `build/index.ll` and `build/index.wasm`; `make format-check` passed (135 files); `praetor validate --warn` passed; `node --check smoke.cjs`, queue check and `git diff --check` pass. Full Chromium `smoke.cjs` passed, including `Passed encoding lab: trusted booth bytes, expansions, field decode and RV64 x0` and the portrait/editor/target checks.
Compiler-boundary note — Verification used the validated Dec 22 release binary `../briev-lang/target/release/deps/brievc-997cd94a0f8bef01` with `BRIEV_HOME=../briev-lang`; the current sibling release binary enforces the in-progress integer-division proof migration and rejects unchanged baseline AssemBLOCK. No compiler or baseline behavior was weakened.
Evidence — portable label `isaed-001-from-blocks-to-bytes`; private logs remain outside the checkout.
Blockers — none.
Next — ISAED-002: port the booth with `.bad`.


## ISAED-002 · done · 2026-12-24T08:55:00+01:00 · codex

Baseline and plan — `9f54309`; plan [isaed-002-port-the-booth-with-bad](../plans/2026-12-24-080231-isaed-002-port-the-booth-with-bad.md); ISAED-001 complete.
Scope — Add an observational target comparison for the ticket booth over eight language/upper-bit/signedness boundary fixtures, compare AArch64 flag-based branches with RV64 register branches, expose normal, changed-RV64 and unavailable arms, retain the full `targ` override, and validate real QEMU boundary runs plus a `targ` override/portable fallback exercise.
Behavior — `src/compare.bv` now reports per-case AArch64/RV64 `r0` and `r1` agreement and the first divergence. Normal arms match on all eight cases. A changed RV64 arm (`bgt`) first diverges at surplus payment (`AArch64 2`, `RV64 9`); the unavailable-arm variant reports unavailable and claims no equivalence. The *Port the booth* Inspect panel shows the explicit arms, retained `targ` override, first divergence and observational-only note. QEMU smoke compiles the booth `.bad` source for both targets and validates all eight cases' `r0` and preserved `r1`, then runs the `targ` override (normal `lsl`/`slli` agrees on 6; changed RV64 `addi +1` diverges 6 vs 4).
Checks — `tests/compare.bv` 3/3, `tests/encoding.bv` 2/2; `brievc check index.rbv` printed `OK`; `make build` wrote `build/index.html`, `build/index.ll` and `build/index.wasm`; `make format-check` passed (136 files); `praetor validate --warn` passed; `node --check smoke.cjs`, queue check and `git diff --check` pass. Full Chromium `smoke.cjs` passed, including `Passed target comparison: boundary fixtures, changed arm, unavailable arm and targ override`, `Passed booth boundary target runs on AArch64 and RV64` and `Passed targ override, portable fallback and changed-arm divergence on AArch64/RV64`.
Compiler-boundary note — Verification used the validated Dec 22 release binary `../briev-lang/target/release/deps/brievc-997cd94a0f8bef01` with `BRIEV_HOME=../briev-lang`; the current sibling release binary enforces the in-progress integer-division proof migration and rejects unchanged baseline AssemBLOCK. No compiler or baseline behavior was weakened.
Evidence — portable label `isaed-002-port-the-booth-with-bad`; private logs remain outside the checkout.
Blockers — none.
Next — DATA-001: first memory sidecar.


## DATA-001 · active · 2026-12-24T09:58:36+01:00 · codex

Baseline and plan — `a03954f` (ISAED-002 complete); clean tracked tree at plan creation; Briev release binary `../briev-lang/target/release/deps/brievc-997cd94a0f8bef01`; plan [data-001-first-memory-sidecar](../plans/2026-12-24-091829-data-001-first-memory-sidecar.md).
Scope — add absolute-address byte actions in `src/memory.bv`/`src/execution.bv`, a numbered `inspectStrip` projection in `src/inspect.bv`, and four Academy opening jobs (`memory.load`, `memory.store`, `memory.rmw`, `memory.sale`) with an integrated strip beside the register track, persisted selection and compact attempt proofs. No replacement lab; preserve prior assignments, attempts and Developer memory tooling.
Checks — `tests/memory/sidecar.bv` 6/6, `tests/inspect.bv` 17/17 and `tests/academy.bv` 33/33 passed before the final browser smoke. `tests/academy-store.bv`, `brievc check index.rbv`, build, format, queue, Praetor and full Chromium smoke are in progress.
Evidence — portable label `data-001-first-memory-sidecar`; private logs remain outside the checkout.
Blockers — none.
Next — finish the build/store/browser gates, fix any observed UI issues, then record the done handoff and publish.


## DATA-001 · done · 2026-12-24T10:52:00+01:00 · codex

Baseline and plan — `a03954f` (ISAED-002 complete); plan [data-001-first-memory-sidecar](../plans/2026-12-24-091829-data-001-first-memory-sidecar.md); validated Briev binary `../briev-lang/target/release/deps/brievc-997cd94a0f8bef01`.
Scope — add `MemoryAction`/`mapByteRegion` in `src/memory.bv`, `MemorySidecarOutcome`/`applyMemoryAction` in `src/execution.bv`, numbered `InspectStripCell`/`inspectStrip` in `src/inspect.bv`, four Academy jobs (`memory.load`, `memory.store`, `memory.rmw`, `memory.sale`) in `src/academy.bv`, the integrated sidecar and persisted selection/attempt reopen in `index.rbv`, plus tests, smoke coverage and docs. No replacement lab; no `.bad` block form is claimed yet.
Behavior — load copies cell 3's byte 37 from address 0x1003 into r0 without memory mutation; store writes r0=58 to cell 2 at 0x1002 with an exact delta and preserved r0/neighbors; RMW reads 20 at 0x1001, adds r2=5 and stores 25 with r0=25; guarded sale commits 2 from stock 3 (→1, r0=2, r2 preserved) and refuses request 5 with the original session, no delta and no register write. Invalid addresses, out-of-range byte/result values, invalid requests and unknown actions fault without partial mutation. Selection persists per job across page reload; saved attempts store `stars:selection`; reopening restores the same selection and deterministic sidecar state; the strip and `.memory-sidecar` classes are hidden when entering Developer.
Checks — `tests/memory/sidecar.bv` 7/7; `tests/inspect.bv` 17/17; `tests/academy.bv` 34/34; `tests/academy-grade.bv` 15/15; `tests/academy-guide.bv` 12/12; `brievc check index.rbv` OK; `make build` wrote `build/index.ll`, `build/index.wasm` and `build/index.html`; `make format-check` passed (137 files); `praetor validate --warn`, `node docs/implementation/check.cjs --test`, `node --check smoke.cjs`, `git diff --check` passed. Full Chromium `smoke.cjs` passed on the final build including the sidecar four-action journey, reload selection, saved-attempt reopen, Developer isolation and all prior legacy/QEMU checks.
Gap — `tests/academy-store.bv` did not complete within >50 min in the validated compiler; the same suite on unchanged `a03954f` also exceeded a 180 s timeout, indicating pre-existing compile-time scaling. Focused temporary checks verified sidecar attempt kind/proof validation and 32 sidecar legacy migrations; the full suite remains unverified in this session.
Evidence — portable label `data-001-first-memory-sidecar`; private logs remain outside the checkout.
Blockers — none for DATA-001; full `tests/academy-store.bv` timing is a compiler/toolchain gap.
Next — DATA-002 (`packages/academy-systems.md#data-002`), *Bytes to structured records*.


## Index modularization R0–R2 · done · 2026-12-24T16:30:00+01:00 · codex

Baseline and plan — `75fcd13` (DATA-001 complete); plan [index-rbv-modularization](../plans/2026-12-24-124137-index-rbv-modularization.md).
Scope — externalize the inline stylesheet through Briev CSS import, and replace the 46 per-stage `academyBestN`/`academyMasteredN`/`academyStarsN` scalar families and 46 hand-written map cells with typed `AcademyStageRow` rows rendered by one keyed `b-each`.
Behavior — `styles/assemblock.css` holds the former inline CSS verbatim and is imported before application code; `index.rbv` fell from 13,015 to 11,344 lines at R1 and then to roughly 10.9k lines after R2. `src/view/academy_rows.bv` owns pure Academy row building/updating; job IDs/order/versions, attempt keys, saved proofs, selection, mastery, challenge/replay behavior, focus and persistence are unchanged. CSS import support was fixed in the compiler (commit `9a56fb3d7`) because imported stylesheets were previously dropped from built output.
Checks — R1: bundled and `--split` output match the CSS file exactly once and in order; full Chromium smoke passed. R2: `tests/view/academy_rows.bv` 3/3, `tests/academy.bv` 34/34, `tests/academy-grade.bv` 15/15, `tests/academy-guide.bv` 12/12, `brievc check index.rbv` OK, full build, `make format-check` (139 files), `git diff --check`, and full Chromium smoke including portrait, Academy, memory sidecar and QEMU coverage passed.
Gap — browser verification used the CSS-enabled compatibility compiler `../briev-lang-r1-compat`; clean compiler promotion remains blocked by the separate unfinished integer-division proof migration. `tests/academy-store.bv` remains deferred until promotion.
Next — R3 pure view models, then R4 controllers and R5 composition-root/documentation cleanup.


## Index modularization R3 · done (with R4 handoff) · 2026-12-24T17:45:00+01:00 · codex

Baseline and plan — `4d1793b` after R0–R2; plan [index-rbv-modularization](../plans/2026-12-24-124137-index-rbv-modularization.md).
Scope — extract pure projections from `index.rbv` into `src/view/`: trace/inspector/register rows, target-comparison and memory-sidecar cells, layout rows, machine/adder/ripple/encoding rows, picker catalogue/filtering, graph rows, definition/library rows, editor rows and stack rows. Shared pure entry-body/instruction lookups moved to `src/program_queries.bv`.
Behavior — `index.rbv` fell from 11,344 to 9,912 lines while retaining the same templates, persistence and single-writer transactions. No game behavior changed. Remaining R3 leftovers are module-tree presentation lookups and storage-backed Academy fixture/attempt rows; the latter move with R4 controllers.
Checks — All `tests/view/*.bv` 27/27; focused debug/inspect/profiles/lab suites; `brievc check index.rbv` OK; `make build`; `make format-check` (156 files); `git diff --check`; full Chromium smoke including portrait, Academy, Developer, machine lens, layout, stack, library, QEMU/target and legacy features passed.
Gap — verification used the CSS-enabled compatibility compiler while compiler promotion was blocked.
Next — R4: type state snapshots and extract pure controllers for compact labs behind thin root transaction adapters.


## Compiler promotion · division-proof migration · done · 2026-12-24T17:45:00+01:00 · codex

Scope — migrate the 16 `UnprovenIntegerDivision` obligations reported by compiler promotion, plus stricter test-only diagnostics in `src/machine.bv`, `src/board.bv`, and `src/abi.bv`; no proof-system weakening and no AssemBLOCK-specific compiler paths.
Behavior — explicit nonzero guards/contracts/postconditions and clamp helper (`positiveRowHeight`) added across encoding, framebuffer blending, input normalization, audio mixing, fixed rounding, memory alignment/pages, crowd/routes, editor row height, layout alignment, pixel channels and ABI stack planning. Existing validation error codes and runtime semantics preserved.
Checks — Candidate `brievc` from compiler main `a5feaf765`: `brievc check index.rbv` changed from 16 errors to `OK`; all 52 Briev test files passed including `tests/academy-store.bv` 5/5, `tests/inspect.bv` 17/17, `tests/framebuffer.bv` 3/3, `tests/layout/structure-layout.bv` 8/8, `tests/library.bv` 17/17, `tests/abi.bv` 13/13 and `tests/boot/board.bv` 5/5; build, full Chromium smoke including QEMU/portrait, `make format-check`, and `git diff --check` passed.
Next — rerun `scripts/verify_compiler_upgrade.py` against migrated commit `2c4c7506` and pin the new baseline if all stages pass.


## R4 first slice · done · 2026-12-24T18:30:00+01:00 · codex

Baseline and plan — `388d4dd` after R3; plan [index-rbv-modularization](../plans/2026-12-24-124137-index-rbv-modularization.md).
Scope — extract pure state machines and view projections for the memory sidecar and target comparison while leaving persistence, storage keys, timers and transaction dispatch in thin root adapters.
Behavior — added `src/controllers/memory_sidecar.bv` and `src/controllers/target_compare.bv`; root bindings publish flat display projections where RBV cannot bind nested struct fields, while grouped controller state remains authoritative. Existing selection/proof persistence, sale behavior and DOM IDs/classes are unchanged.
Checks — controller tests 8/8; memory-sidecar 7/7; compare 3/3; Academy 34/34; execution 16/16; inspect 17/17; view/lab rows 3/3; `make format-check` (160 files); `git diff --check`; `brievc check index.rbv` OK; `make build`; full Chromium smoke including portrait, target comparison, memory sidecar, Academy and QEMU passed.
Next — extract the remaining compact lab/editor controllers and complete R5 composition-root/documentation cleanup.


## Compiler promotion gate · passed · 2026-12-24T18:30:00+01:00 · codex

Candidate — compiler `5716a55a1`; release `brievc` SHA-256 `35132d6e11fcb9c39715e777df9616bf42a246d433d370fd4740bfe2e2b65b28`.
Baseline — migrated AssemBLOCK `2c4c7506cf56ab99f8e277ca423117a07e832aec`.
Result — upgrade gate passed at `smoke`: `check index.rbv` 134.1 s, browser bundle build 625.8 s, full Chromium `smoke.cjs` 442.9 s. Evidence: `/home/randozart/briev-evidence/promotion2-20261224-gate2/logs/`.
Next — merge compiler maintenance branches once the active PE working tree settles, then promote the compiler pin.


## R4 second slice · encoding lab controller · done · 2026-12-24T19:10:00+01:00 · codex

Baseline and plan — `4489222` after R4 first slice; plan [index-rbv-modularization](../plans/2026-12-24-124137-index-rbv-modularization.md).
Scope — group encoding-lab state (`profile`, `lab_open`, `field_id`) into `src/controllers/encoding_lab.bv`, move field-decoding result formatting and all fixture/view projections there, and leave only thin transaction adapters and flat display projections in `index.rbv`.
Behavior — encoding visibility, AArch64/RV64 selection, selected-field decode, piece/field rows and register notes are unchanged; stale profile/field inputs normalize to valid fixture values. No persistence keys or DOM IDs changed; no second writer was introduced.
Checks — `tests/controllers/encoding_lab.bv` 2/2; `tests/encoding.bv` 2/2; target-comparison controller 3/3; memory-sidecar controller 5/5; `brievc check index.rbv` OK; `make build` wrote `build/index.ll`, `index.wasm`, `index.html`; `make format-check` passed (162 files); `git diff --check`; full Chromium `smoke.cjs` passed including encoding-lab trust/decode checks, portrait, Academy, memory sidecar and QEMU target runs.
Next — extract remaining compact-lab/editor controllers and finish R5 composition-root/documentation cleanup.


## R4 third slice · machine adder and ripple controllers · done · 2026-12-24T19:45:00+01:00 · codex

Baseline and plan — `2837eb8` after encoding-lab controller; plan [index-rbv-modularization](../plans/2026-12-24-124137-index-rbv-modularization.md).
Scope — move machine-lens full-adder and four-bit ripple-carry lab state and transitions into `src/controllers/machine_adder.bv` and `src/controllers/machine_ripple.bv`, keeping only thin adapters and existing flat display projections in `index.rbv`.
Behavior — adder input bits, eight-row table, sum/carry text; ripple operands, bit toggles, carry toggle, three presets, result columns and A/B bit rows are pure state/projections. Defaults, invalid-control behavior, summaries, DOM IDs and transaction entrypoints are preserved; no persistence or single-writer rules changed.
Checks — `tests/controllers/machine_adder.bv` 2/2; `tests/controllers/machine_ripple.bv` 2/2; all controller tests 14/14; `brievc check index.rbv` OK; `make build` wrote `build/index.ll`, `index.wasm` and `index.html`; `make format-check` passed (166 files); `git diff --check`; full Chromium `smoke.cjs` passed including machine lens full-adder/ripple checks, portrait, Academy, memory sidecar and QEMU target runs.
Next — remaining compact-lab/editor controllers and R5 composition-root/documentation cleanup.


## R4 fourth slice · machine lens controller · done · 2026-12-25T14:20:00+01:00 · codex

Baseline and plan — `5247b96` after bit-lab slice; plan [machine-lens-controller](../plans/2026-12-25-135307-machine-lens-controller.md).
Scope — move the machine-lens observation labels and view projection (stage selectors, branch text, reads/phases rows) out of index.rbv into `src/controllers/machine_lens.bv`, leaving `refresh_machine_lens` as a thin adapter that owns document/debug/fixture inputs and calls the projection.
Behavior — machine-lens visibility, stage selection, branch relation/detail, instruction/ALU/write/PC/summary labels, read/phase rows and display flats are pure functions of the trace; defaults and stale-stage behavior, DOM IDs, persistence and transaction entrypoints unchanged; no second writer introduced.
Checks — `tests/controllers/machine_lens.bv` 4/4; full `make test` including build, format-check and Chromium smoke passed.
Next — remaining compact-lab/editor controllers and R5 composition-root/documentation cleanup.


## R4 fifth slice · calculator controller · done · 2026-12-25T22:00:00+01:00 · codex

Baseline and plan — `03a1fff` after machine-lens controller; plan [calculator-controller](../plans/2026-12-25-211500-calculator-controller.md).
Scope — move the word-calculator flat projections (wide binary/hex/unsigned, export allowance, support summary, register display) out of index.rbv into `src/controllers/calculator.bv`, leaving `refresh_calculator` as a thin adapter that owns fixture/sidecar/mode inputs.
Behavior — export ceiling, academy register text, wide fields and support summary are pure functions of width/signedness/registers; conditional academy register display, DOM IDs, persistence and transaction entrypoints unchanged; no second writer introduced.
Checks — `tests/controllers/calculator.bv` 4/4; `brievc check index.rbv` OK; `make format-check` passed (172 files); full `make test` including build, tests and Chromium smoke passed.
Next — remaining compact-lab/editor controllers and R5 composition-root/documentation cleanup.


## R4 sixth slice · editor window projection · done · 2026-12-25T23:15:00+01:00 · codex

Baseline and plan — `7189051` after calculator controller; plan [editor-window-projection](../plans/2026-12-25-222200-editor-window-projection.md).
Scope — move the editor/source-pane presentation out of index.rbv into `src/view/editor_view.bv` (`bodyById`, `currentWindow`, `DerivedView`, `deriveView`), leaving index.rbv with only thin callers and no local defns.
Behavior — portable-source emission, heap-budget note, validation and definition metadata unchanged; conditional full/source display, DOM IDs and single-writer bindings unchanged.
Checks — `tests/view/editor_view.bv` 5/5; `brievc check index.rbv` OK; `make format-check` passed (174 files); full `make test` including build, tests and Chromium smoke passed.
Next — remaining editor/module-tree presentation lookups and R5 composition-root/documentation cleanup.


## R4 seventh slice · module tree presentation · done · 2026-12-25T23:40:00+01:00 · codex

Baseline and plan — `90ce901` after editor window projection; plan [module-rows-projection](../plans/2026-12-26-001500-module-rows-projection.md).
Scope — move the module-tree presentation lookups and `ModuleTreeRow` out of index.rbv into `src/view/module_rows.bv` (lookup functions plus `buildModuleRows`/`moduleBuildSummaryText`/`moduleActiveSummary`/`validProjectModuleName`/`moduleNameTaken`). Model mutations stay in root.
Behavior — module IDs/names/paths/import summaries/rows unchanged; DOM IDs and single-writer bindings unchanged.
Checks — `tests/view/module_rows.bv` 4/4; `brievc check index.rbv` OK; `make format-check` passed (176 files); full `make test` including build, tests and Chromium smoke passed.
Next — remaining composition-root lookups and R5 documentation cleanup.

## R5 first slice · academy attempt-rows controller · done · 2026-12-26T10:59:51+01:00 · codex

Baseline and plan — `501dd71` after module-tree slice; plan [academy-attempt-rows-controller](../plans/2026-12-26-105900-academy-attempt-rows-controller.md).
Scope — move `bestAttemptText` and `nextRequirementText` into `src/controllers/academy_attempt_rows.bv`; `index.rbv` keeps only thin callers (imports, thin `txn open_practice` context).
Behavior — best-attempt text and next-requirement text are pure text projections; DOM IDs, flat bindings, transaction entrypoints and single-writer rules unchanged.
Checks — `tests/controllers/academy_attempt_rows.bv` 3/3; `brievc check index.rbv` OK; `make format-check` passed (178 files); full `make test` including Chromium smoke passed.
Next — remaining composition-root lookups and R5 documentation cleanup; deeper Academy storage-backed slices deferred.

## R5 second slice · academy storage-rows controller · done · 2026-12-26T11:15:00+01:00 · codex

Baseline and plan — `c809346` after attempt-rows slice; plan [academy-storage-rows-controller](../plans/2026-12-26-111500-academy-storage-rows-controller.md).
Scope — move the three Academy row structs and pure helpers (fixtureRowsFor, attemptStatsFromEvidence, attemptRowsForReads, savedAttemptSlotIn, freeAttemptSlotFrom) into `src/controllers/academy_storage_rows.bv`; index.rbv keeps thin storage-backed adapters.
Behavior — fixture/attempt/stats projections are pure functions of the reads/texts; storage reads stay in root; DOM IDs, flat bindings and single-writer rules unchanged.
Checks — `tests/controllers/academy_storage_rows.bv` 4/4; `brievc check index.rbv` OK; `make format-check` passed (180 files); full `make test` incl. Chromium smoke passed.
Next — R5 composition-root/documentation cleanup; remaining composition-root lookups.

## R5 composition root and source checks

See [the closing R5 plan](../plans/2026-12-26-142813-r5-composition-root.md) and [UI structure](../architecture/ui-structure.md). Step labels live in the editor view and the format gate checks the shared Academy map and Briev-only source.

## DATA-002 · active · 2026-12-26T14:31:22+01:00 · codex

The shared Load strip now has a two-byte prediction exercise. See [the slice plan](../plans/2026-12-26-143013-data-002-read-two-bytes.md). Alignment, address calculation and padded records are pending.

## DATA-002 · done · 2026-12-26T15:43:11+01:00 · codex

The shared Load strip teaches byte order, strict alignment and checked field addressing. Inventory examples cover padding, stride, first and last records, bounds and overflow. See [the implementation plan](../plans/2026-12-26-154120-data-002-alignment-and-record-addresses.md). The package gate covers both controllers and the browser exercise.

## DATA-003 · active · 2026-12-26T16:50:33+01:00 · codex

The typed Inventory runner executes submitted loads, arithmetic and watched stores against two fixture indices, retaining the actual block snapshots and byte deltas. The legacy form remains live while the shared editor and save format are wired. See [the implementation plan](../plans/2026-12-26-164822-data-003-authored-inventory.md).

## DATA-003 · done · 2026-12-26T18:36:23+01:00 · codex

Inventory opens on the shared block track from the chapter map and on reload. Authored saves are rescored on both fixtures, with guided watchpoint and history steps. The original form remains accessible and its attempt list is separate. See [the cutover plan](../plans/2026-12-26-183549-data-003-default-inventory.md).

## DATA-004 · active · 2026-12-26T19:07:51+01:00 · codex

The Inventory search exercise traces actual probes and compares growth on sorted shelves. See [the plan](../plans/2026-12-26-190626-data-004-inventory-search.md). The package remains active while evaluating incorporation into block-authored assignments.

## DATA-004 · active · 2026-12-26T20:26:00+01:00 · codex

The Inventory track adds an authored linear scan with checked shelf reads, immediate run feedback and a separate session draft. The grader checks first-match semantics and actual read counts across five shelves. The guided binary trace remains available. Authored binary search needs a way for learners to retain the target, bounds and midpoint together. See [the implementation plan](../plans/2026-12-26-202030-data-004-authored-scan.md).

## DATA-004 · done · 2026-12-26T21:37:31+01:00 · codex

The authored binary search uses the shared Inventory editor. The repair starter
gets stuck when a right move leaves the midpoint in the interval. Scratch
cells show the final interval and preserve values across register reuse.
Runs compare measured SKU reads on the same input and enforce the first-match
result and a logarithmic read ceiling across five fixtures. Linear and binary
drafts save independently on the device.

## FUNC-001 · active · 2026-12-26T22:24:11+01:00 · codex

The ticket-booth chapter adds an authored routine exercise. The learner runs
duplicate pricing, extracts PriceGroup, reuses it with a second group size,
steps through CALL and RET, then modifies the shared price. The draft saves
locally. An inline comparison and nested return repair remain in the package.
