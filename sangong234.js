(()=>{
 const modes={classic:'经典翻倍',basic:'基础 1 口',zero:'只记分',two:'固定 2 口',three:'固定 3 口'};
 let mode='classic',current,local;
 function configure(p){
  const chosen=document.getElementById('sgMode')?.value;
  p.sgMode=Object.hasOwn(modes,chosen)?chosen:mode;
  p.base=({zero:0,two:2,three:3})[p.sgMode]??1
 }
 function grade(cards){
  const ranks=cards.map(c=>c%13);
  if(ranks.every(k=>k>=10)){
   const same=new Set(ranks).size===1;
   return {score:10,name:same?'大三公':'混三公',mult:same?4:3}
  }
  const score=ranks.reduce((n,k)=>n+(k<9?k+1:0),0)%10;
  return {score,name:score===9?'爆九':score+' 点',mult:score===9?2:1}
 }
 const amount=(p,winner)=>p.sgMode==='classic'?grade(p.hands[winner]).mult:p.base;
 function settings(host,help){
  warm();
  return '<div class="sgRules"><strong>庄闲逐家比牌</strong>'+
   help('A 算 1，10 和 J/Q/K 算 0，点数取个位。三张公牌胜点数牌。同点或双方都是三公，平局免喝。')+
   (host?'<label>赔付模式<select id="sgMode">'+Object.entries(modes).map(([k,v])=>'<option value="'+k+'" '+(k===mode?'selected':'')+'>'+v+'</option>').join('')+'</select></label>':'')+
   '<b>经典翻倍 · 看赢家牌型，输家喝</b><div><span>0–8 点　1 口</span><span>爆九　2 口</span><span>混三公　3 口</span><span>大三公　4 口</span></div>'+
   help('只有 J、Q、K 算公牌。三张公牌同点为大三公，否则为混三公。基础模式每次固定 1 口。')+'</div>'
 }
 const src=c=>'./cards/s'+Math.floor(c/13)+'r'+c%13+'.webp';
 const face=c=>'♠♥♦♣'[Math.floor(c/13)]+'A23456789TJQK'[c%13].replace('T','10');
 // Limit concurrent full-size decodes on mobile. Retain a 3x display surface, not 52 full bitmaps.
 const cache=new Map();
 function prepare(c){
  if(!cache.has(c)){
   const img=new Image();img.src=src(c);
   cache.set(c,img.decode().then(()=>{
    const card=document.createElement('canvas');card.width=384;card.height=550;
    const g=card.getContext('2d');g.imageSmoothingQuality='high';g.drawImage(img,0,0,384,550);
    return card
   }).catch(()=>{cache.delete(c);return null}))
  }
  return cache.get(c)
 }
 let warming=false;
 function warm(){
  if(warming)return;
  warming=true;
  let next=0;
  async function worker(){while(next<52)await prepare(next++)}
  for(let k=0;k<3;k++)worker()
 }
 function paint(el,c){
  const front=el.querySelector('.sgFront');
  const card=document.createElement('canvas');
  card.width=el.closest('.sgMini')?90:384;card.height=Math.round(card.width/.7);
  front.textContent=face(c);front.classList.toggle('red',[1,2].includes(Math.floor(c/13)));
  prepare(c).then(im=>{
   if(!im||!front.isConnected)return;
   const g=card.getContext('2d');g.imageSmoothingQuality='high';g.drawImage(im,0,0,card.width,card.height);
   front.replaceChildren(card)
  })
 }
 for(const type of ['click','touchend'])document.addEventListener(type,()=>{
  if(document.querySelector('.sgRules,.sgTable'))DiceAudio.unlock()
 },{capture:true,passive:true});
 async function cue(type){
  if(window.replayingTable||document.hidden||typeof Sound!=='undefined'&&Sound.muted)return;
  const ctx=DiceAudio.unlock();if(!ctx)return;
  try{await ctx.resume()}catch{return}
  const t=ctx.currentTime+.005;
  function tone(dt,hz,end,len,gain){
   const a=t+dt,o=ctx.createOscillator(),g=ctx.createGain();
   o.frequency.setValueAtTime(hz,a);o.frequency.exponentialRampToValueAtTime(end,a+len);
   g.gain.setValueAtTime(.0001,a);g.gain.linearRampToValueAtTime(gain,a+.004);
   g.gain.exponentialRampToValueAtTime(.0001,a+len);
   o.connect(g).connect(ctx.destination);o.start(a);o.stop(a+len+.005)
  }
  if(type==='deal'||type==='rub'){
   const b=ctx.createBuffer(1,Math.floor(ctx.sampleRate*.13),ctx.sampleRate),d=b.getChannelData(0);
   for(let i=0;i<d.length;i++)d[i]=(Math.random()-.5)*Math.sin(Math.PI*i/d.length)*(type==='deal'?.12:.07);
   const source=ctx.createBufferSource(),f=ctx.createBiquadFilter();
   f.type='bandpass';f.frequency.value=2300;source.buffer=b;source.connect(f).connect(ctx.destination);source.start()
  }else if(type==='flip')tone(0,900,170,.09,.065);
  else if(type==='lock'){tone(0,590,580,.085,.05);tone(.06,840,830,.12,.04)}
  else{
   if(type==='special')DiceAudio.play('win');
   (type==='special'?[550,825,1100,1650]:[660,990]).forEach((hz,i)=>tone(i*.075,hz,hz,.22,.038))
  }
 }
 const wait=ms=>new Promise(resolve=>setTimeout(resolve,ms));
 const locked=(p,i)=>Object.hasOwn(p.picks,i);
 const slot=(tag='span',i=0)=>'<'+tag+' class="sgCard" '+(tag==='button'?'type="button" aria-label="翻开第 '+(i+1)+' 张"':'')+'><span class="sgFront" aria-hidden="true"></span><i class="lmBack"></i></'+tag+'>';
 const hand=(mine,done)=>'<div class="sgHand '+(mine?'sgMine':'sgHouse')+'">'+[0,1,2].map(i=>slot(mine&&!done?'button':'span',i)).join('')+'</div>';
 function seats(r,{me,nm}){
  const n=r.seats.length,cols=n<=5?n:Math.ceil(n/2);
  return '<div class="plBar txSeats" style="--cols:'+cols+'">'+r.seats.map(i=>{
   const bank=i===r.p.bank;
   return '<button class="'+(bank?'txDealer ':'')+(i===me?'txMe':'')+'" data-player="'+i+'" '+(i===me?'disabled':'')+'><b><span>'+nm(i)+'</span>'+(bank?'<em>庄</em>':'')+(me===i?'<em>我</em>':'')+'</b><small>待亮</small></button>'
  }).join('')+'</div>'
 }
 function refresh(r){
  if(current?.r!==r||!current.board.isConnected)return false;
  const {board,me}=current,p=r.p,bank=p.bank===me;
  const count=Object.keys(p.picks).length,total=r.seats.length-1;
  for(const i of r.seats)board.querySelector('[data-player="'+i+'"] small').textContent=i===p.bank?'等亮牌':locked(p,i)?'已锁定':'待亮';
  const btn=board.querySelector('.sgReady');
  btn.disabled=bank?count!==total:locked(p,me);
  btn.textContent=bank?(count===total?'同时亮牌':'等待闲家 · '+count+'/'+total):locked(p,me)?'已锁定 · 等待庄家亮牌':'准备亮牌';
  if(!bank&&locked(p,me)){
   board.classList.add('sgLocked');
   board.querySelectorAll('.sgMine button,.sgAll').forEach(b=>b.disabled=true);
   if(local.up.size<3)board.querySelector('.sgHint').textContent='等待全桌亮牌'
  }
  return true
 }
 function render(r,ctx){
  const {me,nm}=ctx,p=r.p,bank=me===p.bank,done=r.done;
  mode=p.sgMode||'basic';
  if(local?.uid!==r.uid)local={uid:r.uid,up:new Set()};

  queueMicrotask(()=>mount(r,ctx));
  return '<section class="txTable lmFelt sgTable '+(done?'txDone txBusy':'')+'"><span class="lmVersionStamp">v235</span>'+
   seats(r,ctx)+(done?'':'<div class="sgMeta"><span>'+modes[mode]+'</span><b>庄家 '+nm(p.bank)+'</b></div>')+
   (!bank?'<div class="sgLabel sgBankLabel">庄家手牌</div>'+hand(false,done):'')+
   (p.hands[me]?'<div class="sgLabel sgSelfLabel">'+(bank?'我的庄牌':'我的手牌')+'</div>'+hand(true,done):'')+
   (done?'<div class="sgHint">开牌中…</div>':'<div class="sgTools"><span class="sgHint" aria-live="polite">点按或上拖看牌</span><button class="sgAll">一键全开</button></div>'+
   '<button class="sgReady" data-do="p97" data-v="'+(bank?'reveal':'pick:0')+'" disabled>准备亮牌</button>')+
   '</section>'+(done?'<div class="box totals98 sgBill"></div>':'')
 }
 function badge(cards){
  const g=grade(cards);
  return '<b class="sgGrade g'+g.mult+'">'+g.name+'</b>'
 }
 function settled(r,board,{me,nm}){
  const p=r.p,bank=p.bank,rows=p.rows;
  const totals=new Map(p.drinks.map(d=>[d.i,d.sips]));
  for(const i of r.seats){
   const result=rows.find(x=>x.j===i),g=grade(p.hands[i]);
   const seat=board.querySelector('[data-player="'+i+'"]');
   seat.querySelector('small').textContent=totals.get(i)?'喝 '+totals.get(i)+' 口':
    i===bank?g.name:result.loser===null?'平局':g.name+'·赢'+result.amount;
   if(g.mult>1)seat.classList.add('sgPremium')
  }
  const label=board.querySelector('.sgBankLabel');
  if(label)label.innerHTML='庄家 '+badge(p.hands[bank]);
  const mine=board.querySelector('.sgSelfLabel');
  if(mine)mine.innerHTML=(me===bank?'我的庄牌 ':'我的手牌 ')+badge(p.hands[me]);
  const result=rows.find(x=>x.j===me);
  const won=result?.loser===bank;
  const winner=result&&!won?bank:me;
  const g=grade(p.hands[result?winner:bank]);
  const boost=mode==='classic'&&g.mult>1;
  const prefix=g.name+(boost&&(result||rows.some(x=>x.loser===x.j))?' · '+g.mult+'倍':'')+' · ';
  const text=!result?prefix+'庄家合计 '+totals.get(bank)+' 口':
   result.loser===null?'平局 · 免喝':prefix+(won?'庄家':'自己')+'喝 '+result.amount+' 口';
  const hint=board.querySelector('.sgHint');
  hint.innerHTML='<strong class="giftWords225 sgWords">'+text+'</strong>';
  hint.firstChild.dataset.words=text;
  const bill=board.parentNode.querySelector('.sgBill');
  const next=r.seats[(r.seats.indexOf(bank)+1)%r.seats.length];
  bill.insertAdjacentHTML('afterbegin','<div class="sgHeading"><strong>▼ 逐家结算 · '+rows.length+' 家'+(rows.length>1?' · 可滑动':'')+'</strong><span>下一庄 '+nm(next)+'</span></div><div class="sgRows">'+
   rows.map(x=>'<div><b>'+nm(x.j)+'</b><div class="sgMini">'+p.hands[x.j].map(()=>slot()).join('')+'</div>'+badge(p.hands[x.j])+
    '<span>'+(x.loser===null?'平局免喝':(x.loser===bank?'庄家':'闲家')+'喝 '+x.amount+' 口')+'</span></div>').join('')+
   '</div><div class="sgTotal"><strong>本局累计</strong>'+p.drinks.map(d=>'<span><b>'+nm(d.i)+'</b>'+d.sips+'口</span>').join('')+'</div>');
  bill.querySelectorAll('.sgMini').forEach((group,k)=>group.querySelectorAll('.sgCard').forEach((el,i)=>{
   paint(el,p.hands[rows[k].j][i]);el.classList.add('sgUp')
  }));
  board.classList.remove('txBusy');
  cue(rows.some(x=>x.amount>1)&&mode==='classic'?'special':'win')
 }
 async function flip(el,c){
  if(!el.isConnected)return;
  cue('flip');
  el.style.removeProperty('--peek');
  const back=el.animate([{transform:'rotateY(0)'},{transform:'rotateY(90deg)'}],{duration:115,fill:'forwards'});
  await back.finished;
  if(!el.isConnected)return;
  el.classList.add('sgUp');back.cancel();
  await el.animate([{transform:'rotateY(-90deg)'},{transform:'rotateY(0)'}],{duration:165,easing:'ease-out'}).finished;
  el.setAttribute('aria-label',face(c))
 }
 function interactive(r,board,me){
  const cards=r.p.hands[me],up=local.up;
  const all=board.querySelector('.sgAll'),hint=board.querySelector('.sgHint');
  const slots=[...board.querySelectorAll('.sgMine button')];
  function progress(){
   all.disabled=up.size===3||locked(r.p,me);
   if(up.size===3)hint.innerHTML='自己 · '+badge(cards);
   else if(!locked(r.p,me)&&up.size)hint.textContent='已看 '+up.size+'/3'
  }
  async function turn(i){
   const el=slots[i];
   if(el.disabled||!el.isConnected||el.dataset.moving||up.has(i))return;
   el.dataset.moving='1';el.disabled=true;
   try{navigator.vibrate?.(10)}catch{}
   await flip(el,cards[i]);
   if(!el.isConnected)return;
   if(locked(r.p,me)){el.classList.remove('sgUp');el.setAttribute('aria-label','已锁定');return}
   up.add(i);progress()
  }
  slots.forEach((el,i)=>{
   paint(el,cards[i]);
   if(up.has(i)){el.classList.add('sgUp');el.disabled=true;el.setAttribute('aria-label',face(cards[i]))}
   let start,dragged=false;
   el.onpointerdown=e=>{
    if(el.disabled||!e.isPrimary)return;
    DiceAudio.unlock();start=e.clientY;dragged=false;el.setPointerCapture?.(e.pointerId)
   };
   el.onpointermove=e=>{
    if(start==null||el.disabled)return;
    const dy=Math.max(0,start-e.clientY);
    if(!dragged&&dy>5){dragged=true;cue('rub')}
    if(!dragged)return;
    el.style.setProperty('--peek',Math.min(.48,dy/el.offsetHeight)*100+'%');
    if(dy>el.offsetHeight*.34){start=null;turn(i)}
   };
   el.onpointercancel=el.onpointerup=()=>{start=null;el.style.removeProperty('--peek')};
   el.onclick=e=>{if(!dragged||e.detail===0)turn(i);dragged=false};
   el.oncontextmenu=e=>e.preventDefault()
  });
  all.onclick=async()=>{
   all.disabled=true;
   for(let i=0;i<3;i++)if(!slots[i].disabled){turn(i);await wait(165)}
  };
  board.querySelector('.sgReady').addEventListener('click',()=>cue('lock'));
  progress();refresh(r)
 }
 async function mount(r,ctx){
  const board=document.querySelector('#hub .sgTable');
  if(!board||board.dataset.bound)return;
  board.dataset.bound='1';const {me,nm,send}=ctx,p=r.p;
  const first=current?.r.uid!==r.uid;
  current={board,r,me};
  TablePlayers.bind(board,r,{nm,send});
  if(r.done)board.querySelectorAll('.txSeats small').forEach(s=>s.textContent='开牌中');
  const chat=document.getElementById('chatBody128');
  if(chat&&(first||r.done))chat.hidden=true;
  for(const i of new Set([me,p.bank]))p.hands[i]?.forEach(prepare);
  warm();
  if(!r.done){
   if(first){cue('deal');board.classList.add('sgDeal')}
   interactive(r,board,me);return
  }
  const flips=[];
  for(const i of new Set([p.bank,me])){
   if(!p.hands[i])continue;
   const cards=board.querySelectorAll((i===me?'.sgMine':'.sgHouse')+' .sgCard');
   cards.forEach((el,k)=>{
    const c=p.hands[i][k];paint(el,c);
    if(window.replayingTable)el.classList.add('sgUp');
    else flips.push(wait(165*k).then(()=>flip(el,c)))
   })
  }
  await Promise.all(flips);
  if(board.isConnected)settled(r,board,ctx)
 }
 window.TableCardArt={warm,prepare,paint,slot,cue};
 window.Sangong234={settings,configure,grade,amount,render,refresh}
})();
