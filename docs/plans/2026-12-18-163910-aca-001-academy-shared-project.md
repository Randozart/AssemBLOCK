---
schema: "codex-work-plan/v1"
created_at: "2026-12-18T16:39:10+01:00"
timezone: "Europe/Amsterdam"
status: "done"
baseline_commit: "841a5bd4bca281ecff9ff3a5bef3e28bd28bcf25"
supersedes: []
superseded_by: []
related: ["docs/plans/2026-12-17-111426-assemblock-academy-and-developer-environment.md"]
---

# aca-001-academy-shared-project

## Purpose

Make Academy use the shared Document with graded assignment fixtures, visible criteria, separate attempts, stage thresholds and Developer round-trip scoring.

## Baseline and scope

Baseline `841a5bd` (SAVE-002 workaround cleanup complete). The shared editor owns
one typed `Document`; SAVE-002 keeps portable project content and generations
separate from active-copy preference keys. Academy is currently a static brief
over the shared editor with no assessment, attempts, stages or fixture inputs.

This package delivers the first assessed campaign, **Registers & arithmetic**,
with three versioned assignments:

1. **MOV · Load the parcel count** — destination `r0` must be `6` for varied
   incoming registers; `r1` must stay unchanged. Three visible criteria:
   correctness, `r1` preservation, at most one instruction.
2. **Double the shipment** — input in `r0`, twice that value returned in `r0`;
   `r1` preserved. Fixtures include `0`, `6`, `9`, `17` and `65535`, so a
   hard-coded `12` fails input `9`.
3. **Word calculator · 255 + 1** — `ADD r0, r0, r1` under the assignment
   fixtures: 8-bit unsigned wraps `255 + 1` to `0` with carry, 16-bit unsigned
   reaches `256`, and 8-bit signed overflow gives `-128` with overflow. The
   suite checks `r0` and carry/overflow definedness; `r1` preservation and a
   one-instruction budget are the extra criteria.

Each assignment is versioned (`1`) and owns canonical fixtures in
`src/academy.bv`. The logical interface
`evaluateAttempt(assignmentVersion, program, fixtures)` is implemented as
`evaluateAttempt(assignmentId, assignmentVersion, program)`: the versioned
fixture suite is resolved internally so callers cannot pass trivial fixtures to
mint stars. The result carries stars, three criteria with details, and the first
failing fixture with input, expected and actual effects.

## Approach

- Add pure `src/academy.bv` for the assignment catalog, fixtures, per-fixture
  execution via the shared `src/execution.bv`, and the evaluator. Stars follow
  the plan contract: no stars until every correctness fixture passes; the first
  star is correctness, and the second/third require correctness plus `r1`
  preservation and the instruction budget.
- Keep all Academy progress outside the portable `Project` and SAVE-002
  generations. Attempts are snapshots of the shared project's canonical JSON
  under separate localStorage keys:
  `assemblock:v1:academy:<assignmentId>:v<version>:attempt:<slot>`.
  No score is written to storage. Loading or listing attempts re-decodes each
  program and re-runs the canonical evaluator; best stars and best slot are
  derived from the programs themselves. Assignment/version keys prevent old
  versions from carrying bests into a new challenge version.
- Keep at most eight attempt slots per assignment/version. A distinct checked
  program is stored once; an exact duplicate check does not add a slot. Failed
  checks show the first failing fixture but do not become saved attempts; only
  credited programs occupy slots, so "reopen an earlier solution" always means
  a program that earned a score. The best program and all older credited copies
  remain available after an improvement.
- Use the shared Document and commands. In Academy, fixture-driven execution
  supplies the selected test input to `advance`/`reset_execution`, so Step/Run
  show the actual assignment input (`6 -> 12`, `255 + 1 -> 0` at 8 bits).
  Selecting a fixture resets the live simulator to that input; Developer keeps
  its zero-input word calculator and full toolset.
- Stage thresholds: each assignment stores a threshold of **2 stars** to unlock
  the next stage in the campaign. `0` is always open; `1` unlocks when `0` best
  is at least 2; `2` unlocks when `1` best is at least 2. Opening Developer does
  not change any best or unlock. Returning to Academy re-runs the evaluator on
  the shared program and saves a distinct credited attempt (so a better program
  rescored; merely opening Developer cannot award anything).
- Reopen loads a saved attempt's project into the shared editor (document,
  history reset, profiles/fixtures/assets carried). Forking the project copy
  keeps independent storage namespaces and never changes Academy bests or
  attempts.

## Alternatives and tradeoffs

- **Store stars/attempt metadata in a progress JSON** — rejected: forged or
  stale metadata could award stars. Re-evaluating the saved program bytes on
  read is slightly more work but makes the program the sole evidence.
- **Put attempts/progress inside the portable `.assemblock` project** — rejected:
  conflicts with SAVE-001/SAVE-002 content separation and lets imported project
  data affect progress. Academy progress uses separate keys; project import
  leaves attempts, bests and unlocks untouched.
- **Per-assignment separate documents stored as drafts** — rejected for this
  package: the card explicitly asks Academy to use the shared project, and
  SAVE-002 attempts/snapshots already provide independent copies. Stage switches
  keep the shared editor program; the learner can clear or reopen a saved attempt.
- **Fake fixture inputs in the UI while evaluator uses real fixtures** — rejected:
  Step/Run and Check would disagree. Academy's live execution uses the selected
  assignment fixture directly.
- **Auto-award on any program edit or mode switch** — rejected: only an explicit
  Academy Check or Developer-to-Academy return runs and records the evaluator.
  Importing a project only updates the shared project; no stars are granted.

## Affected contracts and documentation

- `src/academy.bv` — assignment catalog, versioned fixtures, evaluator result.
- `index.rbv` — campaign/stage UI, criteria, fixture selector, attempt list,
  evaluator-backed execution, attempt persistence, stage unlock and Developer
  return. No portable `Project` schema change.
- `tests/academy.bv` — pure evaluator fixtures/regressions; add to `Makefile`.
- `smoke.cjs` — browser Academy campaign acceptance: fresh start at entrance,
  MOV and double success on varied inputs, hard-coded 12 failure on input 9,
  retry, 2-star improvement reopens and rescoring without losing the old copy,
  calculator width/flag checks, stage thresholds, Developer return/rescore,
  fork isolation, and imported/fake progress not awarding stars.
- `README.md` — describe the Academy campaign, criteria, attempts and Developer
  round trip and remove the claim that Academy is only a static tutorial.
- `docs/architecture/project-format.md` — confirm attempts/scores/progress are
  separate versioned keys and project forks carry fixtures without granting stars.
- `docs/implementation/PROGRESS.md`, `DEPENDENCIES.md` — claim, checks, state
  transition to done only after final gates.

## Verification and falsifiers

- `make build BRIEV_ROOT=/home/randozart/Desktop/Projects/briev-lang`.
- New `tests/academy.bv` plus all ten existing Briev suites through `make test`
  (Chromium smoke run separately with explicit Node module path because the
  Makefile hardcodes the compiler checkout's `node_modules`).
- Focused pure tests must prove: MOV/6 -> 3 stars; MOV/9 or constant 12 -> 0
  stars with input 9 failure; no-op + double -> 2 stars; ADD-self double -> 3
  stars with `r1` preserved; ADD r0,r0,r1 calculator -> 3 stars across widths;
  wrong flags/values fail their fixture; version mismatch cannot score.
- Browser smoke must prove fresh boot shows the campaign at MOV; stage 1 stays
  locked after a failing check; solving MOV unlocks stage 1; Double input 9
  exposes constant 12; reopening an earlier credited attempt and improving it
  updates best while older attempt copy remains; Calculator width fixtures reset
  live values and flag/carry labeling; Developer return rescoring; project fork
  leaves attempts/bests alone; importing a project or injecting a fake progress
  key cannot unlock or award stars.
- Falsifiers: if an imported project can change stored bests, if editing the live
  project silently changes a saved attempt's displayed score, if Developer opening
  changes unlock state, or if a failing fixture still yields a star, the design
  has failed and must be corrected.
- Final: `node docs/implementation/check.cjs --test`, `node --check smoke.cjs`,
  `git diff --check`, `praetor validate --warn --target src`, `--target docs`,
  and doc checks; record exact totals, manifest/log locations and limitations.

## Scope and documentation

src/academy.bv, index.rbv, tests/academy.bv, Makefile, smoke.cjs, README.md, docs/architecture/project-format.md, docs/implementation/PROGRESS.md, docs/implementation/DEPENDENCIES.md and this plan.

## Verification

- cargo-free Briev test suite tests/academy.bv plus all existing suites; make build; Chromium smoke covering stage unlocks, varied double inputs, failed fixture, retry, attempt reopen/improve, fork isolation, Developer return/rescore and forged-progress rejection; docs checks, git diff checks and Praetor.

## Results and evidence

- Implemented `src/academy.bv` with three versioned assignments and canonical
  fixtures, plus the pure evaluator shaping stars, three criteria and the first
  failing fixture's input/expected/actual effects. Stars require correctness
  before the preservation/instruction-budget awards can be earned.
- Wired Academy into `index.rbv`: stage map and 2-star unlock thresholds,
  shared-Document editing, fixture-driven live execution/reset, visible
  criteria/results, credited attempt snapshots and reopening/improvement, best
  recomputation on read, Developer round-trip recheck, and import/fake-progress
  isolation. Fixed the status strip so it no longer shows the old hard-coded
  `Delivered ✓ · Target 12` tutorial message.
- Added `tests/academy.bv` (5 tests) and the Makefile test entry; extended
  `smoke.cjs` with the end-to-end Academy campaign, constant-12 failure on
  input 9, 2-star -> reopen -> 3-star improvement, stage thresholds, calculator
  width/flag fixtures, Developer return, fork isolation, lock refusal, imported
  project isolation and fake-progress key rejection.
- Documentation updated: `README.md`, `docs/architecture/project-format.md`,
  `docs/implementation/DEPENDENCIES.md`, `docs/implementation/PROGRESS.md`.
- Final tree checks: `make build BRIEV_ROOT=/home/randozart/Desktop/Projects/briev-lang`
  passed; `make test BRIEV_ROOT=/home/randozart/Desktop/Projects/briev-lang`
  passed 69/69 Briev tests across 11 files plus full Chromium smoke and the
  cross-target/QEMU checks; `node docs/implementation/check.cjs --test`,
  `node --check smoke.cjs`, `git diff --check`,
  `praetor validate --warn --target src` and `--target docs` passed.
- Layout evidence: Chromium geometry at 320, 390, 768 and 1280px reported no
  horizontal overflow and no `.academyContent`/`.scene` overlap; portrait and
  desktop screenshots are in `/tmp/aca-mobile-empty.png` through
  `/tmp/aca-mobile-dev.png` (image pixels unavailable to this model harness, so
  layout was verified by DOM boxes and text assertions).
- Evidence logs remain outside the checkout (`portable label
  aca-001-academy-shared-project`). No push performed.

## Change history

- 2026-12-18T16:39:10+01:00 — Plan created before implementation.
- 2026-12-18T17:10:00+01:00 — ACA-001 implemented, verified and marked done.
