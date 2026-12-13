// Checks Chain Reaction levels for shortcuts and forgiveness.
//   node tests/chainreaction/check-levels.js 21 25        these levels (numbers as shown in the game)
//   node tests/chainreaction/check-levels.js all
//   node tests/chainreaction/check-levels.js --since <git ref>
//       only what a change since that commit could affect: every level if the engine (physics) changed,
//       otherwise the levels whose definition changed or that are new; nothing for UI-only changes
// Fails (exit 1) when a level can be solved without one of its hint's parts, by a single part, or with one
// part standing in for two of the hint's, or when the hint forgives fewer than FAIL_BELOW of small nudges.
// A summary goes to $GITHUB_STEP_SUMMARY when it is set.
const { fork, execFileSync } = require('child_process'), os = require('os'), fs = require('fs'), path = require('path');
const { load, sections, PAGE } = require('./game');
const FAIL_BELOW = 0.2, WARN_BELOW = 0.3;

// ---- worker: one search for one more part that would win, given the other parts ----------------------
if (process.argv[2] === '--worker') {
  const { A, sim } = load(); const { baseline, relevant } = require('./prune')(A);
  process.on('message', ({ id, level, base, type, rots, flips, maxT }) => {
    const L = A.LEVELS[level], bl = baseline(L, base);
    let hit = null, tried = 0;
    // a 30 px grid: a shortcut a player could find works across a patch, not at one exact pixel
    outer: for (let x = 20; x <= 380; x += 30) for (let y = 20; y <= 480; y += 30) for (const rot of rots) for (const flip of flips) {
      const p = { type, x, y, rot, flip };
      if (A.overlapsBall(L, p) || !relevant(L, bl, p)) continue;
      tried++;
      if (sim(L, [...base, p], { maxT }).win) { hit = `${x},${y}${rot ? ' rot ' + rot : ''}${flip ? ' flipped' : ''}`; break outer; }
    }
    process.send({ id, hit, tried });
  });
  return;
}

const { A, sim } = load();
const ROTS = t => { const st = A.PART[t].step; if (!st) return [0]; if (st === 15) return [0, 15, 30, 45, 315, 330, 345]; return Array.from({ length: 360 / st }, (_, k) => k * st); };
const FL = t => A.PART[t].flip ? [false, true] : [false];

function levelsToCheck(args) {
  if (args[0] === 'all') return A.LEVELS.map((_, i) => i);
  if (args[0] !== '--since') return args.map(n => +n - 1).filter(i => A.LEVELS[i]);
  let before;
  try { before = execFileSync('git', ['show', `${args[1]}:chainreaction.html`], { cwd: path.dirname(PAGE), encoding: 'utf8', maxBuffer: 1 << 26 }); }
  catch (e) { console.log(`no chainreaction.html at ${args[1]}: checking every level`); return A.LEVELS.map((_, i) => i); }
  const now = fs.readFileSync(PAGE, 'utf8');
  if (sections(before).engine !== sections(now).engine) { console.log('the engine changed: checking every level'); return A.LEVELS.map((_, i) => i); }
  const old = load(before).A.LEVELS, key = L => JSON.stringify(L);
  const changed = A.LEVELS.map((L, i) => (!old[i] || key(old[i]) !== key(L) ? i : -1)).filter(i => i >= 0);
  console.log(changed.length ? `levels changed since ${args[1]}: ${changed.map(i => i + 1).join(', ')}` : `no level changed since ${args[1]}`);
  return changed;
}

// a hint's parts tie to each other by their place in it ('#1'), so leaving parts out renumbers those ties
// (a tie to a part left out is dropped)
const TIES = ['tie', 'tieA', 'tieB', 'over', 'hang'];
function without(hint, drop) {
  const keep = hint.map((_, k) => k).filter(k => !drop.includes(k));
  return keep.map(k => {
    const p = { ...hint[k] };
    for (const f of TIES) if (typeof p[f] === 'string' && p[f][0] === '#') {
      const at = keep.indexOf(parseInt(p[f].slice(1))), tail = p[f].endsWith(':latch') ? ':latch' : '';
      if (at < 0) delete p[f]; else p[f] = '#' + at + tail;
    }
    return p;
  });
}
// how forgiving the hint is: each part nudged one grid step each way (and one rotation step), the rest left alone
function tolerance(L, maxT) {
  const NUDGES = [[0, 10], [0, 20], [-10, 0], [10, 0], [-10, 10], [10, 10], [0, -10], [-20, 0], [20, 0], [0, -20]];
  const fit = p => { if (!A.overlapsBall(L, p)) return p; for (const [dx, dy] of NUDGES) { const q = { ...p, x: p.x + dx, y: p.y + dy }; if (!A.overlapsBall(L, q)) return q; } return null; };
  return L.hint.map((h, i) => {
    const st = A.PART[h.type].step || 0, tries = [];
    for (const dx of [-10, 0, 10]) for (const dy of [-10, 0, 10]) if (dx || dy) tries.push({ ...h, x: h.x + dx, y: h.y + dy });
    if (st) { tries.push({ ...h, rot: ((h.rot || 0) + st) % 360 }); tries.push({ ...h, rot: ((h.rot || 0) - st + 360) % 360 }); }
    return { type: h.type, ok: tries.map(fit).filter(p => p && sim(L, L.hint.map((q, j) => j === i ? p : q), { maxT }).win).length, of: tries.length };
  });
}

async function shortcutSearches(levels) {
  const tasks = [];
  for (const i of levels) {
    const L = A.LEVELS[i], hint = L.hint, maxT = L.maxT;
    // one part alone only counts as a shortcut when the hint needs more than one
    if (hint.length > 1) for (const t of Object.keys(L.inv)) tasks.push({ level: i, label: `one ${t} alone`, base: [], type: t, maxT });
    for (let a = 0; a < hint.length; a++) for (let b = a + 1; b < hint.length; b++) {
      const base = without(hint, [a, b]);
      for (const t of Object.keys(L.inv)) {
        if (base.filter(p => p.type === t).length >= L.inv[t]) continue;
        tasks.push({ level: i, label: `${hint[a].type} + ${hint[b].type} → one ${t}`, base, type: t, maxT });
      }
    }
  }
  tasks.forEach((t, k) => { t.id = k; t.rots = ROTS(t.type); t.flips = FL(t.type); });
  const found = {}; if (!tasks.length) return found;
  console.log(`\nshortcut searches: ${tasks.length} on ${Math.min(os.cpus().length, tasks.length)} cores`);
  const t0 = Date.now();
  await new Promise(done => {
    let next = 0, finished = 0, shown = Date.now();
    const n = Math.min(os.cpus().length, tasks.length);
    for (let k = 0; k < n; k++) {
      const w = fork(__filename, ['--worker']);
      const give = () => (next < tasks.length ? w.send(tasks[next++]) : w.kill());
      w.on('message', m => {
        const task = tasks[m.id];
        if (m.hit) {
          (found[task.level] = found[task.level] || []).push(`${task.label} at ${m.hit}`);
          console.log(`  shortcut! ${task.level + 1} ${A.LEVELS[task.level].name.en}: ${task.label} at ${m.hit}`);
        }
        // a line every few seconds, so a long run shows it is moving
        if (++finished === tasks.length || Date.now() - shown > 5000) {
          shown = Date.now();
          console.log(`  ${finished}/${tasks.length} searched, ${((Date.now() - t0) / 1000).toFixed(0)} s`);
        }
        if (finished === tasks.length) done();
        give();
      });
      give();
    }
  });
  return found;
}

(async () => {
  const t0 = Date.now(), levels = levelsToCheck(process.argv.slice(2));
  if (!levels.length) { console.log('nothing to check'); return; }
  const rows = [], problems = [];
  console.log(`checking ${levels.length} level(s): first how forgiving each hint is, then a search for shortcuts`);
  for (const i of levels) {
    const L = A.LEVELS[i], r = sim(L, L.hint, { maxT: 40 });
    const name = `${i + 1} ${L.name.en}`;
    if (!r.win) { problems.push(`${name}: its hint does not solve it`); rows.push({ name, note: '❌ hint does not solve it' }); continue; }
    // a search run still going well after the hint's finish has failed; forgiveness gets the full time,
    // since a nudged part may only make the machine slower (a deeper candle fires its cannon later)
    L.maxT = Math.max(10, r.t + 5);
    const spare = L.hint.filter((_, j) => sim(L, without(L.hint, [j]), { maxT: L.maxT }).win).map(p => p.type);
    if (spare.length) problems.push(`${name}: still solved without its ${spare.join(', ')}`);
    const t = tolerance(L, 12), worst = Math.min(...t.map(p => p.ok / p.of));
    if (worst < FAIL_BELOW) problems.push(`${name}: the hint forgives only ${Math.round(worst * 100)}% of small nudges`);
    rows.push({ name, worst, parts: t.map(p => `${p.type} ${p.ok}/${p.of}`).join(', '), without: spare });
    console.log(`${name}: ${Math.round(worst * 100)}% (${rows[rows.length - 1].parts})`);
  }
  const found = await shortcutSearches(levels.filter(i => A.LEVELS[i].maxT));
  for (const [i, list] of Object.entries(found)) problems.push(`${+i + 1} ${A.LEVELS[i].name.en}: ${list.join('; ')}`);
  let md = `### Chain Reaction level checks\n\n| Level | Forgiveness | Parts (nudges that still win) | Shortcuts |\n|---|---|---|---|\n`;
  for (const row of rows) {
    const i = +row.name.split(' ')[0] - 1, sc = found[i] ? '❌ ' + found[i].join('<br>') : row.note ? '' : '✅ none';
    const f = row.note || `${row.worst < FAIL_BELOW ? '❌' : row.worst < WARN_BELOW ? '⚠️' : '✅'} ${Math.round(row.worst * 100)}%`;
    md += `| ${row.name} | ${f} | ${row.parts || ''} | ${row.without && row.without.length ? '❌ not needed: ' + row.without.join(', ') : sc} |\n`;
  }
  md += `\n${levels.length} level(s) in ${((Date.now() - t0) / 1000).toFixed(0)} s on ${os.cpus().length} cores.\n`;
  if (process.env.GITHUB_STEP_SUMMARY) fs.appendFileSync(process.env.GITHUB_STEP_SUMMARY, md);
  console.log(problems.length ? '\nPROBLEMS\n' + problems.join('\n') : '\nall checked levels are fine');
  process.exitCode = problems.length ? 1 : 0;
})();
