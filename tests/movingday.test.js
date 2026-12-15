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
  // 9: Guy on the seesaw's low end, Oded jumps onto the high end, Guy flies to the shelf and its button; Oded holds the
  // heavy one past the gate
  [['who', 'guy'], ['to', 3.6], ['who', 'oded'], ['face', 'left'], ['jump', 'left', 0.3], ['wait', 0.1], ['wait', 0.3], ['hold', 'right', 0.35],
    ['wait', 0.5], ['to', 7.5], ['who', 'oded'], ['hop', 14.5], ['who', 'guy'], ['hop', 17.5], ['who', 'oded'], ['to', 17.5]],
  // 10: three crates on the heavy button, Oded through the boards, both down and out through the gate
  [['who', 'guy'], ['hop', 3.4], ['wait', 0.3], ['face', 'right'], ['act', 0.3], ['hop', 13.4], ['wait', 0.3], ['face', 'right'], ['act', 0.3],
    ['hop', 4.4], ['wait', 0.3], ['face', 'right'], ['act', 0.3], ['hop', 13.4], ['wait', 0.3], ['face', 'right'], ['act', 0.3],
    ['hop', 9.4], ['wait', 0.3], ['face', 'right'], ['act', 0.3], ['hop', 13.4], ['wait', 0.3], ['face', 'right'], ['act', 0.3], ['wait', 0.5],
    ['who', 'oded'], ['to', 9], ['wait', 1.5], ['who', 'guy'], ['to', 9.5], ['wait', 1], ['hop', 16.5], ['who', 'oded'], ['hop', 16.5]],
  // 11: Oded on his platform, Guy puts four crates on the other from the ledge, Oded rides up, Guy jumps across
  [['who', 'oded'], ['hop', 15.5], ['wait', 0.5], ['who', 'guy'],
    ...[1.4, 1.4, 2.4, 2.4].flatMap((from, k) => [['to', from], ['wait', 0.2], ['face', 'right'], ['act', 0.3], ['hop', 6.5], ['wait', 0.3], ['to', 7.3], ['face', 'right'], ['act', 0.3], ...(k < 3 ? [['hold', 'left', 1.2], ['wait', 0.6]] : [['wait', 4]])]),
    ['who', 'oded'], ['to', 13.5], ['who', 'guy'], ['jump', 'right', 0.6], ['wait', 0.3], ['to', 13.5]],
  // 12: two crates of junk on the floor, the key on the high shelf from Oded's head
  [['who', 'guy'], ['to', 4.4], ['face', 'right'], ['act', 1.2], ['hop', 10.4], ['wait', 0.2], ['face', 'right'], ['act', 1.2],
    ['who', 'oded'], ['hop', 6.3], ['who', 'guy'], ['hop', 5.2], ['wait', 0.2], ['jump', 'right', 0.12], ['wait', 0.5], ['jump', 'right', 0.35], ['wait', 0.5],
    ['to', 7.3], ['face', 'right'], ['act', 1.2], ['hop', 16.5], ['who', 'oded'], ['hop', 16.5]],
  // 13: open the crates (one has the key), stack three on the boards so they break and fall as a wall against the balls
  [['who', 'guy'], ...[4, 6, 8].flatMap(c => [['hop', c - 0.6], ['wait', 0.2], ['face', 'right'], ['act', 1.2]]),
    ...[8, 6, 4].flatMap(c => [['hop', c - 0.6], ['wait', 0.2], ['face', 'right'], ['act', 0.3], ['hop', 8.5], ['wait', 0.2], ['face', 'right'], ['act', 0.5]]), ['wait', 1.5],
    ['hop', 9.5], ['wait', 1], ['to', 16.5], ['who', 'oded'], ['hop', 9], ['to', 9.7], ['wait', 1], ['to', 16.5]],
];
const SHORTCUTS = [
  [1, 'Oded straight to the step, no crate', [['jumpto:17']]],
  [2, 'Oded without moving the crate', [['jumpto:16'], ['switch'], ['jumpto:16']]],
  [3, 'Guy alone, no heavy button', [['jumpto:17']]],
  [3, 'Oded follows without Guy on the light button', [['switch'], ['to:6'], ['switch'], ['to:17'], ['switch'], ['to:17']]],
  [4, 'one crate: Guy up, Oded can’t follow', [['pick:4'], ['put:13'], ['jumpto:15'], ['switch'], ['jumpto:15']]],
  [5, 'Guy alone, no shoulders', [['jumpto:17']]],
  [6, 'just walk through the balls', [['jumpto:15'], ['switch'], ['jumpto:15']]],
  [8, 'Guy jumps to the shelf from Oded\u2019s head', [['who', 'oded'], ['to', 4.6], ['who', 'guy'], ['hop', 4.6], ['wait', 0.3], ['jump', 'right', 0.6], ['wait', 0.5], ['to', 7.5], ['who', 'oded'], ['hop', 14.5], ['who', 'guy'], ['hop', 17.5], ['who', 'oded'], ['to', 17.5]]],
  [10, 'Oded climbs Guy\u2019s side', [['who', 'oded'], ['hop', 3], ['hop', 13.5]]],
  [10, 'Guy alone sinks the lift', [['who', 'guy'], ['hop', 6.5], ['wait', 0.3], ['to', 8.5], ['wait', 3], ['who', 'oded'], ['hop', 15.5], ['wait', 4], ['to', 13.5]]],
  [11, 'straight to the locked door', [['who', 'guy'], ['hop', 16.5], ['who', 'oded'], ['hop', 16.5]]],
  [12, 'Oded straight down, no crates to stop the balls', [['who', 'guy'], ...[4, 6, 8].flatMap(c => [['hop', c - 0.6], ['wait', 0.2], ['face', 'right'], ['act', 1.2]]), ['who', 'oded'], ['hop', 9], ['to', 9.7], ['wait', 1], ['to', 16.5]]],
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

test('a crate put down a little over another goes on the floor beside it; mostly over, on top', () => {
  // floor 5 again: the spot in front overlaps the crate at column 6 by 8 units, then by 18
  for (const [by, onTop] of [[8, false], [18, true]]) {
    const s = play(4, [['pick:4']]), g = s.chars.guy, other = s.crates[1], mine = s.crates[0];
    g.x = other.x - 26 + by - 1 - g.w; g.face = 1;
    for (let i = 0; i < 30; i++) G.step(s, {});
    G.act(s);
    for (let i = 0; i < 60; i++) G.step(s, {});
    assert.ok(!mine.held, 'put down (' + by + ')');
    if (onTop) assert.ok(Math.abs(mine.y + mine.h - other.y) < 1, 'on top');
    else { assert.ok(Math.abs(other.x - (mine.x + mine.w)) < 0.5, 'flush beside'); assert.ok(Math.abs(mine.y - other.y) < 1, 'on the floor'); assert.ok(g.x + g.w <= mine.x + 0.01, 'Guy stepped back'); }
  }
});

test('a crate put down facing a wall too closely goes down against it', () => {
  // floor 5: Guy close to the raised floor at column 14, the spot in front reaching into it
  const s = play(4, [['pick:4']]), g = s.chars.guy, mine = s.crates[0], wall = 14 * G.TILE;
  g.x = wall - g.w - 12; g.face = 1;
  for (let i = 0; i < 30; i++) G.step(s, {});
  G.act(s);
  for (let i = 0; i < 60; i++) G.step(s, {});
  assert.ok(!mine.held);
  assert.ok(Math.abs(mine.x + mine.w - wall) < 0.5);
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

test('the seesaw hands control to whoever it throws', () => {
  const s = play(8, [['who', 'guy'], ['to', 3.6], ['who', 'oded'], ['face', 'left'], ['jump', 'left', 0.3]]);
  assert.strictEqual(s.active, 'guy');
});
