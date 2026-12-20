'use strict';

const { spawnSync } = require('node:child_process');
const { createHash, randomUUID } = require('node:crypto');
const fs = require('node:fs');
const os = require('node:os');
const path = require('node:path');
const { hostCapabilities, staticX86Executable } = require('./x86-run.cjs');

const LINK = 'x86_64-profile-link';
const CAPTURE = 'x86_64-profile-capture';
const CLOCK = 'CLOCK_MONOTONIC_RAW ns';
const WORKLOAD = Object.freeze({ seed: 0, multiplier: 5, increment: 1, hotIterations: 60000000, coldIterations: 5000000 });
const SOURCE = path.join(__dirname, 'x86-profiler.s');
const COLLECTOR = path.join(__dirname, 'x86-profiler.py');
const ATTRIBUTE = path.join(__dirname, 'profile-attribute.bv');
const ATTRIBUTION_CORE = path.join(__dirname, '../../src/profiler.bv');

function digest(bytes) {
    return createHash('sha256').update(bytes).digest('hex');
}

function toolDigest(filename) {
    try {
        return digest(fs.readFileSync(filename));
    } catch {
        return null;
    }
}

function refusal(code, hardware) {
    return { status: 'denied', diagnostics: [{ code }], hardware };
}

function executableRanges(elf) {
    if (!staticX86Executable(elf)) return [];
    const table = Number(elf.readBigUInt64LE(32));
    const count = elf.readUInt16LE(56);
    const ranges = [];
    for (let index = 0; index < count; index += 1) {
        const header = table + 56 * index;
        if (elf.readUInt32LE(header) !== 1 || (elf.readUInt32LE(header + 4) & 1) === 0) continue;
        const offset = elf.readBigUInt64LE(header + 8);
        const start = elf.readBigUInt64LE(header + 16);
        const fileSize = elf.readBigUInt64LE(header + 32);
        const memorySize = elf.readBigUInt64LE(header + 40);
        if (fileSize === 0n || fileSize > memorySize || offset + fileSize > elf.length
            || start + fileSize > BigInt(Number.MAX_SAFE_INTEGER)) return [];
        ranges.push([Number(start), Number(start + fileSize)]);
    }
    return ranges;
}

function buildMapFromSymbols(elf, symbols) {
    if (!symbols || Object.keys(symbols).length !== 4) throw new Error('invalid-profile-symbols');
    const executable = executableRanges(elf);
    const nodes = [
        ['Frame', -1, 0, []],
        ['Arithmetic workload', 0, 1, []],
        ['Hot loop', 1, 2, []],
        ['Hot recurrence', 2, 3, ['hot.multiply', 'hot.add', 'hot.decrement', 'hot.branch']],
        ['Cold loop', 1, 2, []],
        ['Cold recurrence', 4, 3, ['cold.multiply', 'cold.add', 'cold.decrement', 'cold.branch']],
    ];
    const ranges = ['hot', 'cold'].map((routine, index) => {
        const start = symbols['fixture_' + routine + '_start'];
        const end = symbols['fixture_' + routine + '_end'];
        if (!Number.isSafeInteger(start) || !Number.isSafeInteger(end) || start >= end
            || !executable.some(([low, high]) => start >= low && end <= high)) {
            throw new Error('invalid-profile-symbol-range');
        }
        return [start, end, index === 0 ? 3 : 5];
    });
    if (ranges[0][1] > ranges[1][0]) throw new Error('overlapping-profile-symbols');
    return { nodes, ranges };
}

async function fixedStage(adapter, profileId, policy, inputs) {
    const tool = adapter.toolPath(profileId);
    const before = toolDigest(tool);
    const outcome = await adapter.runStage({
        schema: 1, jobId: randomUUID(), profileId, input: '', stdin: '',
        timeoutMs: policy.maxWallMs, maxOutputBytes: policy.maxOutputBytes,
    }, policy, inputs);
    if (!outcome.ok) return { status: 'denied', diagnostics: outcome.diagnostics };
    const result = outcome.result;
    const provenance = {
        profileId, tool: outcome.tool, args: outcome.args, toolDigest: before,
        inputs: Object.fromEntries(Object.entries(inputs).map(([name, value]) => [name, digest(value)])),
        status: result.status, exitCode: result.exitCode, cleanup: result.cleanup,
    };
    if (!result.cleanup.stagingRemoved || !result.cleanup.processesStopped) {
        return { status: 'unverified', reason: 'cleanup-failed', provenance };
    }
    if (!before || before !== toolDigest(tool)) {
        return { status: 'unverified', reason: 'tool-changed', provenance };
    }
    if (result.status !== 'completed') {
        return { status: 'unverified', reason: result.stderr.trim().slice(0, 256) || result.status, provenance };
    }
    return { status: 'completed', result, provenance };
}

function measurementInvalid(warmup, durations, period) {
    return warmup !== 2 || period !== 200000 || durations.length !== 7
        || durations.some(value => !Number.isInteger(value) || value <= 0 || value > 2000000000);
}

function fixedReport(stdout, elf, hardware) {
    const observed = JSON.parse(stdout);
    const { artifactDigest, symbols, locations, warmup, durations, period } = observed;
    if (artifactDigest !== digest(elf) || !Array.isArray(locations) || !Array.isArray(durations)
        || locations.length < 1 || locations.length > 4096 || measurementInvalid(warmup, durations, period)
        || locations.some(value => !Number.isSafeInteger(value) || value < 0)) {
        throw new Error('invalid-native-capture');
    }
    const { nodes, ranges } = buildMapFromSymbols(elf, symbols);
    const machine = [hardware.platform, hardware.architecture, hardware.model, hardware.microcode].join(' ');
    const identity = {
        revision: 1, artifactDigest, mapDigest: digest(JSON.stringify([nodes, ranges])),
        inputDigest: digest(JSON.stringify(WORKLOAD)),
        machine, clock: CLOCK, target: 'x86_64', locationKind: 'native-pc',
    };
    return {
        capture: { identity, samples: locations.map(location => ({ location, weight: 1 })), warmup, durations },
        buildMap: {
            identity,
            nodes: nodes.map(([label, parent, level, instructionIds]) => ({ label, parent, level, instructionIds })),
            ranges: ranges.map(([start, end, scope]) => ({ start, end, scope })),
        },
        measurement: { method: 'perf_event_open retired instructions', period, clock: CLOCK, lost: 0 },
    };
}

function attributionInput(report) {
    const { capture, buildMap } = report;
    const nodes = buildMap.nodes.map(({ label, parent, level, instructionIds }) => [label, parent, level, instructionIds]);
    const ranges = buildMap.ranges.map(({ start, end, scope }) => [start, end, scope]);
    return JSON.stringify([
        capture.samples.map(sample => sample.location), capture.warmup, capture.durations,
        Object.values(capture.identity), Object.values(buildMap.identity), nodes, ranges,
    ]);
}

function attributeThroughBriev(compiler, transfer) {
    const temporary = fs.mkdtempSync(path.join(os.tmpdir(), 'assemblock-attribution-'));
    try {
        const build = spawnSync(compiler, ['build', ATTRIBUTE, '--out', temporary], { encoding: 'utf8', timeout: 30000 });
        if (build.status !== 0) throw new Error('briev-attribution-build: ' + (build.stderr || build.error?.message));
        const input = path.join(temporary, 'capture.json');
        fs.writeFileSync(input, transfer, { mode: 0o600 });
        const run = spawnSync(path.join(temporary, 'profile-attribute'), [input], { encoding: 'utf8', timeout: 3000 });
        if (run.status !== 0) throw new Error('briev-attribution-run: ' + (run.stderr || run.error?.message));
        const [header, ...rows] = run.stdout.trim().split('\n');
        if (!/^ok(?: \d+){9}$/.test(header) || rows.length !== 6 || rows.some(row => !/^\d+ \d+$/.test(row))) {
            throw new Error('briev-attribution-response: ' + header);
        }
        const [samples, unknownSamples, totalWeight, unknownWeight, warmup, repetitions, medianLower, medianUpper, p95]
            = header.split(' ').slice(1).map(Number);
        const costs = rows.map(row => {
            const [inclusive, exclusive] = row.split(' ').map(Number);
            return { inclusive, exclusive };
        });
        return {
            samples, unknownSamples, totalWeight, unknownWeight,
            timing: { warmup, repetitions, medianLower, medianUpper, p95 },
            costs,
        };
    } finally {
        fs.rmSync(temporary, { recursive: true, force: true });
    }
}

async function captureTrustedProfile(profile, limits, adapter) {
    const hardware = hostCapabilities();
    if (profile?.optIn !== true) return refusal('native-profile-opt-in-required', hardware);
    if (hardware.platform !== 'linux' || hardware.architecture !== 'x64' || !hardware.flags.includes('lm')) {
        return refusal('unsupported-native-profile-host', hardware);
    }
    const policy = { ...limits, allowedProfiles: [LINK, CAPTURE] };
    const errors = adapter.policyValidation(policy);
    if (errors.length) return { status: 'denied', diagnostics: errors, hardware };
    const provenance = { tools: { nm: toolDigest('/usr/bin/nm') } };
    const linked = await fixedStage(adapter, LINK, policy, { assembly: fs.readFileSync(SOURCE) });
    provenance.link = linked.provenance;
    if (linked.status !== 'completed') return { ...linked, hardware, provenance };
    const program = linked.result.artifact;
    if (!executableRanges(program).length) return { status: 'unverified', reason: 'invalid-static-x86-elf', hardware };
    const captured = await fixedStage(adapter, CAPTURE, policy, { program, collector: fs.readFileSync(COLLECTOR) });
    provenance.capture = captured.provenance;
    if (captured.status !== 'completed') return { ...captured, hardware, provenance };
    try {
        const report = fixedReport(captured.result.stdout, program, hardware);
        if (!provenance.tools.nm || provenance.tools.nm !== toolDigest('/usr/bin/nm')) {
            throw new Error('profile-tool-changed');
        }
        return { status: 'captured', hardware, ...report, provenance };
    } catch (error) {
        return { status: 'unverified', reason: error.message, hardware, provenance };
    }
}

// Local operator invokes the trusted Briev compiler on repository source.
// The sampler itself cannot ask the isolated worker to execute host tooling.
function attributeNativeProfile(report, compiler) {
    if (report.status !== 'captured') return report;
    if (typeof compiler !== 'string' || !path.isAbsolute(compiler)) {
        return { ...report, status: 'denied', diagnostics: [{ code: 'invalid-attribution-compiler' }] };
    }
    const attribution = { compiler: toolDigest(compiler), adapter: toolDigest(ATTRIBUTE), core: toolDigest(ATTRIBUTION_CORE) };
    try {
        const summary = attributeThroughBriev(compiler, attributionInput(report));
        if (!attribution.compiler || attribution.compiler !== toolDigest(compiler)
            || attribution.adapter !== toolDigest(ATTRIBUTE) || attribution.core !== toolDigest(ATTRIBUTION_CORE)) {
            throw new Error('profile-attribution-tool-changed');
        }
        const hot = summary.costs[2].inclusive;
        const cold = summary.costs[4].inclusive;
        if (hot < 100 || cold === 0 || hot <= 5 * cold) throw new Error('profile-did-not-identify-hot-routine');
        return { ...report, status: 'verified', summary, provenance: { ...report.provenance, attribution } };
    } catch (error) {
        return { ...report, status: 'unverified', reason: error.message };
    }
}

async function main(args) {
    const compiler = process.env.BRIEVC;
    if (args.length !== 1 || args[0] !== '--allow-local-x86-64' || !compiler) {
        throw new Error('Usage: BRIEVC=/absolute/path/to/brievc node tools/native/x86-profiler.cjs --allow-local-x86-64');
    }
    const worker = require('../isolated-worker.cjs');
    const stagingRoot = fs.mkdtempSync(path.join(os.tmpdir(), 'assemblock-profile-'));
    try {
        const captured = await worker.captureNativeProfile({ optIn: true }, {
            schema: 1, isolationAvailable: true, mechanism: 'bubblewrap', stagingRoot, ...worker.HARD_LIMITS,
            maxWallMs: 10000, maxCpuMs: 8000, maxOutputBytes: 65536,
            allowNetwork: false, passAmbientEnv: false,
        });
        const report = attributeNativeProfile(captured, compiler);
        process.stdout.write(JSON.stringify(report, null, 2) + '\n');
        if (report.status !== 'verified') process.exitCode = 1;
    } finally {
        fs.rmSync(stagingRoot, { recursive: true, force: true });
    }
}

module.exports = { captureTrustedProfile, attributeNativeProfile, executableRanges, buildMapFromSymbols };

if (require.main === module) {
    main(process.argv.slice(2)).catch(error => {
        console.error(error.message);
        process.exitCode = 1;
    });
}
