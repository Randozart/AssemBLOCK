.text
.global _start
_start:
    mov x19, #0x1234
    mov x20, #0x2345
    mov x21, sp
    mov x0, #0
    mov x1, #0
    bl shipment
    mov x2, sp
    cmp x2, x21
    cset x2, eq
    mov x3, #0x1234
    cmp x19, x3
    cset x3, eq
    mov x4, #0x2345
    cmp x20, x4
    cset x4, eq
    and x3, x3, x4
    sub sp, sp, #32
    stp x0, x1, [sp]
    stp x2, x3, [sp, #16]
    mov x0, #1
    mov x1, sp
    mov x2, #32
    mov x8, #64
    svc #0
    cmp x0, #32
    cset x0, ne
    mov x8, #93
    svc #0
