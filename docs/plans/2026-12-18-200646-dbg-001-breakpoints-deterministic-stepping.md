---
schema: "codex-work-plan/v1"
created_at: "2026-12-18T20:06:46+01:00"
timezone: "Europe/Amsterdam"
status: "completed"
baseline_commit: "409c972d875a4441cf1191d4054ab9c3104f39e2"
supersedes: []
superseded_by: []
related: ["docs/plans/2026-12-18-173849-flow-001-labels-branches.md", "docs/plans/2026-12-18-185316-flow-002-control-flow-graph.md"]
---

# dbg-001-breakpoints-deterministic-stepping

## Purpose

Implement DBG-001: add a pure, bounded debugger model with stable-ID source
breakpoints, deterministic cursor-based stepping, ordered events keyed by
instruction ID and revision, pause/cancel controls, unresolved-target
reporting and stale-work protection. The Developer workspace must let a
learner break on a repeated loop branch, step once, resume to the next visit,
pause or cancel an in-flight looping run, and inspect a bounded trace without
regressing the existing 512-instruction editor or straight-line fixtures.

## Baseline and scope

Baseline is clean `main` at `409c972d875a4441cf1191d4054ab9c3104f39e2`
(FLOW-002 complete). The execution session already has deterministic
`unitSteps`, explicit branch successors and `back`/`reset`; the UI currently
replays prefixes by `pc` (block index) and has no breakpoints, trace, pause,
cancel or instruction-level debug engine.

Affected files: new `src/debug.bv` and `tests/debug.bv`; `src/execution.bv`
(`ExecState.unitSteps`, `sessionAt`, `execStateFromSession`); `index.rbv`
(Developer breakpoints, trace, pause/cancel, cursor-based stepping);
`Makefile`; `smoke.cjs`; `docs/architecture/execution-model.md`,
`docs/architecture/program-model.md`, `README.md`; queue and handoff records.
Existing MOV/ADD/loop semantics, legacy browser fixtures, project v1 bytes and
the 512-instruction browser budget must not regress.

## Design

- `src/debug.bv` defines `Breakpoint { instructionId }`, `DebugLimits
  { maxUnits, maxEvents }`, `DebugEvent`, `DebugResult` and `DebugRun`.
  `resume(session, breakpoints, limits) -> DebugResult` validates every
  breakpoint against the current session's entry source-block IDs before
  executing. Unknown IDs become unresolved, with no execution and stop reason
  `unresolved`; a deleted breakpoint is never silently retargeted.
- `resume` checks resolved breakpoints before each source unit. It stops before
  executing the breakpointed instruction with `stop == "breakpoint"` and
  `hitId`. Each executed unit appends a `DebugEvent` carrying a stable key
  built from revision, instruction ID and unit cursor, plus register before/after
  values, block indexes and revision. The loop is bounded by both `maxUnits` and
  `maxEvents`; hitting either stops with `budget`, never an unbounded trace.
  Halted/faulted sessions return terminal stop reasons with no execution.
- `appendDebugEvents(existing, incoming, limit)` keeps the newest bounded tail
  for the UI; `cancelDebugRun` and `canPublishDebug(run, document)` model
  cancellation and revision freshness. A cancelled or stale run cannot publish
  its pending events/session.
- `src/execution.bv` exposes `ExecState.unitSteps`, `sessionAt(document,
  fixture, limits, units)` for reconstructing the exact deterministic cursor
  across loops, and `execStateFromSession(session)` for publishing a debug
  result through the same primitive view path as `replayPrefix`.
- Developer UI adds a source breakpoint toggle for the selected instruction
  (marked in listing and graph projections), an unresolved-breakpoint notice,
  a bounded trace strip, and Pause/Cancel controls while a debug run is active.
  Straight-line programs without control flow keep the existing synchronous
  Run path. Programs with control flow run through chunked deterministic
  `resume` calls scheduled with `event_after`; each tick checks the captured
  revision and active run before publishing, Pause cancels the timer while
  keeping the current cursor, and Cancel clears pending work without publishing
  stale state. Step/Back use the exact `unitSteps` cursor instead of block
  index, so stepping across a taken branch is deterministic.
- Breakpoints persist as stable instruction IDs across edits; toggling is by
  selected ID and a deleted target becomes unresolved. Reset/program edits clear
  the active run and trace but do not silently discard breakpoint identities.

## Alternatives and tradeoffs

- **Synchronous Run only** — rejected: Pause and Cancel cannot interrupt a
  running loop in the WASM host. Chunked `event_after` ticks keep the UI
  responsive while preserving exact deterministic replay.
- **Breakpoints by row index or label name** — rejected: edits and label moves
  would retarget them. Stable instruction IDs are required and deleted IDs
  must surface as unresolved.
- **Make every existing Run asynchronous** — rejected for DBG-001: straight-
  line legacy fixtures and existing smoke checks rely on the synchronous Run
  completion; the debug chunk path is selected by control-flow programs, while
  breakpoints and trace semantics remain available to both paths.
- **Use expanded machine-instruction units for debugging** — deferred: existing
  Step/Run/replay UI is source-unit based. `resume` operates on the same unit 0
  session and records source IDs/revisions; DEF-001/expanded stepping can add
  a separate unit later without changing breakpoint identity.
- **Persist breakpoints in project files** — rejected for this package: they
  are session view state, not program content; only IDs and current revision
  drive the debug model.

## Affected contracts and documentation

- `docs/architecture/execution-model.md` — debugger stop reasons, bounded
  events, breakpoint validation, pause/cancel stale-state rules and cursor
  replay.
- `docs/architecture/program-model.md` — instruction-ID breakpoint identity,
  deleted-target unresolved behavior and run/view separation.
- `README.md` — how to set a breakpoint, step/resume around a loop, pause or
  cancel a running program and read the trace.
- `docs/implementation/PROGRESS.md`, `DEPENDENCIES.md` — claim, checks and final
  state transition.

## Verification and falsifiers

- New `tests/debug.bv` and Makefile wiring: breakpoint stops before execution;
  step once then resume stops at the next loop visit; halt/fault/budget stop
  reasons; empty/unresolved IDs; deleted target unresolved without partial
  execution; event bounds, keys with ID/revision and bounded append; pause/
  cancel and stale-revision publish guards.
- Extend `tests/execution.bv` for `sessionAt`/`execStateFromSession` cursor
  equivalence across a taken branch and confirm `unitSteps` is preserved.
- Browser smoke: build a countdown loop, set a breakpoint on the branch,
  Run to breakpoint, verify row/status and trace, Step once, Run to the next
  visit, Pause a loop run, Cancel without stale cursor/state, delete a
  breakpoint target and observe unresolved notice, verify trace stays bounded
  and portrait 320/390/768 geometry has no horizontal overflow. Re-run 512
  instruction/autosave, legacy 20 fixtures/38 QEMU runs and target QEMU checks.
- Run `make test`, `node docs/implementation/check.cjs --test`, `node --check
  smoke.cjs`, `git diff --check`, `praetor validate --warn`; record explicit
  external Briev-checkout limitations if freshness reports stale.
- Falsifiers: a breakpoint on a repeated branch executes that branch before
  pausing; a step after a taken branch replays the wrong prefix; a deleted
  breakpoint silently moves to another row; a loop run freezes without pause/
  cancel; a cancelled/revision-stale tick publishes state; or the trace grows
  without a bound.

## Results and evidence

- `src/debug.bv` now implements `Breakpoint`, `DebugLimits`, `DebugEvent`,
  `DebugResult`, `DebugRun`, `resume`, `unresolvedBreakpoints`,
  `appendDebugEvents`, `debugEventSummary`, `beginDebugRun`,
  `cancelDebugRun`, `canPublishDebug` and `debugEventIsCurrent`. Breakpoints
  validate against current source-block IDs; unresolved targets stop without
  execution; check occurs before a unit executes; event keys are
  `revision:cursor:instructionId`; units and events are independently bounded;
  cancellation and revision guards prevent stale publication.
- `src/execution.bv` exposes `ExecState.unitSteps`, `execStateFromSession` and
  `sessionAt`, so deterministic replay follows exact committed units across a
  taken backward branch. `tests/execution.bv` now has 8 tests and
  `tests/debug.bv` has 6 tests.
- Developer now has stable-ID breakpoints with listing gutter and graph-badge
  indicators, a debug status/notice panel, a bounded 12-row trace, and
  Pause/Cancel controls. Control-flow runs are chunked via `event_after` and
  checked against the captured revision; straight-line runs retain immediate
  completion for legacy fixtures. Step and Back use `unitSteps`; edits cancel
  timer/session/trace state while retaining breakpoint IDs so deleted targets
  surface as unresolved.
- Browser smoke (`debugBreakpoints`) covers loop-branch pause, step once,
  resume to next visit, trace growth and key text, deleted-target unresolved
  state and clear recovery, endless-loop Pause/Cancel, edit-during-run
  cancellation and 320/390/768 geometry. Existing FLOW-002 and all legacy
  checks remain green.
- Checks on the final implementation tree: **`make test` passed**, including
  **87/87 Briev tests across 13 suites**, unmodified Chromium smoke with the
  new DBG-001 case, 20 legacy fixtures with 38 QEMU target runs,
  five-instruction/countdown AArch64/RV64 checks, 512-instruction autosave and
  portrait checks. A load-tolerant copy also passed during a shared-host load
  spike above 100, with no repository assertions relaxed. `node
  docs/implementation/check.cjs --test`, `node --check smoke.cjs`,
  `git diff --check` and `praetor validate --warn` passed. Briev release binary
  SHA-256 `07b33918669cd9cc18e9b74ebcb9c679d304984eb4d9069420547426608d84c9`;
  the sibling checkout remains externally dirty and was not modified.

## Change history

- 2026-12-18T20:06:46+01:00 — Plan created before implementation.
- 2026-12-18T20:33:59+01:00 — Implemented DBG-001 debugger model, exact unit
  cursor helpers, breakpoint/trace/pause/cancel Developer UI, docs and tests;
  full gate passed.
