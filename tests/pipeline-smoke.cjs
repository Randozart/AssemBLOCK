const assert = require('node:assert/strict');
const { chromium } = require('playwright');
const { resolve } = require('node:path');
const { pathToFileURL } = require('node:url');
const { readFileSync } = require('node:fs');

const url = process.env.ASSEMBLOCK_PIPELINE_URL || pathToFileURL(resolve('build/index.html')).href;

async function open(page) {
    await page.goto(url);
    await page.locator('#academyContinue').click();
    await page.locator('#movWorkbench').click();
    await page.locator('#openPipeline').click();
}

async function check(page) {
    await open(page);
    const lab = page.locator('#pipeLab');
    const click = name => lab.getByRole('button', { name, exact: true }).click();
    const source = () => lab.locator('#pipeSource').textContent();
    const rows = lab.locator('.pipeStage');
    assert.equal(await rows.count(), 3);
    assert.match(await lab.locator(".pipeTrack").innerText(), /^Start · 3/);
    assert.match(await rows.last().innerText(), /42/);
    const original = await source();
    await click('↓ Down');
    assert.match(await rows.last().innerText(), /24/);
    await click('↑ Up');
    assert.equal(await source(), original);
    await page.fill('#pipeNumber', '256');
    await click('Update');
    assert.match(await lab.locator('[role=status]').innerText(), /255/);
    assert.equal(await source(), original);
    await page.selectOption('#pipeOperation', '1');
    await page.fill('#pipeNumber', '4');
    await click('+ Insert after');
    assert.match(await source(), /SUB.32 4/);
    await click('Remove');
    assert.equal(await page.inputValue("#pipeNumber"), "8");
    assert.equal(await source(), original);
    await page.fill('#pipeSeed', '7');
    await click('Set start');
    assert.match(await source(), /startValue, 7/);
    await page.setViewportSize({ width: 320, height: 780 });
    await click('Four lanes');
    assert.match(await rows.last().innerText(), /44 · 61 · 78 · 95/);
    assert.match(await rows.last().innerText(), /x86-64 .*RV64/);
    await click('Skip lane 2');
    assert.match(await rows.last().innerText(), /44 · 4 · 78 · 95/);
    assert.doesNotMatch(await rows.last().innerText(), /x86-64/);
    const masked = await source();
    const downloaded = page.waitForEvent('download');
    await lab.getByText('Download .bad').click();
    assert.equal(readFileSync(await (await downloaded).path(), 'utf8'), masked);
    await lab.locator('summary').click();
    assert.ok(await lab.evaluate(node => node.scrollWidth <= node.clientWidth));
    await page.fill('#pipePaste', masked + 'broken');
    await click('Replace from .bad');
    assert.equal(await source(), masked);
    await page.fill('#pipePaste', original);
    await click('Replace from .bad');
    assert.equal(await source(), original);
    await open(page);
    await click('Four lanes');
    assert.equal(await source(), masked);
}

(async () => {
    const browser = await chromium.launch();
    try {
        const page = await browser.newPage();
        const errors = [];
        page.on('pageerror', err => errors.push(err.message));
        await check(page);
        assert.deepEqual(errors, []);
        console.log('Passed pipeline editing, masks, browser persistence and .bad round trips.');
    } finally {
        await browser.close();
    }
})();
