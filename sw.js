/**
 * RuangRumus Service Worker
 * PWA Luring (Network First dengan Offline Fallback)
 * Sesuai Proposal Pengembangan Media Pembelajaran (Mara dkk., 2026; MDN Web Docs)
 */

const CACHE_NAME = 'ruangrumus-v4';
const ASSETS_TO_CACHE = [
  './',
  './index.html',
  './css/styles.css?v=4.0.0',
  './js/engine.js?v=4.0.0',
  './js/data.js?v=4.0.0',
  './js/state.js?v=4.0.0',
  './js/ui.js?v=4.0.0',
  './js/qa-suite.js?v=4.0.0',
  './manifest.json'
];

self.addEventListener('install', event => {
  self.skipWaiting();
  event.waitUntil(
    caches.open(CACHE_NAME).then(cache => {
      console.log('[RuangRumus SW] Mengarsipkan berkas inti ke cache v3...');
      return cache.addAll(ASSETS_TO_CACHE).catch(err => console.warn('Cache addAll warning:', err));
    })
  );
});

self.addEventListener('activate', event => {
  event.waitUntil(
    caches.keys().then(cacheNames => {
      return Promise.all(
        cacheNames.map(cache => {
          if (cache !== CACHE_NAME) {
            console.log('[RuangRumus SW] Menghapus cache lama:', cache);
            return caches.delete(cache);
          }
        })
      );
    }).then(() => self.clients.claim())
  );
});

// Network-First strategy with Cache Fallback for instant updates
self.addEventListener('fetch', event => {
  // Hanya proses GET requests
  if (event.request.method !== 'GET') return;

  event.respondWith(
    fetch(event.request)
      .then(networkResponse => {
        // Jika berhasil dari jaringan, simpan salinan terbaru ke cache
        if (networkResponse && networkResponse.status === 200) {
          const responseToCache = networkResponse.clone();
          caches.open(CACHE_NAME).then(cache => {
            cache.put(event.request, responseToCache);
          });
        }
        return networkResponse;
      })
      .catch(() => {
        // Jika offline, ambil dari cache
        return caches.match(event.request).then(cachedResponse => {
          if (cachedResponse) {
            return cachedResponse;
          }
          if (event.request.headers.get('accept')?.includes('text/html')) {
            return caches.match('./index.html');
          }
        });
      })
  );
});
