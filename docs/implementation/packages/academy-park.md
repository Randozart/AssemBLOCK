# Academy · park

Apply the [shared delivery contract](../ACADEMY.md) and [acceptance gates](../ACCEPTANCE.md) to every card. Files are starting points. Include the shared view and matching tests where applicable.

## PLAY-001

**Pixels and drawing** · Phase V

- **Requires** CORELAB-001 ACA-005
- **Files** `src/machine.bv`, `src/assets.bv`, `src/library.bv`
- **Interface** buffer descriptor + commands → changed pixels
- **Deliver** Teach pitch, coordinates, scanlines, clipping, transparent sprites and dirty regions. Replace Pixels controls with block programs.
- **Pass** Draw queue records on a padded surface. Compare independent expected bytes and untouched padding.
- **Reject or recover** Clip off-screen draws safely. Reject invalid pitch and out-of-range writes.

## PLAY-002

**A replayable arcade game** · Phase VI

- **Requires** PLAY-001 ACA-006
- **Files** `src/machine.bv`, `src/assets.bv`, `src/trace.bv`
- **Interface** inputs + fixed ticks → frames, score and sound
- **Deliver** Build fixed-point motion, collision, controller, audio event and catch game. Keep pause and replay on the shared machine.
- **Pass** Verify exact collision edges and event order across redraw rates and muted audio.
- **Reject or recover** No extra simulation on redraw, duplicated sound on pause or direct score edits.

## PLAY-003

**An isometric construction site** · Phase VII

- **Requires** PLAY-002 ACA-007
- **Files** `src/machine.bv`, `src/assets.bv`, `src/memory.bv`
- **Interface** tile map + pointer action → selected cell and committed build
- **Deliver** Derive projection and picking, then depth, elevation, entrances, footprint and cost. Migrate World into a live view.
- **Pass** Round-trip tile centers, define edge ties, build one connected original ride and charge once.
- **Reject or recover** Reject overlap, disconnected entrance and insufficient funds atomically.

## PLAY-004

**Routing and crowds** · Phase VIII

- **Requires** PLAY-003 ACA-008
- **Files** `src/machine.bv`, `src/trace.bv`, `src/profiler.bv`
- **Interface** guest states + graph → paths and queue events
- **Deliver** Teach adjacency, visited sets, BFS, predecessor recovery, weighted costs, priority queue and invalidation. Schedule work across ticks.
- **Pass** Compare hand-computed small routes, repair a stranded guest and measure visits under a tick budget.
- **Reject or recover** No infinite revisit, teleportation, obsolete route or false arrival when unreachable.

## PLAY-005

**Operate the park** · Phase VIII

- **Requires** PLAY-004
- **Files** `src/machine.bv`, `src/modules.bv`, `src/project.bv`
- **Interface** ride schedules + demand → guest lifecycle and ledger
- **Deliver** Seat, dispatch, unload and charge. Add seeded weather, demand and a playable scenario with explicit objectives.
- **Pass** Reconcile opening balance, revenue, construction and operating expenses over a replayed day.
- **Reject or recover** Prevent double charges, overcapacity, lost guests and seed-dependent test flakiness.

## PLAY-006

**Portable saves and recovery** · Phase IX

- **Requires** PLAY-005 ACA-009
- **Files** `src/storage.bv`, `src/assets.bv`, `src/project.bv`, `src/history.bv`
- **Interface** versioned checkpoint + inputs → recovered simulation
- **Deliver** Teach serialization, asset identity, lengths, references, generation recovery and locating replay drift. Migrate Saves.
- **Pass** Round-trip a live day, corrupt the newest generation, recover the earlier one and replay to the same state.
- **Reject or recover** Reject truncated or unsupported data without overwriting good progress. Preserve legacy save routes.

## PLAY-007

**Measure and improve** · Phase X

- **Requires** PLAY-006 PERF-002
- **Files** `src/profiler.bv`, `src/compare.bv`, `src/library.bv`
- **Interface** recording + variants → cost attribution and parity
- **Deliver** Teach workload selection, hotspot analysis, changed-region rendering and one measured optimization. Link evidence to the exact student block.
- **Pass** Compare checkpoint bytes, economy and frames on a correctness case and a 5,000-guest recording. Record hardware and distributions.
- **Reject or recover** Reject drift, untraceable kernels and emulator speed claims. Keep PERF-002 review obligations intact.

## PLAY-008

**Graduate with an original park** · Phase X

- **Requires** PLAY-007 PARK-001
- **Files** `src/project.bv`, `src/assets.bv`, `src/academy.bv`
- **Interface** project + manifest → independently rebuilt playable export
- **Deliver** Guide integration of art, controls, construction, economics, routing, weather, audio and recovery. Require original assets or documented rights and a visible win condition.
- **Pass** Fresh build, play, save, recover, profile, export and reproduce on a second clean checkout. Trace essential behavior back to blocks.
- **Reject or recover** No required manual source patch, missing dependency or hidden substitute for an assessed system.
