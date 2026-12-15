// Isolated Service Worker for Wits & Wagers Offline PWA
// Uses strictly relative paths and a unique cache prefix so it never affects
// other apps hosted on the same GitHub Pages origin (username.github.io).

const CACHE_PREFIX = 'ww-quiz-offline-';
const CACHE_NAME = CACHE_PREFIX + 'v2.4.0';

const CORE_ASSETS = [
  './',
  './index.html',
  './styles.css?v=2.4.0',
  './decks-data.js',
  './decks-en.js?v=2.4.0',
  './app.js?v=2.4.0',
  './manifest.webmanifest',
  './icon.svg',
  './icon-192.png',
  './icon-512.png',
  './icon-maskable-512.png',
  './apple-touch-icon.png'
];

self.addEventListener('install', (event) => {
  event.waitUntil(
    caches.open(CACHE_NAME)
      .then((cache) => cache.addAll(CORE_ASSETS))
      .then(() => self.skipWaiting())
  );
});

self.addEventListener('activate', (event) => {
  event.waitUntil(
    caches.keys()
      .then((keys) => Promise.all(
        keys
          .filter((key) => key.startsWith(CACHE_PREFIX) && key !== CACHE_NAME)
          .map((key) => caches.delete(key))
      ))
      .then(() => self.clients.claim())
  );
});

self.addEventListener('message', (event) => {
  if (!event.data || typeof event.data !== 'object') return;
  if (event.data.type === 'SKIP_WAITING') {
    self.skipWaiting();
  }
  if (event.data.type === 'CLEAR_OWN_CACHES') {
    event.waitUntil(
      caches.keys().then((keys) =>
        Promise.all(
          keys
            .filter((key) => key.startsWith(CACHE_PREFIX))
            .map((key) => caches.delete(key))
        )
      )
    );
  }
});

self.addEventListener('fetch', (event) => {
  const req = event.request;
  if (req.method !== 'GET') return;

  const url = new URL(req.url);
  // Only handle requests strictly inside this app's own scope
  if (url.origin !== self.location.origin) return;
  if (!req.url.startsWith(self.registration.scope)) return;

  // Network-first for HTML, CSS, JS, and Manifest so code & markup never get out of sync,
  // while falling back cleanly to offline cache when disconnected.
  const isCodeOrDoc =
    req.mode === 'navigate' ||
    /\.(html|css|js|webmanifest)$/i.test(url.pathname) ||
    url.pathname.endsWith('/');

  if (isCodeOrDoc) {
    event.respondWith(
      fetch(req)
        .then((res) => {
          if (res && res.status === 200 && res.type === 'basic') {
            const copy = res.clone();
            const cacheKey = req.mode === 'navigate' ? './index.html' : req;
            caches.open(CACHE_NAME).then((cache) => cache.put(cacheKey, copy));
          }
          return res;
        })
        .catch(() => {
          if (req.mode === 'navigate') {
            return caches.match('./index.html').then((cached) => cached || caches.match('./'));
          }
          return caches.match(req, { ignoreSearch: true });
        })
    );
    return;
  }

  // Cache-first for static binary assets (icons, images)
  event.respondWith(
    caches.match(req, { ignoreSearch: true }).then((cached) => {
      const networkFetch = fetch(req)
        .then((res) => {
          if (res && res.status === 200 && res.type === 'basic') {
            const copy = res.clone();
            caches.open(CACHE_NAME).then((cache) => cache.put(req, copy));
          }
          return res;
        })
        .catch(() => cached);

      return cached || networkFetch;
    })
  );
});
