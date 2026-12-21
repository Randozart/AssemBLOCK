# Academy · boot

Apply the [shared delivery contract](../ACADEMY.md) and [acceptance gates](../ACCEPTANCE.md) to every card. Files are starting points. Include the shared view and matching tests where applicable.

## METAL-001

**From reset to the first instruction** · Phase XI

- **Requires** CORELAB-001 BOOT-001
- **Files** `src/board.bv`, `src/emit.bv`, `src/profiles.bv`
- **Interface** RV64 virt configuration → reset trace and image map
- **Deliver** Remove hosted services one by one. Trace ROM, firmware entry, privilege and RAM. Place aligned code, constants, data, zeroed storage and stack.
- **Pass** Match tests/boot reset PC and entry separately. Rebuild after a legal section move and inspect initialized bytes.
- **Reject or recover** Reject overlap, wrong alignment, absent RAM and unsupported board assumptions before launch.

## METAL-002

**First serial output** · Phase XI

- **Requires** METAL-001
- **Files** `src/board.bv`, `src/runner.bv`, `src/trace.bv`
- **Interface** device map + polling program → bounded UART trace
- **Deliver** Teach device widths, side effects, ready-bit polling and a stage-one greeting. Link blocks to actual system-emulation evidence.
- **Pass** Capture one byte and then a greeting. Explain the difference between serial output and the test finisher.
- **Reject or recover** Timeout safely on a never-ready device. No real device access or fabricated output.

## METAL-003

**Load a separate image** · Phase XI

- **Requires** METAL-002 BOOT-002
- **Files** `src/board.bv`, `src/memory.bv`, `src/runner.bv`
- **Interface** payload descriptor + ranges → validated copy
- **Deliver** Teach the actual fixture source, header, size, destination, alignment, integrity and entry checks one at a time. State exactly what the integrity test detects.
- **Pass** Compare copied bytes with a separate payload and verify neighboring sentinels. Vary length and marker.
- **Reject or recover** Reject missing, truncated, corrupt, wrapped, overlapping and out-of-image entry cases before transfer.

## METAL-004

**Graduate with a bootloader** · Phase XI

- **Requires** METAL-003
- **Files** `src/board.bv`, `src/runner.bv`, `src/abi.bv`
- **Interface** stage-one blocks + stage-two image → evidenced transfer
- **Deliver** Specify stack, arguments, memory ownership and interrupt state. Build and launch from the editor with the approved isolation boundary.
- **Pass** Capture stage-two PC and unique output. Change only stage two, repeat, then remove it and observe refusal.
- **Reject or recover** A first-stage greeting, cached trace or prebuilt unrelated image cannot pass. Block live launch if isolation is unavailable.

## METAL-005

**Optional graphical reunion** · Phase XI

- **Requires** METAL-004 BOOT-003
- **Files** `src/board.bv`, `src/machine.bv`, `src/library.bv`
- **Interface** board display + ticks → visible second stage
- **Deliver** Provide a standalone drawing exercise or reuse the park routine. Initialize the documented display and timer path.
- **Pass** Match a known framebuffer hash and advancing counter after verified handoff without a park save.
- **Reject or recover** Reject absent devices explicitly. Never claim the whole park runs on bare metal.
