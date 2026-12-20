    .ifndef PAYLOAD_LIMIT
    .equ PAYLOAD_LIMIT, 256
    .endif
    .option norvc
    .option norelax
    .section .text
    .globl _start
_start:
    lui t0, 0x10000         # UART0
    addi t1, zero, 49        # first-stage marker '1'
    sb t1, 0(t0)

    lui t2, 0x80004         # generic loader stages the package at 0x80004000
    slli t2, t2, 32
    srli t2, t2, 32
    lwu t3, 0(t2)           # magic
    li t4, 0x32425441       # ATB2 (little-endian)
    bne t3, t4, reject
    lwu t3, 4(t2)           # payload byte count
    beqz t3, reject
    li t4, PAYLOAD_LIMIT
    bltu t4, t3, reject
    andi t4, t3, 3
    bnez t4, reject

    lwu t4, 8(t2)           # expected unsigned byte sum
    addi t2, t2, 12
    add t3, t2, t3          # exclusive payload end
    addi t5, t2, 0
    addi t6, zero, 0
checksum:
    lbu t1, 0(t5)
    add t6, t6, t1
    addi t5, t5, 1
    bltu t5, t3, checksum
    bne t6, t4, reject

    lui a0, 0x80008         # copy to the disjoint link address 0x80008000
    slli a0, a0, 32
    srli a0, a0, 32
    addi a1, a0, 0
copy:
    lbu t1, 0(t2)
    sb t1, 0(a1)
    addi t2, t2, 1
    addi a1, a1, 1
    bltu t2, t3, copy
    fence.i
    jr a0

reject:
    addi t1, zero, 33        # explicit rejection marker '!'
    sb t1, 0(t0)
    addi t1, zero, 10
    sb t1, 0(t0)
    lui t0, 0x100           # SiFive finisher
    lui t1, 0x13
    addi t1, t1, 0x333     # status 1, FINISHER_FAIL
    sw t1, 0(t0)
1:
    j 1b
