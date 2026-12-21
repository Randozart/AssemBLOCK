# Implementing AssemBLOCK

For Academy work use the [Academy handoff](implementation/ACADEMY.md) and its goal-specific checker commands before selecting a package.

Start here from a fresh checkout. The default assignment is **one verified package**. This guide applies equally to DeepSeek and a human contributor. The user’s requested package or scope takes priority. Follow the workspace and repository instructions.

> Read docs/AGENT_GUIDE.md. Select the next eligible package, implement it, verify it, and record a handoff. Keep the work local.

## Find the next change

1. Run the following from the repository root. Read the actual diff, including untracked work, before touching shared files. The checker reads documentation only.
   ```sh
   git status --short
   git log -3 --oneline
   node docs/implementation/check.cjs
   ```
2. Read [the queue](implementation/DEPENDENCIES.md) and [handoffs](implementation/PROGRESS.md). Resume your own unfinished work before starting another package. Check for another agent's claim, pending changes and stale assumptions. The checker cannot see ownership outside the checkout. Coordinate overlapping edits. Never discard work to obtain a clean tree.
3. Open the reported card, its phase in [the roadmap](implementation/ROADMAP.md), [acceptance rules](implementation/ACCEPTANCE.md) and the contracts it touches. Follow links to the two design plans for rationale. Existing code is evidence of current behavior. A proposed identifier in this handbook does not establish a compiler feature.
4. Write a datetime-stamped plan in docs/plans before changing project files. Use Europe/Amsterdam, ISO time with offset, package ID, baseline, affected interfaces, alternatives, risks, falsifying test and verification commands. Link related decisions. Record the claim as active and identify the owner and plan in PROGRESS. Work on one coherent change at a time.
5. Establish the baseline with the [build instructions](../README.md). Capture a failing test or a measured limitation before changing semantics. Implement the smallest complete change through the shared model. When the scope is too large for one review, split it into smaller cards, transfer every original acceptance test and reroute dependencies before starting. Keep decision history.
6. Run focused tests during development. Update examples and documentation, complete the card-specific checks and follow the final validation procedure. If blocked, record the smallest reproduction and next action using [the gap protocol](implementation/LANGUAGE-GAPS.md). Proceed with independent eligible work when in scope. Never silently mark a prerequisite done.
7. Record the result in PROGRESS. While a change awaits checks use review. Set done only after its criteria have passed, then freeze and rerun required checks against the final recorded tree. If a final gate fails, reopen the package, preserve the failure and rerun after repair. Store final fingerprints and logs outside the source tree. No publication, pushes, cross-repository edits or external issue creation are implied.

## Where the prototype lives

| Today | First places to inspect |
|---|---|
| Application | [index.rbv](../index.rbv) owns the view, styles and RBV state. Search for symbols instead of line numbers. |
| Editor window | `src/editor.bv` computes bounded visible windows and dispatches gestures to commands; `buildEditorRows`, `sync_view` and the `b-each` row template bind it to the canvas. |
| Edits | `src/edits.bv` applies typed commands with revision checks, inverses and undo/redo. `index.rbv` builds gestures and commits them through `dispatch`. |
| Program | `src/program.bv` owns typed documents, stable identities and the legacy decoder. The UI displays only the entry body; the model has no fixed slot count. |
| Output | `src/emit.bv` produces portable and target-profile source, byte spans and diagnostics; `index.rbv` renders the visible target previews per row. |
| Execution | `src/execution.bv` replays ordered instruction IDs with inline expansion and resumable budgets; `advance` exposes prefix controls. |
| Project exchange | `src/project.bv` encodes/decodes the v1 JSON project and validates identities, references, limits and asset paths; `src/storage.bv` owns generation envelopes, conflict/quota handling, recovery and forks; `tests/projects/` and `tests/storage.bv` hold reviewed fixtures. |
| Verification | [Makefile](../Makefile) builds bundled HTML and runs the Briev suites. [smoke.cjs](../smoke.cjs) exercises Chromium (including virtual scrolling) and checks selected programs with brievc, GNU cross-tools and QEMU. |
| Future modules | Paths under src/ and tests/ on cards are proposed boundaries. Confirm Briev import, build and test support before creating a module. Keep equivalent code in index.rbv temporarily if packaging is the demonstrated blocker. |

## Guardrails

- Author application behavior in Briev. Use RBV for the view, BV for reusable logic and BAD for assembly. Generated browser bindings and external test tooling are distinct from handwritten runtime JavaScript. Never patch build/index.html or ship the test harness.
- One shared editor, instruction catalogue and semantic implementation serve Academy and Developer. Views dispatch validated commands. Target adapters own target-specific rules. Tests can use independent expected values.
- Preserve the existing working experience during migration. Do not expand four hand-coded slots to a larger fixed number. Declare memory, execution and display budgets with explicit diagnostics. No silent truncation, fallback or invented machine state.
- Keep portable mode first. A hidden target can still have authored source. Never erase overrides, unknown syntax, comments or unrelated project data to make a conversion succeed.
- Distinguish preview, compiled output, measured execution and proof. Never equate passing examples with equivalence. Never use emulated time to claim target hardware speed.

- Persist projects through `src/storage.bv` generations, never by adding storage fields to the portable `Project` JSON. Keep active-copy IDs and view preferences in separate keys. Browser project decode is expected to cover the full 512-instruction editor limit; do not add byte/size guards or primitive status snapshots around the typed project/storage helpers. Keep the 512-instruction browser autosave/import smoke green.
- Native execution of user projects requires the isolation boundary in [execution](architecture/execution-model.md). Existing local fixture tests do not provide that boundary. Keep secrets, server details, logs and deployment handoffs private.

## Formatting and style

- Run `make format-check` before handoff; `make test` runs it automatically.
- Use UTF-8, LF line endings, four-space indentation for Briev/CJS, one final
  newline, no trailing whitespace or tabs, and no consecutive blank lines.
- Keep Briev code within 120 columns after ignoring string-literal contents
  and trailing comments. Dense `<view>`/`<style>` markup in `index.rbv` is
  exempt; long human-readable prompt strings may remain on one line.
- Wrap long function signatures, calls, conditions and multi-field struct
  literals. Keep one statement per line.
- Use `match` for finite value dispatch (including guarded, range and `|`
  alternatives) and early-return `when` guards for validation. For ordered
  predicate tables, use the compiler's multi-branch `when { cond => ..., _ => {} }`
  form rather than a chain of flag-gated `when` statements.
- `.editorconfig` supplies the same whitespace defaults to editors; the Node
  checker (`tools/check-format.cjs`) is the authoritative repository gate.

## Contract index

[Program and edits](architecture/program-model.md) · [Instructions and operands](architecture/instruction-model.md) · [Execution](architecture/execution-model.md) · [Memory](architecture/memory-model.md) · [Source generation](architecture/source-generation.md) · [Project format](architecture/project-format.md)
