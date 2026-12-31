(()=>{
 // Stable lmGift wire IDs. Presentation order is independent.
 const names=['tomato','beer','rose',null,'poop','bomb','cow','sheep','fish'];
 const labels=['番茄','干杯啤酒','玫瑰',null,'便便','炸弹','奶牛','小羊','胖鱼'];
 const words={cow:'水牛勇',sheep:'2027 新年快乐',fish:'水鱼毛'};
 const images={},ready={};
 function load(key){
  if(ready[key])return ready[key];
  const img=images[key]=new Image();
  img.src=key==='atlas'?'stage223/impact.webp?v=233':'stage225/assets/'+key+'.webp?v=233';
  return ready[key]=img.decode().then(()=>true).catch(()=>{delete ready[key];return false});
 }
 function preload(){
  for(const name of names)if(name){load(name);load(name+'-hit')}
  load('atlas');load('glint');
 }
 if(location.hash==='#table')preload();
 else window.addEventListener('DOMContentLoaded',preload,{once:true});
 function button(j){
  const key=names[j];load(key);
  const badge=words[key]?'<span>'+(key==='sheep'?'2027':words[key])+'</span>':'';
  return '<button class="'+(badge?'pet':'')+'" data-item="'+j+'" aria-label="'+labels[j]+'" title="'+labels[j]+'"><img alt="" draggable="false" src="'+images[key].src+'">'+badge+'</button>';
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
     case 'cow':v=.92*tone(62,.095,85)+.34*tone(115,.069,67)+low*1.6*Math.exp(-t*44);break;
     case 'fish':v=low*1.8*Math.exp(-t*20)+noise*.32*Math.exp(-t*54)+.39*tone(224,.042,400)+.27*tone(850,.036,-470,.062)+.19*tone(1350,.03,-640,.12);break;
     case 'sheep':{
      const u=t-.14;
      v=u<0?.24*Math.sin(Math.PI*t/.14)*Math.sin(6.283*t*(510+3140*t)):
       noise*.54*Math.exp(-u*29)+.23*tone(270,.047,310,.14)+.15*tone(2130,.06,0,.19)+.1*tone(2760,.04,0,.29);
      break;
     }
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
  c.className='roomGift225';c.dataset.gift=key;c.setAttribute('aria-hidden','true');
  c.width=c.height=432;g.translate(216,216);g.scale(2,2);g.imageSmoothingQuality='high';
  document.body.append(c);
  const pet=words[key],duration=motion?(pet?620:510):0,begin=performance.now();
  const fireworks=motion&&key==='sheep',heavy=motion&&(key==='cow'||key==='fish');
  const caption=pet&&document.createElement('div');
  if(pet){
   caption.className='giftWords225 '+key;
   caption.textContent=caption.dataset.words=pet;
   caption.setAttribute('aria-hidden','true');
  }
  let landed=false;
  function sprite(id,w,opacity=1,x=0,y=0,rotation=0,h=w,crop=[0,0,256,256]){
   if(!images[id]?.naturalWidth||opacity<=0||w<=0)return;
   g.save();g.globalAlpha=clamp(opacity);g.translate(x,y);g.rotate(rotation);
   g.drawImage(images[id],...crop,-w/2,-h/2,w,h);g.restore();
  }
  // Beer and rose keep their original gold accents, using a single small glint.
  function glints(w,alpha){
   for(const [x,y,r] of [[0,-.31,.29],[.3,.03,.32],[-.17,.25,.31],[-.29,-.06,.2],[.22,-.23,.15],[.12,.33,.16],[-.22,-.36,.08]]){
    sprite('glint',r*w*.8,alpha,x*w,y*w,0,r*w,[0,0,65,80]);
   }
  }
  function fish(w,h,angle,flex,alpha=1){
   // Bend narrow strips around the root of the tail, keeping the face rigid.
   g.save();g.rotate(angle);g.globalAlpha=alpha;
   for(let i=0;i<256;i+=8){
    const dy=Math.max(0,(i-160)/96)**2*flex;
    g.drawImage(images.fish,i,0,8,256,w*(i/256-.5),-h/2+dy,w/32+.55,h);
   }
   g.restore();
  }
  function impact(t,a,pop,x,y,felt,size){
   const bounce=heavy?Math.sin(t/61)*Math.exp(-t/245):Math.sin(t/49)*Math.exp(-t/165);
   const inset=y>felt.top+felt.height/2?8:0;
   if(heavy)a=1-clamp((t-590)/285);
   if(key==='cow'){
    sprite(key,91+27*bounce,a,0,11*bounce,0,91-30*bounce);
    sprite(hit,85+85*pop,.95*(1-clamp((t-185)/560)),0,20-inset-14*clamp(t/710));
   }else if(key==='sheep'){
    // Keep the sheep anchored. Move only the outer blooms inward near the rail.
    const inward=y<felt.top+felt.height/2?1:-1;
    const safe=(v,min,max)=>Math.min(max,Math.max(min,v));
    g.save();
    g.globalCompositeOperation='lighter';
    for(const [delay,dx,dy,w,angle] of [[0,-36,0,108,-.18],[150,36,3,116,.23],[300,0,18,136,-.07]]){
     const u=(t-delay)/940;
     if(u<0||u>=1)continue;
     const r=w*size*.48+8;
     const left=safe(x+dx*size,felt.left+r,felt.right-r);
     const top=safe(y+inward*dy*size,felt.top+r,felt.bottom-r);
     const alpha=1-clamp((u-.53)/.47);
     const width=w*(.19+.81*ease(u*1.75));
     const paint=opacity=>sprite(hit,width,opacity,(left-x)/size,(top-y)/size,angle+u*.16);
     paint(alpha);paint(alpha*.23);
    }
    g.restore();
    sprite(key,78/1.6,a,0,-Math.abs(bounce)*17/1.6,bounce*.29);
   }else{
    const w=72+84*pop,dy=5-inset+6*clamp(t/730)**2,water=.95*(1-clamp((t-210)/575));
    sprite(hit,w,water,0,dy);
    fish(92+26*bounce,92-29*bounce,bounce*.25,Math.sin(t/28)*26*Math.exp(-t/270),a);
    // Keep the near rim in front of the belly, leaving the face clear.
    sprite(hit,w,water,0,dy+w*.234375,0,w*.28125,[0,152,256,72]);
    for(let i=0;i<8;i++){
     const u=clamp(t/(385+i*37));
     sprite(hit,9,1-u*u,(i%2?-1:1)*(31+i*4)*ease(u*2),55*u*u-42*Math.sin(u*Math.PI),i,10,[71,39,18,17]);
    }
   }
  }
  function draw(now){
   const seat=target(),t=now-begin-duration;
   if(!seat||document.hidden||t>(fireworks?1240:1050)){c.remove();if(pet)caption.remove();return}
   const [x,y]=center(seat),p=clamp(1+t/(duration||1)),arc=Math.sin(Math.PI*p);
   const felt=seat.closest('.lmFelt').getBoundingClientRect();
   const baseSize=pet?Math.min(.94,(x-felt.left-2)/94,(felt.right-x-2)/94,(y-felt.top-3)/86,(felt.bottom-y-3)/86):Math.min(1.14,innerWidth/370,x/83,(innerWidth-x)/83,
    (y-felt.top+3)/82,(felt.bottom-y+5)/85);
   const size=baseSize*(heavy?1.4:fireworks&&t>=0?1.6:1);
   const lift=Math.max(0,Math.min(92,start[1]-felt.top-35*size,y-felt.top-35*size));
   c.style.width=216*size+'px';
   const side=pet&&Math.abs(start[0]-x)<90?(x<felt.left+felt.width/2?1:-1)*arc*Math.min(84,felt.width*.21):0;
   const cx=start[0]*(1-p)+x*p+side;
   c.style.left=cx+'px';
   const line=start[1]*(1-p)+y*p;
   const high=Math.min(154,felt.height*.31);
   // Bow inward for a throw between the two top seats.
   const sameTop=Math.max(start[1],y)<felt.top+felt.height*.38;
   const path=sameTop?line+arc*high:line-arc*high;
   const pad=(heavy?65:52)*size;
   const cy=pet?(t>=0?y:Math.max(felt.top+pad,Math.min(felt.bottom-pad,path))):line-arc*lift;
   c.style.top=cy+'px';
   g.clearRect(-108,-108,216,216);
   if(heavy||fireworks){
    g.save();g.beginPath();
    g.roundRect((felt.left+3-cx)/size,(felt.top+3-cy)/size,(felt.width-6)/size,(felt.height-6)/size,28/size);
    g.clip();
   }
   if(t<0){
    c.dataset.phase='flight';
    const w=40+30*p+14*arc;
    if(key==='cow')sprite(key,56+35*p+20*arc,1,0,0,6.283*p*Math.sign(x-start[0]||1));
    else if(key==='sheep')sprite(key,53+25*p+16*arc,1,0,0,.37*Math.sin(p*9)*arc);
    else if(key==='fish')fish(54+33*p+10*arc,54+33*p,.32*Math.sin(p*13),18*Math.sin(p*21));
    else if(key==='beer'){
     for(const side of [-1,1])sprite(key,w/2,1,side*(w/4+arc*16),0,side*arc*.26,w,[side<0?0:128,0,128,256]);
    }else sprite(key,w,1,0,0,key==='tomato'?p*6.28:key==='bomb'?arc*.68:-arc*.35);
   }else{
    if(!landed){
     landed=true;c.dataset.phase='hit';
     hitSound(audio(),key,track);
     if(pet){
      document.body.append(caption);
      if(motion&&key!=='sheep'){
       const shifts=key==='cow'?['0px','0px 7px','1px -3px','-1px 2px','0px']:['0px','-4px','4px','-2px','0px'];
       seat.animate(shifts.map(translate=>({translate})),key==='cow'?365:260);
      }
     }
     if(motion&&key==='bomb')seat.animate([{translate:'0px'},{translate:'-3px 1px'},{translate:'3px -1px'},{translate:'-2px'},{translate:'0px'}],180);
    }
    const q=t/1050,a=1-clamp((q-.45)/.54),pop=ease(t/155);
    if(pet){
     const half=caption.offsetWidth/2+(fireworks?24:10);
     const below=y<felt.top+felt.height/2;
     const drift=motion?14*clamp(t/930):0;
     caption.style.left=Math.max(felt.left+half,Math.min(x,felt.right-half))+'px';
     const gap=fireworks?67:heavy?54:44;
     caption.style.top=(below?y+gap+14-drift:y-gap-drift)+'px';
     caption.style.opacity=1-clamp((t-(fireworks?905:695))/330);
     caption.style.scale=motion ? .8+.2*ease(t/115) : 1;
    }
    if(!motion)sprite(key,60,a);
    else if(pet)impact(t,a,pop,x,y,felt,size);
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
     glints(112+34*q,.7*(1-q));
    }else if(key==='tomato'){
     if(splash)sprite(hit,42+74*pop,a,0,13*q*q,0,42+74*pop+22*q);
     for(let i=0;i<3;i++)sprite(hit,7,a,(i-1)*24,12+q*q*(48+i*7),0,8+13*q,[119,111,12,16]);
    }else if(key==='rose'){
     sprite(key,52+35*pop,a,0,0,Math.sin(q*10)*.16);
     glints(135,a*.54);
     for(let i=0;i<10;i++){
      const angle=i*.628+q*.66,r=pop*(46+i%3*8);
      sprite(hit,17+i%4,a,Math.cos(angle)*r+6*Math.sin(q*6),Math.sin(angle)*r+24*q*q,angle+q*4,12+i%5,[105,5,79,58]);
     }
    }else{
     const squash=Math.sin(t/58)*Math.exp(-t/155);
     if(splash)sprite(hit,85+48*pop,.77*a,0,-28*q,0,112+20*q);
     sprite(key,68+28*squash,a,0,7+10*squash,0,68-32*squash);
    }
   }
   if(heavy||fireworks)g.restore();
   requestAnimationFrame(draw);
  }
  requestAnimationFrame(draw);
 }
 window.roomGifts={names,button,play};
})();
