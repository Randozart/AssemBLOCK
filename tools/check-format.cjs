#!/usr/bin/env node
'use strict';

const fs = require('node:fs');
const path = require('node:path');

const ROOT = path.resolve(__dirname, '..');
const SKIPPED_DIRECTORIES = new Set(['.git', 'build', 'node_modules']);
const BRIEV_EXTENSIONS = new Set(['.bv', '.rbv']);
const CHECKED_EXTENSIONS = new Set(['.bv', '.rbv', '.cjs']);
const MAX_CODE_COLUMNS = 120;

// Measure source code without counting the contents of double-quoted strings or
// trailing line comments. This keeps long human-readable prompts legal while
// still catching sprawling expressions and struct literals.
function codeLength(line) {
    let count = 0;
    let inString = false;
    let escaped = false;
    for (let i = 0; i < line.length; i += 1) {
        const ch = line[i];
        if (inString) {
            if (escaped) {
                escaped = false;
            } else if (ch === '\\') {
                escaped = true;
            } else if (ch === '"') {
                inString = false;
                count += 2;
            }
            continue;
        }
        if (ch === '"') {
            inString = true;
            continue;
        }
        if (ch === '/' && line[i + 1] === '/') {
            break;
        }
        count += 1;
    }
    return count;
}

// These checks protect the composition root's source shape. Browser behavior
// still belongs to the build and smoke suites.
function checkUiStructure(text) {
    const source = text.replace(/<!--[^]*?-->/g, '').replace(/^\s*\/\/[^\n]*/gm, '');
    const issues = [];
    if (/<style\b/i.test(source)) {
        issues.push('import the application stylesheet instead of using inline style blocks');
    }
    if (/<script\b/i.test(source) || /^\s*import\b[^;]*["'][^"'\n]+\.(?:[cm]?js)["']/m.test(source)) {
        issues.push('keep application behavior in Briev source');
    }
    if (/^\s*let\s+academy(?:Best|Mastered|Stars)\d+\b/m.test(source)) {
        issues.push('store Academy progress in keyed stage rows');
    }
    const maps = source.match(/\bb-each:[\w-]+\s*=\s*(?:"academy_stage_rows"|'academy_stage_rows')/g) || [];
    if (maps.length !== 1) {
        issues.push('declare exactly one Academy stage map');
    }
    return issues.map((message) => ({ line: 0, message }));
}

function checkSource(relativePath, text) {
    const extension = path.extname(relativePath);
    const isBriev = BRIEV_EXTENSIONS.has(extension);
    const issues = [];

    if (text.includes('\r')) {
        issues.push({ line: 1, message: 'use LF line endings' });
    }
    if (!text.endsWith('\n') || text.endsWith('\n\n')) {
        issues.push({ line: 0, message: 'file must end with exactly one newline' });
    }

    const body = text.endsWith('\n') ? text.slice(0, -1) : text;
    const lines = body.split('\n');
    let previousBlank = false;
    let insideMarkupBlock = false;

    for (let i = 0; i < lines.length; i += 1) {
        const line = lines[i];
        const lineNumber = i + 1;
        const trimmed = line.trim();
        const blank = trimmed.length === 0;

        if (/[ \t]+$/.test(line)) {
            issues.push({ line: lineNumber, message: 'remove trailing whitespace' });
        }
        if (line.includes('\t')) {
            issues.push({ line: lineNumber, message: 'use spaces instead of tabs' });
        }
        if (blank && previousBlank) {
            issues.push({ line: lineNumber, message: 'collapse consecutive blank lines' });
        }
        previousBlank = blank;

        if (!isBriev) {
            continue;
        }
        if (extension === '.rbv' && (trimmed === '<view>' || trimmed === '<style>')) {
            insideMarkupBlock = true;
        }
        if (!insideMarkupBlock && codeLength(line) > MAX_CODE_COLUMNS) {
            issues.push({
                line: lineNumber,
                message: `keep code within ${MAX_CODE_COLUMNS} columns`
            });
        }
        if (insideMarkupBlock && (trimmed === '</view>' || trimmed === '</style>')) {
            insideMarkupBlock = false;
        }
    }

    if (relativePath === 'index.rbv') {
        issues.push(...checkUiStructure(text));
    }
    return issues;
}

function collectFiles(root) {
    const files = [];
    function visit(directory) {
        const entries = fs.readdirSync(directory, { withFileTypes: true })
            .sort((left, right) => left.name.localeCompare(right.name));
        for (const entry of entries) {
            if (entry.isDirectory()) {
                if (path.join(directory, entry.name) === path.join(root, "target", "briev")) {
                    continue;
                }
                if (!SKIPPED_DIRECTORIES.has(entry.name)) {
                    visit(path.join(directory, entry.name));
                }
                continue;
            }
            if (CHECKED_EXTENSIONS.has(path.extname(entry.name))) {
                files.push(path.join(directory, entry.name));
            }
        }
    }
    visit(root);
    return files;
}

function checkRepository(root = ROOT) {
    const files = collectFiles(root);
    const issues = [];
    for (const file of files) {
        const relativePath = path.relative(root, file).split(path.sep).join('/');
        const found = checkSource(relativePath, fs.readFileSync(file, 'utf8'));
        for (const issue of found) {
            issues.push({ file: relativePath, ...issue });
        }
    }
    return { files, issues };
}

if (require.main === module) {
    const { files, issues } = checkRepository();
    if (issues.length > 0) {
        for (const issue of issues) {
            const location = issue.line > 0 ? `${issue.file}:${issue.line}` : issue.file;
            console.error(`${location}: ${issue.message}`);
        }
        process.exitCode = 1;
    } else {
        console.log(`Formatting check passed (${files.length} files).`);
    }
}

module.exports = { checkRepository, checkSource, codeLength };
