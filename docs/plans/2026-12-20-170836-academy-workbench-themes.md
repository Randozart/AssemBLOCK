---
schema: "codex-work-plan/v1"
created_at: "2026-12-20T17:08:36+01:00"
timezone: "Europe/Amsterdam"
status: "planned"
baseline_commit: "d3aa19420b99f634ba55efacc05c66466658e141"
supersedes: []
superseded_by: []
related: ["docs/plans/2026-12-17-112916-workbench-ui.md"]
---

# Academy workbench and visual themes

## Purpose

The player reported that the current AssemBLOCK interface makes the next
action hard to find. Academy should let a new player open a job, take one
meaningful action, and see what it did without scrolling or asking where to
click. Field Manual is the chosen starting direction. Blueprint and Digital
Field Manual are design explorations.

## Shared workbench

Academy and Developer share the block editor, program and execution state.
Their layouts give priority to different tasks.

- **Academy, portrait.** Put the assignment, program, active registers and
  main execution control in the first viewport. Place the campaign map behind
  **Jobs** and saved work behind **Attempts**. Introduce controls when the
  assignment gives players a reason to use them.
- **MOV, first visit.** Show “Put 6 in `r0`. Leave `r1` alone.” and the
  current register values. Start with an empty program and a visible
  **Add MOV** action. The player chooses the literal and destination in the
  block. Render the explanation from those operands, such as “Copy 6 into
  `r0`.” After **Step**, show the result by the block and the register,
  for example `r0: 0 → 6`. Keep `r1` visible so the player can check that it
  stayed the same. Bring in other fixtures and star criteria as the job
  progresses.
- **Crowds.** Put the route, breakpoint status and watched position together.
  A blocked route should make the pause and unchanged byte legible. After
  a repair, the position write should be easy to spot before the player
  checks boarding and replay.
- **Developer, desktop.** Put the searchable instruction library on the left,
  the program in the center, and selected operands and live machine state on
  the right. Open source, trace and profiling on demand in a bottom pane.
- **Developer, portrait.** Keep the program in view and open the instruction
  library or inspector as a sheet. Architecture tracks appear when the
  player adds them.

Where an effect is animated, retain a readable text or register value and
honor reduced-motion preferences. Color and animation can reinforce the
effect.

## Theme directions

| Theme | Visual language | What to try |
|---|---|---|
| **Field Manual** | Warm ivory, near-black ink, brick-red accents, editorial headings and sparse technical rules. | A short assignment that reads like a sentence, a tactile MOV block with clear operand controls, and a register readout directly below. Start Academy here. |
| **Blueprint** | Deep ink blue, fine cyan rules, labeled connections, and a grid inside the program area. | After **Step**, connect the executed block to the register it changed. Check whether the player can follow that connection when several blocks and registers are visible. |
| **Digital Field Manual** | Editorial typography and margin notes on matte surfaces, with restrained color for machine state. | Show `0 → 6` briefly on the changed register, then settle on `6`. Explore how the identity carries into denser Developer views. |

The initial comparison board also records Signal Bench and Circuit Garden.
Signal Bench used an orange Step control and a mint trace to show cause and
effect. Circuit Garden explored a plum workbench, lavender blocks and mint
feedback. Blueprint and Digital Field Manual were proposed after that board.
The mockups show the workbench after adding MOV and stepping it.

[View the original concept board](assets/academy-workbench-concepts.png)

## Comparison and acceptance

Prototype Field Manual first. Explore Blueprint and Digital Field Manual
using the same jobs and controls, so differences in placement and feedback
can be evaluated without changing the instructions or simulation rules.

1. Give a new player the MOV job on a portrait screen without explaining the
   controls. Observe whether they can find **Add MOV**, choose the operands,
   step the program, and explain what happened to both registers.
2. Run Crowds with the same theme. Observe whether the player can locate the
   breakpoint, connect it to the blocked guest, and find the watched write
   after a repair.
3. Check portrait and desktop layouts, keyboard and touch, visible focus,
   reduced motion, and overflow. In Developer, verify that opening or
   dismissing a tool preserves the program and selected block.
4. Record where players hesitate, scroll, or mistake decorative elements for
   controls. If a direction makes the first action or the effect harder to
   find, revisit its hierarchy before adding visual detail.

These are design proposals. The chosen starting theme has user approval.
Usability comparisons and implementation checks will follow a working
prototype.

## Change history

- 2026-12-20T17:08:36+01:00 — Recorded the preferred Field Manual direction,
  both proposed variants, and the original concept board.
