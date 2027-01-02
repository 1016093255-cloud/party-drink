(()=>{
'use strict';
const files='grapes cherries strawberry apple melon mango kiwi lemon pineapple peach berries bananas mine crown back tray'.split(' ');
const boards=['5×5 彩蛋局','4×6 纯配对','4×4 快捷局'],eggs=['随机盲盒','纯喝酒雷','纯幸运王牌'],mines=['随机换位潜伏','原地锁定（仅 1 次）'],delays=['1.4 秒','2.0 秒','手动翻回'];
const types=[boards,eggs,mines,delays],fields=['棋盘模式','第 25 张牌','喝酒雷触发后','翻错停留'];
const rules=m=>({board:m&3,egg:m>>2&3,fixed:m>>4&1,wait:m>>5&3});
const pairs=m=>rules(m).board===2?8:12;
const mode=()=>[...document.querySelectorAll('.mmRules select')].reduce((m,s,i)=>m|+s.value<<[0,2,4,5][i],0);
function settings(){
 return '<fieldset class="mmRules"><legend>改桌规</legend>'+types.map((options,i)=>'<label>'+fields[i]+'<select aria-label="'+fields[i]+'">'+options.map((x,k)=>'<option value="'+k+'">'+x+'</option>').join('')+'</select></label>').join('')+'<small></small></fieldset>'
}
function tune(m){
 const box=document.querySelector('.mmRules'),list=box.querySelectorAll('select');
 if(m!=null)Object.values(rules(m)).forEach((v,i)=>list[i].value=v);
 const {board,egg}=rules(mode());
 list[1].parentNode.hidden=!!board;list[2].parentNode.hidden=!!board||egg===2;
 box.querySelector('small').textContent=preview(mode())[4]
}
document.addEventListener('change',e=>{if(e.target.closest('.mmRules'))tune()});
function subtitle(m){
 const {board,egg,fixed}=rules(m);
 return boards[board]+' · '+pairs(m)+' 对 · '+(board?'配对连翻':eggs[egg]+(egg===2?'':fixed?' · 单次':' · 换位'))
}
function preview(m){
 const {board,egg,fixed,wait}=rules(m);
 const info=board?'配对得 1 分并继续，全部配完即结束。':(egg===0?'每局随机选一种。':'')+(egg!==2?'雷罚 1 口并换人，'+(fixed?'原地锁定。':'随机换位，可重复中雷。'):'')+(egg!==1?'王牌加 1 分并连翻，只生效一次。':'');
 return [boards[board],board?'配对连翻':eggs[egg],'最低分每人 1 口','同图得 1 分并继续，翻错后'+(wait===2?'手动翻回':delays[wait]+'自动盖回')+'并换人。',info,pairs(m)+' 对配完即结算。并列最低同罚，全员同分免最低分罚。'+(board||egg===2?'':'中雷口数另计。')]
}
const images=files.map(()=>new Image());
let loading;
function preload(){
 if(!loading)loading=Promise.all(images.map(async(im,i)=>{
  im.src='memory241/'+files[i]+'.webp?v=241';await im.decode()
 })).catch(e=>{loading=null;throw e});
 return loading
}
// The room supplies one UUID. Replaying the ordered moves consumes the same draws on every client.
const decks=new WeakMap();
function init(r){
 let seed=0;
 for(const ch of r.uid)seed=(Math.imul(seed,31)+ch.charCodeAt(0))>>>0;
 const draw=n=>{
  let z=seed=(seed+0x6d2b79f5)>>>0;
  z=Math.imul(z^z>>>15,z|1);z^=z+Math.imul(z^z>>>7,z|61);
  return Math.floor(((z^z>>>14)>>>0)/4294967296*n)
 };
 const {board,egg}=rules(r.mode),count=pairs(r.mode);
 const cards=Array.from({length:count*2},(_,k)=>k%count);
 if(!board)cards.push(egg?11+egg:12+draw(2));
 for(let j=cards.length-1;j>0;j--){const k=draw(j+1);[cards[j],cards[k]]=[cards[k],cards[j]]}
 decks.set(r,{cards,draw});
 r.up=[];r.hits=r.score.map(()=>0);r.rev=0;r.lock=-1;r.pending='';r.note=''
}
const cost=(r,i)=>r.hits[i]+Number(r.cups?.includes(i)||false);
function step(r,i,x,nextSeat,rank100){
 const {cards,draw}=decks.get(r);
 if(!x||x.rev!==r.rev||!r.seats.includes(i)||r.done)return false;
 const {fixed}=rules(r.mode);
 if(x.close){
  const kind=r.pending;if(!kind)return false;
  const k=r.up.at(-1);
  if(kind==='pair'){
   r.used.push(...r.up);
   if(r.used.length===pairs(r.mode)*2){
    r.done=true;r.cups=rank100(r.cfg100,r.seats,j=>r.score[j])
   }
  }
  if(kind==='mine'&&!fixed){
   const choices=cards.map((_,j)=>j).filter(j=>j!==k&&!r.used.includes(j));
   const other=choices[draw(choices.length)];
   [cards[k],cards[other]]=[cards[other],cards[k]];
   r.note='炸弹已随机换位潜伏！'
  }else if(kind==='mine'||kind==='crown')r.lock=k;
  if(kind==='mine'||kind==='miss')r.turn=nextSeat(r.seats,r.turn);
  r.pending='';r.up=[]
 }else{
  const k=x.k;
  if(i!==r.turn||r.pending||!Number.isInteger(k)||k<0||k>=cards.length||r.used.includes(k)||r.lock===k||r.up.includes(k))return false;
  r.note='';
  if(cards[k]>=12){
   r.up=[k];
   if(cards[k]===12){r.hits[i]++;r.pending='mine'}
   else{r.score[i]++;r.pending='crown'}
  }else{
   r.up.push(k);
   if(r.up.length===2){
    r.pending=cards[k]===cards[r.up[0]]?'pair':'miss';
    if(r.pending==='pair')r.score[i]++
   }
  }
 }
 r.rev++;return true
}
function skip(r){
 if(r.pending)return false;
 r.rev++;r.up=[];r.note='';return true
}
function sound(kind){
 if(document.hidden||window.replayingTable||typeof Sound!=='undefined'&&Sound.muted)return;
 const c=DiceAudio.unlock();if(!c)return;
 function tone(a,b,d,s,v,noise=false){
  const t=c.currentTime+d,g=c.createGain(),o=noise?c.createBufferSource():c.createOscillator();
  if(noise){
   const buf=c.createBuffer(1,Math.ceil(c.sampleRate*s),c.sampleRate),w=buf.getChannelData(0);
   for(let j=0;j<w.length;j++)w[j]=Math.random()*2-1;
   o.buffer=buf;const f=c.createBiquadFilter();f.type='bandpass';f.frequency.value=a;o.connect(f).connect(g)
  }else{o.frequency.setValueAtTime(a,t);o.frequency.exponentialRampToValueAtTime(b,t+s);o.connect(g)}
  g.gain.setValueAtTime(.0001,t);g.gain.exponentialRampToValueAtTime(v,t+.012);g.gain.exponentialRampToValueAtTime(.0001,t+s);g.connect(c.destination);o.start(t);o.stop(t+s)
 }
 if(kind==='hide'){for(const d of [0,.065,.13])tone(2400-d*8800,0,d,.15,.12,true);return}
 if(kind!=='done'){tone(2700,0,0,.14,.12,true);tone(360,760,.13,.16,.047)}
 if(kind==='miss')tone(155,62,.37,.23,.115);
 if(kind==='mine'){
  tone(330,0,.22,.68,.44,true);tone(140,36,.23,.52,.18);tone(720,315,.36,.39,.062);
  navigator.vibrate?.(65)
 }
 const chimes={pair:[785,1180],crown:[840,1260,1680],done:[620,930,1240,1860]}[kind];
 chimes?.forEach((f,i)=>tone(f,f*.999,.32+i*.083,.48,.065))
}
for(const type of ['click','touchend'])document.addEventListener(type,()=>{
 if(document.querySelector('.mmRules,.mmTable'))DiceAudio.unlock()
},{passive:true,capture:true});
let active;
function table(hub,r,{header,actions,me,nm,send,addLink101}){
 const {cards}=decks.get(r),n=r.seats.length,{board,wait,fixed}=rules(r.mode),cols=board?4:5;
 if(active?.r!==r||!active.b.isConnected){
  const cell='<span class="mmBase"><span class="mmBack"></span><span class="mmTray"></span></span><span class="mmMark"></span><span class="mmShade"></span><canvas width="208" height="208"></canvas><span class="mmFx"></span>';
  hub.innerHTML=header+'<section class="txTable lmFelt mmTable"><span class="lmVersionStamp">v241</span><div class="plBar txSeats" style="--cols:'+(n<=5?n:Math.ceil(n/2))+'"></div><div class="mmProgress"><b></b><progress max="'+pairs(r.mode)+'"></progress></div><div class="mmStage"><div class="mmGrid" style="--cols:'+cols+';--rows:'+cards.length/cols+'">'+cards.map((_,j)=>'<button disabled class="mmCell" aria-label="第 '+(j+1)+' 格" style="z-index:'+(1+Math.floor(j/cols))+'">'+cell+'</button>').join('')+'</div></div><div class="mmStatus" role="status"></div></section><div class="mmFoot">最低分每人 1 口 · 自愿参与，可换水或跳过</div>';
  const b=hub.querySelector('.mmTable'),cells=[...b.querySelectorAll('.mmCell')];
  const ctx=active={r,b,cells,ready:false};
  TablePlayers.bind(b,r,{nm,send});
  b.addEventListener('click',e=>{
   const el=e.target.closest('button');if(!el||el.disabled)return;
   if(el.classList.contains('mmCell'))send('mm',{k:cells.indexOf(el),rev:r.rev},r);
   if(el.classList.contains('mmClose'))send('mm',{close:true,rev:r.rev},r);
   if(el.classList.contains('mmRetry'))load()
  });
  function load(){
   preload().then(()=>{
    if(active===ctx&&b.isConnected){ctx.ready=true;update()}
   }).catch(()=>{b.querySelector('.mmStatus').innerHTML='<button class="mmRetry">重新加载牌图</button>'})
  }
  load()
 }
 const {b,cells}=active,q=s=>b.querySelector(s);
 function update(){
  if(active?.b!==b||!b.isConnected)return;
  const ctx=active,rev=r.rev,kind=r.pending,mine=r.turn===me,high=Math.max(...r.seats.map(i=>r.score[i]));
  if(ctx.rev===rev&&ctx.loaded===ctx.ready)return;
  const changed=ctx.rev!==rev;
  ctx.rev=rev;ctx.loaded=ctx.ready;
  clearInterval(ctx.timer);clearTimeout(ctx.auto);clearTimeout(ctx.hint);
  if(changed&&rev&&!window.replayingTable){
   if(r.done)sound('done');else if(r.up.length)sound(kind);else sound('hide')
  }
  q('.txSeats').innerHTML=r.seats.map(i=>{
   const playing=!r.done&&i===r.turn,hit=r.hits[i],due=r.done&&cost(r,i);
   const status=r.done?(due?'喝'+due+'口':'免喝'):hit?'雷×'+hit:playing?'翻牌中':'';
   return '<button data-player="'+i+'" '+(i===me?'disabled':'')+' class="'+[i===me?'txMe':'',playing?'mmTurn':'',high&&r.score[i]===high?'mmLead':'',due||hit?'mmRed':''].join(' ')+'"><b><span>'+nm(i)+'</span>'+(i===me?'<em>我</em>':'')+'</b><small>'+r.score[i]+'分'+(status?' · '+status:'')+'</small></button>'
  }).join('');
  const count=r.used.length/2+Number(kind==='pair');
  q('.mmProgress b').textContent='已配对 '+count+' / '+pairs(r.mode)+' 对';
  q('progress').value=count;
  b.classList.toggle('mmMix',!!r.note);
  b.classList.toggle('mmReveal',ctx.ready);
  cells.forEach((el,j)=>{
   const up=r.up.includes(j),matched=r.used.includes(j),locked=r.lock===j||r.done&&cards[j]>=12;
   const canvas=el.querySelector('canvas'),g=canvas.getContext('2d');
   el.disabled=!ctx.ready||!mine||!!kind||up||matched||locked||r.done;
   if((up||locked)&&ctx.ready){
    g.clearRect(0,0,208,208);g.drawImage(images[cards[j]],0,0,208,208)
   }else if(!up){
    const clean=()=>{if(!r.up.includes(j)&&r.lock!==j&&!r.done)g.clearRect(0,0,208,208)};
    if(el.classList.contains('mmUp'))setTimeout(clean,190);else clean()
   }
   el.querySelector('.mmMark').textContent=matched?'✓':'';
   el.className='mmCell'+(up?' mmUp '+kind:matched?' mmPair':locked?' mmLocked':'');
  });
  const status=q('.mmStatus'),turn=mine?'轮到你了':'轮到 '+nm(r.turn);
  const normal=()=>{status.innerHTML='<b>'+turn+'</b> · '+(r.up.length?'再翻一张':'翻开第一张牌')};
  status.className='mmStatus '+kind;
  if(!ctx.ready){status.textContent='正在准备牌面…';return}
  if(r.done){
   if(b.classList.contains('txDone'))return;
   b.classList.add('txDone');
   const j=cards.findIndex(v=>v>=12);
   status.textContent=j<0?'全部配对完成':(cards[j]===12?'喝酒雷':'幸运王牌')+' · 第 '+(Math.floor(j/cols)+1)+' 行第 '+(j%cols+1)+' 列 · 不补算';
   const rows=r.seats.slice().sort((a,b)=>cost(r,b)-cost(r,a)).map(i=>{
    const low=r.cups.includes(i),hit=r.hits[i],total=cost(r,i);
    return '<div class="'+(total?'mmDue':'')+'"><b>'+nm(i)+'</b><span>'+r.score[i]+'分</span><span>'+[hit?'中雷 '+hit+' 口':'',low?'最低分 1 口':''].filter(Boolean).join(' + ')+'</span><strong>'+(total?'共 '+total+' 口':'免喝')+'</strong></div>'
   });
   hub.querySelector('.mmFoot').outerHTML='<section class="mmBill"><b>本轮结果 · '+n+' 人'+(n>2?' · 可滑动':'')+'</b><div>'+rows.join('')+'</div><small>最低分每人 1 口 · 自愿参与，可换水或跳过</small></section>'+actions();
   addLink101(hub.querySelector('.mmBill'));return
  }
  if(!kind){
   normal();
   if(r.note){status.innerHTML='<b>'+r.note+'</b> '+turn;ctx.hint=setTimeout(normal,1450)}
   return
  }
  const ms=kind==='miss'?[1400,2000,0][wait]:kind==='mine'?1500:kind==='pair'?1180:1300;
  if(kind==='miss'){
   status.innerHTML='<span>翻错了</span><button class="mmClose">立即翻回</button>';
   if(ms){
    const end=performance.now()+ms;
    const refresh=()=>{if(!b.isConnected||r.rev!==rev)return clearInterval(ctx.timer);q('.mmClose').textContent='立即翻回（'+Math.max(0,(end-performance.now())/1000).toFixed(1)+'s）'};
    refresh();ctx.timer=setInterval(refresh,100)
   }
  }else{
   status.innerHTML='<strong>'+(kind==='mine'?'踩中喝酒雷！'+nm(r.turn)+' 喝 1 口':kind==='crown'?'幸运王牌！'+nm(r.turn)+' +1 分并继续翻':'+1 分 · '+(count===pairs(r.mode)?'全部配对！':'继续翻'))+'</strong>'
  }
  // The actor sends the transition. Other seats retry in order if that client disappears.
  if(ms){
   // Leave time for the relay to deliver the actor’s close before a backup takes over.
   const slot=(r.seats.indexOf(me)-r.seats.indexOf(r.turn)+n)%n;
   const delay=mine?0:2600+1500*(slot-1);
   const close=()=>{
    if(r.rev!==rev||active!==ctx||r.done||window.replayingTable)return;
    send('mm',{close:true,rev},r);
    if(r.rev===rev)ctx.auto=setTimeout(close,4700)
   };
   ctx.auto=setTimeout(close,ms+delay)
  }
 }
 update()
}
window.Memory241={table,init,preload,mode,step,skip,settings,tune,subtitle,preview,cost}
})();
