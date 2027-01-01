const CACHE_NAME = 'party-drink-ios-v235';
const ASSETS = [
 "./v234.html",
 "./v234.html?v=235",
 "./twenty235.css?v=235",
 "./twenty235.js?v=235",
 "./v233.html",
 "./v233.html?v=235",
 "./sangong234.css?v=235",
 "./sangong234.js?v=235",
 "./v232.html",
 "./v232.html?v=235",
 "./holdem233.css?v=235",
 "./v231.html",
 "./v231.html?v=235",
 "./v230.html",
 "./v230.html?v=235",
 "./shared/players/players.js?v=235",
 "./shared/players/players.css?v=235",
 "./v229.html",
 "./v229.html?v=235",
 "./maida229.js?v=235",
 "./maida229.css?v=235",
 "./v228.html",
 "./v228.html?v=235",
 "./v227.html",
 "./v227.html?v=235",
 "./fish227.css?v=235",
 "./fish227.js?v=235",
 "./stage226/gifts.js?v=235",
 "./stage225/gifts.css?v=235",
 "./stage225/assets/beer-hit.webp?v=235",
 "./stage225/assets/beer.webp?v=235",
 "./stage225/assets/bomb-hit.webp?v=235",
 "./stage225/assets/bomb.webp?v=235",
 "./stage225/assets/cow-hit.webp?v=235",
 "./stage225/assets/cow.webp?v=235",
 "./stage225/assets/fish-hit.webp?v=235",
 "./stage225/assets/fish.webp?v=235",
 "./stage225/assets/glint.webp?v=235",
 "./stage225/assets/poop-hit.webp?v=235",
 "./stage225/assets/poop.webp?v=235",
 "./stage225/assets/rose-hit.webp?v=235",
 "./stage225/assets/rose.webp?v=235",
 "./stage225/assets/sheep-hit.webp?v=235",
 "./stage225/assets/sheep.webp?v=235",
 "./stage225/assets/tomato-hit.webp?v=235",
 "./stage225/assets/tomato.webp?v=235",
 "./bear95.jpg",
 "./index.html",
 "./fishdice/face0.jpg",
 "./fishdice/face1.jpg",
 "./fishdice/face2.jpg",
 "./fishdice/face3.jpg",
 "./fishdice/face4.jpg",
 "./fishdice/face5.jpg",
 "./dice/die1.webp",
 "./dice/die2.webp",
 "./dice/die3.webp",
 "./dice/die4.webp",
 "./dice/die5.webp",
 "./dice/die6.webp",
 "./manifest.json",
 "./icon-180.png",
 "./icon-192.png",
 "./icon-512.png",
 "./0.js?v=235",
 "./1.js?v=235",
 "./hub.css?v=235",
 "./stage211/motion.css?v=235",
 "./stage223/effects.css?v=235",
 "./stage226/vfx.js?v=235",
 "./stage226/room.js?v=235",
 "./fish99.js?v=235",
 "./stage225/longmen.js?v=235",
 "./bank110.js?v=235",
 "./holdem111.js?v=235",
 "./poker97.js?v=235",
 "./presence108.js?v=235",
 "./hub.js?v=235",
 "./v235.html",
 "./v235.html?v=235",
 "./stage223/impact.webp?v=235",
 "./mqtt.min.js?v=235",
 "./qr.js?v=235",
 "./peer.js?v=235",
 "./shared/dice/dice-stage.css?v=235",
 "./shared/dice/dice-audio.js?v=235",
 "./shared/dice/dice-stage.js?v=235",
 "./shared/dice/assets/cup-lid.webp?v=235",
 "./shared/dice/assets/tray.webp?v=235",
 "./index.html?v=235",
 "./stage209.html",
 "./stage209.html?v=235",
 "./v221.html",
 "./v221.html?v=235",
 "./v221b.html",
 "./v221b.html?v=235",
 "./v222.html",
 "./v222.html?v=235",
 "./v223.html",
 "./v223.html?v=235",
 "./v224.html",
 "./v224.html?v=235",
 "./v225.html",
 "./v225.html?v=235",
 "./v226.html",
 "./v226.html?v=235"
];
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
   if(req.mode==='navigate')return cache.match('./v235.html');
   throw error;
  }
 })());
});
