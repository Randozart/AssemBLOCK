---
schema: "codex-work-plan/v1"
created_at: "2026-12-17T13:11:17+01:00"
timezone: "Europe/Amsterdam"
status: "completed"
baseline_commit: "161bd5f36f7124408b7998bd40fbbec424d4db27"
supersedes: []
superseded_by: []
related: ["docs/plans/2026-12-17-125545-implementation-handbook.md", "docs/plans/2026-12-17-111426-assemblock-academy-and-developer-environment.md"]
---

# core-001-legacy-boundary

## Purpose

Freeze the prototype's existing AssemBLOCK program, source, target preview and simulator observations as reviewed legacy fixtures before replacing the four-slot model.

## Approach and alternatives

Add an external Playwright legacyCase(actions, profiles) harness in smoke.cjs, store immutable expected .bad source bytes plus a reviewed manifest of actions, target tracks, return bits and visible PC, and assert downloads, source pane, track previews, compiler output and QEMU return registers against those independent fixtures. Exercise pointer and keyboard insertion, all starter operations, one/two overrides, symbolic cargo, inline double, trailing-newline conventions, cancel caching and rejected edits.

- Testing only the responsive assertion already in smoke.cjs would be faster but would not freeze byte-exact legacy output or catch a later model migration changing PC, tracks or trailing newlines. Generating expected fixtures at test time from index.rbv was rejected because it would make the implementation its own oracle.

## Scope and documentation

smoke.cjs, tests/legacy/, and the CORE-001 queue/handoff records. Leave index.rbv and the shipped page unchanged; capture behavior through the existing UI.

## Verification

- Run the focused legacy suite via make test (Chromium + brievc + GNU as/ld + QEMU AArch64/RV64), then node docs/implementation/check.cjs --test, make build, make test, praetor validate --warn, git diff --check and git diff --cached --check; inspect final verified-development evidence outside the checkout.

## Results and evidence

Record actual outcomes, affected contracts/docs, commits and evidence links as work completes.

## Change history

- 2026-12-17T13:11:17+01:00 — Plan created before implementation.

- 2026-12-17T13:23:43+01:00 — Implementation complete without production changes: smoke.cjs now exposes legacyCase(actions, profiles), 20 static cases under tests/legacy/ freeze 15 byte-exact .bad sources, visible track lines, return bits/values, PC, notices/alerts and download bytes, and run 38 QEMU target checks plus existing browser flows. The pointer path uses the visible empty-slot placeholder for the second append after tracing that dropping on the canvas centre replaces the first row through legacy replace semantics. Focused make test passed: 20 legacy fixtures, 38 QEMU target runs, plus the existing portrait/editor shipment check. Final validation evidence will be kept privately under ~/.cache/assemblock/core-001-legacy-boundary/final.

- 2026-12-17T14:06:26+01:00 — Gate correction — the first review run of make test timed out on page.goto during legacyCase after repeated reloads (3 s default). The harness now gives only the explicit navigation and Briev-ready wait 15 s each; all behavioral assertions remain unchanged. Post-fix make test passed: 20 legacy fixtures, 38 QEMU target runs and the existing portrait check. The earlier review evidence is stale and will be replaced after the final freeze.

- 2026-12-17T14:08:05+01:00 — Completed — CORE-001 freezes 20 reviewed legacy cases and 15 byte-exact sources; make test passed 20 fixtures with 38 QEMU target runs plus existing portrait/editor coverage, Praetor and queue self-tests passed, and verified-development review2 passed conflict-markers, behavior-and-contracts, secrets and documentation-links. The repaired navigation waits were included. Final validation must be rerun on the final recorded tree; private evidence label core-001-legacy-boundary/final. Next eligible package: CORE-002.
