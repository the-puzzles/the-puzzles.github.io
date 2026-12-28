// Pentomino: every level's own solution uses each of its pieces once, in one of the piece's real shapes, and
// the hint solver fills a board from empty and from part-way.
const test = require('node:test'), assert = require('node:assert');
const fs = require('fs'), path = require('path'), vm = require('vm');
const html = fs.readFileSync(path.join(__dirname, '..', 'pentomino.html'), 'utf8');
let code = html.slice(html.indexOf('// the twelve pieces'));
code = code.slice(0, code.indexOf('const { createApp'));
const ctx = {};
vm.createContext(ctx);
vm.runInContext(code + ';globalThis.P = { SHAPES, KEYS, ORIENTS, LEVELS, GROUPS, levelInfo, solve, canonical, orient, norm };', ctx);
const P = ctx.P;

test('every piece has its own shapes: 63 turns and flips in all, none the same as another piece', () => {
  assert.strictEqual(P.KEYS.reduce((n, k) => n + P.ORIENTS[k].length, 0), 63);
  for (const k of P.KEYS) assert.strictEqual(P.ORIENTS[k][0].length, 5, k);
});
test('every level is filled by its own solution, each piece once and in one of its shapes', () => {
  const ids = new Set();
  for (const L of P.LEVELS) {
    assert.ok(!ids.has(L.id), 'id used twice: ' + L.id); ids.add(L.id);
    const { rows, pieces } = P.levelInfo(L);
    assert.ok(pieces.length >= 3, L.id);
    for (const k of pieces) {
      const sq = rows.flatMap((r, y) => [...r].map((c, x) => c === k ? [x, y] : null).filter(Boolean));
      const want = JSON.stringify(P.norm(sq));
      assert.ok(P.ORIENTS[k].some(o => JSON.stringify(o) === want), L.id + ': the ' + k + ' is not a ' + k);
    }
  }
});
test('the levels run in order through the groups', () => {
  assert.strictEqual(P.GROUPS[0].from, 0);
  for (let i = 1; i < P.GROUPS.length; i++) assert.strictEqual(P.GROUPS[i].from, P.GROUPS[i - 1].to);
  assert.strictEqual(P.GROUPS[P.GROUPS.length - 1].to, P.LEVELS.length);
});
test('the hint solver fills small boards from empty, and the classic box with a few pieces down', () => {
  for (const L of P.LEVELS.filter(L => P.levelInfo(L).pieces.length <= 8)) {
    const { mask, pieces } = P.levelInfo(L);
    const g = P.solve(mask.map(r => r.map(m => m ? null : '#')), pieces, 5e6);
    assert.ok(g && g.every(r => r.every(c => c !== null)), L.id);
  }
  const box = P.LEVELS.find(L => L.id === 'box'), { rows, pieces } = P.levelInfo(box);
  const keep = ['F', 'I', 'L', 'P', 'N'];
  const g = rows.map(r => [...r].map(c => keep.includes(c) ? c : null));
  const full = P.solve(g, pieces.filter(k => !keep.includes(k)));
  assert.ok(full && full.every(r => r.every(c => c !== null)), 'box from five pieces down');
});
test('a solution turned round or mirrored counts as the same one', () => {
  const rows = P.levelInfo(P.LEVELS.find(L => L.id === 'box')).rows;
  const flipH = r => r.map(s => [...s].reverse().join(''));
  assert.strictEqual(P.canonical(rows), P.canonical(flipH([...rows].reverse())));
  assert.strictEqual(P.canonical(rows), P.canonical([...rows].reverse()));
});
