// Design Lab: a hidden, site-wide theme layer. Hold any page's title for 2 seconds to open it.
// Games hard-code their colours, so instead of editing each game this repaints whatever is on
// screen with a backdrop filter, and overrides fonts, background, corners and size globally.
(function () {
  const KEY = 'design-lab';
  const TITLE_SEL = 'h1, .site-title, .page-title';
  const HOLD_MS = 2000;

  const DEFAULTS = { hue: 0, sat: 100, contrast: 100, bright: 100, sepia: 0, gray: 0, invert: 0, bg: 'orig', font: 'orig', corners: 'orig', size: 100 };

  const PRESETS = [
    { id: 'orig',    name: 'Original', v: {} },
    { id: 'ocean',   name: 'Ocean',    v: { hue: 160, sat: 110 } },
    { id: 'sunset',  name: 'Sunset',   v: { hue: -45, sat: 135, bg: 'plum' } },
    { id: 'forest',  name: 'Forest',   v: { hue: 85, sat: 90, bg: 'forest' } },
    { id: 'neon',    name: 'Neon',     v: { sat: 190, contrast: 115, bg: 'black' } },
    { id: 'vintage', name: 'Vintage',  v: { sepia: 55, sat: 80, bg: 'espresso', font: 'serif' } },
    { id: 'mono',    name: 'Mono',     v: { gray: 100, contrast: 110, font: 'mono' } },
    // Inverting and turning the hue back 180° gives a light page with roughly the original colours.
    { id: 'day',     name: 'Daylight', v: { invert: 100, hue: 180 } },
    { id: 'candy',   name: 'Candy',    v: { hue: -100, sat: 160, font: 'round', corners: 'pill' } },
  ];

  const BGS = { orig: null, black: '#000000', navy: '#0a1630', plum: '#1c0f26', forest: '#0c1a12', espresso: '#1b130c', slate: '#1e2430' };
  const FONTS = {
    orig: null,
    serif: "Georgia, 'Times New Roman', serif",
    round: "ui-rounded, 'SF Pro Rounded', 'Nunito', 'Varela Round', 'Segoe UI', system-ui, sans-serif",
    mono: "ui-monospace, 'SF Mono', 'Cascadia Code', Menlo, Consolas, monospace",
    playful: "'Comic Sans MS', 'Comic Neue', 'Chalkboard SE', cursive",
    narrow: "'Arial Narrow', 'Roboto Condensed', 'Helvetica Neue', sans-serif",
  };

  let s = load();

  function load() {
    try { return { ...DEFAULTS, ...JSON.parse(localStorage.getItem(KEY) || '{}') }; }
    catch { return { ...DEFAULTS }; }
  }
  function save() {
    try { localStorage.setItem(KEY, JSON.stringify(s)); } catch {}
  }

  const styleEl = document.createElement('style');
  styleEl.id = 'design-lab-style';
  document.head.appendChild(styleEl);
  let veil = null;

  function filterString() {
    const f = [];
    if (s.invert) f.push(`invert(${s.invert}%)`);
    if (s.hue) f.push(`hue-rotate(${s.hue}deg)`);
    if (s.sat !== 100) f.push(`saturate(${s.sat}%)`);
    if (s.contrast !== 100) f.push(`contrast(${s.contrast}%)`);
    if (s.bright !== 100) f.push(`brightness(${s.bright}%)`);
    if (s.sepia) f.push(`sepia(${s.sepia}%)`);
    if (s.gray) f.push(`grayscale(${s.gray}%)`);
    return f.join(' ');
  }

  function apply() {
    let css = `${TITLE_SEL} { -webkit-touch-callout: none; -webkit-user-select: none; user-select: none; }`;
    if (BGS[s.bg]) css += `html, body { background: ${BGS[s.bg]} !important; }`;
    if (FONTS[s.font]) css += `body, button, input, select, textarea { font-family: ${FONTS[s.font]} !important; }`;
    if (s.corners === 'square') css += `*, *::before, *::after { border-radius: 0 !important; }`;
    if (s.corners === 'pill') css += `button, .btn, .mode-btn, .lang-btn, .chip, input { border-radius: 999px !important; }`;
    if (s.size !== 100) css += `html { zoom: ${s.size / 100}; }`;
    styleEl.textContent = css;

    const f = filterString();
    if (f && document.body) {
      if (!veil) {
        veil = document.createElement('div');
        veil.style.cssText = 'position:fixed;inset:0;pointer-events:none;z-index:2147483000;';
        document.body.appendChild(veil);
      }
      veil.style.backdropFilter = veil.style.webkitBackdropFilter = f;
    } else if (veil) {
      veil.remove();
      veil = null;
    }
    if (panel) syncPanel();
  }

  /* ── Panel ─────────────────────────────────────────────────────── */
  let panel = null;
  const SLIDERS = [
    ['hue', 'Hue', -180, 180, '°'], ['sat', 'Saturation', 0, 250, '%'], ['contrast', 'Contrast', 60, 160, '%'],
    ['bright', 'Brightness', 60, 140, '%'], ['sepia', 'Sepia', 0, 100, '%'], ['gray', 'Grayscale', 0, 100, '%'],
    ['invert', 'Invert', 0, 100, '%'], ['size', 'UI size', 80, 130, '%'],
  ];
  const SELECTS = [
    ['bg', 'Background', { orig: 'Original', black: 'Pitch black', navy: 'Navy', plum: 'Plum', forest: 'Forest', espresso: 'Espresso', slate: 'Slate' }],
    ['font', 'Font', { orig: 'Original', serif: 'Serif', round: 'Rounded', mono: 'Monospace', playful: 'Playful', narrow: 'Narrow' }],
    ['corners', 'Corners', { orig: 'Original', square: 'Square everything', pill: 'Pill buttons' }],
  ];

  function el(tag, attrs, ...kids) {
    const e = document.createElement(tag);
    Object.assign(e, attrs || {});
    for (const k of kids) e.append(k);
    return e;
  }

  function buildPanel() {
    const css = el('style', { textContent: `
      #design-lab { position: fixed; z-index: 2147483600; inset: auto 0 0 0; margin: 0 auto; max-width: 460px;
        max-height: 78vh; overflow: auto; background: #161b22f2; color: #c9d1d9; border: 1px solid #30363d;
        border-radius: 16px 16px 0 0; padding: 14px 16px 18px; font: 13px 'Segoe UI', system-ui, sans-serif;
        box-shadow: 0 -10px 40px rgba(0,0,0,.6); backdrop-filter: blur(8px); direction: ltr; zoom: 1; }
      #design-lab * { font-family: inherit; }
      #design-lab h3 { margin: 0 0 10px; font-size: 15px; color: #e6edf3; display: flex; justify-content: space-between; align-items: center; }
      #design-lab .dl-presets { display: flex; flex-wrap: wrap; gap: 6px; margin-bottom: 12px; }
      #design-lab button { background: #0d1117; color: #c9d1d9; border: 1px solid #30363d; border-radius: 8px;
        padding: 5px 10px; font-size: 12px; font-weight: 600; cursor: pointer; }
      #design-lab button:hover { border-color: #8b949e; }
      #design-lab .dl-row { display: grid; grid-template-columns: 84px 1fr 44px; align-items: center; gap: 8px; margin: 5px 0; }
      #design-lab .dl-row span:last-child { text-align: right; color: #8b949e; font-variant-numeric: tabular-nums; }
      #design-lab input[type=range] { width: 100%; accent-color: #58a6ff; }
      #design-lab select { grid-column: span 2; background: #0d1117; color: #c9d1d9; border: 1px solid #30363d; border-radius: 6px; padding: 4px; }
      #design-lab .dl-foot { display: flex; gap: 8px; justify-content: flex-end; margin-top: 12px; }
      #design-lab .dl-note { color: #6e7681; font-size: 11px; margin-top: 8px; }
    ` });
    const presets = el('div', { className: 'dl-presets' },
      ...PRESETS.map(p => el('button', { textContent: p.name, onclick: () => { s = { ...DEFAULTS, ...p.v }; save(); apply(); } })));
    const rows = SLIDERS.map(([k, label, min, max, unit]) => {
      const out = el('span');
      const input = el('input', { type: 'range', min, max, step: 1, oninput: () => { s[k] = +input.value; save(); apply(); } });
      input.dataset.key = k;
      out.dataset.out = k;
      out.dataset.unit = unit;
      return el('label', { className: 'dl-row' }, el('span', { textContent: label }), input, out);
    });
    const selects = SELECTS.map(([k, label, opts]) => {
      const sel = el('select', { onchange: () => { s[k] = sel.value; save(); apply(); } },
        ...Object.entries(opts).map(([v, t]) => el('option', { value: v, textContent: t })));
      sel.dataset.key = k;
      return el('label', { className: 'dl-row' }, el('span', { textContent: label }), sel);
    });
    const close = el('button', { textContent: '✕', onclick: closePanel });
    panel = el('div', { id: 'design-lab' },
      css,
      el('h3', {}, el('span', { textContent: '🎨 Design Lab' }), close),
      presets, ...rows, ...selects,
      el('div', { className: 'dl-foot' },
        el('button', { textContent: 'Reset', onclick: () => { s = { ...DEFAULTS }; save(); apply(); } }),
        el('button', { textContent: 'Done', onclick: closePanel })),
      el('div', { className: 'dl-note', textContent: 'Applies to every game on this device. Hold a title for 2 s to reopen.' }));
    document.body.appendChild(panel);
    syncPanel();
  }

  function syncPanel() {
    panel.style.zoom = 100 / s.size;
    panel.querySelectorAll('[data-key]').forEach(i => { i.value = s[i.dataset.key]; });
    panel.querySelectorAll('[data-out]').forEach(o => { o.textContent = s[o.dataset.out] + o.dataset.unit; });
  }
  function openPanel() { if (!panel) buildPanel(); }
  function closePanel() { if (panel) { panel.remove(); panel = null; } }

  /* ── Long-press on the page title ──────────────────────────────── */
  let holdTimer = null, startX = 0, startY = 0;
  function cancelHold() { clearTimeout(holdTimer); holdTimer = null; }
  document.addEventListener('pointerdown', e => {
    if (!e.target.closest || !e.target.closest(TITLE_SEL)) return;
    startX = e.clientX; startY = e.clientY;
    cancelHold();
    holdTimer = setTimeout(() => {
      holdTimer = null;
      if (navigator.vibrate) navigator.vibrate(30);
      openPanel();
    }, HOLD_MS);
  });
  document.addEventListener('pointermove', e => {
    if (holdTimer && Math.hypot(e.clientX - startX, e.clientY - startY) > 12) cancelHold();
  });
  ['pointerup', 'pointercancel'].forEach(t => document.addEventListener(t, cancelHold));
  document.addEventListener('contextmenu', e => { if (e.target.closest && e.target.closest(TITLE_SEL)) e.preventDefault(); });

  apply();
  if (!document.body) document.addEventListener('DOMContentLoaded', apply);
})();
