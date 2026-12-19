---
schema: "codex-work-plan/v1"
created_at: "2026-12-19T18:29:40+01:00"
timezone: "Europe/Amsterdam"
status: "completed"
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

Implemented on 2026-12-19. Callable routines are distinct `callable` bodies with up to two `reg` parameters in the profile ABI lanes and a scalar lane-0 result. `src/abi.bv` derives signatures and clobbers, plans arguments/results/preservation, rejects malformed profiles, frames, aliases, live clobbers and callee-saved clobbers, and provides `planDefinitionCall`. `src/stack.bv` exposes immutable frame transitions; `src/execution.bv` stages arguments from captured source lanes, enters/leaves 16-byte frames, preserves replay and publishes profile, stack pointer and call depth. Inline and callable definitions coexist in project v1 and target emission; ABI calls emit real `call`/`bl` and `ret`, save AArch64 `x30` / RV64 `ra`, and mixed documents still expand DEF-001 inline parameters. The browser library exposes **Make callable routine**, callable extraction/persistence, nested stepping and replay, and the smoke harness checks both native targets.

Checks: `make build`, `make format-check`, all 24 Briev suites (**174/174 tests**), Chromium smoke including callable extraction, imported nested call stepping/back/reload and all portrait/legacy phases, AArch64 and RV64 QEMU nested-call result/stack/callee-saved checks, `node docs/implementation/check.cjs --test`, `node --check smoke.cjs`, `praetor validate --warn`, and `git diff --check`. The first full run timed out in an unchanged legacy compiler invocation under host load ~172; the identical suite passed in full immediately after the load dropped. Compiler `brievc` was fresh with SHA-256 `70130f0b3c71fcaec9f003cd55e7a2f361becbe579db463464eaa822075b728b`. Evidence label `abi-001-callable-functions`; complete logs remain outside the checkout.

## Change history

- 2026-12-19T20:04:40+01:00 — Completed after full Briev, browser, native AArch64/RV64, persistence and replay verification. Added ABI model diagnostics to emission and fixed target expansion when callable and parameterized inline definitions share a document.

- 2026-12-19T18:29:40+01:00 — Plan created before implementation.

- 2026-12-19T18:36:57+01:00 — The first planner slice uses the existing two tracked integer lanes, checks alignment with the existing stack profile, and compares register effects by storage identity. It takes caller-provided liveness and callee-declared effects; document validation must derive or verify those before connecting this planner to execution. Verified the live DEF-001 artifact separately. Briev link-register support is being validated in an isolated worktree.

- 2026-12-19T18:55:05+01:00 — Continuation integrates callable bodies as `body.kind == "callable"` (distinct from inline definitions) while preserving the existing v1 JSON shape. A callable routine receives up to two `reg` parameters in the profile ABI lanes and returns in lane 0. Calls enter a 16-byte aligned frame; target emission saves the AArch64 `x30` / RV64 `ra` link register in that frame so nested calls can return. The released compiler does not expose a portable link-register name, so the emitted portable source uses a typed `site` with explicit target save/restore rows; this is intentionally target-specific and must be checked by the native harness. The falsifying test is a nested leaf call whose return address is overwritten without restoration, which hangs or returns to the wrong site, and a malformed stack pointer rejected by `planCall` or the execution frame guard.
