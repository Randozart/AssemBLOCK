---
schema: "codex-work-plan/v1"
created_at: "2026-12-19T19:01:12+01:00"
timezone: "Europe/Amsterdam"
status: "completed"
baseline_commit: "0a243653e0584458c753aeba103a31d12575b28f"
supersedes: []
superseded_by: []
related: ["docs/plans/2026-12-19-182940-abi-001-callable-functions.md"]
---

# bad-low-level-roadmap

## Purpose

Record deferred Briev assembly coverage, SIMD and cross-target library work in the existing AssemBLOCK roadmap.

## Approach and alternatives

Attach reusable routines to LIB-001 and existing curriculum milestones, native capability reporting to NATIVE-001, SIMD comparison to PERF-002 and machine control to the boot milestones. List Wasm lowering as a separately qualified Briev backend.

- A new queue branch would duplicate existing package acceptance for the first examples. Keep design notes linked to the existing cards.

## Scope and documentation

Roadmap and evidence links. Preserve queue order and the active ABI-001 work. No compiler or library implementation in this discussion.

## Verification

- Check roadmap links, queue graph and whitespace. Confirm each scope has an existing milestone or explicit upstream qualification.

## Results and evidence

Record actual outcomes, affected contracts/docs, commits and evidence links as work completes.

## Change history

- 2026-12-19T19:01:12+01:00 — Plan created before implementation.

- 2026-12-19T19:01:47+01:00 — Linked deferred coverage to six existing package anchors, all checked directly. Queue self-tests and whitespace checks passed. The roadmap now cites inspected Linux, Go, Pico and FFmpeg sources and describes the Wasm backend prerequisite.
