const CACHE_NAME = 'party-drink-ios-v222';
const ASSETS = ['./holdem111.js?v=221','./presence108.js?v=221','./bank110.js?v=221','./longmen104.js?v=221','./fish99.js?v=221','./poker97.js?v=221','./bear95.jpg','./room9.js?v=221','./hub.js?v=221','./hub.css?v=221','./mqtt.min.js','./peer.js','./qr.js','./0.js','./1.js','./', './index.html','./stage209.html?v=222','./stage209/room.js?v=222','./stage221/vfx.js?v=222','./stage221/longmen.js?v=222','./stage221/effects.css?v=222','./index.html?v=221','./fishdice/face0.jpg','./fishdice/face1.jpg','./fishdice/face2.jpg','./fishdice/face3.jpg','./fishdice/face4.jpg','./fishdice/face5.jpg','./dice/die1.webp','./dice/die2.webp','./dice/die3.webp','./dice/die4.webp','./dice/die5.webp','./dice/die6.webp', './manifest.json', './icon-180.png', './icon-192.png', './icon-512.png'];

self.addEventListener('install', event => {
  event.waitUntil(
    caches.open(CACHE_NAME).then(cache => cache.addAll(ASSETS)).then(() => self.skipWaiting())
  );
});

self.addEventListener('activate', event => {
  event.waitUntil(
    caches.keys().then(keys =>
      Promise.all(keys.filter(k => k.startsWith('party-drink-ios-') && k !== CACHE_NAME).map(k => caches.delete(k)))
    ).then(() => self.clients.claim())
  );
});

self.addEventListener('fetch', event => {
  if (event.request.method !== 'GET') return;
  event.respondWith(
    caches.open(CACHE_NAME).then(cache=>cache.match(event.request)).then(cached => cached || fetch(event.request, {cache:'reload'}).then(resp => {
      if (resp && resp.status === 200 && resp.type === 'basic') {
        const clone = resp.clone();
        caches.open(CACHE_NAME).then(cache => cache.put(event.request, clone));
      }
      return resp;
    }).catch(() => caches.match('./index.html')))
  );
});



































