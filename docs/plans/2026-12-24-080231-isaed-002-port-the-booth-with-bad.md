---
schema: "codex-work-plan/v1"
created_at: "2026-12-24T08:02:31+01:00"
timezone: "Europe/Amsterdam"
status: "completed"
baseline_commit: "9f54309"
supersedes: []
superseded_by: []
related: ["docs/implementation/packages/academy-machine.md, docs/architecture/execution-model.md, docs/academy-curriculum.md"]
---

# isaed-002-port-the-booth-with-bad

## Purpose

Complete ISAED-002, Port the booth with `.bad`: compare AArch64 flag-based branches with RV64 register branches, constant materialization, upper-bit/signedness boundaries and preserved state; add a `targ` override with a portable fallback; expose an observational target-comparison report where changing one target arm identifies the first divergence, and keep unsupported arms explicitly unavailable.

## Approach and alternatives

Extend `src/compare.bv` with a pure booth boundary model: eight cases (exact, surplus, short, free ticket, empty wallet, large exact, signed below, signed above), per-target observations, first-divergence reporting and an unavailable-arm state. Add a Developer/Academy Inspect panel with normal, changed-RV64 and unavailable-arm modes, target arm text, the retained `targ` override and an explicit "not a proof of equivalence or speed" note. Add real QEMU smoke checks that compile the booth `.bad` source for both targets, run every boundary fixture through a harness checking `r0` and preserved `r1`, and run a `targ` override exercise plus a changed RV64 arm to prove the first divergence. No source is hidden: the override and arm text remain visible.

- Claiming equivalence from a few examples (rejected: the report says observational only). Hiding the override behind portable text (rejected: the `targ` block and each arm are shown). Treating an unavailable arm as a portable match (rejected: it reports unavailable and makes no equivalence claim). Executing untrusted native input (rejected: smoke compiles only trusted booth sources in the existing isolated build path).

## Scope and documentation

src/compare.bv, src/emit.bv, src/runner.bv, src/profiles.bv, index.rbv, tests/compare.bv, Makefile, smoke.cjs, docs/architecture/execution-model.md, docs/academy-curriculum.md, docs/implementation/DEPENDENCIES.md, docs/implementation/PROGRESS.md.

## Verification

- `tests/compare.bv` verifies all eight normal booth fixtures, signed boundaries, preserved `r1`, normal target equality, changed-RV64 first divergence at surplus payment `r0`, unavailable-arm status and the retained `targ` override text.
- `brievc check index.rbv`, `make build`, `make format-check`, `praetor validate --warn`, queue check, `node --check smoke.cjs`, `git diff --check`.
- Full Chromium smoke including the target-comparison panel and real AArch64/RV64 QEMU booth boundary runs, `targ` override/fallback runs and changed-arm divergence.

## Results and evidence

- `src/compare.bv`: added eight booth boundary fixtures, per-target `r0`/`r1` observations, normal/changed-RV64/unavailable arms, first-divergence reporting, target arm text and the retained `targ` override.
- `index.rbv`: added the *Port the booth* comparison panel with normal/changed/unavailable controls, per-case AArch64/RV64 table, first-divergence output, arm text, override text and observational-only note.
- `tests/compare.bv`: verifies all eight normal fixtures, signed boundaries, preserved `r1`, first divergence at surplus payment for the changed RV64 arm, unavailable-arm handling and override retention.
- `smoke.cjs`: adds the comparison-panel checks, eight-case QEMU boundary runs on both targets, and a QEMU `targ` override/fallback exercise with a changed-arm divergence (normal 6/6; changed 6/4).
- Checks: `tests/compare.bv` 3/3, `tests/encoding.bv` 2/2; `brievc check index.rbv` OK; `make build` wrote `build/index.html`, `build/index.ll`, `build/index.wasm`; `make format-check` passed (136 files); `praetor validate --warn` passed; queue check, `node --check smoke.cjs` and `git diff --check` passed. Full Chromium smoke passed including the target comparison and QEMU target-run messages.
- Compiler-boundary note: verification used the validated Dec 22 release binary `../briev-lang/target/release/deps/brievc-997cd94a0f8bef01` with `BRIEV_HOME=../briev-lang`; the current sibling release binary enforces the in-progress integer-division proof migration and rejects unchanged baseline AssemBLOCK.

AI usage note: no benchmark claim is made; this slice reports observational target comparisons and never claims equivalence or speed from examples.

## Change history

- 2026-12-24T08:02:31+01:00 — Plan created; comparison model and target panel implementation followed.

- 2026-12-24T08:55:00+01:00 — Implemented boundary comparison, target arms, retained override, inspect panel, QEMU boundary runs and override divergence; focused suite, build, format, Praetor, queue check and full Chromium smoke passed.
