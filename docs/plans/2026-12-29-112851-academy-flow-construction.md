---
schema: "codex-work-plan/v1"
created_at: "2026-12-29T11:28:51+01:00"
timezone: "Europe/Amsterdam"
status: "completed"
baseline_commit: "731032e1383a5eebfbeb7a8a699bdb734c908ed0"
supersedes: []
superseded_by: []
related: ["docs/plans/2026-12-29-093850-academy-programming-review.md", "docs/plans/2026-12-29-102018-academy-cumulative-tools.md"]
---

# academy-flow-construction

## Purpose

Replace the 20 flow exercises with the reviewed 36-program sequence across Chapters 13–17.

## Approach and alternatives

Share an executable trace contract with visible timing targets, introduce protected detours and build up independent comparison programs. Map unchanged saves and isolate replacements.

One runnable entry point means the shared exit follows conditional branches in Chapter 15. Keep the 36 exercises. Use versioned storage for replaced contracts instead of resetting profiles. A correct final value with a wrong intermediate state must fail only when explicitly required.

## Scope and documentation

Academy model, new flow exercises, RBV editor and CSS, model/browser tests, curriculum and changes. Retain the existing interpreter and .bad codec. Do not edit the Briev checkout.

## Verification

- Solve every new job against all fixtures, exercise plausible failures, run make test, browser replay at phone and desktop sizes, native exports, Praetor, evidence and public checks.

## Results and evidence

Keep build, test and release evidence in ~/.cache/assemblock-flow. Reject if a starter already passes, a valid alternate solution fails, or an old score certifies an unrelated job.

## Change history

- 2026-12-29T11:28:51+01:00 — Plan created before implementation.

- 2026-12-29T11:44:37+01:00 — Implemented 30 blank and six editable starts. The single-entry shared exit is in Chapter 15. Highest address uses three inputs to extend the preceding maximum. The five-word comparison validator now matches the picker, with puzzle bounds still enforced. Focused model, legacy profile, 36-program browser and exported median and saturation checks passed before final layout adjustments. Final gates on the committed tree are make test, praetor validate --warn, verified-development against 731032e, export replay on AArch64 and RV64, then publication and public replay. Logs in ~/.cache/assemblock-flow. Human playtesting remains open.
