const CACHE_NAME = 'party-drink-ios-v226';
const ASSETS = ['./stage226/gifts.js?v=226','./stage225/gifts.css?v=226','./stage225/assets/beer-hit.webp?v=226','./stage225/assets/beer.webp?v=226','./stage225/assets/bomb-hit.webp?v=226','./stage225/assets/bomb.webp?v=226','./stage225/assets/cow-hit.webp?v=226','./stage225/assets/cow.webp?v=226','./stage225/assets/fish-hit.webp?v=226','./stage225/assets/fish.webp?v=226','./stage225/assets/glint.webp?v=226','./stage225/assets/poop-hit.webp?v=226','./stage225/assets/poop.webp?v=226','./stage225/assets/rose-hit.webp?v=226','./stage225/assets/rose.webp?v=226','./stage225/assets/sheep-hit.webp?v=226','./stage225/assets/sheep.webp?v=226','./stage225/assets/tomato-hit.webp?v=226','./stage225/assets/tomato.webp?v=226', './bear95.jpg', './index.html', './fishdice/face0.jpg', './fishdice/face1.jpg', './fishdice/face2.jpg', './fishdice/face3.jpg', './fishdice/face4.jpg', './fishdice/face5.jpg', './dice/die1.webp', './dice/die2.webp', './dice/die3.webp', './dice/die4.webp', './dice/die5.webp', './dice/die6.webp', './manifest.json', './icon-180.png', './icon-192.png', './icon-512.png', './0.js?v=226', './1.js?v=226', './hub.css?v=226', './stage211/motion.css?v=226', './stage223/effects.css?v=226', './stage226/vfx.js?v=226', './stage226/room.js?v=226', './fish99.js?v=226', './stage225/longmen.js?v=226', './bank110.js?v=226', './holdem111.js?v=226', './poker97.js?v=226', './presence108.js?v=226', './hub.js?v=226', './v226.html', './v226.html?v=226', './stage223/impact.webp?v=226', './mqtt.min.js?v=226', './qr.js?v=226', './peer.js?v=226'];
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
   if(req.mode==='navigate')return cache.match('./v226.html');
   throw error;
  }
 })());
});
