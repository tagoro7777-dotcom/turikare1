const CACHE_NAME = 'fishing-calendar-v1-2';
const ASSETS = [
  './',
  './index.html',
  './manifest.webmanifest',
  './icon.svg'
];

self.addEventListener('install', event => {
  event.waitUntil(
    caches.open(CACHE_NAME).then(cache => Promise.all(ASSETS.map(a => cache.add(a).catch(() => {})))).then(() => self.skipWaiting())
  );
});

self.addEventListener('activate', event => {
  event.waitUntil(
    caches.keys().then(keys => Promise.all(
      keys.filter(k => k !== CACHE_NAME).map(k => caches.delete(k))
    )).then(() => self.clients.claim())
  );
});

self.addEventListener('fetch', event => {
  if (event.request.method !== 'GET') return;
  const url = new URL(event.request.url);
  if (url.origin !== self.location.origin) return;
  event.respondWith(
    new Promise(resolve => {
      let done = false;
      const useCache = () => caches.match(event.request).then(c => { if (c && !done) { done = true; resolve(c); } });
      const timer = setTimeout(useCache, 4000);
      fetch(event.request, { cache: 'no-cache' }).then(resp => {
        clearTimeout(timer);
        if (!done) { done = true; resolve(resp.clone()); }
        if (resp && resp.ok) caches.open(CACHE_NAME).then(cache => cache.put(event.request, resp)).catch(() => {});
      }).catch(() => { clearTimeout(timer); useCache().then(() => { if (!done) { done = true; resolve(Response.error()); } }); });
    })
  );
});
