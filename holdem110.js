// Fixed-limit Hold'em. Each hand uses fresh, non-redeemable table points.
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
   const tested=value(cards.filter((_,k)=>k!==i&&k!==j));
   if(tested.score>result.score)result=tested
  }
  return result
 }
 function settings(online){
  return help('标准两张底牌、五张公共牌。固定限注，盲注 1 / 2 分。每轮最多进行一次下注或加注。')+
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
  p.showdown=showdown;r.done=true;dealer=p.dealer;base=p.base
 }
 function step(r,i,m){
  const p=r.p;
  if(r.done||i!==r.turn||m.rev!==p.rev)return false;
  if(m.op==='fold')p.active=p.active.filter(k=>k!==i);
  else if(m.op==='call'||m.op==='raise'&&!p.raised){
   if(m.op==='raise'){
    p.bet+=p.street>=2?4:2;p.raised=true;p.pending=p.active.filter(k=>k!==i)
   }
   p.paid[i]+=p.bet-p.staked[i];p.staked[i]=p.bet
  }else return false;
  p.rev++;p.pending=p.pending.filter(k=>k!==i);
  if(p.active.length===1){finish(r,false);return true}
  let from=i;
  if(!p.pending.length){
   if(p.street===3){finish(r,true);return true}
   p.street++;p.deck.shift();p.board.push(...p.deck.splice(0,p.street===1?3:1));
   p.bet=0;p.raised=false;p.pending=[...p.active];for(const j of p.active)p.staked[j]=0;
   from=p.dealer
  }
  const s=r.seats,at=s.indexOf(from);r.turn=s.slice(at+1).concat(s.slice(0,at+1)).find(j=>p.pending.includes(j));
  return true
 }
 const card=c=>'<span class="bankCard holdemCard110 '+(Math.floor(c/13)%2?'red110':'')+'"><img class="realCard97" src="./cards/s'+Math.floor(c/13)+'r'+(c%13)+'.webp" alt="'+ranks[c%13]+'"></span>';
 const cards=a=>'<div class="bankCards">'+a.map(card).join('')+'</div>';
 function table(r){
  const p=r.p,due=p.bet-p.staked[me],pot=Object.values(p.paid).reduce((a,b)=>a+b,0);
  const board='<section class="felt97 bank105"><div class="head97"><b>'+streets[p.street]+'</b><span>底池 '+pot+' 分</span></div>'+
   (p.board.length?cards(p.board):help('公共牌待翻开'))+
   '<div class="result">'+r.seats.map(i=>'<div><b>'+nm(i)+(i===p.dealer?' · 庄位':'')+'</b><span>'+(p.active.includes(i)?'投入 '+p.paid[i]+' 分':'已弃牌')+'</span></div>').join('')+'</div>'+
   (p.hands[me]?'<b>我的底牌</b>'+cards(p.hands[me]):'')+
   (r.done?'':me===r.turn?'<div class="lmActions">'+button('p97',due?'跟注 '+due:'过牌','call')+(!p.raised?button('p97',(p.bet?'加注 ':'下注 ')+(p.street>=2?4:2),'raise'):'')+button('p97','弃牌','fold')+'</div>':help('等待 '+nm(r.turn)+' 操作'))+'</section>';
  const results=r.done?'<div class="box totals98"><strong>本手结算</strong><div class="result">'+p.result.map(x=>'<div><b>'+nm(x.i)+'</b><span>'+x.type+' · '+(x.net>0?'+':'')+x.net+' 分</span><em>'+p.drinks.find(y=>y.i===x.i).sips+' 口</em></div>'+(p.showdown&&p.active.includes(x.i)?cards(p.hands[x.i]):'')).join('')+'</div></div>':'';
  return board+results
 }
 return {settings,start,step,table,click:(r,op)=>send('poker',{op,rev:r.p.rev},r),value,best}
};


