# Promotion cutover — promoted compiler at AssemBLOCK main 249b6f8

Date: 2026-12-24 (Europe/Amsterdam, UTC+0100) — 20:37:23

Purpose: replace the compatibility compiler (`briev-lang-r1-compat`) and the
`../briev-lang` release binary (PE-5 skeleton, unproven) in AssemBLOCK with the
promoted compiler from the final reconciled gate, and verify against current
`main` (`249b6f8`, post-coverage R4 slices).

Scope: AssemBLOCK only. No source changes except build/config pin. No weakening
of proof obligations or smoke coverage.

Baseline: `main` at `249b6f8` (Extract pure machine adder and ripple controllers).
Promoted compiler: `/home/randozart/Desktop/Projects/briev-lang-final-gate/target/release/brievc`
(gate pass evidence: `/home/randozart/briev-evidence/final-promotion-gate-20261224-run/logs/`;
binary SHA-256 fbb9ba3a1d7a2dc3f73be0d124d484b2973163b41f0f327aa3f3d3ebd7d6f8dc).

Approach:
1. Point `Makefile` BRIEV_ROOT at the promoted-gate checkout.
2. Run `brievc check index.rbv`, `make test` (52 Briev tests + cjs harnesses), `make build`, full Chromium `smoke.cjs`.
3. Update upgrade-gate baseline reference / pin in AssemBLOCK docs; record evidence.

Verification: actual check/build/smoke/test logs, not assumed.

Out of scope: R4 remaining slices, R5, C5 public-state write barrier.
