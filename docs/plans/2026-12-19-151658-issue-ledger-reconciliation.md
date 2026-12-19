---
schema: "codex-work-plan/v1"
created_at: "2026-12-19T15:16:58+01:00"
timezone: "Europe/Amsterdam"
status: "completed"
baseline_commit: "cc7ec0f9a2b7675da913ac8654e24ae4c9992f69"
supersedes: []
superseded_by: []
related: ["docs/plans/2026-12-18-172718-briev-gap-github-links.md"]
---

# issue-ledger-reconciliation

## Purpose

Reconcile AssemBLOCK's issue ledger and compiler workarounds with current Briev main, so every known open issue is listed and resolved workarounds are removed.

## Approach and alternatives

Re-run the unrecorded MEM-007 through ACA-003 findings against Briev main f14bb8549; append dated recheck results and new gap records to ISSUES.md; file GitHub issues only for defects that still reproduce; remove unused oneFault selective imports that trigger the current private-type regression; restore project.bv's oneError name now that #307 is fixed.

- Keep unused oneFault aliases and leave the compiler regression as a workaround; rejected because the aliases are dead and current main cannot build tests/academy.bv with them. Rely only on GitHub issue state; rejected because current main still fails several old and new reproductions, including the exact #306 reg struct-literal repro.

## Scope and documentation

ISSUES.md, src/academy.bv, src/execution.bv, src/project.bv, this plan

## Verification

- Focused Briev checks for the reproductions and affected modules; focused brievc test for tests/academy.bv, tests/project.bv and tests/edits.bv; full make test with current Briev main compiler, including Chromium smoke and QEMU fixtures; node docs/implementation/check.cjs --test; node --check smoke.cjs; node tools/check-format.cjs; git diff --check; praetor validate --warn. Confirm ISSUES.md lists the current open briev-lang issues (#280, #287, #289) and the newly filed reproduction issues.

## Results and evidence

- **Reconciliation:** Checked Briev main `f14bb8549` (release `brievc` SHA-256 `dda2a5c89add1e7141ba96f3501c435209767a7ed265736308f324bc07939552`). `ISSUES.md` now lists all currently open `briev-lang` issues (#280, #287, #289, #312, #313, #314, #315, #316), closed linked issues (#300, #303–#307), and dated rechecks for the unrecorded MEM-007 through ACA-003 findings.
- **New reproductions filed:** #314 aggregate-struct parameter copied into a returned struct field emits invalid wasm32 IR; #315 selective `memoryFault: oneFault` alias corrupts shared module types / stack-overflows in a smaller extraction; #316 `reg` first struct-literal field still fails to parse. Each issue includes command, expected/actual and reduced evidence.
- **Closed/fixed findings:** Bool `b-each` row probe passed in headless Chromium; `cargo test --offline --test rbv_issue_303_305` passed compiler and WASM checks (browser phase skipped by the cargo harness without `PLAYWRIGHT_EXECUTABLE`); #307 private-helper reproduction passed, so `src/project.bv` restored the `oneError` name and `src/academy.bv`/`src/execution.bv` dropped dead `oneFault` selective imports. Browser `Int` signed 32-bit range is documented target behavior; reconstructed local `fieldAddress` shadowing probes did not reproduce.
- **Local test repair:** `tests/flow.bv` reused one `jz` document after MOVs zeroed both registers, making both successor sessions take the same branch. `branchDocument(branchKind)` now uses `jz` for the taken case and `jnz` for fallthrough; `tests/flow.bv` passes 11/11.
- **Focused checks:** `brievc check` passed for `src/project.bv`, `src/execution.bv` and `src/academy.bv`; `tests/project.bv` 10/10, `tests/edits.bv` 6/6, `tests/academy.bv` 9/9, `tests/flow.bv` 11/11.
- **Final gates (current Briev main):** `make test` passed: 6/6 format tests, 149/149 Briev tests across 22 suites, 20 legacy fixtures / 38 QEMU target runs, and all Chromium smoke checks. `node docs/implementation/check.cjs --test` passed (59 packages checked, 32 unfinished in scope), `node --check smoke.cjs`, `node tools/check-format.cjs` (44 files), `git diff --check`, `praetor validate --warn` and `brievc freshness` all passed. External logs: `/home/randozart/.cache/assemblock-reconcile/` (full `make-test-2.log`).

## Change history

- 2026-12-19T15:16:58+01:00 — Plan created before implementation.

- 2026-12-19T15:34:04+01:00 — Implemented reconciliation and code cleanup; filed #314-#316; fixed FLOW-001 both-successor fixture; full make test, docs, format, diff, Praetor and freshness gates passed on Briev main f14bb8549. Scope expanded to tests/flow.bv and CHANGES.md after the full gate exposed an invalid both-successor test fixture.
