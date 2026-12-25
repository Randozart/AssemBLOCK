# R4 slice: pure machine-lens observation projection

Date: 2026-12-25 13:53:07 +0100 CET (Europe/Amsterdam)
Baseline: main at 5247b96

Purpose: move the machine-lens observation labels and view projection (stage
selectors, branch text, reads/phases rows) out of index.rbv into a pure
controller module, leaving refresh_machine_lens as a thin adapter that owns
document/debug/fixture inputs and calls the projection.

Scope: src/controllers/machine_lens.bv with typed MachineLensView,
machineLensInstructionLabel, machineLensAluLabel, machineLensWriteLabel,
machineLensSummaryLabel, branchKindLabel, branchOperandText, branchDetailText,
machineLensViewFor; tests under tests/controllers/machine_lens.bv.

Invariants: persistence, DOM IDs, single-writer b-bind, Developer isolation,
portrait layout, typed projection of existing flat display scalars unchanged.

Verification: controller tests, brievc check index.rbv, full smoke, format-check.
