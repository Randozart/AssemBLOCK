---
schema: "codex-work-plan/v1"
created_at: "2026-12-19T17:10:39+01:00"
timezone: "Europe/Amsterdam"
status: "completed"
baseline_commit: "90274a9ca079993dd53c579779a9708e7b0906b4"
supersedes: []
superseded_by: []
related:
  - "docs/plans/2026-12-18-173849-flow-001-labels-branches.md"
  - "docs/plans/2026-12-17-182317-src-001-ordered-source-emission.md"
  - "docs/plans/2026-12-17-173518-edit-001-ordered-commands.md"
---

# DEF-001 · Reusable parameterized definitions

## Purpose

Implement the Phase IV reusable-definition package: named signatures with
typed arguments, nested inline definitions, per-expansion label hygiene, a
migrated library UI that no longer assumes one definition, and project
persistence that keeps every existing zero-parameter v1 fixture byte-identical.
The expansion boundary must reject recursion and wrong argument types before a
caller's document, source or execution state can change.

## Baseline

- Clean `main` at `90274a9ca079993dd53c579779a9708e7b0906b4`.
- Current AssemBLOCK build SHA-256
  `233e119cd193b7e747af0489cfdc3953550694a2f3ba5a2a3e8e5012d0219345`
  matches the live HTTPS response at `https://assemblock.randoz.art/`.
- Definitions store only `{id, name, bodyId}`. Calls are kind 10 with `symbol`
  equal to the definition id. Extraction supports one caller-owned
  straight-line definition; inline control flow is rejected by FLOW-001.
- Source emission expands calls for target previews, execution expands calls
  into steps, and project JSON stores `definitions:[{id,name,body}]` and
  `call` operands as `[{"def":"<id>"}]`.
- The Briev compiler release includes the #314 aggregate-parameter fix and is
  used for the new module and tests.

## Scope

- `src/program.bv`: add `Parameter`, extend `Definition` with parameters and
  give calls typed argument slots while keeping all existing instruction fields.
- `src/definitions.bv` (new): signature parsing, typed argument helpers,
  parameterization/instantiation, model validation, cycle rejection, and
  `expand`/`expandDocument` with stable provenance and hygienic labels.
- `src/flow.bv`: allow labels/control flow inside inline bodies so expansion can
  own hygiene, while retaining per-body label validation.
- `src/edits.bv`: carry parameters through Extract, instantiate on Unextract,
  preserve exact templates in undo/redo, and validate model semantics before
  publication.
- `src/emit.bv`: render signatures, parameterized calls and template bodies in
  portable source; render target sources from hygienic expansions.
- `src/execution.bv`: prepare blocks from hygienic expansions and execute local
  inline branches while preserving existing step/replay/budget contracts.
- `src/project.bv`: optional definition `params`, typed call argument operands
  and template `param` operands; preserve old JSON bytes for zero-parameter
  programs.
- `index.rbv`: migrate the single-definition library card to a list of
  definitions; add signature input, argument inputs, multiple callable rows,
  and retain the existing `#call`/`#define` affordances.
- `tests/definitions.bv`, existing focused tests, `smoke.cjs`, architecture and
  implementation docs, queue and handoff records.
- `Makefile`: add the new test suite to the normal gate.

Out of scope: ABI stack frames/calling conventions (ABI-001), multi-file modules
(PROJ-001), and lossless source import (SRC-002). Definitions remain inlined at
the source/execution boundary; there is no runtime stack or return instruction.

## Design decisions

1. **Typed parameters live on the definition.** `Parameter { name, typeName }`
   supports three parameters with types `reg` or `imm16`. Names follow the
   existing ASCII label-name grammar. Definitions reject duplicate parameter
   names, duplicate definition names, invalid types, and recursive call graphs.
2. **Calls reuse the instruction's three otherwise-unused operand fields.**
   For kind 10, `symbol` stays the definition id; `dst`, `lhs`, `rhs` carry up
   to three positional arguments. A concrete register is encoded as
   `65536 + index`, an immediate as `0..65535`, and a reference to an enclosing
   definition parameter as `-1 - index`. This preserves the instruction struct
   and keeps type identity lost nowhere: a register argument can never be
   mistaken for an immediate.
3. **Template operands are explicit placeholders.** Inside a definition body,
   a register placeholder is `2 + parameterIndex` in `dst`/`lhs`/`rhs`; an
   immediate placeholder is `65536 + parameterIndex` in `literal`. Placeholders
   outside a definition-owned inline body are rejected.
4. **Parameterization is deterministic.** When a stack is extracted with a
   signature, distinct reg values and distinct immediate values are bound to
   parameters in first-appearance order within their type. Every declared
   parameter must be used and every operand value must be covered; otherwise
   extraction is rejected rather than silently approximating a signature.
5. **Expansion is the single semantic projection.** `expandDocument` walks the
   entry body and recursively inlines calls, substitutes parameters, resolves
   forwarded parameter references, and rewrites local labels to hygienic stable
   ids with deterministic display names. Every operation carries its source
   instruction id, expansion id (`callPath + ":" + instructionId`), block id,
   call path and depth. The emitter and execution consume this projection
   instead of each maintaining a separate recursive expansion.
6. **Cycles and type errors are candidate validation failures.** `validateDocument`
   and `validateProject` verify arity, type compatibility, placeholder scope and
   a static call graph before any command or import can replace live state.
7. **Compatibility is byte-first.** Zero-parameter calls keep the existing
   `{"def":"id"}` encoding and portable `Name` line; definitions without
   parameters omit the new optional `params` field. Existing golden fixtures
   must round-trip identically.

## Alternatives and tradeoffs

- Add a list field to `Instruction` for arguments — rejected: it would force
  broad literal churn across every module and test while giving no advantage
  over the reserved call operand slots, since the definition owns the types.
- Treat all call arguments as raw immediate integers and infer register vs
  immediate from the signature — rejected: a wrong-type `r0` versus `0` would
  be indistinguishable, defeating the required pre-mutation rejection.
- Reject all control flow in definitions — rejected: DEF-001 explicitly owns
  per-expansion label hygiene and FLOW-001 deferred this contract to DEF-001.
- Rename labels with simple original-name suffixes based only on definition id —
  rejected: repeated calls to the same definition would collide. Hygiene uses a
  traversal-ordered counter carried across the complete expansion.
- Add a runtime stack/return mechanism now — rejected: that is ABI-001. This
  package expands inline and preserves budgets/replay without claiming a
  calling convention.

## Falsifying tests

- A parameterized MOV+ADD definition called with `(r0, 6)` expands to concrete
  `mov r0, 6; add r0, r0, r0` and yields 12; a second call site yields another
  distinct expansion id and the program yields 24.
- Two different definitions called repeatedly each produce distinct expansion
  ids; project encode/decode preserves them and re-expansion yields the same
  ids.
- A nested definition (outer forwards a parameter reference to an inner
  definition) expands correctly and rejects a recursive A→B→A graph before the
  caller document changes.
- Passing a register tag where `imm16` is required and an immediate tag where
  `reg` is required both produce `argument-type` and leave the revision and the
  live document unchanged.
- A definition with a local label and self-branch, inlined twice, produces two
  distinct hygienic label ids/display names and each branch targets its own
  local label.
- All prior tests, golden emission bytes, project fixtures, execution replay
  and browser checks remain green.

## Verification

- Focused: `brievc check src/definitions.bv`, new `tests/definitions.bv`,
  `tests/edits.bv`, `tests/emit.bv`, `tests/execution.bv`, `tests/flow.bv`,
  `tests/project.bv`.
- Full: `make test` (includes build, format, all Briev suites and Chromium
  smoke), `praetor validate --warn`, `git diff --check`, and verified-development
  final validation against a frozen tree.
- Browser: extend `smoke.cjs` to create a parameterized definition, call it,
  persist/reload, inspect the distinct expansion/source, and retain portrait
  geometry and no-page-error checks.
- Documentation: update program model, source generation, execution model,
  project format, README usage, CHANGES, queue and PROGRESS. Keep final logs
  outside the checkout under the package evidence label.

## Results and evidence

Implemented and verified on 2026-12-19. `src/definitions.bv` is the shared
parameterization/validation/expansion boundary; `Definition.parameters`, typed
call slots, template placeholders, optional `params` project data, multiple
definition UI rows and label hygiene are in place. Zero-parameter v1 fixtures
remain byte-identical.

Focused and full Briev coverage: 23 suites, 161/161 tests. Chromium smoke
passed all existing and new phases, including DEF-001 multiple definitions,
typed call arguments, repeated calls and reload persistence. A first full
`make test` run passed build, format and every Briev suite but one smoke target
compile hit a 10-second timeout under system load average ~159; rerunning the
identical smoke suite passed in full once load dropped. Evidence label:
`def-001-parameterized-definitions`; logs stay outside the checkout.

## Change history

- 2026-12-19T17:10:39+01:00 — Plan created before implementation.
- 2026-12-19T17:12:00+01:00 — Recorded design, falsifying tests, compatibility
  constraints and verification scope before editing source.

- 2026-12-19T18:06:00+01:00 — Review tree frozen after focused tests and
  Chromium definitions-lab smoke passed; full gate started.
- 2026-12-19T18:20:00+01:00 — Completed after 161/161 Briev tests, build and
  format checks, and full Chromium smoke rerun; transient external compiler
  timeout recorded rather than hidden.
