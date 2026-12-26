// Deterministic settlement for the two banker games.
window.makeBank105=({me,nm,range,shuffle,one,send,button,help})=>{
 const faces=['🐟 鱼','🦐 虾','🦀 蟹','🐓 鸡','🎃 葫芦','💰 铜钱'];
 const ranks=['A','2','3','4','5','6','7','8','9','10','J','Q','K'];
 const lastBank={}, saved={};
 function settings(id,online){
  if(id==='yuxiexie')return help('六面骰 · 三颗一起开。中几颗庄家记几口，没中闲家记 1 口。按座位轮庄。');
  return help('三张 J、Q、K 组成三公，压过点数牌。其余牌相加取个位，A 算 1，10/J/Q/K 算 0。同牌型同点免杯。')+
   (online&&me===0?'<label>输家口数 <select id="sgBase">'+range(4).map(i=>'<option value="'+i+'" '+(i===(saved[id]??1)?'selected':'')+'>'+(i?i+' 口':'只记分')+'</option>').join('')+'</select></label>':'');
 }
 function start(r){
  const {id,seats}=r,previous=lastBank[id];
  const bank=previous==null?(seats.includes(0)?0:seats[0]):seats.find(i=>i>previous)??seats[0];
  const p=r.p={bank,rev:0,picks:{},hands:{},dice:[],base:Number(document.getElementById('sgBase')?.value??saved[id]??1)};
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
 function step(r,i,m){
  const p=r.p,fish=r.id==='yuxiexie';
  if(!m||r.done||!r.seats.includes(i))return false;
  if(m.op==='pick'&&i!==p.bank&&!Object.hasOwn(p.picks,i)){
   if(fish&&(!Number.isInteger(m.k)||m.k<0||m.k>=faces.length))return false;
   p.picks[i]=fish?m.k:true;p.rev++;return true
  }
  if(m.op!=='reveal'||i!==p.bank||!r.seats.every(j=>j===p.bank||Object.hasOwn(p.picks,j)))return false;
  const totals=Object.fromEntries(r.seats.map(j=>[j,0]));
  p.rows=r.seats.filter(j=>j!==p.bank).map(j=>{
   let loser,amount,choice=p.picks[j];
   const hits=fish?p.dice.filter(k=>k===choice).length:0;
   if(fish){loser=hits?p.bank:j;amount=hits||1}
   else{
    const diff=points(p.hands[j])-points(p.hands[p.bank]);
    loser=diff>0?p.bank:diff<0?j:null;amount=diff?p.base:0
   }
   if(loser!==null)totals[loser]+=amount;
   return {j,choice,hits,loser,amount}
  });
  p.drinks=r.seats.map(j=>({i:j,sips:totals[j]}));
  r.done=true;p.rev++;lastBank[r.id]=p.bank;saved[r.id]=p.base;
  return true
 }
 const card=c=>'<span class="bankCard">'+ranks[c%13]+'<small>'+'♠♥♦♣'[Math.floor(c/13)]+'</small></span>';
 const hand=(p,i)=>'<div class="bankCards">'+p.hands[i].map(card).join('')+'</div>';
 const level=a=>points(a)===10?'三公':points(a)+' 点';
 function table(r){
  const p=r.p,fish=r.id==='yuxiexie',locked=Object.hasOwn(p.picks,me),all=r.seats.every(i=>i===p.bank||Object.hasOwn(p.picks,i));
  const reveal=fish?'<div class="diceTable105 '+(r.done?'opened105':'')+'"><div class="diceCup105">🎲</div><div class="bankDice">'+(r.done?p.dice.map((i,n)=>'<span style="--dice-delay:'+n*180+'ms">'+faces[i]+'</span>').join(''):'<span>摇盅中…</span>')+'</div></div>':'';
  const roster=r.seats.map(i=>'<div><b>'+nm(i)+'</b><span>'+(i===p.bank?'👑 庄家':Object.hasOwn(p.picks,i)?'已锁定':'等待选择')+'</span></div>').join('');
  const result=r.done?'<div class="box totals98 bankSettlement105"><strong>逐家结算</strong><div class="result">'+p.rows.map(x=>'<div><b>'+nm(x.j)+'</b><small>'+(fish?faces[x.choice]+' · 中 '+x.hits+' 颗':level(p.hands[x.j]))+'</small><em>'+(x.amount?nm(x.loser)+' '+x.amount+' 口':'免杯')+'</em></div>').join('')+'</div><strong>本局累计</strong><div class="result">'+p.drinks.map(x=>'<div><b>'+nm(x.i)+'</b><em>'+x.sips+' 口</em></div>').join('')+'</div></div>':'';
  const controls=r.done?'':me===p.bank?(all?button('p97',fish?'开盅':'同时亮牌','reveal','go'):help('等全部闲家锁定')):locked?help(fish?'已选 '+faces[p.picks[me]]:'已准备'):(fish?'<div class="bankChoices">'+faces.map((label,i)=>button('p97',label,'pick:'+i)).join('')+'</div>':button('p97','准备亮牌','pick:0','go'));
  const cards=!fish?(r.done?r.seats:[me]).filter(i=>p.hands[i]).map(i=>'<div><b>'+nm(i)+' · '+level(p.hands[i])+'</b>'+hand(p,i)+'</div>').join(''):'';
  const next=r.seats[(r.seats.indexOf(p.bank)+1)%r.seats.length];
  return '<section class="felt97 bank105"><div class="head97"><b>'+nm(p.bank)+' 坐庄</b><span>'+(r.done?'下一庄 '+nm(next):fish?'🎲 三颗骰':'♠ 三张牌')+'</span></div><div class="result">'+roster+'</div>'+reveal+cards+controls+'</section>'+result
 }
 function click(r,v){
  const [op,k]=v.split(':');
  if(['pick','reveal'].includes(op))send('poker',{op,k:Number(k)},r)
 }
 return {settings,start,step,table,click}
};

