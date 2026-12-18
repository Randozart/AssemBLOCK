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
- **GitHub:** https://github.com/Randozart/briev-lang/issues/300 (comment 7813553803 records the RUN-001 Session/list-handle manifestations; closed as completed 2026-12-18).
- **Closing regression:** a WASM fixture must keep an imported struct root state intact when passed to a function, preserve dynamically allocated string fields across a freshly built struct/Result handoff, and round-trip `n as String` in a returned struct without a trap. Then AssemBLOCK can return to `let program: Document` and a shared finalize helper.

## 2026-12-17 19:30 CET · GAP-2026-12-17-03 · UI-001 Briev compiler and b-each findings

- **Classification:** Briev WASM ABI and RBV dynamic-list limits; worked around in UI-001 rather than changing the compiler.
- **Versions:** Briev source `ebfa36c74` with unrelated external backend edits preserved; pinned release `brievc` SHA-256 `3df3ececf927858526662f8cdfca9a30fee1c97b100db20cabe7056692b275e0`; Playwright Chromium on Linux x86-64.
- **Struct-return field access in a txn:** reading a field of a local `Instruction` returned by a helper (or taking `::Length` of a local `String` returned by a helper) produced invalid IR such as `%t2 = call i64 @instructionAtPosition` followed by `load ptr %t2` or a double indirection. UI-001 keeps scalar snapshot helpers (`instructionOpAt`, `instructionIdAt`, `instructionKindAt`, etc.) and validates row ordinals against `count` instead of reading local String lengths.
- **b-each item string triggers:** a probe binding `b-on:click="pick(row.id)"` where `pick` takes `String` hung the Chromium page on click; the same probe with `b-on:click="pick(row.n)"` and an `Int` parameter worked. UI-001 passes the numeric row ordinal through item triggers and resolves the stable instruction ID inside the transaction.
- **b-each object rows:** item projection works for `obj` rows but plain `struct` rows projected as a bare scalar and rendered every `b-text` as `true`. The canvas uses an `obj EditorRow`.
- **Heap pressure in repeated edits:** deriving both target-profile sources on every edit exhausted the browser `WebHeap` allocation map around 425 instructions. The source pane only needs portable bytes and target previews are computed per visible row, so `deriveView` calls `emit(document, [])`; the UI now reaches 512 instructions and rejects the 513th with the declared limit notice.
- **Closing regression:** once Briev fixes these shapes, add compiler tests for function-return struct/String field access inside txns, string item-trigger marshalling, and `List<struct>` b-each projection, then simplify the scalar snapshots and ordinal triggers.
- **Recheck 2026-12-18 (Briev main `a7ef77c8a`):** plain `struct` b-each rows still render every `b-text` as `true`, and a String item trigger (`pickText(row.id)`) still does not update state while the Int-ordinal form does. Struct-return field access inside a txn now passes. Heap pressure was not re-probed.
- **GitHub:** https://github.com/Randozart/briev-lang/issues/303


## 2026-12-17 22:00 CET · GAP-2026-12-17-04 · RBV `b-show` rejects boolean negation

- **Classification:** Briev view-directive/expression limitation; worked around in ISA-002 without changing the compiler.
- **Versions:** Briev source `ebfa36c74` with unrelated external backend edits preserved; pinned release `brievc` SHA-256 `3df3ececf927858526662f8cdfca9a30fee1c97b100db20cabe7056692b275e0`.
- **Affected:** ISA-002 word calculator visibility in `index.rbv`.
- **Minimal shape:** a `b-show` directive using a negated root Bool such as `b-show="!exportAllowed"` fails `brievc build` with: `view expression '!exportAllowed' is unsupported (Phase 2 directives) — only field, field <op> <literal>, or a literal`.
- **Workaround:** positive `b-show="exportAllowed"` for the allowed state, `b-hide="exportAllowed"` for the inverse, and explicit comparisons such as `exportAllowed == false` in `b-class` keep the same behavior. No derived boolean or conjunction is required.
- **Closing regression:** `b-show` and `b-hide` should accept boolean negation and simple conjunctions such as `field && otherField`, with a compiler regression test and the same behavior in the browser. Then the calculator can drop the split visible/hidden spans.
- **Recheck 2026-12-18 (Briev main `a7ef77c8a`):** `b-show="!flag"` still fails with the same `view expression` diagnostic.
- **GitHub:** https://github.com/Randozart/briev-lang/issues/304


## 2026-12-17 22:31 CET · GAP-2026-12-17-05 · RBV b-each nested item containers and reserved `spec` identifier

- **Classification:** Briev view-template/parser limitations; worked around in REG-001 without changing the compiler.
- **Versions:** Briev source `ebfa36c74` with unrelated external backend edits preserved; pinned release `brievc` SHA-256 `3df3ececf927858526662f8cdfca9a30fee1c97b100db20cabe7056692b275e0`.
- **Affected:** REG-001 generated register inspector in `index.rbv`; `src/profiles.bv` local names.
- **b-each nested containers:** a b-each item whose wrapper `div` contained two nested `div` siblings (`regIdentity` and `regMaps`) generated a template containing only the first nested div and its bindings; the second container disappeared, so target aliases and chips never rendered. The same markup with `span` containers for the inner sections preserved both branches and all bindings. Keep a single item wrapper and avoid multiple nested `div` siblings inside a b-each template until this is fixed.
- **Reserved identifier:** using `spec` as a local variable or function parameter failed to parse with `expected identifier, found 'spec'` (for example at `defn specMatches(spec: RegisterSpec, ...)`), with no indication that the word is reserved. Renaming to `regSpec` compiled and passed.
- **Closing regression:** add compiler/view tests for multiple nested `div` siblings inside a b-each item template and for reserved-word diagnostics (or allow `spec` as an ordinary identifier). Then the inspector template can return to the clearer div-based structure if desired.
- **Recheck 2026-12-18 (Briev main `a7ef77c8a`):** a second nested `div` sibling (`.desc`) is still omitted from b-each output, and `defn specMatches(spec: Int)` still fails with `expected identifier, found 'spec'`.
- **GitHub:** nested-container loss https://github.com/Randozart/briev-lang/issues/305; reserved `spec` identifier https://github.com/Randozart/briev-lang/issues/306.


## 2026-12-17 23:02 CET · GAP-2026-12-17-06 · `reg` is a reserved identifier

- **Classification:** Briev parser ergonomics; worked around in SAVE-001 without changing the compiler.
- **Versions:** Briev source `ebfa36c74` with unrelated external backend edits preserved; pinned release `brievc` SHA-256 `3df3ececf927858526662f8cdfca9a30fee1c97b100db20cabe7056692b275e0`.
- **Affected:** SAVE-001 `DecodedArg` landing in `src/project.bv`.
- **Minimal shape:** declaring a struct field or local named `reg` fails with `invalid statement: 'reg' is reserved and cannot be used as a name`; the diagnostic is clear but the reserved list is not otherwise discoverable. Renaming the field to `regIndex` compiled and passed all tests.
- **Workaround:** use `regIndex` (or another non-reserved name) for register indices in Briev data structures. The existing GAP-2026-12-17-05 records `spec`; `reg` joins the practical reserved-name list.
- **Closing regression:** publish the reserved-word list or permit `reg` as a field/local name where unambiguous; add a parser test once changed.
- **Recheck 2026-12-18 (Briev main `a7ef77c8a`):** `struct DecodedArg { reg: Int; }` still fails with `invalid statement: 'reg' is reserved and cannot be used as a name`.
- **GitHub:** https://github.com/Randozart/briev-lang/issues/306 (combined with the reserved `spec` finding).

## 2026-12-18 00:00 CET · GAP-2026-12-17-07 · Webstack String → Int cast corrupts decimal values

- **Classification:** Briev webstack cast-lane defect; fixed in Briev, previously worked around in SAVE-002.
- **Versions:** Briev source `ebfa36c74` with unrelated external backend edits preserved; pinned release `brievc` SHA-256 `3df3ececf927858526662f8cdfca9a30fee1c97b100db20cabe7056692b275e0`; Playwright Chromium on Linux x86-64.
- **Affected:** SAVE-001 project decoding/validation and SAVE-002 storage math in the browser.
- **Minimal shape:** a probe rendering `to_string(to_int("1")), … to_string(to_int("1000000000"))` in an RBV page produced `1,2,3,6,-1,-1,-1`; `"9"` and every multi-digit string tested returned `-1`. Native `brievc test` does not show the defect.
- **Observed impact:** the first browser save accepted a project whose module ID was `"1000000000"` but whose `nextId` was only `"3"`; the second save failed with `number-range` while decoding the same canonical shape.
- **Former workaround (removed 2026-12-18):** `src/project.bv` and `src/storage.bv` used an explicit byte-wise `parseDecimalInt` for canonical decimal IDs and numbers; `index.rbv` used `parseStatusInt` for its internal status snapshots.
- **Closing regression:** webstack tests must parse `"0"`, `"9"`, `"10"`, `"65535"` and `"1000000001"` correctly under the browser cast, and SAVE-001/SAVE-002 validation must reject a `nextId` below the module high-water mark in WASM as well as native tests.
- **Resolution (2026-12-18):** fixed in the Briev compiler branch `fix/webstack-project-persistence-gaps` (GAP-07 in `3e08704ca`, final head `793ad7ecb`). The portable cast lane now respects target `Int` width; `wasm32_parity::webstack_string_to_int_uses_target_width_bounds` covers `0`, `9`, `10`, `65535`, `1000000000`, signs and clamping. AssemBLOCK removed `parseDecimalInt` from `src/project.bv`/`src/storage.bv` and `parseStatusInt` from `index.rbv`; canonical-decimal validation still runs before `to_int`.

## 2026-12-18 00:00 CET · GAP-2026-12-17-08 · Webstack `std/json` parser crashes Chromium near 254 array entries

- **Classification:** Briev webstack parser/runtime memory defect; fixed in Briev, previously guarded in SAVE-002.
- **Versions:** same pinned `brievc` and Chromium environment as above.
- **Affected:** `project.decode` inside browser autosave verification, recovery and paste import.
- **Evidence:** with a generated canonical project containing `n` MOV instructions, browser boot/recovery was alive at `128`, `192`, `224`, `240` and `252` instructions and crashed at `254` and `256`. A standalone page calling only `json_parse` on a 22,290-byte, 256-instruction project crashed before returning. `project.encode` of 256 instructions returned `encoded 22290` successfully in the same harness, and the live UI could export a 512-instruction project.
- **Why this matters:** the editor intentionally accepts 512 instructions, so unconditional debounced autosave or recovery decode could take down the tab even though the program is valid.
- **Former workaround (removed 2026-12-18):** `index.rbv` defined `MAX_BROWSER_PROJECT_BYTES = 16384` and checked it before browser `projectDecode`. Larger drafts stayed editable and exportable, but autosave paused with a visible **Large draft** notice and paste import returned a diagnostic.
- **Closing regression:** browser `json_parse` must round-trip a 512-instruction canonical project without a renderer crash; then remove the 16 KiB guard and test autosave/recovery/import at the 512-instruction UI limit.
- **Resolution (2026-12-18):** fixed in the same compiler branch (GAP-08 in `3e08704ca`, with follow-up sret-pooling fixes). `wasm32_parity::webstack_json_parser_handles_512_instruction_project` passes, and the AssemBLOCK Chromium smoke now autosaves, reloads, exports, clears and paste-imports a full 512-instruction project. `MAX_BROWSER_PROJECT_BYTES`, the 16 KiB probe, the **Large draft** state and the import rejection were removed.

## 2026-12-18 00:00 CET · GAP-2026-12-17-09 · WASM transaction/struct ABI and namespace shapes in SAVE-002

- **Classification:** Briev WASM lowering/transaction optimization constraints; fixed in Briev, previously worked around in SAVE-002.
- **Versions:** same pinned `brievc` and Chromium environment.
- **Affected:** `src/storage.bv` and `index.rbv` integration.
- **Observed failure shapes:**
  - Returning the large `RecoveryOutcome` directly from a `match` tail in `recoverFromGeneration` emitted invalid LLVM IR (`%t17` defined `i64`, later used as `ptr`). Assigning one local outcome and returning once fixed it.
  - Calling an imported helper returning `Result<Project, List<Diagnostic>>` inside an RBV transaction and matching/reading its fields emitted invalid IR (`%t0` defined `i32`, used as `ptr`) and, for `projectDecode`, a bad `%t1 = sext i32 %arg0 to i64` pointer use. Transactions now receive primitive status/snapshot `String`/`Int`/`Bool` values; all `Result<Project>` and `SaveOutcome`/`RecoveryOutcome` handling stays in pure helper defns.
  - Reading `local_get(...)::Length` inside `boot_project` caused reload to stay on `main` instead of the stored `copy-1` active ID. Assigning the foreign fallback directly fixed active-copy restoration.
  - `import_project` initially did nothing in the browser when every state assignment was conditional; adding the unconditional user-visible `projectIoNotice = "Validating project…";` at the start retained the transaction and restored all branches.
  - `src/edits.bv` and `src/project.bv` both defined a private `oneError`; importing both in `index.rbv` failed with a shared-root-namespace conflict. The project helper was renamed `projectError`.
- **Former workaround/risk (removed 2026-12-18):** complex result/struct returns and foreign-string field/length reads were kept out of transactions, and state-mutating transactions carried an unconditional observable write when needed. The pure storage boundary (`tests/storage.bv`) remains the behavioral oracle; browser tests verify the adapter.
- **Closing regression:** add compiler/WASM tests for transaction matches over imported `Result<Struct>` values, conditional-only transaction writes, `::Length` on foreign-returned strings, and match-tail struct returns; then simplify the primitive status snapshots.
- **Resolution (2026-12-18):** fixed in the same compiler branch (GAP-09 in `3e08704ca`; the final hidden-call-prefix ordering fix is `ac9c94fb5`, docs head `793ad7ecb`). `wasm32_parity` passes 9/9 covering the transaction/struct shapes, `ir_skeleton` passes 3/3 (21 pinned fixtures), and the compiler quick gate passes 4593/4593 (`target/gate-results/20261218T132425Z-bd632184839e/manifest.json`). AssemBLOCK replaced the primitive status/snapshot adapters with typed `SaveAttempt`, `RecoveryAttempt` and `ImportAttempt` values consumed inside transactions, removed the unconditional "Validating project…" state write, assigns the stored active-copy ID directly in `boot_project`, and calls `autosave_now()` without snapshot re-encoding.
- **Remaining separate limitation:** the shared-root namespace collision between two modules defining the same non-exported helper (`oneError` vs `projectError`) is not fixed by GAP-09; AssemBLOCK keeps the `projectError` rename and the compiler issue remains open as a module-qualified internal-symbol change.
- **Recheck 2026-12-18 (Briev main `a7ef77c8a`):** two imported modules each defining `oneError` still fail with `import name 'oneError' conflicts ... one shared root namespace`.
- **GitHub:** https://github.com/Randozart/briev-lang/issues/307
