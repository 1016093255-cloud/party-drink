(()=>{
 // Stable lmGift wire IDs. Presentation order is independent.
 const names=['tomato','beer','rose','thumb','poop','bomb'];
 const labels=['番茄','干杯啤酒','玫瑰','点赞','便便','炸弹'];
 const images={},ready={};
 function load(key){
  if(ready[key])return ready[key];
  const img=images[key]=new Image();
  img.src=key==='atlas'?'stage223/impact.webp?v=224':'stage224/assets/'+key+'.webp?v=224';
  return ready[key]=img.decode().then(()=>true).catch(()=>{delete ready[key];return false});
 }
 function preload(){
  for(const name of names){load(name);load(name+'-hit')}
  load('atlas');
 }
 if(location.hash==='#table')preload();
 else window.addEventListener('DOMContentLoaded',preload,{once:true});
 function button(j){
  const key=names[j];load(key);
  return '<button data-item="'+j+'" aria-label="'+labels[j]+'" title="'+labels[j]+'"><img alt="" draggable="false" src="'+images[key].src+'"></button>';
 }
 // A single short, bounded buffer per impact, routed through the room's mute controls.
 const samples=new WeakMap();
 function hitSound(ctx,key,track){
  if(ctx?.state!=='running')return;
  if(!samples.has(ctx))samples.set(ctx,{});
  const bank=samples.get(ctx);
  if(!bank[key]){
   const rate=ctx.sampleRate,buf=bank[key]=ctx.createBuffer(1,Math.ceil(rate*.46),rate),data=buf.getChannelData(0);
   let low=0;
   for(let i=0;i<data.length;i++){
    const t=i/rate,noise=Math.random()*2-1;
    low+=.17*(noise-low);
    const tone=(hz,d,slide=0,delay=0)=>{
     const u=t-delay;
     return u<0?0:Math.sin(2*Math.PI*(hz*u+slide*.04*(1-Math.exp(-25*u))))*Math.exp(-u/d)*Math.min(1,u*800);
    };
    let v;
    switch(key){
     case 'bomb':v=.72*tone(53,.105,112)+low*2*Math.exp(-t*14)+noise*.18*Math.exp(-t*65);break;
     case 'beer':v=.36*tone(1550,.095)+.24*tone(2420,.065)+.24*tone(1810,.08,0,.042);break;
     case 'rose':v=.23*tone(1080,.085,-80)+.18*tone(2020,.08,0,.082);break;
     case 'thumb':v=.55*tone(830,.06,-580)+.23*tone(1190,.05,-490,.086);break;
     case 'poop':v=.62*tone(65,.09,210)+.36*tone(91,.064,290,.116);break;
     default:v=low*1.8*Math.exp(-t*21)+.48*tone(98,.048,350)+.35*tone(226,.04,660,.065)+.24*tone(202,.04,410,.11);
    }
    data[i]=.105*Math.tanh(v)*Math.min(1,t*900,(data.length-i)/500);
   }
  }
  const src=ctx.createBufferSource();src.buffer=bank[key];track(src);src.connect(ctx.destination);src.start();
 }
 const center=el=>{const r=el.getBoundingClientRect();return [r.left+r.width/2,r.top+r.height/2]};
 const clamp=t=>Math.min(1,Math.max(0,t));
 const ease=t=>1-(1-clamp(t))**3;
 async function play(key,from,target,motion,audio,track){
  const start=center(from),hit=key+'-hit';
  const [ok,splash,atlas]=await Promise.all([load(key),load(hit),key==='bomb'&&load('atlas')]);
  if(!ok||!target()||document.hidden)return;
  const c=document.createElement('canvas'),g=c.getContext('2d');
  c.className='roomGift224';c.dataset.gift=key;c.setAttribute('aria-hidden','true');
  c.width=c.height=432;g.translate(216,216);g.scale(2,2);g.imageSmoothingQuality='high';
  document.body.append(c);
  const duration=motion?510:0,begin=performance.now();
  let landed=false;
  function sprite(id,w,opacity=1,x=0,y=0,rotation=0,h=w,crop=[0,0,256,256]){
   if(!images[id]?.naturalWidth||opacity<=0||w<=0)return;
   g.save();g.globalAlpha=clamp(opacity);g.translate(x,y);g.rotate(rotation);
   g.drawImage(images[id],...crop,-w/2,-h/2,w,h);g.restore();
  }
  function draw(now){
   const seat=target(),t=now-begin-duration;
   if(!seat||document.hidden||t>1050){c.remove();return}
   const [x,y]=center(seat),p=clamp(1+t/510),arc=Math.sin(Math.PI*p);
   const felt=seat.closest('.lmFelt').getBoundingClientRect();
   const size=Math.min(1.14,innerWidth/370,x/83,(innerWidth-x)/83,
    (y-felt.top+3)/82,(felt.bottom-y+5)/85);
   const lift=Math.max(0,Math.min(92,start[1]-felt.top-35*size,y-felt.top-35*size));
   c.style.width=216*size+'px';
   c.style.left=start[0]*(1-p)+x*p+'px';
   c.style.top=start[1]*(1-p)+y*p-arc*lift+'px';
   g.clearRect(-108,-108,216,216);
   if(t<0){
    c.dataset.phase='flight';
    const w=40+30*p+14*arc;
    if(key==='beer'){
     for(const side of [-1,1])sprite(key,w/2,1,side*(w/4+arc*16),0,side*arc*.26,w,[side<0?0:128,0,128,256]);
    }else sprite(key,w,1,0,0,key==='tomato'?p*6.28:key==='bomb'?arc*.68:-arc*.35);
   }else{
    if(!landed){
     landed=true;c.dataset.phase='hit';
     hitSound(audio(),key,track);
     if(motion&&key==='bomb')seat.animate([{translate:'0px'},{translate:'-3px 1px'},{translate:'3px -1px'},{translate:'-2px'},{translate:'0px'}],180);
    }
    const q=t/1050,a=1-clamp((q-.45)/.54),pop=ease(t/155);
    if(!motion)sprite(key,60,a);
    else if(key==='bomb'){
     if(atlas){
      const frame=t/110;c.dataset.frame=Math.floor(frame);
      for(let i=0;i<6;i++){
       const opacity=1-Math.abs(i-frame);if(opacity<=0)continue;
       const w=106+38*pop;
       sprite('atlas',w,i===Math.floor(frame)&&i<5?1:opacity,0,0,0,w,[i%3*384,Math.floor(i/3)*384,384,384]);
      }
     }
     if(splash)sprite(hit,100,atlas ? .87*(1-t/145) : 1-t/350);
    }else if(key==='beer'){
     sprite(key,80+10*Math.sin(t/50)*Math.exp(-t/175),a,0,4);
     if(splash)sprite(hit,48+64*pop,.83*(1-q),0,-28*q);
     sprite('thumb-hit',112+34*q,.7*(1-q));
    }else if(key==='tomato'){
     if(splash)sprite(hit,42+74*pop,a,0,13*q*q,0,42+74*pop+22*q);
     for(let i=0;i<3;i++)sprite(hit,7,a,(i-1)*24,12+q*q*(48+i*7),0,8+13*q,[119,111,12,16]);
    }else if(key==='rose'){
     sprite(key,52+35*pop,a,0,0,Math.sin(q*10)*.16);
     sprite('thumb-hit',135,a*.54);
     for(let i=0;i<10;i++){
      const angle=i*.628+q*.66,r=pop*(46+i%3*8);
      sprite(hit,17+i%4,a,Math.cos(angle)*r+6*Math.sin(q*6),Math.sin(angle)*r+24*q*q,angle+q*4,12+i%5,[105,5,79,58]);
     }
    }else if(key==='thumb'){
     sprite(hit,54+97*pop,a,0,0,q*.24);
     sprite(key,78-28*Math.exp(-6*q)*Math.cos(19*q),a);
    }else{
     const squash=Math.sin(t/58)*Math.exp(-t/155);
     if(splash)sprite(hit,85+48*pop,.77*a,0,-28*q,0,112+20*q);
     sprite(key,68+28*squash,a,0,7+10*squash,0,68-32*squash);
    }
   }
   requestAnimationFrame(draw);
  }
  requestAnimationFrame(draw);
 }
 window.roomGifts={names,button,play};
})();
