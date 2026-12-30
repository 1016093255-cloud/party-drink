const CACHE_NAME = 'party-drink-ios-v223';
const ASSETS = ['./bear95.jpg', './index.html', './fishdice/face0.jpg', './fishdice/face1.jpg', './fishdice/face2.jpg', './fishdice/face3.jpg', './fishdice/face4.jpg', './fishdice/face5.jpg', './dice/die1.webp', './dice/die2.webp', './dice/die3.webp', './dice/die4.webp', './dice/die5.webp', './dice/die6.webp', './manifest.json', './icon-180.png', './icon-192.png', './icon-512.png', './0.js?v=223', './1.js?v=223', './hub.css?v=223', './stage211/motion.css?v=223', './stage223/effects.css?v=223', './stage223/vfx.js?v=223', './stage223/room.js?v=223', './fish99.js?v=223', './stage223/longmen.js?v=223', './bank110.js?v=223', './holdem111.js?v=223', './poker97.js?v=223', './presence108.js?v=223', './hub.js?v=223', './v223.html', './v223.html?v=223', './stage223/impact.webp?v=223', './mqtt.min.js?v=223', './qr.js?v=223', './peer.js?v=223'];
self.addEventListener('install', event => {
 event.waitUntil(caches.open(CACHE_NAME).then(cache =>
   cache.addAll(ASSETS.map(url=>new Request(url,{cache:'reload'})))
 ).then(()=>self.skipWaiting()));
});
self.addEventListener('activate', event => {
  event.waitUntil(
    caches.keys().then(keys =>
      Promise.all(keys.filter(k => k.startsWith('party-drink-ios-') && k !== CACHE_NAME).map(k => caches.delete(k)))
    ).then(() => self.clients.claim())
  );
});

self.addEventListener('fetch', event => {
 const req=event.request, url=new URL(req.url);
 if(req.method!=='GET'||!url.href.startsWith(self.registration.scope))return;
 const fresh=req.mode==='navigate'||/\.(html|css|js)$/.test(url.pathname);
 event.respondWith((async()=>{
  const cache=await caches.open(CACHE_NAME);
  if(!fresh){
   const cached=await cache.match(req);
   if(cached)return cached;
  }
  try{
   const res=await fetch(req,{cache:'no-cache'});
   if(res.status===200 && res.type==='basic'){
    const copy=res.clone();
    await cache.put(req,copy).catch(()=>{});
   }
   return res;
  }catch(error){
   const cached=await cache.match(req);
   if(cached)return cached;
   if(req.mode==='navigate')return cache.match('./v223.html');
   throw error;
  }
 })());
});
