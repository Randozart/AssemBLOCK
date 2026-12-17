// Development-only queue validation. No imports from the application or network.
const assert = require('node:assert/strict');
const {readFileSync, readdirSync} = require('node:fs');
const {join} = require('node:path');
const read = file => readFileSync(join(__dirname, file), 'utf8');
const states = ['queued', 'active', 'review', 'blocked', 'done'];

// Parse all table rows so malformed IDs cannot silently disappear.
function parseQueue(text) {
    const rows = text.split('\n').filter(line => line.startsWith('|')).slice(2);
    assert(rows.length, 'Empty queue');
    return rows.map(line => {
        const cells = line.split('|').slice(1,-1).map(s => s.trim());
        assert.equal(cells.length, 5, line);
        const [id, phase, needs, state, link] = cells;
        assert.match(id, /^[A-Z]+-\d{3}$/);
        assert.match(phase, /^(I|II|III|IV|V|VI|VII|VIII|IX|X|XI)$/);
        assert(states.includes(state), id + ' invalid state');
        const match = link.match(/^\[.+\]\((packages\/[a-z-]+\.md)#([a-z]+-\d{3})\)$/);
        assert(match && match[2] === id.toLowerCase(), id + ' invalid link');
        return {id, phase, deps: needs === '-' ? [] : needs.split(' '), state, path: match[1]};
    });
}

// One heading, one card and one authoritative state per assignment.
function checkCards(rows) {
    const cards = new Map();
    for (const file of readdirSync(join(__dirname,'packages')).filter(f => f.endsWith('.md'))) {
        const path = 'packages/' + file;
        for (const section of read(path).split(/^## /m).slice(1)) {
            const id = section.split('\n')[0];
            assert(!cards.has(id), 'Duplicate card ' + id);
            cards.set(id, {path, section});
        }
    }
    const log = new Map();
    for (const match of read('PROGRESS.md').matchAll(/^## ([A-Z]+-\d{3}) · (\w+) · (.+) · (.+)$/gm)) {
        log.set(match[1], match[2]);
    }
    for (const row of rows) {
        const {id, phase, deps, state, path} = row;
        const card = cards.get(id);
        assert(card && card.path === path, id + ' missing card');
        assert(card.section.includes('· Phase ' + phase + '\n'), id + ' phase mismatch');
        const requires = deps.length ? deps.join(' ') : 'No package prerequisites';
        assert(card.section.includes('**Requires** ' + requires + '\n'), id + ' prerequisites differ');
        for (const label of ['Files','Interface','Deliver','Pass','Reject or recover']) {
            assert(card.section.includes('**' + label + '** '), id + ' missing ' + label);
        }
        assert.equal(log.get(id) || 'queued', state, id + ' handoff mismatch');
        cards.delete(id);
        log.delete(id);
    }
    assert.equal(cards.size + log.size, 0, 'Orphan card or handoff');
}

// Detect cycles even outside the requested goal. Include only ancestors for selection.
function select(rows, goal) {
    const byId = new Map(rows.map(row => [row.id, row]));
    assert.equal(byId.size, rows.length, 'Duplicate ID');
    const stack = new Set(), seen = new Set();
    function visit(id) {
        assert(byId.has(id), 'Unknown package ' + id);
        assert(!stack.has(id), 'Cycle at ' + id);
        if (seen.has(id)) return;
        stack.add(id);
        byId.get(id).deps.forEach(visit);
        stack.delete(id);
        seen.add(id);
    }
    if (goal) visit(goal);
    const scope = goal ? new Set(seen) : new Set(byId.keys());
    for (const row of rows) visit(row.id);
    const ready = row => row.deps.every(id => byId.get(id).state === 'done');
    for (const row of rows) {
        if (['active','review','done'].includes(row.state)) assert(ready(row), row.id + ' missing prerequisite');
    }
    const pending = rows.filter(r => scope.has(r.id) && r.state !== 'done');
    return {next: pending.find(r => r.state === 'queued' && ready(r)),
        outstanding: pending.filter(r => r.state !== 'queued'), pending: pending.length};
}

// Synthetic graphs exercise failures without modifying the project ledger.
function test() {
    const row = (id, deps = [], state = 'queued') => ({id, deps, state});
    const a = row('A'), b = row('B',['A']), c = row('C');
    assert.equal(select([a,b,c]).next.id, 'A');
    for (const state of ['blocked','active','review']) {
        const result = select([row('A',[],state),b,c]);
        assert.equal(result.next.id, 'C');
        assert.equal(result.outstanding[0].state, state);
    }
    assert.equal(select([row('A',[],'done'),c,b],'B').next.id,'B');
    assert.equal(select([row('A',[],'done')]).pending,0);
    assert.throws(() => select([a], 'UNKNOWN'), /Unknown/);
    assert.throws(() => select([a,a]), /Duplicate/);
    assert.throws(() => select([b]), /Unknown/);
    assert.throws(() => select([row('A',['B']),b,c],'C'), /Cycle/);
    assert.throws(() => select([a,row('B',['A'],'done')]), /missing prerequisite/);
    console.log('Queue self-tests passed');
}

const arg = process.argv[2];
if (arg === '--test') test();
const rows = parseQueue(read('DEPENDENCIES.md'));
checkCards(rows);
const result = select(rows, arg === '--test' ? undefined : arg);
console.log(rows.length + ' packages checked, ' + result.pending + ' unfinished in scope');
for (const row of result.outstanding) console.log(row.id, row.state, 'see PROGRESS.md');
if (result.next) console.log('Next:', result.next.id, result.next.path);
else console.log(result.pending ? 'No eligible queued package. Resolve outstanding work.' : 'Scope complete.');
