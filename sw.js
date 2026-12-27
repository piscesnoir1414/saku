const CACHE = 'saku-shell-1.0.0-rc.2';
const ASSETS = ['./', './index.html', './styles.css', './app.js', './personalization.js', './data.js', './data-view.js', './domain.js', './storage.js', './manifest.webmanifest', './icons/icon.svg', './icons/icon-192.png', './icons/icon-512.png', './icons/apple-touch-icon.png', './icons/favicon-32.png', './icons/favicon-48.png', ...['dana','gopay','shopeepay','ovo','linkaja','bca','bri','mandiri','bni','bsi','cimb','seabank','jago','blu','superbank'].map(name => `./icons/${name}.png`)];
self.addEventListener('install', event => {
  // The previous release can still be fresh in the browser's HTTP cache.
  const requests = ASSETS.map(path => new Request(path, { cache: 'reload' }));
  event.waitUntil(caches.open(CACHE).then(cache => cache.addAll(requests)));
});
self.addEventListener('activate', event => {
  event.waitUntil(caches.keys().then(keys => Promise.all(keys.filter(key => key.startsWith('saku-shell-') && key !== CACHE).map(key => caches.delete(key)))).then(() => self.clients.claim()));
});
self.addEventListener('fetch', event => {
  if (event.request.method !== 'GET' || new URL(event.request.url).origin !== self.location.origin) return;
  event.respondWith(caches.open(CACHE).then(async cache => {
    const cached = await cache.match(event.request, { ignoreSearch: true });
    if (cached) return cached;
    try {
      const response = await fetch(event.request);
      return response;
    } catch {
      if (event.request.mode === 'navigate') return cache.match('./index.html');
      return Response.error();
    }
  }));
});
