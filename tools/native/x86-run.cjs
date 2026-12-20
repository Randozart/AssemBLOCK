'use strict';

const { createHash, randomUUID } = require('node:crypto');
const fs = require('node:fs');
const os = require('node:os');
const path = require('node:path');

const PROFILE_ID = 'linux-x86-64-sysv';
const FIXTURE_ID = 'sum-u64';
const STAGES = Object.freeze(['brievc', 'gcc', 'objdump', 'run'].map(stage => 'x86_64-' + stage));
const VARIANTS = Object.freeze(['portable', 'add', 'lea']);
const VECTORS = Object.freeze([
    [0n, 0n],
    [6n, 6n],
    [-1n, 1n],
    [0x7fffffffffffffffn, 1n],
    [0x8000000000000000n, -1n],
    [-1n, -1n],
    [0x100000000n, 0x100000000n],
    [0x0123456789abcdefn, 0xfedcba9876543210n],
]);
const EXPECTED = VECTORS.map(([left, right]) => BigInt.asUintN(64, left + right).toString());

function readSumArtifact() {
    return Object.fromEntries(VARIANTS.map(variant =>
        [variant, fs.readFileSync(path.join(__dirname, `x86-sum-${variant}.bad`), 'utf8')]));
}

function digest(bytes) {
    return createHash('sha256').update(bytes).digest('hex');
}

function toolDigest(filename) {
    try {
        fs.accessSync(filename, fs.constants.X_OK);
        return digest(fs.readFileSync(filename));
    } catch {
        return null;
    }
}

function hostCapabilities() {
    const hardware = { platform: process.platform, architecture: process.arch, model: '', microcode: '', flags: [] };
    if (hardware.platform !== 'linux' || hardware.architecture !== 'x64') return hardware;
    try {
        const info = fs.readFileSync('/proc/cpuinfo', 'utf8');
        const flags = Array.from(info.matchAll(/^flags\s*:[ \t]*(.+)$/gm),
            match => new Set(match[1].trim().split(/\s+/)));
        hardware.flags = flags.length ? [...flags[0]].filter(flag => flags.every(set => set.has(flag))).sort() : [];
        hardware.model = /^model name\s*:[ \t]*(.+)$/m.exec(info)?.[1]?.trim() ?? '';
        hardware.microcode = /^microcode\s*:[ \t]*(.+)$/m.exec(info)?.[1]?.trim() ?? '';
    } catch {
        // A missing feature report cannot authorize host execution.
    }
    return hardware;
}

function refusal(code, subject) {
    return { status: 'denied', diagnostics: [{ code, subject }] };
}

function preflight(profile, fixture, hardware) {
    if (profile?.id !== PROFILE_ID) return refusal('unknown-native-profile', 'profile.id');
    if (profile.optIn !== true) return refusal('native-opt-in-required', 'profile.optIn');
    if (fixture?.id !== FIXTURE_ID) return refusal('unknown-native-fixture', 'fixture.id');
    if (fixture.flagsLive !== false) return refusal('live-flags-incompatible', 'fixture.flagsLive');
    if (hardware.platform !== 'linux' || hardware.architecture !== 'x64') {
        return refusal('unsupported-native-host', 'hardware');
    }
    if (typeof profile.compiler !== 'string' || !path.isAbsolute(profile.compiler)) {
        return refusal('invalid-native-compiler', 'profile.compiler');
    }
    const required = profile.requiredFeatures ?? [];
    if (!Array.isArray(required) || required.length > 32
        || required.some(flag => typeof flag !== 'string' || !/^[a-z0-9_]{1,32}$/.test(flag))) {
        return refusal('invalid-native-features', 'profile.requiredFeatures');
    }
    const missing = ['lm', ...required].find(flag => !hardware.flags.includes(flag));
    return missing ? refusal('missing-native-feature', missing) : null;
}

function shipmentInstruction(disassembly) {
    const body = /<shipment>:\n((?:[^\n]*\n)*?)(?=\n|$)/.exec(disassembly)?.[1] ?? '';
    const instructions = body.trim().split('\n').map(line => line.split('\t').at(-1).replace(/\s+/g, ''));
    if (instructions.length !== 4
        || instructions[0] !== 'mov%rdi,%rax'
        || instructions[1] !== 'mov%rsi,%rcx'
        || instructions[3] !== 'ret') return null;
    if (instructions[2] === 'add%rcx,%rax') return 'add';
    if (instructions[2] === 'lea(%rax,%rcx,1),%rax') return 'lea';
    return null;
}

function staticX86Executable(program) {
    // ELF64 little-endian ET_EXEC / EM_X86_64, with no dynamic segment or interpreter.
    if (program.length < 64 || program.subarray(0, 7).toString('hex') !== '7f454c46020101'
        || program.readUInt16LE(16) !== 2 || program.readUInt16LE(18) !== 62) return false;
    const offset = program.readBigUInt64LE(32);
    const entrySize = program.readUInt16LE(54);
    const count = program.readUInt16LE(56);
    if (offset < 64n || entrySize !== 56 || count === 0 || offset + BigInt(entrySize * count) > program.length) {
        return false;
    }
    let hasLoad = false;
    for (let index = 0; index < count; index += 1) {
        const type = program.readUInt32LE(Number(offset) + index * entrySize);
        if (type === 2 || type === 3) return false;
        if (type === 1) hasLoad = true;
    }
    return hasLoad;
}

async function stage(context, profile, inputs = {}, input = '') {
    const { policy, compiler, adapter } = context;
    const tool = profile === 'x86_64-brievc' ? compiler : adapter.toolPath(profile);
    const stagedExecutable = profile === 'x86_64-run';
    const before = stagedExecutable ? digest(inputs.program) : toolDigest(tool);
    const request = {
        schema: 1, jobId: randomUUID(), profileId: profile, input, stdin: '',
        timeoutMs: policy.maxWallMs, maxOutputBytes: policy.maxOutputBytes,
    };
    const outcome = await adapter.runStage(request, policy, inputs, compiler);
    if (!outcome.ok) return { evidence: { status: 'denied', profile, diagnostics: outcome.diagnostics } };
    const result = outcome.result;
    const clean = result.cleanup.stagingRemoved && result.cleanup.processesStopped;
    const stable = stagedExecutable || (before && toolDigest(tool) === before);
    const evidence = {
        status: !clean ? 'cleanup-failed' : !stable ? 'tool-changed' : result.status,
        profile, tool: outcome.tool, args: outcome.args, toolDigest: before,
        inputs: Object.fromEntries(Object.entries(inputs).map(([name, bytes]) => [name, digest(bytes)])),
        sourceDigest: input ? digest(input) : null,
        artifactDigest: result.artifact ? digest(result.artifact) : null,
        exitCode: result.exitCode, stderr: result.stderr, cleanup: result.cleanup,
    };
    return { evidence, result: evidence.status === 'completed' ? result : null };
}

async function runVariant(context, variant, source) {
    const stages = {};
    const observation = { variant, status: 'unverified', stages };
    async function record(name, inputs, input) {
        const outcome = await stage(context, 'x86_64-' + name, inputs, input);
        stages[name] = outcome.evidence;
        return outcome.result;
    }
    const compiled = await record('brievc', {}, source);
    if (!compiled) return observation;
    const linked = await record('gcc', { assembly: compiled.artifact, harness: context.harness });
    if (!linked) return observation;
    const program = linked.artifact;
    if (!staticX86Executable(program)) {
        stages.gcc.status = 'invalid-static-x86-elf';
        return observation;
    }
    const disassembled = await record('objdump', { program });
    if (!disassembled) return observation;
    observation.disassembly = disassembled.stdout;
    observation.instruction = shipmentInstruction(disassembled.stdout);
    if (!observation.instruction || (variant !== 'portable' && observation.instruction !== variant)) {
        stages.objdump.status = 'unexpected-shipment-disassembly';
        return observation;
    }
    const executed = await record('run', { program });
    if (!executed) return observation;
    if (executed.stdoutBytes.length !== EXPECTED.length * 8) {
        stages.run.status = 'invalid-observation-size';
        return observation;
    }
    observation.results = VECTORS.map((_, index) => String(executed.stdoutBytes.readBigUInt64LE(index * 8)));
    observation.stackRestored = true;
    observation.calleeSavedCanaries = true;
    observation.status = EXPECTED.every((value, index) => value === observation.results[index]) ? 'match' : 'mismatch';
    return observation;
}

async function runTrustedX86(artifact, profile, fixture, limits, adapter) {
    const hardware = hostCapabilities();
    const refusalResult = preflight(profile, fixture, hardware);
    if (refusalResult) return { ...refusalResult, hardware };
    const approved = readSumArtifact();
    if (!artifact || Object.keys(artifact).length !== VARIANTS.length
        || VARIANTS.some(variant => !Object.hasOwn(artifact, variant) || artifact[variant] !== approved[variant])) {
        return { ...refusal('untrusted-native-artifact', 'artifact'), hardware };
    }
    const policy = { ...limits, allowedProfiles: [...STAGES] };
    const errors = adapter.policyValidation(policy);
    if (errors.length) return { status: 'denied', diagnostics: errors, hardware };
    const context = {
        policy, compiler: profile.compiler, adapter,
        harness: fs.readFileSync(path.join(__dirname, 'x86-sum.s')),
    };
    const observations = [];
    for (const variant of VARIANTS) {
        observations.push(await runVariant(context, variant, approved[variant]));
    }
    const status = observations.some(result => result.status === 'unverified') ? 'unverified'
        : observations.every(result => result.status === 'match') ? 'match' : 'mismatch';
    return {
        profile: PROFILE_ID, fixture: { id: FIXTURE_ID, version: 1, flagsLive: false },
        hardware, status, vectors: VECTORS.map((pair, index) => ({ inputs: pair.map(String), expected: EXPECTED[index] })),
        observations,
    };
}

async function main(args) {
    if (args.length !== 2 || args[0] !== '--allow-local-x86-64' || !path.isAbsolute(args[1])) {
        throw new Error('Usage: node tools/native/x86-run.cjs --allow-local-x86-64 /absolute/path/to/brievc');
    }
    const worker = require('../isolated-worker.cjs');
    const stagingRoot = fs.mkdtempSync(path.join(os.tmpdir(), 'assemblock-x86-'));
    try {
        const report = await worker.runNative(readSumArtifact(),
            { id: PROFILE_ID, optIn: true, compiler: args[1] }, { id: FIXTURE_ID, flagsLive: false }, {
                schema: 1, isolationAvailable: true, mechanism: 'bubblewrap', stagingRoot, ...worker.HARD_LIMITS,
                maxWallMs: 10000, maxCpuMs: 8000, maxOutputBytes: 65536,
                allowNetwork: false, passAmbientEnv: false,
            });
        process.stdout.write(JSON.stringify(report, null, 2) + '\n');
        if (report.status !== 'match') process.exitCode = 1;
    } finally {
        fs.rmSync(stagingRoot, { recursive: true, force: true });
    }
}

module.exports = {
    FIXTURE_ID, PROFILE_ID, hostCapabilities, preflight, readSumArtifact, runTrustedX86, shipmentInstruction,
    staticX86Executable,
};

if (require.main === module) {
    main(process.argv.slice(2)).catch(error => {
        console.error(error.message);
        process.exitCode = 1;
    });
}
