    .option norvc
    .option norelax
    .section .text
    .globl _start
_start:
    lui t0, 0x10000         # UART0
    addi t1, zero, MARKER
    sb t1, 0(t0)
    addi t1, zero, 10
    sb t1, 0(t0)
    lui t0, 0x100           # SiFive finisher
    lui t1, 0x5
    addi t1, t1, 0x555     # FINISHER_PASS
    sw t1, 0(t0)
1:
    j 1b
