/* محراب — Service Worker
   نسخة الكاش تتحرك مع كل تحديث للملفات */
var CACHE = 'mihrab-v1.4.7';
var CORE = [
  './',
  './index.html',
  './manifest.webmanifest',
  './quran.json',
  './hadiths.json',
  './adhkar.json',
  './fonts/uthmanic-hafs.woff2',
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
  './favicon.ico',
  './azan-fajr.mp3',
  './azan-dhuhr.mp3',
  './azan-asr.mp3',
  './azan-maghrib.mp3',
  './azan-isha.mp3'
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

/* إشعارات الأذان (Web Push) */
self.addEventListener('push', function (e) {
  var d = {};
  try { d = e.data ? e.data.json() : {}; } catch (err) { d = { title: 'محراب', body: e.data ? e.data.text() : '' }; }
  e.waitUntil(self.registration.showNotification(d.title || 'محراب', {
    body: d.body || '', icon: 'icon-192.png', badge: 'icon-192.png',
    tag: d.tag || 'azan', dir: 'rtl', lang: 'ar', data: { url: d.url || './' }
  }));
});

self.addEventListener('notificationclick', function (e) {
  e.notification.close();
  e.waitUntil(clients.matchAll({ type: 'window' }).then(function (list) {
    for (var i = 0; i < list.length; i++) { if ('focus' in list[i]) return list[i].focus(); }
    if (clients.openWindow) return clients.openWindow('./');
  }));
});

self.addEventListener('fetch', function (e) {
  var req = e.request;
  if (req.method !== 'GET') return;
  var url;
  try { url = new URL(req.url); } catch (err) { return; }
  /* البث الخارجي (الراديو) مايتعترضش ولا يتخزن — ملفات الأذان محلية وبتتكاش */
  if (url.origin !== location.origin) return;
  if (req.headers.get('range') && req.destination !== 'audio') return;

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
