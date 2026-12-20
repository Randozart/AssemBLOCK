.text
.global _start
_start:
    li s1, 0x1234
    li s2, 0x2345
    mv s3, sp
    li a0, 0
    li a1, 0
    call shipment
    xor a2, sp, s3
    seqz a2, a2
    li t0, 0x1234
    xor a3, s1, t0
    li t0, 0x2345
    xor t0, s2, t0
    or a3, a3, t0
    seqz a3, a3
    addi sp, sp, -32
    sd a0, 0(sp)
    sd a1, 8(sp)
    sd a2, 16(sp)
    sd a3, 24(sp)
    li a0, 1
    mv a1, sp
    li a2, 32
    li a7, 64
    ecall
    xori a0, a0, 32
    snez a0, a0
    li a7, 93
    ecall
