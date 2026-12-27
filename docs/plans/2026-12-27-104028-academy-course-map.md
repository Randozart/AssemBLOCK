---
schema: "codex-work-plan/v1"
created_at: "2026-12-27T10:40:28+01:00"
timezone: "Europe/Amsterdam"
status: "planned"
baseline_commit: "ee5006240df9264aa764c30bb7eb8be678b40868"
supersedes: []
superseded_by: []
related: []
---

# academy-course-map

## Purpose

Use approved upright AB identity and make Academy open on a navigable seven-volume map. Preserve all 22 drafts and best scores from ee50062.

## Approach and alternatives

Share a single Briev menu between startup and Puzzles. Project existing chapter rows and solved counts without changing keys. Offer the approved white-on-blue artwork, manifest and mobile icons as reviewed static assets. Keep roadmap chapters read-only.

- A full page avoids a nested scrolling popover. Native disclosures suit future volumes, while active drawers use Briev state to reopen at the saved chapter.

## Scope and documentation

Update index.rbv, Academy styles, packaging, README and browser tests. Preserve local storage and the Workbench. Use a static manifest since the current RBV head parser accepts only canonical and icon links.

## Verification

- Check portrait and desktop navigation, restore, stars, Workbench, manifest and icon responses. Run make test, Praetor, source-bound evidence, verify pushed revision and public release. Logs in ~/.local/state/assemblock-verification/academy-map.

## Results and evidence

Record actual outcomes, affected contracts/docs, commits and evidence links as work completes.

## Change history

- 2026-12-27T10:40:28+01:00 — Plan created before implementation.

- Implementation added the approved upright blueprint and app art, static launch metadata, the map and browser regressions. The focused MOV and ADD portrait probe passed. The manifest requires an online launch. Verify the packaged icon sizes, navigation and HTTPS bytes in addition to the repository gates. No physical device installation claimed.
