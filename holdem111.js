// Capped Hold'em. Each hand uses fresh, non-redeemable table points.
window.makeHoldem110=({me,nm,range,shuffle,send,button,help})=>{
 const streets=['翻牌前','翻牌','转牌','河牌'],ranks='23456789TJQKA',suits='♠♥♦♣';
 const names=['高牌','一对','两对','三条','顺子','同花','葫芦','四条','同花顺'];
 let dealer=null,base=1;
 function value(cards){
  const ranks=cards.map(c=>c%13+2).sort((a,b)=>b-a),unique=[...new Set(ranks)];
  const groups=unique.map(r=>[ranks.filter(k=>k===r).length,r]).sort((a,b)=>b[0]-a[0]||b[1]-a[1]);
  const flush=cards.every(c=>Math.floor(c/13)===Math.floor(cards[0]/13));
  const straight=unique.length!==5?0:unique[0]-unique[4]===4?unique[0]:unique.join(',')==='14,5,4,3,2'?5:0;
  const shape=groups.map(g=>g[0]).join('');
  let kind=0,ties=ranks;
  if(flush&&straight){kind=8;ties=[straight]}
  else if(shape==='41'){kind=7;ties=groups.map(g=>g[1])}
  else if(shape==='32'){kind=6;ties=groups.map(g=>g[1])}
  else if(flush)kind=5;
  else if(straight){kind=4;ties=[straight]}
  else if(shape==='311'||shape==='221'||shape==='2111'){
   kind={311:3,221:2,2111:1}[shape];ties=groups.map(g=>g[1])
  }
  return {kind,score:range(5).reduce((s,i)=>s*15+(ties[i]||0),kind)}
 }
 function best(cards){
  let result={kind:0,score:-1};
  for(let i=0;i<cards.length;i++)for(let j=i+1;j<cards.length;j++){
   const five=cards.filter((_,k)=>k!==i&&k!==j),tested=value(five);
   if(tested.score>result.score)result={...tested,cards:five}
  }
  return result
 }
 function settings(online){
  return help('标准两张底牌、五张公共牌。盲注 1 / 2 分，每人每手最多投入 20 分（含盲注）。每街限一次下注或加注，可加 2、加 4 或全下。全下后只能跟注或弃牌。平手分池，口数按桌规单独记。')+
   (online&&me===0?'<label>每位非赢家口数 <select id="holdemBase">'+range(4).map(i=>'<option value="'+i+'" '+(i===base?'selected':'')+'>'+(i?i+' 口':'只记分')+'</option>').join('')+'</select></label>':'')
 }
 function start(r){
  const s=r.seats,d=dealer==null?s[0]:s.find(i=>i>dealer)??s[0];
  const next=i=>s[(s.indexOf(i)+1)%s.length],sb=s.length===2?d:next(d),bb=next(sb);
  const deck=shuffle(range(52)),p=r.p={dealer:d,hands:{},board:[],deck,street:0,bet:2,raised:false,active:[...s],pending:[...s],staked:{},paid:{},rev:0,base:Number(document.getElementById('holdemBase')?.value??base)};
  for(const i of s){p.hands[i]=deck.splice(0,2);p.staked[i]=p.paid[i]=i===sb?1:i===bb?2:0}
  r.turn=next(bb)
 }
 function finish(r,showdown){
  const p=r.p;
  const grades=showdown?Object.fromEntries(p.active.map(i=>[i,best([...p.hands[i],...p.board])])):{};
  const high=showdown?Math.max(...p.active.map(i=>grades[i].score)):0;
  const winners=p.active.filter(i=>!showdown||grades[i].score===high);
  const order=r.seats.slice(r.seats.indexOf(p.dealer)+1).concat(r.seats.slice(0,r.seats.indexOf(p.dealer)+1)).filter(i=>winners.includes(i));
  const pot=Object.values(p.paid).reduce((a,b)=>a+b,0);
  p.result=r.seats.map(i=>{
   const k=order.indexOf(i),won=k<0?0:Math.floor(pot/winners.length)+Number(k<pot%winners.length);
   return {i,won,net:won-p.paid[i],type:grades[i]?names[grades[i].kind]:winners.includes(i)?'其余玩家弃牌':'弃牌'}
  });
  p.drinks=r.seats.map(i=>({i,sips:winners.includes(i)?0:p.base}));
  p.winners=winners;p.bestFive=grades[winners[0]]?.cards||[];
  p.showdown=showdown;r.done=true;dealer=p.dealer;base=p.base
 }
 // Every live player starts with the same hand cap. Between streets they
 // have equal commitments, so a called shove cannot leave a side pot.
 const cap=20;
 function target(p,i,op){
  const limit=cap-p.paid[i]+p.staked[i];
  if(op==='call')return p.bet;
  if(p.raised)return null;
  if(op==='all'&&limit>p.bet)return limit;
  const raise=op==='raise4'?4:op==='raise2'?2:op==='raise'?(p.street>=2?4:2):0;
  return raise&&p.bet+raise<=limit?p.bet+raise:null
 }
 function deal(p){
  p.street++;p.deck.shift();
  p.board.push(...p.deck.splice(0,p.street===1?3:1))
 }
 function step(r,i,m){
  const p=r.p;
  if(r.done||i!==r.turn||m.rev!==p.rev||!p.pending.includes(i))return false;
  if(m.op==='fold')p.active=p.active.filter(k=>k!==i);
  else{
   const to=target(p,i,m.op),cost=to-p.staked[i];
   if(!Number.isSafeInteger(to)||cost<0||p.paid[i]+cost>cap)return false;
   const add=to-p.bet;
   if(add>0){
    p.bet=to;p.raised=true;p.pending=p.active.filter(k=>k!==i)
   }
   p.paid[i]+=cost;p.staked[i]=to;
   (p.moves??={})[i]=p.paid[i]===cap?'全下':add?'加注 '+add:cost?'跟注 '+cost:'过牌'
  }
  p.rev++;p.pending=p.pending.filter(k=>k!==i);
  if(p.active.length===1){finish(r,false);return true}
  let from=i;
  if(!p.pending.length){
   if(p.active.every(j=>p.paid[j]===cap))while(p.street<3)deal(p);
   if(p.street===3){finish(r,true);return true}
   deal(p);p.moves={};
   p.bet=0;p.raised=false;p.pending=[...p.active];for(const j of p.active)p.staked[j]=0;
   from=p.dealer
  }
  const s=r.seats,at=s.indexOf(from);
  r.turn=s.slice(at+1).concat(s.slice(0,at+1)).find(j=>p.pending.includes(j));
  return true
 }
 // The evaluator indexes ranks from 2. Longmen's WebP deck starts with ace.
 const src=c=>'./cards/s'+Math.floor(c/13)+'r'+((c%13+1)%13)+'.webp';
 const face=c=>suits[Math.floor(c/13)]+ranks[c%13].replace('T','10');
 const loaded=new Map();
 function prepare(c){
  if(!loaded.has(c)){
   const img=new Image();img.src=src(c);
   loaded.set(c,img.decode().then(()=>img).catch(()=>{loaded.delete(c);return null}))
  }
  return loaded.get(c)
 }
 let view;
 async function sound(kind){
  if(window.replayingTable||document.hidden||typeof Sound!=='undefined'&&Sound.muted)return;
  const ctx=DiceAudio.unlock();if(!ctx)return;
  try{await ctx.resume()}catch{return}
  const t=ctx.currentTime;
  function pulse(offset,hz,end,len,vol){
   const a=t+offset,g=ctx.createGain(),o=ctx.createOscillator();
   o.frequency.setValueAtTime(hz,a);o.frequency.exponentialRampToValueAtTime(end,a+len);
   g.gain.setValueAtTime(.0001,a);g.gain.linearRampToValueAtTime(vol,a+.005);g.gain.exponentialRampToValueAtTime(.0001,a+len);
   o.connect(g).connect(ctx.destination);o.start(a);o.stop(a+len)
  }
  if(kind==='deal'){
   const b=ctx.createBuffer(1,Math.floor(ctx.sampleRate*.12),ctx.sampleRate),data=b.getChannelData(0);
   for(let i=0;i<data.length;i++)data[i]=(Math.random()-.5)*.12*Math.sin(Math.PI*i/data.length);
   const source=ctx.createBufferSource(),f=ctx.createBiquadFilter();
   f.type='bandpass';f.frequency.value=2400;source.buffer=b;source.connect(f).connect(ctx.destination);source.start()
  }else if(kind==='flip')pulse(0,590,160,.085,.055);
  else if(kind==='chip'){pulse(0,1840,1450,.08,.045);pulse(.05,1280,1080,.09,.05)}
  else [660,990,1320].forEach((hz,i)=>pulse(i*.075,hz,hz,.32,.043))
 }
 for(const type of ['click','touchend'])document.addEventListener(type,()=>{
  if(document.querySelector('.txTable,#holdemBase'))DiceAudio.unlock()
 },{capture:true,passive:true});
 const slot=()=>'<span class="txCard"><i class="lmBack"></i></span>';
 const row=cards=>cards.map(slot).join('');
 function seat(r,i){
  const p=r.p,live=p.active.includes(i),won=p.winners?.includes(i);
  const status=!live?'已弃牌':p.paid[i]===cap?'全下':p.moves?.[i]||'投入 '+p.paid[i]+' 分';
  return '<button type="button" data-player="'+i+'" '+(me===i?'disabled':'')+' class="'+
   [i===p.dealer?'txDealer':'',me===i?'txMe':'',!live?'txOut':'',won?'txWin':'',!r.done&&i===r.turn?'txTurn':''].join(' ')+'">'+
   '<b><span>'+nm(i)+'</span>'+(i===p.dealer?'<em>庄</em>':'')+(me===i?'<em>我</em>':'')+'</b><small>'+status+'</small></button>'
 }
 function controls(r){
  const p=r.p,due=p.bet-p.staked[me];
  const actions=[['fold','弃牌'],['call',due?'跟注 '+due:'过牌'],['raise2','加注 2'],['raise4','加注 4'],['all','全下']];
  return '<div class="txActions">'+actions.map(([op,label])=>{
   const allowed=me===r.turn&&(op==='fold'||target(p,me,op)!==null);
   return '<button disabled data-do="p97" data-v="'+op+'" '+(allowed?'data-legal':'')+'>'+label+'</button>'
  }).join('')+'</div>'
 }
 function result(r){
  const p=r.p;
  return '<div class="box totals98 txBill"><strong>本手结算 · '+r.seats.length+' 人'+(r.seats.length>2?' · 可滑动':'')+'</strong><div class="txRows">'+
   p.result.slice().sort((a,b)=>b.won-a.won).map(x=>{
    const hand=p.showdown&&p.active.includes(x.i)?p.hands[x.i].map(face).join(' '):'';
    return '<div class="'+(x.won?'txPaid':'')+'"><b>'+nm(x.i)+'</b><span>'+hand+'</span><span>'+x.type+'</span><span>'+(x.net>0?'+':'')+x.net+' 分</span><span>'+p.drinks.find(y=>y.i===x.i).sips+' 口</span></div>'
   }).join('')+'</div></div>'
 }
 function table(r){
  const p=r.p,n=r.seats.length,pot=Object.values(p.paid).reduce((a,b)=>a+b,0);
  const winner=p.winners?.[0],show=r.done&&p.showdown,hero=show?winner:me;
  const hand=p.hands[hero]||[],cols=n<=5?n:Math.ceil(n/2);
  const label=show?(hero===me?'我的':nm(hero)+' 的')+'底牌':hand.length?'我的底牌':'观战';
  const title=r.done?(p.winners.length>1?'平分底池':nm(winner)+' 胜')+(show?' · '+p.result.find(x=>x.i===winner).type:' · 其余弃牌'):'';
  const msg=me===r.turn?'轮到我': '等待 '+nm(r.turn);
  queueMicrotask(()=>mount(r,hand,msg));
  return '<section class="txTable lmFelt txBusy '+(r.done?'txDone':'')+'" data-rev="'+p.rev+'">'+
   '<span class="lmVersionStamp">v233</span><div class="plBar txSeats" style="--cols:'+cols+'">'+r.seats.map(i=>seat(r,i)).join('')+'</div>'+
   '<div class="txPot"><b>🪙 底池 '+pot+' 分</b><span>'+streets[p.street]+(p.street?'圈':'')+'</span></div>'+
   '<div class="txBoard">'+row(range(5))+'</div>'+
   (r.done?'<strong class="giftWords225 txTitle" data-words="'+title+'">'+title+'</strong>':'')+
   '<div class="txLabel">'+label+'</div><div class="txHand">'+row(hand)+'</div>'+
   '<div class="txStatus" role="status">发牌中…</div>'+(r.done?'':controls(r))+'</section>'+(r.done?result(r):'')
 }
 async function mount(r,hand,msg){
  const board=document.querySelector('#hub .txTable');
  if(!board||board.dataset.bound)return;
  board.dataset.bound='1';
  TablePlayers.bind(board,r,{nm,send});
  const p=r.p,prev=view?.id===r.uid?view:null;
  const state=view={id:r.uid,board,rev:p.rev,ready:false,seen:prev?.seen||new Set()};
  const chat=document.getElementById('chatBody128');
  if(chat&&(!prev||r.done))chat.hidden=true;
  state.pot=Object.values(p.paid).reduce((a,b)=>a+b,0);
  if(prev&&prev.rev!==p.rev&&prev.pot<state.pot)sound('chip');
  // Never unlock a partial street received during a reconnect.
  const expected=[0,3,4,5][p.street];
  if(p.board.length!==expected||(!r.done&&hand.length!==2)||
     ![...hand,...p.board].every(c=>Number.isInteger(c)&&c>=0&&c<52)){
   board.querySelector('.txStatus').textContent='发牌中 · 等待牌局同步';
   return
  }
  const bestSet=new Set(p.bestFive||[]);
  const jobs=[];
  let index=0;
  function fill(selector,cards){
   const slots=board.querySelectorAll(selector+' .txCard');
   cards.forEach((c,i)=>{
    const el=slots[i],fresh=!state.seen.has(c)&&!window.replayingTable;
    const delay=fresh?index++*175:0;
    jobs.push((async()=>{
     const decoded=prepare(c);
     const image=await Promise.race([decoded,new Promise(ok=>setTimeout(()=>ok(null),950))]);
     if(!board.isConnected)return;
     const front=image||document.createElement('b');
     if(image)front.alt=face(c);
     else{
      front.textContent=face(c);front.style.color=[1,2].includes(Math.floor(c/13))?'#b91d24':'#172335';
      decoded.then(img=>{
       if(!img||!front.isConnected)return;
       img.alt=face(c);img.className='txFront';front.replaceWith(img)
      })
     }
     front.className='txFront';el.append(front);
     if(fresh){
      if(delay)await new Promise(ok=>setTimeout(ok,delay));
      if(!board.isConnected)return;
      sound('deal');
      await el.animate([{transform:'translateY(-5px) rotateY(0)'},{transform:'rotateY(90deg)'}],{duration:105,fill:'forwards'}).finished;
      if(!board.isConnected)return;
      el.getAnimations().forEach(a=>a.cancel());
      sound('flip')
     }
     el.classList.add('txUp');
     if(fresh)await el.animate([{transform:'rotateY(-90deg)'},{transform:'rotateY(0)'}],{duration:145,easing:'ease-out'}).finished;
     if(board.isConnected){state.seen.add(c);if(bestSet.has(c))el.classList.add('txBest')}
    })())
   })
  }
  fill('.txHand',hand);fill('.txBoard',p.board);
  // Prefetch the next street after this street's visible images have priority.
  if(!r.done&&p.street<3&&p.deck)p.deck.slice(1,p.street===0?4:2).forEach(prepare);
  await Promise.all(jobs);
  if(!board.isConnected||view!==state)return;
  state.ready=true;board.classList.remove('txBusy');
  board.querySelector('.txStatus').innerHTML=r.done?'':msg+' · 每手封顶 '+cap+' 分';
  board.querySelectorAll('[data-legal]').forEach(b=>b.disabled=false);
  if(r.done&&!prev?.finished)sound('win');
  state.finished=r.done
 }
 function click(r,op){
  if(!view?.ready||view.id!==r.uid||view.rev!==r.p.rev||r.turn!==me||r.done)return;
  if(op!=='fold'&&target(r.p,me,op)===null)return;
  send('poker',{op,rev:r.p.rev},r)
 }
 return {settings,start,step,table,click,value,best}
};
