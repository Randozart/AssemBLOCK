---
schema: "codex-work-plan/v1"
created_at: "2026-12-23T23:54:29+01:00"
timezone: "Europe/Amsterdam"
status: "completed"
baseline_commit: "31c97c5"
supersedes: []
superseded_by: []
related: ["docs/implementation/packages/academy-machine.md, docs/architecture/execution-model.md, docs/academy-curriculum.md"]
---

# isaed-001-from-blocks-to-bytes

## Purpose

Complete ISAED-001, From blocks to instruction bytes: provide a trusted booth fixture whose block IDs map to source spans, real machine bytes and real disassembly on AArch64 and RV64; decode documented fields; demonstrate physical register mapping and RV64 x0; and expose the evidence without executing untrusted native input.

## Approach and alternatives

Create a pure `src/encoding.bv` fixture model holding the booth program's cross-assembled words and disassembly, with explicit provenance and an `assembled` status. AArch64 and RV64 fixtures show an immediate constant, a register copy, multi-instruction expansion (AArch64 JLT -> SUBS + B.LT), literal-pool pieces and physical register fields. Field decoding extracts bit ranges from the real little-endian bytes rather than from a fabricated preview. `src/profiles.bv` supplies the logical-to-physical mapping and the read-only `x0` proof. Add a Developer/Academy Inspect panel showing the fixture and decoder, and tests that verify bytes, fields, expansion and x0.

- Reassemble arbitrary user programs in the browser (rejected: no trustworthy assembler boundary and would risk untrusted native execution). Show source-only previews as if they were machine code (rejected: the panel labels the fixture as assembled and never invents disassembly). Hardcode only the small fixture words (rejected: bytes come from the cross tools and are recorded with provenance and tests).

## Scope and documentation

src/encoding.bv, src/profiles.bv, index.rbv, tests/encoding.bv, Makefile, smoke.cjs, docs/architecture/execution-model.md, docs/academy-curriculum.md, docs/implementation/DEPENDENCIES.md, docs/implementation/PROGRESS.md.

## Verification

- `tests/encoding.bv` verifies the trusted fixture bytes, AArch64/RV64 disassembly, constant/copy/multi-instruction expansion, AArch64 Rd/Rn/Rm/cond decoding, RV64 rd/rs1/imm/opcode decoding, logical-to-physical mapping and read-only x0.
- `brievc check index.rbv`, `make build`, `make format-check`, `praetor validate --warn`, queue check, `node --check smoke.cjs`, `git diff --check` and full Chromium smoke including the encoding panel.
- The panel explicitly labels assembled fixture bytes and never executes native input.

## Results and evidence

- `src/encoding.bv`: added trusted AArch64/RV64 ticket-booth fixtures with cross-assembler provenance, real little-endian bytes, addresses, disassembly, source-block IDs, expansion labels and documented field specs; added bit-range field decoding and physical-register notes via `src/profiles.bv`.
- `index.rbv`: added the *From blocks to bytes* panel in Inspect, target switching, fixture rows, field decoder and register proof; the panel is display-only and labels assembled evidence.
- `tests/encoding.bv`: verifies the fixture bytes, AArch64 `subs`+`b.lt` expansion, RV64 `addi`/`blt`, all documented fields, logical-to-physical mapping and RV64 `x0` read-only/destination restrictions.
- `Makefile` and `smoke.cjs`: added the encoding suite and browser checks for the trusted bytes, expansions, field decode, RV64 x0 and portrait/desktop layout.
- Checks: `tests/encoding.bv` 2/2; `brievc check index.rbv` OK; `make build` wrote `build/index.html`, `build/index.ll`, `build/index.wasm`; `make format-check` passed (135 files); `praetor validate --warn` passed; queue check, `node --check smoke.cjs` and `git diff --check` passed. Full Chromium smoke passed, including `Passed encoding lab: trusted booth bytes, expansions, field decode and RV64 x0`.
- Compiler-boundary note: verification used the validated Dec 22 release binary `../briev-lang/target/release/deps/brievc-997cd94a0f8bef01` with `BRIEV_HOME=../briev-lang`; the current sibling release binary enforces the in-progress integer-division proof migration and rejects unchanged baseline AssemBLOCK.

AI usage note: no benchmark claim is made; this slice presents trusted encoding evidence and does not execute native fixture bytes.

## Change history

- 2026-12-23T23:54:29+01:00 — Plan recorded; trusted fixture and decoder implementation followed.

- 2026-12-24T00:15:00+01:00 — Implemented trusted booth bytes, decoder, register proof and Inspect panel; focused suite, build, format, Praetor, queue check and full Chromium smoke passed.
