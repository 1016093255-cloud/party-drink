(()=>{
 const art=window.TableCardArt;
 for(const event of ['click','touchend'])document.addEventListener(event,()=>{
  if(document.querySelector('.bjTable'))DiceAudio.unlock()
 },{capture:true,passive:true});
 function hand(cards){
  const low=cards.reduce((n,c)=>n+Math.min(c%13+1,10),0);
  const soft=low<=11&&cards.some(c=>c%13===0);
  const value=low+(soft?10:0);
  const rank=value>21?-1:cards.length===2&&value===21?2:cards.length===5?1:0;
  return {value,rank,name:rank===2?'黑杰克':rank===1?'五小龙':rank<0?'爆点':'',label:(soft?low+' / ':'')+value+' 点'}
 }
 function result(p,i){
  const a=hand(p.hands[i]),b=hand(p.house),double=!!p.double[i];
  const outcome=a.rank<0?-1:Math.sign(a.rank-b.rank)||(a.rank?0:Math.sign(a.value-b.value)||[0,-1,1][p.opts.tie]);
  const winner=outcome>0?a:b;
  const units=!outcome?0:p.opts.mode===1?1:Math.max(double?2:1,[1,3,2][winner.rank]||1);
  const reason=a.rank<0?'爆点':!outcome?'平局':winner.rank?(outcome<0?'庄家':'')+winner.name:
    double?(outcome>0?'双倍赢':'双倍输'):outcome>0?'赢了':'庄家赢';
  return {i,outcome,units,sips:outcome<0?units:0,reason}
 }
 const human=p=>p.opts.house===0;
 const guests=r=>r.seats.filter(i=>!human(r.p)||i!==r.p.bank);
 function settle(r){
  const p=r.p;
  p.drinks=guests(r).map(i=>result(p,i));
  if(human(p)){
   const wins=p.drinks.filter(x=>x.outcome<0).length,losses=p.drinks.filter(x=>x.outcome>0);
   p.drinks.push({i:p.bank,wins,lost:losses.length,sips:losses.reduce((s,x)=>s+x.units,0),outcome:Math.sign(wins-losses.length)})
  }
  r.done=true;r.out='庄家 '+hand(p.house).value+' 点'
 }
 function advance(r){
  const {p,seats}=r;
  if(p.active.length){
   const k=seats.indexOf(r.turn);
   r.turn=[...seats.slice(k),...seats.slice(0,k)].find(i=>p.active.includes(i));
   return
  }
  if(human(p)){
   if(guests(r).some(i=>hand(p.hands[i]).value<=21)&&hand(p.house).value<21){
    p.houseTurn=true;r.turn=p.bank;return
   }
  }else while(p.house.length<5&&hand(p.house).value<p.opts.stand)p.house.push(p.deck.pop());
  settle(r)
 }
 function begin(r){
  const p=r.p;
  p.double={};p.active=guests(r).filter(i=>hand(p.hands[i]).value<21);
  advance(r)
 }
 function step(r,i,{op,rev}){
  const p=r.p,bank=p.houseTurn,h=bank?p.house:p.hands[i];
  if(r.done||r.turn!==i||rev!==p.rev||!['hit','stand','double'].includes(op))return false;
  if(bank?i!==p.bank:!p.active.includes(i))return false;
  if(op==='double'&&(bank||h.length!==2))return false;
  if(op!=='stand'){
   if(!p.deck.length)return false;
   h.push(p.deck.pop());
   if(op==='double')p.double[i]=true
  }
  p.lastAction={i,op};p.rev++;
  if(op!=='hit'||hand(h).value>=21||h.length===5){
   if(bank){settle(r);return true}
   p.active=p.active.filter(j=>j!==i)
  }
  if(!bank)advance(r);return true
 }
 function settings(fields,o,host,help){
  art.warm();
  queueMicrotask(()=>{
   const box=document.querySelector('.bjRules'),choice=box?.querySelector('[data-rule99=house]');
   if(!box)return;
   const toggle=()=>box.classList.toggle('bjHuman',(choice?Number(choice.value):o.house)===0);
   choice?.addEventListener('change',toggle);toggle()
  });
  return '<section class="sgRules bjRules"><strong>21 点 · 桌规</strong>'+fields.map(f=>
    '<label class="bjRule-'+f.key+'">'+f.title+(host?'<select data-rule99="'+f.key+'" data-game99="twentyone">'+f.labels.map((v,k)=>k<f.min?'':'<option value="'+k+'" '+(o[f.key]===k?'selected':'')+'>'+v+'</option>').join('')+'</select>':f.labels[o[f.key]])+'</label>').join('')+
    '<div><span>普通输赢　1 口</span><span>双倍　2 口</span><span>黑杰克　2 口</span><span>五小龙　3 口</span></div>'+
    help('仅起手可双倍，补一张即停。起手 A 配 10、J、Q 或 K 为黑杰克，胜过五张不爆的五小龙。双方满五张即停。')+
    help('真人庄家最后自由要牌或停牌，逐家比牌。闲家爆点先输。经典取高不叠加，基础固定 1 口。平局免喝，系统庄家不记口。')+'</section>'
 }
 function header(hub,r){
  const o=r.p.opts;
  hub.querySelector('h2+p').textContent=(human(r.p)?'真人坐庄 · ':'系统庄家小于 '+o.stand+' 点必补 · ')+(o.mode?'基础 1 口':'双倍 / 黑杰克 / 五小龙')+(o.tie?['',' · 同点庄赢',' · 同点闲赢'][o.tie]:'');
  const again=hub.querySelector('[data-do=again]');
  if(again)again.textContent='开启下一局';
  const wait=hub.querySelector('.actionDock p');
  if(wait)wait.textContent='等待房主开启下一局'
 }
 function sound(type){
  if(type!=='bust'&&type!=='push')return art.cue(type);
  if(window.replayingTable||document.hidden||typeof Sound!=='undefined'&&Sound.muted)return;
  const ctx=DiceAudio.unlock();
  if(!ctx)return;
  ctx.resume().then(()=>{
   const o=ctx.createOscillator(),g=ctx.createGain(),t=ctx.currentTime;
   o.frequency.value=type==='bust'?165:495;o.frequency.exponentialRampToValueAtTime(type==='bust'?51:440,t+.25);
   g.gain.value=.075;g.gain.exponentialRampToValueAtTime(.0001,t+.33);
   o.connect(g).connect(ctx.destination);o.start();o.stop(t+.34)
  }).catch(()=>{})
 }
 const wait=ms=>new Promise(ok=>setTimeout(ok,ms));
 const slots=n=>Array.from({length:n},()=>art.slot()).join('');
 function table(r,ctx){
  const {me,nm,button}=ctx,n=r.seats.length,p=r.p;
  art.warm();
  const rev=p.rev;
  queueMicrotask(()=>{if(p.rev===rev)show(r,ctx)});
  const bank=human(p)?p.bank:-1;
  const seats=r.seats.map(i=>'<button data-player="'+i+'" class="'+(i===bank?'txDealer chairNow ':'')+(i===me?'txMe':'')+'" '+(i===me?'disabled':'')+'><b><span>'+nm(i)+'</span>'+(i===bank?'<em>庄</em>':'')+(i===me?'<em>我</em>':'')+'</b><small>发牌中</small></button>').join('');
  const group=(side,count)=>'<div class="bjGroup '+side+'"><strong>发牌中</strong><div class="sgHand">'+slots(count)+'</div></div>';
  return '<section class="txTable lmFelt bjTable txBusy"><span class="lmVersionStamp">v238</span><div class="plBar txSeats" style="--cols:'+(n<=5?n:Math.ceil(n/2))+'">'+seats+'</div>'+
   group('bjHouse',2)+(bank===me?'':group('bjMine',p.hands[me]?.length||0))+
   '<div class="bjFoot"><div role="status">发牌中…</div><div class="bjKeys">'+
   [['hit','要牌'],['stand','停牌'],['double','双倍 ×2']].slice(0,bank===me?2:3).map(([op,label])=>button('p97',label,op).replace('<button','<button disabled')).join('')+
   '</div></div></section>'+(r.done?'<section class="txBill bjBill totals98"></section>':'')
 }
 function up(el,c){
  art.paint(el,c);el.classList.add('sgUp')
 }
 async function flip(el,c){
  art.prepare(c);
  sound('deal');
  await el.animate([{transform:'translate(14px,-6px)'},{transform:'rotateY(88deg)'}],100).finished.catch(()=>{});
  if(!el.isConnected)return;
  up(el,c);sound('flip');
  await el.animate([{transform:'rotateY(-88deg)'},{transform:'none'}],115).finished.catch(()=>{})
 }
 function state(board,r,acting,settled=false,drawing=null){
  const p=r.p;
  for(const i of r.seats){
   const el=board.querySelector('[data-player="'+i+'"]'),h=p.hands[i],a=hand(h),d=settled&&p.drinks.find(x=>x.i===i);
   el.classList.toggle('bjTurn',acting===i);
   if(human(p)&&i===p.bank){
    el.querySelector('small').textContent=d?'共喝 '+d.sips+' 口':i===drawing?'要牌中':acting===i?'待操作':'等闲家';continue
   }
   if(i===drawing){el.querySelector('small').textContent='要牌中';continue}
   el.classList.toggle('bjDouble',!!p.double[i]&&!settled);
   el.classList.toggle('txOut',a.value>21);
   el.querySelector('small').textContent=d?(d.sips?'喝 '+d.sips+' 口':!d.outcome?'平局':human(p)?'赢·庄喝'+d.units:'赢·免喝'):
    a.value>21?'爆点':p.double[i]?'双倍 ×2':acting===i?'待操作':p.active.includes(i)?h.length+' 张':'停牌'
  }
 }
 async function show(r,{me,nm,send}){
  const board=document.querySelector('.bjTable');
  if(!board)return;
  const p=r.p,h=p.hands[me]||[],last=p.lastAction,first=!last;
  const q=s=>board.querySelector(s),msg=q('[role=status]'),mine=q('.bjMine .sgHand'),house=q('.bjHouse .sgHand');
  const chat=document.getElementById('chatBody128');
  if(chat&&(first||r.done))chat.hidden=true;
  TablePlayers.bind(board,r,{nm,send});
  const banker=human(p)&&me===p.bank,acted=human(p)&&last?.i===p.bank;
  const actor=last?.i,draw=last&&last.op!=='stand',newCard=draw&&actor===me&&!acted;
  if(last)msg.textContent=draw?'发牌中…':'停牌';
  const ownLabel=final=>{if(!banker)q('.bjMine strong').innerHTML=h.length?'我的手牌　<span>'+(final?hand(h).value+' 点':hand(h).label)+'</span>':'本轮观战'};
  const title=banker?'我的庄家牌':'庄家';
  const visible=()=>q('.bjHouse strong').textContent=title+' · 明牌 '+(p.house[0]%13===0?'A':hand([p.house[0]]).value);
  if(last)state(board,r,actor,false,draw?actor:null);
  for(const c of [...h,p.house[0]])art.prepare(c);
  if(first){
   await flip(house.children[0],p.house[0]);if(!board.isConnected)return
  }else up(house.children[0],p.house[0]);
  visible();
  for(let k=0;k<h.length;k++){
   if(first||newCard&&k===h.length-1){
    await flip(mine.children[k],h[k]);if(!board.isConnected)return
   }else up(mine.children[k],h[k])
  }
  ownLabel();
  if(draw&&!newCard&&!acted){
   msg.innerHTML=nm(actor)+' 要牌中…';await wait(250);if(!board.isConnected)return
  }
  state(board,r,null);
  if(last&&last.op!=='hit')sound('lock');
  if(draw&&!acted&&hand(p.hands[actor]).value>21){
   msg.innerHTML=nm(actor)+' · 爆牌';board.classList.add('bjBust');sound('bust');
   await wait(700);if(!board.isConnected)return;board.classList.remove('bjBust')
  }
  if(p.houseTurn||r.done){
   msg.textContent='庄家掀牌中…';
   for(let k=1;k<p.house.length;k++){
    if(k>1){house.insertAdjacentHTML('beforeend',art.slot());msg.textContent='庄家补牌中…'}
    const card=house.children[k];
    const animate=!acted||draw&&k===p.house.length-1;
    if(animate)await flip(card,p.house[k]);else up(card,p.house[k]);
    if(!board.isConnected)return;
    const a=hand(p.house.slice(0,k+1));
    q('.bjHouse strong').textContent=title+' · '+(a.name?a.name+'　':'')+(r.done?a.value+' 点':a.label);
    if(animate){
     if(a.rank<0){msg.textContent='庄家爆牌';board.classList.add('bjBust');sound('bust')}
     await wait(a.rank<0?700:240);if(!board.isConnected)return;
     board.classList.remove('bjBust')
    }
   }
  }
  if(!r.done){
   state(board,r,r.turn);
   const myTurn=r.turn===me;
   msg.innerHTML=myTurn?'轮到你了':!p.houseTurn&&hand(h).rank>0?hand(h).name+' · 等待庄家掀牌':'轮到 '+nm(r.turn)+'，请稍候';
   board.classList.remove('txBusy');
   q('.bjKeys').querySelectorAll('button').forEach((b,k)=>b.disabled=!myTurn||k===2&&h.length!==2);
   return
  }
  ownLabel(true);state(board,r,null,true);
  const d=p.drinks.find(x=>x.i===me),cost=x=>x.sips?'喝 '+x.sips+' 口':'免喝';
  const total=human(p)&&p.drinks.find(x=>x.i===p.bank);
  const summary=total?'庄家 · 赢 '+total.wins+' 家 / 输 '+total.lost+' 家 · 共喝 '+total.sips+' 口':'本轮谁喝 · 共 '+p.drinks.reduce((s,x)=>s+x.sips,0)+' 口';
  const text=banker?'庄家合计 · '+cost(d):d?d.reason+' · '+(total&&d.outcome>0?'庄家喝 '+d.units+' 口':cost(d)):'本轮结束';
  q('.bjFoot').innerHTML='<strong class="giftWords225 txTitle">'+text+'</strong>';
  q('.txTitle').dataset.words=text;
  const details=p.drinks.filter(x=>x!==total);
  const rows=details.map(x=>{
   const cards=p.hands[x.i],a=hand(cards);
   return '<div><b>'+nm(x.i)+'</b><span class="sgMini">'+slots(cards.length)+'</span><span>'+(p.double[x.i]?'双倍 · ':'')+(a.name||a.value+' 点')+'</span><b>'+(x.outcome>0?(total?'庄喝 '+x.units+' 口':'赢 · 免喝'):x.outcome?'喝 '+x.sips+' 口':'平 · 免喝')+'</b></div>'
  });
  board.nextElementSibling.insertAdjacentHTML('afterbegin','<strong>'+summary+'</strong><div>本轮结果 · '+rows.length+' 家 · 可滑动</div><div class="bjRows">'+rows.join('')+'</div>');
  board.nextElementSibling.querySelectorAll('.sgMini').forEach((el,k)=>p.hands[details[k].i].forEach((c,j)=>up(el.children[j],c)));
  board.classList.add('txDone');board.classList.remove('txBusy');
  if(d)sound(!d.outcome?'push':d.outcome<0?'bust':hand(banker?p.house:h).rank>0?'special':'win')
 }
 window.Twenty235={begin,step,hand,result,settings,table,header}
})();
