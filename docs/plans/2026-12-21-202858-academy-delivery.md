---
schema: "codex-work-plan/v1"
created_at: "2026-12-21T20:28:58+01:00"
timezone: "Europe/Amsterdam"
status: "completed"
baseline_commit: "5f05ed1ab28961639b23d1f7cf2914648bce8d44"
supersedes: []
superseded_by: []
related: ["docs/plans/2026-12-21-201915-academy-curriculum.md"]
---

# academy-delivery

## Purpose

Turn the agreed Academy curriculum into an executable DeepSeek handoff and dependency graph.

## Approach and alternatives

Add independently scoped teaching cards to the existing checked handbook without changing the state of engine milestones.

- A standalone backlog would drift from the checked queue. Extend the existing graph and keep learner order separate from engine dependencies. Reject if either graduation requires the other or an elective.

## Scope and documentation

Documentation only. README, agent guide, curriculum, implementation handbook, dependency rows and package cards. Baseline 59 packages with PERF-002 in review and PARK-001 and UX-001 queued. Preserve all prior states and checks.

## Verification

- Check all new cards, dependency closure and branch independence, local links, handoff examples, queue self-tests and diff.

## Results and evidence

See dated amendments.

## Change history

- 2026-12-21T20:28:58+01:00 — Plan created before implementation.

- 2026-12-21T20:33:57+01:00 — Added 51 queued Academy cards and a handoff. Verified original queue prefix unchanged, checker self-tests and every new goal, independent capstone closures, optional exclusions and 224 local links. Documentation only. No application or learner testing.
