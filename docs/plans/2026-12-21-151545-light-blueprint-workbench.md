---
schema: "codex-work-plan/v1"
created_at: "2026-12-21T15:15:45+01:00"
timezone: "Europe/Amsterdam"
status: "active"
baseline_commit: "87f56a859b9dab305cccd64ff8f304ed648423be"
supersedes: []
superseded_by: []
related: ["docs/plans/2026-12-20-170836-academy-workbench-themes.md", "docs/plans/2026-12-21-121424-guess-guided-workbench.md", "docs/decisions/2026-12-20-academy-one-editor.md"]
---

# light-blueprint-workbench

## Purpose

Adopt a white workbench with a large blueprint editing field and a visible register strip.

## Approach and alternatives

Start with the Blueprint theme, then move registers above the canvas and expand the editing field. Prototype spatial control flow last.

- A full blue shell competes with the program. A freeform canvas from the start adds navigation and ordering questions before learners need branches.

## Scope and documentation

Shared Academy and Developer view, theme preference, register presentation and canvas interactions. Preserve the program, execution and project format contracts.

## Verification

- Compare the current and proposed Blueprint on MOV, Calculator and Guess at phone and desktop sizes. Exercise editing, keyboard and touch, motion preferences, register truthfulness, source parity and large projects before adoption.

## Visual direction

The white application frame carries navigation, assignments, execution controls
and tools. An accent marks actions and selection. Blue belongs primarily to the
editing field. Use a fine grid with wider divisions, occasional registration
marks and ruler ticks where they help with orientation. Keep those markings
quieter than the blocks, especially on a small screen.

[View the three concept mockups](assets/light-blueprint-concepts.png).

| Concept | What to adopt |
| --- | --- |
| Drafting Table | A warm accent, a broad canvas and a tidy vertical stack. Give blocks tactile edges, editable operands and a clear insertion point. Use this layout as the foundation. |
| Circuit Playground | A deeper blue field, lavender accent and separate labeled stacks connected by dashed jump arrows. Explore it in Developer when branches become useful. |
| Pocket Blueprint | A white frame, pale-blue drawing field and a brighter accent. Bring the searchable picker to the insertion point. Use its lighter palette and portrait layout in the first prototype. |

The initial candidate combines Pocket Blueprint’s lighter palette with Drafting
Table’s layout. Prototype one accent before tuning the others. Make the
playfulness come from feedback that explains what happened. Blocks snap into
place, the executed block highlights, and a taken jump can light up its arrow.
Keep the existing strong tutorial pulse and its device, Pulse and Steady
settings. Selection, execution and tutorial guidance each need a readable
nonanimated cue.

## Registers above the canvas

Place square tiles in a strip immediately above the editing field. Show the
register name and current value in each tile. Keep portable registers such as
`r0` and `r1` in stable positions. In Academy, show the registers the current
job uses. In Developer, provide an expanded bank for inspection.

- After Step, highlight the written register and briefly show the old and new
  values when available. A write of the same value still counts as a write.
  Run, Back and Reset must reflect the displayed execution state.
- When a target track is enabled, show its native aliases on the corresponding
  portable tiles when that profile defines a mapping. An AArch64 view can show
  `r0 / x0`. Use the existing profile metadata and keep labels attributable
  to their target when AArch64 and RV64 are both visible.
- Group additional registers by architecture. Examples are AArch64 `SP`,
  `X30 (LR)` and `NZCV`, and RV64 `sp` and `ra`. Display live values only
  for state the simulator actually models. Label metadata-only registers as
  such and keep target previews distinguishable from observed machine state.
- On a phone, keep the relevant portable tiles visible above the canvas and
  put extra banks behind a labeled disclosure. Allow wrapping or internal
  horizontal scrolling when values grow wide. Keep Run and Step within reach.

## Compose from registers

Treat the register strip as a second entry point to the existing block
composer. In Developer, dragging a tile onto another tile opens an
instruction menu with the source and destination filled in. Offer the same
gesture through a tap or keyboard route that selects source and destination.
Show operations that accept those operands under the current instruction set
and profile. Use the existing operand validator for read-only registers,
width, architecture requirements and alias overlap.

For example, dragging `r1` onto `r0` could offer copying `r1` into `r0`,
adding `r1` to `r0`, or subtracting `r1` from `r0`. Only surface copy
when the profile has a modeled register-to-register form. The preview spells out
which value is read first for operations such as subtraction. Operations
requiring more operands or a jump label open their remaining composer
fields. A tap or drop opens a draft. Apply inserts one block at the chosen
seam through the usual undoable edit command.

Editing a register’s displayed value uses two explicit actions.

- **Set test value** changes the current Developer experiment or starting
  input. Mark it as a manual change in the trace and define Back and Reset
  behavior before enabling edits mid-run. Academy grading still starts each
  official fixture from its defined inputs. A sandbox value earns no credit.
- **Insert instruction** uses the requested result to suggest available
  instructions. Offer a literal MOV when it fits. If current inputs make
  an operation such as ADD produce the requested result, show the expression
  and say it matches the current input. Let the player choose before
  insertion. The same result can come from several instructions that behave
  differently on other inputs or change flags.

Prototype register-to-register composition first because its intent is
explicit and it can reuse the existing composer. Add value-based suggestions
after the tap and keyboard paths work. In Academy, introduce each shortcut
only when the lesson needs it and filter suggestions to the unlocked
instruction set. Keep instruction selection and scoring unchanged by
temporary register edits.

## Adoption sequence

1. **Light Blueprint theme.** Revise the existing Blueprint option as an
   opt-in preview. Reuse its saved theme identity so existing Blueprint users
   land on the revised theme. Apply the white frame and canvas colors through
   the existing theme variables in `index.rbv`, including the block picker,
   focus rings and result states. Check Academy and Developer before moving
   controls. Field Manual remains the default during the trial.
2. **Register strip.** Present the current register rows, profile aliases and
   last-write feedback above the program. Start with the two live registers
   and existing profile data. Extend inspection as modeled state becomes
   available. Check target-track toggles, multiple targets, fixture changes
   and reloads. Preserve the existing richer inspector for details.
3. **Canvas-first editing.** Let the program fill the available workspace.
   Keep the ordered track, existing insertion seams and searchable composer.
   Make zoom and fit actions discoverable and evaluate canvas-only pan and
   zoom while the assignment, register strip and execution controls stay in
   place. On phones, establish vertical scrolling, tap editing and insertion
   before adding canvas gestures. Keep the existing browser zoom accessible.
4. **Spatial control flow.** Prototype Circuit Playground as a Developer view
   derived from the existing control-flow graph and stable block IDs. Use
   position for reading and arranging the view. Program order and jump
   targets still come from the document. Show taken and fall-through paths
   clearly with labels. Trial it in Developer before considering it as a
   Guess teaching view. Decide whether to save layout locally after testing
   whether players benefit from rearranging stacks.
5. **Compare and decide.** Review the light theme in MOV, Calculator, Guess
   and a longer Developer program. Compare discoverability, legibility and
   how much of the program stays in view with and without tools open. Decide
   after the trial whether Blueprint should stay selectable or become a
   broader visual direction.

6. **Register-driven composition.** Add paired-register drafts, then
   evaluate literal edits and input-dependent suggestions in Developer.
   Test noncommutative operations, register aliasing and read-only operands,
   cancellation, one-step undo and unchanged grading on official fixtures.

## Implementation and acceptance

Author interface behavior in RBV and reuse the shared editor commands, bounded
window, simulator and target adapters. Theme and viewport preferences belong
with existing local preferences. Source, stable IDs, undo history, attempts and
project exchange use the current contracts.

- On 320 and 390 px portrait screens and at desktop width, locate the next
  Academy action, add and edit a block, Step and identify its effect without
  chasing controls across panels. Check keyboard focus, touch, reduced motion,
  text contrast and overflow with all themes.
- Enable AArch64 and RV64 individually and together. Check alias accuracy,
  visible clear labels and truthful extra bank values. Run MOV, ADD, a
  same-value write, Back and Reset. Compare tile values with the existing
  execution and register views.
- In the canvas, insert before a block, append, reorder, undo, redo, pan, zoom
  and fit. Verify dismissing the picker or inspector preserves the selected
  block. Exercise a 512-instruction program with the bounded editor window.
- Load the same project in the track and spatial views. Compare emitted
  `.bad`, target overrides, branch destinations, grading and replay before
  and after view changes. Confirm layout changes alone leave the output bytes
  unchanged.
- Compare screenshots and task completion against baseline `87f56a8`. If
  the new layout hides the next action, makes writes harder to identify or
  makes the long program slower to navigate, revise the design before any
  wider adoption. Run `make format-check`, `make test` and the existing
  Chromium and QEMU checks for implementation. Record evidence with each leg.

## Status

The first implementation leg covers the opt-in Blueprint palette, ordered
blueprint field and register tiles. Canvas gestures, spatial graph layout and
register-driven composition are planned follow-ups.

## Change history

- 2026-12-21T15:15:45+01:00 — Plan created before implementation.

- 2026-12-21T15:17:38+01:00 — Implementation baseline 18483d7. First leg delivers the light Blueprint palette, larger ordered program field, live register tiles and architecture metadata. Reuse workspace zoom and the existing Graph view while spatial editing remains a separate follow-up. Verify selectors, contrast, viewport and native outputs with make test and collect evidence under /tmp/ab-light-blueprint.

- 2026-12-21T15:25:29+01:00 — Added register-composition design at user request. The first leg uses the existing profile mappings for labels, reference-only additional registers and last-write markers. The desktop visual review found canvas shrinkage with debugger history open, so the Blueprint field now has a reserved height. Native, browser and evidence logs are under /tmp/ab-light-blueprint.
