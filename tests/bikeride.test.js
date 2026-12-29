// Bike Ride: a simple rider (pedal, ease off when fast, lean to match the ground, a wheelie for a gem up ahead, slowly
// up to a crate, the front wheel lifted onto it and a jump for the back one)
// finishes every trail within its par and collects all its gems; flips off the springs land.
const test = require('node:test'), assert = require('node:assert');
const fs = require('fs'), path = require('path'), vm = require('vm');
const html = fs.readFileSync(path.join(__dirname, '..', 'bike-ride.html'), 'utf8');
let code = html.split('<script>').pop();
code = code.slice(0, code.indexOf('const { createApp'));
const ctx = { Image: class {}, window: {}, document: {} };
vm.createContext(ctx);
vm.runInContext(code + ';globalThis.E = { LEVELS, newRide, step, angleOf, groundAt, bikePoint, goalsMet, GOALS, BASE, WHEEL_R, inputBits, bitsInput, packRuns };', ctx);
const E = ctx.E;
function rider() {
  let prevA = 0;
  return s => {
    const a0 = E.angleOf(s); if (s.t < 0.01) prevA = a0;
    const w = (a0 - prevA) * 240; prevA = a0;
    const air = !(s.rear.on || s.front.on), a = a0 + (air ? w * 0.3 : 0), mx = (s.rear.x + s.front.x) / 2, ahead = mx + (air ? 90 : 30);
    const speed = Math.hypot(s.rear.vx, s.rear.vy);
    // (a loop just ahead, or riding round it: flat out, as it comes)
    const lp = s.tr.loops.find((L, i) => (s.loopPh[i] || 0) < 2 && mx > L.cx - L.R - 1300 && mx < L.cx + L.R + 60);
    if (lp) return { gas: !air };
    // (crates and drums: up to them slowly; stopped against one, the front wheel lifted onto it (↑ with → a moment) and a
    // jump (the jump button held from the start, while still stopped, and let go) for the back wheel; again for each row
    // of a pile)
    const ob = s.tr.props.find(p => (p.kind === 'crate' || p.kind === 'barrels') && s.front.x > p.x0 - 320 && s.rear.x < p.x1 + 10 && (!air || s.rear.x > p.x0 - 40));
    if (ob) {
      const b = s.bot || (s.bot = {}), sp = speed;
      // (dropping off it: the front wheel held up, so the back one lands first)
      let end = ob.x1; for (const p of s.tr.props) if (p.x0 > ob.x0 && p.x0 <= end + 2) end = Math.max(end, p.x1);
      // (unless the back wheel is caught in a dip between drums, going nowhere: then jumped out, the front already up)
      if (b.rx == null || Math.abs(s.rear.x - b.rx) > 4) { b.rx = s.rear.x; b.rt = s.t; }
      if (s.front.x > end - 25 && (air || s.t - b.rt < 0.5)) return { gas: !air && sp < 60, back: a0 > -0.3, fwd: a0 < -0.7 };
      if (air && (b.lift == null || s.t - b.lift > 1.2)) return { fwd: a0 < -0.6, back: a0 > 0.3 };
      if (b.lift != null && s.t - b.lift < 1.2) { const t = s.t - b.lift; return t < 0.35 ? { gas: true, back: !b.wedged, jump: true } : t < 0.7 ? { gas: true, jump: true } : { gas: true }; }
      // (not getting anywhere against it: the front wheel up, and a jump to bring the back one up after it)
      if (b.lx == null || s.front.x > b.lx + 6) { b.lx = s.front.x; b.lt = s.t; } else if (s.t - b.lt > 0.4) { if (s.rear.vx > 5) return { brake: true }; if (s.rear.vx < -5) return {}; b.lift = s.t; b.lx = null; b.wedged = s.front.x > end - 25; return { gas: true, back: !b.wedged }; }
      if (s.front.x < ob.x0 - 34) return { gas: sp < 90, brake: sp > 130, back: a0 > 0.15, fwd: a0 < -0.15 };
      // (and across the top slowly, ready for the drop at its end)
      return { gas: sp < 100, brake: sp > 170, fwd: a0 < -0.9 };
    }
    const g1 = E.groundAt(s.tr, ahead - 40), g2 = E.groundAt(s.tr, ahead + 40), sl = g1 !== null && g2 !== null ? Math.atan2(g2 - g1, 80) : 0;
    // (in the air, a wall ahead isn't a slope to land on)
    const err = a - (air ? Math.max(-0.5, Math.min(0.5, sl)) : sl);
    const fast = speed > 420 && !s.tr.zones.some(z => z.kind === 'boost' && z.x1 > mx - 100 && z.x0 < mx + 900);
    const [cx] = E.bikePoint(s, [E.BASE / 2, -22]);
    if (s.t - s.rear.onT < 0.05 && s.tr.gems.some((g, i) => !s.got[i] && g.x - cx > -10 && g.x - cx < 320 && E.groundAt(s.tr, g.x) - g.y > 85 && Math.abs(err) < 0.6)) return { gas: !fast, back: true };
    // (off the pedal in the air, and when the front wheel lifts on a slow climb; no easing off going at a big jump
    // over a gap, or a spring)
    const lifting = !air && s.rear.on && !s.front.on && a0 < -0.3 && speed < 300;
    const gapAfter = q => { const r = s.tr.runs.find(r => r[0][0] > q.x1); return r ? r[0][0] - q.x1 : 0; };
    const kicker = s.tr.props.some(q => q.kind === 'ramp' && gapAfter(q) >= 180 && mx > q.x0 - 300 && mx < q.x1 + 40) || s.tr.zones.some(z => z.kind === 'spring' && mx > z.x0 - 300 && mx < z.x0);
    return { gas: (!fast || kicker) && !air && !lifting, brake: fast && s.rear.on && !kicker, back: err > 0.06, fwd: err < -0.06 };
  };
}
function ride(L, steer = rider()) {
  const s = E.newRide(L);
  for (let i = 0; i < 240 * 60 && !s.won && !s.crashed; i++) E.step(s, steer(s));
  return s;
}
test('every trail can be ridden to the finish without a crash, within its par, collecting every gem', () => {
  for (const L of E.LEVELS) {
    const s = ride(L);
    assert.ok(s.won, L.id + ' (' + L.name.en + '): stopped at x ' + Math.round(s.rear.x) + (s.crashed ? ', crashed' : ''));
    assert.ok(L.par >= s.time, L.id + ': par ' + L.par + ' but the ride takes ' + s.time.toFixed(1) + ' s');
    assert.ok(s.got.every(Boolean), L.id + ': gems collected ' + s.got.map(Number).join(''));
    for (const g of L.goals) if (g.kind === 'loop') assert.ok(s.loops >= g.n, L.id + ': ' + g.n + ' loops asked, the test rider rides ' + s.loops);
    for (const g of L.goals) if (g.kind === 'air') assert.ok(s.bestAir >= g.secs, L.id + ': ' + g.secs + ' s in the air asked, the test rider manages ' + s.bestAir.toFixed(2));
    for (const g of L.goals) if (g.kind === 'time' || g.kind === 'race') assert.ok(g.secs >= s.time, L.id + ': under ' + g.secs + ' s asked, the test rider takes ' + s.time.toFixed(1));
  }
});
test('holding the pedal alone, without leaning or braking, meets every challenge on only a few trails', () => {
  const easy = E.LEVELS.filter(L => {
    const s = E.newRide(L);
    for (let i = 0; i < 240 * (L.par + 5) && !s.won; i++) E.step(s, { gas: true });
    return s.won && E.goalsMet(s).every(Boolean);
  }).map(L => L.id);
  assert.ok(easy.length <= 10, 'every challenge met by holding the pedal on ' + easy.length + ' trails: ' + easy.join(' '));
});
test('a jump: the jump button held on the ground and let go lifts the bike, higher the longer it\'s held', () => {
  const L = { id: 'x', par: 20, gems: [], goals: [], trail: [['flat', 900]] };
  const rise = c => { const s = E.newRide(L), y0 = s.rear.y; let top = y0; for (let i = 0; i < 240 * 1.5; i++) { E.step(s, { jump: s.t < c }); top = Math.min(top, s.rear.y); } return y0 - top; };
  assert.ok(rise(0.05) > 8 && rise(0.4) > 45 && rise(0.4) > rise(0.1) + 20, 'rises ' + rise(0.05).toFixed(0) + ', ' + rise(0.1).toFixed(0) + ', ' + rise(0.4).toFixed(0));
});
test('a tall crate or a pile of drums: not by pedalling with the front wheel up alone, but with a jump for the back wheel', () => {
  const over = (ob, plan) => {
    const L = { id: 'x', par: 20, gems: [], goals: [], trail: [['flat', 400], ob, ['flat', 400]] };
    const s = E.newRide(L), x1 = s.tr.props[0].x1; let t0 = null;
    for (let i = 0; i < 240 * 12 && !s.crashed && s.rear.x < x1 + 60; i++) {
      if (t0 == null && s.front.x > 370 && Math.abs(s.rear.vx) < 5) t0 = s.t;
      E.step(s, t0 == null ? { gas: Math.hypot(s.rear.vx, s.rear.vy) < 60 } : plan(s.t - t0));
    }
    return s.rear.x >= x1 + 60 && !s.crashes;
  };
  for (const ob of [['crate', 100, 42], ['barrels', 2, 2], ['barrels', 4, 2]]) {
    assert.ok(![0.2, 0.35, 0.5].some(t1 => over(ob, t => ({ gas: true, back: t < t1 }))), ob + ': got over without a jump');
    // (↑ with → a moment, the jump held 0.4 s from 0.3 s in, → all along)
    assert.ok(over(ob, t => ({ gas: true, back: t < 0.35, jump: t > 0.3 && t < 0.7 })), ob + ': not over with the front wheel up and a jump');
  }
});
test('every crash says why, so it can be learned from', () => {
  const kinds = new Set();
  for (const id of ['grd', 'qry', 'thr', 'spr', 'jmp']) {
    const L = E.LEVELS.find(l => l.id === id), s = E.newRide(L);
    // (holding the pedal all the way, and leaning at random now and then)
    for (let i = 0; i < 240 * 30 && !s.won; i++) {
      const k = Math.floor(i / 90) % 4;
      E.step(s, { gas: true, back: k === 1, fwd: k === 3 });
      if (s.events.includes('crash')) { assert.ok(s.why, id + ': a crash at x ' + Math.round(s.rear.x) + ' with no reason'); kinds.add(s.why); }
    }
  }
  assert.ok(kinds.size >= 2, 'crash reasons seen: ' + [...kinds].join(' '));
});
test('holding the pedal over the grand tour\'s first jump lands it: the small bumps after a ramp aren\'t a crash', () => {
  const s = E.newRide(E.LEVELS.find(l => l.id === 'grd'));
  for (let i = 0; i < 240 * 8 && s.rear.x < 1700; i++) { E.step(s, { gas: true }); assert.ok(!s.events.includes('crash'), 'crashed at x ' + Math.round(s.rear.x) + ' (' + s.why + ')'); }
});
test('every trick challenge can be met: taps of the trick button high in the air, the last one held, let go before landing', () => {
  for (const L of E.LEVELS.filter(L => L.goals.some(g => g.kind === 'trick'))) {
    const g = L.goals.find(g => g.kind === 'trick'), taps = { superman: 1, noHands: 2, oneFoot: 3 }[g.what] || 1, base = rider();
    let n = 0, wasAir = false;
    const s = ride(L, s => {
      const inp = base(s), air = !(s.rear.on || s.front.on);
      if (!air) { n = 0; wasAir = false; return inp; }
      wasAir = true;
      const gy = E.groundAt(s.tr, s.rear.x), high = gy == null ? 999 : gy - s.rear.y;
      // (taps two steps on, two off; the last one held while high enough)
      if (s.airT > 0.15 && n < taps * 4) { const on = n % 4 < 2 && (n < (taps - 1) * 4 || n % 4 === 0); n++; return { ...inp, trick: n > (taps - 1) * 4 ? high > 120 : on }; }
      return { ...inp, trick: n >= taps * 4 && high > 120 && s.tk != null };
    });
    assert.ok(s.won && E.goalsMet(s)[L.goals.indexOf(g)], L.id + ': tricks landed ' + JSON.stringify(s.tricksDone) + (s.crashes ? ', crashes ' + s.crashes : ''));
  }
});
test('no gem is collected before the bike moves: each one is out on the trail', () => {
  for (const L of E.LEVELS) {
    const s = E.newRide(L);
    for (let i = 0; i < 240; i++) E.step(s, {});
    assert.ok(!s.got.some(Boolean), L.id + ': gems collected standing at the start ' + s.got.map(Number).join(''));
  }
});
test('flips off the springs land, and count', () => {
  const L = E.LEVELS.find(l => l.id === 'flp');
  for (const dir of [-1, 1]) {
    const base = rider();
    const s = ride(L, s => {
      if (s.rear.on || s.front.on || s.airT < 0.05 || s.t - s.springT > 1.5) return base(s);
      const r = Math.abs(s.airRot);
      // round till most of the way, then lean the other way to stop turning
      return r < 4.8 ? { back: dir < 0, fwd: dir > 0 } : { back: dir > 0, fwd: dir < 0 };
    });
    assert.ok(s.won, 'flipping ' + (dir < 0 ? 'backwards' : 'forwards') + ' crashed');
    assert.ok(s.flips >= 3 && (dir > 0 || s.backflips >= 1), 'flips ' + s.flips + ', backflips ' + s.backflips);
    if (dir < 0) assert.ok(E.goalsMet(s).every(Boolean), 'flip school challenges met');
  }
});
test('a stoppie can be held for as long as the trails ask', () => {
  const s = E.newRide({ trail: [['flat', 3000]], gems: [], goals: [] });
  for (let i = 0; i < 240 * 6 && !s.crashed; i++) {
    const fast = Math.hypot(s.rear.vx, s.rear.vy) >= 350 || s.t > 1.5;
    E.step(s, !fast ? { gas: true } : E.angleOf(s) > 0.5 ? { brake: true } : { brake: true, fwd: true });
  }
  const most = Math.max(...E.LEVELS.flatMap(L => L.goals.filter(g => g.kind === 'stoppie').map(g => g.secs)));
  assert.ok(!s.crashed && s.bestStoppie >= most, 'stoppie held ' + s.bestStoppie.toFixed(2) + ' s, trails ask ' + most);
});
test('every parking box can be stopped in', () => {
  for (const L of E.LEVELS.filter(L => L.goals.some(g => g.kind === 'park'))) {
    const base = rider(), s = E.newRide(L), z = s.tr.zones.find(z => z.kind === 'park'), mid = (z.x0 + z.x1) / 2;
    assert.ok(z.x1 - z.x0 >= E.BASE + 2 * E.WHEEL_R + 40, L.id + ': the box is too short for the bike');
    const s2 = ride(L, s => {
      const mx = (s.rear.x + s.front.x) / 2, v = s.rear.vx;
      // (the rider's own way over a crate or drums before the box, then the box)
      const over = s.tr.props.some(p => (p.kind === 'crate' || p.kind === 'barrels') && s.rear.x < p.x1 + 20 && s.front.x > p.x0 - 60);
      if (s.parked || over || mx < z.x0 - 600 || mx > z.x1 + 100) return base(s);
      // (brake to stop on its middle; stopped off it, creep forward or back up)
      if (Math.abs(v) < 3 && Math.abs(mx - mid) > 20) return mx < mid ? { gas: true } : { brake: true };
      // (braking in the air would turn the bike, so it waits for the ground)
      return (mx + Math.max(0, v) * v / 1400 >= mid - 10 || mx > mid) && (s.rear.on || s.front.on) ? { brake: true } : base(s);
    });
    assert.ok(s2.won && s2.parked, L.id + ': parked ' + s2.parked);
  }
});
test('every stretch to coast can be coasted: riding on from its flag, and from a standstill there after a crash', () => {
  for (const L of E.LEVELS) for (const g of L.goals.filter(g => g.kind === 'coast')) {
    const base = rider();
    const s = ride(L, s => s.check + 1 === g.flag ? { ...base(s), gas: false, brake: false } : base(s));
    assert.ok(s.won && !s.pedalled[g.flag], L.id + ': coasting from flag ' + g.flag + ', won ' + s.won);
    const flags = s.tr.flags, to = g.flag < flags.length ? flags[g.flag].x : s.tr.finish.x;
    const st = E.newRide(L, flags[g.flag - 1].x - 20), steer = rider(); st.check = g.flag - 1; st.started = true;
    for (let i = 0; i < 240 * 40 && st.rear.x <= to && !st.crashed; i++) E.step(st, { ...steer(st), gas: false, brake: false });
    assert.ok(st.rear.x > to, L.id + ': from a standstill at flag ' + g.flag + ' it stops at x ' + Math.round(st.rear.x) + ' of ' + Math.round(to));
  }
});
test('a ride played back from its kept inputs goes exactly the same way', () => {
  for (const id of ['jmp', 'grd']) {
    const L = E.LEVELS.find(l => l.id === id), steer = rider(), rec = [];
    const s = E.newRide(L);
    for (let i = 0; i < 240 * 60 && !s.won; i++) { const inp = steer(s); if (s.started || inp.gas) rec.push(E.inputBits(inp)); E.step(s, inp); }
    const runs = JSON.parse(JSON.stringify(E.packRuns(rec))), g = E.newRide(L);
    for (let i = 0; i < runs.length; i += 2) for (let n = 0; n < runs[i + 1]; n++) E.step(g, E.bitsInput(runs[i]));
    assert.ok(g.won && g.time === s.time && g.rear.x === s.rear.x, id + ': played back ' + g.time + ' against ' + s.time);
  }
});
test('trail ids are unique, and every challenge is one the game knows', () => {
  assert.strictEqual(new Set(E.LEVELS.map(L => L.id)).size, E.LEVELS.length);
  for (const L of E.LEVELS) for (const g of L.goals) assert.ok(g.kind in E.GOALS, L.id + ': ' + g.kind);
});
