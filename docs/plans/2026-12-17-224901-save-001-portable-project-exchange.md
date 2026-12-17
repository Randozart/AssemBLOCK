---
schema: "codex-work-plan/v1"
created_at: "2026-12-17T22:49:01+01:00"
timezone: "Europe/Amsterdam"
status: "completed"
baseline_commit: "bd1546c"
supersedes: []
superseded_by: []
related: ["docs/plans/2026-12-17-221026-reg-001-profile-register-banks.md", "docs/plans/2026-12-17-142746-core-002-typed-program-identities.md"]
---

# save-001-portable-project-exchange

## Purpose

Implement the v1 portable project exchange contract: deterministic JSON encoding, strict bounded decoding with path diagnostics, duplicate-ID/reference/next-ID validation, safe asset paths, versioned migration boundaries and round-trippable fixtures, including the documented shipment example and a program longer than four instructions.

## Approach and alternatives

Add `src/project.bv` with typed v1 `Project`/module/body/fixture/asset records, `defaultProjectLimits`, `encode(project)`, `decode(bytes, limits)`, `validateProject`, and `documentToProject` / `projectToDocument` adapters for the existing typed Document. Decode uses `std/json` for strict JSON parsing, explicitly checks every object for duplicate/unknown fields and path-local errors, and validates semantics only after shape decoding. Encode validates first and emits canonical UTF-8 JSON with stable key order and documented compact instruction records, matching the reviewed shipment fixture byte-for-byte.

- Reusing a single ad-hoc flat list of slots or legacy integer encodings was rejected because v1 requires stable positive decimal IDs, references and versioned migration. A generic JSON pass-through was rejected because unknown fields, duplicate keys, references, next-ID marks and unsafe asset paths must be rejected before a candidate project can replace live state.
- The current app has one module; the v1 schema preserves a modules array, while `projectToDocument` flattens bodies for the current Document adapter and `documentToProject` creates one module. No hidden target profile is inferred from UI tracks; profiles are explicit array entries.

## Scope and documentation

`src/project.bv`, `tests/project.bv`, `tests/projects/` fixtures and schema notes, `Makefile`, `docs/architecture/project-format.md`, `README.md`, `ISSUES.md` if a compiler workaround is needed, and implementation/queue records.

## Baseline and constraints

- AssemBLOCK baseline `bd1546c` (REG-001 complete) with a clean tracked tree.
- Briev checkout `ebfa36c74` has unrelated external dirty edits and a pinned release binary SHA-256 `3df3ececf927858526662f8cdfca9a30fee1c97b100db20cabe7056692b275e0`; do not rebuild or modify it.
- Current `Document` stores `revision`, `nextId: Int`, `entryBodyId`, bodies and definitions. v1 uses canonical decimal strings for IDs, nextId and machine-sized values. `schema` is the JSON integer `1`.
- v1 extensions beyond the minimal example are documented in `project-format.md`: optional root `definitions` (`{id,name,body}`), optional instruction `authored`, typed target override objects containing a one-step `sequence` and declared `effects`, typed fixture records and asset records (`path`, `sha256`, `size`). Empty optional fields are omitted so the shipment fixture matches the documented example exactly.
- Decoding is bounded by `ProjectLimits` (byte count, JSON depth, collection counts, string length and ID digit length) and stops at the first path-local diagnostic.

## Interfaces and risks

- `src/project.bv` exports `ProjectLimits`, `Project`, `ProjectModule`, `ProjectFixture`, `ProjectAsset`, `defaultProjectLimits()`, `encode(project) -> Result<String, List<Diagnostic>>`, `decode(bytes, limits) -> Result<Project, List<Diagnostic>>`, `validateProject(project, limits)`, `documentToProject(...)`, `documentToProjectAuto(...)` and `projectToDocument(project)`.
- `decode` checks JSON syntax/UTF-8 via `std/json`, nesting depth, object duplicate keys and allowed fields, required types, typed operand payloads, instruction operation/override shapes, then validates global IDs, high-water nextId, references, entry, profiles, fixtures, asset path safety/digests and limits. Diagnostic subjects are JSON paths such as `$.modules[0].bodies[0].instructions[1].args[2].imm`.
- `encode` accepts only valid v1 projects and serializes stable key order, LF endings and canonical escaping. `tests/projects/shipment.json` is the reviewed export target; `tests/projects/long.json` carries more than four instructions.
- Falsifying tests: decoding the documented shipment example must re-encode to identical bytes; a six-instruction project must restore into a Document with six instructions; duplicate IDs, unsafe asset paths (`../`, absolute, URL-like), future schema versions, duplicate JSON keys, unknown fields, bad references, bad nextId marks and oversized inputs must fail with specific path diagnostics and leave callers' live state untouched. `projectToDocument` must not mutate input data.

## Verification

- Focused: `brievc test tests/project.bv`; existing CORE-002/ISA/EDIT/RUN/SRC/UI/ISA-002/REG-001 tests.
- Full: `make test` (Briev suites and browser/QEMU suites); `node docs/implementation/check.cjs --test`; `node --check smoke.cjs`; `git diff --check`; `praetor validate --warn --target src`; root `praetor validate --warn`.

## Results and evidence

- Added `src/project.bv` with `ProjectLimits`, `Project`, `ProjectModule`, `ProjectFixture`, `ProjectAsset`, `defaultProjectLimits`, `encode`, `decode`, `validateProject`, `documentToProject`, `documentToProjectAuto` and `projectToDocument`. The decoder uses `std/json`, enforces byte/depth/collection/string/ID limits, rejects duplicate JSON keys and unknown fields, validates typed operand payloads and target override sequences, and reports the first failure as a JSON path diagnostic.
- Implemented the full v1 identity/reference contract: positive canonical decimal IDs unique across modules, bodies, instructions, definitions and fixtures; `nextId` strictly above the numeric high-water mark; entry/definition/call references resolved; profile IDs explicit and unique; fixture records typed; asset paths relative, clean and fetch-free with lowercase 64-hex digests and canonical sizes; duplicate asset paths rejected. The migration boundary rejects non-v1 schemas and leaves unknown versions undecoded/downloadable unchanged.
- Added canonical JSON encoding with stable key order and compact instruction records matching the documented example byte-for-byte. Added `tests/projects/shipment.json` (the exact example), `tests/projects/long.json` (six instructions), and `tests/projects/README.md` documenting the v1 fixture schema and canonical rules. `tests/project.bv` covers exact shipment round-trip, six-instruction restoration, rich definitions/overrides/authored/profiles/fixtures/assets round-trip, duplicate keys/IDs, future schemas, bad references/operands, unsafe paths/digests/duplicates, limits and invalid-project encode refusal. `Makefile` runs the new suite.
- Review-tree verification: `make test` passed 57 Briev tests (9 CORE-002 + 8 ISA-001 + 6 ISA-002 + 5 REG-001 + 8 SAVE-001 + 6 EDIT-001 + 7 RUN-001 + 4 SRC-001 + 4 UI-001), 20 legacy fixtures with 38 QEMU AArch64/RV64 target runs, five-instruction real-target checks, the portrait editor suite, `registerBanks`, the calculator and legacy browser checks. `node docs/implementation/check.cjs --test`, `node --check smoke.cjs`, `git diff --check`, `praetor validate --warn --target src` and root Praetor validation passed.
- Briev was not rebuilt or modified; pinned release binary remains SHA-256 `3df3ececf927858526662f8cdfca9a30fee1c97b100db20cabe7056692b275e0`. The `reg` reserved-identifier finding is recorded as GAP-2026-12-17-06 in `ISSUES.md`.

## Change history

- 2026-12-17T22:49:01+01:00 — Plan created before implementation; SAVE-001 claimed active.
- 2026-12-17T23:02:00+01:00 — Completed — v1 project encode/decode/validation, path diagnostics, canonical fixtures, limits and version boundary verified; next package SAVE-002.
