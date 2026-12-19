---
schema: "codex-work-plan/v1"
created_at: "2026-12-19T23:40:11+01:00"
timezone: "Europe/Amsterdam"
status: "completed"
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

- **Upstream issue.** Reproduced the nested struct-field `foreach` panic with Briev `08e9211b6394d947cdc6b77541d7d1b0abfa22e4`, confirmed no matching report, and filed https://github.com/Randozart/briev-lang/issues/327. `ISSUES.md` now links GAP-2026-12-19-04 to that issue. Typed-local and indexed-range workarounds were both verified.
- **License.** Added canonical `GPL-2.0-only` text as `LICENSE` and linked it from `README.md`. GitHub recognizes the repository license as SPDX `GPL-2.0`.
- **Public repository.** Created public repository https://github.com/Randozart/AssemBLOCK, set `origin`, and pushed `main` with `origin/main` tracking. Every commit has author and committer `Randy Smits-Schreuder Goedheijt <randozart@gmail.com>`. Ignored deployment notes and build output are not tracked.
- **Verification.** The final `make test` on license commit `a63bca6` passed the build, 6/6 format tests over 50 files, all 25 Briev suites (186/186 tests), Chromium smoke including PROJ-001 and portrait checks, and 20 legacy fixtures with 38 QEMU AArch64/RV64 target runs. One unchanged gate hit a transient `qemu-aarch64` timeout at host load ~179; the identical gate passed on rerun. `node docs/implementation/check.cjs --test`, `node --check smoke.cjs`, `node tools/check-format.cjs` and `git diff --check` passed.
- **Deployment.** Published commit `a63bca6` (PROJ-001 application source `2376749`) to https://assemblock.randoz.art with SHA-256 `fec3d3658a46a9d734c8a5d981e167733733a8994f7d5de12ce6783e09981cac`. Previous live SHA-256 `d441128be75d5e67ec49a35f15913a6a2a78ebb31900a2ba199269625cb8cfb6` is retained at `/srv/randoz-art/assemblock-before-a63bca6`. Verified healthy container, read-only mount, exact in-container and public HTTPS body hash, HTTP 302 to HTTPS, HTTPS 200, `smoke.cjs` and `LICENSE` 404, and live Chromium showing five Academy stages with MOV+ADD returning 12 and zero page errors.

## Change history

- 2026-12-19T23:40:11+01:00 — Plan created before license, publication, issue filing and deployment work.
- 2026-12-20T00:08:00+01:00 — Filed upstream issue #327, added GPL-2.0-only license, created and pushed public GitHub repository, passed final gate, deployed release, and verified public HTTPS/Chromium behavior.
