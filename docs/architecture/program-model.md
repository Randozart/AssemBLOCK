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

## Current implementation (EDIT-001, 2026-12-17)

`src/edits.bv` implements the edit boundary as typed commands: `Insert`, `Patch`,
`Move`, `Replace`, `Delete`, `Extract`, `Unextract`, `DeleteDefinition`,
`Restore` and `RestoreDefinition`. `apply(document, expectedRevision, command)`
returns `EditResult { document, inverse, changedIds, invalidatedIds, focusId,
changed }` or a diagnostic list. Accepted semantic edits advance the revision
once; no-ops and rejections leave it unchanged. `History` plus `historyUndo` /
`historyRedo` drive undo/redo, and `historyRecord` clears the redo branch on a
new edit. Every candidate is checked for project-unique IDs, resolved bodies
and resolved call targets before publication.

In `index.rbv` the authoritative `Document` lives in a one-element
`documents: List<Document>` cell because the current RBV/WASM backend
miscompiles an imported struct root state passed as an argument. Selection is
remembered as `selectedId`; the active row position is only a view locator.

`src/editor.bv` now owns the bounded editor window and gesture dispatch.
`window(order, anchorId, viewport) -> EditorWindow` returns the visible stable
IDs, start/end indices, top/bottom offsets and an adjusted scroll position.
`dispatch(gesture) -> EditCommand` maps insert, replace, move, delete and patch
gestures onto `src/edits.bv`. The Developer canvas renders only visible rows
plus a bounded overscan as object rows inside a fixed-height virtual spacer;
native scroll position updates the window without replacing the scroll
container, so selection, an open operand draft, enabled target profiles and
execution readouts survive scrolling. The UI accepts at most 512 entry
instructions and rejects further insertions with a visible notice; the model
itself is not truncated. Definition deletion never removes a referenced
definition; labels and branch retargeting belong to FLOW-001.

## Control flow and scale

Derive basic blocks from entry, label targets and instructions following terminators. Conditional branches have named taken and fallthrough successors. Calls carry continuation and effect information. Returns have no local successor. Report unresolved or ambiguous targets. Graph editing translates back into ordered commands with a fallthrough diff. Handle loops by visiting identities, never by recursively expanding the graph.

Keep source order authoritative and make listing and graph projections reversible by ID. Render only visible rows plus a bounded margin; UI-001 implements this window and keeps focus/selection recoverable offscreen. Breakpoint recovery follows DBG-001. The fifth-instruction and hundredth-to-start browser checks live in `smoke.cjs`; deeper milestone tests live in the [capstone](../plans/2026-12-17-125140-theme-park-capstone.md).

## Migration fixture

Start with MOV 6, ADD self and MOV 9, IDs A, B and C. Override B on both targets. Move C before B, patch A to 17, then undo the patch. Expect A,C,B with both alternatives still attached to B. Deleting a referenced label fails without changing this order. A copy of B gets a new identity. Slot positions, together with the legacy integer encoding, must never become the on-disk ID.

## Control flow (FLOW-001, 2026-12-18)

`src/flow.bv` adds labels and the portable compare-and-branch family. The
typed `Instruction` keeps its ordered, stable ID and stores its operation's
symbol operand in `symbol`: a call uses the definition ID, a label marker uses
its display name, and a branch uses the stable target label ID. Operation kinds
11–22 are `label`, `jmp`, `jeq`, `jne`, `jlt`, `jle`, `jgt`, `jge`, `jlo`,
`jls`, `jhi` and `jhs`; legacy kinds 1–10 and their CORE-001 encodings remain
unchanged. Kinds 24–30 (`mul`, `div`, `mod`, `shl`, `shr`, `not`, `sar`) use
the high-coded layout documented in the instruction model and round-trip through
the typed OpSpec, definitions, project encoder and target emitter without
colliding with legacy low-digit slots.

A label marker is an instruction record with ID, name and zero-based boundary
position; its ID is its identity. Moving or renaming a label therefore keeps
the identity, while branches continue to reference that ID. `resolveLabels(body)
-> Result<LabelMap, List<Diagnostic>>` returns `LabelBoundary { labelId, name,
boundary }` entries and rejects duplicate or malformed names. `validateBodyFlow`
also rejects missing targets, malformed branch shapes and source symbols on
non-symbol operations. Inline bodies may contain local labels and branches;
DEF-001 expansion gives each call its own hygienic label namespace. The edit
validator, project validator, emitter and execution preparation all run this
validation before publishing or executing a candidate.

`nextPC(state, instruction) -> FlowResult` takes a `FlowState` carrying the
current boundary, instruction count, registers, width and resolved labels. A
conditional branch has exactly two successors: the resolved label boundary when
its condition is true and `pc + 1` when false; `jmp` has only the label
successor; falling past the body halts. Signed conditions (`jlt`, `jle`, `jgt`,
`jge`) compare canonical signed values and unsigned conditions (`jlo`, `jls`,
`jhi`, `jhs`) order raw fixed-width bit patterns; equality is shared. A missing
target is a fault rather than a silent fallthrough.

DEF-001 owns inline label hygiene and parameterized expansion; see the next
section.

## Parameterized definitions (DEF-001, 2026-12-19)

`Definition` carries `{ id, name, bodyId, parameters }`, where each
`Parameter` is `{ name, typeName }` with type `reg` or `imm16`. Names are unique
within a definition and a definition holds at most three parameters. Call
instructions keep `symbol` as the definition id and use `dst`, `lhs`, `rhs` as
up to three typed argument slots; `literal` records the supplied argument
count. A concrete register is encoded as `65536 + index`, an immediate as
`0..65535`, and an argument forwarded from the enclosing definition as
`-1 - parameterIndex`.

Inside a definition body, register placeholders use `2 + parameterIndex` in
register fields and immediate placeholders use `65536 + parameterIndex` in
`literal`. `parameterizeInstructions` binds first-seen distinct register and
immediate values to the declared parameters and returns the concrete call
arguments; `instantiateInstructions` performs the inverse substitution for
unextract. `src/definitions.bv` owns the shared `expandDocument` /
`expandDefinition` projection:

- each call emits a call marker followed by its inlined body;
- arguments are type-checked, substituted and forwarded through nested calls;
- every operation carries `instructionId`, `expansionId`, `blockId`,
  `callPath`, `depth` and `isCallSite`;
- each expansion's local labels become hygienic ids and deterministic display
  names (`loop_1`, `loop_2`, …), so repeated calls never collide;
- recursion, depth overflow, argument-count errors and argument-type errors
  return diagnostics before any caller mutation.

The Developer library lists every definition and exposes positional argument
inputs. Zero-parameter calls retain the legacy `def`-only JSON form, and
definitions without parameters omit `params`, so existing v1 fixtures remain
byte-identical.

## Control-flow graph (FLOW-002, 2026-12-18)

`buildGraph(body, labels) -> FlowGraph` is a pure projection of an ordered
body and its resolved labels. `GraphBlock` carries a stable block ID (the
first instruction's stable ID), start/end instruction boundaries, instruction
IDs, optional label identity/name, optional terminator ID and reachability.
`GraphEdge` carries block indexes/IDs, the controlling instruction ID, target
label ID and a typed kind: `jump`, `taken`, `fallthrough`, `halt` or
`unresolved`. `FlowGraph` returns the blocks, edges and diagnostics.

Blocks begin at the entry, every label marker and the instruction after a
branch terminator. A `jmp` has one jump successor or an unresolved edge; a
conditional branch has a taken edge to its target and a fallthrough edge to
the next block (or a halt edge at the end of the body); a non-branch last
block falls through to the next block or halts. Reachability starts at block
zero and runs a bounded fixed-point pass over block indexes, so self-loops and
multi-block cycles terminate without recursive expansion. Missing targets and
unreachable blocks remain visible as diagnostics or `unreachable` state.

`moveBlockInstructions(body, blockId, beforeBlockId) -> Result<List<Instruction>,
List<Diagnostic>>` translates a whole-block move into an ordered instruction
list for the existing `Restore` command, preserving undo, history, autosave
and execution invalidation. Missing blocks and interior anchors are rejected
with `stranded-label` rather than splitting a label from its block; the
candidate is revalidated before return. `fallthroughDescription(graph,
blockId)` reports `block N`, `halt` or `no fallthrough` for the UI preview.

The Developer **Listing / Graph** switch renders the graph from the same
`Document`; it is not a second edit model. Selection remains the shared
instruction ID: a graph block focuses its terminator when present, otherwise
its first instruction, and switching back to Listing reopens that identity.
`index.rbv` builds graph rows only while the Developer graph view is visible
and previews a move by evaluating the candidate `Restore` without committing
it.

## Breakpoint identity (DBG-001, 2026-12-18)

A source breakpoint is view/session state identified by a stable instruction
ID, never by a row ordinal, slot or label name. Toggling a breakpoint stores
only `Breakpoint { instructionId }`; listing and graph projections mark the
owning block from that identity. The ID is not embedded in project v1 content.
If an edit or undo deletes the target, the ID remains visible as
`Unresolved breakpoints: …` and `resume` returns `stop == "unresolved"` with no
partial execution until the stale breakpoint is cleared. Moving or patching
an instruction preserves its ID and therefore its breakpoint; this is distinct
from execution state, which is reset on a semantic edit.

## Callable routines and ABI contracts (ABI-001, 2026-12-19)

`src/abi.bv` distinguishes an ABI callable routine from an inline definition
through the owned body's `kind`: `callable` bodies are actual functions;
`inline` bodies keep DEF-001 expansion semantics. A callable routine accepts
up to two `reg` parameters in the profile's ABI lanes (`x0`/`x1` on AArch64,
`a0`/`a1` on RV64, `r0`/`r1` on Portable) and returns its scalar result in
lane 0. Its frame is 16 bytes and uses the selected profile's stack direction
and alignment.

`planCall(signature, site) -> Result<AbiCallPlan, AbiFault>` checks the profile,
arity, frame and stack alignment, storage-identity aliases, reserved and
callee-saved clobber rules, and the first live-through value overwritten by
argument setup, a result write or declared effects. Accepted plans expose the
argument and result location strings, `stackDelta`, `alignment` and callee-saved
`preserved` obligations. `abiSignatureForDefinition` derives the signature and
clobbers from the routine body and nested callable calls;
`planDefinitionCall` supplies a document-level entry point. Callable parameters
and inline/callable cross-calls are validated before edits or projects publish.
Flattening a callable definition is rejected as
`callable-definition-unextract`.

`expandDocument` keeps callable boundaries visible: each call emits a call
marker, the callee body with parameter placeholders mapped to ABI lanes, and a
synthetic return marker (internal kind 23) after the body. Nested callable
calls preserve their own boundary and provenance. Inline definitions continue
to expand without call/return markers.

## Multi-file project resolution (PROJ-001, 2026-12-19)

`src/modules.bv` projects the ordered module list into an explicit dependency
graph. `ProjectModule` owns `{ id, name, path, imports, bodies }`; imports bind
an existing module id to a local identifier alias. `moduleContainingBody` and
`definitionOwnerModule` derive ownership from stable body identities.
`resolveProject(manifest, files)` checks relative paths, duplicate
module/name/path/alias identities, entry ownership, cross-module call imports
and cycles, then returns `ModuleGraph`, dependency-first `BuildInput` rows,
`QualifiedName` rows (`module.definition`) and diagnostics.

The flattened `Document` remains the execution and emission boundary.
`projectToDocument` consumes the resolved order; cross-module calls still use
the stable definition ID and therefore need no new instruction kind. The editor
may open another module by changing the active `Document.entryBodyId`; the
project root is retained separately as `projectEntryBodyId`, so saving and
Academy evaluation continue to use the original entry.
