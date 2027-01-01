/* MostraMI service worker — hand-rolled, dependency-free.
 * Strategy:
 *  - navigations: network-first, fall back to the cached app shell (index.html)
 *    so the SPA still boots offline (HashRouter resolves the route client-side).
 *  - mostre.json, sedi.json, orari.json, immagini.json: network-first, fall back to the last cached dataset.
 *  - other same-origin static assets (hashed JS/CSS, fonts, icons, pictures): stale-while-revalidate.
 * URLs are relative to the SW scope, so the app works from any GitHub Pages subpath.
 */
const VERSION = 'v8';
const SHELL_CACHE = `mostrami-shell-${VERSION}`;
const ASSET_CACHE = `mostrami-assets-${VERSION}`;
const DATA_CACHE = `mostrami-data-${VERSION}`;
// Not tied to the version: the pictures already saved survive an update of the app.
const PHOTO_CACHE = 'mostrami-immagini';

// App-shell essentials known by stable name (hashed assets are cached at runtime).
// When an icon changes, raise its ?v= here, in index.html and in the manifest: with
// the same address, browsers keep showing the copy they already have.
const SHELL_ASSETS = [
  './',
  './index.html',
  './manifest.webmanifest?v=2',
  './favicon.svg?v=2',
  './apple-touch-icon.png?v=2',
  './icons/icon-192.png?v=2',
  './icons/icon-512.png?v=2',
  './icons/icon-maskable-512.png?v=2',
];

self.addEventListener('install', (event) => {
  event.waitUntil(
    caches.open(SHELL_CACHE).then((cache) => cache.addAll(SHELL_ASSETS.map((url) => new Request(url, { cache: 'reload' })))).then(() => self.skipWaiting()),
  );
});

self.addEventListener('activate', (event) => {
  const keep = new Set([SHELL_CACHE, ASSET_CACHE, DATA_CACHE, PHOTO_CACHE]);
  event.waitUntil(
    caches.keys()
      .then((keys) => Promise.all(keys.filter((k) => !keep.has(k)).map((k) => caches.delete(k))))
      .then(() => self.clients.claim()),
  );
});

async function networkFirst(request, cacheName, fallbackUrl) {
  const cache = await caches.open(cacheName);
  try {
    const fresh = await fetch(request);
    if (fresh && fresh.ok) cache.put(request, fresh.clone());
    return fresh;
  } catch (err) {
    const cached = await cache.match(request);
    if (cached) return cached;
    if (fallbackUrl) {
      const shell = await caches.match(fallbackUrl);
      if (shell) return shell;
    }
    throw err;
  }
}

async function staleWhileRevalidate(request, cacheName) {
  const cache = await caches.open(cacheName);
  const cached = await cache.match(request);
  const network = fetch(request)
    .then((res) => {
      if (res && res.ok) cache.put(request, res.clone());
      return res;
    })
    .catch(() => null);
  return cached || network || fetch(request);
}

self.addEventListener('fetch', (event) => {
  const { request } = event;
  if (request.method !== 'GET') return;

  const url = new URL(request.url);

  // Cross-origin requests are left to the browser.
  if (url.origin !== self.location.origin) return;

  // App-shell navigations: network-first with offline fallback to index.html.
  if (request.mode === 'navigate') {
    event.respondWith(networkFirst(request, SHELL_CACHE, './index.html'));
    return;
  }

  // Live dataset: always try the network first, keep a copy for offline.
  if (url.pathname.endsWith('/mostre.json') || url.pathname.endsWith('/sedi.json') || url.pathname.endsWith('/orari.json') || url.pathname.endsWith('/immagini.json')) {
    event.respondWith(networkFirst(request, DATA_CACHE));
    return;
  }

  // Everything else same-origin (hashed assets, icons, svg): fast + self-updating.
  event.respondWith(staleWhileRevalidate(request, url.pathname.includes('/immagini/') ? PHOTO_CACHE : ASSET_CACHE));
});
