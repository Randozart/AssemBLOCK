# Program model and editor commands

Target contract for the migration from index.rbv. Names below describe data, not literal Briev syntax.

## Ownership

A project owns modules. A module owns an ordered list of definitions and entry points. A body owns an ordered list of instructions. A label identifies a boundary in a body. A call references a definition ID. A reusable inline definition and an ABI routine have distinct kinds. An authored instruction holds its ID, operation key, typed operands and overrides keyed by target profile. Keep the editor draft, viewport, selected tracks and machine state outside this structure.

Persist stable, project-unique IDs. Start with a monotonically increasing counter serialized as decimal text. IDs never contain an array index or an editable name. Reserve imported IDs, detect collisions before merging and allocate new IDs for copied subtrees with internal references remapped. Undo restores removed identities without rewinding the allocation high-water mark. Renaming a label or moving a block keeps its identity. The emitter resolves names after validation.

## Edit boundary

`apply(document, expectedRevision, command) → accepted(document, inverse, changedIds) | rejected(diagnostics)`. Validate the entire candidate before publishing any change. An accepted semantic edit advances the revision once, invalidates the dependent mapping, grade, trace and build results, and rewinds execution. No-op, failed or cancelled drafts change none of those. A later successful edit clears redo. Undo and redo publish new revisions. Preserve at least the existing one-edit undo until history is implemented.

| Command | Required behavior |
|---|---|
| Insert at boundary | Identify body plus before-ID or end. Inserting a template creates a fresh ID. |
| Move | Remove then resolve destination by surviving ID. Dropping on self is a no-op. For the existing block-on-block gesture, resolve to the original destination index after removal. Keep overrides. |
| Patch operands | Preserve ID and validate all active and hidden alternatives. Reject incompatible overrides with a repair action. |
| Replace instruction | Preserve the location's ID for references. Show effects and discarded alternatives before replacing the operation. Allow undo. |
| Delete | Reject dangling label or call references unless the command contains a complete retarget operation. |
| Extract definition | Replace a contiguous region atomically by a call. Infer or request explicit live-ins, live-outs and effects. Reject branches entering its interior. |
| Change view | No semantic revision, rebuild or loss of source. |

Keep a draft tied to its ID and base revision. A stale selection never edits the instruction now occupying its old row. Touch, pointer and keyboard gestures dispatch identical commands. Consume a pointer release once. Provide a textual or keyboard route to every drag action.

## Control flow and scale

Derive basic blocks from entry, label targets and instructions following terminators. Conditional branches have named taken and fallthrough successors. Calls carry continuation and effect information. Returns have no local successor. Report unresolved or ambiguous targets. Graph editing translates back into ordered commands with a fallthrough diff. Handle loops by visiting identities, never by recursively expanding the graph.

Keep source order authoritative and make listing and graph projections reversible by ID. Render only visible rows plus a bounded margin, with focus and breakpoints recoverable offscreen. Test editing the fifth and hundredth instructions before scaling to the large fixture. Deeper milestone tests live in the [capstone](../plans/2026-12-17-125140-theme-park-capstone.md).

## Migration fixture

Start with MOV 6, ADD self and MOV 9, IDs A, B and C. Override B on both targets. Move C before B, patch A to 17, then undo the patch. Expect A,C,B with both alternatives still attached to B. Deleting a referenced label fails without changing this order. A copy of B gets a new identity. Slot positions, together with the legacy integer encoding, must never become the on-disk ID.
