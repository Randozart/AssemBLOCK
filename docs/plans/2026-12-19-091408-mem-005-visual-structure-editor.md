---
schema: "codex-work-plan/v1"
created_at: "2026-12-19T09:14:08+01:00"
timezone: "Europe/Amsterdam"
status: "completed"
baseline_commit: "7ce2073a8c0265d01773e59d68d017c008f3219d"
supersedes: []
superseded_by: []
related: ["docs/plans/2026-12-19-081432-mem-004-structure-layout.md"]
---

# mem-005-visual-structure-editor

## Purpose

Implement MEM-005 visual structure editor: edit, preview, validate, undo and persist structure layouts with dependent-use protection.

## Approach and alternatives

Extend src/layout.bv with persisted LayoutType/LayoutUse records, default guest fixtures, pure previewLayoutEdit diffs and draft field operations. Extend optional v1 project JSON with a closed layout extension carrying types and uses, validated for IDs, fields, packing, profile, references and limits while leaving existing project fixtures byte-identical when empty. Add a Developer layout lab in index.rbv with draft field order/width/alignment controls, byte ruler and padding cells, preview diffs, affected references, apply/undo/autosave, reopen hydration and repairable delete-reference diagnostics.

- Do not store preview text as truth or mutate committed layouts on invalid drafts: committed Project data remains the last validated layout, previews are derived and Apply re-runs validation. Do not add a global numeric ID requirement for layout types/uses; use validated stable slug ids local to the layout extension so existing program identities and fixtures stay unchanged.

## Scope and documentation

src/layout.bv, src/project.bv, src/storage.bv, index.rbv, tests/layout, tests/project, tests/storage/flow constructors, Makefile only if new suite, smoke.cjs browser coverage, README and architecture/project docs.

## Verification

- Focused Briev checks/tests for preview diffs, referenced-field rejection, persistence round-trip and limits; Playwright smoke for reorder preview, apply, undo, reload persistence, padding ruler, blocked referenced delete with recovery, portrait geometry; full make test and Praetor/docs checks.

## Results and evidence

Record actual outcomes, affected contracts/docs, commits and evidence links as work completes.

## Change history

- 2026-12-19T09:14:08+01:00 — Plan created before implementation.

- 2026-12-19T09:45:05+01:00 — Implemented pure preview/draft APIs, optional validated project layout extension, default guest layouts, autosave/reload hydration and the Developer layout workbench with byte ruler, affected-use highlighting, apply/undo and blocked referenced deletion. Focused suites and isolated Chromium flow pass; full gates pending.

- 2026-12-19T09:52:34+01:00 — Final verification on frozen tree: make test passed 6/6 format tests, 117/117 Briev tests across 17 suites, 20 legacy fixtures with 38 QEMU target runs, and all Chromium smoke cases including MEM-005 preview/apply/undo/reopen/padding/blocked-delete and responsive widths. Docs check, smoke syntax, diff check and Praetor passed.
