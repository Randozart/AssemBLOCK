---
schema: "codex-work-plan/v1"
created_at: "2026-12-20T22:23:22+01:00"
timezone: "Europe/Amsterdam"
status: "planned"
baseline_commit: "0a81aa02925e7e11ec1c4f2c9eadbf259e24dd18"
supersedes: []
superseded_by: []
related: ["docs/plans/2026-12-20-221757-academy-one-editor.md"]
---

# academy-track-foundation

## Purpose

Start Academy on the real Developer track, growing a reusable program from MOV through arithmetic.

## Approach and alternatives

Parallel groundwork for the assignment model, editor interactions and browser regression coverage. Integrate in index.rbv, preserve existing job IDs, scores, saves and editor commands.

- Replacing all eleven jobs at once risks save loss and would delay learner feedback. Start with register and arithmetic work in the existing editor.

## Scope and documentation

Opening Academy, source and browser tests and README. Leave deployment and unrelated package status alone.

## Verification

- Verify actual block insertion, order, editing, stepping, retry, unlocks, mode switch and narrow layout. Reject if a learner can bypass the track with a form or cannot reach controls. Run make test, Praetor, docs checker and verified-development against 0a81aa0 under /tmp/ab-track-evidence.

## Results and evidence

Record actual outcomes, affected contracts/docs, commits and evidence links as work completes.

## Change history

- 2026-12-20T22:23:22+01:00 — Plan created before implementation.

## Implementation and verification boundary

Three parallel contributions cover the pure evaluator, shared state and browser
tests. The integrated layout uses the real editor, searchable picker, optional
manual and a register strip beside the execution controls. The first job,
Double and Calculator keep their IDs. The intermediate steps are optional and
session-only, so current attempts need no migration. The program still autosaves.
Developer keeps its initial literal of 6 and Academy starts at 0. Both use the
same input handler because RBV requires one writer for a bound value.

Focused tests passed all 11 Academy cases and the portrait path from MOV to
Double with an undo in Developer. The first action and Step fit 320, 390 and
1280 pixels wide at 844 high. The learner still needs to assess the teaching.
Later labs, named routine extraction and simulation integration remain future
work. The current operand editor opens beside the track when a row is selected.
Use the release Briev 469c checkout, make build and make -o build test on
the same hash. Logs in /tmp/ab-track-build3, /tmp/ab-track-suite and
/tmp/ab-track-evidence. No publication.
