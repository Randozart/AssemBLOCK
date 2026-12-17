# Native profiling and graduation projects

[execution-model](../../architecture/execution-model.md) · [source-generation](../../architecture/source-generation.md) · [instruction-model](../../architecture/instruction-model.md) · [memory-model](../../architecture/memory-model.md)

[Queue and state](../DEPENDENCIES.md) · [Required completion checks](../ACCEPTANCE.md) · [Record a handoff](../PROGRESS.md)

Paths are relative to the repository root. Add focused regression fixtures under tests/ or extend smoke.cjs. Every card inherits the shared acceptance rules. Keep proposed modules aligned with existing boundaries when earlier packages have established different paths.

## NATIVE-001

**Native profiles and x86-64** · Phase X

- **Requires** SYS-002 LIB-001
- **Files** `src/profiles.bv`, `src/runner.bv`
- **Interface** runNative(artifact, signedOffProfile, fixture, limits) → observations and hardware identity
- **Deliver** Add a tested x86-64 profile and isolated local native builds with explicit opt-in, ABI fixtures and disassembly.
- **Pass** Compare portable sum and a result-only LEA alternative on supported hardware. Preserve declared state.
- **Reject or recover** Reject live-flag incompatibility, absent extensions and unsupported hosts.

## PERF-001

**Profiler and attribution** · Phase X

- **Requires** NATIVE-001 DBG-001
- **Files** `src/profiler.bv`, `index.rbv`
- **Interface** attribute(samples, buildMap) → inclusive and exclusive costs plus unknown share
- **Deliver** Map recorded samples from frame to subsystem, call site and instruction ranges. Show unknown mappings and merged ranges explicitly.
- **Pass** Use a known fixture to recover the costly routine. Report input hash, machine, repetitions, median and tail.
- **Reject or recover** Reject mixed revisions and misleading comparisons across different workloads or clock sources.

## PERF-002

**Verified optimization workflow** · Phase X

- **Requires** PERF-001 WORLD-002
- **Files** `src/compare.bv`, `lib/graphics/`, `tests/perf/`
- **Interface** compare(baseline, variant, recording) → first divergence or paired measurements
- **Deliver** Fork a sprite blitter, test a SIMD alternative and compare layout variants under the same recording. Package evidence with the block.
- **Pass** Compare clipped pixels, checkpoint hashes and native times. Keep the baseline when it wins.
- **Reject or recover** A divergent pixel or ledger entry prevents ranking and identifies the first differing tick.

## PARK-001

**Original park graduation project** · Phase X

- **Requires** PERF-002 ACA-009
- **Files** `projects/park/`, `lessons/park/`
- **Interface** replayPark(manifest, save, inputs, ticks) → state hashes, economy totals and frame samples
- **Deliver** Integrate construction, guests, rides, economy, weather, rendering, UI, sound, replay and save/load. Supply a small correctness fixture and 5000-guest stress recording.
- **Pass** From a fresh project build, admit, charge, save, recover, profile, improve and export. Rebuild independently and record distribution dependencies.
- **Reject or recover** Fail on unexplained state drift, a required manual source patch or an untraceable essential subsystem. Report native budgets only after measurement.

## UX-001

**Productivity experiment** · Phase X

- **Requires** PARK-001
- **Files** `docs/research/`, `tests/scale/`
- **Interface** evaluateTasks(protocol, anonymizedTrials) → paired outcomes, exclusions and uncertainty
- **Deliver** Run matched visual and textual tasks with order counterbalanced and equivalent onboarding. Include the generated 100000-instruction editing workload.
- **Pass** Record correctness, navigation latency, peak memory, debugging time, transfer to text and cross-target changes.
- **Reject or recover** Report negative and inconclusive results. Never claim productivity from the author's success alone.

## BOOT-001

**Board profile and image layout** · Phase XI

- **Requires** SYS-002 MEM-008
- **Files** `src/board.bv`, `src/link.bv`, `projects/boot/`
- **Interface** layoutImage(board, sections, entry) → image, address map and diagnostics
- **Deliver** Select one documented QEMU board. Source reset address, memory map, image format and peripheral details from primary references. Expose sections and linker layout.
- **Pass** Validate reset PC and first observable output from a minimal image in bounded system emulation.
- **Reject or recover** Reject overlapping sections, wrong entry alignment and unsupported board or device assumptions.

## BOOT-002

**Bootloader graduation project** · Phase XI

- **Requires** BOOT-001 ACA-003
- **Files** `lessons/boot/`, `projects/boot/`
- **Interface** verifyHandoff(image, board, timeout) → entry trace and second-stage signal
- **Deliver** Guide a learner through a first stage loading a separate verified image and transferring control without manual terminal steps.
- **Pass** Prove the second stage executed via a unique observable and PC trace. Rebuild with a changed second-stage marker.
- **Reject or recover** A missing or corrupt payload must not report a successful handoff. A first-stage greeting alone fails.

## BOOT-003

**Bootable graphical application** · Phase XI

- **Requires** BOOT-002 GFX-001
- **Files** `projects/boot-display/`, `lib/platform/`
- **Interface** verifyDisplay(board, image, timeout) → framebuffer hash and timer observation
- **Deliver** Implement board-specific framebuffer initialization and an interrupt or timer exercise. Reuse a portable drawing routine after handoff.
- **Pass** Second stage displays a known frame and advances a counter on the documented board.
- **Reject or recover** Unsupported display hardware produces an explicit failure. Do not claim the entire park runs bare metal.
