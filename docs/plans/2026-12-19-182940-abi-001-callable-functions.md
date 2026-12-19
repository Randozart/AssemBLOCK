---
schema: "codex-work-plan/v1"
created_at: "2026-12-19T18:29:40+01:00"
timezone: "Europe/Amsterdam"
status: "planned"
baseline_commit: "f604ac79c365c88fe809c6910d2bee8a7d720640"
supersedes: []
superseded_by: []
related: ["docs/plans/2026-12-19-171039-def-001-parameterized-definitions.md"]
---

# abi-001-callable-functions

## Purpose

Implement ABI-001 actual callable routines with inspectable parameter and result locations, register preservation and stack obligations while retaining DEF-001 inline definitions.

## Approach and alternatives

Use separate callable and inline semantics. Use existing target profiles, stack machinery and established Briev .bad ABI features. Begin with a pure call planner, then connect it to validated routine edits, replay and assembly emission. Audit Briev compatibility with leaf and nested routines before proposing any upstream change.

- Inlining all calls removes return addresses and frame obligations. Always saving all registers hides the first clobbered live value and generates unnecessary work. Prefer explicit obligations for values live across a call.

## Scope and documentation

AssemBLOCK callable routine model, call planner, browser execution and replay, persistence, portable and target source, ABI documentation and native harness; baseline f604ac7. Keep existing project fixtures compatible.

## Verification

- Run individual functional and rejection tests, then make test, implementation queue checks, Praetor, evidence and freshness checks. Native AArch64 and RV64 harnesses must check the full result, stack pointer and preserved registers. Browser checks cover nested call stepping and replay. A failing native parity check falsifies the call plan.

## Results and evidence

Record actual outcomes, affected contracts/docs, commits and evidence links as work completes.

## Change history

- 2026-12-19T18:29:40+01:00 — Plan created before implementation.

- 2026-12-19T18:36:57+01:00 — The first planner slice uses the existing two tracked integer lanes, checks alignment with the existing stack profile, and compares register effects by storage identity. It takes caller-provided liveness and callee-declared effects; document validation must derive or verify those before connecting this planner to execution. Verified the live DEF-001 artifact separately. Briev link-register support is being validated in an isolated worktree.
