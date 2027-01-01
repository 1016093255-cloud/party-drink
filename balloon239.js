(()=>{
 const art=['body','lever','pointer','cap','latex','torn','shard'],cache=new Map();
 const path=k=>'balloon239/'+k+'.webp?v=239';
 function preload(){
  for(const k of art)if(!cache.has(k)){
   const a=new Image();a.src=path(k);
   cache.set(k,a);a.decode?.().catch(()=>cache.delete(k))
  }
 }
 // Keep the original low bits for scoring and blind mode. Old rounds have range bits 0.
 const ranges=[24,36,48];
 const maximum=m=>ranges[(m&12)>>2]??48;
 const mode=()=>Number(document.querySelector('#bpRange')?.value??8)+Number(document.querySelector('#bpPay')?.value||0)+Number(document.querySelector('#bpRisk')?.value||0);
 const pay=m=>m&1?'固定 1 口':'充 3 下爆 2 口';
 const risk=m=>m&2?'盲炸刺激版':'压力表预警';
 const subtitle=m=>'7～'+maximum(m)+' 下 · '+pay(m)+' · '+risk(m);
 function settings(){
  return '<fieldset class="bpRules"><legend>改桌规</legend><label>爆炸范围<select id="bpRange"><option value="0">快速局 · 7～24 下</option><option value="4">标准局 · 7～36 下</option><option value="8" selected>持久局 · 7～48 下</option></select></label><label>连充爆击<select id="bpPay"><option value="0">充 3 下爆 2 口</option><option value="1">固定 1 口</option></select></label><label>预警模式<select id="bpRisk"><option value="0">压力表预警</option><option value="2">盲炸刺激版</option></select></label></fieldset>'
 }
 function preview(base,r){
  const m=r?.id==='balloon'?r.mode:mode(),p=base.slice();
  p[3]+='本局会在第 7～'+maximum(m)+' 下之间随机爆裂。';
  p[1]=risk(m);p[2]=pay(m);
  p[4]=m&2?'表盘封闭，只显示已充次数。没有危险提示，气球仍会逐下变大。':'指针根据已充次数分段前进。红区有心跳提示，进入红区前也可能爆。';
  p[5]=(m&1?'无论选几下，撑爆者只喝 1 口。':'选充 3 下时，哪怕第 1 下就爆也喝 2 口。选充 1 或 2 下撑爆只喝 1 口。')+'爆裂即停止，其他人免喝。';
  return p
 }
 // The first 32 random UUID bits are shared by every replay. No separate limit field.
 function pump(r,i,x){
  const stop=7+Math.floor(parseInt(r.uid.slice(0,8),16)*(maximum(r.mode)-6)/4294967296);
  r.size=Math.min(r.size+x,stop);
  r.score[i]=x;
  if(r.size!==stop)return false;
  r.cfg100.mult=x===3&&!(r.mode&1)?2:1;
  return true
 }
 for(const type of ['click','touchend'])document.addEventListener(type,()=>{
  if(document.querySelector('.bpTable'))DiceAudio.unlock()
 },{capture:true,passive:true});
 function sound(effect,step=0){
  if(window.replayingTable||document.hidden||(typeof Sound!=='undefined'&&Sound.muted))return;
  const c=DiceAudio.unlock();if(!c)return;
  function voice(delay,from,to,time,vol,noise=false){
   const a=noise?c.createBufferSource():c.createOscillator(),g=c.createGain(),t=c.currentTime+delay;
   let f=a.frequency;
   if(noise){
    const b=c.createBuffer(1,Math.ceil(c.sampleRate*time),c.sampleRate),v=b.getChannelData(0);
    for(let j=0;j<v.length;j++)v[j]=Math.random()*2-1;
    const filter=c.createBiquadFilter();filter.type='bandpass';filter.Q.value=1.1;f=filter.frequency;
    a.buffer=b;a.connect(filter).connect(g)
   }else a.connect(g);
   f.setValueAtTime(from,t);f.exponentialRampToValueAtTime(to,t+time);
   g.gain.setValueAtTime(0,t);g.gain.linearRampToValueAtTime(vol,t+.006);g.gain.exponentialRampToValueAtTime(.0001,t+time);
   g.connect(c.destination);a.start(t);a.stop(t+time)
  }
  if(effect==='pop'){
   voice(0,4700,370,.16,.56,true);voice(0,235,40,.25,.29);voice(.03,1500,120,.38,.33,true);
   for(let j=1;j<6;j++)voice(.075*j,2800/j,380,.105,.11/j,true)
  }else if(effect==='pulse'){
   voice(0,112,46,.23,.129);voice(.19,101,55,.21,.081)
  }else{
   voice(0,350,95,.1,.11);voice(.012,780+150*step,4200,.22,.31,true);
   voice(.084,464+step*42,710+step*72,.126,.032)
  }
 }
 const img=k=>'<img class="bp-'+k+'" alt="" draggable="false" src="'+path(k)+'">';
 const icon=()=>'<span class="bpIcon">'+img('latex')+'</span>';
 function machine(){
  return '<div class="bpStage"><div class="bpRig">'+['lever','body','pointer','cap','torn'].map(img).join('')+
    '<div class="bpBall"><div>'+img('latex')+'</div></div><div class="bpBlast"><i></i>'+
    Array.from({length:20},(_,j)=>{
     const a=j*2.4,d=30+j%5*4;
     return '<b style="--x:'+d*Math.cos(a)+'%;--y:'+d*.74*Math.sin(a)+'%;--r:'+(j%2?-1:1)*(180+j*39)+'deg;--w:'+(4+j%6)+'%;--time:'+(422+j%7*56)+'ms">'+img('shard')+'</b>'
    }).join('')+'</div></div><strong class="giftWords225 bpTitle"></strong></div>'
 }
 function table(hub,r,opts){
  const {header,actions,me,nm,send,addLink101}=opts;
  const blind=!!(r.mode&2),n=r.seats.length;
  let b=hub.querySelector('.bpTable');
  if(!b||b.dataset.round!==r.uid){
   preload();
   document.getElementById('chatBody128').hidden=true;
   hub.innerHTML=header+'<section class="txTable lmFelt bpTable bpLoading'+(n<=5?' bpLarge':'')+(blind?' bpBlind':'')+'"><span class="lmVersionStamp">v239.1</span><div class="plBar txSeats" style="--cols:'+(n<=5?n:Math.ceil(n/2))+'"></div><strong class="bpBadge" role="status"></strong>'+machine()+'<div class="bpKeys">'+[1,2,3].map(k=>'<button disabled data-do="air" data-v="'+(k-1)+'">充 '+k+' 下'+(k===3&&!(r.mode&1)?'<small>爆2口</small>':'')+'</button>').join('')+'</div><div class="bpWait"></div></section><div class="bpNotice">仅供熟人娱乐 · 自愿参与，可换水或跳过</div>';
   b=hub.querySelector('.bpTable');b.dataset.round=r.uid;
   TablePlayers.bind(b,r,{nm,send});
   b.count=0;
   b.queue=Promise.all([...b.querySelectorAll('img')].map(a=>a.decode?a.decode():new Promise((ok,no)=>{if(a.complete&&a.naturalWidth)ok();else{a.onload=ok;a.onerror=no}}))).then(()=>b.classList.remove('bpLoading')).catch(()=>{
    if(!b.isConnected)return;
    b.querySelector('.bpStage').innerHTML='<button>气泵加载失败 · 重试</button>';
    b.querySelector('.bpStage button').onclick=()=>{cache.clear();b.remove();table(hub,r,opts)}
   })
  }
  const q=s=>b.querySelector(s),size=r.size,done=!!r.done,turn=r.turn,score=r.score.slice(),cost=r.cfg100.mult;
  const instant=window.replayingTable||document.hidden;
  if(b.finished)return;
  if(done)b.finished=true;
  const actor=b.turn??turn;b.turn=turn;
  function seats(active,paid){
   q('.txSeats').innerHTML=r.seats.map(i=>{
    const hit=paid&&i===turn,playing=!paid&&i===active;
    const s=paid?(hit?'爆·'+cost+'口':'免喝'):playing?'充气中':score[i]?'充 '+score[i]:'待轮';
    return '<button data-player="'+i+'" class="'+(me===i?'txMe ':'')+(hit?'bpHit':playing?'txTurn bpTurn':'')+'" '+(i===me?'disabled':'')+'><b><span>'+nm(i)+'</span>'+(me===i?'<em>我</em>':'')+'</b><small>'+s+'</small></button>'
   }).join('')
  }
  function controls(busy){
   const mine=turn===me&&!busy;
   b.classList.toggle('bpWaiting',!mine);
   q('.bpWait').innerHTML=busy?nm(actor)+' 充气中…':'轮到 '+nm(turn)+' 充气中…';
   b.querySelectorAll('[data-do=air]').forEach(k=>k.disabled=!mine)
  }
  // Scale from the public range, independently of this round's hidden burst.
  const max=maximum(r.mode),warning=Math.round(max*9/24);
  const high=x=>!blind&&x>=warning;
  function gauge(x){
   const danger=high(x);
   b.classList.toggle('bpHot',danger);
   q('.bpBadge').textContent=(blind?'盲炸中 · ':'')+'已充 '+x+' 下'+(danger?' · 随时会爆！':'');
   const progress=x/max;
   const stretch=1-Math.exp(-progress*24/7);
   // Reserve some growth for the final strokes of longer rounds.
   const linear=(max-24)/80;
   q('.bpBall').style.transform='scale('+(.51+.49*(stretch*(1-linear)+progress*linear))+')';
   if(!blind)q('.bp-pointer').style.transform='rotate('+(-122+252*(1-Math.exp(-x*8/(7*(warning-1)))))+'deg)'
  }
  const sleep=ms=>new Promise(ok=>setTimeout(ok,ms));
  const fire=el=>{el.classList.remove('bpMove');void el.offsetWidth;el.classList.add('bpMove')};
  if(!b.initialized){b.initialized=true;seats(actor,false);gauge(0)}
  if(size>b.count)controls(true);
  b.queue=b.queue.then(async()=>{
   if(!b.isConnected||b.classList.contains('bpLoading'))return;
   clearInterval(b.pulse);
   seats(actor,false);
   if(instant){b.count=size;gauge(size)}
   for(let j=0;b.count<size;j++){
    if(!b.isConnected)return;
    sound('pump',j);fire(q('.bp-lever'));
    await sleep(92);if(!b.isConnected)return;
    gauge(++b.count);fire(q('.bpBall>div'));
    if(done&&b.count===size)break;
    await sleep(138)
   }
   if(!b.isConnected)return;
   if(!done){
    seats(turn,false);controls(r.size!==size);
    if(high(size)){
     const beat=b.pulse=setInterval(()=>{if(b.isConnected)sound('pulse');else clearInterval(beat)},1080)
    }
    return
   }
   b.classList.add('bpStretch');
   if(!instant)await sleep(120);
   if(!b.isConnected)return;
   document.getElementById('chatBody128').hidden=true;
   b.classList.remove('bpHot');b.classList.add('bpPop');
   if(!instant){sound('pop');navigator.vibrate?.([55,30,40])}
   seats(turn,true);
   const words=q('.bpTitle');
   words.innerHTML=(cost===2?'爆击！':'第 '+size+' 下爆了！')+nm(turn)+(cost===2?' 充 3 撑爆':' 中招')+' · '+cost+' 口';
   words.dataset.words=words.textContent;
   q('.bpBadge').textContent='已充 '+size+' 下';
   q('.bpWait').textContent='气球爆了！';
   if(!instant)await sleep(940);
   if(!b.isConnected)return;
   b.classList.add('txDone');
   b.insertAdjacentHTML('afterend','<section class="bpBill"><b>本轮结果 · '+nm(turn)+' 喝 '+cost+' 口</b><small>其余玩家免喝</small><small>自愿参与，可换水或跳过 · 按结算累计</small></section>'+actions());
   addLink101(hub.querySelector('.bpBill'))
  })
 }
 window.Balloon239={mode,settings,preview,subtitle,icon,pump,table,preload}
})();
