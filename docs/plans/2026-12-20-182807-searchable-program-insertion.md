---
schema: "codex-work-plan/v1"
created_at: "2026-12-20T18:28:07+01:00"
timezone: "Europe/Amsterdam"
status: "planned"
baseline_commit: "95ae449f07d88a7ec727681097e0beee946b0d68"
supersedes: []
superseded_by: []
related: ["docs/plans/2026-12-20-170836-academy-workbench-themes.md"]
---

# searchable-program-insertion

## Purpose

Make an empty program slot open a searchable block picker on phones and PCs, with clearer next actions in Academy.

## Approach and alternatives

Reuse the shared editor commands and current instruction palette, with a focused inline picker and visible contextual feedback. Keep library drag and drop and Developer targets.

- An insertion picker keeps the position and next action together. Requiring
  a trip to the library would break this flow on narrow screens.
- Use the native popover for focus, light dismissal and Escape. Search matches
  the instruction catalogue's vocabulary. A result uses the same validated
  editor command as its palette counterpart.

## Scope and documentation

Update the shared RBV view and Chromium smoke. Present the program before
the Developer library on phones and align Academy program and inspection
panels on desktop. Keep the route and debugger feedback ahead of assessment
criteria in Academy. Existing drag targets and ordered edit semantics apply.

## Verification

- Browser checks for touch, keyboard, filtering, empty and append insertion, plus existing suite and formatting.

## Results and evidence

Evidence under /tmp/assemblock-picker-evidence. A reduced Chromium probe
verified popover focus, generated result buttons, Enter activation and
dismissal. The integrated case checks the app in portrait and desktop.
This design fails if choosing from an append slot replaces a selected row,
changes the program on cancellation, or requires leaving the program to look
up a supported block.

## Change history

- 2026-12-20T18:28:07+01:00 — Plan created before implementation.

- 2026-12-20T18:32:56+01:00 — The pinned Briev backend rejected a call expression as the direct
  reactive foreach iterable. Filter the catalogue in a pure function through
  a local typed list, then publish the filtered rows in the input transaction.

- 2026-12-20T18:35:52+01:00 — Added browser cases to the normal smoke suite. Verify the bundled
  build before completion. The native suite was interrupted by a host
  termination and its partial results are kept in the verification log.

- 2026-12-20T18:42:51+01:00 — Full-app Chromium found that a nonempty native search input
  consumes the first Escape key to clear itself. Use a text input with
  the search keyboard hint so one Escape dismisses the popover.
