---
schema: "codex-work-plan/v1"
created_at: "2026-12-18T12:53:21+01:00"
timezone: "Europe/Amsterdam"
status: "done"
baseline_commit: "a381ee2aa9916441867c54bc2121f458d8e7df9c"
supersedes: []
superseded_by: []
related: ["docs/plans/2026-12-17-232332-save-002-autosave-independent-copies.md"]
---

# save-002-remove-webstack-workarounds

## Purpose

Remove the browser workarounds added during SAVE-002 now that the Briev compiler
fixes are implemented and verified in the separate compiler worktree.

The prerequisite compiler branch is `fix/webstack-project-persistence-gaps` in
`/home/randozart/Desktop/Projects/briev-lang-gaps`, with verified head
`3ce3f340b` (GAP-07 cast width, GAP-08 JSON/tail/sret lowering, GAP-09
transaction/struct ABI and the sret escape follow-up). Its clean quick gate
passed 4592/4592 tests and release wasm32 parity passed 9/9.

## Scope

1. **GAP-07 — remove the String → Int byte parsers.**
   - `src/project.bv` and `src/storage.bv`: delete `parseDecimalInt` and use
     the `to_int` cast after the existing canonical-decimal validation.
   - `index.rbv`: delete `parseStatusInt` and use `to_int` inside the remaining
     status text handling (or remove that text handling where the typed
     outcome replaces it).
   - Keep validation before conversion so malformed text still fails as a
     project/storage diagnostic rather than relying on cast behaviour.

2. **GAP-08 — remove the 16 KiB browser project guard.**
   - `index.rbv`: remove `MAX_BROWSER_PROJECT_BYTES`, the autosave pause,
     the import rejection, and the **Large draft** UI state.
   - `smoke.cjs`: replace the guard assertion at 512 instructions with an
     actual 512-instruction autosave, reload/recovery and paste-import check.
   - Update active docs (`docs/AGENT_GUIDE.md`,
     `docs/architecture/project-format.md`, `README.md` if applicable,
     `CHANGES.md`, `ISSUES.md`) so they no longer describe a live guard.

3. **GAP-09 — remove the primitive transaction snapshots and ABI workarounds.**
   - Replace the `autosaveAttempt`, `recoverSnapshot`, `importProjectSnapshot`,
     `forkAttempt` and snapshot-helper status/JSON strings with typed
     `Result`, `SaveOutcome` and `RecoveryOutcome` flow where the compiler now
     supports it.
   - Let transactions match imported `Result<Project, List<Diagnostic>>`
     values, read the resulting project/struct fields, and call project/storage
     helpers directly.
   - Remove the unconditional "Validating project…" state write and verify
     conditional-only transaction writes still commit.
   - Remove the `boot_project` foreign-string-length workaround comment and
     exercise direct active-copy restoration with `copy-N`.

## Approach

- First remove the two simpler workarounds and update the browser regression so
  the 512-instruction path is proven end-to-end with the fixed compiler.
- Then replace one transaction adapter at a time with typed flow, running the
  focused Briev and Chromium checks after each change.
- Preserve the existing pure `src/project.bv` and `src/storage.bv` contracts:
  they remain the behavioural oracle. Changes in `index.rbv` should remove
  adapter complexity without changing persistence semantics.
- Keep `test`/`build` commands pointed at the fixed compiler through
  `BRIEV_ROOT`; do not modify the sibling compiler from this worktree.

## Alternatives and tradeoffs

- **Keep the primitive snapshot adapters after fixing the compiler** — rejected:
  the user explicitly asked to remove the workarounds, and leaving them would
  continue to conceal regressions in the new ABI support.
- **Rewrite storage/project logic in `index.rbv`** — rejected: the pure modules
  already have dedicated unit tests and are the right boundary; only the
  browser transaction adapters should change.
- **Keep a smaller literal/browser fallback guard** — rejected unless the
  fixed JSON parser still fails at the 512-instruction UI limit; that would be a
  compiler defect to record, not a permanent AssemBLOCK guard.

## Affected contracts and documentation

- Application/UI: `index.rbv`, `smoke.cjs`, `Makefile` only if needed for
  compiler-root-free test wiring.
- Pure modules: `src/project.bv`, `src/storage.bv` and their suites
  `tests/project.bv`, `tests/storage.bv`.
- Documentation: `ISSUES.md` (close GAP-2026-12-17-07/08/09 with the fixed
  compiler evidence), `docs/AGENT_GUIDE.md`,
  `docs/architecture/project-format.md`, `docs/implementation/PROGRESS.md`,
  `docs/implementation/DEPENDENCIES.md`/queue state if the package is reopened,
  `CHANGES.md` and this plan.

## Verification

- `make build BRIEV_ROOT=/home/randozart/Desktop/Projects/briev-lang-gaps`.
- `make test BRIEV_ROOT=/home/randozart/Desktop/Projects/briev-lang-gaps NODE_PATH=/home/randozart/Desktop/Projects/briev-lang/node_modules`
  (all Briev suites, QEMU targets and Chromium smoke).
- Focused browser checks: 512-instruction autosave, reload/recovery, paste
  import, fork, quota/conflict protection and layout.
- `node docs/implementation/check.cjs --test`, `node --check smoke.cjs`,
  `git diff --check`, Praetor validation for changed source roots.

## Results and evidence

- Compiler worktree `briev-lang-gaps` on `fix/webstack-project-persistence-gaps`
  completed at `793ad7ecb`: quick gate 4593/4593
  (`target/gate-results/20261218T132425Z-bd632184839e/manifest.json`),
  `wasm32_parity` 9/9, `ir_skeleton` 3/3 (21 fixtures), conformance sweep 1
  passed. The final compiler follow-up also fixed hoisted-sret hidden-argument
  ordering so non-self calls to tail-recursive sret defns keep the state prefix.
- AssemBLOCK Briev suites: 64/64 passed across CORE-002, ISA-001, ISA-002,
  REG-001, SAVE-001, SAVE-002, EDIT-001, RUN-001, SRC-001 and UI-001.
- Chromium smoke passed: 512-instruction autosave, reload, export, clear and
  paste-import; 20 legacy fixtures with 38 QEMU target runs; five-instruction
  AArch64/RV64 checks; portrait editor and `.bad` downloads.
- `node docs/implementation/check.cjs --test`, `node --check smoke.cjs`,
  `git diff --check`, `praetor validate --warn --target src` and
  `praetor validate --warn --target docs` passed.
- No size guard, byte parser or primitive status snapshot remains in the
  AssemBLOCK browser persistence path. The separate shared-root private-helper
  namespace collision remains a compiler limitation; `projectError` stays
  renamed.

## Change history

- 2026-12-18T12:53:21+01:00 — Plan created before implementation.
- 2026-12-18T14:40:00+01:00 — Workarounds removed and verified; plan completed.
