---
schema: "codex-work-plan/v1"
created_at: "2026-12-17T12:55:45+01:00"
timezone: "Europe/Amsterdam"
status: "completed"
baseline_commit: "e196edf6652dc896cce28fd8aa70be98d23a3be4"
supersedes: []
superseded_by: []
related: ["docs/plans/2026-12-17-125140-theme-park-capstone.md", "docs/plans/2026-12-17-111426-assemblock-academy-and-developer-environment.md"]
---

# implementation-handbook

## Purpose

Make AssemBLOCK implementation resumable by DeepSeek without chat history.

## Approach and alternatives

Use a single ordered dependency ledger plus testable package cards and executable readiness check. Separate prototype facts from target contracts.

- A linear checklist hides independent work and blockers. A separate tracker could drift from the repository.

## Scope and documentation

Six architecture contracts, full roadmap, package graph, acceptance, handoffs and language gaps. Preserve pending capstone and master changes on e196edf.

## Verification

- Validate package references, dependencies, cycles, resume scenarios, local links and source bindings. Run repository gates and record external evidence.

## Results and evidence

Record actual outcomes, affected contracts/docs, commits and evidence links as work completes.

## Change history

- 2026-12-17T12:55:45+01:00 — Plan created before implementation.

- 2026-12-17T13:04:35+01:00 — Added six contracts, 59 package cards across eleven phases, handoff and gap protocols, and a dependency checker. Disposable state-transition rehearsal and example document/source parity passed. Final gates include checker self-tests and both goal queries, make test, compiler freshness, Praetor, Git checks and verified-development evidence under ~/.cache/assemblock/handbook. This completes the handbook only.
