// Moving Day: every floor can be done, and the obvious shortcuts don't work.
const test = require('node:test'), assert = require('node:assert');
const { G, play } = require('./movingday/game');

const ROUTES = [
  [['jumpto:9'], ['to:11'], ['jumpto:17']],
  [['pick:5'], ['put:13'], ['jumpto:17']],
  [['jumpto:16'], ['switch'], ['pick:4'], ['put:7'], ['jumpto:16']],
  [['switch'], ['to:6'], ['switch'], ['to:13'], ['switch'], ['to:17'], ['switch'], ['to:17']],
  [['pick:4'], ['put:13'], ['pick:6'], ['put:13'], ['pick:8'], ['put:12'], ['jumpto:15'], ['switch'], ['jumpto:15']],
  [['switch'], ['to:7'], ['switch'], ['to:6'], ['jump'], ['right', 0.18], ['wait', 0.5], ['jump'], ['right', 0.35], ['wait', 0.4], ['to:8'], ['switch'], ['to:15'], ['switch'], ['jumpto:17'], ['switch'], ['to:17']],
  [['pick:5'], ['put:17'], ['to:15'], ['switch'], ['to:15']],
  [['switch'], ['jumpto:6'], ['switch'], ['pick:4'], ['put:17'], ['to:15'], ['switch'], ['jumpto:15']],
];
const SHORTCUTS = [
  [1, 'Oded straight to the step, no crate', [['jumpto:17']]],
  [2, 'Oded without moving the crate', [['jumpto:16'], ['switch'], ['jumpto:16']]],
  [3, 'Guy alone, no heavy button', [['jumpto:17']]],
  [3, 'Oded follows without Guy on the light button', [['switch'], ['to:6'], ['switch'], ['to:17'], ['switch'], ['to:17']]],
  [4, 'one crate: Guy up, Oded can’t follow', [['pick:4'], ['put:13'], ['jumpto:15'], ['switch'], ['jumpto:15']]],
  [5, 'Guy alone, no shoulders', [['jumpto:17']]],
  [6, 'just walk through the balls', [['jumpto:15'], ['switch'], ['jumpto:15']]],
  [7, 'Guy holds the light button himself', [['switch'], ['jumpto:6'], ['switch'], ['jumpto:17'], ['switch'], ['jumpto:15'], ['switch'], ['to:15']]],
];

test('every floor is 20 × 12 and has a way through', () => {
  assert.strictEqual(ROUTES.length, G.FLOORS.length);
  ROUTES.forEach((r, i) => assert.ok(play(i, r).won, 'floor ' + (i + 1) + ' (' + G.FLOORS[i].name.en + ')'));
});
for (const [fi, what, moves] of SHORTCUTS) test(`floor ${fi + 1}: no shortcut (${what})`, () => assert.ok(!play(fi, moves).won));

test('the top crate of a stack can be lifted off again', () => {
  // floor 5: two crates stacked in column 13, then the top one picked back up
  const s = play(4, [['pick:4'], ['put:13'], ['pick:6'], ['put:13'], ['pick:13']]);
  assert.ok(s.chars.guy.carry, 'Guy holds the top crate');
  // (crates are set down right in front of the character, so not exactly on a tile)
  assert.strictEqual(s.crates.filter(c => !c.held && c.x > 12 * G.TILE && c.x < 14 * G.TILE).length, 1, 'the bottom one stays');
});

test('walking steps up a low ledge instead of stopping at it', () => {
  // floor 1: Guy on a crate beside the one-tile block, whose top is 6 units higher than the crate's
  const s = G.parseFloor(G.FLOORS[0]), g = s.chars.guy;
  s.crates.push({ x: 3 * G.TILE + 3, y: 11 * G.TILE - 26, w: 26, h: 26, vy: 0, held: false, weight: 1, ground: true });
  g.x = 3 * G.TILE + 4; g.y = 11 * G.TILE - 26 - g.h; g.ground = true;
  const x0 = g.x;
  for (let i = 0; i < 60; i++) G.step(s, { right: true });
  assert.ok(g.x - x0 > 40, 'he walked on past the edge');
});

test('standing on a crate, they can walk off either side and across to the next', () => {
  // floor 5: crates at columns 4, 6 and 8
  const walkFrom = (setup, dir) => {
    const s = G.parseFloor(G.FLOORS[4]), g = s.chars.guy;
    setup(s, g);
    for (let i = 0; i < 30; i++) G.step(s, {});
    const x0 = g.x;
    for (let i = 0; i < 90; i++) G.step(s, { [dir]: true });
    return g.x - x0;
  };
  const onFirst = (s, g) => { const c = s.crates[0]; g.x = c.x + 2; g.y = c.y - g.h; };
  assert.ok(walkFrom(onFirst, 'right') > 20, 'off to the right');
  assert.ok(walkFrom(onFirst, 'left') < -20, 'off to the left');
  assert.ok(walkFrom((s, g) => { const a = s.crates[0], b = s.crates[1]; b.x = a.x + a.w + 1; g.x = a.x + 1; g.y = a.y - g.h; }, 'right') > 60, 'across two crates side by side');
});

test('a crate put down just short of another slides over to it, no gap', () => {
  // floor 5: Guy carries the first crate to 10 units short of the crate at column 6
  const s = play(4, [['pick:4']]), g = s.chars.guy, other = s.crates[1];
  g.x = other.x - 26 - 10 - g.w; g.face = 1;
  for (let i = 0; i < 30; i++) G.step(s, {});
  G.act(s);
  for (let i = 0; i < 60; i++) G.step(s, {});
  assert.ok(Math.abs(other.x - (s.crates[0].x + s.crates[0].w)) < 0.5);
});

test('a crate carried toward the balls shields all the way down', () => {
  // floor 7: each of them holds the crate facing the pipe while balls roll at them
  for (const who of ['guy', 'oded']) {
    const s = G.parseFloor(G.FLOORS[6]), ch = s.chars[who], c = s.crates[0];
    s.active = who; c.held = true; ch.carry = c; ch.face = 1; ch.x = 12 * G.TILE;
    for (let i = 0; i < 120 * 10 && !s.lost; i++) G.step(s, {});
    assert.ok(!s.lost, who + ' stays safe');
  }
});
