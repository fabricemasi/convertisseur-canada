const CACHE_NAME = 'prix-canada-v3'; // v3 — vide tous les anciens caches

const ASSETS = [
  './index.html',
  './manifest.json',
  './icon-192.png',
  './icon-512.png',
  './apple-touch-icon.png',
];

self.addEventListener('install', e => {
  e.waitUntil(
    caches.open(CACHE_NAME).then(cache => cache.addAll(ASSETS))
  );
  self.skipWaiting();
});

self.addEventListener('activate', e => {
  e.waitUntil(
    caches.keys().then(keys =>
      Promise.all(keys.filter(k => k !== CACHE_NAME).map(k => caches.delete(k)))
    )
  );
  self.clients.claim();
});

// Seuls les assets locaux sont mis en cache.
// Les APIs externes (taux de change) passent directement au réseau.
self.addEventListener('fetch', e => {
  const url = new URL(e.request.url);

  // Requêtes externes → réseau direct, pas de cache
  if (url.origin !== self.location.origin) return;

  // Assets locaux → cache en priorité, réseau en fallback
  e.respondWith(
    caches.match(e.request)
      .then(cached => cached || fetch(e.request))
  );
});
