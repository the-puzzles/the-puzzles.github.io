# Puzzle Games — CLAUDE.md

## Project structure

Single-page HTML games, each self-contained in one file. No build step, no dependencies beyond Vue 3 CDN.

```
index.html        — game gallery / landing page
<game>.html       — one file per game
manifest.json     — PWA manifest
sw.js             — service worker (saves every game for offline play; see below)
icon.svg          — app icon
theme.js          — hidden Design Lab (site-wide theme layer)
```

## Stack

- **Vue 3** (CDN, `vue.global.js`) — `createApp`, `ref`, `computed`, `setup()` only. No SFCs, no Vite.
- **SVG** for game boards where needed (Sprouts, Morris).
- **Vanilla JS** for game logic — no extra libraries.
- `localStorage` for score/settings persistence per game.

## Adding a new game

1. Create `<game>.html` — copy the shell from an existing game (xo.html is the simplest template).
2. Add a card in `index.html` — follow the exact card pattern: `.card.<game>` class, hover/icon/title/rule-dot/play-btn styles in the `<style>` block.
3. Each game needs: back link → `index.html`, lang toggle (en/he minimum), score bar, status line, mode bar (2p / easy / hard as applicable), new-game + reset-scores buttons.

## Offline

`sw.js` downloads every game when it installs and refreshes them weekly (background sync for the installed app in Chrome/Edge, otherwise on the first online visit after a week). It finds pages through the `href` in each `card-<game>.js` loaded by `index.html`, then the `src`/`href` files each page loads, so a new game needs nothing extra. Files a page only reaches through `fetch()` in code aren't found that way. The gallery's "Save all for offline" button forces a full download (message `'refresh-all'` to the worker).

## Hidden Education section

Private educational games live in the `Education` category (`hidden: true` in `CATEGORIES`). It is only shown after tapping the site title 5 times quickly (toggles `index-edu` in localStorage). Hidden categories are excluded from chips and search.

## Design Lab (hidden)

`theme.js` is loaded by every page right after `common.css`. Holding a page title (`h1`, `.site-title`, `.page-title`) for 2 s opens a panel with palette presets, hue/saturation/contrast filters, background, font, corners, UI size and a Shine style (Glossy / Sparkle, also the "✨ Shiny" preset) for a glossier look. Settings live in localStorage `design-lab` and apply site-wide. Colours are repainted with a full-screen `backdrop-filter` layer, so games need no changes — just include `<script src="theme.js"></script>` in new pages.

If a game names players or pieces by colour ("Orange's turn"), declare those words before `createApp` so the Design Lab renames them to the colour actually shown:

```js
window.DESIGN_COLOR_WORDS = [{ hex: '#f97316', en: 'Orange', he: 'כתום', es: 'Naranja' }, …];
```

Use the piece's real colour (pure `#111111` / `#f1f5f9` for black/white sides). Don't declare words that describe real-world colours (flags, buoys, maps): those must stay true.

Pages whose colours carry real meaning (flags, buoys, navigation lights) add `data-true-colors` to `<html>`: the Design Lab then skips the colour repaint there and only applies font, background, corners, size and shine.

## Chain Reaction share links

Challenges (`#c=`) and solutions (`#s=`) are encoded entirely in the link; see `CHAINREACTION_LINKS.md`. Each part's type is its position in `CODE_TYPES`: only ever append new parts to the end of that list, or links already sent will break. WOW links (`#w=`) are a WOW's position in `SHOWCASES`, so new WOWs also go at the end of that list. Every level has a three-character `id` that saves and solution links (`#s=I<id>`) use: give a new level a new one, and never change or reuse an id.

## Visual conventions

- Dark theme: `background: #0d1117`, text `#c9d1d9`, borders `#30363d / #21262d`.
- Each game picks a unique accent color pair for its two players / brand. Don't reuse another game's colors.
- `--board` or `--cell` CSS custom property controls responsive sizing.
- Fireworks on win — copy `launchFireworks()` from xo.html or morris.html, pass a color palette.
- Status bar height is fixed (`height: 2.2rem`) so layout doesn't shift.
- RTL support via `:dir` attribute — `isRTL = lang === 'he'`. Flip turn/win label order in template.

## AI pattern (minimax games)

- AI plays as player 2 / 'O'. Human is always player 1.
- `mode`: `'2p'` | `'easy'` (random) | `'hard'` (minimax).
- AI move is delayed `~380ms` with `aiThink` flag to block user input during thinking.
- Minimax uses alpha-beta pruning. Cap depth (6–8) for games with large state spaces.
- Evaluation function: win/loss = ±1000; positional heuristics for non-terminal states.

## Sprouts specifics

- SVG board with pan/zoom via `viewBox` manipulation.
- Crossing detection: `curvesProperlyIntersect(pts1, pts2, sharedDots)` — no skip for unrelated curves; 9% parametric skip + DOT_R=30 exclusion near shared dots for shared-endpoint curves.
- Route finding (`findRoute`) tries perpendicular offsets, then absolute corner control points, then large offsets. Prefers midpoints inside the viewport.
- `ensureVisible()` auto-expands viewBox when new dots land off-screen.
- Dead dots: `pointer-events: none`, `dotNear` skips them — so nearby live dots remain tappable on mobile.
- Degree guard in `makeMove`: self-loop costs 2 connections, regular edge costs 1 each end.

## localStorage keys

| Game       | Key           |
|------------|---------------|
| X O        | `xo-save`     |
| Sprouts    | `sprouts-save`|
| Morris     | `morris-save` |
| Mapa Mudo  | `spainmap-save` |
| Banderas   | `spainflags-save` |
| Capitales  | `spaincapitals-save` |
| Ríos       | `spainrivers-save` |
| Relieve    | `spainrelief-save` |
| World Mountains | `worldpeaks-save` |
| World Rivers    | `worldrivers-save` |
| World Capitals  | `worldcapitals-save` |
| World Flags     | `worldflags-save` |
| Sea Signals     | `seasignals-save` |
| Roman Numerals  | `roman-save` |
| Chess           | `chess-save` |
| Chain Reaction  | `chainreaction-save` |
| Moving Day      | `movingday-save` |
| Bike Ride       | `bikeride-save` |
| Pentomino       | `pentomino-save` |
| Tangram         | `tangram-save` |

New games: use `<gamename>-save`.

## Tests

Plain Node, no dependencies (`node --test`, no package.json):

- `node --test 'tests/*.test.js'` — every page's scripts parse; every Chain Reaction level's hint solves it (on the 10 px grid parts snap to) and every WOW runs to its end; links decode to what was encoded. About 2 s. The deploy workflow runs these first and doesn't deploy if they fail.
- `node tests/chainreaction/check-levels.js 21 25` (or `all`, or `--since <git ref>`) — shortcut and forgiveness checks: a level fails if it can be won without a hint part, by one part alone, or with one part standing in for two, or if its hint forgives under 20% of small nudges. Minutes per level. The deploy workflow runs it as its last job, after deploying, for what a push could affect (every level if the engine changed, only edited or new levels otherwise); a manual run of that workflow checks the levels typed into its `levels` box.

`tests/chainreaction/game.js` runs the engine straight from `chainreaction.html` (everything in its script before the Vue app starts), so engine, levels and WOWs must stay above `const { createApp`.

## What NOT to do

- Don't add a build system or package.json.
- Don't split a game across multiple files.
- Don't add TypeScript.
- Don't add comments explaining what code does — only add comments for non-obvious *why*.
