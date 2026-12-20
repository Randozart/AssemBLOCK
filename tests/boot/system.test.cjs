'use strict';

// Only checked-in board fixtures can reach the system emulator.
const assert = require('node:assert/strict');
const { spawn, spawnSync } = require('node:child_process');
const { createHash } = require('node:crypto');
const fs = require('node:fs');
const net = require('node:net');
const { setTimeout: delay } = require('node:timers/promises');
const os = require('node:os');
const path = require('node:path');
const test = require('node:test');
const { checkIsolationAvailable } = require('../../tools/isolated-worker.cjs');

const ROOT = path.resolve(__dirname, '../..');
const BRIEVC = process.env.BRIEVC || path.resolve(ROOT, '../briev-lang/target/release/brievc');
const QEMU = '/usr/bin/qemu-system-riscv64';
const TEST_TOOLS = ['as', 'ld', 'objcopy'].map(name => `/usr/bin/riscv64-linux-gnu-${name}`);
const ISA_ENV = { PATH: '/usr/bin:/bin', LANG: 'C.UTF-8' };
const BOOT_OUTPUT_LIMIT = 65536;
// QEMU RAMFB allocates a 128 MiB guest RAM backing file.
const RAMFB_FILE_LIMIT = 134217728;
const PPM_HEADER = Buffer.from('P6\n16 16\n255\n');
const PPM_SIZE = PPM_HEADER.length + 16 * 16 * 3;
const BOOT_TIMEOUT_MS = 5000;

function runChecked(file, args, options = {}) {
    const result = spawnSync(file, args, {
        cwd: ROOT,
        encoding: 'utf8',
        timeout: 15000,
        killSignal: 'SIGKILL',
        maxBuffer: BOOT_OUTPUT_LIMIT,
        ...options,
    });
    assert.ifError(result.error);
    assert.equal(result.signal, null, `${file} was terminated`);
    return result;
}

function expectSuccess(file, args, options) {
    const result = runChecked(file, args, options);
    assert.equal(result.status, 0, `${file} failed (${result.status})\n${result.stderr}`);
    return result;
}

function testStage(t) {
    const stage = fs.mkdtempSync(path.join(os.tmpdir(), 'assemblock-boot-'));
    t.after(() => fs.rmSync(stage, { recursive: true, force: true }));
    return stage;
}

function assembleFixture(stage, name, script, arch, assemblerFlags = []) {
    const [assembler, linker, objcopy] = TEST_TOOLS;
    const object = path.join(stage, `${name}.o`);
    const elf = path.join(stage, `${name}.elf`);
    const raw = path.join(stage, `${name}.bin`);
    expectSuccess(assembler, [`-march=${arch}`, '-mabi=lp64', ...assemblerFlags,
        '-o', object, path.join(__dirname, `${name}.s`)]);
    expectSuccess(linker, ['-m', 'elf64lriscv', '-T', path.join(__dirname, script), '-o', elf, object]);
    expectSuccess(objcopy, ['-O', 'binary', elf, raw]);
    return fs.readFileSync(raw);
}

function buildBrievImage(stage, name = 'serial-image') {
    expectSuccess(BRIEVC, ['build', path.join(__dirname, `${name}.bv`), '--out', stage], { timeout: 30000 });
    const hex = expectSuccess(path.join(stage, name), []).stdout.trim();
    assert.match(hex, /^(?:[\da-fA-F]{2})+$/u);
    return Buffer.from(hex, 'hex');
}

function systemCommand(stage, image, { packageBytes, pixels, display = false } = {}) {
    const imageStage = fs.mkdtempSync(path.join(stage, 'image-'));
    fs.writeFileSync(path.join(imageStage, 'boot.bin'), image, { mode: 0o400 });
    const traceStage = fs.mkdtempSync(path.join(stage, 'trace-'));
    const devices = [];
    if (packageBytes) {
        fs.writeFileSync(path.join(imageStage, 'stage-two.pkg'), packageBytes, { mode: 0o400 });
        devices.push('-device', 'loader,file=/work/stage-two.pkg,addr=0x80004000,force-raw=on');
    }
    if (pixels) {
        fs.writeFileSync(path.join(imageStage, 'pixels.bin'), pixels, { mode: 0o400 });
        devices.push('-device', 'loader,file=/work/pixels.bin,addr=0x8000c000,force-raw=on');
    }
    const mode = display ? ['-qmp', 'unix:/trace/qmp.sock,server=on,wait=off']
        : ['-d', 'exec,nochain', '-D', '/trace/pcs'];
    const args = [
        '--cpu=3', '--as=1073741824', `--fsize=${display === 'ramfb' ? RAMFB_FILE_LIMIT : BOOT_OUTPUT_LIMIT}`, '--nofile=64', '--',
        '/usr/bin/bwrap', '--unshare-all', '--die-with-parent', '--new-session',
        '--ro-bind', '/usr', '/usr', '--symlink', 'usr/bin', '/bin',
        '--symlink', 'usr/lib', '/lib', '--symlink', 'usr/lib', '/lib64',
        '--proc', '/proc', '--dev', '/dev', '--ro-bind', imageStage, '/work', '--chdir', '/work',
        '--bind', traceStage, '/trace', '--clearenv',
        '--setenv', 'PATH', ISA_ENV.PATH, '--setenv', 'LANG', ISA_ENV.LANG,
        QEMU, '-no-user-config', '-nodefaults', '-machine', 'virt',
        '-accel', 'tcg,tb-size=16,thread=single', '-cpu', 'rv64', '-smp', '1', '-m', '128M',
        '-display', 'none', '-monitor', 'none', '-serial', 'stdio', '-net', 'none',
        ...mode, '-bios', '/work/boot.bin', ...devices, ...(display === 'ramfb' ? ['-device', 'ramfb'] : []),
    ];
    return { traceStage, args };
}

function runSystemFixture(stage, image, packageBytes) {
    const { traceStage, args } = systemCommand(stage, image, { packageBytes });
    const result = runChecked('/usr/bin/prlimit', args, {
        env: ISA_ENV, timeout: BOOT_TIMEOUT_MS, stdio: ['ignore', 'pipe', 'pipe'],
    });
    const trace = fs.readFileSync(path.join(traceStage, 'pcs'), 'utf8');
    const pcs = [...trace.matchAll(/^Trace [0-9]+: 0x[\da-f]+ \[[\da-f]+\/([\da-f]+)\//gimu)]
        .map(block => Number.parseInt(block[1], 16));
    return { status: result.status, serial: result.stdout, pcs };
}

async function systemReady(t) {
    if (!fs.existsSync(QEMU)) {
        t.skip('QEMU RV64 system emulator unavailable');
        return false;
    }
    if (!(await checkIsolationAvailable({ bwrapPath: '/usr/bin/bwrap', prlimitPath: '/usr/bin/prlimit' }))) {
        t.skip('Bubblewrap isolation unavailable');
        return false;
    }
    return true;
}

function payloadPackage(payload) {
    const header = Buffer.alloc(12);
    header.write('ATB2', 'ascii');
    header.writeUInt32LE(payload.length, 4);
    header.writeUInt32LE(payload.reduce((sum, byte) => sum + byte, 0), 8);
    return Buffer.concat([header, payload]);
}

function expectFirmwareEntry(pcs) {
    assert.equal(pcs[0], 0x1000, 'First executed guest block');
    assert(pcs.includes(0x80000000), 'QEMU must reach the raw firmware entry');
}

test('Briev packs the same raw ROM-dispatched image as GNU as, ld and objcopy', t => {
    const missing = TEST_TOOLS.filter(tool => !fs.existsSync(tool));
    if (missing.length) {
        t.skip(`GNU RV64 oracle unavailable: ${missing.join(', ')}`);
        return;
    }
    const stage = testStage(t);
    assert.deepEqual(buildBrievImage(stage), assembleFixture(stage, 'serial', 'serial.ld', 'rv64i'));
});

test('isolated RV64 virt starts at mask ROM, enters the Briev image and writes UART', async t => {
    if (!(await systemReady(t))) return;
    const stage = testStage(t);
    const result = runSystemFixture(stage, buildBrievImage(stage));
    assert.equal(result.status, 0);
    expectFirmwareEntry(result.pcs);
    assert.equal(result.serial, 'B\n');
});

test('isolated bootloader verifies, copies and enters a separately built payload', async t => {
    if (!(await systemReady(t))) return;
    const missing = TEST_TOOLS.filter(tool => !fs.existsSync(tool));
    if (missing.length) {
        t.skip(`GNU RV64 tools unavailable: ${missing.join(', ')}`);
        return;
    }
    const stage = testStage(t);
    const firmware = assembleFixture(stage, 'stage-one', 'serial.ld', 'rv64i_zifencei');
    const first = assembleFixture(stage, 'stage-two', 'stage-two.ld', 'rv64i', ['--defsym', 'MARKER=65']);
    const second = assembleFixture(stage, 'stage-two', 'stage-two.ld', 'rv64i', ['--defsym', 'MARKER=66']);
    const corrupt = payloadPackage(first);
    corrupt[12] ^= 1;
    for (const [payload, marker] of [[payloadPackage(first), 'A'], [payloadPackage(second), 'B']]) {
        const result = runSystemFixture(stage, firmware, payload);
        expectFirmwareEntry(result.pcs);
        assert.equal(result.status, 0);
        assert.equal(result.serial, `1${marker}\n`);
        assert(result.pcs.includes(0x80008000), 'Second-stage entry was executed');
        assert(!result.pcs.includes(0x80004000), 'Staging address was never executed');
    }
    for (const payload of [null, corrupt]) {
        const result = runSystemFixture(stage, firmware, payload);
        expectFirmwareEntry(result.pcs);
        assert.equal(result.status, 1);
        assert.equal(result.serial, '1!\n');
        assert(!result.pcs.includes(0x80008000), 'Rejected payload was never entered');
    }
});

function openDisplayFixture(stage, firmware, options) {
    const { traceStage, args } = systemCommand(stage, firmware, options);
    const child = spawn('/usr/bin/prlimit', args, { env: ISA_ENV, stdio: ['ignore', 'pipe', 'pipe'], detached: true });
    const runtime = {
        child, traceStage, serial: '', stderr: '', outputBytes: 0, exited: false, error: null,
        deadline: Date.now() + BOOT_TIMEOUT_MS,
    };
    runtime.closed = new Promise(resolve => child.once('close', resolve));
    function append(stream, chunk) {
        runtime.outputBytes += chunk.length;
        if (runtime.outputBytes > BOOT_OUTPUT_LIMIT) {
            runtime.error = new Error('Display fixture output limit exceeded');
            child.kill('SIGKILL');
            return;
        }
        runtime[stream] += chunk.toString('utf8');
    }
    child.stdout.on('data', chunk => append('serial', chunk));
    child.stderr.on('data', chunk => append('stderr', chunk));
    child.once('error', error => { runtime.error = error; });
    child.once('exit', () => { runtime.exited = true; });
    return runtime;
}

async function waitForDisplay(runtime, condition) {
    while (Date.now() < runtime.deadline) {
        assert.ifError(runtime.error);
        const exit = runtime.child.signalCode ?? runtime.child.exitCode;
        assert(!runtime.exited, `QEMU display exited with ${exit}. UART: ${JSON.stringify(runtime.serial)} ${runtime.stderr}`);
        if (condition()) return;
        await delay(10);
    }
    assert.fail(`QEMU display did not respond. UART: ${JSON.stringify(runtime.serial)} ${runtime.stderr}`);
}

function monitorDisplay(socketPath) {
    const socket = net.createConnection(socketPath);
    let input = '';
    let messages = [];
    let received = 0;
    let error = null;
    socket.on('error', failure => { error = failure; });
    socket.setEncoding('utf8');
    socket.on('data', chunk => {
        input += chunk;
        received += Buffer.byteLength(chunk);
        if (received > BOOT_OUTPUT_LIMIT) {
            socket.destroy(new Error('QMP response limit exceeded'));
            return;
        }
        const lines = input.split('\n');
        input = lines.pop();
        try {
            for (const line of lines) messages.push(JSON.parse(line));
        } catch (failure) {
            socket.destroy(failure);
        }
    });
    function find(predicate) {
        assert.ifError(error);
        const value = messages.find(predicate);
        if (value) messages = messages.filter(message => message !== value);
        return value;
    }
    return { socket, find };
}

async function qmp(runtime, monitor, execute, args = {}) {
    monitor.socket.write(`${JSON.stringify({ execute, arguments: args, id: execute })}\n`);
    let response;
    await waitForDisplay(runtime, () => { response = monitor.find(value => value.id === execute); return response; });
    assert.equal(response.error, undefined, JSON.stringify(response));
}

async function captureDisplay(stage, firmware, options, marker) {
    const runtime = openDisplayFixture(stage, firmware, options);
    let monitor;
    try {
        await waitForDisplay(runtime, () => runtime.serial.endsWith('\n'));
        assert.equal(runtime.serial, marker);
        if (marker === '1!\n') return null;
        monitor = monitorDisplay(path.join(runtime.traceStage, 'qmp.sock'));
        await waitForDisplay(runtime, () => monitor.find(value => value.QMP));
        await qmp(runtime, monitor, 'qmp_capabilities');
        await qmp(runtime, monitor, 'screendump', { filename: '/trace/frame.ppm' });
        const framePath = path.join(runtime.traceStage, 'frame.ppm');
        assert.equal(fs.statSync(framePath).size, PPM_SIZE, 'Expected a bounded 16 × 16 PPM');
        return fs.readFileSync(framePath);
    } finally {
        monitor?.socket.destroy();
        if (!runtime.exited && runtime.child.pid) {
            try { process.kill(-runtime.child.pid, 'SIGKILL'); } catch (error) {
                if (error.code !== 'ESRCH') throw error;
            }
        }
        await runtime.closed;
    }
}

test('isolated RV64 virt boots rendered pixels to RAMFB and counts three timer intervals', async t => {
    if (!(await systemReady(t))) return;
    const missing = TEST_TOOLS.filter(tool => !fs.existsSync(tool));
    if (missing.length) {
        t.skip(`GNU RV64 tools unavailable: ${missing.join(', ')}`);
        return;
    }
    const stage = testStage(t);
    const firmware = assembleFixture(stage, 'stage-one', 'serial.ld', 'rv64i_zifencei',
        ['--defsym', 'PAYLOAD_LIMIT=2048']);
    const payload = assembleFixture(stage, 'display', 'stage-two.ld', 'rv64i');
    const packageBytes = payloadPackage(payload);
    const pixels = buildBrievImage(stage, 'display-image');
    assert.equal(pixels.length, 1024);
    const frame = await captureDisplay(stage, firmware, { packageBytes, pixels, display: 'ramfb' }, '13\n');
    const expected = [];
    for (let offset = 0; offset < pixels.length; offset += 4) {
        expected.push(pixels[offset], pixels[offset + 1], pixels[offset + 2]);
    }
    assert(frame.subarray(0, PPM_HEADER.length).equals(PPM_HEADER), 'Expected a 16 × 16 PPM');
    const rgb = frame.subarray(PPM_HEADER.length);
    assert(rgb.equals(Buffer.from(expected)), 'RAMFB pixels differ from the Briev image');
    const hash = createHash('sha256').update(rgb).digest('hex');
    assert.equal(hash, 'af342bf4e39ed46d12233202c927ed0d7ba0fb47a8ee5caa2fc152da7479c895');
    await captureDisplay(stage, firmware, { packageBytes, pixels, display: 'unsupported' }, '1!\n');
});
