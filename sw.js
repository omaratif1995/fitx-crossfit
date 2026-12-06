const CACHE_NAME = 'fitx-forge-v5b';
const ASSETS = [
  './',
  './index.html',
  './manifest.json',
  './icon.svg',
  './css/styles.css?v=5',
  './js/data/exercises.js',
  './js/data/program.js',
  './js/engine/coach.js',
  './js/engine/session.js',
  './js/engine/storage.js',
  './js/engine/timer.js',
  './js/engine/voice.js',
  './js/ui/animations.js',
  './js/ui/app.js?v=5'
];

self.addEventListener('install', (event) => {
  event.waitUntil(
    caches.open(CACHE_NAME).then((cache) => cache.addAll(ASSETS)).then(() => self.skipWaiting())
  );
});

self.addEventListener('activate', (event) => {
  event.waitUntil(
    caches.keys().then((keys) =>
      Promise.all(keys.filter((k) => k !== CACHE_NAME).map((k) => caches.delete(k)))
    ).then(() => self.clients.claim())
  );
});

self.addEventListener('fetch', (event) => {
  if (event.request.method !== 'GET') return;
  const isCode = /\.(html|js|css)(\?|$)/i.test(event.request.url) || event.request.mode === 'navigate';
  event.respondWith(
    fetch(event.request, isCode ? { cache: 'no-cache' } : undefined)
      .then((response) => {
        if (response && response.status === 200) {
          const clone = response.clone();
          caches.open(CACHE_NAME).then((cache) => cache.put(event.request, clone));
        }
        return response;
      })
      .catch(() => caches.match(event.request))
  );
});
