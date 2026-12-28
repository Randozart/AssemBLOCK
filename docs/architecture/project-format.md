# Project format and persistence

Current v1 exchange and local-persistence contract (SAVE-001/SAVE-002, 2026-12-17). `src/project.bv` provides deterministic encoding and bounded validation; `src/storage.bv` and `index.rbv` provide generation autosave, recovery, independent copies and explicit project I/O. Use readable UTF-8 JSON with stable key ordering, order-preserving arrays and explicit schema versions. Keep machine-sized values as canonical decimal strings to avoid rounding in host tools.

```json
{
  "schema": 1,
  "nextId": "5",
  "entry": "2",
  "modules": [
    {
      "id": "1",
      "name": "main",
      "bodies": [
        {
          "id": "2",
          "kind": "entry",
          "name": "shipment",
          "exit": "ret",
          "instructions": [
            {"id":"3","op":"mov","args":[{"reg":"r0"},{"imm":"6"}],"overrides":{}},
            {"id":"4","op":"add","args":[{"reg":"r0"},{"reg":"r0"},{"reg":"r0"}],"overrides":{}}
          ]
        }
      ]
    }
  ],
  "profiles": [],
  "fixtures": [],
  "assets": []
}
```

## v1 implementation (SAVE-001)

`src/project.bv` owns the v1 exchange model and operations:

- `encode(project) -> Result<String, List<Diagnostic>>` validates first and emits canonical UTF-8 JSON bytes. Key order is fixed, arrays preserve program order, instruction records are compact one-line objects, and the output ends with a single LF. `tests/projects/shipment.json` is the byte-exact reference for the documented example.
- `decode(bytes, limits) -> Result<Project, List<Diagnostic>>` parses with `std/json`, enforces nesting depth and byte limits, rejects duplicate JSON object keys and unknown fields, checks typed operand payloads and override shapes, then validates global identity and reference rules. It returns the first failure with a JSON path subject such as `$.modules[0].bodies[0].instructions[1].args[2].imm`; no live project state is changed by a rejected candidate.
- `validateProject(project, limits)` is shared by encode and decode. `documentToProject` creates one module around the current typed Document (with an explicit module id), `documentToProjectAuto` allocates a collision-free module id from the Document high-water mark, and `projectToDocument` flattens module bodies into the current Document adapter. The live editor uses the stable module-id adapter (`projectFromDocumentStable` in `src/storage.bv`) so repeated saves do not allocate a new module identity, and keeps profiles/fixtures/assets alongside the Document adapter. Import is validated completely before live state or stored generations change.

### Identities, modules and instructions

IDs are unique, positive, canonical decimal strings across modules, bodies, instructions, definitions and fixtures. References use those IDs. `nextId` is a canonical positive decimal string strictly greater than every numeric ID; the default ID digit limit is 18. `modules` must be nonempty. A body has `kind` (`entry`, `inline` or
`callable`), a nonempty `name` and fixed `exit: "ret"`; the fixed entry exit is
emitted exactly once by the source emitter. A `callable` body belongs to an ABI
routine whose calls and returns are emitted as real control transfer rather than
inline expansion.

A module may also carry optional `path` and `imports` fields. `path` is a clean
relative file path; `imports` is an ordered array of
`{"module":"<module-id>","alias":"<identifier>"}` entries. Both fields are
omitted when empty, so legacy fixtures remain byte-identical.

`instructions[].op` uses the reviewed portable operation names and typed operand payloads:

- `mov` takes a destination `reg` and either an `imm` (MOV immediate) or a `reg` (register move).
- `add`, `sub`, `and`, `or` and `xor` take three register operands: destination, source A and source B.
- `sexth` takes destination and source registers.
- `call` takes `{"def":"<definition-id>"}` followed by zero to three typed
  argument operands (`{"reg":"r0"}`, `{"imm":"6"}` or a forwarded
  `{"param":"0"}`).

Each operand object has exactly one tagged payload: `{"reg":"r0"|"r1"|"r2"}`, `{"imm":"<canonical-non-negative-decimal>"}` or `{"def":"<positive-id>"}`. `overrides` is required and is `{}` except for ADD-double alternatives. `authored` is an optional instruction string, omitted when empty; it preserves the symbolic cargo sample's source text.

### Target overrides

`overrides` is keyed by target ID and holds a typed one-step sequence plus declared effects. v1 supports only the existing ADD-double lowering:

```json
"overrides": {
  "aarch64": {
    "sequence": [
      {"op":"lsl","args":[{"reg":"r0"},{"reg":"r0"},{"imm":"1"}]}
    ],
    "effects": {"flags":"none","memory":"none"}
  },
  "riscv64": {
    "sequence": [
      {"op":"slli","args":[{"reg":"r0"},{"reg":"r0"},{"imm":"1"}]}
    ],
    "effects": {"flags":"none","memory":"none"}
  }
}
```

The sequence operands must match the instruction's destination and source A, the immediate must be `"1"`, and ADD inputs must match. Unknown target keys, multi-step sequences, other effects or overrides on other operations are rejected.

### Definitions, profiles, fixtures and assets

- `definitions` is optional and omitted when empty. Each entry is
  `{ "id", "name", "body" }` plus optional `params` when the definition takes
  arguments. `body` resolves to a body ID in a module; `params` is a closed
  ordered array of `{ "name", "type" }` entries (`reg` or `imm16`, at most
  three, unique names). A callable body takes at most two `reg` parameters and
  returns its scalar result in lane 0. Because a missing `params` means zero
  parameters, zero-parameter definitions keep their previous bytes exactly.
- `profiles` is an explicit array of reviewed target IDs (`aarch64`, `riscv64`); duplicates are rejected. An empty array means portable only. UI track visibility never infers a hidden architecture.
- `fixtures` entries have `{ "id", "name", "width", "signedness", "r0", "r1", "expected" }`. IDs are globally unique; `width` is a canonical positive decimal string, `signedness` is `"0"` or `"1"`, and register/expected values are canonical signed decimal strings.
- `assets` entries have `{ "path", "sha256", "size" }`. `path` must be a clean relative path: no leading `/` or `\`, no empty, `.` or `..` segments, no control bytes or `:`, and therefore no absolute paths, parent traversal or external fetch URLs. `sha256` is 64 lowercase hex characters; `size` is a canonical non-negative decimal string. Duplicate asset paths are rejected.

### Limits and versioning

`ProjectLimits` bounds bytes (default 2 MiB), JSON depth (32), modules, bodies, instructions, definitions, profiles, fixtures, assets, string length and ID digit length. Exceeding a bound produces an explicit diagnostic rather than truncating input.

`schema` is the JSON integer `1`. `decode` rejects every other version with `unsupported-schema` before attempting semantic import. The migration boundary is copy-and-validate: a future migration may decode an older schema one version at a time into a candidate, validate it, and only then replace live state; it must preserve the original bytes on failure. Unknown versions remain downloadable unchanged but are not imported. No older schema exists yet.

## Save and recovery (SAVE-002)

`src/storage.bv` owns a deterministic, testable in-memory generation store; `index.rbv` adapts it to browser `localStorage`. The v1 project object remains closed and portable: storage metadata is confined to generation envelopes and index records.

### Key layout and envelopes

- Active project ID: `assemblock:v1:active` (default `main`).
- Preferences/session values: `assemblock:v1:preferences:<name>`; these are deliberately separate from project generations.
- Project index: `assemblock:v1:project:<projectId>:index` with canonical JSON `{"schema":1,"current":2,"previous":1}`. `current` is the published generation; `previous` is the last verified fallback.
- Immutable generation: `assemblock:v1:project:<projectId>:generation:<generation>`. Its strict envelope is `{"schema":1,"projectId":"<id>","generation":2,"project":"<canonical SAVE-001 project JSON string>"}`. Unknown fields, duplicate keys, schema mismatches, wrong project IDs or wrong generation numbers are rejected.

### Save, conflict, quota and recovery

`save(state, projectId, project, expectedGeneration)` validates and encodes the project, rejects a stale `expectedGeneration` without writing, stages a new generation payload, decodes it back with `decodeProjectEnvelope`, and only then updates the index to point at it. The previous generation remains available. Quota refusal, denied storage and write/read-back failures leave the prior index pointer intact; an orphan staged generation is ignored until replaced.

`recover(state, projectId)` verifies the current generation first, then the previous pointer, then scans loaded generation records if the index is missing or damaged. A successful fallback repairs the index and returns a notice. In the browser, an unreadable current generation recovers the previous verified copy on startup, shows a recovery banner and offers **Export copy**.

`forkProject(state, sourceProjectId, targetProjectId, project)` writes generation 1 under a fresh project ID (`copy-1`, `copy-2`, …). It never reads or rewrites the source namespace, so later edits to the fork leave the original generations and index byte-identical.

### Explicit project I/O and browser boundary

The Source panel's **Project I/O** disclosure offers **Export .assemblock**, **Fork copy**, **Recover**, and a paste field plus **Validate & import**. Export percent-encodes canonical SAVE-001 JSON into a data URL; `.bad` source download remains a separate action. Imports are decoded with the full SAVE-001 validation path before live state changes, so malformed JSON, duplicate/unknown fields, bad references/paths and future schemas leave both the current program and stored generation untouched. The workspace is origin-local; moving browsers or origins requires explicit export/import. No account is required.

Autosave is debounced: committed edits mark the session unsaved immediately and one generation is written after a short pause. Quota failure, denied storage and stale concurrent revisions set a visible **Unsaved** state, enable the unload warning and keep explicit export available; a stale writer never overwrites a newer index.

**Browser boundary (verified 2026-12-18):** the webstack JSON parser now round-trips a full 512-instruction canonical project. Browser autosave, reload recovery and paste import run on the full editor limit without a byte guard or primitive snapshot adapter; the native SAVE-001/SAVE-002 contract keeps its 2 MiB project limit. `smoke.cjs` pins the 512-instruction autosave, reload, export, clear and paste-import path.

## Separation

Project content, build profiles, asset manifests and deterministic tests are shareable. Selection, open tracks, inspector layout and machine paths stay local. Academy attempts are versioned by assignment and stored separately under `assemblock:v1:academy:<assignmentId>:v<version>:attempt:<slot>` as canonical project snapshots; scores are never stored and are recomputed by the evaluator from the program and canonical fixtures. At most eight credited attempts are retained per assignment/version. Forking a project copy carries its document and fixture/profile metadata but does not copy or grant Academy stars. Returning from Developer rechecks the shared program through the Academy evaluator; opening Developer alone awards nothing. Importing a project cannot alter Academy attempts, bests or stage unlocks, and arbitrary progress keys are ignored. The [SRC-002 source-first decision](../decisions/2026-12-20-src-002-source-first-adoption.md) keeps this structured v1 JSON authoritative; `src/import.bv` remains an experimental byte-preservation boundary.

## Control-flow v1 fields (FLOW-001, 2026-12-18)

The closed v1 instruction record now accepts optional control operations while
keeping every existing fixture byte-identical. A label marker is
`{"op":"label","args":[{"name":"loop"}],"overrides":{}}`; `jmp` is
`{"op":"jmp","args":[{"label":"7"}],"overrides":{}}`; and a conditional branch
is `{"op":"jge","args":[{"reg":"r0"},{"reg":"r1"},{"label":"4"}],"overrides":{}}`
(the keys are `jeq`, `jne`, `jlt`, `jle`, `jgt`, `jge`, `jlo`, `jls`, `jhi` and
`jhs`). A loop branch is
`{"op":"djnz","args":[{"reg":"r0"},{"label":"4"}],"overrides":{}}`, which
decrements the register and branches while the result is non-zero. The `label`
operand is always a canonical stable label ID, never an ordinal or editable
label name. A label marker's stable ID is its instruction
`id`; its name lives in the `name` operand.

Decoding, `validateProject` and the live `Document` validators check duplicate
label names, missing targets and malformed branch operands before a candidate
can replace state. Inline bodies may contain local labels; DEF-001 assigns
hygienic labels at expansion. No new fields are emitted for legacy operations,
so the reviewed shipment and long fixtures continue to round-trip
byte-for-byte. The 2 MiB native project limit and the browser's full
512-instruction autosave/import coverage remain in force.

Inventory scan fixtures represent their checked reads as
`{"op":"inventory.shelf-length","args":[],"overrides":{}}` and
`{"op":"inventory.load-sku","args":[],"overrides":{}}`.
Both write to `r2`. The SKU read takes its index from `r0`. These operations
require the Inventory Academy fixture. Standalone emission rejects them with
`inventory-fixture-only`.

## Parameterized definition extension (DEF-001, 2026-12-19)

The additive definition and call shapes are:

```json
"definitions": [{
  "id":"7","name":"SetDouble","body":"8",
  "params":[{"name":"x","type":"reg"},{"name":"n","type":"imm16"}]
}]
```

```json
{"id":"3","op":"call","args":[{"def":"7"},{"reg":"r0"},{"imm":"6"}],"overrides":{}}
```

Template operands serialize placeholders as `{"param":"0"}` where the
instruction position determines whether the bound parameter is a register or an
immediate. A call inside a definition may forward a parameter with the same
operand tag; the JSON path uses the ordinal parameter index. Decode preserves
the typed tag separately from the numeric value, and validation rejects
argument-count mismatches, argument-type mismatches, placeholder use outside a
definition, invalid parameter indices and recursive definition graphs before
live state changes. Re-encoding emits only the supplied call arguments, so
existing zero-parameter outputs do not acquire trailing arguments or fields.

## Memory layout extension (MEM-005, 2026-12-19)

Projects may carry an optional closed `layout` object after `assets`. It is
omitted entirely when there are no layouts or layout uses, so every existing
v1 fixture remains byte-identical.

```json
"layout": {
  "types": [
    {"id":"guest","name":"Guest · teaching","packing":"natural","profile":"1","fields":[
      {"name":"position_x","width":"2","alignment":"2"},
      {"name":"position_y","width":"2","alignment":"2"},
      {"name":"happiness","width":"1","alignment":"1"},
      {"name":"hunger","width":"1","alignment":"1"},
      {"name":"energy","width":"1","alignment":"1"},
      {"name":"state","width":"1","alignment":"1"},
      {"name":"money","width":"4","alignment":"4"}
    ]}
  ],
  "uses": [
    {"id":"use-guest-hunger","typeId":"guest","field":"hunger","expression":"guest[7].hunger"}
  ]
}
```

- `types[].id` and `uses[].id` are stable slugs of 1–64 lowercase ASCII
  letters, digits, hyphens or underscores. Type ids and use ids are each unique
  within the extension; they do not participate in the program's numeric ID
  high-water mark.
- `packing` is `natural` or `packed`. `profile` is a canonical decimal string
  (`0` Portable, `1` AArch64, `2` RV64). Field `width` and `alignment` are
  canonical decimal strings validated by the MEM-004 layout engine (widths
  1/2/4/8, positive power-of-two alignment up to 8).
- Every use must reference an existing type id and field name; expression text
  is nonempty and bounded by the project string limit. Deleting a referenced
  field is rejected as `dangling-layout-field` on import/validation and as
  `deleted-referenced-field` in the interactive preview.
- `ProjectLimits` bounds layout types (`maxLayouts`, default 32), total layout
  fields (`maxLayoutFields`, default 128) and layout uses (`maxLayoutUses`,
  default 256). Unknown keys, duplicate ids, invalid packing/profile/fields and
  invalid references are rejected before live state changes.

## Multi-file module graph (PROJ-001, 2026-12-19)

Modules remain global-ID records over `src/program.bv` bodies and definitions,
but each module may declare a relative file path and explicit dependencies:

```json
{
  "id": "20",
  "name": "Main",
  "path": "src/main.assemblock",
  "imports": [{"module":"21","alias":"math"}],
  "bodies": []
}
```

- Module paths are relative, clean and traversal-free (no leading separator,
  backslash, colon, empty segment, `.` or `..`). Paths must be unique across
  modules. Module names must also be unique so qualified display names are
  unambiguous.
- Each import target must be an existing module id. A module may import another
  module once, import aliases are unique identifiers within the importer, and
  self-imports are rejected. Import cycles are reported as `import-cycle`.
- Definitions and calls continue to use stable project-global numeric IDs.
  `moduleName.definitionName` is a deterministic qualified-name projection;
  allowing duplicate short definition names in separate modules is deferred.
  A call from one module to a definition owned by another requires a direct
  import of the owner module (`missing-module-import` otherwise).
- `src/modules.bv` owns `ProjectModule`, `ModuleImport`, `ModuleFile`,
  `BuildManifest`, `ModuleGraph`, `BuildInput`, `QualifiedName` and
  `resolveProject(manifest, files)`. The manifest is derived from a project
  (`entryModule`, `entryBody`, relative `files`, `profiles`, `assets`) rather
  than duplicated in persisted JSON. Resolution returns dependency-first
  `graph.order` with independent modules tied by manifest file order,
  deterministic `buildInputs`, qualified names in the same manifest order, and
  diagnostics.
- `projectToDocument` validates the graph and flattens module bodies in
  dependency-first order. `projectFromDocumentWithModules` reconstructs current
  module bodies from the flattened Document by stable body identity while
  preserving module paths/imports; newly extracted bodies attach to the active
  module. The live Developer partition retains in-session ownership records
  for bodies temporarily absent after undo, derives visible counts and entry
  selection from the authoritative Document, and attaches newly created
  unowned bodies to the active module. This keeps cross-module redo on the
  original owner without exposing stale counts. `index.rbv` uses this adapter
  so autosave and export never collapse a multi-module project to one module.
- Missing manifest file paths, duplicate module/name/path/alias identities,
  traversal, dangling imports and missing cross-module imports reject before
  live state changes. The Developer **Project modules** tree exposes module
  names, relative paths, import summaries, a build-manifest summary and a
  validated rename flow while preserving the project root entry.

Compatibility: modules without `path` or `imports` retain the exact previous
v1 encoding. The resolver derives a stable internal relative path for legacy
single-module projects without writing it to disk.

## Inventory scratch cells

`inventory.load-scratch` and `inventory.store-scratch` take a single
immediate argument. Cells 0, 1, and 2 are `low`, `high`, and `mid`.
The load copies the cell into `r2`, and the store copies `r2` into the cell.
These two operations require the Inventory fixture and are rejected by
standalone emission.

### Equality in schema 1

Kinds 13 and 14 retain their two registers and label ID. Readers normalize
historical three-argument project keys `jz` and `jnz` to `jeq` and `jne`.
Writers emit the new keys. Imported source stays byte-preserving and never
reinterprets a historical comparison as a test against zero.

### Single-register branches in schema 1

Kinds 38 and 39 use `jz` and `jnz` with exactly two arguments, a register
and stable label ID. Kinds 40 and 41 use `jset` and `jclear` with a literal
bit index between those arguments. The simulator stores indices 0–31 and
checks the active width at execution. Overrides are empty. A two-argument
zero test always stays distinct from a historical three-argument comparison.
