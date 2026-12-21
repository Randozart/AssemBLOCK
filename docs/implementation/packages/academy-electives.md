# Academy · electives

Apply the [shared delivery contract](../ACADEMY.md) and [acceptance gates](../ACCEPTANCE.md) to every card. Files are starting points. Include the shared view and matching tests where applicable.

## EXTRA-001

**x86-64 contrasts** · Phase IV

- **Requires** FUNC-002 NATIVE-001
- **Files** `src/profiles.bv`, `src/abi.bv`, `src/emit.bv`
- **Interface** portable routine + ABI → target trace
- **Deliver** Teach destructive arithmetic, subregister writes, flags and stack return address. Name the ABI and compare another target.
- **Pass** Preserve both operands, check upper bits and return through a sentinel caller.
- **Reject or recover** Reject unsupported register forms and ABI mismatches.

## EXTRA-002

**WebAssembly bridge** · Phase IV

- **Requires** FUNC-003
- **Files** `src/compare.bv`, `src/emit.bv`, `src/runner.bv`
- **Interface** qualified module + inputs → typed stack trace
- **Deliver** First require a standalone Briev-emitted scalar module fixture. Then teach locals, operand stack, structured control, calls and linear memory.
- **Pass** Compare booth results and trace stack shape at joins and calls under a documented runtime.
- **Reject or recover** Block on absent backend with a gap record. Reject invalid stack joins and bounds faults. RBV browser output is insufficient evidence.

## EXTRA-003

**Caches and locality** · Phase X

- **Requires** DATA-004 PERF-001
- **Files** `src/profiler.bv`, `src/memory.bv`
- **Interface** address trace + declared cache model → hit and miss counts
- **Deliver** Compare row and column traversal, stride and cache lines, then separate a prediction from hardware measurements.
- **Pass** Hand-check a tiny direct-mapped example and repeat with a changed line size.
- **Reject or recover** Never infer hardware timing from simulated hits.

## EXTRA-004

**SIMD and scalar tails** · Phase X

- **Requires** EXTRA-003 PERF-002
- **Files** `src/library.bv`, `src/compare.bv`, `src/profiles.bv`
- **Interface** feature-qualified routine + length → lane trace and parity
- **Deliver** Teach scalar reference, lanes, shuffles, masks, tails and dispatch with x86-64 and AArch64 blitters. Gate RVV and SVE separately on vector-length evidence.
- **Pass** Compare every output byte for zero, odd, unaligned and multi-vector work with guard bytes.
- **Reject or recover** Unsupported features require an explicit fallback. Reject writes past tails or unspecified inactive lanes treated as known.

## EXTRA-005

**Interleaving and synchronization** · Phase VI

- **Requires** DEVICE-001
- **Files** `src/machine.bv`, `src/trace.bv`
- **Interface** two event streams + ordering model → reproducible schedules
- **Deliver** Show a lost sale, single-owner queue, atomic update and ordering under a documented memory model.
- **Pass** Replay two failing interleavings and corrected versions. Distinguish deterministic schedule tests from general guarantees.
- **Reject or recover** Do not infer physical memory ordering from the single-threaded teaching machine.

## EXTRA-006

**GPU execution model** · Phase X

- **Requires** EXTRA-005 PLAY-001 EXTRA-003
- **Files** `src/machine.bv`, `src/profiles.bv`, `src/profiler.bv`
- **Interface** pixel kernel + grid → per-thread writes
- **Deliver** Map coordinates to threads, group lanes, inspect divergent paths and compare global access patterns. Keep model mode explicit until a backend qualifies.
- **Pass** Match scalar output on non-divisible dimensions, trace partial groups and guard edge pixels.
- **Reject or recover** Reject conflicting writes and unsupported hardware claims. Device execution needs separately qualified tooling.
