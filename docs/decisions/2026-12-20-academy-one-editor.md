# Academy grows into Developer

**Design decision · 20 December 2026 · Implementation pending**

> **26 December 2026 amendment** — [Academy and Workbench](2026-12-26-academy-workbench.md) supersedes the shared layout and required transition into Developer. The shared machine and block interactions remain in force.

Academy is the Developer block editor with a small assignment panel and a toolbox that grows with the learner. The learner writes a program from the first minute. By the time they need a debugger, the program they are debugging is becoming their own game.

## Why change course

In the December playtests the player first struggled to find the tools. Providing a ready-made ADD then removed the interesting decision. Asking them to infer a packing rule from records made the wording the obstacle. All three experiences pointed to the same distinction. **State the goal plainly. Let the player work out the program.**

At baseline `72af29e`, [the application](../../index.rbv) already shares a document and execution model. The first jobs still put special controls in front of the track. For example, `try_guide` and `place_guide` turn a form into one instruction. Later [assignments](../../src/academy.bv) include dedicated labs. This decision supersedes those teaching interfaces and the missing-rule format. Keep the Field Manual styling, optional reference, real machine feedback, saved work and reversible edits.

## What the learner sees

- **Assignment.** One visible goal, initial conditions and anything that must stay unchanged. Explain a new term beside the object it names. Put optional hints and unrelated examples in the manual.
- **Toolbox.** Start with MOV. Introduce each new instruction when a task gives it a purpose. Previously learned operations remain available. Developer exposes all supported tools immediately.
- **Program.** Drag a real block onto the track or tap a slot and choose one. Edit operands on the placed block. Insert, reorder, replace and undo with the same gestures in both modes. Keep these actions usable without a mouse. A separate form must never be the only way to complete a lesson.
- **Machine.** Keep the register values, current instruction and Reset, Step and Run within reach. Step highlights the values read before showing the write. Reset restores the inputs and preserves the program. Introduce bits, flags, memory, stack, breakpoints and a running game view as the program needs them.
- **Feedback.** Show what happened and where it diverged from the goal. Let the player inspect, change and rerun. Reward a working program first. Offer extra stars for meaningful improvements after the concept is familiar.

## The first five assignments

| Goal shown to the learner | What changes in the editor | What the learner can observe |
|---|---|---|
| Put 6 in r0. | Place MOV and edit the register and number on it. | Step changes one register. |
| Put 9 in r1. Keep the 6 in r0. | Keep the first block and add another. | The track now has two steps. |
| Put the total in r0. Leave r1 alone. | Introduce ADD below the two loads. | Both reads happen before the write. The registers finish at 15 and 9. |
| Make this work for any two starting numbers. | Save the three-block example. In a working copy, remove the fixed loads and try new inputs. | A program can work for 6 and 9 yet fail for 4 and 7. |
| Double any starting number in r0. Leave r1 alone. | Reuse the same toolbox. Give no preset operands. | Different inputs distinguish a general solution from a constant. |

The fourth assignment is the bridge to reuse. Save the general addition routine as a named block when definitions become available. A later stock counter can call it directly. Keep the original routine available when the player experiments with doubling.

## How a game emerges

The learner can build a theme park or an isometric supply depot. These are possible settings for the same progression. Start with numbers. Introduce the world only when it gives those numbers a job.

| New assembly skill | What the player can build with earlier work |
|---|---|
| Registers and arithmetic | Count stock, calculate a price and update revenue. |
| Comparisons and branches | Refuse a sale if the wallet is short. |
| Labels and loops | Process a queue of orders or guests. |
| Loads, stores, offsets and strides | Give each item or guest its own persistent record in memory. |
| Calls, procedures and the stack | Reuse one sale routine across shops or loading bays. |
| Bit operations and framebuffer writes | Draw one tile, then call the same drawing routine across an isometric map. |
| Input and coordinates | Select a tile and place a path, shop or depot. |
| Time and simulation | Move guests or goods and let arrivals trigger the earlier sale routine. |
| Saving, debugging and optimisation | Reopen the world, trace a bad sale and improve a busy routine. Explore target-specific operations and SIMD when supported. |

**The player's earlier work becomes their own library.** A new assignment should leave a useful routine, a working example or an improvement to the project. Give routines clear inputs, outputs and preserved registers. Keep saved versions recoverable. Let the player try a replacement against previous cases before adopting it. A faster routine should improve the running simulation in a way they can measure. Distinguish fewer simulated instructions from measured native speed.

## First implementation and acceptance

1. Start with MOV through the first general arithmetic problem. Use the existing track, editor commands, simulator and source export. Keep the assignment panel small enough that the toolbox, insertion point and Step remain easy to find on a portrait phone and desktop.
2. Switch between Academy and Developer midway through a task. Confirm that block identities, operands, order, edits and undo survive. Preserve the Academy test inputs for the return trip. Verify earlier attempts reopen and changed goals cannot silently earn old scores.
3. Replace each later lab's special actions with learner-authored blocks as the corresponding tools become available. Keep useful visualisations as views of the machine. A stock change should be traceable to a store in the player's program.
4. Demonstrate reuse by changing one routine and replaying the same sale from two callers. Verify the same outcomes and preserved registers, then restore the previous version. Never silently replace the player's work with a reference solution.
5. Observe a new player without coaching. Can they place and edit a second MOV, predict the next write, and solve a fresh input without a prescribed sequence? If they are searching for controls or decoding the story, revise the interface. If they can win by accepting defaults, revise the assignment.

These are proposed acceptance checks. The [existing browser tests](../../smoke.cjs) exercise the current interface. Passing them cannot establish that a learner understands assembly.

This decision refines the [master plan](../plans/2026-12-17-111426-assemblock-academy-and-developer-environment.md) and [park capstone](../plans/2026-12-17-125140-theme-park-capstone.md). The [decision history](../plans/2026-12-20-221757-academy-one-editor.md) links the earlier approaches. The independent bootloader path remains open.
