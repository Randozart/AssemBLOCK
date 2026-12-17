# Editor foundations

[program-model](../../architecture/program-model.md) · [instruction-model](../../architecture/instruction-model.md) · [source-generation](../../architecture/source-generation.md) · [project-format](../../architecture/project-format.md) · [execution-model](../../architecture/execution-model.md)

[Queue and state](../DEPENDENCIES.md) · [Required completion checks](../ACCEPTANCE.md) · [Record a handoff](../PROGRESS.md)

Paths are relative to the repository root. Add focused regression fixtures under tests/ or extend smoke.cjs. Every card inherits the shared acceptance rules. Keep proposed modules aligned with existing boundaries when earlier packages have established different paths.

### First assignment walkthrough

Start in smoke.cjs. Capture the existing UI results before changing production code. Use the reviewed shipment source in the source-generation contract as the first independent expected value. Store expected bytes and a manifest of input actions, targets and expected return values under tests/legacy/. Include empty, MOV, ADD, SUB, AND, OR, XOR, SEXTH, one and two overrides, symbolic cargo and an inline call. Reuse checkTarget and compareTracks. Cover trailing newlines, the cached draft after Cancel and a rejected override. Compare downloaded files with the reviewed fixtures as well as with the source pane. Run make test. The first card should leave the shipped page unchanged. Submit a concise parity table and list any unsupported assumptions.

## CORE-001

**Capture the legacy program boundary** · Phase I

- **Requires** No package prerequisites
- **Files** `index.rbv`, `smoke.cjs`, `tests/legacy/`
- **Interface** legacyCase(actions, profiles) → source bytes, track lines, return bits, visible PC
- **Deliver** Capture the existing block and override inputs through the UI. Save deterministic source, target text and observable results as reviewed fixtures. Include symbolic cargo and the inline double.
- **Pass** MOV 6, ADD self and both target variants match the existing source and return 12. Dispatch the same edit by pointer and keyboard.
- **Reject or recover** Try an invalid literal and a conflicting shift edit. Verify byte-identical output and unchanged PC. Never regenerate expected bytes from the code under test.

## CORE-002

**Introduce typed program identities** · Phase I

- **Requires** CORE-001
- **Files** `src/program.bv`, `index.rbv`
- **Interface** decodeLegacy(slots, definitions) → Document or diagnostics
- **Deliver** Decode the legacy representation into ordered instruction records. Give bodies, instructions and definitions fresh stable IDs. Retain the old path as a temporary test oracle.
- **Pass** Round-trip every reachable legacy kind, including empty, symbolic copy, custom call and both override bits. Move a block without changing its ID.
- **Reject or recover** Reject a stale revision and an unbound definition. Verify MOV 65535 is never decoded as a target mask.

## ISA-001

**Centralize the instruction catalogue** · Phase I

- **Requires** CORE-002
- **Files** `src/instructions.bv`, `index.rbv`
- **Interface** lookup(key, profile) → OpSpec. validate(spec, args) → diagnostics. effects(spec, args) → EffectSet
- **Deliver** Provide lookup, validate and effects for every existing operation. Route palette, search, draft roles, interpretation and emission through operation keys. Record compiler data provenance.
- **Pass** Compare every starter form and availability state with CORE-001. Check aliasing when both ADD inputs are the destination.
- **Reject or recover** Reject wrong arity, bad register class and unavailable profile. Unknown effects remain unknown.

## EDIT-001

**Replace slot mutations with ordered commands** · Phase I

- **Requires** CORE-002 ISA-001
- **Files** `src/program.bv`, `src/edits.bv`, `index.rbv`
- **Interface** apply(document, revision, command) → next document, inverse and invalidated IDs or diagnostics
- **Deliver** Implement insert, patch, move, replace, delete, extraction, undo and redo with revision checks. Translate existing gestures to these commands.
- **Pass** Run the A,C,B identity fixture and undo a replacement. Redo restores overrides and selection by ID.
- **Reject or recover** Reject dangling references and simultaneous stale edits atomically. Editing after undo discards the obsolete redo branch.

## RUN-001

**Execute arbitrary straight-line sequences** · Phase I

- **Requires** EDIT-001
- **Files** `src/execution.bv`, `index.rbv`
- **Interface** prepare(document, fixture, limits) → Session. step(session, unit) → event or stop reason
- **Deliver** Implement prepare, step, back, run and reset over ordered IDs, including inline bodies. Eliminate fixed slot dispatch and separate run revision from view state.
- **Pass** Compare prefix states for 0, 1, 5 and 100 instructions. Step over two inline calls and replay.
- **Reject or recover** A budget stop is resumable. A program edit invalidates history and a view change does not.

## SRC-001

**Emit ordered programs with source spans** · Phase I

- **Requires** EDIT-001
- **Files** `src/emit.bv`, `index.rbv`
- **Interface** emit(document, profiles) → UTF-8 bytes, spans and diagnostics
- **Deliver** Walk the model to produce deterministic source, typed alternatives, byte spans and downloads. Remove duplicated source assembly from edit handlers.
- **Pass** Compare golden bytes and both compiled targets for existing fixtures plus a fifth instruction. Repeated calls map back to distinct sites.
- **Reject or recover** Reject unresolved calls. No grouped operation can silently lose a target alternative.

## UI-001

**Remove the four-block ceiling** · Phase I

- **Requires** RUN-001 SRC-001
- **Files** `index.rbv`, `src/editor.bv`, `smoke.cjs`
- **Interface** window(order, anchorId, viewport) → visible IDs and scroll offsets. dispatch(gesture) → Command
- **Deliver** Bind a scrollable window of stable IDs to the shared canvas. Keep focus, keyboard placement, readouts, selection and hidden profiles across scroll. Retire the slot adapter.
- **Pass** Insert the fifth block through the UI, move the hundredth to the start, patch offscreen and run. Check phone and desktop.
- **Reject or recover** Drop outside the canvas and cancel a draft during scroll. No duplicate or lost operation. The old full-stack rejection is replaced by positive growth and explicit resource-limit tests.

## ISA-002

**Width-aware calculator** · Phase I

- **Requires** UI-001
- **Files** `src/instructions.bv`, `src/execution.bv`, `index.rbv`
- **Interface** evaluate(op, width, signedness, inputs) → result bits and defined flags or fault
- **Deliver** Expose supported integer widths, signed inspection, carry and overflow, with explicit support flags per target. Provide a calculator fixture.
- **Pass** Show 255 plus 1 wrapping to 0 at eight bits and reaching 256 at sixteen. Verify signed 127 plus 1 independently.
- **Reject or recover** Reject an unspecified width or illegal shift. Refuse export of an unimplemented width.

## REG-001

**Profile register banks** · Phase I

- **Requires** ISA-002
- **Files** `src/profiles.bv`, `index.rbv`
- **Interface** resolveRegister(profile, operand) → storage identity, bit range, access and aliases
- **Deliver** Describe registers, aliases, reserved locations and ABI effects per profile. Generate inspector rows and operand options from validated data.
- **Pass** Match x0 and a0 to their logical input, show overlapping aliases and highlight the last committed write.
- **Reject or recover** Do not infer unavailable live physical values. Reject invalid pins and reserved destinations.

## SAVE-001

**Portable project exchange** · Phase I

- **Requires** UI-001
- **Files** `src/project.bv`, `tests/projects/`
- **Interface** encode(project) → bytes. decode(bytes, limits) → validated candidate or path diagnostics
- **Deliver** Implement encode, validate and import for the v1 project contract. Add fixture schema and a versioned migration boundary.
- **Pass** Import the example in project-format.md and re-export the shipment fixture identically. Restore a project longer than four blocks.
- **Reject or recover** Reject duplicate IDs, unsafe paths and future versions without changing the open project.

## SAVE-002

**Autosave and independent copies** · Phase I

- **Requires** SAVE-001
- **Files** `src/storage.bv`, `index.rbv`
- **Interface** save(project, expectedGeneration) → generation or conflict. recover(projectId) → verified generation
- **Deliver** Implement generation-based local saves, recovery, conflict handling and explicit import/export. Keep layout and progress separate.
- **Pass** Reload a draft and fork it. Editing the fork leaves the original intact.
- **Reject or recover** Simulate quota failure, concurrent revisions and a truncated current generation. Recover the previous copy and offer export.

## ACA-001

**Make Academy use the shared project** · Phase I

- **Requires** SAVE-002 ISA-002
- **Files** `src/academy.bv`, `index.rbv`
- **Interface** evaluateAttempt(assignmentVersion, program, fixtures) → stars, criteria and first failing case
- **Deliver** Implement assignment fixtures, visible criteria, separate attempts, stage thresholds and return from Developer. Add MOV then the calculator.
- **Pass** Pass the double assignment on varied inputs. Reopen an earlier solution and improve the score without losing the best copy.
- **Reject or recover** A constant 12 fails on input 9. Imported progress cannot award stars. Developer remains unrestricted.
