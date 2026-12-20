'use strict';

const test = require('node:test');
const assert = require('node:assert/strict');
const fs = require('node:fs');
const os = require('node:os');
const path = require('node:path');
const worker = require('../../tools/isolated-worker.cjs');

const PROFILE_IDS = [
    'probe',
    'probe-flood',
    'probe-sleep',
    'aarch64-brievc',
    'aarch64-gcc',
    'riscv64-brievc',
    'riscv64-gcc',
    'aarch64-objdump',
    'riscv64-objdump',
    'qemu-aarch64',
    'qemu-riscv64',
    'x86_64-brievc',
    'x86_64-gcc',
    'x86_64-objdump',
    'x86_64-run',
    'x86_64-profile-link',
    'x86_64-profile-capture',
];
const HOST_SECRET_PATH = worker.HOST_SECRET_CANARY;
const ESCAPE_PATH = worker.ESCAPE_CANARY;

function makeRoot() {
    return fs.mkdtempSync(path.join(os.tmpdir(), 'assemblock-sys001-'));
}

function removeRoot(root) {
    fs.rmSync(root, { recursive: true, force: true });
}

function makePolicy(root, overrides = {}) {
    return {
        schema: 1,
        isolationAvailable: true,
        mechanism: 'bubblewrap',
        allowedProfiles: [...PROFILE_IDS],
        stagingRoot: root,
        maxInputBytes: 4096,
        maxStdinBytes: 1024,
        maxOutputBytes: 4096,
        maxWallMs: 2000,
        maxCpuMs: 2000,
        maxMemoryBytes: 134217728,
        maxStagingBytes: 2097152,
        allowNetwork: false,
        passAmbientEnv: false,
        ...overrides,
    };
}

function makeRequest(jobId, profileId, overrides = {}) {
    return {
        schema: 1,
        jobId,
        profileId,
        input: 'probe-input',
        stdin: '',
        timeoutMs: 1000,
        maxOutputBytes: 1024,
        ...overrides,
    };
}

async function runJob(request, policy) {
    const admission = await worker.submit(request, policy);
    assert.equal(admission.ok, true, JSON.stringify(admission.diagnostics));
    const result = await worker.wait(admission.handle);
    return { admission, result };
}

function assertClean(result, root) {
    assert.equal(result.cleanup.protocol, 1);
    assert.equal(result.cleanup.stagingRemoved, true);
    assert.equal(result.cleanup.processesStopped, true);
    assert.deepEqual(fs.readdirSync(root), []);
}

test('trusted profiles are fixed and complete', () => {
    const profiles = worker.trustedProfiles();
    assert.deepEqual(profiles.map(profile => profile.id), PROFILE_IDS);
    for (const profile of profiles) {
        assert.equal(typeof profile.tool, 'string');
        assert(profile.tool.length > 0);
        assert.equal(typeof profile.purpose, 'string');
        assert(profile.purpose.length > 0);
        assert.equal(typeof profile.acceptsInput, 'boolean');
    }
});

test('isolation availability checks reject missing tools', async () => {
    assert.equal(await worker.checkIsolationAvailable(), true);
    assert.equal(
        await worker.checkIsolationAvailable({ bwrapPath: '/definitely/missing/bwrap' }),
        false
    );
    assert.equal(
        await worker.checkIsolationAvailable({ prlimitPath: '/definitely/missing/prlimit' }),
        false
    );
});

test('probe fixture proves env network limits staging and cleanup', async () => {
    const root = makeRoot();
    const oldSecret = process.env.ASSEMBLOCK_TEST_SECRET;
    process.env.ASSEMBLOCK_TEST_SECRET = 'parent-secret-token';
    fs.writeFileSync(HOST_SECRET_PATH, 'HOST_FILE_SECRET', 'utf8');
    try {
        const { result } = await runJob(
            makeRequest('probe-clean', 'probe', { stdin: 'stdin-token' }),
            makePolicy(root)
        );
        assert.equal(result.status, 'completed');
        assert.equal(result.exitCode, 0);
        assert.equal(result.outputTruncated, false);
        assert(result.outputBytes <= 1024);
        assertClean(result, root);
        assert.match(result.stdout, /cwd=\/work/);
        assert.match(result.stdout, /home=\/work/);
        assert.match(result.stdout, /tmpdir=\/work/);
        assert.match(result.stdout, /lang=C\.UTF-8/);
        assert.match(result.stdout, /secret=absent/);
        assert.match(result.stdout, /home-mount=absent/);
        assert.match(result.stdout, /host-tmp=absent/);
        assert.match(result.stdout, /usr-readonly/);
        assert.match(result.stdout, /input=probe-input/);
        assert.match(result.stdout, /stdout-line/);
        assert.match(result.stdout, /marker=stage/);
        assert.match(result.stdout, /marker-read=stage/);
        assert.match(result.stdout, /network=blocked/);
        assert.match(result.stdout, /interfaces=lo,/);
        assert.match(result.stdout, /route-count=0/);
        assert.match(result.stdout, /Max cpu time\s+2\s+2\s+seconds/);
        assert.match(result.stdout, /Max address space\s+134217728\s+134217728\s+bytes/);
        assert.match(result.stdout, /CapEff:\s+0000000000000000/);
        assert.match(result.stdout, /NoNewPrivs:\s+1/);
        assert.match(result.stderr, /stderr-line/);
        assert(!result.stdout.includes('parent-secret-token'));
        assert(!result.stdout.includes('HOST_FILE_SECRET'));
        assert(!result.stderr.includes('parent-secret-token'));
        const envLine = result.stdout.split('\n').find(line => line.startsWith('env-keys=')) || '';
        const envKeys = envLine.slice('env-keys='.length).split(',').filter(Boolean);
        const allowed = new Set(['HOME', 'LANG', 'PATH', 'PWD', 'SHLVL', 'TMPDIR', '_']);
        for (const key of envKeys) {
            assert(allowed.has(key), 'unexpected ambient env key: ' + key);
        }
        assert(!envKeys.includes('ASSEMBLOCK_TEST_SECRET'));
        assert.equal(fs.existsSync(ESCAPE_PATH), false);
    } finally {
        if (oldSecret === undefined) delete process.env.ASSEMBLOCK_TEST_SECRET;
        else process.env.ASSEMBLOCK_TEST_SECRET = oldSecret;
        fs.rmSync(HOST_SECRET_PATH, { force: true });
        fs.rmSync(ESCAPE_PATH, { force: true });
        removeRoot(root);
    }
});

test('output cap kills a flooding job and removes staging', async () => {
    const root = makeRoot();
    try {
        const { result } = await runJob(
            makeRequest('probe-flood', 'probe-flood', {
                input: '',
                timeoutMs: 1500,
                maxOutputBytes: 300,
            }),
            makePolicy(root)
        );
        assert.equal(result.status, 'output-limit');
        assert.equal(result.outputTruncated, true);
        assert(result.outputBytes <= 300);
        assert(Buffer.byteLength(result.stdout) + Buffer.byteLength(result.stderr) <= 300);
        assertClean(result, root);
    } finally {
        removeRoot(root);
    }
});

test('wall timeout kills a sleeping job and removes staging', async () => {
    const root = makeRoot();
    try {
        const { result } = await runJob(
            makeRequest('probe-timeout', 'probe-sleep', {
                input: '',
                timeoutMs: 200,
                maxOutputBytes: 1024,
            }),
            makePolicy(root)
        );
        assert.equal(result.status, 'timeout');
        assertClean(result, root);
    } finally {
        removeRoot(root);
    }
});

test('cancel stops a running job and is safe on a cleaned handle', async () => {
    const root = makeRoot();
    try {
        const admission = await worker.submit(
            makeRequest('probe-cancel', 'probe-sleep', {
                input: '',
                timeoutMs: 5000,
                maxOutputBytes: 1024,
            }),
            makePolicy(root, { maxWallMs: 5000 })
        );
        assert.equal(admission.ok, true, JSON.stringify(admission.diagnostics));
        await new Promise(resolve => setTimeout(resolve, 150));
        const cleanup = await worker.cancel(admission.handle);
        assert.equal(cleanup.status, 'cancelled');
        assert.equal(cleanup.stagingRemoved, true);
        assert.equal(cleanup.processesStopped, true);
        assert.deepEqual(fs.readdirSync(root), []);
        const result = await worker.wait(admission.handle);
        assert.equal(result.status, 'cancelled');
        assertClean(result, root);
        const again = await worker.cancel(admission.handle);
        assert.equal(again.status, 'already-cleaned');
        assert.equal(again.stagingRemoved, true);
        assert.equal(again.processesStopped, true);
    } finally {
        removeRoot(root);
    }
});

test('denials never create staging or execute a profile', async () => {
    const root = makeRoot();
    try {
        const deniedCases = [
            ['isolation-unavailable', await worker.submit(
                makeRequest('deny-1', 'probe'), makePolicy(root, { isolationAvailable: false })
            )],
            ['unsupported-isolation-mechanism', await worker.submit(
                makeRequest('deny-2', 'probe'), makePolicy(root, { mechanism: 'none' })
            )],
            ['insecure-isolation-policy', await worker.submit(
                makeRequest('deny-3', 'probe'), makePolicy(root, { allowNetwork: true })
            )],
            ['insecure-isolation-policy', await worker.submit(
                makeRequest('deny-4', 'probe'), makePolicy(root, { passAmbientEnv: true })
            )],
            ['invalid-staging-root', await worker.submit(
                makeRequest('deny-5', 'probe'), makePolicy(root, { stagingRoot: 'relative/path' })
            )],
            ['invalid-limit', await worker.submit(
                makeRequest('deny-6', 'probe'),
                makePolicy(root, { maxMemoryBytes: worker.HARD_LIMITS.maxMemoryBytes + 1 })
            )],
            ['unknown-profile', await worker.submit(
                makeRequest('deny-7', 'probe'), makePolicy(root, { allowedProfiles: ['ghost'] })
            )],
            ['unknown-profile', await worker.submit(
                makeRequest('deny-8', 'ghost'), makePolicy(root)
            )],
            ['profile-not-allowed', await worker.submit(
                makeRequest('deny-9', 'probe-sleep'), makePolicy(root, { allowedProfiles: ['probe'] })
            )],
            ['input-too-large', await worker.submit(
                makeRequest('deny-10', 'probe', { input: 'x'.repeat(5000) }), makePolicy(root)
            )],
            ['timeout-limit', await worker.submit(
                makeRequest('deny-11', 'probe', { timeoutMs: 5000 }), makePolicy(root)
            )],
            ['output-limit', await worker.submit(
                makeRequest('deny-12', 'probe', { maxOutputBytes: 5000 }), makePolicy(root)
            )],
            ['invalid-protocol-shape', await worker.submit({
                ...makeRequest('deny-13', 'probe'),
                executable: '/bin/sh',
            }, makePolicy(root))],
            ['invalid-policy', await worker.submit(
                makeRequest('deny-14', 'probe'), { ...makePolicy(root), networkAccess: true }
            )],
        ];
        for (const [expectedCode, admission] of deniedCases) {
            assert.equal(admission.ok, false, expectedCode);
            assert(
                admission.diagnostics.some(item => item.code === expectedCode),
                `${expectedCode}: ${JSON.stringify(admission.diagnostics)}`
            );
            assert.deepEqual(fs.readdirSync(root), []);
        }
    } finally {
        removeRoot(root);
    }
});

test('cancel rejects invalid and unknown handles', async () => {
    const invalid = await worker.cancel({});
    assert.equal(invalid.status, 'rejected');
    assert.equal(invalid.stagingRemoved, false);
    assert.equal(invalid.processesStopped, false);
    const unknown = await worker.cancel({
        protocol: 1,
        jobId: 'missing-job',
        profileId: 'probe',
        stagingPath: '/work',
        status: 'accepted',
        timeoutMs: 1,
        maxOutputBytes: 1,
    });
    assert.equal(unknown.status, 'rejected');
    assert.match(unknown.message, /unknown-job/);
});
