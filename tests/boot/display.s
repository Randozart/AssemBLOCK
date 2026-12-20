    .option norvc
    .option norelax
    .section .text
    .globl _start
_start:
    li s0, 0x10100000        # fw_cfg MMIO
    li t0, 0x1900            # firmware file directory selector, big-endian
    sh t0, 8(s0)
    jal ra, read_be32
    li t0, 256
    bltu t0, a0, unsupported
    mv s1, a0
find_file:
    beqz s1, unsupported
    jal ra, read_be32         # file size
    mv s3, a0
    jal ra, read_be32         # high half is selector, low half reserved
    srli s2, a0, 16
    la t1, ramfb_name
    li t2, 56
    li t3, 0
compare_name:
    lbu t0, 0(s0)
    lbu t4, 0(t1)
    xor t0, t0, t4
    or t3, t3, t0
    addi t1, t1, 1
    addi t2, t2, -1
    bnez t2, compare_name
    beqz t3, found
    addi s1, s1, -1
    j find_file

found:
    li t0, 28
    bne s3, t0, unsupported
    li t0, 0x8000c000        # fixed loader stages the portable RGBA bytes
    li t1, 0x8000d000        # separate XRGB8888 scanout buffer
    li t2, 256
pixel:
    lbu t3, 0(t0)            # RAMFB uses little-endian XRGB word, so memory is BGRX
    lbu t4, 1(t0)
    lbu t5, 2(t0)
    sb t5, 0(t1)
    sb t4, 1(t1)
    sb t3, 2(t1)
    sb zero, 3(t1)
    addi t0, t0, 4
    addi t1, t1, 4
    addi t2, t2, -1
    bnez t2, pixel
    la t1, dma_request
    srli t0, s2, 8
    sb t0, 0(t1)
    sb s2, 1(t1)             # BE control selector high half; SELECT | WRITE low half
    la t2, config
    li t4, 8
    addi t3, t1, 15
    jal ra, store_be
    fence iorw, iorw
    mv t2, t1
    # DMA register is triggered by its low word, not byte writes.
    li t0, 0
    sw t0, 16(s0)
    srli t0, t2, 24
    andi t0, t0, 255
    srli t3, t2, 16
    andi t3, t3, 255
    slli t3, t3, 8
    or t0, t0, t3
    srli t3, t2, 8
    andi t3, t3, 255
    slli t3, t3, 16
    or t0, t0, t3
    andi t3, t2, 255
    slli t3, t3, 24
    or t0, t0, t3
    sw t0, 20(s0)
    fence iorw, iorw
    lw t0, 0(t1)
    bnez t0, unsupported

    li t0, 0x0200bff8        # virt CLINT mtime, 10 MHz
    ld t1, 0(t0)
    li t2, 3
    li t3, 1000
    li t5, 0x8000e000        # guest-visible logical timer counter
    sw zero, 0(t5)
timer:
    ld t4, 0(t0)
    sub t4, t4, t1
    bltu t4, t3, timer
    add t1, t1, t3
    lw t6, 0(t5)
    addi t6, t6, 1
    sw t6, 0(t5)
    bltu t6, t2, timer
    addi t1, t6, 48
    j serial_result
unsupported:
    li t1, 33
serial_result:
    li t0, 0x10000000
    sb t1, 0(t0)
    li t1, 10
    sb t1, 0(t0)
idle:
    wfi
    j idle

read_be32:
    li a0, 0
    li t2, 4
1:
    lbu t0, 0(s0)
    slli a0, a0, 8
    or a0, a0, t0
    addi t2, t2, -1
    bnez t2, 1b
    ret

store_be:
    sb t2, 0(t3)
    srli t2, t2, 8
    addi t3, t3, -1
    addi t4, t4, -1
    bnez t4, store_be
    ret

    .balign 8
ramfb_name:
    .asciz "etc/ramfb"
    .zero 46
config:
    .byte 0, 0, 0, 0, 0x80, 0, 0xd0, 0  # BE framebuffer address
    .ascii "42RX"                          # BE DRM_FORMAT_XRGB8888
    .byte 0, 0, 0, 0                       # flags
    .byte 0, 0, 0, 16                      # width
    .byte 0, 0, 0, 16                      # height
    .byte 0, 0, 0, 64                      # byte stride
    .balign 8
dma_request:
    .byte 0, 0, 0, 0x18                   # SELECT | WRITE
    .byte 0, 0, 0, 28                     # config length
    .zero 8                               # config guest physical address, set at runtime
