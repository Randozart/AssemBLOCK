---
schema: "codex-work-plan/v1"
created_at: "2026-12-20T08:57:35+01:00"
timezone: "Europe/Amsterdam"
status: "completed"
baseline_commit: "2e61c44333cf32a1be6e6fd54d94495ec2374c71"
supersedes: []
superseded_by: []
related: []
---

# lib-001-inspectable-library-interface

## Purpose

Implement LIB-001 as a versioned, inspectable library interface for AssemBLOCK. Expose package source, signatures, effects, dependencies, fixtures, target alternatives and version metadata through `resolveBlock(packageId, version, profile)`. Support opening a library block, tracing a bound call to its source, locally replacing a definition's library binding in one project, rerunning fixtures, and rejecting incompatible signatures or missing required effects without touching a second project.

## Constraints and design decisions

- **No `.assemblock` schema change in LIB-001.** Current `Project` v1 is strict; adding persisted bindings would force changes through every project literal, adapter, storage/recovery path and legacy byte fixture. The package card names `src/library.bv`, `lib/` and `index.rbv`, so bindings remain a project-local library overlay keyed by the active project ID and encoded separately in browser storage. The v1 project JSON stays byte-identical.
- **Library packages are semantic Briev routines first.** The current `Document`/`Instruction` model has no combined core+memory instruction body, and `MemoryInstruction` has a separate executor. LIB-001 therefore ships real Briev reference and optimized implementations under `lib/` plus versioned source/fixture/effect metadata in `src/library.bv`. Actual target ISA lowering/compilation remains SYS-002/PERF work; this package must not claim measured speedups.
- **Profile-selected implementations.** `profile` uses the existing integer convention: `0=portable`, `1=aarch64`, `2=riscv64`. Portable targets expose scalar reference implementations; AArch64 and RV64 target entries expose independently written optimized semantic routines. All are verified against the same fixtures. Later compiler/target packages can replace those source variants with real ISA-lowered implementations against the same block contract.
- **One binding per definition.** A `LibraryBinding` pins a stable definition ID to `{packageId, version, profile}` in a `LibraryProject`. A project may bind multiple definitions. The same catalog is immutable; replacing a binding creates a new `LibraryProject` value and leaves peer projects untouched.
- **Replacement compatibility.** A replacement must:
  1. resolve its exact package/version/profile and dependencies;
  2. match the document definition's body kind (`inline`/`callable`), arity and positional parameter types;
  3. match the old binding's return shape (`none` or `r0`) and cover all required effects (memory reads/writes, register reads/writes, clobbers, flags, stack bytes, fault capability).
  Extra conservative effects may be accepted; any missing required effect or signature mismatch rejects atomically with a stable diagnostic code.
- **Trace from real call sites.** `traceCall(document, project, instructionId)` resolves an existing call instruction (kind 10), its target definition ID, and that definition's project binding to the package source/effects/fixtures. Missing call/binding/definition diagnostics never fall back silently.
- **Browser-local binding persistence.** Browser storage keeps a small per-project binding record under `assemblock:v1:library:<projectId>` so local replacement survives reload and forks/imports use independent keys. This is explicitly local UI metadata, not exported project content yet. The pure library model owns encode/decode so tests cover malformed storage without touching `src/project.bv`.
- **Effects are metadata, not implicit compiler promises.** Effects are included in resolved blocks, replacement checks and fixture reports. The existing structured simulator is not extended to execute library sources in this package.

## Scope and package layout

- `lib/library_model.bv`: shared data model (`LibrarySignature`, `LibraryEffects`, `LibraryDependency`, `LibraryFixture`, `LibraryTarget`, `LibraryPackage`, `ResolvedBlock`, `LibraryBinding`, `LibraryProject`, `LibraryCallTrace`, `LibraryFixtureReport`) and pure formatting/validation helpers.
- `lib/memory.bv`: real Briev scalar-reference and optimized implementations plus immutable packages for:
  - `memory.fill@1.0.0`
  - `memory.move@1.0.0` (overlap-safe, direction-aware)
  - `memory.search@1.0.0` (first byte position or -1)
- `lib/math.bv`: scalar-reference/optimized saturating byte routines and packages:
  - `math.saturating-add8@1.0.0`
  - `math.saturating-sub8@1.0.0`
- `lib/pixel.bv`: `pixel.blend@1.0.0`, depending on `math.saturating-add8@1.0.0`; formula `outC = satAdd8(scale(dstC, 255-alpha), scale(srcC, alpha))`, `scale(c,w) = (c*w + 127)/255`, packed `0xRRGGBB`.
- `src/library.bv`: catalog aggregation; `resolveBlock` and `resolveBlockIn` with package/version/profile/dependency validation; fixture runner comparing reference and optimized implementations; `traceCall`; `bindDefinition`; `replaceDefinition`; `rerunDefinitionFixtures`; binding encode/decode and per-project key helper.
- `index.rbv`: portrait-safe **Library packages** panel in Developer. Rows expose package/version, signature/effects summaries, dependency/fixture counts and target availability. Selecting a package opens its source and metadata. Controls select profile, bind/replace the selected call target, trace a bound call to source, and run the selected/bound package fixtures. Notices show exact diagnostics on rejection. Bindings are shown as the current project's local library bindings.
- `tests/library.bv` and `Makefile`: focused unit/integration suite covering metadata, resolution, dependency failures, all five routine families with reference-vs-optimized boundaries, trace/bind/replace, incompatible signature, missing effect, two-project isolation, binding encode/decode and malformed storage.
- `smoke.cjs`: Developer library panel inspection, profile/source switching, selected-call binding, trace to source, compatible replacement, fixture rerun, incompatible rejection with unchanged project/source/binding, reload/local persistence and portrait overflow checks.
- `docs/architecture/library-model.md`, `README.md`, `CHANGES.md`, queue/handoff records and this plan. Update related architecture links only where the contract changed.

## Alternatives considered

- **Persist bindings in `Project` v1 now:** rejected because the package contract starts in `src/library.bv`/`lib/`/`index.rbv`, v1 is strict and legacy byte parity is sensitive; a separate project-schema package can adopt the binding record later.
- **Add memory instruction kinds to `Document` immediately:** rejected as a compiler/model change with broad execution/emission/editor/persistence consequences; LIB-001 must first make package contracts inspectable and testable.
- **Maintain two unrelated semantic definitions for each routine (metadata source and code):** rejected; source strings are pinned to the same reference/optimized strategies exercised by fixture tests and contain explicit profile/implementation markers.
- **Treat every package target as a different assembly ISA lowering:** rejected for this phase; real lowering and native comparison belong to SYS-002/PERF and require the isolated runner first.
- **Store only a package name and resolve latest version:** rejected; exact versions and explicit failures prevent source/metadata drift.

## Verification

- Focused `brievc check` on changed modules and `brievc test tests/library.bv` (then all 27 suites in `make test`).
- Package resolution:
  - Known packages resolve exact source, signature, effects, dependencies, fixtures and targets for profiles 0/1/2.
  - Unknown package/version/profile, missing target, missing dependency, dependency version mismatch and dependency cycle reject with stable diagnostic codes; no partial resolved block escapes.
  - Malformed metadata (empty id, duplicate versions/packages, invalid target profile) rejects.
- Routine parity:
  - `memory.fill`: lengths 0/1/7/64, values 0/1/127/128/255, offsets at start/middle/end, sentinel bytes outside range unchanged, out-of-bounds rejected.
  - `memory.move`: non-overlap, overlap with `dst > src`, overlap with `dst < src`, equal offsets, length 0/1, full-buffer boundary; reference snapshot and direction-aware optimized result match; out-of-bounds rejected.
  - `memory.search`: first match at start/middle/end, repeated byte returns first, absent returns -1, empty range, boundary; no writes.
  - `math.saturating-add8` / `sub8`: 0, 127, 128, 254, 255 cases, overflow/underflow clamp, invalid >255 rejected.
  - `pixel.blend`: alpha 0/64/128/255, endpoints, white/near-white rounding saturation, RGB packing, invalid channel/alpha rejection.
  - Every fixture passes for both reference and optimized strategies, and target profile source contains the matching profile/implementation marker.
- Project binding/replacement:
  - Bind a Document definition with compatible inline/callable signature and trace a call to package source.
  - Replace a bound definition in project A from portable reference to an optimized target; rerun A's fixtures; project B remains byte-for-byte unchanged and still resolves its original profile.
  - Reject wrong arity/type/kind, return-shape mismatch and required-effect loss (for example replacing `memory.move` with `memory.fill`) without mutating project A, its bindings, or project B.
  - Encode/decode bindings round-trip; malformed entries are ignored with no partial binding; per-project storage keys differ.
- Browser:
  - Library rows/details/source visible in Developer and portrait-safe at 320/390 px.
  - Selecting a call, binding to `memory.fill`, tracing source, replacing with profile 1, rerunning fixtures, reloading persistence; incompatible package leaves program/source/binding unchanged; a fork/second project namespace does not inherit/edit the original project's binding.
- Final gates: `make test`, `node docs/implementation/check.cjs --test`, `node --check smoke.cjs`, `praetor validate --warn`, `git diff --check`, plus final source-bound review/evidence.

## Results and evidence

Implemented and verified on the baseline tree. The catalog exposes the six
versioned packages, each with reference/optimized semantic Briev implementations,
explicit signatures/effects/dependencies/fixtures and profile targets.
`resolveBlock`/`resolveBlockIn` reject unknown packages, versions, profiles,
missing/unverified targets, malformed metadata, invalid implementation labels or
profile pairings, duplicate target profiles/dependencies/fixtures, missing
dependencies, version mismatches, depth overflow and cycles. Target source
strings show the actual executed functions, validation and helpers with profile
and implementation markers; fixture dispatch is fail-closed and verifies
non-mutation of input state on Ok and Err paths.

The Developer panel exposes package rows, target-gated profile selection,
source and metadata, bind/replace, call tracing and fixture verification.
Bindings are stored per project under `assemblock:v1:library:<projectId>`, with
one deduplicated record per definition and isolated namespaces for forks and
imports; invalid replacements leave the program, source and stored binding
unchanged. The 64-byte fill fixture, malformed metadata negatives, fail-closed
dispatch, non-mutation assertions and binding deduplication are covered.

Evidence: focused `brievc test tests/library.bv` passed **17/17**; final
`make test` passed with format 6/6 over 58 files, **27 Briev suites with 214/214
tests**, Chromium smoke including LIB-001 inspection/binding/trace/fixtures/
persistence/fork isolation/320–390 px geometry, and 20 legacy fixtures with 38
QEMU AArch64/RV64 target runs. `node docs/implementation/check.cjs --test`,
`node --check smoke.cjs`, `praetor validate --warn` and `git diff --check`
passed. Portable evidence label: `lib-001-inspectable-library-interface`.

Validation and scope remain those in the plan: legacy `.assemblock` v1 JSON is
unchanged, bindings remain browser-local project metadata, and the library
layer is semantic Briev rather than native ISA lowering or the isolated runner.

## Change history

- 2026-12-20T08:57:35+01:00 — Plan created after three concurrent read-only analyses (core model, persistence/UI, verification). Implementation not started.
- 2026-12-20T09:13:13+01:00 — Core catalog, six semantic package families, fixture runner, trace/binding model and focused tests committed as `c1fb38c`; UI/smoke integration followed in the working tree.
- 2026-12-20T10:12:00+01:00 — Independent read-only review found source-fidelity, implementation-validation, binding-deduplication and non-mutation coverage gaps; concurrent workers corrected them and expanded tests.
- 2026-12-20T10:30:00+01:00 — Final `make test` and closing docs/Praetor/whitespace gates passed; LIB-001 marked complete.
