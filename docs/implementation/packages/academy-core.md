# Academy · core

Apply the [shared delivery contract](../ACADEMY.md) and [acceptance gates](../ACCEPTANCE.md) to every card. Files are starting points. Include the shared view and matching tests where applicable.

## LEARN-001

**Separate identity from display order** · Phase I

- **Requires** ACA-001
- **Files** `src/academy.bv`
- **Interface** versioned job key + chapter order → descriptor or diagnostic
- **Deliver** Inventory all 11 legacy routes, picker gates, practice state and index checks. Introduce stable lookups for chapters, skills, capabilities and jobs. Keep old order visible until pilot.
- **Pass** Round-trip all original IDs and versions. Insert a synthetic job before Guess and reorder chapters without changing any saved selection or evaluator.
- **Reject or recover** Reject duplicate IDs, missing skills, cycles and unknown versions without falling back to MOV.

## LEARN-002

**Protect attempts across curriculum upgrades** · Phase I

- **Requires** LEARN-001 SAVE-002
- **Files** `src/academy.bv`, `src/storage.bv`, `src/project.bv`
- **Interface** stored key + payload → replayable attempt or recovery
- **Deliver** Separate legacy lab payloads from Document attempts. Add non-destructive reads, independent drafts and best evidence. Keep original keys readable.
- **Pass** Seed all eleven legacy routes, eight seats, changed order and an interrupted upgrade. Reopen, fork and rescore after two reloads.
- **Reject or recover** Quota, corrupt, future-version or mismatched content must leave the last readable attempt and original bytes intact.

## LEARN-003

**Grade observable effects** · Phase I

- **Requires** LEARN-001
- **Files** `src/academy.bv`, `src/execution.bv`, `src/trace.bv`
- **Interface** job + snapshot + inputs → per-case observations, criteria, first failure
- **Deliver** Build a deterministic harness using independent expected effects. Check stop reason, preservation and outputs before optional cost goals. Bind each result to revision and fixture version.
- **Pass** Two distinct valid sums pass. Constant answer, clobber, empty program on nontrivial inputs and exhausted budget fail for the right reason.
- **Reject or recover** Discard stale results after edit or navigation. Never turn unsupported execution into a learner failure.

## LEARN-004

**Make the next gesture discoverable** · Phase I

- **Requires** LEARN-001 UI-001
- **Files** `src/editor.bv`, `src/edits.bv`, `src/instructions.bv`
- **Interface** job capabilities + editor selection → available block forms and one cue
- **Deliver** Use the real picker, inline operand edits and undo. Surface motion control on the cue itself. Default to Pulse; explicit Follow device respects the device preference. Keep a text cue and outline in steady mode.
- **Pass** With manual closed find Add, choose, edit, cancel, reopen and run by touch and keyboard. Show pulse by default, no movement for explicit Follow device under reduced motion, and a steady outline in Steady mode.
- **Reject or recover** No cue over an unavailable control, hidden action, operand answer or stuck focus after cancellation.

## LEARN-005

**Connect the machine to Run** · Phase I

- **Requires** LEARN-002 LEARN-003 LEARN-004
- **Files** `src/academy.bv`, `src/execution.bv`, `src/editor.bv`
- **Interface** gesture + revision → step delta or graded run and save status
- **Deliver** Show reads before writes, next block and first mismatching case. Save automatically after Run. Keep Step observational. Reset inputs separately from edits.
- **Pass** Fail, inspect, repair, rerun and reload a two-case count. Check aliased operands and undo after success.
- **Reject or recover** A failed save offers retry or export. A later bad attempt cannot destroy the best solution or inherit its score.

## LEARN-006

**Open entry and demonstrated mastery** · Phase I

- **Requires** LEARN-005
- **Files** `src/academy.bv`, `src/storage.bv`
- **Interface** skill evidence + chosen goal → start, placement or targeted return
- **Deliver** Implement chapter map with immediate entry, optional challenge, resume and return to bookmarked work. Separate navigation from mastery and star totals.
- **Pass** Skip directly to a challenge, miss one boundary, practise it, return with original work, pass and reopen. Preserve historical access.
- **Reject or recover** Entering Developer, skipping, importing claimed stars or completing unrelated practice grants no mastery.

## START-001

**MOV writes and copies** · Phase I

- **Requires** LEARN-006
- **Files** `src/academy.bv`, `src/instructions.bv`, `src/edits.bv`
- **Interface** opening jobs 1–4 → two-register traces
- **Deliver** Expose mov.imm and mov.reg as distinct source choices on MOV. Teach replacement, independent registers, copying and later source mutation.
- **Pass** Change prices between runs including zero and unequal sentinels. Both source and receipt end as specified.
- **Reject or recover** Catch hard-coded copies and reversed operands. No ADD, width flags, stack terminology or preselected answer.

## START-002

**Count, reset, combine and double** · Phase I

- **Requires** START-001
- **Files** `src/academy.bv`, `src/execution.bv`
- **Interface** opening jobs 5–8 → general arithmetic
- **Deliver** Ship the broken counter, deliberate reset, two queues and doubling. Keep ADD operands editable including repeated reads. Integrate the prior double mission via versioned routing.
- **Pass** Run the counter contract in the handbook and multiple queue permutations. Reopen an old Double solution.
- **Reject or recover** Reject fixed totals and changed preserved inputs. Do not prescribe an opcode sequence.

## START-003

**Subtraction, scratch space and swap** · Phase I

- **Requires** START-002 REG-001
- **Files** `src/academy.bv`, `src/profiles.bv`, `src/program.bv`, `src/emit.bv`
- **Interface** opening jobs 9–11 → preserved price and swapped values
- **Deliver** Expose a third scratch register end to end including picker, trace, serialization and target mapping. Split register work into a predecessor if necessary. Teach ordered subtraction before the swap.
- **Pass** Test exact payment, surplus, equal and unequal swap inputs. Save and reload a three-register solution and compare emitted effects.
- **Reject or recover** Reject lost originals and out-of-bank operands. Never alias missing r2 to r0.

## START-004

**Opening pilot and cutover** · Phase I

- **Requires** START-003
- **Files** `src/academy.bv`, `src/editor.bv`
- **Interface** fresh or returning session → working first chapter
- **Deliver** Run the uncoached pilot protocol, revise observed traps and switch default start only after parity. Keep archived routes accessible.
- **Pass** Document independent counter repair, a changed-context preservation task, experienced entry and a returning v1 learner on phone and desktop.
- **Reject or recover** Record missing participant evidence as pending. If a cue supplies the answer or blocks discovery, repair and repeat the affected task.
