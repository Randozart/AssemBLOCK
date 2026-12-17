---
schema: "codex-work-plan/v1"
created_at: "2026-12-17T18:23:17+01:00"
timezone: "Europe/Amsterdam"
status: "completed"
baseline_commit: "bbec3cefc1ecafdc0f0b47e43bca9174709ded6a"
supersedes: []
superseded_by: []
related: ["docs/plans/2026-12-17-174518-run-001-ordered-execution.md", "docs/plans/2026-12-17-173518-edit-001-ordered-commands.md"]
---

# src-001-ordered-source-emission

## Purpose

Walk the ordered Document to produce deterministic portable source bytes, byte spans, typed target alternatives and diagnostics, and remove duplicated source assembly from the UI.

## Approach and alternatives

Add src/emit.bv with EmitResult, SourceSpan, ProfileSource, EmitFragment and emit(document, profiles); render portable source with per-instruction and grouped-alternative spans; expand inline calls into target-profile sources with provenance; reject unresolved calls; route index.rbv source/preview/line helpers and download source through emit; add tests/emit.bv plus a five-instruction real-target compile check in smoke.cjs.

- Leaving source assembly duplicated in index.rbv was rejected because byte spans and target alternatives would drift. Moving target rendering back into the UI was rejected because the emitter owns deterministic byte output and profile provenance.

## Scope and documentation

src/emit.bv, index.rbv, tests/emit.bv, Makefile, smoke.cjs, architecture/source-generation docs, implementation records and the SRC-001 plan.

## Verification

- tests/emit.bv golden bytes for existing fixtures, target alternatives, spans, fifth instruction, repeated call sites and unresolved calls; make test (all Briev suites, 20 legacy fixtures, 38 QEMU runs plus five-instruction AArch64/RV64 target checks and browser checks); node docs/implementation/check.cjs --test; praetor validate --warn; git diff --check.

## Results and evidence

- Added `src/emit.bv` with `EmitResult`, `SourceSpan`, `ProfileSource`, `EmitFragment`, `emit`, `instructionLine` and `renderPreview`. Portable output preserves authored text and ordered instruction IDs, emits grouped ADD-double site regions with both target alternatives, includes referenced inline definitions, and rejects unresolved calls before returning source bytes. Requested AArch64/RV64 profiles expand inline calls with call-path provenance; unsupported profiles are diagnosed while portable bytes remain available.
- `index.rbv` now routes source pane/download bytes, row text and target previews through the emitter, removes duplicated source assembly helpers and surfaces emitter diagnostics through `modelError`.
- `tests/emit.bv` covers CORE-001 golden bytes, both target alternatives, symbolic authored bytes, repeated call sites with distinct spans, fifth-instruction ordering, unresolved-call rejection and unsupported profiles.
- `smoke.cjs` compiles and compares the five-instruction AArch64/RV64 sources with real target tools, extending coverage beyond the preview catalogue.
- Verification on the final review tree: `make test` passed 30 Briev tests (9 CORE-002 + 8 ISA-001 + 6 EDIT-001 + 3 RUN-001 + 4 SRC-001), 20 legacy fixtures with 38 QEMU target runs, the five-instruction AArch64/RV64 checks, the portrait/editor check and the `editModel` and `executionView` browser checks. `node docs/implementation/check.cjs --test`, `node --check smoke.cjs`, `git diff --check`, `praetor validate --warn --target src` and root Praetor validation passed.
- Compiler workarounds remain tracked in `ISSUES.md` GAP-2026-12-17-02 / https://github.com/Randozart/briev-lang/issues/300.

## Change history

- 2026-12-17T18:23:17+01:00 — Plan created before implementation.
- 2026-12-17T18:24:56+01:00 — Completed — deterministic portable/target emission, spans, inline expansion, diagnostics and UI integration verified; next package UI-001.
