---
schema: "codex-work-plan/v1"
created_at: "2026-12-17T11:51:24+01:00"
timezone: "Europe/Amsterdam"
status: "completed"
baseline_commit: "c80f654056a64a1002a3e6bdfe4008dcd746fc50"
supersedes: []
superseded_by: []
related: ["docs/plans/2026-12-17-111426-assemblock-academy-and-developer-environment.md"]
---

# developer-tracks

## Purpose

Turn the preset editor into a usable operand and architecture workbench.

## Approach and alternatives

Encode bounded operand choices in each block. Derive target previews from compiler-checked forms and distinguish preview from native execution. Recompute deterministic state for reverse step.

- A live compiler server adds isolation and deployment costs before local interaction is validated.

## Scope and documentation

First IDE slice on c80f654 plus master amendment. Preserve Academy, expand shared straight-line model, simulator, tests and README.

## Verification

- Make test, compare generated assembly across profiles, check mobile and desktop, Praetor, evidence and local response.

## Results and evidence

Record actual outcomes, affected contracts/docs, commits and evidence links as work completes.

## Change history

- 2026-12-17T11:51:24+01:00 — Plan created before implementation.

- 2026-12-17T11:59:53+01:00 — Built and exercised the bounded IDE slice including dual site overrides and a symbolic example. Local formatters preview assembly, checked against brievc samples. Full-width native comparisons and seven viewport sizes passed focused checks. Final gates are make test, git diff --check, Praetor, HTTP byte comparison and all-scope evidence in ~/.cache/assemblock/tracks. Broader IDE milestones remain open.
