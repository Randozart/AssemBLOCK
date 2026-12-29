# AssemBLOCK Academy · From your first instruction to your own machine

The [review of Chapters 1–17](academy-programming-review.md) describes the progression through independent programming, cumulative tools and grading. Chapter 18 extends it with comparison results that can be used as data.

**Accepted design direction · 26 December 2026 · Implementation and playtesting pending**

[Product decision](decisions/2026-12-26-academy-workbench.md) · [Detailed exercises and graduation criteria](academy-curriculum.md) · [Delivery handbook](implementation/ACADEMY.md)

The player identified the pleasure of Tabula precisely. Each new order challenged whether they really understood an operation or the order of operations. Academy should offer that same experience with real assembly. A player who can copy a value should soon meet a puzzle that makes them wonder where the old value went.

**Every new instruction expands the player's vocabulary. Every subsequent puzzle challenges their understanding of it.**

Academy teaches someone with no programming experience to think in assembly. Workbench is an unrestricted development environment. The two share real blocks, editing gestures, executable documents and machine behaviour. They have independent interfaces. A player can complete Academy entirely within the game or open their own programs in Workbench at any time.

## Designing a discovery

Use Kishōtenketsu (起承転結) at the scale of a mechanic, a chapter and a campaign. The four phases describe how understanding changes. A phase can take several puzzles.

| Phase | Designer's job | Player's experience |
|---|---|---|
| 起 Ki · Introduction | Demonstrate one unfamiliar idea in a safe, editable example. | “I see what it does.” |
| 承 Shō · Development | Vary the inputs, destinations or constraints. Let the player predict and test. | “I can use this.” |
| 転 Ten · Twist | Find the smallest example where a plausible mental model fails. Keep the required tools familiar. | “Wait, why did that happen?” |
| 結 Ketsu · Resolution | Offer a fresh problem that rewards the insight without spelling out the sequence. | “I know what to do.” |

The most important design question for a twist is **what will the player believe just before pressing Run?** Write down the tempting solution, the counterexample and the observable event that explains it. If the surprise depends on hidden rules, unfamiliar controls or an unintroduced operation, redesign the puzzle.

- State the goal, starting conditions, allowed tools and values to preserve. Leave the reasoning to the player. Accept every program satisfying the published contract.
- Teach gestures at the actual control. Let hints progress from an observation to a rule to a worked *different* example. Never award stars for avoiding help.
- Make experimentation quick and reversible. Revisit familiar operations in new combinations and invite players back to earlier puzzles with better tools.
- Let players feel a need before rewarding them with a tool. Construct products through addition before MUL. Explore doubling before SHL. Run short of registers before introducing memory.
- Use the park where it gives a quantity a purpose. A good register puzzle can stand on its own. The eventual park draws together the player's own work.

## The play screen

One stable layout from MOV through Inventory and beyond. Keep the assignment, relevant machine state, editable blueprint and execution controls within reach. Give the blueprint the remaining height and preserve its zoom and selection when an inspector opens.

```text
‹ Academy       01 · Moving values          10/13

Exchange the values in R0 and R1.
Your program must work for any two values.

      ┌────────┐   ┌────────┐   ┌────────┐
      │   R0   │   │   R1   │   │   R2   │
      │   12   │   │    7   │   │    0   │
      └────────┘   └────────┘   └────────┘
┌─────────────────────────────────────────────┐
│  01    MOV     [ R2 ▾ ]    [ R0 ▾ ]         │
│                                             │
│                ＋ Add block                 │
│                                             │
└─────────────────────────────────────────────┘
  ↶ Undo        ↺ Reset       ▷ Step    ▶ Run
```

This shows a player's work in progress. Start the independent swap puzzle without a supplied first move. Tap an empty slot or Add Block, choose or search for an available instruction and fill in its operands. Edit, replace and reorder in place. Support keyboard, mouse and touch. On portrait screens let details temporarily cover part of the canvas and return in one tap.

Start with named register squares and decimal values. Introduce bits and hex, the instruction pointer, memory, the stack, debugging and target comparisons only as the problems need them. Keep the first view free of architecture selectors, project management, extra panels and duplicate headers. No sudden switch of editor for a new subject.

### Discovering an instruction

```text
              INSTRUCTION DISCOVERED
                        ADD

            R0          R1          R2
           [ 6 ]   +   [ 4 ]   →   [10]

                  ADD R2, R0, R1
             Destination ← Left + Right

              [ Experiment ] [ Continue ]
```

Use the real engine. Let the player change operands, reuse a source as the destination and step again. Highlight reads before writes, then the next instruction. Animate the transfer and provide a static equivalent. Default to Pulse, with Steady and Follow device available at the cue. Preserve explicit preferences and support reduced motion. Teach the control without choosing the answer. Keep every discovered demonstration in the interactive field manual.

Run evaluates immediately. Celebrate success clearly. On failure replay the first counterexample with expected and actual state. For a failed swap, “R1 needed the original 12. It received 7. Step back to see when R0 changed.” Only attribute a cause supported by the trace. Reset restores inputs, Undo changes the program, and neither destroys a saved solution. Save drafts and resume where the player left off.

### Replay, placement and stars

| Award | Contract |
|---|---|
| ★ | Solve the published problem for its input domain. |
| ★★ | Also meet a stated constraint, such as preserving a register or avoiding temporary memory. |
| ★★★ | Meet a puzzle-specific mastery goal, such as fewer steps, lower register pressure or portability across named targets. |

Vary the criteria. Other goals include fewer blocks, no branches or a stronger preservation contract. State the cost model and input set. A short listing may execute many times. A single block may emit several native instructions. Never imply that fewer blocks guarantee less execution time.

An optional later star can invite a return with SHL for an old multiplication problem or SLT for an old branch puzzle. Mark future tools clearly. Keep the original solution and rules replayable alongside an open-tool attempt. Required progress must be possible with tools already taught.

Allow direct entry and chapter mastery challenges. Show assumed skills and short practice links. A failed placement can return to the saved challenge after practice. Keep attempted, completed and demonstrated skills distinct. Never award stars for unseen work. Start the redesigned Academy with fresh progress, stars and drafts. Use a new save namespace and retire the original lesson navigation from the player interface.

## Seven volumes

| Volume | Subject | Estimated puzzles |
|---|---|---:|
| I | The Register Machine | 80–110 |
| II | Inside the Processor | 70–100 |
| III | The Flow of Execution | 80–110 |
| IV | The Memory Machine | 90–130 |
| V | The Programmable Machine | 90–130 |
| VI | The Portable Machine | 80–120 |
| VII | Beyond the Processor | 100–150 |
| **Total** | **Planning estimate** | **590–850** |

Adjust the counts after playtesting. Each chapter below sketches a family of playable problems. Give each new mechanic its own arc even when several share a chapter. The operation lists identify first formal introductions. Reuse earlier instructions throughout. Specialist campaigns branch once their prerequisites are familiar.

## I · The Register Machine

Begin with small, exact values. Introduce a register as a named storage location inside the processor. Its name stays put while its contents change. Leave widths, flags, stack and architecture selection for later.

### 1 · The art of moving

New operations — `MOV`

| Puzzle | Phase | Assignment | What the player can discover |
|---:|---|---|---|
| 1 | Ki | Put 6 into R0. | An immediate is a literal value. |
| 2 | Ki | Put 8 into R1 without losing the 6. | Registers hold independent values. |
| 3 | Shō | Replace the contents of R0. | A write destroys the old value. |
| 4 | Shō | Copy R0 into R1. | A register can supply an operand. |
| 5 | Shō | Copy R0 into three other registers. | A source can be read repeatedly. |
| 6 | Shō | Copy R0, then clear the original. | A copy is independent. |
| 7 | Shō | Repair two incorrectly ordered instructions. | Later reads see earlier writes. |
| 8 | Shō | Preserve a value before replacing it. | A later use creates a dependency. |
| 9 | Shō | Duplicate an unknown input. | A literal that worked once fails on another input. |
| 10 | Ten | Exchange two values. | Temporary storage prevents information loss. |
| 11 | Ketsu | Rotate three values using a fourth register. | The same insight works for a longer cycle. |
| 12 | Ketsu | Reverse four values with a spare register. | Combine independent exchanges. |
| 13 | Ketsu | Perform a register permutation efficiently. | Find the cycles and reuse scratch space. |

**The swap twist.** Start with R0 = 12 and R1 = 7. Two moves directly between them can leave both holding 7. Let the player inspect the first write. R2 is already familiar and available. Resist pointing at it. On success rerun with changed inputs including zero and equal values. For rotation show the exact destination of each original value.

**Pilot requirements.** Explicitly supply enough real registers. Puzzle 5 needs four total, and puzzle 12 needs five for a MOV-only reversal. Check editor, runner, fixtures, grader and saved documents before promising these puzzles. The existing [Academy fixtures](../src/academy.bv) use R0–R2 in their opening checks. Make the extra registers observable and grade every required destination. Demonstrate that alternative valid programs pass and hard-coded examples fail.

### 2 · Accumulation

New operations — `ADD`

| Puzzle | Phase | Assignment |
|---:|---|---|
| 1 | Ki | Join two queues in a third register without changing either queue. |
| 2 | Shō | Use MOV to prepare a constant, then add three to a changing count. |
| 3 | Shō | Update the running count in place and preserve the arrivals register. |
| 4 | Shō | Double the count by reading the same register twice. |
| 5 | Shō | Double into a second register and keep the original. |
| 6 | Ten | Price three tickets while preserving the original price. Reuse an intermediate sum. |
| 7 | Ketsu | Price five tickets. Double a subtotal to save instructions. |
| 8 | Ketsu | Price seven tickets. Choose a subtotal to reuse. |
| 9 | Ketsu | Price fifteen tickets. Use R2 to keep a useful subtotal and aim for five instructions. |

The initial ADD form takes two register sources. Step reports both input values before the destination is written. The grader checks different visible examples plus zero and each register's unit input so it can distinguish a fixed answer from the intended relationship. The chapter retains MOV drafts and stars. Learners can follow the link after the final MOV puzzle or choose Accumulation directly.

### 3 · Taking things away

New operations — `SUB` `NEG`

Seven playable assignments in Volume I start with change, trace a reversed starter block and assess a shortfall of −1. NEG is introduced after that. The final assignment swaps two registers without a spare.

Calculate change, reverse the operands, discover negative values, negate through subtraction and recover an original from a total. End by exchanging two values through arithmetic without a spare register. Keep the introductory input range exact.

### 4 · Repetition without loops

New operations — `MUL`

Seven playable assignments begin with a five-ticket starter. Three ADD blocks and one MUL both pass. Later puzzles vary both factors, preserve two independent totals, factor a combined price and apply a discount to an order. Run checks eight fixtures, including zero and jointly varying inputs.

Revisit addition chains, discover multiplication, calculate areas and evaluate expressions while preserving intermediate products. Factor an expression to save work.

### 5 · Sharing and leftovers

New operations — `DIV` `MOD`

Eight playable assignments lead from full cars to a separate remainder, a dispatch sheet, a ride timer and total admission. **Seat everyone** closes Volume I. Calculate how many cars cover the whole queue, including a partial car, and handle empty queues and exact fits. DIV and MOD stop on a zero divisor before writing a result.

Divide visitors into whole groups, reconstruct the leftover manually, discover remainder, test divisibility, convert seconds to minutes and seconds, then make change in denominations. Use positive divisors here.

**Optional mastery.** After a chapter finale, Next continues the original route. Try optional mastery opens a blank challenge using that chapter’s cumulative tools. The Volume I drawer lists all five, tracks their scores separately and allows direct entry. Finishing a challenge resumes the following chapter. Changing cases retains the program. Each solution must work on eight fixtures. The three-star budgets are six blocks for two swaps with one temporary, four for tripling twice, three for two counters, three for group pricing and four for the calculator. One extra block earns two stars. Longer correct programs still earn one.

**Graduation · The ticket calculator.** Every rider pays, including those waiting for a partial car. Return the number of completely filled cars separately. Fixtures include an empty queue, exact fits, spare riders, a free ride and exact payment.

| Register | Input | Required output |
|---|---|---|
| R0 | Riders | Riders left after filling whole cars |
| R1 | Positive seats per car | Original capacity |
| R2 | Price per rider | Total admission |
| R3 | Cash tendered | Change |
| R4 | Spare | Full cars |

For 17 riders, five seats, a price of three and 60 paid, the final registers must read 2, 5, 51, 9 and 3. See [mastery fixtures](../src/mastery_jobs.bv) and [program checks](../tests/mov-academy.bv).

## II · Inside the Processor

The 54 assignments use the same editor as Volume I. **Change case** cycles through the available examples without changing the program. Run still checks every case. The [course order](../src/processor_jobs.bv) separates position from stored ID and tool availability. The two replacement sensor jobs use new draft and best keys. Prior saves remain in the browser. The [model suite](../tests/mov-academy.bv) checks the sequence, restrictions, reference programs and counterexamples.

### 6 · The binary machine

Nine playable assignments open Volume II. In the first four, tap the switches inside R0 to edit a single MOV literal. Build 8, 13 and 70, then predict the result of adding one to 01111111. The preview, Undo, saved draft and exported .bad all describe the same block.

In the next five, only instructions change R0. Step through an increment and a doubling, count the open rides on a fixed panel, remove a switch guaranteed to be on, then change two named rides without disturbing the rest. The last puzzle checks eight lineups. Either change the two contributions separately or work out their net effect.

R0 shows the low eight bits alongside the full decimal value. Tap the register heading to fold the bits away during programming. The machine retains its normal word width. Hexadecimal, truncation and signed overflow belong with later representation lessons.

### 7 · The switchboard

Nine assignments introduce AND, OR and NOT. Step a subtraction when the switch worth 8 is already off. A panel of 16 becomes 8, damaging two switches. Repair the program, then keep rides that appear in both lists, then open rides from either list, including overlaps. Step shows the low eight bits of both operands and the result. The existing compact register cards show the masks alongside their decimal values.

NOT flips all 32 bits. The first exercise shows the difference between the visible byte and the signed decimal result. Use NOT with AND to remove entries from a changing list. In **Hand over the park**, apply closures and reopenings in order, preserving the reopening list. The grader checks eight starting lineups, including rides listed by both crews. **The safety veto** reverses the priority. A requested ride on the allow list must remain closed during repairs.

### 8 · The reversible switch

Five puzzles lead from flipping a single ride switch to comparing and reconciling full lineups. In **Flip it back**, the program must reach the flipped lineup along the way and restore the original by the end. **Changeover** checks the resulting lineup, the preserved target and the computed difference mask across eight starting pairs. **Swap without arithmetic** limits the player to MOV and XOR, even on a replay with more tools.

### 9 · Sliding numbers

Nine puzzles introduce SHL with a one-place shift and a variable count, then SHR with odd values and a word whose high bit is set. Step shows the low byte before and after each shift. For wider inputs it also shows the full word. A bit can leave the byte display and stay in the word. Bits shifted past the end of the word are discarded. Counts outside 0–31 stop the Academy machine before writing.

The final assignments ask for ten times an unknown input using MOV, ADD and SHL, then for a packed byte with two independent four-bit fields. Between these challenges, produce four and twelve times a count at once. The packed result can be assembled with OR or ADD. Finish by extracting a gate number surrounded by unrelated bits, preserving the original word.

### 10 · Negative space

Six puzzles connect two’s complement to signed arithmetic. The same low byte has signed and unsigned readings in the register card. Build two calibration programs from scratch. Save the low byte alongside a full sum, then report a carry separately. Step ADD to compare 127 + 1 and 255 + 1 in an eight-bit preview. The full word remains visible. Compare SHR and SAR on the same input. Decode a signed sensor byte, calibrate it and halve it rounding down. Then build a signed halving routine that rounds toward zero across odd, even and boundary inputs.

### 11 · Smaller containers

Nine puzzles introduce ZEXTB, SEXTB, ZEXTH and SEXTH one at a time. Read the packed word and low halfword in hexadecimal. Step shows the selected byte or halfword alongside the widened word. Extract an unsigned mode and a signed adjustment. Decode three fields from a controller word, then handle a second layout. For 0x80FFFF07 the first layout gives ID 7, temperature −1 and status 128. The second gives ID 33023, temperature −1 and status 7.

### 12 · Beyond the register

Seven assignments close the volume. Step the starter MUL to see the low and high halves of 65,536 × 65,536. Recover the missing half with MULHIU. Compare MULHI and MULHIU on the same input bits, then scale a changing unsigned dial reading by using the upper product. Apply a display offset. A fixed-point fare with eight fractional bits then tests when rounding happens. Two fares of 384 units together cost three whole credits.

The Academy uses 32-bit words. Its product export shifts the input bits into the top half of each 64-bit target register before the native high-half instruction, then extracts the corresponding 32-bit result. The export uses r6 and r7 as scratch registers. Volume II logical shifts clear excess high bits before SHR and restore the signed 32-bit representation after SHL or SHR.

**SHL arc.** Shift 00000101 left once and watch the bits move. Multiply an unknown input by eight in one instruction. Find a way to multiply by ten with shifts and addition, then try a value whose high bits disappear. Pack independent fields into a display word while preserving unrelated bits.

**The control panel.** Set the power bit and replace the three-bit mode while preserving every reserved bit. The existing R0 card decodes power and mode after each step. The grader checks all bits across eight starting panels and accepts equivalent programs.

**Graduation · Repair with a receipt.** Keep the same wiring. Return the original three-bit mode in R3 while changing the panel. Only R4 is free at the end.

## III · The Flow of Execution

Build a program from the first assignment. PC counts executable blocks from zero. The timing strip shows required register values **after** each numbered step. A dot leaves that register free. Step highlights the next target. Run checks every starting case and returns to a failing input for inspection. Change case lets the player experiment without losing their code.

Chapters 13–17 have 36 editable assignments. Thirty start blank. Six supply an obstacle or broken program. Keep badges identify blocks required on a detour. The shared exit comes after equality because it needs two reachable paths. The median allows three comparisons and tests ten triples. Unsigned cards show the signed value and its unsigned reading marked U. The [assignment definitions](../src/flow_jobs.bv) and [program tests](../tests/mov-academy.bv) specify the cases and examples.

Browser saves keep the original keys for Chapters 1–12 and six compatible flow assignments. New or replaced assignments have separate keys. The current position and learned tools migrate independently. Retired programs remain in local storage and do not award stars for new problems.

| Chapter | New operations | Puzzle progression |
|---|---|---|
| 13 · The next instruction | `NOP` | Build six timed programs, ending with a swap while displaying a sum. |
| 14 · Going elsewhere | `JMP` | Name a destination with a label and skip a destructive write. |
| 15 · Equal or different | `JEQ` `JNE` | Compare two operands, take one path and repair an accidental fall-through. |
| 16 · Greater and smaller | `JLT` `JLE` `JGT` `JGE` | Classify signed inputs and handle exact boundaries. |
| 17 · Unsigned territory | `JLO` `JLS` `JHI` `JHS` | Detect wrap, saturate a sum and compute two maxima from the same words. |
| 18 · Decisions as values | `SLT` `SLTU` | Compute a condition as a value and revisit a branch puzzle. |
| 19 · Comparisons and flags | `CMP` | Inspect target flags where supported. Compare with direct branches. |
| 20 · Going backwards | Earlier branches | Discover repetition and termination. |
| 21 · Loops | Composition | Combine counters, nested loops and sequences. |

In `.bad`, JEQ compares its two values directly and branches on equality. It needs no preceding CMP. Teach explicit flag consumers on a supporting target. The current [Academy](../src/academy.bv) uses DJNZ. It has no row in the pinned registry. Teach SUB followed by JNZ and show the expansion of any later convenience block.

**Chapter 18 · Decisions as values.** Six editable programs start with `SLT`, then reverse the operands to detect a reading above a limit. The next two programs compare the same 32 bits as signed and unsigned with `SLT` and `SLTU`. Step shows the relation and the written 0 or 1. The register inspector shows the binary word, hex and both decimal readings.

The last two assignments add the results to count readings below a limit and revisit the Chapter 17 carry puzzle. When an unsigned sum wraps, the wrapped result is smaller than either original operand. `SLTU` writes that test into a register. Each assignment checks eight cases, allows straight-line instructions and grades efficiency by stored blocks. The earlier branch version remains in Chapter 17.

**Chapter 19 · Comparisons and flags.** The first assignment uses x86-64 and shows the zero flag next to the register file. Players build `CMP R0, R1` from two source operands, step through matching and mismatching readings, and check all eight cases. ZF starts as a dash until the program sets it. CMP updates processor flags and preserves both operands. The exercise displays ZF.

The x86-64 BAD export shifts both low 32-bit operands into the high halves of temporary registers before `cmp`. This preserves 32-bit equality on the wider target and leaves ZF set at return. The pinned compiler also has CMP rows for AArch64 and Thumb. RV64 has no CMP row. Portable BAD `JZ` tests an explicit register, so the later flag-consuming branch needs a target instruction. Branch consumption, flag overwrites and the RV64 alternative are subsequent assignments.

**The loop arc.** Give each step its own playable problem.

1. Increment a counter three times.
2. Increment it ten times.
3. Reuse an instruction by jumping backwards.
4. Discover an infinite loop in a bounded simulation with a recoverable stop.
5. Introduce a decreasing counter.
6. Stop when it reaches zero.
7. Process an unknown number of visitors.
8. Try an empty queue and discover the zero-iteration problem.
9. Repair the boundary condition.
10. Multiply two unknown inputs through repeated addition.
11. Sum an arbitrary sequence supplied through a visible input stream. Demonstrate the stream first and defer memory traversal to Volume IV.

**Graduation · Number Guessing.** First classify a guess as low, exact or high. Then handle repeated guesses. Make the input and output mechanism familiar before assessing branches and loops. Guess belongs here, after the player understands fall-through.

## IV · The Memory Machine

Let the player run out of registers. Reveal an addressable strip of memory beside the same blueprint. Step should distinguish the address read from a register, the cell touched and the resulting value.

| Chapter | New operations | Puzzle progression |
|---|---|---|
| 22 · Somewhere to put things | `LOAD` `STORE` | Preserve more values than the available registers can hold. |
| 23 · Addresses | `ADDR` | Find a named cell, then distinguish a pointer from its contents. |
| 24 · Small pieces | `LDB` `LDUB` `STB` | Change one byte and compare signed and unsigned reads. |
| 25 · Larger pieces | `LDH` `LDUH` `STH` | Reassemble halfwords and discover byte order and alignment. |
| 26 · Relative addressing | `LOADOFF` `STOREOFF` | Find fields relative to a record address. |
| 27 · Walking through memory | Composition | Traverse arrays, stop at bounds and diagnose aliased pointers. |
| 28 · Structured information | Data declarations | Lay out records and tables in initialised and zero-filled storage. |
| 29 · Strings | Earlier operations | Locate a terminator, copy and compare strings. |
| 30 · Searching | Earlier operations | Count actual probes in linear and binary searches. Test missing keys and boundaries. |
| 31 · Organising information | Earlier operations | Sort and index data, compare memory traffic and measured growth. |

Build small versions of memcpy, memset, strlen and strcmp before opening their implementations in `std/bad/string.bad`. Compare register costs, memory access counts and algorithmic complexity on growing inputs.

**Graduation · Inventory.** Build a stock system with records, guarded updates and searches. Verify preserved fields after refused changes. Keep the same editing surface, including on phones.

## V · The Programmable Machine

### Routines and the stack

| Chapter | New operations | Puzzle progression |
|---|---|---|
| 32 · Reusable behaviour | `CALL` `RET` | Price two groups with one routine. Trace the exact return destination for each caller. |
| 33 · Saving your place | `PUSH` `POP` | Save a value, overwrite it, restore it and discover last-in-first-out order. |
| 34 · Paired storage | `PUSH2` `POP2` | Save and restore several registers while inspecting the stack pointer. |
| 35 · Nested routines | Composition | Diagnose a lost return address or a value overwritten by a callee. |
| 36 · Calling conventions | `ARG` | Obtain arguments in registers and on the stack. Compare caller and callee responsibilities. |
| 37 · The stack frame | Composition | Allocate locals, respect growth direction and alignment, then restore the stack exactly. |
| 38 · Recursion | Composition | Track independent invocations and find the missing base case. |
| 39 · Outside the machine | `SYSCALL` | Request a host service and inspect the target's argument and clobber rules. |

Show how each target preserves return state. Include ABI contracts, external linkage and the difference between a routine convention chosen by the author and one required by a host.

### Floating-point machinery

| Chapter | New operations | Puzzle progression |
|---|---|---|
| 40 · Fractional values | `FMOV` `FLOAD` `FSTORE` | Move a fractional position between memory and floating registers. |
| 41 · Fractional arithmetic | `FADD` `FSUB` `FMUL` `FDIV` | Integrate velocity, then observe accumulated rounding error. |
| 42 · Sign and magnitude | `FNEG` `FABS` | Reverse direction and measure distance. |
| 43 · Crossing representations | `ITOF` `FTOI` | Convert positions to pixels and examine lost precision and rounding. |
| 44 · Comparing fractions | `FCMP` `FJZ` `FJNZ` `FJLT` `FJLE` `FJGT` `FJGE` | Test boundaries, exceptional values and target differences. |

Compare a fixed-point version with a floating-point version. Show the limits of each representation and distinguish target-specific flag comparisons from direct floating branches.

**Graduation · The arcade machine.** Use position, velocity, input, collision, reusable routines and fixed simulation ticks to build a small interactive game. Supply the display and input harness until players learn to implement those components. Replay identical inputs at different rendering rates.

## VI · The Portable Machine

The player has reasons to care about assembly now. Give them a working program and a second processor. Let the differences motivate the dialect.

### 45 · One program, many machines

Compile the same blueprint for several targets. Compare the chosen assembly with final disassembly. Start with `mov r0, 6`. The pinned registry gives these illustrative spellings.

| Target | Assembly |
|---|---|
| x86-64 | `movq $6, %rax` |
| AArch64 | `ldr x0, =6` |
| RV64 | `li a0, 6` |

Explain pseudo-instructions, literal pools and what the assembler can still choose. Show actual compiler output for the player's program.

### 46 · Where did my registers go?

Make the Portability Ledger an interactive instrument. Tap a portable register to reveal its mapping, role and availability. Keep target-specific extras labelled separately.

| Portable | x86-64 | AArch64 | RV64 | Thumb | PTX |
|---|---|---|---|---|---|
| R0 | %rax | x0 | a0 | r0 | %rd0 |
| R1 | %rcx | x1 | a1 | r1 | %rd1 |

Explore absent and reserved registers, return values, scratch space, implicit clobbers and virtual GPU registers. Separate a fixed binding from the allocator's choice for a symbolic value. Inspect which additional registers the allocator actually uses.

### 47 · The cost of an instruction

Follow the [performance portability sequence](architecture/performance-portability.md#academy-progression) through instruction selection, register pressure, locality, SIMD, WASM stack ordering and GPU work distribution. Introduce the stack after Volume III and parallel memory access after Volume IV. Revisit these experiments here with the lowering inspector. After the GPU lessons, combine the portable library and the graphics track in **The Universal Renderer**.

Compare register and immediate forms, materialisation, two-address and three-address instructions, ordered operands, hidden temporaries and multi-instruction expansions. Increase register pressure until a spill appears on a supporting target. Compare code size with dynamic instruction counts.

Optimise the same algorithm for two targets. Strict lowering at the pinned revision leaves multiplication by a power of two as multiplication. Let the player propose a shift and check word width, discarded high bits and all observable effects. Measure before rewarding a performance claim. Explore known differences such as PTX unsigned DIV versus signed CPU rows and the absent PTX MOD row.

### 48–56 · Authoring the dialect

Move freely between blocks and equivalent source for supported forms. Preserve source that cannot yet round-trip and explain the limitation before editing.

| Chapter | Language tools | Reason to learn them |
|---|---|---|
| 48 · Giving things names | Register, mnemonic and label aliases, friendly prelude, constants, instruction separators and raw spelling | Read a larger program and rename a role consistently. |
| 49 · Building an image | Sections, globals, directives, data labels, `data {}`, local and global labels | Place code, strings, numbers and zero-initialised storage. Inspect inferred and explicit sections. |
| 50 · Building your own instructions | Sequence and branch definitions, raw and symbolic `defn`, parameters, hygienic local labels | Reuse a block twice without a label collision. |
| 51 · Inline or call? | Inline expansion, `call defn`, explicit calls, typed arguments, `return` and void results | Compare expanded code with a real control transfer. Trace where each invocation resumes. |
| 52 · Symbolic assembly | `let`, typed values, expressions, assignments, compound assignments, register handoff, `pin` and file-wide pins | Compare copying a value with binding a name directly to a register. Inspect allocation and spills. |
| 53 · Structured execution | `when` guards, `loop`, `while`, `break`, `continue` | Recover familiar branches from structured source and predict the next instruction. |
| 54 · Architectural variation | `targ … end targ`, `targ { … }`, implicit and explicit defaults, target rows and branch definitions | Supply a specialised implementation, test the fallback and diagnose an unmatched target with no default. |
| 55 · Taking direct control | Named and anonymous target `raw` blocks, `raw clobbers`, `declarations`, stack reservation | Use target machinery, declare visible effects and identify what the compiler cannot infer. |
| 56 · Crossing language boundaries | `extern fn`, `extern data`, `.export`, typed `.bv` calls, `bad` functions, C ABI and libc linkage | Link a real external routine, pass arguments and preserve promised state. |

Teach the distinction between compile-time target selection and runtime branching. A selected portable default goes through normal checks. Target-owned assembly can leave preservation or stack effects unproven. Check symbolic instruction support per form before offering a puzzle.

### 57 · Proving your program

Begin with a function that returns the correct answer but destroys a register its caller needs. Let the player reproduce the failure, then express the missing promise.

- Introduce positional preconditions and postconditions, inline assertions, validity and preservation. A mapped register alone proves no pointer safe to dereference.
- Set a frame budget, track stack displacement, restore the stack and inspect alignment at calls. Highlight operand roles and implicit clobbers.
- Distinguish a proved property, a counterexample, an unproven obligation, a predicted mistake and an unavailable hardware capability.
- Inspect diagnostic traces and compare instruction, line and override acknowledgements (`^`, `^^`, `^^^`) with named acknowledgements. Acknowledging a prediction supplies no proof and cannot provide missing hardware.

**Graduation · The portable library.** Author reusable routines, specify contracts, compile for supported targets and compare observable results for the declared input domain. Report capability gaps openly.

## VII · Beyond the Processor

Choose specialist campaigns independently once the relevant skills are familiar. Use disposable emulation for privileged CPU work. Identify the selected board, firmware, operating mode and features. Never imply that every target supports every row.

### A · Systems programming

| Subject | New operations | Problem to solve |
|---|---|---|
| Machine entry | `bootstrap`, `bootstrap bad`, entry symbols and stack reservation | Locate the first authored instruction and initialise a usable stack. |
| Waiting and stopping | `HALT` `WFI` | Distinguish a waiting processor from a completed program. |
| Hardware communication | `INB` `OUTB` | Contrast port I/O with memory-mapped UART status and data. |
| Interrupts | `INT` `CLI` `STI` | Observe a software interrupt and changes to interrupt acceptance. |
| Control registers | `READCR` `WRITECR` | Inspect a supported configuration change and its side effects. |
| Memory ordering | `FENCE` | Identify which device-visible operations must be ordered. |
| Address translation | `INVLPG` `TLBFLUSH` | Relate a changed mapping to cached translations. |
| x86 processor modes | `LGDT` `LJMP` | Follow descriptor setup and a mode transition in a machine trace. |
| RISC-V machine state | `CSRR` `CSRW` `CSRS` `CSRC` `MRET` | Read, write and selectively update a CSR, then trace a machine-mode return. |

Open the underlying stdlib definitions for DisableInterrupts, EnableInterrupts, ReadControlReg, WriteControlReg, Park, WaitForInterrupt, MemoryBarrier, InvalidateTlb, LoadGdt and FarJump. Compare inline verbs with aliases and inspect unsupported targets. Use architecture, boot, disk and board-profile facilities where applicable.

### B · Graphics and GPU programming

| Subject | New operations or features | Problem to solve |
|---|---|---|
| Pixels | Framebuffers, pitch and colour formats | Place a pixel in a padded row. |
| Geometry | Coordinates, clipping and transformations | Draw a shape crossing the display edge. |
| Sprites | Transparency and compositing | Restore the previous image after movement. |
| Parallel work | Independent work items | Split an image without overlapping writes. |
| Thread identity | `RDTID` | Assign each thread a local element. |
| Block identity | `RDCTAID` | Prevent different blocks from writing the same region. |
| Synchronisation | `BARRIER` | Inspect when cooperating threads can consume shared results. |
| GPU authoring | PTX rows, virtual registers and kernel parameters | Inspect the kernel interface and target-specific code. |
| Launch geometry | `.blockthreads`, `.sharedbytes` | Choose a block layout and explicit shared storage. |
| Optimisation | Access patterns, divergence and load balance | Compare measured alternatives on a named device. |

Separate PTX emission, assembly by ptxas and actual execution. Mark unavailable hardware evidence explicitly. Reserve a portable SIMD campaign for supported dialect operations. Target-specific vector extensions can be explored separately. Reserve a WASM campaign for genuine `.bad` output support. AssemBLOCK running in a WebAssembly browser runtime establishes only the host environment.

### C · Toolchain engineering

Follow one program from source through lowering, assembly, object files, symbol resolution, relocations and linking. Inspect a raw binary and disassembly, cross-compile it, link an external library and run a supported image in QEMU. Diagnose one output discrepancy and profile one workload. Distinguish compiler choices from assembler encoding, linker relaxation and final device code.

## The Magnum Opus

Either graduation stands alone. Keep working snapshots of student routines. Supply labelled substitutes for skipped material and remove them from the subsystem being assessed before graduation. See the [graduation contracts](implementation/packages/capstones.md) for evidence requirements.

### I · An original isometric park

Draw a pixel, a sprite, a tile and an occluded scene. Pick tiles, validate ride placement and connect paths. Model guests in memory, route them around obstructions, seat them on rides and reconcile the economy. Combine packed tile data, arithmetic, branches, reusable simulation routines, graphics and pathfinding. Save, reload and replay a scenario. Profile thousands of visitors and improve a measured bottleneck without changing the outcome. Build an original playable park with its own art and rules.

### II · A bootloader

On a documented emulated board, trace reset to authored entry, place the image, initialise memory and stack, and communicate with a device. Load a separate payload, validate its layout and reject damaged or overlapping images. Transfer control under an explicit handoff contract. Show both a PC trace and output unique to stage two. Change stage two independently and repeat.

### III · The optional reunion

**Boot your own game.** On a supported emulator, initialise a display and timer and run a portable subset of the park without the hosted application. Identify which routines carried over and what still depends on the platform.

## Keeping coverage honest

The chapter tables assign all **94 registered operations** to introductions across x86-64, AArch64, RV64, Thumb and PTX at Briev revision `5c0087736`. The total is the union across families. The language topics also cover symbolic assembly, target selection, raw boundaries, verification, interoperability, the standard library and image construction. Registry coverage alone cannot establish that every language form, target combination or learner interaction works.

Primary references at that revision are the [ISA registry](https://github.com/Randozart/briev-lang/blob/5c008773692ddf2fc330319ef7df3bb41ea49e0d/config/bad-isa.dbvl), [register bindings](https://github.com/Randozart/briev-lang/blob/5c008773692ddf2fc330319ef7df3bb41ea49e0d/config/bad-registers.dbvl), [dialect guide](https://github.com/Randozart/briev-lang/blob/5c008773692ddf2fc330319ef7df3bb41ea49e0d/docs/architecture/bad-dialect.md) and [Portability Ledger](https://github.com/Randozart/briev-lang/blob/5c008773692ddf2fc330319ef7df3bb41ea49e0d/docs/architecture/bad-portability-ledger.md).

During implementation consume `brievc bad --portability --format json` at build time. Keep a versioned coverage manifest keyed by canonical operation, with separate records for syntax, aliases, library routines and tools. Each operation should point to its Ki demonstration, Shō practice, Ten counterexample, Ketsu transfer test, later applications, supported targets and executable verification. Track planned, authored, compiled, executed and playtested evidence separately. Report new, removed and unmapped rows, stale lesson references and changed target support. A newly registered instruction should immediately show up as missing curriculum content.

For each playable job record prerequisites, goal, input domain, preserved state, new instrument, feedback, optional hints and scoring. Verify a reference solution, a different valid solution where possible, the tempting wrong solution and a changed-input transfer case. Distinguish simulator evidence from actual compiler, emulator or hardware runs.

## First delivery · One chapter, thirteen puzzles, one instruction

Build Chapter 1 as a complete experience before expanding. Include the redesigned screen, interactive discovery, animated register transfers, immediate feedback, persistent drafts, replay, mastery stars and equivalent keyboard, portrait and reduced-motion flows. Validate the Workbench handoff with the same inputs and trace.

Observe a first-time player without coaching. Can they find MOV, predict a write, recover from losing a value, solve the swap and carry the insight into a rotation? Can an experienced player skip ahead and return without losing work? Ask which puzzle made them want another and where they wanted to stop.

If players can follow a cue but cannot repair a fresh overwrite, or if they spend the twist hunting for the right control, revise the pilot before introducing ADD. Passing automated tests establishes behaviour. Enjoyment and understanding require playtesting.

## Historical delivery notes for Chapters 15–17

The editable sequence above supersedes the original exercises and constraints below.

### Chapter 15 · Equal or different

Assignments 94–97 use two registers and the existing finish and relay flags.
The first prediction repeats with a changed R1. Both predictions must be
correct before completing the tape. Later assignments let the learner
change the pair or replay the first failing case. JEQ and JNE read the
current values directly. Step reports the decision and highlights both
reads. No register is written. A fixed bypass line would imply the same
route on every run, so conditional programs use the PC highlight instead.

Allow one forward comparison and one optional forward JMP. The final
assignment needs a calculation on each side and a shared landing. Either
branch polarity and either operand order can solve it. Grade on eight pairs
including equal values, zeroes and negative values. These are sample checks.
Keep incomplete drafts editable and suppress execution and export until
every target resolves to a later executable block. Labels take no step.

### Chapter 16 · Greater and smaller

Assignments 98–101 introduce signed `JLT`, `JLE`, `JGT` and `JGE`.
The shared branch engine compares `academySignedWord` values, so the high
bit is a sign rather than a large magnitude. The first assignment predicts
the path after `JLT` for −4 and 1, then for 4 and −1. Those two pairs make
the signed ordering visibly different from the raw bit order. Step reports
the signed relation and the PC movement while marking both reads.

Assignment 99 changes the strict starter to `JLE` so equal values also skip
the clear. Assignment 100 changes an inclusive starter to `JGT` so an equal
pair does not clear R1. Assignment 101 starts blank and classifies R0 against
R1 into R2: 1 when smaller, 0 when equal, 2 when greater, then rejoins.
It allows two comparisons and two forward joins in a three-register layout.
The command picker exposes a third name, `check`, alongside `finish` and
`relay`. Earlier chapters remain limited to one comparison and one JMP.

Eight fixture pairs cover equal positive and negative values, both signs,
and the 32-bit boundaries. The grader rejects self-comparisons, unconditional
shortcuts and programs without the two decisions needed for classification.
Equivalent branch polarity and operand order remain accepted. Labels take
no step, and unfinished routes remain editable without export or execution.

### Chapter 17 · Unsigned territory

Assignments 102–105 introduce unsigned `JLO`, `JLS`, `JHI` and `JHS`.
They reuse the exact eight boundary pairs from Chapter 16 so the same bits
can be compared under both interpretations. Unsigned order is computed from
the sign boundary without constructing a value above the signed range. A
negative register holds a high bit, so it is above every non-negative value.

Assignment 102 predicts the path after `JLO` for −4 and 1, which is now a
fall-through, then for 4 and −1, which jumps. Step prints both unsigned
decimals, for example `Unsigned 4294967292 > 1`, and the PC movement.
Assignment 103 repairs a strict starter to `JLS` so equal values stay alive.
Assignment 104 repairs an inclusive starter to `JHI` so equal values keep R1.
Assignment 105 starts blank and classifies unsigned order into R2, then
rejoins. It uses `JHS` for the inclusive high check and `JHI` for the strict
upper case.

The unsigned capstone uses three registers, three label names, two
comparisons and two forward joins just like the signed capstone. The same
fixture pairs therefore produce visibly different verdicts. Signed −4 is
smaller than 1. Unsigned −4 is 4,294,967,292 and is greater than 1. Labels
take no step, and unfinished routes remain editable without execution or
export.

## Cumulative tools and cost goals · 29 December 2026

The first leg of the [programming review](academy-programming-review.md)
retains the current assignment IDs. A direct start includes the tools
introduced through that assignment. Solve it to carry those tools back
to earlier jobs on this browser. The previous best programs supply the
starting point for profiles saved before this change. The picker offers
quick picks and a group filter. Search quick picks to find any learned
mnemonic or category. Search within a selected family to narrow it.

The switch exercises still edit one literal. Ten tickets without MUL and
Half the adjustment show their explicit subsets. Flip it back and the six
timing jobs require linear execution because the intermediate state is
part of the assignment. The goal shows the forward route limits.

| Assignment | Maximum steps for two stars | Maximum steps for three stars |
|---|---:|---:|
| Express delivery | 3 | 2 |
| The shortest route | 4 | 3 |
| Settle the accounts | 5 | 4 |

Correct programs earn at least one star. These three jobs measure the
longest executed path across eight input pairs. Labels and skipped blocks
take zero steps. NOP costs one. Other editable jobs use stored block count,
including labels. The result shows both measurements. Neither measures
native processor cycles. Additional resource goals remain planned.
