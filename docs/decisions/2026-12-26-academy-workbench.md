# Academy and Workbench share a machine and serve different purposes

**Product direction agreed 26 December 2026. Interface design remains open.**

This supersedes the [20 December decision](2026-12-20-academy-one-editor.md) only where it makes Academy a panel inside Developer or expects it to grow into the IDE. Workbench is the development environment called Developer in earlier documents.

## Why revisit this

The player reported a stronger foundation than Tabula but less enjoyment, unfamiliar tools and a disjointed interface. One concrete example survives alongside the gradual curriculum. The original route still offers Guess as assignment four, straight after Calculator. See the `nextGuess` control in [the interface](../../index.rbv) and its [browser test](../../smoke.cjs). A working navigation path says nothing about whether the player understands a conditional jump.

## Two independent paths

**Workbench is an assembly IDE.** A developer can start immediately, choose a target, author blocks or source, inspect registers and memory, debug execution and examine the code the compiler emits. Its design should support sustained work on real projects. Academy progress must never gate development tools.

**Academy is a game that teaches assembly from first principles.** Assume no programming experience. The player learns to predict what the processor reads, what it changes and which instruction runs next. Build from storage and operands through arithmetic, bits, control flow, memory and routines. Later, compare instruction sets and discover what portable `.bad` can express across machines and where a target needs special treatment.

Make a new tool useful, show its effect and give the player room to discover another use. For example, MOV can save a ticket price. Changing the price afterwards reveals whether the player understands a copy. Swapping two prices with a spare register then gives preservation a purpose. These are possible puzzles, not a fixed sequence.

An experienced learner can skip familiar material. A beginner should encounter Guess after practising comparisons, fall-through and jumps. A player can keep building sophisticated programs entirely within Academy. Opening Workbench is always a choice.

## What must transfer

- Use the same executable program representation, instruction semantics and execution engine. Given the same target, inputs and machine state, stepping the same block must yield the same result and next instruction.
- Preserve the gestures for placing, editing, reordering and undoing blocks on touch and desktop. Each interface can arrange its own controls and choose what to show.
- Let a learner open any Academy program in Workbench with reproducible inputs and dependencies. Experimenting there must preserve the original attempt and progress.
- Keep Academy itself consistent across subjects. Introducing memory or a debugger should build on the player's existing editing skills.

## How to evaluate the design

Watch a new player find a tool, predict its effect, recover from a mistake and reuse it in a different puzzle without a prescribed solution. Ask what made them want to try another puzzle or stop. Separately, check that a developer can open a project and inspect its execution without completing a lesson. Test the handoff by stepping the same saved program in both interfaces.

**Follow-up · 26 December 2026.** The [accepted Academy design](../academy-design.md) resolves the progression, rewards and initial screen direction left open below. The first playtest will evaluate the MOV chapter.

At the time of this decision, the next discussion concerned the first minutes of play, how tools are discovered and what makes experimentation enjoyable. The setting, rewards, screen layout and exact lesson order remained open. The [curriculum](../academy-curriculum.md) records the learning goals. The engineering queue does not determine the order a player sees.
