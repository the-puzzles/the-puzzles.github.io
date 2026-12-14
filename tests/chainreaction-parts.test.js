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

test('big shears close when they land hard, cutting a rope in their jaws but not the one they hang from', () => {
  const shelf = { type: 'wall', ax: 150, ay: 312, bx: 192, by: 312 }, rope = [{ type: 'rope', id: 'r2', x: 200, y: 280, rot: 90 }, { type: 'steel', id: 'st', x: 200, y: 390 }];
  const w = run([shelf, ...rope, { type: 'shears', id: 'sh', x: 180, y: 100, rot: 0 }], 2);
  assert.ok(ball(w, 'sh').snapT > 0 && w.ropes[0].cut, 'they land on the shelf with the rope between their blades and cut it');
  const hung = run([{ type: 'rope', id: 'r1', x: 100, y: 20, rot: 90 }, { type: 'shears', id: 'sh', x: 100, y: 130 }, { type: 'marble', id: 'm', x: 105, y: 60 }], 2);
  assert.ok(!hung.ropes[0].cut, 'a ball hitting them does not cut the rope they hang from');
});

test('electric shears stay open until their button is pressed, then cut a rope in their jaws', () => {
  const rope = [{ type: 'rope', id: 'r', x: 100, y: 40, rot: 90 }, { type: 'steel', id: 'st', x: 100, y: 140 }];
  // the rope runs right between the open blades, but nothing has powered them
  assert.ok(!run([...rope, { type: 'eshears', id: 'es', x: 115, y: 90, rot: 180 }], 2).ropes[0].cut, 'unpowered, they do not cut');
  const w = run([...rope, { type: 'eshears', id: 'es', x: 115, y: 90, rot: 180 },
    { type: 'button', id: 'bt', x: 300, y: 497, link: 'es' }, { type: 'marble', id: 'm', x: 300, y: 300 }], 2);
  assert.ok(w.buttons[0].pressed && w.ropes[0].cut, 'the button powers them and they cut');
});

test('a bucket keeps a small ball dropped into it and gets heavier', () => {
  const w = run([{ type: 'bucket', id: 'bk', x: 200, y: 480 }, { type: 'steel', id: 's', x: 200, y: 200 }], 2);
  assert.ok(ball(w, 's').held, 'the steel ball is in the bucket');
  assert.strictEqual(ball(w, 'bk').m, 3 + 2);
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

test('big shears hang from a rope by their rings, blades down', () => {
  const w = run([{ type: 'rope', id: 'r', x: 100, y: 20, rot: 90 }, { type: 'shears', id: 'sh', x: 115, y: 130, rot: 0 }], 2);
  assert.ok(Math.abs(ball(w, 'sh').ang - Math.atan2(ball(w, 'sh').y - 20, ball(w, 'sh').x - 100)) < 1e-9, 'they line up with the rope');
});

test('a ball hitting the big shears snaps them shut on a rope their blades point at', () => {
  const base = [{ type: 'wall', ax: 140, ay: 215, bx: 188, by: 215 }, { type: 'rope', id: 'r', x: 200, y: 120, rot: 90 }, { type: 'steel', id: 'st', x: 200, y: 230 }];
  const drop = { type: 'marble', id: 'm', x: 170, y: 60 };
  assert.ok(!run([...base, { type: 'shears', id: 'sh', x: 178, y: 200, rot: 0 }], 1).ropes[0].cut, 'open, with the rope between their blades, they cut nothing');
  assert.ok(run([...base, { type: 'shears', id: 'sh', x: 178, y: 200, rot: 0 }, drop], 1.5).ropes[0].cut, 'hit, they cut the rope they point at');
  assert.ok(!run([...base, { type: 'shears', id: 'sh', x: 178, y: 200, rot: 180 }, drop], 1.5).ropes[0].cut, 'turned away, they miss it');
});

test('a rope tied over a rope wheel hangs what it holds from the wheel, and any stretch can be cut', () => {
  const go = extra => { const w = A.buildWorld({ items: [{ type: 'bucket', id: 'bk', x: 300, y: 300 }, ...extra], balls: [], goals: [], inv: {} },
    [{ uid: 1, type: 'wheel', x: 300, y: 100, rot: 0 }, { uid: 2, type: 'rope', x: 100, y: 100, rot: 0, tie: 'bk', over: 'u1' }]);
    for (let i = 0; i < 2 * 240; i++) A.step(w); return w; };
  const w = go([]);
  assert.ok(Math.abs(ball(w, 'bk').x - 300) < 3 && Math.abs(ball(w, 'bk').y - 300) < 3, 'the bucket hangs under the wheel');
  assert.ok(go([{ type: 'knife', x: 200, y: 90, rot: 90 }]).ropes[0].cut, 'a knife across the stretch to the wheel cuts it');
});

test('a wheel between two others rides free only with a weight hung from it, on a rope', () => {
  const wheels = extra => [{ uid: 1, type: 'wheel', x: 100, y: 80, rot: 0, tieA: 'L', tieB: 'u2' }, { uid: 2, type: 'wheel', x: 200, y: 200, rot: 0, tieB: 'u3', ...extra },
    { uid: 3, type: 'wheel', x: 300, y: 80, rot: 0, tieB: 'R' }];
  const items = extra => [{ type: 'bucket', id: 'bk', x: 200, y: 400 }, { type: 'marble', id: 'L', x: 100, y: 250 }, { type: 'marble', id: 'R', x: 300, y: 250 }, ...extra];
  const go = (ex, extra = []) => { const w = A.buildWorld({ items: items(extra), balls: [], goals: [], inv: {} }, wheels(ex)); for (let i = 0; i < 2 * 240; i++) A.step(w); return w; };
  const still = go({});
  assert.ok(!still.wheels[1].free && still.wheels[1].y === 200, 'with no weight the middle wheel stays put');
  const w = go({ hang: 'bk' });
  assert.ok(w.wheels[1].y > 250 && ball(w, 'L').y < 200 && ball(w, 'R').y < 200, 'the bucket sinks with the wheel and lifts both marbles');
  assert.ok(ball(w, 'bk').y - w.wheels[1].y > 150, 'the bucket hangs on a rope below the wheel, at the distance it was placed');
  const cut = go({ hang: 'bk' }, [{ type: 'knife', x: 180, y: 300, rot: 0 }]);
  assert.ok(!cut.wheels[1].free && ball(cut, 'L').y > 240, 'a knife across the hanger drops the bucket and the wheel stops');
});

// a steel ball on a trapdoor, a rope wheel above whose rope goes to the door (or its latch) and to a bucket
const trapRig = (tie, wheelX, extra = []) => [{ type: 'trapdoor', id: 'td', x: 100, y: 300, rot: 0 }, { type: 'steel', id: 's', x: 120, y: 286 },
  { type: 'wheel', id: 'w', x: wheelX, y: 60, tieA: tie, tieB: 'bk' }, { type: 'bucket', id: 'bk', x: 300, y: 300 }, ...extra];

test('a heavy enough pull draws a latch pin out, the bucket sinking, and only then does the door drop', () => {
  assert.ok(!run(trapRig('td:latch', 300), 3).gates.td.open, 'an empty bucket (3 marbles) does not pull the pin');
  const w = A.buildWorld({ items: trapRig('td:latch', 300, [{ type: 'marble', id: 'm', x: 300, y: 150 }]), balls: [], goals: [], inv: {} }, []);
  let pullT = null, openT = null, y0 = null;
  for (let i = 0; i < 240 * 4; i++) { A.step(w); const l = w.gates.td.latch; if (pullT === null && l.pullT !== undefined) { pullT = w.t; y0 = ball(w, 'bk').y; } if (openT === null && w.gates.td.open) openT = w.t; }
  assert.ok(pullT !== null && openT - pullT > 0.4, 'the pin takes a moment to come out');
  assert.ok(ball(w, 'bk').y - y0 > 30, 'the bucket sinks as the pin comes out and after');
  assert.ok(w.gates.td.latch.free, 'once out, the pin rides on the rope');
});

test('a rope wheel above the ring lifts the door on its hinge; one far to the side cannot', () => {
  const lifted = w => w.gates.td.theta * 180 / Math.PI;
  // one wheel straight above the ring, a second above the bucket, the rope running across between them
  const above = run([{ type: 'trapdoor', id: 'td', x: 100, y: 300, rot: 0 }, { type: 'steel', id: 's', x: 120, y: 286 },
    { type: 'wheel', id: 'w1', x: 136, y: 60, tieA: 'td', tieB: 'w2' }, { type: 'wheel', id: 'w2', x: 300, y: 60, tieB: 'bk' },
    // the door (3) and the steel ball on it (1.6 at the ring) need more than a bucket with a marble: one with a steel ball (5)
    { type: 'bucket', id: 'bk', x: 300, y: 300 }, { type: 'steel', id: 'm', x: 300, y: 150 }], 3);
  assert.ok(lifted(above) < -10, 'pulled from above, the door lifts');
  const side = run(trapRig('td', 380, [{ type: 'marble', id: 'm', x: 300, y: 150 }, { type: 'wheel', id: 'w2', x: 300, y: 60 }]), 3);
  assert.ok(lifted(side) > -3, 'pulled almost sideways, it hardly moves');
});

test('what rests on a trapdoor weighs on its ring, more the further from the hinge', () => {
  const ringWeight = x => { const w = A.buildWorld({ items: [{ type: 'trapdoor', id: 'td', x: 100, y: 300, rot: 0 }, { type: 'bowling', id: 'b', x, y: 279 }], balls: [], goals: [], inv: {} }, []); for (let i = 0; i < 120; i++) A.step(w); return w.gates.td.ring.m; };
  assert.ok(ringWeight(120) > ringWeight(70) && ringWeight(70) > 3, 'a bowling ball near the free end counts more than one near the hinge');
});

test("an open trapdoor's door still hangs from its hinge and blocks", () => {
  // a button drops the door open, then a ball rolls toward where it hangs
  const items = [{ type: 'trapdoor', id: 'td', x: 200, y: 200, rot: 0 }, { type: 'button', id: 'bt', x: 60, y: 497, link: 'td' }, { type: 'marble', x: 60, y: 440 },
    { type: 'wall', ax: 20, ay: 260, bx: 150, by: 280 }, { type: 'steel', id: 's', x: 30, y: 245 }];
  const w = run(items, 3);
  assert.ok(w.gates.td.open && ball(w, 's').x < 160, 'the steel ball stops against the hanging door');
});

test('a placed gate holds until the button wired to it fires', () => {
  const items = [{ type: 'marble', id: 'm', x: 200, y: 200 }];
  const shut = A.buildWorld({ items, balls: [], goals: [], inv: {} }, [{ uid: 1, type: 'gate', x: 200, y: 250, rot: 0 }]);
  for (let i = 0; i < 240; i++) A.step(shut);
  assert.ok(ball(shut, 'm').y < 250, 'the ball rests on the shut gate');
  const wired = A.buildWorld({ items: [...items, { type: 'button', id: 'b', x: 80, y: 497, link: 'u1' }, { type: 'marble', x: 80, y: 430 }], balls: [], goals: [], inv: {} }, [{ uid: 1, type: 'gate', x: 200, y: 250, rot: 0 }]);
  for (let i = 0; i < 480; i++) A.step(wired);
  assert.ok(wired.gates.u1.open && ball(wired, 'm').y > 400, 'the button opens it and the ball falls through');
});

test('a plank can be made longer, and links keep its length', () => {
  const w = A.buildWorld({ items: [{ type: 'plank', x: 200, y: 200, rot: 0, len: 240 }], balls: [], goals: [], inv: {} }, []);
  const s = w.segs[w.segs.length - 1];
  assert.strictEqual(Math.round(Math.hypot(s.bx - s.ax, s.by - s.ay)), 240);
  const at = o => ({ x: 200, y: 200, rot: 0, flip: false, ...o });
  const lv = A.decodeChallenge(A.encodeChallenge([at({ uid: 1, type: 'plank', len: 240 }), at({ uid: 2, type: 'marble', y: 100 }), at({ uid: 3, type: 'basket', y: 480 })], [], 0));
  assert.strictEqual(lv.items[0].len, 240);
});

test('a flipped trapdoor is the mirror image: hinge on the right, opening the same way', () => {
  const floor = { type: 'wall', ax: 0, ay: 480, bx: 400, by: 480 };
  const door = (flip, rot) => A.buildWorld({ items: [floor, { type: 'trapdoor', id: 'td', x: 200, y: 200, rot, flip }], balls: [], goals: [], inv: {} }, []).gates.td;
  const a = door(false, 0), b = door(true, 0);
  for (const k of ['hinge', 'ring', 'latch']) { assert.ok(Math.abs(b[k].x - (400 - a[k].x)) < 0.01, k); assert.ok(Math.abs(b[k].y - a[k].y) < 0.01, k); }
  const w = run([floor, { type: 'trapdoor', id: 'td', x: 200, y: 200, rot: 0, flip: true }, { type: 'button', id: 'b', x: 60, y: 477, link: 'td' },
    { type: 'marble', x: 60, y: 300 }, { type: 'steel', id: 's', x: 180, y: 186 }], 3);
  const g = w.gates.td;
  assert.ok(g.open && Math.abs(g.ax - 245) < 0.5 && Math.abs(g.bx - 245) < 2 && g.by > 280, 'it hangs down from its right-hand hinge');
  assert.ok(ball(w, 's').y > 400, 'what stood on it fell through');
});
