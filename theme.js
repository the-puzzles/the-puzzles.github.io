// Design Lab: a hidden, site-wide theme layer. Hold any page's title for 2 seconds to open it.
// Games hard-code their colours, so instead of editing each game this repaints whatever is on
// screen with a backdrop filter, and overrides fonts, background, corners and size globally.
(function () {
  const KEY = 'design-lab';
  const TITLE_SEL = 'h1, .site-title, .page-title';
  const HOLD_MS = 2000;

  const DEFAULTS = { hue: 0, sat: 100, contrast: 100, bright: 100, sepia: 0, gray: 0, invert: 0, bg: 'orig', font: 'orig', corners: 'orig', size: 100, shine: 'off' };
  // Pages whose colours carry meaning (flags, buoys, navigation lights) opt out of the repaint.
  const TRUE_COLORS = document.documentElement.hasAttribute('data-true-colors');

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
    { id: 'shiny',   name: '✨ Shiny',  v: { shine: 'sparkle' } },
  ];

  const GLOSS = `
    body { background-image: radial-gradient(900px 560px at 6% -10%, rgba(88,166,255,.32), transparent 62%),
      radial-gradient(800px 520px at 106% 4%, rgba(236,72,153,.28), transparent 62%),
      radial-gradient(1000px 640px at 50% 118%, rgba(163,230,53,.18), transparent 62%) !important;
      background-attachment: fixed !important; }
    button, .btn, .mode-btn, .lang-btn, .chip, .play-btn, .tab, .lv-btn {
      background-image: linear-gradient(180deg, rgba(255,255,255,.30), rgba(255,255,255,.06) 48%, rgba(0,0,0,.18) 100%) !important;
      box-shadow: inset 0 1px 0 rgba(255,255,255,.45), inset 0 -2px 6px rgba(0,0,0,.25), 0 6px 18px rgba(0,0,0,.45), 0 0 14px rgba(120,170,255,.18);
      text-shadow: 0 1px 2px rgba(0,0,0,.45);
      transition: transform .15s, box-shadow .2s, filter .2s; }
    button:hover:not(:disabled), .btn:hover, .mode-btn:hover, .play-btn:hover, .lv-btn:hover {
      transform: translateY(-2px); filter: brightness(1.2) saturate(1.2);
      box-shadow: inset 0 1px 0 rgba(255,255,255,.55), 0 10px 26px rgba(0,0,0,.5), 0 0 24px rgba(140,190,255,.45); }
    .card, [class*="score-item"], [class*="goal-card"], [class*="tray-item"], [class*="panel"], .board, .tablet, .preview, .learn-card, .opt {
      background-image: linear-gradient(160deg, rgba(255,255,255,.10), rgba(255,255,255,0) 45%) !important;
      border-color: rgba(255,255,255,.18) !important;
      box-shadow: inset 0 1px 0 rgba(255,255,255,.22), 0 14px 34px rgba(0,0,0,.55), 0 0 22px rgba(140,180,255,.14) !important; }
    h1, .site-title { filter: drop-shadow(0 0 10px rgba(255,255,255,.35)) drop-shadow(0 0 26px rgba(140,180,255,.35)); }`;
  // Sparkle drops the dark theme: a vivid moving gradient with frosted-glass cards on top.
  // The tones stay mid-dark so the games' light text keeps its contrast.
  const SPARKLE = GLOSS + `
    html, body { background-color: #4c1d95 !important; }
    body { background-image: linear-gradient(125deg, #6d28d9, #be185d, #c2410c, #0f766e, #1d4ed8, #6d28d9) !important;
      background-size: 400% 400% !important; animation: dl-aurora 24s ease-in-out infinite; background-attachment: fixed !important; }
    @keyframes dl-aurora { 0% { background-position: 0% 50%; } 50% { background-position: 100% 50%; } 100% { background-position: 0% 50%; } }
    .card, .tile, [class*="score-item"], [class*="goal-card"], [class*="tray-item"], [class*="panel"], .tablet, .learn-card, .opt, input, select, textarea {
      background-color: rgba(30,6,50,.30) !important;
      background-image: linear-gradient(160deg, rgba(255,255,255,.24), rgba(255,255,255,.02) 50%) !important;
      border-color: rgba(255,255,255,.35) !important;
      -webkit-backdrop-filter: blur(10px) saturate(1.4); backdrop-filter: blur(10px) saturate(1.4);
      box-shadow: inset 0 1px 0 rgba(255,255,255,.4), 0 12px 30px rgba(30,0,60,.35) !important; }
    button, .btn, .mode-btn, .lang-btn, .chip, .play-btn, .tab, .lv-btn {
      background-color: rgba(255,255,255,.16) !important; border-color: rgba(255,255,255,.45) !important; color: #fff !important; }
    .active, .mode-btn.active, .lang-btn.active, .lv-btn.active, .tab.active, .chip.active {
      background-color: rgba(255,255,255,.34) !important; border-color: #fff !important;
      box-shadow: 0 0 0 2px rgba(255,255,255,.35), 0 0 22px rgba(255,255,255,.45) !important; }
    p, .tagline, .help, .status, label, small, .score-label, .site-sub, .tile-tagline, .card-tagline, .category-label,
    .back-link, .home-btn, .reset-link, a.how-to, input::placeholder { color: rgba(255,255,255,.88) !important; }
    h1, .site-title { background-size: 220% auto !important; animation: dl-shimmer 4s linear infinite;
      filter: drop-shadow(0 2px 0 rgba(0,0,0,.35)) drop-shadow(0 0 18px rgba(255,255,255,.45)); }
    @keyframes dl-shimmer { to { background-position: 220% center; } }
    .tile-title, .card-title, .goal-card b, h2 { filter: drop-shadow(0 1px 0 rgba(0,0,0,.7)) drop-shadow(0 0 5px rgba(0,0,0,.45)); }
    button, .btn, .mode-btn, .play-btn, .lv-btn { position: relative; overflow: hidden; }
    button::after, .btn::after, .mode-btn::after, .play-btn::after, .lv-btn::after {
      content: ''; position: absolute; inset: 0; pointer-events: none; border-radius: inherit;
      background: linear-gradient(105deg, transparent 30%, rgba(255,255,255,.6) 50%, transparent 70%);
      transform: translateX(-130%); animation: dl-sheen 3.8s ease-in-out infinite; }
    @keyframes dl-sheen { 0%, 62% { transform: translateX(-130%); } 100% { transform: translateX(130%); } }
    .card:hover, .tile:hover, [class*="tray-item"]:hover { box-shadow: inset 0 1px 0 rgba(255,255,255,.5), 0 16px 40px rgba(30,0,60,.45), 0 0 30px rgba(255,255,255,.35) !important; }
    /* Phones: a still gradient and no blur keep scrolling smooth and save battery. */
    @media (hover: none) and (pointer: coarse), (max-width: 700px) {
      body { animation: none !important; background-size: 100% 100% !important; }
      .card, .tile, [class*="score-item"], [class*="goal-card"], [class*="tray-item"], [class*="panel"], .tablet, .learn-card, .opt, input, select, textarea {
        -webkit-backdrop-filter: none !important; backdrop-filter: none !important; background-color: rgba(30,6,50,.42) !important; }
      button::after, .btn::after, .mode-btn::after, .play-btn::after, .lv-btn::after { animation-duration: 7s; }
    }
    @media (prefers-reduced-motion: reduce) {
      body, h1, .site-title { animation: none !important; }
      button::after, .btn::after, .mode-btn::after, .play-btn::after, .lv-btn::after { display: none !important; }
    }`;
  const SHINES = { off: '', gloss: GLOSS, sparkle: SPARKLE };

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
    if (TRUE_COLORS) return '';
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

  /* ── Colour words ──────────────────────────────────────────────────
     A game that names players or pieces by colour declares them, e.g.
       window.DESIGN_COLOR_WORDS = [{ hex: '#f97316', en: 'Orange', he: 'כתום', es: 'Naranja' }, …]
     and while a filter is on, those words are renamed to whatever colour is now shown.
     It's opt-in because elsewhere colour words describe the real world (flags, buoys)
     and must stay true. */

  // CSS filter functions as sRGB matrices, per the Filter Effects spec, applied in the same order.
  function filterRgb(rgb) {
    let [r, g, b] = rgb;
    const clamp = v => Math.min(1, Math.max(0, v));
    const mat = m => { [r, g, b] = [m[0] * r + m[1] * g + m[2] * b, m[3] * r + m[4] * g + m[5] * b, m[6] * r + m[7] * g + m[8] * b].map(clamp); };
    if (s.invert) { const a = s.invert / 100; [r, g, b] = [r, g, b].map(v => a * (1 - v) + (1 - a) * v); }
    if (s.hue) {
      const t = s.hue * Math.PI / 180, c = Math.cos(t), n = Math.sin(t);
      mat([.213 + c * .787 - n * .213, .715 - c * .715 - n * .715, .072 - c * .072 + n * .928,
           .213 - c * .213 + n * .143, .715 + c * .285 + n * .140, .072 - c * .072 - n * .283,
           .213 - c * .213 - n * .787, .715 - c * .715 + n * .715, .072 + c * .928 + n * .072]);
    }
    if (s.sat !== 100) {
      const k = s.sat / 100;
      mat([.213 + .787 * k, .715 - .715 * k, .072 - .072 * k, .213 - .213 * k, .715 + .285 * k, .072 - .072 * k, .213 - .213 * k, .715 - .715 * k, .072 + .928 * k]);
    }
    if (s.contrast !== 100) { const k = s.contrast / 100; [r, g, b] = [r, g, b].map(v => clamp((v - .5) * k + .5)); }
    if (s.bright !== 100) { const k = s.bright / 100; [r, g, b] = [r, g, b].map(v => clamp(v * k)); }
    if (s.sepia) {
      const a = 1 - s.sepia / 100;
      mat([.393 + .607 * a, .769 - .769 * a, .189 - .189 * a, .349 - .349 * a, .686 + .314 * a, .168 - .168 * a, .272 - .272 * a, .534 - .534 * a, .131 + .869 * a]);
    }
    if (s.gray) {
      const a = 1 - s.gray / 100;
      mat([.2126 + .7874 * a, .7152 - .7152 * a, .0722 - .0722 * a, .2126 - .2126 * a, .7152 + .2848 * a, .0722 - .0722 * a, .2126 - .2126 * a, .7152 - .7152 * a, .0722 + .9278 * a]);
    }
    return [r, g, b];
  }

  function hexRgb(hex) {
    const h = hex.replace('#', '');
    const f = h.length === 3 ? h.split('').map(c => c + c) : h.match(/../g);
    return f.map(x => parseInt(x, 16) / 255);
  }

  function category([r, g, b]) {
    const max = Math.max(r, g, b), min = Math.min(r, g, b), l = (max + min) / 2, d = max - min;
    const sat = d === 0 ? 0 : d / (1 - Math.abs(2 * l - 1));
    if (l < .13) return 'black';
    if (sat < .18 || d < .14) return l > .75 ? 'white' : l < .25 ? 'black' : 'gray';
    let h = max === r ? ((g - b) / d) % 6 : max === g ? (b - r) / d + 2 : (r - g) / d + 4;
    h = (h * 60 + 360) % 360;
    if ((h < 50) && l < .32) return 'brown';
    if (h < 14 || h >= 340) return l > .72 ? 'pink' : 'red';
    if (h < 42) return 'orange';
    if (h < 66) return 'yellow';
    if (h < 160) return 'green';
    if (h < 186) return 'teal';
    if (h < 200) return 'cyan';
    if (h < 250) return 'blue';
    if (h < 290) return 'purple';
    return 'pink';
  }

  // es: [singular, feminine plural] because chess-like games name sides "Blancas" / "Negras".
  const NAMES = {
    red:    { en: 'Red',    he: 'אדום',   es: ['Rojo', 'Rojas'] },
    orange: { en: 'Orange', he: 'כתום',   es: ['Naranja', 'Naranjas'] },
    yellow: { en: 'Yellow', he: 'צהוב',   es: ['Amarillo', 'Amarillas'] },
    green:  { en: 'Green',  he: 'ירוק',   es: ['Verde', 'Verdes'] },
    teal:   { en: 'Teal',   he: 'טורקיז', es: ['Turquesa', 'Turquesas'] },
    cyan:   { en: 'Cyan',   he: 'תכלת',   es: ['Cian', 'Cianes'] },
    blue:   { en: 'Blue',   he: 'כחול',   es: ['Azul', 'Azules'] },
    purple: { en: 'Purple', he: 'סגול',   es: ['Morado', 'Moradas'] },
    pink:   { en: 'Pink',   he: 'ורוד',   es: ['Rosa', 'Rosas'] },
    brown:  { en: 'Brown',  he: 'חום',    es: ['Marrón', 'Marrones'] },
    gray:   { en: 'Gray',   he: 'אפור',   es: ['Gris', 'Grises'] },
    white:  { en: 'White',  he: 'לבן',    es: ['Blanco', 'Blancas'] },
    black:  { en: 'Black',  he: 'שחור',   es: ['Negro', 'Negras'] },
  };

  function matchCase(word, model) {
    if (model === model.toUpperCase() && model !== model.toLowerCase()) return word.toUpperCase();
    if (model[0] === model[0].toLowerCase()) return word.toLowerCase();
    return word;
  }

  let wordTable = null, wordRe = null;
  function buildWords() {
    const list = window.DESIGN_COLOR_WORDS;
    if (!Array.isArray(list) || !list.length) return false;
    wordTable = new Map();
    for (const w of list) {
      for (const lang of ['en', 'he', 'es']) {
        if (!w[lang]) continue;
        wordTable.set(w[lang].toLowerCase(), { hex: w.hex, lang, plural: lang === 'es' && /as$/i.test(w[lang]) });
      }
    }
    const alts = [...wordTable.keys()].sort((a, b) => b.length - a.length).map(k => k.replace(/[.*+?^${}()|[\]\\]/g, '\\$&'));
    wordRe = new RegExp(`(?<![\\p{L}])(${alts.join('|')})(?![\\p{L}])`, 'giu');
    return true;
  }

  // hex → new colour category, or null to keep the game's word: either the colour still reads the
  // same (keeps nice names like Amber or Violet), or another declared colour lands on the same name,
  // where renaming would make two players indistinguishable (e.g. both "Gray" in Mono).
  function targets() {
    const hexes = [...new Set([...wordTable.values()].map(e => e.hex.toLowerCase()))];
    const after = new Map(hexes.map(h => [h, category(filterRgb(hexRgb(h)))]));
    const out = new Map();
    for (const h of hexes) {
      const a = after.get(h);
      const clash = hexes.some(o => o !== h && after.get(o) === a);
      out.set(h, clash || a === category(hexRgb(h)) ? null : a);
    }
    return out;
  }

  function rename(text, map) {
    if (!filterString()) return text;
    return text.replace(wordRe, m => {
      const e = wordTable.get(m.toLowerCase());
      const after = map.get(e.hex.toLowerCase());
      if (!after) return m;
      const n = NAMES[after][e.lang];
      return matchCase(Array.isArray(n) ? n[e.plural ? 1 : 0] : n, m);
    });
  }

  // Remember each node's original text so renaming is always done from the source and can be undone.
  const origText = new WeakMap();
  const ATTRS = ['title', 'aria-label', 'placeholder'];
  function relabelNode(node, get, set, key, map) {
    let rec = origText.get(node);
    if (!rec) origText.set(node, rec = {});
    const cur = get();
    const src = rec[key] && cur === rec[key].shown ? rec[key].orig : cur;
    const out = rename(src, map);
    rec[key] = { orig: src, shown: out };
    if (out !== cur) set(out);
  }
  function relabel() {
    if (!wordTable && !buildWords()) return;
    const map = targets();
    const walker = document.createTreeWalker(document.body, NodeFilter.SHOW_TEXT);
    for (let n = walker.nextNode(); n; n = walker.nextNode()) {
      const p = n.parentNode;
      if (!p || !p.closest || p.closest('#design-lab, script, style')) continue;
      relabelNode(n, () => n.nodeValue, v => { n.nodeValue = v; }, 'text', map);
    }
    for (const a of ATTRS) {
      document.body.querySelectorAll(`[${a}]`).forEach(elm => {
        if (!elm.closest('#design-lab')) relabelNode(elm, () => elm.getAttribute(a), v => elm.setAttribute(a, v), a, map);
      });
    }
  }
  let relabelQueued = false;
  function queueRelabel() {
    if (relabelQueued) return;
    relabelQueued = true;
    requestAnimationFrame(() => { relabelQueued = false; relabel(); });
  }
  function watchText() {
    if (!buildWords()) return;
    new MutationObserver(queueRelabel).observe(document.body, { subtree: true, childList: true, characterData: true, attributes: true, attributeFilter: ATTRS });
    queueRelabel();
  }

  function apply() {
    let css = `${TITLE_SEL} { -webkit-touch-callout: none; -webkit-user-select: none; user-select: none; }`;
    if (BGS[s.bg]) css += `html, body { background: ${BGS[s.bg]} !important; }`;
    if (FONTS[s.font]) css += `body, button, input, select, textarea { font-family: ${FONTS[s.font]} !important; }`;
    if (s.corners === 'square') css += `*, *::before, *::after { border-radius: 0 !important; }`;
    if (s.corners === 'pill') css += `button, .btn, .mode-btn, .lang-btn, .chip, input { border-radius: 999px !important; }`;
    if (s.size !== 100) css += `html { zoom: ${s.size / 100}; }`;
    css += SHINES[s.shine] || '';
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
    if (wordTable) queueRelabel();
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
    ['shine', 'Shine', { off: 'Off (classic)', gloss: 'Glossy (dark)', sparkle: 'Sparkle (colourful)' }],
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
      el('div', { className: 'dl-note', textContent: 'Applies to every game on this device. Hold a title for 2 s to reopen.' +
        (TRUE_COLORS ? ' Colours stay true on this page: they carry real meaning here.' : '') }));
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
  // Games declare DESIGN_COLOR_WORDS in their own scripts at the end of <body>, so wait for those.
  const ready = () => { apply(); watchText(); };
  if (document.readyState === 'loading') document.addEventListener('DOMContentLoaded', ready);
  else ready();
})();
