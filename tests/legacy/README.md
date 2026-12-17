# Legacy AssemBLOCK fixtures

These reviewed fixtures freeze the four-slot prototype before the typed-program migration (CORE-002). They are deliberately static: `smoke.cjs` drives the shipped page through the UI, then compares the observed observations with the files here. Expected source bytes are never generated from the code under test.

## Provenance

- Baseline commit: `161bd5f36f7124408b7998bd40fbbec424d4db27`.
- Briev compiler SHA-256: `28adb130c1aed35877f1f66ab4106fc5eddfde38632a765a7405b33f8c820593`.
- The empty and MOV 6 + ADD self sources were checked against the reviewed contract in `docs/architecture/source-generation.md`.
- All cases are driven through the existing Academy/Developer page by the external Playwright harness only; no test code ships in the app.

## Layout

- `manifest.json` lists each case's UI actions, the visible target profiles, and the expected source, target-track text, full-program return value, displayed value, low-byte bits, low-byte hex and visible execution counter.
- `expected/*.bad` stores exact UTF-8 source bytes. The download must equal these bytes as well as the `#source` pane.
- Extracted track text is compared with both the manifest and the compiler's generated `.s` file; each complete program is compiled with `brievc`, assembled/linked and executed under QEMU for every declared compile profile.

## Exact-newline findings

The captured source pane has no trailing LF for the empty, ordinary instruction, override and symbolic cases. The inline-definition export ends with one LF after the final body instruction (`add r0, r0, r0\n`). The static files encode these bytes exactly; any later change to newline behavior fails byte comparison.

## Unsupported assumptions inherited from the prototype

- The editor remains limited to four straight-line slots and one inline nonrecursive definition.
- `r0` and `r1` are the only editable registers; the public simulator starts both at zero.
- The symbolic `cargo` sample is fixed and cannot be edited freely.
- Target overrides apply only to ADD with two matching inputs and are limited to the AArch64 LSL and RV64 SLLI previews. A hidden track keeps its authored alternative in source.
- The bit display is only the low eight bits of r0; full width and flags are not observable in the current page. QEMU checks the complete return register only, not other registers, flags or memory.
- Track previews are local text until the external compiler checks them; the page itself does not invoke `brievc` or QEMU.
- Execution state is session-only and resets on reload. Changing a program rewinds the visible PC; cancelled or rejected edits do not.

## Parity summary

| Case | Full-program return | Captured value / bits / hex | Visible PC | Visible tracks |
|---|---:|---|---|---|
| `empty` | 0 | 0 / `00000000` / `00` | 0/0 | portable only |
| `mov6` | 6 | 6 / `00000110` / `06` | 1/1 | portable only |
| `add_self_only` | 0 | 0 / `00000000` / `00` | 1/1 | portable only |
| `mov_add_pointer` | 12 | 12 / `00001100` / `0C` | 2/2 | portable only |
| `mov_add_keyboard` | 12 | 12 / `00001100` / `0C` | 2/2 | portable only |
| `sub` | 3 | 3 / `00000011` / `03` | 3/3 | portable only |
| `and` | 8 | 8 / `00001000` / `08` | 3/3 | portable only |
| `or` | 14 | 14 / `00001110` / `0E` | 3/3 | portable only |
| `xor` | 6 | 6 / `00000110` / `06` | 3/3 | portable only |
| `sexth` | -32767 | -32767 / `00000001` / `01` | 2/2 | portable only |
| `override_aarch64` | 12 | 12 / `00001100` / `0C` | 2/2 | aarch64 |
| `override_rv64` | 12 | 12 / `00001100` / `0C` | 2/2 | riscv64 |
| `override_both` | 12 | 12 / `00001100` / `0C` | 2/2 | aarch64, riscv64 |
| `override_hidden` | 12 | 12 / `00001100` / `0C` | 2/2 | riscv64 |
| `symbolic_cargo` | 12 | 12 / `00001100` / `0C` | 3/3 | aarch64, riscv64 |
| `inline_double` | 24 | 24 / `00011000` / `18` | 3/3 | aarch64, riscv64 |
| `cancel_draft` | 12 | 6 / `00000110` / `06` | 1/2 | portable only |
| `invalid_literal` | 12 | 6 / `00000110` / `06` | 1/2 | portable only |
| `conflicting_override` | 12 | 12 / `00001100` / `0C` | 2/2 | aarch64, riscv64 |
| `nonmatching_override` | 6 | 6 / `00000110` / `06` | 2/2 | aarch64, riscv64 |
