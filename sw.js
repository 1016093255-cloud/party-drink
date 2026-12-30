const CACHE_NAME = 'party-drink-ios-v224';
const ASSETS = ['./stage224/gifts.js?v=224','./stage224/gifts.css?v=224','./stage224/assets/beer-hit.webp?v=224','./stage224/assets/beer.webp?v=224','./stage224/assets/bomb-hit.webp?v=224','./stage224/assets/bomb.webp?v=224','./stage224/assets/poop-hit.webp?v=224','./stage224/assets/poop.webp?v=224','./stage224/assets/rose-hit.webp?v=224','./stage224/assets/rose.webp?v=224','./stage224/assets/thumb-hit.webp?v=224','./stage224/assets/thumb.webp?v=224','./stage224/assets/tomato-hit.webp?v=224','./stage224/assets/tomato.webp?v=224', './bear95.jpg', './index.html', './fishdice/face0.jpg', './fishdice/face1.jpg', './fishdice/face2.jpg', './fishdice/face3.jpg', './fishdice/face4.jpg', './fishdice/face5.jpg', './dice/die1.webp', './dice/die2.webp', './dice/die3.webp', './dice/die4.webp', './dice/die5.webp', './dice/die6.webp', './manifest.json', './icon-180.png', './icon-192.png', './icon-512.png', './0.js?v=224', './1.js?v=224', './hub.css?v=224', './stage211/motion.css?v=224', './stage223/effects.css?v=224', './stage224/vfx.js?v=224', './stage224/room.js?v=224', './fish99.js?v=224', './stage224/longmen.js?v=224', './bank110.js?v=224', './holdem111.js?v=224', './poker97.js?v=224', './presence108.js?v=224', './hub.js?v=224', './v224.html', './v224.html?v=224', './stage223/impact.webp?v=224', './mqtt.min.js?v=224', './qr.js?v=224', './peer.js?v=224'];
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
   if(req.mode==='navigate')return cache.match('./v224.html');
   throw error;
  }
 })());
});
