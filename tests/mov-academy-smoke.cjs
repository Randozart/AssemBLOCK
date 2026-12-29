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
    await visible(page.locator('#movMastery'));
    await page.locator('#movMastery').click();
    await visible(page.getByRole('heading', {name:'Two turntables'}));
    await page.locator('#movPuzzleMenu').click();
    await page.locator('[aria-controls="movStages"]').click();
    await page.locator('#movStages button').last().click();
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
        if (literal === 3) {
            await page.locator('#movNext').click();
            await addSum(page, 0, 0, 1, 'SUB');
            await page.locator('#movRun').click();
            await page.locator('#movNext').click();
        }
    }
    assert.equal(await pattern(), '01100001');
    assert.match(await page.locator('#movNext').textContent(), /The switchboard/);
    await page.locator('#movPuzzleMenu').click();
    assert.match(await page.locator('[aria-controls="processorVolume"]').textContent(), /9\/54 solved/);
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
    await page.locator('#movStep').click();
    assert.equal(await page.locator('#bitValue').textContent(), '8');
    await page.locator('#movRun').click();
    assert.match(await status.textContent(), /borrowed from 16/);
    await page.getByRole('button', {name:'Delete block', exact:true}).click();
    await addAcademyLiteral(page, 1, 247);
    await addSum(page, 0, 0, 1, 'AND');
    await page.locator('#movRun').click();
    await next.click();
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
    assert.equal(await page.locator('#bitValue').textContent(), '109');
    await next.click();
    await addSum(page, 0, 0, 1, 'OR');
    await addSum(page, 0, 0, 2, 'AND');
    await addNot(page, 4, 3);
    await addSum(page, 0, 0, 4, 'AND');
    await page.locator('#movRun').click();
    assert.match(await status.textContent(), /Chapter complete/);
    assert.equal(await page.locator('#bitValue').textContent(), '0');
    assert.match(await next.textContent(), /The reversible switch/);
    for (const width of [320, 360, 1280]) {
        await page.setViewportSize({width, height: 760});
        assert(await page.evaluate(() => document.documentElement.scrollWidth <= innerWidth));
    }
    await page.locator('#movPuzzleMenu').click();
    assert.match(await page.locator('[aria-controls="processorVolume"]').textContent(), /18\/54 solved/);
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
    await next.click();
    await page.locator('#movAdd').click();
    assert.deepEqual(await page.locator('.academyOperationChoices button:visible').allTextContents(), ['MOV','XOR']);
    await page.getByRole('button', {name:'Cancel', exact:true}).click();
    for (const dst of [0,1,0]) await addSum(page, dst, 0, 1, 'XOR');
    await run.click();
    assert.match(await status.textContent(), /without arithmetic/);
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
    await page.getByRole('button', {name:'Cancel', exact:true}).click();
    await addSum(page, 2, 0, 1, 'SHL');
    await addSum(page, 0, 2, 3, 'SHL');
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
    await next.click();
    await addSum(page, 1, 0, 2, 'SHR');
    await addSum(page, 1, 1, 3, 'AND');
    await run.click();
    assert.match(await next.textContent(), /Negative space/);
    for (const width of [320, 360, 1280]) {
        await page.setViewportSize({width, height: 760});
        assert(await page.evaluate(() => document.documentElement.scrollWidth <= innerWidth));
    }
    await page.locator('#movPuzzleMenu').click();
    assert.match(await page.locator('[aria-controls="processorVolume"]').textContent(), /32\/54 solved/);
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
    assert.equal(await page.locator('.movBlockName').count(), 0);
    await addSum(page, 0, 0, 1, 'ADD');
    await addAcademyLiteral(page, 3, 255);
    await addSum(page, 2, 0, 3, 'AND');
    await step.click();
    assert.match(await status.textContent(), /Carry: no. Signed overflow: yes/);
    await run.click();
    await next.click();
    await addSum(page, 2, 0, 1, 'ADD');
    await addSum(page, 3, 2, 4, 'SHR');
    await step.click();
    assert.match(await status.textContent(), /Carry: yes. Signed overflow: no/);
    assert.equal(await page.locator('output[aria-label="R2"]').textContent(), '256');
    assert.equal(await page.locator('#bitValue').textContent(), '255');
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
    await addAcademyLiteral(page, 4, 24);
    await addSum(page, 2, 0, 4, 'SHL');
    await addSum(page, 2, 2, 4, 'SAR');
    await addSum(page, 2, 2, 1, 'ADD');
    await addAcademyLiteral(page, 4, 1);
    await addSum(page, 3, 2, 4, 'SAR');
    await run.click();
    assert.equal(await page.locator('output[aria-label="R3"]').textContent(), '-3');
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
    await next.click();
    assert.match(await page.locator('#academyBitCaption').textContent(), /0x80FFFF07/);
    await addAcademyUnary(page, 1, 0, 'ZEXTB');
    await addSum(page, 2, 0, 4, 'SHR');
    await addAcademyUnary(page, 2, 2, 'SEXTH');
    await addAcademyLiteral(page, 4, 24);
    await addSum(page, 3, 0, 4, 'SHR');
    await run.click();
    assert.deepEqual(await page.locator('.movMachine output').allTextContents(), ['7','-1','128','24']);
    await next.click();
    await addAcademyUnary(page, 3, 0, 'ZEXTB');
    await addSum(page, 2, 0, 4, 'SHR');
    await addAcademyUnary(page, 2, 2, 'SEXTB');
    await addAcademyLiteral(page, 4, 16);
    await addSum(page, 1, 0, 4, 'SHR');
    await run.click();
    assert.match(await next.textContent(), /Beyond the register/);
    for (const width of [320, 360, 1280]) {
        await page.setViewportSize({width, height: 760});
        assert(await page.evaluate(() => document.documentElement.scrollWidth <= innerWidth));
    }
    await page.locator('#movPuzzleMenu').click();
    assert.match(await page.locator('[aria-controls="processorVolume"]').textContent(), /47\/54 solved/);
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
    await next.click();
    await addSum(page, 3, 0, 1, 'MULHIU');
    await addSum(page, 3, 3, 2, 'ADD');
    await run.click();
    assert.equal(await page.locator('output[aria-label="R3"]').textContent(), '1009');
    await next.click();
    await addSum(page, 2, 0, 1, 'MUL');
    await addSum(page, 2, 2, 3, 'SHR');
    await run.click();
    assert.equal(await page.locator('output[aria-label="R2"]').textContent(), '3');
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
    assert.match(await caption.textContent(), /Power on · Mode 3 · Word 0x0000B63F/);
    assert.match(await next.textContent(), /Graduation/);
    await next.click();
    await page.locator('#otherPair').click();
    assert.equal(await page.locator('#bitValue').textContent(), '0');
    await page.locator('#movReset').click();
    await addSum(page, 3, 0, 2, 'SHR');
    await addAcademyLiteral(page, 4, 7);
    await addSum(page, 3, 3, 4, 'AND');
    await addAcademyLiteral(page, 4, 112);
    await addNot(page, 4, 4);
    await addSum(page, 0, 0, 4, 'AND');
    await addSum(page, 4, 1, 2, 'SHL');
    await addSum(page, 0, 0, 4, 'OR');
    await addAcademyLiteral(page, 4, 1);
    await addSum(page, 0, 0, 4, 'OR');
    await run.click();
    assert.match(await status.textContent(), /Volume II complete/);
    assert.equal(await page.locator('output[aria-label="R3"]').textContent(), '5');
    assert.match(await caption.textContent(), /Power on · Mode 3 · Word 0x0000B63F/);
    assert.match(await next.textContent(), /Volume III/);
    assert(await page.evaluate(() => document.documentElement.scrollWidth <= innerWidth));
    await page.locator('#movPuzzleMenu').click();
    assert.match(await page.locator('[aria-controls="processorVolume"]').textContent(), /54\/54 solved/);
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

async function placeRoute(page, kind, slot) {
    await page.locator('#movAdd').click();
    await page.locator(kind === 'JMP' ? '.jumpChoice' : '.labelChoice').click();
    await page.locator('#routeSlot').selectOption(slot);
    assert(await page.locator('#movDestination').isHidden());
    await page.locator('#movPlace').click();
}

// Each string is a player's block sequence. Exercise the picker for every
// instruction, including operands that were previously limited to R0 and R1.
const flowPrograms = [
    '6>0 MOV10', 'ADD001 MOV10 0>0', 'MOV10 NOP ADD000', '1>0 NOP 0>0 1>0',
    '1>0 1>1 0>0 NOP 0>1', 'ADD001 NOP SUB101 SUB001',
    'JMP0 0>0 L0 MOV10', 'JMP0 0>0 L0 ADD000', 'ADD000 JMP0 0>0 L0 ADD001',
    'JMP1 0>1 0>0 L1 ADD010', 'JMP0 0>0 0>1 NOP NOP L0 ADD001 ADD000',
    'JNE010 1>2 L0 NOP', 'JEQ010 ADD223 L0 NOP', 'JNE010 0>2 L0 NOP',
    'JEQ011 2>0 JMP0 L1 1>0 L0 NOP', 'MOV32 ADD222 JEQ010 ADD223 L0 NOP',
    'JEQ120 DIV201 L0 NOP', 'JEQ010 MOV23 L0 ADD224', 'JNE011 ADD000 JMP0 L1 SUB001 L0 NOP',
    'JLE010 MOV01 L0 NOP', 'MOV20 JGE010 MOV21 L0 NOP', 'JGE010 NEG00 L0 NOP',
    'JLT010 SUB001 L0 NOP', 'JLT010 SUB001 L0 NOP', 'JGE011 MOV01 L1 JLE020 MOV02 L0 NOP',
    'JLE010 MOV20 MOV01 MOV12 L0 NOP',
    'JLE011 MOV30 MOV01 MOV13 L1 JGE020 MOV02 JLE010 MOV01 L0 NOP',
    'JGE012 1>2 JMP0 L2 JGT011 0>2 JMP0 L1 2>2 L0 NOP',
    'JHS010 MOV01 L0 NOP', 'MOV20 JHS010 MOV21 L0 NOP',
    'JHS011 MOV01 L1 JHS020 MOV02 L0 NOP', 'SUB113 JLO010 1>2 L0 NOP',
    'ADD201 JHS200 1>3 L0 NOP', 'JEQ020 ADD001 L0 NOP', 'ADD001 JHS010 MOV02 L0 NOP',
    'MOV20 MOV30 JGE011 MOV21 L1 JHS010 MOV31 L0 NOP'
];

async function placeFlowBlock(page, token, index) {
    if (token === 'NOP' && index === 88) return addNop(page);
    if (token.includes('>')) {
        const [value, dst] = token.split('>');
        return addAcademyLiteral(page, dst, value);
    }
    const [, op, args] = /^([A-Z]+)(\d*)$/.exec(token);
    const [a,b,c] = args;
    if (op === 'MOV') return add(page, a, b);
    if (op === 'L' || op === 'JMP') return placeRoute(page, op, a);
    if (op === 'NEG') return addAcademyUnary(page, a, b, op);
    if (op !== 'NOP' && !op.startsWith('J')) return addSum(page, a, b, c, op);
    await page.locator('#movAdd').click();
    if (op.startsWith('J')) {
        const choice = page.locator('.academyOperationChoices').getByText(op, {exact:true});
        if (!await choice.isVisible()) await page.locator('#academyToolQuery').fill(op);
        await choice.click();
    }
    else await chooseTool(page, op);
    if (op !== 'NOP') {
        await page.locator('#academyAddLeft').selectOption(a);
        await page.locator('#academyAddRight').selectOption(b);
        await page.locator('#routeSlot').selectOption(c);
    }
    await page.locator('#movPlace').click();
}

async function flowExercise(page, index, program) {
    const run = page.locator('#movRun');
    const status = page.locator('#movFeedback');
    const blocks = page.locator('.movBlockName');
    await visible(page.locator('#movAdd'));
    assert.equal(await page.locator('.beatStrip').isVisible(), index < 92);
    if (await blocks.count()) {
        await run.click();
        assert(await page.locator('#movNext').isHidden());
        if (index === 92) assert.equal(await page.locator('.keepBlock:visible').count(), 1);
        while (await blocks.count()) await page.getByLabel('Delete block', {exact:true}).first().click();
    }
    if (index === 86) {
        await addAcademyLiteral(page, 0, 5);
        await run.click();
        assert.match(await status.textContent(), /Step 1 needed R0 = 6/);
        await blocks.first().click();
        await page.locator('#movNumber').fill('6');
        await page.locator('#movPlace').click();
        await add(page, 1, 0);
        await page.locator('#movStep').click();
        assert.equal(await page.locator('#flowPC strong').textContent(), '1');
        assert.equal(await page.locator('.beat.upNext strong').textContent(), '2');
        program = '';
    }
    for (const token of program.split(' ').filter(Boolean)) {
        await placeFlowBlock(page, token, index);
        if (index === 92 && token === 'JMP0') {
            assert(await page.locator('.movExport').isHidden());
            assert(await page.locator('#movStep').isHidden());
        }
    }
    if ([91,96,104,112,113,121].includes(index)) {
        const before = await blocks.allTextContents();
        await page.reload();
        await page.locator('#academyContinue').click();
        assert.deepEqual(await blocks.allTextContents(), before);
    }
    if (index === 97 || index === 114) {
        await page.locator('#movStep').click();
        const first = await page.locator('#flowPC strong').textContent();
        await page.locator('#otherPair').click();
        await page.locator('#movStep').click();
        assert.notEqual(await page.locator('#flowPC strong').textContent(), first);
    }
    if (index === 112) {
        const initial = await page.locator('.movRegister output').allTextContents();
        for (let i = 1; i <= 10; i++) {
            await page.locator('#otherPair').click();
            const values = await page.locator('.movRegister output').allTextContents();
            if (i === 8) assert.notDeepEqual(values, initial);
            if (i === 10) assert.deepEqual(values, initial);
        }
    }
    if (index === 115) assert.match(await page.locator('.unsignedWord').first().textContent(), /4294967295/);
    await run.click();
    assert.match(await page.locator('#academyResult').textContent(), /3\/3 ★/, await status.textContent());
    await visible(page.locator('.movExport'));
    if ([90,96,103,112,118,121].includes(index)) {
        for (const width of [320,390,1280]) {
            await page.setViewportSize({width, height:780});
            assert(await page.evaluate(() => document.documentElement.scrollWidth <= innerWidth));
        }
        await page.setViewportSize({width:360,height:760});
    }
    if (index < 121) await page.locator('#movNext').click();
}

async function buildFlowPrograms(page) {
    await page.locator('[aria-controls="flowVolume"]').click();
    await page.locator('[aria-controls="flowStages"]').click();
    await page.locator('#flowStages button').first().click();
    for (const [offset, program] of flowPrograms.entries()) {
        try {
            await flowExercise(page, 86 + offset, program);
        } catch (error) {
            throw new Error('Flow assignment ' + (86 + offset) + ' (' + program + ')', {cause:error});
        }
    }
    await buildDecisionPrograms(page);
    assert.match(await page.locator('[aria-controls="flowVolume"]').textContent(), /43\/43 solved/);
}

async function buildDecisionPrograms(page) {
    const next = page.locator('#movNext');
    assert.match(await next.textContent(), /Decisions as values/);
    await next.click();
    await exerciseDecisionPrograms(page);
}

async function exerciseDecisionPrograms(page) {
    const next = page.locator('#movNext');
    const status = page.locator('#movFeedback');
    const blocks = page.locator('.movBlockName');
    const run = page.locator('#movRun');
    const programs = [
        'SLT201', 'SLT210', 'SLTU201', 'SLT201 SLTU301', 'SLT302 SLT412 ADD334', 'ADD201 SLTU320',
    ];
    for (const [offset, program] of programs.entries()) {
        assert.match(await page.locator('#movPuzzleMenu').textContent(), new RegExp((offset + 1) + ' / 6'));
        assert.equal(await blocks.count(), 0);
        if (offset === 2) {
            assert.match(await page.locator('.unsignedWord').first().textContent(), /4294967295/);
            await page.locator('.movRegister').first().click();
            assert.match(await page.locator('#wordLens').textContent(), /0xFFFFFFFF/i);
            await addSum(page, 2, 0, 1, 'SLT');
            await run.click();
            assert.match(await status.textContent(), /R2 needed 0.*left 1/);
            await page.getByLabel('Delete block', {exact:true}).click();
        }
        for (const token of program.split(' ')) await placeFlowBlock(page, token, 139 + offset);
        if (offset === 0 || offset === 2) {
            await page.locator('#movStep').click();
            assert.match(await status.textContent(), offset === 0
                ? /Signed -1 < 1 · wrote 1 to R2/
                : /Unsigned 4294967295 > 1 · wrote 0 to R2/);
            assert.equal(await page.locator('#flowPC strong').textContent(), 'END');
        }
        await run.click();
        assert.match(await page.locator('#academyResult').textContent(), /3\/3 ★/, await status.textContent());
        if (offset === 5) {
            const before = await blocks.allTextContents();
            await page.reload();
            await visible(page.locator('#decisionStages .movHere'));
            await page.locator('#academyContinue').click();
            assert.deepEqual(await blocks.allTextContents(), before);
            await run.click();
            assert.match(await status.textContent(), /carry is now a value/);
            assert.match(await next.textContent(), /Comparisons and flags/);
            for (const width of [320,390,1280]) {
                await page.setViewportSize({width, height:780});
                assert(await page.evaluate(() => document.documentElement.scrollWidth <= innerWidth));
            }
        } else await next.click();
    }
    await next.click();
    await exerciseFlags(page);
    assert.match(await page.locator('[aria-controls="decisionStages"]').textContent(), /6\/6 solved/);
}

async function exerciseFlags(page) {
    const zf = page.locator('#academyZeroFlag .flagValue');
    const run = page.locator('#movRun');
    const step = page.locator('#movStep');
    const status = page.locator('#movFeedback');
    const readings = page.locator('.movMachine button.movRegister output');
    await visible(page.getByRole('heading', {name:'Do the readings match?'}));
    assert.equal(await zf.textContent(), '—');
    await run.click();
    assert.match(await status.textContent(), /Compare R0 with R1/);

    await page.locator('#movAdd').click();
    await chooseTool(page, 'CMP');
    assert(await page.locator('#movDestination').isHidden());
    assert(await page.locator('#routeSlot').isHidden());
    await page.locator('#academyAddLeft').selectOption('0');
    await page.locator('#academyAddRight').selectOption('1');
    await page.locator('#movPlace').click();
    assert.equal(await page.locator('.movBlockName').textContent(), 'CMP R0, R1');

    await step.click();
    assert.equal(await zf.textContent(), '1');
    assert.deepEqual(await readings.allTextContents(), ['7','7']);
    assert.equal(await page.locator('#flowPC strong').textContent(), 'END');
    await page.locator('#otherPair').click();
    assert.equal(await zf.textContent(), '—');
    await step.click();
    assert.equal(await zf.textContent(), '0');
    assert.deepEqual(await readings.allTextContents(), ['7','8']);
    await run.click();
    assert.match(await page.locator('#academyResult').textContent(), /3\/3/);
    await visible(page.getByRole('link', {name:'Download x86-64 .bad'}));
    await page.reload();
    await visible(page.locator('#flagStages .movHere'));
    assert.match(await page.locator('[aria-controls="flagStages"]').textContent(), /1\/1 solved/);
    await page.locator('#academyContinue').click();
    assert.equal(await zf.textContent(), '—');
    assert.equal(await page.locator('.movBlockName').textContent(), 'CMP R0, R1');
    for (const width of [320,390,1280]) {
        await page.setViewportSize({width,height:780});
        assert(await page.evaluate(() => document.documentElement.scrollWidth <= innerWidth));
    }
    await page.locator('#movPuzzleMenu').click();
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
        localStorage.removeItem('assemblock:academy:mov:v1:0:current-v2');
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

async function legacyFlowReplay(page) {
    await page.goto(url);
    await visible(page.locator('#academyContinue'));
    await page.evaluate(() => {
        const key = 'assemblock:academy:mov:v1:';
        localStorage.removeItem(key + '0:current-v2');
        localStorage.setItem(key + '0:current', '89');
        localStorage.setItem(key + '89:draft', 'mov1|1002|1003000|1013|1003');
        localStorage.setItem(key + '89:best', 'mov1|1002|1003000|1013|1003');
        localStorage.setItem(key + '86:best', 'mov1|1003000|601|19');
    });
    await page.reload();
    await visible(page.locator('#flowStages .movHere'));
    assert.match(await page.locator('#flowStages .movHere').textContent(), /The passing signal/);
    assert.match(await page.locator('[aria-controls="flowStages"]').textContent(), /1\/6 solved/);
    await page.locator('#academyContinue').click();
    assert.equal(await page.locator('.movBlockName').count(), 4);
    await page.locator('#movRun').click();
    assert.match(await page.locator('#academyResult').textContent(), /3\/3/);
}

async function registerMastery(page) {
    await page.goto(url);
    await visible(page.locator('#academyContinue'));
    await page.evaluate(() => {
        localStorage.setItem('assemblock:academy:mov:v1:0:learned-v2', '121');
    });
    await page.reload();
    await page.locator('[aria-controls="masteryStages"]').click();
    const jobs = page.locator('#masteryStages button');
    assert.equal(await jobs.count(), 5);
    const programs = [
        [[4,0],[0,1],[1,4],[4,2],[2,3],[3,4]],
        [[1,0,0,'ADD'],[1,1,0,'ADD'],[2,1,1,'ADD'],[2,2,1,'ADD']],
        [[0,0,1,'SUB'],[1,1,1,'ADD'],[1,0,1,'ADD']],
        [[4,0,1,'ADD'],[4,4,2,'MUL'],[4,4,3,'SUB']],
        [[4,0,1,'DIV'],[2,0,2,'MUL'],[3,3,2,'SUB'],[0,0,1,'MOD']],
    ];
    for (const [index, program] of programs.entries()) {
        await jobs.nth(index).click();
        if (index === 0) {
            await page.locator('#movDiscover').click();
            await page.locator('#movDemoClose').click();
        }
        await visible(page.locator('#otherPair'));
        assert.equal(await page.locator('.movBlockName').count(), 0);
        await page.locator('#otherPair').click();
        for (const op of program) {
            if (index === 0) await add(page, ...op);
            else await addSum(page, ...op);
        }
        await page.locator('#movRun').click();
        assert.match(await page.locator('#academyResult').textContent(), /3\/3/);
        assert(await page.evaluate(() => document.documentElement.scrollWidth <= innerWidth));
        await page.locator('#movPuzzleMenu').click();
        assert.match(await jobs.nth(index).textContent(), /★★★/);
    }
    await page.reload();
    await visible(page.locator('#masteryStages .movHere'));
    assert.match(await page.locator('[aria-controls="masteryStages"]').textContent(), /5\/5/);
    assert.match(await page.locator('[aria-controls="registerVolume"]').textContent(), /0\/44 solved/);
    await page.locator('#academyContinue').click();
    await page.locator('#movRun').click();
    assert.deepEqual(await page.locator('.movMachine output').allTextContents(), ['2','5','51','9','3']);
    await page.locator('#movNext').click();
    await visible(page.locator('#movPuzzleMenu'));
    assert.match(await page.locator('.movHeading').textContent(), /The binary machine/);
}

async function main() {
    const browser = await chromium.launch();
    try {
        if (!process.env.ASSEMBLOCK_ACADEMY_PROBE) {
            const mastery = await browser.newPage({viewport: {width: 320, height: 760}});
            mastery.setDefaultTimeout(5000);
            await registerMastery(mastery);
            await mastery.close();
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
            const legacy = await browser.newPage({viewport: {width: 320, height: 760}});
            legacy.setDefaultTimeout(5000);
            await legacyFlowReplay(legacy);
            await legacy.close();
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
        await buildFlowPrograms(page);
        assert.deepEqual(errors, []);
        console.log('Passed portrait Academy from MOV through Chapter 19, including all 43 editable flow programs.');
    } finally {
        await browser.close();
    }
}

main().catch(error => { console.error(error); process.exitCode = 1; });
