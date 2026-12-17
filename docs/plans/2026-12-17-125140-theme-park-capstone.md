---
schema: "codex-work-plan/v1"
created_at: "2026-12-17T12:51:40+01:00"
timezone: "Europe/Amsterdam"
status: "planned"
baseline_commit: "e196edf6652dc896cce28fd8aa70be98d23a3be4"
supersedes: []
superseded_by: []
related: ["docs/plans/2026-12-17-111426-assemblock-academy-and-developer-environment.md"]
---

# AssemBLOCK · From a ticket booth to a theme park

## Purpose

Test whether a learner can build, debug, ship and optimize an original large simulation in visual assembly.

## Approach and alternatives

Grow a deterministic simulation from inspectable blocks, then add a hosted machine, native builds, profiling and an optional bootable graphical exercise.

- A kernel-first game would entangle rendering and simulation with driver bring-up. Keep separate bootloader and hosted simulation goals, then integrate them.

## Scope and documentation

Architecture, Academy projects, platform contracts and acceptance tests. Design only. Baseline e196edf.

## Two graduation projects

The [master plan](2026-12-17-111426-assemblock-academy-and-developer-environment.md) takes a learner from MOV to a bootloader. Add a second, equally important destination. Build an original theme park simulator entirely from the AssemBLOCK workspace, from an empty project to a distributable game. Use RollerCoaster Tycoon as a reference for the scale of the engineering challenge. Design our own world, rules, artwork, sound and interface.

| Destination | What it tests | Observable finish |
|---|---|---|
| Bootloader | Precise control of startup, addresses, sections, machines and handoff | A first stage loads a second stage and transfers control to it in an emulator. |
| Theme park | Whether a person can navigate, maintain and optimize a large application | Build a ride, connect a path, admit guests, collect revenue, save, reopen, profile and improve a running park. |

The editor, simulator and orchestration stay in Briev. Game logic, assets, tests and build profiles must be authorable or importable from the workspace. A user can inspect the resulting `.bad`, descend into library source and rebuild outside the IDE. External compilers, linkers and emulators are allowed. A required hand-written sidecar to finish the game would identify a missing capability.

## Starting point and gaps

At `e196edf` the [editor](../../index.rbv) supports four straight-line blocks, two simulated registers, a small integer palette, a single nonrecursive inline definition, architecture previews and complete `.bad` downloads. The [external tests](../../smoke.cjs) compare selected previews with compiler output and run functions on AArch64 and RV64 under QEMU. The [current usage guide](../../README.md) describes the actual interaction limits.

Briev already has useful building blocks. The sibling compiler's [park.bad](../../../briev-lang/examples/bad/park.bad) uses constants, struct offsets, labels, guest charging, sales aggregation, reusable definitions and target alternatives. Treat it as a language fixture. The editor still needs to represent, inspect, simulate and export these constructs. For each missing capability, distinguish missing UI, missing simulator support, missing library code and a genuine compiler gap.

## The first playable experiment

Give one guest 42 coins and set the ticket price to 42. Drag a ticket booth onto a path. Pause when the guest arrives and open the charge block. Step through its comparison, branch, wallet write and revenue update. Rewind the sale. Change the price to 43 and replay from the same initial state. The guest should now keep the money, the till should stay empty and the refusal should be visible in the park.

This small scenario connects the features below. It provides a reproducible test before adding thousands of guests. Include the exact-price, insufficient-funds, zero-price and duplicate-event cases. One accepted admission must cause exactly one debit and one matching credit.

### Memory and data layout

Make memory the first major systems milestone after removing the four-slot ceiling and establishing basic control flow. Let the user define structures, fixed arrays, lookup tables, bitfields, pools and arenas. Show field widths, alignment, padding, stride and byte order. Inspect pointers, base/index/scale/displacement addressing and stack frames. Connect a field selection to the emitted address calculation and highlight the exact bytes touched by each load and store.

Proposed teaching layout, separate from the compiler fixture’s 24-byte Guest record.

| Offset | Field | Type | Bytes |
|---:|---|---|---:|
| 0 | position_x | u16 | 2 |
| 2 | position_y | u16 | 2 |
| 4 | happiness | u8 | 1 |
| 5 | hunger | u8 | 1 |
| 6 | energy | u8 | 1 |
| 7 | state | u8 | 1 |
| 8 | money | u32 | 4 |

With a four-byte alignment and 12-byte stride, 10,000 consecutive records occupy 120,000 bytes before allocator overhead. For guest index 7, hunger is at base + 89. Load that byte, increment it with a declared saturation rule, and store it back. At 255 it stays 255. Verify neighboring fields and adjacent guests are unchanged. Display out-of-bounds, uninitialized and misaligned access according to the active machine profile.

Compare an array of records with separate field arrays on the same recorded workload. Show bytes touched and allocation size. Only claim cache or timing improvements when measured on the named hardware.

### Hierarchy and project scale

Replace fixed slots with ordered, stable instruction identities and explicit basic blocks. Make labels, loops, branches, calls and return paths visible in synchronized listing and graph views. Keep the current selection when switching views. Render only the visible portion of large programs. Stress editing, search, undo and navigation using a generated 100,000-instruction fixture and record latency and peak memory.

A developer should be able to open any level of this example, then return to the same call site.

```text
GameLoop
  PollInput
  UpdateSimulation
    UpdateGuests
      ChooseDestination
      FindPath
      CalculateHappiness
    UpdateRides
      AdvanceQueues
      DispatchVehicles
    UpdateEconomy
      ChargeGuest
    UpdateWeather
  RenderWorld
  RenderInterface
  MixAudio
  PresentFrame
```

- Support multiple named, parameterized definitions, composition, local labels and imports. Distinguish an inlined sequence from a callable routine with a stack frame. Detect expansion cycles. Show the code-size cost of repeated expansion.
- Give each block a signature covering inputs, outputs, register requirements, memory effects, clobbers, preconditions, postconditions, target implementations, compiled size and measured costs where available. Mark inferred, declared, checked and unknown effects distinctly.
- Extend the catalogue to integer widths, signedness, overflow, fixed-point rounding, floating point, SIMD, comparisons, branches, memory and system operations. Expose symbolic allocation, physical registers, aliases, lifetimes, flags, stack alignment and calling conventions per profile. Publish coverage by operation and backend.
- Organize multiple source files, modules, dependencies, assets, fixtures and build profiles in Git-friendly projects. Provide autosave, explicit snapshots, migration tests and reproducible export. Follow the master plan's lossless editing gates. Preserve unfamiliar source and report unavailable analysis.

### Inspectable visual standard library

Use ordinary `.bad` and `.bv` implementations with documented boundaries to platform services. The following names describe proposed blocks. Each should open to its source, accept a local replacement, carry fixtures and retain a tested portable fallback where feasible.

| Library | Candidate blocks | First check |
|---|---|---|
| Mathematics | FixedMultiply, SquareRoot, Interpolate | Rounding, overflow and negative values |
| Graphics | DrawPixel, DrawSprite, Blit, ClipRectangle | Clipping, transparency and palette output on a tiny framebuffer |
| Geometry | IsometricProjection, ScreenToWorld | Select the correct tile at edges, elevations and zoom levels |
| Memory | Allocate, Copy, Fill, ArenaReset | Bounds, lifetime and overlap policy |
| Simulation | SeedRandom, Timer, FixedUpdate | Identical simulation state across different presentation rates |
| Collections | Pool, Queue, Grid, SpatialIndex | No lost or duplicated entries after reuse |
| Input | MousePosition, KeyPressed, PointerEvent | Replay a click and a keyboard action at known ticks |
| Audio | PlaySound, MixChannels | Timing, clipping and deterministic sample counts |
| Storage | OpenFile, Read, Write | Round trip a save and reject truncated data |
| Platform | CreateWindow, PresentFrame | Present a known frame and report unsupported services |

Example optimization exercise. Open DrawSprite from a captured slow frame. Add an x86-64 SIMD alternative for a supported profile. Check every output pixel for clipped, transparent and unaligned cases. Compare native timings, including small sprites. Keep the portable route for other targets and reject the alternative if the evidence fails.

### Live machine and debugger

Place a running application panel beside the block workspace. Provide run, pause, reset, step by frame, tick, block and instruction, plus reverse step where supported. Show the current backend, target, tick, frame time, FPS and memory use with units and provenance. Let users open a visible guest's record and break on its next write.

1. Begin with a documented hosted machine. Specify a configurable framebuffer, pixel format, stride, palettes, sprite order, keyboard and pointer events, audio buffers, a virtual clock, seeded random streams and a project-scoped virtual filesystem. Define each service's arguments, error codes, memory ownership and limits.
2. Keep fixed simulation ticks separate from rendering and audio. Record inputs with tick numbers, seeds and asset versions. Use bounded snapshots and event replay for reverse stepping. Rewinding must not duplicate external writes or audio. A failed operation should leave inspectable state.
3. Add native platform builds and QEMU-backed profiles with explicit capability checks. Separate simulated values, emulated traces and native measurements. Keep execution isolated and bounded as required by the master plan. Test a stalled guest program, unavailable device and invalid file path.
4. Debug at the user's chosen level with breakpoints, watchpoints, memory diffs, register histories, call stacks and source-to-machine trace links. Show when optimization merges or removes blocks. Use recorded state for reverse execution only when it is reproducible.

### Optimization laboratory

Freeze an input recording, starting save, seed, asset manifest, build flags, target and compiler revision. Offer a small correctness fixture and a proposed 5,000-guest stress scene. Capture warm-up, repeated runs, sample counts, median and tail frame times, memory, code size and per-system costs. Allow navigation from a costly frame to a subsystem, definition, call site and instruction range.

Illustrative dashboard for a 15 ms frame. These numbers are an example of the interface, not benchmark results or acceptance thresholds.

| System | Time | Rounded share |
|---|---:|---:|
| Guests | 5.4 ms | 36% |
| Pathfinding | 3.2 ms | 21% |
| Rendering | 4.8 ms | 32% |
| Economy | 0.6 ms | 4% |
| Other | 1.0 ms | 7% |

Fork an implementation, compare portable and target-specific variants, test contracts, then benchmark equivalent outputs. Compare state hashes at checkpoints, ledger totals and selected frames. Report the first divergent tick. Specify tolerances in advance for deliberately approximate math. Use native measurements for hardware speed claims. Keep QEMU instruction counts separate. A 60 Hz display has about 16.67 ms per frame, but the eventual performance budget needs a named reference machine and workload.

The reusable workflow ends by packaging the tested block with its source, examples, compatibility matrix, version and evidence. Publishing or sharing is a separate user action.

## Academy and Developer roadmap

Each phase ends in a playable or useful project. Academy introduces tools through the assignment. Developer exposes each supported feature immediately. Every project opens in the same editor with its fixtures intact.

| Phase | Deliverable | Graduation test |
|---|---|---|
| I | Scalable editor, typed operands and arithmetic | Build a calculator and explain a width-dependent overflow. |
| II | Labels, control flow and conditions | Build a number guessing game, replay a seed and exit the loop correctly. |
| III | Memory, layout and addressing | Build an inventory simulator, inspect one record and rewind a store. |
| IV | Functions and project management | Build a ticket economy across modules, balance the ledger and rebuild from export. |
| V | Graphics and input | Build a pixel editor, draw with the pointer and verify the resulting image. |
| VI | Timing and sound | Build an arcade game that replays consistently across different frame rates. |
| VII | Rendering and spatial mathematics | Build an isometric world with tile selection, scrolling, clipping and depth ordering. |
| VIII | Simulation and pathfinding | Route autonomous crowds around a closure, handle unreachable goals and maintain queue invariants. |
| IX | Save games and assets | Reload a persistent world, migrate an older save and recover safely from a corrupted file. |
| X | Profiling and native optimization | Run the large park, trace a slow frame, test a replacement and compare native builds. |
| XI | Bare-metal integration | Boot a graphical application on one documented emulated board and show the second stage drawing a frame. |

Phase XI joins the two paths. The original bootloader campaign remains independently accessible. Running the entire park without an operating system is a separate research question.

## What would disprove the productivity hypothesis?

Compare matched tasks in visual and text assembly after equivalent onboarding. Alternate tool order and include people who did not design the editor. Measure time to a correct change, navigation time, mistakes, ability to explain emitted code, ability to recover from a clobber and success maintaining someone else's project.

| Claim | Evidence against it |
|---|---|
| Hierarchy reduces assembly verbosity | Routine changes still require editing repeated instruction sequences or searching through many expanded copies. |
| Visible state reduces cognitive load | Users mispredict register and memory effects as often or more often, or cannot diagnose the first bad write. |
| Portable blocks reduce architecture work | A second target requires rewriting game logic or silently changes observable results. |
| Projects and libraries support scale | The large fixture stalls editing, changes unrelated files, loses source on save or forces hand edits outside the workspace. |

Record failures as editor, library, compiler or measurement issues. Keep the failing project and replay. Revise the design before expanding a feature that fails its test.

## Verification

- Check source links, layout arithmetic, baseline claims and roadmap coverage. Future implementation must pass the behavioral gates above.

## Results and evidence

No game or new IDE feature ships with this plan. Keep review and link-check evidence outside the checkout under ~/.cache/assemblock/park-plan. Append measured implementation results with dated amendments.

## Change history

- 2026-12-17T12:51:40+01:00 — Plan created before implementation.
