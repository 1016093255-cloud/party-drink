// 斗牛 · Shared rank rules live in evalNiuNiu. Only revealed hands enter the table view.
window.Bull244=function({hub,online,me,nm,send,read,seal,shuffle,credit101,at,chair,current,show,choose}){
 const range=n=>Array.from({length:n},(_,i)=>i),name=(r,i)=>online?nm(i):escapeHtml(r.labels[i]);
 const rank=c=>'A23456789TJQK'[c%13].replace('T','10'),suit=c=>'♠♥♦♣'[Math.floor(c/13)];
 const count=m=>range(5).filter(j=>m>>j&1).length;
 const text=c=>suit(c)+rank(c);
 function grade(cards){
  const v=evalNiuNiu(cards.map(c=>({rank:rank(c),suit:suit(c)})));
  const max=cards.find(c=>NN_RANK_POWER[rank(c)]*10+NN_SUIT_POWER[suit(c)]===v.score%1000);
  const triple=v.tier>0&&v.tier<=10?v.groupIdx:[],rest=range(5).filter(i=>!triple.includes(i));
  const points=idx=>idx.reduce((t,j)=>t+NN_POINT[rank(cards[j])],0);
  return {...v,max,triple,rest,sum:points(triple),other:points(rest)}
 }
 function bill(seats,cards,b,all,plus,each){
  const g=cards.map(h=>h&&grade(h)),order=seats.slice().sort((a,c)=>g[c].score-g[a].score);
  const first=order[0],last=order.at(-1),better=order.filter(i=>g[i].score>g[b].score),loss=better.length;
  const rows=seats.map(i=>{
   const win=g[i].score>g[b].score;
   const tie=seats.some(j=>j!==i&&(all||j===b||i===b)&&g[i].tier===g[j].tier);
   let sips=0,label='';
   if(all){label=i===first?'最大':i===last?'最小':'通比';if(i===last)sips=plus?g[first].mult:1}
   else if(i===b){
    label=!loss?'通杀':loss===seats.length-1?'通赔':'庄家';
    if(loss)sips=plus?g[first].mult:each?loss:loss===seats.length-1?2:1
   }else{label=win?'胜庄':'负庄';if(!win)sips=plus?g[b].mult:1}
   return {i,label,sips,tie,reason:tie?text(g[i].max)+' 最大':''}
  });
  return {rows,loss,first}
 }
 function sound(k){
  if(Sound.muted||document.hidden||window.replayingTable)return;
  const c=DiceAudio.unlock();if(!c||c.state!=='running')return;
  function fx(h,z,t,d,v,noise=false){
   const src=noise?c.createBufferSource():c.createOscillator(),gain=c.createGain(),a=c.currentTime+t;
   if(noise){
    const b=c.createBuffer(1,Math.ceil(d*c.sampleRate),c.sampleRate),p=b.getChannelData(0);
    for(let i=0;i<p.length;i++)p[i]=Math.random()*2-1;
    src.buffer=b;const f=c.createBiquadFilter();f.type='bandpass';f.frequency.value=h;src.connect(f).connect(gain)
   }else{src.frequency.setValueAtTime(h,a);src.frequency.exponentialRampToValueAtTime(z,a+d);src.connect(gain)}
   gain.gain.setValueAtTime(.0001,a);gain.gain.exponentialRampToValueAtTime(v,a+.006);gain.gain.exponentialRampToValueAtTime(.0001,a+d);gain.connect(c.destination);src.start(a);src.stop(a+d)
  }
  if(k==='deal')range(8).forEach(j=>fx(2700+j*160,0,j*.075,.12,.15,true));
  else if(k==='flip'){fx(3300,0,0,.09,.25,true);fx(530,150,0,.06,.05)}
  else if(k==='bell'){fx(1230,1220,0,.53,.09);fx(2460,2440,.02,.38,.04)}
  else if(!k)fx(260,60,0,.38,.13);
  else{fx(700,95,0,.075,.13);if(k>=7)fx(1400,1398,.08,.6,.08);if(k>=10){fx(295,456,.06,.52,.11);fx(590,912,.06,.56,.05);fx(980,0,.11,1,.13,true)}}
 }
 const shoe='./stage210/back.svg',src=c=>'./cards/s'+Math.floor(c/13)+'r'+c%13+'.webp';
 let warm;
 const cache=new Map();
 function load(c){
  if(!cache.has(c)){
   const img=new Image();img.src=c<0?shoe:src(c);
   cache.set(c,img.decode().then(()=>{
    const t=document.createElement('canvas');t.width=320;t.height=458;t.getContext('2d').drawImage(img,0,0,320,458);return t
   }).catch(()=>null))
  }
  return cache.get(c)
 }
 function preload(){
  if(warm)return;warm=true;let i=-1;
  async function run(){while(i<52)await load(i++)}
  range(4).forEach(run)
 }
 let focus,ui,interval,serial=Promise.resolve();
 const vault=new WeakMap();
 const live=(r,i)=>!online||at(i);
 const mine=r=>r.local244?r.player:me;
 const admin=r=>r.local244||me===chair(r);
 const chief=r=>r.local244?0:r.seats.find(i=>live(r,i));
 const authority=r=>me===chief(r)&&!window.replayingTable;
 function init(r){
  r.labels??=[];r.mode={all:false,plus:false,each:false};r.mask={};r.hands={};r.seq=0;r.done=true;r.player=0;r.roster=r.seats.slice();
  preload()
 }
 function offline(){
  const labels=state.players.slice(0,10).map(p=>p.name);
  while(labels.length<2)labels.push('玩家'+(labels.length+1));
  const r={id:'niuniu',local244:true,p:{bank:0},dealer:0,seats:range(labels.length),uid:crypto.randomUUID(),labels};
  init(r);return r
 }
 function push(r,op,x={}){
  const data={op,seq:r.seq,rev:r.chairRev||0,...x};
  if(online)send('bull',data,r);else receive(r,0,data)
 }
 function redraw(r){if(show(r))render(r)}
 function away(r){
  if(r!==current()||!online||!authority(r))return;
  if(r.done&&!live(r,chair(r))){
   const k=r.seats.indexOf(chair(r)),to=r.seats.slice(k+1).concat(r.seats.slice(0,k)).find(i=>live(r,i));
   if(to!=null)push(r,'succession',{to})
  }
  if(!r.done&&Date.now()>r.started+15500&&!live(r,r.p.bank))request(r,'force',me)
 }
 function request(r,op,i,x={}){
  if(window.replayingTable){setTimeout(()=>{if(r===current()&&r.seq===x.seq&&r.done===(op==='start'))request(r,op,i,x)},160);return}
  if(!authority(r))return;
  const seq=r.seq,rev=r.chairRev||0;
  serial=serial.then(async()=>{
   if(r!==current()||seq!==r.seq||rev!==(r.chairRev||0)||!authority(r))return;
   if(op==='start'){
    if(!r.done||i!==chair(r)||r.dealing)return;
    const seats=r.roster.filter(j=>live(r,j));if(seats.length<2||!seats.includes(i))return showToast('至少需要两人在线');
    const deck=shuffle(range(52)).slice(0,seats.length*5);
    const boxes={};
    // The room authority keeps a sealed copy for replay. The next live seat is the standby.
    if(online)await Promise.all(seats.slice(0,2).map(async j=>boxes[j]=await seal(j,deck)));
    if(r!==current()||!r.done||rev!==(r.chairRev||0)||seq!==r.seq)return;
    vault.set(r,deck);r.dealing=true;
    push(r,'deal',{seats,boxes,at:Date.now(),owner:me});return
   }
   if(r.done||!r.seats.includes(i)||r.ending)return;
   if(op==='force'&&(Date.now()<r.started+15000||![chair(r),r.dealer,chief(r)].includes(i)))return;
   const deck=vault.get(r)||await read(r.boxes[me]);vault.set(r,deck);
   if(r!==current()||seq!==r.seq||r.done)return;
   const get=j=>deck.slice(5*r.seats.indexOf(j),5*r.seats.indexOf(j)+5);
   if(op==='flip'){
    const j=x.j;
    if(!Number.isInteger(j)||j<0||j>5)return;
    const mask=(r.sent?.[i]||r.mask[i]||0)|(j===5?31:1<<j);
    if(mask===(r.sent?.[i]||r.mask[i]))return;
    const cards=get(i),out={i,mask};
    if(mask===31||!online)out.cards=cards;
    else out.private=await seal(i,cards.map((c,k)=>mask>>k&1?c:null));
    if(r!==current()||r.done||seq!==r.seq)return;
    r.sent[i]=mask;push(r,'opened',out);
    if(!r.seats.every(j=>(r.sent[j]||r.mask[j])===31))return
   }
   const hands=[];for(const j of r.seats)hands[j]=get(j);
   const b=r.p.bank,m=r.p;
   r.ending=true;push(r,'end',{hands,result:bill(r.seats,hands,b,m.all,m.plus,m.each)})
  }).catch(()=>{r.dealing=false;showToast('正在同步手牌，请稍后重试')})
 }
 function receive(r,i,x){
  if(!x||r.seq!==x.seq||x.rev!==(r.chairRev||0)||!r.seats.includes(i))return;
  const op=x.op,actor=r.local244?(op==='flip'?r.player:chair(r)):i;
  if(op==='rules'&&r.done&&actor===chair(r)){
   r.mode={all:!!x.all,plus:!!x.plus,each:!!x.each};
   if(!r.result)r.p.all=r.mode.all;
   redraw(r);return
  }
  if(op==='start'||op==='flip'||op==='force'){if(op==='start'&&!r.done||op!=='start'&&r.done)return;request(r,op,actor,x);return}
  if(online&&i!==r.seats[0]&&i!==chief(r)&&!window.replayingTable)return;
  if(op==='succession'&&r.done&&r.seats.includes(x.to)&&x.to!==chair(r)){
   r.nextChair=x.to;r.chairRev=x.rev+1;document.querySelector('.chairPicker')?.close();redraw(r);return
  }
  if(op==='deal'&&r.done&&x.seats.includes(chair(r))){
   const b=chair(r);
   if(online&&me!==i)vault.delete(r);
   Object.assign(r,{seq:r.seq+1,seats:x.seats,p:{...r.mode,bank:b},done:false,ending:false,dealing:false,mask:{},sent:{},hands:{},result:null,boxes:x.boxes,started:x.at,player:x.seats[0]});
   focus=null;document.querySelector('.chairPicker')?.close();redraw(r);return
  }
  if(r.done)return;
  if(op==='opened'&&r.seats.includes(x.i)){
   const j=x.i,old=r.mask[j]||0;
   if((old|x.mask)!==x.mask||old===x.mask)return;
   r.mask[j]=x.mask;
   if(x.cards)r.hands[j]=x.cards;
   else if(j===me)read(x.private).then(h=>{if(r.mask[j]===x.mask&&r.seq===x.seq&&!r.done){r.hands[j]=h;redraw(r)}}).catch(()=>showToast('手牌同步中'));
   redraw(r)
  }else if(op==='end'){
   r.result=x.result;r.hands=x.hands;r.done=true;vault.delete(r);
   for(const j of r.seats)r.mask[j]=31;
   if(online)credit101(x.result.rows.map(o=>[o.i,o.sips]));
   redraw(r)
  }
 }
 const subtitle=m=>(m.all?'全员通比':'庄家模式')+' · 3+2 自动亮牛 · '+(m.plus?'牌型加口':'轻饮统一')+(!m.all?' · 可换庄':'');
 function rules(m){
  return (m.all?'最大牌赢，仅最小牌喝。':'每位闲家单独与庄家比。赢庄免喝，输庄按规则喝。')+
  (m.plus?'按赢家牌型计口。无牛至牛六 1 口，牛七至九 2 口，牛牛 3 口，五花、炸弹、五小牛 4 口。'+(m.all?'':'庄家有输只按最大赢家计一次，通赔同样。'):
   m.all?'最小牌 1 口，其余免喝。':'闲家输 1 口。庄家通杀免喝，'+(m.each?'每输一家喝 1 口。':'有输 1 口，通赔 2 口。'))
 }
 function dialog(r,edit){
  const d=document.createElement('dialog'),m={...r.mode};d.className='bfModal';
  function select(key,title,a,b){return '<label>'+title+'<select name="'+key+'"><option value="0">'+a+'</option><option value="1" '+(m[key]?'selected':'')+'>'+b+'</option></select></label>'}
  d.innerHTML='<header><b>'+(edit?'改桌规':'玩法预览')+'</b><button aria-label="关闭">×</button></header>'+
   (edit?(r.local244?'<label>线下人数<select name="size">'+range(9).map(k=>'<option '+(r.seats.length===k+2?'selected':'')+'>'+(k+2)+'</option>').join('')+'</select></label>':'')+select('all','比牌模式','庄家模式','全员通比')+select('plus','扣酒规则','轻饮统一','牌型加口')+select('each','庄家罚酒','保底封顶','按输家数计口'):'<h3>'+subtitle(m)+'</h3><p>每人五张，A 算 1，J、Q、K 算 10。三张凑十的倍数，余下两张看个位，整十为牛牛。</p><p>五小牛 ＞ 炸弹牛 ＞ 五花牛 ＞ 牛牛 ＞ 牛九至牛一 ＞ 无牛。同型比最大单牌，K 最大，A 最小。同点比 ♠ ＞ ♥ ＞ ♣ ＞ ♦。</p>')+
   '<p class="bfExplain"></p><small>自愿参与，可换水或跳过</small>'+(edit?'<button class="bfSave">保存桌规</button>':'');
  const explain=()=>{d.querySelector('.bfExplain').textContent=rules(m);if(edit)d.querySelector('[name=each]').disabled=m.all||m.plus};
  explain();d.onchange=e=>{if(e.target.name!=='size')m[e.target.name]=!!+e.target.value;explain()};
  d.querySelector('header button').onclick=()=>d.close();
  if(edit)d.querySelector('.bfSave').onclick=()=>{if(r.local244&&r.seats.length!==+d.querySelector('[name=size]').value){
    const n=+d.querySelector('[name=size]').value;
    r.labels=range(n).map(j=>r.labels[j]||state.players[j]?.name||'玩家'+(j+1));
    r.seats=range(n);r.nextChair=0;r.chairRev=0;r.p.bank=0;r.result=null;init(r);ui=null
   }
   if(r.done&&admin(r))push(r,'rules',m);d.close()};
  document.body.append(d);d.onclose=()=>d.remove();d.showModal()
 }
 function card(j,main=false){
  const tag=main?'button':'span';
  return '<'+tag+' class="bfCard" data-pos="'+j+'" '+(main?'aria-label="翻开第 '+(j+1)+' 张"':'')+'><i></i><b></b></'+tag+'>'
 }
 const five=main=>range(5).map(j=>card(j,main)).join('');
 async function turn(el,c,delay,loud){
  if(c==null||el.dataset.up)return;
  el.dataset.up='1';
  const t=await load(c);if(!el.isConnected)return;
  const front=el.querySelector('b');
  if(t){
   const a=document.createElement('canvas');a.width=t.width;a.height=t.height;a.getContext('2d').drawImage(t,0,0);front.append(a)
  }else front.textContent=text(c);
  if(delay>=0){
   await new Promise(ok=>setTimeout(ok,delay));if(!el.isConnected)return;
   if(loud)sound('flip');
   const flip=el.animate([{transform:'rotateY(0deg)'},{transform:'rotateY(90deg)'}],{duration:105,fill:'forwards'});
   await flip.finished.catch(()=>{});flip.cancel()
  }
  el.classList.add('up');
  if(delay>=0)await el.animate([{transform:'rotateY(-90deg)'},{transform:'rotateY(0deg)'}],{duration:135,easing:'ease-out'}).finished.catch(()=>{})
 }
 function badge(g){return '<strong class="bfBadge tier'+(g.tier>=11?4:g.tier===10?3:g.tier>=7?2:g.tier?1:0)+'">'+g.name+'</strong>'}
 function format(r,j){
  const row=r.result.rows.find(x=>x.i===j);
  return row.label+' · '+(row.sips?'喝 '+row.sips+' 口':'免喝')
 }
 function settle(u){
  const {r,q}=u,{first,loss,rows}=r.result;
  const title=r.p.all?'全员通比 · '+name(r,first)+' 最大':'本局庄家 '+name(r,r.p.bank)+'　赢 '+(rows.length-loss-1)+' / 输 '+loss;
  q('.bfBill').innerHTML='<strong>'+title+'</strong><div>本轮结果 · '+rows.length+' 人'+(rows.length>2?' · 可滑动':'')+(online?'<button data-board101>查看累计榜 ›</button>':'')+'</div><section>'+rows.map(({i,sips,tie,reason})=>{
   const g=grade(r.hands[i]);return '<div><b>'+name(r,i)+'</b><span>'+g.name+(tie?'同型 · '+reason:'')+'</span><em class="'+(sips?'lost':'')+'">'+format(r,i)+'</em></div>'
  }).join('')+'</section>';
  u.panel.classList.add('bfEnd')
 }
 function seats(u){
  const {r,q}=u,b=chair(r),end=u.finished&&r.result;
  q('.plBar').innerHTML=r.seats.map(j=>{
   const row=end&&end.rows.find(o=>o.i===j),bank=!r.mode.all&&j===b;
   const seen=count(r.mask[j]||0),state=row?format(r,j).replaceAll(' ','').replace('喝1口','1口'):!live(r,j)?'暂离':!r.seq?'待发牌':seen===5?'已亮':seen?'已亮'+seen+'张':'待亮';
   return '<button data-player="'+j+'" class="'+(bank?'txDealer ':'')+(j===mine(r)?'txMe ':'')+(row?row.sips?'bfRed':'bfWin':'')+'"><b><span>'+name(r,j)+'</span>'+(bank?'<em>庄</em>':'')+(j===mine(r)?'<em>我</em>':'')+'</b><small>'+state+'</small></button>'
  }).join('');
  if(!online)document.getElementById('playerCountLabel').dataset.bull='玩家 '+r.seats.length;
  q('.bfCount').textContent=(r.seq?'本轮已亮 '+r.seats.filter(j=>r.mask[j]===31).length+'/'+r.seats.length:r.seats.length+' 人入座 · 等待发牌')+(r.chairRev&&r.done?' · 下一庄 '+(!r.mode.all?(online?table.names[b]:r.labels[b]):'通比'):'')
 }
 function opponents(u){
  const {q,r}=u,b=r.p.bank,them=r.seats.filter(j=>j!==mine(r)),open=j=>r.mask[j]===31;
  if(!them.length)return;
  if(!r.p.all&&them.includes(b))them.unshift(...them.splice(them.indexOf(b),1));
  const pick=them.includes(focus)?focus:!r.p.all&&them.includes(b)?b:them.filter(open).sort((i,j)=>grade(r.hands[j]).score-grade(r.hands[i]).score)[0]??them[0];
  const ids=them.length<=3?them:[pick],zone=q('.bfOpp');
  zone.className='bfOpp rows'+ids.length;
  const key=ids.map(i=>i+':'+open(i)).join();
  if(zone.dataset.key!==key){
   zone.dataset.key=key;
   zone.innerHTML=ids.map(i=>'<div data-ref="'+i+'"><b>'+(!r.p.all&&i===b?'庄 · ':'')+name(r,i)+'</b><div>'+five(false)+'</div><span>'+(online?'<button data-give="'+i+'">送礼</button>':'')+'</span></div>').join('')+'<aside class="bfShoe"></aside>'
  }
  for(const i of ids){
   if(!open(i))continue;
   const el=zone.querySelector('[data-ref="'+i+'"]'),h=r.hands[i],g=grade(h);
   if(!el.querySelector('.bfBadge')){
    const flips=[...el.querySelectorAll('.bfCard')].map((c,j)=>turn(c,h[j],u.finished?-1:j*52,false));
    Promise.all(flips).then(()=>{if(el.isConnected&&!el.querySelector('.bfBadge'))el.lastElementChild.insertAdjacentHTML('afterbegin',badge(g))})
   }
   if(u.finished&&r.result?.rows.find(o=>o.i===i).tie)el.querySelectorAll('.bfCard')[h.indexOf(g.max)].classList.add('bfHigh')
  }
 }
 function controls(u){
  const {r,q}=u,act=admin(r),playing=r.seq&&!u.finished;
  const btn=(k,t,off=false)=>'<button data-bf="'+k+'" '+(off?'disabled':'')+'>'+t+'</button>';
  const force=!r.done&&Date.now()-r.started>=15000&&(act||me===r.dealer||me===chief(r));
  const current=mine(r),seen=r.mask[current]===31;
  let html;
  if(playing)html=btn('open',seen?'已亮牌':'全部亮牌',seen||r.done||u.flying||!r.seats.includes(current))+(force?btn('force','全桌结算'):btn('deal','发下一局',true));
  else if(act)html=btn('deal',r.seq?'发下一局':'发牌开局')+(!r.mode.all?btn('chair','换庄'):'')+btn('rules','改桌规');
  else html='<span>等待'+(r.mode.all?' ':'庄家 ')+name(r,chair(r))+' 开启下一局</span>';
  if(q('.bfActions').innerHTML!==html)q('.bfActions').innerHTML=html;
  q('.bfTip').textContent=r.local244?'点座位切换手牌 · 线下轮流亮牌':playing?'点牌翻开，最后一张可向上搓 · 本局结算后再换庄':r.seq?'点座送礼 · 点已亮牌型查看手牌':'发牌后 15 秒可全桌结算'
 }
 function fly(u){
  const {q,panel}=u,base=panel.getBoundingClientRect(),from=q('.bfShoe').getBoundingClientRect();
  sound('deal');u.flying=true;
  const all=[...panel.querySelectorAll('.plBar button,.bfMine .bfCard')];
  all.forEach((el,k)=>{
   const to=el.getBoundingClientRect(),a=document.createElement('i');a.className='bfFly';panel.append(a);
   const x=from.left-base.left,y=from.top-base.top,X=to.left-base.left+to.width/2-15,Y=to.top-base.top;
   const pt=(x,y,r)=>({transform:'translate('+x+'px,'+y+'px) rotate('+r+'deg)'});
   a.animate([pt(x,y,25),pt((x+X)/2,(y+Y)/2-32,-10),pt(X,Y,0)],{duration:290,delay:405*k/all.length,easing:'ease-out',fill:'backwards'}).finished.then(()=>a.remove())
  });
  setTimeout(()=>{if(ui===u){u.flying=false;controls(u)}},720)
 }
 function arrange(u,h){
  const {q,panel}=u,g=grade(h),stack=q('.bfMine');
  if(!u.arranged){
   u.arranged=true;q('.bfTitle').innerHTML=badge(g);
   if(g.triple.length){
    stack.classList.add('split');
    [...g.triple,...g.rest].forEach((j,k)=>{stack.children[j].style.setProperty('--place',k);if(k>=3)stack.children[j].classList.add('bfPoint')});
    q('.bfLabels').innerHTML='<span>凑十 · '+g.sum+'</span><span>点数 · '+(g.tier===10?g.other:g.tier)+'</span>'
   }
   if(!u.finished)sound(g.tier);
   if(g.tier>=10&&!u.finished)range(26).forEach(i=>{
    const a=document.createElement('i');a.className='bfConf';a.style.background=['#ffcd60','#fee8b2','#ec614c'][i%3];stack.append(a);
    a.animate([{transform:'translate(0,-12px)'},{transform:'translate('+Math.cos(i*2.4)*135+'px,'+(-85+Math.sin(i)*58)+'px) rotate(420deg)'},{transform:'translate('+Math.cos(i*2.4)*164+'px,68px) rotate(660deg)',opacity:0}],{duration:880+i*8}).finished.then(()=>a.remove())
   })
  }
  if(u.finished&&u.r.result?.rows.find(o=>o.i===mine(u.r))?.tie)stack.children[h.indexOf(g.max)].classList.add('bfHigh')
 }
 function refresh(u){
  const {q,r,panel}=u,j=mine(r),h=r.hands[j],mask=r.mask[j]||0;
  seats(u);opponents(u);controls(u);
  let lag=0;
  if(h)for(const [k,el] of [...q('.bfMine').querySelectorAll('.bfCard')].entries()){
   if(!(mask>>k&1)||el.dataset.up||h[k]==null)continue;
   u.pending++;
   turn(el,h[k],u.finished?-1:lag,!u.finished).then(()=>{
    u.pending--;if(!u.pending&&ui===u&&r.mask[j]===31)arrange(u,r.hands[j])
   });
   lag+=108
  }
  if(r.result&&!u.finished&&!u.wait){
   u.wait=true;
   const done=()=>{if(ui!==u||!panel.isConnected)return;if(u.pending)return setTimeout(done,80);
    u.finished=true;settle(u);if(h)arrange(u,h);seats(u);opponents(u);controls(u)};
   setTimeout(done,Math.max(740,lag+550))
  }
 }
 function render(r){
  const id=mine(r),key=[r.uid,r.seq,id,r.chairRev||0].join('/');
  if(ui?.key===key&&ui.panel.isConnected){
   ui.q('.bfSub').textContent=subtitle(r.mode);return refresh(ui)
  }
  clearInterval(interval);
  const cols=r.seats.length<=5?r.seats.length:Math.ceil(r.seats.length/2);
  hub.innerHTML='<div class="bfTop"><button data-do="home">‹ 大厅</button><strong>斗牛</strong><small>v244</small><button data-bf="preview">玩法预览</button></div><div class="bfSub">'+subtitle(r.mode)+'</div>'+
   '<section class="bfTable lmFelt txTable"><div class="plBar txSeats" style="--cols:'+cols+'"></div><div class="bfCount"></div>'+
   '<div class="bfOpp"></div><div class="bfSelf"><div class="bfTitle"></div><label>'+(!r.p.all&&id===r.p.bank?'庄 · ':'')+name(r,id)+' · 我</label>'+
   '<div class="bfMine">'+five(true)+'</div><div class="bfLabels"></div></div><div class="bfBill"></div><div class="bfTip"></div><div class="bfActions"></div></section>'+
   '<div class="bfLegal">自愿参与，可换水或跳过 · 按结算累计</div>';
  const panel=hub.querySelector('.bfTable'),q=s=>hub.querySelector(s);
  const u=ui={key,panel,r,q,pending:0,finished:!!r.result};
  if(r.result)settle(u);
  if(online)TablePlayers.bind(panel,r,{nm,send});
  function handle(op){
   if(op==='preview')return dialog(r,false);
   if(op==='force')return push(r,'force');
   if(op==='open'&&!u.flying&&!r.done)return push(r,'flip',{j:5});
   if(!r.done||!admin(r)||r.seq&&!u.finished)return;
   if(op==='deal')push(r,'start');
   if(op==='rules')dialog(r,true);
   if(op==='chair'&&!r.mode.all)choose(r)
  }
  q('.bfTop [data-bf]').onclick=()=>handle('preview');
  let give=false;
  panel.addEventListener('click',e=>{
   const el=e.target.closest('button');if(!el||el.disabled||el.closest('dialog'))return;
   const d=el.dataset;
   if(d.bf)return handle(d.bf);
   if(d.give!=null){give=true;q('[data-player="'+d.give+'"]').click();give=false;return}
   if(d.pos!=null&&!r.done&&!u.flying&&!el.dataset.up)return push(r,'flip',{j:+d.pos});
   if(d.player!=null){
    const j=+d.player;
    if(r.local244){r.player=j;focus=null;return redraw(r)}
    if(!give&&j!==me&&r.seats.length>4&&r.mask[j]===31&&(!u.finished||e.target.closest('small'))){
     e.stopPropagation();focus=j;opponents(u)
    }
   }
  },true);
  let drag;
  const stack=q('.bfMine');
  stack.onpointerdown=e=>{
   const el=e.target.closest('button');
   if(!el||el.dataset.up||r.done||count(r.mask[id])!==4)return;
   drag={el,y:e.clientY};el.setPointerCapture(e.pointerId)
  };
  stack.onpointermove=e=>{if(drag)drag.el.style.translate='0 '+Math.min(0,Math.max(-22,(e.clientY-drag.y)*.7))+'px'};
  stack.onpointercancel=()=>{if(drag)drag.el.style.translate='';drag=null};
  stack.onpointerup=e=>{
   if(!drag)return;
   const {el,y}=drag;stack.onpointercancel();
   if(y-e.clientY>14){el.disabled=true;push(r,'flip',{j:+el.dataset.pos});setTimeout(()=>el.disabled=false,550)}
  };
  refresh(u);
  if(!r.done&&Date.now()-r.started<850&&!window.replayingTable){fly(u);controls(u)}
  interval=setInterval(()=>{
   if(!panel.isConnected||current()!==r){clearInterval(interval);return}
   away(r);
   if(!r.done&&Date.now()-r.started>=15000&&!q('[data-bf=force]'))controls(u)
  },700)
 }
 return {init,offline,render,receive,name,away,bell:()=>sound('bell')}
};
