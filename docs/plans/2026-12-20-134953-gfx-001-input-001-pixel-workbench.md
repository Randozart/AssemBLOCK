---
schema: "codex-work-plan/v1"
created_at: "2026-12-20T13:49:53+01:00"
timezone: "Europe/Amsterdam"
status: "completed"
baseline_commit: "be9d0ac3466a3138d23d560a7ff579d73f137acf"
supersedes: []
superseded_by: []
related: ["docs/plans/2026-12-20-131254-vm-001-hosted-machine.md"]
---

# gfx-001-input-001-pixel-workbench

## Purpose

Deliver a live framebuffer workbench and deterministic recorded input on the VM-001 profile.

## Approach and alternatives

Use the VM framebuffer as the source of truth. Render a small accessible grid, draw validated rectangles and indexed sprites with clipping and ordered alpha, hash visible RGBA bytes, and replay normalized tile input independently of viewport size.

- A hand-written canvas script would duplicate hosted-machine state. A Briev-rendered tiny pixel grid fits the teaching fixture and can later give way to a dedicated renderer.

## Scope and documentation

GFX-001 and INPUT-001: Briev graphics/input modules, browser workbench, tests and docs. Baseline be9d0ac; Pixel Editor campaign remains its own queued package.

## Verification

- Reference raw bytes and visible alpha/colors, frame hash, negative clip, row padding and invalid shape, keyboard/pointer/touch parity, resize replay, focus-loss releases and blocked off-screen requests. Full make test, queue, formatting, Praetor, Git and source-bound checks.

## Results and evidence

Record actual outcomes, affected contracts/docs, commits and evidence links as work completes.

## Change history

- 2026-12-20T13:49:53+01:00 — Plan created before implementation.

- 2026-12-20T13:54:47+01:00 — DeepSeek briefs reviewed straight-alpha arithmetic and real changed bounds, viewport half-open edges, source identity and ordered focus release. The interactive surface uses accessible buttons, with completed activations recorded as tile selections. The input reducer remains available for adapters that own held input. Final evidence label: assemblock-pixels.

- 2026-12-20T14:00:00+01:00 — Wasm rejected nested aggregate result lowering and trapped opening the hosted-machine result. Kept the general hosted drawing API and native tests; the RBV demonstration uses a fixed 4×4 Briev view model, shares input normalization and pixel blend logic, and matches the same raw fixture checksum. The generated view presents RGBA via a data image plus native focusable buttons because per-row style bindings are unavailable.

- 2026-12-20T14:10:22+01:00 — Full make test passed with 238 Briev tests, 16 isolation tests and all Chromium/QEMU smoke. Browser fixture decoding matched opaque and transparent pixels plus the exact half-alpha value. Enter/touch activations and resize replay yielded identical checksums. Only progress and plan records changed after the full gate.
