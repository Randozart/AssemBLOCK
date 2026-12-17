# Delivery roadmap

Read [the agent guide](../AGENT_GUIDE.md) first. The [master plan](../plans/2026-12-17-111426-assemblock-academy-and-developer-environment.md) defines the product. The [capstone plan](../plans/2026-12-17-125140-theme-park-capstone.md) explains the two graduation goals and the experiments. This roadmap breaks those goals into verifiable assignments. All packages are planned until recorded otherwise in [the queue](DEPENDENCIES.md).

| Phase | Package group | Exit demonstration |
|---|---|---|
| I | [Editor foundations](packages/foundation.md) | CORE-001 freezes current behavior. Replace encoded slots with typed operations, grow beyond four instructions, save a project and solve the calculator job in ACA-001. |
| II | [Control flow](packages/control.md) | ACA-002 runs a seeded guessing game with graph and breakpoint inspection. |
| III | [Memory](packages/memory.md) | ACA-003 lets the learner inspect an inventory record, watch it change and reverse a store. |
| IV | [Projects](packages/projects.md) | ACA-004 runs a modular ticket economy. SRC-002 independently evaluates lossless import. |
| V | [Hosted machine](packages/machine.md) | ACA-005 draws a reproducible picture from input. |
| VI | [Time and audio](packages/machine.md) | ACA-006 replays an arcade game at different frame rates. |
| VII | [Geometry](packages/world.md) | ACA-007 supports isometric construction. |
| VIII | [Simulation](packages/world.md) | ACA-008 reroutes crowds and inspects a blocked guest. |
| IX | [Persistence](packages/world.md) | ACA-009 restores a world and survives a damaged save. |
| X | [Native and park](packages/capstones.md) | PARK-001 ships a reproducible original simulation. UX-001 tests productivity separately. |
| XI | [Boot](packages/capstones.md) | BOOT-002 transfers control to a second stage. BOOT-003 adds graphics. |

Phase numbers describe teaching progression. Only the dependency table gates engineering. A bootloader request can bypass the park branch. A park request does not require bare-metal work. Neither waits for a successful source-first migration. Until its decision gate passes, continue exporting from the structured model.

## Queue commands

Run these from the repository root with Node. The checker has no third-party dependencies and never changes the queue.

```sh
node docs/implementation/check.cjs
node docs/implementation/check.cjs BOOT-002
node docs/implementation/check.cjs PARK-001
node docs/implementation/check.cjs --test
```

The first command reports the next eligible package, outstanding active or review work and any blockers. Inspect those records first. An empty eligible list with unfinished packages means resolve or resume outstanding work. When a contract changes, amend the relevant plan, update its contract, revise affected cards and add a reproducer. Preserve older rationale.

## Reading a package

Interface lines give logical inputs and outputs, not established Briev syntax or required function names. Reuse an existing implementation when the contract matches. Document a deviation where it changes observable behavior. The listed files identify the starting scope. Each package includes its own tests and documentation even when those paths are implicit.

## Cutover policy

Keep the existing editor usable after every card. During model migration compare legacy and candidate paths on trusted fixtures. For longer programs, expose growth only after editor, simulator, download, source maps and persistence boundaries in use all consume the ordered model. Remove the compatibility path after parity. Never run two competing semantic engines indefinitely.

A proposal to change Briev belongs in [language gaps](LANGUAGE-GAPS.md). No known compiler defect is asserted by a future requirement. Start with local evidence.
