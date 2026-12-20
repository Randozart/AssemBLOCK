# BOOT-001 RV64 virt witness

The fixed QEMU profile runs `virt` with one RV64 hart and 128 MiB of RAM.
The mask-ROM reset code starts at `0x1000` and transfers control to a raw
`-bios` image at RAM base `0x80000000`. The firmware reads its greeting from
`.rodata`, writes `B` and newline to the NS16550 UART at `0x10000000`, then
signals success on the SiFive test finisher at `0x100000`. The fixture uses
RV64I instructions and requires a four-byte aligned image entry.

The QEMU sources define the [board memory map and devices][virt],
[firmware loader and ROM reset code][boot], and [test finisher values][finisher].
The [QEMU virt documentation][board] describes the machine and peripherals.

`layoutImage` in `src/board.bv` packs explicit, ordered `.text`, `.rodata`,
and `.data` byte spans into a contiguous raw BIOS with zero-filled gaps. It
returns the address and byte range of each section. The 64 KiB teaching window
bounds allocation. The raw format has no ELF headers or relocations. Place the
first `.text` instruction at RAM base and resolve instructions and relocations
before calling the layout function.

`serial.ld` independently links `serial.s` to the same addresses. The host test
compares the two raw image files byte for byte, then verifies the reset and
firmware addresses in QEMU's executed TCG block trace and checks the UART stream.
This run covers the fixed repository fixture on QEMU. The Linux host must
support Bubblewrap's namespaces. QEMU receives a read-only mount containing just
the generated image, with no external network, ambient environment, input,
monitor, or user-supplied device arguments. A separate writable mount holds
only the bounded execution trace. The runner caps guest RAM, host address
space, CPU and wall time, file size, descriptors and captured output.

[virt]: https://github.com/qemu/qemu/blob/master/hw/riscv/virt.c
[boot]: https://github.com/qemu/qemu/blob/master/hw/riscv/boot.c
[finisher]: https://github.com/qemu/qemu/blob/master/hw/misc/sifive_test.c
[board]: https://www.qemu.org/docs/master/system/riscv/virt.html

The [bootloader lesson](../../lessons/boot/README.md) follows the separate
second-stage build and its successful and rejected handoff paths.
