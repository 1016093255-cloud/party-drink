// The room replays validated moves against the same deal.
window.makeLongmen104=({me,nm,shuffle,range,send,button,help,render})=>{
 // The game ids keep ♦♣♥♠ so ♦2 remains id 1. Card assets use ♠♥♦♣ order.
 const suits='♦♣♥♠', assetSuit=[2,3,1,0], ranks='A23456789';
 const wild=c=>c>=36, rank=c=>c%9||9, suit=c=>Math.floor(c/9);
 const face=c=>c<36?suits[suit(c)]+ranks[c%9]:c<52?suits[(c-36)%4]+['10','J','Q','K'][Math.floor((c-36)/4)]:c===52?'小王':'大王';
 const straights=[[9,1,2,3,4],[1,2,3,4,5],[2,3,4,5,6],[3,4,5,6,7],[4,5,6,7,8]];
 const labels=['单张','对子','三条','顺子','同花','葫芦','同花顺','炸弹'];
 let chosen=[], displayed='', dealt='', memo, saved={extras:[],sips:1}, voice=true;
 function speak(text){if(!voice||!('speechSynthesis' in window))return;window.speechSynthesis.cancel();const u=new SpeechSynthesisUtterance(text);u.lang='zh-CN';u.rate=1.05;window.speechSynthesis.speak(u)}
 function playVoiceTokens(tokens){
  if(!voice||typeof Audio==='undefined'||!tokens.length)return;
  let chain=Promise.resolve();
  tokens.forEach(token=>{chain=chain.then(()=>new Promise(resolve=>{const a=new Audio('./voice-lm/'+token+'.wav');a.onended=resolve;a.onerror=resolve;a.play().catch(resolve)}))});
 }
 function voiceNotice(name,tokens){speak(name);setTimeout(()=>playVoiceTokens(tokens),260)}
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
 function playTokens(play){
  const plain=play.cards.filter(c=>!wild(c)),rs=plain.map(rank).sort((a,b)=>a-b),countsByRank=rs.reduce((m,r)=>(m[r]=(m[r]||0)+1,m),{});
  const groups=Object.entries(countsByRank).sort((a,b)=>b[1]-a[1]||Number(b[0])-Number(a[0]));
  const rt=r=>r===9?'rA':'r'+(r+1), rangeTokens=()=>{
   const u=[...new Set(rs)].sort((a,b)=>a-b);return [rt(u[0]??0),'to',rt(u[u.length-1]??0)]
  };
  if(play.kind===1)return ['pair',rt(Number(groups[0]?.[0]??0))];
  if(play.kind===2)return ['triple',rt(Number(groups[0]?.[0]??0))];
  if(play.kind===5)return ['full',rt(Number(groups[0]?.[0]??0)),'to',rt(Number(groups[1]?.[0]??groups[0]?.[0]??0))];
  if(play.kind===3||play.kind===4||play.kind===6)return [(play.kind===3?'straight':play.kind===4?'flush':'straightflush'),...rangeTokens()];
  if(play.kind===7)return ['bomb'+play.blasts,rt(play.naturalRank??groups[0]?.[0]??0)];
  return ['single',rt(Number(groups[0]?.[0]??0))];
 }
 const counts=cards=>range(10).map(r=>cards.filter(c=>!wild(c)&&rank(c)===r).length);
 const bombLevel=(natural,wilds)=>natural===4?wilds+2:wilds-(3-natural);
 function bombs(hand,single){
  const groups=counts(hand),j=hand.filter(wild),maxNatural=Math.max(...groups),target=maxNatural>=4?4:maxNatural>=3?3:maxNatural>=2?2:1;
  return groups.flatMap((n,r)=>{
   if(n!==target)return [];
   if(!n||n<4&&(n+j.length<4||n===1&&!single))return [];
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
  const all=bombs(hand,p.single[r.turn]),pure=all.filter(b=>b.natural);
  const next=r.seats[(r.seats.indexOf(r.turn)+1)%r.seats.length];
  
  const normal=[],reserved=[];
  const bombRanks=new Set(all.map(b=>b.naturalRank));
  const keep=(cards)=>!all.length||(!cards.some(wild)&&(all.length>1||!cards.some(c=>!wild(c)&&bombRanks.has(rank(c)))))&&
   !cards.some(c=>!wild(c)&&counts(hand)[rank(c)]>=4&&cards.filter(x=>!wild(x)&&rank(x)===rank(c)).length<4)&&
   (!all.length||pure.length>1||!cards.some(wild));
  const highest=Math.max(...hand.filter(c=>!wild(c)&&keep([c])).map(c=>rank(c)*4+suit(c)));
  let could=false;
  function scan(cards,start,size){
   if(cards.length===size){
    if(!p.rev&&!cards.includes(1))return;
    const play=ordinary(cards);
    if(!play||!beats(play,last)||size===1&&p.hands[next].length===1&&Number.isFinite(highest)&&play.score!==highest)return;
    could=true;
    if(keep(cards))normal.push({...play,cards});
    return
   }
   for(let i=start;i<=hand.length-size+cards.length;i++)scan([...cards,hand[i]],i+1,size)
  }
  for(const n of last?(last.kind>=3&&last.kind<7?[5]:last.kind<3?[last.kind+1]:[]):[1,2,3,5])scan([],0,n);
  for(const b of all){
   if(!p.rev&&!b.cards.includes(1))continue;
   if(beats(b,last))reserved.push(b);
   if(b.natural&&pure.length>1){
    const a={...b,cards:b.cards.filter(c=>!wild(c)),score:32+b.score%16,blasts:2,naturalRank:b.naturalRank};
    if(a.cards.length<b.cards.length&&beats(a,last)&& (p.rev||a.cards.includes(1)))reserved.push(a)
   }
  }
  const forceHigherPure=last?.kind===7&&last.blasts===2&&reserved.some(b=>b.naturalRank>last.naturalRank);
  const value={plays:normal.concat(reserved),pass:!!last&&!normal.length&&!forceHigherPure};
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
   voiceNotice(nm(i),['pass']);
   if(++p.passes===r.seats.length-1){p.last=null;p.passes=0}
  }else{
   if(m.op!=='lay'||!Array.isArray(m.k))return false;
   const play=plays.find(a=>a.cards.length===m.k.length&&a.cards.every(c=>m.k.includes(c)));
   if(!play)return false;
   p.last=play;p.leader=i;p.passes=0;
   voiceNotice(nm(i),playTokens(play));
   if(play.blasts){p.blasts+=play.blasts;p.by[i]+=play.blasts}
   p.hands[i]=p.hands[i].filter(c=>!play.cards.includes(c));
   if(p.hands[i].length===1)voiceNotice(nm(i),['report']);
   if(!p.hands[i].length){
    const peak=Math.max(...r.seats.map(j=>p.hands[j].length));
    const reverse=r.seats.length===4&&peak===1&&r.seats.filter(j=>j!==i).every(j=>p.hands[j].length===1);
    r.done=true;r.out=nm(i)+' 出完手牌';voiceNotice(nm(i),['out']);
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
  const suggestion=arranged[0]?.cards||[];
  if(displayed!==key){displayed=key;chosen=[...suggestion]}
  const ordered=suggestion.concat(hand.filter(c=>!suggestion.includes(c)).sort((a,b)=>Number(wild(a))-Number(wild(b))||rank(a)-rank(b)||a-b));
  // Deal the opening hand once for each room. Later plays must leave the remaining hand still.
  const animate=dealt!==r.uid&&!r.done;dealt=r.uid;
  const shortcuts='<div class="lmVoice110"><button class="lmVoiceButton" data-voice="toggle">🔊 语音 '+(voice?'开':'关')+'</button></div>'+arranged.map(play=>button('p97',labels[play.kind],'type:'+play.kind,'lmShortcut')).join('');
  const color=c=>c===52||c<36&&[0,2].includes(suit(c))||c>=36&&c<52&&[0,2].includes((c-36)%4)?' red110':'';
  const lmCardButton=(c,cls)=>{const joker=c>=52,logicalSuit=c<36?suit(c):(c-36)%4,src=joker?'./cards/'+(c===53?'joker-red':'joker-black')+'.webp':'./cards/s'+assetSuit[logicalSuit]+'r'+(c<36?c%9:9+Math.floor((c-36)/4))+'.webp';return '<button class="'+cls+'" data-do="p97" data-v="pick:'+c+'"><img class="realCard97" src="'+src+'" alt="'+face(c)+'"></button>'};
  const rows=r.seats.map(i=>'<div><b>'+nm(i)+'</b><span>'+(p.hands[i].length===1?'🚨 报单':p.hands[i].length+' 张')+' · '+p.by[i]+' 炸</span></div>').join('');
  return (r.done?'<div class="box totals98"><strong>'+(p.reverse?'三家报单，赢家自己喝':r.out)+'</strong><div class="result">'+p.drinks.map(d=>'<div><b>'+nm(d.i)+'</b><span>剩 '+p.hands[d.i].length+' 张</span><em>'+(d.sips?d.sips+' 口':'免杯')+'</em></div>').join('')+'</div></div>':'')+
   '<section class="felt97 lmTable"><div class="head97"><b>💣 当局 '+p.blasts+' 炸</b><span>底牌 '+p.bottom+' 张</span></div><div class="result">'+rows+'</div>'+
   (r.done?'': '<p><b>'+(mine?'轮到你':nm(r.turn)+' 出牌')+'</b></p>'+
   help(p.last?labels[p.last.kind]+(p.last.blasts?' · '+p.last.blasts+' 炸':'')+' · '+p.last.cards.map(face).join(' '):p.rev?'自由出牌':'首手必须包含 ♦2')+
   '<div class="lmCards'+(animate?' lmDeal110':'')+'">'+ordered.map((c,i)=>'<div style="--deal-delay:'+i*45+'ms">'+lmCardButton(c,'lmCard'+(chosen.includes(c)?' selected':'')+(wild(c)?' wild':'')+color(c))+'</div>').join('')+'</div>'+(shortcuts?'<div class="lmShortcuts" aria-label="按牌型选牌">'+shortcuts+'</div>':'')+
   (mine?'<div class="lmActions">'+button('p97','出牌','lay')+button('p97','提示','hint')+(available.pass?button('p97','过','pass'):'')+'</div>'+help(available.pass?'可以选择过牌':'有牌必须接'):'') )+'</section>'
 }
 function click(r,v){
  if(r.turn!==me||r.done)return;
  const [op,k]=v.split(':');
  if(op==='toggle'){voice=!voice;return render()}
  if(op==='pick'){
   const c=Number(k);if(!r.p.hands[me].includes(c))return;
   chosen=chosen.includes(c)?chosen.filter(i=>i!==c):chosen.concat(c);return render()
  }
  const a=options(r);
  if(op==='type'){
   const candidates=a.plays.filter(x=>x.kind===Number(k)).sort((x,y)=>x.score-y.score);
   if(!candidates.length)return;
   const at=candidates.findIndex(x=>x.cards.length===chosen.length&&x.cards.every(c=>chosen.includes(c)));
   chosen=candidates[(at+1)%candidates.length].cards;return render()
  }
  if(op==='hint'){chosen=(a.plays.find(x=>x.kind!==7)||a.plays[0])?.cards||[];return render()}
  if(op==='lay'&&!a.plays.some(x=>x.cards.length===chosen.length&&x.cards.every(c=>chosen.includes(c))))return showToast('这组牌不能出，请按提示检查牌型和保炸规则');
  if(op==='lay'||op==='pass'&&a.pass)send('poker',{op,k:chosen,rev:r.p.rev},r)
 }
 return {settings,start,step,table,click,options,remember:r=>{saved={extras:r.p.extras,sips:r.p.sips}}}
};


