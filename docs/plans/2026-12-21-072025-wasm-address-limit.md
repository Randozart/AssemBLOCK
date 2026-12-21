---
schema: "codex-work-plan/v1"
created_at: "2026-12-21T07:20:25+01:00"
timezone: "Europe/Amsterdam"
status: "planned"
baseline_commit: "8f290d8654c21ddbac1b047d73f5890b07e3d77a"
supersedes: []
superseded_by: []
related: []
---

# wasm-address-limit

## Purpose

Keep the exclusive virtual address bound representable on wasm32

## Approach and alternatives

Widen before arithmetic and compare lengths to remaining capacity

- No alternative selected yet; record any material tradeoff before implementation.

## Scope and documentation

Identify affected files, contracts and documentation before implementation.

## Verification

- Run memory/address-space and machine tests and a Chromium root probe

## Results and evidence

Record actual outcomes, affected contracts/docs, commits and evidence links as work completes.

## Change history

- 2026-12-21T07:20:25+01:00 — Plan created before implementation.

Briev #332 trapped during hosted boot with seed 1 at 8f290d8.
The exclusive 32-bit bound became zero. A smaller cap would lose the
native top byte. Keep Int parameters and compute bounds in Int64.
This preserves the full native range. Wasm Int callers still have a
target-sized signed address carrier. Keep that distinction in memory.bv.
The browser probe reports 1 only after checking seed, input, framebuffer,
initial bytes, a final valid RGBA write and an out-of-range rejection.
Build tests/hosted-machine.rbv and click Probe in Chromium.
