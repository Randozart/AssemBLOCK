# Implementation issues

## 2026-12-17 11:25 CET · Completion display

The RBV view compiler rejected a direct comparison between two fields in b-show. The advance transaction now compares the program counter and length in Briev, and edits invalidate the completion flag.

## 2026-12-17 11:59 CET · Tablet layout

Developer switched to flex at 800 pixels but inherited column direction only below 761 pixels. The register panel overflowed at 768 pixels. Set the direction at the Developer breakpoint and cover both sides in Chromium.

## 2026-12-17 12:25 CET · Source download

A single string replacement encoded only the first newline. The RBV download builder now handles every newline and assembler hash sign. Browser tests compare downloaded bytes with the complete source including target alternatives and inline definitions.

## 2026-12-17 14:40 CET · GAP-2026-12-17-01 · Decoder call inside an RBV txn rolls back legacy writes

- **Classification:** Briev wasm/import interaction; not a blocker for CORE-002 because the legacy slot path remains authoritative.
- **Versions:** Briev `28a5ff93d5a0d2707cd2de1025fb78b95f9fbbce`; `brievc` SHA-256 `28adb130c1aed35877f1f66ab4106fc5eddfde38632a765a7405b33f8c820593`; Playwright Chromium on Linux x86-64.
- **Affected:** CORE-002 typed bridge in `index.rbv`; future EDIT-001/UI-001 live wiring.
- **Minimal shape:** with `src/program.bv` imported, a txn that writes `a`, `b`, `count` and `source`, then calls a pure helper that builds `List<LegacySlot>` from those globals and calls `decodeLegacy`, does not commit the writes. A minimal reproduction is `make build` with the following txn shape, then a browser click:
  ```briev
  defn modelCount() -> Int {
      let d: Result<Document, List<Diagnostic>> = decodeLegacy(currentSlots(), emptyDefinitions());
      term match d { Ok(doc) => doc.bodies[0].instructions::Length, Err(_) => 0 - 1 };
  };
  txn edit() [true][count == 2] {
      a = 601; b = 2; count = 2; source = "section";
      let n: Int = modelCount();
      term;
  };
  ```
  Using constant empty lists instead of `currentSlots()` commits; calling `decodeLegacy` from `brievc test` also passes. Removing the call from `index.rbv` restores the expected `0/2` status and MOV+ADD source.
- **Observed:** in the actual app integration, after the call source remained `section .text ... ret` and status stayed `0/0`, while stepping still showed values 6 and 12. Removing the call from `edit` made the same browser actions pass.
- **Attempted alternatives:** scalar count/error helpers, two separate decoder calls, primitive-list adapter, and constant-list calls. Constant-list decode commits, but state-derived slots passed through `decodeLegacy` trigger the rollback; the simple imported `Result` function reproducer with no collection model commits normally.
- **Workaround and risk:** keep `legacySlots`, `legacyDefinitions`, `currentModelStatus` compiled in `index.rbv` as the typed boundary, but do not invoke it in `edit` yet. The legacy path remains the CORE-001 oracle. Live model use must wait for a compiler/transaction fix or a safe integration boundary.
- **Closing regression:** a reactive txn must commit scalar source/count writes before/after calling `decodeLegacy` on state-derived slots, and the UI must preserve the CORE-001 outputs. Re-run `tests/core-002.bv` and the live integration check on the fixed compiler.
- **Status — fixed 2026-12-17:** the Briev compiler merged commit `b68306ffa` fixes conditional ownership releases and local writes shadowed by root state fields. `index.rbv` now calls `currentModelStatus()` inside the `edit` transaction after each committed change and exposes `data-model-count` / `data-model-error`. The full `make test` passes: 9/9 Briev tests, 20 legacy fixtures with 38 QEMU target runs, and the portrait/editor check; `smoke.cjs` asserts the live typed model agrees with the legacy count and reports no decode error for every fixture.

## 2026-12-17 17:30 CET · GAP-2026-12-17-02 · RBV/WASM imported struct and fresh string fields across function boundaries

- **Classification:** Briev compiler WASM ABI/ownership gap; not a blocker for EDIT-001 because AssemBLOCK avoids the affected shapes.
- **Versions:** Briev `b68306ffa`; release `brievc` SHA-256 `3df3ececf927858526662f8cdfca9a30fee1c97b100db20cabe7056692b275e0`; Playwright Chromium on Linux x86-64.
- **Affected:** EDIT-001 Document storage and dynamic string identities; future packages that pass freshly built `Document` values across helpers or keep them in scalar RBV state.
- **Minimal shape:** (a) an RBV root state `let doc: Document` whose imported `Document` has list fields is stored as `i128` in `%State`, and a call `getRev(doc)` receives an `i128` where the callee expects a `ptr`, producing `apply_bitcast_invalid`; (b) a helper that builds a `Document` with a fresh `Instruction` ID and immediately passes it to another helper causes validation to observe an empty instruction ID (`[1][]`); reading the ID locally before the handoff avoids the loss. A dynamic `n as String` stored into a returned struct can also trap (`unreachable`), while `std/string.to_string(n)` survives.
- **Attempted alternatives:** storing the Document directly in root state, delegating candidate validation to a shared `finalizeResult`, and allocating IDs with `as String`. None were retained.
- **Workaround and risk:** AssemBLOCK stores the Document in a one-element `List<Document>`, uses `std/string.to_string` for dynamic IDs (including in `src/program.bv`), and inlines candidate validation in each `src/edits.bv` handler instead of passing the newly built Document to a helper. RUN-001 additionally keeps `Session` inside `src/execution.bv` and exposes a primitive-only `replayPrefix`/`ExecState` snapshot to `index.rbv`; revision reads use a pure `documentRevision()` helper. The workaround is covered by the full WASM test suite, but is brittle and should be removed once the compiler preserves these shapes.
- **GitHub:** https://github.com/Randozart/briev-lang/issues/300 (comment 7813553803 records the RUN-001 Session/list-handle manifestations).
- **Closing regression:** a WASM fixture must keep an imported struct root state intact when passed to a function, preserve dynamically allocated string fields across a freshly built struct/Result handoff, and round-trip `n as String` in a returned struct without a trap. Then AssemBLOCK can return to `let program: Document` and a shared finalize helper.
