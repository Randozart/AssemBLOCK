# Briev and BAD gap protocol

Use this when an implementation depends on an unconfirmed capability. First inspect the installed compiler revision, target profile, imports and relevant existing examples. Reproduce in a minimal trusted fixture outside the application. Check the same case on a working profile when appropriate. Keep the original assertion. A stale compiler or absent tool is an environment issue.

| Finding | Owner and local response |
|---|---|
| Compiler accepts it and the interpreter or view disagrees | AssemBLOCK. Fix the adapter or model and keep a differential regression. |
| Briev can express a generally reusable missing operation | Standard library proposal with signature, contract, examples, costs and failure semantics. Prefer local composition while available. |
| Valid code fails to parse, lower, preserve effects or obey the target ABI | Compiler proposal with reduced source, expected and actual output, revision, spec basis and target evidence. |
| Semantics are ambiguous or require new syntax | Language design proposal with alternatives, compatibility and decision needed. Do not infer correctness from one compiler run. |
| Compiler cannot supply trace or allocation evidence | Expose the gap explicitly. Leave mapping unknown and record the tooling interface needed. |

## Local issue template

Append to [ISSUES.md](../../ISSUES.md) with a timestamp and stable gap ID. Reference the affected package and plan. Include classification, owner, minimal input, exact command and working directory, versions, expected observable, observed result, diagnostic or first differing instruction, attempted alternatives, workaround risk, dependent IDs and regression that would close it. Keep private logs out of the repo.

For example, if RV64 SEXTH emits a single instruction on a profile with an extension, compare target features and execution before reporting a compiler bug. A stale preview rule belongs in the adapter. If a legal sequence corrupts a preserved register, capture the smallest live value and before/after state in the ABI fixture.

Keep the package blocked if the required behavior is absent. Link a local gap record in PROGRESS and continue independent work. Only edit another checkout, open GitHub issues, contact others or publish with authorization. When a fix lands, record the exact revision, re-run the reproducer, test failure on the old version if practical and rerun the dependent package. Do not close solely on a report that a fix landed.
