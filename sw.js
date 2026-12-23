/* محراب — Service Worker
   نسخة الكاش تتحرك مع كل تحديث للملفات */
var CACHE = 'mihrab-v1.1.1';
var CORE = [
  './',
  './index.html',
  './manifest.webmanifest',
  './quran.json',
  './hadiths.json',
  './adhkar.json',
  './fonts/amiri-400.woff2',
  './fonts/amiri-700.woff2',
  './fonts/cairo-400.woff2',
  './fonts/cairo-700.woff2',
  './icons/wordmark-dark.png',
  './icons/wordmark-light.png',
  './icons/icon-192.png',
  './icons/icon-512.png',
  './icons/icon-maskable-192.png',
  './icons/icon-maskable-512.png',
  './icons/apple-touch-icon.png',
  './icons/favicon-32.png',
  './icons/favicon.ico'
];

self.addEventListener('install', function (e) {
  e.waitUntil(
    caches.open(CACHE).then(function (c) {
      return c.addAll(CORE);
    }).then(function () { return self.skipWaiting(); })
  );
});

self.addEventListener('activate', function (e) {
  e.waitUntil(
    caches.keys().then(function (keys) {
      return Promise.all(keys.map(function (k) {
        return k === CACHE ? null : caches.delete(k);
      }));
    }).then(function () { return self.clients.claim(); })
  );
});

self.addEventListener('fetch', function (e) {
  var req = e.request;
  if (req.method !== 'GET') return;
  var url;
  try { url = new URL(req.url); } catch (err) { return; }
  if (url.origin !== location.origin) return;

  e.respondWith(
    caches.open(CACHE).then(function (c) {
      return c.match(req, { ignoreSearch: true }).then(function (hit) {
        if (hit) return hit;
        return fetch(req).then(function (res) {
          if (res && res.status === 200) {
            var copy = res.clone();
            c.put(req, copy);
          }
          return res;
        }).catch(function () {
          if (req.mode === 'navigate') return c.match('./index.html');
        });
      });
    })
  );
});
