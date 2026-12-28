const CACHE_NAME = 'party-drink-ios-v202';
const ASSETS = ['./holdem111.js?v=202','./presence108.js?v=202','./bank110.js?v=202','./longmen104.js?v=202','./fish99.js?v=202','./poker97.js?v=202','./bear95.jpg','./room9.js?v=202','./hub.js?v=202','./hub.css?v=202','./mqtt.min.js','./peer.js','./qr.js','./0.js','./1.js','./', './index.html','./index.html?v=202','./fishdice/face0.jpg','./fishdice/face1.jpg','./fishdice/face2.jpg','./fishdice/face3.jpg','./fishdice/face4.jpg','./fishdice/face5.jpg','./dice/die1.webp','./dice/die2.webp','./dice/die3.webp','./dice/die4.webp','./dice/die5.webp','./dice/die6.webp', './voice-lm/chu.wav','./voice-lm/single.wav','./voice-lm/pair.wav','./voice-lm/triple.wav','./voice-lm/straight.wav','./voice-lm/flush.wav','./voice-lm/full.wav','./voice-lm/straightflush.wav','./voice-lm/bomb1.wav','./voice-lm/bomb2.wav','./voice-lm/bomb3.wav','./voice-lm/bomb4.wav','./voice-lm/bomb5.wav','./voice-lm/bomb6.wav','./voice-lm/bomb7.wav','./voice-lm/bomb8.wav','./voice-lm/bomb9.wav','./voice-lm/bomb10.wav','./voice-lm/to.wav','./voice-lm/r2.wav','./voice-lm/r3.wav','./voice-lm/r4.wav','./voice-lm/r5.wav','./voice-lm/r6.wav','./voice-lm/r7.wav','./voice-lm/r8.wav','./voice-lm/r9.wav','./voice-lm/rA.wav','./voice-lm/pass.wav','./voice-lm/report.wav','./voice-lm/out.wav', './manifest.json', './icon-180.png', './icon-192.png', './icon-512.png'];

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
    caches.open(CACHE_NAME).then(cache=>cache.match(event.request)).then(cached => cached || fetch(event.request).then(resp => {
      if (resp && resp.status === 200 && resp.type === 'basic') {
        const clone = resp.clone();
        caches.open(CACHE_NAME).then(cache => cache.put(event.request, clone));
      }
      return resp;
    }).catch(() => caches.match('./index.html')))
  );
});


































