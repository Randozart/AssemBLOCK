# World simulation

[memory-model](../../architecture/memory-model.md) · [execution-model](../../architecture/execution-model.md) · [project-format](../../architecture/project-format.md) · [instruction-model](../../architecture/instruction-model.md)

[Queue and state](../DEPENDENCIES.md) · [Required completion checks](../ACCEPTANCE.md) · [Record a handoff](../PROGRESS.md)

Paths are relative to the repository root. Add focused regression fixtures under tests/ or extend smoke.cjs. Every card inherits the shared acceptance rules. Keep proposed modules aligned with existing boundaries when earlier packages have established different paths.

## MATH-001

**Numerical library** · Phase VII

- **Requires** ISA-002 LIB-001
- **Files** `lib/math/`, `src/instructions.bv`
- **Interface** fixedMultiply(a, b, format, rounding) → bits and overflow. root and interpolation share the format contract
- **Deliver** Implement fixed-point multiply, interpolation and square root. Document rounding, overflow and target floating-point capabilities.
- **Pass** Compare outputs to independent boundary vectors, including negative values and halfway ties.
- **Reject or recover** Reject unsupported precision and invalid roots. Do not silently substitute a different rounding mode.

## WORLD-001

**Isometric scene** · Phase VII

- **Requires** MATH-001 GFX-001 INPUT-001
- **Files** `lib/geometry/`, `lib/world/`
- **Interface** project(tile, camera) → screen bounds. pick(point, camera, world) → tile or miss
- **Deliver** Implement projection, picking, elevation, camera transforms, clipping and deterministic draw order.
- **Pass** Select the same tile at multiple zoom levels, tile edges and heights. Compare a reference scene.
- **Reject or recover** Ambiguous hits use documented tie-breaking. Off-map selections are rejected.

## ACA-007

**World editor project** · Phase VII

- **Requires** ACA-006 WORLD-001
- **Files** `lessons/world/`
- **Interface** placeRide(world, footprint, cost) → atomic construction delta or refusal
- **Deliver** Place paths and a ride on a scrollable terrain grid with stable object IDs.
- **Pass** Move the camera, inspect the selected ride and replay construction.
- **Reject or recover** A conflicting footprint cannot consume money or occupy partial tiles.

## POOL-001

**Simulation collections** · Phase VIII

- **Requires** MEM-010 LIB-001
- **Files** `lib/memory/`, `lib/collections/`
- **Interface** allocate(pool, value) → generation handle. release(pool, handle) → reclaim result
- **Deliver** Implement arenas, pools, queue and spatial index with handle generations. Compare record and field-array layouts.
- **Pass** Allocate 10000 teaching records at a 12-byte stride and verify the 120000-byte payload excluding metadata.
- **Reject or recover** Reject stale handles after reuse. Queue removal does not lose unrelated entries.

## CROWD-001

**Crowd routing and simulation** · Phase VIII

- **Requires** WORLD-001 TIME-001 POOL-001
- **Files** `lib/guests/`, `lib/rides/`
- **Interface** advanceCrowd(world, tick, budget) → movement, queue and ride deltas
- **Deliver** Implement deterministic path selection, rerouting, needs, queue order and ride dispatch under bounded per-tick work.
- **Pass** Replay a path closure, compare arrival order and check capacity and guest conservation.
- **Reject or recover** Unreachable goals terminate with an explicit state. No duplicated or stranded queue entries.

## ACA-008

**Autonomous crowd project** · Phase VIII

- **Requires** ACA-007 CROWD-001
- **Files** `lessons/crowds/`
- **Interface** closureFixture(world, pathChange) → expected reachable guests and queue invariants
- **Deliver** Connect guest inspection to breakpoints and memory watches. Add a path repair assignment.
- **Pass** Find a blocked guest, repair the path and observe successful entry.
- **Reject or recover** A disconnected path fails the assignment with a replayable counterexample.

## ASSET-001

**Project asset pipeline** · Phase IX

- **Requires** PROJ-001 GFX-001 AUDIO-001
- **Files** `src/assets.bv`, `lib/storage/`
- **Interface** importAsset(bytes, descriptor, limits) → validated content digest and decoded metadata
- **Deliver** Import project-owned sprites and samples using relative manifests, type checks, size budgets and content hashes.
- **Pass** Rebuild from a clean copy and compare asset identities, decoded pixels and sample counts.
- **Reject or recover** Reject malformed media, external references and oversized payloads before allocation.

## WORLD-002

**Versioned world saves** · Phase IX

- **Requires** CROWD-001 ASSET-001
- **Files** `lib/storage/`, `lib/world/`
- **Interface** saveWorld(world, version) → generation. loadWorld(bytes, assets) → validated world or recoverable error
- **Deliver** Persist entities, handles, time, seed streams, ledger and asset references. Use staged writes, migration and recovery.
- **Pass** Run N ticks, save, reload, advance M and compare with a continuous N+M run.
- **Reject or recover** Corrupt or future saves preserve the open park and last-good generation.

## ACA-009

**Persistent world project** · Phase IX

- **Requires** ACA-008 WORLD-002
- **Files** `lessons/saves/`
- **Interface** recoveryFixture(generations, assets) → selected generation and next tick state
- **Deliver** Make a world, export it and recover a damaged save using an earlier generation.
- **Pass** Reopen in a fresh session and compare guest IDs, balances and next random event.
- **Reject or recover** A missing asset is named without silently changing simulation state.
