// External browser and toolchain test only. The shipped document comes from RBV.
const { chromium } = require('playwright');
const assert = require('node:assert/strict');
const { execFileSync, spawnSync } = require('node:child_process');
const { writeFileSync, readFileSync } = require('node:fs');
const { resolve } = require('node:path');
const { pathToFileURL } = require('node:url');

const LEGACY_ROOT = resolve('tests/legacy');
const LEGACY_MANIFEST = JSON.parse(readFileSync(resolve(LEGACY_ROOT, 'manifest.json'), 'utf8'));
const PAGE_URL = pathToFileURL(resolve('build/index.html')).href;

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

// SRC-001: the five-instruction golden program must match the real AArch64
// and RV64 compiler outputs, not only the preview catalogue.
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

async function exercise(page) {
    const click = id => page.click('#' + id);
    const expectValue = async n => {
        await page.waitForFunction(x => document.querySelector('#value').textContent === String(x), n);
        assert.equal(await page.textContent('#bits'), n.toString(2).padStart(8, '0'));
        assert.equal(await page.locator("#bits .on").count(), n.toString(2).split("1").length - 1);
        assert.equal(await page.textContent('.read span'), '0x' + n.toString(16).toUpperCase().padStart(2, '0'));
    };
    await page.goto(PAGE_URL, { waitUntil: 'domcontentloaded', timeout: 15000 });
    await page.waitForFunction(
        () => document.querySelector('#value')?.textContent === '0',
        undefined,
        { timeout: 15000 }
    );
    await expectValue(0);
    await page.dragAndDrop('#mov', '#drop');
    await page.press('#add', 'Enter');
    await click('step');
    await expectValue(6);
    await click('step');
    await expectValue(12);
    assert.match(await page.innerText('.status'), /Delivered/);
    assert.equal(await page.getAttribute('article.source', 'data-model-count'), '2');
    assert.equal(await page.getAttribute('article.source small', 'data-model-error'), '');
    const source = await page.textContent('#source');
    assert.equal(source, 'section .text\nglobal shipment\nshipment:\n    mov r0, 6\n    add r0, r0, r0\n    ret');
    await click('dev');
    await page.getByText('Register lab').waitFor();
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
    await expectValue(72);
    await click('academy');
    await page.getByText('Double the shipment').waitFor();
    assert.doesNotMatch(await page.innerText('.status'), /Delivered/);
    await click('reset');
    await expectValue(0);
    await click('clear');
    await click('undo');
    assert.equal(await page.locator('.row:visible').count(), 4);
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
        const track = arch === 'aarch64' ? 'arm' : 'rv';
        const lines = await page.locator('.row:visible [b-text^="' + track + '"]:visible').allTextContents();
        checkTarget(source, arch, expected);
        const actual = readFileSync('build/' + arch + '.s', 'utf8').trim().split('shipment:\n')[1];
        assert.equal(lines.join('\n') + '\nret', actual);
    }
}

// Dispatches the reviewed legacy manifest's actions through the shipped UI.
function legacySelector(id) {
    return id.startsWith('#') ? id : '#' + id;
}

async function dispatchLegacyAction(page, action) {
    switch (action.op) {
        case 'click':
            await page.click(legacySelector(action.id));
            return;
        case 'drag':
            await page.dragAndDrop(legacySelector(action.from), legacySelector(action.to));
            return;
        case 'press':
            await page.press(legacySelector(action.id), action.key);
            return;
        case 'fill':
            await page.fill(legacySelector(action.id), String(action.value));
            return;
        case 'select':
            await page.selectOption(legacySelector(action.id), String(action.value));
            return;
        case 'tap':
            await page.tap(legacySelector(action.id));
            return;
        default:
            throw new Error('Unknown legacy action: ' + action.op);
    }
}

// legacyCase(actions, profiles) -> source bytes, visible track lines, return bits, visible PC.
function createLegacyCase(page) {
    return async function legacyCase(actions, profiles = []) {
        await page.goto(PAGE_URL, { waitUntil: 'domcontentloaded', timeout: 15000 });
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
        for (const [profile, prefix] of [['aarch64', 'arm'], ['riscv64', 'rv']]) {
            const visibleLines = await page.locator('.row:visible [b-text^="' + prefix + '"]:visible').count();
            if (visibleRows > 0) {
                assert.equal(visibleLines > 0, profiles.includes(profile),
                    profile + ' track visibility must match the requested legacy profiles');
            }
        }
        for (const profile of profiles) {
            if (profile !== 'aarch64' && profile !== 'riscv64') {
                throw new Error('Unsupported legacy profile: ' + profile);
            }
            const prefix = profile === 'aarch64' ? 'arm' : 'rv';
            tracks[profile] = await page.locator('.row:visible [b-text^="' + prefix + '"]:visible').allTextContents();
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
    await click('block1');
    assert.equal(await page.inputValue('#editNumber'), '6');
    assert.equal(await page.isVisible('.armBank'), false);
    assert.equal(await page.isVisible('.rvBank'), false);
    const before = await source();
    await page.fill('#editNumber', '13');
    await click('editDst');
    await click('cancel');
    assert.equal(await source(), before);
    await click('block1');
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
    await click('block1');
    await page.fill('#editNumber', '17');
    await click('editDst');
    await click('applyEdit');
    for (const id of ['armToggle', 'rvToggle']) {
        await click('targets');
        await click(id);
    }
    assert.deepEqual(await page.locator('.armBank b').allTextContents(), ['x0','x1']);
    assert.deepEqual(await page.locator('.rvBank small').allTextContents(), ['RV64','x10','x11']);
    await click('arm2');
    await click('swap2');
    const original = await source();
    await click('block2');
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
    assert.equal(await page.textContent('.values .written'), '34');
    await click('back');
    assert.equal(await page.textContent('.values .written'), '17');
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
    await page.dragAndDrop('#block2', '#block1');
    assert.deepEqual(await lines(), ['add r0, r0, r0', 'mov r0, 6']);
    await page.dragAndDrop('#nine', '#block1');
    assert.deepEqual(await lines(), ['mov r0, 9', 'mov r0, 6']);
    await page.dragAndDrop('#add', '[aria-label="Insert before line 2"]');
    assert.deepEqual(await lines(), ['mov r0, 9', 'add r0, r0, r0', 'mov r0, 6']);
    await page.press('#block2', 'Enter');
    await click('down');
    assert.deepEqual(await lines(), ['mov r0, 9', 'mov r0, 6', 'add r0, r0, r0']);
    await page.tap('#block1');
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
    await page.dragAndDrop('#block1', '#block4');
    assert.deepEqual(await lines(), ['BlockTwice', 'BlockTwice', 'add r0, r0, r0', 'mov r0, 6']);
    await click('undo');
    await compareTracks(page, 48);
    await click('clear');
    await click('mov');
    await page.fill('#name', 'New');
    await click('define');
    await click('undo');
    assert.equal(await page.textContent('#call'), 'BlockTwice');
    await click('clear');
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
    await click('block2');
    await click('op12');
    await click('swap2');
    assert.match(await page.innerText('.override .feedback'), /matching inputs/);
    await click('block2');
    await select('rhs', 1);
    await click('op12');
    await click('swap2');
    assert.match(await page.textContent('#source'), /riscv64 => slli r0, r1, 1/);
    await compareTracks(page, 65538);
    await click('arm2');
    assert.match(await page.textContent('#source'), /aarch64 => lsl r0, r1, #1/);
    await compareTracks(page, 65538);
    await downloadSource(page);
    await page.dragAndDrop('#block2', '#block1');
    assert.equal(await page.locator('#arm1.chosen').count(), 1);
    assert.equal(await page.locator('#swap1.chosen').count(), 1);
    await click('undo');
    const withOverrides = await page.textContent('#source');
    await click('targets');
    await click('rvToggle');
    assert.equal(await page.isVisible('#swap2'), false);
    assert.equal(await page.locator('.native:visible').count(), 2);
    assert.equal(await page.textContent('#source'), withOverrides);
    await click('targets');
    await click('rvToggle');
    await click('swap2');
    assert.doesNotMatch(await page.textContent('#source'), /riscv64/);
    await compareTracks(page, 65538);
    await click('arm2');
    assert.doesNotMatch(await page.textContent('#source'), /site/);
    await compareTracks(page, 65538);
    await select('rhs', 0);
    for (const [id, expected] of [['op13',32769], ['op14',0], ['op15',32769], ['op16',32769]]) {
        await click('block2');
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
    await page.click('summary');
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
    const blockId = async id => page.getAttribute('#block' + id, 'data-instruction-id');

    await page.goto(PAGE_URL, { waitUntil: 'domcontentloaded', timeout: 15000 });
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
    await click('block2');
    await click('targets');
    await click('armToggle');
    await click('targets');
    await click('rvToggle');
    await click('arm2');
    await waitSource('aarch64 => lsl r0, r0, #1');
    await click('swap2');
    await waitSource('riscv64 => slli r0, r0, 1');
    assert.equal(await blockId(2), idB);

    // A,C,B identity fixture: move C (block 3) before B (block 2).
    await page.dragAndDrop('#block3', '#block2');
    await page.waitForFunction(
        ([c, b]) => document.querySelector('#block2')?.getAttribute('data-instruction-id') === c
            && document.querySelector('#block3')?.getAttribute('data-instruction-id') === b,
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
    await click('block1');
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
    assert.equal(await page.locator('.slot.selected #block1').count(), 1);
    assert.equal(await blockId(1), idA);

    await click('redo');
    await waitSource('mov r0, 17');
    sourceText = await page.textContent('#source');
    assert.match(sourceText, /aarch64 => lsl r0, r0, #1/);
    assert.match(sourceText, /riscv64 => slli r0, r0, 1/);
    assert.equal(await page.locator('.slot.selected #block1').count(), 1);
    assert.equal(await blockId(1), idA);
    assert.equal(await blockId(2), idC);
    assert.equal(await blockId(3), idB);
    assert.equal(await page.getAttribute('article.source', 'data-model-count'), '3');
    assert.equal(await page.getAttribute('article.source small', 'data-model-error'), '');

    // Undo, make a new edit, then try redo: the obsolete branch is discarded.
    await click('undo');
    await waitSource('mov r0, 6');
    await click('block1');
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

    await page.goto(PAGE_URL, { waitUntil: 'domcontentloaded', timeout: 15000 });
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
    await page.click('#block1');
    await page.fill('#imm', '7');
    await page.click('#op11');
    await waitValue(0);
    assert.match(await page.innerText('.status'), /Executed 0 \/ 2/);
    assert.equal(await revision(), revBefore + 1);
    await page.click('#run');
    await waitValue(14);
    assert.match(await page.innerText('.status'), /Executed 2 \/ 2/);
}

async function main() {
    const browser = await chromium.launch();
    try {
        const page = await browser.newPage({ viewport: {width: 360, height: 800}, hasTouch: true });
        page.setDefaultTimeout(3000);
        const errors = [];
        page.on('pageerror', e => errors.push(e.message));
        const source = await exercise(page);
        await inspectOperands(page);
        await canvas(page);
        await developer(page);
        await editModel(page);
        await executionView(page);
        await legacyBoundary(page, source);
        for (const width of [320, 390, 768, 801, 1024, 1152, 1366]) {
            await page.setViewportSize({ width, height: 800 });
            assert(await page.evaluate(() => document.documentElement.scrollWidth <= innerWidth));
        }
        assert.deepEqual(errors, []);
        checkTarget(source, 'aarch64', 12);
        checkTarget(source, 'riscv64', 12);
        verifyFiveInstructionTargets();
        console.log('Passed portrait editor and shipment.bad on AArch64 and RV64');
    } finally {
        await browser.close();
    }
}
main().catch(error => { console.error(error); process.exitCode = 1; });
