// Runs Moving Day's game (everything in its script before the Vue app starts) outside the browser, and plays a
// floor from a script of moves.
const fs = require('fs'), path = require('path'), vm = require('vm');
const PAGE = path.join(__dirname, '..', '..', 'moving-day.html');
function load() {
  const html = fs.readFileSync(PAGE, 'utf8');
  let code = html.split('<script>').pop();
  code = code.slice(0, code.indexOf('const { createApp'));
  const ctx = {};
  vm.createContext(ctx);
  vm.runInContext(code + '\n;globalThis.G = { FLOORS, parseFloor, step, jump, act, switchChar, solidAt, TILE };', ctx);
  return ctx.G;
}
const G = load();
// moves: [right|left|wait, seconds], [jump], [act], [switch], [to:<col>] walk there, [jumpto:<col>] walk there
// jumping at walls and gaps, [pick:<col>] / [put:<col>] stand just left of that column, facing it, and act
// (a floor by its id, or by its place in the list)
function play(fi, moves) {
  const s = G.parseFloor(typeof fi === 'string' ? G.FLOORS.find(f => f.id === fi) : G.FLOORS[fi]);
  const run = (secs, input) => { for (let i = 0; i < secs * 120 && !s.won && !s.lost; i++) G.step(s, input); };
  const me = () => s.chars[s.active], mid = () => (me().x + me().w / 2) / G.TILE;
  const ahead = (c, dir) => !G.solidAt(s, Math.floor((dir === 'right' ? c.x + c.w + 6 : c.x - 6) / G.TILE), Math.floor((c.y + c.h + 2) / G.TILE), true);
  const walk = (x, jumpy) => {
    for (let i = 0; i < 1500 && Math.abs(mid() - (x + 0.4)) > 0.12 && !s.won && !s.lost; i++) {
      const dir = mid() < x + 0.4 ? 'right' : 'left';
      if (jumpy && me().ground && (me().hitWall || ahead(me(), dir))) G.jump(s);
      G.step(s, { [dir]: true });
    }
    run(0.4, {});
  };
  for (const [cmd, arg, arg2] of moves) {
    if (s.won || s.lost) break;
    // the newer form, a number for the column: ['who', name], ['to', col] / ['hop', col] (walk till its middle is at
    // col, hopping over what blocks), ['hold', dir, secs], ['face', dir], ['jump', dir, secs], ['act', secs]
    if (['who', 'to', 'hop', 'hold', 'face'].includes(cmd) || (cmd === 'jump' && arg) || (cmd === 'act' && arg)) {
      if (cmd === 'who') s.active = arg;
      else if (cmd === 'to' || cmd === 'hop') {
        for (let i = 0; i < 2000 && Math.abs(mid() - arg) > 0.1 && !s.won && !s.lost; i++) { const d = mid() < arg ? 'right' : 'left'; if (cmd === 'hop' && me().ground && me().hitWall) G.jump(s); G.step(s, { [d]: true }); }
        run(0.3, {});
      } else if (cmd === 'hold') run(arg2, { [arg]: true });
      else if (cmd === 'face') run(0.02, { [arg]: true });
      else if (cmd === 'jump') { G.jump(s); run(arg2 || 0.4, { [arg]: true }); }
      else if (cmd === 'act') { G.act(s); run(arg, {}); }
      continue;
    }
    const [name, n] = cmd.split(':');
    if (name === 'right' || name === 'left') run(arg, { [name]: true });
    else if (name === 'wait') run(arg, {});
    else if (name === 'jump') G.jump(s);
    else if (name === 'act') { G.act(s); run(0.05, {}); }
    else if (name === 'switch') G.switchChar(s);
    else if (name === 'to' || name === 'jumpto') walk(+n, name === 'jumpto');
    else if (name === 'pick' || name === 'put') { walk(+n - 1, true); run(0.3, {}); run(0.02, { right: true }); run(0.05, {}); G.act(s); run(0.1, {}); }
  }
  run(1, {});
  return s;
}
module.exports = { G, play };
