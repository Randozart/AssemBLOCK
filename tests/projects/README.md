# Portable project fixtures (SAVE-001)

These reviewed JSON files exercise the v1 project exchange contract in
`docs/architecture/project-format.md` and `src/project.bv`.

- `shipment.json` is the canonical two-instruction shipment example from the
  contract. Decoding it and re-encoding the candidate must produce identical
  bytes, including field order, two-space indentation, compact instruction
  records and the final LF.
- `long.json` carries six ordered instructions so restoration proves the
  ordered Document is not limited to four blocks.

## v1 fixture schema

- `schema`: JSON integer `1`. Future versions are rejected by the v1 reader.
- `nextId`: canonical positive decimal string greater than every numeric
  semantic ID in the project.
- `entry`: body ID referenced by the entry point.
- `modules`: ordered array of `{ "id", "name", "bodies" }`. Module, body,
  instruction, definition and fixture IDs are unique positive decimal strings.
- `bodies`: ordered array of `{ "id", "kind", "name", "exit", "instructions" }`.
  v1 accepts `kind` values `entry`, `inline` and `callable`, and `exit` value
  `ret`. A `callable` body is an ABI routine with real call/return semantics.
- Modules may also carry optional `path` and `imports` fields. `path` is a clean
  relative input path; `imports` is an ordered array of
  `{"module":"<id>","alias":"<identifier>"}`. Both are omitted when empty.
- `instructions`: ordered array of `{ "id", "op", "args", "overrides" }` plus an
  optional `authored` string. v1 operations are `mov`, `add`, `sub`, `and`,
  `or`, `xor`, `sexth` and `call`. Each operand object has exactly one key:
  `{"reg":"r0"}`, `{"imm":"6"}` or `{"def":"5"}`.
- `overrides`: object keyed by target ID. v1 supports only `aarch64` `lsl` and
  `riscv64` `slli` alternatives for ADD-double; each entry has a one-step
  `sequence` and `effects` object (`flags:"none"`, `memory:"none"`). All other
  instructions use `{}`.
- `definitions` (optional; omitted when empty): `{ "id", "name", "body" }`
  mapping a definition ID to an inline or callable body, plus optional
  `params` (`[{"name":"x","type":"reg"}]`) only when parameters exist. Callable
  routines accept up to two `reg` parameters; omission means zero parameters
  and keeps legacy bytes unchanged.
- `profiles`: explicit target IDs from `aarch64` and `riscv64`. Empty means
  portable only; target tracks are never inferred from UI layout.
- `fixtures`: optional typed input records
  `{ "id", "name", "width", "signedness", "r0", "r1", "expected" }`, with
  canonical decimal strings for all machine-sized values.
- `assets`: `{ "path", "sha256", "size" }`; paths are relative and segment-safe,
  digests are 64 lowercase hex characters, and sizes are canonical decimal
  strings.

The static files here are reviewed fixtures. `tests/project.bv` embeds the
same reviewed bytes so the Briev test suite can assert byte-identical
round-trips without depending on test-process filesystem access.
