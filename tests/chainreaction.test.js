// Chain Reaction: every level's hint solves it, every WOW runs to its end, and links survive encoding.
// (Shortcut and forgiveness checks are slower; see tests/chainreaction/check-levels.js.)
const test = require('node:test'), assert = require('node:assert');
const { load } = require('./chainreaction/game');
const { A, sim } = load();
// values from the game's own context: compare them as plain data
const plain = v => JSON.parse(JSON.stringify(v));

test('there are levels and WOWs', () => {
  assert.ok(A.LEVELS.length > 0);
  assert.ok(A.SHOWCASES.length > 0);
});

A.LEVELS.forEach((L, i) => {
  test(`level ${i + 1} ${L.name.en}: the hint solves it`, () => {
    assert.ok(L.hint && L.hint.length, 'it has a hint');
    const r = sim(L, L.hint, { maxT: 40 });
    assert.ok(r.win, `the hint did not solve it (failed: ${r.w.failed}, run ended at ${r.t}s)`);
  });
  test(`level ${i + 1} ${L.name.en}: the hint's parts are in its tray`, () => {
    const used = {};
    for (const p of L.hint) used[p.type] = (used[p.type] || 0) + 1;
    for (const [t, n] of Object.entries(used)) assert.ok((L.inv[t] || 0) >= n, `${n} ${t} in the hint, ${L.inv[t] || 0} in the tray`);
  });
  test(`level ${i + 1} ${L.name.en}: the hint survives a solution link`, () => {
    const chunks = L.hint.map(p => A.partChunk({ rot: 0, flip: false, ...p })).join('');
    const back = A.decodeChunks(chunks);
    assert.ok(back, 'the link decodes');
    assert.deepStrictEqual(plain(back.map(p => [p.type, p.x, p.y, p.rot || 0, !!p.flip])),
      plain(L.hint.map(p => [p.type, p.x, p.y, p.rot || 0, !!p.flip])));
  });
});

A.SHOWCASES.forEach(S => {
  test(`WOW ${S.name.en} runs to its end`, () => {
    const r = sim(S, [], { maxT: 40 });
    assert.ok(r.win, `it did not finish (failed: ${r.w.failed}, run ended at ${r.t}s)`);
  });
});

test('every level has its own three-character id', () => {
  const ids = A.LEVELS.map(l => l.id);
  assert.ok(ids.every(id => /^[0-9a-z]{3}$/.test(id)), 'ids are three letters and digits');
  assert.strictEqual(new Set(ids).size, ids.length, 'no two levels share an id');
});

test('a challenge link decodes to what was encoded', () => {
  const fixed = [{ type: 'marble', x: 100, y: 100, rot: 0, flip: false }, { type: 'basket', x: 200, y: 480, rot: 0, flip: false }];
  const lv = A.decodeChallenge(A.encodeChallenge(fixed, ['plank', 'spring'], 2));
  assert.ok(lv && lv.challenge);
  assert.deepStrictEqual(plain(lv.inv), { plank: 1, spring: 1 });
  assert.strictEqual(lv.par, 2);
  assert.deepStrictEqual(plain(lv.items.map(i => [i.type, i.x, i.y])), [['marble', 100, 100], ['basket', 200, 480]]);
});

test('a challenge link keeps ropes run over wheels and weights hung from them', () => {
  const at = (uid, type, x, y, o = {}) => ({ uid, type, x, y, rot: 0, flip: false, ...o });
  const fixed = [at(1, 'wheel', 100, 80, { tieA: 'u4', tieB: 'u2' }), at(2, 'wheel', 200, 200, { tieB: 'u3', hang: 'u6' }), at(3, 'wheel', 300, 80, { tieB: 'u5' }),
    at(4, 'marble', 60, 250), at(5, 'marble', 340, 250), at(6, 'bucket', 200, 400), at(7, 'rope', 20, 60, { tie: 'u8', over: 'u3' }), at(8, 'steel', 300, 300), at(9, 'basket', 200, 480)];
  const lv = A.decodeChallenge(A.encodeChallenge(fixed, [], 0)), it = lv.items;
  assert.strictEqual(it[1].hang, it[5].id, 'the middle wheel carries the bucket');
  assert.strictEqual(it[6].over, it[2].id, 'the rope runs over the right wheel');
  assert.strictEqual(it[6].tie, it[7].id, 'and holds the steel ball');
  assert.strictEqual(it[0].tieA, it[3].id);
});

test('a machine shared just to watch opens like a WOW', () => {
  const fixed = [{ type: 'marble', x: 100, y: 100, rot: 0, flip: false }, { type: 'basket', x: 100, y: 480, rot: 0, flip: false }];
  const lv = A.decodeChallenge(A.encodeChallenge(fixed, [], 0));
  assert.ok(lv && lv.showcase, 'it is shown like a WOW');
  assert.deepStrictEqual(plain(lv.inv), {});
});
