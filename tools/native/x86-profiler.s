.text
.globl _start, fixture_hot_start, fixture_hot_end, fixture_cold_start, fixture_cold_end
_start:
    # Linux CLOCK_MONOTONIC_RAW, read inside the executable around the workload.
    mov $228, %eax
    mov $4, %edi
    lea start_time(%rip), %rsi
    syscall
    test %rax, %rax
    jne .Lerror
    mov $60000000, %ecx
    xor %eax, %eax
fixture_hot_start:
    imul $5, %rax, %rax
    add $1, %rax
    sub $1, %ecx
    jnz fixture_hot_start
fixture_hot_end:
    mov $5000000, %ecx
fixture_cold_start:
    imul $5, %rax, %rax
    add $1, %rax
    sub $1, %ecx
    jnz fixture_cold_start
fixture_cold_end:
    mov %rax, observations(%rip)
    mov $228, %eax
    mov $4, %edi
    lea end_time(%rip), %rsi
    syscall
    test %rax, %rax
    jne .Lerror
    mov end_time(%rip), %rax
    sub start_time(%rip), %rax
    imul $1000000000, %rax, %rax
    add end_time+8(%rip), %rax
    sub start_time+8(%rip), %rax
    mov %rax, observations+8(%rip)
    mov $1, %eax
    mov $1, %edi
    lea observations(%rip), %rsi
    mov $16, %edx
    syscall
    cmp $16, %rax
    jne .Lerror
    xor %edi, %edi
    jmp .Lexit
.Lerror:
    mov $31, %edi
.Lexit:
    mov $60, %eax
    syscall
.bss
.balign 8
start_time: .zero 16
end_time: .zero 16
observations: .zero 16
.section .note.GNU-stack,"",@progbits
