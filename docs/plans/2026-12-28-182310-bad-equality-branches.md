---
schema: "codex-work-plan/v1"
created_at: "2026-12-28T18:23:10+01:00"
timezone: "Europe/Amsterdam"
status: "implemented"
baseline_commit: "404e198528d1eedfb596fbc7b9d46e73d496295b"
supersedes: []
superseded_by: []
related: []
---

# bad-equality-branches

## Purpose

BAD-004 separate two-value equality from zero tests without changing branch outcomes

## Approach and alternatives

Rename paired comparisons to jeq/jne. Land compiler zero forms early for valid diagnostics. Preserve editor block kinds and decode historical project keys.

- Reject old source with a concrete replacement. Treating it as a zero test could silently discard the right input. Preserve historical serialized equality as data. A changed successor or lost operand falsifies the migration.

## Scope and documentation

Briev ISA, portable proofs, BLD, std, examples, SPEC and ledger. AssemBLOCK catalog, import/export, storage, picker, tests, docs and compiler pin. Dedicated zero and bit blocks follow in BAD-005.

## Verification

- Exercise both successors, illegal arities, saved projects, exports, CPU assembly and execution. Run repository gates.

## Results and evidence

Related to Briev plan 2026-12-28-102317-bad-portable-branches.md. Private branches evidence directory covers IR, toolchain, conformance, quick/full tests, make test, browser and release checks.

## Change history

- 2026-12-28T18:23:10+01:00 — Plan created before implementation.
- 2026-12-28T18:27:15+01:00 — Kinds 13 and 14 retain execution and label
  resolution. Changed the catalogue, picker, inspector, assignments and
  schema writer. Only project decoding migrates historical comparison keys.
  The experimental source importer preserves unsupported lines verbatim.
  Initial flow and import tests passed. Final evidence in branches/editor-checks.
- 2026-12-28T18:51:50+01:00 — Pin the integrated compiler at 96bec2593.
  Candidate browser smoke passed. Run every Makefile test recipe against
  the clean pin, native tests alongside build and browser replay after build.
