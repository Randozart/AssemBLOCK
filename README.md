# AssemBLOCK

From MOV to bootloader. This first local prototype covers MOV and ADD.

Run `make build` with a current Briev checkout in `../briev-lang` and its release compiler built. Override the location with `make build BRIEV_ROOT=/path/to/briev-lang`. Open `build/index.html` directly in a browser.

1. In Academy, tap **MOV r0, 6** and **ADD r0, r0, r0**. Desktop users can drag each button to the program. Keyboard users can tab to a button and press Enter.
2. Press **Step** twice. The orange marker shows the next instruction. Watch r0 change from zero to 6 to 12.
3. Switch to **Developer** to inspect the same program without the assignment. Clear it and try loading 9 and doubling three times. Select the source box to copy the function.

Both tabs share one temporary four-block sequence. Edits rewind the register. Reset keeps the program. Reloading discards it. Operands are presets. The preview starts with r0 at zero and shows the low byte. The generated function takes its initial r0 from its caller and ends in a fixed ret. The exercise checks the final value only.

## Verification

Run `make test` with Node, Playwright installed in the Briev checkout, Playwright Chromium, GNU cross-binutils for aarch64-linux-gnu and riscv64-linux-gnu, and QEMU user emulators on PATH. The external test drives Chromium, checks the displayed source and runs the two-instruction solution through brievc and QEMU using Linux exit status. It checks the low byte only. No test code ships in the app. The application is authored in [index.rbv](index.rbv).

See the [master plan](docs/plans/2026-12-17-111426-assemblock-academy-and-developer-environment.md) for separate projects, persistence, full native traces and bootloader milestones.
