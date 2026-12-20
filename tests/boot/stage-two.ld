OUTPUT_ARCH(riscv)
ENTRY(_start)
SECTIONS
{
    . = 0x80008000;
    .text : { *(.text) }
}
