---
schema: "codex-work-plan/v1"
created_at: "2026-12-22T22:41:43+01:00"
timezone: "Europe/Amsterdam"
status: "completed"
baseline_commit: "490ba3f"
supersedes: []
superseded_by: []
related: ["docs/implementation/packages/academy-machine.md", "docs/academy-curriculum.md"]
---

# bits-004-finite-width-calculator

## Purpose

Teach finite-width integer behavior as playable Academy work: unsigned wrap, two’s-complement interpretation, the difference between unsigned carry and signed overflow, and arithmetic right shift. Finish by restoring the Calculator challenge as an opening capstone while preserving the legacy `calculator@1` fixtures and attempt keys.

## Approach and alternatives

- Expose `SAR` (arithmetic right shift) as catalogue kind 30 beside 24–29, with three-register `(dst, value, count)` layout, width-aware sign fill, `asr` on AArch64 and `sra` on RV64, and the same definition/ABI/project/emission paths as `SHL`/`SHR`. Reject negative/at-width/beyond counts as `illegal-shift`. `SAR` always fills from the active width’s sign bit; signedness selects interpretation, not a different bit pattern.
- Extend `src/inspect.bv` with `bitArithmeticShiftFrame(value, width, count)` reusing the static `BitStep` model. Each fill step records the sign bit, and the summary contrasts the arithmetic result with logical `SHR`.
- Add a new opening chapter, **Opening · Finite width**, with three jobs at stable indices 25–27:
  - `width.wrap@1` — add r0+r1 at 8/16 bits and see the stored result wrap; carry records the extra unsigned bit; r1 is preserved.
  - `width.sar@1` — arithmetic-shift r0 right by r1, including −4 → −2, −1 → −1 and count 0; r1 is preserved.
  - `calculator@2` — the versioned opening restoration of the Calculator challenge, with expanded 8/16-bit unsigned-wrap, signed-overflow and mixed fixtures. Legacy `calculator@1` remains unchanged at its existing key.
- Extend the Developer bit builder and Calculator with `SAR`, static sign-fill frames, new presets (`127 + 1 · s16` and `−4 SAR 1 · s8`), and the finite-width stage map, guide, best-score and evidence wiring.
- Reject display of undefined flags: shifts and bitwise operations keep carry/overflow undefined (`—`), while only arithmetic addition/subtraction define them. Do not attribute model flags to physical targets.

Alternatives rejected: changing legacy `calculator` fixtures in place would rescore historical attempts and violate LEARN-002; handling SAR as a UI-only preview would leave execution/emission unsupported; treating SAR as unsigned `SHR` would erase the lesson.

## Scope and documentation

Affected contracts: `src/instructions.bv` catalogue/encoding/evaluation; `src/program.bv` high-coded decode/encode; `src/definitions.bv` parameter substitution; `src/abi.bv` destination lanes; `src/project.bv` v1 decode/shape/compact; `src/emit.bv` templates and target source; `src/inspect.bv` static arithmetic frames; `src/academy.bv` assignment/catalogue/fixtures; `src/academy-guide.bv` availability/next gesturing; `index.rbv` picker/bit builder/calculator/Academy stage UI; README, curriculum, architecture and implementation docs; tests.

## Verification

- Instruction/catalogue tests for SAR encoding, width/sign fill, count boundaries and target spellings; execution, definition, ABI, project and emission tests.
- Inspect tests for −4 SAR 1, sign and zero fill, count 0 and invalid samples.
- Academy tests for the new chapter/job keys, `width.wrap` (including 255+1 and 65535+1), `width.sar`, `calculator@2` width/carry/overflow fixtures, preserved legacy `calculator@1`, and migration counts.
- Browser smoke for the finite-width chapter, SAR picker/bit-builder/Calculator presets, sorted stage map, and existing 512-instruction/legacy/QEMU gates.
- `brievc check index.rbv`, `make build`, full Chromium/QEMU smoke, format, Praetor, queue and diff checks.

## Results and evidence

- Added SAR as catalogue kind 30 (`sar`, three-register high-coded form), extending encode/decode, definitions, ABI lanes, project shape/serialization and portable/AArch64 (`asr`)/RV64 (`sra`) emission. Width-aware evaluation handles counts 0, negative, at-width and beyond; sign fill is explicit and carry/overflow remain undefined.
- Added `bitArithmeticShiftFrame(value, width, count)` with static sign-fill `BitStep` rows and a logical-SHR contrast; extended the Developer bit builder with SAR, sign-fill neighbor text, Calculator presets `127 + 1 · s16` and `−4 SAR 1 · s8`, and the three-stage *Opening · Finite width* Academy chapter (`width.wrap@1`, `width.sar@1`, `calculator@2`) while preserving legacy `calculator@1`.
- Made Academy grading and evaluation compare outcomes by active-width bit pattern (`canonicalBits`) rather than raw signed browser values, so unsigned results above the signed midpoint and negative signed results grade correctly. Live-grade failure text now renders values in the fixture interpretation.
- Focused suites passed: `tests/instructions.bv` 15/15, `tests/execution.bv` 14/14, `tests/inspect.bv` 16/16, `tests/emit.bv` 12/12, `tests/project.bv` 19/19, `tests/definitions.bv` 9/9, `tests/abi.bv` 13/13, `tests/calculator.bv` 6/6, `tests/academy.bv` 26/26, `tests/academy-guide.bv` 8/8, `tests/academy-grade.bv` 12/12, `tests/academy-store.bv` 5/5.
- Full Chromium + AArch64/RV64 smoke passed, including the new Calculator presets, SAR bit-movement preview, finite-width Academy sequence, 38 legacy QEMU runs, and the 512-instruction path.
- Compiler-boundary note: extending the existing `BitShiftFrame` struct with extra fields triggered Briev's `invalid array dimensions ... 'BitStep'` diagnostic. The production shape was kept stable and a separate `bitArithmeticShiftFrame` path was added; no compiler change was needed.
- Static gates: `brievc check index.rbv`, `make build`, `make format-check`, `praetor validate --warn`, `node --check smoke.cjs`, queue check and `git diff --check` pass.

## Change history

- 2026-12-22T22:41:43+01:00 — Plan created after inspecting the BITS-004 card, existing calculator fixtures, high-coded instruction paths and Academy gating.
- 2026-12-23T07:30:11+01:00 — Completed with focused, migration and full browser/QEMU verification.
