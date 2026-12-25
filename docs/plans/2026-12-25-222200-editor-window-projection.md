# R3/R4 slice: pure editor window and derived-view projection

Date: 2026-12-25 22:22:00 +0100 CET (Europe/Amsterdam)
Baseline: main at 7189051

Purpose: move the editor/source-pane presentation out of index.rbv into a
pure view module, leaving index.rbv with only the thin callers.

Scope: src/view/editor_view.bv with bodyById, currentWindow, DerivedView and
deriveView (no root state, no DOM, no persistence); tests under
tests/view/editor_view.bv.

Invariants: emission semantics, heap-budget note (no full target profiles),
portable-source display unchanged; no second writer introduced.

Verification: controller tests, brievc check index.rbv, full make test, smoke.
