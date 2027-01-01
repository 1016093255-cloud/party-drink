const CACHE_NAME = 'party-drink-ios-v240.1';
const ASSETS = [
 "./v240.1.html",
 "./v240.1.html?v=240.1",
 "./v240.html",
 "./v240.html?v=240.1",
 "./race240.css?v=240.1",
 "./race240.js?v=240.1",
 "./race240/field.webp?v=240",
 "./race240/course.webp?v=240",
 "./race240/stride.webp?v=240",
 "./v239.1.html",
 "./v239.1.html?v=240.1",
 "./v239.html",
 "./v239.html?v=240.1",
 "./balloon239.css?v=239",
 "./balloon239.js?v=239.1",
 "./balloon239/body.webp?v=239",
 "./balloon239/cap.webp?v=239",
 "./balloon239/latex.webp?v=239",
 "./balloon239/lever.webp?v=239",
 "./balloon239/pointer.webp?v=239",
 "./balloon239/shard.webp?v=239",
 "./balloon239/torn.webp?v=239",
 "./v238.1.html",
 "./v238.1.html?v=240.1",
 "./v237.html",
 "./v237.html?v=240.1",
 "./croc238.css?v=238.1",
 "./croc238.js?v=238.1",
 "./croc238/upper.webp?v=238",
 "./croc238/lower.webp?v=238",
 "./croc238/closed.webp?v=238",
 "./croc238/tooth.webp?v=238",
 "./v236.html",
 "./v236.html?v=240.1",
 "./golden237.css?v=238",
 "./golden237.js?v=238",
 "./v235.html",
 "./v235.html?v=240.1",
 "./v234.html",
 "./v234.html?v=240.1",
 "./twenty235.css?v=238",
 "./twenty235.js?v=238",
 "./v233.html",
 "./v233.html?v=240.1",
 "./sangong234.css?v=238",
 "./sangong234.js?v=238",
 "./v232.html",
 "./v232.html?v=240.1",
 "./holdem233.css?v=238",
 "./v231.html",
 "./v231.html?v=240.1",
 "./v230.html",
 "./v230.html?v=240.1",
 "./shared/players/players.js?v=238",
 "./shared/players/players.css?v=238",
 "./v229.html",
 "./v229.html?v=240.1",
 "./maida229.js?v=238",
 "./maida229.css?v=238",
 "./v228.html",
 "./v228.html?v=240.1",
 "./v227.html",
 "./v227.html?v=240.1",
 "./fish227.css?v=238",
 "./fish227.js?v=238",
 "./stage226/gifts.js?v=238",
 "./stage225/gifts.css?v=238",
 "./stage225/assets/beer-hit.webp?v=238",
 "./stage225/assets/beer.webp?v=238",
 "./stage225/assets/bomb-hit.webp?v=238",
 "./stage225/assets/bomb.webp?v=238",
 "./stage225/assets/cow-hit.webp?v=238",
 "./stage225/assets/cow.webp?v=238",
 "./stage225/assets/fish-hit.webp?v=238",
 "./stage225/assets/fish.webp?v=238",
 "./stage225/assets/glint.webp?v=238",
 "./stage225/assets/poop-hit.webp?v=238",
 "./stage225/assets/poop.webp?v=238",
 "./stage225/assets/rose-hit.webp?v=238",
 "./stage225/assets/rose.webp?v=238",
 "./stage225/assets/sheep-hit.webp?v=238",
 "./stage225/assets/sheep.webp?v=238",
 "./stage225/assets/tomato-hit.webp?v=238",
 "./stage225/assets/tomato.webp?v=238",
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
 "./0.js?v=238",
 "./1.js?v=238",
 "./hub.css?v=240.1",
 "./stage211/motion.css?v=238",
 "./stage223/effects.css?v=238",
 "./stage226/vfx.js?v=238",
 "./stage226/room.js?v=240.1",
 "./fish99.js?v=238",
 "./stage225/longmen.js?v=238",
 "./bank110.js?v=238",
 "./holdem111.js?v=238",
 "./poker97.js?v=238",
 "./presence108.js?v=238",
 "./hub.js?v=240.1",
 "./v238.html",
 "./v238.html?v=240.1",
 "./stage223/impact.webp?v=238",
 "./mqtt.min.js?v=238",
 "./qr.js?v=238",
 "./peer.js?v=238",
 "./shared/dice/dice-stage.css?v=238",
 "./shared/dice/dice-audio.js?v=238",
 "./shared/dice/dice-stage.js?v=238",
 "./shared/dice/assets/cup-lid.webp?v=238",
 "./shared/dice/assets/tray.webp?v=238",
 "./index.html?v=240.1",
 "./stage209.html",
 "./stage209.html?v=240.1",
 "./v221.html",
 "./v221.html?v=240.1",
 "./v221b.html",
 "./v221b.html?v=240.1",
 "./v222.html",
 "./v222.html?v=240.1",
 "./v223.html",
 "./v223.html?v=240.1",
 "./v224.html",
 "./v224.html?v=240.1",
 "./v225.html",
 "./v225.html?v=240.1",
 "./v226.html",
 "./v226.html?v=240.1"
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
   if(req.mode==='navigate')return cache.match('./v240.1.html');
   throw error;
  }
 })());
});
