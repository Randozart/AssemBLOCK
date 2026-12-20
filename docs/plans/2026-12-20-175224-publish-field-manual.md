---
schema: "codex-work-plan/v1"
created_at: "2026-12-20T17:52:24+01:00"
timezone: "Europe/Amsterdam"
status: "planned"
baseline_commit: "adb0ce7660c4ebd1fc6906c69e04217fdab52a14"
supersedes: []
superseded_by: []
related: ["docs/plans/2026-12-20-171835-field-manual-workbench.md"]
---

# publish-field-manual

## Purpose

Publish the verified Field Manual Academy build to assemblock.randoz.art.

## Approach and alternatives

Use the existing static Coolify service and stage only the bundled HTML. Keep the prior directory for rollback. Switch only the AssemBLOCK container. A direct upload to the live mount would risk a partially visible release.

- No alternative selected yet; record any material tradeoff before implementation.

## Scope and documentation

Identify affected files, contracts and documentation before implementation.

## Verification

- Match local, staged, in-container and HTTPS hashes, check health, redirect, private paths and guided MOV in Chromium.

## Results and evidence

Record actual outcomes, affected contracts/docs, commits and evidence links as work completes.

## Change history

- 2026-12-20T17:52:24+01:00 — Plan created before implementation.

- 2026-12-20T17:53:49+01:00 — Released local revision adb0ce7. The public HTTPS response matched
  the reviewed build SHA-256. Only the AssemBLOCK container was restarted.
  The previous release is retained. Verified HTTP redirect, excluded
  private paths, and live portrait Chromium for MOV, all three palettes
  and theme persistence. Live verification covers these workflows.
