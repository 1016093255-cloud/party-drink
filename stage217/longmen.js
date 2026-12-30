// The room replays validated moves against the same deal.
window.makeLongmen104=({me,nm,shuffle,range,send,button,help,render})=>{
 // The game ids keep ♦♣♥♠ so ♦2 remains id 1. Card assets use ♠♥♦♣ order.
 const suits='♦♣♥♠', assetSuit=[2,3,1,0], ranks='A23456789';
 const wild=c=>c>=36, rank=c=>c%9||9, suit=c=>Math.floor(c/9);
 const face=c=>c<36?suits[suit(c)]+ranks[c%9]:c<52?suits[(c-36)%4]+['10','J','Q','K'][Math.floor((c-36)/4)]:c===52?'小王':'大王';
 const straights=[[9,1,2,3,4],[1,2,3,4,5],[2,3,4,5,6],[3,4,5,6,7],[4,5,6,7,8]];
 const labels=['单张','对子','三条','顺子','同花','葫芦','同花顺','炸弹'];
 let chosen=[], displayed='', previous, memo, saved={extras:[],sips:1}, voice=true;
 const prefs={sound:true,motion:true,gifts:true};
 try{for(const k in prefs)prefs[k]=window.localStorage?.getItem('lm206.'+k)!=='off'}catch{}
 const moving=()=>prefs.motion&&!matchMedia('(prefers-reduced-motion: reduce)').matches;
 const props=['🍅','🍻','🌹','👍','💩'];
 const giftTypes=['tomato','cheers','rose','like','poop'];
 let nextGift=0;

 function speak(text){if(window.replayingTable||!voice||document.hidden||!('speechSynthesis' in window))return;window.speechSynthesis.cancel();const u=new SpeechSynthesisUtterance(text);u.lang='zh-CN';u.rate=1.05;window.speechSynthesis.speak(u)}
 const rankText=r=>r===9?'A':String(r+1);
 const rangeText=rs=>{
  const unique=[...new Set(rs)].sort((a,b)=>a-b);
  if(unique.length===5&&unique.join(',')==='1,2,3,4,9')return '1-5';
  return (unique.length?rankText(unique[0]):'')+'-'+(unique.length?rankText(unique[unique.length-1]):'');
 };
 function playText(play){
  const plain=play.cards.filter(c=>!wild(c)),rs=plain.map(rank).sort((a,b)=>a-b),countsByRank=rs.reduce((m,r)=>(m[r]=(m[r]||0)+1,m),{});
  const groups=Object.entries(countsByRank).sort((a,b)=>b[1]-a[1]||Number(b[0])-Number(a[0]));
  if(play.kind===1)return '一对'+rankText(Number(groups[0]?.[0]??0));
  if(play.kind===2)return '三条'+rankText(Number(groups[0]?.[0]??0));
  if(play.kind===5)return '葫芦'+rankText(Number(groups[0]?.[0]??0))+'-'+rankText(Number(groups[1]?.[0]??groups[0]?.[0]??0));
  if(play.kind===3||play.kind===4||play.kind===6)return (play.kind===3?'顺子':play.kind===4?'同花':'同花顺')+rangeText(rs);
  if(play.kind===7){
   const base=rankText(play.naturalRank??groups[0]?.[0]??0);
   const blastText=['','一','两','三','四','五','六','七','八','九','十'][play.blasts]||String(play.blasts);
   return blastText+'炸'+base;
  }
  return '一个'+rankText(Number(groups[0]?.[0]??0));
 }
 const counts=cards=>range(10).map(r=>cards.filter(c=>!wild(c)&&rank(c)===r).length);
 const bombLevel=(natural,wilds)=>natural===4?wilds+2:wilds-(3-natural);
 function bombs(hand){
  const groups=counts(hand),j=hand.filter(wild),maxNatural=Math.max(...groups),target=maxNatural>=4?4:maxNatural>=3?3:maxNatural>=2?2:1;
  return groups.flatMap((n,r)=>{
   if(n!==target)return [];
   if(!n||n<4&&(n+j.length<4))return [];
   const cards=hand.filter(c=>wild(c)||rank(c)===r);
   return [{cards,kind:7,score:16*bombLevel(n,j.length)+r,blasts:bombLevel(n,j.length),natural:n===4&&j.length===0,naturalRank:r}]
  })
 }
 function ordinary(cards){
  const n=cards.length,plain=cards.filter(c=>!wild(c)),g=counts(plain),rs=g.flatMap((k,r)=>k?[r]:[]);
  if(!plain.length)return n===2||n===3?{kind:n-1,score:39}:null;
  const top=Math.max(...plain.map(c=>rank(c)*4+suit(c)));
  if(n<=3)return rs.length===1&&(n>1||plain.length===1)?{kind:n-1,score:top}:null;
  if(n!==5)return null;
  const same=plain.every(c=>suit(c)===suit(plain[0]));
  const straight=straights.findLastIndex(s=>rs.length===plain.length&&rs.every(r=>s.includes(r)));
  if(n===plain.length&&same&&straight>=0)return {kind:6,score:straight*4+suit(plain[0])};
  for(let r=9;r>=1;r--)if(rs.every(k=>k===r?g[k]<=3:g[k]<=2)&&rs.filter(k=>k!==r).length<=1&&(g[r]||rs.length===1))
   return {kind:5,score:r};
  if(same&&rs.length===plain.length)return {kind:4,score:plain.reduce((s,c)=>s+16**rank(c),0)+suit(plain[0])};
  return straight<0?null:{kind:3,score:straight*4+top%4}
 }
 function beats(a,b){return !b||a.kind===7&&(b.kind!==7||a.score>b.score)||
  b.kind!==7&&((a.kind>=3&&b.kind>=3&&a.kind>b.kind)||a.kind===b.kind&&a.score>b.score)}
 function options(r){
  const p=r.p,hand=p.hands[r.turn],last=p.last;
  if(memo?.p===p&&memo.rev===p.rev)return memo.value;
  const all=bombs(hand);
  const next=r.seats[(r.seats.indexOf(r.turn)+1)%r.seats.length];

  const normal=[],reserved=[];
  // A normal play must leave at least one maximal bomb intact and every pure four intact.
  const groups=counts(hand);
  const keep=cards=>!all.length||(!cards.some(c=>wild(c)||groups[rank(c)]===4)&&
   all.some(b=>cards.every(c=>rank(c)!==b.naturalRank)));
  const highest=Math.max(...hand.filter(c=>!wild(c)&&keep([c])).map(c=>rank(c)*4+suit(c)));
  let could=false;
  function scan(cards,start,size){
   if(cards.length===size){
    if(!p.rev&&!cards.includes(1))return;
    const play=ordinary(cards);
    if(!play||!beats(play,last)||size===1&&p.hands[next].length===1&&Number.isFinite(highest)&&play.score!==highest)return;
    if(!cards.some(wild))could=true;
    if(keep(cards))normal.push({...play,cards});
    return
   }
   for(let i=start;i<=hand.length-size+cards.length;i++)scan([...cards,hand[i]],i+1,size)
  }
  for(const n of last?(last.kind>=3&&last.kind<7?[5]:last.kind<3?[last.kind+1]:[]):[1,2,3,5])scan([],0,n);
  for(const b of all){
   if(!p.rev&&!b.cards.includes(1))continue;
   if(beats(b,last))reserved.push(b);
  }
  const hard=reserved.some(b=>groups[b.naturalRank]===4&&
   (last?.kind!==7||last.blasts<2||last.blasts===2&&b.naturalRank>last.naturalRank));
  const forced=!!last&&!normal.length&&reserved.length>0&&(hard||could&&last.kind!==0);
  const value={plays:normal.concat(reserved),forced,pass:!!last&&!normal.length&&!forced};
  memo={p,rev:p.rev,value};return value
 }
 function settings(online){
  return '<details class="fsettings" open><summary>龙门桌规</summary>'+help('3 人每人 14 张（带双王），4 人每人 10 张。加牌后余牌扣底。')+
   (online&&me===0?['J','Q','K'].map(x=>'<label class="lmOption"><input type="checkbox" data-lm-extra="'+x+'" '+(saved.extras.includes(x)?'checked':'')+'> 加入四张 '+x+'</label>').join('')+
   '<label>每位输家口数 <select id="lmSips">'+[1,0,2,3].map(n=>'<option value="'+n+'" '+(saved.sips===n?'selected':'')+'>'+(n?n+' 口':'只记分')+'</option>').join('')+'</select></label>':'')
 }
 function start(r){
  const extras=document.getElementById('lmSips')?['J','Q','K'].filter(x=>document.querySelector('[data-lm-extra="'+x+'"]')?.checked):saved.extras;
  const size=r.seats.length===3?14:10;
  const deck=shuffle(range(40).concat(extras.flatMap(x=>range(4).map(i=>40+4*'JQK'.indexOf(x)+i)),size===14?[52,53]:[]));
  const at=deck.indexOf(1),deal=r.seats.length*size;
  if(at>=deal){const to=shuffle(range(deal))[0];[deck[to],deck[at]]=[deck[at],deck[to]]}
  const p=r.p={hands:{},single:{},rev:0,last:null,leader:null,passes:0,blasts:0,by:{},bottom:deck.length-deal,extras,sips:Number(document.getElementById('lmSips')?.value??saved.sips)};
  for(const i of r.seats){
   const hand=p.hands[i]=deck.splice(0,size).sort((a,b)=>a-b);
   p.single[i]=Math.max(...counts(hand))<2;p.by[i]=0;
   if(hand.includes(1))r.turn=i
  }
 }
 function step(r,i,m){
  const p=r.p;
  if(r.done||i!==r.turn||m.rev!==p.rev)return false;
  const {plays,pass}=options(r);
  if(m.op==='pass'){
   if(!pass)return false;
   speak(nm(i)+' 过牌');
   (p.shown??={})[i]='过';
   if(++p.passes===r.seats.length-1){p.last=null;p.passes=0;p.shown={}}
  }else{
   if(m.op!=='lay'||!Array.isArray(m.k))return false;
   const play=plays.find(a=>a.cards.length===m.k.length&&a.cards.every(c=>m.k.includes(c)));
   if(!play)return false;
   (p.shown??={})[i]=play;
   if(play.blasts&&(!p.best||play.score>p.best.play.score))p.best={i,play};
   p.last=play;p.leader=i;p.passes=0;

   if(play.blasts){p.blasts+=play.blasts;p.by[i]+=play.blasts}
   p.hands[i]=p.hands[i].filter(c=>!play.cards.includes(c));
   speak(nm(i)+' 出了 '+playText(play)+(p.hands[i].length===1?'，报单':!p.hands[i].length?'，出完牌':''));
   if(!p.hands[i].length){
    const peak=Math.max(...r.seats.map(j=>p.hands[j].length));
    const reverse=r.seats.length===4&&peak===1&&r.seats.filter(j=>j!==i).every(j=>p.hands[j].length===1);
    r.done=true;r.out=nm(i)+' 出完手牌';
    p.drinks=r.seats.map(j=>({i:j,sips:(reverse?j===i:p.hands[j].length===peak)?p.sips:0}));
    p.reverse=reverse
   }
  }
  p.rev++;r.turn=r.seats[(r.seats.indexOf(i)+1)%r.seats.length];return true
 }
 function table(r){
  const p=r.p,hand=p.hands[me]||[],key=r.uid+':'+p.rev;
  const mine=me===r.turn&&!r.done,available=mine?options(r):null;
  const byType=new Map();
  for(const play of available?.plays||[])if(!byType.has(play.kind)||byType.get(play.kind).score>play.score)byType.set(play.kind,play);
  const arranged=[...byType.values()].sort((a,b)=>(b.kind===7?-1:b.cards.length)-(a.kind===7?-1:a.cards.length)||a.score-b.score);

  if(displayed!==key){displayed=key;chosen=[]}
  const ordered=[...hand].sort((a,b)=>Number(wild(a))-Number(wild(b))||rank(a)-rank(b)||a-b);

  const card=(c,cls)=>{const joker=c>=52,logicalSuit=c<36?suit(c):(c-36)%4,src=joker?'./cards/'+(c===53?'joker-red':'joker-black')+'.webp':'./cards/s'+assetSuit[logicalSuit]+'r'+(c<36?c%9:9+Math.floor((c-36)/4))+'.webp';return '<'+(cls?'button':'span')+' class="lmFace '+(cls||'')+'" data-card="'+c+'" '+(cls?'data-do="p97" data-v="pick:'+c+'" aria-pressed="'+chosen.includes(c)+'"':'')+'><img draggable="false" src="'+src+'" alt="'+face(c)+'"></'+(cls?'button':'span')+'>'};
  const at=r.seats.indexOf(me),opponents=at<0?r.seats:r.seats.slice(at+1).concat(r.seats.slice(0,at));
  const trail=i=>{
   const v=p.shown?.[i];
   if(!v||i===p.leader||r.done)return '';
   return '<span class="lmTrail">'+(v==='过'?'过':v.cards.length>3?playText(v):v.cards.map(c=>'<i class="'+((!wild(c)&&[0,2].includes(suit(c)))||wild(c)?'red':'')+'">'+face(c)+'</i>').join(''))+'</span>'
  };
  const seat=i=>'<div class="lmSeat '+(i===r.turn&&!r.done?'active':'')+'" data-seat="'+i+'">'+(i!==me&&!r.done&&at>=0?'<button class="lmGive" data-do="p97" data-v="give:'+i+'" aria-label="与'+nm(i)+'互动">✦</button>':'')+trail(i)+'<b>'+nm(i)+'</b><small>'+(p.hands[i].length===1?'报单':p.hands[i].length+' 张')+' · '+p.by[i]+' 炸</small></div>';
  const last=p.last,played=last?'<div class="lmPile" style="--n:'+last.cards.length+'">'+last.cards.map(c=>card(c)).join('')+'</div><strong>'+nm(p.leader)+' · '+playText(last)+'</strong>':'<div class="lmPack"></div><strong>'+(p.rev?'自由出牌':'首手必须包含 ♦2')+'</strong>';
  const status=mine?(available.forced?'必须出炸':available.pass?(available.plays.length?'可炸或过':'可以过牌'):'轮到你'):nm(r.turn)+' 出牌';
  const end=r.done?'<div class="box totals98"><div class="lmMedal">'+(p.leader===me?'🏆 率先出完':'本局结算')+'</div><strong>'+(p.reverse?'三家报单，赢家自己喝':r.out)+'</strong><p>'+(p.reverse?'其他三家各剩一张，反转结算':'剩牌最多者各计 '+p.sips+' 口')+(p.best?'<br>最强炸弹　'+nm(p.best.i)+' · '+playText(p.best.play):'')+'</p><div class="result">'+p.drinks.map(d=>'<div><b>'+nm(d.i)+'</b><span>剩 '+p.hands[d.i].length+' 张 · '+p.by[d.i]+' 炸</span><em>'+(d.sips?d.sips+' 口':'免杯')+'</em><div class="lmRest">'+p.hands[d.i].map(c=>card(c)).join('')+'</div></div>').join('')+'</div></div>':'';
  const act=(name,op,off=false)=>'<button data-do="p97" data-v="'+op+'" '+(off?'disabled':'')+'>'+name+'</button>';
  const before=previous;
  const openMenu=board()?.querySelector('.lmMenu[open]')?.dataset.choice;
  previous={replay:!!window.replayingTable,uid:r.uid,rev:p.rev,leader:p.leader,last,rects:positions(),passes:p.passes};
  const snapshot=previous;
  queueMicrotask(()=>{if(previous===snapshot){
   mount(r,before,snapshot);
   if(openMenu&&before?.uid===r.uid&&!r.done)click(r,openMenu)
  }});
  return '<section class="lmBoard '+(r.done?'finished':'')+(prefs.motion?'':' still')+'"><div class="lmTop">'+button('home','‹ 大厅')+'<b>龙门锄大地</b>'+(r.done?'':act('设置','config'))+'<button data-tour="longmen">规则</button></div><div id="away96"></div>'+
   '<div class="lmFelt"><div class="lmRivals">'+opponents.map(seat).join('')+'</div>'+
   '<div class="lmCentre"><small>当局 '+p.blasts+' 炸　·　底牌 '+p.bottom+' 张</small>'+played+'</div>'+
   (r.done?'':'<div class="lmStatus">'+(at>=0?seat(me):'<span>旁观</span>')+'<strong role="status">'+status+'</strong><div class="lmBear"></div></div>')+'</div>'+
   (r.done?'<div class="lmBear"></div>'+end:'<div class="lmTools">'+(mine?arranged.map(x=>act(labels[x.kind],'type:'+x.kind)).join(''):'等待出牌')+'</div>'+
   '<div class="lmHand" style="--n:'+Math.max(2,hand.length)+'">'+ordered.map(c=>card(c,'inHand'+(wild(c)?' wild':''))).join('')+'</div>'+
   '<div class="lmControls">'+act('过','pass',!available?.pass)+act('提示','hint',!available?.plays.length)+act('出牌','lay',!available?.plays.length)+'</div>')+'<dialog class="lmMenu"></dialog></section>'
 }
 const board=()=>document.querySelector('.lmBoard');
 const positions=()=>new Map([...document.querySelectorAll('.lmHand button')].map(b=>[+b.dataset.card,b.getBoundingClientRect()]));
 function paint(){
  let order=0;
  board()?.querySelectorAll('.lmHand button').forEach(b=>{
   const up=chosen.includes(+b.dataset.card);
   if(b.getAttribute('aria-pressed')===String(up))return;
   b.style.transitionDelay=Math.min(64,order++*12)+'ms';
   b.setAttribute('aria-pressed',up);
  });
 }
 function bindHand(el){
  let drag;
  const pick=e=>{
   const list=[...el.children],x=e.clientX;
   const end=Math.max(0,drag.left.findLastIndex(left=>left<=x));
   if(end===drag.end)return;
   drag.end=end;
   const next=new Set(drag.initial);
   for(let i=Math.min(end,drag.at);i<=Math.max(end,drag.at);i++)
    drag.remove?next.delete(+list[i].dataset.card):next.add(+list[i].dataset.card);
   if(chosen.length!==next.size)sound('pick');
   chosen=[...next];paint()
  };
  el.onpointerdown=e=>{
   const b=e.target.closest('[data-card]');
   if(!b||!e.isPrimary||e.button!==0)return;
   drag={id:e.pointerId,left:[...el.children].map(node=>node.getBoundingClientRect().left),initial:chosen,at:[...el.children].indexOf(b),remove:chosen.includes(+b.dataset.card)};
   el.setPointerCapture(e.pointerId);pick(e)
  };
  el.onpointermove=e=>{if(drag?.id===e.pointerId)pick(e)};
  el.onpointercancel=()=>{if(drag){chosen=drag.initial;paint();drag=null}};
  el.onlostpointercapture=el.onpointerup=()=>{drag=null};
  el.onclick=e=>{if(e.detail)e.stopPropagation()}
 }
 let audio;
 const playing=new Set();
 function track(source){
  playing.add(source);
  source.onended=()=>{playing.delete(source);source.disconnect()}
 }
 function silence(){
  for(const source of playing){source.stop();source.disconnect()}
  playing.clear()
 }
 document.addEventListener('visibilitychange',()=>{if(document.hidden)silence()});
 window.addEventListener?.('pagehide',silence);
 function unlock(){
  try{
   if(!prefs.sound||!window.AudioContext)return;
   audio??=window.parent?.lmRoomAudio||new AudioContext();
   if(audio.state!=='running')audio.resume().catch(()=>{})
  }catch{}
 }
 document.addEventListener('pointerdown',e=>{
  if(e.target.closest('#hub'))unlock()
 });
 function sound(type,lag=0,tier=1,beats=[0]){
  if(!prefs.sound||!audio||audio.state!=='running'||document.hidden||window.replayingTable)return;
  const hits={
   triple:[[.26,600,260,.055]],
   run:[[.25,450,1420,.038]],
   flush:[[.32,1290,1640,.04],[.37,2220,2050,.026]],
   house:[[.27,240,96,.08],[.38,380,140,.07]],
   royal:[[.24,580,1600,.04],[.38,1460,1480,.038],[.39,2190,2180,.025]],
   cheers:[[.115,1540,1500,.065],[.12,2370,2320,.036],[.4,1490,1450,.043]],
   rose:[[0,630,1660,.04],[.105,930,1980,.028]],
   like:[[0,300,870,.1],[.08,510,1180,.065]],
   poop:[[.05,200,48,.18],[.14,152,35,.13],[.23,115,47,.085]]
  }[type];
  if(hits){
   for(const [delay,hz,end,volume] of hits){
    const t=audio.currentTime+delay,osc=audio.createOscillator(),gain=audio.createGain();
    osc.frequency.setValueAtTime(hz,t);osc.frequency.exponentialRampToValueAtTime(end,t+.13);
    gain.gain.setValueAtTime(0,t);gain.gain.linearRampToValueAtTime(volume,t+.005);
    gain.gain.exponentialRampToValueAtTime(.0001,t+.29);
    track(osc);osc.connect(gain).connect(audio.destination);osc.start(t);osc.stop(t+.3)
   }
   return
  }
  if(type==='splat'){
   // A short thump followed by a scattering of wet pops.
   for(const [delay,hz,level] of [[0,330,.19],[.035,760,.085],[.083,550,.06],[.124,860,.04]]){
    const t=audio.currentTime+delay,osc=audio.createOscillator(),gain=audio.createGain();
    osc.frequency.setValueAtTime(hz,t);osc.frequency.exponentialRampToValueAtTime(hz*.22,t+.085);
    gain.gain.setValueAtTime(0,t);gain.gain.linearRampToValueAtTime(level,t+.004);
    gain.gain.exponentialRampToValueAtTime(.0001,t+.105);
    track(osc);osc.connect(gain).connect(audio.destination);osc.start(t);osc.stop(t+.11)
   }
  }
  const duration=type==='bomb'?.43:type==='gift'?.14:type==='pick'?.03:.075;
  const buf=audio.createBuffer(1,Math.ceil(audio.sampleRate*duration),audio.sampleRate),data=buf.getChannelData(0);
  for(let i=0;i<data.length;i++)data[i]=(Math.random()-.5)*(1-i/data.length)**3*.35;
  const filter=audio.createBiquadFilter();filter.frequency.value=type==='bomb'?400:type==='splat'?980:type==='gift'?1500:type==='pick'?5200:3400;
  filter.connect(audio.destination);
  const start=audio.currentTime+lag;
  if(type==='bomb')beats=Array.from({length:Math.min(3,tier)},(_,i)=>i*.1);
  for(const offset of beats){
   const src=audio.createBufferSource();
   track(src);src.buffer=buf;src.connect(filter);src.start(start+offset)
  }
 }
 // Keep effects outside the table DOM so a quick pass cannot cut them short.
 function fly(from,to,icon,cls,ms,onHit,delay=0){
  const center=node=>{
   const b=node.getBoundingClientRect();
   return [b.left+b.width/2,b.top+b.height/2]
  };
  const [x,y]=center(from),[u,v]=center(to);
  const item=document.createElement('div');
  item.className='lmFlight '+cls;item.textContent=icon;
  item.setAttribute('aria-hidden','true');
  item.style.left=u+'px';item.style.top=v+'px';
  if(delay) item.style.opacity='0';
  document.body.append(item);
  const dx=x-u,dy=y-v;
  const arc=Math.min(90,Math.min(y,v)*.5);
  const path=[{transform:'translate('+dx+'px,'+dy+'px) scale(.48) rotate(-40deg)'},
   {transform:'translate('+dx*.46+'px,'+(dy*.46-arc)+'px) scale(1.24) rotate(18deg)',offset:.54},
   {transform:'scale(1)'}];
  if(delay){path[0].opacity=0;path[1].opacity=1;path[2].opacity=1}
  item.animate(path,
   {duration:ms,easing:'ease-in',delay,fill:'backwards'}).onfinish=()=>{
    if(!item.isConnected)return;
    item.remove();
    onHit?.()
   }
 }
 function giftHit(uid,to,j){
  // The seat node may have been replaced by another play during flight.
  const seat=board()?.querySelector('[data-seat="'+to+'"]');
  if(!seat||previous?.uid!==uid||!prefs.gifts||document.hidden||!moving())return;
  const rect=seat.getBoundingClientRect();
  if(j!==0)return celebrate(rect,to,j);
  const splat=document.createElement('div');
  splat.className='lmFlight lmSplat';
  splat.dataset.target=to;
  splat.setAttribute('aria-hidden','true');
  splat.style.left=rect.left+rect.width/2+'px';
  splat.style.top=rect.top+rect.height/2+'px';
  splat.innerHTML=`<svg viewBox="0 0 120 100">
   <path fill="#cd1d12" stroke="#8b180f" stroke-width="2" d="M36 35Q42 33 31 14Q29 5 39 13Q55 39 62 20Q69 2 72 17Q68 37 90 24Q115 7 104 24Q79 43 99 43Q124 45 108 52Q82 56 94 69Q111 87 95 81Q74 65 73 79Q71 103 63 84Q59 62 44 81Q28 99 34 81Q48 60 22 70Q0 78 11 65Q36 49 18 47Q-3 39 10 35Q24 35 36 35Z"/>
   <ellipse cx="60" cy="49" rx="33" ry="24" fill="#ff4222"/>
   <path fill="#f22310" d="M28 49Q48 35 60 50Q79 31 92 46Q86 71 60 70Q34 69 28 49"/>
   <path fill="none" stroke="#ffaf79" stroke-width="4" stroke-linecap="round" d="M35 40Q40 34 49 33M76 38L80 40"/>
   <path fill="#559625" stroke="#345d13" stroke-width="1.5" d="M59 34L45 28L57 28L53 16L63 26L76 21L69 31L82 33L67 36L62 44Z"/>
   <g fill="#ffe898"><ellipse cx="46" cy="53" rx="3" ry="1.8"/><ellipse cx="54" cy="60" rx="2" ry="3"/><ellipse cx="74" cy="53" rx="3.6" ry="2"/></g>
  </svg>`;
  for(let j=0;j<20;j++){
   const bit=document.createElement('i');
   const angle=(j*137.5)*Math.PI/180;
   const distance=Math.min(94,innerHeight*.2,innerWidth*.22)*(.66+(j%4)*.13);
   const dx=Math.cos(angle)*distance,dy=Math.sin(angle)*distance*.8;
   bit.style.setProperty('--dx',dx+'px');bit.style.setProperty('--dy',dy+'px');
   bit.style.setProperty('--rot',j*137.5+'deg');
   bit.style.animationDuration=480+j%5*56+'ms';
   splat.append(bit)
  }
  document.body.append(splat);
  sound('splat');
  splat.onanimationend=e=>{if(e.target===splat)splat.remove()};
  setTimeout(()=>splat.remove(),1200)
 }
 function celebrate(rect,to,j){
  const type=giftTypes[j],fx=document.createElement('div');
  fx.className='lmFlight lmReaction '+type;
  fx.dataset.target=to;fx.setAttribute('aria-hidden','true');
  fx.style.left=rect.left+rect.width/2+'px';
  fx.style.top=rect.top+rect.height/2+'px';
  document.body.append(fx);
  const piece=(icon,size,frames,ms,delay=0)=>{
   const part=document.createElement('span');
   part.textContent=icon;part.style.fontSize=size+'px';fx.append(part);
   part.animate(frames,{duration:ms,delay,easing:'ease-out',fill:'both'})
  };
  const scatter=(icons,count,radius)=>{
   for(let k=0;k<count;k++){
    const a=k*Math.PI*2/count,d=radius*(.8+k%3*.12);
    const x=Math.cos(a)*d,y=Math.sin(a)*d*.8;
    const pos=(m,drop)=>'translate('+x*m+'px,'+(y*m+drop)+'px) rotate('+k*33*m+'deg)';
    piece(icons[k%icons.length],12+k%4*2,[
     {transform:'scale(.2)',opacity:0},
     {transform:pos(.76,-8),opacity:1,offset:.32},
     {transform:pos(1,0),opacity:1,offset:.58},
     {transform:pos(1.23,j===2?38:14),opacity:0}
    ],750+k%4*50,80+k%3*25)
   }
  };
  if(type==='cheers'){
   for(const side of [-1,1]){
    const cup=(x,angle)=>'translateX('+side*x+'px) rotate('+side*angle+'deg) scaleX('+side+')';
    piece('🍺',43,[cup(37,12),cup(18,-22),cup(24,-4),cup(18,-16),cup(23,0)].map(transform=>({transform})),850)
   }
   scatter(['🫧','✦','🍺','✧'],12,61)
  }else if(type==='rose'){
   for(const side of [-1,1,0]){
    piece('🌹',side?40:52,[{transform:'translateY(14px) scale(.18)',opacity:0},
     {transform:'translateX('+side*20+'px) rotate('+side*32+'deg) scale(1.2)',opacity:1,offset:.48},
     {transform:'translateX('+side*17+'px) rotate('+side*23+'deg)'}],660,side?90:0)
   }
   scatter(['🌸','💕','🌷'],13,68)
  }else if(type==='like'){
   scatter(['✨','⭐','👍'],12,63);
   piece('👍',56,[{transform:'scale(.5) rotate(-25deg)'},{transform:'scale(1.42) rotate(8deg)'},{transform:'scale(.92)'},{transform:'translateY(-6px) scale(1.1)'}],620)
  }else{
   scatter(['🟤','💨','💩'],11,59);
   piece('💩',55,[{transform:'scale(1)'},{transform:'translateY(12px) scale(1.55,.46)'},{transform:'translateY(-6px) scale(.92,1.16)'},{transform:'scale(1)'}],530);
   for(const x of [-20,0,20])piece('〰',18,[{transform:'translate('+x+'px,-12px) rotate(90deg)',opacity:0},{opacity:1,offset:.36},{transform:'translate('+(x+7)+'px,-59px) rotate(110deg)',opacity:0}],710,230)
  }
  sound(type);
  fx.animate([{opacity:1,offset:.73},{opacity:0}],{duration:1090}).onfinish=()=>fx.remove();
  setTimeout(()=>fx.remove(),1400)
 }
 function gift(r,i,x){
  const el=board();
  if(window.replayingTable||!el||previous?.uid!==r.uid||document.hidden||!prefs.gifts||!r.seats.includes(x?.to)||i===x.to||!Number.isInteger(x.j)||!props[x.j])return;
  const find=j=>el.querySelector('[data-seat="'+j+'"]');
  const a=find(i),b=find(x.to);if(!a||!b)return;
  if(moving()&&a.animate){
   fly(a,b,x.j===1?'🍺':props[x.j],giftTypes[x.j],490,()=>giftHit(r.uid,x.to,x.j));
   return
  }
  const tag=document.createElement('span');tag.className='lmGiftLabel';
  tag.textContent=props[x.j];tag.title=nm(i)+' 送给 '+nm(x.to);
  b.querySelector('.lmGiftLabel')?.remove();b.append(tag);

  setTimeout(()=>tag.remove(),1500);
  sound('gift')
 }
 function burst(el,play,target,hold){
  document.querySelector('.lmBlast')?.remove();
  const pile=el.querySelector('.lmPile');
  const dest=target||pile,rect=dest.getBoundingClientRect();
  const felt=el.querySelector('.lmFelt').getBoundingClientRect();
  const tier=Math.min(6,play.blasts);
  const w=Math.min(innerWidth*.82,innerHeight*.5,158+tier*29);
  const delay=(target?395:210)+hold;

  sound('bomb',delay/1000,tier);
  if(!moving())return;
  const fx=document.createElement('div');
  fx.className='lmBlast';fx.setAttribute('aria-hidden','true');
  fx.dataset.level=tier;
  fx.style.animationDelay=(delay-210)+'ms';fx.style.setProperty('--flight',(delay-210)+'ms');
  const centerX=felt.left+felt.width/2,centerY=felt.top+felt.height/2;
  fx.style.left=Math.max(w*.42,Math.min(innerWidth-w*.42,centerX))+'px';
  fx.style.top=Math.max(felt.top+w*.38,Math.min(felt.bottom-w*.38,centerY))+'px';
  fx.style.width=w+'px';
  fx.innerHTML='<i class="shock"></i><i class="fire"></i><b>'+playText(play)+'</b>';
  for(let j=1;j<Math.min(tier,4);j++){
   const ring=fx.firstChild.cloneNode();
   ring.style.animationDelay=(delay+j*100)+'ms';fx.append(ring)
  }
  if(tier>=3)fx.insertAdjacentHTML('beforeend','<i class="smoke"></i>');
  if(tier>=4)fx.classList.add('gold');
  if(tier>=5)for(const dir of [-1,1]){
   const spark=fx.querySelector('.fire').cloneNode();
   spark.style.cssText='inset:24%;translate:'+dir*55+'% 0;animation-delay:'+(hold+(dir===1?490:340))+'ms';fx.append(spark)
  }
  if(tier===6)fx.classList.add('epic');
  for(let i=0;i<22+Math.min(10,play.blasts*3);i++){
   const ember=document.createElement('i');
   ember.style.setProperty('--angle',i*137.5+'deg');
   ember.style.setProperty('--reach',34+i*7%24+'cqw');
   ember.style.animationDelay=(delay+10+i%5*27)+'ms';
   ember.className='ember';fx.append(ember)
  }
  // Mount before reading layout. Detached elements return a zero rect, which
  // previously sent the canvas explosion to the top-left of the viewport.
  document.body.append(fx);
  window.lmFx212?.bomb(fx,play,delay);
  window.lmFx215?.play(fx,play.blasts,playText(play));
  if(moving()){
   const bomb=document.createElement('i');
   bomb.className='lmBombFlight';bomb.setAttribute('aria-hidden','true');
   const pr=pile.getBoundingClientRect(),br=fx.getBoundingClientRect();
   bomb.style.left=(pr.left+pr.width/2)+'px';bomb.style.top=(pr.top+pr.height/2)+'px';
   document.body.append(bomb);
   const dx=(br.left+br.width/2)-(pr.left+pr.width/2),dy=(br.top+br.height/2)-(pr.top+pr.height/2);
   bomb.animate([{transform:'translate(-50%,-50%) scale(.35)',opacity:0},{transform:'translate(-50%,-50%) scale(1)',opacity:1,offset:.18},{transform:'translate(calc(-50% + '+dx+'px),calc(-50% + '+dy+'px)) scale(.72)',opacity:1}],{duration:Math.max(220,delay-hold),delay:hold,easing:'cubic-bezier(.2,.8,.28,1)',fill:'forwards'}).finished.then(()=>bomb.remove()).catch(()=>bomb.remove());
  }
  if(target)fly(pile,fx,'','shell',delay-hold,null,hold);
  fx.addEventListener('animationend',e=>{if(e.target===fx)fx.remove()});
  setTimeout(()=>fx.remove(),1550+hold)
 }
 function mount(r,before,snap){
  const el=board();if(!el)return;
  if(snap.replay||before?.uid!==r.uid){
   silence();
   document.querySelectorAll('.lmBlast,.lmFlight').forEach(e=>e.remove())
  }
  if(prefs.sound&&!audio)audio=window.parent?.lmRoomAudio;
  snap.pile=el.querySelector('.lmPile');
  const hand=el.querySelector('.lmHand'),bear=el.querySelector('.lmBear'),svg=document.querySelector('#bear95 svg');
  if(bear&&svg){const copy=svg.cloneNode(true);copy.querySelectorAll('[id]').forEach(n=>n.id+='Table');copy.innerHTML=copy.innerHTML.replace(/#(plush95|clip95[\w-]+)/g,'#$1Table');bear.append(copy)}
  if(hand&&me===r.turn)bindHand(hand);
  el.onpointerdown=unlock;
  if(bear&&!r.done&&r.p.hands[me]?.length===1)bear.insertAdjacentHTML('afterbegin','<b>报单</b>');
  if(r.done&&bear){
   el.querySelector('.totals98').prepend(bear);
   bear.classList.add(snap.leader===me?'won':'lost');
   if(snap.leader===me)bear.insertAdjacentHTML('beforeend','<span>🏆</span>')
  }
  if(document.hidden||snap.replay)return;
  const played=before?.uid===r.uid&&snap.rev===before.rev+1&&snap.last&&!snap.passes;
  if(!el.animate||!moving()){
   if(played)sound(snap.last.kind===7?'bomb':'play');
   return
  }
  const first=before?.uid!==r.uid;
  if(bear){
   const head=bear.querySelector('.head');
   const paw=bear.querySelector('.rightArm');
   if(head)head.animate([{transform:'rotate(0deg)'},{transform:'rotate(-9deg)'},{transform:'rotate(0deg)'}],{duration:800,delay:450});
   if(paw&&(snap.leader===me||r.done))paw.animate([{transform:'rotate(0deg)'},{transform:'rotate(-78deg)'},{transform:'rotate(0deg)'}],{duration:410,iterations:2});
  }
  if(!first&&before.rev===snap.rev)return;
  const anim=(node,frames,duration,delay=0)=>node.animate(frames,{duration,delay,fill:'backwards',easing:'cubic-bezier(.2,.75,.27,1)'});
  const delta=(a,b)=>'translate('+(a.left+a.width/2-b.left-b.width/2)+'px,'+(a.top+a.height/2-b.top-b.height/2)+'px)';
  // Offset the centre of each moving card along a shallow arc, with a short landing recoil.
  function arc(node,from,to,delay,ms,mode,index){
   const dx=from.left+from.width/2-to.left-to.width/2;
   const dy=from.top+from.height/2-to.top-to.height/2;
   const lift=Math.min(56,Math.hypot(dx,dy)*.22,Math.max(0,(from.top+to.top)*.38));
   const tilt=(dx<0?-1:1)*(mode==='play'?6:13);
   const pose=(k,h,angle,size)=>'translate('+dx*k+'px,'+(dy*k-h)+'px) rotate('+angle+'deg) scale('+size+')';
   const back=mode==='back';
   const frames=[
    {transform:pose(1,0,mode==='play'?0:tilt,Math.min(1.35,from.width/to.width)),opacity:mode==='play'?1:0},
    {opacity:1,offset:.12},
    {transform:pose(.48,lift,tilt+(index%3-1)*2,back?.85:1.04),offset:.45},
    {transform:pose(.04,2,-tilt*.17,back?.61:1.025),opacity:1,offset:.79},
    {transform:pose(0,0,0,back?.5:.966),offset:.91},
    {transform:back?'scale(.38)':'none',opacity:back?0:1}
   ];
   return node.animate(frames,{delay,duration:ms,fill:'backwards',easing:'cubic-bezier(.32,.08,.3,1)'})
  }
  const seat=i=>el.querySelector('[data-seat="'+i+'"]')?.getBoundingClientRect();
  if(first&&r.p.rev===0&&hand){
   const pack=el.querySelector('.lmPack'),src=pack.getBoundingClientRect();
   for(let layer=0;layer<8;layer++){
    const side=layer%2?1:-1;
    const half=document.createElement('i');half.className='lmBack lmShuffle';pack.append(half);
    const spread=Math.min(src.width*.86,innerWidth*.14)*side;
    anim(half,[
     {transform:'none'},
     {transform:'translate('+spread+'px,-6px) rotate('+side*14+'deg)',offset:.33},
     {transform:'translate('+spread*.55+'px,-10px) rotate('+side*5+'deg)',offset:.62},
     {transform:'translateY(-2px)'},
     {transform:'none'}
    ],310,layer*16).onfinish=()=>half.remove()
   }
   // One paper sound per pass around the table, ending on the last landing.
   const delayFor=(k,j)=>436+(k*r.seats.length+j)*32;
   const beats=[];
   let end=0;
   r.seats.forEach((i,j)=>{
    for(let k=0;k<r.p.hands[i].length;k++){
     const land=delayFor(k,j)+(i===me?320:300);
     beats[k]=Math.max(beats[k]||0,land);
     end=Math.max(end,land)
    }
   });
   sound('deal',0,1,beats.map(ms=>(ms-75)/1000));
   hand.inert=true;
   const dealing=el.querySelector('.lmControls');
   dealing.inert=true;
   el.querySelector('.lmTools').inert=true;
   setTimeout(()=>{hand.inert=dealing.inert=el.querySelector('.lmTools').inert=false},end);
   r.seats.forEach((i,j)=>{
    const dest=seat(i);
    for(let k=0;k<r.p.hands[i].length;k++){
     const delay=delayFor(k,j);
     if(i===me){
      const b=hand.children[k];
      arc(b,src,b.getBoundingClientRect(),delay,320,'hand',k);
      anim(b.firstChild,[{transform:'perspective(350px) rotateY(90deg)',opacity:0},{opacity:1,offset:.18},{transform:'perspective(350px) rotateY(-5deg)',offset:.85},{transform:'none'}],168,delay+152)
     }else{
      const back=document.createElement('i');back.className='lmBack';pack.append(back);
      const to={left:dest.left+dest.width/2-src.width/2,top:dest.top+dest.height/2-src.height/2,width:src.width,height:src.height};
      arc(back,src,to,delay,300,'back',k).onfinish=()=>back.remove()
     }
    }
   });
   return
  }
  if(bear){
   const alert=r.p.hands[me]?.length===1;
   bear.title=alert?'报单':'';

   anim(bear,[{transform:'rotate(-8deg)'},{transform:'rotate(8deg)'},{transform:'none'}],520)
  }
  if(r.done){
   const result=el.querySelector('.totals98');
   anim(result,[{transform:'translateY(32px) scale(.94)',opacity:0},{transform:'none',opacity:1}],400,200);

   result.querySelectorAll('.result>div').forEach((row,i)=>anim(row,[{opacity:0,transform:'translateY(8px)'},{opacity:1,transform:'none'}],220,300+i*90))
  }
  if(!played){
   if(!first&&before.last&&!snap.last&&before.rev+1===snap.rev){
    const pack=el.querySelector('.lmPack');
    if(pack&&before.pile){
     const ghost=before.pile.cloneNode(true);
     ghost.querySelectorAll('.lmAccent,.lmTransform').forEach(e=>e.remove());
     ghost.className='lmGather';
     pack.append(ghost);
     anim(ghost,[{transform:'translate(-50%,-50%) scale(1)'},{transform:'translate(-50%,-50%) scale(.35) rotate(10deg)',opacity:0}],245).onfinish=()=>ghost.remove()
    }
    if(pack)anim(pack,[{transform:'scale(.88) rotate(-8deg)'},{transform:'none'}],220);
   }
   return
  }
  const bomb=snap.last.kind===7;
  if(!bomb)sound('play',.22);
  const pile=el.querySelector('.lmPile');
  const kind=snap.last.kind;
  if(window.lmFx212&&kind>=2&&!bomb){
   window.lmFx212.hand(pile,kind,labels[kind],suits[suit(snap.last.cards.find(c=>!wild(c)))],sound,snap.last.cards.filter(c=>!wild(c)&&rank(c)===snap.last.score))
  }else if(kind>=2&&!bomb){
   const effect=document.createElement('i');
   effect.className='lmAccent kind'+kind;
   effect.textContent=['','','✦','✧  ✧  ✧','♠ ♥ ♦ ♣','葫 芦','✦ 同花顺 ✦'][kind];
   pile.append(effect);setTimeout(()=>effect.remove(),1050)
  }
  if(!kind||kind===1)anim(pile,[{transform:'scale(1)'},{transform:'scale(.95)'},{transform:'none'}],145,215);

  const hold=bomb&&snap.last.cards.some(wild)?500:0;
  const origin=seat(snap.leader);
  el.querySelectorAll('.lmPile .lmFace').forEach((b,i)=>{
   const src=snap.leader===me?snap.rects.get(+b.dataset.card):origin;
   if(src)arc(b,src,b.getBoundingClientRect(),Math.min(84,i*14),270,'play',i);
   if(hold&&wild(+b.dataset.card)){
    const badge=document.createElement('i');
    badge.className='lmTransform';badge.textContent=rankText(snap.last.naturalRank);
    b.append(badge);
    const pulse=anim(badge,[{opacity:0,transform:'scale(.45)'},{opacity:1,transform:'scale(1.14)',offset:.25},{opacity:1,transform:'scale(1)',offset:.72},{opacity:0,transform:'translateY(-12%)'}],630,235+i*6);
    pulse.onfinish=()=>badge.remove()
   }
  });
  if(snap.leader===me)hand?.querySelectorAll('button').forEach(b=>{
   const src=snap.rects.get(+b.dataset.card);
   if(src)anim(b,[{transform:delta(src,b.getBoundingClientRect())},{transform:'none'}],230,50)
  });
  if(!window.lmFx212&&[3,4,5,6].includes(snap.last.kind))anim(el.querySelector('.lmPile'),[{filter:'brightness(1)'},{filter:'brightness(1.32) drop-shadow(0 0 8px #ffcf68)'},{filter:'none'}],480,210);
  if(bomb){
   const centre=el.querySelector('.lmCentre');
   const target=before.last&&(el.querySelector('[data-seat="'+before.leader+'"]')||el.querySelector('.totals98 .lmBear'));
   burst(el,snap.last,target,hold);
   if(bear){
    bear.classList.add(snap.leader===me?'cheer':before.last&&before.leader===me?'soot':'watch');
    if(!r.done&&(snap.leader===me||before.last&&before.leader===me))bear.insertAdjacentHTML('beforeend','<i>'+(snap.leader===me?'✨':'💫')+'</i>')
   }
   anim(snap.last.blasts>=3?el.querySelector('.lmFelt'):centre,[{transform:'none'},{transform:'translateX(-4px)'},{transform:'translateX(4px)'},{transform:'none'}],145,hold+(target?395:210));
   if(bear)anim(bear,[{transform:'scaleY(.65)'},{transform:'translateY(-16px) rotate(-12deg)'},{transform:'none'}],530,hold+290)
  }
 }
 function menu(r,op,to){
  const box=board().querySelector('.lmMenu');
  const give=op==='give';
  const items=give?props:['语音','音效','特效','互动'];
  const keys=['voice','sound','motion','gifts'];
  box.classList.toggle('giving',give);
  box.innerHTML='<strong>'+(give?'送给 '+nm(to):'牌桌设置')+'</strong><div>'+items.map((v,j)=>{
   const on=j?prefs[keys[j]]:voice;
   return '<button data-item="'+j+'" '+(give?'':'aria-pressed="'+on+'"')+'>'+v+(give?'':on?' 开':' 关')+'</button>'
  }).join('')+'</div><button class="close">关闭</button>';
  box.dataset.choice=give?'give:'+to:'config';
  if(!box.open)box.showModal();
  box.onclick=e=>{
   if(e.target===box||e.target.matches('.close'))return box.close();
   const j=Number(e.target.dataset.item);
   if(!Number.isInteger(j))return;
   if(give){
    if(!prefs.gifts){box.querySelector('strong').textContent='请先在设置中开启互动';return}
    if(Date.now()<nextGift){box.querySelector('strong').textContent='稍等一下再送';return}
    nextGift=Date.now()+1600;box.close();send('lmGift',{to,j},r);return
   }
   if(!j)return click(r,'toggle');
   const key=keys[j];prefs[key]=!prefs[key];
   if(key==='motion'&&!prefs.motion){
    document.querySelectorAll('.lmBlast,.lmFlight,.lmAccent,.lmEdge').forEach(n=>n.remove());
    board().getAnimations?.({subtree:true}).forEach(a=>{if(a.effect?.getTiming().iterations!==Infinity)a.finish()})
   }
   if(key==='sound'&&!prefs.sound)silence();
   try{window.localStorage.setItem('lm206.'+key,prefs[key]?'on':'off')}catch{}
   board().classList.toggle('still',!prefs.motion);
   unlock();menu(r,'config')
  }
 }
 function click(r,v){

  const [op,k]=v.split(':');
  if(op==='give'||op==='config')return menu(r,op,Number(k));
  if(op==='toggle'){
   voice=!voice;
   if(!voice)window.speechSynthesis?.cancel();
   menu(r,'config');return
  }
  if(r.turn!==me||r.done)return;
  if(op==='pick'){
   const c=Number(k);if(!r.p.hands[me].includes(c))return;
   chosen=chosen.includes(c)?chosen.filter(i=>i!==c):chosen.concat(c);return paint()
  }
  const a=options(r);
  if(op==='type'){
   const candidates=a.plays.filter(x=>x.kind===Number(k)).sort((x,y)=>x.score-y.score);
   if(!candidates.length)return;
   const at=candidates.findIndex(x=>x.cards.length===chosen.length&&x.cards.every(c=>chosen.includes(c)));
   chosen=candidates[(at+1)%candidates.length].cards;return paint()
  }
  if(op==='hint'){chosen=(a.plays.find(x=>x.kind!==7)||a.plays[0])?.cards||[];return paint()}
  if(op==='lay'&&!a.plays.some(x=>x.cards.length===chosen.length&&x.cards.every(c=>chosen.includes(c)))){board().querySelector('[role=status]').textContent=a.forced?'必须出炸':'请重新选牌';return}
  if(op==='lay'||op==='pass'&&a.pass)send('poker',{op,k:chosen,rev:r.p.rev},r)
 }
 return {gift,settings,start,step,table,click,options,remember:r=>{saved={extras:r.p.extras,sips:r.p.sips}}}
};
