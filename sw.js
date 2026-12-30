const V = 'rk-v2.11.0';
const CORE = ["./", "index.html", "manifest.webmanifest", "app-icon-180.png", "app-icon-192.png", "app-icon-512.png", "app-maskable-192.png", "app-maskable-512.png", "app-favicon-32.png", "ahmed.jpg", "mostaqbal.png", "madina.png"];
self.addEventListener('install', e => { e.waitUntil(caches.open(V).then(c => Promise.allSettled(CORE.map(u => c.add(new Request(u,{cache:'reload'}))))).then(() => self.skipWaiting())); });
self.addEventListener('activate', e => { e.waitUntil(caches.keys().then(ks => Promise.all(ks.filter(k => k !== V).map(k => caches.delete(k)))).then(() => self.clients.claim())); });
self.addEventListener('fetch', e => {
  const r = e.request; if(r.method !== 'GET') return;
  const u = new URL(r.url);
  if(u.origin === location.origin){
    /* ملفات محلية: من الكاش فوراً وتتحدّث في الخلفية */
    e.respondWith(caches.open(V).then(async c => {
      const hit = await c.match(r, {ignoreSearch:true});
      const net = fetch(r).then(res => { if(res && res.ok) c.put(r, res.clone()); return res; }).catch(() => null);
      if(hit){ e.waitUntil(net); return hit; }
      return (await net) || (r.mode === 'navigate' ? c.match('index.html') : Response.error());
    }));
  } else if(u.hostname === 'api.alquran.cloud'){
    /* القرآن: النت أولاً ثم الكاش */
    e.respondWith(fetch(r).then(res => { const cp = res.clone(); caches.open(V).then(c => c.put(r, cp)); return res; }).catch(() => caches.match(r)));
  }
  /* الراديو وأي شيء خارجي: بدون تدخل */
});
