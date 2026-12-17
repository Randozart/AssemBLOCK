# Control flow and debugging

[program-model](../../architecture/program-model.md) · [execution-model](../../architecture/execution-model.md) · [source-generation](../../architecture/source-generation.md)

[Queue and state](../DEPENDENCIES.md) · [Required completion checks](../ACCEPTANCE.md) · [Record a handoff](../PROGRESS.md)

Paths are relative to the repository root. Add focused regression fixtures under tests/ or extend smoke.cjs. Every card inherits the shared acceptance rules. Keep proposed modules aligned with existing boundaries when earlier packages have established different paths.

## FLOW-001

**Labels and branches** · Phase II

- **Requires** UI-001
- **Files** `src/flow.bv`, `src/emit.bv`, `src/execution.bv`
- **Interface** resolveLabels(body) → label-to-boundary map. nextPC(state, instruction) → successor or halt
- **Deliver** Add label boundaries, comparisons, explicit conditional and unconditional transfers and bounded loop execution with source maps.
- **Pass** Count down to zero, test both successors and compare the emitted code on supported profiles.
- **Reject or recover** Missing targets and duplicate symbols fail before execution. An infinite loop yields a budget stop.

## FLOW-002

**Synchronized control-flow graph** · Phase II

- **Requires** FLOW-001
- **Files** `src/flow.bv`, `index.rbv`
- **Interface** buildGraph(body, labels) → blocks, typed edges and diagnostics
- **Deliver** Derive basic blocks, successors and reachability. Preserve selection when switching views and preview changes to fallthrough.
- **Pass** Edit a loop from the graph and reopen the same instruction in the listing.
- **Reject or recover** Reject a move that strands a label. A cycle cannot hang graph traversal.

## DBG-001

**Breakpoints and deterministic stepping** · Phase II

- **Requires** FLOW-001
- **Files** `src/debug.bv`, `src/execution.bv`
- **Interface** resume(session, breakpoints, limits) → ordered events and stop reason
- **Deliver** Add pause, cancel, source breakpoints and a bounded event stream keyed by ID and revision.
- **Pass** Pause on a repeated branch, step once, resume and stop at the next visit.
- **Reject or recover** A deleted breakpoint target becomes unresolved. Cancelled work cannot publish stale state.

## ACA-002

**Number guessing campaign** · Phase II

- **Requires** ACA-001 FLOW-002 DBG-001
- **Files** `src/academy.bv`, `lessons/guess/`
- **Interface** guessFixture(seed, guesses) → expected branch trace and terminal status
- **Deliver** Add a seeded guessing assignment with comparison and loop goals and a visible exit condition.
- **Pass** Replay low, high and exact guesses. Inspect the final branch and score the solution.
- **Reject or recover** A loop that never reaches success times out without losing the attempt.
