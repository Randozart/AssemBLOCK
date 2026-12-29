---
schema: "codex-work-plan/v1"
created_at: "2026-12-29T18:34:26+01:00"
timezone: "Europe/Amsterdam"
status: "completed"
baseline_commit: "9ba572728ba4ab93a26849df17b627fa03402cc9"
supersedes: []
superseded_by: []
related: ["docs/plans/2026-12-29-171022-decisions-as-values.md"]
---

# first-cmp-assignment

## Purpose

Deliver the first playable Chapter 19 CMP assignment with a zero flag next to the register file.

## Approach and alternatives

Use x86-64, reuse the Academy editor and save keys, and grade equality in ZF while preserving both input registers. Keep a single instruction in scope for the first assignment. Verify CMP and a native consumer against the pinned compiler; choose target-restricted export only if the flag result survives a real return.

- No alternative selected yet; record any material tradeoff before implementation.

## Scope and documentation

Identify affected files, contracts and documentation before implementation.

## Verification

- Check all eight cases, PC progression, flag reset and restoration, a reversed operand solution, Chapter 18 transition and saved stars, x86-64 compiler output and execution, formatting, Praetor, evidence and full browser replay.

## Results and evidence

Record actual outcomes, affected contracts/docs, commits and evidence links as work completes.

## Change history

- 2026-12-29T18:34:26+01:00 — Plan created before implementation.

- 2026-12-29T18:40:43+01:00 — Implemented one CMP-only Academy assignment (stable ID 145, key 1145), its zero flag display and x86-64 BAD export. The pinned registry supports CMP on x86-64, AArch64 and Thumb. On RV64 it rejects CMP. Portable JZ consumes a register. The browser transition and 118 Academy model tests passed. Native x86-64 checked ZF and operand preservation over 49 word pairs. Final gates on the committed source are make test, Praetor, verified-development against 9ba5727, browser export and native verification, plus public replay. Evidence in ~/.cache/assemblock-ch19.

- 2026-12-29T18:46:15+01:00 — The separate full Academy replay found hidden ZF included in the existing register-output selectors. Display ZF in its own text element with register styling, keeping the prior browser assertions and adding a flag-specific selector. Restarted all final gates on the fixed commit.
