---
schema: "codex-work-plan/v1"
created_at: "2026-12-27T13:16:32+01:00"
timezone: "Europe/Amsterdam"
status: "planned"
baseline_commit: "00afed4e7d7756233f7f51c33692e8af89d0e218"
supersedes: []
superseded_by: []
related: []
---

# performance-portability

## Purpose

Record proposed PTX and WebAssembly tracks, transparent .bad lowering and a playable performance curriculum.

## Approach and alternatives

Link one cross-cutting design from the implementation roadmap and Academy. Preserve the existing chapter IDs, queue and portable library. Distinguish current ledger evidence from candidate optimisations.

- Extend the existing portability chapter instead of inserting a new numbered volume. A target-wide speed guarantee would fail whenever a valid rewrite loses on the measured workload.

## Scope and documentation

Documentation only. Update academy-design.md and implementation/ROADMAP.md, add architecture/performance-portability.md. No compiler, application, save or queued package changes.

## Verification

- Compare with Briev ledger and Academy design. Check roadmap, offline links, diff and source-bound checks. Keep logs under ~/.local/state/assemblock-verification/performance-portability.

## Results and evidence

Record actual outcomes, affected contracts/docs, commits and evidence links as work completes.

## Change history

- 2026-12-27T13:16:32+01:00 — Plan created before implementation.
- Added the [design](../architecture/performance-portability.md) and linked the existing Academy and delivery roadmap. The archived ledger at Briev bcb8d8e85 supplies the strict-policy baseline. The Universal Renderer follows the portable library and GPU lessons. No package is claimed or completed.
