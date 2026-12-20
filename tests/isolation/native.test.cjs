'use strict';

const assert = require('node:assert/strict');
const fs = require('node:fs');
const { createHash } = require('node:crypto');
const path = require('node:path');
const test = require('node:test');
const { buildAndRun, observationTrace, compareEffects, reportStatus } = require('../../tools/native-compare.cjs');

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
