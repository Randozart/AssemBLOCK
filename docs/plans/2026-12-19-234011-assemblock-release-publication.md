---
schema: "codex-work-plan/v1"
created_at: "2026-12-19T23:40:11+01:00"
timezone: "Europe/Amsterdam"
status: "active"
baseline_commit: "2376749f83dd83eb20e24b1217f1ad2545ea1763"
supersedes: []
superseded_by: []
related: []
---

# assemblock-release-publication

## Purpose

File the remaining reproduced Briev compiler defect, publish the committed AssemBLOCK build to `assemblock.randoz.art`, and make AssemBLOCK public on GitHub under GPL-2.0-only with every commit attributed to Randy Smits-Schreuder Goedheijt <randozart@gmail.com>.

## Approach and alternatives

- **Upstream issue.** File GAP-2026-12-19-04 against `Randozart/briev-lang` with the minimal nested-struct `foreach` transaction reproducer, compiler revision, expected/observed behavior and workaround. Existing linked issues #314–#316 remain unchanged.
- **License.** Add the canonical GPL-2.0-only license text as `LICENSE` and link it from `README.md`. Use GPL-2.0-only rather than GPL-2.0-or-later because the request is GPL2 and this preserves the clearest explicit grant.
- **Public repository.** Create `Randozart/AssemBLOCK` as a public GitHub repository, set the local remote, and push the complete local `main` history. Preserve the ignored private deployment handoff (`DEPLOYMENT.local.md`) and ignored build output outside Git. The existing 51 commits already use the requested author and committer identity; new commits must use the same repository-local identity.
- **Deployment.** Build from the reviewed commit and follow `DEPLOYMENT.local.md` and the randoz-art deploy skill: stage only `build/index.html` in a unique sibling under `/srv/randoz-art`, verify SHA-256, stop only `assemblock-ohca7lhc1hsdcsi3gi6yolvk`, retain the previous release, swap, and start. Do not restart the shared proxy.

## Scope and documentation

- New `LICENSE`, README license section, this plan, updated `CHANGES.md`/`PROGRESS.md` if needed, and upstream issue link in `ISSUES.md`.
- Public GitHub repository `Randozart/AssemBLOCK` with local `origin` and `main` tracking.
- Static deployment to `/srv/randoz-art/assemblock` and local ignored `DEPLOYMENT.local.md` release note.
- No source/behavior changes to AssemBLOCK beyond documentation and licensing.

## Verification

- Reproduce the compiler panic on Briev `08e9211b6394d947cdc6b77541d7d1b0abfa22e4`; confirm no existing upstream report; file and link the issue.
- `make test` on the final committed tree after license/docs edits; formatting, docs checker, syntax and whitespace checks.
- Verify every commit in public `main` has author and committer `Randy Smits-Schreuder Goedheijt <randozart@gmail.com>`; confirm no ignored/private files are tracked; verify remote HEAD matches local HEAD.
- Before deployment: verify container IDs/mount and current live hash; record prior hash; stage and hash `build/index.html`.
- After deployment: verify container health, in-container hash, public HTTPS body equality, HTTP redirect, `smoke.cjs` 404, and public GitHub visibility/contents/license.

## Results and evidence

Pending execution.

## Change history

- 2026-12-19T23:40:11+01:00 — Plan created before license, publication, issue filing and deployment work.
