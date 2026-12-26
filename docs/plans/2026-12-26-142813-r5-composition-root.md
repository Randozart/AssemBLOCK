# Finish the AssemBLOCK composition root

Created: 2026-12-26T14:28:13+01:00 (Europe/Amsterdam)
Baseline: eb6711e, clean main.
Related: 2026-12-24-124137-index-rbv-modularization.md (R5).

Move the step/next labels into the existing editor view module. Retain the root transaction and its state writes. Document template, persistence and source ownership. Extend the existing format gate with narrow checks for inline style/script, manual JavaScript imports, legacy progress scalars and duplicate stage maps.

Keep larger editor and storage routines together when extracting them would obscure command ordering or compiler workarounds. An altered Step or Next label or a changed browser save/reload outcome falsifies the behavior-preservation claim.

Verify the checker with negative and positive unit cases, then run brievc check and the full make test suite on the intended commit. Keep logs outside the checkout under ~/.local/state/assemblock-verification/r5-composition-root. Publish the exact tested bundle and verify HTTPS bytes and service health.

Implementation moved the two step labels together into the editor view module. The format gate checks the root alongside its existing formatting checks. The architecture guide records the ownership boundaries.
