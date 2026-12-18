---
schema: "codex-work-plan/v1"
created_at: "2026-12-18T17:38:49+01:00"
timezone: "Europe/Amsterdam"
status: "completed"
baseline_commit: "9bf7880f3d40a6e1e2f8246f617bccc6b485ed7f"
supersedes: []
superseded_by: []
related: ["docs/plans/2026-12-17-111426-assemblock-academy-and-developer-environment.md", "docs/plans/2026-12-18-163910-aca-001-academy-shared-project.md"]
---

# flow-001-labels-branches

## Purpose

Implement FLOW-001: validated label boundaries, the portable compare-and-branch
family, explicit conditional and unconditional transfers, bounded loop
execution with resumable budget stops, and deterministic source emission with
source maps. The result must reject duplicate labels and missing targets before
execution, execute a countdown loop to zero, exercise both successors of a
conditional branch, and render the same control flow for the portable,
AArch64 and RV64 profiles.

## Baseline and scope

Baseline is clean `main` at `9bf7880` (`docs: link open Briev gaps to GitHub
issues`). The release compiler path points at Briev `main` `a7ef77c8a`; its
working tree currently has unrelated uncommitted source changes, so this
package must not edit or rebuild the sibling compiler and must record the exact
compiler binary used by the verification evidence. The Briev `.bad` core ISA
defines the portable control family this package adopts: `jmp`, `jz`, `jnz`,
`jlt`, `jle`, `jgt`, `jge`, `jlo`, `jls`, `jhi` and `jhs`. Compare-and-branch
operations take two register operands and a label symbol; `cmp` is deliberately
not selected because Briev documents no RV64 lowering for flag-based `cmp`.

The existing typed `Document` has no labels or branches. The work spans
`src/program.bv` (instruction fields and legacy preservation), new
`src/flow.bv` (label resolution, validation, compare semantics, successor
selection), `src/instructions.bv` (catalogue entries), `src/edits.bv`
(dangling-label validation), `src/project.bv` (backward-compatible v1 JSON
fields/ops), `src/execution.bv` (branching, resumable budgets and replay),
`src/emit.bv` (portable and target-profile rendering/spans), tests, and the
architecture/implementation documentation.

## Design

- Add only two typed fields to `Instruction`: `labelName` for a label marker
  and `targetLabelId` for a branch target. Label identity is the instruction ID,
  so moving or renaming a label preserves its identity. Branches reference the
  stable label ID, never an ordinal or live label text.
- Add operation kinds after the frozen CORE-001 ranges: 11 `label`, 12 `jmp`,
  and 13–22 `jz`, `jnz`, `jlt`, `jle`, `jgt`, `jge`, `jlo`, `jls`, `jhi`,
  `jhs`. Legacy kinds 1–10 and their integer encodings remain byte-for-byte
  unchanged. Control-flow operands are register A, register B and a stable
  target label ID; unconditional `jmp` takes only the target. `label` takes a
  name. Labels and control flow are validated as entry-body constructs for
  FLOW-001; control flow inside inline definitions is rejected explicitly until
  the reusable-routine package defines its expansion contract.
- `resolveLabels(body) -> Result<LabelMap, List<Diagnostic>>` returns each
  label's stable ID, name and zero-based boundary index, rejecting duplicate
  names and malformed names. `validateFlow(body)` additionally rejects missing
  targets, invalid operand shapes and control flow inside inline bodies.
  `validateDocument`, project decode/validation and `prepare` all run this
  validation before publication/execution.
- `nextPC(state, instruction) -> FlowResult` takes a state carrying the current
  boundary, instruction count, registers, width and resolved labels. It returns
  an explicit taken/fallthrough successor or halt. Equality compares canonical
  bits; signed family conditions interpret the selected width as signed;
  unsigned family conditions compare bit patterns as unsigned. A missing target
  is a fault, never a hang or silent fallthrough.
- A conditional branch has two successors. A taken branch selects the label's
  boundary; a false condition falls through to the next instruction. `jmp` has
  only the label successor; falling past the entry body halts. `run` counts
  executed units against its budget and returns `budget` with an unhalted,
  resumable session for an infinite loop. `back` and `reset` replay through
  the same deterministic control flow to the previous or initial unit so loop
  iterations do not corrupt cursor restoration.
- Emission aligns with Briev's reviewed templates. Portable emits labels at
  column zero and `jmp`/conditional rows at four spaces. AArch64 emits
  `cmp` followed by `b.<condition>` (or `b` for `jmp`). RV64 emits direct
  `beq`/`bne`/`blt`/`ble`/`bgt`/`bge`/`bltu`/`bgeu`/`bltu`/`bgeu`
  compare-and-branch instructions (or `j` for `jmp`). Every label and branch
  source range is present in the portable/profile span lists.
- Project v1 JSON gains optional control-flow spellings (`label`, `jmp`, and
  the j-family) with `{"name":"..."}` for label definitions and
  `{"label":"<stable-id>"}` for target references. Existing v1 shipment and
  long fixtures must still decode and re-encode byte-identically because no
  new fields are emitted for legacy operations.

## Alternatives and tradeoffs

- **Use a separate flag-setting `cmp` instruction** — rejected for this
  package because Briev's `.bad` has no RV64 lowering for flag-based `cmp`;
  portable compare-and-branch operations map cleanly to both supported targets
  and keep branch semantics explicit.
- **Reference labels by editable name** — rejected because renaming a label or
  moving a block would silently retarget or dangle branches. Stable label IDs
  keep identity; emitted text resolves names only after validation.
- **Follow branches only in the UI/replay** — rejected because the shared
  execution model is the semantic source of truth. Branching must live in
  `src/execution.bv` and be covered by pure tests before graph UI work.
- **Allow inline-definition control flow now** — rejected as a misleading
  partial feature: inline expansion currently flattens calls into source-block
  steps. Reject it explicitly with a named diagnostic; the later definitions
  package can define hygiene and expansion behavior.
- **Bump the project schema** — rejected for this increment because existing
  v1 fixtures are the compatibility oracle. New fields are optional and emitted
  only for new operations; old v1 bytes remain byte-identical. The contract
  documents that v1 readers must now accept the additive control fields.

## Affected contracts and documentation

- `docs/architecture/program-model.md` — label identity, resolve/validate,
  branch references, entry-body boundary and inline restriction.
- `docs/architecture/instruction-model.md` — catalogue keys for the portable
  j-family and compare semantics across widths/signedness.
- `docs/architecture/execution-model.md` — successor selection, budgets,
  replay and fault behavior for branches/loops.
- `docs/architecture/source-generation.md` — portable/AArch64/RV64 control
  source and source spans.
- `docs/architecture/project-format.md` — optional label/branch JSON spellings
  and backward-compatible v1 validation.
- `README.md` — current supported control-flow inputs and limits.
- `docs/implementation/PROGRESS.md` and `DEPENDENCIES.md` — claim, tests and
  state transition after final validation.

## Verification and falsifiers

- Add `tests/flow.bv` and wire it into `make test`.
- Prove `resolveLabels` maps stable IDs to boundaries, rejects duplicate names,
  malformed names and missing targets before execution.
- Execute a countdown loop (`MOV r0,3; MOV r1,1; loop: SUB r0,r0,r1; JGE
  r0,r1,loop`) to zero and assert the final registers, block PC and halted state.
- Exercise both successors of a conditional branch with different fixtures and
  assert taken jumps to the label boundary while not-taken falls through.
- Run an infinite `JMP` loop with a finite budget and assert `stop == "budget"`,
  an unhalted resumable session and a second run continuing the loop.
- Verify `back`/`reset` after loop execution restores exact prior state.
- Emit exact portable, AArch64 and RV64 source for the countdown program and
  assert half-open spans map label and branch instruction IDs to their bytes.
- Reject a conditional branch with a missing target, duplicate labels,
  malformed control operands and inline-definition control flow.
- Run the complete Briev suite, build, Chromium smoke, queue self-tests,
  Praetor validation, diff checks and documentation-link checks.
- Falsifiers: a branch target resolving by array position, a rename/move
  changing branch target identity, an infinite loop hanging instead of
  returning `budget`, a missing label executing partially, or an unsupported
  profile emitting a supposedly valid branch would all fail this plan.

## Results and evidence

Record actual outcomes, affected contracts/docs, commits and portable evidence
labels as work completes. Private logs remain outside the checkout.

## Change history

- 2026-12-18T17:38:49+01:00 — Plan created before implementation.

- 2026-12-18T18:40:48+01:00 — Implemented FLOW-001 across the shared typed model, catalogue, edits/project validation, execution, emission and tests. Added stable label IDs, the portable j-family (label, jmp, jz/jnz/jlt/jle/jgt/jge/jlo/jls/jhi/jhs), explicit nextPC successors, bounded resumable loops, deterministic unit replay and portable/AArch64/RV64 source spans. Added tests/flow.bv (8 tests) and smoke QEMU countdown checks. The legacy catalogue stays on its original 12-row allocation profile so the 512-instruction browser limit remains green. Full make test passed with 77 Briev tests, 20 legacy fixtures/38 QEMU runs, control-flow AArch64/RV64 runs and the 512-instruction browser check; queue self-tests, smoke syntax, diff checks and Praetor passed. Briev release binary used: SHA-256 07b33918669cd9cc18e9b74ebcb9c679d304984eb4d9069420547426608d84c9; sibling checkout is dirty and freshness reports stale due external work, which was not modified.
