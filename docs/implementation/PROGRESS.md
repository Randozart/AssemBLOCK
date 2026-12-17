# Implementation handoffs

The [queue](DEPENDENCIES.md) owns package state. This append-only log explains changes. For each new state add a heading in the form `## ID · state · ISO timestamp with offset · owner`. Include the baseline, plan link, changed files, behavior, checks and failures, evidence reference, outstanding decision or gap ID and the next concrete action. Keep local absolute paths, private logs and credentials out. Record a portable evidence label and keep the final manifest privately under that label.

## Baseline · 2026-12-17 · e196edf

The two-register editor, four-block canvas, one inline definition, target previews and external QEMU fixtures are working starting points. See the [usage guide](../../README.md). No future package is marked complete on the strength of the prototype. Begin with the checker output. The first handoff should include the legacy decoding fixture and a before/after source comparison.

## Entry example

Copy the following shape, substituting the actual ID, state, time, owner and evidence label. Use a new entry at each transition. The text below is an example, not a claim.

```text
## ID · active · YYYY-MM-DDTHH:MM:SS+01:00 · owner

Baseline and plan — revision, dirty paths, link to dated plan
Scope — files claimed, expected observable
Checks — baseline, focused checks, gate outcomes or pending
Evidence — portable label and relevant tool revisions
Blockers — gap ID, reproduction or none
Next — exact command or test to resume
```
