// Tangram: every level's own solution passes the game's win check and can be built by snapping, and a solution
// with one piece out of place fails it.
const test = require('node:test'), assert = require('node:assert');
const fs = require('fs'), path = require('path'), vm = require('vm');
const html = fs.readFileSync(path.join(__dirname, '..', 'tangram.html'), 'utf8');
let code = html.slice(html.indexOf('// the seven tans'));
code = code.slice(0, code.indexOf('const { createApp'));
const ctx = {};
vm.createContext(ctx);
vm.runInContext(code + ';globalThis.G = { KEYS, SHAPE, LEVELS, GROUPS, NAMES, levelInfo, verts, isSolved, mismatch, snapTargets, snapTo, sameSet, placeOf };', ctx);
const G = ctx.G;
const infos = G.LEVELS.map(L => G.levelInfo(L));

test('level ids are unique, every level has a name in three languages, and the groups cover the levels in order', () => {
  const ids = new Set();
  for (const L of G.LEVELS) {
    assert.ok(!ids.has(L.id), 'id used twice: ' + L.id); ids.add(L.id);
    for (const l of ['en', 'he', 'es']) assert.ok(G.NAMES[L.id] && G.NAMES[L.id][l], L.id + ' has no ' + l + ' name');
  }
  assert.ok(G.LEVELS.length >= 30);
  assert.strictEqual(G.GROUPS[0].from, 0);
  for (let i = 1; i < G.GROUPS.length; i++) assert.strictEqual(G.GROUPS[i].from, G.GROUPS[i - 1].to);
  assert.strictEqual(G.GROUPS[G.GROUPS.length - 1].to, G.LEVELS.length);
});

test('every level uses each of the seven tans once, each in a real tan shape', () => {
  G.LEVELS.forEach((L, i) => {
    const ks = infos[i].pieces.map(p => p.k).sort();
    assert.strictEqual(ks.join(), [...G.KEYS].sort().join(), L.id);
    for (const p of infos[i].pieces) assert.ok(p.o, L.id + ': the ' + p.k + ' is not a tan');
  });
});

test('every level is won by its own solution', () => {
  G.LEVELS.forEach((L, i) => {
    assert.ok(G.isSolved(infos[i].polys, infos[i].polys), L.id);
    assert.ok(G.mismatch(infos[i].polys, infos[i].polys) < 1e-9, L.id + ' has overlapping pieces');
  });
});

test('the two large or two small triangles can swap places and still win', () => {
  G.LEVELS.forEach((L, i) => {
    const { pieces } = infos[i];
    const o = Object.fromEntries(pieces.map(p => [p.k, p.o]));
    [o.L1, o.L2] = [o.L2, o.L1]; [o.S1, o.S2] = [o.S2, o.S1];
    assert.ok(G.isSolved(G.KEYS.map(k => G.verts(k, o[k])), infos[i].polys), L.id);
  });
});

test('a solution with one piece moved, turned, missing or on top of another does not win', () => {
  G.LEVELS.forEach((L, i) => {
    const { pieces, polys } = infos[i];
    for (let j = 0; j < pieces.length; j++) {
      const { k, o } = pieces[j];
      const moved = polys.slice(); moved[j] = G.verts(k, { ...o, x: o.x + 0.5 });
      assert.ok(!G.isSolved(moved, polys), L.id + ': ' + k + ' moved');
      if (k !== 'Q') {
        const turned = polys.slice(); turned[j] = G.verts(k, { ...o, rot: (o.rot + 2) % 8 });
        assert.ok(!G.isSolved(turned, polys), L.id + ': ' + k + ' turned');
      }
    }
    assert.ok(!G.isSolved(polys.slice(1), polys), L.id + ': one missing');
    const stacked = polys.slice(); stacked[6] = polys[5];
    assert.ok(!G.isSolved(stacked, polys), L.id + ': two on one spot');
  });
});

test('every level can be built by snapping: in some order, each piece has a corner on a snap target', () => {
  G.LEVELS.forEach((L, i) => {
    const { pieces, polys, corners } = infos[i];
    const down = [], left = pieces.map((p, j) => j);
    while (left.length) {
      const targets = G.snapTargets(corners, down.map(j => polys[j]));
      const n = left.findIndex(j => polys[j].some(v => targets.some(t => Math.hypot(t[0] - v[0], t[1] - v[1]) < 1e-6)));
      assert.ok(n >= 0, L.id + ': no piece can snap after ' + down.map(j => pieces[j].k).join(','));
      down.push(left.splice(n, 1)[0]);
    }
  });
});

test('a piece dropped near its place snaps exactly onto it', () => {
  G.LEVELS.forEach((L, i) => {
    const { pieces, polys, corners } = infos[i];
    const j = 0, { k, o } = pieces[j];
    const others = polys.filter((p, n) => n !== j);
    const s = G.snapTo(k, { ...o, x: o.x + 0.12, y: o.y - 0.09 }, G.snapTargets(corners, others));
    assert.ok(s && G.sameSet(G.verts(k, s), polys[j]), L.id);
  });
});
