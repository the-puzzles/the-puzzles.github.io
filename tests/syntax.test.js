// Every page's inline scripts and every script file must at least parse.
const test = require('node:test'), assert = require('node:assert'), fs = require('fs'), path = require('path'), vm = require('vm');
const ROOT = path.join(__dirname, '..');

for (const f of fs.readdirSync(ROOT).filter(f => f.endsWith('.html'))) {
  test(`${f}: inline scripts parse`, () => {
    const html = fs.readFileSync(path.join(ROOT, f), 'utf8');
    const scripts = [...html.matchAll(/<script(?![^>]*\bsrc=)[^>]*>([\s\S]*?)<\/script>/g)].map(m => m[1]);
    scripts.forEach((code, k) => assert.doesNotThrow(() => new vm.Script(code, { filename: `${f} script ${k + 1}` })));
  });
}
for (const f of fs.readdirSync(ROOT).filter(f => f.endsWith('.js'))) {
  test(`${f} parses`, () => assert.doesNotThrow(() => new vm.Script(fs.readFileSync(path.join(ROOT, f), 'utf8'), { filename: f })));
}
// the netplay server is an ES module: check it as one (a copy with an .mjs name, so node reads it as a module)
test('worker/index.js parses', () => {
  const os = require('os'), { execFileSync } = require('child_process');
  const tmp = path.join(fs.mkdtempSync(path.join(os.tmpdir(), 'syntax-')), 'index.mjs');
  fs.copyFileSync(path.join(ROOT, 'worker', 'index.js'), tmp);
  assert.doesNotThrow(() => execFileSync(process.execPath, ['--check', tmp], { stdio: 'pipe' }));
});
