---
schema: "codex-work-plan/v1"
created_at: "2026-12-26T23:20:08+01:00"
timezone: "Europe/Amsterdam"
status: "completed"
baseline_commit: "c1bc959311bd8308c2a69a8ea8b1e379d133eb57"
supersedes: []
superseded_by: []
related: ["docs/decisions/2026-12-20-academy-one-editor.md"]
---

# academy-workbench

## Purpose

Define independent purposes for Academy and Workbench at c1bc959.

## Approach and alternatives

Separate the interfaces while preserving transferable editing and executable documents.

- A single layout reduces design work but couples teaching to IDE navigation. Separate engines risk incompatible programs.

## Scope and documentation

Decision record, earlier decision, curriculum and delivery handbook. No software changes.

## Verification

- Check local links, supersession scope, roadmap consistency and diff hygiene.

## Results and evidence

Record actual outcomes, affected contracts/docs, commits and evidence links as work completes.

## Change history

- 2026-12-26T23:20:08+01:00 — Plan created before implementation.

- 2026-12-26T23:20:44+01:00 — Recorded the product decision and linked both teaching guides. Validate with git diff --check and verified-development changed scope under ~/.local/state/assemblock-verification/academy-workbench-docs.
