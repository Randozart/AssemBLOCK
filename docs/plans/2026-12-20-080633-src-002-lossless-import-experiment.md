---
schema: "codex-work-plan/v1"
created_at: "2026-12-20T08:06:33+01:00"
timezone: "Europe/Amsterdam"
status: "completed"
baseline_commit: "69d4751652761a06ad1c2425a7d37c44749f860d"
supersedes: []
superseded_by: []
related: []
---

# src-002-lossless-import-experiment

## Purpose

Run the SRC-002 lossless import experiment without changing AssemBLOCK's structured-project authority. Prove byte-exact source retention, owned byte ranges, isolated range patches, opaque/unknown regions with simulation disabled, external-change conflict preservation, and rebuild from source data without editor layout state. Record a dated source-first adoption decision.

## Approach and alternatives

- **Exact byte carrier.** Treat UTF-8/ASCII `.bad` source as a Briev `String`, whose `Length`, `byte_at`, indexing and slicing are byte-addressed. Preserve the exact input string as `originalBytes`; never normalize line endings, trailing space, comments, macros or unknown syntax.
- **Cover every byte with ranges.** `importSource` emits ordered half-open `SourceRange` records for indentation, body content, trailing whitespace and line endings. Bodies are classified as header, label, instruction, declared call, definition, site group/row, comment, macro, raw block or opaque. Ranges are measured on the unchanged input, so patch output can copy every untouched slice verbatim.
- **Ownership-based patching.** `patch(originalBytes, expectedDigest, ownedRanges, edits) -> PatchOutcome` matches each `SourceEdit` by unique range id and exact `expectedBytes`. It validates unique, sorted, non-overlapping, in-bounds ranges, rejects stale/unknown/duplicate edits, and composes from the original slices plus replacements. This directly enforces isolated edits and CRLF/comment/macro/raw/site preservation.
- **Freshness fingerprint.** Compute a deterministic 64-bit content fingerprint as four 16-bit mixed lanes so it stays within the browser's signed 32-bit `Int` domain. This is change detection, not authentication; a future source-first persistence decision requires a cryptographic digest.
- **Conflicting copies.** A digest mismatch returns `Conflict` with `currentBytes` (the externally changed input bytes) and `candidateBytes` (the best-effort local patch when ranges/edits are structurally valid), plus expected/actual digests. Nothing is published or overwritten.
- **No layout state.** The import/patch boundary accepts only bytes, digest, ranges and edits. No editor selection, scroll, open tracks, viewport or project layout type appears in the API. Re-importing patched bytes reconstructs equivalent structured metadata from bytes alone.
- **Keep structured projects authoritative.** No `index.rbv` or `project.bv` path switches storage format. The experiment lives in `src/import.bv` and `tests/roundtrip/`; a separate adoption memo records whether evidence supports migration.

### Alternatives rejected

- **Regex/line-normalizing parser:** cannot preserve CRLF, trailing space or unknown syntax byte-for-byte.
- **Directly mutating the stored string with offset edits:** makes overlap/stale-range behavior ambiguous and cannot preserve both conflicting copies.
- **Adopting source-first in this package:** the experiment intentionally treats unknown/macro/raw effects as opaque and has no full `.bad` parser, so migration would break simulation and library semantics.
- **Cryptographic SHA-256 in Briev now:** the released browser `Int` is signed 32-bit and has no stdlib SHA-256 surface; a correct portable 256-bit implementation would add substantial risk without changing the experiment's byte-preservation conclusion.

## Scope and documentation

- New `src/import.bv`: `SourceRange`, `SourceEdit`, `ImportSummary`, `ImportedSource`, `PatchedSource`, `PatchConflict`, `PatchOutcome`, `importSource`, `contentDigest`, `rangeBytes`, `opaqueRanges`, `rebuildImported`, validation and patch composition.
- New `tests/roundtrip/import.bv` plus optional `tests/roundtrip/README.md`: canonical LF, CRLF/mixed trivia, comments, macro block, raw block, target site rows, opaque unknown line, label rename, isolated edits, multi-edit rebuild, digest mismatch conflict and invalid-range/edit negatives.
- New dated decision document under `docs/decisions/` linked from `docs/architecture/source-generation.md` and `docs/architecture/project-format.md`.
- Update `Makefile`, `README.md`, `CHANGES.md`, `docs/implementation/DEPENDENCIES.md`, `docs/implementation/PROGRESS.md` and the SRC-002 card references if needed.

## Results and evidence

Implemented on the baseline tree and verified by the full gate. `src/import.bv`
exposes `importSource`, `contentDigest`, `rangeBytes`, `opaqueRanges`, `patch`,
and `rebuildImported`. The importer preserves original bytes, creates exact
contiguous range coverage (indent/body/trailing/newline), classifies known rows,
keeps macro/raw/unknown lines editable but opaque and disables simulation while
any opaque range exists. `patch` enforces digest freshness, range validity and
exact expected bytes, composes from original slices, and returns dual-copy
conflicts on stale external bytes.

The dated [source-first adoption decision](../decisions/2026-12-20-src-002-source-first-adoption.md)
**defers** source-first storage. Structured v1 JSON remains authoritative
because the prototype intentionally leaves macro/raw/unknown effects opaque, its
64-bit fingerprint is not cryptographic, and digest mismatches require a merge
policy/UI before migration.

Evidence: `tests/roundtrip/import.bv` passed **11/11**; full `make test` passed
format 6/6 over 52 files, **26 Briev suites with 197/197 tests**, Chromium smoke,
and 20 legacy fixtures with 38 QEMU AArch64/RV64 runs. `brievc check`, docs
queue self-tests, `node --check smoke.cjs`, `praetor validate --warn` and
`git diff --check` passed. Portable evidence label:
`src-002-lossless-import-experiment`.

### Verification checklist

- `brievc check src/import.bv`; focused `brievc test tests/roundtrip/import.bv`.
- Byte parity: no-edit patch returns the exact original bytes for LF, CRLF, comments, macros, raw code, site rows and a no-final-newline sample; all input bytes are covered by non-overlapping ranges.
- Isolation: single edits to instruction, comment, label/rename, site row, macro line and raw line change only the targeted slice; CRLF bytes and opaque neighbors remain exact.
- Opaque semantics: unknown/macro/raw regions produce diagnostics and `simulationEnabled=false`; editing an opaque line to a known instruction can restore `simulationEnabled=true` on re-import.
- Conflict: stale digest returns `Conflict`, preserves exact current external bytes and tentative local candidate bytes, and never returns `Applied`; stale expected text, duplicate/unknown range ids, overlapping/out-of-bounds ranges and duplicate edits are refused.
- Rebuild: multiple non-overlapping edits rebuild a candidate from bytes/ranges/edits only, re-import matches metrics without any layout input, and digest is deterministic/sensitive to CRLF, comments and byte changes.
- Repository gates: `make test`, `node docs/implementation/check.cjs --test`, `node --check smoke.cjs`, `praetor validate --warn`, `git diff --check`, plus plan/decision/handoff consistency.

Falsifier for any claimed preservation: a patch that alters one byte outside its targeted range, normalizes CRLF, drops trivia, accepts an ambiguous overlap, returns a conflict without both copies, or changes simulation eligibility for untouched opaque text fails the experiment and blocks adoption.

## Change history

- 2026-12-20T08:06:33+01:00 — Plan created before implementation.
- 2026-12-20T08:24:23+01:00 — Full gate and docs checks passed; adopted the deferred-storage decision and marked SRC-002 complete.
