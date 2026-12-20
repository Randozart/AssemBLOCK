'use strict';

const assert = require('node:assert/strict');
const { spawnSync } = require('node:child_process');
const { createHash } = require('node:crypto');
const fs = require('node:fs');
const os = require('node:os');
const path = require('node:path');
const test = require('node:test');
const { checkIsolationAvailable } = require('../../tools/isolated-worker.cjs');
const { hostCapabilities, staticX86Executable } = require('../../tools/native/x86-run.cjs');

const SOURCE = path.join(__dirname, 'x86-blitter.c');
const CAPTURE_BYTES = 524288;
const GCC_ARGS = ['-std=c17', '-O3', '-march=x86-64', '-msse2', '-Wall', '-Wextra', '-Werror', '-pedantic', '-static'];
const RECORDING = [
    [-4, -5, 0, 0, 129, 73], [12, 8, 17, 7, 85, 23], [123, 32, 0, 0, 129, 73],
    [4, 69, 1, 0, 93, 73], [1, 7, -4, -1, 19, 20], [129, 0, 0, 0, 129, 73],
];

function fixedProcess(stage, writable, command) {
    const result = spawnSync('/usr/bin/prlimit', [
        '--cpu=5', '--as=1073741824', '--fsize=2097152', '--nofile=64', '--',
        '/usr/bin/bwrap', '--unshare-all', '--die-with-parent', '--new-session',
        '--ro-bind', '/usr', '/usr', '--symlink', 'usr/bin', '/bin', '--symlink', 'usr/lib', '/lib',
        '--symlink', 'usr/lib', '/lib64', '--proc', '/proc', '--dev', '/dev',
        writable ? '--bind' : '--ro-bind', stage, '/work', '--chdir', '/work', '--tmpfs', '/tmp',
        '--clearenv', '--setenv', 'PATH', '/usr/bin:/bin', '--setenv', 'LANG', 'C.UTF-8', ...command,
    ], { env: { PATH: '/usr/bin:/bin' }, timeout: 10000, maxBuffer: CAPTURE_BYTES, killSignal: 'SIGKILL' });
    assert.ifError(result.error);
    assert.equal(result.status, 0, `${command[0]} failed (${result.signal ?? result.status}) ${result.stderr}`);
    return result.stdout;
}

function sha256(bytes) {
    return createHash('sha256').update(bytes).digest('hex');
}

function replayOracle() {
    const frame = Buffer.alloc(136 * 73 * 4);
    for (let index = 0; index < 136 * 73; index += 1) frame.writeUInt32LE((0xF2345678 ^ index) >>> 0, index * 4);
    return RECORDING.map(([x, y, clipX, clipY, clipWidth, clipHeight]) => {
        for (let row = 0; row < 37; row += 1) {
            for (let col = 0; col < 95; col += 1) {
                const targetX = x + col;
                const targetY = y + row;
                const index = row * 95 + col;
                if (targetX < 0 || targetX >= 129 || targetY < 0 || targetY >= 73 || index % 7 >= 4) continue;
                if (targetX < clipX || targetX >= clipX + clipWidth || targetY < clipY || targetY >= clipY + clipHeight) {
                    continue;
                }
                const color = (0xff000000 | ((Math.imul(index, 1664525) + 1013904223) & 0xffffff)) >>> 0;
                frame.writeUInt32LE(color, (targetY * 136 + targetX) * 4);
            }
        }
        return Buffer.from(frame);
    });
}

function acceptCheckpoints(output) {
    const checkpoints = [];
    let offset = 0;
    for (const [index, expected] of replayOracle().entries()) {
        const label = Buffer.from(`checkpoint ${index} `);
        assert(output.subarray(offset, offset + label.length).equals(label), `Missing checkpoint ${index}`);
        offset += label.length;
        const next = offset + expected.length;
        const actual = output.subarray(offset, next);
        assert(actual.equals(expected), `Independent replay differs at checkpoint ${index}`);
        checkpoints.push(sha256(actual));
        offset = next;
    }
    return { checkpoints, samples: output.subarray(offset).toString('ascii').trim().split('\n') };
}

function summaries(lines) {
    assert.equal(lines.length, 21);
    const columns = [[], [], []];
    for (const [index, line] of lines.entries()) {
        const cells = /^sample ([0-9]+) ([1-9][0-9]*) ([1-9][0-9]*) ([1-9][0-9]*)$/u.exec(line);
        assert(cells && Number(cells[1]) === index, 'Malformed timed observation');
        for (const [variant, column] of columns.entries()) {
            const nanoseconds = Number(cells[variant + 2]);
            assert(Number.isSafeInteger(nanoseconds) && nanoseconds > 0);
            column.push(nanoseconds);
        }
    }
    return ['scalar', 'sse2Interleaved', 'sse2Planar'].map((name, index) => {
        const samples = columns[index];
        const sorted = [...samples].sort((a, b) => a - b);
        return { name, median: sorted[10], p95: sorted[19], samples };
    });
}

test('isolated x86 SSE2 sprite runs match every scalar replay checkpoint before timing', async t => {
    const hardware = hostCapabilities();
    if (hardware.platform !== 'linux' || hardware.architecture !== 'x64' || !hardware.flags.includes('sse2')) {
        t.skip('Linux x86-64 SSE2 host unavailable');
        return;
    }
    if (!fs.existsSync('/usr/bin/gcc') || !fs.existsSync('/usr/bin/objdump') || !(await checkIsolationAvailable())) {
        t.skip('GNU tools or Bubblewrap isolation unavailable');
        return;
    }
    const stage = fs.mkdtempSync(path.join(os.tmpdir(), 'assemblock-sse2-'));
    t.after(() => fs.rmSync(stage, { recursive: true, force: true }));
    const source = fs.readFileSync(SOURCE);
    const tool = sha256(fs.readFileSync('/usr/bin/gcc'));
    fs.writeFileSync(path.join(stage, 'sprite.c'), source, { mode: 0o400 });
    fixedProcess(stage, true, ['/usr/bin/gcc', ...GCC_ARGS, 'sprite.c', '-o', 'sprite']);
    assert.equal(sha256(fs.readFileSync('/usr/bin/gcc')), tool, 'Compiler changed during the fixture');
    const artifact = fs.readFileSync(path.join(stage, 'sprite'));
    assert(staticX86Executable(artifact), 'Expected a static x86-64 ELF');
    const disassembly = fixedProcess(stage, false, ['/usr/bin/objdump', '-d', '--disassemble=blit_sse2', 'sprite']);
    assert.match(disassembly.toString('ascii'), /\bpsrad\b/u);
    assert.match(disassembly.toString('ascii'), /\bpandn\b/u);
    const run = acceptCheckpoints(fixedProcess(stage, false, ['/work/sprite']));
    const variants = summaries(run.samples);
    const [reference, interleaved, planar] = variants;
    const eligible = [interleaved, planar]
        .filter(variant => variant.median < reference.median && variant.p95 <= reference.p95)
        .sort((a, b) => a.median - b.median);
    t.diagnostic(JSON.stringify({
        machine: hardware.model, microcode: hardware.microcode, source: sha256(source),
        artifact: sha256(artifact), tool, input: sha256(JSON.stringify(RECORDING)),
        clock: 'CLOCK_MONOTONIC', warmup: 5, repetitions: 21, replaysPerSample: 100,
        checkpointHashes: run.checkpoints, variants, observedChoice: eligible[0]?.name ?? 'scalar',
    }));
});
