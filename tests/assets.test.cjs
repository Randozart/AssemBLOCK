'use strict';

const assert = require('node:assert/strict');
const { createHash } = require('node:crypto');
const fs = require('node:fs');
const os = require('node:os');
const path = require('node:path');
const { spawn } = require('node:child_process');
const test = require('node:test');

const root = path.resolve(__dirname, '..');
const fixtureSource = 'tests/assets-native.bv';
const fixtures = [
    {
        kind: 'rgba', assetPath: 'sprites/sign.rgba',
        bytes: Buffer.from([0, 10, 128, 255, 254, 192, 32, 0]),
        decoded: '2 1 2 0 10 128 255 254 192 32 0',
    },
    {
        kind: 'pcm', assetPath: 'samples/arrival.pcm',
        bytes: Buffer.from([0, 128, 255, 255, 0, 0, 52, 18, 255, 127]),
        decoded: '16000 5 -32768 -1 0 4660 32767',
    },
];

function run(program, args, { cwd, input, timeout }) {
    return new Promise((resolve, reject) => {
        const child = spawn(program, args, { cwd, timeout });
        let output = '';
        let diagnostic = '';
        child.stdout.setEncoding('utf8').on('data', chunk => { output += chunk; });
        child.stderr.setEncoding('utf8').on('data', chunk => { diagnostic += chunk; });
        child.stdin.on('error', reject);
        child.on('error', reject);
        child.on('close', (status, signal) => {
            if (status === 0) {
                resolve(output);
                return;
            }
            reject(new Error(`${program} exited ${status ?? signal}\n${output}${diagnostic}`));
        });
        child.stdin.end(input);
    });
}

async function compileFixture(sourceRoot, output) {
    assert(process.env.BRIEVC, 'BRIEVC must point to the tool used for the build');
    const args = ['build', path.join(sourceRoot, fixtureSource), '--out', output];
    await run(process.env.BRIEVC, args, { cwd: sourceRoot, timeout: 30000 });
    return path.join(output, 'assets-native');
}

function inspect(program, fixture, bytes, cwd) {
    return run(program, [fixture.kind, fixture.assetPath], { cwd, input: bytes, timeout: 3000 });
}

test('native imports rebuild from a clean copy with matching digests and decoded media', async t => {
    const temporary = fs.mkdtempSync(path.join(os.tmpdir(), 'assemblock-asset-test-'));
    t.after(() => fs.rmSync(temporary, { recursive: true, force: true }));
    const copy = path.join(temporary, 'clean-copy');
    for (const dir of ['src', 'lib']) {
        fs.cpSync(path.join(root, dir), path.join(copy, dir), { recursive: true });
    }
    fs.mkdirSync(path.join(copy, 'tests'));
    fs.copyFileSync(path.join(root, fixtureSource), path.join(copy, fixtureSource));
    const original = await compileFixture(root, path.join(temporary, 'first-build'));
    const rebuilt = await compileFixture(copy, path.join(temporary, 'second-build'));
    for (const fixture of fixtures) {
        const digest = createHash('sha256').update(fixture.bytes).digest('hex');
        const expected = `${fixture.assetPath} ${digest} ${fixture.bytes.length}\n${fixture.decoded}\n`;
        assert.equal(await inspect(original, fixture, fixture.bytes, root), expected);
        const file = path.join(copy, fixture.assetPath);
        fs.mkdirSync(path.dirname(file), { recursive: true });
        fs.writeFileSync(file, fixture.bytes);
        assert.equal(await inspect(rebuilt, fixture, fs.readFileSync(file), copy), expected);
    }
    const [sprite, sample] = fixtures;
    assert.equal(await inspect(rebuilt, sprite, sprite.bytes.subarray(0, -1), copy), 'asset-byte-count\n');
    assert.equal(await inspect(rebuilt, sample, Buffer.concat([sample.bytes, Buffer.from([0])]), copy), 'asset-byte-count\n');
    for (const assetPath of ['../sign.rgba', 'https://example.test/sign.rgba', '/tmp/sign.rgba']) {
        assert.equal(await inspect(rebuilt, { ...sprite, assetPath }, sprite.bytes, copy), 'invalid-asset-path\n');
    }
});
