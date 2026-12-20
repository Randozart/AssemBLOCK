.section .text
.globl _start
_start:
    andq $-16, %rsp
    movq %rsp, saved_stack(%rip)
    movq $100, %rbx
    movq $101, %rbp
    movq $102, %r12
    movq $103, %r13
    movq $104, %r14
    movq $105, %r15

.Lnext:
    movq vector_offset(%rip), %rax
    leaq vectors(%rip), %rcx
    movq (%rcx,%rax,2), %rdi
    movq 8(%rcx,%rax,2), %rsi
    call shipment
    # CMP establishes fresh flags before the harness observes any condition.
    cmpq saved_stack(%rip), %rsp
    jne .Lbad_stack
    cmpq $100, %rbx
    jne .Lbad_register
    cmpq $101, %rbp
    jne .Lbad_register
    cmpq $102, %r12
    jne .Lbad_register
    cmpq $103, %r13
    jne .Lbad_register
    cmpq $104, %r14
    jne .Lbad_register
    cmpq $105, %r15
    jne .Lbad_register
    movq vector_offset(%rip), %rdx
    leaq results(%rip), %rcx
    movq %rax, (%rcx,%rdx)
    addq $8, %rdx
    movq %rdx, vector_offset(%rip)
    cmpq $results_bytes, %rdx
    jb .Lnext

    movl $1, %eax
    movl $1, %edi
    leaq results(%rip), %rsi
    movl $results_bytes, %edx
    syscall
    cmpq $results_bytes, %rax
    jne .Lbad_output
    xorl %edi, %edi
    jmp .Lexit

.Lbad_stack:
    movl $41, %edi
    jmp .Lexit
.Lbad_register:
    movl $42, %edi
    jmp .Lexit
.Lbad_output:
    movl $43, %edi
.Lexit:
    movl $60, %eax
    syscall

.section .rodata
.balign 8
vectors:
    .quad 0, 0
    .quad 6, 6
    .quad -1, 1
    .quad 0x7fffffffffffffff, 1
    .quad 0x8000000000000000, -1
    .quad -1, -1
    .quad 0x100000000, 0x100000000
    .quad 0x0123456789abcdef, 0xfedcba9876543210
.set results_bytes, (. - vectors) / 2

.section .bss
.balign 8
saved_stack: .zero 8
vector_offset: .zero 8
results: .zero results_bytes

.section .note.GNU-stack,"",@progbits
