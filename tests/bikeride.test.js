// Bike Ride: a simple rider (pedal, ease off when fast, lean to match the ground) finishes every trail within its par.
const test = require('node:test'), assert = require('node:assert');
const fs = require('fs'), path = require('path'), vm = require('vm');
const html = fs.readFileSync(path.join(__dirname, '..', 'bike-ride.html'), 'utf8');
let code = html.split('<script>').pop();
code = code.slice(0, code.indexOf('const { createApp'));
const ctx = { Image: class {}, window: {}, document: {} };
vm.createContext(ctx);
vm.runInContext(code + ';globalThis.E = { LEVELS, newRide, step, angleOf, groundAt };', ctx);
const E = ctx.E;
function ride(L) {
  const s = E.newRide(L);
  for (let i = 0; i < 240 * 60 && !s.won && !s.crashed; i++) {
    const a = E.angleOf(s), mx = (s.rear.x + s.front.x) / 2, ahead = mx + (s.rear.on || s.front.on ? 30 : 90);
    const g1 = E.groundAt(s.tr, ahead - 40), g2 = E.groundAt(s.tr, ahead + 40);
    const err = a - (g1 !== null && g2 !== null ? Math.atan2(g2 - g1, 80) : 0), fast = Math.hypot(s.rear.vx, s.rear.vy) > 420;
    E.step(s, { gas: !fast, brake: fast && (s.rear.on || s.front.on), back: err > 0.06, fwd: err < -0.06 });
  }
  return s;
}
test('every trail can be ridden to the finish without a crash, within its par', () => {
  for (const L of E.LEVELS) {
    const s = ride(L);
    assert.ok(s.won, L.id + ' (' + L.name.en + '): stopped at x ' + Math.round(s.rear.x) + (s.crashed ? ', crashed' : ''));
    assert.ok(L.par >= s.time, L.id + ': par ' + L.par + ' but the ride takes ' + s.time.toFixed(1) + ' s');
  }
});
test('trail ids are unique', () => assert.strictEqual(new Set(E.LEVELS.map(L => L.id)).size, E.LEVELS.length));
