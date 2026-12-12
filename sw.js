const CACHE_CDN   = 'puzzles-cdn-v1';   // external libs — cache-first (versioned URLs)
const CACHE_PAGES = 'puzzles-pages-v1'; // our files    — network-first

const CDN_HOSTS = ['unpkg.com', 'cdn.jsdelivr.net'];

// Every game is saved for offline play, not only the ones already opened, and the saved copies are
// refreshed weekly: in the background where the browser allows it (installed app in Chrome/Edge),
// otherwise on the first online visit once a week has passed.
const REFRESH_EVERY = 7 * 24 * 3600 * 1000;
const STAMP = 'refreshed-at';
const BASE = new URL('./', self.location).href;
const isCdn = url => CDN_HOSTS.some(h => url.hostname.includes(h));

// the same-origin and CDN files a page or script loads, by the src/href attributes in its text
function linksIn(text, from) {
  const out = new Set();
  for (const m of text.matchAll(/(?:src|href)="([^"#?]+)"/g)) {
    const url = new URL(m[1], from);
    if ((url.origin === self.location.origin || isCdn(url)) && /\.(html|js|css|json|svg|png)$/.test(url.pathname)) out.add(url.href);
  }
  // game cards name their page as  "href": "xo.html"  or  href: 'splice.html'
  for (const m of text.matchAll(/["']?href["']?\s*:\s*["']([^"']+\.html)["']/g)) out.add(new URL(m[1], from).href);
  return out;
}

let refreshing = null;
// force: also fetch the CDN libraries again, which normally stay as first saved
function refreshAll(force) {
  if (refreshing) return refreshing;
  refreshing = (async () => {
    const pages = await caches.open(CACHE_PAGES), cdn = await caches.open(CACHE_CDN);
    const seen = new Set(), queue = [BASE, BASE + 'index.html'];
    let failed = false;
    while (queue.length) {
      const href = queue.shift();
      if (seen.has(href)) continue;
      seen.add(href);
      const url = new URL(href);
      try {
        if (isCdn(url)) { if (force || !(await cdn.match(href))) { const res = await fetch(href); if (res.ok) await cdn.put(href, res); } continue; }
        const res = await fetch(href, { cache: 'no-cache' });
        if (!res.ok) continue;
        await pages.put(href, res.clone());
        // only pages and the gallery's card scripts lead to more files
        if (/\.html$|\/$|card-[^/]*\.js$/.test(url.pathname)) for (const l of linksIn(await res.text(), href)) if (!seen.has(l)) queue.push(l);
      } catch (err) { failed = true; }
    }
    if (!failed) await pages.put(STAMP, new Response(String(Date.now())));
    return !failed;
  })().finally(() => { refreshing = null; });
  return refreshing;
}
async function refreshIfStale() {
  // background sync is only granted once the site is installed, which can happen any time after the worker started
  try { if (self.registration.periodicSync) await self.registration.periodicSync.register('refresh-all', { minInterval: REFRESH_EVERY }); } catch (err) {}
  const hit = await (await caches.open(CACHE_PAGES)).match(STAMP);
  if (!hit || Date.now() - Number(await hit.text()) > REFRESH_EVERY) await refreshAll();
}

self.addEventListener('install', e => {
  self.skipWaiting();
  // a failed download must not stop the worker from installing; the next online visit retries
  e.waitUntil(refreshAll().catch(() => {}));
});

self.addEventListener('activate', e => {
  e.waitUntil(
    caches.keys().then(keys =>
      Promise.all(
        keys
          .filter(k => k !== CACHE_CDN && k !== CACHE_PAGES)
          .map(k => caches.delete(k))
      )
    ).then(async () => {
      try { if (self.registration.periodicSync) await self.registration.periodicSync.register('refresh-all', { minInterval: REFRESH_EVERY }); } catch (err) {}
    })
  );
  self.clients.claim();
});

// the gallery's "Save all for offline" button, e.g. right before a flight
self.addEventListener('message', e => {
  if (e.data !== 'refresh-all') return;
  e.waitUntil(refreshAll(true).catch(() => false).then(ok => e.source && e.source.postMessage({ type: 'refresh-done', ok })));
});

self.addEventListener('periodicsync', e => {
  if (e.tag === 'refresh-all') e.waitUntil(refreshAll().catch(() => {}));
});

self.addEventListener('fetch', e => {
  if (e.request.method !== 'GET') return;

  const url = new URL(e.request.url);

  // CDN libraries: cache-first (URLs are pinned to a version and never mutate)
  if (CDN_HOSTS.some(h => url.hostname.includes(h))) {
    e.respondWith(
      caches.open(CACHE_CDN).then(cache =>
        cache.match(e.request).then(hit => {
          if (hit) return hit;
          return fetch(e.request).then(res => {
            cache.put(e.request, res.clone());
            return res;
          });
        })
      )
    );
    return;
  }

  // Our own pages/assets: network-first so updates are always delivered.
  // Cache is only used as an offline fallback.
  if (url.origin === self.location.origin) {
    e.respondWith(
      caches.open(CACHE_PAGES).then(cache =>
        fetch(e.request)
          .then(res => {
            cache.put(e.request, res.clone());
            // opening a page online also catches up on the weekly refresh, for browsers without background sync
            if (e.request.mode === 'navigate') e.waitUntil(refreshIfStale().catch(() => {}));
            return res;
          })
          .catch(() => cache.match(e.request, { ignoreSearch: e.request.mode === 'navigate' }))
      )
    );
  }
});
