'use strict';

const assert = require('node:assert/strict');
const { createHash } = require('node:crypto');
const { spawnSync } = require('node:child_process');
const fs = require('node:fs');
const os = require('node:os');
const path = require('node:path');
const test = require('node:test');
const worker = require('../../tools/isolated-worker.cjs');
const { executableRanges, buildMapFromSymbols, attributeNativeProfile } = require('../../tools/native/x86-profiler.cjs');

function policy(stagingRoot) {
    return {
        schema: 1, isolationAvailable: true, mechanism: 'bubblewrap', stagingRoot, ...worker.HARD_LIMITS,
        maxWallMs: 10000, maxCpuMs: 8000, maxOutputBytes: 65536,
        allowNetwork: false, passAmbientEnv: false,
    };
}

function syntheticElf() {
    const bytes = Buffer.alloc(512);
    Buffer.from('7f454c46020101', 'hex').copy(bytes);
    bytes.writeUInt16LE(2, 16);
    bytes.writeUInt16LE(62, 18);
    bytes.writeBigUInt64LE(64n, 32);
    bytes.writeUInt16LE(56, 54);
    bytes.writeUInt16LE(1, 56);
    bytes.writeUInt32LE(1, 64);
    bytes.writeUInt32LE(5, 68);
    bytes.writeBigUInt64LE(120n, 72);
    bytes.writeBigUInt64LE(4000n, 80);
    bytes.writeBigUInt64LE(100n, 96);
    bytes.writeBigUInt64LE(120n, 104);
    return bytes;
}

test('build map rejects dynamic ELF, out-of-segment symbols and overlaps', () => {
    const elf = syntheticElf();
    const symbols = { fixture_hot_start: 4020, fixture_hot_end: 4050, fixture_cold_start: 4050, fixture_cold_end: 4060 };
    assert.deepEqual(executableRanges(elf), [[4000, 4100]]);
    assert.deepEqual(buildMapFromSymbols(elf, symbols).ranges, [[4020, 4050, 3], [4050, 4060, 5]]);
    assert.throws(() => buildMapFromSymbols(elf, { ...symbols, fixture_cold_end: 4110 }), /invalid-profile-symbol-range/);
    assert.throws(() => buildMapFromSymbols(elf, { ...symbols, fixture_hot_end: 4051 }), /overlapping-profile-symbols/);
    elf.writeUInt16LE(3, 16);
    assert.deepEqual(executableRanges(elf), []);
});

test('profiling requires opt-in and blocks external staging', async () => {
    const stagingRoot = fs.mkdtempSync(path.join(os.tmpdir(), 'assemblock-profiler-denials-'));
    try {
        const denied = await worker.captureNativeProfile({}, policy(stagingRoot));
        assert.equal(denied.diagnostics[0].code, 'native-profile-opt-in-required');
        const request = {
            schema: 1, jobId: 'native-profile-denial', profileId: 'x86_64-profile-capture',
            input: '', stdin: '', timeoutMs: 100, maxOutputBytes: 100,
        };
        const injected = await worker.runNativeStage(request, policy(stagingRoot), { program: Buffer.alloc(8) });
        assert.equal(injected.diagnostics[0].code, 'fixed-native-adapter-required');
        const submitted = await worker.submit(request, { ...policy(stagingRoot), allowedProfiles: [request.profileId] });
        assert.equal(submitted.diagnostics[0].code, 'native-stage-required');
        assert.deepEqual(fs.readdirSync(stagingRoot), []);
    } finally {
        fs.rmSync(stagingRoot, { recursive: true, force: true });
    }
});

test('perf ring reader rejects truncation, lost samples and producer overflow', () => {
    const script = [
        'import importlib.util, mmap, struct, sys',
        'spec = importlib.util.spec_from_file_location("collector", sys.argv[1])',
        'collector = importlib.util.module_from_spec(spec)',
        'spec.loader.exec_module(collector)',
        'size = mmap.PAGESIZE * collector.PAGE_COUNT',
        'ring = bytearray(mmap.PAGESIZE + size)',
        'def record(head, kind, length):',
        '    struct.pack_into("<QQQQ", ring, 1024, head, 0, mmap.PAGESIZE, size)',
        '    struct.pack_into("<IHHQ", ring, mmap.PAGESIZE, kind, 0, length, 1234)',
        'record(16, 9, 16)',
        'assert collector.read_samples(ring) == [1234]',
        'for head, kind, length, expected in [(7, 9, 16, "invalid-profile-record"),',
        '    (16, 2, 16, "lost-profile-samples"), (16, 5, 16, "profile-event-throttled"),',
        '    (16, 9, 8, "invalid-profile-sample"), (size + 1, 9, 16, "profile-ring-overflow")]:',
        '    record(head, kind, length)',
        '    try:',
        '        collector.read_samples(ring)',
        '    except ValueError as fault:',
        '        assert str(fault) == expected, str(fault)',
        '    else:',
        '        raise AssertionError("invalid ring accepted")',
    ].join('\n');
    const collector = path.resolve(__dirname, '../../tools/native/x86-profiler.py');
    const result = spawnSync('/usr/bin/python3', ['-I', '-B', '-c', script, collector], { encoding: 'utf8', timeout: 3000 });
    assert.equal(result.status, 0, result.stderr || result.error?.message);
});

test('isolated hardware samples drive Briev attribution and separate timing measurements', async () => {
    const compiler = process.env.BRIEVC;
    assert(compiler, 'BRIEVC must point to the tool used for the build');
    const stagingRoot = fs.mkdtempSync(path.join(os.tmpdir(), 'assemblock-profiler-test-'));
    try {
        const captured = await worker.captureNativeProfile({ optIn: true }, policy(stagingRoot));
        assert.equal(captured.status, 'captured', captured.reason ?? JSON.stringify(captured.diagnostics));
        const report = attributeNativeProfile(captured, compiler);
        assert.equal(report.status, 'verified', report.reason ?? JSON.stringify(report.diagnostics));
        const { capture, buildMap, summary, provenance } = report;
        const { nodes, ranges, identity } = buildMap;
        const { samples, durations } = capture;
        assert.deepEqual(capture.identity, buildMap.identity);
        assert.equal(identity.locationKind, 'native-pc');
        assert.equal(identity.artifactDigest, provenance.capture.inputs.program);
        assert.match(identity.inputDigest, /^[a-f0-9]{64}$/);
        const canonical = JSON.stringify([
            nodes.map(({ label, parent, level, instructionIds }) => [label, parent, level, instructionIds]),
            ranges.map(({ start, end, scope }) => [start, end, scope]),
        ]);
        assert.equal(identity.mapDigest, createHash('sha256').update(canonical).digest('hex'));
        const counts = [0, 0];
        let unknown = 0;
        for (const sample of samples) {
            const index = ranges.findIndex(range => sample.location >= range.start && sample.location < range.end);
            if (index < 0) unknown += 1;
            else counts[index] += 1;
        }
        assert(counts[0] >= 100 && counts[0] > 5 * counts[1] && counts[1] > 0);
        assert.equal(summary.unknownSamples, unknown);
        assert.equal(summary.totalWeight, samples.length);
        for (const [index, count] of counts.entries()) {
            const leaf = ranges[index].scope;
            assert.deepEqual(summary.costs[leaf], { inclusive: count, exclusive: count });
            assert.deepEqual(summary.costs[nodes[leaf].parent], { inclusive: count, exclusive: 0 });
        }
        const ordered = [...durations].sort((a, b) => a - b);
        assert.deepEqual(summary.timing, {
            warmup: 2, repetitions: 7, medianLower: ordered[3], medianUpper: ordered[3], p95: ordered[6],
        });
        assert.equal(report.measurement.clock, 'CLOCK_MONOTONIC_RAW ns');
        assert.equal(report.measurement.lost, 0);
        assert(provenance.link.cleanup.stagingRemoved && provenance.capture.cleanup.processesStopped);
        assert.deepEqual(fs.readdirSync(stagingRoot), []);
    } finally {
        fs.rmSync(stagingRoot, { recursive: true, force: true });
    }
});
