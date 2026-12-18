---
schema: "codex-work-plan/v1"
created_at: "2026-12-18T18:53:16+01:00"
timezone: "Europe/Amsterdam"
status: "completed"
baseline_commit: "9f12a6da844a0652ce3a4bdc1fede2c874d8e383"
supersedes: []
superseded_by: []
related: ["docs/plans/2026-12-17-111426-assemblock-academy-and-developer-environment.md", "docs/plans/2026-12-18-173849-flow-001-labels-branches.md"]
---

# flow-002-control-flow-graph

## Purpose

Implement FLOW-002: derive a cycle-safe basic-block graph with typed edges,
successors and reachability from the ordered `Document`, expose it in the
Developer workspace, preserve the selected instruction across listing and graph
views, and let a learner edit a loop from the graph while previewing the
fallthrough change before accepting it.

## Baseline and scope

Baseline is clean `main` at `9f12a6da844a0652ce3a4bdc1fede2c874d8e383`
(FLOW-001 complete). The shared flow model already provides stable labels,
`resolveLabels`, branch validation and `nextPC`; the Developer UI currently
renders only the linear listing and has no control-flow palette entry. This
package adds graph derivation and editing to `src/flow.bv` and `index.rbv`,
with focused tests in `tests/flow.bv` and browser coverage in `smoke.cjs`.
Existing labels, branch encodings, v1 project bytes and the 512-instruction
editor budget must not regress.

## Design

- `buildGraph(body, labels) -> FlowGraph` creates sorted basic-block boundaries
  from the entry boundary, every label marker and every boundary after a branch
  terminator. `GraphBlock` retains a stable ID (the first instruction ID),
  start/end boundaries, instruction IDs, optional label identity/name and
  optional terminator ID. `GraphEdge` carries from/to block IDs and indexes,
  typed kind (`taken`, `fallthrough`, `jump`, `halt`, `unresolved`),
  instruction ID and target label ID. Diagnostics are attached to missing
  targets or invalid graph input.
- Reachability is computed iteratively with a bounded fixed-point pass and
  visited block identities, never by recursive graph expansion. Self-loops and
  multi-block cycles therefore terminate and mark every reachable block.
- `moveBlockInstructions(body, blockId, beforeBlockId)` translates a graph
  block move into an ordered instruction list suitable for the existing
  `Restore` command (so undo/redo remain shared). It rejects moves whose anchor
  is an interior instruction rather than a block boundary with
  `stranded-label`, rejects missing blocks/anchors, and re-validates the
  candidate before returning instructions. The UI previews a `Restore`
  candidate through the shared edit boundary and computes the moved block's
  fallthrough before and after without committing it.
- The Developer canvas gets a Listing/Graph view switch. Graph rows are stable
  block projections with lines, reachable state, label and typed successor text.
  Selecting a graph block selects its focus instruction (the terminator when
  present, otherwise the block start) in shared `selectedId`; switching back to
  listing reopens that same instruction and preserves the selection.
- A thin Control-flow library section supplies `LABEL`, `JMP` and the portable
  conditional family using the existing A/B selects plus explicit Label and
  Target name fields. Branches resolve names to stable label IDs before the
  ordered command boundary; missing label names are rejected with a visible
  notice. The panel remains compact and scrolls with the existing library on
  portrait screens.
- Graph move controls preview fallthrough changes in a banner before
  acceptance. Moving a block is committed only through the existing ordered
  edit command/history/autosave path, so execution state resets and undo/redo
  stay consistent. A pending preview is cancelled on selection/view changes or
  any unrelated edit.

## Alternatives and tradeoffs

- **Recursive DFS over the graph** — rejected because loops are a first-class
  use case and unbounded recursion would make cycle safety depend on depth.
  A bounded iterative reachability pass is straightforward and deterministic.
- **A second graph-only edit model** — rejected: graph edits must preserve
  undo, autosave, validation and execution invalidation. Translating a whole
  block move into an ordered `Restore` command reuses all of those contracts.
- **Editing individual instructions from a graph node** — rejected for
  FLOW-002 because moving an interior instruction would split a labeled block.
  The move boundary is the whole basic block; interior anchors fail with
  `stranded-label`.
- **Allow branch creation only through project JSON** — rejected: the graph is
  only useful as a learning workspace if a learner can create a label and a
  loop from the visible library. A small name-driven control palette is enough
  for this package; richer label pickers and architecture tracks can follow.
- **Re-render the listing behind a graph overlay** — rejected: the existing
  listing and graph share the same `selectedId`, so a single visible view switch
  keeps identity and avoids competing DOM state.

## Affected contracts and documentation

- `docs/architecture/program-model.md` — graph derivation, typed edges,
  reachability and block-move translation.
- `docs/architecture/execution-model.md` — graph is a projection of the same
  execution semantics; branch/fallthrough changes invalidate traces.
- `README.md` — Developer graph workflow, preview/apply, control palette and
  how to inspect the loop in both views.
- `docs/plans/2026-12-18-173849-flow-001-labels-branches.md` — linked prior
  decision only; no retroactive rewrite.
- `docs/implementation/PROGRESS.md`, `DEPENDENCIES.md` — claim, checks and
  final state transition.

## Verification and falsifiers

- Add focused tests in `tests/flow.bv` for: basic-block boundaries; typed
  jump/taken/fallthrough/halt edges; self-loop and multi-block cycle
  reachability without hanging; unreachable-block reporting; missing-target
  graph diagnostics; whole-block move order; undo-compatible candidate
  instructions; and `stranded-label` rejection for an interior anchor.
- Browser smoke: build the countdown loop from the control palette, switch to
  Graph, verify blocks and successors, select the loop block, preview a block
  move and confirm the fallthrough banner changes, apply it, switch back to
  Listing and verify the same terminator instruction remains selected.
- Run `make test` (77+ Briev tests, legacy fixtures, QEMU target checks,
  existing 512-instruction/autosave and portrait checks), `node --check
  smoke.cjs`, queue self-tests, `git diff --check` and Praetor validation.
- Falsifiers: a graph traversal that hangs on a self-loop; a graph move that
  splits a label from its block; a graph selection lost on view switch; a
  fallthrough preview that disagrees with the committed source; or a graph
  edit that bypasses command validation/undo would fail this package.

## Results and evidence

- `src/flow.bv` now exposes `GraphBlock`, `GraphEdge`, `FlowGraph`,
  `buildGraph`, `blockDisplay`, `graphSuccessorText`,
  `fallthroughDescription`, `blockIndexContaining` and
  `moveBlockInstructions`. Boundaries cover entry, labels and post-terminator
  instructions; successors are typed `jump`, `taken`, `fallthrough`, `halt`
  or `unresolved`; reachability is a bounded indexed fixed point.
- `tests/flow.bv` now has 11 passing tests (three graph/move tests added),
  including self-loop and multi-block cycle reachability, unreachable blocks,
  missing targets, whole-block order, interior-anchor `stranded-label`
  rejection and terminal conditional fallthrough (`halt`).
- `index.rbv` adds the Developer **Listing / Graph** switch, bounded graph
  rows with visible label/range/lines/reachability/typed successors, the
  Control flow library (`LABEL`, `JMP`, `JZ`–`JHS`) with validated label and
  target fields, and graph move preview/apply/cancel. Preview builds a
  candidate `Restore` through the shared edit boundary; apply commits it
  through `commit_change`, preserving undo/autosave and resetting execution.
  Selection remains `selectedId`; graph blocks focus their terminator and
  switching back to Listing reopens that instruction.
- Browser smoke (`smoke.cjs`) builds the countdown loop, rejects a missing
  target, verifies three blocks with stable IDs/types/reachability and the
  self-loop, previews `block 7 → halt`, cancels and re-previews, applies,
  asserts exact moved source and two blocks, returns to Listing with the same
  terminator ID selected, checks undo and 320/390/768 portrait geometry.
- Affected contracts/docs updated: `docs/architecture/program-model.md`,
  `docs/architecture/execution-model.md`, `README.md`, this plan and the
  queue/handoff records. Private logs remain outside the checkout.
- Checks: `make build`; 80/80 Briev tests across 12 suites (flow 11/11);
  unmodified Chromium smoke including FLOW-002 and 20 legacy fixtures with 38
  QEMU target runs; five-instruction and countdown AArch64/RV64 target checks;
  `node docs/implementation/check.cjs --test`; `node --check smoke.cjs`;
  `git diff --check`; `praetor validate --warn`. The shared host reached load
  averages above 100 during iteration, causing transient action/QEMU timeouts;
  a temporary timeout-only copy passed all assertions under that load and the
  unmodified suite passed once load dropped. Briev release binary SHA-256
  `07b33918669cd9cc18e9b74ebcb9c679d304984eb4d9069420547426608d84c9`; the
  sibling checkout remains externally dirty and was not modified.

## Change history

- 2026-12-18T18:53:16+01:00 — Plan created before implementation.
- 2026-12-18T19:39:32+01:00 — Implemented FLOW-002 graph derivation, typed
  successors, bounded reachability, whole-block move preview/apply, Developer
  graph UI, control-flow palette, documentation and browser/unit coverage.
