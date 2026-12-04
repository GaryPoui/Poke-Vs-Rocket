const CACHE_PREFIX = 'pvr-kanto-';
const cacheName = CACHE_PREFIX + BUILD_VERSION;
const scope = self.registration.scope;
const index = new URL('index.html', scope).href;
const assetDirectory = new URL('assets/', scope).href;
const assets = new Set(PRECACHE.map((path) => new URL(path, scope).href));

self.addEventListener('install', (event) => {
  event.waitUntil((async () => {
    const cache = await caches.open(cacheName);
    try {
      await cache.addAll([...assets].map((url) => new Request(url, { cache: 'reload' })));
    } catch (error) {
      await caches.delete(cacheName);
      throw error;
    }
    await self.skipWaiting();
  })());
});

self.addEventListener('activate', (event) => {
  event.waitUntil((async () => {
    const old = (await caches.keys()).filter((key) => key.startsWith(CACHE_PREFIX) && key !== cacheName);
    // A legacy browser can have both a controlling build and a downloaded update waiting.
    await Promise.all(old.slice(0, -2).map((key) => caches.delete(key)));
    await self.clients.claim();
  })());
});

async function navigationResponse(request) {
  const network = await fetch(request, { cache: 'no-cache' }).catch(() => undefined);
  if (network && network.status < 500) return network;
  const cache = await caches.open(cacheName);
  return (await cache.match(index)) ?? network ?? Response.error();
}

async function assetResponse(request) {
  const cache = await caches.open(cacheName);
  const current = await cache.match(request, { ignoreVary: true });
  if (current) return current;
  if (request.url.startsWith(assetDirectory)) {
    const previous = (await caches.keys())
      .filter((key) => key.startsWith(CACHE_PREFIX) && key !== cacheName).slice(-2).reverse();
    const matches = await Promise.all(previous.map((name) =>
      caches.match(request, { cacheName: name, ignoreVary: true })));
    const cached = matches.find(Boolean);
    if (cached) return cached;
  }
  return fetch(request);
}

self.addEventListener('fetch', (event) => {
  const { request } = event;
  if (request.method !== 'GET') return;
  const page = request.mode === 'navigate' ? new URL(request.url) : null;
  if (page) page.search = '';
  if (page && (page.href === scope || page.href === index)) {
    event.respondWith(navigationResponse(request));
  } else if (assets.has(request.url) || request.url.startsWith(assetDirectory)) {
    event.respondWith(assetResponse(request));
  }
});
