# AssemBLOCK

From MOV to bootloader. This local prototype shares one scrollable program between Academy and Developer.

Run `make build` with a current Briev checkout in `../briev-lang` and its release compiler built. Override the location with `make build BRIEV_ROOT=/path/to/briev-lang`. Open `build/index.html` directly in a browser.

## First delivery

1. In Academy, tap **MOV r0, 6** and **ADD r0, r0, r0**. Desktop users can drag each button to the program. Keyboard users can tab to a button and press Enter.
2. Press **Step** twice. Watch r0 change from zero to 6 to 12. **Back** replays one fewer instruction. Reset keeps the program.
3. Switch to **Developer**. Use **＋ Architecture** to add AArch64, RV64 or both. Click an ADD block, then toggle its target cells (they are only shown while that architecture is enabled). The portable ADD remains visible while LSL or SLLI replaces the corresponding target instruction. Inspect the generated `site` in the source panel. Toggle again to restore automatic selection. Removing a track hides its preview and controls while preserving explicit overrides in the source.

## Register lab

- Search by mnemonic or keyword such as `double`. Set **Write**, **Read A**, **Read B** and **Literal** as needed. With no block selected, clicking a library entry appends. Drag a library entry onto an existing block to replace it, onto a **+** seam to insert before it, or onto the empty append row to add at the end. Drag a block within the program to reorder it.
- The program canvas scrolls with a virtual window: only visible rows plus a bounded margin are rendered, so long programs stay responsive. The UI accepts up to 512 entry instructions and rejects the next insertion with a visible notice.
- On touch or keyboard, select a program block or **+**, then choose a replacement or insertion from the library. Use the up/down arrows or the start/end links to move a selected block, or **Delete** to remove it. Moving preserves overrides. Replacing discards them. Undo restores one edit, including Clear. Edits rewind both registers. Reloading discards this session.
- MOV loads a decimal literal from 0 to 65535. ADD, SUB, AND, OR and XOR read A and B. SEXTH sign-extends A's low 16 bits. LSL and SLLI create doubling blocks with a target override. Overrides apply only to ADD with matching input registers; click a target cell to toggle its override.
- Try MOV with Write r1 and literal 32769, then SEXTH with Write r0 and Read A r1. Run to get −32767. Compare one AArch64 instruction with two RV64 shifts. Decimal shows the signed result. The r0 bit cells and hex show only its low byte.
- To try symbolic allocation, clear the program, enter a literal and choose **cargo**. This fixed example doubles a symbolic value and returns it in r0. Clear to leave the example. General symbolic editing and arbitrary physical registers remain planned.
- The simulator initializes both registers to zero. A caller of the exported function supplies those inputs. Use **Download .bad** to save the complete function, including any referenced definition.

## Edit a placed instruction

Select a portable block in Developer. Its operand strip starts with the values already in the block. Tap **Write**, **A** or **B** to switch between r0 and r1, or type a new MOV literal. **Apply** updates that line and rewinds execution. **Cancel** discards the draft. To change the opcode, select a replacement from the library. Inline calls have no editable arguments and the symbolic example is fixed.

The register panel aligns the simulator’s two logical values with the selected targets. AArch64 x0 and x1 correspond to RV64 a0 and a1 (x10 and x11). The draft row shows reads and writes before applying an edit. Orange marks the final destination of the last simulated step. Both byte displays show the low eight bits. The mappings describe the preview, not live QEMU state.

## Make a reusable block

Start with just ADD r0, r0, r0. In **My definition**, enter `Twice` after the fixed `Block` prefix and choose **Make stack a defn**. The stack becomes one call to `BlockTwice`. Clear the caller, append MOV r0, 6, then use BlockTwice twice. Run to get 24. The exported inline sequence expands at each use. The simulator steps over one call at a time.

One definition is available per session. A new one replaces it. Use 1–20 ASCII letters or digits for the suffix. The definition body contains the portable instructions extracted from the current stack. Target overrides, symbolic samples, nested definitions and parameters are not supported inside a definition yet.

## Verification

The [RBV app](index.rbv) simulates portable operations and previews assembler text with local formatting rules for the two tested profiles. It does not invoke a compiler or emulator in the browser.

Run `make test` with Node, Playwright installed in the Briev checkout, Playwright Chromium, GNU cross-binutils for aarch64-linux-gnu and riscv64-linux-gnu, and QEMU user emulators on PATH. The external test drives Chromium, compares example tracks with brievc assembly and checks the full return register inside each emulated process. No test code ships in the app.

See the [master plan](docs/plans/2026-12-17-111426-assemblock-academy-and-developer-environment.md) for separate projects, persistence, full native traces and bootloader milestones.

[Theme park capstone](docs/plans/2026-12-17-125140-theme-park-capstone.md) · Planned Academy projects and IDE acceptance tests, from the first guest transaction to profiling a large simulation.

[Implementation handbook](docs/AGENT_GUIDE.md) · Start here to select, verify and hand off the next package.
