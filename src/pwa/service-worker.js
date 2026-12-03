const CACHE_PREFIX = 'pvr-kanto-';
const cacheName = CACHE_PREFIX + BUILD_VERSION;
const scope = self.registration.scope;
const index = new URL('index.html', scope).href;
const assets = new Set(PRECACHE.map((path) => new URL(path, scope).href));

self.addEventListener('install', (event) => {
  event.waitUntil(caches.open(cacheName).then((cache) => cache.addAll(
    [...assets].map((url) => new Request(url, { cache: 'reload' })),
  )));
});

self.addEventListener('activate', (event) => {
  event.waitUntil((async () => {
    const old = (await caches.keys()).filter((key) => key.startsWith(CACHE_PREFIX) && key !== cacheName);
    await Promise.all(old.map((key) => caches.delete(key)));
    await self.clients.claim();
  })());
});

self.addEventListener('fetch', (event) => {
  const { request } = event;
  if (request.method !== 'GET') return;
  const page = request.mode === 'navigate' ? new URL(request.url) : null;
  if (page) page.search = '';
  if (page && (page.href === scope || page.href === index)) {
    event.respondWith(caches.open(cacheName).then(async (cache) => (await cache.match(index)) ?? fetch(request)));
  } else if (assets.has(request.url)) {
    event.respondWith(caches.open(cacheName).then(async (cache) =>
      (await cache.match(request.url, { ignoreVary: true })) ?? fetch(request)));
  }
});
