/* محراب — Service Worker
   نسخة الكاش تتحرك مع كل تحديث للملفات */
var CACHE = 'mihrab-v1.3.0';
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
  './wordmark-dark.png',
  './wordmark-light.png',
  './icon-192.png',
  './icon-512.png',
  './icon-maskable-192.png',
  './icon-maskable-512.png',
  './apple-touch-icon.png',
  './favicon-32.png',
  './favicon.ico'
];

self.addEventListener('install', function (e) {
  e.waitUntil(
    caches.open(CACHE).then(function (c) {
      /* كل ملف لوحده — لو ملف ناقص ما يكسرش تركيب الـ SW */
      return Promise.all(CORE.map(function (u) {
        return c.add(u).catch(function () { return null; });
      }));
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
  /* البث (الراديو) مش ملف — مايتخزنش ولا يتعترض */
  if (url.origin !== location.origin) return;
  if (req.headers.get('range')) return;
  if (req.destination === 'audio' || req.destination === 'video') return;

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
