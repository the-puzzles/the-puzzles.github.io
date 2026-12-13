// Chain Reaction: how the rope parts behave, each in a tiny machine of its own.
const test = require('node:test'), assert = require('node:assert');
const { load } = require('./chainreaction/game');
const { A } = load();

// runs fixed items for a few seconds and returns the world
function run(items, secs = 2) {
  const w = A.buildWorld({ items, balls: [], goals: [], inv: {} }, []);
  for (let i = 0; i < secs * 240 && !w.over; i++) A.step(w);
  return w;
}
const ball = (w, id) => w.balls.find(b => b.id === id);
const hanging = [{ type: 'rope', id: 'r', x: 200, y: 40, rot: 90 }, { type: 'marble', id: 'm', x: 200, y: 140 }];

test('a rope wheel: the heavier side sinks and lifts the other', () => {
  const w = run([{ type: 'wheel', x: 200, y: 100 }, { type: 'marble', id: 'm', x: 150, y: 250 }, { type: 'bowling', id: 'b', x: 260, y: 250 }], 1.5);
  assert.ok(ball(w, 'm').y < 200, 'the marble rose');
  assert.ok(ball(w, 'b').y > 300, 'the bowling ball sank');
});

test('a knife cuts a rope across its blade, not across its handle', () => {
  assert.ok(run([...hanging, { type: 'knife', x: 180, y: 90, rot: 0 }], 1).ropes[0].cut, 'the blade cuts');
  assert.ok(!run([...hanging, { type: 'knife', x: 215, y: 90, rot: 0 }], 1).ropes[0].cut, 'the handle does not');
});

test('a knife pops a balloon that floats into its edge', () => {
  assert.ok(run([{ type: 'balloon', id: 'bl', x: 200, y: 300 }, { type: 'knife', x: 180, y: 200, rot: 0 }], 3).popped.bl);
});

test('big shears cut a rope they fall onto, but not the one they hang from', () => {
  const w = run([{ type: 'rope', id: 'r1', x: 100, y: 20, rot: 90 }, { type: 'shears', id: 'sh', x: 100, y: 130 }, ...hanging, { type: 'shears', id: 's2', x: 205, y: 0 }], 2);
  assert.ok(!w.ropes[0].cut, 'the rope the shears hang from is whole');
  assert.ok(w.ropes[1].cut, 'the rope they fell onto is cut');
});

test('wired scissors snap and cut a rope beside them when their button is pressed', () => {
  const w = run([{ type: 'rope', id: 'r', x: 100, y: 40, rot: 90 }, { type: 'steel', id: 'st', x: 100, y: 140 }, { type: 'scissors', id: 'sc', x: 120, y: 90, rot: 180 },
    { type: 'button', id: 'bt', x: 300, y: 497, link: 'sc' }, { type: 'marble', id: 'm', x: 300, y: 300 }], 2);
  assert.ok(w.buttons[0].pressed && w.ropes[0].cut);
});

test('a bucket keeps a small ball dropped into it and gets heavier', () => {
  const w = run([{ type: 'bucket', id: 'bk', x: 200, y: 480 }, { type: 'steel', id: 's', x: 200, y: 200 }], 2);
  assert.ok(ball(w, 's').held, 'the steel ball is in the bucket');
  assert.strictEqual(ball(w, 'bk').m, 3 + 2.5);
});

test('a bucket does not take a bowling ball, or a ball that hits its side', () => {
  assert.ok(!ball(run([{ type: 'bucket', x: 200, y: 480 }, { type: 'bowling', id: 'b', x: 200, y: 200 }], 2), 'b').held);
  assert.ok(!ball(run([{ type: 'bucket', x: 200, y: 480 }, { type: 'marble', id: 'm', x: 60, y: 470 }, { type: 'wall', ax: 20, ay: 400, bx: 170, by: 495 }], 3), 'm').held);
});

test('a rope the player placed ties only what they chose', () => {
  const w = A.buildWorld({ items: [{ type: 'marble', id: 'm', x: 200, y: 140 }], balls: [], goals: [], inv: {} },
    [{ uid: 1, type: 'rope', x: 200, y: 40, rot: 90, flip: false }]);
  assert.strictEqual(w.ropes[0].ball, null, 'an untied rope grabs nothing');
  const t = A.buildWorld({ items: [{ type: 'marble', id: 'm', x: 300, y: 300 }], balls: [], goals: [], inv: {} },
    [{ uid: 1, type: 'rope', x: 200, y: 40, rot: 90, flip: false, tie: 'm' }]);
  assert.strictEqual(t.ropes[0].ball && t.ropes[0].ball.id, 'm', 'a tied rope holds what it was tied to');
});

test('rope wheels tied to each other run one rope over both', () => {
  const items = [{ type: 'bucket', id: 'bk', x: 50, y: 250 }, { type: 'bowling', id: 'bw', x: 350, y: 250 }];
  const wheels = [{ uid: 1, type: 'wheel', x: 100, y: 80, rot: 0, flip: false, tieA: 'bk', tieB: 'u2' }, { uid: 2, type: 'wheel', x: 300, y: 80, rot: 0, flip: false, tieB: 'bw' }];
  const go = (extra, secs) => { const w = A.buildWorld({ items: [...items, ...extra], balls: [], goals: [], inv: {} }, wheels); for (let i = 0; i < secs * 240 && !w.over; i++) A.step(w); return w; };
  const w = go([], 1.5);
  assert.ok(ball(w, 'bk').y < 200 && ball(w, 'bw').y > 300, 'the heavier end sinks and lifts the other over both wheels');
  const cut = go([{ type: 'knife', x: 190, y: 60, rot: 90 }], 1.5);
  assert.ok(cut.wheels[0].run.cut && ball(cut, 'bk').y > 400, 'a knife across the stretch between the wheels cuts the run');
});
