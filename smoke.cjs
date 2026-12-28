// External browser and toolchain test only. The shipped document comes from RBV.
const { chromium } = require('playwright');
const assert = require('node:assert/strict');
const { execFileSync, spawnSync } = require('node:child_process');
const { writeFileSync, readFileSync } = require('node:fs');
const { resolve } = require('node:path');
const { pathToFileURL } = require('node:url');

const LEGACY_ROOT = resolve('tests/legacy');
const LEGACY_MANIFEST = JSON.parse(readFileSync(resolve(LEGACY_ROOT, 'manifest.json'), 'utf8'));
const PAGE_URL = pathToFileURL(resolve('build/index.html')).href + '?legacy-test';

async function reloadPage(page) {
    await page.reload({ waitUntil: 'domcontentloaded', timeout: 15000 });
    await page.locator('#drop').waitFor({ timeout: 15000 });
}

// SAVE-002 browser checks share localStorage by origin. Most legacy cases are
// independent fresh sessions, so clear storage and reload before each one.
async function freshPage(page) {
    await page.goto(PAGE_URL, { waitUntil: 'domcontentloaded', timeout: 15000 });
    await page.evaluate(() => localStorage.clear());
    await reloadPage(page);
}

// UI-001: rows are virtualized and stable IDs live in a hidden .rowId span.
const rowAt = (page, n) => page.locator('.row:visible').nth(n - 1);
const pieceAt = (page, n) => rowAt(page, n).locator('.piece');
const armAt = (page, n) => rowAt(page, n).locator('.armOverride');
const rvAt = (page, n) => rowAt(page, n).locator('.rvOverride');
const ensureLibraryOpen = async page => {
    const summary = page.getByText('Block library', { exact: true });
    if (!(await summary.evaluate(el => el.parentElement.open))) await summary.click();
};

// Compare all 64 bits before reducing the outcome to a Linux exit code.
function checkTarget(source, arch, expected) {
    const harness = arch === 'aarch64'
        ? `mov x0, #0
mov x1, #0
bl shipment
ldr x2, =${expected}
cmp x0, x2
cset x0, ne
mov x8, #93
svc #0`
        : `li a0, 0
li a1, 0
call shipment
li a2, ${expected}
xor a0, a0, a2
snez a0, a0
li a7, 93
ecall`;
    const prefix = arch + '-linux-gnu-';
    const options = { cwd: 'build', stdio: 'pipe', timeout: 10000 };
    writeFileSync('build/' + arch + '.bad', source + '\n');
    execFileSync(process.env.BRIEVC, ['bad', arch + '.bad', '--target', arch], options);
    const abi = arch === 'riscv64' ? ['-mabi=lp64'] : [];
    execFileSync(prefix + 'as', [...abi, '-o', 'entry.o'], {
        ...options, input: '.global _start\n_start:\n' + harness + '\n'
    });
    execFileSync(prefix + 'ld', ['entry.o', arch + '.o', '-o', arch + '-test'], options);
    const run = spawnSync('qemu-' + arch, ['./' + arch + '-test'], options);
    assert.equal(run.status, 0, String(run.error || run.stderr));
}

// ABI-001: compile the emitted portable source with real nested calls and
// check result, restored stack pointer and callee-saved register survival.
const ABI_NESTED_SOURCE = `section .text
global shipment
shipment:
    sub sp, sp, 16
    targ {
        default => nop
        aarch64 => str x30, [sp]
        riscv64 => sd ra, 0(sp)
    }
    mov r0, 2
    mov r1, 3
    call assemblock_abi_5
    targ {
        default => nop
        aarch64 => ldr x30, [sp]
        riscv64 => ld ra, 0(sp)
    }
    add sp, sp, 16
    ret

assemblock_abi_5:
    sub sp, sp, 16
    targ {
        default => nop
        aarch64 => str x30, [sp]
        riscv64 => sd ra, 0(sp)
    }
    add r0, r0, r1
    call assemblock_abi_7
    add r0, r0, r1
    targ {
        default => nop
        aarch64 => ldr x30, [sp]
        riscv64 => ld ra, 0(sp)
    }
    add sp, sp, 16
    ret

assemblock_abi_7:
    sub sp, sp, 16
    targ {
        default => nop
        aarch64 => str x30, [sp]
        riscv64 => sd ra, 0(sp)
    }
    add r0, r0, r0
    targ {
        default => nop
        aarch64 => ldr x30, [sp]
        riscv64 => ld ra, 0(sp)
    }
    add sp, sp, 16
    ret`;

function checkAbiTarget(source, arch, expected) {
    const harness = arch === 'aarch64'
        ? `mov x19, #0x1234
mov x20, #0x2345
mov x21, sp
mov x0, #2
mov x1, #3
bl shipment
mov x2, #${expected}
cmp x0, x2
b.ne abi_fail
cmp sp, x21
b.ne abi_fail
mov x2, #0x1234
cmp x19, x2
b.ne abi_fail
mov x2, #0x2345
cmp x20, x2
b.ne abi_fail
mov x0, #0
b abi_exit
abi_fail:
mov x0, #1
abi_exit:
mov x8, #93
svc #0`
        : `li s1, 0x1234
li s2, 0x2345
mv s3, sp
li a0, 2
li a1, 3
call shipment
li t0, ${expected}
bne a0, t0, abi_fail
bne sp, s3, abi_fail
li t0, 0x1234
bne s1, t0, abi_fail
li t0, 0x2345
bne s2, t0, abi_fail
li a0, 0
j abi_exit
abi_fail:
li a0, 1
abi_exit:
li a7, 93
ecall`;
    const prefix = arch + '-linux-gnu-';
    const options = { cwd: 'build', stdio: 'pipe', timeout: 10000 };
    writeFileSync('build/' + arch + '.bad', source + '\n');
    execFileSync(process.env.BRIEVC, ['bad', arch + '.bad', '--target', arch], options);
    const generated = readFileSync('build/' + arch + '.s', 'utf8');
    if (arch === 'aarch64') {
        assert.match(generated, /bl assemblock_abi_5/);
        assert.match(generated, /sub sp, sp, #16/);
        assert.match(generated, /str x30, \[sp\]/);
        assert.match(generated, /ldr x30, \[sp\]/);
    } else {
        assert.match(generated, /call assemblock_abi_5/);
        assert.match(generated, /addi sp, sp, -16/);
        assert.match(generated, /sd ra, 0\(sp\)/);
        assert.match(generated, /ld ra, 0\(sp\)/);
    }
    const abi = arch === 'riscv64' ? ['-mabi=lp64'] : [];
    execFileSync(prefix + 'as', [...abi, '-o', 'abi-entry.o'], {
        ...options, input: '.global _start\n_start:\n' + harness + '\n'
    });
    execFileSync(prefix + 'ld', ['abi-entry.o', arch + '.o', '-o', arch + '-abi-test'], options);
    const run = spawnSync('qemu-' + arch, ['./' + arch + '-abi-test'], options);
    assert.equal(run.status, 0, String(run.error || run.stderr));
}

function verifyAbiTargets() {
    for (const arch of ['aarch64', 'riscv64']) {
        checkAbiTarget(ABI_NESTED_SOURCE, arch, 13);
    }
    console.log('Passed ABI-001 nested call, stack restoration and preserved-register checks on AArch64 and RV64');
}

// SRC-001: the five-instruction golden program must match the real AArch64
// and RV64 compiler outputs, not only the preview catalogue.
const BOOTH_TARGET_SOURCE = `section .text
global shipment
shipment:
    jlt r0, r1, refuse
    sub r0, r0, r1
    mov r2, 1
    jmp done
refuse:
    mov r2, 0
done:
    ret`;

function prepareTargetObject(source, arch, stem) {
    const options = { cwd: 'build', stdio: 'pipe', timeout: 10000 };
    writeFileSync('build/' + stem + '.bad', source + '\n');
    execFileSync(process.env.BRIEVC, ['bad', stem + '.bad', '--target', arch], options);
    return stem + '.o';
}

function boothTargetHarness(arch, wallet, price, expectedR0, expectedR1) {
    if (arch === 'aarch64') {
        return `ldr x0, =${wallet}
ldr x1, =${price}
bl shipment
ldr x2, =${expectedR0}
cmp x0, x2
b.ne booth_fail
ldr x2, =${expectedR1}
cmp x1, x2
b.ne booth_fail
mov x0, #0
mov x8, #93
svc #0
booth_fail:
mov x0, #1
mov x8, #93
svc #0`;
    }
    return `li a0, ${wallet}
li a1, ${price}
call shipment
li a2, ${expectedR0}
bne a0, a2, booth_fail
li a2, ${expectedR1}
bne a1, a2, booth_fail
li a0, 0
li a7, 93
ecall
booth_fail:
li a0, 1
li a7, 93
ecall`;
}

function runBoothTargetCase(arch, objectPath, wallet, price, expectedR0, expectedR1) {
    const prefix = arch + '-linux-gnu-';
    const options = { cwd: 'build', stdio: 'pipe', timeout: 10000 };
    const entry = arch + '-booth-entry';
    const test = arch + '-booth-test';
    writeFileSync('build/' + entry + '.s', '.global _start\n_start:\n'
        + boothTargetHarness(arch, wallet, price, expectedR0, expectedR1) + '\n');
    const abi = arch === 'riscv64' ? ['-mabi=lp64'] : [];
    execFileSync(prefix + 'as', [...abi, '-o', entry + '.o', entry + '.s'], options);
    execFileSync(prefix + 'ld', [entry + '.o', objectPath, '-o', test], options);
    const run = spawnSync('qemu-' + arch, ['./' + test], options);
    assert.equal(run.status, 0, `${arch} booth case ${wallet}/${price}: ${String(run.error || run.stderr)}`);
}

function verifyBoothTargets() {
    const cases = [
        ['exact', 7, 7, 0, 7],
        ['surplus', 9, 7, 2, 7],
        ['short', 5, 7, 5, 7],
        ['free ticket', 4, 0, 4, 0],
        ['empty wallet', 0, 5, 0, 5],
        ['large exact', 255, 255, 0, 255],
        ['signed below', -1, 1, -1, 1],
        ['signed above', 100, -1, 101, -1],
    ];
    for (const arch of ['aarch64', 'riscv64']) {
        const objectPath = prepareTargetObject(BOOTH_TARGET_SOURCE, arch, 'booth-' + arch);
        for (const [, wallet, price, expectedR0, expectedR1] of cases) {
            runBoothTargetCase(arch, objectPath, wallet, price, expectedR0, expectedR1);
        }
    }
    console.log('Passed booth boundary target runs on AArch64 and RV64');
}

function verifyTargetOverrideExercise() {
    const normal = `section .text
global shipment
shipment:
    mov r0, 3
    targ {
        default => add r0, r0, r0
        aarch64 => lsl x0, x0, #1
        riscv64 => slli a0, a0, 1
    }
    ret`;
    checkTarget(normal, 'aarch64', 6);
    checkTarget(normal, 'riscv64', 6);
    assert.match(readFileSync('build/aarch64.s', 'utf8'), /lsl x0, x0, #1/);
    assert.match(readFileSync('build/riscv64.s', 'utf8'), /slli a0, a0, 1/);

    const changed = `section .text
global shipment
shipment:
    mov r0, 3
    targ {
        default => add r0, r0, r0
        aarch64 => lsl x0, x0, #1
        riscv64 => addi a0, a0, 1
    }
    ret`;
    checkTarget(changed, 'aarch64', 6);
    checkTarget(changed, 'riscv64', 4);
    console.log('Passed targ override, portable fallback and changed-arm divergence on AArch64/RV64');
}

function verifyControlFlowTargets() {
    const source = 'section .text\nglobal shipment\nshipment:\n    mov r0, 3\n    mov r1, 1\nloop:\n    sub r0, r0, r1\n    jge r0, r1, loop\n    ret';
    checkTarget(source, 'aarch64', 0);
    checkTarget(source, 'riscv64', 0);
    console.log('Passed countdown control-flow target runs on AArch64 and RV64');
}

function verifyFiveInstructionTargets() {
    const source = 'section .text\nglobal shipment\nshipment:\n    mov r0, 6\n    add r0, r0, r0\n    mov r1, 9\n    sub r0, r0, r1\n    sexth r0, r0\n    ret';
    const expected = {
        aarch64: ['ldr x0, =6', 'add x0, x0, x0', 'ldr x1, =9', 'sub x0, x0, x1', 'sxth x0, w0', 'ret'],
        riscv64: ['li a0, 6', 'add a0, a0, a0', 'li a1, 9', 'sub a0, a0, a1', 'slli a0, a0, 48', 'srai a0, a0, 48', 'ret'],
    };
    for (const arch of ['aarch64', 'riscv64']) {
        checkTarget(source, arch, 3);
        const actual = readFileSync('build/' + arch + '.s', 'utf8').trim().split('shipment:\n')[1];
        assert.equal(actual, expected[arch].join('\n'));
    }
    console.log('Passed five-instruction AArch64/RV64 target checks');
}

function checkDirectTarget(source, arch, expected) {
    const harness = arch === 'aarch64'
        ? `mov x0, #0
mov x1, #0
bl shipment
ldr x2, =${expected}
cmp x0, x2
cset x0, ne
mov x8, #93
svc #0`
        : `li a0, 0
li a1, 0
call shipment
li a2, ${expected}
xor a0, a0, a2
snez a0, a0
li a7, 93
ecall`;
    const prefix = arch + '-linux-gnu-';
    const options = { cwd: 'build', stdio: 'pipe', timeout: 10000 };
    writeFileSync('build/' + arch + '-direct.s', source);
    writeFileSync('build/' + arch + '-direct-entry.s', '.global _start\n_start:\n' + harness + '\n');
    const abi = arch === 'riscv64' ? ['-mabi=lp64'] : [];
    execFileSync(prefix + 'as', [...abi, '-o', arch + '-direct.o', arch + '-direct.s'], options);
    execFileSync(prefix + 'as', [...abi, '-o', arch + '-direct-entry.o', arch + '-direct-entry.s'], options);
    execFileSync(prefix + 'ld', [arch + '-direct-entry.o', arch + '-direct.o', '-o', arch + '-direct-test'], options);
    const run = spawnSync('qemu-' + arch, ['./' + arch + '-direct-test'], options);
    assert.equal(run.status, 0, String(run.error || run.stderr));
}

function verifyArithmeticTargets() {
    const source = 'section .text\nglobal shipment\nshipment:\n    mov r0, 13\n    mov r1, 4\n    mod r2, r0, r1\n    mov r0, r2\n    mul r0, r0, r1\n    div r0, r0, r1\n    ret';
    const expectedArm = '.section .text\n.global shipment\nshipment:\n    ldr x0, =13\n    ldr x1, =4\n    sdiv x2, x0, x1\n    msub x2, x2, x1, x0\n    mov x0, x2\n    mul x0, x0, x1\n    sdiv x0, x0, x1\n    ret\n';
    const expectedRv = '.section .text\n.global shipment\nshipment:\n    li a0, 13\n    li a1, 4\n    rem a2, a0, a1\n    mv a0, a2\n    mul a0, a0, a1\n    div a0, a0, a1\n    ret\n';
    for (const arch of ['aarch64', 'riscv64']) {
        checkTarget(source, arch, 1);
        checkDirectTarget(arch === 'aarch64' ? expectedArm : expectedRv, arch, 1);
        const generated = readFileSync('build/' + arch + '.s', 'utf8');
        if (arch === 'aarch64') {
            assert.match(generated, /mul x0, x0, x1/);
            assert.match(generated, /sdiv x0, x0, x1/);
            assert.match(generated, /sdiv x[0-9]+, x0, x1[\s\S]*msub x2, x[0-9]+, x1, x0/);
        } else {
            assert.match(generated, /mul a0, a0, a1/);
            assert.match(generated, /div a0, a0, a1/);
            assert.match(generated, /rem a2, a0, a1/);
        }
    }
    console.log('Passed MUL, DIV and MOD target runs on AArch64 and RV64');
}

function verifyShiftTargets() {
    const source = 'section .text\nglobal shipment\nshipment:\n    mov r0, 6\n    mov r1, 1\n    shl r2, r0, r1\n    shr r0, r2, r1\n    and r0, r0, r2\n    xor r0, r0, r2\n    or r0, r0, r1\n    not r2, r0\n    ret';
    const expectedArm = '.section .text\n.global shipment\nshipment:\n    ldr x0, =6\n    ldr x1, =1\n    lsl x2, x0, x1\n    lsr x0, x2, x1\n    and x0, x0, x2\n    eor x0, x0, x2\n    orr x0, x0, x1\n    mvn x2, x0\n    ret\n';
    const expectedRv = '.section .text\n.global shipment\nshipment:\n    li a0, 6\n    li a1, 1\n    sll a2, a0, a1\n    srl a0, a2, a1\n    and a0, a0, a2\n    xor a0, a0, a2\n    or a0, a0, a1\n    xori a2, a0, -1\n    ret\n';
    for (const arch of ['aarch64', 'riscv64']) {
        checkTarget(source, arch, 9);
        checkDirectTarget(arch === 'aarch64' ? expectedArm : expectedRv, arch, 9);
        const generated = readFileSync('build/' + arch + '.s', 'utf8');
        if (arch === 'aarch64') {
            assert.match(generated, /lsl x2, x0, x1/);
            assert.match(generated, /lsr x0, x2, x1/);
            assert.match(generated, /mvn x2, x0/);
        } else {
            assert.match(generated, /sll a2, a0, a1/);
            assert.match(generated, /srl a0, a2, a1/);
            assert.match(generated, /xori a2, a0, -1/);
        }
    }
    console.log('Passed SHL, SHR, AND, OR, XOR and NOT target runs on AArch64 and RV64');
}

async function exercise(page) {
    const click = id => page.click('#' + id);
    const expectValue = async n => {
        await page.waitForFunction(x => document.querySelector('#value').textContent === String(x), n);
        assert.equal(await page.textContent('#bits'), n.toString(2).padStart(8, '0'));
        assert.equal(await page.locator("#bits .on").count(), n.toString(2).split("1").length - 1);
        assert.equal(await page.textContent('.read span'), '0x' + n.toString(16).toUpperCase().padStart(2, '0'));
    };
    await freshPage(page);
    await page.waitForFunction(
        () => document.querySelector('#value')?.textContent === '0',
        undefined,
        { timeout: 15000 }
    );
    await expectValue(0);
    await click('dev');
    await page.dragAndDrop('#mov', '#drop');
    await page.press('#add', 'Enter');
    await click('step');
    await expectValue(6);
    await click('step');
    await expectValue(12);
    assert.match(await page.innerText('.status'), /Executed 2 \/ 2/);
    assert.equal(await page.getAttribute('article.source', 'data-model-count'), '2');
    assert.equal(await page.getAttribute('article.source small', 'data-model-error'), '');
    const source = await page.textContent('#source');
    assert.equal(source, 'section .text\nglobal shipment\nshipment:\n    mov r0, 6\n    add r0, r0, r0\n    ret');
    await click('dev');
    await page.locator('#programPanel').waitFor();
    assert.equal(await page.getByRole('heading', { name: 'Register lab' }).count(), 0);
    assert.equal(await page.textContent('#source'), source);
    await click('undo');
    await expectValue(0);
    await click('run');
    await expectValue(6);
    await click('clear');
    await page.tap('#nine');
    for (let i = 0; i < 3; i++) await page.tap('#add');
    await click('run');
    await expectValue(72);
    await click('mov');
    await expectValue(0);
    assert.equal(await page.locator('.row:visible').count(), 5);
    await click('academy');
    await page.getByRole('heading', { name: 'Put 6 in r0' }).waitFor();
    await click('reset');
    await expectValue(0);
    await click('clear');
    await click('undo');
    assert.equal(await page.locator('.row:visible').count(), 5);
    await click('clear');
    await click('run');
    assert.equal(await page.locator('.row:visible').count(), 0);
    assert(await page.evaluate(() => document.documentElement.scrollWidth <= innerWidth));
    return source;
}

async function compareTracks(page, expected, profiles = ['aarch64', 'riscv64']) {
    await page.click('#run');
    await page.waitForFunction(x => document.querySelector('#value').textContent === String(x), expected);
    const source = await page.textContent('#source');
    for (const arch of profiles) {
        const selector = arch === 'aarch64' ? '.armOverride' : '.rvOverride';
        const lines = await page.locator('.row:visible ' + selector).allTextContents();
        checkTarget(source, arch, expected);
        const actual = readFileSync('build/' + arch + '.s', 'utf8').trim().split('shipment:\n')[1];
        assert.equal(lines.join('\n') + '\nret', actual);
    }
}

// Dispatches the reviewed legacy manifest's actions through the shipped UI.
function legacyLocator(page, id) {
    const block = /^block(\d+)$/.exec(id);
    if (block) return pieceAt(page, Number(block[1]));
    const arm = /^arm(\d+)$/.exec(id);
    if (arm) return armAt(page, Number(arm[1]));
    const rv = /^swap(\d+)$/.exec(id);
    if (rv) return rvAt(page, Number(rv[1]));
    return page.locator(id.startsWith('#') ? id : '#' + id);
}

async function dispatchLegacyAction(page, action) {
    const locator = legacyLocator(page, action.id || action.from);
    switch (action.op) {
        case 'click':
            await locator.click();
            return;
        case 'drag':
            await locator.dragTo(legacyLocator(page, action.to));
            return;
        case 'press':
            await locator.press(action.key);
            return;
        case 'fill':
            await locator.fill(String(action.value));
            return;
        case 'select':
            await locator.selectOption(String(action.value));
            return;
        case 'tap':
            await locator.tap();
            return;
        default:
            throw new Error('Unknown legacy action: ' + action.op);
    }
}

// legacyCase(actions, profiles) -> source bytes, visible track lines, return bits, visible PC.
function createLegacyCase(page) {
    return async function legacyCase(actions, profiles = []) {
        await freshPage(page);
        await page.waitForFunction(
            () => document.querySelector('#source')?.textContent.includes('shipment:'),
            undefined,
            { timeout: 15000 }
        );
        await page.click('#dev');
        for (const action of actions) await dispatchLegacyAction(page, action);

        const sourceBytes = Buffer.from(await page.textContent('#source'), 'utf8');
        const visibleRows = await page.locator('.row:visible').count();
        const tracks = {};
        for (const [profile, selector] of [['aarch64', '.armOverride'], ['riscv64', '.rvOverride']]) {
            const visibleLines = await page.locator('.row:visible ' + selector + ':visible').count();
            if (visibleRows > 0) {
                assert.equal(visibleLines > 0, profiles.includes(profile),
                    profile + ' track visibility must match the requested legacy profiles');
            }
        }
        for (const profile of profiles) {
            if (profile !== 'aarch64' && profile !== 'riscv64') {
                throw new Error('Unsupported legacy profile: ' + profile);
            }
            const selector = profile === 'aarch64' ? '.armOverride' : '.rvOverride';
            tracks[profile] = await page.locator('.row:visible ' + selector + ':visible').allTextContents();
        }
        const status = await page.innerText('.status');
        const statusMatch = status.match(/^Executed (\d+) \/ (\d+)/);
        assert.ok(statusMatch, 'Legacy status must expose Executed N / M, got ' + JSON.stringify(status));
        const typedError = await page.getAttribute('article.source small', 'data-model-error');
        assert.equal(typedError, '', 'Live typed model must decode every committed fixture');
        assert.equal(
            Number(await page.getAttribute('article.source', 'data-model-count')),
            Number(statusMatch[2]),
            'Live typed model must agree with the legacy instruction count'
        );
        const draftVisible = await page.isVisible('#editNumber');
        return {
            sourceBytes,
            tracks,
            returnBits: await page.textContent('#bits'),
            returnValue: await page.textContent('#value'),
            returnHex: (await page.textContent('.read span')).replace(/^0x/, ''),
            visiblePc: Number(statusMatch[1]),
            visibleTotal: Number(statusMatch[2]),
            notice: await page.textContent('.override .feedback'),
            alert: await page.textContent('[role=alert]'),
            draftLiteral: draftVisible ? await page.inputValue('#editNumber') : null,
        };
    };
}

async function downloadLegacyBytes(page) {
    const pending = page.waitForEvent('download');
    await page.click('#download');
    const file = await pending;
    assert.equal(file.suggestedFilename(), 'shipment.bad');
    return readFileSync(await file.path());
}

function assertLegacyObservation(fixture, result, expectedBytes) {
    if (!result.sourceBytes.equals(expectedBytes)) {
        assert.fail('Legacy fixture ' + fixture.id + ' source bytes differ\nactual: ' +
            JSON.stringify(result.sourceBytes.toString('utf8')) + '\nexpected: ' +
            JSON.stringify(expectedBytes.toString('utf8')));
    }
    const expected = fixture.expected;
    assert.deepEqual(result.tracks, expected.tracks, fixture.id + ': visible track lines');
    assert.equal(result.returnBits, expected.returnBits, fixture.id + ': return bits');
    assert.equal(result.returnValue, expected.returnValue, fixture.id + ': displayed return value');
    assert.equal(result.returnHex, expected.returnHex, fixture.id + ': low-byte hex');
    assert.equal(result.visiblePc, expected.visiblePc, fixture.id + ': visible PC');
    assert.equal(result.visibleTotal, expected.visibleTotal, fixture.id + ': visible instruction count');
    if (expected.notice !== undefined) assert.equal(result.notice, expected.notice, fixture.id + ': notice');
    if (expected.alert !== undefined) assert.equal(result.alert, expected.alert, fixture.id + ': alert');
    if (expected.draftLiteral !== undefined) assert.equal(result.draftLiteral, expected.draftLiteral, fixture.id + ': reopened draft');
}

async function legacyBoundary(page, reviewedSource) {
    const legacyCase = createLegacyCase(page);
    const observed = new Map();
    let qemuRuns = 0;
    for (const fixture of LEGACY_MANIFEST.cases) {
        const result = await legacyCase(fixture.actions, fixture.profiles);
        const expectedBytes = readFileSync(resolve(LEGACY_ROOT, fixture.expected.source));
        assertLegacyObservation(fixture, result, expectedBytes);
        const downloadedBytes = await downloadLegacyBytes(page);
        if (!downloadedBytes.equals(expectedBytes)) {
            assert.fail('Legacy fixture ' + fixture.id + ' download differs from reviewed bytes');
        }
        for (const arch of fixture.expected.compileProfiles) {
            checkTarget(expectedBytes.toString('utf8'), arch, fixture.expected.programReturn);
            qemuRuns += 1;
        }
        if (fixture.profiles.length > 0) {
            await compareTracks(page, fixture.expected.programReturn, fixture.profiles);
        }
        observed.set(fixture.id, result);
    }
    const pointer = observed.get('mov_add_pointer');
    const keyboard = observed.get('mov_add_keyboard');
    assert.deepEqual(pointer.sourceBytes, keyboard.sourceBytes);
    assert.deepEqual(pointer.tracks, keyboard.tracks);
    assert.equal(pointer.returnBits, keyboard.returnBits);
    assert.equal(pointer.visiblePc, keyboard.visiblePc);
    const reviewedShipment = readFileSync(resolve(LEGACY_ROOT, 'expected/mov-add.bad'));
    assert.deepEqual(Buffer.from(reviewedSource, 'utf8'), reviewedShipment);
    console.log('Passed ' + LEGACY_MANIFEST.cases.length + ' legacy fixtures with ' + qemuRuns + ' QEMU target runs');
    return observed;
}

async function downloadSource(page) {
    const event = page.waitForEvent('download');
    await page.click('#download');
    const file = await event;
    assert.equal(file.suggestedFilename(), 'shipment.bad');
    assert.equal(readFileSync(await file.path(), 'utf8'), await page.textContent('#source'));
}

async function inspectOperands(page) {
    const click = id => page.click('#' + id);
    const source = () => page.textContent('#source');
    await click('dev');
    await click('mov');
    await click('add');
    await pieceAt(page, 1).click();
    assert.equal(await page.inputValue('#editNumber'), '6');
    assert.equal(await page.locator('.armBank:visible').count(), 0);
    assert.equal(await page.locator('.rvBank:visible').count(), 0);
    const before = await source();
    await page.fill('#editNumber', '13');
    await click('editDst');
    await click('cancel');
    assert.equal(await source(), before);
    await pieceAt(page, 1).click();
    assert.equal(await page.inputValue('#editNumber'), '6');
    await page.fill('#editNumber', '65536');
    await click('applyEdit');
    assert.equal(await source(), before);
    assert.match(await page.innerText('[role=alert]'), /65535/);
    await page.fill('#editNumber', '17');
    await click('editDst');
    await click('applyEdit');
    assert.match(await source(), /mov r1, 17/);
    await click('undo');
    assert.equal(await source(), before);
    await pieceAt(page, 1).click();
    await page.fill('#editNumber', '17');
    await click('editDst');
    await click('applyEdit');
    for (const id of ['armToggle', 'rvToggle']) {
        await click('targets');
        await click(id);
    }
    assert.deepEqual(await page.locator('.armBank b').allTextContents(), ['x0','x1','x2']);
    assert.deepEqual(await page.locator('.rvBank small').allTextContents(), [
        'x10 · 0–63 · arg 0 / ret 0 · caller',
        'x11 · 0–63 · arg 1 / ret 1 · caller',
        'x12 · 0–63 · arg 2 · caller',
    ]);
    await armAt(page, 2).click();
    await rvAt(page, 2).click();
    const original = await source();
    await pieceAt(page, 2).click();
    await click('editA');
    await click('applyEdit');
    assert.equal(await source(), original);
    assert.match(await page.innerText('[role=alert]'), /matching inputs/);
    await click('editB');
    assert.deepEqual(await page.locator('.roles strong').allTextContents(), ['Write','Read']);
    await click('applyEdit');
    assert.match(await source(), /lsl r0, r1, #1/);
    assert.match(await source(), /slli r0, r1, 1/);
    await compareTracks(page, 34);
    assert.equal(await page.textContent('.regRow.written .regIdentity b'), '34');
    await click('back');
    assert.equal(await page.textContent('.regRow.written .regIdentity b'), '17');
    assert.equal(await page.textContent('.secondByte code'), '00010001');
    await click('reset');
    assert.equal(await page.locator('.written').count(), 0);
    await click('clear');
    for (const id of ['armToggle', 'rvToggle']) {
        await click('targets');
        await click(id);
    }
}

async function canvas(page) {
    const click = id => page.click('#' + id);
    const lines = () => page.locator('.row:visible .piece code').allTextContents();
    await click('dev');
    assert.equal(await page.locator('.native:visible').count(), 0);
    assert.doesNotMatch(await page.innerText('body'), /AArch64|RV64|SLLI/);
    await click('mov');
    await click('add');
    await downloadSource(page);
    await pieceAt(page, 2).dragTo(pieceAt(page, 1));
    assert.deepEqual(await lines(), ['add r0, r0, r0', 'mov r0, 6']);
    await page.locator('#nine').dragTo(pieceAt(page, 1));
    assert.deepEqual(await lines(), ['mov r0, 9', 'mov r0, 6']);
    await page.locator('#add').dragTo(rowAt(page, 2).locator('.seam'));
    assert.deepEqual(await lines(), ['mov r0, 9', 'add r0, r0, r0', 'mov r0, 6']);
    await pieceAt(page, 2).press('Enter');
    await click('down');
    assert.deepEqual(await lines(), ['mov r0, 9', 'mov r0, 6', 'add r0, r0, r0']);
    await pieceAt(page, 1).tap();
    await click('delete');
    assert.deepEqual(await lines(), ['mov r0, 6', 'add r0, r0, r0']);
    await click('undo');
    assert.equal((await lines()).length, 3);
    await click('clear');
    await click('targets');
    await click('armToggle');
    assert.equal(await page.isVisible('#op28'), true);
    assert.equal(await page.isVisible('#op18'), false);
    await click('targets');
    await click('rvToggle');
    await click('add');
    await ensureLibraryOpen(page);
    await page.fill('#name', 'bad name');
    await click('define');
    assert.equal(await page.isVisible('#call'), false);
    await page.fill('#name', 'Twice');
    await click('define');
    await click('clear');
    await click('mov');
    await click('call');
    await click('call');
    assert.match(await page.textContent('#source'), /BlockTwice\n    BlockTwice\n    ret\n\ndefn BlockTwice\n    add r0, r0, r0/);
    await downloadSource(page);
    await compareTracks(page, 24);
    await click('add');
    await pieceAt(page, 1).dragTo(pieceAt(page, 4));
    assert.deepEqual(await lines(), ['BlockTwice', 'BlockTwice', 'add r0, r0, r0', 'mov r0, 6']);
    await click('undo');
    await compareTracks(page, 48);
    await click('clear');
    await click('mov');
    await ensureLibraryOpen(page);
    await page.fill('#name', 'New');
    await click('define');
    await click('undo');
    assert.equal(await page.textContent('#call'), 'BlockTwice');
    await click('clear');
}

async function encodingLab(page) {
    const text = async sel => ((await page.textContent(sel)) || '').trim();
    await page.setViewportSize({ width: 390, height: 844 });
    await freshPage(page);
    await page.click('#dev');
    await page.click('#openEncodingLab');
    const details = page.locator('#encodingLab');
    if (!(await details.evaluate(el => el.open))) await details.locator(':scope > summary').click();
    assert.match(await text('#encodingTitle'), /AArch64/);
    assert.match(await text('#encodingProvenance'), /aarch64-linux-gnu-as/);
    assert.match(await text('#encodingNote'), /never executed/);
    const armRows = await page.locator('#encodingLab .encodingPiece').allTextContents();
    assert(armRows.some(row => row.includes('00 01 00 58') && row.includes('ldr x0')));
    assert(armRows.some(row => row.includes('subs xzr, x0, x1')));
    assert(armRows.some(row => row.includes('b.lt 14 <less>')));
    assert.equal(await page.locator('#encodingLab .encodingPiece:not(.encodingHead) .encBlock').filter({ hasText: /^4$/ }).count(), 2);
    assert.match(await text('#encodingFieldResult'), /x1/);

    await page.locator('#encodingRv').click();
    assert.match(await text('#encodingTitle'), /RV64/);
    assert.match(await text('#encodingProvenance'), /riscv64-linux-gnu-as/);
    const rvRows = await page.locator('#encodingLab .encodingPiece').allTextContents();
    assert(rvRows.some(row => row.includes('13 05 a0 02') && row.includes('addi a0, zero, 42')));
    assert(rvRows.some(row => row.includes('blt a0, a1, 10 <less>')));
    assert.match(await text('#encodingRegisterNote'), /x0/);
    assert.match(await text('#encodingRegisterNote'), /destinationAllowed=false/);
    await page.getByRole('button', { name: 'rs1', exact: true }).click();
    assert.match(await text('#encodingFieldResult'), /zero \(x0, read-only\)/);

    await page.locator('#encodingArm').click();
    await page.getByRole('button', { name: 'cond', exact: true }).click();
    assert.match(await text('#encodingFieldResult'), /LT \(signed less than\)/);
    assert(await page.evaluate(() => document.documentElement.scrollWidth <= innerWidth));
    await page.setViewportSize({ width: 320, height: 780 });
    assert(await page.evaluate(() => document.documentElement.scrollWidth <= innerWidth));
    console.log('Passed encoding lab: trusted booth bytes, expansions, field decode and RV64 x0');
}

async function targetComparison(page) {
    const text = async sel => ((await page.textContent(sel)) || '').trim();
    await page.setViewportSize({ width: 390, height: 844 });
    await freshPage(page);
    await page.click('#dev');
    await page.click('#openTargetCompare');
    const details = page.locator('#targetCompareLab');
    if (!(await details.evaluate(el => el.open))) await details.locator(':scope > summary').click();
    assert.match(await text('#targetCompareStatus'), /match · 8 fixtures/);
    assert.equal(await page.locator('#targetCompareLab .targetCompareRow:not(.targetCompareHead)').count(), 8);
    assert.match(await text('#targetCompareNote'), /not a proof of equivalence/);
    assert.match(await text('#targetCompareArmA'), /b\.lt/);
    assert.match(await text('#targetCompareArmB'), /blt/);
    const override = await text('#targetCompareOverride');
    assert.match(override, /targ/);
    assert.match(override, /default/);
    assert.match(override, /aarch64/);
    assert.match(override, /riscv64/);

    await page.locator('#targetCompareChanged').click();
    assert.match(await text('#targetCompareStatus'), /divergence/);
    assert.match(await text('#targetCompareFirst'), /surplus payment/);
    assert.match(await text('#targetCompareFirst'), /AArch64 2/);
    assert.match(await text('#targetCompareFirst'), /RV64 9/);
    assert.match(await text('#targetCompareArmB'), /bgt/);
    assert.equal(await page.locator('#targetCompareLab .targetCompareRow.diverged').count(), 5);

    await page.locator('#targetCompareUnavailable').click();
    assert.match(await text('#targetCompareStatus'), /unavailable/);
    assert.match(await text('#targetCompareFirst'), /no equivalence claim/);
    assert.equal(await page.locator('#targetCompareLab .targetCompareRow').filter({ hasText: 'unavailable' }).count(), 8);

    await page.locator('#targetCompareNormal').click();
    assert.match(await text('#targetCompareStatus'), /match · 8 fixtures/);
    assert(await page.evaluate(() => document.documentElement.scrollWidth <= innerWidth));
    await page.setViewportSize({ width: 320, height: 780 });
    assert(await page.evaluate(() => document.documentElement.scrollWidth <= innerWidth));
    console.log('Passed target comparison: boundary fixtures, changed arm, unavailable arm and targ override');
}

async function definitionsLab(page) {
    const click = id => page.click('#' + id);
    const sourceHas = async text => page.waitForFunction(
        value => (document.querySelector('#source')?.textContent || '').includes(value),
        text,
        { timeout: 15000 }
    );
    const sourceCount = async text => (await page.textContent('#source')).split(text).length - 1;

    await freshPage(page);
    await sourceHas('shipment:');
    await click('dev');
    await ensureLibraryOpen(page);

    // Parameterize ADD r0,r0,r0 into Double(x: reg); the call gets x = r0.
    await click('add');
    await page.fill('#signature', 'x:reg');
    await page.fill('#name', 'Double');
    await click('define');
    await sourceHas('defn BlockDouble(x: reg)');
    await sourceHas('BlockDouble(r0)');
    assert.equal(await page.textContent('#call'), 'BlockDouble');
    assert.match(await page.textContent('.definitionSig'), /x: reg/);

    // Clear keeps definitions. Call it twice after MOV 6 and run to 24.
    await click('clear');
    await click('mov');
    await page.fill('#arg0', 'r0');
    await click('call');
    await click('call');
    await page.waitForFunction(
        () => (document.querySelector('#source')?.textContent.match(/BlockDouble\(r0\)/g) || []).length === 2,
        undefined,
        { timeout: 10000 }
    );
    await click('run');
    await page.waitForFunction(
        () => document.querySelector('#value')?.textContent === '24',
        undefined,
        { timeout: 10000 }
    );

    // Reload proves the signature, call arguments and repeated expansions persist.
    await page.waitForFunction(
        () => (document.querySelector('.saveStrip')?.textContent || '').includes('Saved'),
        undefined,
        { timeout: 15000 }
    );
    await reloadPage(page);
    await sourceHas('BlockDouble(r0)');
    assert.equal(await sourceCount('BlockDouble(r0)'), 2);
    assert.equal(await page.textContent('#call'), 'BlockDouble');

    // Add a second, differently typed definition and call both from one program.
    await click('dev');
    await ensureLibraryOpen(page);
    await click('clear');
    await page.fill('#imm', '9');
    await click('mov');
    await click('add');
    await page.fill('#signature', 'x:reg, n:imm16');
    await page.fill('#name', 'Set');
    await click('define');
    await sourceHas('defn BlockSet(x: reg, n: imm16)');
    await page.waitForFunction(
        () => [...document.querySelectorAll('.definitionCall')].some(el => (el.textContent || '').includes('BlockSet')),
        undefined,
        { timeout: 10000 }
    );
    await click('clear');
    await click('mov');
    await page.fill('#arg0', 'r0');
    await page.fill('#arg1', '6');
    await click('call');
    await click('call');
    await page.fill('#arg1', '9');
    await page.click('.definitionCall');
    await page.click('.definitionCall');
    await page.waitForFunction(
        () => {
            const text = document.querySelector('#source')?.textContent || '';
            return (text.match(/BlockDouble\(r0\)/g) || []).length === 2
                && (text.match(/BlockSet\(r0, 9\)/g) || []).length === 2;
        },
        undefined,
        { timeout: 10000 }
    );

    await page.waitForFunction(
        () => (document.querySelector('.saveStrip')?.textContent || '').includes('Saved'),
        undefined,
        { timeout: 15000 }
    );
    await reloadPage(page);
    await sourceHas('BlockDouble(r0)');
    await sourceHas('BlockSet(r0, 9)');
    assert.equal(await sourceCount('BlockDouble(r0)'), 2);
    assert.equal(await sourceCount('BlockSet(r0, 9)'), 2);
    assert.equal(await page.locator('.definitionCall').count(), 1);
    console.log('Passed DEF-001 typed definitions: multiple definitions, call arguments, repeated calls and reload');
}

const ABI_PROJECT_JSON = `{
  "schema": 1,
  "nextId": "20",
  "entry": "1",
  "modules": [
    {
      "id": "15",
      "name": "main",
      "bodies": [
        {
          "id": "1",
          "kind": "entry",
          "name": "shipment",
          "exit": "ret",
          "instructions": [
            {"id":"2","op":"mov","args":[{"reg":"r0"},{"imm":"2"}],"overrides":{}},
            {"id":"3","op":"mov","args":[{"reg":"r1"},{"imm":"3"}],"overrides":{}},
            {"id":"4","op":"call","args":[{"def":"5"},{"reg":"r0"},{"reg":"r1"}],"overrides":{}}
          ]
        },
        {
          "id": "6",
          "kind": "callable",
          "name": "Outer",
          "exit": "ret",
          "instructions": [
            {"id":"11","op":"add","args":[{"param":"0"},{"param":"0"},{"param":"1"}],"overrides":{}},
            {"id":"12","op":"call","args":[{"def":"7"},{"param":"0"}],"overrides":{}},
            {"id":"13","op":"add","args":[{"param":"0"},{"param":"0"},{"param":"1"}],"overrides":{}}
          ]
        },
        {
          "id": "8",
          "kind": "callable",
          "name": "Inner",
          "exit": "ret",
          "instructions": [
            {"id":"14","op":"add","args":[{"param":"0"},{"param":"0"},{"param":"0"}],"overrides":{}}
          ]
        }
      ]
    }
  ],
  "definitions": [
    {"id":"5","name":"Outer","body":"6","params":[{"name":"x","type":"reg"},{"name":"y","type":"reg"}]},
    {"id":"7","name":"Inner","body":"8","params":[{"name":"z","type":"reg"}]}
  ],
  "profiles": [],
  "fixtures": [],
  "assets": []
}`;

async function abiLab(page) {
    const click = id => page.click('#' + id);
    const sourceHas = async text => page.waitForFunction(
        value => (document.querySelector('#source')?.textContent || '').includes(value),
        text,
        { timeout: 15000 }
    );

    await freshPage(page);
    await click('dev');
    await ensureLibraryOpen(page);

    // The editor extraction button creates a callable routine instead of an
    // inline definition and emits a real call with the ABI frame prologue.
    await click('clear');
    await click('add');
    await page.fill('#signature', 'x:reg');
    await page.fill('#name', 'Inner');
    await click('defineCallable');
    await sourceHas('call assemblock_abi_');
    await sourceHas('assemblock_abi_3:');
    await sourceHas('sub sp, sp, 16');

    // Call it from the entry body and run: doubling six yields twelve.
    await click('clear');
    await click('mov');
    await page.fill('#arg0', 'r0');
    await click('call');
    await click('run');
    await page.waitForFunction(
        () => document.querySelector('#value')?.textContent === '12',
        undefined,
        { timeout: 15000 }
    );

    // Import a persisted nested-routine project and run it in the browser.
    const io = page.locator('details.projectIO');
    if (!(await io.evaluate(el => el.open))) {
        await io.locator('summary').click();
    }
    await page.fill('#importProject', ABI_PROJECT_JSON);
    await page.waitForTimeout(80);
    await click('importProjectBtn');
    await page.waitForFunction(
        () => (document.querySelector('.ioNotice')?.textContent || '').includes('Project validated and imported'),
        undefined,
        { timeout: 15000 }
    );
    await sourceHas('call assemblock_abi_5');
    await sourceHas('call assemblock_abi_7');
    await click('step');
    await page.waitForFunction(
        () => document.querySelector('#value')?.textContent === '2'
            && (document.querySelector('.status')?.textContent || '').includes('Executed 1 / 3'),
        undefined,
        { timeout: 15000 }
    );
    await click('step');
    await page.waitForFunction(
        () => (document.querySelector('.status')?.textContent || '').includes('Executed 2 / 3'),
        undefined,
        { timeout: 15000 }
    );
    await click('step');
    await page.waitForFunction(
        () => document.querySelector('#value')?.textContent === '13',
        undefined,
        { timeout: 15000 }
    );
    await click('back');
    await page.waitForFunction(
        () => document.querySelector('#value')?.textContent === '2'
            && (document.querySelector('.status')?.textContent || '').includes('Executed 2 / 3'),
        undefined,
        { timeout: 15000 }
    );
    await click('step');
    await page.waitForFunction(
        () => document.querySelector('#value')?.textContent === '13',
        undefined,
        { timeout: 15000 }
    );

    await page.waitForFunction(
        () => (document.querySelector('.saveStrip')?.textContent || '').includes('Saved'),
        undefined,
        { timeout: 15000 }
    );
    await reloadPage(page);
    await sourceHas('call assemblock_abi_5');
    await sourceHas('call assemblock_abi_7');
    assert.equal((await page.textContent('#source')).split('call assemblock_abi_').length - 1, 2);
    console.log('Passed ABI-001 callable extraction, nested browser execution and reload');
}

async function libraryLab(page) {
    const click = id => page.click('#' + id);
    const text = async selector => (await page.textContent(selector)) || '';
    const waitText = async (selector, value) => page.waitForFunction(
        ([sel, expected]) => (document.querySelector(sel)?.textContent || '').includes(expected),
        [selector, value],
        { timeout: 15000 }
    );
    const openProjectIo = async () => {
        const io = page.locator('details.projectIO');
        if (!(await io.evaluate(el => el.open))) await io.locator('summary').click();
    };
    const selectPackage = async packageId => {
        const byAttribute = page.locator(`.libraryPackage[data-package="${packageId}"]`);
        if (await byAttribute.count()) {
            await byAttribute.first().click();
            return;
        }
        await page.locator('.libraryPackage').filter({ hasText: packageId }).first().click();
    };
    const selectEntryCall = async () => {
        await pieceAt(page, 3).click({ timeout: 15000 });
        await page.waitForFunction(
            () => document.querySelector('.row.selectedRow .rowId')?.textContent === '4',
            undefined,
            { timeout: 15000 }
        );
    };
    const storage = key => page.evaluate(k => localStorage.getItem(k), key);
    const bindingKey = 'assemblock:v1:library:main';
    const assertFixturePassed = (summary, implementation) => {
        const match = summary.match(new RegExp(`Fixtures (\\d+)\\/(\\d+) passed · ${implementation}`));
        assert(match, `fixture summary for ${implementation}: ${summary}`);
        assert.equal(match[1], match[2], `fixture failures in ${summary}`);
        assert.doesNotMatch(summary, /failure|unavailable/);
    };

    await freshPage(page);
    await click('dev');
    await page.waitForFunction(
        () => document.querySelectorAll('.libraryPackage').length === 6,
        undefined,
        { timeout: 15000 }
    );
    assert.equal((await text('#libraryCount')).trim(), '6');
    const catalogText = await page.locator('.libraryPackage').evaluateAll(
        elements => elements.map(element => element.textContent || '').join('\n')
    );
    for (const packageId of [
        'memory.fill', 'memory.move', 'memory.search',
        'math.saturating-add8', 'math.saturating-sub8', 'pixel.blend',
    ]) {
        assert(catalogText.includes(packageId + '@1.0.0'), `catalog missing ${packageId}@1.0.0`);
    }
    assert.match(catalogText, /memory read\/write/);
    assert.match(catalogText, /10 fixtures/);
    assert.match(catalogText, /1 deps/);
    assert.match(catalogText, /portable ready/);
    assert.equal(await page.locator('#libProfile1').isVisible(), false);
    assert.equal(await page.locator('#libProfile2').isVisible(), false);
    await waitText('#libraryDetail', 'memory.fill@1.0.0');
    await waitText('#libraryDetail', 'Memory fill');
    await waitText('#librarySource', 'target=portable');
    await waitText('#librarySource', 'implementation=reference');
    assert.match(await text('#libraryDetail'), /Signature: Fill/);
    assert.match(await text('#libraryDetail'), /Targets: 3 · Fixtures: \d+ · Dependencies: 0/);

    // Architecture targets stay hidden until explicitly added, then the
    // library profile selector exposes their semantic targets.
    for (const id of ['armToggle', 'rvToggle']) {
        await click('targets');
        await click(id);
    }
    await page.locator('#libProfile1').waitFor({ state: 'visible', timeout: 15000 });
    await page.locator('#libProfile2').waitFor({ state: 'visible', timeout: 15000 });

    // Selecting a package and profile reopens that target's source/metadata.
    await selectPackage('memory.move');
    await waitText('#libraryDetail', 'Overlap-safe move');
    await click('libProfile1');
    await waitText('#librarySource', 'target=aarch64');
    await waitText('#librarySource', 'implementation=optimized');
    assert.match(await text('#libraryDetail'), /memory\.move@1\.0\.0 · aarch64 · optimized/);
    assert.match(await text('#libraryDetail'), /Signature: Move/);

    // Import a valid multi-routine project and select its entry CALL (id 4),
    // which targets callable definition 5 with two reg parameters.
    await openProjectIo();
    await page.fill('#importProject', ABI_PROJECT_JSON);
    await page.waitForTimeout(80);
    await click('importProjectBtn');
    await waitText('.ioNotice', 'Project validated and imported');
    await selectEntryCall();

    // Incompatible before any bind: reject and leave source and storage clean.
    const sourceBeforeReject = await text('#source');
    await selectPackage('memory.fill');
    await waitText('#libraryDetail', 'Memory fill');
    await click('libraryBind');
    await waitText('#libraryNotice', 'Library bind rejected: signature-kind-mismatch');
    assert.match(await text('#libraryNotice'), /Library bind rejected/);
    assert.equal(await text('#source'), sourceBeforeReject);
    assert.equal(await storage(bindingKey), null);

    // Selecting a package updates detail and source for the current profile.
    await selectPackage('math.saturating-add8');
    await waitText('#libraryDetail', 'Saturating add8 · math.saturating-add8@1.0.0');
    await click('libProfile0');
    await waitText('#librarySource', 'target=portable');
    await waitText('#librarySource', 'saturatingAdd8Reference');

    // Bind the selected call's definition to the current project namespace.
    await click('libraryBind');
    await waitText('#libraryNotice', 'Bound def #5');
    assert.equal(await storage(bindingKey), '5|math.saturating-add8|1.0.0|0');
    await waitText('#libraryBindings', 'def #5 → math.saturating-add8@1.0.0 · portable');

    // Trace the bound call to its source and run the reference fixtures.
    await click('libraryTrace');
    await waitText('#libraryNotice', 'Traced Outer → math.saturating-add8@1.0.0 · portable · reference');
    await waitText('#librarySource', 'target=portable');
    await waitText('#librarySource', 'implementation=reference');
    await click('libraryVerify');
    await waitText('#libraryFixtureResult', 'passed · reference');
    assertFixturePassed(await text('#libraryFixtureResult'), 'reference');

    // All three profile buttons select their target; replacing the binding
    // switches the definition to AArch64 and its optimized implementation.
    await click('libProfile2');
    await waitText('#librarySource', 'target=riscv64');
    await waitText('#librarySource', 'implementation=optimized');
    await click('libProfile1');
    await waitText('#libraryDetail', 'aarch64');
    await waitText('#librarySource', 'target=aarch64');
    await waitText('#librarySource', 'implementation=optimized');
    await click('libraryBind');
    await waitText('#libraryNotice', 'Replaced def #5');
    assert.equal(await storage(bindingKey), '5|math.saturating-add8|1.0.0|1');
    await waitText('#libraryBindings', 'def #5 → math.saturating-add8@1.0.0 · aarch64');
    await click('libraryTrace');
    await waitText('#libraryNotice', 'Traced Outer → math.saturating-add8@1.0.0 · aarch64 · optimized');
    await click('libraryVerify');
    await waitText('#libraryFixtureResult', 'passed · optimized');
    assertFixturePassed(await text('#libraryFixtureResult'), 'optimized');

    // Reload restores the project-local binding and trace works with it.
    await page.waitForFunction(
        () => (document.querySelector('.saveStrip')?.textContent || '').includes('Saved'),
        undefined,
        { timeout: 15000 }
    );
    await reloadPage(page);
    await click('dev');
    await page.waitForFunction(
        () => document.querySelectorAll('.libraryPackage').length === 6,
        undefined,
        { timeout: 15000 }
    );
    await waitText('#libraryBindings', 'def #5 → math.saturating-add8@1.0.0 · aarch64');
    await selectEntryCall();
    await click('libraryTrace');
    await waitText('#libraryNotice', 'Traced Outer → math.saturating-add8@1.0.0 · aarch64 · optimized');
    await waitText('#librarySource', 'target=aarch64');
    await waitText('#librarySource', 'implementation=optimized');

    // An incompatible replacement reports a stable diagnostic and changes
    // neither the program source nor the stored binding.
    const sourceBefore = await text('#source');
    const bindingBefore = await storage(bindingKey);
    await selectPackage('memory.fill');
    await waitText('#libraryDetail', 'Memory fill');
    await waitText('#librarySource', 'memoryFillOptimized');
    await click('libraryBind');
    await waitText('#libraryNotice', 'signature-kind-mismatch');
    assert.match(await text('#libraryNotice'), /Library bind rejected/);
    assert.equal(await text('#source'), sourceBefore);
    assert.equal(await storage(bindingKey), bindingBefore);
    await waitText('#libraryBindings', 'def #5 → math.saturating-add8@1.0.0 · aarch64');

    // Forking gets a fresh project namespace with no inherited bindings while
    // the original project keeps its own binding record.
    await openProjectIo();
    await click('forkProject');
    await page.waitForFunction(
        () => localStorage.getItem('assemblock:v1:active') === 'copy-1',
        undefined,
        { timeout: 15000 }
    );
    await waitText('.ioNotice', 'Forked to copy-1');
    await waitText('#libraryBindings', 'No library bindings in this project.');
    assert.equal(await storage('assemblock:v1:library:copy-1'), null);
    assert.equal(await storage(bindingKey), bindingBefore);
    assert.equal(await text('#source'), sourceBefore);
    await click('libraryTrace');
    await waitText('#libraryNotice', 'unbound-call');

    // Portrait geometry: the catalog, controls, detail and source stay inside
    // the viewport at 320 and 390 px without document-level horizontal scroll.
    for (const width of [320, 390]) {
        await page.setViewportSize({ width, height: 800 });
        await page.waitForTimeout(120);
        const geometry = await page.evaluate(() => {
            const rect = selector => {
                const element = document.querySelector(selector);
                if (!element) return null;
                const box = element.getBoundingClientRect();
                return { left: box.left, right: box.right };
            };
            return {
                overflow: document.documentElement.scrollWidth > innerWidth,
                packages: [...document.querySelectorAll('.libraryPackage')].map(element => {
                    const box = element.getBoundingClientRect();
                    return { left: box.left, right: box.right };
                }),
                detail: rect('#libraryDetail'),
                source: rect('#librarySource'),
                bind: rect('#libraryBind'),
                trace: rect('#libraryTrace'),
                verify: rect('#libraryVerify'),
            };
        });
        assert.equal(geometry.overflow, false, 'document overflow at ' + width);
        assert.equal(geometry.packages.length, 6, 'library package rows at ' + width);
        for (const item of geometry.packages) {
            assert(item.left >= -1 && item.right <= width + 1, 'package row escapes at ' + width);
        }
        for (const key of ['detail', 'source', 'bind', 'trace', 'verify']) {
            const item = geometry[key];
            assert(item && item.left >= -1 && item.right <= width + 1, key + ' escapes at ' + width);
        }
    }
    await page.setViewportSize({ width: 360, height: 800 });
    console.log('Passed LIB-001 library packages panel: inspection, binding, trace, fixtures, persistence and isolation');
}

const PROJ_TWO_FILE_JSON = `{
  "schema": 1,
  "nextId": "30",
  "entry": "1",
  "modules": [
    {
      "id": "20",
      "name": "Main",
      "path": "src/main.assemblock",
      "imports": [{"module":"21","alias":"math"}],
      "bodies": [
        {
          "id": "1",
          "kind": "entry",
          "name": "shipment",
          "exit": "ret",
          "instructions": [
            {"id":"2","op":"mov","args":[{"reg":"r0"},{"imm":"6"}],"overrides":{}},
            {"id":"3","op":"call","args":[{"def":"7"},{"reg":"r0"}],"overrides":{}}
          ]
        }
      ]
    },
    {
      "id": "21",
      "name": "Math",
      "path": "src/math.assemblock",
      "bodies": [
        {
          "id": "10",
          "kind": "callable",
          "name": "Double",
          "exit": "ret",
          "instructions": [
            {"id":"11","op":"add","args":[{"param":"0"},{"param":"0"},{"param":"0"}],"overrides":{}}
          ]
        },
        {
          "id": "12",
          "kind": "entry",
          "name": "math_entry",
          "exit": "ret",
          "instructions": [
            {"id":"13","op":"mov","args":[{"reg":"r0"},{"imm":"7"}],"overrides":{}}
          ]
        }
      ]
    }
  ],
  "definitions": [
    {"id":"7","name":"Double","body":"10","params":[{"name":"x","type":"reg"}]}
  ],
  "profiles": ["aarch64"],
  "fixtures": [],
  "assets": []
}`;

async function projLab(page) {
    const click = id => page.click('#' + id);
    const sourceHas = async text => page.waitForFunction(
        value => (document.querySelector('#source')?.textContent || '').includes(value),
        text,
        { timeout: 15000 }
    );
    const openProjectIo = async () => {
        const io = page.locator('details.projectIO');
        if (!(await io.evaluate(el => el.open))) await io.locator('summary').click();
    };

    await freshPage(page);
    await click('dev');
    await page.waitForFunction(
        () => document.querySelectorAll('.moduleOpen').length === 1,
        undefined,
        { timeout: 15000 }
    );
    assert.match(await page.locator('.moduleOpen').first().innerText(), /main/i);

    await openProjectIo();
    await page.fill('#importProject', PROJ_TWO_FILE_JSON);
    await page.waitForTimeout(80);
    await click('importProjectBtn');
    await page.waitForFunction(
        () => (document.querySelector('.ioNotice')?.textContent || '').includes('Project validated and imported'),
        undefined,
        { timeout: 15000 }
    );
    await sourceHas('call assemblock_abi_7');
    await page.waitForFunction(
        () => document.querySelectorAll('.moduleOpen').length === 2,
        undefined,
        { timeout: 15000 }
    );
    const rowsText = (await page.locator('.moduleOpen').allInnerTexts()).join('\n');
    assert.match(rowsText, /src\/main\.assemblock/);
    assert.match(rowsText, /src\/math\.assemblock/);
    assert.equal((await page.textContent('#moduleCount')).trim(), '2');
    assert.match(await page.innerText('.moduleSummary'), /2 module files · 1 targets · 0 assets/);
    assert.match(await page.locator('.moduleOpen.chosen').first().innerText(), /Active/);

    await click('run');
    await page.waitForFunction(
        () => document.querySelector('#value')?.textContent === '12',
        undefined,
        { timeout: 15000 }
    );

    await page.locator('.moduleOpen').nth(1).click();
    await page.waitForFunction(
        () => (document.querySelector('.moduleNotice')?.textContent || '').includes('Opened Math'),
        undefined,
        { timeout: 15000 }
    );
    await page.waitForFunction(
        () => document.querySelector('article.source')?.getAttribute('data-model-count') === '1',
        undefined,
        { timeout: 15000 }
    );
    assert.match(await page.innerText('#source'), /mov r0, 7/);

    // Running a non-root module then returning to Academy must clear the old
    // execution result and restore the project entry.
    await click('run');
    await page.waitForFunction(
        () => document.querySelector('#value')?.textContent === '7',
        undefined,
        { timeout: 15000 }
    );
    await click('academy');
    await page.waitForFunction(
        () => document.querySelector('#academy')?.classList.contains('chosen'),
        undefined,
        { timeout: 15000 }
    );
    await click('dev');
    await page.waitForFunction(
        () => document.querySelector('#value')?.textContent === '0'
            && (document.querySelector('.status')?.textContent || '').includes('Executed 0')
            && (document.querySelector('#source')?.textContent || '').includes('call assemblock_abi_7'),
        undefined,
        { timeout: 15000 }
    );

    // Module ownership follows live bodies through extraction and undo/redo,
    // so the tree never reports a removed body.
    await page.locator('.moduleOpen').nth(1).click();
    await page.waitForFunction(
        () => (document.querySelector('.moduleNotice')?.textContent || '').includes('Opened Math'),
        undefined,
        { timeout: 15000 }
    );
    await page.waitForFunction(
        () => (document.querySelectorAll('.moduleOpen')[1]?.textContent || '').includes('2 bodies'),
        undefined,
        { timeout: 15000 }
    );
    await page.fill('#signature', '');
    await page.fill('#name', 'MathBlock');
    await click('define');
    await page.waitForFunction(
        () => (document.querySelectorAll('.moduleOpen')[1]?.textContent || '').includes('3 bodies'),
        undefined,
        { timeout: 15000 }
    );
    await click('undo');
    await page.waitForFunction(
        () => (document.querySelectorAll('.moduleOpen')[1]?.textContent || '').includes('2 bodies'),
        undefined,
        { timeout: 15000 }
    );

    // Redo from another module must restore the body to its original owner,
    // not reassign it to whichever module is currently active.
    await page.locator('.moduleOpen').nth(0).click();
    await page.waitForFunction(
        () => (document.querySelector('.moduleNotice')?.textContent || '').includes('Opened Main'),
        undefined,
        { timeout: 15000 }
    );
    await page.waitForFunction(
        () => (document.querySelectorAll('.moduleOpen')[0]?.textContent || '').includes('1 bodies'),
        undefined,
        { timeout: 15000 }
    );
    await click('redo');
    await page.waitForFunction(
        () => (document.querySelectorAll('.moduleOpen')[0]?.textContent || '').includes('1 bodies')
            && (document.querySelectorAll('.moduleOpen')[1]?.textContent || '').includes('3 bodies'),
        undefined,
        { timeout: 15000 }
    );
    await click('undo');
    await page.waitForFunction(
        () => (document.querySelectorAll('.moduleOpen')[0]?.textContent || '').includes('1 bodies')
            && (document.querySelectorAll('.moduleOpen')[1]?.textContent || '').includes('2 bodies'),
        undefined,
        { timeout: 15000 }
    );
    await page.locator('.moduleOpen').nth(1).click();
    await page.waitForFunction(
        () => (document.querySelector('.moduleNotice')?.textContent || '').includes('Opened Math'),
        undefined,
        { timeout: 15000 }
    );

    await page.fill('#moduleName', 'Arithmetic');
    await click('moduleRename');
    await page.waitForFunction(
        () => (document.querySelector('.moduleNotice')?.textContent || '').includes('Renamed module'),
        undefined,
        { timeout: 15000 }
    );
    assert.match(await page.locator('.moduleOpen').nth(1).innerText(), /Arithmetic[\s\S]*src\/math\.assemblock/);
    await page.waitForFunction(
        () => (document.querySelector('.saveStrip')?.textContent || '').includes('Saved'),
        undefined,
        { timeout: 20000 }
    );

    const exported = await page.evaluate(() => {
        const href = document.querySelector('#projectDownload')?.getAttribute('href') || '';
        return decodeURIComponent(href.slice(href.indexOf(',') + 1));
    });
    const parsed = JSON.parse(exported);
    assert.equal(parsed.entry, '1');
    assert.equal(parsed.modules.length, 2);
    const mainModule = parsed.modules.find(module => module.id === '20');
    const mathModule = parsed.modules.find(module => module.id === '21');
    assert.equal(mainModule.name, 'Main');
    assert.equal(mainModule.path, 'src/main.assemblock');
    assert.deepEqual(mainModule.imports, [{ module: '21', alias: 'math' }]);
    assert.equal(mathModule.name, 'Arithmetic');
    assert.equal(mathModule.path, 'src/math.assemblock');
    assert.equal(mathModule.bodies[0].instructions[0].op, 'add');

    await reloadPage(page);
    await click('dev');
    await page.waitForFunction(
        () => document.querySelectorAll('.moduleOpen').length === 2,
        undefined,
        { timeout: 15000 }
    );
    await sourceHas('call assemblock_abi_7');
    assert.match((await page.locator('.moduleOpen').allInnerTexts()).join('\n'), /Arithmetic/);
    await page.waitForFunction(
        () => (document.querySelector('.saveStrip')?.textContent || '').includes('Saved'),
        undefined,
        { timeout: 15000 }
    );
    await click('run');
    await page.waitForFunction(
        () => document.querySelector('#value')?.textContent === '12',
        undefined,
        { timeout: 15000 }
    );

    // Re-import the exported relative-file project explicitly; export and
    // import must rebuild both modules without collapsing the partition.
    await openProjectIo();
    await page.fill('#importProject', exported);
    await page.waitForTimeout(80);
    await click('importProjectBtn');
    await page.waitForFunction(
        () => (document.querySelector('.ioNotice')?.textContent || '').includes('Project validated and imported'),
        undefined,
        { timeout: 15000 }
    );
    await sourceHas('call assemblock_abi_7');
    assert.equal(await page.locator('.moduleOpen').count(), 2);
    await click('run');
    await page.waitForFunction(
        () => document.querySelector('#value')?.textContent === '12',
        undefined,
        { timeout: 15000 }
    );

    const beforeRejectedImport = await page.textContent('#source');
    const cycle = JSON.parse(JSON.stringify(parsed));
    cycle.modules.find(module => module.id === '21').imports = [{ module: '20', alias: 'hub' }];
    await openProjectIo();
    await page.fill('#importProject', JSON.stringify(cycle, null, 2));
    await page.waitForTimeout(80);
    await click('importProjectBtn');
    await page.waitForFunction(
        () => /Import rejected:/.test(document.querySelector('.ioNotice')?.textContent || ''),
        undefined,
        { timeout: 15000 }
    );
    assert.match(await page.innerText('.ioNotice'), /import-cycle/);
    assert.equal(await page.locator('.moduleOpen').count(), 2);
    assert.equal(await page.textContent('#source'), beforeRejectedImport);

    const traversal = JSON.parse(JSON.stringify(parsed));
    traversal.modules.find(module => module.id === '21').path = '../escape.assemblock';
    await page.fill('#importProject', JSON.stringify(traversal, null, 2));
    await page.waitForTimeout(80);
    await click('importProjectBtn');
    await page.waitForFunction(
        () => /Import rejected:/.test(document.querySelector('.ioNotice')?.textContent || ''),
        undefined,
        { timeout: 15000 }
    );
    assert.match(await page.innerText('.ioNotice'), /unsafe-module-path/);
    assert.equal(await page.locator('.moduleOpen').count(), 2);

    const dangling = JSON.parse(JSON.stringify(parsed));
    dangling.modules.find(module => module.id === '20').imports = [{ module: '999', alias: 'missing' }];
    await page.fill('#importProject', JSON.stringify(dangling, null, 2));
    await page.waitForTimeout(80);
    await click('importProjectBtn');
    await page.waitForFunction(
        () => /Import rejected:/.test(document.querySelector('.ioNotice')?.textContent || ''),
        undefined,
        { timeout: 15000 }
    );
    assert.match(await page.innerText('.ioNotice'), /dangling-module-import/);
    assert.equal(await page.locator('.moduleOpen').count(), 2);

    for (const width of [320, 390]) {
        await page.setViewportSize({ width, height: 844 });
        await page.waitForTimeout(120);
        const geometry = await page.evaluate(() => {
            const tree = document.querySelector('details.projectTree')?.getBoundingClientRect();
            const controls = [
                ...document.querySelectorAll('.moduleOpen'),
                document.querySelector('#moduleName'),
                document.querySelector('#moduleRename'),
            ].filter(Boolean).map(node => node.getBoundingClientRect());
            return {
                overflow: document.documentElement.scrollWidth > innerWidth,
                tree: tree ? { left: tree.left, right: tree.right } : null,
                controls: controls.map(box => ({ left: box.left, right: box.right })),
            };
        });
        assert.equal(geometry.overflow, false, 'PROJ-001 overflow at ' + width);
        assert(geometry.tree && geometry.tree.left >= -1 && geometry.tree.right <= width + 1,
            'module tree escapes viewport at ' + width);
        for (const box of geometry.controls) {
            assert(box.left >= -1 && box.right <= width + 1,
                'module control escapes viewport at ' + width + ': ' + JSON.stringify(box));
        }
    }
    await page.setViewportSize({ width: 360, height: 800 });
    console.log('Passed PROJ-001 multi-module import, navigation, rename, reload and rejection checks');
}

async function pixelWorkbench(page) {
    await freshPage(page);
    await page.click('#dev');
    await page.getByText('Framebuffer workbench', { exact: true }).click();
    await page.click('#pixelDemo');
    const tiles = page.locator('.pixelWorkbench .pixelTile');
    await tiles.nth(15).waitFor();
    assert.equal(await tiles.count(), 16);
    const pixels = await page.locator('#pixelImage').evaluate(async image => {
        await image.decode();
        const canvas = document.createElement('canvas');
        canvas.width = canvas.height = 4;
        const ctx = canvas.getContext('2d');
        ctx.drawImage(image, 0, 0, 4, 4);
        return Array.from(ctx.getImageData(0, 0, 4, 4).data);
    });
    assert.deepEqual(pixels.slice(20, 24), [249, 149, 73, 255]);
    assert.deepEqual(pixels.slice(16, 20), [0, 0, 0, 0]);
    assert.equal(pixels[39], 128);
    assert(pixels.slice(36, 39).every((channel, i) => Math.abs(channel - [80, 207, 183][i]) <= 1));
    await tiles.nth(9).focus();
    assert.match(await page.textContent('#pixelSelected'), /byte 44.*RGBA 80, 207, 183, 128/);
    await tiles.nth(6).press('Enter');
    const expected = await page.textContent('#pixelHash');
    assert.match(await page.textContent('#pixelNotice'), /Painted and recorded at tick 0/);
    await page.setViewportSize({ width: 320, height: 800 });
    await page.click('#pixelReplay');
    assert.match(await page.textContent('#pixelNotice'), /Replay matched/);
    assert.equal(await page.textContent('#pixelHash'), expected);
    await page.click('#pixelDemo');
    await tiles.nth(6).tap();
    assert.equal(await page.textContent('#pixelHash'), expected);
    assert(await page.evaluate(() => document.documentElement.scrollWidth <= innerWidth));
    await page.setViewportSize({ width: 360, height: 800 });
    await freshPage(page);
    console.log('Passed GFX-001 and INPUT-001 visible pixels, inspection, keyboard/touch parity and resize replay');
}

async function developer(page) {
    const click = id => page.click('#' + id);
    const select = (id, value) => page.selectOption('#' + id, String(value));
    await click('dev');
    await page.fill('#search', 'missing');
    await page.getByText('No matching instructions').waitFor();
    await page.fill('#search', 'DoUbLe');
    assert.equal(await page.locator('.palette button:visible').count(), 4);
    await page.fill('#search', '');
    await page.fill('#imm', '65536');
    await click('op11');
    assert.match(await page.innerText('.override .feedback'), /65535/);
    await page.fill('#imm', '1.5');
    await click('op11');
    assert.equal(await page.locator('.row:visible').count(), 0);
    await page.fill('#imm', '32769');
    await select('dst', 1);
    await page.dragAndDrop('#op11', '#drop');
    await select('dst', 0);
    await select('lhs', 1);
    await click('op17');
    await compareTracks(page, -32767);
    assert.equal(await page.textContent('#bits'), '00000001');
    await click('back');
    assert.equal(await page.textContent('#value'), '0');
    assert.equal(await page.textContent('.other span'), '32769');
    await pieceAt(page, 2).click();
    await click('op12');
    await rvAt(page, 2).click();
    assert.match(await page.innerText('.override .feedback'), /matching inputs/);
    await pieceAt(page, 2).click();
    await select('rhs', 1);
    await click('op12');
    await rvAt(page, 2).click();
    assert.match(await page.textContent('#source'), /riscv64 => slli r0, r1, 1/);
    await compareTracks(page, 65538);
    await armAt(page, 2).click();
    assert.match(await page.textContent('#source'), /aarch64 => lsl r0, r1, #1/);
    await compareTracks(page, 65538);
    await downloadSource(page);
    await page.getByText('Local target comparison', { exact: true }).click();
    await click('prepareNativeExport');
    const nativeDownload = page.waitForEvent('download');
    await click('nativeExport');
    const nativeFile = await nativeDownload;
    assert.equal(nativeFile.suggestedFilename(), 'shipment.native.json');
    const bundle = JSON.parse(readFileSync(await nativeFile.path(), 'utf8'));
    assert.equal(bundle.schema, 1);
    assert.equal(bundle.projectId, 'main');
    assert.equal(bundle.source, await page.textContent('#source'));
    assert.equal(bundle.revision, Number(await page.getAttribute('#modelRevision', 'data-model-revision')));
    const bytes = Buffer.from(bundle.source);
    const targetSpan = bundle.spans.find(span => span.target === 'riscv64');
    assert.match(bytes.subarray(targetSpan.start, targetSpan.end).toString(), /riscv64 => slli r0, r1, 1/);
    await pieceAt(page, 2).dragTo(pieceAt(page, 1));
    await page.locator('#nativeExport').waitFor({ state: 'hidden' });
    await page.getByText('Local target comparison', { exact: true }).click();
    console.log('Passed native export download, portable source-map offsets and invalidation on edit');
    assert.equal(await armAt(page, 1).evaluate(el => el.classList.contains('chosen')), true);
    assert.equal(await rvAt(page, 1).evaluate(el => el.classList.contains('chosen')), true);
    await click('undo');
    const withOverrides = await page.textContent('#source');
    await click('targets');
    await click('rvToggle');
    assert.equal(await rvAt(page, 2).isVisible(), false);
    assert.equal(await page.locator('.native:visible').count(), 2);
    assert.equal(await page.textContent('#source'), withOverrides);
    await click('targets');
    await click('rvToggle');
    await rvAt(page, 2).click();
    assert.doesNotMatch(await page.textContent('#source'), /riscv64/);
    await compareTracks(page, 65538);
    await armAt(page, 2).click();
    assert.doesNotMatch(await page.textContent('#source'), /site|targ \{/);
    await compareTracks(page, 65538);
    await select('rhs', 0);
    for (const [id, expected] of [['op13',32769], ['op14',0], ['op15',32769], ['op16',32769]]) {
        await pieceAt(page, 2).click();
        await click(id);
        await compareTracks(page, expected);
    }
    await click('clear');
    await page.fill('#imm', '9');
    await click('op19');
    await compareTracks(page, 18);
    await click('clear');

    await click('op11');
    await select('lhs', 0);
    await click('op18');
    await compareTracks(page, 18);
    await click('op28');
    await compareTracks(page, 36);
    await page.getByText('Block library', { exact: true }).click();
    assert.equal(await page.isVisible('#search'), false);
}

// EDIT-001: ordered identities across UI gestures, replacement undo/redo,
// override retention, selection by ID and redo-branch discard.
async function editModel(page) {
    const click = id => page.click('#' + id);
    const waitSource = text => page.waitForFunction(
        value => document.querySelector('#source')?.textContent.includes(value),
        text,
        { timeout: 5000 }
    );
    const revision = async () => Number(await page.getAttribute('#modelRevision', 'data-model-revision'));
    const blockId = async id => rowAt(page, id).locator('.rowId').textContent();

    await freshPage(page);
    await page.waitForFunction(
        () => document.querySelector('#source')?.textContent.includes('shipment:'),
        undefined,
        { timeout: 15000 }
    );
    await click('dev');

    // A = MOV 6, B = ADD self, C = MOV 9.
    await click('mov');
    await waitSource('mov r0, 6');
    const idA = await blockId(1);
    await click('add');
    await waitSource('add r0, r0, r0');
    const idB = await blockId(2);
    await click('nine');
    await waitSource('mov r0, 9');
    const idC = await blockId(3);
    assert.notEqual(idA, idB);
    assert.notEqual(idB, idC);
    assert.notEqual(idA, idC);

    // Override B on both targets while keeping its identity.
    await pieceAt(page, 2).click();
    await click('targets');
    await click('armToggle');
    await click('targets');
    await click('rvToggle');
    await armAt(page, 2).click();
    await waitSource('aarch64 => lsl r0, r0, #1');
    await rvAt(page, 2).click();
    await waitSource('riscv64 => slli r0, r0, 1');
    assert.equal(await blockId(2), idB);

    // A,C,B identity fixture: move C (block 3) before B (block 2).
    await pieceAt(page, 3).dragTo(pieceAt(page, 2));
    await page.waitForFunction(
        ([c, b]) => {
            const ids = Array.from(document.querySelectorAll('.row .rowId')).map(el => el.textContent);
            return ids[1] === c && ids[2] === b;
        },
        [idC, idB],
        { timeout: 5000 }
    );
    assert.equal(await blockId(1), idA);
    let sourceText = await page.textContent('#source');
    assert.ok(sourceText.indexOf('mov r0, 9') < sourceText.indexOf('add r0, r0, r0'));
    assert.match(sourceText, /aarch64 => lsl r0, r0, #1/);
    assert.match(sourceText, /riscv64 => slli r0, r0, 1/);

    // Replace A with MOV 17 (preserving its ID), undo, then redo. Redo must
    // restore both B's overrides and the selection anchored to A's identity.
    const beforeReplace = await revision();
    await pieceAt(page, 1).click();
    await page.fill('#imm', '17');
    await click('op11');
    await waitSource('mov r0, 17');
    assert.equal(await revision(), beforeReplace + 1);
    assert.equal(await blockId(1), idA);
    assert.equal(await blockId(2), idC);
    assert.equal(await blockId(3), idB);

    await click('undo');
    await waitSource('mov r0, 6');
    sourceText = await page.textContent('#source');
    assert.match(sourceText, /aarch64 => lsl r0, r0, #1/);
    assert.match(sourceText, /riscv64 => slli r0, r0, 1/);
    assert.equal(await rowAt(page, 1).evaluate(el => el.classList.contains('selectedRow')), true);
    assert.equal(await blockId(1), idA);

    await click('redo');
    await waitSource('mov r0, 17');
    sourceText = await page.textContent('#source');
    assert.match(sourceText, /aarch64 => lsl r0, r0, #1/);
    assert.match(sourceText, /riscv64 => slli r0, r0, 1/);
    assert.equal(await rowAt(page, 1).evaluate(el => el.classList.contains('selectedRow')), true);
    assert.equal(await blockId(1), idA);
    assert.equal(await blockId(2), idC);
    assert.equal(await blockId(3), idB);
    assert.equal(await page.getAttribute('article.source', 'data-model-count'), '3');
    assert.equal(await page.getAttribute('article.source small', 'data-model-error'), '');

    // Undo, make a new edit, then try redo: the obsolete branch is discarded.
    await click('undo');
    await waitSource('mov r0, 6');
    await pieceAt(page, 1).click();
    await page.fill('#imm', '5');
    await click('op11');
    await waitSource('mov r0, 5');
    await click('redo');
    await page.waitForTimeout(100);
    assert.match(await page.textContent('#source'), /mov r0, 5/);
    assert.doesNotMatch(await page.textContent('#source'), /mov r0, 17/);
    assert.match(await page.innerText('.override .feedback'), /No later edit/);
}

// RUN-001: execution state is independent of view changes and invalidated by
// a program edit; prefix replay still exposes ordered step/back/run results.
async function executionView(page) {
    const waitValue = value => page.waitForFunction(
        x => document.querySelector('#value')?.textContent === String(x),
        value,
        { timeout: 5000 }
    );
    const revision = async () => Number(await page.getAttribute('#modelRevision', 'data-model-revision'));

    await freshPage(page);
    await page.waitForFunction(
        () => document.querySelector('#value')?.textContent === '0',
        undefined,
        { timeout: 15000 }
    );
    await page.click('#dev');
    await page.click('#mov');
    await page.click('#add');
    await page.click('#run');
    await waitValue(12);
    assert.match(await page.innerText('.status'), /Executed 2 \/ 2/);
    const revBefore = await revision();

    // View changes (target tracks, search, mode switches) do not invalidate
    // execution state or advance the program revision.
    await page.click('#targets');
    await page.click('#armToggle');
    await page.click('#targets');
    await page.click('#rvToggle');
    await page.fill('#search', 'double');
    await page.click('#academy');
    await page.click('#dev');
    assert.equal(await page.textContent('#value'), '12');
    assert.match(await page.innerText('.status'), /Executed 2 \/ 2/);
    assert.equal(await revision(), revBefore);

    // Back and step replay ordered prefixes through the execution module.
    await page.click('#back');
    await waitValue(6);
    assert.match(await page.innerText('.status'), /Executed 1 \/ 2/);
    await page.click('#step');
    await waitValue(12);
    assert.match(await page.innerText('.status'), /Executed 2 \/ 2/);

    // A program edit invalidates execution history and advances revision once.
    await page.fill('#search', '');
    await pieceAt(page, 1).click();
    await page.fill('#imm', '7');
    await page.click('#op11');
    await waitValue(0);
    assert.match(await page.innerText('.status'), /Executed 0 \/ 2/);
    assert.equal(await revision(), revBefore + 1);
    await page.click('#run');
    await waitValue(14);
    assert.match(await page.innerText('.status'), /Executed 2 \/ 2/);
}

// UI-001: bounded virtual rows, positive growth, offscreen patching, a stable
// identity moved a hundred places, outside-canvas cancellation and the explicit
// 512-instruction display limit.
async function uiWindow(page) {
    const click = id => page.click('#' + id);
    const source = () => page.textContent('#source');
    const count = () => page.getAttribute('article.source', 'data-model-count');
    const rowCount = () => page.locator('.row:visible').count();
    const scrollDrop = where => page.evaluate(target => {
        const drop = document.getElementById('drop');
        drop.scrollTop = target === 'bottom' ? drop.scrollHeight : 0;
    }, where);
    const waitRowNumber = n => page.waitForFunction(
        value => Array.from(document.querySelectorAll('.row .rowNo')).some(el => el.textContent === String(value)),
        n,
        { timeout: 10000 }
    );

    await freshPage(page);
    await page.waitForFunction(
        () => document.querySelector('#value')?.textContent === '0',
        undefined,
        { timeout: 15000 }
    );
    await click('dev');

    // A fifth insertion is accepted through the UI; the old four-block
    // rejection is gone.
    for (let i = 0; i < 5; i++) await click('mov');
    await page.waitForFunction(
        () => document.querySelector('article.source')?.getAttribute('data-model-count') === '5',
        undefined,
        { timeout: 10000 }
    );
    assert.equal(await rowCount(), 5);
    assert.equal(((await source()).match(/    mov r0, 6/g) || []).length, 5);
    assert.doesNotMatch(await page.innerText('.override .feedback'), /Full/);

    // Dropping outside the canvas cancels without inserting or changing bytes.
    await click('clear');
    await click('mov');
    await click('add');
    await page.waitForFunction(
        () => document.querySelector('article.source')?.getAttribute('data-model-count') === '2'
    );
    const beforeOutside = await source();
    await page.locator('#add').dragTo(page.locator('header'));
    await page.waitForTimeout(150);
    assert.equal(await count(), '2');
    assert.equal(await source(), beforeOutside);

    // Build a hundred instructions through the real palette button, then
    // confirm only a bounded window is rendered.
    await click('clear');
    await page.evaluate(() => {
        const mov = document.querySelector('#mov');
        for (let i = 0; i < 99; i++) mov.click();
    });
    await click('nine');
    await page.waitForFunction(
        () => document.querySelector('article.source')?.getAttribute('data-model-count') === '100',
        undefined,
        { timeout: 30000 }
    );
    const windowed = await rowCount();
    assert(windowed < 100 && windowed >= 4, 'virtual window must be bounded: ' + windowed);

    // Hidden target profiles survive a virtual scroll; enabling both then
    // scrolling again exposes target cells without altering authored source.
    const beforeTracks = await source();
    await scrollDrop('bottom');
    await waitRowNumber(100);
    assert.equal(await page.locator('.armOverride:visible').count(), 0);
    assert.equal(await page.locator('.rvOverride:visible').count(), 0);
    assert.equal(await source(), beforeTracks);
    for (const id of ['armToggle', 'rvToggle']) {
        await click('targets');
        await click(id);
    }
    await scrollDrop('bottom');
    await waitRowNumber(100);
    assert((await page.locator('.armOverride:visible').count()) > 0);
    assert((await page.locator('.rvOverride:visible').count()) > 0);
    assert.equal(await source(), beforeTracks);

    // The hundredth instruction (MOV 9) moves to the start, keeps its stable
    // ID, and the anchor link scrolls the native viewport to the top.
    await scrollDrop('bottom');
    await waitRowNumber(100);
    const lastRow = page.locator('.row:visible').last();
    assert.equal(await lastRow.locator('.piece').innerText(), 'mov r0, 9');
    const movedId = await lastRow.locator('.rowId').textContent();
    await lastRow.locator('.piece').click();
    await click('first');
    await page.waitForFunction(
        id => document.querySelector('.row .rowId')?.textContent === id,
        movedId,
        { timeout: 10000 }
    );
    assert.equal(await page.locator('.row:visible').first().locator('.piece').innerText(), 'mov r0, 9');
    assert.equal(await page.locator('.row:visible').first().locator('.rowId').textContent(), movedId);
    assert.match(await source(), /shipment:\n    mov r0, 9/);
    assert.equal(await page.evaluate(() => document.getElementById('drop').scrollTop), 0);

    // Patch the hundredth instruction while it is at the far end of the
    // virtual window, then run all one hundred instructions to 12.
    await scrollDrop('bottom');
    await waitRowNumber(100);
    const endRow = page.locator('.row:visible').last();
    const endId = await endRow.locator('.rowId').textContent();
    await endRow.locator('.piece').click();
    await page.fill('#editNumber', '12');
    await click('applyEdit');
    await page.waitForFunction(
        () => document.querySelector('#source')?.textContent.includes('    mov r0, 12\n    ret'),
        undefined,
        { timeout: 10000 }
    );
    assert.equal(await page.locator('.row:visible').last().locator('.rowId').textContent(), endId);
    await click('run');
    await page.waitForFunction(
        () => document.querySelector('#value')?.textContent === '12',
        undefined,
        { timeout: 10000 }
    );
    assert.match(await page.innerText('.status'), /Executed 100 \/ 100/);

    // Scrolling is a view change: execution readouts do not reset.
    await scrollDrop('top');
    await page.waitForTimeout(150);
    assert.equal(await page.textContent('#value'), '12');
    assert.match(await page.innerText('.status'), /Executed 100 \/ 100/);

    // A draft survives scrolling away and can be cancelled without touching
    // the document.
    await scrollDrop('top');
    await waitRowNumber(1);
    const firstRow = page.locator('.row:visible').first();
    await firstRow.locator('.piece').click();
    await page.fill('#editNumber', '7');
    const beforeCancel = await source();
    await scrollDrop('bottom');
    await waitRowNumber(100);
    assert.equal(await page.inputValue('#editNumber'), '7');
    assert.equal(await source(), beforeCancel);
    await click('cancel');
    await page.waitForFunction(() => !document.querySelector('.operandPanel')?.offsetParent);
    assert.equal(await source(), beforeCancel);
    assert.equal(await page.locator('.row.selectedRow').count(), 0);

    // Explicit resource limit: the UI accepts exactly 512 and rejects the next
    // insertion with a visible diagnostic instead of silently truncating.
    await click('clear');
    await page.evaluate(() => {
        const mov = document.querySelector('#mov');
        for (let i = 0; i < 512; i++) mov.click();
    });
    await page.waitForFunction(
        () => document.querySelector('article.source')?.getAttribute('data-model-count') === '512',
        undefined,
        { timeout: 30000 }
    );
    const fullSource = await source();
    await click('mov');
    await page.waitForFunction(
        () => document.querySelector('.override .feedback')?.textContent.includes('512 maximum'),
        undefined,
        { timeout: 10000 }
    );
    assert.equal(await count(), '512');
    assert.equal(await source(), fullSource);

    // The full 512-instruction UI limit must autosave, reload, export and
    // paste-import without the old JSON-parser guard or transaction snapshots.
    await page.waitForFunction(
        () => (document.querySelector('.saveStrip')?.textContent || '').includes('Saved'),
        undefined,
        { timeout: 30000 }
    );
    assert.equal(await count(), '512');
    if (!(await page.locator('details.projectIO').evaluate(el => el.open))) {
        await page.locator('details.projectIO summary').click();
    }
    const downloadPromise = page.waitForEvent('download');
    await page.click('#projectDownload');
    const downloaded = await downloadPromise;
    assert.equal(downloaded.suggestedFilename(), 'project.assemblock');
    const exported = readFileSync(await downloaded.path(), 'utf8');
    const parsed = JSON.parse(exported);
    assert.equal(parsed.modules[0].bodies[0].instructions.length, 512);

    await reloadPage(page);
    await page.waitForFunction(
        () => document.querySelector('article.source')?.getAttribute('data-model-count') === '512',
        undefined,
        { timeout: 30000 }
    );
    assert.equal(await source(), fullSource);

    if (!(await page.locator('details.projectIO').evaluate(el => el.open))) {
        await page.locator('details.projectIO summary').click();
    }
    await click('clear');
    await page.waitForFunction(
        () => document.querySelector('article.source')?.getAttribute('data-model-count') === '0',
        undefined,
        { timeout: 15000 }
    );
    await page.fill('#importProject', exported);
    await page.waitForTimeout(80);
    await page.click('#importProjectBtn');
    await page.waitForFunction(
        () => {
            const notice = document.querySelector('.ioNotice')?.textContent || '';
            const count = document.querySelector('article.source')?.getAttribute('data-model-count');
            return notice.includes('Project validated and imported') && count === '512';
        },
        undefined,
        { timeout: 30000 }
    );
    assert.equal(await source(), fullSource);
    await page.waitForFunction(
        () => (document.querySelector('.saveStrip')?.textContent || '').includes('Saved'),
        undefined,
        { timeout: 30000 }
    );
    await reloadPage(page);
    await page.waitForFunction(
        () => document.querySelector('article.source')?.getAttribute('data-model-count') === '512',
        undefined,
        { timeout: 30000 }
    );
    assert.equal(await source(), fullSource);

    // Portrait and desktop both keep rows inside the canvas without document
    // overflow.
    for (const [width, height] of [[390, 844], [1280, 900]]) {
        await page.setViewportSize({ width, height });
        await page.waitForTimeout(250);
        assert(await page.evaluate(() => {
            const drop = document.getElementById('drop');
            const row = document.querySelector('.row');
            if (!drop || !row) return true;
            const db = drop.getBoundingClientRect();
            const rb = row.getBoundingClientRect();
            return document.documentElement.scrollWidth <= innerWidth
                && rb.left >= db.left - 1 && rb.right <= db.right + 1;
        }), 'layout overflow at ' + width + 'x' + height);
    }
}

// ISA-002: width-aware calculator controls, presets, flags, unsupported
// configurations and export refusal in the real browser.
// REG-001: validated register banks drive the inspector rows and operand
// option labels. Only tracked r0/r1 carry live values; aliases, ranges, ABI
// roles and reserved locations are metadata.
async function registerBanks(page) {
    const click = id => page.click('#' + id);
    const waitOptions = expected => page.waitForFunction(
        value => Array.from(document.querySelectorAll('#dst option')).map(o => o.textContent.trim()).join('|') === value,
        expected,
        { timeout: 5000 }
    );
    await freshPage(page);
    await page.waitForFunction(
        () => document.querySelector('#value')?.textContent === '0',
        undefined,
        { timeout: 15000 }
    );
    await click('dev');

    assert.equal(await page.locator('.regRow').count(), 3);
    assert.deepEqual(await page.locator('.regRow .regIdentity b').allTextContents(), ['0', '0', '0']);
    assert.deepEqual(await page.locator('#dst option').allTextContents(), ['r0', 'r1', 'r2']);
    assert.equal(await page.locator('.armBank:visible').count(), 0);
    assert.equal(await page.locator('.rvBank:visible').count(), 0);
    assert.equal(await page.locator('.bankReserved:visible').count(), 0);
    assert(await page.isVisible('#liveRegister0'));
    assert.equal(await page.locator('.tileAlias:visible').count(), 0);
    assert(!(await page.isVisible('.registerExtras')));

    // The generated inspector highlights the logical row for the last
    // committed write: MOV r0,6 then MOV r1,6 leaves r1 highlighted.
    await click('mov');
    await page.selectOption('#dst', '1');
    await click('op11');
    await page.selectOption('#dst', '0');
    await click('run');
    await page.waitForFunction(
        () => document.querySelector('#value')?.textContent === '6'
            && document.querySelector('.other span')?.textContent === '6',
        undefined,
        { timeout: 5000 }
    );
    assert.equal(await page.locator('.regRow.written').count(), 1);
    assert.equal(await page.locator('.regRow').nth(0).evaluate(el => el.classList.contains('written')), false);
    assert.equal(await page.locator('.regRow').nth(1).evaluate(el => el.classList.contains('written')), true);
    assert.equal(await page.textContent('.regRow.written .regIdentity b'), '6');
    assert.equal(await page.textContent('.registerTile.written #liveRegister1'), '6');

    // AArch64: logical r0/r1 map to x0/x1 and overlapping w0/w1 aliases.
    await click('targets');
    await click('armToggle');
    await waitOptions('r0 · x0 (w0)|r1 · x1 (w1)|r2 · x2 (w2)');
    assert.equal(await page.locator('.armBank:visible').count(), 3);
    assert.deepEqual(await page.locator('.armBank b').allTextContents(), ['x0', 'x1', 'x2']);
    assert.deepEqual(await page.locator('.armBank small').allTextContents(), [
        'w0 · 0–63 · arg 0 / ret 0 · caller',
        'w1 · 0–63 · arg 1 / ret 1 · caller',
        'w2 · 0–63 · arg 2 · caller',
    ]);
    assert.equal(await page.locator('.bankReserved:visible').innerText(),
        'AArch64 · AAPCS64 · reserved: x18, sp, xzr, pc');

    // RV64: the same logical inputs map to a0/a1 with x10/x11 aliases.
    await click('targets');
    await click('rvToggle');
    await waitOptions('r0 · x0 (w0) · a0 (x10)|r1 · x1 (w1) · a1 (x11)|r2 · x2 (w2) · a2 (x12)');
    assert.equal(await page.locator('.rvBank:visible').count(), 3);
    assert.deepEqual(await page.locator('.tileAlias:visible b').allTextContents(), ['x0', 'a0', 'x1', 'a1', 'x2', 'a2']);
    await page.locator('.registerExtras summary').click();
    assert.match(await page.locator('.registerExtras').innerText(), /AArch64.*NZCV/s);
    assert.match(await page.locator('.registerExtras').innerText(), /RV64.*ra/s);
    await page.locator('.registerExtras summary').click();

    assert.deepEqual(await page.locator('.rvBank b').allTextContents(), ['a0', 'a1', 'a2']);
    assert.deepEqual(await page.locator('.rvBank small').allTextContents(), [
        'x10 · 0–63 · arg 0 / ret 0 · caller',
        'x11 · 0–63 · arg 1 / ret 1 · caller',
        'x12 · 0–63 · arg 2 · caller',
    ]);
    const reserved = await page.locator('.bankReserved:visible').allInnerTexts();
    assert.equal(reserved.length, 2);
    assert(reserved.some(text => text.includes('AArch64 · AAPCS64 · reserved: x18, sp, xzr, pc')));
    assert(reserved.some(text => text.includes('RV64 · LP64 · reserved: zero, sp, gp, tp, pc')));
    assert.match(await page.locator('.registerTile').first().innerText(), /x0[\s\S]*a0/);

    // Portrait and desktop keep generated chips inside the inspector without
    // document overflow.
    for (const width of [320, 390, 1280]) {
        await page.setViewportSize({ width, height: 844 });
        await page.waitForTimeout(150);
        const geometry = await page.evaluate(() => {
            const bank = document.querySelector('.bank').getBoundingClientRect();
            const chips = Array.from(document.querySelectorAll('.regChip')).map(el => el.getBoundingClientRect());
            return {
                overflow: document.documentElement.scrollWidth > innerWidth,
                outside: chips.some(rect => rect.left < bank.left - 1 || rect.right > bank.right + 1),
            };
        });
        assert.equal(geometry.overflow, false, 'document overflow at ' + width);
        assert.equal(geometry.outside, false, 'register chips escape inspector at ' + width);
    }
    await page.setViewportSize({ width: 390, height: 844 });
    console.log('Passed profile register banks, aliases, ABI metadata and last-write highlight checks');
}

async function calculatorView(page) {
    const click = id => page.click('#' + id);
    const waitText = (selector, expected) => page.waitForFunction(
        ([sel, value]) => document.querySelector(sel)?.textContent.trim() === value,
        [selector, expected],
        { timeout: 5000 }
    );
    const waitIncludes = (selector, expected) => page.waitForFunction(
        ([sel, value]) => (document.querySelector(sel)?.textContent || '').includes(value),
        [selector, expected],
        { timeout: 5000 }
    );

    await freshPage(page);
    await page.waitForFunction(
        () => document.querySelector('#value')?.textContent === '0',
        undefined,
        { timeout: 15000 }
    );
    await click('dev');
    assert.equal(await page.textContent('#wideBits'), '0'.repeat(32));
    assert.equal(await page.textContent('#wideHex span'), '00000000');
    assert.equal(await page.textContent('#supportText'), 'Calculator: 32-bit signed · export ok');
    assert.equal(await page.getAttribute('#download', 'href').then(href => href.startsWith('data:text/plain')), true);

    // 255 + 1 wraps at eight bits and carries out.
    await click('preset255x8');
    await waitText('#value', '0');
    await waitIncludes('#supportText', '8-bit unsigned');
    assert.equal(await page.textContent('#unsignedValue'), '0');
    assert.equal(await page.textContent('#wideHex span'), '00');
    assert.equal(await page.textContent('#wideBits'), '00000000');
    assert.equal(await page.textContent('#carryFlag'), '1 · set');
    assert.equal(await page.textContent('#overflowFlag'), '0 · clear');
    const source8 = await page.textContent('#source');
    assert.match(source8, /mov r0, 255\n    mov r1, 1\n    add r0, r0, r1/);
    assert(await page.locator('#width8').evaluate(el => el.classList.contains('chosen')));
    assert(await page.locator('#modeUnsigned').evaluate(el => el.classList.contains('chosen')));

    // The same program reaches 256 at sixteen bits. Changing width rewinds
    // execution until Run replays it under the new interpretation.
    await click('width16');
    await waitText('#value', '0');
    await waitIncludes('#supportText', '16-bit unsigned');
    assert.equal(await page.textContent('#wideBits'), '0'.repeat(16));
    assert.equal(await page.textContent('#source'), source8);
    await click('run');
    await waitText('#value', '256');
    assert.equal(await page.textContent('#unsignedValue'), '256');
    assert.equal(await page.textContent('#wideHex span'), '0100');
    assert.equal(await page.textContent('#wideBits'), '0000000100000000');
    assert.equal(await page.textContent('#carryFlag'), '0 · clear');
    assert.equal(await page.textContent('#overflowFlag'), '0 · clear');

    // Signed 127 + 1 is a separate overflow result, not an unsigned carry.
    await click('preset127x8');
    await waitText('#value', '-128');
    await waitIncludes('#supportText', '8-bit signed');
    assert.equal(await page.textContent('#signedValue'), '-128');
    assert.equal(await page.textContent('#unsignedValue'), '128');
    assert.equal(await page.textContent('#wideHex span'), '80');
    assert.equal(await page.textContent('#wideBits'), '10000000');
    assert.equal(await page.textContent('#carryFlag'), '0 · clear');
    assert.equal(await page.textContent('#overflowFlag'), '1 · set');
    const sourceSigned = await page.textContent('#source');
    assert.match(sourceSigned, /mov r0, 127\n    mov r1, 1\n    add r0, r0, r1/);

    // The same signed boundary at sixteen bits does not overflow.
    await click('preset127x16');
    await waitText('#value', '128');
    await waitIncludes('#supportText', '16-bit signed');
    assert.equal(await page.textContent('#carryFlag'), '0 · clear');
    assert.equal(await page.textContent('#overflowFlag'), '0 · clear');

    // Arithmetic shift fills from the sign bit and leaves undefined flags as —.
    await click('presetSarM4');
    await waitText('#value', '-2');
    await waitIncludes('#supportText', '8-bit signed');
    assert.equal(await page.textContent('#unsignedValue'), '254');
    assert.equal(await page.textContent('#wideHex span'), 'FE');
    assert.equal(await page.textContent('#wideBits'), '11111110');
    assert.equal(await page.textContent('#carryFlag'), '—');
    assert.equal(await page.textContent('#overflowFlag'), '—');
    assert.match(await page.textContent('#source'), /mov r0, 252\n    mov r1, 1\n    sar r0, r0, r1/);

    // 64-bit evaluation is explicitly unsupported, faults on Run and refuses
    // export without producing a download.
    await click('width64');
    await waitIncludes('#supportText', '64-bit evaluation is not implemented');
    assert.equal(await page.textContent('#wideBits'), '—');
    assert.equal(await page.textContent('#wideHex span'), '—');
    assert.equal(await page.textContent('#unsignedValue'), '—');
    assert.match(await page.innerText('#download'), /Export refused/);
    assert.equal(await page.getAttribute('#download', 'href'), '#');
    let downloads = 0;
    const countDownload = () => { downloads += 1; };
    page.on('download', countDownload);
    await click('download');
    await page.waitForTimeout(200);
    page.off('download', countDownload);
    assert.equal(downloads, 0);
    assert.match(await page.innerText('.override .feedback'), /Export refused/);
    await click('run');
    await waitIncludes('.override .feedback', 'unsupported-width');

    // 32-bit unsigned is also explicitly unsupported; signed 32 restores the
    // legacy default and re-enables export.
    await click('width32');
    await waitIncludes('#supportText', '32-bit signed');
    await click('modeUnsigned');
    await waitIncludes('#supportText', 'Unsigned 32-bit input ranges are not implemented');
    assert.match(await page.innerText('#download'), /Export refused/);
    assert.equal(await page.getAttribute('#download', 'href'), '#');
    await click('run');
    await waitIncludes('.override .feedback', 'unsupported-signedness');
    await click('modeSigned');
    await waitIncludes('#supportText', '32-bit signed');
    assert.equal(await page.getAttribute('#download', 'href').then(href => href.startsWith('data:text/plain')), true);

    // Portrait and desktop keep the controls and wide bit display inside the
    // viewport without clipped labels.
    for (const width of [320, 390, 1280]) {
        await page.setViewportSize({ width, height: 844 });
        await page.waitForTimeout(150);
        const geometry = await page.evaluate(() => {
            const calc = document.querySelector('.calculator');
            const cr = calc.getBoundingClientRect();
            const clipped = [];
            for (const el of calc.querySelectorAll('button, code, strong, .wordGroup, .wordRead > div, .wordFlags > div')) {
                if (el.scrollWidth > el.clientWidth + 1) clipped.push(el.id || el.className || el.tagName);
            }
            return { overflow: document.documentElement.scrollWidth > innerWidth, left: cr.left, right: cr.right, clipped };
        });
        assert.equal(geometry.overflow, false, 'document overflow at ' + width);
        assert(geometry.left >= 0 && geometry.right <= width + 1, 'calculator overflow at ' + width);
        assert.deepEqual(geometry.clipped, [], 'clipped controls at ' + width + ': ' + geometry.clipped.join(','));
    }
    await page.setViewportSize({ width: 390, height: 844 });
    console.log('Passed width-aware calculator preset, flag and export-refusal checks');
}

async function bitBuilder(page) {
    const click = id => page.click('#' + id);
    const waitText = (selector, expected) => page.waitForFunction(
        ([sel, value]) => document.querySelector(sel)?.textContent.trim() === value,
        [selector, expected],
        { timeout: 15000 }
    );
    await page.setViewportSize({ width: 390, height: 844 });
    await freshPage(page);
    await click('dev');
    await click('width8');
    await click('modeUnsigned');
    await compose(page, 'MOV', { Dst: 0, Number: 38 });
    await click('run');
    await waitText('#value', '38');
    await waitText('#bitLabHex', '26');
    await page.waitForFunction(
        () => document.querySelector('#bitLabBinary')?.textContent === '00100110',
        undefined,
        { timeout: 15000 }
    );
    assert.equal(await page.locator('#bitLab .bitNibble').count(), 2);
    assert.equal(await page.locator('#bitLab .bitNibble').nth(0).locator('small').textContent(), 'Byte 0 · bits 7–4');
    assert.equal(await page.locator('#bitLab .bitNibble').nth(0).locator('code').textContent(), '2');
    assert.equal(await page.locator('#bitLab .bitNibble').nth(1).locator('small').textContent(), 'Byte 0 · bits 3–0');
    assert.equal(await page.locator('#bitLab .bitNibble').nth(1).locator('code').textContent(), '6');
    assert.equal(await page.locator('#bitLab .bitTile').count(), 8);
    assert.equal(await page.locator('#bitLab .bitTile').nth(2).getAttribute('aria-label'), 'Bit 5, on');
    assert.equal(await page.locator('#bitLab .bitTile').nth(7).getAttribute('aria-label'), 'Bit 0, off');

    // Keyboard focus toggles one bit and does not edit the program or scores.
    const bit0 = page.locator('#bitLab .bitTile').nth(7);
    await bit0.focus();
    await page.keyboard.press('Space');
    await waitText('#bitLabHex', '27');
    assert.match(await page.innerText('#bitLabNotice'), /preview only/i);
    await page.keyboard.press('Enter');
    await waitText('#bitLabHex', '26');

    // Running the register-writing program drives the same tiles again.
    await click('run');
    await waitText('#bitLabHex', '26');

    // Wider displays preserve leading zeroes and a full 16-bit slice set.
    await click('width16');
    await click('run');
    await waitText('#value', '38');
    await page.waitForFunction(
        () => document.querySelector('#bitLabBinary')?.textContent === '0000000000100110',
        undefined,
        { timeout: 15000 }
    );
    await waitText('#bitLabHex', '0026');
    assert.equal(await page.locator('#bitLab .bitNibble').count(), 4);

    // 64-bit values are not silently sliced to 32 bits.
    await click('width64');
    assert(await page.isVisible('#bitLabUnavailable'));
    await waitText('#bitLabBinary', '—');
    assert.equal(await page.locator('#bitLab .bitNibble').count(), 0);

    await click('width8');
    await click('run');
    await waitText('#value', '38');
    await waitText('#bitLabHex', '26');
    for (const width of [320, 390, 1280]) {
        await page.setViewportSize({ width, height: 844 });
        await page.waitForTimeout(120);
        const geometry = await page.evaluate(() => {
            const lab = document.querySelector('#bitLab');
            const calc = document.querySelector('.calculator');
            if (!lab || !calc) return { missing: true };
            const lr = lab.getBoundingClientRect();
            const cr = calc.getBoundingClientRect();
            const nibbles = [...lab.querySelectorAll('.bitNibble')].map(el => el.getBoundingClientRect());
            return {
                missing: false,
                overflow: document.documentElement.scrollWidth > innerWidth,
                inside: lr.left >= cr.left - 1 && lr.right <= cr.right + 1,
                nibblesInside: nibbles.every(r => r.left >= lr.left - 1 && r.right <= lr.right + 1),
            };
        });
        assert.equal(geometry.missing, false, 'bit lab missing at ' + width);
        assert.equal(geometry.overflow, false, 'bit lab overflow at ' + width);
        assert.equal(geometry.inside, true, 'bit lab escapes calculator at ' + width);
        assert.equal(geometry.nibblesInside, true, 'bit nibble escapes at ' + width);
    }
    await page.setViewportSize({ width: 390, height: 844 });
    console.log('Passed bit builder: 0x26, nibbles, leading zeroes, focus, toggles and responsive layout');
}

// SAVE-002: local generations, reload, independent fork, explicit exchange and
// the visible unsaved/refusal/recovery states.
async function autosaveAndProjectIO(page) {
    const indexFor = id => `assemblock:v1:project:${id}:index`;
    const genFor = (id, generation) => `assemblock:v1:project:${id}:generation:${generation}`;
    const readJson = async key => JSON.parse(await page.evaluate(k => localStorage.getItem(k), key));
    const readText = key => page.evaluate(k => localStorage.getItem(k), key);
    const waitSaved = generation => page.waitForFunction(
        g => (document.querySelector('.saveStrip')?.textContent || '').includes('Saved · generation ' + g),
        generation,
        {timeout: 8000}
    );

    await freshPage(page);
    await page.waitForFunction(
        () => (document.querySelector('.saveStrip')?.textContent || '').includes('Local draft'),
        undefined,
        {timeout: 8000}
    );
    assert.equal(
        await page.getAttribute('#projectDownload', 'href').then(href => href.startsWith('data:application/json')),
        true,
        'a fresh draft must still offer explicit project export'
    );

    await page.click('#dev');
    await page.click('#mov');
    await waitSaved(1);
    await page.click('#add');
    await waitSaved(2);
    const adoptedSource = await page.textContent('#source');
    assert.match(adoptedSource, /mov r0, 6\n    add r0, r0, r0/);
    assert.deepEqual(await readJson(indexFor('main')), {schema: 1, current: 2, previous: 1});

    // Reload the draft from the newest verified local generation.
    await reloadPage(page);
    await page.waitForFunction(
        () => (document.querySelector('#source')?.textContent || '').includes('add r0, r0, r0'),
        undefined,
        {timeout: 8000}
    );
    assert.equal(await page.locator('.row:visible').count(), 2);
    assert.match(await page.innerText('.saveStrip'), /Saved · generation 2/);

    // Fork to a fresh namespace. Keep the original generation bytes to prove
    // that editing the fork never mutates the source project.
    if (!(await page.locator('details.projectIO').evaluate(el => el.open))) {
        await page.locator('details.projectIO summary').click();
    }
    const originalIndex = await readJson(indexFor('main'));
    const originalGen1 = await readText(genFor('main', 1));
    const originalGen2 = await readText(genFor('main', 2));
    await page.click('#forkProject');
    await page.waitForFunction(
        () => localStorage.getItem('assemblock:v1:active') === 'copy-1',
        undefined,
        {timeout: 8000}
    );
    assert.match(await page.innerText('.ioNotice'), /Forked to copy-1/);
    assert.deepEqual(await readJson(indexFor('main')), originalIndex);
    assert.equal(await readText(genFor('main', 1)), originalGen1);
    assert.equal(await readText(genFor('main', 2)), originalGen2);

    await page.click('#dev');
    await page.click('#nine');
    await waitSaved(2);
    assert.deepEqual(await readJson(indexFor('copy-1')), {schema: 1, current: 2, previous: 1});
    assert.deepEqual(await readJson(indexFor('main')), originalIndex);
    assert.equal(await readText(genFor('main', 2)), originalGen2);
    const forkSource = await page.textContent('#source');
    assert.match(forkSource, /mov r0, 9/);

    await reloadPage(page);
    await page.waitForFunction(
        () => (document.querySelector('#source')?.textContent || '').includes('mov r0, 9'),
        undefined,
        {timeout: 8000}
    );
    assert.equal(await page.evaluate(() => localStorage.getItem('assemblock:v1:active')), 'copy-1');
    assert.match(await page.innerText('.saveStrip'), /Saved · generation 2/);

    // Explicit export, malformed/future rejection without mutation, then a
    // valid round-trip through the paste import boundary.
    if (!(await page.locator('details.projectIO').evaluate(el => el.open))) {
        await page.locator('details.projectIO summary').click();
    }
    const downloadPromise = page.waitForEvent('download');
    await page.click('#projectDownload');
    const downloaded = await downloadPromise;
    assert.equal(downloaded.suggestedFilename(), 'project.assemblock');
    const exported = readFileSync(await downloaded.path(), 'utf8');
    const parsed = JSON.parse(exported);
    assert.equal(parsed.schema, 1);
    assert.equal(parsed.modules[0].bodies[0].instructions.length, 3);
    const sourceBeforeImport = await page.textContent('#source');
    const indexBeforeImport = await readJson(indexFor('copy-1'));

    await page.fill('#importProject', '{"schema":2}');
    await page.waitForTimeout(80);
    await page.click('#importProjectBtn');
    await page.waitForFunction(
        () => (document.querySelector('.ioNotice')?.textContent || '').includes('Import rejected'),
        undefined,
        {timeout: 8000}
    );
    assert.match(await page.innerText('.ioNotice'), /unsupported-schema/);
    assert.equal(await page.textContent('#source'), sourceBeforeImport);
    assert.deepEqual(await readJson(indexFor('copy-1')), indexBeforeImport);

    await page.fill('#importProject', exported);
    await page.waitForTimeout(80);
    await page.click('#importProjectBtn');
    await page.waitForFunction(
        () => (document.querySelector('.ioNotice')?.textContent || '').includes('Project validated and imported'),
        undefined,
        {timeout: 8000}
    );
    assert.equal(await page.textContent('#source'), sourceBeforeImport);
    const afterImport = await readJson(indexFor('copy-1'));
    assert.equal(afterImport.current, indexBeforeImport.current + 1);
    assert.equal(afterImport.previous, indexBeforeImport.current);

    // Quota denial: the in-memory edit remains, the stored pointer is untouched
    // and explicit export still points at a valid project.
    const indexBeforeQuota = await readJson(indexFor('copy-1'));
    await page.evaluate(() => {
        window.__savedSetItem = Storage.prototype.setItem;
        Storage.prototype.setItem = function () { throw new DOMException('full', 'QuotaExceededError'); };
    });
    await page.click('#clear');
    await page.waitForFunction(
        () => {
            const text = document.querySelector('.saveStrip')?.textContent || '';
            return text.includes('Unsaved') && text.includes('quota-or-denied');
        },
        undefined,
        {timeout: 8000}
    );
    assert.deepEqual(await readJson(indexFor('copy-1')), indexBeforeQuota);
    assert.equal(
        await page.getAttribute('#projectDownload', 'href').then(href => href.startsWith('data:application/json')),
        true,
        'quota failure must keep project export available'
    );
    await page.evaluate(() => { Storage.prototype.setItem = window.__savedSetItem; });
    console.log('Passed autosave reload, independent fork, project import/export and quota checks');
}

async function recoveryConflictAndLayout(page) {
    const indexFor = id => `assemblock:v1:project:${id}:index`;
    const genFor = (id, generation) => `assemblock:v1:project:${id}:generation:${generation}`;
    const readJson = async key => JSON.parse(await page.evaluate(k => localStorage.getItem(k), key));
    const waitSaved = generation => page.waitForFunction(
        g => (document.querySelector('.saveStrip')?.textContent || '').includes('Saved · generation ' + g),
        generation,
        {timeout: 8000}
    );

    await freshPage(page);
    await page.click('#dev');
    await page.click('#mov');
    await waitSaved(1);
    const previousSource = await page.textContent('#source');
    await page.click('#add');
    await waitSaved(2);

    // Truncate the current generation, reload and recover the previous copy.
    await page.evaluate(k => localStorage.setItem(k, '{"schema":1'), genFor('main', 2));
    await reloadPage(page);
    await page.waitForFunction(
        () => (document.querySelector('.recoveryNotice')?.textContent || '').includes('Recovered generation 1'),
        undefined,
        {timeout: 8000}
    );
    assert.equal(await page.textContent('#source'), previousSource);
    assert.deepEqual(await readJson(indexFor('main')), {schema: 1, current: 1, previous: 0});
    const recoveryDownload = page.waitForEvent('download');
    await page.click('#recoveryExport');
    const recoveryFile = await recoveryDownload;
    assert.equal(recoveryFile.suggestedFilename(), 'project.assemblock');

    // A stale in-memory writer must not overwrite a newer index pointer.
    await freshPage(page);
    await page.click('#dev');
    await page.click('#mov');
    await waitSaved(1);
    await page.evaluate(k => {
        const index = JSON.parse(localStorage.getItem(k));
        index.previous = index.current;
        index.current += 1;
        localStorage.setItem(k, JSON.stringify(index));
    }, indexFor('main'));
    await page.click('#nine');
    await page.waitForFunction(
        () => (document.querySelector('.saveStrip')?.textContent || '').includes('revision conflict'),
        undefined,
        {timeout: 8000}
    );
    const conflicted = await readJson(indexFor('main'));
    assert.equal(conflicted.current, 2, 'stale writer must leave the newer pointer intact');
    assert.equal(
        await page.getAttribute('#projectDownload', 'href').then(href => href.startsWith('data:application/json')),
        true,
        'conflict must leave the unsaved copy exportable'
    );

    // The new status and project I/O controls must fit portrait and desktop.
    if (!(await page.locator('details.projectIO').evaluate(el => el.open))) {
        await page.locator('details.projectIO summary').click();
    }
    for (const width of [320, 390, 1280]) {
        await page.setViewportSize({width, height: 844});
        await page.waitForTimeout(100);
        const geometry = await page.evaluate(() => {
            const strip = document.querySelector('.saveStrip').getBoundingClientRect();
            const io = document.querySelector('.projectIO').getBoundingClientRect();
            return {
                overflow: document.documentElement.scrollWidth > innerWidth,
                strip: {left: strip.left, right: strip.right},
                io: {left: io.left, right: io.right},
            };
        });
        assert.equal(geometry.overflow, false, 'document overflow at ' + width);
        for (const [name, box] of Object.entries({strip: geometry.strip, io: geometry.io})) {
            assert(box.left >= -1 && box.right <= width + 1, name + ' overflow at ' + width + ': ' + JSON.stringify(box));
        }
    }
    console.log('Passed truncated-generation recovery, conflict protection and project I/O layout checks');
}

// FLOW-002: build a countdown loop from the control palette, inspect the
// cycle-safe basic-block graph, preview/apply a whole-block move and verify the
// same terminator stays selected in Listing after the view round-trip.
async function controlFlowGraph(page) {
    const click = id => page.click('#' + id);
    const select = (id, value) => page.selectOption('#' + id, String(value));
    await freshPage(page);
    await page.waitForFunction(
        () => document.querySelector('#value')?.textContent === '0',
        undefined,
        { timeout: 15000 }
    );
    await click('dev');
    await click('clear');

    // Build: mov r0,3; mov r1,1; loop:; sub r0,r0,r1; jge r0,r1,loop; mov r1,7
    await select('dst', 0);
    await page.fill('#imm', '3');
    await click('op11');
    await select('dst', 1);
    await page.fill('#imm', '1');
    await click('op11');
    await page.fill('#labelDraft', 'loop');
    await click('op60');
    await select('dst', 0);
    await select('lhs', 0);
    await select('rhs', 1);
    await click('op13');

    // A missing target is rejected with a visible diagnostic and no edit.
    await page.fill('#targetDraft', 'missing');
    await click('op67');
    await page.waitForFunction(
        () => (document.querySelector('.override .feedback')?.textContent || '').includes('Create a matching target label first'),
        undefined,
        { timeout: 5000 }
    );
    assert(!(await page.textContent('#source')).includes('jge'));

    await page.fill('#targetDraft', 'loop');
    await select('lhs', 0);
    await select('rhs', 1);
    await click('op67');
    await select('dst', 1);
    await page.fill('#imm', '7');
    await click('op11');
    await page.waitForFunction(
        () => (document.querySelector('#source')?.textContent || '').includes('jge r0, r1, loop'),
        undefined,
        { timeout: 5000 }
    );

    // Select the loop terminator in Listing, then switch to Graph. The graph
    // must be derived on demand and keep the same block selected.
    const terminatorRow = page.locator('.row:visible', { hasText: 'jge r0, r1, loop' });
    await terminatorRow.locator('.piece').click();
    const terminatorId = await terminatorRow.locator('.rowId').textContent();
    assert(terminatorId.length > 0);
    await click('viewGraph');
    await page.waitForFunction(
        () => document.querySelectorAll('.graphBlock').length === 3,
        undefined,
        { timeout: 5000 }
    );
    assert(await page.locator('#graphCanvas').isVisible());
    assert(await page.locator('#viewGraph').evaluate(el => el.classList.contains('chosen')));
    assert.deepEqual(
        await page.locator('.graphBlockId').allTextContents(),
        ['2', '4', '7']
    );
    const reachable = await page.locator('.graphBlockFoot em').allTextContents();
    assert.deepEqual(reachable.map(text => text.toLowerCase()), ['reachable', 'reachable', 'reachable']);
    const loopGraph = page.locator('.graphBlock', { hasText: 'loop:' });
    assert.equal(await loopGraph.evaluate(el => el.classList.contains('selectedBlock')), true);
    assert.match(await loopGraph.innerText(), /taken → loop/);
    assert.match(await loopGraph.innerText(), /fallthrough → block 7/);
    assert.match(await page.locator('.graphBlock', { hasText: 'mov r1, 7' }).innerText(), /halt/);

    // Select another block and return to the loop; selection is explicit and
    // the self-loop does not stall traversal.
    await page.locator('.graphBlock', { hasText: 'mov r1, 7' }).click();
    await page.waitForFunction(
        () => document.querySelector('.graphSelection strong')?.textContent === 'block 7',
        undefined,
        { timeout: 5000 }
    );
    await loopGraph.click();
    await page.waitForFunction(
        () => document.querySelector('.graphSelection strong')?.textContent === 'loop',
        undefined,
        { timeout: 5000 }
    );

    const beforeMove = await page.textContent('#source');
    await click('graphDown');
    await page.waitForFunction(
        () => (document.querySelector('.graphPreview')?.textContent || '').includes('Fallthrough preview: block 7 → halt'),
        undefined,
        { timeout: 5000 }
    );
    assert.equal(await page.textContent('#source'), beforeMove);
    assert(await page.locator('#graphApply').isVisible());
    assert(await page.locator('#graphCancel').isVisible());
    await click('graphCancel');
    await page.waitForFunction(
        () => !document.querySelector('#graphApply')?.offsetParent,
        undefined,
        { timeout: 5000 }
    );
    assert.equal(await page.textContent('#source'), beforeMove);

    // Preview again, check the portrait graph stays inside the viewport, then
    // apply through the shared edit/history path.
    await click('graphDown');
    await page.waitForFunction(
        () => (document.querySelector('.graphPreview')?.textContent || '').includes('block 7 → halt'),
        undefined,
        { timeout: 5000 }
    );
    for (const width of [320, 390, 768]) {
        await page.setViewportSize({ width, height: 844 });
        await page.waitForTimeout(120);
        const geometry = await page.evaluate(() => {
            const bounds = [...document.querySelectorAll('#graphCanvas, .graphBlock, .graphActions, .viewSwitch')]
                .filter(el => el.offsetParent)
                .map(el => el.getBoundingClientRect());
            return {
                overflow: document.documentElement.scrollWidth > innerWidth,
                outside: bounds.some(rect => rect.left < -1 || rect.right > innerWidth + 1),
            };
        });
        assert.equal(geometry.overflow, false, 'graph document overflow at ' + width);
        assert.equal(geometry.outside, false, 'graph controls outside viewport at ' + width);
    }
    await page.setViewportSize({ width: 390, height: 844 });
    await click('graphApply');
    await page.waitForFunction(
        () => document.querySelectorAll('.graphBlock').length === 2,
        undefined,
        { timeout: 5000 }
    );
    const movedSource = await page.textContent('#source');
    assert.equal(
        movedSource,
        'section .text\nglobal shipment\nshipment:\n    mov r0, 3\n    mov r1, 1\n    mov r1, 7\nloop:\n    sub r0, r0, r1\n    jge r0, r1, loop\n    ret'
    );
    assert.equal(await page.getAttribute('article.source small', 'data-model-error'), '');
    assert.equal(await page.locator('.graphBlock.selectedBlock .graphBlockHead b').textContent(), 'loop:');
    assert.match(
        await page.locator('.graphBlock', { hasText: 'loop:' }).innerText(),
        /taken → loop[\s\S]*halt/
    );

    // Back to Listing: the moved loop's terminator keeps its identity and is
    // reopened as the one selected row.
    await click('viewListing');
    await page.waitForFunction(
        () => !document.querySelector('#graphCanvas')?.offsetParent,
        undefined,
        { timeout: 5000 }
    );
    const selectedRows = page.locator('.row.selectedRow');
    assert.equal(await selectedRows.count(), 1);
    assert.equal(await selectedRows.locator('.rowId').textContent(), terminatorId);
    assert.match(await selectedRows.innerText(), /jge r0, r1, loop/);
    assert(await page.locator('#viewListing').evaluate(el => el.classList.contains('chosen')));

    // Undo restores the pre-move order through the same history boundary.
    await click('undo');
    await page.waitForFunction(
        () => {
            const source = document.querySelector('#source')?.textContent || '';
            return source.includes('mov r1, 7\n    ret') && source.indexOf('loop:') < source.indexOf('sub r0');
        },
        undefined,
        { timeout: 5000 }
    );
    assert.equal(await page.getAttribute('article.source small', 'data-model-error'), '');
    console.log('Passed FLOW-002 control-flow graph, preview/apply, selection preservation and portrait checks');
}

// DBG-001: stable-ID breakpoints on a loop branch, exact step/resume, bounded
// trace, unresolved deleted targets, pause/cancel and edit-during-run safety.
async function debugBreakpoints(page) {
    const click = id => page.click('#' + id);
    const select = (id, value) => page.selectOption('#' + id, String(value));
    const status = () => page.textContent('#debugStatus');
    const waitStatus = text => page.waitForFunction(
        expected => (document.querySelector('#debugStatus')?.textContent || '').includes(expected),
        text,
        { timeout: 15000 }
    );
    await freshPage(page);
    await page.waitForFunction(
        () => document.querySelector('#value')?.textContent === '0',
        undefined,
        { timeout: 15000 }
    );
    await click('dev');
    await click('clear');

    // Build a countdown loop with a tail instruction so the branch repeats.
    await select('dst', 0);
    await page.fill('#imm', '3');
    await click('op11');
    await select('dst', 1);
    await page.fill('#imm', '1');
    await click('op11');
    await page.fill('#labelDraft', 'loop');
    await click('op60');
    await select('dst', 0);
    await select('lhs', 0);
    await select('rhs', 1);
    await click('op13');
    await page.fill('#targetDraft', 'loop');
    await select('lhs', 0);
    await select('rhs', 1);
    await click('op67');
    await select('dst', 1);
    await page.fill('#imm', '7');
    await click('op11');
    await page.waitForFunction(
        () => (document.querySelector('#source')?.textContent || '').includes('jge r0, r1, loop'),
        undefined,
        { timeout: 5000 }
    );

    const terminator = page.locator('.row:visible', { hasText: 'jge r0, r1, loop' });
    await terminator.locator('.piece').click();
    const terminatorId = await terminator.locator('.rowId').textContent();
    await click('toggleBreakpoint');
    await page.waitForFunction(
        () => document.querySelector('#toggleBreakpoint')?.classList.contains('chosen'),
        undefined,
        { timeout: 5000 }
    );
    assert(await terminator.locator('.piece .breakGutter').isVisible());
    assert.equal(await terminator.locator('.breakGutter:visible').count(), 1);

    // The graph projection marks the block that owns the breakpoint.
    await click('viewGraph');
    await page.waitForFunction(() => document.querySelectorAll('.graphBlock').length === 3, undefined, { timeout: 5000 });
    assert.equal(await page.locator('.graphBlock.breakpointBlock').count(), 1);
    assert(await page.locator('.graphBlock.breakpointBlock .breakBadge').isVisible());
    await click('viewListing');

    // Run must pause before executing the breakpointed branch.
    await click('run');
    await waitStatus('Breakpoint · ' + terminatorId);
    assert.match(await page.locator('.status').innerText(), /Executed 4 \/ 6/);
    assert.equal(await page.textContent('#value'), '2');
    assert.match(await page.textContent('#debugNotice'), /Step once/);
    assert(!(await page.locator('#debugTrace').evaluate(el => el.open)));
    await page.locator('#debugTrace summary').click();
    // Labels cost no executed step: mov, mov and sub are the three events
    // before the breakpointed branch.
    assert.equal(await page.locator('.traceList li').count(), 3);
    assert.match(await page.locator('.traceList li').first().innerText(), /^unit 1 · rev \d+ · \d+ · r0 0→3/);

    // Step once executes the branch and follows the taken edge past the label
    // to the sub block.
    await click('step');
    await waitStatus('Stepped · cursor 4');
    assert.match(await page.locator('.status').innerText(), /Executed 3 \/ 6/);
    assert.match(await page.locator('.row.next .piece').innerText(), /sub r0, r0, r1/);
    assert.equal(await page.locator('.traceList li').count(), 4);

    // Resume stops at the next visit without executing the branch again.
    await click('run');
    await waitStatus('Breakpoint · ' + terminatorId);
    assert.match(await page.locator('.status').innerText(), /Executed 4 \/ 6/);
    assert.equal(await page.locator('.traceList li').count(), 5);
    assert.match(await page.locator('.traceList li').last().innerText(), /^unit 5 · /);

    // Deleting the target leaves its ID unresolved and blocks execution until
    // the stale breakpoint is cleared.
    await click('clear');
    await page.waitForFunction(
        id => (document.querySelector('#debugUnresolved')?.textContent || '').includes(id),
        terminatorId,
        { timeout: 5000 }
    );
    assert.match(await page.textContent('#debugUnresolved'), /Unresolved breakpoints:/);
    await select('dst', 0);
    await page.fill('#imm', '4');
    await click('op11');
    await click('run');
    await waitStatus('Unresolved breakpoint · ' + terminatorId);
    assert.match(await page.textContent('#debugNotice'), /Remove the stale breakpoint/);
    assert.equal(await page.locator('.traceList li').count(), 0);
    await click('clearBreakpoints');
    await page.waitForFunction(
        () => !(document.querySelector('#debugUnresolved')?.textContent || '').length,
        undefined,
        { timeout: 5000 }
    );
    await click('run');
    await waitStatus('Halted · cursor 1');
    assert.equal(await page.textContent('#value'), '4');

    // An endless loop runs in bounded timer slices: Pause keeps the cursor,
    // Run resumes, Cancel stops pending work, and trace stays bounded.
    await click('clear');
    await page.fill('#labelDraft', 'spin');
    await click('op60');
    await page.fill('#targetDraft', 'spin');
    await click('op61');
    await page.waitForFunction(
        () => (document.querySelector('#source')?.textContent || '').includes('jmp spin'),
        undefined,
        { timeout: 5000 }
    );
    await click('run');
    await page.waitForFunction(
        () => document.querySelector('#pauseRun')?.offsetParent !== null,
        undefined,
        { timeout: 15000 }
    );
    assert.match(await status(), /^Running/);
    for (const width of [320, 390, 768]) {
        await page.setViewportSize({ width, height: 844 });
        await page.waitForTimeout(120);
        const geometry = await page.evaluate(() => {
            const bounds = [...document.querySelectorAll('#debugBar, .debugActions button, .traceList, .traceList li')]
                .filter(el => el.offsetParent)
                .map(el => el.getBoundingClientRect());
            return {
                overflow: document.documentElement.scrollWidth > innerWidth,
                outside: bounds.some(rect => rect.left < -1 || rect.right > innerWidth + 1),
            };
        });
        assert.equal(geometry.overflow, false, 'debug document overflow at ' + width);
        assert.equal(geometry.outside, false, 'debug controls outside viewport at ' + width);
    }
    await page.setViewportSize({ width: 390, height: 844 });
    await click('pauseRun');
    await waitStatus('Paused');
    const paused = await status();
    await page.waitForTimeout(160);
    assert.equal(await status(), paused);
    assert.equal(await page.locator('#pauseRun').isVisible(), false);
    assert(await page.locator('.traceList li').count() <= 12);

    await click('run');
    await waitStatus('Running');
    await click('cancelRun');
    await waitStatus('Cancelled');
    const cancelled = await status();
    await page.waitForTimeout(160);
    assert.equal(await status(), cancelled);
    assert.equal(await page.locator('#pauseRun').isVisible(), false);
    assert(await page.locator('.traceList li').count() <= 12);

    // An edit while a loop run is scheduled cancels the timer and publishes no
    // stale cursor/event state.
    await click('run');
    await waitStatus('Running');
    await click('clear');
    await waitStatus('Ready');
    await page.waitForTimeout(220);
    assert.equal(await status(), 'Ready');
    assert.equal(await page.locator('#pauseRun').isVisible(), false);
    assert.equal(await page.locator('.traceList li').count(), 0);
    console.log('Passed DBG-001 breakpoint stepping, bounded trace, pause/cancel and stale-edit checks');
}

async function workspacePanels(page) {
    await page.setViewportSize({ width: 390, height: 844 });
    await freshPage(page);
    await page.locator('#dev').click();
    const program = page.locator('#programPanel');
    const blocks = page.locator('#blocksPanel');
    const inspect = page.locator('#inspectPanel');
    await page.locator('#mov').click();
    const source = await page.locator('#source').textContent();
    const toggle = async (name, visible) => {
        await page.locator('#workspace' + name).click();
        assert.equal(await page.locator('#workspace' + name).getAttribute('aria-pressed'), String(visible));
    };
    assert(await program.isVisible() && await blocks.isVisible() && await inspect.isVisible());
    await toggle('Blocks', false);
    assert(await program.isVisible() && !await blocks.isVisible() && await inspect.isVisible());
    await toggle('Program', false);
    assert(!await program.isVisible() && !await blocks.isVisible() && await inspect.isVisible());
    await toggle('Inspect', false);
    await page.getByText('Turn on a panel above or choose Show all.').waitFor();
    assert(!await program.isVisible() && !await blocks.isVisible() && !await inspect.isVisible());
    await toggle('Program', true);
    assert(await program.isVisible() && !await blocks.isVisible() && !await inspect.isVisible());
    assert.equal(await page.locator('#source').textContent(), source);
    await page.locator('#workspaceZoomIn').click();
    await page.waitForFunction(() => getComputedStyle(document.getElementById('workspaceGrid')).zoom === '1.1');
    assert(await page.evaluate(() => document.documentElement.scrollWidth <= innerWidth));
    await page.locator('#workspaceZoomReset').click();
    await page.waitForFunction(() => getComputedStyle(document.getElementById('workspaceGrid')).zoom === '1');
    await page.locator('#workbenchTheme').selectOption('1');
    await page.locator('main.studio.theme-blueprint').waitFor();
    await page.locator('#workspaceAll').click();
    await page.setViewportSize({ width: 1280, height: 900 });
    assert(await program.isVisible() && await blocks.isVisible() && await inspect.isVisible());
    assert(await page.evaluate(() => document.documentElement.scrollWidth <= innerWidth));
    await toggle('Program', false);
    assert(!await program.isVisible() && await blocks.isVisible() && await inspect.isVisible());
    const [libraryBox, inspectBox] = await Promise.all([blocks.boundingBox(), inspect.boundingBox()]);
    assert(libraryBox.x < inspectBox.x && libraryBox.y === inspectBox.y);
    await page.locator('#workspaceAll').click();
    const panels = { Program: program, Blocks: blocks, Inspect: inspect };
    for (const width of [390, 870, 1280]) {
        await page.setViewportSize({ width, height: 900 });
        for (const hidden of [[], ['Program'], ['Blocks'], ['Inspect'],
            ['Program', 'Blocks'], ['Program', 'Inspect'], ['Blocks', 'Inspect'], Object.keys(panels)]) {
            await page.locator('#workspaceAll').click();
            for (const name of hidden) await toggle(name, false);
            for (const [name, panel] of Object.entries(panels)) {
                assert.equal(await panel.isVisible(), !hidden.includes(name));
            }
            assert(await page.evaluate(() => document.documentElement.scrollWidth <= innerWidth),
                `workspace overflow at ${width}px with ${hidden.join(', ')} hidden`);
        }
    }
    await page.locator('#workspaceAll').click();
    const viewport = await page.locator('meta[name="viewport"]').getAttribute('content');
    assert(!/user-scalable\s*=\s*no|maximum-scale\s*=\s*1(?:[.,]|$)/i.test(viewport));
    console.log('Passed themed Developer panels, program retention, workspace and native zoom');
}

async function compose(page, name, fields = {}, before = 0) {
    if (before && await rowAt(page, before).locator('.seam').isVisible()) {
        await rowAt(page, before).locator('.seam').tap();
        await page.tap('#composeSelection');
    } else if (before) await rowAt(page, before).locator('.guideInsert').tap();
    else await page.tap(await page.isVisible('#pickEmptyBlock') ? '#pickEmptyBlock' : '#pickAppendBlock');
    await page.locator('.blockPickerResults').getByText(name, { exact: true }).tap();
    for (const [field, value] of Object.entries(fields)) {
        const input = page.locator('#compose' + field);
        if (field === 'Target') {
            await page.locator('.labelTargets').getByRole('button', { name: value, exact: true }).tap();
            assert.equal(await page.inputValue('#composeName'), value);
        } else if (field === 'Number' || field === 'Name') await input.fill(String(value));
        else await input.selectOption(String(value));
    }
    await page.tap('#placeBlock');
}

async function singleRegisterBranches(page) {
    await freshPage(page);
    await page.click('#dev');
    await page.click('#clear');
    await compose(page, 'MOV', { Dst: 1, Number: 128 });
    await compose(page, 'MOV', { Dst: 0, Number: 9 });
    await compose(page, 'LABEL', { Name: 'done' });
    await compose(page, 'JSET', { A: 1, Number: 7, Target: 'done' }, 2);
    assert.match(await page.textContent('#source'), /jset r1, 7, done/);
    await page.click('#run');
    assert.equal(await page.textContent('#value'), '0');
    await pieceAt(page, 2).tap();
    await page.tap('#composeSelection');
    assert.equal(await page.inputValue('#composeNumber'), '7');
    await page.fill('#composeNumber', '32');
    assert.equal(await page.isVisible('#placeBlock'), false);
    await page.fill('#composeNumber', '6');
    await page.tap('#placeBlock');
    await page.click('#run');
    await page.waitForFunction(() => document.querySelector('#value').textContent === '9');
    await compose(page, 'JNZ', { A: 1, Target: 'done' }, 3);
    assert.match(await page.textContent('#source'), /jnz r1, done/);
    await page.click('#run');
    await page.waitForFunction(() => document.querySelector('#value').textContent === '0');
    console.log('Passed single-register branches, bit editing, bounds and both successors');
}

async function blueprintZoom(page) {
    await page.setViewportSize({ width: 1280, height: 900 });
    await freshPage(page);
    await page.click('#dev');
    await page.selectOption('#workbenchTheme', '1');
    await page.locator('main.studio.theme-blueprint').waitFor();
    await page.evaluate(() => {
        for (let i = 0; i < 40; i++) document.getElementById('mov').click();
    });
    const field = page.locator('#drop');
    const run = page.locator('#run');
    const geometry = async () => ({ field: await field.boundingBox(), run: await run.boundingBox() });
    const before = await geometry();
    const source = await page.locator('#source').textContent();
    for (const [button, presses, target] of [
        ['#workspaceZoomOut', 5, '50%'],
        ['#workspaceZoomIn', 15, '200%'],
    ]) {
        for (let i = 0; i < presses; i++) await page.locator(button).press('Enter');
        await page.waitForFunction(label => document.querySelector('#workspaceZoomReset').textContent === label, target);
        const zoom = await page.locator('.canvasContents').evaluate(el => getComputedStyle(el).zoom);
        assert.equal(Number(zoom), parseInt(target, 10) / 100);
        assert.deepEqual(await geometry(), before);
        await field.evaluate(el => { el.scrollTop = el.scrollHeight; });
        await page.locator('.rowNo').filter({ hasText: /^40$/ }).waitFor();
        assert.equal(await page.locator('#source').textContent(), source);
    }
    await page.locator('#workspaceZoomReset').press('Enter');
    assert.equal(await page.locator('#workspaceZoomReset').textContent(), '100%');
    await page.setViewportSize({ width: 320, height: 780 });
    await page.evaluate(() => window.scrollTo(0, 0));
    const mobile = await geometry();
    assert(mobile.field.height > 300);
    assert(Math.abs(mobile.run.y + mobile.run.height - 780) <= 6);
    assert(await page.evaluate(() => document.documentElement.scrollWidth <= innerWidth));
    console.log('Passed canvas-only zoom, virtual rows and Blueprint viewport fit');
}

async function componentThemes(page) {
    await page.emulateMedia({ reducedMotion: 'reduce' });
    await page.setViewportSize({ width: 390, height: 844 });
    await freshPage(page);
    await compose(page, 'MOV');

    const academy = page.locator('main.workbench');
    assert.equal((await academy.boundingBox()).width, 390);
    const theme = page.locator('#workbenchTheme');
    const palettes = [
        ['0', 'main:not(.theme-blueprint,.theme-digital)'],
        ['1', 'main.theme-blueprint'],
        ['2', 'main.theme-digital'],
    ];
    const colors = async selector => page.locator(selector).evaluate(element => {
        const style = getComputedStyle(element);
        return [style.color, style.backgroundColor, style.borderTopColor];
    });
    const minimumContrast = async selectors => page.evaluate(items => {
        const luminance = rgb => rgb.match(/\d+(?:\.\d+)?/g).slice(0, 3)
            .map(value => value / 255)
            .map(value => value <= .04045 ? value / 12.92 : ((value + .055) / 1.055) ** 2.4)
            .reduce((sum, value, index) => sum + value * [.2126, .7152, .0722][index], 0);
        return items.map(selector => {
            const element = document.querySelector(selector);
            const foreground = luminance(getComputedStyle(element).color);
            let surface = element;
            while (getComputedStyle(surface).backgroundColor === 'rgba(0, 0, 0, 0)') {
                surface = surface.parentElement;
            }
            const background = luminance(getComputedStyle(surface).backgroundColor);
            const ratio = (Math.max(foreground, background) + .05) / (Math.min(foreground, background) + .05);
            return [selector, ratio];
        });
    }, selectors);
    const checkContrast = async selectors => {
        for (const [selector, ratio] of await minimumContrast(selectors)) {
            assert(ratio >= 4.5, `${selector} contrast was ${ratio.toFixed(2)} in theme ${await theme.inputValue()}`);
        }
        assert(await page.evaluate(() => document.documentElement.scrollWidth <= innerWidth));
    };
    for (const [value, selector] of palettes) {
        await theme.selectOption(value);
        await page.locator(selector).waitFor();
        await checkContrast(['.academyAssignment', '#step', '#academyR0', '#pickAppendBlock', '#placeBlock', '.row .guideEdit.moveBlock', '#download']);
        if (value === '1') {
            assert.equal(await page.locator('#drop').evaluate(el => getComputedStyle(el).backgroundColor), 'rgb(21, 53, 95)');
            assert.equal(await academy.evaluate(el => getComputedStyle(el).backgroundColor), 'rgb(249, 251, 255)');
            const register = await page.locator('#academyR0').boundingBox();
            const field = await page.locator('#drop').boundingBox();
            assert(register.y + register.height < field.y);
        }

        assert.deepEqual(await colors('#op11'), await colors('.row .guideEdit.moveBlock'));
    }

    await page.setViewportSize({ width: 1280, height: 900 });
    assert.equal((await academy.boundingBox()).width, 1180);
    await page.locator('#dev').click();
    await page.locator('#add').click();
    await page.locator('.row .piece.mathBlock').waitFor();
    const surfaces = new Set();
    for (const [value, selector] of palettes) {
        await theme.selectOption(value);
        await page.locator(selector).waitFor();
        if (value === '1') {
            assert((await page.locator('#drop').boundingBox()).height >= 360);
            assert(await page.locator('.trackRegisters').isVisible());
            assert.equal(await page.locator('.compact').count(), 0);
            assert(!(await page.locator('#returnAcademy').isVisible()));
            assert(!(await page.locator('#drop .tracks').isVisible()));
            assert(!(await page.locator('#drop .entry').isVisible()));
            assert(!(await page.locator('#drop .exit').isVisible()));
            assert(await page.locator('#targets').isVisible());
            assert(await page.locator('#academy').isVisible());
            const chrome = await page.locator('.workspaceChrome').boundingBox();
            const field = await page.locator('#drop').boundingBox();
            const run = await page.locator('#run').boundingBox();
            assert(chrome.height <= 82, 'app and workspace controls should share the top band');
            assert(field.y < 225, 'canvas should begin near the top of the desktop workspace');
            assert(run.y + run.height <= field.y, 'desktop Run belongs above the editing field');
            assert(Math.abs(field.y + field.height - 900) <= 2, 'the idle desktop canvas fills the viewport');
            assert(!(await page.locator('#debugBar').isVisible()));
            await page.locator('#blueprintDebug').click();
            assert(await page.locator('#toggleBreakpoint').isVisible());
            assert.equal(await page.locator('#blueprintDebug').getAttribute('aria-expanded'), 'true');
            await page.locator('#blueprintDebug').click();
            assert(!(await page.locator('#debugBar').isVisible()));
            assert.equal(await page.locator('.programActions').isVisible(), false);
            await page.setViewportSize({ width: 390, height: 844 });
            const fieldPortrait = await page.locator('#drop').boundingBox();
            const libraryPortrait = await page.locator('#blocksPanel').boundingBox();
            const runPortrait = await page.locator('#run').boundingBox();
            assert(fieldPortrait.y < 330 && fieldPortrait.y < libraryPortrait.y);
            assert(runPortrait.y > fieldPortrait.y && runPortrait.y + runPortrait.height <= 844);
            assert(await page.evaluate(() => document.documentElement.scrollWidth <= innerWidth));
            await page.setViewportSize({ width: 1280, height: 900 });
        }
        await checkContrast([
            '#op11', '#op12', '#op64 b', '#mov span', '.row .piece.mathBlock', '#workspaceAll',
            '.debugBarHead strong', '#wideBits', '#carryFlag', '.inspectGuestBtn b',
            '.inspectByteCell b', '.stackRowMain b', '.layoutTypeBtn b', '.libPkgTitle',
            '.projectIO summary', '#source',
        ]);
        assert.deepEqual(await colors('#op12'), await colors('.row .piece.mathBlock'));
        assert.notDeepEqual(await colors('#op11'), await colors('#op12'));
        surfaces.add((await colors('.debugBar'))[1]);
    }
    assert.equal(surfaces.size, palettes.length);
    await page.emulateMedia({ reducedMotion: 'no-preference' });
    console.log('Passed shared block styles and component contrast across Academy, Developer and all three themes');
}

async function blockPicker(page) {
    await page.setViewportSize({ width: 390, height: 844 });
    await freshPage(page);
    const panel = page.locator('#blockPicker');
    const query = page.locator('#blockPickerQuery');
    const result = name => panel.getByRole('button', { name });
    assert(!(await page.isVisible('#blocksPanel')));
    await page.locator('#pickEmptyBlock').tap();
    await panel.waitFor();
    assert(await query.evaluate(el => document.activeElement === el));
    assert.equal(await panel.locator('.blockPickerResults button').count(), 1);
    assert.equal(await panel.locator('.newChoice strong').innerText(), 'MOV');
    await query.fill('nonsense');
    await panel.getByText('No matching blocks.').waitFor();
    await query.fill('  load literal  ');
    await result(/^MOV/).tap();
    assert(!(await page.isVisible('#composeA')));
    assert(await page.isVisible('#blockTip'));
    assert.match(await page.innerText('#blockTip'), /MOV r1, 5/);
    assert.equal(await page.getAttribute('#toggleBlockTip', 'aria-expanded'), 'true');
    assert.equal(await page.locator('#composeNumber').evaluate(el => getComputedStyle(el).borderTopWidth), '2px');
    await page.tap('#toggleBlockTip');
    assert(!(await page.isVisible('#blockTip')));
    await page.tap('#toggleBlockTip');
    assert(await page.isVisible('#blockTip'));
    for (const width of [320, 390]) {
        await page.setViewportSize({ width, height: 844 });
        assert(await panel.evaluate(el => el.scrollWidth <= el.clientWidth));
        const box = await page.locator('#placeBlock').boundingBox();
        assert(box && box.y + box.height <= 844 && box.x + box.width <= width);
    }
    await page.fill('#composeNumber', '6');
    assert.equal(await page.innerText('#composePreview'), 'mov r0, 6');
    assert.equal(await page.locator('.row:visible').count(), 0);
    await page.keyboard.press('Escape');
    await compose(page, 'MOV', { Number: 6 });
    await page.tap('.guideInsert');
    assert.equal(await query.inputValue(), '');
    await result(/^MOV/).tap();
    assert.equal(await page.inputValue('#composeNumber'), '0');
    assert(!(await page.isVisible('#blockTip')));
    await page.tap('#toggleBlockTip');
    assert(await page.isVisible('#blockTip'));
    await page.fill('#composeNumber', '7');
    await page.tap('#placeBlock');
    assert.deepEqual(await page.locator('.row:visible .guideEdit code').allTextContents(), ['mov r0, 7', 'mov r0, 6']);
    await page.tap('#undo');
    assert(!(await page.isVisible('.row .piece')));
    await page.locator('.guideEdit').press('Enter');
    assert.equal(await page.inputValue('#composeNumber'), '6');
    await page.fill('#composeNumber', '33');
    await page.tap('#closeBlockPicker');
    await panel.waitFor({ state: 'hidden' });
    await page.waitForFunction(() => document.querySelector('#source')?.textContent.includes('mov r0, 6'));

    await page.locator('#dev').click();
    assert(!(await page.isVisible('.guideEdit')));
    await page.locator('.row .piece').first().click();
    await page.locator('#pickAppendBlock').tap();
    assert.equal(await panel.locator('.newChoice').count(), 0);
    await query.fill('subtract');
    await result(/^SUB/).focus();
    await page.keyboard.press('Enter');
    assert(!(await page.isVisible('#toggleBlockTip')));
    await page.click('#placeBlock');
    await panel.waitFor({ state: 'hidden' });
    assert.match(await page.locator('#source').textContent(), /mov r0, 6\s+sub r0, r0, r0/);

    await page.setViewportSize({ width: 1280, height: 900 });
    await page.locator('#clear').click();
    await page.locator('#pickEmptyBlock').focus();
    await page.keyboard.press('Enter');
    await panel.waitFor();
    await page.keyboard.press('Escape');
    await panel.waitFor({ state: 'hidden' });
    assert(!/mov |sub /.test(await page.locator('#source').textContent()));
    await page.locator('#pickEmptyBlock').click();
    await query.fill('bitwise');
    await result(/^XOR/).click();
    await page.click('#placeBlock');
    await page.waitForFunction(() => document.querySelector('#source')?.textContent.includes('xor r0, r0, r0'));
    assert(await page.evaluate(() => document.documentElement.scrollWidth <= innerWidth));
    console.log('Passed portrait and desktop block picker filtering, append, focus, and Escape');
}

async function academyFirstActions(page) {
    await page.setViewportSize({ width: 390, height: 844 });
    await freshPage(page);
    const tap = id => page.locator('#' + id).tap();
    const lines = () => page.locator('.row:visible .guideEdit code').allTextContents();
    const ids = () => page.locator('.row:visible .rowId').allTextContents();
    const registers = async (r0, r1) => {
        assert.equal(await page.innerText('#academyR0'), String(r0));
        assert.equal(await page.innerText('#academyR1'), String(r1));
    };
    const glow = async selector => {
        const targets = await page.locator('button:visible').evaluateAll(buttons =>
            buttons.filter(el => getComputedStyle(el).animationName === 'tutorialGlow')
                .map(el => el.id || el.querySelector('strong')?.textContent));
        assert.deepEqual(targets, [selector]);
    };
    const advance = async () => {
        await tap('run');
        await glow('continuePractice');
        await tap('continuePractice');
    };

    assert.deepEqual(await lines(), []);
    assert(await page.isVisible('#pickEmptyBlock'));
    assert(!(await page.isVisible('#checkAcademy')));
    await glow('pickEmptyBlock');
    const empty = page.locator('#pickEmptyBlock');
    for (const theme of ['1', '2', '0']) {
        await page.selectOption('#workbenchTheme', theme);
        const pulse = await empty.evaluate(el => {
            const animation = el.getAnimations().find(a => a.animationName === 'tutorialGlow');
            const { duration, iterations } = animation.effect.getTiming();
            const surface = () => getComputedStyle(el).backgroundColor.match(/[0-9]+/g).map(Number);
            animation.currentTime = duration * 4;
            const low = surface();
            const shadow = getComputedStyle(el).boxShadow;
            animation.currentTime = duration * 4.5;
            const high = surface();
            return iterations === Infinity && animation.playState === 'running'
                && shadow !== getComputedStyle(el).boxShadow
                && low.some((channel, i) => Math.abs(channel - high[i]) >= 100);
        });
        assert(pulse, 'The entire control should visibly pulse after four cycles in theme ' + theme);
    }
    assert(await page.isVisible('#tutorialCue'));
    assert.match(await page.innerText('#tutorialCueText'), /Open Add a block/);
    assert.equal(await page.locator('#fieldManual').evaluate(el => el.open), false);
    assert.equal(await page.inputValue('#tutorialMotionCue'), '1');
    await page.emulateMedia({ reducedMotion: 'reduce' });
    await glow('pickEmptyBlock');
    await page.selectOption('#tutorialMotionCue', '0');
    assert.equal(await page.locator('#pickEmptyBlock').evaluate(el => getComputedStyle(el).animationName), 'none');
    assert.equal(await page.locator('#pickEmptyBlock').evaluate(el => getComputedStyle(el).outlineStyle), 'solid');
    assert.match(await page.innerText('#tutorialCueText'), /Open Add a block/);
    await page.selectOption('#tutorialMotionCue', '1');
    await glow('pickEmptyBlock');
    await reloadPage(page);
    assert.equal(await page.inputValue('#tutorialMotionCue'), '1');
    await glow('pickEmptyBlock');
    await page.selectOption('#tutorialMotionCue', '2');
    await page.emulateMedia({ reducedMotion: 'no-preference' });
    assert.equal(await empty.evaluate(el => getComputedStyle(el).animationName), 'none');
    assert.equal(await empty.evaluate(el => getComputedStyle(el).outlineStyle), 'solid');
    assert.match(await page.innerText('#tutorialCueText'), /Open Add a block/);
    await page.selectOption('#tutorialMotionCue', '0');
    await glow('pickEmptyBlock');
    assert(!(await page.isVisible('#op12')));
    assert.equal(await page.locator('#fieldManual').evaluate(el => el.open), false);
    await page.locator('#fieldManual summary').tap();
    assert.match(await page.innerText('#fieldManual'), /MOV/);
    await page.locator('#fieldManual summary').tap();
    await tap('pickEmptyBlock');
    await glow('MOV');
    assert.match(await page.innerText('#tutorialCueText'), /Choose an instruction/);
    await tap('closeBlockPicker');
    await page.locator('#blockPicker').waitFor({ state: 'hidden' });
    assert.equal(await page.evaluate(() => document.activeElement?.id), 'pickEmptyBlock');
    await page.waitForFunction(() => document.querySelector('#tutorialCueText')?.textContent.includes('Open Add a block'));
    await glow('pickEmptyBlock');
    await page.locator('#pickEmptyBlock').focus();
    await page.keyboard.press('Enter');
    await page.locator('#blockPicker').waitFor();
    await glow('MOV');
    await page.keyboard.press('Escape');
    await page.locator('#blockPicker').waitFor({ state: 'hidden' });
    assert.equal(await page.evaluate(() => document.activeElement?.id), 'pickEmptyBlock');
    await page.waitForFunction(() => document.querySelector('#tutorialCueText')?.textContent.includes('Open Add a block'));
    await glow('pickEmptyBlock');
    await tap('pickEmptyBlock');
    await glow('MOV');
    await page.tap('.newChoice');
    await glow('placeBlock');
    assert.match(await page.innerText('#tutorialCueText'), /Set the operands/);
    assert.equal(await page.isVisible('#composeNumber'), true);
    await tap('placeBlock');
    await glow('step');
    assert.deepEqual(await lines(), ['mov r0, 0']);
    await tap('step');
    assert.match(await page.innerText('#stepReads'), /Step 1 · mov r0, 0 · read r0=0, r1=0, r2=0 → after r0=0, r1=0, r2=0/);
    assert.match(await page.innerText('#stepNextText'), /Next: program finished/);
    await tap('reset');
    assert.deepEqual(await lines(), ['mov r0, 0']);
    assert(!(await page.isVisible('#stepTrace')));
    await glow('step');
    assert(!(await page.isVisible('#runSummary')));
    assert(await page.isVisible('#step.firstStep'));
    await tap('run');
    assert.equal(await page.innerText('#academyStars'), '☆☆☆');
    assert(!(await page.isVisible('#nextPractice')));
    assert.equal(await page.innerText('.needsWork .verdict:visible'), 'Try again');
    assert(await page.isVisible('#runSummary'));
    assert.match(await page.innerText('#runSummary'), /fresh registers: With r0=0 and r1=0, expected r0=6, observed r0=0/);
    assert.equal(await page.locator('.attemptBtn').count(), 1);
    const visibleResult = () => page.locator('.academyResult').evaluate(el => {
        const rect = el.getBoundingClientRect();
        return rect.top >= 0 && rect.bottom <= innerHeight && rect.right <= innerWidth;
    });
    assert(await visibleResult(), 'Failed check must stay in the phone viewport');
    assert.equal(await page.locator('.guideEdit').first().evaluate(el => getComputedStyle(el).animationName), 'tutorialGlow');
    await page.locator('.guideEdit').first().tap();
    await page.fill('#composeNumber', '6');
    await tap('placeBlock');
    assert(!(await page.isVisible('.verdict')));
    assert(!(await page.isVisible('#runSummary')));
    await tap('step');
    await registers(6, 0);
    await glow('run');
    assert(!(await page.isVisible('#runSummary')));
    assert.equal(await page.locator('.attemptBtn').count(), 1);
    assert(await page.locator('#academyR0').locator('..').evaluate(el => el.classList.contains('written')));
    await tap('run');
    assert.match(await page.innerText('.checkedOk .verdict:visible'), /Goal reached/);
    assert(await visibleResult(), 'Passed check must stay in the phone viewport');
    await glow('nextPractice');
    await tap('run');
    assert.equal(await page.locator('.attemptBtn').count(), 2);
    assert.match(await page.innerText('.runFeedback'), /already saved/);
    await tap('nextPractice');
    await glow('pickAppendBlock');

    assert.match(await page.innerText('#practicePrompt'), /Put 9 in r1/);
    assert.deepEqual(await lines(), ['mov r0, 6']);
    assert(!(await page.isVisible('#op12')));
    await tap('run');
    assert.match(await page.innerText('#practiceMessage'), /Try again.*needs two blocks/);
    assert(!(await page.isVisible('#continuePractice')));
    await compose(page, 'MOV', { Dst: 1, Number: 9 });
    const loads = ['mov r0, 6', 'mov r1, 9'];
    assert.deepEqual(await lines(), loads);
    await tap('step');
    await registers(6, 0);
    await tap('step');
    await registers(6, 9);
    await advance();

    assert.match(await page.innerText('#practicePrompt'), /sum of r0 and r1/);
    assert.deepEqual(await lines(), loads);
    await tap('pickAppendBlock');
    assert.deepEqual(await page.locator('.blockPickerResults strong').allTextContents(), ['MOV', 'ADD']);
    assert.deepEqual(await page.locator('.newChoice strong').allTextContents(), ['ADD']);
    await page.tap('.newChoice');
    assert.match(await page.innerText('#blockTip'), /Both are read before/);
    await tap('closeBlockPicker');
    await compose(page, 'ADD', { B: 1 });
    const add = 'add r0, r0, r1';
    assert.deepEqual(await lines(), [...loads, add]);
    const originalIds = await ids();
    await tap('step');
    await tap('step');
    await registers(6, 9);
    await tap('step');
    await registers(15, 9);
    await advance();

    // A constant result fails the new inputs. Keep the actual ADD and its identity.
    assert.match(await page.innerText('#practicePrompt'), /any two starting numbers/);
    await registers(4, 7);
    await tap('run');
    assert.match(await page.innerText('#practiceMessage'), /r0=15, r1=9.*r0=11, r1=7/);
    assert(!(await page.isVisible('#continuePractice')));
    await page.locator('.guideEdit').first().tap();
    await tap('closeBlockPicker');
    await tap('delete');
    await tap('dev');
    assert.deepEqual(await ids(), originalIds.slice(1));
    await tap('undo');
    assert.deepEqual(await lines(), [...loads, add]);
    await tap('academy');
    assert.deepEqual(await ids(), originalIds);
    assert.match(await page.innerText('#practicePrompt'), /any two starting numbers/);
    await registers(4, 7);
    for (let i = 0; i < 2; i++) {
        await page.locator('.guideEdit').first().tap();
        await tap('closeBlockPicker');
        await tap('delete');
    }
    assert.deepEqual(await ids(), originalIds.slice(2));
    assert.deepEqual(await lines(), [add]);
    await tap('step');
    await registers(11, 7);
    await tap('reset');
    await registers(4, 7);
    assert.deepEqual(await lines(), [add]);
    await advance();
    assert.equal(await page.innerText('.academyContent h1'), 'Double r0');
    await tap('pickAppendBlock');
    assert.deepEqual(await page.locator('.newChoice strong').allTextContents(), ['SUB']);
    await page.tap('.newChoice');
    assert.match(await page.innerText('#blockTip'), /Subtract B from A/);
    await tap('closeBlockPicker');
    assert.deepEqual(await lines(), [add]);
    assert.equal(await page.innerText('#academyBest'), 'Best: not yet');

    // Reuse the ADD, changing one operand to solve Double for both example inputs.
    await page.locator('#fieldManual summary').tap();
    assert.match(await page.innerText('#fieldManual'), /SUB r0, r0, r1/);
    await page.locator('#fieldManual summary').tap();
    await tap('run');
    await registers(10, 4);
    assert.match(await page.innerText('#runSummary'), /six: With r0=6 and r1=4, expected r0=12, observed r0=10/);
    await page.locator('.guideEdit').first().tap();
    assert.equal(await page.inputValue('#composeB'), '1');
    await page.getByRole('button', { name: 'Change instruction' }).click();
    await page.locator('.blockPickerResults').getByText('SUB', { exact: true }).click();
    await tap('placeBlock');
    assert.deepEqual(await lines(), ['sub r0, r0, r1']);
    assert.deepEqual(await ids(), originalIds.slice(2));
    await tap('undo');
    assert.deepEqual(await lines(), [add]);
    await page.locator('.guideEdit').first().tap();
    await page.selectOption('#composeB', '0');
    await tap('placeBlock');
    await tap('run');
    await registers(12, 4);
    await page.locator('.fixtureBtn').nth(1).tap();
    await registers(9, 2);
    await tap('run');
    await registers(18, 2);
    assert.equal(await page.locator('.attemptBtn').count(), 2);
    assert.equal(await page.innerText('#academyBest'), 'Best: ★★★');
    console.log('Passed portrait Academy track, edits, practice feedback, mode switch and reuse');
}

async function academyGuidanceKeyboard(page) {
    await page.setViewportSize({ width: 390, height: 844 });
    await freshPage(page);
    await page.emulateMedia({ reducedMotion: 'no-preference' });
    const panel = page.locator('#blockPicker');
    const glow = async selector => {
        await page.waitForFunction(name => {
            const target = document.getElementById(name);
            return target && getComputedStyle(target).animationName === 'tutorialGlow';
        }, selector);
    };
    assert.equal(await page.locator('#fieldManual').evaluate(el => el.open), false);
    const add = page.locator('#pickEmptyBlock');
    await add.focus();
    await glow('pickEmptyBlock');
    await page.keyboard.press('Enter');
    await panel.waitFor();
    assert(await page.locator('#blockPickerQuery').evaluate(el => document.activeElement === el));
    await page.keyboard.type('MOV');
    assert.equal(await panel.locator('.blockPickerResults button').count(), 1);
    await page.keyboard.press('Tab');
    await page.keyboard.press('Enter');
    await glow('placeBlock');
    assert.match(await page.innerText('#tutorialCueText'), /Set the operands/);
    await page.locator('#composeNumber').focus();
    await page.keyboard.press('Control+A');
    await page.keyboard.type('6');
    await page.locator('#placeBlock').focus();
    await page.keyboard.press('Enter');
    await panel.waitFor({ state: 'hidden' });
    await page.waitForFunction(() => document.querySelector('#source')?.textContent.includes('mov r0, 6'));
    await page.locator('#run').focus();
    await page.keyboard.press('Enter');
    await page.waitForFunction(() => document.querySelector('.academyResult')?.classList.contains('checkedOk'));
    await glow('nextPractice');
    const edit = page.locator('.guideEdit').first();
    await edit.focus();
    await page.keyboard.press('Enter');
    await panel.waitFor();
    await page.keyboard.press('Escape');
    await panel.waitFor({ state: 'hidden' });
    assert(await edit.evaluate(el => document.activeElement === el));
    await page.waitForFunction(() => document.querySelector('#tutorialCueText')?.textContent.includes('next stage'));
    console.log('Passed keyboard Academy Add, choose, operand edit, place, Run and cancel focus');
}

async function academyWorkbench(page) {
    await page.setViewportSize({ width: 390, height: 844 });
    await freshPage(page);
    const main = page.locator('main');
    const mov = page.locator('#pickEmptyBlock');
    const literal = page.locator('#composeNumber');
    const theme = page.locator('#workbenchTheme');
    const academyTitle = page.locator('.academyContent h1');
    const waitTheme = className => page.waitForFunction(
        name => document.querySelector('main')?.classList.contains(name), className
    );
    await page.waitForFunction(() => document.querySelector('.academyContent h1')?.textContent === 'Put 6 in r0');
    await waitTheme('workbench');
    for (const width of [320, 390, 1280]) {
        await page.setViewportSize({ width, height: 844 });
        for (const id of ['pickEmptyBlock', 'step']) {
            const box = await page.locator('#' + id).boundingBox();
            assert(box && box.y >= 0 && box.y + box.height <= 844, id + ' outside first screen at ' + width);
        }
        assert(await page.evaluate(() => document.documentElement.scrollWidth <= innerWidth));
    }
    await page.setViewportSize({ width: 390, height: 844 });
    assert.equal(await page.locator('#academyJobsDisclosure').evaluate(el => el.open), false);
    assert.equal(await page.locator('#academyAttemptsDisclosure').evaluate(el => el.open), false);
    assert(await page.locator('#drop').isVisible());
    await mov.focus();
    assert(await mov.evaluate(el => el.matches(':focus-visible') && getComputedStyle(el).outlineStyle !== 'none'));
    await compose(page, 'MOV', { Dst: 1, Number: 8 });
    await page.waitForFunction(() => document.querySelector('#source')?.textContent.includes('mov r1, 8'));
    assert.equal(await page.locator('#academyR0').textContent(), '0');
    await page.locator('.guideEdit').first().tap();
    await literal.fill('65536');
    assert(!(await page.isVisible('#placeBlock')));
    assert.match(await page.innerText('.composeOutput [role=alert]'), /65535/);
    assert.match(await page.locator('#source').textContent(), /mov r1, 8/);
    await literal.fill('9');
    await page.tap('#placeBlock');
    await page.waitForFunction(() => document.querySelector('#source')?.textContent.includes('mov r1, 9'));
    await page.tap('#step');
    await page.waitForFunction(() => document.querySelector('#academyR1')?.textContent.trim() === '9');
    assert.equal(await page.locator('#academyR0').textContent(), '0');
    assert(await page.locator('#academyR1').locator('..').evaluate(el => el.classList.contains('written')));
    await page.tap('#reset');
    await page.waitForFunction(() => document.querySelector('#academyR1')?.textContent.trim() === '0');
    assert.match(await page.locator('#source').textContent(), /mov r1, 9/);
    assert.match(await academyTitle.textContent(), /Put 6 in r0/);

    await theme.selectOption('1');
    await waitTheme('theme-blueprint');
    const blueprintSurface = await main.evaluate(el => getComputedStyle(el).backgroundColor);
    assert(await page.evaluate(() => document.documentElement.scrollWidth <= innerWidth));
    await theme.selectOption('2');
    await waitTheme('theme-digital');
    assert(!(await main.evaluate(el => el.classList.contains('theme-blueprint'))));
    assert.notEqual(await main.evaluate(el => getComputedStyle(el).backgroundColor), blueprintSurface);
    assert(await page.evaluate(() => document.documentElement.scrollWidth <= innerWidth));
    await page.waitForFunction(
        () => document.querySelector('.savePill b')?.textContent === 'Saved', undefined, { timeout: 15000 }
    );
    await reloadPage(page);
    await waitTheme('theme-digital');
    assert.equal(await theme.inputValue(), '2');
    assert.match(await academyTitle.textContent(), /Put 6 in r0/);
    await page.waitForFunction(() => document.querySelector('#source')?.textContent.includes('mov r1, 9'));
    await page.locator('.guideEdit').first().tap();
    assert.equal(await page.inputValue('#composeDst'), '1');
    assert.equal(await literal.inputValue(), '9');
    await page.tap('#closeBlockPicker');
    await page.setViewportSize({ width: 1280, height: 900 });
    await page.emulateMedia({ reducedMotion: 'reduce' });
    await theme.selectOption('1');
    await waitTheme('theme-blueprint');
    assert.equal(await page.locator('#dev').evaluate(el => getComputedStyle(el).transitionDuration), '0s');
    assert(await page.evaluate(() => document.documentElement.scrollWidth <= innerWidth));
    await theme.selectOption('0');
    await page.waitForFunction(() => !document.querySelector('main')?.matches('.theme-blueprint,.theme-digital'));
    assert(await page.locator('#drop').isVisible());
    await page.locator('#dev').click();
    assert(await theme.isVisible());
    assert(await page.locator('main.studio').isVisible());
    await page.emulateMedia({ reducedMotion: 'no-preference' });
    console.log('Passed portrait Academy first MOV, source/register feedback and persistent theme previews');
}

async function academyCampaign(page) {
    const openDisclosure = async id => {
        const panel = page.locator('#' + id);
        if (!(await panel.evaluate(el => el.open))) await panel.locator(':scope > summary').click();
    };
    const click = async id => {
        if (/^stage\d+$/.test(id)) await openDisclosure('academyJobsDisclosure');
        await page.click('#' + id);
    };
    const reopenFirstAttempt = async () => {
        await openDisclosure('academyAttemptsDisclosure');
        await page.locator('.attemptBtn').first().click();
    };
    const select = (id, value) => page.selectOption('#' + id, String(value));
    const text = async sel => ((await page.textContent(sel)) || '').trim();
    const waitTitle = title => page.waitForFunction(
        t => ((document.querySelector('.academyContent h1')?.textContent) || '').trim() === t,
        title,
        { timeout: 15000 }
    );
    const waitStars = stars => page.waitForFunction(
        v => ((document.querySelector('#academyStars')?.textContent) || '').trim() === v,
        stars,
        { timeout: 15000 }
    );
    const waitBest = best => page.waitForFunction(
        v => ((document.querySelector('#academyBest')?.textContent) || '').trim() === v,
        best,
        { timeout: 15000 }
    );
    const waitNotice = part => page.waitForFunction(
        p => ((document.querySelector('#academyNotice')?.textContent) || '').includes(p),
        part,
        { timeout: 15000 }
    );
    const waitInput = part => page.waitForFunction(
        p => ((document.querySelector('#academyFixtureInput')?.textContent) || '').includes(p),
        part,
        { timeout: 15000 }
    );
    const waitValue = value => page.waitForFunction(
        v => document.querySelector('#value')?.textContent === String(v),
        value,
        { timeout: 15000 }
    );
    const openProjectIO = async () => {
        if (!(await page.locator('details.projectIO').evaluate(el => el.open))) {
            await page.locator('details.projectIO summary').click();
        }
    };

    await freshPage(page);
    await waitTitle('Put 6 in r0');
    assert.equal(await page.locator('#academyJobsDisclosure').evaluate(el => el.open), false);
    assert.equal(await page.locator('#academyAttemptsDisclosure').evaluate(el => el.open), false);
    assert.equal(await page.locator('.academyStages .locked').count(), 0);
    assert.match(await page.locator('#academyMapSummary').textContent(), /0 of 46 lessons mastered.*all chapters open/);

    // Expanded Jobs must remain in normal flow at every supported width.
    await openDisclosure('academyJobsDisclosure');
    for (const width of [320, 390, 768, 1024, 1280]) {
        await page.setViewportSize({ width, height: 844 });
        await page.waitForTimeout(80);
        const geometry = await page.evaluate(() => {
            const stageEl = document.querySelector('.academyStages');
            const contentEl = document.querySelector('.academyContent');
            const jobEl = document.querySelector('.academyJob');
            if (!stageEl || !contentEl || !jobEl) return { missing: true };
            const stage = stageEl.getBoundingClientRect();
            const content = contentEl.getBoundingClientRect();
            const job = jobEl.getBoundingClientRect();
            const textEls = [...contentEl.children].filter(el => el.matches('.eyebrow,h1,p'));
            const overlap = textEls.some(el => {
                const r = el.getBoundingClientRect();
                return stage.left < r.right - 1 && stage.right > r.left + 1
                    && stage.top < r.bottom - 1 && stage.bottom > r.top + 1;
            });
            return {
                missing: false,
                overflow: document.documentElement.scrollWidth > innerWidth,
                overlap,
                inside: stage.left >= content.left - 1 && stage.right <= content.right + 1,
                gap: job.top >= stage.bottom - 1,
            };
        });
        assert.equal(geometry.missing, false, 'Academy layout missing at ' + width);
        assert.equal(geometry.overflow, false, 'Academy overflow at ' + width);
        assert.equal(geometry.overlap, false, 'Academy stages overlap text at ' + width);
        assert.equal(geometry.inside, true, 'Academy stages outside content at ' + width);
        assert.equal(geometry.gap, true, 'Academy job overlaps stages at ' + width);
    }
    await page.setViewportSize({ width: 390, height: 844 });

    // Every chapter opens directly. Visiting a late chapter grants no mastery.
    await click('stage3');
    await waitTitle('Number guessing: higher or lower');
    assert.equal(await text('#academyBest'), 'Best: not yet');
    assert.equal(await page.locator('.academyStages .mastered').count(), 0);
    await click('stage0');
    await waitTitle('Put 6 in r0');
    await waitBest('Best: not yet');
    assert.equal(await text('#academyStars'), '☆☆☆');
    assert.equal(await text('#academyBest'), 'Best: not yet');
    assert.equal(await page.locator('.criteria li').count(), 3);
    assert.match(await text('#academyCriterion0'), /r0 is 6 on every input/);
    assert.equal(await page.locator('.criteria li.met').count(), 0);

    // A failing check is saved as evidence but does not mark the chapter mastered.
    await click('run');
    await waitNotice('Saved attempt #1');
    assert.equal(await text('#academyStars'), '☆☆☆');
    assert.equal(await page.locator('.attemptBtn').count(), 1);
    assert.match(await page.locator('.attemptBtn').first().textContent(), /0\/3/);
    assert.equal(await page.locator('#stage0').evaluate(el => el.classList.contains('mastered')), false);

    // MOV is the only Academy block at first. Fixture input drives Step.
    assert(!(await page.locator('#op12').isVisible()));
    await compose(page, 'MOV', { Number: 6 });
    await page.waitForFunction(() => (document.querySelector('.saveStrip')?.textContent || '').includes('Saved'), undefined, { timeout: 15000 });
    await waitValue(0);
    await click('step');
    await waitValue(6);
    assert.match((await page.innerText('.status')).replace(/\s+/g, ' '), /Executed 1 \/ 1/);
    await click('run');
    await waitStars('★★★');
    await waitBest('Best: ★★★');
    await waitNotice('Saved attempt #2');
    await page.waitForFunction(() => document.querySelector('#stage0')?.classList.contains('mastered'), undefined, { timeout: 15000 });
    assert.equal(await page.locator('.attemptBtn').count(), 2);
    assert.equal(await text('#stage0 .stageCopy small'), '★★★');
    assert.match(await page.locator('#academyMapSummary').textContent(), /1 of 46 lessons mastered/);
    assert.equal(await page.locator('.criteria li.met').count(), 3);

    // Reload keeps the credited attempt and unlock. Capture this project as a later import probe.
    await reloadPage(page);
    await waitTitle('Put 6 in r0');
    await waitBest('Best: ★★★');
    await page.waitForFunction(() => document.querySelector('#stage0')?.classList.contains('mastered'), undefined, { timeout: 15000 });
    assert.equal(await page.locator('.attemptBtn').count(), 2);
    await openProjectIO();
    const movDownload = page.waitForEvent('download');
    await click('projectDownload');
    const movDownloaded = await movDownload;
    const movExport = readFileSync(await movDownloaded.path(), 'utf8');
    assert.equal(JSON.parse(movExport).modules[0].bodies[0].instructions.length, 1);

    // Double: the selected fixture is live input; constant 12 fails input 9.
    await click('stage1');
    await waitTitle('Double r0');
    await waitInput('r0=6');
    await waitValue(6);
    await click('clear');
    await compose(page, 'MOV', { Number: 6 });
    await compose(page, 'ADD', { B: 0 });
    await click('step');
    assert.match(await page.innerText('#stepReads'), /Step 1 · mov r0, 6 · read r0=6, r1=4, r2=0 → after r0=6, r1=4, r2=0/);
    assert.match(await page.innerText('#stepNextText'), /Next: add r0, r0, r0/);
    await click('step');
    assert.match(await page.innerText('#stepReads'), /Step 2 · add r0, r0, r0 · read r0=6, r1=4, r2=0 → after r0=12, r1=4, r2=0 · wrote r0/);
    assert.match(await page.innerText('#stepNextText'), /Next: program finished/);
    await click('reset');
    assert(!(await page.isVisible('#stepTrace')));
    assert.match(await text('#source'), /mov r0, 6\s+add r0, r0, r0/);
    await click('run');
    await waitStars('☆☆☆');
    await page.waitForFunction(
        () => (document.querySelector('#runSummary')?.textContent || '').includes('With r0=9 and r1=2'),
        undefined,
        { timeout: 15000 }
    );
    assert.match(await text('#runSummary'), /nine: With r0=9 and r1=2, expected r0=18, observed r0=12/);
    assert.equal(await page.locator('.attemptBtn').count(), 1);
    assert.equal(await page.locator('#stage1').evaluate(el => el.classList.contains('mastered')), false);

    // Build a 2-star solution in Developer; opening Developer alone awards nothing,
    // returning to Academy rechecks, saves and unlocks Calculator.
    await click('clear');
    await click('openDeveloper');
    await page.waitForFunction(() => {
        const btn = document.querySelector('#returnAcademy');
        return btn && btn.getBoundingClientRect().width > 0;
    }, undefined, { timeout: 15000 });
    assert.equal(await text('#academyBest'), 'Best: not yet');
    assert.equal(await page.locator('.attemptBtn').count(), 1);
    assert.equal(await page.locator('#stage1').evaluate(el => el.classList.contains('mastered')), false);
    await click('clear');
    await click('add');
    await select('dst', 1);
    await select('lhs', 1);
    await select('rhs', 1);
    await click('op14');
    assert.match(await text('#source'), /and r1, r1, r1/);
    await click('returnAcademy');
    await waitTitle('Double r0');
    await waitStars('★★☆');
    await waitBest('Best: ★★☆');
    await waitNotice('Saved attempt #2');
    await page.waitForFunction(() => document.querySelector('#stage1')?.classList.contains('mastered'), undefined, { timeout: 15000 });
    assert.equal(await page.locator('.attemptBtn').count(), 2);

    // Reopen the 2-star copy, improve it to the single ADD and keep both attempts.
    await openDisclosure('academyAttemptsDisclosure');
    await page.locator('.attemptBtn.best').click();
    await waitNotice('Reopened attempt #2');
    assert.match(await text('#source'), /and r1, r1, r1/);
    await click('clear');
    await compose(page, 'ADD', { B: 0 });
    await click('run');
    await waitStars('★★★');
    await waitBest('Best: ★★★');
    await waitNotice('Saved attempt #3');
    assert.equal(await page.locator('.attemptBtn').count(), 3);
    const attemptRows = (await page.locator('.attemptBtn').allInnerTexts()).map(t => t.replace(/\s+/g, ' '));
    assert.match(attemptRows[0], /Attempt 1/);
    assert.match(attemptRows[0], /0\/3/);
    assert.match(attemptRows[1], /Attempt 2/);
    assert.match(attemptRows[1], /2\/3/);
    assert.match(attemptRows[2], /Attempt 3/);
    assert.match(attemptRows[2], /3\/3/);
    assert(await page.locator('.attemptBtn').nth(2).evaluate(el => el.classList.contains('best')));

    // Undo changes the live draft only; saved success and best evidence remain.
    await click('undo');
    assert.equal(await text('#academyBest'), 'Best: ★★★');
    assert.equal(await page.locator('.attemptBtn').count(), 3);
    await click('redo');
    assert.match(await text('#source'), /add r0, r0, r0/);

    // Fork copy has its own project namespace but never changes Academy best/attempts.
    const bestBeforeFork = await text('#academyBest');
    const attemptsBeforeFork = await page.locator('.attemptBtn').count();
    await openProjectIO();
    await click('forkProject');
    await page.waitForFunction(() => (document.querySelector('.ioNotice')?.textContent || '').includes('Forked to copy-1'), undefined, { timeout: 15000 });
    assert.equal(await page.evaluate(() => localStorage.getItem('assemblock:v1:active')), 'copy-1');
    assert.equal(await text('#academyBest'), bestBeforeFork);
    assert.equal(await page.locator('.attemptBtn').count(), attemptsBeforeFork);

    // Calculator is playable in the Academy on a phone, including live flags.
    await page.setViewportSize({ width: 390, height: 844 });
    await click('stage2');
    await waitTitle('Add at different widths');
    await waitInput('8-bit unsigned');
    assert.equal(await text('#academyBest'), 'Best: not yet');
    assert(!(await page.locator('#add').isVisible()));
    assert(!(await page.locator('#op64').isVisible()));
    assert(!(await page.locator('#preset255x8').isVisible()));
    // Repair the ADD carried over from Double, then verify the composer can build it too.
    await page.locator('.guideEdit').first().tap();
    await page.selectOption('#composeB', '1');
    await click('placeBlock');
    assert.match(await text('#source'), /add r0, r0, r1/);
    await click('clear');
    await compose(page, 'ADD', { B: 1 });
    assert.match(await text('#source'), /add r0, r0, r1/);
    assert.equal(await page.locator('.attemptBtn').count(), 0);
    await click('step');
    await waitValue(0);
    assert.equal(await text('#wideBits'), '00000000');
    assert.match(await page.locator('#carryFlag:visible').innerText(), /1 · set/);
    assert(await page.evaluate(() => document.documentElement.scrollWidth <= innerWidth));
    await click('run');
    await waitStars('★★★');
    await waitBest('Best: ★★★');
    await waitNotice('Saved attempt #1');
    await page.waitForFunction(() => (document.querySelector('.saveStrip')?.textContent || '').includes('Saved'), undefined, { timeout: 15000 });
    await page.waitForFunction(() => document.querySelector('#stage2')?.classList.contains('mastered'), undefined, { timeout: 15000 });

    await page.locator('.fixtureBtn').nth(1).click();
    await waitInput('16-bit unsigned');
    await waitValue(255);
    await click('step');
    await waitValue(256);
    assert.equal(await text('#wideBits'), '0000000100000000');
    assert.equal(await text('#wideHex'), '0x0100');
    await page.locator('.fixtureBtn').nth(2).click();
    await waitInput('8-bit signed');
    await waitValue(127);
    await click('step');
    await waitValue(-128);
    assert.equal(await text('#wideBits'), '10000000');
    assert.equal(await text('#wideHex'), '0x80');
    assert.match(await text('#carryFlag'), /0 · clear/);
    assert.match(await text('#overflowFlag'), /1 · set/);

    // Reload keeps every stage best and the selected Calculator stage.
    await reloadPage(page);
    await waitTitle('Add at different widths');
    await waitBest('Best: ★★★');
    assert.equal(await page.locator('.attemptBtn').count(), 1);
    assert.equal(await text('#stage0 .stageCopy small'), '★★★');
    assert.equal(await text('#stage1 .stageCopy small'), '★★★');
    assert.equal(await text('#stage2 .stageCopy small'), '★★★');
    await page.waitForFunction(() => document.querySelector('#stage2')?.classList.contains('mastered'), undefined, { timeout: 15000 });

    // ACA-002 Guess stage: build the comparison tree bottom-up through the
    // control-flow seams, score it, replay low/exact/high fixtures, then prove
    // a non-exiting loop times out without losing the saved attempt.
    await click('nextGuess');
    await waitTitle('Number guessing: higher or lower');
    const heading = await page.locator('#assignmentTitle').boundingBox();
    assert(heading.y >= 0 && heading.y + heading.height < 220, 'Next must bring the new assignment into view');
    for (const width of [320, 390, 1280]) {
        await page.setViewportSize({ width, height: 844 });
        assert(await page.isVisible('.trackRegisters'));
        assert(await page.isVisible('#fieldManual'));
        assert(!(await page.isVisible('#blocksPanel')));
        assert(await page.evaluate(() => document.documentElement.scrollWidth <= innerWidth));
        const editor = await page.locator('article.editor').boundingBox();
        const job = await page.locator('.academyJob').boundingBox();
        assert(width < 761 ? editor.y < job.y : editor.x < job.x);
    }
    await page.setViewportSize({ width: 390, height: 844 });
    await page.locator('#fieldManual summary').tap();
    assert.match(await page.innerText('#fieldManual'), /JLT.*JGT/s);
    await page.locator('#fieldManual summary').tap();
    await waitInput('r0=9, r1=21');
    assert.equal(await text('#academyBest'), 'Best: not yet');
    assert.equal(await page.locator('.fixtureBtn').count(), 6);
    const guessFixtures = (await page.locator('.fixtureBtn').allInnerTexts()).map(t => t.replace(/\s+/g, ' ').trim());
    assert.match(guessFixtures[0], /seed 7 · low/);
    assert.match(guessFixtures[1], /seed 7 · exact/);
    assert.match(guessFixtures[2], /seed 7 · high/);

    await click('clear');

    await page.tap('#pickEmptyBlock');
    for (const op of ['LABEL', 'JMP', 'JLT', 'JGT']) {
        await page.locator('.newChoice').getByText(op, { exact: true }).tap();
        assert.match(await page.innerText('#blockTip'), /label/i);
        await page.getByRole('button', { name: 'Change instruction' }).tap();
    }
    await page.tap('#closeBlockPicker');

    // Build labels bottom-up, then handlers and the common decision block.
    await compose(page, 'LABEL', { Name: 'finish' });
    await compose(page, 'LABEL', { Name: 'high' }, 1);
    await compose(page, 'LABEL', { Name: 'low' }, 1);
    await rowAt(page, 3).locator('.guideEdit').tap();
    assert.equal(await page.inputValue('#composeName'), 'finish');
    await page.fill('#composeName', 'done');
    await page.tap('#placeBlock');
    await page.waitForFunction(
        () => (document.querySelector('#source')?.textContent || '').includes('low:\nhigh:\ndone:'),
        undefined,
        { timeout: 5000 }
    );
    await compose(page, 'MOV', { Dst: 0, Number: 2 }, 3);
    await compose(page, 'MOV', { Dst: 0, Number: 0 }, 2);
    await compose(page, 'JMP', { Target: 'done' }, 3);
    await compose(page, 'JLT', { A: 0, B: 1, Target: 'low' }, 1);
    await compose(page, 'JGT', { A: 0, B: 1, Target: 'high' }, 2);
    await compose(page, 'MOV', { Dst: 0, Number: 1 }, 3);
    await compose(page, 'JMP', { Target: 'done' }, 4);
    await rowAt(page, 1).locator('.guideEdit').tap();
    assert.equal(await page.inputValue('#composeName'), 'low');
    assert.equal(await page.inputValue('#composeB'), '1');
    await page.tap('#closeBlockPicker');
    await page.waitForFunction(
        () => (document.querySelector('#source')?.textContent || '').includes('jlt r0, r1, low'),
        undefined,
        { timeout: 5000 }
    );
    const guessSource = 'section .text\nglobal shipment\nshipment:\n    jlt r0, r1, low\n'
        + '    jgt r0, r1, high\n    mov r0, 1\n    jmp done\nlow:\n    mov r0, 0\n'
        + '    jmp done\nhigh:\n    mov r0, 2\ndone:\n    ret';
    assert.equal(await text('#source'), guessSource);
    await rowAt(page, 5).locator('.guideEdit').tap();
    await page.fill('#composeName', 'below');
    await page.tap('#placeBlock');
    assert.equal(await text('#source'), guessSource.replaceAll('low', 'below'));
    await click('undo');
    assert.equal(await text('#source'), guessSource);
    await click('run');
    assert(await page.isVisible('#nextInventory'));
    await waitStars('★★★');
    await waitBest('Best: ★★★');
    await waitNotice('Saved attempt #1');
    assert.equal(await page.locator('.criteria li.met').count(), 3);

    // Replay low, exact and high guesses against the seeded secret.
    const guesses = [
        { input: 'r0=9, r1=21', expected: 'r0=0', value: 0 },
        { input: 'r0=21, r1=21', expected: 'r0=1', value: 1 },
        { input: 'r0=42, r1=21', expected: 'r0=2', value: 2 },
    ];
    for (let i = 0; i < guesses.length; i++) {
        await page.locator('.fixtureBtn').nth(i).click();
        await waitInput(guesses[i].input);
        assert.equal((await text('#academyFixtureExpected')).trim(), 'Expected: ' + guesses[i].expected);
        await click('run');
        await waitValue(guesses[i].value);
    }

    // A non-exiting loop hits the bounded guessing budget, keeps the program
    // in the editor, and does not overwrite the saved best attempt.
    await click('openDeveloper');
    await page.waitForFunction(() => {
        const btn = document.querySelector('#returnAcademy');
        return btn && btn.getBoundingClientRect().width > 0;
    }, undefined, { timeout: 15000 });
    await click('clear');
    await page.fill('#labelDraft', 'spin');
    await click('op60');
    await page.fill('#targetDraft', 'spin');
    await click('op61');
    await page.waitForFunction(
        () => (document.querySelector('#source')?.textContent || '').includes('jmp spin'),
        undefined,
        { timeout: 5000 }
    );
    await click('returnAcademy');
    await click('reset');
    assert(!(await page.isVisible('#runSummary')));
    await click('run');
    await waitNotice('already saved');
    await page.waitForFunction(
        () => (document.querySelector('#runSummary')?.textContent || '').includes('timeout'),
        undefined,
        { timeout: 15000 }
    );
    assert.match(await text('#source'), /jmp spin/);
    assert.equal(await text('#academyBest'), 'Best: ★★★');
    assert.equal(await page.locator('.attemptBtn').count(), 2);
    await reopenFirstAttempt();
    await waitNotice('Reopened attempt #1');
    assert.equal(await text('#source'), guessSource);

    // ACA-003 Inventory stage: inspect record 7, commit a watched typed store,
    // rewind it, save the attempt, then reject an out-of-range selection without
    // changing the saved best or attempt list.
    await click('stage4');
    await waitTitle('Inventory project: record 7');
    assert(await page.isVisible('#inventoryRunSeven'));
    assert(!(await page.isVisible('#inventoryLab')));
    await click('inventoryOpenLegacy');
    await page.waitForFunction(
        () => {
            const lab = document.querySelector('#inventoryLab');
            return lab && lab.offsetParent !== null;
        },
        undefined,
        { timeout: 15000 }
    );
    assert.equal(await page.inputValue('#inventoryRecord'), '7');
    assert.equal(await page.inputValue('#inventoryAmount'), '2');
    assert.equal(await text('#academyBest'), 'Best: not yet');
    await click('inventoryInspect');
    await page.waitForFunction(
        () => (document.querySelector('#inventoryMessage')?.textContent || '')
            .includes('Inspected record 7'),
        undefined,
        { timeout: 5000 }
    );
    const beforeHex = await text('#inventoryBeforeHex');
    assert.match(beforeHex, /^[0-9A-F]{2}( [0-9A-F]{2}){7}$/);
    assert.equal(await text('#inventoryBeforeQuantity'), '65');
    assert.match(await text('#inventoryReadout'), /4152/);

    await click('inventoryUpdate');
    await page.waitForFunction(
        () => (document.querySelector('#inventoryMessage')?.textContent || '')
            .includes('Watched store committed')
            && document.querySelector('#inventoryAfterQuantity')?.textContent === '67'
            && (document.querySelector('#inventoryWatch')?.textContent || '')
                .includes('inventory-quantity-watch'),
        undefined,
        { timeout: 5000 }
    );
    const afterHex = await text('#inventoryAfterHex');
    assert.notEqual(afterHex, beforeHex);
    assert.match(await text('#inventoryWatch'), /Watchpoint fired.*1 unique hit/);

    await click('inventoryRewind');
    await page.waitForFunction(
        () => (document.querySelector('#inventoryMessage')?.textContent || '')
            .includes('Rewind complete')
            && document.querySelector('#inventoryRestoredQuantity')?.textContent === '65'
            && (document.querySelector('#inventoryCompare')?.textContent || '')
                .includes('79 unrelated bytes match'),
        undefined,
        { timeout: 5000 }
    );
    assert.equal(await text('#inventoryRestoredHex'), beforeHex);
    assert.match(await text('#inventoryRewindStatus'), /History rewind restored record 7/);

    await click('checkAcademy');
    await waitStars('★★★');
    await waitBest('Best: ★★★');
    await waitNotice('Saved attempt #1');
    assert.equal(await page.locator('.attemptBtn').count(), 1);
    assert.equal(await text('#stage4 .stageCopy small'), '★★★');
    assert.equal(await page.locator('.criteria li.met').count(), 3);

    // Out-of-range selection is explained and never replaces the saved best.
    const bestBeforeInvalid = await text('#academyBest');
    const attemptsBeforeInvalid = await page.locator('.attemptBtn').count();
    await page.fill('#inventoryRecord', '10');
    await click('inventoryInspect');
    await page.waitForFunction(
        () => (document.querySelector('#inventoryMessage')?.textContent || '')
            .includes('outside 0–9'),
        undefined,
        { timeout: 5000 }
    );
    assert(await page.locator('#inventoryMessage').evaluate(el => el.classList.contains('fault')));
    await click('checkAcademy');
    await waitNotice('Not saved');
    assert.equal(await text('#academyBest'), bestBeforeInvalid);
    assert.equal(await page.locator('.attemptBtn').count(), attemptsBeforeInvalid);
    assert.equal(await text('#stage4 .stageCopy small'), '★★★');

    await click('stage5');
    await waitTitle('Ticket economy: open the booth');
    assert.equal(await text('#ticketGuest'), '42');
    assert.equal(await text('#ticketBooth'), '0');
    await page.fill('#ticketPrice', '0');
    await click('ticketSell');
    assert.match(await text('#ticketNotice'), /Enter a whole price/);
    await page.fill('#ticketPrice', '42');
    await click('ticketSell');
    assert.equal(await text('#ticketGuest'), '0');
    assert.equal(await text('#ticketBooth'), '42');
    const receipt = await text('#ticketReceipt');
    await click('ticketReplay');
    assert.match(await text('#ticketNotice'), /Duplicate event refused/);
    assert.equal(await text('#ticketReceipt'), receipt);
    await click('ticketRewind');
    await page.fill('#ticketPrice', '43');
    await click('ticketSell');
    assert.match(await text('#ticketNotice'), /Insufficient funds/);
    assert.equal(await text('#ticketGuest'), '42');
    assert.equal(await text('#ticketBooth'), '0');
    await click('checkAcademy');
    await waitStars('★★★');
    await waitBest('Best: ★★★');
    await waitNotice('Saved attempt #1');

    await page.locator('#ticketLab summary').click();
    await click('ticketPrepare');
    const { buildAndRun } = require('./tools/native-compare.cjs');
    for (const [link, fixture] of [['ticketExact', 'ticket-exact'], ['ticketHigh', 'ticket-unaffordable']]) {
        const download = page.waitForEvent('download');
        await click(link);
        const file = await download;
        const bundle = JSON.parse(readFileSync(await file.path(), 'utf8'));
        assert.equal(bundle.projectId, 'academy-tickets');
        assert.equal(bundle.spans.length, 5);
        assert.match(bundle.source, /jlt r0, r1, wallet_done/);
        const report = await buildAndRun({
            export: bundle, compiler: process.env.BRIEVC, currentExport: () => bundle,
        }, fixture);
        assert.equal(report.status, 'match', JSON.stringify(report.targets.map(target => target.stages)));
    }
    await reloadPage(page);
    await waitTitle('Ticket economy: open the booth');
    await waitBest('Best: ★★★');
    await reopenFirstAttempt();
    await waitNotice('Reopened attempt #1');
    await waitStars('★★★');
    assert.equal(await text('#ticketGuest'), '42');
    assert.equal(await text('#ticketBooth'), '0');
    assert(await page.evaluate(() => document.documentElement.scrollWidth <= innerWidth));
    console.log('Passed ACA-004 ticket ledger, rewind, saved replay and two-target exports');

    await click('stage6');
    await waitTitle('Pixel editor: light the runway');
    const runway = page.locator('#academyPixelLab .pixelTile');
    await runway.nth(15).waitFor();
    assert.equal(await text('#academyPixelHash'), '0');
    await click('runwayAmber');
    await runway.nth(4).press('Enter');
    await click('checkAcademy');
    await waitNotice('Not saved');
    await click('runwayClear');
    await click('runwayTeal');
    for (let i = 4; i < 8; i++) await runway.nth(i).press('Enter');
    const keyboardHash = await text('#academyPixelHash');
    const pixels = await page.locator('#academyPixelImage').evaluate(async image => {
        await image.decode();
        const canvas = document.createElement('canvas');
        canvas.width = canvas.height = 4;
        const ctx = canvas.getContext('2d');
        ctx.drawImage(image, 0, 0, 4, 4);
        return Array.from(ctx.getImageData(0, 0, 4, 4).data);
    });
    for (let i = 0; i < 16; i++) {
        assert.deepEqual(pixels.slice(i * 4, i * 4 + 4), i >= 4 && i < 8 ? [80, 207, 183, 255] : [0, 0, 0, 0]);
    }
    await runway.nth(4).focus();
    assert.match(await text('#academyPixelSelected'), /byte 20.*RGBA 80, 207, 183, 255/);
    await page.setViewportSize({ width: 320, height: 844 });
    await click('runwayClear');
    for (let i = 4; i < 8; i++) await runway.nth(i).tap();
    assert.equal(await text('#academyPixelHash'), keyboardHash);
    await click('runwayReplay');
    assert.match(await text('#academyPixelNotice'), /Replay matched/);
    await click('checkAcademy');
    await waitStars('★★★');
    await waitBest('Best: ★★★');
    await reloadPage(page);
    await waitTitle('Pixel editor: light the runway');
    await reopenFirstAttempt();
    await waitStars('★★★');
    assert.equal(await text('#academyPixelHash'), keyboardHash);
    assert(await page.evaluate(() => document.documentElement.scrollWidth <= innerWidth));
    await page.setViewportSize({ width: 390, height: 844 });
    console.log('Passed ACA-005 exact runway image, inspection, keyboard/touch parity and saved replay');

    await click('stage7');
    await waitTitle('Arcade project: grid catch');
    await click('arcadeUp');
    await click('arcadePause');
    await click('arcadeUp');
    assert.match(await text('#arcadeInfo'), /Tick 1 \/ 24 · Score 0/);
    await click('arcadePause');
    await click('arcadeUp');
    await click('arcadeUp');
    assert.match(await text('#arcadeInfo'), /Tick 3 \/ 24 · Score 1/);
    await click('arcadeUp');
    assert.match(await text('#arcadeInfo'), /Tick 3 \/ 24 · Score 1/);
    const sound = await page.locator('#arcadeSound').getAttribute('src');
    assert.match(sound, /^data:audio\/wav,RIFF/);
    assert.equal(Buffer.from(sound.split(',')[1].replace(/%([0-9A-F]{2})/g,
        (_, hex) => String.fromCharCode(parseInt(hex, 16))), 'latin1').readUInt32LE(40), 1600);
    await click('arcadeReplay');
    assert.match(await text('#arcadeNotice'), /30 and 60 FPS/);
    assert(await page.locator('#arcadeSound').evaluate(el => el.paused));
    await click('checkAcademy');
    await waitStars('★★★');
    await waitBest('Best: ★★★');
    await reloadPage(page);
    await waitTitle('Arcade project: grid catch');
    await reopenFirstAttempt();
    await waitStars('★★★');
    assert.match(await text('#arcadeInfo'), /Tick 3 \/ 24 · Score 1/);
    console.log('Passed ACA-006 pause, collision, optional PCM cue, replay parity and saved match');

    await click('stage8');
    await waitTitle('World editor: first ride');
    const terrain = page.locator('#academyWorldLab .worldTile');
    await terrain.nth(23).waitFor();
    assert.equal(await text('#worldBalance'), '42 credits');
    await terrain.nth(7).click();
    await click('worldRide');
    assert.match(await text('#worldNotice'), /adjacent path/);
    await terrain.nth(1).click();
    await click('worldPath');
    assert.equal(await text('#worldBalance'), '40 credits');
    await terrain.nth(7).click();
    await click('worldRide');
    assert.equal(await text('#worldBalance'), '10 credits');
    assert.match(await text('#worldInspect'), /Ride #2/);
    await click('worldRide');
    assert.match(await text('#worldNotice'), /occupied/);
    assert.equal(await text('#worldBalance'), '10 credits');
    const beforePan = await text('#worldInspect');
    await click('worldPanLeft');
    await click('worldZoomIn');
    assert.match(await text('#worldInspect'), /Ride #2/);
    assert.notEqual(await text('#worldInspect'), beforePan);
    const scene = await page.locator('#worldFrame').evaluate(async image => {
        await image.decode();
        return image.getAttribute('src');
    });
    assert.match(scene, /polygon/);
    await click('worldReplay');
    assert.match(await text('#worldNotice'), /replay matched/i);
    await click('checkAcademy');
    await waitStars('★★★');
    await waitBest('Best: ★★★');
    await reloadPage(page);
    await waitTitle('World editor: first ride');
    await reopenFirstAttempt();
    await waitStars('★★★');
    assert.equal(await text('#worldBalance'), '10 credits');
    await terrain.nth(14).click();
    assert.match(await text('#worldInspect'), /Ride #2/);
    assert(await page.evaluate(() => document.documentElement.scrollWidth <= innerWidth));
    console.log('Passed ACA-007 path, ride, atomic refusal, camera, inspection and saved construction replay');

    await click('stage9');
    await waitTitle('Crowd project: reopen the route');
    assert(await page.locator('#crowdLab').isVisible());
    assert(await page.evaluate(() => document.documentElement.scrollWidth <= innerWidth));
    await click('crowdRepair');
    assert.match(await text('#crowdNotice'), /Inspect the blocked guest first/);
    await click('crowdInspect');
    assert.match(await text('#crowdGuestText'), /blocked.*position watch: unchanged/);
    assert.match(await text('#crowdNotice'), /Breakpoint hit/);
    await click('crowdRepair');
    assert.match(await text('#crowdGuestText'), /position watch: 0 → 1/);
    assert.match(await text('#crowdNotice'), /one guest per tick/);
    await click('crowdReplay');
    assert.match(await text('#crowdNotice'), /Replay matched arrival order/);
    await click('checkAcademy');
    await waitStars('★★★');
    await waitBest('Best: ★★★');
    await reloadPage(page);
    await waitTitle('Crowd project: reopen the route');
    await reopenFirstAttempt();
    await waitStars('★★★');
    console.log('Passed ACA-008 blocked guest inspection, repair, capacity replay and saved attempt');

    await click('stage10');
    await waitTitle('Save project: recover the park');
    await click('recoveryOpen');
    assert.match(await text('#recoveryStatus'), /Prepare generation 2 first/);
    await click('recoveryBuildOther');
    await waitStars('★☆☆');
    const cabinetKey = 'assemblock:v1:academy:saves:cabinet';
    const originalCabinet = await page.evaluate(key => localStorage.getItem(key), cabinetKey);
    await page.evaluate(key => {
        const original = Storage.prototype.setItem;
        window.__worldSetItem = original;
        Storage.prototype.setItem = function (name, value) {
            if (name === key) throw new DOMException('full', 'QuotaExceededError');
            return original.call(this, name, value);
        };
    }, cabinetKey);
    await click('recoveryPrepare');
    assert.match(await text('#recoveryStatus'), /Could not publish/);
    await waitStars('★☆☆');
    assert.equal(await page.evaluate(key => localStorage.getItem(key), cabinetKey), originalCabinet);
    await page.evaluate(() => { Storage.prototype.setItem = window.__worldSetItem; });
    await click('recoveryPrepare');
    await waitStars('★★☆');
    const [download] = await Promise.all([
        page.waitForEvent('download'), click('recoveryDownload'),
    ]);
    const checkpoint = JSON.parse(readFileSync(await download.path(), 'utf8'));
    assert.equal(checkpoint[0], 2);
    assert.equal(checkpoint[1], 2);
    await click('recoveryDamage');
    assert.match(await text('#recoveryStatus'), /working copy of generation 2 is damaged/);
    assert.equal(await text('#recoveryDownload'), 'Download original checkpoint');
    await reloadPage(page);
    await waitTitle('Save project: recover the park');
    assert.match(await text('#recoveryStatus'), /Generation 2 is damaged/);
    await click('recoveryOpen');
    await waitStars('★★★');
    const recoveryReadout = await text('#recoveryState');
    assert.match(recoveryReadout, /1:10:51626:1,2/);
    await click('checkAcademy');
    await waitBest('Best: ★★★');
    await reloadPage(page);
    await waitTitle('Save project: recover the park');
    await reopenFirstAttempt();
    await waitStars('★★★');
    assert.equal(await text('#recoveryState'), recoveryReadout);
    console.log('Passed ACA-009 checkpoint download, damaged generation fallback and fresh reload');

    await click('dev');
    await page.locator('#profilerPanel summary').click();
    await click('inspectProfile');
    assert.match(await text('#profileSummary'), /Move guest.*26 inclusive.*merged instructions 17 and 18.*11 \/ 40 unknown/);
    console.log('Passed PERF-001 Developer attribution of fixed teaching samples');

    // A fresh browser import of a correct project shows the provisional result but
    // cannot award best stars or unlock a stage without an Academy check/attempt.
    await freshPage(page);
    await waitTitle('Put 6 in r0');
    await waitBest('Best: not yet');
    await openProjectIO();
    await page.fill('#importProject', movExport);
    await page.waitForTimeout(80);
    await click('importProjectBtn');
    await page.waitForFunction(() => (document.querySelector('.ioNotice')?.textContent || '').includes('Project validated and imported'), undefined, { timeout: 15000 });
    await waitStars('★★★');
    assert.equal(await text('#academyBest'), 'Best: not yet');
    assert.equal(await page.locator('#stage0').evaluate(el => el.classList.contains('mastered')), false);
    assert.equal(await page.locator('.attemptBtn').count(), 0);
    await page.evaluate(() => localStorage.setItem('assemblock:v1:academy:progress', '{"stars":3,"unlocked":true}'));
    await reloadPage(page);
    await waitTitle('Put 6 in r0');
    await waitBest('Best: not yet');
    assert.equal(await page.locator('#stage0').evaluate(el => el.classList.contains('mastered')), false);
    assert.equal(await page.locator('.attemptBtn').count(), 0);
    console.log('Passed Academy campaign, attempt history, direct chapter entry, Developer return and import isolation');
}

// MEM-007: memory inspector. Guest 7 pointer navigation jumps to byte 89;
// the committed hunger update changes exactly one byte, produces read/write
// events and distinguishes zero, unknown and unmapped cells. Scrolling the
// already-rendered window is presentation-only.
async function memoryInspector(page) {
    const click = id => page.click('#' + id);
    const text = async sel => ((await page.textContent(sel)) || '').trim();
    const offsetIs = value => page.waitForFunction(
        expected => document.querySelector('#inspectWindow')?.getAttribute('data-inspect-offset') === String(expected),
        value,
        {timeout: 5000}
    );

    await freshPage(page);
    await page.waitForFunction(
        () => document.querySelector('#value')?.textContent === '0',
        undefined,
        {timeout: 15000}
    );
    await click('dev');
    await page.waitForFunction(
        () => document.querySelectorAll('.inspectGuestBtn').length === 10,
        undefined,
        {timeout: 15000}
    );
    assert.equal(await page.locator('.inspectFieldRow').count(), 7);
    assert.equal(await page.locator('.inspectByteCell').count(), 24);

    await page.locator('.inspectGuestBtn').filter({hasText: 'guest[7]'}).click();
    await page.waitForFunction(
        () => (document.querySelector('.inspectPointer')?.textContent || '').includes('guest[7] @4180'),
        undefined,
        {timeout: 5000}
    );
    const hunger = page.locator('.inspectFieldRow').filter({hasText: 'hunger'});
    await hunger.locator('button').click();
    await offsetIs(89);
    assert.match(await text('.inspectGridPanel .jobHead small'), /Bytes 89–112/);
    assert.match(await hunger.innerText(), /@89/);
    assert.match(await hunger.innerText(), /FE/);

    const beforeCells = await page.locator('.inspectByteCell').allInnerTexts();
    await click('inspectRun');
    await page.waitForFunction(
        () => document.querySelectorAll('.inspectEventBtn').length === 2
            && document.querySelectorAll('.inspectByteCell.changed').length === 1,
        undefined,
        {timeout: 5000}
    );
    const afterCells = await page.locator('.inspectByteCell').allInnerTexts();
    const differences = afterCells.filter((entry, index) => entry !== beforeCells[index]);
    assert.equal(differences.length, 1);
    assert.match(differences[0], /FF/);
    assert.equal(await page.getAttribute('.inspectGridPanel', 'data-inspect-changed'), '1');
    assert.match(await text('.inspectPointer'), /254.*255|255.*1 changed byte/);

    // Select the committed read and write events: each highlights the same
    // byte, but only the write marks it changed.
    await page.locator('.inspectEventBtn').nth(0).click();
    await page.waitForFunction(
        () => document.querySelectorAll('.inspectByteCell.read').length === 1
            && document.querySelectorAll('.inspectByteCell.changed').length === 0,
        undefined,
        {timeout: 5000}
    );
    await page.locator('.inspectEventBtn').nth(1).click();
    await page.waitForFunction(
        () => document.querySelectorAll('.inspectByteCell.write.changed').length === 1,
        undefined,
        {timeout: 5000}
    );

    // Distinguish uninitialized/unknown, initialized zero and unmapped bytes.
    await page.fill('#inspectOffset', '42');
    await offsetIs(42);
    assert.equal(await page.locator('.inspectByteCell.unknown').count(), 1);
    assert.equal(await page.locator('.inspectByteCell.zero').count(), 0);
    assert.match(await text('.inspectGridPanel .jobHead small'), /unknown 1/);

    await page.fill('#inspectOffset', '0');
    await offsetIs(0);
    assert.equal(await page.locator('.inspectByteCell.zero').count(), 2);
    assert.match(await text('.inspectGridPanel .jobHead small'), /unknown 0/);

    await page.fill('#inspectOffset', '128');
    await offsetIs(128);
    assert.equal(await page.locator('.inspectByteCell.unmapped').count(), 24);
    assert.match(await text('.inspectGridPanel .jobHead small'), /mapped 0.*unmapped 24/);

    // Return to the changed byte and scroll the already-rendered strip. No new
    // events and no changed cells may appear; the DOM window stays identical.
    await page.fill('#inspectOffset', '89');
    await offsetIs(89);
    const beforeScroll = await page.locator('.inspectByteCell').allInnerTexts();
    await page.evaluate(() => {
        const win = document.querySelector('#inspectWindow');
        win.scrollLeft = 180;
        win.dispatchEvent(new Event('scroll', {bubbles: true}));
    });
    await page.waitForFunction(
        () => document.querySelector('#inspectWindow').scrollLeft > 0,
        undefined,
        {timeout: 5000}
    );
    await page.waitForTimeout(120);
    assert.deepEqual(await page.locator('.inspectByteCell').allInnerTexts(), beforeScroll);
    assert.equal(await page.locator('.inspectEventBtn').count(), 2);
    assert.equal(await page.locator('.inspectByteCell.changed').count(), 1);

    await click('inspectReset');
    await offsetIs(0);
    assert.equal(await page.locator('.inspectEventBtn').count(), 0);
    assert.equal(await page.locator('.inspectByteCell.changed').count(), 0);
    assert.match(await text('.inspectNotice'), /Sample memory reset/);

    // Portrait/desktop geometry: the lab stays inside the viewport and the
    // byte strip scrolls internally instead of widening the document.
    for (const width of [320, 390, 768, 1280]) {
        await page.setViewportSize({width, height: 844});
        await page.waitForTimeout(140);
        const geometry = await page.evaluate(() => {
            const lab = document.querySelector('#memoryLab').getBoundingClientRect();
            const win = document.querySelector('#inspectWindow');
            const box = win.getBoundingClientRect();
            return {
                overflow: document.documentElement.scrollWidth > innerWidth,
                inside: lab.left >= -1 && lab.right <= innerWidth + 1,
                gridInside: box.left >= lab.left - 1 && box.right <= innerWidth + 1,
                scrollable: win.scrollWidth > win.clientWidth,
            };
        });
        assert.equal(geometry.overflow, false, 'document overflow at ' + width);
        assert.equal(geometry.inside, true, 'memory inspector escapes viewport at ' + width);
        assert.equal(geometry.gridInside, true, 'byte grid escapes inspector at ' + width);
        assert.equal(geometry.scrollable, true, 'byte grid must scroll internally at ' + width);
    }
    await page.setViewportSize({width: 390, height: 844});
    console.log('Passed MEM-007 memory inspector: guest 7 pointer, byte 89 jump, one changed byte, events, unknown/zero/unmapped and scroll safety');
}

// MEM-008: stack visualizer. Profile pointers and alignments stay explicit,
// pushes/pops restore the starting pointer, inferred caller slots remain
// distinct from observed push/frame markers, a bad-alignment probe leaves
// live state unchanged and the portrait frame list scrolls internally.
async function stackLab(page) {
    const click = id => page.click('#' + id);
    const text = async sel => ((await page.textContent(sel)) || '').trim();
    const waitFor = (fn, arg, timeout = 5000) => page.waitForFunction(fn, arg, {timeout});

    await freshPage(page);
    await waitFor(() => document.querySelector('#value')?.textContent === '0', undefined, 15000);
    await click('dev');
    await waitFor(
        () => document.querySelectorAll('.stackRow').length === 1
            && (document.querySelector('#stackFrameSummary')?.textContent || '').includes('0 observed'),
        undefined,
        15000
    );

    assert.equal(await page.getAttribute('#stackLab', 'data-stack-profile'), 'Portable');
    assert.equal(await page.locator('#stackProfilePortable:visible').count(), 1);
    assert.equal(await page.locator('#stackProfileAArch64:visible').count(), 0);
    assert.equal(await page.locator('#stackProfileRv64:visible').count(), 0);
    assert.doesNotMatch(await page.innerText('body'), /AArch64|RV64|SLLI/);
    assert.match(await text('#stackPointer'), /sp 0x7FF8 · 32760 · 256 B region/);
    assert.match(await text('#stackRegion'), /portable-stack.*0x7F00–0x8000.*downward/);
    assert.match(await text('#stackMeta'), /Portable.*sp\/fp.*8 B alignment.*4 B words/);
    assert.match(await text('#stackFrameSummary'), /0 observed · 1 inferred/);
    assert.equal(await page.locator('.stackRow.inferred').count(), 1);
    assert.equal(await page.locator('.stackRow.current').count(), 1);
    assert.match(
        await page.locator('.stackRow').innerText(),
        /0x7FF8[\s\S]*inferred saved slot[\s\S]*0x401000 \(4198400\)[\s\S]*INFERRED[\s\S]*SP/
    );

    // Architecture stack chips follow the existing hidden-until-added tracks.
    await click('targets');
    await click('armToggle');
    await click('targets');
    await click('rvToggle');
    await waitFor(
        () => document.querySelectorAll('#stackProfileAArch64:not([style*="none"])').length === 1
            && document.querySelectorAll('#stackProfileRv64:not([style*="none"])').length === 1,
        undefined,
        5000
    );
    await click('stackProfileAArch64');
    await waitFor(
        () => document.querySelector('#stackLab')?.getAttribute('data-stack-profile') === 'AArch64'
            && (document.querySelector('#stackPointer')?.textContent || '').includes('0x7FF0'),
        undefined,
        5000
    );

    await click('stackPush');
    await waitFor(
        () => (document.querySelector('#stackPointer')?.textContent || '').includes('0x7FE0')
            && (document.querySelector('#stackFrameSummary')?.textContent || '').includes('1 observed')
            && document.querySelectorAll('.stackRow.observed').length === 1,
        undefined,
        5000
    );
    let rows = await page.locator('.stackRow').allInnerTexts();
    assert.equal(rows.length, 2);
    assert.match(rows[0], /0x7FF0[\s\S]*inferred saved slot[\s\S]*INFERRED/);
    assert.match(rows[1], /0x7FE0[\s\S]*push 42[\s\S]*0x2A \(42\)[\s\S]*PUSH[\s\S]*SP/);
    assert.equal(await page.locator('.stackRow.current').count(), 1);

    await page.fill('#stackValue', '99');
    await click('stackPush');
    await waitFor(
        () => (document.querySelector('#stackPointer')?.textContent || '').includes('0x7FD0')
            && (document.querySelector('#stackFrameSummary')?.textContent || '').includes('2 observed')
            && document.querySelectorAll('.stackRow.observed').length === 2,
        undefined,
        5000
    );
    assert.match(await text('#stackRegion'), /AArch64|aarch64-stack/);
    rows = await page.locator('.stackRow').allInnerTexts();
    assert.equal(rows.length, 3);
    assert.match(rows[0], /0x7FF0[\s\S]*inferred saved slot/);
    assert.match(rows[1], /0x7FE0[\s\S]*push 42[\s\S]*0x2A \(42\)/);
    assert.match(rows[2], /0x7FD0[\s\S]*push 99[\s\S]*0x63 \(99\)[\s\S]*PUSH[\s\S]*SP/);
    assert.equal(await page.locator('.stackRow.inferred').count(), 1);

    await click('stackPop');
    await waitFor(
        () => (document.querySelector('#stackPointer')?.textContent || '').includes('0x7FE0')
            && (document.querySelector('#stackNotice')?.textContent || '').includes('Popped 99'),
        undefined,
        5000
    );
    assert.equal(await page.locator('.stackRow.observed').count(), 1);
    assert.equal(await page.locator('.stackRow.inferred').count(), 1);

    await click('stackPop');
    await waitFor(
        () => (document.querySelector('#stackPointer')?.textContent || '').includes('0x7FF0')
            && (document.querySelector('#stackNotice')?.textContent || '').includes('Popped 42'),
        undefined,
        5000
    );
    assert.match(await text('#stackFrameSummary'), /0 observed · 1 inferred/);
    rows = await page.locator('.stackRow').allInnerTexts();
    assert.equal(rows.length, 1);
    assert.match(rows[0], /0x7FF0[\s\S]*inferred saved slot[\s\S]*SP/);

    await click('stackEnter');
    await waitFor(
        () => (document.querySelector('#stackPointer')?.textContent || '').includes('0x7FD0')
            && (document.querySelector('#stackNotice')?.textContent || '').includes('Entered callee-frame')
            && document.querySelectorAll('.stackRow.observed').length === 1,
        undefined,
        5000
    );
    assert.match(await page.locator('.stackRow.observed').innerText(), /0x7FD0[\s\S]*callee-frame · 32 B[\s\S]*FRAME/);
    await click('stackLeave');
    await waitFor(
        () => (document.querySelector('#stackPointer')?.textContent || '').includes('0x7FF0')
            && (document.querySelector('#stackNotice')?.textContent || '').includes('Left callee-frame'),
        undefined,
        5000
    );
    assert.match(await text('#stackFrameSummary'), /0 observed · 1 inferred/);

    await page.fill('#stackValue', '42');
    await click('stackPush');
    await waitFor(
        () => (document.querySelector('#stackPointer')?.textContent || '').includes('0x7FE0')
            && document.querySelectorAll('.stackRow.observed').length === 1,
        undefined,
        5000
    );
    const beforePointer = await text('#stackPointer');
    const beforeRows = await page.locator('.stackRow').allInnerTexts();
    await click('stackAlignProbe');
    await waitFor(
        () => (document.querySelector('#stackNotice')?.textContent || '').includes('Bad-alignment probe')
            && document.querySelector('#stackNotice')?.classList.contains('fault'),
        undefined,
        5000
    );
    assert.match(await text('#stackNotice'), /live stack untouched/);
    assert.equal(await text('#stackPointer'), beforePointer);
    assert.deepEqual(await page.locator('.stackRow').allInnerTexts(), beforeRows);
    assert.equal(await page.locator('.stackRow.observed').count(), 1);

    await click('stackReset');
    await waitFor(
        () => (document.querySelector('#stackPointer')?.textContent || '').includes('0x7FF0')
            && (document.querySelector('#stackNotice')?.textContent || '').includes('Stack reset')
            && document.querySelectorAll('.stackRow.inferred').length === 1,
        undefined,
        5000
    );
    assert.match(await text('#stackFrameSummary'), /0 observed · 1 inferred/);
    assert.equal(await page.locator('.stackRow.observed').count(), 0);

    await click('stackProfilePortable');
    await waitFor(
        () => document.querySelector('#stackLab')?.getAttribute('data-stack-profile') === 'Portable'
            && (document.querySelector('#stackPointer')?.textContent || '').includes('0x7FF8'),
        undefined,
        5000
    );
    assert.match(await text('#stackRegion'), /portable-stack.*0x7F00–0x8000.*downward/);
    assert.match(await text('#stackMeta'), /Portable.*sp\/fp.*8 B alignment.*4 B words/);

    await click('stackProfileRv64');
    await waitFor(
        () => document.querySelector('#stackLab')?.getAttribute('data-stack-profile') === 'RV64'
            && (document.querySelector('#stackPointer')?.textContent || '').includes('0x7FF0')
            && (document.querySelector('#stackMeta')?.textContent || '').includes('sp/s0'),
        undefined,
        5000
    );
    assert.match(await text('#stackRegion'), /rv64-stack.*0x7F00–0x8000.*downward/);
    assert.match(await text('#stackMeta'), /16 B alignment/);
    await page.fill('#stackValue', '7');
    await click('stackPush');
    await waitFor(
        () => (document.querySelector('#stackPointer')?.textContent || '').includes('0x7FE0')
            && document.querySelectorAll('.stackRow.observed').length === 1,
        undefined,
        5000
    );
    await click('stackPop');
    await waitFor(
        () => (document.querySelector('#stackPointer')?.textContent || '').includes('0x7FF0')
            && (document.querySelector('#stackNotice')?.textContent || '').includes('Popped 7'),
        undefined,
        5000
    );

    await click('stackProfileAArch64');
    await waitFor(
        () => document.querySelector('#stackLab')?.getAttribute('data-stack-profile') === 'AArch64'
            && (document.querySelector('#stackPointer')?.textContent || '').includes('0x7FF0'),
        undefined,
        5000
    );
    await page.fill('#stackValue', '1');
    for (let pushed = 1; pushed <= 8; pushed += 1) {
        await click('stackPush');
        await waitFor(
            expected => (document.querySelector('#stackFrameSummary')?.textContent || '')
                .startsWith(expected + ' observed'),
            pushed,
            5000
        );
    }

    for (const width of [320, 390, 768, 1280]) {
        await page.setViewportSize({width, height: 844});
        await page.waitForTimeout(140);
        const geometry = await page.evaluate(() => {
            const lab = document.querySelector('#stackLab').getBoundingClientRect();
            const list = document.querySelector('#stackList');
            const box = list.getBoundingClientRect();
            return {
                overflow: document.documentElement.scrollWidth > innerWidth,
                inside: lab.left >= -1 && lab.right <= innerWidth + 1,
                listInside: box.left >= lab.left - 1 && box.right <= innerWidth + 1,
                scrollable: list.scrollHeight > list.clientHeight,
            };
        });
        assert.equal(geometry.overflow, false, 'document overflow at ' + width);
        assert.equal(geometry.inside, true, 'stack lab escapes viewport at ' + width);
        assert.equal(geometry.listInside, true, 'stack list escapes lab at ' + width);
        assert.equal(geometry.scrollable, true, 'stack list must scroll internally at ' + width);
    }
    const scrolled = await page.evaluate(() => {
        const list = document.querySelector('#stackList');
        list.scrollTop = 90;
        return list.scrollTop;
    });
    assert(scrolled > 0, 'stack list must be independently scrollable');
    await page.setViewportSize({width: 390, height: 844});
    console.log('Passed MEM-008 stack visualizer: profiles, aligned pushes, inferred/observed frames, pops, frame enter/leave, atomic bad-alignment fault, reset and portrait scrolling');
}

// MEM-005: visual structure editor. Draft edits preview changed addresses
// and affected uses, Apply/Undo persist through the project autosave path,
// and deleting a referenced field leaves the committed layout intact.
async function layoutEditor(page) {
    const click = id => page.click('#' + id);
    const text = async sel => ((await page.textContent(sel)) || '').trim();
    const waitSaved = generation => page.waitForFunction(
        g => (document.querySelector('.saveStrip')?.textContent || '').includes('Saved · generation ' + g),
        generation,
        {timeout: 8000}
    );
    const rowFor = name => page.locator('.layoutFieldRow').filter({ hasText: name });

    await freshPage(page);
    await page.waitForFunction(
        () => document.querySelector('#value')?.textContent === '0',
        undefined,
        {timeout: 15000}
    );
    await click('dev');
    await page.waitForFunction(
        () => document.querySelectorAll('.layoutFieldRow').length === 7,
        undefined,
        {timeout: 15000}
    );
    assert.equal(await page.locator('.layoutTypeBtn').count(), 2);
    assert.match(await text('#layoutLab .layoutRulerPanel .jobHead small'), /12 bytes · 0 padding/);
    assert.equal(await page.locator('.byteCell').count(), 12);

    // Reorder hunger past energy: preview changes address 5 -> 6 and marks
    // the dependent use guest[7].hunger affected before committing.
    await rowFor('hunger').locator('button[aria-label="Move field down"]').click();
    await page.waitForFunction(
        () => [...document.querySelectorAll('.layoutDiffRow')]
            .some(el => el.textContent.includes('hunger: offset 5 → 6 (+1)')),
        undefined,
        {timeout: 5000}
    );
    assert.match(await rowFor('hunger').innerText(), /@6/);
    const affected = page.locator('.layoutUseRow.affected');
    assert.equal(await affected.count(), 1);
    assert.match(await affected.innerText(), /guest\[7\]\.hunger/);
    assert.match(await affected.innerText(), /field @5 → @6/);

    await click('layoutApply');
    await waitSaved(1);
    assert.match(await text('.layoutNotice'), /Layout applied/);
    await click('layoutUndo');
    await waitSaved(2);
    assert.match(await rowFor('hunger').innerText(), /@5/);
    assert.equal(await page.locator('.layoutUseRow.affected').count(), 0);

    // Reapply and reopen: the order is persisted in the project layout JSON.
    await rowFor('hunger').locator('button[aria-label="Move field down"]').click();
    await click('layoutApply');
    await waitSaved(3);
    const savedProject = await page.evaluate(key => {
        const envelope = JSON.parse(localStorage.getItem(key));
        return JSON.parse(envelope.project);
    }, 'assemblock:v1:project:main:generation:3');
    const guestType = savedProject.layout.types.find(item => item.id === 'guest');
    assert.deepEqual(guestType.fields.slice(3, 5).map(field => field.name), ['energy', 'hunger']);
    await reloadPage(page);
    await click('dev');
    await page.waitForFunction(
        () => document.querySelectorAll('.layoutFieldRow').length === 7,
        undefined,
        {timeout: 15000}
    );
    assert.match(await rowFor('hunger').innerText(), /@6/);

    // Select the compiler fixture: six tail padding cells, then edit width and
    // alignment and preview the changed offsets/stride before applying.
    await page.locator('.layoutTypeBtn').nth(1).click();
    await page.waitForFunction(
        () => document.querySelectorAll('.byteCell').length === 24,
        undefined,
        {timeout: 15000}
    );
    assert.equal(await page.locator('.byteCell.padding').count(), 6);
    const wallet = () => rowFor('wallet');
    await wallet().locator('button[aria-label="Decrease width"]').click();
    await wallet().locator('button[aria-label="Decrease alignment"]').click();
    await page.waitForFunction(
        () => [...document.querySelectorAll('.layoutDiffRow')].some(el => {
            const s = el.textContent;
            return s.includes('wallet') && s.includes('width 8 → 4') && s.includes('align 8 → 4');
        }),
        undefined,
        {timeout: 5000}
    );
    assert.match(await wallet().innerText(), /4 B · align 4/);
    assert.match(await page.locator('.layoutUseRow.affected').innerText(), /guests\[0\]\.wallet/);
    await click('layoutApply');
    await waitSaved(4);
    await reloadPage(page);
    await click('dev');
    await page.waitForFunction(
        () => document.querySelectorAll('.layoutTypeBtn').length === 2,
        undefined,
        {timeout: 15000}
    );
    await page.locator('.layoutTypeBtn').nth(1).click();
    await page.waitForFunction(
        () => [...document.querySelectorAll('.layoutFieldRow')]
            .some(el => el.textContent.includes('wallet') && el.textContent.includes('4 B · align 4')),
        undefined,
        {timeout: 15000}
    );
    assert.match(await text('#layoutLab .layoutRulerPanel .jobHead small'), /16 bytes · 2 padding/);

    // Delete a referenced field: the diagnostic is repairable and no storage
    // generation changes until a valid draft is applied.
    await page.locator('.layoutTypeBtn').nth(0).click();
    await page.waitForFunction(
        () => document.querySelectorAll('.layoutFieldRow').length === 7,
        undefined,
        {timeout: 15000}
    );
    const savedBeforeBlocked = await page.evaluate(
        key => localStorage.getItem(key),
        'assemblock:v1:project:main:generation:4'
    );
    await rowFor('hunger').locator('button[aria-label="Delete field"]').click();
    await page.waitForFunction(
        () => (document.querySelector('.layoutNotice')?.textContent || '')
            .includes('referenced by guest[7].hunger'),
        undefined,
        {timeout: 5000}
    );
    assert.equal(await page.locator('.layoutFieldRow').count(), 6);
    await click('layoutRevert');
    await page.waitForFunction(
        () => document.querySelectorAll('.layoutFieldRow').length === 7,
        undefined,
        {timeout: 5000}
    );
    assert.match(await text('.layoutNotice'), /Draft reset/);
    assert.equal(
        await page.evaluate(key => localStorage.getItem(key), 'assemblock:v1:project:main:generation:4'),
        savedBeforeBlocked
    );

    // Normal-flow controls and the internally scrollable ruler must never
    // widen the portrait document.
    for (const width of [320, 390, 768, 1280]) {
        await page.setViewportSize({width, height: 844});
        await page.waitForTimeout(140);
        const geometry = await page.evaluate(() => {
            const lab = document.querySelector('#layoutLab').getBoundingClientRect();
            const ruler = document.querySelector('.rulerScroll');
            const rulerBox = ruler.getBoundingClientRect();
            return {
                overflow: document.documentElement.scrollWidth > innerWidth,
                inside: lab.left >= -1 && lab.right <= innerWidth + 1,
                rulerInside: rulerBox.left >= lab.left - 1 && rulerBox.right <= innerWidth + 1,
                scrollable: ruler.scrollWidth > ruler.clientWidth,
            };
        });
        assert.equal(geometry.overflow, false, 'document overflow at ' + width);
        assert.equal(geometry.inside, true, 'layout editor escapes viewport at ' + width);
        assert.equal(geometry.rulerInside, true, 'ruler escapes layout panel at ' + width);
        assert.equal(geometry.scrollable, true, 'ruler must scroll internally at ' + width);
    }
    await page.setViewportSize({width: 390, height: 844});
    console.log('Passed MEM-005 structure layout editor: preview, apply, undo, reopen, padding and blocked deletion');
}

async function academyChallengeBookmark(page) {
    const openDisclosure = async id => {
        const panel = page.locator('#' + id);
        if (!(await panel.evaluate(el => el.open))) await panel.locator(':scope > summary').click();
    };
    const text = async sel => ((await page.textContent(sel)) || '').trim();
    const waitTitle = title => page.waitForFunction(
        t => ((document.querySelector('.academyContent h1')?.textContent) || '').trim() === t,
        title,
        { timeout: 15000 }
    );
    await page.setViewportSize({ width: 390, height: 844 });
    await freshPage(page);
    await page.emulateMedia({ reducedMotion: 'no-preference' });
    await openDisclosure('academyJobsDisclosure');
    assert.match(await text('#academyMapSummary'), /0 of 46 lessons mastered.*all chapters open/);
    await page.locator('#challenge1').tap();
    await waitTitle('Double r0');
    assert(await page.isVisible('#academyChallengeBanner'));
    assert(!(await page.isVisible('#tutorialCue')));
    assert.equal(await text('#academyBest'), 'Best: not yet');
    assert.equal(await page.locator('#stage1').evaluate(el => el.classList.contains('mastered')), false);

    // A constant solution fails only the changed boundary.
    await compose(page, 'MOV', { Number: 12 });
    await page.locator('#run').tap();
    await page.waitForFunction(() => (document.querySelector('#runSummary')?.textContent || '').includes('With r0=9 and r1=2'));
    assert.match(await text('#runSummary'), /expected r0=18, observed r0=12/);
    assert(await page.isVisible('#practiceFromChallenge'));
    const challengeSource = await text('#source');

    // Practise in guided mode. The challenge snapshot stays bookmarked.
    await page.locator('#practiceFromChallenge').tap();
    await page.locator('#academyChallengeBanner').waitFor({ state: 'hidden' });
    assert(await page.isVisible('#returnBookmarkInline'));
    assert(await page.isVisible('#tutorialCue'));
    assert.equal(await page.locator('#stage1').evaluate(el => el.classList.contains('mastered')), false);
    await page.locator('.guideEdit').first().tap();
    await page.fill('#composeNumber', '6');
    await page.locator('#placeBlock').tap();
    await page.waitForFunction(() => (document.querySelector('#source')?.textContent || '').includes('mov r0, 6'));
    assert.equal(await text('#academyBest'), 'Best: not yet');

    // Returning restores the failed challenge program, not the practice edit.
    await page.locator('#returnBookmarkInline').tap();
    await waitTitle('Double r0');
    assert.equal(await text('#source'), challengeSource);
    assert(await page.isVisible('#academyChallengeBanner'));
    assert(!(await page.isVisible('#tutorialCue')));

    // Solve the challenge, then reopen and resume the resulting saved evidence.
    await page.locator('#clear').tap();
    await compose(page, 'ADD', { B: 0 });
    await page.locator('#run').tap();
    await page.waitForFunction(() => (document.querySelector('#academyStars')?.textContent || '').trim() === '★★★');
    assert.equal(await text('#academyBest'), 'Best: ★★★');
    await page.waitForFunction(() => document.querySelector('#stage1')?.classList.contains('mastered'));
    assert(!(await page.isVisible('#academyChallengeBanner')));
    await openDisclosure('academyAttemptsDisclosure');
    await page.locator('.attemptBtn.best').tap();
    await page.waitForFunction(() => (document.querySelector('#academyNotice')?.textContent || '').includes('Reopened attempt #2'));
    assert.match(await text('#source'), /add r0, r0, r0/);
    await page.locator('#clear').tap();
    await openDisclosure('academyJobsDisclosure');
    await page.locator('#resumeBestAttempt').tap();
    await page.waitForFunction(() => (document.querySelector('#academyNotice')?.textContent || '').includes('Reopened attempt #2'));
    assert.match(await text('#source'), /add r0, r0, r0/);
    console.log('Passed Academy challenge, targeted practice, bookmarked return, completion and resume');
}

async function academySaveRecovery(page) {
    await page.setViewportSize({ width: 390, height: 844 });
    await freshPage(page);
    const runAndWait = async n => {
        await page.locator('#run').tap();
        await page.waitForFunction(
            count => document.querySelectorAll('.attemptBtn').length >= count,
            n,
            { timeout: 15000 }
        );
    };
    for (let n = 0; n < 8; n++) {
        if (n === 0) await compose(page, 'MOV', { Number: n });
        else {
            await page.locator('.guideEdit').first().tap();
            await page.fill('#composeNumber', String(n));
            await page.tap('#placeBlock');
        }
        await runAndWait(n + 1);
    }
    await page.locator('.guideEdit').first().tap();
    await page.fill('#composeNumber', '9');
    await page.tap('#placeBlock');
    await page.locator('#run').tap();
    await page.locator('#academySaveRecovery').waitFor({ state: 'visible' });
    assert.match(await page.innerText('#academySaveError'), /All 8 attempt seats are full.*Retry or export/);
    assert.equal(await page.locator('.attemptBtn').count(), 8);
    assert.equal(await page.innerText('#academyBest'), 'Best: ★★★');
    assert(await page.isVisible('#retryAcademySave'));
    const exportHref = await page.getAttribute('#exportAcademyAttempt', 'href');
    assert(/^data:application\/json;charset=utf-8,/.test(exportHref));
    await page.locator('#retryAcademySave').tap();
    await page.waitForFunction(() => (document.querySelector('#academySaveError')?.textContent || '').includes('Retry again or export'));
    assert.equal(await page.locator('.attemptBtn').count(), 8);
    await reloadPage(page);
    await page.waitForFunction(() => document.querySelectorAll('.attemptBtn').length === 8);
    assert.equal(await page.innerText('#academyBest'), 'Best: ★★★');
    console.log('Passed Academy autosave recovery with retry, export and preserved best evidence');
}

async function academyOpeningMov(page) {
    const openDisclosure = async id => {
        const panel = page.locator('#' + id);
        if (!(await panel.evaluate(el => el.open))) await panel.locator(':scope > summary').click();
    };
    const text = async sel => ((await page.textContent(sel)) || '').trim();
    const waitTitle = title => page.waitForFunction(
        t => ((document.querySelector('.academyContent h1')?.textContent) || '').trim() === t,
        title,
        { timeout: 15000 }
    );
    const waitStars = stars => page.waitForFunction(
        v => ((document.querySelector('#academyStars')?.textContent) || '').trim() === v,
        stars,
        { timeout: 15000 }
    );
    const waitBest = best => page.waitForFunction(
        v => ((document.querySelector('#academyBest')?.textContent) || '').trim() === v,
        best,
        { timeout: 15000 }
    );
    const waitInput = part => page.waitForFunction(
        p => ((document.querySelector('#academyFixtureInput')?.textContent) || '').includes(p),
        part,
        { timeout: 15000 }
    );
    const waitRegister = (id, value) => page.waitForFunction(
        ([selector, expected]) => document.querySelector(selector)?.textContent === expected,
        [id, String(value)],
        { timeout: 15000 }
    );
    await page.setViewportSize({ width: 390, height: 844 });
    await freshPage(page);
    await page.emulateMedia({ reducedMotion: 'no-preference' });
    await openDisclosure('academyJobsDisclosure');
    assert.match(await text('#academyMapSummary'), /0 of 46 lessons mastered.*all chapters open/);

    // Copy lesson: only MOV and MOV copy are offered, and copy reads a register.
    await page.click('#stage13');
    await waitTitle('Copy the ticket price');
    assert(await page.isVisible('#fieldManual'));
    assert(!(await page.isVisible('#op12')));
    await page.locator('#pickEmptyBlock').tap();
    const panel = page.locator('#blockPicker');
    await panel.waitFor();
    const labels = (await panel.locator('.blockPickerResults strong').allTextContents()).map(s => s.trim());
    assert.deepEqual(labels, ['MOV', 'MOV copy']);
    await page.fill('#blockPickerQuery', 'copy');
    assert.equal(await panel.locator('.blockPickerResults button').count(), 1);
    await panel.getByText('MOV copy', { exact: true }).tap();
    assert.match(await page.innerText('#blockTip'), /copies r0 into r1/);
    assert(await page.isVisible('#composeA'));
    assert(!(await page.isVisible('#composeB')));
    assert(!(await page.isVisible('#composeNumber')));
    await page.selectOption('#composeDst', '1');
    await page.selectOption('#composeA', '0');
    assert.equal(await page.innerText('#composePreview'), 'mov r1, r0');
    assert.match(await page.innerText('.composeOutput'), /r1 ← r0/);
    await page.tap('#placeBlock');
    await page.waitForFunction(() => (document.querySelector('#source')?.textContent || '').includes('mov r1, r0'));

    // Step a changed input first: the receipt changes, the source stays.
    await page.locator('.fixtureBtn').nth(2).tap();
    await waitInput('r0=42, r1=5');
    assert.equal(await text('#academyR0'), '42');
    assert.equal(await text('#academyR1'), '5');
    await page.locator('#step').tap();
    await waitRegister('#academyR1', 42);
    assert.equal(await text('#academyR0'), '42');
    await page.locator('#run').tap();
    await waitStars('★★★');
    await waitBest('Best: ★★★');
    await page.waitForFunction(() => document.querySelector('#stage13')?.classList.contains('mastered'));

    // A hardcoded receipt and a reversed copy must both fail delivery.
    await page.locator('#clear').tap();
    await compose(page, 'MOV', { Dst: 1, Number: 42 });
    await page.locator('#run').tap();
    await waitStars('☆☆☆');
    await page.waitForFunction(
        () => (document.querySelector('#runSummary')?.textContent || '').includes('expected r1=0, observed r1=42'),
        undefined,
        { timeout: 15000 }
    );
    await page.locator('#clear').tap();
    await compose(page, 'MOV copy', { Dst: 0, A: 1 });
    await page.locator('#run').tap();
    await waitStars('☆☆☆');
    await page.waitForFunction(
        () => (document.querySelector('#runSummary')?.textContent || '').includes('expected r0=7, observed r0=0'),
        undefined,
        { timeout: 15000 }
    );

    // Copy-change: copy first, then replace the price; the old receipt stays.
    await openDisclosure('academyJobsDisclosure');
    await page.click('#stage14');
    await waitTitle('Keep the old receipt');
    await page.locator('#clear').tap();
    await compose(page, 'MOV copy', { Dst: 1, A: 0 });
    await compose(page, 'MOV', { Dst: 0, Number: 9 });
    await page.waitForFunction(() => {
        const source = document.querySelector('#source')?.textContent || '';
        return source.includes('mov r1, r0') && source.includes('mov r0, 9')
            && source.indexOf('mov r1, r0') < source.indexOf('mov r0, 9');
    });
    await page.locator('.fixtureBtn').nth(1).tap();
    await waitInput('r0=7, r1=3');
    await page.locator('#step').tap();
    await waitRegister('#academyR1', 7);
    await waitRegister('#academyR0', 7);
    await page.locator('#step').tap();
    await waitRegister('#academyR0', 9);
    await waitRegister('#academyR1', 7);
    await page.locator('#run').tap();
    await waitStars('★★★');
    await page.waitForFunction(() => document.querySelector('#stage14')?.classList.contains('mastered'));

    await page.locator('#clear').tap();
    await compose(page, 'MOV', { Dst: 0, Number: 9 });
    await compose(page, 'MOV copy', { Dst: 1, A: 0 });
    await page.locator('#run').tap();
    await waitStars('☆☆☆');
    await page.waitForFunction(
        () => (document.querySelector('#runSummary')?.textContent || '').includes('observed r1=9'),
        undefined,
        { timeout: 15000 }
    );
    assert.match(await text('#academyMapSummary'), /2 of 46 lessons mastered/);
    assert(await page.evaluate(() => document.documentElement.scrollWidth <= innerWidth));
    console.log('Passed opening MOV write/copy lessons, changed-input receipts, rejection examples and mastery');
}

async function academyOpeningArithmetic(page) {
    const openDisclosure = async id => {
        const panel = page.locator('#' + id);
        if (!(await panel.evaluate(el => el.open))) await panel.locator(':scope > summary').click();
    };
    const text = async sel => ((await page.textContent(sel)) || '').trim();
    const waitTitle = title => page.waitForFunction(
        t => ((document.querySelector('.academyContent h1')?.textContent) || '').trim() === t,
        title,
        { timeout: 15000 }
    );
    const waitStars = stars => page.waitForFunction(
        v => ((document.querySelector('#academyStars')?.textContent) || '').trim() === v,
        stars,
        { timeout: 15000 }
    );
    const waitBest = best => page.waitForFunction(
        v => ((document.querySelector('#academyBest')?.textContent) || '').trim() === v,
        best,
        { timeout: 15000 }
    );
    const waitInput = part => page.waitForFunction(
        p => ((document.querySelector('#academyFixtureInput')?.textContent) || '').includes(p),
        part,
        { timeout: 15000 }
    );
    const waitRegister = (id, value) => page.waitForFunction(
        ([selector, expected]) => document.querySelector(selector)?.textContent === expected,
        [id, String(value)],
        { timeout: 15000 }
    );

    await page.setViewportSize({ width: 390, height: 844 });
    await freshPage(page);
    await page.emulateMedia({ reducedMotion: 'no-preference' });
    await openDisclosure('academyJobsDisclosure');
    assert.match(await text('#academyMapSummary'), /0 of 46 lessons mastered.*all chapters open/);

    // The broken counter starter is supplied on fresh entry.
    await page.click('#stage15');
    await waitTitle('Add arrivals to the counter');
    await page.waitForFunction(
        () => (document.querySelector('#source')?.textContent || '').includes('mov r0, 1'),
        undefined,
        { timeout: 15000 }
    );
    assert(await page.isVisible('#loadStarter'));
    assert.equal(await text('#loadStarter'), 'Load broken counter');
    await waitInput('r0=7, r1=1');
    assert.equal(await text('#academyR0'), '7');
    assert.equal(await text('#academyR1'), '1');
    await page.locator('#step').tap();
    await waitRegister('#academyR0', 1);
    await waitRegister('#academyR1', 1);

    // Repair the broken MOV by changing the instruction to ADD.
    await page.locator('.guideEdit').first().tap();
    await page.getByRole('button', { name: 'Change instruction' }).tap();
    await page.locator('.blockPickerResults').getByText('ADD', { exact: true }).tap();
    await page.selectOption('#composeDst', '0');
    await page.selectOption('#composeA', '0');
    await page.selectOption('#composeB', '1');
    assert.equal(await page.innerText('#composePreview'), 'add r0, r0, r1');
    await page.tap('#placeBlock');
    await page.waitForFunction(
        () => (document.querySelector('#source')?.textContent || '').includes('add r0, r0, r1'),
        undefined,
        { timeout: 15000 }
    );
    await page.locator('#run').tap();
    await waitStars('★★★');
    await waitBest('Best: ★★★');
    await page.waitForFunction(() => document.querySelector('#stage15')?.classList.contains('mastered'));

    // Deliberate reset with MOV.
    await openDisclosure('academyJobsDisclosure');
    await page.click('#stage16');
    await waitTitle('Reset the counter');
    await page.locator('#clear').tap();
    await compose(page, 'MOV', { Dst: 0, Number: 0 });
    await page.locator('#run').tap();
    await waitStars('★★★');
    await page.waitForFunction(() => document.querySelector('#stage16')?.classList.contains('mastered'));

    // Queue join with the alternate operand order.
    await openDisclosure('academyJobsDisclosure');
    await page.click('#stage17');
    await waitTitle('Join two queues');
    await page.locator('#clear').tap();
    await compose(page, 'ADD', { Dst: 0, A: 1, B: 0 });
    await page.locator('#run').tap();
    await waitStars('★★★');
    await page.waitForFunction(() => document.querySelector('#stage17')?.classList.contains('mastered'));

    // Double is version 2 of the prior Double mission, using a repeated read.
    await openDisclosure('academyJobsDisclosure');
    await page.click('#stage18');
    await waitTitle('Double the ticket price');
    await page.locator('#clear').tap();
    await compose(page, 'ADD', { Dst: 0, A: 0, B: 0 });
    await page.locator('#run').tap();
    await waitStars('★★★');
    await page.waitForFunction(() => document.querySelector('#stage18')?.classList.contains('mastered'));
    assert.match(await text('#academyMapSummary'), /4 of 46 lessons mastered/);

    // The legacy Double mission remains accessible and its saved solution reopens.
    await openDisclosure('academyJobsDisclosure');
    await page.click('#stage1');
    await waitTitle('Double r0');
    assert.equal(await text('#academyBest'), 'Best: not yet');
    await page.locator('#clear').tap();
    await compose(page, 'ADD', { B: 0 });
    await page.locator('#run').tap();
    await waitStars('★★★');
    await waitBest('Best: ★★★');
    await openDisclosure('academyAttemptsDisclosure');
    await page.locator('.attemptBtn').first().tap();
    await page.waitForFunction(
        () => (document.querySelector('#academyNotice')?.textContent || '').includes('Reopened attempt #1'),
        undefined,
        { timeout: 15000 }
    );
    assert.match(await text('#source'), /add r0, r0, r0/);
    assert.match(await text('#academyMapSummary'), /5 of 46 lessons mastered/);

    // Returning to the opening lesson keeps its own best; the starter button is explicit.
    await openDisclosure('academyJobsDisclosure');
    await page.click('#stage15');
    await waitTitle('Add arrivals to the counter');
    await waitBest('Best: ★★★');
    await page.locator('#loadStarter').tap();
    await page.waitForFunction(
        () => (document.querySelector('#source')?.textContent || '').includes('mov r0, 1'),
        undefined,
        { timeout: 15000 }
    );
    assert(await page.evaluate(() => document.documentElement.scrollWidth <= innerWidth));
    console.log('Passed opening arithmetic counter repair, reset, queues, versioned double and starter flow');
}

async function academyOpeningScratch(page) {
    const openDisclosure = async id => {
        const panel = page.locator('#' + id);
        if (!(await panel.evaluate(el => el.open))) await panel.locator(':scope > summary').click();
    };
    const text = async sel => ((await page.textContent(sel)) || '').trim();
    const waitTitle = title => page.waitForFunction(
        t => ((document.querySelector('.academyContent h1')?.textContent) || '').trim() === t,
        title,
        { timeout: 15000 }
    );
    const waitStars = stars => page.waitForFunction(
        v => ((document.querySelector('#academyStars')?.textContent) || '').trim() === v,
        stars,
        { timeout: 15000 }
    );
    const waitBest = best => page.waitForFunction(
        v => ((document.querySelector('#academyBest')?.textContent) || '').trim() === v,
        best,
        { timeout: 15000 }
    );
    const waitRegister = (id, value) => page.waitForFunction(
        ([selector, expected]) => document.querySelector(selector)?.textContent === expected,
        [id, String(value)],
        { timeout: 15000 }
    );

    await page.setViewportSize({ width: 390, height: 844 });
    await freshPage(page);
    await page.emulateMedia({ reducedMotion: 'no-preference' });
    await openDisclosure('academyJobsDisclosure');
    assert.match(await text('#academyMapSummary'), /0 of 46 lessons mastered.*all chapters open/);

    // Ordered subtraction: payment minus price, preserving the price.
    await page.click('#stage19');
    await waitTitle('Give the change');
    assert(!(await page.isVisible('#academyR2')));
    await page.locator('#clear').tap();
    await compose(page, 'SUB', { Dst: 0, A: 0, B: 1 });
    await page.locator('.fixtureBtn').nth(2).tap();
    await page.waitForFunction(
        () => (document.querySelector('#academyFixtureInput')?.textContent || '').includes('r0=50, r1=42'),
        undefined,
        { timeout: 15000 }
    );
    await page.locator('#step').tap();
    await waitRegister('#academyR0', 8);
    await page.locator('#run').tap();
    await waitStars('★★★');
    await waitBest('Best: ★★★');
    await page.waitForFunction(() => document.querySelector('#stage19')?.classList.contains('mastered'));

    // Third scratch register: copy before overwriting, then check the live tile.
    await openDisclosure('academyJobsDisclosure');
    await page.click('#stage20');
    await waitTitle('Back up a value in r2');
    assert(await page.isVisible('#academyR2'));
    await page.locator('#clear').tap();
    await compose(page, 'MOV copy', { Dst: 2, A: 0 });
    await compose(page, 'MOV', { Dst: 0, Number: 9 });
    await page.waitForFunction(
        () => (document.querySelector('#source')?.textContent || '').includes('mov r2, r0')
            && (document.querySelector('#source')?.textContent || '').includes('mov r0, 9'),
        undefined,
        { timeout: 15000 }
    );
    await page.locator('.fixtureBtn').nth(1).tap();
    await page.locator('#step').tap();
    await waitRegister('#academyR2', 7);
    await waitRegister('#academyR0', 7);
    await page.locator('#step').tap();
    await waitRegister('#academyR0', 9);
    await waitRegister('#academyR2', 7);
    await page.locator('#run').tap();
    await waitStars('★★★');
    await page.waitForFunction(() => document.querySelector('#stage20')?.classList.contains('mastered'));

    // Swap unequal values through r2, then verify the saved attempt reopens.
    await openDisclosure('academyJobsDisclosure');
    await page.click('#stage21');
    await waitTitle('Swap two registers');
    await page.locator('#clear').tap();
    await compose(page, 'MOV copy', { Dst: 2, A: 0 });
    await compose(page, 'MOV copy', { Dst: 0, A: 1 });
    await compose(page, 'MOV copy', { Dst: 1, A: 2 });
    await page.locator('.fixtureBtn').nth(0).tap();
    await page.waitForFunction(
        () => (document.querySelector('#academyFixtureInput')?.textContent || '').includes('r0=3, r1=8, r2=42'),
        undefined,
        { timeout: 15000 }
    );
    await page.locator('#step').tap();
    await waitRegister('#academyR2', 3);
    await page.locator('#run').tap();
    await waitStars('★★★');
    await waitBest('Best: ★★★');
    await page.waitForFunction(() => document.querySelector('#stage21')?.classList.contains('mastered'));
    assert.match(await text('#academyMapSummary'), /3 of 46 lessons mastered/);
    const swapSource = await text('#source');
    assert.match(swapSource, /mov r2, r0\n\s*mov r0, r1\n\s*mov r1, r2/);

    await page.locator('#clear').tap();
    await compose(page, 'MOV copy', { Dst: 2, A: 0 });
    await compose(page, 'MOV copy', { Dst: 0, A: 1 });
    await compose(page, 'MOV copy', { Dst: 1, A: 2 });
    await page.locator('#run').tap();
    await waitBest('Best: ★★★');
    await openDisclosure('academyAttemptsDisclosure');
    await page.locator('.attemptBtn').first().tap();
    await page.waitForFunction(
        () => (document.querySelector('#academyNotice')?.textContent || '').includes('Reopened attempt #1'),
        undefined,
        { timeout: 15000 }
    );
    assert.equal(await text('#source'), swapSource);

    // A fresh browser reload keeps the saved three-register solution.
    await reloadPage(page);
    await openDisclosure('academyJobsDisclosure');
    await page.click('#stage21');
    await waitTitle('Swap two registers');
    await waitBest('Best: ★★★');
    assert.equal(await text('#source'), swapSource);
    assert(await page.evaluate(() => document.documentElement.scrollWidth <= innerWidth));
    console.log('Passed ordered subtraction, r2 scratch trace, swap fixtures and three-register save/reload');
}

async function academyWorkshop(page) {
    const openDisclosure = async id => {
        const panel = page.locator('#' + id);
        if (!(await panel.evaluate(el => el.open))) await panel.locator(':scope > summary').click();
    };
    const text = async sel => ((await page.textContent(sel)) || '').trim();
    const waitTitle = title => page.waitForFunction(
        t => ((document.querySelector('.academyContent h1')?.textContent) || '').trim() === t,
        title,
        { timeout: 15000 }
    );
    const waitStars = stars => page.waitForFunction(
        v => ((document.querySelector('#academyStars')?.textContent) || '').trim() === v,
        stars,
        { timeout: 15000 }
    );
    const waitRegister = (id, value) => page.waitForFunction(
        ([selector, expected]) => document.querySelector(selector)?.textContent === expected,
        [id, String(value)],
        { timeout: 15000 }
    );

    await page.setViewportSize({ width: 390, height: 844 });
    await freshPage(page);
    await page.emulateMedia({ reducedMotion: 'no-preference' });
    await openDisclosure('academyJobsDisclosure');
    assert.match(await text('#academyMapSummary'), /0 of 46 lessons mastered.*all chapters open/);

    await page.click('#stage22');
    await waitTitle('Price a group');
    await page.locator('#pickEmptyBlock').tap();
    const panel = page.locator('#blockPicker');
    await panel.waitFor();
    const productLabels = (await panel.locator('.blockPickerResults strong').allTextContents())
        .map(value => value.trim());
    assert(productLabels.includes('MUL'));
    assert(!productLabels.includes('DIV'));
    assert(!productLabels.includes('MOD'));
    await panel.getByText('MUL', { exact: true }).tap();
    await page.selectOption('#composeDst', '0');
    await page.selectOption('#composeA', '0');
    await page.selectOption('#composeB', '1');
    assert.equal(await page.innerText('#composePreview'), 'mul r0, r0, r1');
    await page.tap('#placeBlock');
    await page.locator('#run').tap();
    await waitStars('★★★');
    await page.waitForFunction(() => document.querySelector('#stage22')?.classList.contains('mastered'));

    await openDisclosure('academyJobsDisclosure');
    await page.click('#stage23');
    await waitTitle('Fill whole cars');
    await page.locator('#clear').tap();
    await compose(page, 'DIV', { Dst: 0, A: 0, B: 1 });
    await page.locator('#run').tap();
    await waitStars('★★★');
    await page.waitForFunction(() => document.querySelector('#stage23')?.classList.contains('mastered'));

    await openDisclosure('academyJobsDisclosure');
    await page.click('#stage24');
    await waitTitle('Report leftover riders');
    await page.locator('#clear').tap();
    await compose(page, 'MOD', { Dst: 2, A: 0, B: 1 });
    await page.locator('.fixtureBtn').nth(2).tap();
    await page.waitForFunction(
        () => (document.querySelector('#academyFixtureInput')?.textContent || '').includes('r0=13, r1=4, r2=99'),
        undefined,
        { timeout: 15000 }
    );
    await page.locator('#step').tap();
    await waitRegister('#academyR2', 1);
    await waitRegister('#academyR0', 13);
    await waitRegister('#academyR1', 4);
    await page.locator('#run').tap();
    await waitStars('★★★');
    await page.waitForFunction(() => document.querySelector('#stage24')?.classList.contains('mastered'));
    assert.match(await text('#academyMapSummary'), /3 of 46 lessons mastered/);
    assert(await page.evaluate(() => document.documentElement.scrollWidth <= innerWidth));
    console.log('Passed arithmetic workshop MUL, DIV, MOD, operands and remainder trace');
}

async function finiteWidth(page) {
    const openDisclosure = async id => {
        const panel = page.locator('#' + id);
        if (!(await panel.evaluate(el => el.open))) await panel.locator(':scope > summary').click();
    };
    const text = async sel => ((await page.textContent(sel)) || '').trim();
    const waitTitle = title => page.waitForFunction(
        t => ((document.querySelector('.academyContent h1')?.textContent) || '').trim() === t,
        title,
        { timeout: 15000 }
    );
    const waitStars = stars => page.waitForFunction(
        v => ((document.querySelector('#academyStars')?.textContent) || '').trim() === v,
        stars,
        { timeout: 15000 }
    );
    const mastered = index => page.waitForFunction(
        i => document.querySelector('#stage' + i)?.classList.contains('mastered'),
        index,
        { timeout: 15000 }
    );

    await page.setViewportSize({ width: 390, height: 844 });
    await freshPage(page);
    await page.emulateMedia({ reducedMotion: 'no-preference' });
    await openDisclosure('academyJobsDisclosure');
    assert.match(await text('#academyMapSummary'), /0 of 46 lessons mastered.*all chapters open/);

    await page.click('#stage25');
    await waitTitle('Wrap at the register width');
    await page.locator('#clear').tap();
    await compose(page, 'ADD', { Dst: 0, A: 0, B: 1 });
    await page.locator('#run').tap();
    await waitStars('★★★');
    await mastered(25);

    await openDisclosure('academyJobsDisclosure');
    await page.click('#stage26');
    await waitTitle('Shift a signed value');
    assert(await page.locator('#bitLab').isVisible());
    await page.locator('#clear').tap();
    await compose(page, 'SAR', { Dst: 0, A: 0, B: 1 });
    await page.locator('#run').tap();
    await waitStars('★★★');
    await mastered(26);

    await openDisclosure('academyJobsDisclosure');
    await page.click('#stage27');
    await waitTitle('Calculator: carry and overflow');
    await page.locator('#clear').tap();
    await compose(page, 'ADD', { Dst: 0, A: 0, B: 1 });
    await page.locator('#run').tap();
    await waitStars('★★★');
    await mastered(27);
    assert.match(await text('#academyMapSummary'), /3 of 46 lessons mastered/);
    assert(await page.evaluate(() => document.documentElement.scrollWidth <= innerWidth));
    console.log('Passed finite-width Academy: wrap, SAR and versioned Calculator');
}

async function pathAcademy(page) {
    const openDisclosure = async id => {
        const panel = page.locator('#' + id);
        if (!(await panel.evaluate(el => el.open))) await panel.locator(':scope > summary').click();
    };
    const text = async sel => ((await page.textContent(sel)) || '').trim();
    const waitTitle = title => page.waitForFunction(
        t => ((document.querySelector('.academyContent h1')?.textContent) || '').trim() === t,
        title,
        { timeout: 15000 }
    );
    const waitSource = fragment => page.waitForFunction(
        f => (document.querySelector('#source')?.textContent || '').includes(f),
        fragment,
        { timeout: 15000 }
    );
    const waitStars = stars => page.waitForFunction(
        v => ((document.querySelector('#academyStars')?.textContent) || '').trim() === v,
        stars,
        { timeout: 15000 }
    );
    const mastered = index => page.waitForFunction(
        i => document.querySelector('#stage' + i)?.classList.contains('mastered'),
        index,
        { timeout: 15000 }
    );

    await page.setViewportSize({ width: 390, height: 844 });
    await freshPage(page);
    await page.emulateMedia({ reducedMotion: 'no-preference' });
    await openDisclosure('academyJobsDisclosure');
    assert.match(await text('#academyMapSummary'), /0 of 46 lessons mastered.*all chapters open/);

    // Next: the wrong-order starter shows the later write replacing the copy.
    await page.click('#stage28');
    await waitTitle('Which write survives?');
    assert.match(await text('#loadStarter'), /wrong-order/i);
    await page.locator('#loadStarter').tap();
    await waitSource('mov r0, r1');
    await page.locator('#clear').tap();
    await compose(page, 'MOV', { Dst: 0, Number: 6 });
    await compose(page, 'MOV copy', { Dst: 0, A: 1 });
    await page.locator('#run').tap();
    await waitStars('★★★');
    await mastered(28);

    // Address: add a label above the final write; the label costs no step.
    await openDisclosure('academyJobsDisclosure');
    await page.click('#stage29');
    await waitTitle('Name a destination with a label');
    await page.locator('#loadStarter').tap();
    await waitSource('mov r0, r1');
    await compose(page, 'LABEL', { Name: 'finish' }, 2);
    await page.locator('#run').tap();
    await waitStars('★★★');
    await mastered(29);

    // Detour: label after the reset, JMP before it, undo/redo, then run.
    await openDisclosure('academyJobsDisclosure');
    await page.click('#stage30');
    await waitTitle('Jump over the reset');
    await page.locator('#loadStarter').tap();
    await waitSource('mov r0, 0');
    await compose(page, 'LABEL', { Name: 'done' }, 2);
    await compose(page, 'JMP', { Target: 'done' }, 1);
    const solvedSource = await text('#source');
    await page.locator('#undo').tap();
    assert.notEqual(await text('#source'), solvedSource);
    await page.locator('#redo').tap();
    assert.equal(await text('#source'), solvedSource);
    await page.locator('#run').tap();
    await waitStars('★★★');
    await mastered(30);
    assert.match(await text('#academyMapSummary'), /3 of 46 lessons mastered/);

    // After the JMP, the PC marker follows the stable instruction after the
    // label; the label itself consumes no executed step.
    await page.locator('#reset').tap();
    await page.locator('#step').tap();
    await page.waitForFunction(
        () => ((document.querySelector('.row.next .piece code')?.textContent) || '').trim() === 'mov r1, 7',
        null,
        { timeout: 15000 }
    );
    assert(await page.evaluate(() => document.documentElement.scrollWidth <= innerWidth));
    console.log('Passed path Academy: overwrite order, label, jump, undo and stable PC marker');
}

async function pathCompare(page) {
    const openDisclosure = async id => {
        const panel = page.locator('#' + id);
        if (!(await panel.evaluate(el => el.open))) await panel.locator(':scope > summary').click();
    };
    const text = async sel => ((await page.textContent(sel)) || '').trim();
    const waitTitle = title => page.waitForFunction(
        t => ((document.querySelector('.academyContent h1')?.textContent) || '').trim() === t,
        title,
        { timeout: 15000 }
    );
    const waitSource = fragment => page.waitForFunction(
        f => (document.querySelector('#source')?.textContent || '').includes(f),
        fragment,
        { timeout: 15000 }
    );
    const waitStars = stars => page.waitForFunction(
        v => ((document.querySelector('#academyStars')?.textContent) || '').trim() === v,
        stars,
        { timeout: 15000 }
    );
    const waitIncludes = (selector, expected) => page.waitForFunction(
        ([sel, value]) => (document.querySelector(sel)?.textContent || '').includes(value),
        [selector, expected],
        { timeout: 15000 }
    );
    const mastered = index => page.waitForFunction(
        i => document.querySelector('#stage' + i)?.classList.contains('mastered'),
        index,
        { timeout: 15000 }
    );
    const buildBranch = async (branch, target, fallthroughValue, takenValue) => {
        await page.locator('#clear').tap();
        await compose(page, 'MOV', { Dst: 2, Number: fallthroughValue });
        await compose(page, 'LABEL', { Name: target });
        await compose(page, 'LABEL', { Name: 'done' });
        await compose(page, branch, { A: 0, B: 1, Target: target }, 1);
        await compose(page, 'JMP', { Target: 'done' }, 3);
        await compose(page, 'MOV', { Dst: 2, Number: takenValue }, 5);
    };

    await page.setViewportSize({ width: 390, height: 844 });
    await freshPage(page);
    await page.emulateMedia({ reducedMotion: 'no-preference' });
    await openDisclosure('academyJobsDisclosure');
    assert.match(await text('#academyMapSummary'), /0 of 46 lessons mastered.*all chapters open/);

    // Compare: relational branch, fall-through and a shared exit.
    await page.click('#stage31');
    await waitTitle('Compare without flags');
    await buildBranch('JLT', 'less', 0, 1);
    const compareSource = await text('#source');
    await page.locator('#undo').tap();
    assert.notEqual(await text('#source'), compareSource);
    await page.locator('#redo').tap();
    assert.equal(await text('#source'), compareSource);

    // The selected branch previews its relation and successor without flags.
    await openDisclosure('machineLens');
    await rowAt(page, 1).locator('.guideEdit').click();
    await page.keyboard.press('Escape');
    await waitIncludes('#machineLensBranchRelation', 'less');
    await waitIncludes('#machineLensBranchSuccessor', 'taken');
    await waitIncludes('#machineLensBranchDetail', 'JLT');
    await waitIncludes('#machineLensBranchDetail', 'no persistent flags');
    await page.locator('#run').tap();
    await waitStars('★★★');
    await mastered(31);

    // Equality: JEQ is introduced only after the relational branch.
    await openDisclosure('academyJobsDisclosure');
    await page.click('#stage32');
    await waitTitle('Choose the open gate');
    await buildBranch('JEQ', 'equal', 0, 1);
    await page.locator('#run').tap();
    await waitStars('★★★');
    await mastered(32);

    // Rejoin: the starter's later write is explained before the detour is built.
    await openDisclosure('academyJobsDisclosure');
    await page.click('#stage33');
    await waitTitle('Repair the gate that closes');
    await page.locator('#loadStarter').tap();
    await waitSource('mov r2, 1');
    await page.locator('#run').tap();
    await waitIncludes('#academyFailure', 'later write to r2');
    await buildBranch('JLT', 'closed', 1, 0);
    await page.locator('#run').tap();
    await waitStars('★★★');
    await mastered(33);
    assert.match(await text('#academyMapSummary'), /3 of 46 lessons mastered/);
    assert(await page.evaluate(() => document.documentElement.scrollWidth <= innerWidth));
    console.log('Passed compare Academy: relational/equality branches, relation preview and rejoin overwrite feedback');
}

async function pathIndependent(page) {
    const openDisclosure = async id => {
        const panel = page.locator('#' + id);
        if (!(await panel.evaluate(el => el.open))) await panel.locator(':scope > summary').click();
    };
    const text = async sel => ((await page.textContent(sel)) || '').trim();
    const waitTitle = title => page.waitForFunction(
        t => ((document.querySelector('.academyContent h1')?.textContent) || '').trim() === t,
        title,
        { timeout: 15000 }
    );
    const waitStars = stars => page.waitForFunction(
        v => ((document.querySelector('#academyStars')?.textContent) || '').trim() === v,
        stars,
        { timeout: 15000 }
    );
    const mastered = index => page.waitForFunction(
        i => document.querySelector('#stage' + i)?.classList.contains('mastered'),
        index,
        { timeout: 15000 }
    );

    await page.setViewportSize({ width: 390, height: 844 });
    await freshPage(page);
    await page.emulateMedia({ reducedMotion: 'no-preference' });
    await openDisclosure('academyJobsDisclosure');
    assert.match(await text('#academyMapSummary'), /0 of 46 lessons mastered.*all chapters open/);

    // Booth: blank track, conditional subtraction, preserved price.
    await page.click('#stage34');
    await waitTitle('Ticket booth: charge or refuse');
    await compose(page, 'LABEL', { Name: 'done' });
    await compose(page, 'JLT', { A: 0, B: 1, Target: 'done' }, 1);
    await compose(page, 'SUB', { Dst: 0, A: 0, B: 1 }, 2);
    await page.locator('#run').tap();
    await waitStars('★★★');
    await mastered(34);

    // Capacity placement: blank track, shared exit, preserved arrivals.
    await openDisclosure('academyJobsDisclosure');
    await page.click('#stage35');
    await waitTitle('Capacity placement: admit only if it fits');
    await page.locator('#clear').tap();
    await compose(page, 'LABEL', { Name: 'refuse' });
    await compose(page, 'LABEL', { Name: 'done' });
    await compose(page, 'JGT', { A: 0, B: 1, Target: 'refuse' }, 1);
    await compose(page, 'MOV', { Dst: 2, Number: 1 }, 2);
    await compose(page, 'JMP', { Target: 'done' }, 3);
    await compose(page, 'MOV', { Dst: 2, Number: 0 }, 5);
    await page.locator('#run').tap();
    await waitStars('★★★');
    await mastered(35);

    // Guess classifier: blank track, three outcomes and preserved secret.
    await openDisclosure('academyJobsDisclosure');
    await page.click('#stage36');
    await waitTitle('Guess classifier: low, exact or high');
    await page.locator('#clear').tap();
    await compose(page, 'LABEL', { Name: 'low' });
    await compose(page, 'LABEL', { Name: 'high' });
    await compose(page, 'LABEL', { Name: 'done' });
    await compose(page, 'JLT', { A: 0, B: 1, Target: 'low' }, 1);
    await compose(page, 'JGT', { A: 0, B: 1, Target: 'high' }, 2);
    await compose(page, 'MOV', { Dst: 0, Number: 1 }, 3);
    await compose(page, 'JMP', { Target: 'done' }, 4);
    await compose(page, 'MOV', { Dst: 0, Number: 0 }, 6);
    await compose(page, 'JMP', { Target: 'done' }, 7);
    await compose(page, 'MOV', { Dst: 0, Number: 2 }, 9);
    await page.locator('#run').tap();
    await waitStars('★★★');
    await mastered(36);
    assert.match(await text('#academyMapSummary'), /3 of 46 lessons mastered/);
    assert(await page.evaluate(() => document.documentElement.scrollWidth <= innerWidth));
    console.log('Passed independent Academy: booth, capacity placement and Guess classifier');
}

async function pathLoops(page) {
    const openDisclosure = async id => {
        const panel = page.locator('#' + id);
        if (!(await panel.evaluate(el => el.open))) await panel.locator(':scope > summary').click();
    };
    const text = async sel => ((await page.textContent(sel)) || '').trim();
    const waitTitle = title => page.waitForFunction(
        t => ((document.querySelector('.academyContent h1')?.textContent) || '').trim() === t,
        title,
        { timeout: 15000 }
    );
    const waitStars = stars => page.waitForFunction(
        v => ((document.querySelector('#academyStars')?.textContent) || '').trim() === v,
        stars,
        { timeout: 15000 }
    );
    const mastered = index => page.waitForFunction(
        i => document.querySelector('#stage' + i)?.classList.contains('mastered'),
        index,
        { timeout: 15000 }
    );

    await page.setViewportSize({ width: 390, height: 844 });
    await freshPage(page);
    await page.emulateMedia({ reducedMotion: 'no-preference' });
    await openDisclosure('academyJobsDisclosure');
    assert.match(await text('#academyMapSummary'), /0 of 46 lessons mastered.*all chapters open/);

    // Countdown: backward DJNZ with a zero-trip guard.
    await page.click('#stage37');
    await waitTitle('Loop: count down to zero');
    await compose(page, 'LABEL', { Name: 'loop' });
    await compose(page, 'LABEL', { Name: 'done' });
    await compose(page, 'JLT', { A: 0, B: 2, Target: 'done' }, 2);
    await compose(page, 'DJNZ', { A: 0, Target: 'loop' }, 3);
    await page.locator('#run').tap();
    await waitStars('★★★');
    await mastered(37);

    // Sum: carry the running total in r1.
    await openDisclosure('academyJobsDisclosure');
    await page.click('#stage38');
    await waitTitle('Loop: sum a queue');
    await page.locator('#clear').tap();
    await compose(page, 'LABEL', { Name: 'loop' });
    await compose(page, 'LABEL', { Name: 'done' });
    await compose(page, 'JLT', { A: 0, B: 2, Target: 'done' }, 2);
    await compose(page, 'ADD', { Dst: 1, A: 1, B: 0 }, 3);
    await compose(page, 'DJNZ', { A: 0, Target: 'loop' }, 4);
    await page.locator('#run').tap();
    await waitStars('★★★');
    await mastered(38);

    // Multiply: repeated addition into r2.
    await openDisclosure('academyJobsDisclosure');
    await page.click('#stage39');
    await waitTitle('Loop: multiply by repeated addition');
    await page.locator('#clear').tap();
    await compose(page, 'LABEL', { Name: 'loop' });
    await compose(page, 'LABEL', { Name: 'done' });
    await compose(page, 'JEQ', { A: 1, B: 2, Target: 'done' }, 1);
    await compose(page, 'ADD', { Dst: 2, A: 2, B: 0 }, 3);
    await compose(page, 'DJNZ', { A: 1, Target: 'loop' }, 4);
    await page.locator('#run').tap();
    await waitStars('★★★');
    await mastered(39);

    // Input/output stream: one ADD doubles each supplied value.
    await openDisclosure('academyJobsDisclosure');
    await page.click('#stage40');
    await waitTitle('Input and output: double each stream value');
    await page.locator('#clear').tap();
    await compose(page, 'ADD', { Dst: 0, A: 0, B: 0 });
    await page.locator('#run').tap();
    await waitStars('★★★');
    await mastered(40);
    assert.match(await text('#academyStreamOutputs'), /0 · 2 · 6 · 14/);
    assert.equal(await text('#academyStreamStop'), 'input');

    // Interactive Guess: the stream stops on output 1 and reports exhausted input.
    await openDisclosure('academyJobsDisclosure');
    await page.click('#stage41');
    await waitTitle('Interactive Guess: higher or lower');
    await page.locator('#clear').tap();
    await compose(page, 'LABEL', { Name: 'low' });
    await compose(page, 'LABEL', { Name: 'high' });
    await compose(page, 'LABEL', { Name: 'done' });
    await compose(page, 'JLT', { A: 0, B: 1, Target: 'low' }, 1);
    await compose(page, 'JGT', { A: 0, B: 1, Target: 'high' }, 2);
    await compose(page, 'MOV', { Dst: 0, Number: 1 }, 3);
    await compose(page, 'JMP', { Target: 'done' }, 4);
    await compose(page, 'MOV', { Dst: 0, Number: 0 }, 6);
    await compose(page, 'JMP', { Target: 'done' }, 7);
    await compose(page, 'MOV', { Dst: 0, Number: 2 }, 9);
    await page.locator('#run').tap();
    await waitStars('★★★');
    await mastered(41);
    assert.match(await text('#academyStreamOutputs'), /1/);
    assert.equal(await text('#academyStreamStop'), 'halted');
    assert.match(await text('#academyMapSummary'), /5 of 46 lessons mastered/);
    assert(await page.evaluate(() => document.documentElement.scrollWidth <= innerWidth));
    console.log('Passed loop and interactive Academy: DJNZ, sum, multiply and bounded stream');
}

async function machineLens(page) {
    const openDisclosure = async id => {
        const panel = page.locator('#' + id);
        if (!(await panel.evaluate(el => el.open))) await panel.locator(':scope > summary').click();
    };
    const waitText = (selector, expected) => page.waitForFunction(
        ([sel, value]) => (document.querySelector(sel)?.textContent || '').trim() === value,
        [selector, expected],
        { timeout: 15000 }
    );
    const waitIncludes = (selector, expected) => page.waitForFunction(
        ([sel, value]) => (document.querySelector(sel)?.textContent || '').includes(value),
        [selector, expected],
        { timeout: 15000 }
    );

    await page.setViewportSize({ width: 390, height: 844 });
    await freshPage(page);
    await page.emulateMedia({ reducedMotion: 'no-preference' });
    await openDisclosure('academyJobsDisclosure');
    await page.click('#stage25');
    await page.waitForFunction(
        () => ((document.querySelector('.academyContent h1')?.textContent) || '').trim()
            === 'Wrap at the register width',
        undefined,
        { timeout: 15000 }
    );
    assert(await page.locator('#machineLens').isVisible());
    await page.locator('#machineLens > summary').tap();
    assert(await page.locator('#machineLens').evaluate(el => el.open));
    await page.locator('#clear').tap();
    await compose(page, 'ADD', { Dst: 0, A: 0, B: 1 });
    await waitIncludes('#machineLensInstruction', 'add r0, r0, r1');

    // One Step creates the event. The 8-bit unsigned fixture must read 255,
    // not its canonical internal -1, and must report the write and logical PC.
    await page.locator('#step').tap();
    await waitText('#academyR0', '0');
    await waitIncludes('#machineLensReads', 'r0=255');
    await waitIncludes('#machineLensReads', 'r1=1');
    await waitIncludes('#machineLensAlu', 'add 255, 1 → 0');
    await waitIncludes('#machineLensWrite', 'r0 ← 0');
    await waitIncludes('#machineLensPc', 'slot 1 → program end');

    // One-bit stage: all eight triples, toggle and majority carry.
    await page.locator('#machineStageOne').tap();
    await page.waitForFunction(
        () => document.querySelectorAll('#machineAdderTable .machineAdderRow').length === 8,
        undefined,
        { timeout: 15000 }
    );
    await waitText('#machineAdderSum', '0');
    await waitText('#machineAdderCarryOut', '1');
    await page.locator('#machineAdderA').tap();
    await waitText('#machineAdderSum', '1');
    await waitText('#machineAdderCarryOut', '0');

    // Four-bit ripple: carry crosses each column; 15 + 1 wraps with carry-out.
    await page.locator('#machineStageRipple').tap();
    await page.locator('#machineRipplePreset0').tap();
    await waitIncludes('#machineRippleSummary', '6 + 7 + carry 0 = 13 · carry-out 0');
    assert.equal(await page.locator('#machineRippleColumns .machineRippleRow').count(), 4);
    await page.locator('#machineRipplePreset1').tap();
    await waitIncludes('#machineRippleSummary', '15 + 1 + carry 0 = 0 · carry-out 1');
    await page.locator('#machineRipplePreset0').tap();
    await waitText('#machineRippleAValue', '6');
    await page.getByRole('button', { name: 'A0', exact: true }).tap();
    await waitText('#machineRippleAValue', '7');
    await waitIncludes('#machineRippleSummary', '7 + 7 + carry 0 = 14 · carry-out 0');
    await page.locator('#machineRippleCarryToggle').tap();
    await waitIncludes('#machineRippleSummary', '7 + 7 + carry 1 = 15 · carry-out 0');

    // Fetch/decode sequence stays linked to the selected block.
    await page.locator('#machineStageFetch').tap();
    assert.equal(await page.locator('#machineLensPhases li').count(), 6);
    for (const phase of ['Fetch', 'Decode', 'Read registers', 'Execute', 'Writeback', 'Next logical slot']) {
        await waitIncludes('#machineLensPhases', phase);
    }

    // Collapsing the native details preserves the selected stage.
    await page.locator('#machineStageOne').tap();
    await page.locator('#machineLens > summary').tap();
    assert.equal(await page.locator('#machineLens').evaluate(el => el.open), false);
    await page.locator('#machineLens > summary').tap();
    assert(await page.locator('#machineStageOne').evaluate(el => el.classList.contains('chosen')));

    // Developer also exposes the same lens and keeps the selected block.
    await page.locator('#dev').tap();
    assert(await page.locator('#machineLens').isVisible());
    await waitIncludes('#machineLensInstruction', 'add r0, r0, r1');

    for (const width of [320, 390, 1280]) {
        await page.setViewportSize({ width, height: 900 });
        await page.waitForTimeout(150);
        const geometry = await page.evaluate(() => {
            const lens = document.querySelector('#machineLens');
            if (!lens) return { missing: true };
            const box = lens.getBoundingClientRect();
            const controls = [...lens.querySelectorAll('button, input, code')]
                .filter(el => el.offsetParent !== null)
                .map(el => el.getBoundingClientRect());
            return {
                missing: false,
                overflow: document.documentElement.scrollWidth > innerWidth,
                inside: controls.every(r => r.left >= box.left - 1 && r.right <= box.right + 1),
            };
        });
        assert.equal(geometry.missing, false, 'machine lens missing at ' + width);
        assert.equal(geometry.overflow, false, 'machine lens page overflow at ' + width);
        assert.equal(geometry.inside, true, 'machine lens control escapes at ' + width);
    }
    await page.setViewportSize({ width: 390, height: 844 });
    console.log('Passed machine lens: reads, ALU/bypass, writeback, PC, full adder, ripple, fetch/decode and collapse');
}

async function bitMovement(page) {
    const click = id => page.click('#' + id);
    const waitText = (selector, expected) => page.waitForFunction(
        ([sel, value]) => (document.querySelector(sel)?.textContent || '').trim() === value,
        [selector, expected],
        { timeout: 15000 }
    );
    const waitIncludes = (selector, value) => page.waitForFunction(
        ([sel, expected]) => (document.querySelector(sel)?.textContent || '').includes(expected),
        [selector, value],
        { timeout: 15000 }
    );
    const setCount = async count => {
        await page.fill('#bitShiftCount', String(count));
        await page.waitForFunction(
            value => document.querySelector('#bitShiftCount')?.value === String(value),
            count,
            { timeout: 5000 }
        );
    };

    await page.setViewportSize({ width: 390, height: 844 });
    await freshPage(page);
    await page.emulateMedia({ reducedMotion: 'no-preference' });
    await click('dev');
    await click('width8');
    await click('modeUnsigned');

    // The picker and command bridge support the new shift form directly.
    await compose(page, 'MOV', { Dst: 0, Number: 6 });
    await compose(page, 'MOV', { Dst: 1, Number: 1 });
    await compose(page, 'SHL', { Dst: 0, A: 0, B: 1 });
    await click('run');
    await waitText('#value', '12');
    await waitText('#bitLabHex', '0C');

    // Manual static frames trace 6 left and 13 right, including neighbors.
    await click('clear');
    await compose(page, 'MOV', { Dst: 0, Number: 6 });
    await click('run');
    await waitText('#value', '6');
    await waitText('#bitLabHex', '06');
    await setCount(0);
    await click('bitShl');
    await waitText('#bitFrameBefore', '00000110');
    await waitText('#bitFrameAfter', '00000110');
    await waitIncludes('#bitFrameSummary', 'count 0 leaves every bit in place');
    await setCount(1);
    await click('bitShl');
    await waitText('#bitLabHex', '0C');
    await waitText('#bitFrameBefore', '00000110');
    await waitText('#bitFrameAfter', '00001100');
    await waitIncludes('#bitFrameSummary', '6 << 1 = 12');
    await waitIncludes('#bitFrameNeighbor', '1 place(s) left');

    await page.emulateMedia({ reducedMotion: 'reduce' });
    await click('clear');
    await compose(page, 'MOV', { Dst: 0, Number: 13 });
    await click('run');
    await waitText('#value', '13');
    await waitText('#bitLabHex', '0D');
    await setCount(1);
    await click('bitShr');
    await waitText('#bitLabHex', '06');
    await waitText('#bitFrameBefore', '00001101');
    await waitText('#bitFrameAfter', '00000110');
    await waitIncludes('#bitFrameSummary', '13 >> 1 = 6');
    await waitIncludes('#bitFrameNeighbor', '1 place(s) right');
    assert(await page.isVisible('#bitFrame'));

    // Width and beyond are rejected rather than delegated to host shifts.
    await setCount(8);
    await click('bitShl');
    await waitIncludes('#bitFrameSummary', 'Shift rejected: illegal-shift');
    await waitText('#bitLabHex', '06');

    // SAR fills from the sign bit and contrasts with logical SHR.
    await click('clear');
    await compose(page, 'MOV', { Dst: 0, Number: 252 });
    await click('run');
    await waitText('#bitLabHex', 'FC');
    await setCount(1);
    await click('bitSar');
    await waitText('#bitLabHex', 'FE');
    await waitText('#bitFrameAfter', '11111110');
    await waitIncludes('#bitFrameSummary', '-4 >>a 1 = -2');
    await waitIncludes('#bitFrameSummary', 'logical SHR = 126');
    await waitIncludes('#bitFrameNeighbor', 'sign bit 1 fills');

    // Restore the BITS-003 sample before checking complement and masks.
    await click('clear');
    await compose(page, 'MOV', { Dst: 0, Number: 6 });
    await click('run');
    await waitText('#bitLabHex', '06');

    // Complement and the three logical masks use the same static frame display.
    await setCount(1);
    await click('bitNot');
    await waitText('#bitLabHex', 'F9');
    await waitText('#bitFrameAfter', '11111001');
    await waitIncludes('#bitFrameSummary', 'not');

    await click('clear');
    await compose(page, 'MOV', { Dst: 0, Number: 6 });
    await compose(page, 'MOV', { Dst: 1, Number: 3 });
    await click('run');
    await waitText('#value', '6');
    await waitText('#bitLabHex', '06');
    await click('bitAnd');
    await waitText('#bitLabHex', '02');
    await waitText('#bitFrameBefore', '00000110');
    await waitText('#bitFrameOther', '00000011');
    await waitText('#bitFrameAfter', '00000010');
    await click('bitOr');
    await waitText('#bitLabHex', '03');
    await click('bitXor');
    await waitText('#bitLabHex', '00');

    for (const width of [320, 390, 1280]) {
        await page.setViewportSize({ width, height: 844 });
        await page.waitForTimeout(120);
        const geometry = await page.evaluate(() => {
            const move = document.querySelector('#bitMove');
            const calc = document.querySelector('.calculator');
            if (!move || !calc) return { missing: true };
            const mr = move.getBoundingClientRect();
            const cr = calc.getBoundingClientRect();
            const controls = [...move.querySelectorAll('button, input, code')].map(el => el.getBoundingClientRect());
            return {
                missing: false,
                overflow: document.documentElement.scrollWidth > innerWidth,
                inside: mr.left >= cr.left - 1 && mr.right <= cr.right + 1,
                controlsInside: controls.every(r => r.left >= mr.left - 1 && r.right <= mr.right + 1),
            };
        });
        assert.equal(geometry.missing, false, 'bit movement missing at ' + width);
        assert.equal(geometry.overflow, false, 'bit movement overflow at ' + width);
        assert.equal(geometry.inside, true, 'bit movement escapes calculator at ' + width);
        assert.equal(geometry.controlsInside, true, 'bit movement control escapes at ' + width);
    }
    await page.setViewportSize({ width: 390, height: 844 });
    console.log('Passed bit movement: 6 left, 13 right, count boundaries, NOT/AND/OR/XOR and reduced motion');
}

async function memorySidecar(page) {
    const openDisclosure = async id => {
        const panel = page.locator('#' + id);
        if (!(await panel.evaluate(el => el.open))) await panel.locator(':scope > summary').click();
    };
    const text = async sel => ((await page.textContent(sel)) || '').trim();
    const waitText = (sel, value) => page.waitForFunction(
        ([s, v]) => ((document.querySelector(s)?.textContent) || '').trim() === v,
        [sel, value],
        { timeout: 15000 }
    );
    const waitTitle = title => page.waitForFunction(
        t => ((document.querySelector('.academyContent h1')?.textContent) || '').trim() === t,
        title,
        { timeout: 15000 }
    );
    const waitStars = stars => page.waitForFunction(
        v => ((document.querySelector('#academyStars')?.textContent) || '').trim() === v,
        stars,
        { timeout: 15000 }
    );
    const cell = n => page.locator('#memorySidecar .memoryCell').nth(n);

    await page.setViewportSize({ width: 390, height: 844 });
    await freshPage(page);
    await openDisclosure('academyJobsDisclosure');
    assert.match(await text('#academyMapSummary'), /0 of 46 lessons mastered.*all chapters open/);

    // Load: cell 3's data (37) differs from its address (0x1003).
    await page.click('#stage42');
    await waitTitle('Memory: read one byte into r0');
    assert(await page.isVisible('#memorySidecar'));
    assert.equal(await text('#memorySidecarAddress'), '0x1000');
    assert.equal(await text('#memorySidecarData'), '42');
    await cell(3).click();
    await waitText('#memorySidecarAddress', '0x1003');
    await waitText('#memorySidecarData', '37');
    assert.notEqual(await text('#memorySidecarData'), await text('#memorySidecarAddress'));
    await page.click('#memoryLoad');
    await waitText('#academyR0', '37');
    assert.match(await text('#memorySidecarDelta'), /Read only/);
    assert.equal((await cell(3).locator('.memoryCellData').textContent() || '').trim(), '37');
    await page.locator('#memoryWordExercise summary').click();
    await page.click('#memoryWordBig');
    await waitText('#memoryWordFeedback',
        'Correct. Little-endian reads 0x0325. Big-endian reads 0x2503. Both read the same two bytes.');
    assert.equal(await text('#academyR0'), '37');
    await cell(7).click();
    await waitText('#memoryWordFeedback', '');
    await page.click('#memoryWordEqual');
    await waitText('#memoryWordFeedback', 'Choose an address with two readable bytes.');
    await openDisclosure('memoryAlignmentExercise');
    await cell(3).click();
    await page.click('#memoryAlignmentRefuse');
    await waitText('#memoryAlignmentFeedback',
        'Correct. The permissive policy reads 0x0325. The strict policy refuses because a two-byte read needs an even address.');
    await cell(4).click();
    await page.click('#memoryAlignmentAllow');
    await waitText('#memoryAlignmentFeedback',
        'Correct. The permissive policy reads 0x0903. The strict policy also reads it because the address is even.');
    await openDisclosure('memoryRecordExercise');
    await page.click('#memoryRecordLast');
    await page.fill('#memoryRecordAnswer', '4108');
    await page.click('#memoryRecordCheck');
    await waitText('#memoryRecordFeedback', 'Correct. 4096 + 1 × 8 + 4 = 4108.');
    await page.click('#memoryRecordOverflow');
    await page.click('#memoryRecordRefuse');
    await waitText('#memoryRecordFeedback',
        'Correct. The computed field address overflows the supported integer range. No bytes changed.');
    assert.equal(await text('#academyR0'), '37');
    assert(await page.evaluate(() => document.documentElement.scrollWidth <= innerWidth));
    await cell(3).click();
    await page.click('#memoryLoad');
    await waitStars('★★★');
    await page.click('#checkAcademy');
    await page.waitForFunction(
        () => ((document.querySelector('#academyNotice')?.textContent) || '').includes('Saved attempt'),
        null,
        { timeout: 15000 }
    );

    // Reopen the page in the same assignment: the selected cell stays cell 3.
    await reloadPage(page);
    await waitText('#memorySidecarAddress', '0x1003');
    assert.equal(await text('#memorySidecarData'), '37');
    await openDisclosure('academyJobsDisclosure');

    // Store: one byte changes, r0 and neighbors stay intact.
    await page.click('#stage43');
    await waitTitle('Memory: store r0 into one cell');
    await cell(2).click();
    await waitText('#memorySidecarData', '8');
    await page.click('#memoryStore');
    await waitText('#academyR0', '58');
    await waitText('#memorySidecarData', '58');
    assert.equal((await cell(1).locator('.memoryCellData').textContent() || '').trim(), '20');
    assert.equal((await cell(3).locator('.memoryCellData').textContent() || '').trim(), '37');
    await waitStars('★★★');
    await page.click('#checkAcademy');

    // Read-modify-write: load 20, add r2=5, store 25 back.
    await page.click('#stage44');
    await waitTitle('Memory: read, add 5 and write back');
    await cell(1).click();
    await waitText('#memorySidecarData', '20');
    await page.click('#memoryRmw');
    await waitText('#academyR0', '25');
    await waitText('#memorySidecarData', '25');
    assert.equal((await cell(0).locator('.memoryCellData').textContent() || '').trim(), '42');
    assert.equal((await cell(2).locator('.memoryCellData').textContent() || '').trim(), '8');
    await waitStars('★★★');
    await page.click('#checkAcademy');

    // Guarded sale: request 2 commits; request 5 is refused and writes nothing.
    await page.click('#stage45');
    await waitTitle('Memory: guarded sale');
    await cell(4).click();
    await waitText('#memorySidecarData', '3');
    await page.click('#memorySell');
    await waitText('#memorySidecarData', '1');
    await waitText('#academyR0', '2');
    assert.match(await text('#memorySidecarMessage'), /Sold 2/);
    await page.fill('#memorySaleRequest', '5');
    await page.click('#memorySell');
    await page.waitForFunction(
        () => ((document.querySelector('#memorySidecarMessage')?.textContent) || '').includes('Refused'),
        null,
        { timeout: 15000 }
    );
    assert.equal(await text('#memorySidecarData'), '1');
    assert.equal(await text('#academyR0'), '2');
    assert.equal(await text('#academyR2'), '0');
    assert.match(await text('#memorySidecarDelta'), /No write · refused/);
    await waitStars('★★★');
    await page.click('#checkAcademy');
    await openDisclosure('academyJobsDisclosure');
    assert.match(await text('#academyMapSummary'), /4 of 46 lessons mastered/);
    await openDisclosure('academyAttemptsDisclosure');
    await page.locator('#academyAttemptsDisclosure .attemptBtn').first().click();
    await page.waitForFunction(
        () => ((document.querySelector('#academyNotice')?.textContent) || '').includes('Reopened attempt'),
        null,
        { timeout: 15000 }
    );
    assert.equal(await text('#memorySidecarAddress'), '0x1004');
    assert.equal(await text('#memorySidecarData'), '1');
    assert.equal(await text('#academyR0'), '2');
    assert.equal(await text('#academyR2'), '0');
    await page.click('#dev');
    assert.equal(await page.isVisible('#memorySidecar'), false);
    assert(await page.isVisible('#step'));
    await page.click('#academy');
    assert(await page.isVisible('#memorySidecar'));
    assert(await page.evaluate(() => document.documentElement.scrollWidth <= innerWidth));
    console.log('Passed memory sidecar: load, store, read-modify-write, guarded sale, selection reopen and Developer isolation');
}

async function authoredInventory(page) {
    await page.setViewportSize({ width: 390, height: 844 });
    await freshPage(page);
    const chapters = page.locator('#academyJobsDisclosure');
    if (!(await chapters.evaluate(el => el.open))) await chapters.locator('summary').click();
    await page.click('#stage4');
    await page.locator('#inventoryRunSeven').waitFor();
    assert(!(await page.isVisible('#inventoryLab')));
    await page.click('#clear');
    await compose(page, 'LDUB quantity');
    await compose(page, 'ADD', { Dst: 0, A: 0, B: 2 });
    await compose(page, 'STB quantity');
    const receipt = page.locator('#inventoryTrackReceipt');
    await page.click('#inventoryRunSeven');
    await page.waitForFunction(() => document.getElementById('inventoryTrackReceipt').textContent
        .includes('65 → 67 · watched writes 1. Both restock fixtures passed.'));
    await page.click('#inventoryRunTwo');
    await page.waitForFunction(() => document.getElementById('inventoryTrackReceipt').textContent
        .includes('90 → 95 · watched writes 1. Both restock fixtures passed.'));
    assert(!(await page.isVisible('#inventoryTrackRewind')));
    await page.click('#inventoryWatchPadding');
    assert.match(await receipt.textContent(), /Padding at offset 3 stays untouched/);
    assert(!(await page.isVisible('#inventoryTrackRewind')));
    await page.click('#inventoryWatchQuantity');
    assert(await page.isVisible('#inventoryTrackRewind'));
    await page.click('#inventoryTrackRewind');
    assert.match(await receipt.textContent(), /Rewound.*80 record bytes/);
    await page.click('#inventoryTrackReplay');
    assert.match(await receipt.textContent(), /Record 2 quantity is 95/);
    await page.click('#inventoryTrackSave');
    await page.waitForFunction(() => document.getElementById('inventoryTrackReceipt').textContent.includes('★★★'));
    await page.click('#inventoryOpenLegacy');
    await page.locator('#inventoryInspect').waitFor();
    assert.equal(await page.locator('.attemptBtn').count(), 0);
    await page.click('#inventoryOpenTrack');
    await page.locator('#inventoryRunSeven').waitFor();
    assert.equal(await page.locator('.attemptBtn').count(), 1);

    await reloadPage(page);
    await page.locator('#inventoryRunSeven').waitFor();
    assert(!(await page.isVisible('#inventoryLab')));
    await page.click('#clear');
    const map = page.locator('#academyJobsDisclosure');
    if (!(await map.evaluate(el => el.open))) await map.locator('summary').click();
    await page.click('#resumeBestAttempt');
    await page.waitForFunction(() => document.getElementById('inventoryTrackReceipt').textContent
        .includes('Reopened authored attempt #'));
    await page.click('#inventoryRunSeven');
    await page.waitForFunction(() => document.getElementById('inventoryTrackReceipt').textContent
        .includes('65 → 67 · watched writes 1. Both restock fixtures passed.'));

    await page.locator('#inventorySearchExercise summary').click();
    await page.click('#inventorySearchBinary');
    const search = page.locator('#inventorySearchFeedback');
    assert.match(await search.textContent(), /needs sorted keys/);
    await page.click('#inventorySearchSort');
    await page.click('#inventorySearchInsert');
    await page.click('#inventorySearchBinary');
    for (let i = 0; i < 10 && await page.isVisible('#inventorySearchStep'); i += 1) {
        await page.click('#inventorySearchStep');
    }
    assert.match(await search.textContent(), /First match at index 3/);
    await page.click('#inventorySearchMissing');
    for (let i = 0; i < 10 && await page.isVisible('#inventorySearchStep'); i += 1) {
        await page.click('#inventorySearchStep');
    }
    assert.match(await search.textContent(), /Key absent/);
    assert.equal(await page.locator('.inventorySearchGrowthRow').count(), 5);
    await page.click('#inventoryAuthorScan');
    await page.getByRole('heading', { name: 'Find a SKU' }).waitFor();
    assert(!(await page.isVisible('#inventoryRunSeven')));
    await page.click('#inventoryRunScan');
    const scan = page.locator('#inventoryScanReceipt');
    assert.match(await scan.textContent(), /Try again.*Expected r0/);
    assert.equal(await page.locator('#academyR1').textContent(), '18');
    await compose(page, 'LOAD SKU');
    await page.click('#clear');
    await compose(page, 'LABEL', { Name: 'loop' });
    await compose(page, 'LABEL', { Name: 'done' });
    await compose(page, 'SHELF LENGTH', {}, 2);
    await compose(page, 'JGE', { A: 0, B: 2, Target: 'done' }, 3);
    await compose(page, 'LOAD SKU', {}, 4);
    await compose(page, 'JEQ', { A: 2, B: 1, Target: 'done' }, 5);
    await compose(page, 'MOV', { Dst: 2, Number: 1 }, 6);
    await compose(page, 'ADD', { Dst: 0, A: 0, B: 2 }, 7);
    await compose(page, 'JMP', { Target: 'loop' }, 8);
    await page.click('#inventoryRunScan');
    assert.match(await scan.textContent(), /r0 = 3 · 4 SKU reads.*Passed all five test shelves/);
    await page.click('#inventoryReturnRestock');
    await page.click('#inventoryRunSeven');
    assert.match(await receipt.textContent(), /Both restock fixtures passed/);
    await page.click('#inventoryAuthorScan');
    await page.click('#inventoryRunScan');
    assert.match(await scan.textContent(), /Passed all five test shelves/);
    await page.click('#inventoryReturnRestock');
    await page.click('#inventoryAuthorBinary');
    await page.getByRole('heading', { name: 'Repair binary search' }).waitFor();
    await page.click('#inventoryRunBinary');
    assert.match(await scan.textContent(), /ran out of steps.*low must advance/);
    const low = await page.locator('#inventoryScratchLow').textContent();
    assert.equal(await page.locator('#inventoryScratchMid').textContent(), low);
    assert.equal(Number(await page.locator('#inventoryScratchHigh').textContent()), Number(low) + 1);
    await page.click('#inventoryEditRight');
    assert.equal(await page.inputValue('#composeNumber'), '0');
    await page.fill('#composeNumber', '1');
    await page.tap('#placeBlock');
    assert.match(await page.locator('#inventoryDraftNotice').textContent(), /Draft saved/);
    await page.click('#inventoryRunBinary');
    assert.match(await scan.textContent(), /r0 = 3 .*Linear scan: 4 reads.*Passed all five test shelves/);
    await page.click('#inventoryRunBinaryMissing');
    assert.match(await scan.textContent(), /SKU 99 · r0 = 9 .*Linear scan: 9 reads.*Passed/);

    await reloadPage(page);
    await page.locator('#inventoryRunSeven').waitFor();
    await page.click('#inventoryRunSeven');
    assert.match(await receipt.textContent(), /Both restock fixtures passed/);
    const searchPanel = page.locator('#inventorySearchExercise');
    if (!(await searchPanel.evaluate(el => el.open))) await searchPanel.locator('summary').click();
    await page.click('#inventoryAuthorBinary');
    await page.click('#inventoryRunBinary');
    assert.match(await scan.textContent(), /Passed all five test shelves/);
    await page.click('#inventoryReturnRestock');
    await page.click('#inventoryAuthorScan');
    await page.click('#inventoryRunScan');
    assert.match(await scan.textContent(), /Passed all five test shelves/);
    await page.click('#inventoryReturnRestock');
    assert(await page.evaluate(() => document.documentElement.scrollWidth <= innerWidth));

    console.log('Passed Inventory restock, authored scans, binary repair, and independent draft reloads');
}

async function authoredTicketRoutine(page) {
    await page.setViewportSize({ width: 390, height: 844 });
    await freshPage(page);
    const chapters = page.locator('#academyJobsDisclosure');
    if (!(await chapters.evaluate(el => el.open))) await chapters.locator('summary').click();
    await page.click('#stage5');
    await page.click('#ticketRoutineOpen');
    await page.getByRole('heading', { name: 'One price, two groups' }).waitFor();
    const receipt = page.locator('#ticketRoutineReceipt');
    await page.click('#ticketRoutineRun');
    assert.match(await receipt.textContent(), /2 riders: 12 credits · 5 riders: 30 credits · 0 calls/);
    await page.click('#ticketRoutineExtract');
    await page.click('#ticketRoutineReuse');
    await page.click('#ticketRoutineRun');
    assert.match(await receipt.textContent(), /12 credits · 5 riders: 30 credits · 2 calls/);
    await page.click('#ticketRoutineRewind');
    const trace = page.locator('#ticketRoutineTrace');
    await page.click('#ticketRoutineStep');
    await page.click('#ticketRoutineStep');
    assert.match(await trace.textContent(), /CALL PriceGroup · group size 2/);
    for (let step = 0; step < 3; step++) await page.click('#ticketRoutineStep');
    assert.match(await trace.textContent(), /RET · r0 = 12 · next caller block: mov r2, r0/i);
    await page.fill('#ticketRoutinePrice', '8');
    await page.click('#ticketRoutineApplyPrice');
    await page.click('#ticketRoutineRun');
    assert.match(await receipt.textContent(), /16 credits · 5 riders: 40 credits · 2 calls · Both input pairs passed/);
    await reloadPage(page);
    await page.click('#ticketRoutineOpen');
    await page.click('#ticketRoutineRun');
    assert.match(await receipt.textContent(), /Both input pairs passed/);
    await page.click('#ticketRoutineExit');
    assert(await page.isVisible('#ticketSell'));
    assert(await page.evaluate(() => document.documentElement.scrollWidth <= innerWidth));
    console.log('Passed ticket pricing extraction, both call sites, RET, one shared edit, and draft reload');
}

async function main() {
    const browser = await chromium.launch();
    try {
        const page = await browser.newPage({ viewport: {width: 360, height: 800}, hasTouch: true });
        page.setDefaultTimeout(5000);
        const errors = [];
        page.on('pageerror', e => errors.push(e.message));
        const source = await exercise(page);
        await inspectOperands(page);
        await canvas(page);
        await developer(page);
        await singleRegisterBranches(page);
        await registerBanks(page);
        await encodingLab(page);
        await targetComparison(page);
        await definitionsLab(page);
        await libraryLab(page);
        await abiLab(page);
        await projLab(page);
        await editModel(page);
        await executionView(page);
        await uiWindow(page);
        await calculatorView(page);
        await bitBuilder(page);
        await bitMovement(page);
        await autosaveAndProjectIO(page);
        await recoveryConflictAndLayout(page);
        await memoryInspector(page);
        await stackLab(page);
        await layoutEditor(page);
        await legacyBoundary(page, source);
        await controlFlowGraph(page);
        await debugBreakpoints(page);
        await workspacePanels(page);
        await componentThemes(page);
        await blueprintZoom(page);
        await blockPicker(page);
        await academyFirstActions(page);
        await academyGuidanceKeyboard(page);
        await academyWorkbench(page);
        await academyCampaign(page);
        await academyChallengeBookmark(page);
        await academySaveRecovery(page);
        await academyOpeningMov(page);
        await academyOpeningArithmetic(page);
        await academyOpeningScratch(page);
        await academyWorkshop(page);
        await finiteWidth(page);
        await pathAcademy(page);
        await pathCompare(page);
        await pathIndependent(page);
        await pathLoops(page);
        await memorySidecar(page);
        await authoredInventory(page);
        await authoredTicketRoutine(page);
        await machineLens(page);
        await pixelWorkbench(page);
        for (const width of [320, 390, 768, 801, 1024, 1152, 1366]) {
            await page.setViewportSize({ width, height: 800 });
            assert(await page.evaluate(() => document.documentElement.scrollWidth <= innerWidth));
        }
        assert.deepEqual(errors, []);
        checkTarget(source, 'aarch64', 12);
        checkTarget(source, 'riscv64', 12);
        verifyFiveInstructionTargets();
        verifyArithmeticTargets();
        verifyShiftTargets();
        verifyControlFlowTargets();
        verifyBoothTargets();
        verifyTargetOverrideExercise();
        verifyAbiTargets();
        console.log('Passed portrait editor and shipment.bad on AArch64 and RV64');
    } finally {
        await browser.close();
    }
}
main().catch(error => { console.error(error); process.exitCode = 1; });
