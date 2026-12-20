'use strict';

const assert = require('node:assert/strict');
const fs = require('node:fs');
const { createHash } = require('node:crypto');
const os = require('node:os');
const path = require('node:path');
const test = require('node:test');
const { buildAndRun, observationTrace, compareEffects, reportStatus } = require('../../tools/native-compare.cjs');
const worker = require('../../tools/isolated-worker.cjs');
const {
    PROFILE_ID, FIXTURE_ID, preflight, readSumArtifact, shipmentInstruction, staticX86Executable,
} = require('../../tools/native/x86-run.cjs');

const compiler = process.env.BRIEVC;
const fixtures = [
    { file: 'sexth', fixture: 'signed-sexth', value: '-32767', aarch64: /sxth x0, w0/, riscv64: /srai a0, a0, 48/ },
    { file: 'override-aarch64', fixture: 'add-alternative', value: '12', aarch64: /lsl x0, x0, #1/, riscv64: /add a0, a0, a0/ },
    { file: 'override-riscv64', fixture: 'add-alternative', value: '12', aarch64: /add x0, x0, x0/, riscv64: /slli a0, a0, 1/ },
];

function legacyExport(name) {
    const source = fs.readFileSync(path.join(__dirname, '../legacy/expected', name + '.bad'), 'utf8');
    const start = source.indexOf('    mov');
    const end = source.indexOf('\n', start) + 1;
    return {
        schema: 1, projectId: 'native-tests', revision: 1, source,
        spans: [{ instructionId: '2', callPath: '', start, end, target: 'portable', kind: 'instruction' }],
    };
}

for (const fixture of fixtures) {
    test(fixture.file + ' compiles and matches declared effects on both isolated targets', async () => {
        assert(compiler, 'BRIEVC must point to the tool used for the build');
        const bundle = legacyExport(fixture.file);
        const report = await buildAndRun({ export: bundle, compiler, currentExport: () => bundle }, fixture.fixture);
        assert.equal(report.status, 'match', JSON.stringify(report.targets.map(target => target.stages)));
        assert.equal(report.export.map.kind, 'portable-source-spans');
        assert.equal(report.export.map.nativePcCoverage, 'unavailable');
        assert.deepEqual(report.export.map.spans, bundle.spans);
        assert.deepEqual(report.targets.map(run => run.target), ['aarch64', 'riscv64']);
        for (const run of report.targets) {
            assert.match(run.assembly, fixture[run.target]);
            assert.equal(run.trace.status, 'complete');
            assert.deepEqual(run.trace.events[1], {
                sequence: 1, point: 'return', r0: fixture.value, r1: '0',
                stackRestored: true, calleeSavedCanaries: true,
            });
            assert.equal(run.observables.status, 'match');
            assert.match(run.stages.disassembly.stdout, /<shipment>:/);
            assert.equal(run.stages.compile.inputs.source, report.export.sourceDigest);
            assert.equal(run.stages.link.inputs.assembly, run.stages.compile.artifactDigest);
            const elf = Buffer.from(run.artifacts.elf.data, run.artifacts.elf.encoding);
            assert.equal(elf.subarray(0, 4).toString('hex'), '7f454c46');
            assert.equal(createHash('sha256').update(elf).digest('hex'), run.stages.link.artifactDigest);
            assert.equal(run.stages.disassembly.inputs.program, run.stages.link.artifactDigest);
            assert.equal(run.stages.execution.inputs.program, run.stages.link.artifactDigest);
            for (const stage of Object.values(run.stages)) {
                assert.match(stage.toolDigest, /^[a-f0-9]{64}$/);
                assert.deepEqual(stage.cleanup, { stagingRemoved: true, processesStopped: true });
            }
        }
        assert.equal(reportStatus(report, { ...bundle, revision: 2 }, fixture.fixture), 'stale');
        assert.equal(reportStatus(report, { ...bundle, source: bundle.source + '\n' }, fixture.fixture), 'stale');
        assert.equal(reportStatus(report, { ...bundle, spans: [] }, fixture.fixture), 'stale');
        assert.equal(reportStatus(report, bundle, 'another-fixture'), 'stale');
    });
}

test('missing configured compiler is a stage denial on both targets', async () => {
    const bundle = legacyExport('sexth');
    const missingCompiler = path.join(__dirname, 'missing-tool', 'brievc');
    const report = await buildAndRun({
        export: bundle, compiler: missingCompiler, currentExport: () => bundle,
    }, 'signed-sexth');
    assert.equal(report.status, 'unverified');
    for (const target of report.targets) {
        assert.equal(target.stages.compile.diagnostics[0].code, 'tool-unavailable');
        assert.deepEqual(Object.keys(target.stages), ['compile']);
    }
});

test('a change during execution blocks publication of a matching run', async () => {
    const bundle = legacyExport('sexth');
    const report = await buildAndRun({
        export: bundle, compiler, currentExport: () => ({ ...bundle, revision: 2 }),
    }, 'signed-sexth');
    assert(report.targets.every(run => run.status === 'match'));
    assert.equal(report.status, 'stale');
});

test('partial and malformed harness records never pass effect comparison', () => {
    for (const [bytes, complete, expected] of [
        [Buffer.alloc(24), true, 'partial'],
        [Buffer.alloc(32), false, 'partial'],
        [Buffer.alloc(32, 2), true, 'invalid'],
    ]) {
        const trace = observationTrace(bytes, complete);
        assert.equal(trace.status, expected);
        assert.equal(compareEffects(trace, {}).status, 'unverified');
    }
});

test('a complete record with wrong effects is a mismatch', () => {
    const observed = Buffer.alloc(32);
    observed.writeBigInt64LE(12n);
    const trace = observationTrace(observed, true);
    const comparison = compareEffects(trace, {
        r0: '12', r1: '0', stackRestored: true, calleeSavedCanaries: true,
    });
    assert.equal(comparison.status, 'mismatch');
    assert.deepEqual(comparison.effects.filter(effect => !effect.matches).map(effect => effect.effect),
        ['stackRestored', 'calleeSavedCanaries']);
});

test('out-of-bounds source spans are rejected before starting a comparison', async () => {
    const bundle = legacyExport('sexth');
    bundle.spans[0].end = Buffer.byteLength(bundle.source) + 1;
    await assert.rejects(
        buildAndRun({ export: bundle, compiler, currentExport: () => bundle }, 'signed-sexth'),
        /invalid-source-map/
    );
});

const x86Fixture = { id: FIXTURE_ID, flagsLive: false };
const x86Profile = { id: PROFILE_ID, optIn: true, compiler: compiler ?? '/missing/brievc' };

function x86Policy(stagingRoot) {
    return {
        schema: 1, isolationAvailable: true, mechanism: 'bubblewrap', stagingRoot, ...worker.HARD_LIMITS,
        maxWallMs: 10000, maxCpuMs: 8000, maxOutputBytes: 65536,
        allowNetwork: false, passAmbientEnv: false,
    };
}

test('local x86 preflight refuses opt-out, live flags, unsupported hosts and missing features', () => {
    const hardware = { platform: 'linux', architecture: 'x64', flags: ['lm'] };
    assert.equal(preflight(x86Profile, x86Fixture, hardware), null);
    for (const [profile, fixture, host, code] of [
        [{ ...x86Profile, optIn: false }, x86Fixture, hardware, 'native-opt-in-required'],
        [x86Profile, { ...x86Fixture, flagsLive: true }, hardware, 'live-flags-incompatible'],
        [x86Profile, x86Fixture, { ...hardware, architecture: 'arm64' }, 'unsupported-native-host'],
        [x86Profile, x86Fixture, { ...hardware, flags: [] }, 'missing-native-feature'],
        [{ ...x86Profile, requiredFeatures: ['fixture_absent'] }, x86Fixture, hardware, 'missing-native-feature'],
    ]) {
        assert.equal(preflight(profile, fixture, host).diagnostics[0].code, code);
    }
});

test('direct stage requests cannot opt in or side-load x86 bytes', async () => {
    const request = {
        schema: 1, jobId: 'native-denial', profileId: 'x86_64-run',
        input: '', stdin: '', timeoutMs: 100, maxOutputBytes: 100,
    };
    const result = await worker.runNativeStage(request, {}, { program: Buffer.alloc(8) }, compiler);
    assert.equal(result.diagnostics[0].code, 'fixed-native-adapter-required');
    const policy = { ...x86Policy('/tmp/native-denial'), allowedProfiles: ['x86_64-run'] };
    const submitted = await worker.submit(request, policy);
    assert.equal(submitted.diagnostics[0].code, 'native-stage-required');
});

test('x86 execution requires a static executable and rejects malformed program headers', () => {
    const elf = Buffer.alloc(120);
    Buffer.from('7f454c46020101', 'hex').copy(elf);
    elf.writeUInt16LE(2, 16);
    elf.writeUInt16LE(62, 18);
    elf.writeBigUInt64LE(64n, 32);
    elf.writeUInt16LE(56, 54);
    elf.writeUInt16LE(1, 56);
    elf.writeUInt32LE(1, 64);
    assert(staticX86Executable(elf));
    assert(!staticX86Executable(elf.subarray(0, 119)));
    elf.writeUInt32LE(3, 64);
    assert(!staticX86Executable(elf));
    elf.writeUInt32LE(2, 64);
    assert(!staticX86Executable(elf));
});

test('x86 comparison uses the fixed artifact, actual ADD and LEA, and verifies all ABI canaries', async () => {
    const stagingRoot = fs.mkdtempSync(path.join(os.tmpdir(), 'assemblock-native-test-'));
    try {
        const artifact = readSumArtifact();
        const limits = x86Policy(stagingRoot);
        const result = await worker.runNative(artifact, x86Profile, x86Fixture, limits);
        if (process.platform !== 'linux' || process.arch !== 'x64') {
            assert.equal(result.diagnostics[0].code, 'unsupported-native-host');
            assert.deepEqual(fs.readdirSync(stagingRoot), []);
            return;
        }
        assert(compiler, 'BRIEVC must point to the tool used for the build');
        assert.equal(result.status, 'match', JSON.stringify(result.observations?.map(entry => entry.stages)));
        assert.equal(result.hardware.platform, 'linux');
        assert.equal(result.hardware.architecture, 'x64');
        assert(result.hardware.flags.includes('lm'));
        assert.deepEqual(result.observations.map(entry => entry.variant), ['portable', 'add', 'lea']);
        const expected = ['0', '12', '0', '9223372036854775808', '9223372036854775807',
            '18446744073709551614', '8589934592', '18446744073709551615'];
        for (const entry of result.observations) {
            assert.deepEqual(entry.results, expected);
            assert(entry.stackRestored);
            assert(entry.calleeSavedCanaries);
            assert.equal(shipmentInstruction(entry.disassembly), entry.instruction);
            assert.equal(shipmentInstruction(entry.disassembly.replace('ret', 'nop')), null);
            assert.equal(entry.stages.objdump.inputs.program, entry.stages.gcc.artifactDigest);
            assert.equal(entry.stages.run.inputs.program, entry.stages.gcc.artifactDigest);
            for (const stage of Object.values(entry.stages)) {
                assert.equal(stage.status, 'completed');
                assert.match(stage.toolDigest, /^[a-f0-9]{64}$/);
                assert(stage.cleanup.stagingRemoved && stage.cleanup.processesStopped);
            }
        }
        assert.equal(result.observations[1].instruction, 'add');
        assert.equal(result.observations[2].instruction, 'lea');
        const altered = await worker.runNative({ ...artifact, lea: artifact.lea + '\n' }, x86Profile, x86Fixture, limits);
        assert.equal(altered.diagnostics[0].code, 'untrusted-native-artifact');
        const network = await worker.runNative(artifact, x86Profile, x86Fixture, { ...limits, allowNetwork: true });
        assert.equal(network.diagnostics[0].code, 'insecure-isolation-policy');
        assert.deepEqual(fs.readdirSync(stagingRoot), []);
    } finally {
        fs.rmSync(stagingRoot, { recursive: true, force: true });
    }
});
