# Local isolated worker boundary (SYS-001)

SYS-001 adds the local boundary that must exist before imported code can be
compiled or executed outside the deterministic browser preview. The browser
never spawns host processes. `src/runner.bv` owns the pure v1 protocol,
validation and handle/cleanup model; `tools/isolated-worker.cjs` is the local
host enforcement used by tests and SYS-002 `buildAndRun`.

## Versioned request protocol

A request is a strict JSON object with schema `1`:

```json
{
  "schema": 1,
  "jobId": "job-1",
  "profileId": "probe",
  "input": "bytes for /work/input",
  "stdin": "",
  "timeoutMs": 1000,
  "maxOutputBytes": 1024
}
```

`src/runner.bv` exposes `encodeRequest` and `decodeRequest`. Decode rejects
malformed JSON, duplicate or unknown fields, missing fields, wrong types,
unsupported schema versions, invalid job ids and unknown profile ids with
stable diagnostics. Job ids are 1–64 ASCII letters, digits, hyphens or
underscores; they are never used as host filesystem paths. `tools/isolated-worker.cjs`
accepts the same object shape and applies the same policy/structure checks.

`submit(request, isolationPolicy)` returns `Ok(JobHandle)` or
`Err(List<Diagnostic>)`. A handle carries protocol version, job id, profile id,
logical staging path `/work`, status, timeout and output cap. `cancel(handle)`
returns a `CleanupResult` with protocol, job id, status,
`stagingRemoved`, `processesStopped` and a message. The host module exposes
asynchronous `submit`, `wait` and `cancel` with the corresponding handle,
`JobResult` and cleanup shapes. `wait` is a host-only convenience for SYS-002;
it is not part of the browser-facing card interface.

## Trusted profile table

A request names only a profile id. The host worker owns the executable and
fixed argument vector for every profile; no request field can supply an
executable, argument, environment entry or staging path. The policy must list
the profile id in `allowedProfiles`; unknown or disallowed ids are denied
before staging or spawning.

| Profile | Tool | Purpose |
|---|---|---|
| `probe` | fixed `/bin/sh` witness | Harmless environment, network and staging witness |
| `probe-flood` | fixed `/bin/sh` script | Bounded-output witness |
| `probe-sleep` | fixed `/bin/sh` script | Wall-timeout and cancellation witness |
| `aarch64-brievc` | operator-configured `brievc` | Lower exact portable bytes to AArch64 assembly |
| `riscv64-brievc` | operator-configured `brievc` | Lower exact portable bytes to RV64 assembly |
| `aarch64-gcc` | `aarch64-linux-gnu-gcc` | Assemble and statically link the AArch64 harness |
| `riscv64-gcc` | `riscv64-linux-gnu-gcc` | Assemble and statically link the RV64 harness |
| `aarch64-objdump` | `aarch64-linux-gnu-objdump` | Fixed disassembly argv |
| `riscv64-objdump` | `riscv64-linux-gnu-objdump` | Fixed disassembly argv |
| `qemu-aarch64` | `qemu-aarch64` | Fixed user-mode run argv |
| `qemu-riscv64` | `qemu-riscv64` | Fixed user-mode run argv |

The three probe profiles are fixed diagnostic witnesses. Native stages use
an in-process local adapter with known filenames and bounded artifact
buffers. No native request can specify its tool path or arguments. The
operator configures a trusted compiler, whose executable alone is mounted
read-only at `/compiler/brievc` for lowering. QEMU receives the linked ELF
in a read-only stage. All phases retain fresh per-stage namespaces and
cleanup. The adapter passes artifacts onward only after a successful phase
and confirmed cleanup.

## Isolation construction

`submit` first validates the policy, validates the request, rejects duplicate
job ids and runs an isolation availability probe. Only after that probe passes
does it create staging or spawn a process. If `bwrap` or `prlimit` is missing,
the user/network namespace probe fails, or the policy says isolation is
unavailable, the host denies with `isolation-unavailable`.

Each job runs as:

```text
prlimit --cpu=<seconds> --as=<memory-bytes> --fsize=<staging-bytes> --nofile=64 --
  bwrap --unshare-all --die-with-parent --new-session
    --ro-bind /usr /usr --symlink usr/bin /bin
    --symlink usr/lib /lib --symlink usr/lib /lib64
    --proc /proc --dev /dev
    --bind <job-stage> /work --chdir /work
    --clearenv --setenv PATH /usr/bin:/bin --setenv HOME /work
    --setenv TMPDIR /work --setenv LANG C.UTF-8
    <profile executable> <fixed profile args>
```

All request and policy objects are closed: duplicate/unknown fields are
rejected by the Briev decoder and the host worker, so a request cannot smuggle
an executable, argument list or policy override. CPU rlimits are expressed in
whole seconds by `prlimit`; the host rounds a positive `maxCpuMs` up to at
least one second while the millisecond wall timer also bounds every job.

The mount namespace has no host `/home`, `/root`, `/run`, `/tmp` or project
checkout. The root is an ephemeral namespace root; only `/usr` is read-only
host content, and only the per-job stage is bind-mounted at `/work`. The
environment is explicitly constructed from four fixed variables; all parent
variables are cleared. The network namespace has no external connectivity
(only a down loopback interface) and no route. `prlimit` propagates CPU,
address-space, file-size and open-file ceilings to the sandboxed process.

## Bounds and denial

Hard ceilings in both `src/runner.bv` and the host are:

| Limit | Hard maximum |
|---|---|
| `maxInputBytes` | 1,048,576 |
| `maxStdinBytes` | 65,536 |
| `maxOutputBytes` | 1,048,576 |
| `maxWallMs` | 300,000 |
| `maxCpuMs` | 300,000 |
| `maxMemoryBytes` | 1,073,741,824 |
| `maxStagingBytes` | 16,777,216 |

All limits must be positive integers. A request timeout/output cap cannot
exceed the policy values, and its input/stdin combined cannot exceed the
policy staging cap. A policy also rejects `allowNetwork`, `passAmbientEnv`,
a non-Bubblewrap mechanism, an unavailable isolation state, an empty or
relative staging root, unknown/duplicate profile ids and invalid limits.
Stable denial codes include `isolation-unavailable`,
`unsupported-isolation-mechanism`, `unsupported-policy-version`,
`insecure-isolation-policy`, `invalid-staging-root`, `invalid-limit`,
`no-trusted-profiles`, `unknown-profile`, `profile-not-allowed`,
`duplicate-profile`, `duplicate-job`, `unsupported-request-version`,
`invalid-job-id`, `input-too-large`, `stdin-too-large`, `staging-limit`,
`timeout-limit`, `output-limit`, `invalid-protocol-json`,
`invalid-protocol-shape`, `staging-unavailable` and `invalid-handle`.

## Output, cancellation and cleanup

The host captures stdout and stderr as a single combined byte budget. When a
chunk would exceed the request cap it stores only the remaining bytes, marks
`outputTruncated`, kills the process group and finishes with status
`output-limit`. The wall timer kills the process group and finishes with
`timeout`. `cancel(handle)` kills the process group, waits for the child to
close, removes the per-job stage and reports `stagingRemoved` and
`processesStopped`; repeating cancellation on a known terminal job returns
`already-cleaned`. Multi-process trees are additionally bounded by the PID
namespace and `--die-with-parent`.

Every terminal path removes the staging directory and verifies it is gone.
The job result contains captured `stdout`/`stderr`, byte count, truncation
flag, status, exit code, duration and the cleanup record; it never returns a
host path for the stage. No host project files are written by a job.

## Verification

`brievc test tests/isolation/runner.bv` covers protocol versioning and JSON
round-trips, malformed payload rejection, profile catalog uniqueness, policy
placeholders, unavailable/insecure isolation, limit bounds, profile
allowlisting and cancellation results. `node --test tests/isolation/host.test.cjs`
runs a harmless fixed probe and asserts: cleared environment with no parent
secret, no `/home` or host `/tmp` contents, no external network/route, empty
capabilities and `NoNewPrivs=1`, applied CPU/address-space limits, read-only
`/usr`, stage-only outputs, captured stderr/stdout and stage removal after
success, output flood, wall timeout and cancellation. It also verifies all
denials create no staging and invalid/unknown cleanup handles are rejected.

The tests require Linux with unprivileged Bubblewrap and util-linux `prlimit`;
they are part of `make test`. A missing isolation primitive is a denial path,
never a silent fallback to host execution.
