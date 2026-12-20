# Pass the Baton

Build a first-stage bootloader that checks a separate firmware image, copies
it to its link address and transfers control. Trace the processor from the
QEMU reset ROM through the loader to the second stage, then rebuild the
payload with a different UART marker.

```sh
node --test tests/boot/system.test.cjs
```

Run the test from the AssemBLOCK checkout on Linux with GNU RV64 cross-tools,
`qemu-system-riscv64`, Bubblewrap and `prlimit` installed. The test prepares and
runs each fixed image automatically. If this environment cannot provide
networkless Bubblewrap, the QEMU witness is reported as skipped.

1. Read [stage one](../../tests/boot/stage-one.s) and find its UART write.
   The serial digit `1` means QEMU entered your loader. Find `0x1000` and
   `0x80000000` in the assertions to see the reset ROM and firmware PCs.
2. Follow the loader's header fields at `0x80004000`. The package stores the
   `ATB2` magic, the payload byte count and a byte sum, then the payload.
   Each numeric field is 32-bit little-endian. The loader accepts lengths
   from 4 through 256 bytes in multiples of four, checks the sum and
   branches to its rejection path on a mismatch. A byte sum is an exercise
   in detecting a changed byte and provides no authenticity guarantee.
3. Follow the copy loop to `0x80008000`. That address matches the separate
   [stage-two linker script](../../tests/boot/stage-two.ld). Identify how
   `fence.i` makes freshly written instructions visible to the hart before
   `jr a0` enters them.
4. Open [stage two](../../tests/boot/stage-two.s). The test builds it twice
   with different `MARKER` values and boots each package independently.
   Explain why `1A` and `1B` are stronger evidence than `1` alone. Check
   the executed PC at `0x80008000` and status zero for both runs.
5. Follow the missing and corrupt payload cases in the
   [test](../../tests/boot/system.test.cjs). Both produce `1!`, return status
   one and omit the stage-two address from the executed PC trace.

## Light the panel

Run the same host test to boot a graphical second stage. The
[Briev fixture](../../tests/boot/display-image.bv) uses the portable sprite
blitter to paint a 16 × 16 panel. The host stages those RGBA bytes at
`0x8000c000`. After handoff, the [board code](../../tests/boot/display.s)
converts them to XRGB8888 scanout bytes at `0x8000d000`. It finds `etc/ramfb`
in the fw_cfg directory at `0x10100000` and registers the scanout using DMA.

The second stage polls the 10 MHz machine timer at `0x0200bff8`. Each 1,000
elapsed timebase ticks advances the counter at `0x8000e000` by one. UART `13`
reports the first-stage greeting and three elapsed intervals. QEMU returns
the scanout over a private Unix QMP socket. The test compares every RGB byte
with the portable render and checks the frame hash. With RAMFB removed the
second stage reports `1!` and never starts the timer exercise.

See the [QEMU fw_cfg specification][fwcfg], [RAMFB device source][ramfb], and
[RV64 virt board source][virt] for the board interfaces used here.

[fwcfg]: https://www.qemu.org/docs/master/specs/fw_cfg.html
[ramfb]: https://github.com/qemu/qemu/blob/master/hw/display/ramfb.c
[virt]: https://github.com/qemu/qemu/blob/master/hw/riscv/virt.c
