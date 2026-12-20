---
schema: "codex-work-plan/v1"
created_at: "2026-12-20T14:46:31+01:00"
timezone: "Europe/Amsterdam"
status: "completed"
baseline_commit: "9447a90c8b6012dc73496899eff9bdd99c95c76a"
supersedes: []
superseded_by: []
related: ["docs/plans/2026-12-20-141135-aca-005-pixel-editor.md"]
---

# fixed-tick-audio-arcade

## Purpose

Deliver the fixed-tick scheduler, deterministic audio mixer and Academy Arcade exercise in dependency order.

## Approach and alternatives

Accumulate integer time units, cap per-call work and retain bounded time debt. Mix tick-indexed signed PCM with exact timestamp conversion and mute output in replay. Use the existing compact 4×4 image view for a deterministic movement-and-collision lesson. Validate prerequisite handoffs in order.

- A browser timer cannot be the authoritative simulation clock. Host audio callback timing must not influence simulation. Keep all authoritative logic in Briev.

## Scope and documentation

TIME-001, AUDIO-001 and ACA-006. Shared plan, independent pure components, Arcade view and tests, documentation and existing compiler issue cross-links. Baseline 9447a90.

## Verification

- Check clock parity and safe pause/catch-up, audio sample and clipping oracles plus no-device/replay semantics, full Arcade accepted and refused input paths with persisted recordings, Chromium smoke, make test and source-bound checks.

## Results and evidence

Record actual outcomes, affected contracts/docs, commits and evidence links as work completes.

## Change history

- 2026-12-20T14:46:31+01:00 — Plan created before implementation.

- 2026-12-20T14:51:03+01:00 — Three independent DeepSeek 4.1 Flash briefs completed through OpenCode Go. The retained-debt clock, output watermark and Grid Catch scenario were integrated and tested locally. Live Arcade controls explicitly advance a tick; recorded inputs run under both presentation cadences. Sound uses an optional manually played Briev-generated WAV cue. Full evidence label: assemblock-arcade.

- 2026-12-20T15:08:10+01:00 — Build, 245 Briev tests, 16 isolation tests and full Chromium/QEMU smoke passed. The first existing stack-lab timeout was followed by an unchanged successful smoke rerun. Runtime inputs were unchanged before recording completion.
