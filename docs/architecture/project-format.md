# Project format and persistence

Current v1 exchange contract (SAVE-001, 2026-12-17). `src/project.bv` provides deterministic encoding and bounded validation; browser-level autosave and explicit import/export controls remain SAVE-002. Use readable UTF-8 JSON with stable key ordering, order-preserving arrays and explicit schema versions. Keep machine-sized values as canonical decimal strings to avoid rounding in host tools.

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
- `validateProject(project, limits)` is shared by encode and decode. `documentToProject` creates one module around the current typed Document (with an explicit module id), `documentToProjectAuto` allocates a collision-free module id from the Document high-water mark, and `projectToDocument` flattens module bodies into the current Document adapter. The UI wiring for explicit import/export belongs to SAVE-002.

### Identities, modules and instructions

IDs are unique, positive, canonical decimal strings across modules, bodies, instructions, definitions and fixtures. References use those IDs. `nextId` is a canonical positive decimal string strictly greater than every numeric ID; the default ID digit limit is 18. `modules` must be nonempty. A body has `kind` (`entry` or `inline`), a nonempty `name` and fixed `exit: "ret"`; the fixed entry exit is emitted exactly once by the source emitter.

`instructions[].op` uses the reviewed portable operation names and typed operand payloads:

- `mov` takes a destination `reg` and either an `imm` (MOV immediate) or a `reg` (register move).
- `add`, `sub`, `and`, `or` and `xor` take three register operands: destination, source A and source B.
- `sexth` takes destination and source registers.
- `call` takes one `{"def":"<definition-id>"}` operand.

Each operand object has exactly one tagged payload: `{"reg":"r0"|"r1"}`, `{"imm":"<canonical-non-negative-decimal>"}` or `{"def":"<positive-id>"}`. `overrides` is required and is `{}` except for ADD-double alternatives. `authored` is an optional instruction string, omitted when empty; it preserves the symbolic cargo sample's source text.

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

- `definitions` is optional and omitted when empty. Each entry is `{ "id", "name", "body" }`, where `body` resolves to a body ID in a module.
- `profiles` is an explicit array of reviewed target IDs (`aarch64`, `riscv64`); duplicates are rejected. An empty array means portable only. UI track visibility never infers a hidden architecture.
- `fixtures` entries have `{ "id", "name", "width", "signedness", "r0", "r1", "expected" }`. IDs are globally unique; `width` is a canonical positive decimal string, `signedness` is `"0"` or `"1"`, and register/expected values are canonical signed decimal strings.
- `assets` entries have `{ "path", "sha256", "size" }`. `path` must be a clean relative path: no leading `/` or `\`, no empty, `.` or `..` segments, no control bytes or `:`, and therefore no absolute paths, parent traversal or external fetch URLs. `sha256` is 64 lowercase hex characters; `size` is a canonical non-negative decimal string. Duplicate asset paths are rejected.

### Limits and versioning

`ProjectLimits` bounds bytes (default 2 MiB), JSON depth (32), modules, bodies, instructions, definitions, profiles, fixtures, assets, string length and ID digit length. Exceeding a bound produces an explicit diagnostic rather than truncating input.

`schema` is the JSON integer `1`. `decode` rejects every other version with `unsupported-schema` before attempting semantic import. The migration boundary is copy-and-validate: a future migration may decode an older schema one version at a time into a candidate, validate it, and only then replace live state; it must preserve the original bytes on failure. Unknown versions remain downloadable unchanged but are not imported. No older schema exists yet.

## Save and recovery (SAVE-002)

Validate size, depth, collection counts, names, duplicate keys and IDs, references, asset digests and relative paths before replacing live state. Disallow parent traversal, absolute paths and external fetches on import. Report the first failing path. Migrate copies one version at a time and preserve original bytes until validation succeeds. Unknown versions can still be downloaded unchanged.

Stage writes to a new generation and validate before changing the current pointer. Retain a last-good generation. Detect stale concurrent revisions, quota failures, storage denial and interrupted writes. Keep an unsaved indicator and offer manual export. On startup choose the newest verified generation and explain any recovery. Browser origin and profile changes require explicit export/import. No account is needed.

## Separation

Project content, build profiles, asset manifests and deterministic tests are shareable. Selection, open tracks, inspector layout and machine paths stay local. Keep attempts and scores separately versioned by assignment. Forking an Academy attempt creates an independent document and carries fixtures without granting stars. Returning a solution rechecks assignment criteria. The planned source-first decision is in [source generation](source-generation.md).
