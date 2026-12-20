'use strict';

// SYS-001: local isolated worker boundary. This module is the host-side
// enforcement for the v1 request protocol defined in src/runner.bv. It never
// accepts an executable or argv from a request: each trusted profile owns a
// fixed executable and fixed argument vector. Every attempt to run first proves
// Bubblewrap + prlimit isolation is available; otherwise submit denies before
// staging or spawning anything.
const fs = require('node:fs');
const os = require('node:os');
const path = require('node:path');
const { spawn } = require('node:child_process');
const { runTrustedX86 } = require('./native/x86-run.cjs');
const { captureTrustedProfile } = require('./native/x86-profiler.cjs');

const PROTOCOL_VERSION = 1;
const DEFAULT_BWRAP = process.env.ASSEMBLOCK_BWRAP || '/usr/bin/bwrap';
const DEFAULT_PRLIMIT = process.env.ASSEMBLOCK_PRLIMIT || '/usr/bin/prlimit';
const DEFAULT_STAGING_ROOT = path.join(os.tmpdir(), 'assemblock-runner');
const HOST_SECRET_CANARY = `/tmp/assemblock-host-secret-${process.pid}`;
const ESCAPE_CANARY = `/tmp/assemblock-sys001-escape-${process.pid}`;

const HARD_LIMITS = Object.freeze({
    maxInputBytes: 1048576,
    maxStdinBytes: 65536,
    maxOutputBytes: 1048576,
    maxWallMs: 300000,
    maxCpuMs: 300000,
    maxMemoryBytes: 1073741824,
    maxStagingBytes: 16777216,
});

const PROBE_SCRIPT = `
set -u
echo "cwd=$(pwd)"
echo "home=$HOME"
echo "tmpdir=$TMPDIR"
echo "lang=$LANG"
echo "path=$PATH"
echo "secret=\${ASSEMBLOCK_TEST_SECRET:-absent}"
echo "env-keys=$(env | cut -d= -f1 | sort | tr '\\n' ',')"
if [ -d /home ]; then echo "home-mount=present"; else echo "home-mount=absent"; fi
if [ -e ${HOST_SECRET_CANARY} ]; then echo "host-tmp=present"; else echo "host-tmp=absent"; fi
if touch /usr/assemblock-probe-write 2>/dev/null; then echo "usr-writable"; else echo "usr-readonly"; fi
printf 'input='
cat /work/input
printf '\\n'
echo "stdout-line"
echo "stderr-line" >&2
echo "marker=stage"
echo stage > /work/marker
echo "marker-read=$(cat /work/marker)"
if (printf 'x' >/dev/tcp/1.1.1.1/53) 2>/dev/null; then echo "network=open"; else echo "network=blocked"; fi
echo "interfaces=$(cat /proc/net/dev | awk -F: 'NR>2 {gsub(/ /,"",$1); printf "%s,", $1}')"
echo "route-count=$(cat /proc/net/route | tail -n +2 | wc -l)"
echo escaped > ${ESCAPE_CANARY} 2>/dev/null && echo "tmp-write=allowed" || echo "tmp-write=denied"
grep -E 'Max (cpu time|address space|file size|open files)' /proc/self/limits | sed 's/  */ /g'
echo "uid=$(id -u)"
grep -E '^(CapEff|NoNewPrivs):' /proc/self/status | sed 's/  */ /g'
echo "probe=done"
`;

const FLOOD_SCRIPT = `
i=0
while [ "$i" -lt 20000 ]; do
    printf '0123456789abcdef0123456789abcdef\\n'
    i=$((i + 1))
done
`;

const SLEEP_SCRIPT = `
printf 'sleep-start\\n'
sleep 30
printf 'sleep-done\\n'
`;

const TOOL_PROFILES = Object.freeze({
    probe: Object.freeze({
        id: 'probe',
        tool: 'bubblewrap:/bin/sh',
        purpose: 'Harmless isolation witness for environment, network and cleanup',
        acceptsInput: true,
        executable: '/bin/sh',
        args: Object.freeze(['-c', PROBE_SCRIPT]),
    }),
    'probe-flood': Object.freeze({
        id: 'probe-flood',
        tool: 'bubblewrap:/bin/sh',
        purpose: 'Harmless bounded-output witness',
        acceptsInput: false,
        executable: '/bin/sh',
        args: Object.freeze(['-c', FLOOD_SCRIPT]),
    }),
    'probe-sleep': Object.freeze({
        id: 'probe-sleep',
        tool: 'bubblewrap:/bin/sh',
        purpose: 'Harmless wall-timeout and cancellation witness',
        acceptsInput: false,
        executable: '/bin/sh',
        args: Object.freeze(['-c', SLEEP_SCRIPT]),
    }),
    'aarch64-brievc': Object.freeze({
        id: 'aarch64-brievc',
        tool: 'brievc',
        purpose: 'Lower exact portable .bad bytes for aarch64',
        acceptsInput: true,
        executable: '/compiler/brievc',
        args: Object.freeze(['bad', '/work/input.bad', '--target', 'aarch64', '--emit-asm']),
        outputFile: 'input.s',
    }),
    'aarch64-gcc': Object.freeze({
        id: 'aarch64-gcc',
        tool: 'aarch64-linux-gnu-gcc',
        purpose: 'Assemble and link the staged source and harness for AArch64',
        acceptsInput: true,
        executable: '/usr/bin/aarch64-linux-gnu-gcc',
        outputFile: 'program',
        args: Object.freeze([
            '-x', 'assembler', '-nostdlib', '-static', '-no-pie', '-Wl,--build-id=none',
            '-o', '/work/program', '/work/input.s', '/work/harness.s',
        ]),
    }),
    'riscv64-brievc': Object.freeze({
        id: 'riscv64-brievc',
        tool: 'brievc',
        purpose: 'Lower exact portable .bad bytes for riscv64',
        acceptsInput: true,
        executable: '/compiler/brievc',
        args: Object.freeze(['bad', '/work/input.bad', '--target', 'riscv64', '--emit-asm']),
        outputFile: 'input.s',
    }),
    'riscv64-gcc': Object.freeze({
        id: 'riscv64-gcc',
        tool: 'riscv64-linux-gnu-gcc',
        purpose: 'Assemble and link the staged source and harness for RV64',
        acceptsInput: true,
        executable: '/usr/bin/riscv64-linux-gnu-gcc',
        outputFile: 'program',
        args: Object.freeze([
            '-x', 'assembler', '-nostdlib', '-static', '-no-pie', '-Wl,--build-id=none',
            '-o', '/work/program', '/work/input.s', '/work/harness.s',
        ]),
    }),
    'aarch64-objdump': Object.freeze({
        id: 'aarch64-objdump',
        tool: 'aarch64-linux-gnu-objdump',
        purpose: 'Disassemble the staged AArch64 artifact',
        acceptsInput: false,
        executable: '/usr/bin/aarch64-linux-gnu-objdump',
        args: Object.freeze(['-d', '-r', '-w', '-M', 'no-aliases', '/work/program']),
    }),
    'riscv64-objdump': Object.freeze({
        id: 'riscv64-objdump',
        tool: 'riscv64-linux-gnu-objdump',
        purpose: 'Disassemble the staged RV64 artifact',
        acceptsInput: false,
        executable: '/usr/bin/riscv64-linux-gnu-objdump',
        args: Object.freeze(['-d', '-r', '-w', '-M', 'no-aliases', '/work/program']),
    }),
    'qemu-aarch64': Object.freeze({
        id: 'qemu-aarch64',
        tool: 'qemu-aarch64',
        purpose: 'Run the staged AArch64 artifact in user mode',
        acceptsInput: false,
        executable: '/usr/bin/qemu-aarch64',
        args: Object.freeze(['/work/program']),
    }),
    'qemu-riscv64': Object.freeze({
        id: 'qemu-riscv64',
        tool: 'qemu-riscv64',
        purpose: 'Run the staged RV64 artifact in user mode',
        acceptsInput: false,
        executable: '/usr/bin/qemu-riscv64',
        args: Object.freeze(['/work/program']),
    }),
    'x86_64-brievc': Object.freeze({
        id: 'x86_64-brievc',
        tool: 'brievc',
        purpose: 'Lower the trusted .bad sum fixture for x86-64',
        acceptsInput: true,
        executable: '/compiler/brievc',
        args: Object.freeze(['bad', '/work/input.bad', '--target', 'x86_64', '--emit-asm']),
        outputFile: 'input.s',
    }),
    'x86_64-gcc': Object.freeze({
        id: 'x86_64-gcc',
        tool: 'x86_64-linux-gnu-gcc',
        purpose: 'Assemble and link the trusted x86-64 sum harness',
        acceptsInput: true,
        executable: '/usr/bin/x86_64-linux-gnu-gcc',
        outputFile: 'program',
        args: Object.freeze([
            '-m64', '-x', 'assembler', '-nostdlib', '-static', '-no-pie', '-Wl,--build-id=none',
            '-o', '/work/program', '/work/input.s', '/work/harness.s',
        ]),
    }),
    'x86_64-objdump': Object.freeze({
        id: 'x86_64-objdump',
        tool: 'objdump',
        purpose: 'Disassemble the trusted x86-64 sum artifact',
        acceptsInput: false,
        executable: '/usr/bin/objdump',
        args: Object.freeze(['-d', '-w', '-b', 'elf64-x86-64', '/work/program']),
        readOnlyProgram: true,
    }),
    'x86_64-run': Object.freeze({
        id: 'x86_64-run',
        tool: 'staged-static-x86_64-elf',
        purpose: 'Run the trusted x86-64 sum artifact locally',
        acceptsInput: false,
        executable: '/work/program',
        args: Object.freeze([]),
        readOnlyProgram: true,
        stagedExecutable: true,
    }),
    'x86_64-profile-link': Object.freeze({
        id: 'x86_64-profile-link',
        tool: 'x86_64-linux-gnu-gcc',
        purpose: 'Assemble and link the fixed profiling fixture',
        acceptsInput: false,
        executable: '/usr/bin/x86_64-linux-gnu-gcc',
        outputFile: 'program',
        args: Object.freeze([
            '-m64', '-x', 'assembler', '-nostdlib', '-static', '-no-pie', '-Wl,--build-id=none',
            '-o', '/work/program', '/work/input.s',
        ]),
    }),
    'x86_64-profile-capture': Object.freeze({
        id: 'x86_64-profile-capture',
        tool: 'python3',
        purpose: 'Capture user-mode instruction samples and separate timings for the fixed fixture',
        acceptsInput: false,
        executable: '/usr/bin/python3',
        args: Object.freeze(['-I', '-B', '/work/collect.py']),
        readOnlyProgram: true,
        stagedExecutable: true,
    }),
});

const jobs = new Map();

function diagnostic(code, message, subject) {
    return { code, message, subject };
}

function denied(diagnostics) {
    return { ok: false, diagnostics };
}

function isPlainObject(value) {
    return value !== null && typeof value === 'object' && !Array.isArray(value);
}

function validIdentifier(value) {
    return typeof value === 'string'
        && value.length > 0
        && value.length <= 64
        && /^[A-Za-z0-9_-]+$/.test(value);
}

function validStagingRoot(value) {
    return typeof value === 'string'
        && value.length > 1
        && value.length <= 4096
        && !/[\u0000-\u001f\u007f]/.test(value)
        && path.isAbsolute(value)
        && path.resolve(value) !== path.parse(value).root
        && !value.split(/[\\/]/).includes('..');
}

function byteLength(value) {
    return Buffer.byteLength(value, 'utf8');
}

function limitValid(value, ceiling) {
    return Number.isInteger(value) && value > 0 && value <= ceiling;
}

function trustedProfiles() {
    return Object.values(TOOL_PROFILES).map(profile => ({
        id: profile.id,
        tool: profile.tool,
        purpose: profile.purpose,
        acceptsInput: profile.acceptsInput,
    }));
}

const POLICY_FIELDS = new Set([
    'schema',
    'isolationAvailable',
    'mechanism',
    'allowedProfiles',
    'stagingRoot',
    ...Object.keys(HARD_LIMITS),
    'allowNetwork',
    'passAmbientEnv',
]);

const REQUEST_FIELDS = new Set([
    'schema',
    'jobId',
    'profileId',
    'input',
    'stdin',
    'timeoutMs',
    'maxOutputBytes',
]);

function policyValidation(policy) {
    if (!isPlainObject(policy)) {
        return [diagnostic('invalid-policy', 'Isolation policy must be an object.', 'policy')];
    }
    const errors = [];
    for (const key of Object.keys(policy)) {
        if (!POLICY_FIELDS.has(key)) {
            errors.push(diagnostic('invalid-policy', `Unexpected isolation policy field '${key}'.`, `policy.${key}`));
        }
    }
    if (policy.schema !== PROTOCOL_VERSION) {
        errors.push(diagnostic(
            'unsupported-policy-version',
            'Isolation policy schema is not supported.',
            'policy.schema'
        ));
    }
    if (typeof policy.isolationAvailable !== 'boolean') {
        errors.push(diagnostic(
            'invalid-policy',
            'isolationAvailable must be a boolean.',
            'policy.isolationAvailable'
        ));
    } else if (!policy.isolationAvailable) {
        errors.push(diagnostic(
            'isolation-unavailable',
            'Execution is denied because isolation cannot be established.',
            'policy.isolationAvailable'
        ));
    }
    if (typeof policy.mechanism !== 'string') {
        errors.push(diagnostic('invalid-policy', 'mechanism must be a string.', 'policy.mechanism'));
    } else if (policy.mechanism !== 'bubblewrap') {
        errors.push(diagnostic(
            'unsupported-isolation-mechanism',
            'Only the Bubblewrap isolation mechanism is supported by SYS-001.',
            'policy.mechanism'
        ));
    }
    if (policy.allowNetwork !== false) {
        errors.push(diagnostic(
            policy.allowNetwork === true ? 'insecure-isolation-policy' : 'invalid-policy',
            'Isolation policy cannot permit network access.',
            'policy.allowNetwork'
        ));
    }
    if (policy.passAmbientEnv !== false) {
        errors.push(diagnostic(
            policy.passAmbientEnv === true ? 'insecure-isolation-policy' : 'invalid-policy',
            'Isolation policy cannot pass ambient environment variables.',
            'policy.passAmbientEnv'
        ));
    }
    if (!validStagingRoot(policy.stagingRoot)) {
        errors.push(diagnostic(
            'invalid-staging-root',
            'Isolation policy needs an absolute, bounded staging root.',
            'policy.stagingRoot'
        ));
    }
    for (const [field, ceiling] of Object.entries(HARD_LIMITS)) {
        if (!limitValid(policy[field], ceiling)) {
            errors.push(diagnostic(
                'invalid-limit',
                `${field} must be positive and within the hard ceiling.`,
                `policy.${field}`
            ));
        }
    }
    if (!Array.isArray(policy.allowedProfiles)) {
        errors.push(diagnostic(
            'no-trusted-profiles',
            'Isolation policy needs an allowedProfiles array.',
            'policy.allowedProfiles'
        ));
    } else {
        if (policy.allowedProfiles.length === 0) {
            errors.push(diagnostic(
                'no-trusted-profiles',
                'Isolation policy needs at least one trusted tool profile.',
                'policy.allowedProfiles'
            ));
        }
        const seen = new Set();
        policy.allowedProfiles.forEach((profileId, index) => {
            if (!validIdentifier(profileId) || !Object.prototype.hasOwnProperty.call(TOOL_PROFILES, profileId)) {
                errors.push(diagnostic(
                    'unknown-profile',
                    'A trusted profile id is not in the closed runner profile catalog.',
                    `policy.allowedProfiles[${index}]`
                ));
            }
            if (seen.has(profileId)) {
                errors.push(diagnostic(
                    'duplicate-profile',
                    'A trusted profile id cannot be repeated.',
                    `policy.allowedProfiles[${index}]`
                ));
            }
            seen.add(profileId);
        });
    }
    return errors;
}

function requestStructureErrors(request) {
    if (!isPlainObject(request)) {
        return [diagnostic('invalid-protocol-shape', 'Runner protocol payload is not an object.', 'request')];
    }
    const errors = [];
    for (const key of Object.keys(request)) {
        if (!REQUEST_FIELDS.has(key)) {
            errors.push(diagnostic('invalid-protocol-shape', `Unexpected runner protocol field '${key}'.`, key));
        }
    }
    if (request.schema !== PROTOCOL_VERSION) {
        errors.push(diagnostic(
            'unsupported-request-version',
            'Runner protocol schema is not supported.',
            'request.schema'
        ));
    }
    if (!validIdentifier(request.jobId)) {
        errors.push(diagnostic(
            'invalid-job-id',
            'A runner job id must be 1-64 letters, digits, hyphens or underscores.',
            'request.jobId'
        ));
    }
    if (typeof request.profileId !== 'string' || !Object.prototype.hasOwnProperty.call(TOOL_PROFILES, request.profileId)) {
        errors.push(diagnostic(
            'unknown-profile',
            'The requested trusted profile id is not known.',
            'request.profileId'
        ));
    }
    if (typeof request.input !== 'string' || typeof request.stdin !== 'string') {
        errors.push(diagnostic(
            'invalid-protocol-shape',
            'Runner input and stdin must be strings.',
            'request.input'
        ));
        return errors;
    }
    const inputBytes = byteLength(request.input);
    const stdinBytes = byteLength(request.stdin);
    if (inputBytes > HARD_LIMITS.maxInputBytes) {
        errors.push(diagnostic('input-too-large', 'Request input exceeds the hard runner input ceiling.', 'request.input'));
    }
    if (stdinBytes > HARD_LIMITS.maxStdinBytes) {
        errors.push(diagnostic('stdin-too-large', 'Request stdin exceeds the hard runner stdin ceiling.', 'request.stdin'));
    }
    if (inputBytes + stdinBytes > HARD_LIMITS.maxStagingBytes) {
        errors.push(diagnostic('staging-limit', 'Request input and stdin exceed the hard staging ceiling.', 'request.input'));
    }
    if (!Number.isInteger(request.timeoutMs) || request.timeoutMs <= 0 || request.timeoutMs > HARD_LIMITS.maxWallMs) {
        errors.push(diagnostic('timeout-limit', 'Request timeout must be positive and within the hard wall ceiling.', 'request.timeoutMs'));
    }
    if (!Number.isInteger(request.maxOutputBytes)
        || request.maxOutputBytes <= 0
        || request.maxOutputBytes > HARD_LIMITS.maxOutputBytes) {
        errors.push(diagnostic('output-limit', 'Request output cap must be positive and within the hard ceiling.', 'request.maxOutputBytes'));
    }
    return errors;
}

function requestPolicyErrors(request, policy) {
    const errors = [];
    if (typeof request.profileId === 'string'
        && Object.prototype.hasOwnProperty.call(TOOL_PROFILES, request.profileId)
        && !policy.allowedProfiles.includes(request.profileId)) {
        errors.push(diagnostic(
            'profile-not-allowed',
            'The requested profile is not allowed by this isolation policy.',
            'request.profileId'
        ));
    }
    if (typeof request.input === 'string' && typeof request.stdin === 'string') {
        const inputBytes = byteLength(request.input);
        const stdinBytes = byteLength(request.stdin);
        if (inputBytes > policy.maxInputBytes) {
            errors.push(diagnostic('input-too-large', 'Request input exceeds the policy input limit.', 'request.input'));
        }
        if (stdinBytes > policy.maxStdinBytes) {
            errors.push(diagnostic('stdin-too-large', 'Request stdin exceeds the policy stdin limit.', 'request.stdin'));
        }
        if (inputBytes + stdinBytes > policy.maxStagingBytes) {
            errors.push(diagnostic('staging-limit', 'Request input and stdin exceed the policy staging limit.', 'request.input'));
        }
    }
    if (Number.isInteger(request.timeoutMs) && request.timeoutMs > 0 && request.timeoutMs > policy.maxWallMs) {
        errors.push(diagnostic('timeout-limit', 'Request timeout exceeds the policy wall limit.', 'request.timeoutMs'));
    }
    if (Number.isInteger(request.maxOutputBytes)
        && request.maxOutputBytes > 0
        && request.maxOutputBytes > policy.maxOutputBytes) {
        errors.push(diagnostic('output-limit', 'Request output cap exceeds the policy output limit.', 'request.maxOutputBytes'));
    }
    return errors;
}

function checkExecutable(filePath) {
    try {
        fs.accessSync(filePath, fs.constants.X_OK);
        return true;
    } catch {
        return false;
    }
}

function bwrapProbeArgs() {
    return [
        '--unshare-all',
        '--die-with-parent',
        '--new-session',
        '--ro-bind', '/usr', '/usr',
        '--symlink', 'usr/bin', '/bin',
        '--symlink', 'usr/lib', '/lib',
        '--symlink', 'usr/lib', '/lib64',
        '--proc', '/proc',
        '--dev', '/dev',
        '--clearenv',
        '--setenv', 'PATH', '/usr/bin:/bin',
        '/bin/sh', '-c', 'printf ok',
    ];
}

async function checkIsolationAvailable(options = {}) {
    const bwrapPath = options.bwrapPath || DEFAULT_BWRAP;
    const prlimitPath = options.prlimitPath || DEFAULT_PRLIMIT;
    if (!checkExecutable(bwrapPath) || !checkExecutable(prlimitPath)) {
        return false;
    }
    return new Promise(resolve => {
        let settled = false;
        let child;
        try {
            child = spawn(bwrapPath, bwrapProbeArgs(), {
                env: { PATH: '/usr/bin:/bin' },
                stdio: ['ignore', 'pipe', 'pipe'],
            });
        } catch {
            resolve(false);
            return;
        }
        let output = '';
        const finish = value => {
            if (settled) return;
            settled = true;
            clearTimeout(timer);
            try { child.kill('SIGKILL'); } catch {}
            resolve(value);
        };
        const timer = setTimeout(() => finish(false), 3000);
        child.stdout.on('data', chunk => {
            if (output.length < 64) output += chunk.toString('utf8').slice(0, 64);
        });
        child.stderr.on('data', () => {});
        child.once('error', () => finish(false));
        child.once('close', (code, signal) => {
            finish(code === 0 && !signal && output === 'ok');
        });
    });
}

function removeStage(stageDir) {
    if (!stageDir) return true;
    try {
        fs.rmSync(stageDir, { recursive: true, force: true, maxRetries: 3, retryDelay: 20 });
    } catch {
        // The existence check below is the authoritative cleanup result.
    }
    return !fs.existsSync(stageDir);
}

function processGroupAlive(pid) {
    if (!Number.isInteger(pid) || pid <= 0) return false;
    try {
        process.kill(-pid, 0);
        return true;
    } catch (error) {
        return error && error.code === 'EPERM';
    }
}

function killTree(child) {
    if (!child) return;
    if (Number.isInteger(child.pid) && child.pid > 0) {
        try { process.kill(-child.pid, 'SIGKILL'); } catch {}
    }
    try { child.kill('SIGKILL'); } catch {}
}

function publicHandle(job) {
    return {
        protocol: PROTOCOL_VERSION,
        jobId: job.jobId,
        profileId: job.profileId,
        stagingPath: '/work',
        status: 'accepted',
        timeoutMs: job.timeoutMs,
        maxOutputBytes: job.maxOutputBytes,
    };
}

function handleShapeValid(handle) {
    return isPlainObject(handle)
        && handle.protocol === PROTOCOL_VERSION
        && validIdentifier(handle.jobId)
        && typeof handle.profileId === 'string'
        && handle.profileId.length > 0
        && typeof handle.stagingPath === 'string'
        && handle.stagingPath.length > 0;
}

function buildBwrapArgs(stageDir, profile, native) {
    return [
        '--unshare-all',
        '--die-with-parent',
        '--new-session',
        '--ro-bind', '/usr', '/usr',
        '--symlink', 'usr/bin', '/bin',
        '--symlink', 'usr/lib', '/lib',
        '--symlink', 'usr/lib', '/lib64',
        '--proc', '/proc',
        '--dev', '/dev',
        profile.readOnlyProgram || profile.id.startsWith('qemu-') ? '--ro-bind' : '--bind', stageDir, '/work',
        ...(native?.compiler ? ['--ro-bind', native.compiler, profile.executable] : []),
        '--chdir', '/work',
        '--clearenv',
        '--setenv', 'PATH', '/usr/bin:/bin',
        '--setenv', 'HOME', '/work',
        '--setenv', 'TMPDIR', '/work',
        '--setenv', 'LANG', 'C.UTF-8',
        profile.executable,
        ...profile.args,
    ];
}

function buildLimitArgs(policy) {
    return [
        `--cpu=${Math.max(1, Math.ceil(policy.maxCpuMs / 1000))}`,
        `--as=${policy.maxMemoryBytes}`,
        `--fsize=${policy.maxStagingBytes}`,
        '--nofile=64',
    ];
}

function attachJobHandlers(job) {
    const child = job.child;
    const requestTermination = reason => {
        if (!job.terminationReason) job.terminationReason = reason;
        killTree(child);
    };

    const appendOutput = (streamName, chunk) => {
        if (job.outputBytes >= job.maxOutputBytes) {
            job.outputTruncated = true;
            requestTermination('output-limit');
            return;
        }
        const remaining = job.maxOutputBytes - job.outputBytes;
        const take = chunk.length > remaining ? chunk.subarray(0, remaining) : chunk;
        if (take.length > 0) {
            if (streamName === 'stdout') job.stdoutChunks.push(take);
            else job.stderrChunks.push(take);
            job.outputBytes += take.length;
        }
        if (chunk.length > remaining) {
            job.outputTruncated = true;
            requestTermination('output-limit');
        }
    };

    child.stdout.on('data', chunk => appendOutput('stdout', Buffer.from(chunk)));
    child.stderr.on('data', chunk => appendOutput('stderr', Buffer.from(chunk)));
    child.stdin.on('error', () => {});
    if (job.stdinText.length > 0) child.stdin.write(job.stdinText);
    child.stdin.end();

    job.timer = setTimeout(() => requestTermination('timeout'), job.timeoutMs);
    child.once('close', (code, signal) => {
        clearTimeout(job.timer);
        const endedAt = Date.now();
        // Kill any surviving process-group member before checking cleanup.
        killTree(child);
        const processesStopped = !processGroupAlive(child.pid);
        let status = 'failed';
        if (job.cancelRequested) {
            status = 'cancelled';
        } else if (job.terminationReason === 'output-limit') {
            status = 'output-limit';
        } else if (job.terminationReason === 'timeout') {
            status = 'timeout';
        } else if (code === 0) {
            status = 'completed';
        } else if (signal === 'SIGXCPU' || code === 152) {
            status = 'limit-exceeded';
        }
        let artifact;
        if (status === 'completed' && processesStopped && job.artifactName) {
            try {
                artifact = readStageArtifact(job);
            } catch {
                status = 'artifact-unavailable';
            }
        }
        const stagingRemoved = removeStage(job.stageDir);
        const cleanup = {
            protocol: PROTOCOL_VERSION,
            jobId: job.jobId,
            status: status === 'cancelled' ? 'cancelled' : 'cleaned',
            stagingRemoved,
            processesStopped,
            message: status === 'completed' ? 'job completed and staging removed' : `job ended: ${status}`,
        };
        const result = {
            protocol: PROTOCOL_VERSION,
            jobId: job.jobId,
            profileId: job.profileId,
            status,
            exitCode: Number.isInteger(code) ? code : -1,
            stdout: Buffer.concat(job.stdoutChunks).toString('utf8'),
            stderr: Buffer.concat(job.stderrChunks).toString('utf8'),
            outputBytes: job.outputBytes,
            outputTruncated: job.outputTruncated,
            durationMs: endedAt - job.startedAt,
            cleanup,
        };
        if (job.native) {
            result.artifact = artifact;
            result.stdoutBytes = Buffer.concat(job.stdoutChunks);
        }
        job.result = result;
        job.resolveDone(result);
    });
}

function readStageArtifact(job) {
    // Refuse special files, symlinks, and oversized output before allocation.
    const filename = path.join(job.stageDir, job.artifactName);
    const fd = fs.openSync(filename, fs.constants.O_RDONLY | fs.constants.O_NOFOLLOW
        | fs.constants.O_NONBLOCK);
    try {
        const stat = fs.fstatSync(fd);
        if (!stat.isFile() || stat.nlink !== 1 || stat.size === 0 || stat.size > job.artifactLimit) {
            throw new Error('invalid-artifact');
        }
        const bytes = Buffer.alloc(stat.size);
        if (fs.readSync(fd, bytes, 0, bytes.length, 0) !== bytes.length) {
            throw new Error('incomplete-artifact');
        }
        return bytes;
    } finally {
        fs.closeSync(fd);
    }
}

async function submitJob(requestInput, policyInput, native) {
    // Snapshot caller objects before awaiting isolation probes so later caller
    // mutation cannot change the validated execution policy.
    const request = isPlainObject(requestInput) ? { ...requestInput } : requestInput;
    const policy = isPlainObject(policyInput)
        ? {
            ...policyInput,
            allowedProfiles: Array.isArray(policyInput.allowedProfiles)
                ? [...policyInput.allowedProfiles]
                : policyInput.allowedProfiles,
        }
        : policyInput;
    const policyErrors = policyValidation(policy);
    if (policyErrors.length > 0) return denied(policyErrors);
    const structureErrors = requestStructureErrors(request);
    if (structureErrors.length > 0) return denied(structureErrors);
    const policyRequestErrors = requestPolicyErrors(request, policy);
    if (policyRequestErrors.length > 0) return denied(policyRequestErrors);
    if (jobs.has(request.jobId)) {
        return denied([diagnostic('duplicate-job', 'A job with that id already exists.', request.jobId)]);
    }
    const profile = TOOL_PROFILES[request.profileId];
    if (!native && !profile.id.startsWith('probe')) {
        return denied([diagnostic('native-stage-required', 'Use the local native stage adapter.', profile.id)]);
    }
    if (!(await checkIsolationAvailable())) {
        return denied([diagnostic(
            'isolation-unavailable',
            'Execution is denied because Bubblewrap isolation is unavailable.',
            'isolation'
        )]);
    }
    if (jobs.has(request.jobId)) {
        return denied([diagnostic('duplicate-job', 'A job with that id already exists.', request.jobId)]);
    }
    const executable = native?.compiler || profile.executable;
    if (profile.executable !== '/work/program' && !checkExecutable(executable)) {
        return denied([diagnostic('tool-unavailable', 'The trusted tool is unavailable.', profile.id)]);
    }
    const stagedBytes = native
        ? Object.values(native.files).reduce((total, bytes) => total + bytes.length, 0)
        : byteLength(request.input);
    const artifactLimit = policy.maxStagingBytes - stagedBytes - byteLength(request.stdin);
    if (artifactLimit < 0 || (profile.outputFile && artifactLimit === 0)) {
        return denied([diagnostic('staging-limit', 'Native artifacts exceed the staging budget.', profile.id)]);
    }
    // Reserve the identifier before the asynchronous spawn event.
    jobs.set(request.jobId, null);
    let stageDir = '';
    try {
        fs.mkdirSync(policy.stagingRoot, { recursive: true, mode: 0o700 });
        stageDir = fs.mkdtempSync(path.join(policy.stagingRoot, 'job-'));
        fs.chmodSync(stageDir, 0o700);
        const files = native?.files || { input: request.input };
        for (const [name, bytes] of Object.entries(files)) {
            const executableFile = profile.stagedExecutable || profile.id.startsWith('qemu-');
            const mode = name === 'program' && executableFile ? 0o500 : 0o600;
            fs.writeFileSync(path.join(stageDir, name), bytes, { mode });
        }
    } catch {
        removeStage(stageDir);
        jobs.delete(request.jobId);
        return denied([diagnostic(
            'staging-unavailable',
            'The restricted staging directory could not be prepared.',
            'policy.stagingRoot'
        )]);
    }

    let child;
    try {
        child = spawn(DEFAULT_PRLIMIT, [
            ...buildLimitArgs(native
                ? { ...policy, maxStagingBytes: Math.max(1, artifactLimit) }
                : policy),
            '--', DEFAULT_BWRAP,
            ...buildBwrapArgs(stageDir, profile, native),
        ], {
            env: { PATH: '/usr/bin:/bin' },
            stdio: ['pipe', 'pipe', 'pipe'],
            detached: true,
        });
        await new Promise((resolve, reject) => {
            child.once('spawn', resolve);
            child.once('error', reject);
        });
    } catch {
        removeStage(stageDir);
        if (child) killTree(child);
        jobs.delete(request.jobId);
        return denied([diagnostic(
            'isolation-unavailable',
            'The isolated worker could not be started.',
            'isolation'
        )]);
    }

    // Move the spawned child into the job record and attach bounded handlers.
    const job = {
        jobId: request.jobId,
        profileId: request.profileId,
        timeoutMs: request.timeoutMs,
        maxOutputBytes: request.maxOutputBytes,
        stdinText: request.stdin,
        child,
        stageDir,
        native: Boolean(native),
        artifactName: native && profile.outputFile,
        artifactLimit,
        startedAt: Date.now(),
        stdoutChunks: [],
        stderrChunks: [],
        outputBytes: 0,
        outputTruncated: false,
        terminationReason: '',
        cancelRequested: false,
        timer: null,
        result: null,
        resolveDone: null,
    };
    job.done = new Promise(resolve => { job.resolveDone = resolve; });
    jobs.set(job.jobId, job);
    attachJobHandlers(job);
    return { ok: true, handle: publicHandle(job) };
}

async function submit(request, policy) {
    return submitJob(request, policy);
}

async function runFixedNativeStage(request, policy, inputs, compiler) {
    const errors = requestStructureErrors(request);
    if (errors.length > 0) return denied(errors);
    const profile = Object.hasOwn(TOOL_PROFILES, request.profileId)
        ? TOOL_PROFILES[request.profileId]
        : null;
    const files = {
        brievc: { 'input.bad': Buffer.from(request.input) },
        gcc: { 'input.s': inputs.assembly, 'harness.s': inputs.harness },
        objdump: { program: inputs.program },
        qemu: { program: inputs.program },
        run: { program: inputs.program },
        'profile-link': { 'input.s': inputs.assembly },
        'profile-capture': { program: inputs.program, 'collect.py': inputs.collector },
    };
    const kind = request.profileId.startsWith('x86_64-profile-') ? request.profileId.slice('x86_64-'.length)
        : request.profileId.startsWith('qemu-') ? 'qemu' : request.profileId.split('-').at(-1);
    if (!profile || !Object.hasOwn(files, kind)
        || (kind === 'brievc' && !compiler)
        || Object.values(files[kind]).some(bytes => !Buffer.isBuffer(bytes))) {
        return denied([diagnostic('invalid-native-stage', 'Invalid fixed native stage.', request.profileId)]);
    }
    const pending = await submitJob(request, policy, {
        files: Object.fromEntries(Object.entries(files[kind]).map(([name, bytes]) => [name, Buffer.from(bytes)])),
        compiler: kind === 'brievc' ? compiler : undefined,
    });
    if (!pending.ok) return pending;
    const result = await wait(pending.handle);
    jobs.delete(pending.handle.jobId);
    return { ok: true, result, tool: profile.tool, args: profile.args };
}

// Generic QEMU stages accept local artifacts. Host execution only consumes
// the fixed repository fixtures through the separate signed-off adapter.
async function runNativeStage(request, policy, inputs, compiler) {
    if (typeof request?.profileId === 'string' && request.profileId.startsWith('x86_64-')) {
        return denied([diagnostic('fixed-native-adapter-required', 'Use the fixed x86-64 fixture adapter.', request.profileId)]);
    }
    return runFixedNativeStage(request, policy, inputs, compiler);
}

async function runNative(artifact, signedOffProfile, fixture, limits) {
    return runTrustedX86(artifact, signedOffProfile, fixture, limits, {
        runStage: runFixedNativeStage,
        toolPath: profileId => TOOL_PROFILES[profileId].executable,
        policyValidation,
    });
}

async function captureNativeProfile(profile, limits) {
    return captureTrustedProfile(profile, limits, {
        runStage: runFixedNativeStage,
        toolPath: profileId => TOOL_PROFILES[profileId].executable,
        policyValidation,
    });
}

async function wait(handle) {
    if (!handleShapeValid(handle)) throw new Error('invalid-handle');
    const job = jobs.get(handle.jobId);
    if (!job) throw new Error('unknown-job');
    return job.done;
}

async function cancel(handle) {
    if (!handleShapeValid(handle)) {
        return {
            protocol: PROTOCOL_VERSION,
            jobId: isPlainObject(handle) && typeof handle.jobId === 'string' ? handle.jobId : '',
            status: 'rejected',
            stagingRemoved: false,
            processesStopped: false,
            message: 'invalid-handle',
        };
    }
    const job = jobs.get(handle.jobId);
    if (!job) {
        return {
            protocol: PROTOCOL_VERSION,
            jobId: handle.jobId,
            status: 'rejected',
            stagingRemoved: false,
            processesStopped: false,
            message: 'unknown-job',
        };
    }
    if (job.result) {
        return {
            protocol: PROTOCOL_VERSION,
            jobId: job.jobId,
            status: 'already-cleaned',
            stagingRemoved: true,
            processesStopped: true,
            message: 'job already cleaned',
        };
    }
    job.cancelRequested = true;
    job.terminationReason = 'cancelled';
    killTree(job.child);
    await job.done;
    return job.result.cleanup;
}

module.exports = {
    PROTOCOL_VERSION,
    HARD_LIMITS,
    DEFAULT_STAGING_ROOT,
    HOST_SECRET_CANARY,
    ESCAPE_CANARY,
    trustedProfiles,
    nativeToolPath: profileId => TOOL_PROFILES[profileId]?.executable,
    policyValidation,
    requestStructureErrors,
    checkIsolationAvailable,
    submit,
    runNativeStage,
    runNative,
    captureNativeProfile,
    wait,
    cancel,
};
