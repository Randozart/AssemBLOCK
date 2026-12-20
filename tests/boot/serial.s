    .option norvc
    .option norelax
    .section .text
    .globl _start
_start:
    lui t0, 0x10000          # virt NS16550 UART0
    lla t2, greeting
    lbu t1, 0(t2)
    sb t1, 0(t0)
    lbu t1, 1(t2)
    sb t1, 0(t0)
    lui t0, 0x100            # virt SiFive test finisher
    lui t1, 0x5
    addi t1, t1, 0x555       # FINISHER_PASS
    sw t1, 0(t0)
1:
    j 1b

    .section .rodata
    .balign 16
greeting:
    .ascii "B\n"
