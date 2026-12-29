# Academy review · Give the player a problem and let them write the program

**29 December 2026 · Design proposal for AssemBLOCK Academy.** The inventory describes commit `c3167c0`. The inventory is historical. The cumulative toolbox and [36 editable flow assignments](academy-design.md#iii--the-flow-of-execution) implement the first two legs. The shared exit moved into Chapter 15 so both paths can run. The highest address now asks for the maximum of three addresses to extend the previous two-input exercise. Leg 3 adds the [processor sequence](academy-design.md#ii--inside-the-processor). Human playtesting and legs 4–5 remain open. Keep the [seven-volume design](academy-design.md), [exercise bank](academy-curriculum.md) and [implementation handbook](implementation/ACADEMY.md) alongside this review.

The player loved *Swap without a spare* enough to look for ideas outside the game. Later chapters felt like multiple choice. In the swap, you know what every instruction does, yet you still have to discover how two values can survive without a spare register. In a nearly finished program whose brief names the missing comparison, the author has already made most of the interesting decisions.

**Design test.** Before shipping an assignment, ask what the player must figure out. If the answer is “which button repeats the word in the brief?”, move that explanation into an optional demonstration and give the player something to build.

## Where the change happened

| Volume | Zero-based IDs | Count | What the player tends to do |
|---|---|---:|---|
| I · Arithmetic | 0–43 | 44 | Compose, preserve values, discover shortcuts |
| II · Inside the Processor | 44–85 | 42 | Mix construction with reproducing individual operations |
| III · Flow of Execution | 86–105 | 20 | Trace supplied programs, repair a small part, then build |

In Volume III, 15 of 20 fresh assignments supply instructions. Six of those lock editing. A starter can support an excellent investigation, so these counts measure opportunity to author a program, not difficulty or enjoyment.

| Chapter | Fixed trace | Editable starter | Blank |
|---|---|---|---|
| 13 | 86, 87 | 88 | 89 |
| 14 | 90 | 91, 92 | 93 |
| 15 | 94 | 95, 96 | 97 |
| 16 | 98 | 99, 100 | 101 |
| 17 | 102 | 103, 104 | 105 |

Chapters 16 and 17 repeat the same sequence of prediction, two boundary repairs and a three-way classification. Reusing the same bits is useful for comparison. Repeating the solution structure lets the player succeed by substitution.

The [puzzle model](../src/mov_academy.bv) supplies the evidence in `movDraft`, `academyFlowStarter`, `academyOrderStarter`, `academyUnsignedStarter`, `academyOperationAvailable`, `academyRouteFaultFor` and `movStars`. The [Academy view](../index.rbv) sets `flowFixed`, hides the bit display and gates the picker. Compare the [model tests](../tests/mov-academy.bv) and [portrait replay](../tests/mov-academy-smoke.cjs).

At Chapter 13, the model retains MOV, ADD and SUB alongside flow operations. It removes NEG, MUL, DIV, MOD, AND, OR, XOR, NOT, SHL, SHR, SAR, the four extension operations and both high-product operations. The picker also hides signed ordering during Chapter 17 even though the model allows it. That makes the most interesting comparison between signed and unsigned programs harder to explore.

## How to design a chapter

Use Kishōtenketsu to describe changes in understanding. A phase can span several assignments.

| Phase | Typical span | Author's question |
|---|---:|---|
| Ki · Introduction | 1–2 | Can the learner try one unfamiliar capability safely? |
| Shō · Development | 2–4 | Can they independently use it with different inputs, destinations or constraints? |
| Ten · Twist | 1–3 | Which plausible solution breaks, on what input, and what will Step reveal? |
| Ketsu · Resolution | 1–3 | Can they transfer the insight to a fresh problem without a recipe? |

Aim for one puzzle per chapter worth ten minutes of experimenting. Never impose a timer. Let players predict while stepping their own programs. Keep demonstrations editable where practical, allow free retries and offer hints from observation through rule to a worked *different* example. Help costs no stars.

Across a volume, aim loosely for 60% construction from scratch, 20% extension or optimisation, 15% debugging or investigation and 5% demonstrations or explicit predictions. Count the main activity once. These proportions guide review, not grading.

| Assignment type | Decision left to the player |
|---|---|
| Construct | Choose the entire program from an empty blueprint. |
| Extend | Add functionality while preserving existing behavior. |
| Repair | Locate and fix a genuine defect. |
| Optimise | Improve a working implementation against a named measure. |
| Constrain | Find another solution with fewer resources. |
| Investigate | Explain a surprising result using a counterexample. |
| Combine | Bring earlier operations into a new domain. |
| Invent | Discover an unfamiliar technique using familiar tools. |

For each assignment record the inputs and their domains, required outputs, preserved registers, scratch space, any intermediate state or route that matters, allowed tools and star goals. Record a tempting wrong solution, its smallest failing case and the visible explanation. Keep reference solutions out of the brief. If a sequence itself is required, tell the player why.

## Volume I · Preserve what works

| Chapter | Assessment and proposed revision |
|---|---|
| 1 · The art of moving | Keep the climb from literal writes through changing inputs, copies and permutations. Offer a limited-scratch optimisation challenge. |
| 2 · Accumulation | Keep addition chains. Ask for two multiples of the same changing input and reward reuse of a subtotal. |
| 3 · Taking things away | Preserve *Swap without a spare* as the benchmark. The surprise comes from a relationship between operations the learner already knows. |
| 4 · Repetition without loops | Keep the five-ticket ADD-to-MUL discovery. Add a choice between computing independent products and factoring a shared term. |
| 5 · Sharing and leftovers | Keep *Seat everyone*. Add the planned blank ticket calculator graduation program for whole groups, remaining visitors, admission and change. Publish the register contract and test empty queues, exact fits and partial cars. |

## Volume II · Give the operations a purpose

### 6 · The binary machine

Keep tap-to-edit MOV and one manual reading of panel 41. Move sooner to changing inputs. In *The broken switchboard*, bit 8 is guaranteed on. Clear it while preserving every other bit. Subtracting 8 works. In *The unreliable switch*, start with 16. Subtraction gives 8 and damages a different switch. Let the player see the borrow, then introduce AND with a keep mask. Make the tool available before requiring the second puzzle to pass.

### 7 · The switchboard

Keep the overlapping crews and *Hand over the park*. Add permissions with an allow list, a repair veto and conflicting requests. Let the player discover why applying the veto last matters. Include a case where one ride appears on every list.

### 8 · The reversible switch

Keep the flip, restore and difference-mask puzzles. Bring back *Swap without a spare* with two registers and arithmetic explicitly disabled. Allow XOR. Test equal values, zero and disjoint or overlapping bit patterns. Ask what information survives the first write. Leave the sequence for the player to discover.

### 9 · Sliding numbers

Keep ten-times-without-MUL and packing the ride code. Reuse an intermediate shift to optimise another multiplier. Later extract a packed field without disturbing its neighbours. Include a bit that leaves the byte window yet remains in the word.

### 10 · Negative space

Replace consecutive supplied ADD traces with a sensor program. Read a signed byte, apply calibration, cross the signed boundary, then halve a negative reading. Distinguish the eight-bit display from the full register. Compare +127 plus one with 255 plus one. For −5, arithmetic right shift gives −3 while division toward zero gives −2. Finish with the existing signed halving challenge across positive, negative, odd and even values.

### 11 · Smaller containers

Build one controller decoder over several jobs. Preserve the source word. Extract an unsigned device ID from bits 7–0, a signed temperature from bits 23–8 and unsigned status from bits 31–24. Vary unrelated fields independently. For example, 0x80FFFF07 means status 128, temperature −1 and ID 7. A reading of 65535 is a clue to diagnose extension. Finish with a fresh layout so the learner has to choose the order of shifts and widening.

### 12 · Beyond the register

Keep the missing upper half of 65,536 squared and the signed/unsigned contrast. Extend *Scale the dial* into a range converter. Map a 32-bit unsigned fraction to one of N display positions, then apply an offset. Include zero and the largest word. Introduce fixed-point scaling through the position of the binary point. Retain *The control panel* as a separate synthesis of masking, shifting and preservation.

## Volume III · Proposed replacement sequence

These are author briefs in teaching order. They do not allocate save IDs. Default to an empty blueprint. Supply code where diagnosis or extension is the point. Keep the editor and register interactions familiar throughout.

### 13 · The next instruction

Introduce the program counter (PC), fall-through and NOP. Show which instruction runs next and which registers changed. A visible step can matter even if the final values match.

1. **One step at a time** — Write a short program and watch the PC advance.
2. **The disappearing value** — Produce a value that must still exist at a specified intermediate step.
3. **A moment of silence** — Delay a write by one step without changing the registers. Introduce NOP here.
4. **The signal lamp** — Produce a sequence of values on specified steps.
5. **Two signals** — Coordinate two registers on the same timeline.
6. **The passing signal** — Hold the sum for three steps, then exchange the original inputs without a spare.

### 14 · Going elsewhere

Introduce labels, JMP and unreachable code. A label takes no execution step. Give a bypass a real purpose by marking protected instructions that must remain in the program. Keep this chapter short if the exercises repeat the same insight.

1. **The emergency bypass** — Skip a required destructive instruction.
2. **The wrong destination** — Repair a jump that skips a needed calculation too.
3. **The maintenance section** — Route around a protected section while still running the work on either side.
4. **Express delivery** — Reach a calculation within an execution budget.
5. **The shared exit** — Reach the same finishing section from two supplied entry points tested separately. Defer until Chapter 15 if the runner has only one entry point.
6. **The shortest route** — Reduce executed steps while keeping the required program sections intact.

### 15 · Equal or different

Introduce JEQ and JNE as direct comparisons. Give both paths observable consequences. Include equal and unequal pairs and show the first unintended fall-through on replay.

1. **Matching tickets** — Return 1 for a match and 0 otherwise.
2. **Reject duplicates** — Increment a counter only when the two IDs differ.
3. **Free admission** — Waive the fee when the supplied code matches.
4. **The accidental overwrite** — Diagnose a correct result overwritten on the next path.
5. **Two prices** — Calculate a different price for members and visitors.
6. **Divide safely** — Divide when the divisor is nonzero and return a specified fallback otherwise. A fault before the fallback fails the case.
7. **Settle the accounts** — Perform different calculations on two paths and rejoin for a shared final operation.

The payoff in *Divide safely* is control over a fault the learner first encountered ten chapters earlier.

### 16 · Greater and smaller

Introduce signed JLT, JLE, JGT and JGE. Exercise equality at every threshold. Vary operand order and accept equivalent branch polarities.

1. **The smaller number** — Return the smaller input.
2. **The larger number** — Save the maximum while keeping both inputs intact.
3. **The absolute adjustment** — Return the magnitude of a signed value. Exclude the minimum signed word until a policy for its unrepresentable positive magnitude is taught.
4. **The spending limit** — Deduct a purchase only if funds suffice.
5. **Exact change** — Expose the strict comparison that incorrectly rejects an exact balance.
6. **The thermostat** — Clamp a temperature between two ordered limits.
7. **Out of order** — Sort two registers in ascending order.
8. **The middle number** — Find the median of three values. Check every ordering, repeated values and three equal inputs. Let the player decide what to preserve.
9. **Sort the signal** — Classify a pair as smaller, equal or greater while preserving both inputs.

Treat the median as a candidate successor to *Swap without a spare*. Verify adequate registers, branch capacity and labels with real solutions before setting limits.

### 17 · Unsigned territory

Introduce JLO, JLS, JHI and JHS. Keep the signed instructions available. Show both decimal interpretations of the same word. Reuse earlier bit patterns so a previously reasonable program can fail visibly.

1. **The enormous counter** — Select the larger unsigned counter.
2. **The broken comparison** — Diagnose the signed maximum routine on 0xFFFFFFFF and 1.
3. **The highest address** — Select the higher of two unsigned addresses without dereferencing memory.
4. **The full register** — Recognise a value near the unsigned maximum.
5. **The overflow detector** — Determine whether unsigned addition wrapped, without a carry flag. For the author, the wrapped sum is smaller than either addend. Let the player discover the test.
6. **The safe counter** — Increment unless the counter is already full.
7. **The saturated sum** — Add two words and return the unsigned maximum on overflow. Distinguish an exact maximum from a wrapped sum in the detector tests.
8. **Same bits, different answers** — Return both signed and unsigned maxima of the same pair. Test pairs on the same side of the high bit as well as opposite sides.

Before introducing backwards jumps, let players encounter repeated work they wish they could automate. Keep the existing safety boundary on backwards routes until bounded execution and termination feedback are ready.

## Implementation and acceptance

### Keep learned tools available

Within Add block, offer search, a small **New this chapter** group and collapsed groups for movement, arithmetic, bitwise operations, shifts, conversions, wide multiplication and control flow. Keep the blueprint visible on a phone. Preserve the bit inspector alongside the PC. Show constraints near the goal, for example “No multiplication. R0–R2 available.”

Use the same availability rules for picking, editing, validation, loading, running and exporting. A direct chapter start should include earlier tools. Let learners revisit earlier jobs with newly acquired tools unless the job explicitly restricts them. Keep tutorial highlighting on controls and optional explanation separate from the answer.

Audit current one-comparison and one-jump limits, two-comparison capstones, label slots, register counts and required code shapes. Expand what the new jobs genuinely need. Retain checks for valid destinations and safe execution. For output-only tasks accept any program meeting the published contract. Check an intermediate state or route only when that is a stated part of the task.

### Make stars meaningful

Current ordinary scoring uses the length of the instruction list. Separate stored size, executed steps and scratch usage. Define whether labels count in a displayed size budget. Labels never consume a machine step. Publish the exact fixture or worst-case measure used for execution goals.

| Example | Stored instructions | Common input steps | Worst case steps | Scratch registers |
|---|---:|---:|---:|---:|
| A | 8 | 8 | 8 | 2 |
| B | 12 | 3 | 9 | 1 |

A wins for size and worst-case steps. B wins for the common input and register use. These are illustrative simulator measures, not native performance claims.

- **One star** for meeting the contract on every test case.
- **Two stars** for also meeting a named resource goal.
- **Three stars** for a further explicit challenge such as avoiding a branch, preserving an extra input or reducing worst-case steps.

Show the actual measurements after Run. Keep correct slower programs playable. Make stars recoverable by replay, without penalties for hints or mistakes.

### Delivery order

1. **Toolbox and grader.** Unify operation access, explicit constraints and flexible grading. Test direct entry, earlier replays, restricted jobs, equivalent solutions, export and saved drafts. Preserve existing IDs for unchanged assignments. Version changed contracts so old drafts remain recoverable and old stars cannot certify a different task.
2. **Rebuild Chapters 13–17.** Pilot the PC timeline and a blank conditional program before expanding. Exercise both paths, exact thresholds, faults, signed boundaries and unsigned wrap. Verify the median and dual maximum fit the actual editor. Test on desktop and in portrait.
3. **Strengthen Chapters 6–12.** Prioritise XOR exchange, the sensor and decoder, and high-product applications. Verify the display, stepped values and exported semantics agree.
4. **Chapters 1–5 implemented.** Five optional [mastery programs](academy-design.md) include a blank ticket calculator. The 44 core assignments and their completion count stay unchanged.
5. **Chapter 18 implemented.** Six [comparison programs](academy-design.md) lead from signed and unsigned ordering to counting and a carry flag as data. Carry the same authoring principles into flags, loops and later volumes.

For each leg, retain model tests, negative cases, browser replay, save and export checks and applicable target execution gates from the [acceptance guide](implementation/ACCEPTANCE.md). Automated passes establish behavior on tested cases. They cannot establish enjoyment.

### Playtest before continuing

Watch a beginner and a returning player attempt an unseen variation without coaching. Can they find a learned instruction, choose what to preserve, explain the first failure and revise their own program? Can they solve the next problem after the starter disappears? Ask which puzzle made them want another and where they wanted to stop.

The proposal fails if learners mainly copy highlighted steps, search for hidden tools, or solve the example but cannot transfer the idea to new inputs. If a blank start stalls them, try a smaller goal or an optional worked example with different data before supplying the target solution. Record observed difficulties separately from implementation defects.
