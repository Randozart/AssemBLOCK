# Definitions, projects and execution services

[program-model](../../architecture/program-model.md) · [project-format](../../architecture/project-format.md) · [execution-model](../../architecture/execution-model.md) · [source-generation](../../architecture/source-generation.md)

[Queue and state](../DEPENDENCIES.md) · [Required completion checks](../ACCEPTANCE.md) · [Record a handoff](../PROGRESS.md)

Paths are relative to the repository root. Add focused regression fixtures under tests/ or extend smoke.cjs. Every card inherits the shared acceptance rules. Keep proposed modules aligned with existing boundaries when earlier packages have established different paths.

## DEF-001

**Reusable parameterized definitions** · Phase IV

- **Requires** FLOW-001 SAVE-001
- **Files** `src/program.bv`, `src/emit.bv`, `src/project.bv`
- **Interface** expand(definitionId, arguments, callPath) → hygienic operations and provenance
- **Deliver** Add named signatures, typed arguments, nested inline definitions and per-expansion label hygiene. Migrate the current single definition.
- **Pass** Call two different definitions repeatedly and inspect distinct expansion IDs after reload.
- **Reject or recover** Detect a recursive expansion cycle and wrong argument type before mutating a caller.

## ABI-001

**Callable functions and contracts** · Phase IV

- **Requires** DEF-001 MEM-008
- **Files** `src/abi.bv`, `src/stack.bv`, `src/emit.bv`
- **Interface** planCall(signature, profile, liveSet) → locations, preservation obligations and stack delta
- **Deliver** Add actual call and return, parameter and result locations, preserved registers, alignment and declared effects for each supported ABI.
- **Pass** Call a leaf then a nested routine. Verify result, restored stack and preserved registers in a harness.
- **Reject or recover** Show the first clobbered live value and reject a misaligned call.

## PROJ-001

**Multi-file projects** · Phase IV

- **Requires** DEF-001 SAVE-002
- **Files** `src/project.bv`, `src/modules.bv`, `index.rbv`
- **Interface** resolveProject(manifest, files) → module graph, build inputs and diagnostics
- **Deliver** Resolve module imports, qualified names, dependencies, assets, target profiles and build manifests. Add project tree and navigation.
- **Pass** Rename a module, reopen and rebuild an exported two-file project from relative inputs.
- **Reject or recover** Report import cycles and collisions. Reject traversal and missing files without replacing the project.

## SRC-002

**Lossless import experiment** · Phase IV

- **Requires** PROJ-001
- **Files** `src/import.bv`, `tests/roundtrip/`
- **Interface** patch(originalBytes, expectedDigest, ownedRanges, edits) → candidate bytes or conflict
- **Deliver** Prototype byte-preserving import, opaque regions, range edits and external change detection. Record a separate adoption decision.
- **Pass** Pass no-edit byte parity and isolated patches for comments, CRLF, raw code, macros and site rows. Rebuild without layout data.
- **Reject or recover** Conflicting external edits preserve both copies. Failure leaves structured projects authoritative.

## LIB-001

**Inspectable library interface** · Phase IV

- **Requires** PROJ-001 ABI-001
- **Files** `src/library.bv`, `lib/`, `index.rbv`
- **Interface** resolveBlock(packageId, version, profile) → source, effects and compatible fixtures
- **Deliver** Package source, signature, effects, dependencies, fixtures, target alternatives and version metadata. Support opening and locally replacing a definition.
- **Pass** Trace a call to source, replace it in one project and rerun its fixtures. A second project remains unchanged.
- **Reject or recover** Reject a replacement with an incompatible signature or missing required effects.

## SYS-001

**Local isolated worker boundary** · Phase IV

- **Requires** PROJ-001
- **Files** `src/runner.bv`, `tests/isolation/`
- **Interface** submit(request, isolationPolicy) → bounded job handle or denial. cancel(handle) → cleanup result
- **Deliver** Specify a versioned local request protocol, trusted tool profiles, restricted staging, bounded output and cancellation. Establish isolation before any imported code runs.
- **Pass** Use a harmless fixture to confirm cleanup, no ambient credentials, no network and isolated outputs.
- **Reject or recover** Deny execution when isolation is unavailable, the profile is unknown or a resource limit is exceeded.

## SYS-002

**Compile and compare two targets** · Phase IV

- **Requires** SYS-001 ABI-001
- **Files** `src/runner.bv`, `src/trace.bv`, `index.rbv`
- **Interface** buildAndRun(job, fixture) → artifacts, observables, trace and provenance
- **Deliver** Compile the exact export, link known harnesses and expose compilation, disassembly, execution and map provenance separately.
- **Pass** Reproduce signed SEXTH and the two independent ADD alternatives on AArch64 and RV64. Compare declared effects.
- **Reject or recover** A missing tool, partial trace or changed revision cannot appear as a successful current run.

## ACA-004

**Ticket economy project** · Phase IV

- **Requires** ACA-003 LIB-001 SYS-002
- **Files** `lessons/tickets/`, `lib/economy/`
- **Interface** admit(guest, price, eventId, ledger) → transaction delta or refusal
- **Deliver** Implement one guest, one booth and a deterministic transaction log across modules. Export a reproducible build.
- **Pass** Charge 42 from a balance of 42, then rewind, charge 43 and verify no sale.
- **Reject or recover** Reject a duplicate event. A failed transfer cannot update only one side of the ledger.
