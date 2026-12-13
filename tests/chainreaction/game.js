// Runs Chain Reaction's engine, levels and WOWs outside the browser, straight from chainreaction.html
// (everything in its script before the Vue app starts).
const fs = require('fs'), path = require('path'), vm = require('vm');

const PAGE = path.join(__dirname, '..', '..', 'chainreaction.html');

// the game's code from a page's text; split in two so a change can be told apart: the engine (physics),
// and the rest (levels, WOWs, links, UI)
function scriptOf(html) {
  let code = html.split('<script>').pop();
  return code.slice(0, code.indexOf('const { createApp'));
}
function sections(html) {
  const code = scriptOf(html), i = code.indexOf('const LEVELS = [');
  return { engine: code.slice(0, i), rest: code.slice(i) };
}

function load(html = fs.readFileSync(PAGE, 'utf8')) {
  const ctx = { navigator: {}, window: {}, location: { origin: '', pathname: '', hash: '' }, console };
  vm.createContext(ctx);
  vm.runInContext(scriptOf(html) + '\n;this.API = { buildWorld, step, solved, PART, overlapsBall, LEVELS, SHOWCASES, ' +
    'partChunk, decodeChunks, encodeChallenge, decodeChallenge, W, H };', ctx);
  const A = ctx.API;
  let uid = 1;
  // runs a level with these parts placed; stops at the win, a failure, the end of the run or maxT seconds
  function sim(level, parts, { maxT = 12 } = {}) {
    const w = A.buildWorld(level, parts.map(p => ({ rot: 0, flip: false, ...p, uid: uid++ })));
    let win = null;
    while (!w.over && w.t <= maxT) { A.step(w); if (A.solved(w, level)) { win = w.t; break; } }
    return { win: win !== null, t: +(win ?? w.t).toFixed(2), w };
  }
  return { A, sim };
}

module.exports = { load, sections, PAGE };
