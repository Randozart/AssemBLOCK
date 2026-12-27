---
schema: "codex-work-plan/v1"
created_at: "2026-12-27T21:51:24+01:00"
timezone: "Europe/Amsterdam"
status: "in_progress"
baseline_commit: "e9b68b168008e8e70466f067d145d161c21a8c86"
supersedes: []
superseded_by: []
related: []
---

# reusable-evidence-and-worktree-lifecycle

## Purpose

Consolidate verified worktrees, qualify AssemBLOCK on pinned Briev and measure reusable ownership evidence.

## Approach and alternatives

Retain the locked baseline and unverified or active trees. Compare direct unions, deltas and scoped memoization against independent recomputation. Preserve release decisions, staged work and diagnostics. Prefer a pinned revision over a mutable developer checkout.

- Reject any change that alters generated IR, skips a required test or changes release evidence. Avoid shared mutable Cargo build directories.

## Scope and documentation

Update the Briev contributor policy and roadmap, plus the AssemBLOCK compiler pin and build instructions. No syntax changes. Preserve existing rationale and staged files.

## Verification

- Check all worktrees, ancestry, ignored content and references, AssemBLOCK make test and smoke on snapshot, release A/B with full runtime tables, cold versus warm invalidation, applicable gates and links.

## Results and evidence

Local evidence key briev-evidence.wWdlqpf9. Append dated observations below.

## Change history

- 2026-12-27T21:51:24+01:00 — Plan created before implementation.

## 27 December · Pin qualification

The other session committed the staged Academy tree as `ed4fc43` before
the pin edits. Both test copies use tree `6c560faa302b9bb1bbd17f3d36f01d0edb40c75c`.
Build a locked release from the exact Briev Git archive, serialize
publication with flock and rename the completed directory into the
ignored revision cache. The library and configuration travel with it.
Only the root compiler cache is excluded from formatting. The nested
source and sibling controls still report malformed files. Before the
exclusion the test found three violations instead of two. Afterwards all
nine formatter tests passed and the application scan checked 198 files.

The checkout override and the default pin produced identical HTML.
A missing pin, malformed pin and absent revision each failed preparation.
A completed installation worked with the source repository unavailable.
The checkout override passed 78 Briev files and the standalone Volume II
browser test. Two full browser attempts hit the five-second action limit
in the 512-instruction window test, once during import and once reading
the source. Keep that limit unchanged during investigation.

### Decision at 22:21 CET

The candidate above was Briev `10d98d4cb`. Two further runs using the
archive installation failed at the same import click. Do not promote it.
Pin the existing [promotion](2026-12-24-203723-promotion-cutover.md)
checkout revision `843782d0c` instead. Its existing binary still has the
SHA-256 recorded at promotion. The revision changes only documentation
relative to `a03f6ae51`. Retain the old checkout for active consumers.

### Verification at 22:24 CET

The locked archive build reproduced the promoted executable byte for byte
(SHA-256 `fbb9ba3a1d7a2dc3f73be0d124d484b2973163b41f0f327aa3f3d3ebd7d6f8dc`).
Recursive comparisons of lib and config were identical. The cache and
checkout override both passed preparation. All formatter controls passed
again with the populated cache. This is a build dependency migration.
Current Academy browser qualification is separate and remains open.

In a disposable copy only, timing the newer compiler's isolated UI window
with a 30-second diagnostic timeout showed a 13.878-second import click.
The full window completed in 157.057 seconds with no page errors. This
does not satisfy the five-second action limit. No smoke test changed.

### Browser result at 22:39 CET

The promoted build passed the 512-instruction boundary twice and the
standalone Volume II test. The first full run timed out in QEMU on the
empty AArch64 shipment. The same executable returned zero immediately
on direct retry. Repeating the unchanged full suite with the pinned
archive executable passed, including 20 legacy fixtures, 38 legacy QEMU
runs and the final AArch64 and RV64 target and ABI checks. The 78-file
test run above used the candidate. A full make test with the old pin
was not repeated.
