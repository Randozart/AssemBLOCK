'use strict';

const { createHash, randomUUID } = require('node:crypto');
const fs = require('node:fs');
const os = require('node:os');
const path = require('node:path');
const worker = require('./isolated-worker.cjs');

const TARGETS = ['aarch64', 'riscv64'];
const FIXTURE_VERSION = 1;
const FIXTURES = Object.freeze({
    'signed-sexth': Object.freeze({ r0: '-32767', r1: '0' }),
    'add-alternative': Object.freeze({ r0: '12', r1: '0' }),
    'ticket-exact': Object.freeze({ r0: '0', r1: '42' }),
    'ticket-unaffordable': Object.freeze({ r0: '42', r1: '43' }),
});
const EFFECTS = ['r0', 'r1', 'stackRestored', 'calleeSavedCanaries'];
const SPAN_FIELDS = ['instructionId', 'callPath', 'start', 'end', 'target', 'kind'];

function digest(bytes) {
    return createHash('sha256').update(bytes).digest('hex');
}

function hasFields(value, fields) {
    return value !== null && typeof value === 'object'
        && Object.keys(value).length === fields.length
        && fields.every(field => Object.hasOwn(value, field));
}

function exportSnapshot(bundle) {
    if (!hasFields(bundle, ['schema', 'projectId', 'revision', 'source', 'spans'])
        || bundle.schema !== 1 || typeof bundle.projectId !== 'string'
        || bundle.projectId.length === 0 || bundle.projectId.length > 128
        || !Number.isSafeInteger(bundle.revision) || bundle.revision < 0
        || typeof bundle.source !== 'string' || !Array.isArray(bundle.spans)
        || bundle.spans.length > 32768) {
        throw new Error('invalid-native-export');
    }
    const source = Buffer.from(bundle.source);
    if (!source.length || source.length > worker.HARD_LIMITS.maxInputBytes
        || source.toString('utf8') !== bundle.source || bundle.source.includes('\0')) {
        throw new Error('invalid-source-bytes');
    }
    const spans = bundle.spans.map(span => {
        if (!hasFields(span, SPAN_FIELDS)
            || !Number.isSafeInteger(span.start) || !Number.isSafeInteger(span.end)
            || span.start < 0 || span.end <= span.start || span.end > source.length
            || [span.start, span.end].some(offset => (source[offset] & 0xC0) === 0x80)
            || SPAN_FIELDS.some(field => field !== 'start' && field !== 'end'
                && (typeof span[field] !== 'string' || span[field].length > 4096))
            || !span.instructionId || !span.target || !span.kind) {
            throw new Error('invalid-source-map');
        }
        return Object.fromEntries(SPAN_FIELDS.map(field => [field, span[field]]));
    });
    return {
        schema: 1, projectId: bundle.projectId, revision: bundle.revision,
        source: bundle.source, sourceDigest: digest(source),
        map: {
            kind: 'portable-source-spans',
            digest: digest(JSON.stringify(spans)),
            spans,
            nativePcCoverage: 'unavailable',
        },
    };
}

function exportMatches(left, right) {
    return left.projectId === right.projectId && left.revision === right.revision
        && left.sourceDigest === right.sourceDigest && left.map.digest === right.map.digest;
}

function reportStatus(report, currentBundle, fixture) {
    let current;
    try {
        current = exportSnapshot(currentBundle);
    } catch {
        return 'unverified';
    }
    if (!exportMatches(report.export, current) || report.fixture.id !== fixture
        || report.fixture.version !== FIXTURE_VERSION) return 'stale';
    return report.status;
}

function observationTrace(stdout, complete) {
    if (!complete || stdout.length !== 32) {
        return { kind: 'harness-boundary', status: 'partial', events: [] };
    }
    const values = EFFECTS.map((_, index) => stdout.readBigInt64LE(index * 8));
    if (values.slice(2).some(value => value !== 0n && value !== 1n)) {
        return { kind: 'harness-boundary', status: 'invalid', events: [] };
    }
    return {
        kind: 'harness-boundary',
        status: 'complete',
        events: [
            { sequence: 0, point: 'entry', r0: '0', r1: '0' },
            {
                sequence: 1, point: 'return', r0: String(values[0]), r1: String(values[1]),
                stackRestored: values[2] === 1n, calleeSavedCanaries: values[3] === 1n,
            },
        ],
    };
}

function compareEffects(trace, expected) {
    if (trace.status !== 'complete') return { status: 'unverified', effects: [] };
    const observed = trace.events[1];
    const effects = EFFECTS.map(effect => ({
        effect, expected: expected[effect], observed: observed[effect],
        matches: observed[effect] === expected[effect],
    }));
    return { status: effects.every(effect => effect.matches) ? 'match' : 'mismatch', effects };
}

function policyFor(stagingRoot) {
    return {
        schema: 1, isolationAvailable: true, mechanism: 'bubblewrap',
        allowedProfiles: worker.trustedProfiles().map(profile => profile.id),
        stagingRoot, ...worker.HARD_LIMITS,
        maxWallMs: 10000, maxCpuMs: 8000, maxOutputBytes: 262144,
        allowNetwork: false, passAmbientEnv: false,
    };
}

function executableIdentity(filename) {
    try {
        fs.accessSync(filename, fs.constants.X_OK);
        return digest(fs.readFileSync(filename));
    } catch {
        return null;
    }
}

function stageProvenance(outcome, profile, inputs, toolDigest) {
    if (!outcome.ok) return { status: 'denied', profile, diagnostics: outcome.diagnostics };
    const { result, tool, args } = outcome;
    const clean = result.cleanup.stagingRemoved && result.cleanup.processesStopped;
    return {
        status: clean ? result.status : 'cleanup-failed',
        profile, tool, args, toolDigest, inputs,
        exitCode: result.exitCode,
        stdout: profile.startsWith('qemu-')
            ? { encoding: 'base64', data: result.stdoutBytes.toString('base64') }
            : result.stdout,
        stderr: result.stderr,
        truncated: result.outputTruncated,
        cleanup: { stagingRemoved: result.cleanup.stagingRemoved, processesStopped: result.cleanup.processesStopped },
        artifactDigest: result.artifact ? digest(result.artifact) : null,
    };
}

async function nativeStages(context, target) {
    const { snapshot, compiler, policy, expected } = context;
    const stages = {};
    const run = { target, status: 'unverified', stages };
    const harness = fs.readFileSync(path.join(__dirname, 'native', target + '.s'));
    async function stage(name, profile, inputs = {}) {
        const toolPath = name === 'compile' ? compiler : worker.nativeToolPath(profile);
        const toolDigest = executableIdentity(toolPath);
        const request = {
            schema: 1, jobId: randomUUID(), profileId: profile,
            input: name === 'compile' ? snapshot.source : '', stdin: '',
            timeoutMs: policy.maxWallMs, maxOutputBytes: policy.maxOutputBytes,
        };
        const outcome = await worker.runNativeStage(request, policy, inputs, compiler);
        const inputDigests = Object.fromEntries(Object.entries(inputs).map(([name, bytes]) => [name, digest(bytes)]));
        if (name === 'compile') inputDigests.source = snapshot.sourceDigest;
        const provenance = stageProvenance(outcome, profile, inputDigests, toolDigest);
        stages[name] = provenance;
        if (provenance.status === 'completed' && (!toolDigest || executableIdentity(toolPath) !== toolDigest)) {
            provenance.status = 'tool-changed';
        }
        return provenance.status === 'completed' ? outcome.result : null;
    }

    const compiled = await stage('compile', target + '-brievc');
    if (!compiled) return run;
    run.assembly = compiled.artifact.toString('utf8');
    const linked = await stage('link', target + '-gcc', { assembly: compiled.artifact, harness });
    if (!linked) return run;
    run.artifacts = {
        elf: { encoding: 'base64', data: linked.artifact.toString('base64') },
    };
    const program = linked.artifact;
    const disassembled = await stage('disassembly', target + '-objdump', { program });
    if (!disassembled) return run;
    if (!/<shipment>:/m.test(disassembled.stdout)) {
        stages.disassembly.status = 'missing-entry-symbol';
        return run;
    }
    const executed = await stage('execution', 'qemu-' + target, { program });
    run.trace = observationTrace(executed?.stdoutBytes ?? Buffer.alloc(0), Boolean(executed));
    run.observables = compareEffects(run.trace, expected);
    run.status = run.observables.status;
    return run;
}

// `currentExport` is a local callback returning the latest export snapshot.
// A stale or incomplete result keeps its evidence but cannot claim success.
async function buildAndRun(job, fixture) {
    if (!Object.hasOwn(FIXTURES, fixture)) throw new Error('unknown-native-fixture');
    if (typeof job.currentExport !== 'function') throw new Error('missing-current-export');
    const snapshot = exportSnapshot(job.export);
    const compiler = path.resolve(job.compiler);
    const expected = { ...FIXTURES[fixture], stackRestored: true, calleeSavedCanaries: true };
    const root = fs.mkdtempSync(path.join(os.tmpdir(), 'assemblock-sys002-'));
    const context = { snapshot, compiler, policy: policyFor(root), expected };
    const targets = [];
    try {
        for (const target of TARGETS) targets.push(await nativeStages(context, target));
    } finally {
        fs.rmSync(root, { recursive: true, force: true });
    }
    const report = {
        export: snapshot, fixture: { id: fixture, version: FIXTURE_VERSION, expected }, targets,
        status: targets.every(run => run.status === 'match') ? 'match'
            : targets.some(run => run.status === 'unverified') ? 'unverified' : 'mismatch',
    };
    let current;
    try {
        current = await job.currentExport();
    } catch {
        // A removed or unreadable export cannot confirm current identity.
    }
    report.status = reportStatus(report, current, fixture);
    return report;
}

function readBundle(filename) {
    if (fs.statSync(filename).size > 8 * 1024 * 1024) throw new Error('export-bundle-too-large');
    return JSON.parse(fs.readFileSync(filename, 'utf8'));
}

async function main(args) {
    const [filename, fixture] = args;
    if (args.length !== 2 || !process.env.BRIEVC) {
        throw new Error('Usage: BRIEVC=/path/to/brievc node tools/native-compare.cjs shipment.native.json <fixture>');
    }
    const report = await buildAndRun({
        export: readBundle(filename), compiler: process.env.BRIEVC,
        currentExport: () => readBundle(filename),
    }, fixture);
    process.stdout.write(JSON.stringify(report, null, 2) + '\n');
    if (report.status !== 'match') process.exitCode = 1;
}

if (require.main === module) {
    main(process.argv.slice(2)).catch(error => {
        console.error(error.message);
        process.exitCode = 1;
    });
}

module.exports = { buildAndRun, observationTrace, compareEffects, reportStatus };
