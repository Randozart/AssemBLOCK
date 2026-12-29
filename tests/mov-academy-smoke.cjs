const assert = require('node:assert/strict');
const { chromium } = require('playwright');
const { resolve } = require('node:path');
const { pathToFileURL } = require('node:url');

const url = process.env.ASSEMBLOCK_ACADEMY_URL || pathToFileURL(resolve('build/index.html')).href;

async function visible(locator) {
    await locator.waitFor({ state: 'visible', timeout: 8000 });
}

async function add(page, destination, source, number) {
    await page.locator('#movAdd').click();
    await page.locator('#movDestination').selectOption(String(destination));
    if (await page.locator('#movSource').isVisible()) {
        await page.locator('#movSource').selectOption(String(source));
    }
    if (source < 0) await page.locator('#movNumber').fill(String(number));
    await page.locator('#movPlace').click();
    await page.locator('#movEditor').waitFor({ state: 'hidden' });
}

async function chooseTool(page, operation) {
    const choices = page.getByRole('group', {name:'Instruction'});
    const button = choices.getByRole('button', {name:operation, exact:true});
    if (!await button.isVisible()) await page.locator('#academyToolQuery').fill(operation.toLowerCase());
    await button.click();
}

async function addSum(page, dst, left, right, operation) {
    await page.locator('#movAdd').click();
    if (operation) await chooseTool(page, operation);
    await page.locator('#movDestination').selectOption(String(dst));
    await page.locator('#academyAddLeft').selectOption(String(left));
    await page.locator('#academyAddRight').selectOption(String(right));
    await page.locator('#movPlace').click();
    await page.locator('#movEditor').waitFor({ state: 'hidden' });
}

async function accumulation(page) {
    await selectPuzzle(page, '13. Rewire the registers');
    for (const [dst, src] of [[4, 0], [0, 3], [3, 2], [2, 4], [4, 1]]) {
        await add(page, dst, src);
    }
    await page.locator('#movRun').click();
    assert.match(await page.locator('#movNext').textContent(), /Accumulation/);
    await page.locator('#movNext').click();
    await visible(page.getByRole('heading', { name: 'Join two queues' }));
    await page.locator('#academyDiscoverAdd').click();
    await page.locator('#academyDemoLeft').fill('9');
    await page.locator('#academyTryAdd').click();
    assert.equal(await page.locator('#academyAddDemo output').textContent(), '13');
    await page.locator('#academyBackFromAdd').click();
    await addSum(page, 0, 0, 1);
    await page.locator('#movRun').click();
    assert.match(await page.locator('#movFeedback').textContent(), /R0 needed 12.+left 19/);
    await page.locator('#movStep').click();
    assert.match(await page.locator('#movFeedback').textContent(), /Read R0 \(12\) and R1 \(7\). Wrote 19 to R0/);
    assert.equal(await page.locator('.movRegister.movRead').count(), 2);
    await page.locator('.movBlockName').click();
    await page.locator('#movDestination').selectOption('2');
    await page.locator('#movPlace').click();
    await page.locator('#movRun').click();
    assert.match(await page.locator('#movFeedback').textContent(), /Solved/);
    await page.locator('#movNext').click();
    await page.locator('#movAdd').click();
    await page.getByRole('group', {name:'Instruction'}).getByRole('button', {name:'MOV',exact:true}).click();
    await page.locator('#movDestination').selectOption('1');
    await page.locator('#movNumber').fill('3');
    await page.locator('#movPlace').click();
    await addSum(page, 0, 0, 1);
    await page.reload();
    await visible(page.locator('#addStages .movHere'));
    assert.match(await page.locator('#academyContinue').innerText(), /Continue/);
    await page.locator('#academyContinue').click();
    await visible(page.getByRole('heading', { name: 'Add three to the count' }));
    assert.deepEqual(await page.locator('.movBlockName').allTextContents(), ['MOV R1, 3', 'ADD R0, R0, R1']);
    await page.locator('#movRun').click();
    assert.match(await page.locator('#movFeedback').textContent(), /Solved/);
    await page.locator('#movPuzzleMenu').click();
    assert.match(await page.locator('[aria-controls="addStages"]').textContent(), /2\/9/);
    await page.locator('[aria-controls="movStages"]').click();
    await page.locator('#movPuzzles').getByRole('button', {name:'12. Reverse four values'}).click();
    assert.equal(await page.locator('.movBlockName').count(), 6);
}

async function takingThingsAway(page) {
    await page.locator('#movPuzzleMenu').click();
    await page.locator('[aria-controls="addStages"]').click();
    await page.locator('#addStages button').last().click();
    for (const [dst, left, right] of [[1, 0, 0], [2, 1, 0], [1, 2, 2], [1, 1, 1], [1, 1, 2]]) {
        await addSum(page, dst, left, right);
    }
    await page.locator('#movRun').click();
    assert.match(await page.locator('#movNext').textContent(), /Taking things away/);
    await page.locator('#movNext').click();
    await page.locator('#academyDiscoverSub').click();
    await page.locator('#academyDemoRight').fill('7');
    await page.locator('#academyTryAdd').click();
    assert.equal(await page.locator('#academyAddDemo output').textContent(), '-1');
    await page.locator('#academyBackFromAdd').click();
    await addSum(page, 2, 0, 1);
    await page.locator('#movRun').click();
    assert.match(await page.locator('#movFeedback').textContent(), /Solved/);
    await page.locator('#movNext').click();
    await page.locator('#movStep').click();
    assert.match(await page.locator('#movFeedback').textContent(), /Subtracted R0 .*from R1 .*Wrote -5/);
    await page.locator('.movBlockName').click();
    await page.locator('#academyAddLeft').selectOption('0');
    await page.locator('#academyAddRight').selectOption('1');
    await page.locator('#movPlace').click();
    await page.locator('#movRun').click();
    await page.locator('#movNext').click();
    await page.locator('#movRun').click();
    assert.match(await page.locator('#movFeedback').textContent(), /R2 needed -1/);
    await addSum(page, 2, 0, 1);
    await page.locator('#movRun').click();
    await page.locator('#movNext').click();
    await page.locator('#academyDiscoverNeg').click();
    await page.locator('#academyDemoLeft').fill('-7');
    await page.locator('#academyTryAdd').click();
    assert.equal(await page.locator('#academyAddDemo output').textContent(), '7');
    await page.locator('#academyBackFromAdd').click();
    await page.locator('#movAdd').click();
    assert(await page.locator('#academyAddRight').isHidden());
    await page.locator('#movDestination').selectOption('1');
    await page.locator('#movPlace').click();
    await page.reload();
    await visible(page.locator('#subStages .movHere'));
    assert.match(await page.locator('[aria-controls="subStages"]').textContent(), /3\/7/);
    await page.locator('#academyContinue').click();
    assert.equal(await page.locator('.movBlockName').textContent(), 'NEG R1, R0');
    await page.locator('#movRun').click();
    assert.match(await page.locator('#movFeedback').textContent(), /Solved/);
}

async function repetitionWithoutLoops(page) {
    await page.locator('#movPuzzleMenu').click();
    await page.locator('#subStages button').last().click();
    await addSum(page, 0, 0, 1, 'ADD');
    await addSum(page, 1, 0, 1, 'SUB');
    await addSum(page, 0, 0, 1, 'SUB');
    await page.locator('#movRun').click();
    assert.match(await page.locator('#movNext').textContent(), /Repetition without loops/);
    await page.locator('#movNext').click();
    await page.locator('#movRun').click();
    assert.match(await page.locator('#movFeedback').textContent(), /Solved in 3 blocks/);
    await page.locator('#academyDiscoverMul').click();
    await page.locator('#academyDemoLeft').fill('6');
    await page.locator('#academyDemoRight').fill('0');
    await page.locator('#academyTryAdd').click();
    assert.equal(await page.locator('#academyAddDemo output').textContent(), '0');
    await page.locator('#academyBackFromAdd').click();
    for (let removed = 0; removed < 3; removed += 1) {
        await page.getByRole('button', {name:'Delete block'}).first().click();
    }
    await addSum(page, 2, 0, 1);
    await page.locator('#movRun').click();
    assert.match(await page.locator('#movFeedback').textContent(), /Solved in 1 block/);
    await page.locator('#movPuzzleMenu').click();
    assert.equal(await page.locator('#mulStages .movMarks').first().textContent(), '★★★');
    await page.locator('#mulStages button').last().click();
    await addSum(page, 4, 0, 1);
    await addSum(page, 4, 4, 2);
    await addSum(page, 4, 4, 3, 'SUB');
    await page.reload();
    await visible(page.locator('#mulStages .movHere'));
    await page.locator('#academyContinue').click();
    assert.deepEqual(await page.locator('.movBlockName').allTextContents(), [
        'MUL R4, R0, R1', 'MUL R4, R4, R2', 'SUB R4, R4, R3',
    ]);
    await page.locator('#movRun').click();
    assert.match(await page.locator('#movFeedback').textContent(), /Chapter complete/);
    assert.deepEqual(await page.locator('.movMachine output').allTextContents(), ['6', '5', '4', '3', '117']);
}

async function sharingAndLeftovers(page) {
    await page.locator('#movNext').click();
    await visible(page.getByRole('heading', { name: 'Fill the cars' }));
    await page.locator('#academyDiscoverDiv').click();
    await page.locator('#academyTryAdd').click();
    assert.equal(await page.locator('#academyAddDemo output').textContent(), '5');
    await page.locator('#academyDemoRight').fill('0');
    await page.locator('#academyTryAdd').click();
    assert.match(await page.locator('#academyAddDemo [role="alert"]').textContent(), /cannot be zero/);
    await page.locator('#academyBackFromAdd').click();
    await page.locator('#movAdd').click();
    await page.getByRole('group', {name:'Instruction'}).getByRole('button', {name:'MOV',exact:true}).click();
    await page.locator('#movDestination').selectOption('1');
    await page.locator('#movPlace').click();
    await addSum(page, 2, 0, 1);
    await page.locator('#movRun').click();
    assert.match(await page.locator('#movFeedback').textContent(), /Block 2 .*divisor in R1 is zero/);
    await page.locator('#movStep').click();
    await page.locator('#movStep').click();
    assert.match(await page.locator('#movFeedback').textContent(), /divisor in R1 is zero/);
    assert.deepEqual(await page.locator('.movMachine output').allTextContents(), ['23', '0', '3']);
    await page.getByRole('button', {name:'Delete block'}).first().click();
    await page.locator('#movRun').click();
    assert.match(await page.locator('#movFeedback').textContent(), /Solved/);
    await selectPuzzle(page, '3. Count the riders left waiting');
    await addSum(page, 2, 0, 1);
    await addSum(page, 2, 2, 1, 'MUL');
    await addSum(page, 2, 0, 2, 'SUB');
    await page.locator('#movRun').click();
    await page.locator('#movNext').click();
    await page.locator('#academyDiscoverMod').click();
    await page.locator('#academyTryAdd').click();
    assert.equal(await page.locator('#academyAddDemo output').textContent(), '3');
    await page.locator('#academyBackFromAdd').click();
    await addSum(page, 2, 0, 1);
    await page.locator('#movRun').click();
    assert.match(await page.locator('#movFeedback').textContent(), /Solved/);
    await selectPuzzle(page, '8. Seat everyone');
    await page.setViewportSize({ width: 320, height: 760 });
    await page.locator('#movAdd').click();
    await page.getByRole('group', {name:'Instruction'}).getByRole('button', {name:'MOV',exact:true}).click();
    await page.locator('#movDestination').selectOption('3');
    await page.locator('#movNumber').fill('1');
    await page.locator('#movPlace').click();
    await addSum(page, 3, 1, 3, 'SUB');
    await addSum(page, 2, 0, 3, 'ADD');
    await addSum(page, 2, 2, 1);
    assert(await page.evaluate(() => document.documentElement.scrollWidth <= innerWidth));
    await page.reload();
    await visible(page.locator('#divStages .movHere'));
    await page.locator('#academyContinue').click();
    assert.equal(await page.locator('.movBlockName').count(), 4);
    await page.locator('#movRun').click();
    assert.match(await page.locator('#movFeedback').textContent(), /Volume I complete/);
    assert.deepEqual(await page.locator('.movMachine output').allTextContents(), ['23', '4', '6', '3']);
    await page.locator('#movPuzzleMenu').click();
    assert.equal(await page.locator('#divStages .movMarks').last().textContent(), '★★★');
}

async function binaryMachine(page) {
    await page.locator('#academyContinue').click();
    await page.locator('#movRun').click();
    await page.locator('#movNext').click();
    const bits = page.locator('#academyBits');
    const switches = bits.locator('button.bitCell');
    const value = bits.locator('#bitValue');
    const pattern = async () => (await bits.locator('.bitDigit').allTextContents()).join('');
    assert.deepEqual(await bits.locator('.bitWeight').allTextContents(), ['128','64','32','16','8','4','2','1']);
    assert.equal(await page.locator('.movMachine output').count(), 0);
    assert(await page.locator('#movAdd').isHidden());
    for (const width of [320, 360, 1280]) {
        await page.setViewportSize({width, height: 760});
        const boxes = await switches.evaluateAll(nodes => nodes.map(n => n.getBoundingClientRect()));
        assert.equal(boxes.length, 8);
        assert(boxes.every(box => box.width >= 28 && box.height >= 44 && box.y === boxes[0].y));
        assert(await page.evaluate(() => document.documentElement.scrollWidth <= innerWidth));
    }
    await page.setViewportSize({width: 320, height: 760});
    await switches.nth(7).tap();
    await page.locator('#movRun').click();
    assert.match(await page.locator('#movFeedback').textContent(), /switches make 1/);
    await page.locator('#movUndo').click();
    assert.equal(await value.textContent(), '0');
    await switches.nth(4).tap();
    assert.equal(await switches.nth(4).getAttribute('aria-pressed'), 'true');
    await page.reload();
    await visible(page.locator('#bitsStages .movHere'));
    await page.locator('#academyContinue').click();
    assert.equal(await pattern(), '00001000');
    for (const [columns, target] of [[[],8], [[4,5,7],13], [[1,5,6],70], [[0],128]]) {
        for (const column of columns) await switches.nth(column).tap();
        assert.equal(await value.textContent(), String(target));
        if (target === 13) assert.equal(await bits.locator('.bitSum').textContent(), '8 + 4 + 1 = 13');
        await page.locator('#movRun').click();
        await page.locator('#movNext').click();
    }
    assert.equal(await switches.count(), 0);
    assert.equal(await pattern(), '01111111');
    const toggle = bits.locator('[aria-controls="byteDetail"]');
    await toggle.tap();
    assert(await bits.locator('.bitStrip').isHidden());
    assert.equal(await value.textContent(), '127');
    await toggle.tap();
    await visible(bits.locator('.bitStrip'));
    await addSum(page, 0, 0, 1, 'ADD');
    await page.locator('#movStep').click();
    assert.equal(await pattern(), '10000000');
    await page.locator('#movReset').click();
    assert.equal(await value.textContent(), '127');
    await page.locator('#movRun').click();
    await page.locator('#movNext').click();
    await addSum(page, 0, 0, 0, 'ADD');
    await page.locator('#movRun').click();
    assert.equal(await pattern(), '00011010');
    await page.locator('#movNext').click();
    for (const literal of [3, 56]) {
        await page.locator('#movAdd').click();
        await page.getByRole('group', {name:'Instruction'}).getByRole('button', {name:'MOV',exact:true}).click();
        await page.locator('#movDestination').selectOption('1');
        await page.locator('#movNumber').fill(String(literal));
        await page.locator('#movPlace').click();
        if (literal === 56) await addSum(page, 0, 0, 1, 'ADD');
        await page.locator('#movRun').click();
        if (literal === 3) await page.locator('#movNext').click();
    }
    assert.equal(await pattern(), '01100001');
    assert.match(await page.locator('#movNext').textContent(), /The switchboard/);
    await page.locator('#movPuzzleMenu').click();
    assert.match(await page.locator('[aria-controls="processorVolume"]').textContent(), /8\/42 solved/);
    await page.locator('[aria-controls="bitsStages"]').click();
    await page.locator('[aria-controls="bitsStages"]').click();
    await visible(page.locator('#bitsStages .movHere'));
    await page.locator('[aria-controls="processorVolume"]').click();
    await page.locator('[aria-controls="registerVolume"]').click();
    await page.locator('[aria-controls="movStages"]').click();
    await page.locator('#movStages button').first().click();
    assert(await bits.isHidden());
    assert.equal(await page.locator('.movMachine output').count(), 1);
}

async function switchboard(page) {
    await page.setViewportSize({width: 320, height: 760});
    await page.locator('#movPuzzleMenu').click();
    await page.locator('[aria-controls="processorVolume"]').click();
    await page.locator('[aria-controls="switchStages"]').click();
    await page.locator('#switchStages button').first().click();
    const status = page.locator('#movFeedback');
    const next = page.locator('#movNext');
    const choices = page.getByRole('group', {name:'Instruction'});
    await page.locator('#movAdd').click();
    assert(await choices.getByRole('button', {name:'AND', exact:true}).isVisible());
    assert(await choices.getByRole('button', {name:'OR', exact:true}).isHidden());
    assert(await choices.getByRole('button', {name:'NOT', exact:true}).isHidden());
    await page.getByRole('button', {name:'Cancel', exact:true}).click();
    assert.equal(await page.locator('.academyRegisterBits').first().textContent(), '00011010');
    await addSum(page, 0, 0, 1, 'AND');
    await page.locator('#movStep').click();
    assert.match(await status.textContent(), /00101101 AND 00011010 → 00001000 in R0/);
    await page.locator('#movRun').click();
    await next.click();
    await addSum(page, 2, 0, 1, 'AND');
    await page.locator('#movRun').click();
    await next.click();
    await addSum(page, 0, 0, 1, 'OR');
    await page.locator('#movStep').click();
    assert.match(await status.textContent(), /00101101 OR 00011010 → 00111111 in R0/);
    await page.locator('#movRun').click();
    await next.click();
    await addSum(page, 0, 0, 1, 'OR');
    await addSum(page, 0, 0, 2, 'OR');
    await page.locator('#movRun').click();
    await next.click();
    await addNot(page, 1, 0);
    await page.locator('#movStep').click();
    assert.match(await status.textContent(), /NOT 00101101 → 11010010 in R1/);
    assert.equal(await page.locator('.movMachine output[aria-label="R1"]').textContent(), '-46');
    await page.locator('#movRun').click();
    await next.click();
    await addNot(page, 1, 1);
    await addSum(page, 0, 0, 1, 'AND');
    await page.locator('#movRun').click();
    await next.click();
    await addNot(page, 1, 1);
    await addSum(page, 0, 0, 1, 'AND');
    await addSum(page, 0, 0, 2, 'OR');
    await page.reload();
    await visible(page.locator('#switchStages .movHere'));
    await page.locator('#academyContinue').click();
    assert.equal(await page.locator('.movBlockName').count(), 3);
    await page.locator('#movRun').click();
    assert.match(await status.textContent(), /Chapter complete/);
    assert.equal(await page.locator('#bitValue').textContent(), '109');
    assert.match(await next.textContent(), /The reversible switch/);
    for (const width of [320, 360, 1280]) {
        await page.setViewportSize({width, height: 760});
        assert(await page.evaluate(() => document.documentElement.scrollWidth <= innerWidth));
    }
    await page.locator('#movPuzzleMenu').click();
    assert.match(await page.locator('[aria-controls="processorVolume"]').textContent(), /15\/42 solved/);
}

async function xorAndShifts(page) {
    await page.setViewportSize({width: 320, height: 760});
    await page.locator('#academyContinue').click();
    await page.locator('#movRun').click();
    const next = page.locator('#movNext');
    const status = page.locator('#movFeedback');
    const run = page.locator('#movRun');
    const step = page.locator('#movStep');
    const value = page.locator('#bitValue');
    await next.click();
    await addSum(page, 0, 0, 1, 'XOR');
    await step.click();
    assert.equal(await page.locator('.pairStrip .changedBit').count(), 1);
    assert.equal(await page.locator('.pairStrip .lostBit').count(), 0);
    assert.match(await status.textContent(), /00101101 XOR 00001000 → 00100101 in R0/);
    await run.click();
    await next.click();
    await page.getByRole('button', {name:'Delete block', exact:true}).click();
    await run.click();
    assert.match(await status.textContent(), /visit the flipped lineup/);
    await addSum(page, 0, 0, 1, 'XOR');
    await addSum(page, 0, 0, 1, 'XOR');
    await step.click();
    assert.equal(await value.textContent(), '55');
    await step.click();
    assert.equal(await value.textContent(), '45');
    await run.click();
    await next.click();
    await addSum(page, 2, 0, 1, 'XOR');
    await run.click();
    await next.click();
    await addSum(page, 2, 0, 1, 'XOR');
    await addSum(page, 0, 0, 2, 'XOR');
    await run.click();
    assert.match(await next.textContent(), /Sliding numbers/);
    await next.click();
    for (const [operation, feedback] of [
        ['SHL', /00000101 → 00001010/],
        ['SHL', /Shift left by 1/],
        ['SHL', /extends beyond the low byte/],
        ['SHR', /Discarded bits: 1/],
        ['SHR', /0x80000000 → 0x40000000/],
    ]) {
        await addSum(page, 0, 0, 1, operation);
        await step.click();
        assert.match(await status.textContent(), feedback);
        const strip = page.locator('.pairStrip');
        assert.equal(await strip.locator('div').count(), 32);
        assert.equal(await strip.locator('.lostBit').count(), 1);
        assert.equal(await strip.locator('.fillBit').count(), 1);
        const first = operation === 'SHL' ? 'first' : 'last';
        assert.equal(await strip.locator('div')[first]().locator('.lostBit').count(), 1);
        await strip.evaluate(el => Promise.all(el.getAnimations({subtree:true}).map(a => a.finished)));
        assert(await strip.evaluate(el => el.scrollWidth <= el.clientWidth + 1));
        await run.click();
        await next.click();
    }
    await page.locator('#movAdd').click();
    const instruction = page.getByRole('group', {name:'Instruction'});
    assert.deepEqual(await instruction.locator('button:visible').allTextContents(), ['MOV','ADD','SHL']);
    await page.getByRole('button', {name:'Cancel', exact:true}).click();
    await addSum(page, 2, 0, 1, 'SHL');
    await addSum(page, 0, 2, 1, 'SHL');
    await addSum(page, 0, 0, 1, 'SHL');
    await addSum(page, 0, 0, 2, 'ADD');
    await run.click();
    await next.click();
    await page.locator('#movAdd').click();
    await instruction.getByRole('button', {name:'MOV', exact:true}).click();
    await page.locator('#movDestination').selectOption('2');
    await page.locator('#movNumber').fill('4');
    await page.locator('#movPlace').click();
    await addSum(page, 0, 0, 2, 'SHL');
    await addSum(page, 0, 0, 1, 'OR');
    await page.reload();
    await visible(page.locator('#shiftStages .movHere'));
    await page.locator('#academyContinue').click();
    assert.equal(await page.locator('.movBlockName').count(), 3);
    await run.click();
    assert.match(await status.textContent(), /Both four-bit fields/);
    assert.equal(await value.textContent(), '165');
    assert.match(await next.textContent(), /Negative space/);
    for (const width of [320, 360, 1280]) {
        await page.setViewportSize({width, height: 760});
        assert(await page.evaluate(() => document.documentElement.scrollWidth <= innerWidth));
    }
    await page.locator('#movPuzzleMenu').click();
    assert.match(await page.locator('[aria-controls="processorVolume"]').textContent(), /26\/42 solved/);
}

async function signedAndContainers(page) {
    await page.setViewportSize({width: 320, height: 760});
    await page.locator('#academyContinue').click();
    const next = page.locator('#movNext');
    const status = page.locator('#movFeedback');
    const run = page.locator('#movRun');
    const step = page.locator('#movStep');
    await run.click();
    await next.click();
    assert.match(await page.locator('#academyBitCaption').textContent(), /unsigned 255 · signed -1/);
    await addAcademyLiteral(page, 2, 256);
    await addSum(page, 1, 0, 2, 'SUB');
    await run.click();
    await next.click();
    await step.click();
    assert.match(await status.textContent(), /Carry: no. Signed overflow: yes/);
    await run.click();
    await next.click();
    await step.click();
    assert.match(await status.textContent(), /Carry: yes. Signed overflow: no/);
    assert.equal(await page.locator('#bitValue').textContent(), '256');
    await run.click();
    await next.click();
    await addSum(page, 2, 0, 1, 'SHR');
    await addSum(page, 3, 0, 1, 'SAR');
    await step.click();
    await step.click();
    assert.match(await status.textContent(), /Copies the sign bit/);
    assert.equal(await page.locator('.movMachine output[aria-label="R3"]').textContent(), '-3');
    await run.click();
    await next.click();
    await addAcademyLiteral(page, 2, 31);
    await addSum(page, 3, 0, 2, 'SHR');
    await addSum(page, 0, 0, 3, 'ADD');
    await addSum(page, 0, 0, 1, 'SAR');
    await run.click();
    assert.match(await status.textContent(), /halved toward zero/);
    await next.click();
    for (const operations of [
        [['ZEXTB', 1, 0]], [['SEXTB', 1, 0]], [['ZEXTB', 1, 0], ['SEXTB', 2, 0]],
        [['ZEXTH', 1, 0]], [['SEXTH', 1, 0]],
    ]) {
        for (const [operation, destination, source] of operations) {
            await addAcademyUnary(page, destination, source, operation);
        }
        await run.click();
        await next.click();
    }
    await addSum(page, 1, 0, 2, 'SHR');
    await addAcademyUnary(page, 1, 1, 'SEXTB');
    await run.click();
    await next.click();
    await addAcademyUnary(page, 1, 0, 'ZEXTB');
    await addSum(page, 4, 0, 3, 'SHR');
    await addAcademyUnary(page, 2, 4, 'SEXTH');
    await page.reload();
    await visible(page.locator('#containerStages .movHere'));
    await page.locator('#academyContinue').click();
    assert.equal(await page.locator('.movBlockName').count(), 3);
    await run.click();
    assert.match(await status.textContent(), /Both controller fields/);
    assert.equal(await page.locator('.movMachine output[aria-label="R1"]').textContent(), '255');
    assert.match(await next.textContent(), /Beyond the register/);
    for (const width of [320, 360, 1280]) {
        await page.setViewportSize({width, height: 760});
        assert(await page.evaluate(() => document.documentElement.scrollWidth <= innerWidth));
    }
    await page.locator('#movPuzzleMenu').click();
    assert.match(await page.locator('[aria-controls="processorVolume"]').textContent(), /38\/42 solved/);
}

async function beyondTheRegister(page) {
    await page.setViewportSize({width: 320, height: 760});
    await page.locator('#academyContinue').click();
    const run = page.locator('#movRun');
    const next = page.locator('#movNext');
    const status = page.locator('#movFeedback');
    await run.click();
    await next.click();
    await page.locator('#movStep').click();
    assert.match(await status.textContent(), /high 0x00000001 · low 0x00000000/);
    const product = page.locator('.productPair');
    assert.match(await product.locator('.selectedHalf').textContent(), /Low 32.*00000000.*MUL → R2/);
    await addSum(page, 3, 0, 1, 'MULHIU');
    assert(await product.isHidden());
    await run.click();
    assert.match(await status.textContent(), /Solved/);
    await next.click();
    await addSum(page, 2, 0, 1, 'MULHI');
    await addSum(page, 3, 0, 1, 'MULHIU');
    await page.locator('#movStep').click();
    assert.match(await product.locator('.selectedHalf').textContent(), /High 32.*FFFFFFFF.*MULHI → R2/);
    const lens = page.locator('#wordLens');
    await page.locator('.movRegister').filter({has: page.locator('output[aria-label="R2"]')}).tap();
    assert.match(await lens.textContent(), /R2 · 0xFFFFFFFF/);
    assert.match(await lens.textContent(), /Signed -1 · Unsigned 4294967295/);
    await page.locator('.inspectR0').tap();
    assert.match(await lens.textContent(), /R0 · 0xFFFFFFFF/);
    await page.locator('.inspectR0').tap();
    assert(await lens.isHidden());
    assert.match(await status.textContent(), /Signed product · high 0xFFFFFFFF · low 0xFFFFFFFE/);
    await page.locator('#movStep').click();
    assert.match(await status.textContent(), /Unsigned product · high 0x00000001 · low 0xFFFFFFFE/);
    await run.click();
    await next.click();
    await addSum(page, 2, 0, 1, 'MULHIU');
    await run.click();
    assert.match(await next.textContent(), /Graduation/);
    await next.click();
    const caption = page.locator('#academyBitCaption');
    assert.match(await caption.textContent(), /Power off · Mode 5 · Word 0x0000B65E/);
    assert.equal(await page.locator('.panelBits .modeBit').count(), 3);
    assert.equal(await page.locator('.panelBits .powerBit').count(), 1);
    await addSum(page, 0, 0, 2, 'XOR');
    await addSum(page, 0, 0, 2, 'XOR');
    await page.emulateMedia({reducedMotion:'reduce'});
    await page.locator('#movStep').click();
    assert.equal(await page.locator('.panelBits .damaged').count(), 1);
    assert.match(await page.locator('.panelWarning').textContent(), /0x00000004/);
    assert.equal(await page.locator('.changedBit').evaluate(el => getComputedStyle(el).animationName), 'none');
    await page.locator('#movStep').click();
    assert.equal(await page.locator('.panelBits .damaged').count(), 0);
    assert(await page.locator('.panelWarning').isHidden());
    await page.emulateMedia({reducedMotion:'no-preference'});
    await page.locator('#movUndo').click();
    await page.locator('#movUndo').click();
    await addAcademyLiteral(page, 3, 112);
    await addAcademyUnary(page, 3, 3, 'NOT');
    await addSum(page, 0, 0, 3, 'AND');
    await addSum(page, 4, 1, 2, 'SHL');
    await addAcademyLiteral(page, 3, 1);
    await addSum(page, 3, 3, 4, 'OR');
    await addSum(page, 0, 0, 3, 'OR');
    await page.reload();
    await visible(page.locator('#highProductStages .movHere'));
    await page.locator('#academyContinue').click();
    assert.equal(await page.locator('.movBlockName').count(), 7);
    await run.click();
    assert.match(await status.textContent(), /Volume II complete/);
    assert.match(await caption.textContent(), /Power on · Mode 3 · Word 0x0000B63F/);
    assert.match(await next.textContent(), /Volume III/);
    assert(await page.evaluate(() => document.documentElement.scrollWidth <= innerWidth));
    await page.locator('#movPuzzleMenu').click();
    assert.match(await page.locator('[aria-controls="processorVolume"]').textContent(), /42\/42 solved/);
}

async function addNop(page) {
    await page.locator('#movAdd').click();
    const group = page.getByRole('group', {name:'Instruction'});
    assert.deepEqual(await group.locator('button:visible').allTextContents(), ['NOP','MOV','ADD','SUB']);
    const query = page.locator('#academyToolQuery');
    await query.fill('mUL');
    assert.deepEqual(await group.locator('button:visible').allTextContents(), ['MUL','MULHIU','MULHI']);
    await query.fill('');
    await page.locator('#academyToolGroup').selectOption('3');
    assert.equal(await query.inputValue(), '');
    assert.deepEqual(await group.locator('button:visible').allTextContents(), ['AND','OR','NOT','XOR']);
    await page.locator('#academyToolGroup').selectOption('0');
    await query.fill('jlt');
    assert.equal(await group.locator('button:visible').count(), 0);
    await query.fill('nop');
    await group.getByRole('button', {name:'NOP'}).click();
    assert(await page.locator('#movDestination').isHidden());
    await page.locator('#movPlace').click();
}

async function nextInstruction(page) {
    const pc = page.locator('#flowPC strong');
    const blocks = page.locator('.movBlockName');
    const step = page.locator('#movStep');
    const run = page.locator('#movRun');
    const next = page.locator('#movNext');
    const prompt = page.locator('#flowPrompt');
    await page.locator('[aria-controls="flowVolume"]').click();
    await page.locator('[aria-controls="flowStages"]').click();
    await page.locator('#flowStages button').first().click();
    assert.equal(await pc.textContent(), '0');
    assert.equal(await blocks.first().textContent(), 'NOP');
    assert(await run.isHidden());
    assert(await page.locator('#movAdd').isHidden());
    const values = page.locator('.movMachine output');
    assert.deepEqual(await values.allTextContents(), ['4','1']);
    await step.click();
    assert.equal(await pc.textContent(), '1');
    assert.equal(await page.locator('.movCurrent .pcGutter').textContent(), '1');
    assert.deepEqual(await values.allTextContents(), ['4','1']);
    assert.equal(await page.locator('.movMachine .movWritten').count(), 0);
    assert(await step.isHidden());
    await blocks.nth(1).click();
    assert.match(await prompt.textContent(), /Try again/);
    assert.equal(await pc.textContent(), '1');
    await blocks.nth(2).click();
    await step.click();
    await step.click();
    assert.equal(await pc.textContent(), 'END');
    assert.deepEqual(await values.allTextContents(), ['6','6']);
    await next.click();
    assert(await step.isHidden());
    await blocks.nth(3).click();
    await step.click();
    await page.locator('#movReset').click();
    assert(await step.isHidden());
    await blocks.nth(3).click();
    for (let i=0; i<5; i++) await step.click();
    assert.deepEqual(await values.allTextContents(), ['8','4']);
    await next.click();
    await run.click();
    assert.match(await page.locator('#movFeedback').textContent(), /before step 3/);
    await addNop(page);
    await run.click();
    assert.match(await page.locator('#movFeedback').textContent(), /Step 2 needs a NOP/);
    await page.getByRole('button',{name:'Move block up'}).last().click();
    await page.reload();
    await visible(page.locator('#flowStages .movHere'));
    await page.locator('#academyContinue').click();
    assert.equal(await blocks.nth(1).textContent(), 'NOP');
    for (const width of [320,390,1280]) {
        await page.setViewportSize({width,height:780});
        assert(await page.evaluate(() => document.documentElement.scrollWidth <= innerWidth));
    }
    await page.setViewportSize({width:320,height:780});
    await run.click();
    await next.click();
    await addSum(page,0,0,1,'ADD');
    await addNop(page);
    await addSum(page,1,0,1,'SUB');
    await addSum(page,0,0,1,'SUB');
    await run.click();
    assert.match(await page.locator('#movFeedback').textContent(), /Chapter complete/);
    assert.deepEqual(await values.allTextContents(), ['1','4']);
    assert.match(await next.textContent(), /Going elsewhere/);
    await page.locator('#movPuzzleMenu').click();
    assert.match(await page.locator('[aria-controls="flowVolume"]').textContent(), /4\/20 solved/);
}

async function placeRoute(page, kind, slot) {
    await page.locator('#movAdd').click();
    await page.locator(kind === 'JMP' ? '.jumpChoice' : '.labelChoice').click();
    await page.locator('#routeSlot').selectOption(slot);
    assert(await page.locator('#movDestination').isHidden());
    await page.locator('#movPlace').click();
}

async function placeComparison(page, operation, slot) {
    await page.locator('#movAdd').click();
    await page.locator('.academyOperationChoices').getByText(operation, {exact: true}).click();
    await page.locator('#academyAddLeft').selectOption('0');
    await page.locator('#academyAddRight').selectOption('1');
    await page.locator('#routeSlot').selectOption(slot);
    await page.locator('#movPlace').click();
    await page.locator('#movEditor').waitFor({state: 'hidden'});
}

async function goingElsewhere(page) {
    const next = page.locator('#movNext');
    const run = page.locator('#movRun');
    const step = page.locator('#movStep');
    const blocks = page.locator('.movBlockName');
    const pc = page.locator('#flowPC strong');
    const status = page.locator('#movFeedback');
    const fault = page.locator('.routeFault');
    const flow = page.locator('[aria-controls="flowVolume"]');
    if (await page.locator('#flowVolume').isHidden()) await flow.click();
    await page.locator('[aria-controls="jumpStages"]').click();
    await page.locator('#jumpStages button').first().click();
    assert.deepEqual(await blocks.allTextContents(), ['JMP finish','MOV R0, 0','finish:','MOV R1, R0']);
    assert.equal(await page.locator('.labelBlock .pcGutter').textContent(), '');
    assert.equal(await page.locator('.bypassBlock').count(), 1);
    assert.equal(await page.locator('.landingBlock').count(), 1);
    for (const width of [320,390,1280]) {
        await page.setViewportSize({width,height:780});
        assert(await page.evaluate(() => document.documentElement.scrollWidth <= innerWidth));
        const shape = selector => page.locator(selector).evaluate(el => {
            const css = getComputedStyle(el);
            return [css.backgroundColor,css.borderLeftStyle,getComputedStyle(el,'::before').content];
        });
        const jump = await shape('.jumpBlock');
        const label = await shape('.labelBlock');
        assert.notEqual(jump[0],label[0]);
        assert.notEqual(jump[1],label[1]);
        assert.notEqual(jump[2],'none');
    }
    await page.setViewportSize({width:320,height:780});
    await blocks.nth(2).click();
    assert(await step.isHidden());
    await blocks.nth(3).click();
    await step.click();
    assert.equal(await pc.textContent(),'2');
    assert.match(await status.textContent(), /PC 0 → 2/);
    assert.equal(await page.locator('.movCurrent .movBlockName').textContent(),'MOV R1, R0');
    assert.equal(await page.locator('.movMachine .movWritten').count(),0);
    await step.click();
    assert.equal(await pc.textContent(),'END');
    assert.deepEqual(await page.locator('.movMachine output').allTextContents(),['4','4']);
    await next.click();
    await run.click();
    assert.match(await status.textContent(),/cross MOV R0/);
    await blocks.first().click();
    assert.equal(await page.locator('#routeSlot').inputValue(),'1');
    await page.locator('#routeSlot').selectOption('0');
    await page.locator('#movPlace').click();
    await run.click();
    await next.click();
    assert.match(await fault.textContent(),/missing label finish/);
    assert(await step.isHidden());
    assert(await page.locator('.movExport').isHidden());
    await placeRoute(page,'Label','0');
    assert.match(await fault.textContent(),/above an instruction/);
    await page.getByRole('button',{name:'Move block up'}).last().click();
    await page.reload();
    await visible(page.locator('#jumpStages .movHere'));
    await page.locator('#academyContinue').click();
    assert(await fault.isHidden());
    await step.click();
    assert.equal(await pc.textContent(),'2');
    await run.click();
    await next.click();
    await placeRoute(page,'JMP','1');
    await addAcademyLiteral(page,1,0);
    await addAcademyLiteral(page,0,0);
    await placeRoute(page,'Label','1');
    await addSum(page,0,0,1,'ADD');
    assert.equal(await page.locator('.bypassBlock').count(),2);
    assert(await page.evaluate(() => document.documentElement.scrollWidth <= innerWidth));
    await run.click();
    assert.match(await status.textContent(),/Chapter complete/);
    assert.deepEqual(await page.locator('.movMachine output').allTextContents(),['5','1']);
    assert.match(await page.locator('#academyResult').textContent(), /3\/3 ★ · 5 blocks · 2 steps max/);
    assert.match(await next.textContent(), /Equal or different/);
    await page.locator('#movPuzzleMenu').click();
    assert.match(await page.locator('[aria-controls="jumpStages"]').textContent(), /4\/4 solved/);
}

async function equalOrDifferent(page) {
    const next = page.locator('#movNext');
    const run = page.locator('#movRun');
    const step = page.locator('#movStep');
    const blocks = page.locator('.movBlockName');
    const status = page.locator('#movFeedback');
    const pc = page.locator('#flowPC strong');
    const pair = page.locator('#otherPair');
    const values = () => page.locator('.movMachine output').allTextContents();
    if (await page.locator('#flowVolume').isHidden()) await page.locator('[aria-controls="flowVolume"]').click();
    await page.locator('[aria-controls="equalityStages"]').click();
    await page.locator('#equalityStages button').first().click();
    assert.equal(await blocks.first().textContent(), 'JEQ R0, R1, finish');
    await blocks.nth(1).click();
    assert(await step.isHidden());
    await blocks.last().click();
    await step.click();
    assert.equal(await pc.textContent(), '2');
    assert.match(await status.textContent(), /4 = 4.*jump to finish/);
    assert.deepEqual(await values(), ['4','4']);
    await step.click();
    assert.deepEqual(await values(), ['4','1']);
    assert(await next.isHidden());
    await blocks.nth(1).click();
    await step.click();
    assert.match(await status.textContent(), /fall through/);
    assert.equal(await pc.textContent(), '1');
    await step.click();
    await step.click();
    await next.click();
    await run.click();
    assert.match(await status.textContent(), /R0 needed 0/);
    await blocks.first().click();
    assert(await page.locator('#movDestination').isHidden());
    assert.equal(await page.inputValue('#academyAddRight'), '1');
    await page.locator('.academyOperationChoices').getByText('JNE',{exact:true}).click();
    await page.locator('#movPlace').click();
    await pair.click();
    await step.click();
    assert.match(await status.textContent(), /4 ≠ 1.*jump/);
    await run.click();
    await next.click();
    await run.click();
    assert.match(await status.textContent(), /R0 needed 2.*left 1/);
    await blocks.nth(2).click();
    await page.locator('.jumpChoice').click();
    await page.locator('#routeSlot').selectOption('0');
    await page.locator('#movPlace').click();
    await page.reload();
    await visible(page.locator('#equalityStages .movHere'));
    await page.locator('#academyContinue').click();
    assert.equal(await blocks.nth(2).textContent(), 'JMP finish');
    await run.click();
    await next.click();
    await page.locator('#movAdd').click();
    await page.locator('.academyOperationChoices').getByText('JEQ',{exact:true}).click();
    await page.locator('#academyAddRight').selectOption('1');
    await page.locator('#routeSlot').selectOption('1');
    await page.locator('#movPlace').click();
    assert.match(await page.locator('.routeFault').textContent(), /missing label relay/);
    await addSum(page,0,0,1,'SUB');
    await placeRoute(page,'JMP','0');
    await placeRoute(page,'Label','1');
    await addSum(page,0,0,0,'ADD');
    await placeRoute(page,'Label','0');
    await page.locator('#movAdd').click();
    await page.getByRole('button',{name:'NOP',exact:true}).click();
    await page.locator('#movPlace').click();
    for (const width of [320,390,1280]) {
        await page.setViewportSize({width,height:780});
        assert(await page.evaluate(() => document.documentElement.scrollWidth <= innerWidth));
    }
    await run.click();
    assert.match(await status.textContent(), /Chapter complete/);
    assert.deepEqual(await values(), ['8','4']);
    await visible(next);
    assert.match(await next.textContent(), /Greater and smaller/);
    await page.locator('#movPuzzleMenu').click();
    assert.match(await page.locator('[aria-controls="equalityStages"]').textContent(), /4\/4 solved/);
}

async function greaterAndSmaller(page) {
    const next = page.locator('#movNext');
    const run = page.locator('#movRun');
    const step = page.locator('#movStep');
    const blocks = page.locator('.movBlockName');
    const status = page.locator('#movFeedback');
    const pc = page.locator('#flowPC strong');
    const pair = page.locator('#otherPair');
    const values = () => page.locator('.movMachine output').allTextContents();
    const order = page.locator('[aria-controls="orderingStages"]');
    if (await page.locator('#flowVolume').isHidden()) await page.locator('[aria-controls="flowVolume"]').click();
    await order.click();
    await page.locator('#orderingStages button').first().click();
    assert.equal(await blocks.first().textContent(), 'JLT R0, R1, finish');
    await blocks.nth(1).click();
    assert(await step.isHidden());
    await blocks.last().click();
    await step.click();
    assert.equal(await pc.textContent(), '2');
    assert.match(await status.textContent(), /Signed -4 < 1.*jump to finish/);
    assert.deepEqual(await values(), ['-4','1']);
    await step.click();
    assert.deepEqual(await values(), ['4','-1']);
    assert(await next.isHidden());
    await blocks.nth(1).click();
    await step.click();
    assert.match(await status.textContent(), /Signed 4 > -1.*fall through/);
    assert.equal(await pc.textContent(), '1');
    await step.click();
    await step.click();
    await next.click();

    assert.equal(await blocks.first().textContent(), 'JLT R0, R1, finish');
    await run.click();
    assert.match(await status.textContent(), /R0 needed -4.*left 0/);
    await blocks.first().click();
    await page.locator('.academyOperationChoices').getByText('JLE', {exact: true}).click();
    await page.locator('#movPlace').click();
    await run.click();
    assert.match(await status.textContent(), /JLE kept the equal pair/);
    await next.click();

    await pair.click();
    assert.deepEqual(await values(), ['4','-1']);
    await run.click();
    assert.match(await status.textContent(), /R1 needed -4.*left 0/);
    await blocks.first().click();
    await page.locator('.academyOperationChoices').getByText('JGT', {exact: true}).click();
    await page.locator('#movPlace').click();
    await run.click();
    assert.match(await status.textContent(), /JGT cleared R1 only/);
    await next.click();

    assert.equal((await values()).length, 3);
    await placeComparison(page, 'JGE', '2');
    await addAcademyLiteral(page, 2, 1);
    await placeRoute(page, 'JMP', '0');
    await placeRoute(page, 'Label', '2');
    await placeComparison(page, 'JGT', '1');
    await addAcademyLiteral(page, 2, 0);
    await placeRoute(page, 'JMP', '0');
    await placeRoute(page, 'Label', '1');
    await addAcademyLiteral(page, 2, 2);
    await placeRoute(page, 'Label', '0');
    await page.locator('#movAdd').click();
    await page.getByRole('button', {name: 'NOP', exact: true}).click();
    await page.locator('#movPlace').click();
    assert.equal(await blocks.count(), 11);
    assert(await page.locator('.routeFault').isHidden());
    await page.reload();
    await visible(page.locator('#orderingStages .movHere'));
    await page.locator('#academyContinue').click();
    assert.equal(await blocks.count(), 11);
    for (const width of [320, 390, 1280]) {
        await page.setViewportSize({width, height: 780});
        assert(await page.evaluate(() => document.documentElement.scrollWidth <= innerWidth));
    }
    await run.click();
    assert.match(await status.textContent(), /Chapter complete/);
    assert.deepEqual(await values(), ['-4','1','1']);
    await visible(next);
    assert.match(await next.textContent(), /Unsigned territory/);
    await page.locator('#movPuzzleMenu').click();
    assert.match(await page.locator('[aria-controls="orderingStages"]').textContent(), /4\/4 solved/);
    assert.match(await page.locator('[aria-controls="flowVolume"]').textContent(), /16\/20 solved/);
}

async function unsignedTerritory(page) {
    const next = page.locator('#movNext');
    const run = page.locator('#movRun');
    const step = page.locator('#movStep');
    const blocks = page.locator('.movBlockName');
    const status = page.locator('#movFeedback');
    const pc = page.locator('#flowPC strong');
    const pair = page.locator('#otherPair');
    const values = () => page.locator('.movMachine output').allTextContents();
    const unsigned = page.locator('[aria-controls="unsignedStages"]');
    if (await page.locator('#flowVolume').isHidden()) await page.locator('[aria-controls="flowVolume"]').click();
    await unsigned.click();
    await page.locator('#unsignedStages button').first().click();
    assert.equal(await blocks.first().textContent(), 'JLO R0, R1, finish');
    assert.deepEqual(await page.locator('.academyRegisterBits').allTextContents(), ['11111100','00000001']);
    await page.locator('#movAdd').click();
    await page.locator('#academyToolQuery').fill('jLt');
    assert.deepEqual(await page.locator('.academyOperationChoices button').allTextContents(), ['JLT']);
    await page.getByRole('button', {name:'Cancel',exact:true}).click();
    await blocks.last().click();
    assert(await step.isHidden());
    await blocks.nth(1).click();
    await step.click();
    assert.equal(await pc.textContent(), '1');
    assert.match(await status.textContent(), /Unsigned 4294967292 > 1.*fall through/);
    assert.deepEqual(await values(), ['-4','1']);
    await step.click();
    assert.equal(await pc.textContent(), '2');
    assert.deepEqual(await values(), ['0','1']);
    await step.click();
    assert.deepEqual(await values(), ['4','-1']);
    assert(await next.isHidden());
    await blocks.last().click();
    await step.click();
    assert.match(await status.textContent(), /Unsigned 4 < 4294967295.*jump to finish/);
    assert.equal(await pc.textContent(), '2');
    await step.click();
    await next.click();

    assert.equal(await blocks.first().textContent(), 'JLO R0, R1, finish');
    assert.deepEqual(await page.locator('.academyRegisterBits').allTextContents(), ['11111100','00000001']);
    await page.locator('#movAdd').click();
    await page.locator('#academyToolQuery').fill('jLt');
    assert.deepEqual(await page.locator('.academyOperationChoices button').allTextContents(), ['JLT']);
    await page.getByRole('button', {name:'Cancel',exact:true}).click();
    await run.click();
    assert.match(await status.textContent(), /R0 needed -4.*left 0/);
    await blocks.first().click();
    await page.locator('.academyOperationChoices').getByText('JLS', {exact: true}).click();
    await page.locator('#movPlace').click();
    await run.click();
    assert.match(await status.textContent(), /JLS kept the equal pair/);
    await next.click();

    await pair.click();
    assert.deepEqual(await values(), ['4','-1']);
    await run.click();
    assert.match(await status.textContent(), /R1 needed -4.*left 0/);
    await blocks.first().click();
    await page.locator('.academyOperationChoices').getByText('JHI', {exact: true}).click();
    await page.locator('#movPlace').click();
    await run.click();
    assert.match(await status.textContent(), /JHI cleared R1 only/);
    await next.click();

    assert.equal((await values()).length, 3);
    await placeComparison(page, 'JHS', '2');
    await addAcademyLiteral(page, 2, 1);
    await placeRoute(page, 'JMP', '0');
    await placeRoute(page, 'Label', '2');
    await placeComparison(page, 'JHI', '1');
    await addAcademyLiteral(page, 2, 0);
    await placeRoute(page, 'JMP', '0');
    await placeRoute(page, 'Label', '1');
    await addAcademyLiteral(page, 2, 2);
    await placeRoute(page, 'Label', '0');
    await page.locator('#movAdd').click();
    await page.getByRole('button', {name: 'NOP', exact: true}).click();
    await page.locator('#movPlace').click();
    assert.equal(await blocks.count(), 11);
    assert(await page.locator('.routeFault').isHidden());
    await page.reload();
    await visible(page.locator('#unsignedStages .movHere'));
    await page.locator('#academyContinue').click();
    assert.equal(await blocks.count(), 11);
    for (const width of [320, 390, 1280]) {
        await page.setViewportSize({width, height: 780});
        assert(await page.evaluate(() => document.documentElement.scrollWidth <= innerWidth));
    }
    await run.click();
    assert.match(await status.textContent(), /Chapter complete/);
    assert.deepEqual(await values(), ['-4','1','2']);
    assert(await next.isHidden());
    await page.locator('#movPuzzleMenu').click();
    assert.match(await page.locator('[aria-controls="unsignedStages"]').textContent(), /4\/4 solved/);
    assert.match(await page.locator('[aria-controls="flowVolume"]').textContent(), /20\/20 solved/);
}

async function addAcademyLiteral(page, destination, literal) {
    await page.locator('#movAdd').click();
    await page.getByRole('group', {name:'Instruction'}).getByRole('button', {name:'MOV', exact:true}).click();
    await page.locator('#movDestination').selectOption(String(destination));
    await page.locator('#movNumber').fill(String(literal));
    await page.locator('#movPlace').click();
}

async function addNot(page, destination, source) {
    await addAcademyUnary(page, destination, source, 'NOT');
}

async function addAcademyUnary(page, destination, source, operation) {
    await page.locator('#movAdd').click();
    await chooseTool(page, operation);
    await page.locator('#movDestination').selectOption(String(destination));
    await page.locator('#academyAddLeft').selectOption(String(source));
    assert(await page.locator('#academyAddRight').isHidden());
    await page.locator('#movPlace').click();
    await page.locator('#movEditor').waitFor({ state: 'hidden' });
}

async function selectPuzzle(page, title) {
    await page.locator('#movPuzzleMenu').click();
    await page.locator('#movPuzzles').getByRole('button', { name: title }).click();
}

async function courseMap(page) {
    await visible(page.locator('#academyContinue'));
    assert.match(await page.locator('#academyContinue').textContent(), /Start/);
    assert.equal(await page.locator('.mapVolume').count(), 7);
    assert.equal(await page.locator('#movStages button').count(), 13);
    assert.equal(await page.locator('#addStages button').count(), 9);
    assert.equal(await page.locator('#subStages button').count(), 7);
    assert.equal(await page.locator('#mulStages button').count(), 7);
    assert.equal(await page.locator('#divStages button').count(), 8);
    assert.equal(await page.locator('.mapLater button').count(), 0);
    const volume = page.locator('[aria-controls="registerVolume"]');
    await volume.click();
    assert(await page.locator('#movStages').isHidden());
    await page.locator('.mapVolume summary').last().click();
    await visible(page.getByText('B · Graphics and GPU programming'));
    await volume.click();
    await page.locator('[aria-controls="movStages"]').click();
    await page.locator('[aria-controls="addStages"]').click();
    for (const width of [320, 390, 1280]) {
        await page.setViewportSize({ width, height: 800 });
        assert(await page.evaluate(() => document.documentElement.scrollWidth <= innerWidth));
    }
    await page.setViewportSize({ width: 360, height: 760 });
    await page.locator('#addStages button').first().click();
    await visible(page.locator('#academyDiscoverAdd'));
    await page.locator('#movPuzzleMenu').click();
    await visible(page.locator('#addStages .movHere'));
    await page.locator('[aria-controls="movStages"]').click();
    await page.locator('#movStages button').first().click();
}

async function coldStart(page) {
    await page.addInitScript(() => {
        const instantiate = WebAssembly.instantiate.bind(WebAssembly);
        WebAssembly.instantiate = async (...args) => {
            await new Promise(resolve => { window.resumeAssemblock = resolve; });
            return instantiate(...args);
        };
    });
    await page.goto(url, {waitUntil: 'domcontentloaded'});
    await page.waitForFunction(() => typeof window.resumeAssemblock === 'function');
    await visible(page.locator('#startup'));
    assert(await page.locator('main').isHidden());
    assert(await page.locator('#movAcademy').isHidden());
    const background = await page.locator('body').evaluate(el => getComputedStyle(el).backgroundColor);
    await page.evaluate(() => window.resumeAssemblock());
    await visible(page.locator('#academyContinue'));
    assert(await page.locator('#startup').isHidden());
    assert(await page.locator('main').isHidden());
    assert.equal(await page.locator('body').evaluate(el => getComputedStyle(el).backgroundColor), background);
}

async function sharedBlueprint(page) {
    await page.locator('#academyContinue').click();
    await visible(page.locator('.movBoard'));
    const styles = async (target, properties) => page.locator(target).evaluate(
        (el, names) => names.map(name => getComputedStyle(el)[name]), properties
    );
    const face = ['backgroundColor', 'color'];
    const field = ['backgroundColor', 'backgroundImage', 'borderTopColor'];
    const academySurface = await styles('#movAcademy', face);
    const academyCanvas = await styles('.movBoard', field);
    const academyRun = await styles('#movRun', face);
    await page.locator('#movDiscover').click();
    await page.locator('#movDemoClose').click();
    await add(page, 0, -1, 6);
    await page.mouse.move(0, 0);
    await page.locator('#movAdd').evaluate(el => Promise.all(el.getAnimations().map(animation => animation.finished)));
    const academyAdd = await styles('#movAdd', face);
    await page.locator('#movWorkbench').click();
    await visible(page.locator('main.studio.theme-blueprint'));
    assert.equal(await page.locator('#workbenchTheme').inputValue(), '1');
    assert.deepEqual(await styles('main.studio', face), academySurface);
    assert.deepEqual(await styles('#drop', field), academyCanvas);
    assert.deepEqual(await styles('#run', face), academyRun);
    assert.deepEqual(await styles('#pickEmptyBlock', face), academyAdd);
    for (const width of [320, 390, 1280]) {
        await page.setViewportSize({width, height: 800});
        assert(await page.evaluate(() => document.documentElement.scrollWidth <= innerWidth));
        assert(await page.locator('#run').isVisible());
    }

    // Honor an explicit selection of the former default after reload.
    await page.locator('#workbenchTheme').selectOption('0');
    await page.reload();
    await page.locator('#movWorkbench').click();
    await visible(page.locator('main.studio:not(.theme-blueprint, .theme-digital)'));
    assert.equal(await page.locator('#workbenchTheme').inputValue(), '0');
}

async function learnedReplay(page) {
    await page.goto(url);
    await visible(page.locator('#academyContinue'));
    // A profile from before the toolbox update may never have opened the NEG demo.
    await page.evaluate(() => {
        localStorage.setItem('assemblock:academy:mov:v1:0:current', '28');
        localStorage.setItem('assemblock:academy:mov:v1:59:best', 'mov1|1006');
    });
    await page.reload();
    await page.locator('#academyContinue').click();
    for (const dst of [0,1,0]) await addSum(page, dst, 0, 1, 'XOR');
    await page.locator('#movRun').click();
    assert.match(await page.locator('#academyResult').textContent(), /3\/3 ★ · 3 blocks · 3 steps max/);
    await page.reload();
    await page.locator('#academyContinue').click();
    assert.deepEqual(await page.locator('.movBlockName').allTextContents(),
        ['XOR R0, R0, R1', 'XOR R1, R0, R1', 'XOR R0, R0, R1']);
    assert.match(await page.locator('.movStars').textContent(), /3\/3/);
    await page.locator('.movBlockName').first().click();
    assert.equal(await page.locator('#academyToolQuery').inputValue(), '');
    assert.equal(await page.locator('.academyOperationChoices .movHere').textContent(), 'XOR');
    await page.locator('#academyToolQuery').fill('xor');
    await page.locator('#academyToolQuery').press('Enter');
    assert(await page.locator('#movEditor').isVisible());
    for (const width of [320, 390, 1280]) {
        await page.setViewportSize({width, height: 780});
        assert(await page.evaluate(() => document.documentElement.scrollWidth <= innerWidth));
    }
}

async function main() {
    const browser = await chromium.launch();
    try {
        if (!process.env.ASSEMBLOCK_ACADEMY_PROBE) {
            const launch = await browser.newPage({viewport: {width: 360, height: 760}});
            await coldStart(launch);
            await launch.close();
            const theme = await browser.newPage({viewport: {width: 360, height: 760}});
            await theme.goto(url);
            await sharedBlueprint(theme);
            await theme.close();
            const replay = await browser.newPage({viewport: {width: 320, height: 760}});
            replay.setDefaultTimeout(5000);
            await learnedReplay(replay);
            await replay.close();
        }
        const page = await browser.newPage({ viewport: { width: 360, height: 760 }, hasTouch: true });
        page.setDefaultTimeout(5000);
        const errors = [];
        page.on('pageerror', error => errors.push(error.message));
        await page.goto(url);
        await courseMap(page);
        await visible(page.getByRole('heading', { name: 'Write a value' }));
        await page.evaluate(() => localStorage.setItem('assemblock:v1:preferences:academy-assignment', 'guess'));
        await page.reload();
        await page.locator('#academyContinue').click();
        await visible(page.getByRole('heading', { name: 'Write a value' }));
        await page.locator('#movDiscover').click();
        await page.locator('#movDemoInput').fill('13');
        await page.locator('#movDemoStep').click();
        assert.equal(await page.locator('#movDemo output').textContent(), '13');
        await page.locator('#movDemoClose').click();
        await add(page, 0, -1, 6);
        await page.locator('#movStep').click();
        assert.equal(await page.locator('.movMachine output').textContent(), '6');
        await page.locator('#movRun').click();
        assert.match(await page.locator('#movFeedback').textContent(), /Solved/);
        await page.locator('#movNext').click();
        await visible(page.getByRole('heading', { name: 'Keep both values' }));
        await add(page, 1, -1, 8);
        await page.locator('#movPuzzleMenu').click();
        assert.match(await page.locator('[aria-controls="registerVolume"]').textContent(), /1\/44 solved/);
        assert.equal(await page.locator('#movStages .movMarks').first().textContent(), '★★★');
        await page.locator('#academyContinue').click();
        assert.equal(await page.locator('.movBlockName').textContent(), 'MOV R1, 8');
        await page.reload();
        await page.locator('#academyContinue').click();
        await visible(page.getByRole('heading', { name: 'Keep both values' }));
        assert.equal(await page.locator('.movBlockName').textContent(), 'MOV R1, 8');
        await page.locator('#movRun').click();
        assert.match(await page.locator('#movFeedback').textContent(), /Solved/);
        await selectPuzzle(page, '7. Repair the order');
        await page.locator('#movRun').click();
        assert.match(await page.locator('#movFeedback').textContent(), /R1 needed 12.+left 9/);
        await page.getByRole('button', { name: 'Move block up' }).click();
        await page.locator('#movRun').click();
        assert.match(await page.locator('#movFeedback').textContent(), /Solved/);
        await page.locator('#movUndo').click();
        await page.locator('#movRun').click();
        assert.match(await page.locator('#movFeedback').textContent(), /R1 needed 12.+left 9/);
        await selectPuzzle(page, '10. Exchange two values');
        await add(page, 0, 1);
        await add(page, 1, 0);
        await page.locator('#movRun').click();
        assert.match(await page.locator('#movFeedback').textContent(), /R1 needed 12.+left 7/);
        await page.locator('#movStep').click();
        assert.match(await page.locator('#movFeedback').textContent(), /Read R1.+Wrote 7 to R0/);
        await page.locator('.movBlockName').first().click();
        await page.locator('#movSource').selectOption('-1');
        await page.locator('#movNumber').fill('8');
        await page.locator('#movPlace').click();
        assert.equal(await page.locator('.movBlockName').first().textContent(), 'MOV R0, 8');
        await selectPuzzle(page, '12. Reverse four values');
        for (const [dst, src] of [[4, 0], [0, 3], [3, 4], [4, 1], [1, 2], [2, 4]]) {
            await add(page, dst, src);
        }
        await page.locator('#movRun').click();
        assert.match(await page.locator('#movFeedback').textContent(), /Solved/);
        assert.deepEqual(await page.locator('.movMachine output').allTextContents(), ['18', '21', '7', '12', '7']);
        for (const width of [320, 390, 1280]) {
            await page.setViewportSize({ width, height: 800 });
            assert(await page.evaluate(() => document.documentElement.scrollWidth <= innerWidth));
        }
        if (!process.env.ASSEMBLOCK_ACADEMY_PROBE) {
            await page.locator('#movWorkbench').click();
            await visible(page.locator('#dev'));
            await page.locator('#academy').click();
            await visible(page.getByRole('heading', { name: 'Reverse four values' }));
            assert.equal(await page.locator('.movBlockName').count(), 6);
        }
        await accumulation(page);
        await takingThingsAway(page);
        await repetitionWithoutLoops(page);
        await sharingAndLeftovers(page);
        await binaryMachine(page);
        await switchboard(page);
        await xorAndShifts(page);
        await signedAndContainers(page);
        await beyondTheRegister(page);
        await nextInstruction(page);
        await goingElsewhere(page);
        await equalOrDifferent(page);
        await greaterAndSmaller(page);
        await unsignedTerritory(page);
        assert.deepEqual(errors, []);
        console.log('Passed portrait Academy from MOV through Chapter 17, including signed and unsigned three-way classification.');
    } finally {
        await browser.close();
    }
}

main().catch(error => { console.error(error); process.exitCode = 1; });
