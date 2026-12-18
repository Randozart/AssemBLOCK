---
schema: "codex-work-plan/v1"
created_at: "2026-12-18T20:47:48+01:00"
timezone: "Europe/Amsterdam"
status: "completed"
baseline_commit: "44a2ed001ae3536a7f73d4bf127d19579648d098"
supersedes: []
superseded_by: []
related: ["docs/plans/2026-12-18-200646-dbg-001-breakpoints-deterministic-stepping.md", "docs/plans/2026-12-18-185316-flow-002-control-flow-graph.md"]
---

# aca-002-number-guessing-campaign

## Purpose

Implement ACA-002: add a seeded number-guessing assignment to the Academy
campaign, with low/exact/high comparison verdicts, a deterministic guess
sequence trace, bounded execution that reports timeout without losing the
user's attempt, and a fourth unlocked stage that uses the shared typed editor
and Graph/debugger views. Also fix the Academy stage strip overlapping the
assignment title, prompt and hint because the global centered `nav` rule was
applying to `.academyStages`.

## Baseline and scope

Baseline is clean `main` at `44a2ed001ae3536a7f73d4bf127d19579648d098`
(DBG-001 complete). Academy currently has three hardcoded stages, four-step
`assignmentAt` dispatch, and `.academyStages` inherits `position:absolute;
left:50%; transform:translateX(-50%)` from the site header `nav`, placing the
stage strip over the assignment text above 760 px.

Affected files: `src/academy.bv` (fourth assignment, seeded fixture helper,
guess trace, bounded guess evaluation budget), new `lessons/guess/`,
`index.rbv` (fourth stage state/markup and scoped Academy stage layout),
`tests/academy.bv`, `smoke.cjs`, `README.md`, `docs/architecture/execution-model.md`,
queue and handoff records.

## Design

- Add `ACADEMY_ASSIGNMENT_COUNT = 4` and assignment `guess` at index 3.
  The fixture contract is `r0 = guess`, `r1 = seeded secret`; the expected
  verdict in `r0` is `0` for low, `1` for exact, `2` for high, while `r1`
  remains the secret. Criteria are comparison correctness, termination (each
  guess exits and preserves `r1`), and compactness (8 executed steps).
- Add `GuessTrace`, `guessSecret(seed)`, and
  `guessFixture(seed, guesses) -> GuessTrace`. The secret is
  `((seed * 37 + 11) mod 50) + 1`; the trace records each branch
  (`low`/`high`/`exact`), verdicts, final branch/verdict, terminal status
  (`exact` or `exhausted`), and examined count. Six reviewed fixtures cover
  seed 7 and seed 23 low/exact/high cases.
- Give the guess assignment a bounded 4,096-step evaluation budget per guess
  via `assignmentLimits`; an endless loop stops with `timeout: execution
  budget exhausted` instead of hanging. `evaluateAttempt` remains pure so the
  editor program and saved attempts are untouched; `check_academy` only stores
  positive-star attempts and shows a `Not saved` notice for timeout failures.
- Fix Academy layout by resetting `.academyStages` to `position:static;
  left:auto; transform:none; background:transparent; border:0; padding:0` and
  giving it 4 columns (2 columns below 930 px), so stages stay in normal flow
  with a measurable gap before `.academyJob` and never overlap text.
- Add `lessons/guess/README.md` and `lessons/guess/example.bad` documenting
  the secret formula, fixtures, verdict contract, build shape, Graph/
  breakpoint inspection, and timeout recovery.

## Alternatives and tradeoffs

- **An actual convergent loop in the learner program** — impossible with only
  two tracked registers and no immediate decrement/memory scratch; the
  campaign replays the seeded guess sequence and `guessFixture` owns the loop
  and terminal status.
- **Dropping `r1` preservation** — rejected: it would let a program clobber the
  secret. The exact classifier preserves it in all fixtures.
- **A single default budget for every assignment** — rejected: existing
  arithmetic assignments benefit from the large general budget, while a
  rambling guessing attempt should fail promptly and recoverably. Guess gets a
  scoped 4,096-step budget.
- **Fixing overlap by hiding/resizing the scene** — rejected: the cause is the
  global absolute `nav` rule, not the illustration; scoping the stage strip
  corrects all widths without losing content.
- **Creating forward-label branches automatically** — deferred: the lesson
  documents the existing bottom-up label/insert workflow; a dedicated forward
  label authoring aid can be its own UX package.

## Verification and falsifiers

- Extend `tests/academy.bv`: catalog has 4 assignments and 6 guess fixtures;
  `guessFixture` low/high/exact trace, final branch, exact and exhausted
  terminal statuses; reference decision program scores 3 stars; constant
  wrong verdict fails with clear expected/actual; endless loop reports
  `timeout` and awards no stars; fixture preservation and seed values pinned.
- Extend `smoke.cjs`: last stage locked before unlock, unlocked after
  Calculator; build the decision tree through the shared editor seams; verify
  exact source; score 3 stars; replay low/exact/high fixtures and check live
  verdict values; create an endless loop, verify timeout failure, source
  remains intact, saved best/attempt remain; reopen the saved attempt; check
  Academy stage/assignment geometry has no overlap or overflow at 320, 390,
  768, 1024 and 1280 px.
- Run full `make test` (87+ Briev tests, legacy fixtures/QEMU, existing
  FLOW/DBG browser checks), `node docs/implementation/check.cjs --test`,
  `node --check smoke.cjs`, `git diff --check`, `praetor validate --warn`.
- Falsifiers: stages still overlap assignment text at desktop width; a low,
  high or exact guess yields the wrong verdict; an endless loop freezes or
  destroys the editor program/best attempt; the fourth stage fails to
  lock/unlock or reload; fixture seed/trace values drift from the documented
  formula.

## Results and evidence

- `src/academy.bv` has four assignments. The new `guess` goal accepts
  `r0 = guess`, `r1 = seeded secret`, and requires verdict `r0 = 0/1/2` for
  low/exact/high while preserving `r1` and exiting through `done:`. Six
  fixtures cover seeds 7 (secret 21) and 23 (secret 13) low/exact/high.
  `guessSecret`, `guessFixture` and `GuessTrace` implement the deterministic
  branch trace/final-branch/terminal-status contract. Guess evaluation uses a
  scoped 4,096-step budget and reports `timeout: execution budget exhausted`;
  pure evaluation leaves the program and saved best intact.
- `lessons/guess/README.md` and `lessons/guess/example.bad` document the
  contract, secrets, fixtures, build shape, inspection workflow and timeout
  recovery. `tests/academy.bv` now has 7 tests (four-assignment catalog,
  low/high/exact trace and terminal status, 3-star reference scoring, wrong
  verdict failure and infinite-loop timeout).
- `index.rbv` exposes stage 04 with persisted unlock/stars state. The Academy
  overlap bug was the global centered `nav` rule leaking onto
  `.academyStages`; the stage grid now resets to static normal flow with 4
  columns (2 below 930 px), keeping a clear gap before `.academyJob`.
- `smoke.cjs` builds the decision tree through the shared editor seams, scores
  three stars, replays low/exact/high fixtures with live verdicts, confirms a
  runaway loop times out without losing source/best/attempt, reopens the saved
  attempt, and proves no stage/text overlap or overflow at 320/390/768/1024/
  1280 px.
- Final **`make test` passed**: **89/89 Briev tests across 13 suites**,
  including 20 legacy fixtures with 38 QEMU target runs and all Chromium smoke
  cases (including Academy Guess/layout, FLOW-002 and DBG-001).
  `node docs/implementation/check.cjs --test`, `node --check smoke.cjs`,
  `git diff --check` and `praetor validate --warn` passed. Briev release binary
  SHA-256 `07b33918669cd9cc18e9b74ebcb9c679d304984eb4d9069420547426608d84c9`;
  sibling checkout remains externally dirty and was not modified.

## Change history

- 2026-12-18T20:47:48+01:00 — Plan recorded after initial investigation and
  implementation work; remaining work is documentation, queue state and final
  verification.
- 2026-12-18T20:57:55+01:00 — Completed ACA-002 guess stage, bounded timeout
  evaluation, lesson files, Academy stage layout fix, tests and final gates.
