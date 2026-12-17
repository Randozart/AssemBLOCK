# Acceptance and evidence

A package is complete only when its positive and negative checks, relevant cross-cutting checks below and required repository gates pass. Tests are part of the deliverable. A missing dependency, unrun suite, unsupported backend or stale artifact is an explicit incomplete result. Keep the card open with a reproduction. Never remove a test, raise a limit or change an expected result solely to get green.

## Baseline and final checks

Use a current Briev checkout with its release compiler and Playwright installed, plus Chromium, Node, GNU cross-binutils and QEMU user emulators for AArch64 and RV64. Default sibling path is ../briev-lang. From the repository root, inspect the [Makefile](../../Makefile) and [fixture harness](../../smoke.cjs) before executing them.

```sh
export BRIEV_ROOT="${BRIEV_ROOT:-../briev-lang}"
git status --short
git rev-parse HEAD
git -C "$BRIEV_ROOT" rev-parse HEAD
(cd "$BRIEV_ROOT" && ./target/release/brievc freshness)
node docs/implementation/check.cjs
make test
praetor validate --warn
git diff --check
git diff --cached --check
```

Run new suites from the normal test target. Do not leave a passing isolated test outside the main gate. Record exact baselines including dirty files, compiler digest, profiles, tool versions, fixture hashes and failing output. Build only trusted fixtures until the isolated runner exists. Keep build artifacts out of commits. Use workspace-approved build roots for large builds.

## Required review by change type

| Change | Evidence in addition to the package tests |
|---|---|
| Program and UI | Pointer, touch and keyboard produce the same order. Check Academy and Developer, undo, cancel and invalid edits. Inspect desktop and portrait screenshots. Retain the existing widths and verify focus, non-color cues, reduced motion and no document overflow. |
| Instructions and emission | Check byte-exact download, expected effects, independent result oracle, both existing profiles, unsupported profile and hidden alternatives. Include signs, boundaries, aliases and invalid operands. |
| Execution and memory | Confirm stop reasons, replay, state before and after a fault and unchanged unrelated registers and bytes. Verify all declared observables, reporting any that could not be captured. |
| Persistence | Reopen a copy, import a malformed project, interrupt a save and test recovery. Confirm no secrets, local paths or progress in shared content. |
| Academy | Start at the campaign entrance, solve a job, fail a fixture, retry, fork, return and rescore. No score or unlock can be forged by opening Developer. |
| Hosted or native execution | Validate denial without isolation, time and memory limits, no network, output bounds, cleanup and cancellation. Never run arbitrary downloaded programs on the host. |
| Optimization | Record reference hardware, revision, fixed inputs, warmup, sample count, median, tail and output parity. Report regressions and counterexamples. No speed claim from QEMU. |
| Documentation | Check local links, examples, plan lineage and dependency graph. Match current claims to actual source. |

## Existing regression oracles

- MOV 6 and ADD self yield 12. The two target shift overrides can be toggled separately. Editing to MOV r1, 17 and ADD r0, r1, r1 yields 34. One incompatible source edit leaves exported bytes unchanged.
- MOV 32769 followed by SEXTH yields −32767 and low byte 01. The current RV64 preview expands to two shifts. The inline double called twice after MOV 6 yields 24.
- The current QEMU harness compares the full return register before returning a process status. It does not check the whole machine, all inputs or elapsed hardware time. Extend harnesses when the observable contract grows.

## Evidence lifecycle

Write the implementation notes and handoff before final checks. Freeze source, index, toolchain and fixtures. Follow the local verified-development final-validation procedure when installed, including source-bound review artifacts, required gates and final freshness status. Keep evidence outside the checkout. If unavailable, record that fact and run accessible checks without claiming equivalent verification. A correction invalidates affected results. Rerun after changing covered inputs. Report the package, tests, limitations and next eligible ID. Release authorization is separate.
