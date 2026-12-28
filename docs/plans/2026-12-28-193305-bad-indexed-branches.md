---
schema: "codex-work-plan/v1"
created_at: "2026-12-28T19:33:05+01:00"
timezone: "Europe/Amsterdam"
status: "planned"
baseline_commit: "945fb60096b8b81eef52dbd8064cc39e820fc0fd"
supersedes: []
superseded_by: []
related: ["2026-12-28-182310-bad-equality-branches.md"]
---

# bad-indexed-branches

## Purpose

BAD-005 indexed bit branches and Workbench zero and bit blocks

## Approach and alternatives

Validate a constant index before emission. Use native bit tests or a live-safe temporary. Add explicit control kinds, stable targets and width-aware traces to Developer.

- An index rather than a mask keeps the source portable. Never wrap. A changed input, wrong successor or overwritten live value falsifies this design.

## Scope and documentation

Briev registry, proofs, std, SPEC and ledger. AssemBLOCK instruction model, execution, persistence, picker and emission. Chapter 15 follows separately.

## Verification

- Exercise both successors, high bits, invalid widths, scratch pressure, save and reload, assembly, QEMU, compiler gates, make test recipes and deployed browser checks.

## Results and evidence

Evidence in private bits directory. Run IR, toolchain, conformance, quick and full compiler gates, browser and native tests before promotion.

## Change history

- 2026-12-28T19:33:05+01:00 — Plan created before implementation.
- 2026-12-28T19:50:40+01:00 — Added Developer picker actions on selected rows and insertion points, width validation, project round trips, control flow, source spans and debugger traces. Focused Chromium passed at 360×800, including invalid input, editing and both successors. Import, flow, trace and picker tests passed. Final evidence in private bits/editor-checks covers make test recipes, Praetor, asset hashes, release checks and public replay. Chapter 15 stays separate.
