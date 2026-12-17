# Hosted machine

[execution-model](../../architecture/execution-model.md) · [memory-model](../../architecture/memory-model.md) · [project-format](../../architecture/project-format.md)

[Queue and state](../DEPENDENCIES.md) · [Required completion checks](../ACCEPTANCE.md) · [Record a handoff](../PROGRESS.md)

Paths are relative to the repository root. Add focused regression fixtures under tests/ or extend smoke.cjs. Every card inherits the shared acceptance rules. Keep proposed modules aligned with existing boundaries when earlier packages have established different paths.

## VM-001

**Hosted machine profile** · Phase V

- **Requires** MEM-010 PROJ-001
- **Files** `src/machine.bv`, `docs/architecture/execution-model.md`
- **Interface** openMachine(deviceManifest, limits) → capabilities and session. deviceRequest(session, request) → result or fault
- **Deliver** Specify versioned device capabilities, framebuffer layout, input queue, virtual ticks, seed stream, audio and storage service boundaries.
- **Pass** Boot a fixture, enumerate devices, tick twice and replay identical input events.
- **Reject or recover** Missing capabilities produce an explicit status. Invalid device offsets cannot access host memory.

## GFX-001

**Framebuffer and drawing** · Phase V

- **Requires** VM-001 LIB-001
- **Files** `lib/graphics/`, `index.rbv`
- **Interface** draw(surface, primitive, clip) → changed bounds. present(surface) → frame hash
- **Deliver** Add a live screen, pixel format and stride, clipping, palettes, sprite blits and present operations. Expose pixel inspection.
- **Pass** Render a known tiny image and compare raw bytes and visible colors including transparent edges.
- **Reject or recover** Clip negative positions and preserve row padding and guard bytes.

## INPUT-001

**Recorded input** · Phase V

- **Requires** VM-001
- **Files** `lib/input/`, `src/machine.bv`
- **Interface** normalizeInput(raw, viewport, tick) → ordered machine event or rejection
- **Deliver** Normalize keyboard, pointer and touch to tick-stamped events with viewport transforms and clear focus ownership.
- **Pass** Replay the same tile selection after resize and verify event order.
- **Reject or recover** Focus loss releases held input. Out-of-view coordinates do not modify the framebuffer.

## ACA-005

**Pixel editor** · Phase V

- **Requires** ACA-004 GFX-001 INPUT-001
- **Files** `lessons/pixels/`
- **Interface** paintFixture(commands, palette) → expected pixels and image hash
- **Deliver** Use live input and graphics blocks to paint and inspect a deterministic image.
- **Pass** Draw the same line by touch and keyboard and compare the resulting pixels.
- **Reject or recover** Reject drawing beyond the image and preserve the previous accepted image.

## TIME-001

**Fixed-tick scheduler** · Phase VI

- **Requires** VM-001
- **Files** `lib/time/`, `src/machine.bv`
- **Interface** advanceTime(clock, elapsed, budget) → due ticks, remainder and overload status
- **Deliver** Separate simulation ticks from display frames. Define pause, frame-step, bounded catch-up and seeded randomness.
- **Pass** Replay the same inputs at 30 and 60 presentation frames per second with equal state at fixed ticks.
- **Reject or recover** A long pause cannot create unbounded work or silently drop recorded inputs.

## AUDIO-001

**Audio mixer** · Phase VI

- **Requires** TIME-001
- **Files** `lib/audio/`, `src/machine.bv`
- **Interface** mix(voices, tickRange, sampleRate) → samples, cursor and clipping count
- **Deliver** Mix timestamped voices, enforce sample bounds and clipping rules, handle user activation and mute during replay.
- **Pass** Compare deterministic sample counts and output for two voices over a fixed tick interval.
- **Reject or recover** No sound device still permits simulation. Rewind never plays a previously committed event twice.

## ACA-006

**Arcade project** · Phase VI

- **Requires** ACA-005 AUDIO-001
- **Files** `lessons/arcade/`
- **Interface** playMatch(seed, recording, presentationRate) → score and tick checkpoints
- **Deliver** Build a playable timed scoring loop with movement, collisions, audio and replay.
- **Pass** Run one recorded match at two presentation rates and compare final state.
- **Reject or recover** Pause during input and resume without double scoring.
