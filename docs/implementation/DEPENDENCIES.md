# Package queue

The table is the authoritative dependency graph and state record. Each row has one card. Order breaks ties. The checker validates the graph and reports the first eligible queued package. All dependencies must be done. A blocked or active package does not prevent work on an independent branch. For an explicit user goal, use the checker with its package ID to restrict selection to that goal and its ancestors.

Allowed states are queued, active, review, blocked and done. Transition from queued to active, then review and done. Use blocked with a gap record and resume as active after resolving it. Reopen affected dependents if a completed prerequisite is invalidated. Every non-queued state needs a matching latest entry in [PROGRESS](PROGRESS.md). Chronology is append order. Do not edit the queue to evade an unmet test.

| Package | Phase | Requires | State | Assignment |
|---|---|---|---|---|
| CORE-001 | I | - | done | [Capture the legacy program boundary](packages/foundation.md#core-001) |
| CORE-002 | I | CORE-001 | done | [Introduce typed program identities](packages/foundation.md#core-002) |
| ISA-001 | I | CORE-002 | done | [Centralize the instruction catalogue](packages/foundation.md#isa-001) |
| EDIT-001 | I | CORE-002 ISA-001 | done | [Replace slot mutations with ordered commands](packages/foundation.md#edit-001) |
| RUN-001 | I | EDIT-001 | done | [Execute arbitrary straight-line sequences](packages/foundation.md#run-001) |
| SRC-001 | I | EDIT-001 | done | [Emit ordered programs with source spans](packages/foundation.md#src-001) |
| UI-001 | I | RUN-001 SRC-001 | done | [Remove the four-block ceiling](packages/foundation.md#ui-001) |
| ISA-002 | I | UI-001 | done | [Width-aware calculator](packages/foundation.md#isa-002) |
| REG-001 | I | ISA-002 | done | [Profile register banks](packages/foundation.md#reg-001) |
| SAVE-001 | I | UI-001 | done | [Portable project exchange](packages/foundation.md#save-001) |
| SAVE-002 | I | SAVE-001 | done | [Autosave and independent copies](packages/foundation.md#save-002) |
| ACA-001 | I | SAVE-002 ISA-002 | done | [Make Academy use the shared project](packages/foundation.md#aca-001) |
| FLOW-001 | II | UI-001 | done | [Labels and branches](packages/control.md#flow-001) |
| FLOW-002 | II | FLOW-001 | done | [Synchronized control-flow graph](packages/control.md#flow-002) |
| DBG-001 | II | FLOW-001 | done | [Breakpoints and deterministic stepping](packages/control.md#dbg-001) |
| ACA-002 | II | ACA-001 FLOW-002 DBG-001 | done | [Number guessing campaign](packages/control.md#aca-002) |
| MEM-001 | III | RUN-001 | done | [Virtual address space](packages/memory.md#mem-001) |
| MEM-002 | III | MEM-001 ISA-002 | done | [Typed reads and writes](packages/memory.md#mem-002) |
| MEM-003 | III | MEM-002 | done | [Endianness and alignment](packages/memory.md#mem-003) |
| MEM-004 | III | MEM-003 | done | [Structure layout engine](packages/memory.md#mem-004) |
| MEM-005 | III | MEM-004 SAVE-001 | done | [Visual structure editor](packages/memory.md#mem-005) |
| MEM-006 | III | MEM-004 REG-001 SRC-001 | done | [Address and pointer operands](packages/memory.md#mem-006) |
| MEM-007 | III | MEM-005 MEM-006 | done | [Memory inspector](packages/memory.md#mem-007) |
| MEM-008 | III | MEM-007 REG-001 | done | [Stack visualization](packages/memory.md#mem-008) |
| MEM-009 | III | MEM-007 DBG-001 | done | [Memory watchpoints](packages/memory.md#mem-009) |
| MEM-010 | III | MEM-008 MEM-009 | done | [Reversible memory history](packages/memory.md#mem-010) |
| ACA-003 | III | ACA-002 MEM-010 | done | [Inventory project](packages/memory.md#aca-003) |
| DEF-001 | IV | FLOW-001 SAVE-001 | done | [Reusable parameterized definitions](packages/projects.md#def-001) |
| ABI-001 | IV | DEF-001 MEM-008 | done | [Callable functions and contracts](packages/projects.md#abi-001) |
| PROJ-001 | IV | DEF-001 SAVE-002 | done | [Multi-file projects](packages/projects.md#proj-001) |
| SRC-002 | IV | PROJ-001 | done | [Lossless import experiment](packages/projects.md#src-002) |
| LIB-001 | IV | PROJ-001 ABI-001 | done | [Inspectable library interface](packages/projects.md#lib-001) |
| SYS-001 | IV | PROJ-001 | done | [Local isolated worker boundary](packages/projects.md#sys-001) |
| SYS-002 | IV | SYS-001 ABI-001 | done | [Compile and compare two targets](packages/projects.md#sys-002) |
| ACA-004 | IV | ACA-003 LIB-001 SYS-002 | done | [Ticket economy project](packages/projects.md#aca-004) |
| VM-001 | V | MEM-010 PROJ-001 | done | [Hosted machine profile](packages/machine.md#vm-001) |
| GFX-001 | V | VM-001 LIB-001 | done | [Framebuffer and drawing](packages/machine.md#gfx-001) |
| INPUT-001 | V | VM-001 | done | [Recorded input](packages/machine.md#input-001) |
| ACA-005 | V | ACA-004 GFX-001 INPUT-001 | done | [Pixel editor](packages/machine.md#aca-005) |
| TIME-001 | VI | VM-001 | done | [Fixed-tick scheduler](packages/machine.md#time-001) |
| AUDIO-001 | VI | TIME-001 | done | [Audio mixer](packages/machine.md#audio-001) |
| ACA-006 | VI | ACA-005 AUDIO-001 | done | [Arcade project](packages/machine.md#aca-006) |
| MATH-001 | VII | ISA-002 LIB-001 | done | [Numerical library](packages/world.md#math-001) |
| WORLD-001 | VII | MATH-001 GFX-001 INPUT-001 | done | [Isometric scene](packages/world.md#world-001) |
| ACA-007 | VII | ACA-006 WORLD-001 | done | [World editor project](packages/world.md#aca-007) |
| POOL-001 | VIII | MEM-010 LIB-001 | done | [Simulation collections](packages/world.md#pool-001) |
| CROWD-001 | VIII | WORLD-001 TIME-001 POOL-001 | done | [Crowd routing and simulation](packages/world.md#crowd-001) |
| ACA-008 | VIII | ACA-007 CROWD-001 | done | [Autonomous crowd project](packages/world.md#aca-008) |
| ASSET-001 | IX | PROJ-001 GFX-001 AUDIO-001 | done | [Project asset pipeline](packages/world.md#asset-001) |
| WORLD-002 | IX | CROWD-001 ASSET-001 | done | [Versioned world saves](packages/world.md#world-002) |
| ACA-009 | IX | ACA-008 WORLD-002 | done | [Persistent world project](packages/world.md#aca-009) |
| NATIVE-001 | X | SYS-002 LIB-001 | done | [Native profiles and x86-64](packages/capstones.md#native-001) |
| PERF-001 | X | NATIVE-001 DBG-001 | done | [Profiler and attribution](packages/capstones.md#perf-001) |
| PERF-002 | X | PERF-001 WORLD-002 | review | [Verified optimization workflow](packages/capstones.md#perf-002) |
| PARK-001 | X | PERF-002 ACA-009 | queued | [Original park graduation project](packages/capstones.md#park-001) |
| UX-001 | X | PARK-001 | queued | [Productivity experiment](packages/capstones.md#ux-001) |
| BOOT-001 | XI | SYS-002 MEM-008 | done | [Board profile and image layout](packages/capstones.md#boot-001) |
| BOOT-002 | XI | BOOT-001 ACA-003 | done | [Bootloader graduation project](packages/capstones.md#boot-002) |
| BOOT-003 | XI | BOOT-002 GFX-001 | done | [Bootable graphical application](packages/capstones.md#boot-003) |
| LEARN-001 | I | ACA-001 | queued | [Separate identity from display order](packages/academy-core.md#learn-001) |
| LEARN-002 | I | LEARN-001 SAVE-002 | queued | [Protect attempts across curriculum upgrades](packages/academy-core.md#learn-002) |
| LEARN-003 | I | LEARN-001 | queued | [Grade observable effects](packages/academy-core.md#learn-003) |
| LEARN-004 | I | LEARN-001 UI-001 | queued | [Make the next gesture discoverable](packages/academy-core.md#learn-004) |
| LEARN-005 | I | LEARN-002 LEARN-003 LEARN-004 | queued | [Connect the machine to Run](packages/academy-core.md#learn-005) |
| LEARN-006 | I | LEARN-005 | queued | [Open entry and demonstrated mastery](packages/academy-core.md#learn-006) |
| START-001 | I | LEARN-006 | queued | [MOV writes and copies](packages/academy-core.md#start-001) |
| START-002 | I | START-001 | queued | [Count, reset, combine and double](packages/academy-core.md#start-002) |
| START-003 | I | START-002 REG-001 | queued | [Subtraction, scratch space and swap](packages/academy-core.md#start-003) |
| START-004 | I | START-003 | queued | [Opening pilot and cutover](packages/academy-core.md#start-004) |
| BITS-001 | I | START-003 ISA-002 | queued | [Exact arithmetic workshop](packages/academy-machine.md#bits-001) |
| BITS-002 | I | START-003 | queued | [Represent one value three ways](packages/academy-machine.md#bits-002) |
| BITS-003 | I | BITS-002 | queued | [Shift, mask and pack](packages/academy-machine.md#bits-003) |
| BITS-004 | I | BITS-001 BITS-003 | queued | [Finite width and Calculator](packages/academy-machine.md#bits-004) |
| CHIP-001 | I | BITS-004 | queued | [Follow data through the processor](packages/academy-machine.md#chip-001) |
| PATH-001 | II | CHIP-001 FLOW-001 | queued | [Next, labels and detours](packages/academy-machine.md#path-001) |
| PATH-002 | II | PATH-001 DBG-001 | queued | [Compare, branch and rejoin](packages/academy-machine.md#path-002) |
| PATH-003 | II | PATH-002 ACA-002 | queued | [First independent programs](packages/academy-machine.md#path-003) |
| PATH-004 | II | PATH-003 INPUT-001 | queued | [Loops and interactive guessing](packages/academy-machine.md#path-004) |
| ISAED-001 | II | PATH-004 SYS-002 | queued | [From blocks to instruction bytes](packages/academy-machine.md#isaed-001) |
| ISAED-002 | II | ISAED-001 | queued | [Port the booth with .bad](packages/academy-machine.md#isaed-002) |
| DATA-001 | III | ISAED-002 MEM-007 | queued | [First memory sidecar](packages/academy-systems.md#data-001) |
| DATA-002 | III | DATA-001 MEM-006 | queued | [Bytes to structured records](packages/academy-systems.md#data-002) |
| DATA-003 | III | DATA-002 ACA-003 | queued | [Inventory in the editor](packages/academy-systems.md#data-003) |
| DATA-004 | III | DATA-003 | queued | [Search and complexity](packages/academy-systems.md#data-004) |
| FUNC-001 | IV | DATA-003 DEF-001 ABI-001 | queued | [Definitions and calls](packages/academy-systems.md#func-001) |
| FUNC-002 | IV | FUNC-001 MEM-008 | queued | [Frames and calling conventions](packages/academy-systems.md#func-002) |
| FUNC-003 | IV | FUNC-002 PROJ-001 LIB-001 ACA-004 | queued | [Modules, linking and reuse](packages/academy-systems.md#func-003) |
| POOLLAB-001 | IV | DATA-004 FUNC-003 POOL-001 | queued | [Bounded data structures](packages/academy-systems.md#poollab-001) |
| DEVICE-001 | V | POOLLAB-001 VM-001 INPUT-001 TIME-001 | queued | [Devices and deterministic time](packages/academy-systems.md#device-001) |
| CORELAB-001 | V | DEVICE-001 START-004 | queued | [Shared foundation graduation](packages/academy-systems.md#corelab-001) |
| PLAY-001 | V | CORELAB-001 ACA-005 | queued | [Pixels and drawing](packages/academy-park.md#play-001) |
| PLAY-002 | VI | PLAY-001 ACA-006 | queued | [A replayable arcade game](packages/academy-park.md#play-002) |
| PLAY-003 | VII | PLAY-002 ACA-007 | queued | [An isometric construction site](packages/academy-park.md#play-003) |
| PLAY-004 | VIII | PLAY-003 ACA-008 | queued | [Routing and crowds](packages/academy-park.md#play-004) |
| PLAY-005 | VIII | PLAY-004 | queued | [Operate the park](packages/academy-park.md#play-005) |
| PLAY-006 | IX | PLAY-005 ACA-009 | queued | [Portable saves and recovery](packages/academy-park.md#play-006) |
| PLAY-007 | X | PLAY-006 PERF-002 | queued | [Measure and improve](packages/academy-park.md#play-007) |
| PLAY-008 | X | PLAY-007 PARK-001 | queued | [Graduate with an original park](packages/academy-park.md#play-008) |
| METAL-001 | XI | CORELAB-001 BOOT-001 | queued | [From reset to the first instruction](packages/academy-boot.md#metal-001) |
| METAL-002 | XI | METAL-001 | queued | [First serial output](packages/academy-boot.md#metal-002) |
| METAL-003 | XI | METAL-002 BOOT-002 | queued | [Load a separate image](packages/academy-boot.md#metal-003) |
| METAL-004 | XI | METAL-003 | queued | [Graduate with a bootloader](packages/academy-boot.md#metal-004) |
| METAL-005 | XI | METAL-004 BOOT-003 | queued | [Optional graphical reunion](packages/academy-boot.md#metal-005) |
| EXTRA-001 | IV | FUNC-002 NATIVE-001 | queued | [x86-64 contrasts](packages/academy-electives.md#extra-001) |
| EXTRA-002 | IV | FUNC-003 | queued | [WebAssembly bridge](packages/academy-electives.md#extra-002) |
| EXTRA-003 | X | DATA-004 PERF-001 | queued | [Caches and locality](packages/academy-electives.md#extra-003) |
| EXTRA-004 | X | EXTRA-003 PERF-002 | queued | [SIMD and scalar tails](packages/academy-electives.md#extra-004) |
| EXTRA-005 | VI | DEVICE-001 | queued | [Interleaving and synchronization](packages/academy-electives.md#extra-005) |
| EXTRA-006 | X | EXTRA-005 PLAY-001 EXTRA-003 | queued | [GPU execution model](packages/academy-electives.md#extra-006) |
| GRAD-001 | X | PLAY-008 METAL-004 UX-001 | queued | [Audit both graduation paths](packages/academy-release.md#grad-001) |
