---
schema: "codex-work-plan/v1"
created_at: "2026-12-20T10:46:32+01:00"
timezone: "Europe/Amsterdam"
status: "completed"
baseline_commit: "2bce3fc6a034e696a7147b893a422ef3cb79afe2"
supersedes: []
superseded_by: []
related: []
---

# sys-001-local-isolated-worker

## Purpose

Implement SYS-001 as a versioned local request protocol and enforced isolated
worker boundary. `submit(request, isolationPolicy)` accepts only allowlisted
trusted profiles within declared limits or returns a stable denial. `cancel(handle)`
stops the job and returns a cleanup result. Establish no-network, no-ambient-env,
restricted-staging isolation before any imported code runs, and prove with a
harmless fixture that cleanup, credential exclusion, network denial and isolated
outputs work.

## Constraints and design decisions

- **Pure contract first, real boundary second.** `src/runner.bv` owns the v1
  request protocol, policy validation, trusted-profile metadata, bounded job
  handle, cancellation and protocol JSON encode/decode. The browser app never
  spawns host processes; `tools/isolated-worker.cjs` is the local opt-in host
  implementation used by tests and later SYS-002.
- **Bubblewrap is the isolation mechanism.** The host worker invokes
  `bwrap --unshare-all --die-with-parent --new-session` so every job gets user,
  PID, IPC, network, UTS and cgroup namespaces. The mount layout contains only
  read-only `/usr`, symlinked `/bin`, `/lib` and `/lib64`, `/proc`, minimal
  `/dev`, and a fresh per-job stage bind-mounted at `/work`; `/home`, `/root`,
  `/run`, host `/tmp` and the project checkout are absent. `--clearenv` plus
  fixed `PATH`, `HOME=/work`, `TMPDIR=/work` and `LANG` removes ambient
  credentials. Network is denied by namespace construction, not a cooperative
  flag. Missing, non-working or unsupported isolation denies `submit` before
  staging or execution.
- **Fixed trusted profiles, no caller-supplied argv.** The host worker owns an
  explicit profile table of executable paths and fixed argument vectors. A
  request names only a profile id plus bounded input/stdin bytes. Unknown
  profile ids or policy entries not in the host table are denied. The
  `probe`, `probe-flood` and `probe-sleep` profiles are harmless fixed-command
  fixtures used to exercise the boundary; they do not accept arbitrary shell
  commands or paths.
- **Bounded resources and output.** `prlimit` applies CPU time, address space,
  file size and open-file limits; the host applies a wall timeout. Output is
  captured incrementally with a combined byte cap. Crossing the cap, timeout,
  cancellation or process-tree exit kills the process group, records the
  terminal stop reason, and never returns more than the cap in stdout/stderr.
  All request/policy limits must be positive and within fixed hard ceilings;
  request limits must not exceed their policy values.
- **Restricted disposable staging.** Each job gets a unique 0700 directory
  under the policy staging root. Only the bounded request input is written into
  it as `/work/input`; the stage is the sandbox's only persistent mount.
  Completion, failure, output-limit, timeout and cancellation all remove the
  stage. The worker reports `stagingRemoved` and `processTreeStopped` in
  `CleanupResult`, with no host project mutation and no output files outside
  captured streams.
- **Protocol v1 is strict JSON.** Request fields are `schema`, `jobId`,
  `profileId`, `input`, `stdin`, `timeoutMs` and `maxOutputBytes`; schema is 1.
  Decode rejects malformed JSON, duplicate/unknown/missing fields, wrong types,
  unsupported versions and invalid ids. The host worker consumes the same
  shape. No `.assemblock` schema field or project store change is introduced.
- **Cancellation is explicit and idempotent at the handle boundary.** A valid
  handle returns a `CleanupResult`; the host stops the whole sandboxed process
  tree via its process group and PID namespace, waits for exit, deletes the
  stage and reports the cleanup flags. Repeating cancellation on a known job
  returns a safe already-cleaned result; unknown/invalid handles are rejected.

## Scope and package layout

- `src/runner.bv`: protocol/version constants, hard limits, request, handle,
  policy, job result and cleanup structs; `submit`, `cancel`, strict
  `encodeRequest`/`decodeRequest`, policy validation and
  `trustedToolProfiles()` metadata for the future compile/run profiles.
- `tools/isolated-worker.cjs`: Node local worker implementing the same v1
  contract with Bubblewrap, fixed profile table, restricted per-job stage,
  `prlimit`, incremental output capture, wall timeout, process-group cleanup and
  asynchronous `submit`, `wait` and `cancel`; exports diagnostics matching
  `src/runner.bv`.
- `tests/isolation/runner.bv`: pure protocol/policy tests covering round-trip
  JSON, strict decode failures, known/unknown profile, unavailable isolation,
  invalid/insecure policy, all limit denials, accepted handle bounds,
  cancellation and trusted profile metadata.
- `tests/isolation/host.test.cjs`: real host boundary tests with a harmless
  fixed probe confirming no ambient env secret, no `/home`, no external
  network, applied rlimits, captured stdout/stderr, staged output isolation,
  and stage cleanup after success, output-limit, wall timeout and cancel; plus
  denials for unavailable isolation, unknown profile and exceeded limits.
- `Makefile`: add the Briev isolation suite and Node host test to `test`.
- `docs/architecture/isolation.md`, links from `docs/architecture/execution-model.md`,
  README usage/dependency notes, `CHANGES.md`, queue/handoff records and this
  plan.

## Alternatives considered

- **QEMU/rlimit alone:** rejected. QEMU has no filesystem/network/credential
  isolation guarantee; rlimits bound resources but not access.
- **Caller-provided command strings or argv:** rejected. That turns the worker
  into a host execution endpoint; profiles must own executable and fixed args.
- **Store policy/requests in `.assemblock` v1:** rejected. Host paths and
  isolation capabilities are machine-local policy, not shared project content.
- **A cooperative in-process “sandbox” flag or env-only filtering:** rejected.
  If isolation cannot be constructed and checked, submit must deny.
- **Full container runtime:** unavailable/unnecessary for a local unprivileged
  worker; Bubblewrap directly provides the needed namespaces and mounts.

## Verification

- `brievc check src/runner.bv`; `brievc test tests/isolation/runner.bv`.
- Protocol:
  - v1 request JSON round-trips exactly for all fields; unsupported schema,
    duplicate/unknown/missing fields, wrong types and invalid job ids reject.
  - All required request/policy limits reject at root, zero, negative or above
    hard ceilings; per-request limits above policy or hard ceilings reject.
  - Policy rejects isolation-unavailable, unknown mechanism, allowed network,
    ambient env pass-through, empty/missing staging root and unknown profiles.
  - Valid request returns a bounded handle; unknown profile denies; cancel
    returns cleanup result and invalid handles reject.
  - `trustedToolProfiles()` exposes unique, nonempty allowlist metadata.
- Host isolation (`node --test tests/isolation/host.test.cjs`):
  - Unavailable `bwrap`/isolation denial happens before staging or spawn.
  - Harmless probe job runs with only fixed env keys, no parent secret, no
    `/home`, only loopback/no external connection, applied CPU/address-space
    limits, and stage output written under `/work`; captured output is bounded
    and host checkout is unchanged.
  - Success, output flood, wall timeout and cancellation each finish with the
    expected terminal status, kill the process tree and remove the staging
    directory; cancel on completed/unknown handles is safe.
  - Unknown profile, insecure policy, unavailable isolation and oversized
    request/policy limits produce explicit denials and create no staging dir.
- Full `make test`, `node docs/implementation/check.cjs --test`,
  `node --check smoke.cjs`, `praetor validate --warn`, `git diff --check`.
- Falsifiers: any job reading a parent secret, reaching an external network
  endpoint, accessing the host home/checkout, retaining a stage or process after
  completion/cancel/timeout, exceeding output cap, running an unknown profile,
  or running when isolation is unavailable fails SYS-001.

## Results and evidence

Implemented on the baseline tree. `src/runner.bv` now owns the strict v1
request JSON codec, policy/profile/limit validation, `submit`, `cancel`, and
trusted profile metadata. `tools/isolated-worker.cjs` enforces the same
contract locally with Bubblewrap user/PID/IPC/network/UTS/cgroup namespaces,
read-only `/usr`, disposable `/work` staging, cleared fixed environment, no
external network, `prlimit` CPU/address-space/file-size/open-file ceilings,
incremental bounded stdout/stderr capture, wall timeout, cancellation and
mandatory stage cleanup. Request and policy objects are closed and snapshotted
before async isolation probes; fixed profiles own executable and arguments.

The harmless fixed probe confirms there is no ambient parent secret, no `/home`
or host `/tmp` content, no external route/network, empty capabilities and
`NoNewPrivs=1`, read-only `/usr`, applied CPU and address-space limits,
captured stdout/stderr, isolated stage writes and cleanup. Negative tests cover
unavailable/missing isolation tools, unsupported mechanism, insecure policy,
unknown/disallowed profiles, malformed closed objects, every hard/policy limit,
output cap, wall timeout, cancellation, repeated cancellation and cleanup flags.
No browser UI or `.assemblock` schema behavior changed; native execution remains
future SYS-002 work.

Evidence: focused `brievc test tests/isolation/runner.bv` passed **7/7** and
`node --test tests/isolation/host.test.cjs` passed **8/8**. Final `make test`
passed with format 6/6 over 62 files, **28 Briev suites with 221/221 tests**,
all Chromium smoke checks, and 20 legacy fixtures with 38 QEMU AArch64/RV64
target runs. `node docs/implementation/check.cjs --test`, syntax checks,
`praetor validate --warn` and `git diff --check` passed.

## Change history

- 2026-12-20T10:46:32+01:00 — Plan created after inspecting the SYS-001 card,
  execution trust requirements, installed Bubblewrap and tool/rlimit support.
- 2026-12-20T11:07:47+01:00 — Pure protocol contract and real Bubblewrap/prlimit
  worker implemented; 7/7 Briev and 8/8 host isolation tests passed on review.
- 2026-12-20T11:19:49+01:00 — Final full `make test` and closing gates passed; SYS-001 marked complete.
