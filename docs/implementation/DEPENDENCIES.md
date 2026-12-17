# Package queue

The table is the authoritative dependency graph and state record. Each row has one card. Order breaks ties. The checker validates the graph and reports the first eligible queued package. All dependencies must be done. A blocked or active package does not prevent work on an independent branch. For an explicit user goal, use the checker with its package ID to restrict selection to that goal and its ancestors.

Allowed states are queued, active, review, blocked and done. Transition from queued to active, then review and done. Use blocked with a gap record and resume as active after resolving it. Reopen affected dependents if a completed prerequisite is invalidated. Every non-queued state needs a matching latest entry in [PROGRESS](PROGRESS.md). Chronology is append order. Do not edit the queue to evade an unmet test.

| Package | Phase | Requires | State | Assignment |
|---|---|---|---|---|
| CORE-001 | I | - | queued | [Capture the legacy program boundary](packages/foundation.md#core-001) |
| CORE-002 | I | CORE-001 | queued | [Introduce typed program identities](packages/foundation.md#core-002) |
| ISA-001 | I | CORE-002 | queued | [Centralize the instruction catalogue](packages/foundation.md#isa-001) |
| EDIT-001 | I | CORE-002 ISA-001 | queued | [Replace slot mutations with ordered commands](packages/foundation.md#edit-001) |
| RUN-001 | I | EDIT-001 | queued | [Execute arbitrary straight-line sequences](packages/foundation.md#run-001) |
| SRC-001 | I | EDIT-001 | queued | [Emit ordered programs with source spans](packages/foundation.md#src-001) |
| UI-001 | I | RUN-001 SRC-001 | queued | [Remove the four-block ceiling](packages/foundation.md#ui-001) |
| ISA-002 | I | UI-001 | queued | [Width-aware calculator](packages/foundation.md#isa-002) |
| REG-001 | I | ISA-002 | queued | [Profile register banks](packages/foundation.md#reg-001) |
| SAVE-001 | I | UI-001 | queued | [Portable project exchange](packages/foundation.md#save-001) |
| SAVE-002 | I | SAVE-001 | queued | [Autosave and independent copies](packages/foundation.md#save-002) |
| ACA-001 | I | SAVE-002 ISA-002 | queued | [Make Academy use the shared project](packages/foundation.md#aca-001) |
| FLOW-001 | II | UI-001 | queued | [Labels and branches](packages/control.md#flow-001) |
| FLOW-002 | II | FLOW-001 | queued | [Synchronized control-flow graph](packages/control.md#flow-002) |
| DBG-001 | II | FLOW-001 | queued | [Breakpoints and deterministic stepping](packages/control.md#dbg-001) |
| ACA-002 | II | ACA-001 FLOW-002 DBG-001 | queued | [Number guessing campaign](packages/control.md#aca-002) |
| MEM-001 | III | RUN-001 | queued | [Virtual address space](packages/memory.md#mem-001) |
| MEM-002 | III | MEM-001 ISA-002 | queued | [Typed reads and writes](packages/memory.md#mem-002) |
| MEM-003 | III | MEM-002 | queued | [Endianness and alignment](packages/memory.md#mem-003) |
| MEM-004 | III | MEM-003 | queued | [Structure layout engine](packages/memory.md#mem-004) |
| MEM-005 | III | MEM-004 SAVE-001 | queued | [Visual structure editor](packages/memory.md#mem-005) |
| MEM-006 | III | MEM-004 REG-001 SRC-001 | queued | [Address and pointer operands](packages/memory.md#mem-006) |
| MEM-007 | III | MEM-005 MEM-006 | queued | [Memory inspector](packages/memory.md#mem-007) |
| MEM-008 | III | MEM-007 REG-001 | queued | [Stack visualization](packages/memory.md#mem-008) |
| MEM-009 | III | MEM-007 DBG-001 | queued | [Memory watchpoints](packages/memory.md#mem-009) |
| MEM-010 | III | MEM-008 MEM-009 | queued | [Reversible memory history](packages/memory.md#mem-010) |
| ACA-003 | III | ACA-002 MEM-010 | queued | [Inventory project](packages/memory.md#aca-003) |
| DEF-001 | IV | FLOW-001 SAVE-001 | queued | [Reusable parameterized definitions](packages/projects.md#def-001) |
| ABI-001 | IV | DEF-001 MEM-008 | queued | [Callable functions and contracts](packages/projects.md#abi-001) |
| PROJ-001 | IV | DEF-001 SAVE-002 | queued | [Multi-file projects](packages/projects.md#proj-001) |
| SRC-002 | IV | PROJ-001 | queued | [Lossless import experiment](packages/projects.md#src-002) |
| LIB-001 | IV | PROJ-001 ABI-001 | queued | [Inspectable library interface](packages/projects.md#lib-001) |
| SYS-001 | IV | PROJ-001 | queued | [Local isolated worker boundary](packages/projects.md#sys-001) |
| SYS-002 | IV | SYS-001 ABI-001 | queued | [Compile and compare two targets](packages/projects.md#sys-002) |
| ACA-004 | IV | ACA-003 LIB-001 SYS-002 | queued | [Ticket economy project](packages/projects.md#aca-004) |
| VM-001 | V | MEM-010 PROJ-001 | queued | [Hosted machine profile](packages/machine.md#vm-001) |
| GFX-001 | V | VM-001 LIB-001 | queued | [Framebuffer and drawing](packages/machine.md#gfx-001) |
| INPUT-001 | V | VM-001 | queued | [Recorded input](packages/machine.md#input-001) |
| ACA-005 | V | ACA-004 GFX-001 INPUT-001 | queued | [Pixel editor](packages/machine.md#aca-005) |
| TIME-001 | VI | VM-001 | queued | [Fixed-tick scheduler](packages/machine.md#time-001) |
| AUDIO-001 | VI | TIME-001 | queued | [Audio mixer](packages/machine.md#audio-001) |
| ACA-006 | VI | ACA-005 AUDIO-001 | queued | [Arcade project](packages/machine.md#aca-006) |
| MATH-001 | VII | ISA-002 LIB-001 | queued | [Numerical library](packages/world.md#math-001) |
| WORLD-001 | VII | MATH-001 GFX-001 INPUT-001 | queued | [Isometric scene](packages/world.md#world-001) |
| ACA-007 | VII | ACA-006 WORLD-001 | queued | [World editor project](packages/world.md#aca-007) |
| POOL-001 | VIII | MEM-010 LIB-001 | queued | [Simulation collections](packages/world.md#pool-001) |
| CROWD-001 | VIII | WORLD-001 TIME-001 POOL-001 | queued | [Crowd routing and simulation](packages/world.md#crowd-001) |
| ACA-008 | VIII | ACA-007 CROWD-001 | queued | [Autonomous crowd project](packages/world.md#aca-008) |
| ASSET-001 | IX | PROJ-001 GFX-001 AUDIO-001 | queued | [Project asset pipeline](packages/world.md#asset-001) |
| WORLD-002 | IX | CROWD-001 ASSET-001 | queued | [Versioned world saves](packages/world.md#world-002) |
| ACA-009 | IX | ACA-008 WORLD-002 | queued | [Persistent world project](packages/world.md#aca-009) |
| NATIVE-001 | X | SYS-002 LIB-001 | queued | [Native profiles and x86-64](packages/capstones.md#native-001) |
| PERF-001 | X | NATIVE-001 DBG-001 | queued | [Profiler and attribution](packages/capstones.md#perf-001) |
| PERF-002 | X | PERF-001 WORLD-002 | queued | [Verified optimization workflow](packages/capstones.md#perf-002) |
| PARK-001 | X | PERF-002 ACA-009 | queued | [Original park graduation project](packages/capstones.md#park-001) |
| UX-001 | X | PARK-001 | queued | [Productivity experiment](packages/capstones.md#ux-001) |
| BOOT-001 | XI | SYS-002 MEM-008 | queued | [Board profile and image layout](packages/capstones.md#boot-001) |
| BOOT-002 | XI | BOOT-001 ACA-003 | queued | [Bootloader graduation project](packages/capstones.md#boot-002) |
| BOOT-003 | XI | BOOT-002 GFX-001 | queued | [Bootable graphical application](packages/capstones.md#boot-003) |
