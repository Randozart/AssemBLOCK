// External browser and toolchain test only. The shipped document comes from RBV.
const { chromium } = require('playwright');
const assert = require('node:assert/strict');
const { execFileSync, spawnSync } = require('node:child_process');
const { writeFileSync } = require('node:fs');
const { resolve } = require('node:path');
const { pathToFileURL } = require('node:url');

function checkTarget(source, arch, harness) {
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
    assert.equal(run.status, 12, String(run.error || run.stderr));
}

async function exercise(page) {
    const click = id => page.click('#' + id);
    const expectValue = async n => {
        await page.waitForFunction(x => document.querySelector('#value').textContent === String(x), n);
        assert.equal(await page.textContent('#bits'), n.toString(2).padStart(8, '0'));
        assert.equal(await page.locator("#bits .on").count(), n.toString(2).split("1").length - 1);
        assert.equal(await page.textContent('.read span'), '0x' + n.toString(16).toUpperCase().padStart(2, '0'));
    };
    await page.goto(pathToFileURL(resolve('build/index.html')).href);
    await expectValue(0);
    await page.dragAndDrop('#mov', '#drop');
    await page.press('#add', 'Enter');
    await click('step');
    await expectValue(6);
    await click('step');
    await expectValue(12);
    assert.match(await page.innerText('.status'), /Delivered/);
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
    await click('run');
    assert.equal(await page.locator('.row:visible').count(), 0);
    assert(await page.evaluate(() => document.documentElement.scrollWidth <= innerWidth));
    return source;
}

async function main() {
    const browser = await chromium.launch();
    try {
        const page = await browser.newPage({ viewport: {width: 360, height: 800}, hasTouch: true });
        page.setDefaultTimeout(3000);
        const errors = [];
        page.on('pageerror', e => errors.push(e.message));
        const source = await exercise(page);
        for (const width of [320, 390, 768, 1366]) {
            await page.setViewportSize({ width, height: 800 });
            assert(await page.evaluate(() => document.documentElement.scrollWidth <= innerWidth));
        }
        assert.deepEqual(errors, []);
        checkTarget(source, 'aarch64', 'bl shipment\nmov x8, #93\nsvc #0');
        checkTarget(source, 'riscv64', 'call shipment\nli a7, 93\necall');
        console.log('Passed portrait editor and shipment.bad on AArch64 and RV64');
    } finally {
        await browser.close();
    }
}
main().catch(error => { console.error(error); process.exitCode = 1; });
