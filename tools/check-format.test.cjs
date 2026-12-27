'use strict';

const test = require('node:test');
const assert = require('node:assert/strict');
const { checkSource, codeLength } = require('./check-format.cjs');

function messages(relativePath, text) {
    return checkSource(relativePath, text).map((issue) => issue.message);
}

test('accepts clean Briev source', () => {
    const text = [
        'defn identity(value: Int) -> Int {',
        '    term value;',
        '};',
        ''
    ].join('\n');
    assert.deepEqual(messages('src/example.bv', text), []);
});

test('reports line endings, trailing whitespace, tabs and blank-line runs', () => {
    const text = 'defn x() -> Int {\r\n\tterm 1;  \n\n\n};\n';
    const found = messages('src/example.bv', text);
    assert.ok(found.includes('use LF line endings'));
    assert.ok(found.includes('remove trailing whitespace'));
    assert.ok(found.includes('use spaces instead of tabs'));
    assert.ok(found.includes('collapse consecutive blank lines'));
});

test('requires exactly one final newline', () => {
    assert.ok(messages('src/a.bv', 'defn x() -> Int { term 0; };').includes('file must end with exactly one newline'));
    assert.ok(messages('src/a.bv', 'defn x() -> Int { term 0; };\n\n').includes('file must end with exactly one newline'));
});

test('ignores string contents and line comments when measuring width', () => {
    const longString = 'x'.repeat(200);
    const text = [
        `defn prompt() -> String { term "${longString}"; };`,
        '// a deliberately long comment that exceeds the code-column budget without being code',
        ''
    ].join('\n');
    assert.deepEqual(messages('src/example.bv', text), []);
});

test('flags overlong code without long strings', () => {
    const terms = Array.from({ length: 30 }, () => 'value').join(' + ');
    const text = `defn sum(value: Int) -> Int { term ${terms}; };\n`;
    assert.ok(codeLength(text.trimEnd()) > 120);
    assert.ok(messages('src/example.bv', text).includes('keep code within 120 columns'));
});

test('exempts dense view and style markup but checks surrounding code', () => {
    const dense = `<button ${'data-value="x" '.repeat(20)}>View</button>`;
    const text = [
        `<view>`,
        dense,
        `</view>`,
        `<style>`,
        '.selector{color:red;' + 'padding:0;'.repeat(20) + '}',
        `</style>`,
        ''
    ].join('\n');
    assert.deepEqual(messages('examples/demo.rbv', text), []);

    const longCode = `let value: Int = ${Array.from({ length: 30 }, () => '1').join(' + ')};\n`;
    assert.ok(messages('index.rbv', longCode).includes('keep code within 120 columns'));
});

test('accepts the shared Academy map and an imported stylesheet in the composition root', () => {
    const source = 'import "styles/assemblock.css";\n<view>\n<div b-each:stage="academy_stage_rows"></div>\n</view>\n';
    assert.deepEqual(messages('index.rbv', source), []);
});

test('rejects duplicated maps, inline code and legacy progress bindings in the composition root', () => {
    const row = '<div b-each:stage="academy_stage_rows"></div>';
    const source = [
        'import "./manual.mjs";',
        'let academyBest1: Int = 0;',
        '<view>', row, row, '<script src="./manual.js"></script>', '</view>',
        '<style>.row { color: red; }</style>', ''
    ].join('\n');
    const found = messages('index.rbv', source);
    assert.ok(found.includes('declare exactly one Academy stage map'));
    assert.ok(found.includes('keep application behavior in Briev source'));
    assert.ok(found.includes('store Academy progress in keyed stage rows'));
    assert.ok(found.includes('import the application stylesheet instead of using inline style blocks'));
    assert.ok(messages('index.rbv', 'import "./manual.mjs";\n').includes('keep application behavior in Briev source'));
    assert.ok(messages('index.rbv', '<view>\n</view>\n').includes('declare exactly one Academy stage map'));
});

test('ignore only the generated compiler tree under target', (t) => {
    const fs = require('node:fs');
    const path = require('node:path');
    const os = require('node:os');
    const root = fs.mkdtempSync(path.join(os.tmpdir(), 'assemblock-format-'));
    t.after(() => fs.rmSync(root, {recursive: true, force: true}));
    for (const dir of ['target/briev', 'src/target/briev', 'target/other']) {
        fs.mkdirSync(path.join(root, dir), {recursive: true});
        fs.writeFileSync(path.join(root, dir, 'sample.bv'), 'x;  \n');
    }
    const result = require('./check-format.cjs').checkRepository(root);
    assert.deepEqual(result.issues.map(issue => issue.file), ['src/target/briev/sample.bv', 'target/other/sample.bv']);
});
