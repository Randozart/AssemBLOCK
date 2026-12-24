---
schema: "codex-work-plan/v1"
created_at: "2026-12-24T09:18:29+01:00"
timezone: "Europe/Amsterdam"
status: "completed"
baseline_commit: "a03954f"
supersedes: []
superseded_by: []
related: ["docs/implementation/packages/academy-systems.md, docs/architecture/memory-model.md, docs/architecture/execution-model.md, docs/academy-curriculum.md"]
---

# data-001-first-memory-sidecar

## Purpose

Complete DATA-001, the first memory sidecar. Put a numbered byte strip beside the live register track, then teach one load, one store, one read-modify-write and one guarded sale. The same surface must keep a cell's address distinct from the byte stored in it, show register effects separately from memory deltas, reject a short sale without writing, persist the selected cell across reopen, and fault an invalid address without partial mutation. No replacement lab: the sidecar lives in the Academy editor beside the track.

## Approach and alternatives

Add a small `MemoryAction` value to `src/memory.bv` and a pure byte-action adapter in `src/execution.bv` that operates on the existing immutable `AddressSpace`/`MemoryDelta` model and the existing `MemorySession` register carrier. Load returns a register effect and no memory delta; store publishes the exact one-byte delta; read-modify-write loads, adds the explicit request operand, validates the byte range, and only then stores; guarded sale rejects a short request before any store and reports `refused` with the original session and empty delta. Invalid addresses and out-of-range values return `fault` with the original session and no workspace mutation. `src/inspect.bv` gains a pure numbered-strip projection over `InspectMemory` so the browser does not reach into page storage or hand-write byte logic.

Use four new Academy jobs after the current sequence — `memory.load`, `memory.store`, `memory.rmw`, `memory.sale` — each with three observable criteria and compact proof payloads. Seed a deterministic eight-byte region at 0x1000 whose data values are deliberately unlike their addresses (for example 37 at 0x1003). Persist the selected cell in a per-job preference key and include the selection in saved proof payloads so reopening restores the same cell.

- A new separate lab panel (rejected: DATA-001 explicitly asks for a sidecar beside the track and forbids a dedicated replacement lab).
- Reusing `site`/`targ` or pretending loads and stores are already document blocks (rejected: `Document` has no memory instruction kind; DATA-003 owns block-authored record updates).
- Treating a missing byte as zero or letting store mask an out-of-range value (rejected: the sidecar should expose the model's explicit selected/unknown/unmapped and range rules).
- Turning the selected cell into a register index or printing only data (rejected: addresses and stored values must remain visibly distinct).

## Scope and documentation

- Code: `src/memory.bv`, `src/execution.bv`, `src/inspect.bv`, `src/academy.bv`, `index.rbv`, `Makefile`.
- Tests: new `tests/memory/sidecar.bv`, focused additions to `tests/inspect.bv`, `tests/academy.bv`, `tests/academy-store.bv`, and `smoke.cjs` browser coverage for the strip, the four actions, refusal/no-write, invalid-address recovery and selection persistence across reopen.
- Docs: `docs/academy-curriculum.md`, `docs/architecture/memory-model.md`, `docs/architecture/execution-model.md`, `docs/implementation/DEPENDENCIES.md`, `docs/implementation/PROGRESS.md`, and this plan.
- Preserve every prior assignment ID, version, attempt key, Developer lab, mode switch, and existing memory/layout/emission contract. The new strip is additive and only shown for the four sidecar jobs; old lab attempts remain readable.

## Verification

- Pure model tests verify address ≠ data, load register effect with unchanged bytes, store one byte with exact delta and neighbors intact, read-modify-write value and register results, committed sale (3 → 1, r0 = 2), refused sale leaving the complete space and registers unchanged, invalid/out-of-range faults leaving state byte-identical, and selected-cell restoration.
- `brievc test tests/memory/sidecar.bv`, focused `tests/inspect.bv`, `tests/academy.bv`, `tests/academy-store.bv`, plus the existing memory and execution suites.
- `brievc check index.rbv`, `make build`, `make format-check`, `praetor validate --warn`, queue checker `node docs/implementation/check.cjs DATA-001`, `node --check smoke.cjs`, and `git diff --check`.
- Full Chromium smoke with the four sidecar jobs: select a cell, load a data byte unlike its address, store without changing neighbors, read-modify-write, commit then refuse a sale with no write, reject an invalid address without mutation, and reload with the same selected cell.

## Baseline and evidence

Baseline commit `a03954f`; clean tracked tree at plan creation; validated Dec 22 Briev binary is required because the current sibling release binary rejects the unchanged baseline. Evidence will be recorded under portable label `data-001-first-memory-sidecar`; private logs stay outside the checkout.


## Results and evidence

- `src/memory.bv`: added `MemoryAction` and atomic `mapByteRegion`; the sidecar seed region starts at `0x1000` with eight bytes whose data differs from their addresses.
- `src/execution.bv`: added `MemorySidecarOutcome` and `applyMemoryAction` for load, store, read-modify-write and guarded sale. Load changes only `r0`; store returns the exact one-byte `MemoryDelta`; RMW loads, adds the explicit operand, range-checks and then stores; sale commits `request -> stock - request` with `r0` recording the sold count while preserving `r1`/`r2`, or returns `refused` with the original session and no delta. Invalid addresses, out-of-range values, invalid requests and unknown actions return `fault` with no partial mutation.
- `src/inspect.bv`: added `InspectStripCell`/`inspectStrip` projecting a numbered strip with address text, decimal data, hex, state and event highlights separate from register identity.
- `src/academy.bv`, `index.rbv`, `smoke.cjs`: appended `memory.load`, `memory.store`, `memory.rmw`, `memory.sale` at indices 42–45 with three criteria each; added the sidecar beside the register tiles, persisted selection per job, saved `stars:selection` proofs, restored selections on page reload and saved attempts, and isolated the strip from Developer mode. No replacement lab was added.
- Checks: `tests/memory/sidecar.bv` 7/7; `tests/inspect.bv` 17/17; `tests/academy.bv` 34/34; `tests/academy-grade.bv` 15/15; `tests/academy-guide.bv` 12/12; `make build` wrote `build/index.ll`, `build/index.wasm` and `build/index.html`; `make format-check` passed (137 files); `praetor validate --warn`, `node --check smoke.cjs`, queue self-tests/card check and `git diff --check` passed. Full Chromium `smoke.cjs` passed after the final build, including all four sidecar jobs, page-reload selection, saved-attempt reopen, Developer isolation, portrait widths, legacy fixtures and AArch64/RV64 QEMU runs.
- Gap: `tests/academy-store.bv` did not finish within more than 50 minutes in the validated compiler on this host; an unchanged `a03954f` worktree also exceeded a 180 s timeout for the same suite, so this is pre-existing compile-time scaling rather than a sidecar regression. The sidecar's store path was exercised by focused temporary checks (attempt kind LAB, valid/malformed proof shapes and 32 migrated sidecar legacy attempts) and by the browser save/reopen smoke; the full `tests/academy-store.bv` run remains unverified in this session.

Evidence label: `data-001-first-memory-sidecar`.

## Change history

- 2026-12-24T09:18:29+01:00 — Plan created before implementation.
- 2026-12-24T10:52:00+01:00 — Implemented model, strip, jobs, persistence, tests and docs; final build and Chromium smoke passed. Full academy-store suite did not complete due pre-existing compiler scaling.
