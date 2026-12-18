---
schema: "codex-work-plan/v1"
created_at: "2026-12-18T21:45:20+01:00"
timezone: "Europe/Amsterdam"
status: "completed"
baseline_commit: "809c4a4a9e0bff54e34ddc38bb7b51e79e08df38"
supersedes: []
superseded_by: []
related: ["docs/plans/2026-12-18-212145-mem-002-typed-reads-writes.md"]
---

# code-cleanup-and-format-gate

## Purpose

Address the formatting and clarity friction identified in the code review
without doing a risky architectural rewrite. Add a repository-native formatting
gate, fix current hygiene violations, and simplify a small set of places where
finite-value dispatch or memory-page mechanics are noisier than necessary.
Behavior and public APIs remain unchanged.

## Baseline and scope

Baseline is clean `main` at `809c4a4` (MEM-002 complete). The compiler's
`brievc fmt` currently fails to re-parse its own output on the repository's
current `defn`/`when`/`match` forms (for example `src/memory.bv`,
`src/project.bv` and `index.rbv`), so we will not apply a broken formatter.
Instead, add a small, tested, non-destructive checker for objective formatting
rules and clean the current violations by hand.

In scope:
- `tools/check-format.cjs` and its unit tests; wire `make format-check` into
  `make test`.
- Current whitespace, duplicate-blank-line and overlong-code-line violations.
- `src/memory.bv`: use `match` for width/access dispatch, derive support from
  the width limit, centralize page geometry, remove a redundant local alias and
  avoid allocating a 32-byte page merely to report an uninitialized read.
- `src/academy.bv` and `src/emit.bv`: use `match` for finite assignment/profile
  dispatch.
- Contributor-facing formatting guidance in `docs/AGENT_GUIDE.md` and the
  verification command in `README.md`.

Out of scope: splitting `index.rbv`, rewriting the `edit` transaction, testing
whether old compiler workaround comments are stale, changing project/memory
formats, or changing MEM-002 behavior. Those remain follow-up candidates.

## Design

- The checker scans `src/**/*.bv`, `tests/**/*.bv`, `index.rbv` and repository
  CJS tools/tests, excluding generated build output and `node_modules`. It
  enforces LF line endings, exactly one trailing newline, no trailing
  whitespace, no tabs in Briev sources, and no consecutive blank lines.
- For `.bv`/`.rbv`, enforce a 120-column budget on *code* by stripping string
  literal contents and `//` comments before measuring. This allows long prompt
  strings while catching sprawling struct literals and conditions. The
  `<view>` section of `index.rbv` is exempt because it contains intentionally
  dense HTML/CSS; code before it is still checked.
- The checker is read-only and has unit tests for pass/fail cases so the rule
  implementation is itself verified. `make test` runs `format-check` before
  compiling/testing so the rule cannot silently rot.
- In `src/memory.bv`, `match` will replace finite dispatch chains where it
  improves intent: `addressLimit(width)` and `regionAllows(region, access)`.
  Guard clauses with different diagnostics in `map`, `load` and `store` remain
  `when` because early returns are clearer there. `pageSize()` and offset
  helpers replace repeated page-geometry literals; a missing read page uses an
  empty byte list sentinel rather than allocating 32 zeroes, while stores still
  materialize and initialize full pages.
- In `src/academy.bv`, `assignmentById`, `assignmentIndexById` and the final
  assignment selector in `fixturesFor` use string `match`. In `src/emit.bv`,
  `profileName(target)` uses integer `match`. The long `edit` txn is not
  mechanically converted; its real cleanup requires extracting decision logic
  into pure intents and is deliberately deferred.
- Wrap long non-string lines in `src/edits.bv`, `src/project.bv` and code
  portions of `index.rbv`; fix trailing whitespace and duplicate blank lines.
  Do not churn lines containing long human-readable prompts or dense template
  markup unless required by the checker.

## Alternatives and tradeoffs

- **Use `brievc fmt` and enforce it** — rejected for now because the current
  compiler formatter fails its own re-parse on standard repository syntax.
  Revisit once the compiler formatter is fixed; the new checker is compatible
  with later adoption.
- **Automatically rewrite all files from a custom formatter** — rejected:
  implicit whitespace rewriting is riskier than objective read-only checks and
  can obscure behavior-changing diffs.
- **Enforce 120 columns on raw lines** — rejected: prompt strings and HTML/CSS
  are legitimately long and wrapping them would hurt readability or alter
  content. Measuring code outside string literals targets the actual smell.
- **Convert every `when` chain to `match`** — rejected: validation guard
  clauses are clearer as early-return `when`; only finite value dispatch
  benefits from `match`.
- **Refactor the large `edit` dispatcher now** — deferred: worthwhile, but it
  mixes state mutation and command selection and deserves its own focused
  behavior-preserving change with tests rather than being hidden in a style
  pass.

## Affected contracts and documentation

- `tools/check-format.cjs`, `tools/check-format.test.cjs`, `Makefile` — formatting
  rules and automated enforcement.
- `src/memory.bv`, `src/academy.bv`, `src/emit.bv` — internal clarity only; no
  exported signature or diagnostic behavior changes.
- `src/edits.bv`, `src/project.bv`, `index.rbv`, tests — line wrapping and
  whitespace hygiene.
- `docs/AGENT_GUIDE.md` — contributor formatting rules and `make format-check`.
- `README.md` — verification note for the formatting gate.

## Verification and falsifiers

- Checker self-tests: valid source passes; tabs, CRLF, missing/extra final
  newline, trailing whitespace, duplicate blank lines, and long code lines fail;
  long string literals and `<view>` markup are exempt.
- Run `make format-check` and focused suites:
  `tests/memory/address-space.bv`, `tests/memory/typed-access.bv`,
  `tests/academy.bv`, `tests/emit.bv`, `tests/edits.bv`.
- Run full `make test` (Briev suites, legacy/QEMU, Chromium smoke),
  `node docs/implementation/check.cjs --test`, `node --check smoke.cjs`,
  `git diff --check`, and `praetor validate --warn`.
- Falsifiers: the checker accepts an explicit formatting violation; a valid
  long prompt string is rejected; memory load/store behavior changes; Academy
  assignment mappings or profile names change; any wrapped format edit alters
  emitted or executed behavior.

## Results and evidence

- Added `.editorconfig`, `tools/check-format.cjs` and six self-tests in
  `tools/check-format.test.cjs`. `make format-check` is now a prerequisite of
  `make test`; the checker enforces LF/final-newline/trailing-whitespace/tab,
  duplicate-blank-line and 120-column code-width rules (strings, comments and
  `<view>`/`<style>` markup excluded) across 33 files.
- Fixed all existing formatting violations and wrapped long code signatures,
  calls, conditions and struct literals without changing behavior.
- `src/memory.bv` now uses `match` for `addressLimit` and `regionAllows`,
  derives width support from the limit, centralizes page geometry, removes the
  redundant `candidate` alias, avoids allocating a page on missing reads, and
  keeps validation guard clauses as readable `when` early returns.
- `src/academy.bv` and `src/emit.bv` use `match` for finite assignment/profile
  dispatch. `src/edits.bv` now shares `instructionWithId` and `nextDocument`
  helpers, which removed duplicated instruction copies, dead `normalizedCall`
  code and repetitive revision construction. `src/project.bv` shares
  three/two-register operand helpers.
- Documentation updated in `docs/AGENT_GUIDE.md` and `README.md`.
- Verification: `make test` passed with the new formatting gate (6/6 checker
  tests, 33 files clean), **100/100 Briev tests across 15 suites**, 20 legacy
  fixtures with 38 QEMU target runs, and all Chromium smoke cases.
  `node docs/implementation/check.cjs --test`, `node --check smoke.cjs`,
  `git diff --check` and `praetor validate --warn` passed.

## Change history

- 2026-12-18T21:45:20+01:00 — Plan created before implementation.
- 2026-12-18T22:04:37+01:00 — Cleanup and formatting gate complete and verified.
