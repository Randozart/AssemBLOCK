---
schema: "codex-work-plan/v1"
created_at: "2026-12-20T20:27:24+01:00"
timezone: "Europe/Amsterdam"
status: "superseded"
baseline_commit: "ced5be94bc8e0ee832faf0e69a52b6aafe5d56e6"
supersedes: []
superseded_by: ["docs/plans/2026-12-20-221757-academy-one-editor.md"]
related: []
---

# academy-first-actions

## Purpose

Make the goal, the tool to act and its visible effect discoverable together.

## Approach and alternatives

Start with MOV, Double and Calculator on a shared guided workbench backed by real editor commands.

- No alternative selected yet; record any material tradeoff before implementation.

## Scope and documentation

Identify affected files, contracts and documentation before implementation.

## Verification

- Run make test including Chromium portrait, wrong operands, retry, saved progression and full editor access.

## Results and evidence

Record actual outcomes, affected contracts/docs, commits and evidence links as work completes.

## Change history

- 2026-12-20T20:27:24+01:00 — Plan created before implementation.

## Decision and curriculum

Related to 2026-12-20-190950-academy-assignment-blocks.md. At ced5be9 the
controls for Double and Calculator follow criteria, inputs, results and save.
A longer tutorial would still require hunting for the tool. Put one editable
operation next to its effect, name the action explicitly, explain mistakes from
the actual inputs and keep the full editor opt-in. Reject this layout if the
action is below the first 390 × 844 viewport or requires opening another panel.
Use index.rbv, smoke.cjs and README. Preserve IDs, scoring, undo and saves.
Never silently discard a longer program. Test against the real simulator.

This first pass addresses orientation in the first three jobs. Follow it with
separate playable discoveries before advancing the campaign. Start by loading
a register, overwriting it, targeting a second register, copying a changing
input, combining two different registers and finally discovering doubling.
Introduce register-copy only with real instruction support. Show values moving
between sources and destination, invite occasional predictions, offer a clue
before a demonstration and keep the explicit solution optional. Defer efficiency
stars until the player has used the operation. Later chapters cover arithmetic,
bytes and representation, limits and flags, bits and masks, decisions, control
flow, memory, stack, procedures and architecture differences toward booting.
Keep the same work area as controls expand. Observe a new player finding the
first action and explaining the result unaided before treating this as validated.

Final gates: make test, praetor validate --warn and verified-development evidence
under /tmp/ab-orientation-evidence. Browser tests are not learner research.

## Implementation notes

The guided ADD uses the same insert, replace, rewind and step paths as the editor.
The single-block replacement is labelled. It is unavailable for longer programs
or annotated blocks. Next buttons use existing unlock state. Portrait tests
exercise an incorrect pair, reruns, three word interpretations and the fallback.
Use the previous release toolchain (Briev 469c with its matching Playwright).
The default sibling checkout lacks node_modules. Logs go to /tmp/ab-orient-*.

The initial walkthrough caught Patch rejecting MOV → ADD. Replace retains the
instruction identity and undo history. Confirm the committed instruction before
describing execution. Run make test with the separately built fresh build target
(-o build), verify its hash is unchanged, and run evidence against the commit.

The compiled 8-bit unsigned walkthrough exposed sign extension in the raw
register. Format the quick register and calculation using the selected word
interpretation. Assert 255 before Run in addition to the resulting carry.

- 2026-12-20T22:17:57+01:00 — Superseded by [2026-12-20-221757-academy-one-editor.md](2026-12-20-221757-academy-one-editor.md). Original rationale retained.
