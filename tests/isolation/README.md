# SYS-001 isolation tests

- `runner.bv` — pure Briev protocol/policy/trust/cancellation contract tests.
- `host.test.cjs` — real local host boundary tests using `tools/isolated-worker.cjs`.

Run:

```sh
BRIEV_HOME=/scratch/assemblock-briev-469c \
  /scratch/assemblock-briev-469c-target/release/brievc test tests/isolation/runner.bv
node --test tests/isolation/host.test.cjs
```

The host tests require Linux, unprivileged Bubblewrap (`bwrap`) and util-linux
`prlimit`. The `probe`, `probe-flood` and `probe-sleep` profiles are fixed
trusted witness commands; requests cannot supply executable paths, arguments
or environment values. No real user project is executed by these tests.
