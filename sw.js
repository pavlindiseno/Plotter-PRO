const cachePrefix = 'plotter-facil-app-';
const cacheName = cachePrefix + '4';
const appScript = './app.mjs?v=10';
const assets = [
  './', './manifest.webmanifest', './install.js?v=2', './style.css?v=6', appScript,
  './engine.mjs?v=8', './contour.mjs?v=3', './plotter-logo.png',
  './icon-192.png', './icon-512.png', './vendor/pdf-lib.js', './vendor/clipper.js',
  './vendor/pdf.mjs', './vendor/pdf.worker.mjs',
];

self.addEventListener('install', (event) => {
  event.waitUntil((async () => {
    const cache = await caches.open(cacheName);
    await cache.addAll(assets.map((asset) => new Request(new URL(asset,self.registration.scope),{cache:'reload'})));
    const home = await cache.match(self.registration.scope);
    if (!(await home?.text())?.includes(appScript)) {
      throw new Error('La página de inicio de esta versión todavía no está disponible.');
    }
    await self.skipWaiting();
  })());
});

self.addEventListener('activate', (event) => {
  event.waitUntil((async () => {
    const keys = await caches.keys();
    await Promise.all(keys.filter((key) => key.startsWith(cachePrefix) && key !== cacheName)
      .map((key) => caches.delete(key)));
    await self.clients.claim();
  })());
});

self.addEventListener('fetch', (event) => {
  const request = event.request;
  if (request.method !== 'GET' || !request.url.startsWith(self.registration.scope)) return;

  event.respondWith((async () => {
    const cache = await caches.open(cacheName);
    if (request.mode === 'navigate') {
      const home = await cache.match(self.registration.scope);
      if (home) return home;
    }
    try {
      return await fetch(request);
    } catch {
      return (await cache.match(request)) ?? Response.error();
    }
  })());
});
