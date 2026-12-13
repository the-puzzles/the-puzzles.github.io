// Which placements of one more part could change a run at all? The machine is run once without the
// part and every ball's (and flying rocket's) path is recorded; a part that only acts when touched and
// never comes near that path can't change the run, so it can't win either. Parts that act at a distance
// are kept only where they could reach something (a fan's traced wind, a candle near something that
// burns, a gear next to another gear or a motor, a cannon or dynamite fire could reach). Anything else
// is always tried, so nothing that could win is skipped.
module.exports = A => {
  // parts that only do anything when something touches them
  const SOLID = new Set(['plank', 'longplank', 'spring', 'conveyor', 'seesaw', 'pin', 'bumper', 'curve', 'brick', 'trapdoor', 'barrier', 'bell', 'star', 'target', 'button', 'basket']);
  const CELL = 20;
  function baseline(level, base) {
    const placed = base.map((p, i) => ({ uid: 9000 + i, rot: 0, flip: false, ...p }));
    const w = A.buildWorld(level, placed);
    const grid = new Map(), seen = new Set(); let maxR = 0;
    const add = (x, y, r) => {
      maxR = Math.max(maxR, r);
      // a resting ball would add the same point thousands of times; 3 px apart is close enough
      const id = Math.round(x / 3) + ',' + Math.round(y / 3) + ',' + r;
      if (seen.has(id)) return; seen.add(id);
      const k = Math.floor(x / CELL) + ',' + Math.floor(y / CELL);
      if (!grid.has(k)) grid.set(k, []);
      grid.get(k).push([x, y, r + 2]);
    };
    const record = () => {
      for (const b of w.balls) if (b.alive) add(b.x, b.y, b.r);
      for (const k of w.rockets || []) if (k.v) add(k.x + k.dx * 22, k.y + k.dy * 22, 8);
    };
    record();
    for (let n = 0; !w.over && w.t <= 12; n++) { A.step(w); if (n % 2 === 0) record(); }
    const segs0 = A.buildWorld(level, placed).segs.length;
    const targets = [];
    for (const wm of w.windmills || []) targets.push([wm.x, wm.y, 20]);
    for (const c of w.candles || []) targets.push([c.fx, c.fy, 6]);
    // what fire can do something to, and where fire can come from (as the machine starts)
    const w0 = A.buildWorld(level, placed), burnable = [], fires = [], machines = [];
    for (const c of w0.cannons) burnable.push([c.fx, c.fy]);
    for (const d of w0.dynamites) burnable.push([d.fx, d.fy]);
    for (const k of w0.rockets) burnable.push([k.x - k.dx * 16, k.y - k.dy * 16]);
    for (const c of w0.candles) { if (c.lit) for (let dy = 0; dy <= 18; dy += 6) fires.push([c.fx, c.fy + dy]); else burnable.push([c.fx, c.fy]); }
    for (const r of w0.ropes) { const [ex, ey] = r.ball ? [r.ball.x, r.ball.y] : [r.ex, r.ey]; for (let u = 0; u <= 1; u += .1) burnable.push([r.x + (ex - r.x) * u, r.y + (ey - r.y) * u]); }
    for (const b of w0.balls) if (b.kind === 'balloon') burnable.push([b.x, b.y]);
    for (const s of w0.segs) if (s.target) burnable.push([s.ax, s.ay]);
    const farFire = w0.lenses.length > 0 || w0.lamps.length > 0 || w0.dynamites.length > 0;
    for (const g of w0.gears) machines.push([g.x, g.y]);
    for (const m of w0.motors || []) machines.push([m.x, m.y]);
    for (const m of w0.windmills || []) machines.push([m.x, m.y]);
    return { grid, maxR, segs0, placed, targets, burnable, fires, farFire, machines };
  }
  function nearPath(bl, x, y, reach) {
    const r = Math.ceil((reach + bl.maxR) / CELL);
    const cx = Math.floor(x / CELL), cy = Math.floor(y / CELL);
    for (let i = cx - r; i <= cx + r; i++) for (let j = cy - r; j <= cy + r; j++) {
      const g = bl.grid.get(i + ',' + j); if (!g) continue;
      for (const [px, py, pr] of g) if (Math.hypot(px - x, py - y) < reach + pr) return true;
    }
    return false;
  }
  function segNearPath(bl, s) {
    const len = Math.hypot(s.bx - s.ax, s.by - s.ay), n = Math.max(1, Math.ceil(len / 8));
    for (let i = 0; i <= n; i++) if (nearPath(bl, s.ax + (s.bx - s.ax) * i / n, s.ay + (s.by - s.ay) * i / n, s.t + 6)) return true;
    return false;
  }
  function relevant(level, bl, p) {
    if (p.type === 'fan') {
      const w = A.buildWorld(level, [...bl.placed, { uid: 9999, flip: false, ...p }]);
      const f = w.fans[w.fans.length - 1];
      if (!f || !f.legs) return true;
      for (const g of f.legs) for (let s = 0; s <= g.len; s += 10) {
        const x = g.x + g.dx * s, y = g.y + g.dy * s;
        if (nearPath(bl, x, y, 24 + 4)) return true;
        if (bl.targets.some(([tx, ty, tr]) => Math.hypot(tx - x, ty - y) < 24 + tr)) return true;
      }
      // the fan's own body is solid too
      return w.segs.slice(bl.segs0).some(s => segNearPath(bl, s));
    }
    if (p.type === 'magnet') return nearPath(bl, p.x, p.y, 170);
    // parts that act at a distance: only where they could reach something
    const near = (list, x, y, r) => list.some(([px, py]) => Math.hypot(px - x, py - y) < r);
    const body = () => A.buildWorld(level, [...bl.placed, { uid: 9999, flip: false, ...p }]).segs.slice(bl.segs0).some(s => segNearPath(bl, s));
    if (p.type === 'candle') return near(bl.burnable, p.x, p.y - 22, 46) || body();
    if (p.type === 'gear') return near(bl.machines, p.x, p.y, 60) || body();
    if (p.type === 'cannon' || p.type === 'dynamite' || p.type === 'rocket') {
      const a = (p.rot || 0) * Math.PI / 180, back = p.type === 'cannon' ? 20 : 16;
      const fx = p.x - Math.cos(a) * back, fy = p.y - Math.sin(a) * back;
      // a lit candle could be placed later only by the player, so with no fire in the machine these just sit there
      if (bl.farFire || near(bl.fires, fx, fy, 30)) return true;
      return body();
    }
    if (!SOLID.has(p.type)) return true;
    const w = A.buildWorld(level, [...bl.placed, { uid: 9999, flip: false, ...p }]);
    const mine = w.segs.slice(bl.segs0);
    return !mine.length || mine.some(s => segNearPath(bl, s));
  }
  return { baseline, relevant };
};
