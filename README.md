# AssemBLOCK

Open **Academy** to learn assembly or **Workbench** to build a project. Academy starts on the [seven-volume course map](docs/academy-design.md). Choose **Start**, **Continue**, or jump to any of 86 puzzles. Volume I covers MOV through DIV and MOD. Volume II opens with **The binary machine**. Tap switches to build a MOV, then step through programs to see R0 change. **The switchboard** introduces masks with AND, OR and NOT. **The reversible switch** adds XOR, and **Sliding numbers** teaches SHL and SHR. **Negative space** introduces signed readings and SAR. **Smaller containers** covers extending bytes and halfwords. **Beyond the register** covers both halves of a product and ends with the control panel graduation. **Puzzles** reopens the map. Stars, drafts and your current assignment are saved in this browser. Chapters marked **Coming later** are previews.

Academy and Workspace share the Blueprint look by default. The Workspace theme menu also offers Field Manual and Digital Field Manual and remembers your choice in this browser.

## Building a value pipeline

Open **Workbench → Pipeline**. The first example starts at 3. ADD 2 passes 5 to MUL 8, then XOR 2 turns 40 into 42. Select MUL and move it up to see why the order matters. Set a seed or operand from 0 to 255, choose ADD, SUB, MUL, AND, OR or XOR, then **Update** or **Insert after**. Each of the 1–8 blocks displays its unsigned 32-bit result.

**Four lanes** starts with four consecutive numbers. A number applies across the lanes, while `[delta]` supplies 2, 3, 4 and 5 respectively. **Skip lane 2** keeps the second value untouched. Reuse captions predict which targets keep a repeated right-hand operand in a register for this four-element example. The current Briev backend reloads arrays on direct RV64 chains with at most two distinct operands. Mixed masks leave no spare x86-64 operand register. These are compiler-specific predictions. The browser evaluates values locally and does not run a native compiler.

Scalar and four-lane edits save separately in this browser, outside project JSON and Academy progress. **Import a pipeline** replaces the corresponding draft and accepts the exact exported layout with editable values and stages. **Download .bad** exports a standalone script. Running it requires a Briev compiler with BAD-009 pipeline support (tested with `189ff538d`, newer than the app build pin). Run `brievc bad pipeline.bad --target x86_64 --run` and check the process exit status for the low byte of the first result.

Run `make build` with Git, Bash, GNU Make, flock, tar and Rust installed. The first run builds the commit in `briev.lock` from the local Git history of `../briev-lang` into `target/briev/<revision>`. Set `BRIEV_REPO` to use another clone. Run `make compiler` to prepare it separately or `make build BRIEV_ROOT=/path/to/briev-lang` to test an existing release build. Run `make test` before promoting a new pin. Browser tests also use Playwright from `../briev-lang/node_modules`. Open `build/index.html` locally. For hosting, serve that file and the six files copied from `identity/` together over HTTPS. The manifest supports standalone launch on compatible browsers. Opening the app requires a connection.

## Earlier prototype and regression fixtures

The campaign instructions below describe the legacy test mode. Its assignments are separate from the current Academy.

1. In **Put 6 in r0**, tap **Add a block** and choose **MOV**. Choose a destination register, enter a number and check the preview. Tap **Place block**. **Step** runs one block and highlights its destination. **Run** starts from the selected input, tests the program on every starting input and saves successful attempts automatically.
2. **Next · Two registers** starts three practice steps on that same track. Add another number, combine the two values, then adapt your program to starting values supplied by the machine. Use **Run** and **Continue**. The resulting block carries into **Double r0**.
3. In **Add at different widths**, compare the same inputs on counters of different widths. The field manual explains the instructions and flags with independent examples.
4. In **Guess**, build a comparison tree for a seeded secret in `r1`: return `0` for a low guess, `1` for exact and `2` for high. Replay the low, exact and high fixtures, then inspect the final branch through Graph or a breakpoint.
5. In **Inventory**, inspect record 7, apply a watched quantity update through the 8-byte indexed layout, rewind the store with memory history, and check the 79 unrelated bytes. Out-of-range attempts explain the error and leave the saved best untouched.
6. Saved attempts are separate copies. Reopen one, improve it, and run again. The old copy remains while the best score updates. **Fork copy** creates an independent project namespace without awarding or changing stars.
7. In **Developer**, use **＋ Architecture** to add AArch64, RV64 or both. Click an ADD block, then toggle its target cells (they are only shown while that architecture is enabled). The portable ADD remains visible while LSL or SLLI replaces the corresponding target instruction. Inspect the generated `targ { … }` block in the source panel. Toggle again to restore automatic selection. Removing a track hides its preview and controls while preserving explicit overrides in the source.

## Academy campaign (ACA-001)

[Academy design](docs/academy-design.md) · [Academy curriculum](docs/academy-curriculum.md) · [Implementation roadmap](docs/implementation/ACADEMY.md)

**Planned direction.** [Academy grows into Developer](docs/decisions/2026-12-20-academy-one-editor.md) describes how learners will build a playable simulation in the real block editor. These notes document the original prototype.

Academy opens in **Field Manual**. Use **Theme** to preview **Blueprint** or
**Digital Field Manual**. The choice is saved in this browser and applies in Developer.
Blueprint uses a light workbench with a blue grid inside the editing field.
The live register tiles sit above the program. An inset marker identifies
the last write. In Developer, adding an architecture shows its aliases
on the portable tiles and opens access to a labeled register reference.
The reference lists names without live values. In Blueprint Developer, workspace tools share
the top bar on desktop. Run and Step sit beside the register strip on wide
screens and just below the canvas on phones. Quick blocks live in the
library, and the canvas grows to the available viewport. The Blueprint
zoom buttons scale only the canvas from 50% to 200%. Click the percentage
to reset. Open **Debug** for breakpoints and the execution trace. The panel
also appears during active runs, pauses and unresolved breakpoints.

Toggle **Program**, **Blocks**, and **Inspect** independently. Choose **Show all**
to bring the full workspace back. Developer's −, percentage, and + buttons control zoom and reset it to 100%. Browser pinch and keyboard zoom are also
available.

The program track opens immediately. Tap a placed block to edit its operands,
then **Apply**. Use **Change instruction** to replace it. **Cancel** or Escape
discards the draft. Close the composer to use the selected row’s move or delete
controls. All four programming jobs use the same track and picker. Guess adds
LABEL, JMP, JLT and JGT. Place a label first, then tap its name in a jump’s
target list. Renaming a label keeps jumps connected. Developer retains its draggable toolbox.
Use the plus beside a block to insert before it. **Add a block** opens a
searchable picker at the end of the track. Reset restores the starting values
without removing blocks. The Academy and Developer tabs share edits and undo.

In the opening programming jobs, **New** marks instructions you have yet to
place with the Academy picker this session. Choose one to highlight its fields
and see a worked example. **Hide tip** and **Show tip** toggle the explanation.
The next action appears in the compact **Next** cue with a motion selector:
**Pulse** is the default, **Steady** keeps the outline and guidance without
movement, and **Follow device** respects reduced-motion preferences. After a
failed one-block attempt, the block itself lights up for editing. **Step**
shows the values read before a write and names the next block without saving.
**Run** evaluates every case, shows the first mismatch with its inputs, and
saves the attempt automatically. A later attempt is rescored independently,
so it cannot replace the best result or inherit its stars. If storage is full,
the editor offers **Retry save** and **Export unsaved attempt**. Editing clears
the verdict and keeps saved attempts.

The three practice steps are optional and unscored. They use the normal
project autosave, so changing a block changes the working program. Practice
position lasts for this session. After reload, choose MOV and **Next · Two
registers** to restart practice, or reopen a saved attempt to recover an earlier
solution. Existing stage IDs, stars and attempts are preserved; chapters now open directly.

**Chapter map** and **Saved attempts** open on demand. Every chapter is open from the start. Stars record demonstrated mastery rather than permission to enter. The map can bookmark your current program and return to it after exploring another chapter. A **Challenge** starts the class without guided cues; after a failed boundary, **Practise this boundary** keeps your challenge bookmarked while guided practice opens, and **Return to bookmark** restores the original program.
See the [workbench design plan](docs/plans/2026-12-20-170836-academy-workbench-themes.md)
for the theme rationale and usability checks.

Academy uses the same typed `Document`, editor commands, source emitter and execution module as Developer for its original programming jobs and the opening MOV, arithmetic, subtraction, scratch-register and workshop lessons, plus dedicated Inventory through Save labs. Its campaign contains twenty-five versioned assignments in `src/academy.bv`:

| Stage | Job | Fixtures / goal | Extra stars |
|---|---|---|---|
| 01 | Put 6 in r0 | `r0 = 6` for varied incoming values, `r1` unchanged | preserve `r1`, at most one instruction |
| 02 | Double r0 | `r0 = 2 × input` for 6, 9, 0, 17 and 65535; hard-coded 12 fails 9 | preserve `r1`, at most one instruction |
| 03 | Add at different widths | 8-bit unsigned wrap (0, carry), 16-bit 256, signed 8-bit −128 (overflow) | preserve `r1`, at most one instruction |
| 04 | Guess · Number guessing | seeded secret in `r1`; low → 0, exact → 1, high → 2 for seeds 7 and 23 | every guess exits and preserves `r1`, within 8 executed steps |
| 05 | Inventory project: record 7 | 10 × 8 B indexed layout; inspect record 7, watched quantity store, rewind and compare 79 unrelated bytes | watched hit, exact rewind and unrelated-record preservation |
| 06 | Ticket economy: open the booth | Sell a 42-credit ticket and observe both balances | refuse a duplicate, rewind and refuse a price of 43 |
| 07 | Pixel editor: light the runway | Paint the second row in teal | preserve transparent pixels and replay the image |
| 08 | Arcade project: grid catch | Catch the moving target | catch within four ticks and replay at 30 and 60 FPS |
| 09 | World editor: first ride | Build a path and a connected ride | preserve footprint and credits, replay construction |
| 10 | Crowd project: reopen the route | Hit the blocked-route breakpoint and watch the guest position after repair | board both guests within capacity and replay arrival order |
| 11 | Save project: recover the park | Build a path and download a world checkpoint | damage the latest generation, then recover and compare replay state |
| 12 | Write a value | Put 7 in r0 while the incoming r1 survives | preserve r1, at most one instruction |
| 13 | Keep both values | Put 7 in r0 and 4 in r1; either order works | both destinations must hold the requested values, at most two instructions |
| 14 | Copy the ticket price | Copy the unknown price in r0 into r1; r0 keeps the price | both registers end with the same dynamic price, at most one instruction |
| 15 | Keep the old receipt | Copy r0 into r1, then replace r0 with 9; r1 must keep the old price | the old price survives in r1, at most two instructions |
| 16 | Add arrivals to the counter | Start from the broken `mov r0, 1` starter, step it, then repair it with ADD so r0 becomes the old count plus r1 | r1 stays unchanged, at most one instruction |
| 17 | Reset the counter | Put 0 in r0 while keeping r1 | r1 stays unchanged, at most one instruction |
| 18 | Join two queues | Put the sum of changing r0 and r1 queues in r0 | r1 stays unchanged, at most one instruction |
| 19 | Double the ticket price | Version 2 of the prior Double mission; use one repeated-read ADD | r1 stays unchanged, at most one instruction |
| 20 | Give the change | Put `r0 - r1` in r0 across exact payment, surplus and free-ticket cases; reversing the operands fails | r1 keeps the price, at most one instruction |
| 21 | Back up in r2 | Copy the old r0 into r2, then put 9 in r0 while keeping r1 | rerun the backup on zero, seven, forty-two and ninety-nine; r2 holds the old price, at most two instructions |
| 22 | Swap two registers | Swap changing r0 and r1 values, including an equal pair, without losing either original | r2 retains one original value, at most three instructions |
| 23 | Price a group | Multiply 0–12 riders by a 0–9 ticket price, including the largest product 108 | r1 keeps the price, at most one instruction |
| 24 | Fill whole cars | Keep only the quotient when riders are split into 4-seat or 3-seat cars | r1 keeps the capacity, at most one instruction |
| 25 | Report leftover riders | Put `r0 mod r1` in r2 while keeping both inputs, including exact multiples and leftovers | both inputs survive, at most one instruction |

Every check shows the current stars and best score. The first star requires every correctness fixture to pass; the second and third require correctness plus the job's remaining criteria. The first failing fixture shows its input, expected effect and actual effect. Two stars record mastery. Navigation never depends on stars, so a perfect score is not required to explore later chapters and older jobs remain worth revisiting.

The four opening MOV lessons are appended at indices 11–14 for the START-001 pilot, so legacy IDs and attempts stay unchanged until the START-004 cutover. They expose **MOV** (immediate) and **MOV copy** (register source) as separate picker choices; both write one destination while the copy form reads the source register and leaves it intact.

The opening arithmetic lessons are appended at indices 15–18. `gate.arrival` ships a broken counter starter (auto-loaded from an empty track and the Challenge, with an explicit **Load broken counter** action otherwise). `gate.reset`, `queue.join` and `double@2` open MOV, MOV copy and ADD while withholding SUB, width flags and stack concepts. The prior `double@1` mission stays at its original index and attempt key; `double@2` is a separate opening route with the same contract and fixtures, so old saved Double solutions remain replayable.

The subtraction and scratch-register lessons append at indices 19–21. `gate.change` teaches ordered subtraction first, with exact and surplus payments. `start-r2-backup` introduces logical **r2** as real storage: copying `r0` into it before overwriting `r0` preserves the old value. `start-swap` then uses r2 to exchange equal and unequal register pairs. r2 is tracked by the simulator, serialized in project snapshots and emitted as `r2`, AArch64 `x2` and RV64 `a2`; it is never aliased to r0.

The arithmetic workshop appends at indices 22–24. `workshop.price` uses MUL for a variable group total, `workshop.cars` uses DIV for whole cars and `workshop.leftovers` uses MOD into r2 so both inputs survive. Fixtures cover zero riders, exact multiples, leftovers, a free price and the largest declared 108-credit product, but never divide by zero. MUL wraps to the selected width; signed DIV truncates toward zero and raises `division-overflow` for the signed minimum divided by −1; MOD returns the remainder with the dividend's sign. Unsigned 8/16-bit evaluation treats the raw bits as unsigned. AArch64 remainder is emitted as SDIV plus MSUB and is rejected with `unqualified-remainder-alias` when the destination aliases either source.

The selected fixture drives Academy's live Step/Run inputs and flags. At most eight saved attempts per assignment/version occupy either legacy keys or versioned `assemblock:v2:academy:<id>:v<version>:attempt:<slot>` envelopes. Program assignments store canonical project snapshots and re-evaluate them from their own payload; legacy lab proofs remain readable through their domain scorers. Imported projects, Developer visits, fake progress keys and skipped chapters cannot award stars or mastery; only Academy Run, returning from Developer or a lab check records a credited attempt. For scored jobs, returning from Developer re-runs the evaluator on the shared program. Guided practice gives feedback without recording stars. Developer tools remain unrestricted and zero-initialised for its own word calculator.

### Number guessing (ACA-002)

The Guess stage uses the seeded formula
`secret(seed) = ((seed * 37 + 11) mod 50) + 1`. Its fixtures cover seed 7
(secret 21: guesses 9, 21, 42) and seed 23 (secret 13: guesses 4, 13, 30).
`guessFixture(seed, guesses)` returns the expected branch trace, final branch
and terminal status (`exact` or `exhausted`); see
[`lessons/guess/`](lessons/guess/README.md) for the contract and reference
tree.

The Guess evaluator gives each guess a bounded 4,096-step budget. A loop that
never reaches the shared `done:` exit stops with `timeout: execution budget
exhausted`, earns no stars and never changes the saved best. Academy keeps the
program in the editor so a timeout can be inspected and repaired. The three
criteria are comparison correctness, exit plus `r1` preservation, and an
eight-executed-step budget. Build forward-label trees bottom-up through
the **+** seams, or create the labels first and insert branches before them.

### Inventory project (ACA-003)

The Inventory stage opens an interactive lab for a 10-record array at base
`4096` with stride `8` (`sku` u16 @0, `quantity` u8 @2, one padding byte,
`price` u32 @4). Record 7 starts at `4152`, and its quantity field is at
`4154`. Choose **Restock**, **Sell** or **Set**, inspect the record, apply the
watched update, rewind it with MEM-010 history, and check the attempt.

The fixture uses MEM-006 typed indexed access, a MEM-009 write watchpoint
(`inventory-quantity-watch`) and MEM-010 history to prove that record 7
restores exactly while 79 unrelated bytes across the other records, fields and
padding remain unchanged. An out-of-range index explains that the record must
be `0–9` and never changes the saved best or attempt list. See
[`lessons/inventory/`](lessons/inventory/README.md) for the contract and
address math.

### Ticket Economy (ACA-004)

Sell a ticket at the guest's exact balance of 42, replay the receipt, then
rewind and try 43. The booth updates both balances and its receipt as one
ledger event. Prepare the two wallet-guard exports to reproduce the
affordable and unaffordable branches on AArch64 and RV64.
[Ticket Economy lesson](lessons/tickets/README.md)

### Pixel Editor (ACA-005)

Paint one teal runway row by touch or keyboard, inspect its RGBA bytes, and
replay the identical image. Saved attempts preserve the ordered strokes.
[Pixel Editor lesson](lessons/pixels/README.md)

## Developer workspace

- Search by mnemonic or keyword such as `double`. Set **Write**, **Read A**, **Read B** and **Literal** as needed. With no block selected, clicking a library entry appends. Drag a library entry onto an existing block to replace it, onto a **+** seam to insert before it, or onto the empty append row to add at the end. Drag a block within the program to reorder it.
- The program canvas scrolls with a virtual window: only visible rows plus a bounded margin are rendered, so long programs stay responsive. The UI accepts up to 512 entry instructions and rejects the next insertion with a visible notice.
- On touch or keyboard, select a program block or **+**, then choose a replacement or insertion from the library. Use the up/down arrows or the start/end links to move a selected block, or **Delete** to remove it. Moving preserves overrides. Replacing discards them. Undo restores one edit, including Clear. Edits rewind both registers. Committed edits autosave locally after a short pause and reload restores the newest verified generation.
- MOV loads a decimal literal from 0 to 65535. ADD, SUB, MUL, DIV, MOD, AND, OR, XOR, SHL, SHR and SAR read A and B; NOT reads A. MUL returns the product, DIV the truncating quotient, MOD the remainder, SHL/SHR logical shifts whose count is in B, and SAR an arithmetic right shift that fills from the sign bit. SEXTH sign-extends A's low 16 bits. LSL and SLLI create doubling blocks with a target override. Overrides apply only to ADD with matching input registers; click a target cell to toggle its override.
- Adding AArch64 shows the generated bank row chips `x0`/`w0` (and `x1`/`w1`) with ABI/range metadata; adding RV64 shows `a0`/`x10` and `a1`/`x11`. Reserved-register summaries appear with the relevant track, while the operand pickers reflect the visible aliases.
- Try MOV with Write r1 and literal 32769, then SEXTH with Write r0 and Read A r1. Run to get −32767. Compare one AArch64 instruction with two RV64 shifts. The original r0 readout shows the signed value at the selected width; its bit cells and hex show only the low byte.
- To try symbolic allocation, clear the program, enter a literal and choose **cargo**. This fixed example doubles a symbolic value and returns it in r0. Clear to leave the example. General symbolic editing and arbitrary physical registers remain planned.
- Developer initializes both registers to zero; Academy runs the selected assignment fixture input. A caller of the exported function supplies those inputs. Use **Download .bad** to save the complete function, including any referenced definition.

### Word calculator (ISA-002)

The Developer register panel has **Width** (8/16/32/64) and **Mode**
(Unsigned/Signed) controls. Supported evaluation is 8-bit and 16-bit
signed/unsigned plus 32-bit signed; Developer defaults to 32-bit signed while
Academy assignment fixtures select their own width and interpretation. Changing
width or mode rewinds execution so an old result is never relabelled under a new
interpretation.

- **255 + 1 · 8** builds `MOV r0,255; MOV r1,1; ADD r0,r0,r1` and runs it:
  r0 becomes `0`, the 8-bit wide binary is `00000000`, carry is set and
  overflow is clear. **255 + 1 · 16** reaches `256` (`0000000100000000`) with
  no carry. **127 + 1 · s8** gives signed `-128` (unsigned `128`,
  `10000000`), no carry and overflow set; **127 + 1 · s16** reaches `128` with
  neither flag set. **−4 SAR 1 · s8** shows `11111100 → 11111110` (−4 → −2)
  while noting that logical SHR would give `126`.
- The panel shows full-width binary and hex, separate unsigned and signed
  decimal readouts, and carry/borrow plus overflow. `—` means the last
  committed operation does not define that flag (for example a MOV, bitwise
  operation or shift). Flags describe the last committed instruction, not a
  guessed condition from the current value.
- `64` bits and unsigned `32` bits are explicit unsupported boundaries for
  this 32-bit browser simulator. They show a reason, fault on Run, and change
  **Download .bad** to **Export refused** without producing a file. Return to a
  supported width/mode to export again.
- **Bit builder** shows the active width as clickable bit tiles grouped into
  labelled nibbles, with a four-bit slice, hex digit and byte label. Light bits
  to form a preview value, read unsigned/signed decimal and hexadecimal, then
  press Step or Run and watch register writes drive the same tiles. Toggling is
  preview-only and never edits the program or saved Academy evidence. At 8 bits
  `0x26` is `00100110` (nibbles `2` and `6`); at 16 bits the same value keeps
  leading zeroes and four nibbles. Out-of-width values and 64-bit slices are
  refused explicitly rather than truncated.
- **Bit movement** adds a shift-count field and preview actions for SHL, SHR,
  SAR, NOT, AND r1, OR r1 and XOR r1. Static Before/B and After frames show the
  exact bits; the neighbor line states how far each bit moves and which edge
  receives a zero, or for SAR the sign bit. A count of zero leaves the pattern
  in place; a count at or beyond the active width is rejected as
  `illegal-shift` instead of relying on host shift behavior. With 8 bits, 6
  shifted left once is `00000110 → 00001100` (12), 13 shifted right once is
  `00001101 → 00000110` (6), and −4 (`11111100`) shifted arithmetically right
  once is −2 (`11111110`) while logical SHR gives `126`. The frames are static,
  so reduced-motion mode shows the same evidence.
- **Opening · Finite width** adds three Academy jobs after the arithmetic
  workshop: wrapping r0+r1 at 8/16 bits, arithmetic-shifting signed r0 by r1,
  and the versioned Calculator capstone `calculator@2` with carry-versus-overflow
  fixtures across both widths. The legacy `calculator@1` key and fixtures remain
  intact for existing attempts.
- **Inside the processor** adds a collapsible machine lens in Inspect from the
  finite-width chapter onward and in Developer. Its Data path stage follows the
  selected block's latest Step: it lists register reads (keeping both reads when
  an ADD aliases one register), distinguishes MOV-register bypass from ALU and
  immediate paths, shows writeback and the logical slot transition, and marks a
  label, jump or branch as write-free. Further stages show all eight one-bit
  full-adder inputs with carry-out as majority, a four-bit ripple carry chain
  with toggleable nibble bits, carry-in and presets, and the Fetch → Decode →
  Read → Execute → Writeback → Next-slot sequence. Values are displayed in the active fixture's
  width and signedness; collapsing the details preserves the chosen stage.
  This is an instructional model: it never claims clock timings, pipelines or
  physical addresses.

## Edit a placed instruction

Select a portable block in Developer. Its operand strip starts with the values already in the block. Tap **Write**, **A** or **B** to switch among r0, r1 and r2, or type a new MOV literal. **Apply** updates that line and rewinds execution. **Cancel** discards the draft. To change the opcode, select a replacement from the library. Calls are inserted from the definitions list with the current call arguments; to retarget a call, delete or replace it. The symbolic example is fixed.

The register inspector is generated from the same profile metadata that drives listing and emission. Logical r0, r1 and r2 are the live values; their chips show the enabled target mappings and overlapping aliases (`x0`/`w0`, `a0`/`x10`, `x2`/`w2`, `a2`/`x12`), bit range and ABI role. Reserved locations (for example AArch64 `x18`, `sp`, `xzr` and `pc`, or RV64 `zero`, `sp`, `gp`, `tp` and `pc`) are displayed as metadata only, never as fabricated live values. Operand selectors include the enabled target aliases, and an orange ring marks the logical row for the last committed write. The draft row shows reads and writes before applying an edit. Both legacy byte displays show the low eight bits, while the word-calculator panel adds full-width binary/hex, signed and unsigned readouts, carry/overflow and explicit target/export support. The mappings describe the preview, not live QEMU state.

## Make reusable, parameterized blocks

Build a portable stack, enter a suffix after the fixed `Block` prefix, optionally enter a signature such as `x:reg, n:imm16`, and choose **Make stack a defn**. A blank signature creates a reusable zero-parameter block; for example, `ADD r0, r0, r0` with `Twice` becomes a call to `BlockTwice`. Clear the caller, append MOV r0, 6, and use BlockTwice twice to reach 24.

A signature gives named parameters with types `reg` or `imm16`. Extraction binds distinct operand values to parameters in first-appearance order, so MOV r0,6 plus ADD r0,r0,r0 with signature `x:reg, n:imm16` becomes `defn BlockSet(x: reg, n: imm16)` with body `mov x, n; add x, x, x`. The **Arg 1/2/3** inputs supply positional call arguments (`r0`/`r1`/`r2` for `reg`, `0–65535` for `imm16`). Each definition gets its own call button in the library; using a call button with a selected block replaces it, otherwise it appends. Clear keeps definitions, and autosave/reload retains signatures, template bodies and call arguments.

Definitions can call other definitions. Every call site gets a distinct stable expansion id (`callPath:instructionId`) and definition-local labels are renamed hygienically per expansion. Wrong argument types, argument-count mismatches and recursive definition cycles are rejected before the document, source or execution state changes. Overrides, symbolic samples and arbitrary extraction of calls are not supported inside a definition yet; undoing a definition with local control flow also requires keeping it callable.


### Callable routines and ABI contracts (ABI-001)

The Definitions panel also has **Make callable routine**. A callable routine is
distinct from an inline `defn`: it takes up to two `reg` parameters in the
profile's ABI argument lanes and returns a scalar in lane 0. On Portable,
AArch64 and RV64 it enters a 16-byte aligned stack frame, saves the profile
link register when needed, and emits a real `call`/`bl` and `ret` pair. Calls
stage their arguments from the caller's original lanes, so swapped arguments
do not clobber each other. `planCall` reports the argument and result
locations, stack delta, declared clobbers, preserved-register obligations and
the first live-through register that would be overwritten; misaligned stack
pointers and frames are rejected. Callable routines stay callable rather than
being flattened by undo, and `.assemblock` projects persist them through the
`callable` body kind.

### Multi-file projects (PROJ-001)

The Developer source panel includes a **Project modules** tree. Each row shows
the module name, relative file path, body count, import targets and a build
manifest summary (module files, target profiles and assets). Selecting a module
row switches the editor and source preview to that module while leaving the
project root entry unchanged; **Rename** updates the module name (and therefore
its resolver-qualified names) without renumbering IDs, paths, imports or calls.
Imported multi-module projects survive autosave, reload and export through the
module-preserving storage adapter.

A module can declare `"path": "src/main.assemblock"` and
`"imports": [{"module":"21","alias":"math"}]`. Paths are relative and
traversal-free; module names and paths are unique; import aliases are local
identifiers; and imports must exist without self-edges or cycles. A call from
one module to a definition owned by another must import the owning module.
Definitions and calls retain stable global numeric IDs; `module.definition`
qualified names are resolved for display and build inputs. Existing one-module
projects omit the new fields and remain byte-identical.

## Portable project exchange (SAVE-001)

`src/project.bv` implements the v1 JSON project contract without tying it to
the browser UI. It provides deterministic `encode(project)` bytes, bounded
`decode(bytes, limits)` validation with JSON-path diagnostics, shared
`validateProject`, and adapters between the exchange `Project` and the
current `Document`. IDs are unique canonical decimal strings with a validated
`nextId` high-water mark; references, typed operand payloads, target
overrides, fixture records and asset paths/digests are checked before a candidate can replace live state.

The reviewed fixtures live in [`tests/projects/`](tests/projects/README.md):
`shipment.json` is the byte-exact example from
[the project format](docs/architecture/project-format.md), and `long.json`
contains six instructions. The Developer download remains the `.bad` source
export.

## Local autosave, copies and project I/O (SAVE-002)

The Source panel shows a compact save status and a **Project I/O** disclosure.
Committed edits, undo, redo and calculator presets mark the session **Unsaved**
immediately and coalesce into one autosave after a short pause. Each save
writes a new immutable generation, decodes it back through the same recovery
check, and only then moves the current pointer. The previous pointer is kept
so a truncated current generation can be recovered on reload; the app then
shows a recovery notice and offers **Export copy**.

- **Fork copy** creates `copy-1`, `copy-2`, and so on in separate storage
  namespaces. Editing a fork never changes the original project's index or
  generations. Reloading returns to the last active copy.
- **Export .assemblock** downloads the canonical SAVE-001 project JSON.
  **Validate & import** accepts a pasted `.assemblock` payload, rejects
  malformed and future-schema documents without changing live program or
  stored generation, and autosaves a valid import as the next generation.
- Quota refusal, denied storage and a stale concurrent revision leave the
  live program unchanged in the editor, show an **Unsaved** state, and keep
  explicit export available. The unload warning is enabled while a save is
  pending.
- Project content and generation metadata live in project keys; active project
  ID and view/session preferences use separate keys. No layout state is
  embedded in a `.assemblock` file.
- **Full browser limit:** the 512-instruction editor limit now autosaves,
  reloads, recovers, exports and paste-imports through the browser JSON
  parser without a separate size guard. The native SAVE-001/SAVE-002 contract
  keeps its 2 MiB project limit. The browser path is exercised end to end in
  `smoke.cjs` at 512 instructions.

## Lossless import experiment (SRC-002)

`src/import.bv` is an experimental byte-preserving import boundary, not the
active project store. `importSource(bytes)` keeps the original bytes and
classifies every physical line into owned indentation, body and line-ending
ranges. Known headers, labels, instructions, declared calls, definitions,
comments and target rows (`targ { … }` and `targ … end targ`) remain structured; macro, raw and unknown constructs stay editable
as opaque source and set `simulationEnabled=false` across unknown effects.

`patch(originalBytes, expectedDigest, ownedRanges, edits)` applies edits only
when each range id is unique, ranges are sorted and non-overlapping, and the
exact expected bytes match. Untouched slices are copied verbatim, so CRLF,
comments, spacing, macros, raw code and target rows survive isolated edits
byte-for-byte. A digest mismatch returns both the current external bytes and a
tentative local candidate instead of overwriting either copy. The interface
takes no editor layout, selection, scroll or open-track state.

The focused suite is in [`tests/roundtrip/`](tests/roundtrip/README.md). The
dated [SRC-002 decision](docs/decisions/2026-12-20-src-002-source-first-adoption.md)
defers source-first storage: structured v1 projects remain authoritative until
a complete semantic rebuild, cryptographic digest and conflict-merge workflow
exist.

## Inspectable library packages (LIB-001)

Developer includes a **Library packages** workbench. It lists six immutable,
versioned semantic packages: `memory.fill`, `memory.move`, `memory.search`,
`math.saturating-add8`, `math.saturating-sub8` and `pixel.blend`. Each row
shows the package/version, signature, effects, dependency and fixture counts
and whether a target is available for the selected profile.

Select a package to inspect its metadata and source. The profile buttons use
the existing target convention and track visibility: **Portable** (profile 0)
is available by default and resolves the scalar reference strategy, while
**AArch64** (profile 1) and **RV64** (profile 2) appear after their architecture
tracks are added and resolve optimized semantic strategies. The source panel shows a Briev excerpt
of the concrete reference or optimized routine, including its validation and
helper definitions, under a package/version/target/implementation header. It
is inspectable Briev source, not compiled ISA output; actual native lowering
and measured performance remain later work.

To bind a package, select a call instruction in Developer and press **Bind**
(or **Replace** when that call target already has a binding). The target
definition's kind, arity, parameter types, return shape and required effects
must match the candidate; an incompatible package is rejected with a visible
diagnostic and leaves the program, source and stored binding unchanged.
**Trace** follows the selected call through its definition and project-local
binding to the resolved package source. **Verify** reruns the package fixtures
and reports pass/fail counts, checking expected outputs and that routines do
not mutate their input state (including fault paths).

Bindings are browser-local project metadata stored under
`assemblock:v1:library:<projectId>`, with at most one binding per definition.
They survive reload, are kept out of `.assemblock` v1 exports for now, and
are isolated per project: forks and imported projects do not inherit the
original project's bindings. This package adds the library model and panel;
the legacy core simulator does not yet execute library routines. The isolated
x86 runner covers a separate fixed ABI fixture.

## Local isolated worker boundary (SYS-001)

`src/runner.bv` defines the versioned local runner request protocol and
isolation policy: strict v1 JSON, allowed profile ids, input/stdin/output/wall
and staging bounds, `submit(request, isolationPolicy)`, and `cancel(handle)`.
`tools/isolated-worker.cjs` is the host-side enforcement for that contract. It
never accepts an executable or argument vector from a request; fixed trusted
profiles own the executable and arguments. A job is denied before staging or
spawning when isolation is unavailable, the profile is unknown or disallowed,
the policy asks for network or ambient environment, or a limit is exceeded.

The host worker uses Bubblewrap (`bwrap --unshare-all --die-with-parent`) and
`prlimit` to give each job user/PID/IPC/network/UTS/cgroup namespaces, read-only
`/usr` plus a disposable stage at `/work`, a cleared environment with fixed
`PATH`/`HOME`/`TMPDIR`/`LANG`, and CPU/address-space/file-size/open-file limits.
It bounds captured stdout/stderr, enforces the wall timeout and cancellation,
kills the process tree, and removes the staging directory on every terminal
path. A harmless probe fixture proves no ambient secret, no `/home`, no external
network and isolated writes; the test suite also covers output flooding, wall
timeout, cancellation, cleanup, unknown profiles and unavailable isolation.
See [the isolation contract](docs/architecture/isolation.md).

## Local target comparison (SYS-002)

In Developer, expand **Local target comparison**, choose **Prepare native
export**, then download `shipment.native.json`. Build MOV r0, 32769 followed
by SEXTH r0, r0 for `signed-sexth`, or MOV r0, 6 followed by ADD r0, r0, r0
with either architecture override for `add-alternative`.

```sh
BRIEVC=/path/to/brievc node tools/native-compare.cjs shipment.native.json signed-sexth > report.json
```

The local runner uses Bubblewrap, `prlimit`, the AArch64 and RV64 GNU cross-GCC
and binutils, and both QEMU user emulators. The JSON report includes the
compiled assembly, linked ELF, disassembly, execution and portable source
map. It compares both full-width return lanes, stack restoration, and two
callee-saved register canaries per target. The trace records the fixture's
entry inputs and harness-observed return state. Use it with trusted projects.
[Execution contract](docs/architecture/execution-model.md)

## Hosted machine (VM-001)

The versioned [hosted machine profile](docs/architecture/execution-model.md#hosted-machine-profile-vm-001)
defines virtual ticks, seeded randomness, recorded inputs and a bounded RGBA
framebuffer for future graphics and input labs. Audio and project storage
have explicit capability states for their future adapters.

In Developer, open **Framebuffer workbench**, load the demo, and use
Tab and Enter or tap a tile to paint. Focus a tile to inspect its RGBA bytes
and framebuffer offset. **Replay inputs** reproduces the frame even after
the viewport changes.

## Native and board fixtures

The opt-in x86-64 runner compares portable addition, ADD and LEA on fixed
Linux SysV inputs with wraparound and ABI canaries. It requires Bubblewrap
and rejects live-flag incompatibilities before execution.

```sh
node tools/native/x86-run.cjs --allow-local-x86-64 /path/to/brievc
```

Developer’s **Profiler** maps a teaching sample to call sites and instruction
ranges, including merged and unknown samples. The local Linux x86-64 fixture
also captures real retired-instruction samples from a fixed static binary,
verifies its executable ranges, and calls the same Briev attribution model.
Its timing repetitions run separately with sampling off. It requires a Linux
host with access to hardware performance counters.

```sh
BRIEVC=/path/to/brievc node tools/native/x86-profiler.cjs --allow-local-x86-64
```

The report includes the executable, map and input digests, machine identity,
unknown sample counts, median and p95. The comparison gate rejects a candidate
at the first checkpoint, ledger or pixel difference before exposing timings.
The fixed SSE2 sprite benchmark compares scalar, interleaved SSE2 and planar
SSE2 output against six replay checkpoints before timing. Its measurements
cover the pre-expanded binary-alpha kernel and include padded rows and clipped
tails.

The [bootloader lesson](lessons/boot/README.md) builds a separate RV64 second
stage and checks the actual QEMU execution trace. The
[save recovery lesson](lessons/saves/README.md) uses a staged two-generation
cabinet, runtime snapshots, and a reproducible next tick. It can migrate
legacy v1 world exports by replaying their saved construction and crowd inputs.

## Verification

The [RBV app](index.rbv) simulates portable operations and previews assembler text with local formatting rules for the two tested profiles. It does not invoke a compiler or emulator in the browser.

Run `make test` with Node, Playwright installed in the Briev checkout, Playwright Chromium, GNU cross-GCC and cross-binutils for aarch64-linux-gnu and riscv64-linux-gnu, QEMU user emulators on PATH, QEMU RV64 system emulation and OpenSSL libcrypto, and Linux Bubblewrap (`bwrap`) plus util-linux `prlimit` for the isolated-worker tests. `make test` also runs `make format-check` for the repository formatting gate. The external test drives Chromium, compares example tracks with brievc assembly and checks the full return register inside each emulated process. No test code ships in the app.

See the [master plan](docs/plans/2026-12-17-111426-assemblock-academy-and-developer-environment.md) for separate projects, persistence, full native traces and bootloader milestones.

[Theme park capstone](docs/plans/2026-12-17-125140-theme-park-capstone.md) · Planned Academy projects and IDE acceptance tests, from the first guest transaction to profiling a large simulation.

[Implementation handbook](docs/AGENT_GUIDE.md) · Start here to select, verify and hand off the next package.

## Control-flow engine (FLOW-001)

The shared typed program, project format, downloader and simulator now represent
labels and Briev's portable compare-and-branch family: `label`, `jmp`, `jeq`,
`jne`, `jlt`, `jle`, `jgt`, `jge`, `jlo`, `jls`, `jhi`, `jhs`, `jz`, `jnz`, `jset` and `jclear`. Branches
reference stable label IDs, so moving or renaming a label does not silently
retarget a branch. Duplicate labels and missing targets are rejected before
execution or export; definition-local labels expand hygienically under DEF-001.

A countdown can be written as `MOV r0,3; MOV r1,1; loop: SUB r0,r0,r1; JGE
r0,r1,loop`, which reaches zero and then falls through. The simulator treats a
taken branch and its fallthrough as explicit successors, returns a resumable
`budget` stop for an infinite loop, and rewinds loop iterations deterministically.
Portable source shows `jge r0, r1, loop`; AArch64 shows `cmp x0, x1` then
`b.ge loop`; RV64 shows `bge a0, a1, loop`. The Developer palette and graph
controls for creating and rearranging these blocks are described below.
Branch programs can also be exchanged through the v1 project format and
exercised by the test suite. The 512-instruction editor/autosave path remains
pinned.

## Control-flow graph (FLOW-002)

In Developer, the program header switches between **Listing** and **Graph**.
Graph derives basic blocks from the entry, label markers and instructions
after a terminator. Each block shows its label and instruction range, source
lines, whether it is reachable and its typed successors (`jump`, `taken`,
`fallthrough`, `halt` or `unresolved`). Self-loops and multi-block cycles are
traversed by bounded block-identity visits, so they render without recursion.

The **Control flow** library uses the same Write/Read A/Read B/Literal strip
and explicit Label and Target fields to append or replace `LABEL`, `JMP` and
`JEQ`, `JNE`, `JLT`, `JLE`, `JGT`, `JGE`, `JLO`, `JLS`, `JHI`, `JHS`.
Invalid label names and missing targets are rejected with a visible notice. A label's
identity is its instruction ID, so moving a block carries its label and
branches keep their target.

In Developer, place a LABEL, select the + beside an earlier block and choose
**Insert**. Pick JZ, JNZ, JSET or JCLEAR. Select a test and choose **Edit**
to change its operands. `jz r1, done` skips
to done if r1 is zero. `jnz` reverses that decision. `jset r1, 7, done` tests
bit 7 (value 128), while `jclear` jumps if that bit is zero. Count from
bit 0 on the right. All four leave the register unchanged.

Select a block in Graph, use **↑ Preview move** or **↓ Preview move** to see
the fallthrough change, then **Apply move** or **Cancel**. Preview evaluates a
candidate through the same edit boundary without changing the program;
applying commits one `Restore` command, so revision/undo/autosave apply and
execution rewinds. Switching views preserves the selected instruction ID: a
graph block focuses its terminator when it has one, and returning to Listing
reopens that same instruction. A move that would split a labeled block is
rejected with `stranded-label`.

## Breakpoints and deterministic stepping (DBG-001)

Select a source instruction in Developer and press **● Breakpoint**. The row
gets a gutter dot and the owning graph block shows a breakpoint badge. A
breakpoint refers to the instruction's stable ID across edits; if that
instruction is deleted, the debug bar marks it **Unresolved** and refuses to
run until **Clear breakpoints** removes the stale target.

**Run** executes straight-line programs immediately and runs control-flow
programs in bounded timer slices until a breakpoint, halt, fault or explicit
Pause/Cancel. Clicking **Run** at a breakpoint continues past that visit;
**Step** executes exactly the next source unit, so a learner can pause before a
repeated branch, step once across the taken edge, then Run again to stop at
the branch's next visit. **Back** and **Reset** use the exact committed-unit
cursor (`unitSteps`), not the visible block index, so stepping remains
deterministic after loops jump backwards.

While a looping run is active, **Pause** cancels the pending slice and keeps
the cursor; **Cancel run** clears pending work and cannot publish a stale
result after a program edit or revision change. The debug trace shows the last
12 bounded events keyed by revision, cursor and instruction ID, with `r0`/`r1`
before and after each executed unit. Breakpoints are session view state and are
not written into `.assemblock` project content.

## Memory address spaces (MEM-001 + MEM-002 + MEM-003 + MEM-004 + MEM-005)

`src/memory.bv` is the first pure memory foundation behind the editor and
simulator. It models explicit 8/16/32-bit virtual address spaces containing
ordered, nonoverlapping RAM regions. Each region has a stable id, start,
length, alignment and read/write/execute permissions; `map` returns a new
space or a typed diagnostic, and `unmap` removes a region by id.

`locate(space, address, width)` resolves a byte range to its region and exact
offset, accepting the first and last byte of adjacent regions and rejecting
zero width, out-of-range addresses, unsigned wraparound, region crossings and
use after unmap. `locateFor` adds permission validation.

MEM-002 adds sparse 32-byte pages with per-byte initialization masks. `store`
validates every byte, read/write permission and the complete boundary before
returning a new immutable space plus a `MemoryDelta` with exact before/after
bytes and initialization flags. `load` supports 1, 2 and 4-byte little-endian
values, rejects any uninitialized byte, and returns both raw `bits` and an
unsigned or sign-extended `value`. For example, writing byte `0x80` reads as
`128` unsigned and `-128` signed.

MEM-003 adds explicit policy records in `src/profiles.bv`. Profile 0 is
little-endian and permits unaligned accesses; AArch64 (1) and RV64 (2) are
little-endian with strict natural alignment; unknown profiles carry unknown
byte order. `byteOrderedProfile` derives explicit candidates such as
big-endian without changing the register profiles. `accessPolicy(profile,
address, type)` reports required alignment, signed/zero extension, whether the
access is allowed, and a precise fault code/message.
`loadWithPolicy`, `storeWithPolicy`, `storeValueWithPolicy` and
`encodeForProfile` apply that policy while `load`/`store` remain the portable
little-endian permissive defaults. `0x1234` encodes as bytes `34 12` (hex
`3412`) little-endian and `12 34` (hex `1234`) big-endian; `bytesToHex` renders
the byte list. Strict misalignment, unknown byte order, unsupported widths and
out-of-range values fail before locating or staging pages, leaving bytes,
initialization masks and deltas unchanged. Structure layout and the visual
memory inspector remain later packages; this model is not yet wired into the
browser canvas.

MEM-004 adds the pure structure layout engine in `src/layout.bv`. A `FieldSpec`
records a field name, byte width (`1`, `2`, `4` or `8`) and positive
power-of-two alignment (up to 8). `layout(fields, packing, profile)` derives
ordered `FieldLayout` rows with offsets and padding, profile metadata, maximum
alignment, payload bytes and final stride. `natural` aligns each field and
rounds the final stride to maximum alignment; `packed` places every field
contiguously at effective alignment 1. The reference teaching layout has stride
12 and guest 7 hunger at base + 89; the distinct compiler Guest fixture
(8/8/2-byte fields) has natural stride 24 and packed stride 18.
`indexedOffset(layout, index, count)` checks bounds and multiplication overflow,
while `fieldAddress(layout, base, index, count, fieldName)` resolves field
offsets, enforces strict-profile base alignment and rejects unknown fields or
address overflow. Empty/duplicate names, unsupported widths, invalid or
unsupported alignment, unsupported packing and unknown profiles produce typed
faults. The layout engine is not yet wired to memory accesses or the browser
canvas; MEM-006 adds typed field accesses.

### Structure layout editor (MEM-005)

Developer includes a **Structure layouts** workbench. A fresh project starts
with the 12-byte Guest teaching layout and the 24-byte compiler Guest layout
(six tail padding bytes). Select a type, move fields with ↑/↓, cycle widths and
alignments with W−/W+/A−/A+, or delete a field. Every draft change recomputes a
preview of changed offsets, widths, alignment, padding and stride plus the
dependent uses that would move. The byte ruler shows one cell per byte; fields
are teal and padding is striped. **Apply layout** revalidates the draft and
dependent uses before committing and autosaving. **Undo layout** restores the
previous committed layout, and reloading reopens the persisted layout.

Layout definitions and uses live in the project's optional `layout` extension,
which is omitted when empty so existing v1 fixtures remain byte-identical.
Deleting a referenced field is rejected with a repairable diagnostic and
leaves the last valid saved layout unchanged; **Reset draft** restores it.
Target profile labels follow the existing hidden-until-added architecture
track visibility.


## Typed memory operands (MEM-006)

The core engine now exposes `AddressExpression`, raw `base + index*scale +
displacement` resolution, layout-typed field resolution, pointer liveness
checks and profile-supported load/store forms (`load.u8` … `store.s32`).
`resolveAddress` maps guest 7 hunger to byte `4185` (`base + 89`) with width 1,
and `executeMemory` performs policy-aware reads/writes over the immutable
sparse memory space. Explicit `saturateValue`/`saturatingAdd` helpers clamp
254 + 1 to 255 without widening a store. This layer is pure and testable; the
browser memory inspector and its reconnect to the shared simulator remain
MEM-007.


## Memory inspector (MEM-007)

Developer now includes a **Byte inspector** workbench beside the structure
layout editor. Select a guest pointer chip (for example `guest[7]`), then tap
**Inspect** on a typed field such as `hunger` to jump to byte **89**. The
fixed 24-byte horizontal strip shows each cell's offset and initialized byte,
with distinct styles for **zero** (`00`), ordinary value, **unknown** (mapped
but uninitialized, `??`) and **unmapped** (`--`) addresses. The pointer summary
shows the base register (`r1 = 4096`), record address, stride and byte range.

**Read & saturate hunger** commits a load/saturate/store update: guest 7
hunger changes from `FE` (254) to `FF` (255), exactly one visible byte changes,
and the committed event list lets you select the read or write event to move
the highlight. Further updates at 255 record zero changed bytes. The byte strip
scrolls internally; scrolling reveals already-rendered cells and never triggers
a device or memory read. Use **Reset sample** to restore the deterministic
memory fixture.

## Stack visualizer (MEM-008)

Developer now includes a **Stack visualizer** workbench beside the memory
inspector. It starts with **Portable**, and exposes the **AArch64** and **RV64**
profile chips after those architecture tracks are added from the Architecture
menu. Choose a chip to compare the profile's stack pointer name, frame-anchor
name, growth direction, region bounds and alignment: Portable uses `sp`/`fp`
with 8-byte alignment, AArch64 uses `sp`/`x29` with 16-byte alignment, and RV64
uses `sp`/`s0` with 16-byte alignment. The initial caller return slot at
`0x401000` is shown as an **inferred** frame until an observed operation claims
it.

Enter a value and use **Push** or **Pop** to watch the pointer move by the
profile's alignment while bytes are written little-endian into the fixed
4-byte stack region. **Enter frame** allocates an observed frame marker and
**Leave frame** restores the pointer; the frame size and return address remain
visible in the row. The **Bad alignment probe** tries a misaligned pointer on a
temporary snapshot and reports the fault without changing the live pointer,
bytes or frames. **Reset stack** restores the selected profile's initial state.

Frames are marked as **observed** (`push` or `frame`), **inferred** (initialized
slots without an observed record), or **current** with the orange SP edge. The
list scrolls internally and the workbench stays within portrait and desktop
widths without widening the page. Faults are atomic: underflow, overflow,
bad alignment, uninitialized slots, invalid values and frame mismatches leave
the entire machine snapshot unchanged. The decimal input range is
`0–2147483647` because the current browser backend represents Briev `Int` as a
signed 32-bit value; the stored word is still four bytes wide.

## Memory watchpoints (MEM-009)

The memory/debugger engine exposes `MemoryAccess`,
`WatchpointSubscription` and `matchWatchpoints(access, subscriptions)` for
half-open range and read/write-kind filtering. Subscriptions can observe
`read`, `write`, `any` or `either`; only committed accesses with actual overlap
match, partial overlap produces one ID per subscription, duplicate IDs collapse,
and adjacent ranges, disabled or invalid subscriptions and uncommitted
inspector reads never trigger. `watchOverlapLength` reports the overlapping
byte count.

`executeMemoryWatched(session, instruction, pointer, subscriptions)` wraps a
typed MEM-006 memory step and pauses once after the committed access with
`stop == "watchpoint"` and `pauseCount == 1`, carrying the unique hit IDs and
the responsible block. A failed store returns `stop == "fault"` with zero
hits and leaves memory and registers unchanged. This package adds the
engine/debugger API; a watchpoint authoring workbench is not added yet.

## Reversible memory history (MEM-010)

`src/history.bv` now provides a bounded `ReversibleSession` with exact
`HistorySnapshot` state for memory bytes, initialization masks, registers, PC
and `StackMachine`, plus per-event `HistoryDelta` details. `historyRecord`
stores each committed event, moves the retained-history boundary when the
limit is exceeded, and increments `externalEffects` only for external device
events.

`rewind(session, eventIndex)` restores the exact state after that event,
discards later events so the next record is a branch, rejects indices before
the retained boundary (`history-boundary`) or beyond the tip
(`future-boundary`), and reports discarded external events without rolling
back or reissuing their side effects. `historyReplay(session, eventIndex)`
reconstructs the same state non-destructively for deterministic replay.
`memorySnapshotForHistory` and `memorySessionFromHistory` in
`src/execution.bv` connect the MEM-006 memory session to this history. This
package adds the engine API; no history workbench UI is added yet.

## License

Source: <https://github.com/Randozart/AssemBLOCK>

AssemBLOCK is licensed under the GNU General Public License, version 2 only
(`GPL-2.0-only`). See [`LICENSE`](LICENSE) for the complete license text.
