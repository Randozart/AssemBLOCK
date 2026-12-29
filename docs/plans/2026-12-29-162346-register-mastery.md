---
schema: "codex-work-plan/v1"
created_at: "2026-12-29T16:23:46+01:00"
timezone: "Europe/Amsterdam"
status: "completed"
baseline_commit: "f362aeee4960f0731e94321a919a2d3b2f89b47b"
supersedes: []
superseded_by: []
related: ["docs/plans/2026-12-29-153937-processor-programs.md"]
---

# register-mastery

## Purpose

Extend Chapters 1–5 with optional independent assembly and a ticket calculator on f362aee.

## Approach and alternatives

Add five jobs in a separate Volume I drawer and offer chapter-end entry. Keep the 134-job path, counts and saves stable. Reuse grading, toolbox and editor. Update Academy docs and tests.

- No alternative selected yet; record any material tradeoff before implementation.

## Scope and documentation

Identify affected files, contracts and documentation before implementation.

## Verification

- Test varying inputs, failing drafts, scoring, saves, skips and calculator exports. Run make test, Praetor, evidence, publish and replay.

## Results and evidence

Record actual outcomes, affected contracts/docs, commits and evidence links as work completes.

## Change history

- 2026-12-29T16:23:46+01:00 — Plan created before implementation.

- 2026-12-29T16:24:27+01:00 — Use a side route after each chapter rather than inserting mandatory puzzles. src/mastery_jobs.bv holds contracts, fixtures and targets. Update processor_jobs tool stages, mov_academy dispatch, index.rbv drawer and navigation, tests/mov-academy* plus design, review and change notes. Preserve old save keys and constrain tools to the chapter for fair efficiency challenges.

- 2026-12-29T16:30:31+01:00 — Implemented five optional jobs with separate keys and counters, chapter tool limits and direct return to the core path. Focused 112/112 model checks, 320px browser authoring and calculator QEMU checks passed. Final gates on committed inputs are make test, praetor validate --warn, verified-development against f362aee, QEMU exports, release checks and public replay. Evidence in ~/.cache/assemblock-mastery.

- 2026-12-29T16:47:17+01:00 — Full replay caught a generated event handler ReferenceError for mov_select(masteryOffer). Route through a no-argument Briev transaction for the chapter-end button, preserve the failing regression check and rerun the full suite.

- 2026-12-29T16:47:17+01:00 — Changed the chapter-end binding and added transaction pre/postconditions. Revalidate against f362aee including the detour and full replay. Keep the failed initial run as suite-first.
