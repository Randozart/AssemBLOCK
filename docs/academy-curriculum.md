# Academy · From one register to a working machine

**29 December 2026 · Proposed revision.** Read the [review of Chapters 1–17](academy-programming-review.md) before planning Chapter 18. It covers independent programming, cumulative tools, grading and the proposed replacement for the first five flow chapters. The current assignments remain playable.

[Implementation roadmap and DeepSeek handoff](implementation/ACADEMY.md) · [Checked package queue](implementation/DEPENDENCIES.md)

**26 December 2026 update.** The [seven-volume Academy design](academy-design.md) now governs player progression, interface and pilot scope. Keep the earlier sequences below as an exercise bank and detailed acceptance material. The thirteen MOV puzzles precede ADD. Guess graduates Volume III. The redesigned campaign starts fresh. The progress-preservation guidance below describes the previous campaign.

Proposed teaching sequence, 21 December 2026. [Design plan](plans/2026-12-21-201915-academy-curriculum.md) · [Academy and Workbench](decisions/2026-12-26-academy-workbench.md) · [Engineering milestones](implementation/ROADMAP.md)

**A graduate can predict what the machine will do next, write a program to change it, and explain why the same work can look different on another processor.** Both graduation projects start with the same small computer. A learner can pursue either or both.

## How a lesson plays

A visitor taps the gate. The counter already says 7. A broken block leaves it at 1. Let the player step it, see the old value disappear and repair it. Try again with 19 visitors. Now give them a reset button to implement. The very operation that broke the counter is exactly what reset needs.

- Put the starting values, goal and things to preserve beside the blueprint. Introduce a new word at the object it names. Example — “A register is a small storage location inside the processor. This one is named r0.”
- On the first use of a gesture, point to the actual control with an anchored instruction and a persistent high-contrast outline. Offer Pulse / Steady / Follow device here. Pulse is the default. Follow device suppresses motion under reduced-motion preferences. A steady cue must communicate the same action. Dismiss on action, restore on request. Never require opening the manual. Highlight how to edit operands, leave the choice to the player.
- Step shows reads, then writes, then the next block. Run checks automatically. On failure open a replay of the first failing input with expected and observed state. Identify a causal instruction only when the trace supports it. Reset restores inputs, Undo edits the program. Neither erases a working solution.
- Introduce one new idea in a working example, let the learner repair a related example, then build independently with changed inputs. Vary this rhythm. A prediction can be a tap on the next block followed by Step. No compulsory text quizzes. Hints progress from observation to rule to a worked *different* example.
- Keep the register strip, canvas, Add Block, Step and Run in place. Reveal only relevant instruments. On phones open detail over part of the canvas with a one-tap return to the same selection and zoom. Never change editors at Inventory. Keep earlier tools available and let the learner save and reuse their own routines.
- In the sequences below each arrow is a separate playable assignment. Split further if a task needs two unfamiliar ideas. Exit problems start without a prescribed solution. Accept any program satisfying the published contract.

## I · The first program

Use small nonnegative inputs with exact results at first. Show only the registers needed. r0 and r1 are names in the teaching machine. The numbers in them change. The names stay put.

| Order | Assignment | Observation to make possible |
|---|---|---|
| 1 | Put 6 in r0. | MOV writes a value. Step lights the destination. |
| 2 | Keep the 6 and put 9 in r1. | The next block runs after the first. Each register retains its own value. |
| 3 | Copy an unknown ticket price from r0 to r1. Keep both. | A register source supplies its current contents. Copying leaves the source intact. |
| 4 | Change the price after taking a copy. Keep the receipt at the old price. | A copy is independent. Replay the two writes in reverse order. |
| 5 | Repair the visitor counter above. Supply one arrival in r1. | MOV replaces. ADD reads both inputs before writing the sum. Show the old destination as a read only if it is an operand. |
| 6 | Reset the counter when the park closes. | Reuse MOV by choice. Try a nonzero starting count. |
| 7 | Combine two queues. Keep the incoming count. | Change both inputs between runs. A fixed total fails. |
| 8 | Double a changing ticket price without touching the other register. | A value can supply both reads. |
| 9 | Remove departing visitors. Then calculate change from a payment. | SUB has an operand order. Use affordable prices throughout. |
| 10 | Charge for two tickets and leave the price intact. | Plan where temporary results live. Reveal a third register if needed. |
| 11 | Swap two unknown counts without losing either. | An overwritten value is gone unless saved. This is a placement challenge. |

**Implemented slice · START-001.** The first four MOV investigations ship as assignment indices 11–14 (`start-mov-write`, `start-mov-keep`, `start-mov-copy`, `start-mov-copy-change`) while the legacy campaign keeps its original indices 0–10 until the START-004 cutover. Each opening job offers **MOV** immediate and **MOV copy** as distinct picker choices; no ADD, width or flag concept is exposed. The copy fixtures include zero and unequal sentinels, and reversed operands or a hard-coded receipt earn zero stars because the receipt is a required output, not a preserved bystander.

**Implemented slice · START-002.** Opening arithmetic ships at indices 15–18: `gate.arrival` (broken counter starter repaired with ADD), `gate.reset` (deliberate MOV reset), `queue.join` (changing-queue addition) and `double@2` (the prior Double contract integrated as a new version). `double@1` remains at index 1; selection, lookup, grading and storage keys resolve by `(id, version)`. The counter fixtures include the handbook's five cases and a 279-pair model test; fixed totals and changed preserved inputs fail. MOV, MOV copy and ADD are available, while SUB, width flags and stack concepts stay hidden.

**Implemented slice · START-003.** Opening subtraction and scratch work append at indices 19–21: `gate.change` teaches ordered subtraction with exact payment, surplus, free-ticket and unequal examples; `start-r2-backup` introduces logical **r2** as real third-register storage and requires copying before overwrite; `start-swap` swaps equal and unequal pairs through r2. The simulator, flow, project format, source emission, picker and trace all track r2 end to end as `r2`, AArch64 `x2` and RV64 `a2`; it is never aliased to r0. Template parameter placeholders moved to an explicit 10–12 sentinel range so concrete r2 cannot collide with definition parameters.

**Arithmetic workshop.** Make three equal groups by adding → price a variable number of tickets with multiplication → distribute whole groups into cars → report leftover riders. Give only positive divisors. Use explicit quotient and remainder semantics. If a target lacks a direct operation, keep that workshop in the teaching model until lowering is supported. Revisit multiplication as a loop later.

**Implemented slice · BITS-001.** Three opening workshop jobs append at indices 22–24: `workshop.price` (MUL), `workshop.cars` (DIV) and `workshop.leftovers` (MOD into r2). Fixtures cover zero riders, exact multiples, leftovers, a free price and the largest declared 108-credit product; no fixture divides by zero. The picker introduces one operation per stage and carries earlier tools forward. MUL and DIV use direct target instructions; AArch64 MOD lowers to SDIV plus MSUB and rejects an aliased destination explicitly rather than emitting a wrong sequence. Signed MIN ÷ −1 and division by zero fault before any write.

**Inside the register.** Light individual lamps → discover the weights 1, 2, 4 and 8 by changing one lamp at a time → make 6 in four bits → read an eight-bit byte → group four bits per hexadecimal digit → match 0x26 to 38. Bind all displays to the same value. Four lamps may be a magnified slice. Label the actual machine width.

**Implemented slice · BITS-002.** The Developer word calculator now includes a preview-only bit builder over the active 8/16/32-bit value. Every bit is a keyboard-focusable toggle grouped into labelled nibbles with its hex digit and byte slice. Toggling updates the builder’s signed/unsigned decimal and full-width binary/hex displays without editing the program or attempts; Step and Run then overwrite the same tiles from the written r0 value. `0x26` renders as `00100110` at 8 bits and `0000000000100110` at 16 bits. Out-of-width stored values, 64-bit slices and invalid bit indices fail explicitly instead of truncating.

**Shifts.** Move one lit bit left → shift 6 to 12 → shift 13 right and account for the lost 1 → pack two four-bit ride settings into one byte. Before packing, teach AND by isolating one setting, OR by switching one on, XOR by toggling twice and NOT by inverting a fixed-width display. Extract either setting without disturbing the other. Animate bit positions and show the zero entering. Offer static before/after frames.

**Implemented slice · BITS-003.** `SHL`, `SHR` and bounded `NOT` join `AND`, `OR` and `XOR` in the instruction catalogue, simulator and both target emitters. `SHL`/`SHR` take a count register; count 0 is identity and negative/at-width/beyond counts fault as `illegal-shift` without writing. AArch64 lowers to `lsl`/`lsr`/`mvn` and RV64 to `sll`/`srl`/`xori -1`. The bit builder adds static Before/After movement frames, a neighbor rule, preview actions for all six operations and a shift-count field. `6 << 1 → 12` and `13 >> 1 → 6` show the zero entering the vacated edge; motion preferences do not hide the frames. The pure frame model and tests cover every 16×16 nibble pack/unpack pair and all throwaway bits.

**Finite numbers.** Only now try 128 shifted left in eight bits → add one to 255 → repeat in sixteen bits → interpret 11111111 as unsigned and two’s complement → step 127 + 1 and compare it with 255 + 1 → compare logical and arithmetic right shift of −4. Distinguish the mathematical answer, stored bits, unsigned carry and signed overflow. Reintroduce Calculator here. Label model indicators separately from physical flags.

**Implemented slice · BITS-004.** A new *Opening · Finite width* chapter follows the arithmetic workshop with three jobs. `width.wrap` adds r0 and r1 at 8/16 bits so the stored result wraps while carry records the extra unsigned bit; `width.sar` introduces arithmetic right shift (`SAR`) with sign fill and preserves the count in r1; `calculator@2` restores the legacy Calculator challenge as a versioned opening capstone with 8/16-bit unsigned-wrap, signed-overflow and mixed fixtures. Legacy `calculator@1` remains unchanged. `SAR` lowers to `asr` on AArch64 and `sra` on RV64, and the bit builder contrasts it with logical `SHR` using static sign-fill frames. Carry and overflow remain explicitly undefined (`—`) for moves, bitwise work and shifts.

**Build the chip view as you go.** A copy reveals two storage cells and a read/write path. ADD reveals the arithmetic logic unit (ALU). Route the same inputs through addition and subtraction. Use one-bit sums to discover carry, then link four columns. Select which register receives the result. Add an instruction address, instruction memory and a decoder when the learner asks how the processor selects the next block. Trace fetch → decode → read → execute → write if needed → choose next address. This is an instructional model. Step means one logical operation. Physical clocks, pipelines and generated instruction counts come later.

**Implemented slice · CHIP-001.** The Inspect panel now offers a collapsible **Inside the processor** lens from the finite-width chapter onward (and in Developer). Its Data path stage follows the selected block's latest Step: register reads (including both lanes of an aliased ADD), ALU or MOV-register bypass path, writeback and logical slot transition, with label/jump/branch steps marked write-free. A one-bit full-adder stage shows every input triple and carry-out as majority; a four-bit ripple stage chains carry across four columns with toggleable nibble bits and presets; a Fetch/decode stage lists the six logical phases without inventing clocks, pipelines or physical addresses. The stage and selected-block anchor survive collapsing. Values use the active fixture's width and signedness, so unsigned 8-bit `255` is never displayed as its internal signed `−1`.

**Implemented slice · PATH-001.** A new *Opening · Next and detours* chapter appends indices 28–30. `path.next` contrasts two ordered writes and a wrong-order starter; `path.address` asks for a label before the final write and shows that the label costs no executed step; `path.detour` gives a reset-block starter and asks for a label plus unconditional `JMP` to skip it. Labels are skipped by execution, replay and inline expansion, never consuming a unit or event; jump targets resolve by stable label identity rather than a row index; the PC marker follows the stable instruction ID; and duplicate or unresolved label diagnostics point at the source edit.

**Implemented slice · PATH-002.** A new *Opening · Compare and choose* chapter appends indices 31–33. `path.compare` introduces a relational branch and fall-through with an always-zero starter; `path.choose` introduces `JEQ`/`JNE` only after the relational form and asks the learner to qualify equality from both signed and unsigned views; `path.rejoin` gives an open-then-close starter and requires a branch, detour and one shared exit so the later write cannot close the gate. The machine lens previews the selected branch's relation and taken/fall-through successor from the active fixture and projects committed branch events from their before-state. No persistent flags are invented: the relation is computed for the branch, and equality qualification is shown explicitly.

**Implemented slice · PATH-003.** A new *Opening · Independent programs* chapter appends indices 34–36. `booth.pay` gives a blank ticket-booth track and asks for a conditional subtraction that leaves a short wallet unchanged and preserves the price; `capacity.placement` is a blank placement challenge that admits a whole group only when arrivals fit capacity, preserves both inputs and routes both outcomes to one shared exit; `guess.classify` reuses the six seeded Guess fixtures and asks for the low/exact/high classifier while preserving the secret. Browser grading applies the same structural checks and reports job-specific failure text for fixed verdicts, mutated prices and fall-through corruption. The legacy Guess job and all prior attempt keys remain unchanged.

**Implemented slice · PATH-004.** A new *Opening · Loops and input* chapter appends indices 37–41. `djnz` introduces a decrement-and-branch backward edge with explicit zero-trip guards; `loop.countdown`, `loop.sum` and `loop.multiply` teach progress, an empty queue and repeated addition. `io.double` introduces a bounded input stream and output log, and `guess.interactive` reuses the classifier form with the stream stopping on an exact verdict while preserving the secret. `runStream` distinguishes terminal halt, exhausted input, budget exhaustion with state intact and faults, and replays deterministically from Reset. No target-specific I/O opcode is claimed.

### Control flow, one decision at a time

1. **Next.** Predict which of two writes survives. Step moves a marker called the program counter (PC). Ordinary execution continues in order.
2. **Address.** Name a destination with a label. Insert a block above it. Observe that the name still identifies the destination. A label consumes no execution step.
3. **Detour.** Make an unconditional jump skip a reset. Move its destination and predict the result.
4. **Compare.** Inspect two unchanged registers and a relation for smaller, equal and larger inputs. Use a comparison preview if the portable machine combines comparison and branch. Never invent a persistent flag.
5. **Choose.** With destinations provided, route matching passes to the open gate. Step both cases. “7 ≠ 6. Jump skipped. Next block closes the gate.” Name this continuation *fall-through*.
6. **Rejoin.** Repair a gate that opens and immediately closes. Keep both outcomes and reach one shared exit. Introduce an explicit exit only if the execution model needs one.
7. **Boundary.** Admit a guest who can afford the ticket. Try one credit short, exact and one over. Later revisit this comparison with signed temperatures.
8. **First independent program — ticket booth.** Start with wallet and price. On success deduct once. On refusal leave the wallet intact. Always preserve price. State the valid range and test exact payment, surplus and shortage. Give a blank track. Accept different control-flow shapes.
9. **Three paths.** Build the existing Guess classifier. Low, equal and high produce 0, 1 and 2. Preserve the secret. Show the path for each case. Call it a classifier until it actually accepts repeated guesses.
10. **Repeat.** Step a backward jump under a bounded runner → decrease a counter → stop at zero → handle zero trips → sum a queue → implement multiplication by repeated addition. Explain what stays true each trip and what decreases. A step budget stops the simulation safely. It cannot prove a loop is infinite.
11. **First interactive program.** Introduce a supplied input stream and output log separately. Build Higher or Lower. Try an immediate win, repeated misses and end of input. Trace the same code over different data.

## II · What makes it assembly?

Open the learner's own booth beside its emitted .bad. Select a block to highlight its source. Use the same input everywhere. Introduce a concrete target now and revisit it after memory and calls. Every row below is a sequence of jobs with a new counterexample.

| Question | Playable investigation | Exit evidence |
|---|---|---|
| What does the chip understand? | Match an operation to its operands → change one operand and inspect encoded bytes → separate labels from bytes → disassemble the result. | Identify opcode and operand fields in one documented encoding. Explain why a label can move without becoming a CPU operation. |

**Implemented slice · ISAED-001.** The Inspect panel now includes a *From blocks to bytes* encoding fixture for the ticket-booth program. It shows a trusted AArch64 and RV64 assembly with real bytes, addresses and disassembly from the cross assemblers, maps each row back to its source block, and distinguishes assembled evidence from a source preview. Documented fields decode directly from the bytes: AArch64 `Rd`, `Rn`, `Rm`, `cond`; RV64 `rd`, `rs1`, `imm`, `opcode`. The register note demonstrates logical-to-physical aliases and why physical RV64 `x0` is read-only zero and cannot stand in for logical `r0`.

**Implemented slice · ISAED-002.** A *Port the booth* comparison now follows the encoding fixture. It shows AArch64 flag-based `cmp`/`b.lt` and RV64 register `blt` arms over eight boundary cases, with per-case `r0`/`r1` agreement. Normal arms match; a changed RV64 arm (`bgt`) locates the first divergence at surplus payment (`AArch64 2` vs `RV64 9`); an unavailable arm reports unavailable and makes no equivalence claim. The full `targ` override and portable fallback are retained in view. Real QEMU smoke runs validate every boundary fixture's output and preserved `r1` on both targets, plus a `targ` override exercise and changed-arm divergence. The report explicitly states that examples are observational, not a proof of equivalence or speed.
| What is an instruction set architecture (ISA)? | Trace a portable copy on AArch64 and RV64 → inspect physical register names → try writing RISC-V x0 → inspect a register copy expressed as ADDI with zero. | Explain why portable r0 cannot simply mean physical x0. Distinguish aliases from hardware instructions. |
| Where did the comparison go? | Follow the booth on AArch64 through CMP and a conditional branch → follow the RV64 register branch → reverse the operands and check equality again. | Identify which target reads condition flags and which compares inside the branch. Match observable results despite different instruction counts. |
| How much fits? | Compare a small constant with one requiring several instructions → inspect 32-bit writes in AArch64 W/X views → compare RV64 word operations and sign extension → try a high bit in a signed and unsigned branch. | Predict upper bits for a named operation and explain a portability bug. |
| What does .bad promise? | Keep a common operation → inspect generated target code → try a missing feature → add a target-specific `targ` arm with an explicit portable fallback where supported. | Compare outputs, preserved state and errors on boundary inputs. Show unsupported targets honestly. Passing examples alone cannot establish equivalence. |

Keep a learner-facing ledger of portable semantics, actual compiler output, disassembly, execution trace and optional hardware measurements. Mark unavailable columns. Observe the current compiler before writing a target-specific answer key. A portable block can emit zero, one or several physical instructions.

## III · From values to systems

| Chapter | Jobs in order | Independent check |
|---|---|---|
| Bytes and addresses | Read one numbered cell → distinguish its address from its contents → store one count → load, add and store → refuse a sale without a write. | Update one chosen counter and preserve its neighbors. Show a memory strip expanding below the same registers. |
| Layout | Combine bytes into a word → reverse the byte order → inspect aligned and misaligned examples under a named target → follow a pointer → calculate base plus index times stride → apply a field offset → check bounds before access. | Inventory. Change record 7, then a different record. Test first, last and invalid indices. Introduce watchpoint and rewind in separate repairs. |
| Algorithms | Walk an array → find the first match → handle no match → count reads as size doubles → maintain a sorted table → halve a search interval. | Explain why binary search needs order, compare work on tiny and large tables and choose a strategy. |
| Routines | Name a reused block → inspect inline expansion → call and return → save a return address across a nested call → pass inputs and return a result. | Extract ticket pricing. Show how a second call can destroy a live value. |
| Stack and ABI | Reserve storage → push and restore → inspect stack pointer and frames → balance every return path → diagnose empty pop and exhausted space → obey alignment and register preservation. | Call pricing from a supplied caller that checks the target application binary interface. Compare AArch64 link register with RV64 return-address convention. |
| Building a program | Split modules → inspect symbols, code, constants, initialized data and zeroed storage → relocate a reference → resolve an external symbol → inspect entry and exit. | Link a ticket booth and inventory routine at two legal addresses. Explain what a loader must supply. |
| Data structures | Allocate from a bounded arena → reuse released slots → detect stale handles → implement a FIFO queue → wrap a ring buffer → distinguish full from empty. | Seat guests in arrival order through wraparound and a full queue. Account for memory use. |
| Devices and time | Read a button → distinguish press from held state → poll a ready bit → emit a character → advance by timer ticks → record inputs and replay. | Replay the same gate events with different redraw schedules and identical totals. Distinguish simulated time from host time. |

**Implemented slice · DATA-001.** A new *Opening · Memory sidecar* chapter appends indices 42–45 beside the existing track: `memory.load` reads cell 3's byte 37 from address 0x1003 into r0 without touching storage; `memory.store` writes r0=58 into cell 2 at 0x1002 while preserving r0 and every neighbor; `memory.rmw` loads cell 1 (20), adds r2=5 and stores 25 back; `memory.sale` commits a request of 2 from stock 3 (→1, r0=2), then refuses request 5 with cell, r0, r1 and r2 unchanged. The numbered strip displays cell number, data, hex and address as separate fields, persists the selected cell per job, and uses the immutable address-space/delta model rather than a replacement lab. Invalid addresses and out-of-range values fault without partial mutation; the sidecar's instructions remain outside the `.bad` program model until DATA-003 makes the record updates block-authored.

**Architecture electives** open when their prerequisites exist. Use real tools only for supported profiles. Others require new adapters and documented fixtures.

- After arithmetic, port a destructive two-operand x86-64 add while preserving both inputs. After calls, compare a stack return address with a link register. Name the ABI separately from the ISA.
- After memory, inspect a WebAssembly operand stack, locals, structured branch depth and linear memory. Translate the booth. Distinguish the operand stack from a function call stack.
- After arrays, follow a cache line through row and column traversal. Predict locality, measure separately, then batch pixels into SIMD lanes with a scalar tail. Compare feature availability and fallback semantics. Distinguish instruction count, latency and throughput.
- After ticks, interleave two updates that lose a sale → give one owner the queue → compare synchronization primitives and ordering on specified profiles. For GPU work map pixels to threads, inspect divergent paths and compare memory access patterns. Keep parallel work elective.

## IV · Two independent graduations

Both build on the shared machine. Keep working snapshots of student routines. Provide tested substitutes for skipped chapters and mark which parts the learner authored. Remove substitutes from the assessed subsystem before graduation. A named project is a sequence of small edits, repairs and independent builds.

### Original isometric park simulator

1. **One pixel to a screen.** Locate a pixel by pitch → fill a row → clip a rectangle → draw a transparent sprite → restore only changed regions. Render a ticket queue from its live records.
2. **A game that can be replayed.** Read controls → integrate fixed-point movement → resolve collision → separate simulation ticks from rendering → generate a timed sound → build a tiny catching game. Replay under different frame rates.
3. **A buildable world.** Project grid coordinates into isometric screen space → pick a tile → handle elevation and occlusion → validate footprints and connected entrances → charge only for successful placement. Build a path and one original ride.
4. **Guests with reasons to move.** Model guest states → explore a graph with a queue → reconstruct a shortest unweighted route → add costs and a priority queue → invalidate a blocked route → spread searches over ticks. Demonstrate a stranded guest recovering.
5. **An operating park.** Seat and unload riders → model capacity and waiting time → reuse the booth → balance ledgers → add weather and demand → inspect a day's operating result. Build an original playable scenario with a win condition.
6. **A durable world.** Serialize fixed fields → version a save → validate lengths and references → recover a previous generation → replay recorded inputs and locate the first divergent tick.
7. **Ship.** Profile a small correctness fixture and a 5,000-guest recording. Find a measured bottleneck, preserve behavior through an optimization, rebuild and export independently. Report machine, workload and frame budgets. Use original art, scenarios and code.

### Bootloader in system emulation

1. **Remove the host.** List services the hosted booth took for granted. Choose one documented QEMU board and firmware configuration. Trace reset, any firmware, first learner instruction and privilege level. Distinguish reset PC from image entry.
2. **Place the image.** Read the board map → reserve RAM and device ranges → lay out sections → align entry and stack → initialize data and clear zeroed storage. Diagnose overlap and wrong entry using a map and trace.
3. **Speak to the board.** Read a documented device status register → poll with a bound → write one serial byte → print a stage-one marker. Show device side effects alongside ordinary memory.
4. **Load something separate.** Read a payload from the documented emulated source → parse a small header → validate range, length, alignment and integrity before copying → reject missing, damaged or overlapping images. State what integrity checks can establish.
5. **Hand off.** Agree on entry registers, stack, memory ownership and interrupt state. Transfer control. Require a PC trace and unique second-stage output. Rebuild only stage two with a changed marker. A greeting from stage one earns no handoff credit.
6. **Optional reunion.** Initialize a supported framebuffer and timer, then run the park's portable drawing routine and tick counter. Explain remaining platform dependencies. Keep all exercises in disposable emulation.

## Placement, progression and evidence

- Open every chapter for inspection and direct entry. Label assumed skills with links to the shortest relevant practice. A learner may skip freely. A chapter challenge can establish mastery without completing all practice. No stars for unseen work.
- Example placement challenge after control flow — given capacity and arrivals, admit the whole group only if it fits. Preserve arrivals. Try empty, exact, spare and insufficient capacity. A failed equality case offers the boundary exercise and a return to the saved challenge. Accept alternate implementations. Test input ranges and preserved state are public.
- Track attempted, completed and demonstrated skills separately. One star for a correct solution, later stars for stated optional goals such as reducing scratch storage or executed steps under a named cost model. Never reward guessing quickly or withholding a request for help.
- Preserve old assignment IDs, versions, stars and attempts. Map prior passes only to skills actually checked. Keep old solutions replayable. Offer a fresh copy for revised contracts. Keep Developer unrestricted.
- Each authored job needs prerequisites, a goal, input domain, preserved state, new instrument, fixtures including a tempting wrong solution, trace feedback, hints and a transfer test. Verify reference and alternative solutions, reject the tempting error and check keyboard, touch, reduced motion and narrow screens.

## Delivery and open evidence

Historical delivery proposal from 21 December, superseded by the [MOV pilot](academy-design.md). Start with assignments 1–8 and the counter repair. Test with first-time learners without coaching. Can they find Add Block with the manual closed, explain replacement versus addition and independently preserve a changing input? Repeat later with a different context. If they can follow highlights but cannot fix a new overwrite, revise the tasks before expanding. Test direct entry separately with experienced users. Next deliver arithmetic and bit visualization, then the booth, then architecture comparisons and the Inventory migration. Existing lab functionality alone does not demonstrate learning.

Evidence reviewed 2026-12-21 at baseline 7b45e2d. [assignmentAt](../src/academy.bv) places width flags, Guess and indexed Inventory consecutively. [The view](../index.rbv) defaults unsaved guidance motion to Pulse while explicit Follow device respects reduced-motion preferences. The user's actual device setting is unknown. [Emitter](../src/emit.bv) contains distinct AArch64 and RISC-V branch paths. [Graduation contracts](implementation/packages/capstones.md) define park and handoff evidence.

[Nand2Tetris project 4](https://www.nand2tetris.org/project04) pairs symbolic programming with assembled machine code. [Project 5](https://www.nand2tetris.org/project05) exposes CPU and computer construction. Borrow the connection between programs and hardware while deferring detailed chip construction to avoid delaying first play. The [RISC-V base ISA, conditional branches](https://github.com/riscv/riscv-isa-manual/blob/main/src/unpriv/rv32.adoc) explains combined comparison and branching. This limits how far a universal flags metaphor can go. This is a proposed sequence. No learner study, target conformance sweep or board selection was performed.
