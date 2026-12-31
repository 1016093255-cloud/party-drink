// Banker games with staged fish/shrimp/crab reveal.
window.makeBank105=({me,nm,range,shuffle,one,send,button,help})=>{
 const faces=['鸡','鱼','蟹','虾','铜钱','葫芦'];
 const faceEmoji=['🐓','🐟','🦀','🦐','💰','🎃'];
 const faceFiles=['face0.jpg','face1.jpg','face2.jpg','face3.jpg','face4.jpg','face5.jpg'];
 const ranks=['A','2','3','4','5','6','7','8','9','10','J','Q','K'];
 const lastBank={},saved={};
 const faceLabel=i=>(faceEmoji[i]||'')+' '+(faces[i]||'');
 const faceImage=i=>'./fishdice/'+faceFiles[i];
 const faceArt=[
  '<path d="M10 30Q31 8 58 30Q31 52 10 30Z"/><path d="M4 30h12M48 19l7-8M48 41l7 8M24 24l4 4-4 4M35 24l4 4-4 4"/>',
  '<path d="M10 34Q25 14 43 25q12 7 8 18Q45 54 30 44L14 52l5-11Q8 40 10 34Z"/><path d="M37 23l8-9M43 27l11-3M45 33l10 4M26 39l-8 9"/>',
  '<path d="M30 20Q38 7 49 15l-6 11 12-2 5 8-14 5 8 10-11 3-8-10-8 10-11-3 8-10-14-5 5-8 12 2-6-11Q22 7 30 20Z"/><path d="M30 28v15M19 34l-7 5M41 34l7 5"/>',
  '<path d="M29 13q14-8 20 5l8 8-10 4-3 15H21l-4-14-9-4 10-7q-1-11 11-7Z"/><path d="M18 35h35M24 45v7M44 45v7M48 20l9-5"/>',
  '<path d="M21 8h18l-2 10q13 9 12 23-1 13-19 13T11 41q0-14 12-23Z"/><path d="M24 8h12M30 18v30M18 35q12 7 24 0"/>',
  '<circle cx="31" cy="30" r="23"/><circle cx="31" cy="30" r="14"/><circle cx="24" cy="24" r="3"/><circle cx="38" cy="24" r="3"/><circle cx="24" cy="36" r="3"/><circle cx="38" cy="36" r="3"/>'
 ];
 function settings(id,online){
  if(id==='maida')return help('三粒骰子买大买小。4–10 为小，11–17 为大，围骰时大小都输，押围骰则赢三杯。先选酒量，庄家摇盅后开骰。');
  if(id==='yuxiexie')return help('三颗鱼虾蟹骰子。闲家先选图案，庄家手动摇盅、手动开盅，三颗骰子直接展示并结算。中几颗庄家记几口，没中的闲家记 1 口，按座位轮庄。');
  return help('三张 J、Q、K 组成三公，压过点数牌。其余牌相加取个位，A 算 1，10/J/Q/K 算 0。同牌型同点免杯。')+
   (online&&me===0?'<label>输家口数 <select id="sgBase">'+range(4).map(i=>'<option value="'+i+'" '+(i===(saved[id]??1)?'selected':'')+'>'+(i?i+' 口':'只记分')+'</option>').join('')+'</select></label>':'');
 }
 function start(r){
  const {id,seats}=r,previous=lastBank[id];
  if(id==='maida'){const bank=Number.isInteger(r.dealer)?r.dealer:(Number.isInteger(r.p?.bank)?r.p.bank:(previous==null?(seats.includes(0)?0:seats[0]):seats.find(i=>i>previous)??seats[0]));r.p={bank,rev:0,bets:{},dice:[],shaken:false,opened:false,base:1};r.turn=bank;return}
  const bank=Number.isInteger(r.dealer)?r.dealer:(previous==null?(seats.includes(0)?0:seats[0]):seats.find(i=>i>previous)??seats[0]);
  const p=r.p={bank,rev:0,picks:{},hands:{},dice:[],base:Number(document.getElementById('sgBase')?.value??saved[id]??1),shaken:false,opened:false,revealIndex:0};
  r.turn=bank;
  if(id==='yuxiexie')p.dice=range(3).map(()=>one(range(6)));
  else{
   const deck=shuffle(range(52));
   for(const i of seats)p.hands[i]=deck.splice(0,3)
  }
 }
 function points(cards){
  const rs=cards.map(c=>c%13);
  return rs.every(i=>i>=10)?10:rs.reduce((sum,i)=>sum+(i<9?i+1:0),0)%10
 }
 function shakeSound(){
  const sound=window.Sound;if(!sound||sound.muted)return;
  for(let n=0;n<24;n++)setTimeout(()=>sound.tone(130+Math.random()*150,.055,n%3?'triangle':'square',.035),n*82);
 }
 function finishFish(r){
  const p=r.p,totals=Object.fromEntries(r.seats.map(j=>[j,0]));
  p.rows=r.seats.filter(j=>j!==p.bank).map(j=>{
   const choice=p.picks[j],hits=p.dice.filter(k=>k===choice).length;
   const loser=hits?p.bank:j,amount=hits||1;
   totals[loser]+=amount;
   return {j,choice,hits,loser,amount}
  });
  p.drinks=r.seats.map(j=>({i:j,sips:totals[j]}));
  r.done=true;p.rev++;lastBank[r.id]=p.bank;
  return true
 }
 function step(r,i,m){
  const p=r.p;
  if(r.id==='maida'){
   if(!m||r.done||!r.seats.includes(i))return false;
   if(m.op==='bet'&&i!==p.bank&&!p.bets[i]&&Maida229.valid(m.k)){
    p.bets[i]={choice:m.k.choice,tier:m.k.tier};p.rev++;return true
   }
   const all=r.seats.every(j=>j===p.bank||p.bets[j]);
   if(m.op==='shake'&&i===p.bank&&!p.shaken){p.shaken=true;p.rev++;return true}
   if(m.op==='open'&&i===p.bank&&all&&p.shaken&&!p.opened&&Array.isArray(m.dice)&&m.dice.length===3&&m.dice.every(x=>Number.isInteger(Number(x))&&Number(x)>=1&&Number(x)<=6)){p.dice=m.dice.map(Number);p.opened=true;const sum=p.dice.reduce((a,b)=>a+b,0),triple=p.dice.every(x=>x===p.dice[0]),big=!triple&&sum>=11;
    const totals=Object.fromEntries(r.seats.map(j=>[j,{i:j,sips:0,halves:0}]));
    p.rows=r.seats.filter(j=>j!==p.bank).map(j=>{
     const b=p.bets[j],win=triple?b.choice==='triple':b.choice===(big?'big':'small');
     const drink=totals[win?p.bank:j];
     if(b.tier==='sip')drink.sips++;
     else drink.halves+=Maida229.halves[b.tier];
     return {j,win,tier:b.tier}
    });
    p.drinks=Object.values(totals);p.triple=triple;p.sum=sum;r.done=true;p.rev++;lastBank[r.id]=p.bank;return true}
   return false
  }
  const fish=r.id==='yuxiexie';
  if(!m||r.done||!r.seats.includes(i))return false;
  if(m.op==='pick'&&i!==p.bank&&!Object.hasOwn(p.picks,i)){
   if(fish&&(!Number.isInteger(m.k)||m.k<0||m.k>=faces.length))return false;
   p.picks[i]=fish?m.k:true;p.rev++;return true
  }
  if(fish){
   const all=r.seats.every(j=>j===p.bank||Object.hasOwn(p.picks,j));
   if(m.op==='shake'&&i===p.bank&&!p.shaken){p.shaken=true;p.rev++;return true}
   if(m.op==='open'&&i===p.bank&&all&&p.shaken&&!p.opened){p.opened=true;p.revealIndex=p.dice.length;return finishFish(r)}
   if(m.op==='revealDie'&&i===p.bank&&p.opened&&!r.done){p.revealIndex=p.dice.length;return finishFish(r)}
   return false
  }
  if(m.op!=='reveal'||i!==p.bank||!r.seats.every(j=>j===p.bank||Object.hasOwn(p.picks,j)))return false;
  const totals=Object.fromEntries(r.seats.map(j=>[j,0]));
  p.rows=r.seats.filter(j=>j!==p.bank).map(j=>{
   const diff=points(p.hands[j])-points(p.hands[p.bank]);
   const loser=diff>0?p.bank:diff<0?j:null,amount=diff?p.base:0;
   if(loser!==null)totals[loser]+=amount;
   return {j,choice:0,hits:0,loser,amount}
  });
  p.drinks=r.seats.map(j=>({i:j,sips:totals[j]}));
  r.done=true;p.rev++;lastBank[r.id]=p.bank;saved[r.id]=p.base;
  return true
 }
 const card=c=>'<span class="bankCard realBankCard107"><img class="realCard97" src="./cards/s'+Math.floor(c/13)+'r'+(c%13)+'.webp" alt="'+ranks[c%13]+'"></span>';
 const hand=(p,i)=>'<div class="bankCards">'+p.hands[i].map(card).join('')+'</div>';
 const level=a=>points(a)===10?'三公':points(a)+' 点';
 function die(i,visible,shown){
  if(!shown)return '<div class="dieReal105 dieBack105" aria-hidden="true"><span>?</span></div>';
  return '<div class="dieReal105 '+(visible?'revealed105':'covered105')+'" data-face="'+i+'"><img src="'+faceImage(i)+'" alt="'+faces[i]+'骰面"><b>'+faces[i]+'</b></div>'
 }
 const choice=(label,i)=>'<button class="opt fishChoice105" data-do="p97" data-v="pick:'+i+'"><img src="'+faceImage(i)+'" alt="'+label+'"><span>'+label+'</span></button>';
 function table(r){
  if(r.id==="yuxiexie")return FishTable227.render(r,{me,nm,faces,faceImage,choice,button,send});
  const p=r.p;
  if(r.id==='maida')return Maida229.render(r,{me,nm,button,send});
  const fish=r.id==='yuxiexie',locked=Object.hasOwn(p.picks,me),all=r.seats.every(i=>i===p.bank||Object.hasOwn(p.picks,i));
  const reveal=fish?'<div class="diceTable105 '+(p.shaken&&!p.opened?'shaking105 ':'')+(p.opened?'opened105':'')+'"><div class="diceCupReal105"><span>龙门骰盅</span><i></i></div><div class="bankDice105">'+p.dice.map((i,n)=>die(i,p.opened&&n<p.revealIndex,p.opened)).join('')+'</div><div class="diceHint105">'+(!p.shaken?'等待庄家摇盅':!p.opened?'庄家已摇盅，等待开盅':'三颗骰子已开盅并完成结算')+'</div></div>':'';
  const roster=r.seats.map(i=>'<div><b>'+nm(i)+'</b><span>'+(i===p.bank?'👑 庄家':Object.hasOwn(p.picks,i)?'已锁定':'等待选择')+'</span></div>').join('');
  const result=r.done?'<div class="box totals98 bankSettlement105"><strong>逐家结算</strong><div class="result">'+p.rows.map(x=>'<div><b>'+nm(x.j)+'</b><small>'+(fish?faceLabel(x.choice)+' · 中 '+x.hits+' 颗':level(p.hands[x.j]))+'</small><em>'+(x.amount?nm(x.loser)+' '+x.amount+' 口':'免杯')+'</em></div>').join('')+'</div><strong>本局累计</strong><div class="result">'+p.drinks.map(x=>'<div><b>'+nm(x.i)+'</b><em>'+x.sips+' 口</em></div>').join('')+'</div></div>':'';
  let controls='';
  if(!r.done){
   if(me===p.bank){
    controls=fish?(!all?help('等全部闲家选择图案'):!p.shaken?button('p97','摇盅','shake','go'):!p.opened?button('p97','开盅','open','go'):help('等待结算')):(all?button('p97','同时亮牌','reveal','go'):help('等全部闲家准备亮牌'));
   }else controls=locked?help('已选择 '+faceLabel(p.picks[me])):(fish?'<div class="bankChoices">'+faces.map((label,i)=>choice(label,i)).join('')+'</div>':button('p97','准备亮牌','pick:0','go'));
  }
  const cards=!fish?(r.done?r.seats:[me]).filter(i=>p.hands[i]).map(i=>'<div><b>'+nm(i)+' · '+level(p.hands[i])+'</b>'+hand(p,i)+'</div>').join(''):'';
  const next=r.seats[(r.seats.indexOf(p.bank)+1)%r.seats.length];
  return '<section class="felt97 bank105 '+(!fish&&!r.done&&p.rev===0?'deal97':'')+'"><div class="head97"><b>'+nm(p.bank)+' 坐庄</b><span>'+(r.done?'下一庄 '+nm(next):fish?'🎲 三颗骰':'♠ 三张牌')+'</span></div><div class="result">'+roster+'</div>'+reveal+cards+controls+'</section>'+result
 }
 function click(r,v){
  const [op,k,mm]=v.split(':');
  if(r.id==='maida'&&op==='bet')return send('poker',{op,k:{choice:k,tier:mm}},r);
  if(['pick','reveal','shake','revealDie'].includes(op))send('poker',{op,k:Number(k)},r); if(op==='open')send('poker',{op,dice:range(3).map(()=>one(range(6))+1)},r)
 }
 return {settings,start,step,table,click}
};

