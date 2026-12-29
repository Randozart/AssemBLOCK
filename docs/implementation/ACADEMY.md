# Academy delivery handbook

**29 December 2026 · Proposed revision.** Read the [review of Chapters 1–17](../academy-programming-review.md) before planning Chapter 18. It covers independent programming, cumulative tools, grading and the proposed replacement for the first five flow chapters. The current assignments remain playable.

[Curriculum](../academy-curriculum.md) · [Queue](DEPENDENCIES.md) · [Agent workflow](../AGENT_GUIDE.md) · [Acceptance](ACCEPTANCE.md) · [Decision history](../plans/2026-12-21-202858-academy-delivery.md)

**26 December 2026 · Teaching priority.** Use the [accepted Academy design](../academy-design.md) for the learner journey. Build and playtest the thirteen-puzzle MOV chapter before expanding the beginner route. Earlier package sequences below describe engineering dependencies and reusable work. Start the new campaign in a fresh save namespace and retain dedicated Workbench access.

[Academy and Workbench](../decisions/2026-12-26-academy-workbench.md) share executable programs and block interactions. Design Academy for learning through play. References to the real editor below require those shared behaviours while leaving the Academy layout independent.


The goal is independent programming. A learner should be able to predict the next instruction, change a program to produce a requested effect and explain a counterexample. Build small, usable steps in the real editor. Engine packages certify capabilities. The cards here certify the journey from an empty track to independently authored work.

## Start a DeepSeek session

Copy this brief into a fresh checkout.

> Read docs/AGENT_GUIDE.md, docs/implementation/ACADEMY.md and the relevant section of docs/academy-curriculum.md. Run node docs/implementation/check.cjs CORELAB-001 and inspect PROGRESS.md. Resume your own active card or claim the next eligible card for this goal. Start with LEARN-001 on the original baseline. Implement one card with tests, a dated plan and a handoff. Preserve old attempts and Developer behavior. Respect the shared acceptance gates. If blocked, record the exact missing capability and continue only on independent eligible work. Report the commit, test evidence, unverified claims and next eligible card. Keep delivery local unless separately authorized.

Use the same brief with a different goal below. A goal includes its ancestors. Always rerun the checker. A prior answer can go stale.

| Goal | Scope and exit |
|---|---|
| [LEARN-006](packages/academy-core.md#learn-006) | Identity, storage, grading, cues, replay, direct access and placement. |
| [START-004](packages/academy-core.md#start-004) | Eleven opening assignments through scratch registers. Human pilot before default cutover. |
| [CHIP-001](packages/academy-machine.md#chip-001) | Exact arithmetic, bits, widths and the visible processor. |
| [PATH-004](packages/academy-machine.md#path-004) | Control flow, booth, Guess, loops and interactive input. |
| [ISAED-002](packages/academy-machine.md#isaed-002) | Read real output and explain portability across two targets. |
| [DATA-004](packages/academy-systems.md#data-004) and [FUNC-003](packages/academy-systems.md#func-003) | After Inventory, algorithms and routines can progress independently. |
| [CORELAB-001](packages/academy-systems.md#corelab-001) | Reunite with collections and devices in the timed gate project. |
| [PLAY-008](packages/academy-park.md#play-008) | Independent park route. Includes existing performance and packaging obligations. |
| [METAL-004](packages/academy-boot.md#metal-004) | Independent boot route. METAL-005 adds optional display work. |
| [EXTRA-001 onward](packages/academy-electives.md) | Select individual electives by ID. They never gate either graduation. |
| [GRAD-001](packages/academy-release.md#grad-001) | Combined product audit after both routes and UX-001. No new learner prerequisite. |

### First change, precisely

At 5f05ed1 inspect `assignmentAt`, reverse lookups, `fixtureAt`, `evaluateAttempt` and constants in [academy.bv](../../src/academy.bv). In [index.rbv](../../index.rbv) search for `academyIndex`, `practiceStep`, `academyBlockAvailable`, `academyAttemptKey`, `academySelectedKey`, `academyLabScore` and stage-specific transaction guards. Trace the entrance, Run, reload, next and return paths in [smoke.cjs](../../smoke.cjs).

1. Add a table-driven baseline in [tests/academy.bv](../../tests/academy.bv) for original order, IDs, version and evaluator routing. Include a reordered test catalogue. Capture an example where treating a display ordinal as legacy identity selects the wrong job.
2. Introduce stable ID/version resolution with an explicit legacy adapter. Existing fixed-index guards may use a resolved legacy slot during transition. A new job never borrows a legacy slot. Unknown versions produce a recoverable diagnostic.
3. Prove a reordered catalogue preserves selection, fixture dispatch and attempt keys. Verify unchanged production order. Stop before changing grading, visible assignments or storage. Hand off remaining index consumers by symbol to LEARN-002 and LEARN-004.

## Shared contracts

These are logical records. Use existing Briev types where they fit. Keep pure logic in .bv, rendering and interactions in index.rbv, emitted assembly in .bad. No handwritten JavaScript application behavior. Update the Makefile dependency list and normal test target for new modules. Prefer exhaustive match for tagged alternatives and named effects over repeated stage comparisons.

| Record | Required data and invariants |
|---|---|
| Chapter | Stable ID, ordered job keys, assumed skills, optional placement key, review links, route. Ordering is display metadata. Prerequisites describe teaching order. |
| Job | Stable ID, semantic version, goal, role (guided, repair, independent or placement), skill IDs, starting project or seed, exposed forms, instruments, hints, input domain, budgets, observable contract and named criteria. Never serialize a solution inside hints. |
| Case | Stable ID, deterministic inputs including sentinels, initial memory and events where needed, expected stop, allowed writes, required final values and optional cost model. Public constraints cover all scored inputs. |
| Observation | Revision, job key, case, logical instruction ID, reads, changes, successor and reason, stop reason, source span if known. Use existing execution and history data. Do not infer a read from a changed value. |
| Result | Per-case expected and actual effects, first failed obligation, replay cursor, separate mastery and optional star criteria, save outcome. Infrastructure errors carry no failing grade. |
| Attempt | Local job key and revision, versioned project snapshot or legacy payload, reproducible input references, evidence required for replay. Keep draft, best and return location distinct. Persist through existing storage boundaries. |
| Evidence | Skill and challenge version, reconstructable passing attempt and authorship of assessed components. Derive credit from replay. If an engine changes, retain the prior record and mark incompatible evidence for review. |

**State transitions.** Open or resume → edit → Step or Run → inspect → edit or continue. Editing invalidates current results, pending callbacks and stale traces. Step advances one logical operation. Run scores a fresh execution of the current revision from each case's initial state. Stop at published limits. Save once per completed run, never duplicated by rerender. Reset restores inputs only. Returning from a suggested repair restores the original unsolved draft. A reference trace is never a submitted attempt.

**Navigation.** Chapter cards open directly in the editor. Show Continue, start a chapter and try its challenge. An experienced learner can enter any delivered chapter and receive the tools needed there. Passing placement demonstrates only declared skills. Skipped practice remains unearned. Retain the historical two-star rule only for replaying the old campaign if needed. New progress recommends the next task after correctness. Award one star for the contract and up to two independently stated improvements where meaningful. Explain the cost unit before scoring. Never penalize hints, retries or elapsed time.

## Worked job for START-002

Proposed key `gate.arrival@1`. The trigger is the fifth opening task. Supply a broken MOV writing one into r0. Goal shown to the player — “r0 counts visitors already inside. r1 holds today's arrivals. Update the number inside. Keep r1 unchanged.” Explain that ADD reads two registers before it writes. Do not fill the operands. Start with one arrival, then visibly vary both inputs. Use exact sums with starting values 0–30 and arrivals 1–9. No memory writes. Normal termination under the declared budget.

| Before r0, r1 | After r0, r1 | What it distinguishes |
|---|---|---|
| 7, 1 | 8, 1 | Replacement with 1 |
| 0, 3 | 3, 3 | Constant increment |
| 19, 4 | 23, 4 | Reusing an earlier answer |
| 30, 9 | 39, 9 | Upper domain boundary |
| 4, 4 | 8, 4 | Coincidental doubling, checked alongside unequal cases |

Run all 279 pairs in model tests against an independent sum. Use bounded representative cases in the browser. Both operand orders work. Correct output with r1 overwritten fails preservation. First mismatch example — “7 were inside and 1 arrived. Expected 8 in r0. Found 1. This block replaced 7.” Show the block only when identified by replay. Hints first ask which old value vanished, then which operation reads two inputs, then show an unrelated worked sum. The next reset job makes replacement useful again. The transfer task then removes the broken starter and changes context to joining queues.

## Worked jobs for START-003

The next three opening routes keep the same real editor and add the third logical register without aliasing it to r0.

- `gate.change@1` gives r0 as payment and r1 as ticket price, asks for `r0 - r1` in r0, and preserves r1. Fixtures include exact payment, one-credit change, surplus, free ticket and one unequal pair. Reversing the subtraction order fails on a surplus input.
- `start-r2-backup@1` starts with an old price in r0 and asks the learner to copy it into r2 before replacing r0 with 9. The r2 target is required, not an optional bystander; overwriting r0 first loses the backup.
- `start-swap@1` swaps changing r0 and r1 values through r2. Equal and unequal fixtures prove the output contract while r2 is a scratch register; r2 retaining one original value earns the optional preservation star, and three instructions is the compact budget.

The picker, live register strip, trace, project serialization and source emission all expose r2. Portable output uses `r2`, AArch64 lowers it to `x2` and RV64 to `a2`. Definition parameter placeholders use the explicit 10–12 sentinel range so a concrete r2 operand can never be mistaken for parameter zero.

## Worked jobs for BITS-001

Three further opening routes introduce exact arithmetic without turning the workshop into a calculator dump.

- `workshop.price@1` multiplies a changing rider count (0–12) by a ticket price (0–9), preserves r1 and checks the largest declared product 108 plus a free price and zero riders.
- `workshop.cars@1` divides riders by a positive 3- or 4-seat capacity, keeping only complete cars in r0 and the capacity in r1. Zero riders and exact multiples are included; no fixture divides by zero.
- `workshop.leftovers@1` writes the remainder to r2 so both inputs survive. Exact multiples produce zero leftovers; other fixtures expose one, two and three leftovers. The AArch64 lowering demonstrates why a non-aliasing destination matters.

Each new instruction unlocks when the workshop stage needs it: MUL first, DIV next, MOD last. Earlier tools remain available. MUL and DIV are direct target instructions; AArch64 MOD is SDIV plus MSUB and a destination aliasing either source is rejected with `unqualified-remainder-alias` rather than emitting incorrect code.

## Worked jobs for BITS-004

The **Opening · Finite width** chapter extends the opening line after the arithmetic workshop without rescoring legacy routes.

- `width.wrap@1` adds r0+r1 at 8 and 16 bits unsigned. The stored register keeps only the active width (255+1 is 0 at 8 bits, 256 at 16 bits), the carry records the extra unsigned bit, and r1 is preserved.
- `width.sar@1` introduces arithmetic right shift. Fixtures cover −4 → −2, −1 → −1, positive values, count two, count zero and 16-bit −4 → −2; logical SHR is the deliberate wrong answer because it gives 126 at 8 bits.
- `calculator@2` restores the legacy Calculator challenge as a versioned opening capstone. It expands the fixtures to 8/16-bit unsigned wrap, unsigned carry without overflow, signed overflow, and same-width no-overflow cases. The legacy `calculator@1` key, prompts and four fixtures remain untouched.

The picker exposes SHL, SHR, SAR, NOT and the bitwise masks in the finite-width chapter; SAR appears only when the signed-shift job needs it. The bit builder and Calculator share static frames and presets for `127 + 1 · s16` and `−4 SAR 1 · s8`. Shift/bitwise operations continue to display carry and overflow as `—` rather than false.

## Migration and rollback

At the baseline there are eleven version-1 jobs, eight attempt seats and mixed payloads. Storage keys use `assemblock:v1:academy:<id>:v<version>:attempt:<seat>`. Read the existing helper for selection preferences. Freeze actual browser fixtures before migration. Never put Academy metadata in exported portable projects.

| Existing IDs | Replacement owner | Parity before switching |
|---|---|---|
| mov, double | START-001/002 | Replay previous snapshots, preserve register conditions and optional practice. |
| calculator, guess | BITS-004, PATH-003 | Preserve width/flag fixtures and three-way classification. |
| inventory, tickets | DATA-003, FUNC-003 | Record updates, watch, rewind, receipts and refusal. |
| pixels, arcade | PLAY-001/002 | Preserve seeded frames, timing and replay. |
| world, crowds, saves | PLAY-003/004/006 | Preserve construction, routing and checkpoint recovery. |

Add new keys for changed contracts. Never rescore a changed task using an old answer key. Read old data without rewriting it. On explicit upgrade write a separate generation, reload and validate it, then change the preferred route. If interrupted, retain both drafts and resume the last valid route. Reject unsupported exports without losing the open project. Test mixed old/new profiles, exhausted seats, two tabs, corrupt records, quota failure and downgrade. Archive incompatible labs with visible replay access until a lossless conversion is proven. Remove duplicate execution paths only after parity.

## Every teaching package

- Map every topic in the linked curriculum section to a job or documented prerequisite. One card can require several commits. Introduce a gesture on the real control, let the learner repair a related problem and fade help for a transfer problem. Teach terms beside the state they describe. No separate lesson reader, mandatory quiz or challenge solved by a special-purpose button.
- Start from the shared Light Blueprint. Keep registers, current instruction, Add Block, Step, Run and relevant feedback accessible. Use contextual lenses for memory, stack, processor, game and devices. Preserve viewport, zoom, focus and selection. Check 320, 390 and 1280 px, keyboard, touch, pointer, motion preferences and non-color feedback. Never depend on seeing an animation.
- Audit each new operation through catalogue, picker, operand validation, project round-trip, model, trace, source spans, emission and supported targets. Record modes as model, preview, assembled, executed or unavailable with evidence. If a form needs a new feature, split out a checked prerequisite before claiming the teaching card. Use [language gaps](LANGUAGE-GAPS.md) for demonstrated upstream issues. Never simulate an unavailable target by relabelling another.
- Extend normal tests with a reference, a different valid solution when possible, a plausible novice mistake, boundary cases and a replay after reload. Verify feedback on the actual failing case. Keep external execution behind existing isolation controls. For bare metal start with [the pinned board witness](../../tests/boot/README.md). Trusted fixtures alone cannot certify a learner-authored launch.
- Preserve the learner's routines as versioned reusable project components with explicit inputs, outputs, clobbers and provenance. For direct entry offer a tested starter for unrelated work. If a starter implements the assessed behavior, mark that skill incomplete until replaced. Editing a shared routine forks or explicitly updates dependents with a replay check.

## Coordination and evidence

Use [the queue](DEPENDENCIES.md) as the sole status record and [progress](PROGRESS.md) for chronological handoffs. Queue dependencies are engineering requirements. Learners can enter delivered material without completing the graph. Parallel work is possible after LEARN-001 on storage, grading and editor cues, after DATA-003 on search and functions, and after CORELAB-001 on park and boot. Assign one integrator for index.rbv, smoke.cjs, Makefile and queue merges. Reserve ownership before edits. Independent workers should provide pure model changes and fixtures with explicit integration seams.

For the START-004 pilot observe a newcomer with the manual closed and an experienced learner using placement. Cover touch and desktop, fresh and returning sessions. Give the goal, allow questions and record which actions needed intervention. Ask for a prediction, then change the input or context. Check whether the learner can independently repair replacement and preserve a second value. Record anonymous observations, assistance, counterexamples and retest outcomes. If no participants are available, leave the pilot in review. Independent later cards can proceed. Automated clicks alone cannot establish comprehension.

For handoff record baseline and plan, observed change, test commands and outcomes, remaining gaps, old data behavior, learner-visible entry point, next eligible ID and any shared files still owned. Use the existing acceptance gates and final freshness checks. Do not mark the combined audit complete until independent park and boot journeys have evidence. Deployment is separate from changing queue state.
