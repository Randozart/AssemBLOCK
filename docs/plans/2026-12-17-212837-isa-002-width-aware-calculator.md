---
schema: "codex-work-plan/v1"
created_at: "2026-12-17T21:28:37+01:00"
timezone: "Europe/Amsterdam"
status: "completed"
baseline_commit: "ac047520be69c8890c12bb0f6fb22c8bc94d053e"
supersedes: []
superseded_by: []
related: ["docs/plans/2026-12-17-191158-ui-001-scrollable-program-window.md", "docs/plans/2026-12-17-165713-isa-001-instruction-catalogue.md"]
---

# isa-002-width-aware-calculator

## Purpose

Make integer evaluation width-aware and expose signed/unsigned interpretation, carry, overflow and per-target support flags, with a calculator fixture and explicit unsupported-width export refusal.

## Approach and alternatives

Add supported-width metadata and evaluate(op, width, signedness, inputs) to src/instructions.bv; route execution register updates through width-normalized evaluation and carry/overflow snapshots; add width/signedness controls, a wide bit display, flags, calculator presets and export gating to index.rbv.

- A separate calculator widget detached from execution would be easier, but would duplicate semantics and fail to make registers and instructions width-aware. Treating every width as supported with silent masking was rejected because unsupported widths must fault and export must refuse.

## Scope and documentation

src/instructions.bv, src/execution.bv, index.rbv, tests/instructions.bv, tests/execution.bv, smoke.cjs, architecture/queue/progress records.

## Baseline and constraints

- AssemBLOCK baseline `ac04752` (UI-001 complete); clean tracked tree.
- Briev source HEAD `ebfa36c74` carries unrelated external backend edits and `benchmarks/RUNS.md`; preserve them and do not rebuild Briev. Pinned release binary SHA-256 `3df3ececf927858526662f8cdfca9a30fee1c97b100db20cabe7056692b275e0`.
- The browser/WASM `Int` is a signed 32-bit value. The calculator therefore supports 8-bit and 16-bit signed/unsigned operation fully, 32-bit signed operation for continuity with the existing simulator, and explicitly reports 32-bit unsigned and 64-bit widths as unsupported. Defaults remain 32-bit signed so all CORE-001/legacy results are unchanged.
- Relevant contracts: [instruction model](../../docs/architecture/instruction-model.md), [execution model](../../docs/architecture/execution-model.md), [acceptance](../implementation/ACCEPTANCE.md), and the foundation [ISA-002 card](../implementation/packages/foundation.md#isa-002).

## Interfaces and risks

- `src/instructions.bv` publishes `supportedIntegerWidths()`, `widthSupported(width)`, `signednessSupported(width, signedness)`, `widthSupport(width, signedness) -> WidthSupport` (portable/AArch64/RV64/export flags), `exportableWidth(width, signedness)`, and `evaluate(op, width, signedness, inputs) -> EvalResult`.
- `EvalInputs` carries `a`, `b` and `shift`; `EvalResult` carries `ok`, canonical `bits`, exact width `binary`/`hex` strings, unsigned decimal text, signed value, `EvalFlags` and a fault code. `EvalFlags` distinguishes zero/negative from carry/overflow and marks whether carry and overflow are defined for the operation.
- ADD/SUB define unsigned carry/borrow and signed overflow; bitwise, move and shift operations leave carry/overflow undefined rather than inventing them. Shifts reject negative or out-of-width counts. Unknown operations, unspecified widths, unsupported widths and out-of-domain operands fault and return no invented result.
- `src/execution.bv` adds width/signedness to `Fixture`/`Session`, applies width normalization after each executed instruction, records the last operation's carry/overflow definedness and exposes those values through the primitive `ExecState` snapshot. `starterFixture()` stays 32-bit signed; `calculatorFixture(width, signedness)` supplies the 255+1 / signed 127+1 inputs.
- `index.rbv` adds 8/16/32/64 width choices, signed/unsigned mode, a wide-width binary readout, signed/unsigned values, carry/overflow readouts, explicit target/export support text, calculator preset buttons and an export-refused control when the selected width/mode is unsupported. The existing low-byte readout, source bytes and download path remain unchanged for supported widths.
- Falsifying tests: unsigned 255+1 at width 8 gives bits 0 with carry and at width 16 gives 256; signed 127+1 at width 8 gives bits 0x80 / signed -128 / overflow; shift 8 at width 8 faults; width 0 and width 64 fault; 32-bit unsigned is unsupported and export is refused for 64-bit/unsupported mode; all legacy outputs retain their existing byte-exact expectations.

## Verification

- Unit tests for 8/16-bit wrap, signed 127+1 overflow, carry, illegal shift, unspecified/unsupported widths, per-target flags and export refusal; full make test including legacy fixtures, QEMU and Chromium calculator checks; praetor, queue, syntax and diff checks.

## Results and evidence

- `src/instructions.bv` now publishes `supportedIntegerWidths`, `widthSupported`, `signednessSupported`, `widthSupport`, `exportableWidth`, `widthSupportSummary`, `evaluate`, `evaluateNormalized`, `evaluateEncoded` and the `EvalInputs`/`EvalFlags`/`EvalResult`/`WidthSupport` contracts. Canonical two's-complement bit patterns, exact-width binary/hex, unsigned decimal text, signed value, zero/negative, carry/borrow, signed overflow, per-target support flags and explicit fault codes are implemented. 8/16-bit signed and unsigned and 32-bit signed are supported; 32-bit unsigned and 64-bit widths are explicit refusals.
- `src/execution.bv` now carries width and signedness in `Fixture`/`Session`, canonicalises fixture inputs, faults invalid configurations before execution, evaluates every committed instruction through the width-aware adapter, records carry/overflow and definedness on `Session`, and exposes them through the primitive `ExecState` snapshot. `starterFixture()` remains 32-bit signed, `runtimeFixture(width, signedness)` supplies the zero-initialised interactive fixture and `calculatorFixture(width, signedness)` supplies the 255 + 1 / signed 127 + 1 fixtures. Replay/back/reset preserve width and flags; an errored halted session reports `fault`.
- `index.rbv` now exposes the Developer word calculator: 8/16/32/64 width buttons, unsigned/signed mode, three immediate presets, full-width binary and hex, separate unsigned and signed readouts, carry/borrow and overflow readouts, per-target/export support text and export refusal. Width/mode changes rewind execution; unsupported settings show their reason, fault on Run and change the download to **Export refused** without producing a file. Legacy low-byte displays, source bytes, downloads and Academy behavior remain intact at the 32-bit signed default.
- Added `tests/calculator.bv` (6 tests) and extended `tests/execution.bv` (4 new tests) and `smoke.cjs` (`calculatorView`: presets, 8-bit wrap versus 16-bit result, signed overflow, flag definedness, width-change replay, 64-bit/32-bit-unsigned faults, export refusal and 320/390/1280-pixel geometry). `Makefile` now runs the calculator suite.
- Review-tree verification: `make test` passed 44 Briev tests (9 CORE-002 + 8 ISA-001 + 6 ISA-002 calculator + 6 EDIT-001 + 7 RUN-001 + 4 SRC-001 + 4 UI-001), 20 legacy fixtures with 38 QEMU AArch64/RV64 target runs, the five-instruction real-target checks, the portrait editor suite and the new calculator browser checks. `node docs/implementation/check.cjs --test`, `node --check smoke.cjs`, `git diff --check`, `praetor validate --warn --target src` and root Praetor validation passed.
- Briev was not rebuilt or modified for this package; the pinned release binary remains SHA-256 `3df3ececf927858526662f8cdfca9a30fee1c97b100db20cabe7056692b275e0`. The `b-show` negation limitation found while building the calculator is recorded as GAP-2026-12-17-04 in `ISSUES.md`.

## Change history

- 2026-12-17T21:28:37+01:00 — Plan created before implementation.
- 2026-12-17T22:00:00+01:00 — Completed — width-aware evaluation and execution, calculator UI, presets, flags, target/export support and explicit refusal boundaries verified; next package REG-001.
