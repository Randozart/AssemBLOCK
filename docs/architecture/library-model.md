# Inspectable library model (LIB-001)

LIB-001 adds an immutable, versioned library catalog for reusable semantic
routines and a project-local binding layer that connects a call target
definition to one resolved package block. It does not change the `.assemblock`
v1 project schema and does not add memory-instruction kinds to `Document`.

## Package resolution

`src/library.bv` exposes:

```text
resolveBlock(packageId, version, profile)
  -> Result<ResolvedBlock, List<Diagnostic>>
```

`profile` uses the existing numeric convention: `0=portable`, `1=aarch64`,
`2=riscv64`. A resolved block carries the exact package/version, selected target
source, source kind, implementation label, signature, effects, dependencies,
fixtures and full target list. The portable target is also a tested fallback
when a requested profile has no specific target; `usedFallback` records that
choice.

Resolution rejects, before publishing a partial block:

- unknown package id or package version;
- unsupported profile, missing target or unverified target;
- malformed package metadata, duplicate package id/version, duplicate target
  profile, duplicate dependency or duplicate fixture id;
- missing dependency, dependency version mismatch, dependency depth over 8 or a
  dependency cycle.

Stable diagnostic codes include `unknown-package`, `unknown-version`,
`unsupported-profile`, `missing-target`, `target-unverified`,
`duplicate-package`, `duplicate-target-profile`, `dependency-missing`,
`dependency-version`, `dependency-cycle` and `duplicate-dependency`.

`resolveBlockIn(catalog, ...)` runs the same checks against a supplied catalog
so tests can exercise malformed and cyclic metadata without mutating the
built-in catalog.

## Initial package set

Each package has `version: "1.0.0"` and targets for all three profiles. Profile
0 resolves the scalar reference strategy; profiles 1 and 2 resolve an optimized
semantic strategy with profile/implementation markers in its source. All
three are checked against the same fixtures. These are semantic Briev
implementations; actual instruction lowering and measured performance belong to
SYS-002 and PERF-002.

| Package | Signature (kind) | Effects | Dependencies |
|---|---|---|---|
| `memory.fill` | `(dst: imm16, length: imm16, value: imm16) -> none` (inline) | memory write, can fault | none |
| `memory.move` | `(dst: imm16, src: imm16, length: imm16) -> none` (inline) | memory read/write, can fault | none |
| `memory.search` | `(offset: imm16, length: imm16, value: imm16) -> r0` (inline) | memory read, can fault | none |
| `math.saturating-add8` | `(a: reg, b: reg) -> reg` (callable) | register reads/writes, arithmetic flags, 16 B frame, can fault | none |
| `math.saturating-sub8` | `(a: reg, b: reg) -> reg` (callable) | register reads/writes, arithmetic flags, 16 B frame, can fault | none |
| `pixel.blend` | `(dst: reg, src: reg, alpha: imm16) -> r0` (inline) | register reads/writes, arithmetic flags, can fault | `math.saturating-add8@1.0.0` |

### Starter algorithm contracts

- **Fill**: writes one byte value inside `[start, start+length)` and leaves all
  other bytes unchanged. Invalid bounds return `Err("bounds")`; a value outside
  `0..255` returns `Err("range")`.
- **Move**: copies the original source bytes to the destination range.
  Overlapping `dst > src` and `dst < src` cases match snapshot semantics.
  Invalid bounds return `Err("bounds")`.
- **Search**: returns the absolute index of the first matching byte in the
  half-open range, or `-1`; it never mutates state.
- **Saturating arithmetic**: inputs below 0 or above 255 return
  `Err("range")`; add clamps to `255`, subtract clamps to `0`.
- **Pixel blend**: packed RGB uses `0xRRGGBB`. For each channel,
  `scale(c,w) = (c*w + 127) / 255` and
  `out = saturatingAdd8(scale(dst, 255-alpha), scale(src, alpha))`.
  Alpha `0` preserves destination, alpha `255` yields source and rounding that
  exceeds 255 saturates. Invalid alpha or color values return `Err("range")`.

Every package ships fixtures with explicit expected state/result/fault values.
Both the reference and optimized strategy must satisfy every fixture.

## Project-local library bindings

A `LibraryProject` contains project id and ordered `LibraryBinding` records:

```text
LibraryBinding { definitionId, packageId, version, profile }
```

`bindDefinition(document, project, definitionId, packageId, version, profile)`
requires an existing Document definition whose body kind and positional
parameter types match the resolved package signature. `replaceDefinition(...)`
requires an existing binding and additionally requires the candidate to:

1. match the definition body kind and positional parameter types;
2. preserve the bound block's return shape (`none`, `r0` or `reg`);
3. cover every required effect of the currently bound block (memory reads and
   writes, register reads and writes, clobbers, flags, stack bytes and
   fault reporting).

Candidate extra conservative effects are allowed. Missing effects reject with
`missing-required-effect`; signature errors use `signature-kind-mismatch`,
`signature-arity-mismatch` or `signature-type-mismatch`; other refusals include
`unbound-definition`, `definition-already-bound`, `return-shape-mismatch` and
`unknown-definition`. Rejection returns diagnostics and leaves the original
project value unchanged.

`traceCall(document, project, instructionId)` requires a kind-10 call
instruction, resolves its target definition ID through the project binding, and
returns a `LibraryCallTrace` with resolved source, effects, signature,
dependencies and fixtures. `rerunDefinitionFixtures(...)` resolves the bound
profile and reruns the package fixture set.

## Local storage and isolation

The Developer UI keeps each project's bindings in a separate local key:

```text
assemblock:v1:library:<projectId>
```

The catalog is immutable and is never modified by binding or replacement. A
second `LibraryProject` value or a forked project id has its own bindings, and
all pure replacement operations return a new value rather than mutating the
catalog or peer project. Bindings are deliberately not added to `.assemblock`
v1 in LIB-001; exporting them with a project is a later schema decision.

The browser panel exposes package rows, profile selection, read-only source and
metadata, bind/replace of the selected call target, call-to-source tracing and
fixture verification. It does not run library routines in the legacy core
simulator; that integration remains future work alongside memory-instruction
composition and the isolated native runner.
