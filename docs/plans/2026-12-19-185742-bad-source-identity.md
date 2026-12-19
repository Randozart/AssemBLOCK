---
schema: "codex-work-plan/v1"
created_at: "2026-12-19T18:57:42+01:00"
timezone: "Europe/Amsterdam"
status: "completed"
baseline_commit: "0a243653e0584458c753aeba103a31d12575b28f"
supersedes: []
superseded_by: []
related: ["docs/plans/2026-12-19-182940-abi-001-callable-functions.md"]
---

# bad-source-identity

## Purpose

Make Briev .bad visible in the AssemBLOCK source panel.

## Approach and alternatives

Reuse the Briev dialect icon as inline SVG so the self-contained HTML includes it. Keep shipment.bad and the existing download action.

- A separate icon URL would add a release asset. Adding a badge elsewhere would separate the dialect label from the generated source.

## Scope and documentation

Change only the source-panel heading and its icon in index.rbv. Existing shipment.bad download and active ABI-001 edits are the baseline. No separate asset or deployment.

## Verification

- Run the format gate, Praetor, and a Briev build. In Chromium verify the heading, rendered SVG, download name and no source-heading overflow at 320px. Run the existing smoke suite.

## Results and evidence

Implemented in the source-panel heading and download strip. The canonical Briev
`.bad` artwork is inline SVG, so the self-contained build carries no extra asset.
The heading now reads "Briev .bad source" while `shipment.bad` and the existing
download action remain unchanged.

An isolated checkout containing only this UI change passed the four final gates
(4/4) at `/home/randozart/.cache/assemblock-bad-ui-evidence/20261219T180009Z-05cc0d9c/evidence.json`.
Chromium checks also passed at 320px for the rendered icon, heading text,
filename and no source-heading overflow. The active ABI-001 edits in the shared
worktree were preserved and excluded from the committed UI slice.

## Change history

- 2026-12-19T18:57:42+01:00 — Plan created before implementation.

- 2026-12-19T18:59:21+01:00 — Embedded the canonical .bad artwork in the source heading and retained the filename. The Briev build and 320px Chromium assertion passed for the icon geometry, heading, overflow and filename. Existing ABI-001 work overlaps the checkout and is preserved. Full-suite output is retained outside the checkout at /tmp/assemblock-bad-source-check.log.

- 2026-12-19T19:10:00+01:00 — Recorded the isolated 4/4 evidence result and 320px Chromium checks; the change is ready to commit as its own slice.
