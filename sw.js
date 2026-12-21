const VERSION = '1.8.0';
const CACHE = 'phasmo-hunter-v' + VERSION + ':' + self.registration.scope;
const modules = ['app', 'data', 'engine', 'timer', 'modifiers', 'difficulty'];
const files = [
  './', './index.html', './sources.html', './manifest.webmanifest', './assets/icon.svg',
  './assets/style.css?v=' + VERSION, ...modules.map(name => './assets/' + name + '.js?v=' + VERSION)
];
const allowed = new Set(files.map(path => new URL(path, self.registration.scope).href));

self.addEventListener('install', event => event.waitUntil((async () => {
  const cache = await caches.open(CACHE);
  await cache.addAll([...allowed].map(url => new Request(url, {cache: 'reload'})));
  await self.skipWaiting();
})()));

self.addEventListener('activate', event => event.waitUntil((async () => {
  await self.clients.claim();
  for (const key of await caches.keys()) {
    if (key !== CACHE && key.startsWith('phasmo-hunter-v') && key.endsWith(':' + self.registration.scope)) {
      await caches.delete(key);
    }
  }
})()));

self.addEventListener('fetch', event => {
  const request = event.request;
  if (request.method !== 'GET' || !allowed.has(request.url)) return;
  event.respondWith((async () => {
    const cache = await caches.open(CACHE);
    const cached = await cache.match(request);
    if (cached && new URL(request.url).searchParams.get('v') === VERSION) return cached;
    try {
      const response = await fetch(request, {cache: 'no-cache'});
      if (response.ok) return response;
      return cached || response;
    } catch (error) {
      if (cached) return cached;
      throw error;
    }
  })());
});
