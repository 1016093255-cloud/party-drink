(()=>{
 const src=k=>'croc238/'+k+'.webp?v=238';
 const art=new Map();
 function preload(){
  return Promise.all(['upper','lower','closed','tooth'].map(k=>{
   if(!art.has(k)){
    const img=new Image();
    img.src=src(k);
    const ready=img.decode?img.decode():new Promise((ok,no)=>{img.onload=ok;img.onerror=no});
    art.set(k,ready.then(()=>img).catch(e=>{art.delete(k);throw e}))
   }
   return art.get(k)
  })).catch(()=>null)
 }
 for(const type of ['click','touchend'])document.addEventListener(type,()=>{
  if(document.querySelector('.crTable'))DiceAudio.unlock()
 },{capture:true,passive:true});
 function sound(fx){
  if(window.replayingTable||document.hidden||(typeof Sound!=='undefined'&&Sound.muted))return;
  const c=DiceAudio.unlock();if(!c)return;
  const pulse=(delay,hz,end,len,amp,noise=false)=>{
   const t=c.currentTime+delay,g=c.createGain(),a=noise?c.createBufferSource():c.createOscillator();
   let f=a.frequency;
   if(noise){
    const buf=c.createBuffer(1,Math.ceil(c.sampleRate*len),c.sampleRate),v=buf.getChannelData(0);
    for(let i=0;i<v.length;i++)v[i]=Math.random()*2-1;
    a.buffer=buf;
    const band=c.createBiquadFilter();band.type='bandpass';band.Q.value=1.6;
    a.connect(band).connect(g);f=band.frequency
   }else a.connect(g);
   f.setValueAtTime(hz,t);f.exponentialRampToValueAtTime(end,t+len);
   g.gain.setValueAtTime(0,t);g.gain.linearRampToValueAtTime(amp,t+.004);
   g.gain.exponentialRampToValueAtTime(.0001,t+len);
   g.connect(c.destination);a.start(t);a.stop(t+len)
  };
  if(fx==='safe'){
   pulse(0,3200,950,.052,.32,true);pulse(.048,1140,430,.094,.12);pulse(.14,560,920,.19,.045)
  }else if(fx==='beat'){
   for(const t of [0,.185])pulse(t,130,56,.21,.14)
  }else{
   pulse(0,2600,360,.15,.56,true);pulse(.032,178,42,.33,.28);pulse(.055,850,310,.17,.26,true);
   pulse(.32,670,215,.41,.094);pulse(.56,265,98,.46,.12)
  }
 }
 // Coordinates in the 1000-unit orthographic render. Partition the enlarged targets
 // by perpendicular bisectors so even adjacent curved corners have one owner.
 const side=[[197,532],[201,635],[222,733],[277,807],[359,850],[452,866]];
 const sockets=side.concat(side.slice().reverse().map(([x,y])=>[1000-x,y]));
 function region(x,y){
  let poly=[[-72,-72],[72,-72],[72,82],[-72,82]];
  for(const [u,v] of sockets){
   const dx=u-x,dy=v-13-y;if(!dx&&!dy)continue;
   const dist=([a,b])=>a*dx+b*dy-(dx*dx+dy*dy)/2;
   poly=poly.flatMap((p,i)=>{
    const q=poly[(i+1)%poly.length],a=dist(p),b=dist(q),out=a<=0?[p]:[];
    if((a>0)!==(b>0))out.push(p.map((z,j)=>z+(q[j]-z)*a/(a-b)));
    return out
   })
  }
  return 'polygon('+poly.map(([a,b])=>((a+72)/1.44).toFixed(2)+'% '+((b+72)/1.54).toFixed(2)+'%').join(',')+')'
 }
 const targets=sockets.map(([x,y])=>region(x,y-13));
 function toy(r,mine,fresh){
  const img=k=>'<img draggable="false" alt="" class="cr'+k+'" src="'+src(k)+'">';
  return '<div class="crToy">'+img('lower')+'<i class="crGlow"></i>'+sockets.map(([x,y],j)=>{
   const sunk=r.used.includes(j),active=fresh&&r.used.at(-1)===j;
   return '<div class="crSocket'+(sunk?' sunk':'')+(active?' pressed':'')+'" style="left:'+x/10+'%;top:'+y/10+'%"><div>'+img('tooth')+'</div><span>'+(j+1)+'</span></div>'+
    '<button class="crKey" data-do="act" data-v="'+j+'" aria-label="第 '+(j+1)+' 号牙" style="left:'+(x-72)/10+'%;top:'+(y-85)/10+'%;clip-path:'+targets[j]+'"'+(!mine||sunk?' disabled':'')+'></button>'
  }).join('')+'<div class="crHead">'+img('upper')+'<canvas class="crLids" width="1000" height="480"></canvas></div>'+img('closed')+'</div>'
 }
 // Eye openings in the upper jaw's 1000-unit render, mirrored about its centre.
 function blink(board){
  const canvas=board.querySelector('.crLids'),ctx=canvas.getContext('2d');
  if(!ctx||matchMedia('(prefers-reduced-motion: reduce)').matches)return;
  ctx.scale(2,2);
  const rim=new Path2D('M59 94 Q23 131 28 185 Q29 208 38 228 Q120 215 225 203 L225 162 C188 161 172 134 142 124 Q77 103 59 94 Z');
  const shade=ctx.createLinearGradient(0,110,0,223);
  shade.addColorStop(0,'#397818');shade.addColorStop(.58,'#69ab30');shade.addColorStop(1,'#458619');
  const ease=x=>(1-Math.cos(Math.PI*Math.min(1,x)))/2;
  function draw(amount){
   ctx.clearRect(0,0,500,240);
   if(!amount)return;
   for(const mirror of [false,true]){
    ctx.save();
    if(mirror){ctx.translate(500,0);ctx.scale(-1,1)}
    ctx.clip(rim);
    ctx.fillStyle=shade;
    const edge=new Path2D();
    edge.moveTo(24,90+87*amount);
    edge.quadraticCurveTo(112,139+73*amount,228,161+17*amount);
    const upper=new Path2D(edge);
    upper.lineTo(228,70);upper.lineTo(24,70);upper.closePath();
    ctx.fill(upper);
    const lower=new Path2D();
    lower.moveTo(24,235-58*amount);
    lower.quadraticCurveTo(112,217-5*amount,228,205-27*amount);
    lower.lineTo(228,235);lower.lineTo(24,235);lower.closePath();
    ctx.fill(lower);
    ctx.strokeStyle='#204d12';ctx.lineWidth=5*amount;ctx.stroke(edge);
    ctx.restore()
   }
  }
  function cycle(){
   if(!board.isConnected||board.matches('.danger,.snap,.shut'))return;
   const start=performance.now();
   function tick(now){
    const t=Math.max(0,now-start);
    if(!board.isConnected)return;
    if(board.matches('.danger,.snap,.shut'))return draw(0);
    draw(t<110?ease(t/110):t<150?1:1-ease((t-150)/110));
    if(t<260)requestAnimationFrame(tick);
    else setTimeout(cycle,5140)
   }
   requestAnimationFrame(tick)
  }
  setTimeout(cycle,4800)
 }
 let last='',timer;
 function table(hub,r,{header,actions,me,nm,send,addLink101}){
  clearInterval(timer);
  const n=r.seats.length,left=12-r.used.length,mine=!r.done&&r.turn===me;
  const key=r.uid+':'+left,fresh=last!==key&&!window.replayingTable&&!document.hidden;
  if(last.split(':')[0]!==r.uid||r.done)document.getElementById('chatBody128').hidden=true;
  last=key;
  const seats=done=>r.seats.map(i=>{
   const victim=done&&r.cups.includes(i),turn=!done&&r.turn===i,count=r.score[i];
   const status=done?(victim?'被咬·1口':'免喝'):turn?'拔牙中':count?'安全'+(count>1?'×'+count:''):'待轮';
   return '<button data-player="'+i+'" class="'+(me===i?'txMe ':'')+(victim?'crHit':turn?'txTurn crTurn':'')+'" '+(me===i?'disabled':'')+'><b><span>'+nm(i)+'</span>'+(me===i?'<em>我</em>':'')+'</b><small>'+status+'</small></button>'
  }).join('');
  const current=hub.querySelector('.crTable');
  const reuse=current?.dataset.round===r.uid&&current.querySelector('.crToy');
  const hint=r.done?'咔…':mine?'轮到你了 · 点一颗牙按下去':'轮到 '+nm(r.turn)+' 拔牙中…';
  const badge='剩 '+(r.done?left+1:left)+' 颗牙 · 小心被咬！';
  if(reuse){
   if(current.dataset.biting)return;
   current.classList.toggle('danger',left<=4);
   current.classList.remove('safePress');
   current.querySelector('.txSeats').innerHTML=seats(false);
   current.querySelector('.crBadge').textContent=badge;
   current.querySelector('.crHint').innerHTML=hint;
   current.querySelectorAll('.crKey').forEach((btn,j)=>{
    const sunk=r.used.includes(j);
    btn.disabled=!mine||sunk;
    btn.previousElementSibling.classList.toggle('sunk',sunk);
    btn.previousElementSibling.classList.toggle('pressed',fresh&&r.used.at(-1)===j)
   });
   void current.offsetWidth
  }else hub.innerHTML=header+'<section class="lmFelt txTable crTable loading'+(n<=5?' crWide':'')+(left<=4?' danger':'')+'"><span class="lmVersionStamp">v238.1</span><div class="plBar txSeats" style="--cols:'+(n<=5?n:Math.ceil(n/2))+'">'+seats(false)+'</div>'+
    '<strong class="crBadge">'+badge+'</strong><div class="crStage">'+toy(r,mine,fresh)+'</div>'+
    '<strong class="crHint" role="status">'+hint+'</strong></section><div class="crNotice">仅供熟人娱乐 · 自愿参与，可换水或跳过</div>';
  const board=hub.querySelector('.crTable'),stage=board.querySelector('.crStage');
  if(!reuse){
   board.dataset.round=r.uid;
   TablePlayers.bind(board,r,{nm,send});
   // Decode the actual mounted nodes once and keep both poses alive for the round.
   board.artReady=Promise.all([preload(),...Array.from(stage.querySelectorAll('img'),img=>img.decode?.())])
    .then(([loaded])=>loaded).catch(()=>null);
   blink(board)
  }
  if(r.done)board.dataset.biting='1';
  const revision=board.revision=(board.revision||0)+1;
  const valid=()=>board.isConnected&&board.revision===revision;
  const later=(delay,fn)=>setTimeout(()=>{if(valid())fn()},delay);
  function settle(){
   board.classList.add('txDone');
   board.classList.remove('snap');
   board.insertAdjacentHTML('afterend','<section class="crBill"><b>本轮结果 · '+nm(r.turn)+' 喝 1 口</b><small>其余玩家免喝</small><small>自愿参与，可换水或跳过 · 按结算累计</small></section>'+actions());
   addLink101(hub.querySelector('.crBill'))
  }
  function bite(){
   board.classList.add('snap');
   if(fresh){sound('bite');navigator.vibrate?.([45,30,65])}
   later(fresh?110:0,()=>{
    board.classList.add('shut');
    // Keep the open jaw behind the closed pose through its first paint.
    requestAnimationFrame(()=>requestAnimationFrame(()=>board.classList.add('latched')));
    board.querySelector('.txSeats').innerHTML=seats(true);
    board.querySelector('.crHint').innerHTML='第 '+(r.trap+1)+' 号！'+nm(r.turn)+' 被咬中了 · 1 口';
    const title=board.querySelector('.crHint');
    title.dataset.words=title.textContent;
    if(title.textContent.length>16)title.style.fontSize='15px';
    later(fresh?990:0,settle)
   })
  }
  async function start(){
   const loaded=await board.artReady;
   if(!valid())return;
   if(!loaded){
    if(board.isConnected){stage.innerHTML='<button class="crRetry">玩具加载失败 · 点击重试</button>';stage.firstChild.onclick=()=>table(hub,r,{header,actions,me,nm,send,addLink101})}
    return
   }
   if(!board.isConnected)return;
   board.classList.remove('loading');
   if(r.done)return later(fresh?120:0,bite);
   if(fresh&&r.used.length){board.classList.add('safePress');sound('safe')}
   if(left<=3){
    const beat=timer=setInterval(()=>{if(!board.isConnected)clearInterval(beat);else sound('beat')},1150);
    later(280,()=>sound('beat'))
   }
  }
  start()
 }
 window.Croc238={preload,table}
})();
