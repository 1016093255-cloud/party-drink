// One deterministic table per round. Only the initial deal uses random numbers.
// Casual play: card faces are hidden in the UI, not from an inspecting client.
window.makePoker97=({me,safe,nm,esc,range,one,shuffle,send,button,help,present,render})=>{
 const suits='♠♥♦♣',ranks='A 2 3 4 5 6 7 8 9 10 J Q K'.split(' ');
 const suit=c=>Math.floor(c/13),rank=c=>c%13,high=c=>rank(c)||13;
 const face=c=>c>=52?(c===53?'大王':'小王'):suits[suit(c)]+ranks[rank(c)],label=a=>a.map(face).join(' ');
 const sum21=a=>{
   let sum=a.reduce((n,c)=>n+Math.min(10,rank(c)+1),0);
   return sum<=11&&a.some(c=>!rank(c))?sum+10:sum
 };
 let holdemTable;
 const holdem=()=>holdemTable??=window.makeHoldem110({me,nm,range,shuffle,send,button,help});
 let bankTable;
 const isBank=id=>id==='yuxiexie'||id==='sangong'||id==='maida';
 const bank=()=>bankTable??=window.makeBank105({me,nm,range,shuffle,one,send,button,help});
 let longmenTable;
 const longmen=()=>longmenTable??=window.makeLongmen104({me,nm,shuffle,range,send,button,help,render});
 let fishTable;
 const fish=()=>fishTable??=window.makeFish98({me,safe,nm,esc,range,shuffle,send,button,help,present,render,card});
 function golden(a){
   let h=a.map(high).sort((a,b)=>b-a),[x,y,z]=h;
   let flush=a.every(c=>suit(c)===suit(a[0])),straight=x===y+1&&y===z+1||x===13&&y===2&&z===1;
   let kind=x===z?5:straight&&flush?4:flush?3:straight?2:x===y||y===z?1:0;
   let tie=kind===1?[y,x===y?z:x]:straight?[x===13&&z===1?2:x]:h;
   return {name:['散牌','对子','顺子','同花','同花顺','豹子'][kind],score:range(3).reduce((s,i)=>s*16+(tie[i]||0),kind)}
 }
 // Rule values are part of the deal. Every client settles from the same snapshot.
 const saved=new Map();
 const field=(key,title,initial,labels)=>({key,title,initial,labels});
 const mult=(key,title)=>field(key,title,1,['免杯',...range(10).map(i=>i+1+' 倍')]);
 const base=field('base','每份底数',1,['只记分','1 口','2 口','3 口']);
 const cards=field('count','起手张数',5,range(6).map(i=>i+' 张'));
 const specs={
   cardbomb:[field('bomb','炸弹点数',0,['每局随机',...ranks]),field('shown','点数公开',1,['踩中再揭晓','开局公布']),mult('hit','踩中炸弹'),mult('first','首张踩中')],
   twentyone:[field('stand','庄家停牌点数',17,range(20).map(i=>i+' 点')),field('tie','与庄家同点',0,['平局','庄家赢','玩家赢']),mult('loss','普通输牌'),mult('bust','爆点')],
   golden:[field('limit','行动上限',3,range(6).map(i=>'人数 × '+i+' 次')),field('tie','比牌同点同型',0,['发起者输','被挑战者输']),mult('fold','主动弃牌'),mult('duel','比牌出局'),mult('loss','摊牌落败')],
   bluff:[cards,field('max','最多盖几张',4,range(5).map(i=>i+' 张')),field('who','结算对象',0,['剩牌最多者','除赢家外所有人','曾收牌者（赢家除外）']),mult('loss','普通落败'),mult('caught','吹牛被抓'),mult('wrong','质疑失败')],
   indian:[field('swap','允许盲换',1,['不能换牌','可换一次']),field('ace','A 的大小',1,['A 最小','A 最大']),field('who','结算对象',0,['最低点','非最高点']),mult('loss','保留后输'),mult('changed','换牌后输')],
   chain:[field('first','首发花色',0,['黑桃 ♠','红桃 ♥','方块 ♦','梅花 ♣']),field('center','接龙起点',6,ranks),field('who','结算对象',0,['剩牌最多者','除赢家外所有人']),mult('loss','普通剩牌'),mult('most','剩牌最多')],
   pyramid:[field('count','起手张数',3,range(4).map(i=>i+' 张')),field('weight','计分方式',0,['按层数加分','每次只加 1 分']),field('who','结算对象',0,['最高分者','所有命中者']),mult('loss','普通命中'),mult('peak','命中塔尖')]
 };
 const limits={stand:15,limit:1,max:1,count:1};
 function fields(id){
   return [base,...specs[id]].map(f=>({...f,min:f.key==='count'&&id==='bluff'?3:limits[f.key]||0}))
 }
 function config(id,source=saved.get(id)){
   return Object.fromEntries(fields(id).map(({key,initial,labels,min})=>{
     const x=source?.[key];return [key,Number.isInteger(x)&&x>=min&&x<labels.length?x:initial]
   }))
 }
 function summary(id,o){
   return '<details class="frules"><summary>本局桌规 · '+(o.base?'每份 '+o.base+' 口':'只记分')+'</summary>'+
    fields(id).map(f=>'<div>'+f.title+'<b>'+f.labels[o[f.key]]+'</b></div>').join('')+help(notes(id))+'</details>'
 }
 function notes(id){
   return ({cardbomb:'第一张命中只用首张倍数。',twentyone:'玩家爆点直接输。庄家爆点时未爆的玩家都赢。',golden:'按实际出局方式结算，跟分不增加口数。',bluff:'按最终名次筛选，再按收牌原因取最高特殊倍数，重复不累计。并列最多一起算。',indian:'并列最低一起算，全员同点免杯。',chain:'剩牌最多含并列，其他非赢家用普通倍数。',pyramid:'最高分并列一起算，零分免杯。命中塔尖用塔尖倍数。'})[id]
 }
 function settings(id,online){
   const o=config(id);
   if(!online||me!==0)return summary(id,o)+help('房主可在联机开局前修改，以开局后显示的桌规为准。');
   return '<div class="fsettings"><strong>👑 房主桌规</strong>'+fields(id).map(f=>
    '<label>'+f.title+'<select data-rule99="'+f.key+'" data-game99="'+id+'">'+f.labels.map((v,k)=>k<f.min?'':'<option value="'+k+'" '+(o[f.key]===k?'selected':'')+'>'+v+'</option>').join('')+'</select></label>').join('')+
    help(notes(id)+' 每人按底数 × 对应倍数计算，可换水或跳过。')+'</div>'
 }
 function dealRules(id){
   const o=config(id);
   if(me===0)for(const el of document.querySelectorAll('[data-game99="'+id+'"]'))o[el.dataset.rule99]=Number(el.value);
   return config(id,o)
 }
 function remember(r){if(r.id==='longmen')return longmen().remember(r);if(specs[r.id]&&r.p?.opts)saved.set(r.id,config(r.id,r.p.opts))}
 const indianValue=(p,i)=>p.opts.ace?high(p.hands[i][0]):rank(p.hands[i][0]);
 function houseResult(p,i){
   const v=sum21(p.hands[i]),d=sum21(p.house);
   return v>21?'爆点输':d>21||v>d?'赢':v<d?'输':['平','输','赢'][p.opts.tie]
 }
 function settleDrinks(r){
   const {p,id,seats}=r,o=p.opts;
   const values=seats.map(j=>id==='indian'?indianValue(p,j):id==='pyramid'?p.points[j]:p.hands[j].length);
   const hi=Math.max(...values),lo=Math.min(...values);
   return seats.map((i,index)=>{
     let why='免杯',factor=0;
     const set=(msg,x=0)=>{why=msg;factor=x};
     const v=values[index];
     if(id==='cardbomb'){
       if(i===r.turn)set(p.rev===0?'首张踩中':'踩中炸弹',p.rev===0?o.first:o.hit);
       else set('未踩中')
     }else if(id==='twentyone'){
       const result=houseResult(p,i);
       set(sum21(p.hands[i])+' 点 · '+result,result==='爆点输'?o.bust:result==='输'?o.loss:0)
     }else if(id==='golden'){
       if(p.winners.includes(i))set('获胜');
       else if(p.folds.includes(i))set('主动弃牌',o.fold);
       else if(p.fold.includes(i))set('比牌出局',o.duel);
       else set('摊牌落败',o.loss)
     }else if(id==='indian'){
       const lost=o.who?v<hi:v===lo&&lo!==hi;
       if(lost)set(p.vault[i]==='swap'?'换牌后输':'保留后输',p.vault[i]==='swap'?o.changed:o.loss);
       else set(hi===lo?'全桌平局':v===hi?'最高点':'未在结算范围')
     }else if(id==='pyramid'){
       if(v&&(o.who||v===hi))set(v+' 分'+(p.peak.includes(i)?' · 塔尖':''),p.peak.includes(i)?o.peak:o.loss);
       else set(v+' 分')
     }else if(!v)set('最先出完');
     else if(id==='chain')set('剩 '+v+' 张'+(v===hi?' · 最多':''),v===hi?o.most:o.who?o.loss:0);
     else{
       const reasons=p.faults[i]||[];
       if(!o.who&&v!==hi||o.who===2&&!reasons.length)set('剩 '+v+' 张');
       else if(reasons.length)set(reasons.map(k=>k==='caught'?'吹牛被抓':'质疑失败').join('、'),Math.max(...reasons.map(k=>o[k])));
       else set('剩 '+v+' 张',o.loss)
     }
     return {i,why,factor,sips:o.base*factor}
   })
 }
 function ledger(r){
   const {drinks,opts}=r.p;
   const ordered=drinks.slice().sort((a,b)=>b.sips-a.sips);
   return '<div class="box totals98 ledger99"><strong>🥂 '+(!opts.base?'本局只记分':ordered[0].sips?'本轮谁喝 · 口数':'本轮全员免杯')+'</strong><div class="result">'+ordered.map(({i,why,factor,sips})=>
    '<div><b>'+nm(i)+'</b><small>'+esc(why)+(factor&&opts.base?' · '+opts.base+'×'+factor:'')+'</small><em>'+(sips?sips+' 口':'免杯')+'</em></div>').join('')+'</div>'+help('自愿参与，可以换水或跳过。')+'</div>'
 }


 const ring=(r,i,filter)=>{let a=r.seats,k=a.indexOf(i);return range(a.length).map(j=>a[(j+k+1)%a.length]).find(filter)};
 const playables=(p,i)=>p.hands[i].filter(c=>{
   const line=p.lines[suit(c)],k=rank(c);
   return !line?k===p.opts.center:k===line[0]-1||k===line[1]+1
 });
 const sim=id=>id==='indian';
 function start(r){
   let {seats,id}=r;if(id==='shuiyu')return fish().start(r);if(id==='longmen')return longmen().start(r);if(isBank(id))return bank().start(r);if(id==='holdem')return holdem().start(r);
   let deck=shuffle(range(id==='twentyone'?104:52).map(c=>c%52));
   const opts=dealRules(id);
   const p=r.p={opts,folds:[],faults:{},peak:[],deck,rev:0,hands:{},vault:{},fold:[],points:{},open:[],line:[],lines:[null,null,null,null],bank:Number.isInteger(r.dealer)?r.dealer:r.turn,pile:[],target:0,active:seats.slice(),status:'',steps:0};
   const count={twentyone:2,golden:3,bluff:opts.count,indian:1,pyramid:opts.count}[id]||0;
   for(let i of seats){p.hands[i]=deck.splice(0,count);p.points[i]=id==='golden'?1:0}
   if(id==='chain'){
     for(let k=0;deck.length;k++)p.hands[seats[k%seats.length]].push(deck.pop());
     seats.forEach(i=>p.hands[i].sort((a,b)=>a-b));
     p.first=opts.first*13+opts.center;r.turn=seats.find(i=>p.hands[i].includes(p.first));p.status='持有 '+face(p.first)+' 的玩家先出该牌'
   }
   if(id==='cardbomb')p.bomb=opts.bomb?opts.bomb-1:one(range(13));
   if(id==='twentyone')p.house=deck.splice(0,2);
   if(id==='pyramid')p.rows=deck.splice(0,15);
 }
 function step(r,i,m){
   let p=r.p,{id,seats}=r;
   if(!p||r.done||!m||!seats.includes(i))return false;
   if(id==='holdem')return holdem().step(r,i,m);
   if(isBank(id))return bank().step(r,i,m);
   if(id==='longmen')return longmen().step(r,i,m);
   if(id==='shuiyu')return fish().move(r,i,m);
   let {op,k}=m;
   if(sim(id)?p.vault[i]!=null:i!==r.turn||m.rev!==p.rev)return false;
   let h=p.hands[i],next=()=>r.turn=ring(r,i,j=>p.active.includes(j));
   const end=(title,lines=[])=>{r.done=true;r.out=[title,...lines].join('\n');p.title=title;p.drinks=settleDrinks(r)};
   const ordered=(players,value)=>players.slice().sort((a,b)=>value(b)-value(a));
   const top=(a,f)=>a.filter(i=>f(i)===Math.max(...a.map(f))).map(safe).join('、');
   if(id==='indian'){
     if(!['keep','swap'].includes(op)||op==='swap'&&!p.opts.swap)return false;
     p.vault[i]=op;
     if(seats.every(j=>p.vault[j]!=null)){
       // Fixed seat order keeps simultaneous choices independent of arrival order.
       for(let j of seats)if(p.vault[j]==='swap')p.hands[j]=[p.deck.pop()];
       let value=j=>indianValue(p,j);
       end('🏆 '+top(seats,value),ordered(seats,value).map(j=>safe(j)+'　'+label(p.hands[j])+(p.vault[j]==='swap'?' · 换牌':' · 保留')))
     }
   }else if(id==='cardbomb'){
     if(op!=='draw'||!p.deck.length)return false;
     let c=p.deck.pop();p.open=[c];p.status=safe(i)+' 翻出 '+face(c);if(rank(c)===p.bomb)end('💥 '+safe(i)+' 翻到了炸弹牌',[p.status]);else next()
   }else if(id==='twentyone'){
     if(!['hit','stand'].includes(op)||op==='hit'&&sum21(h)>=21)return false;
     if(op==='hit')h.push(p.deck.pop());
     let v=sum21(h);p.status=safe(i)+(v>21?' 爆点':op==='stand'?' 停牌':' 要了一张牌');
     if(op==='stand'||v>=21){
       p.active=p.active.filter(j=>j!==i);
       if(p.active.length)next();
       else{
         while(sum21(p.house)<p.opts.stand)p.house.push(p.deck.pop());
         let d=sum21(p.house);
         end('庄家 '+d+' 点'+(d>21?' · 爆点':''),seats.map(j=>{
           let s=sum21(p.hands[j]);
           return safe(j)+'　'+s+' 点　'+houseResult(p,j)
         }))
       }
     }
   }else if(id==='golden'){
     if(!['call','fold','duel'].includes(op))return false;
     let loser=null;
     if(op==='duel'){
       if(!p.active.includes(k)||i===k)return false;
       const diff=golden(h).score-golden(p.hands[k]).score;loser=diff>0||diff===0&&p.opts.tie?k:i;
       p.status=safe(i)+' 与 '+safe(k)+' 比牌，'+safe(loser)+' 出局'
     }else{
       if(op==='fold'){loser=i;p.folds.push(i)}
       p.status=safe(i)+(loser===null?' 跟 1 分':' 弃牌')
     }
     if(op!=='fold')p.points[i]++;
     if(loser!==null){p.active=p.active.filter(j=>j!==loser);p.fold.push(loser)}
     if(p.active.length===1||p.rev+1>=p.opts.limit*seats.length){
       const value=j=>golden(p.hands[j]).score;
       let wins=p.active.filter(j=>value(j)===Math.max(...p.active.map(value)));
       p.winners=wins;let pool=seats.reduce((n,j)=>n+p.points[j],0);
       end('🏆 '+wins.map(safe).join('、')+' · '+pool+' 分'+(wins.length>1?'平分':''),seats.map(j=>{
         let net=(wins.includes(j)?pool/wins.length:0)-p.points[j];
         return safe(j)+'　'+(p.fold.includes(j)?'出局':golden(p.hands[j]).name)+'　'+(net>0?'+':'')+Number(net.toFixed(2))+' 分'
       }))
     }else next()
   }else if(id==='bluff'){
     if(op==='lay'&&!p.last){
       if(!Array.isArray(k)||!k.length||k.length>p.opts.max||new Set(k).size!==k.length||!k.every(c=>h.includes(c)))return false;
       p.last={by:i,cards:k};p.pile.push(...k);p.hands[i]=h.filter(c=>!k.includes(c));
       p.status=safe(i)+' 声称出了 '+k.length+' 张 '+ranks[p.target];p.open=[];next()
     }else if(p.last&&['trust','doubt'].includes(op)){
       const {by,cards}=p.last;
       let lie=cards.some(c=>rank(c)!==p.target);
       if(op==='doubt'){
         let loser=lie?by:i;
         const fault=lie?'caught':'wrong',faults=p.faults[loser]??=[];
         if(!faults.includes(fault))faults.push(fault);
         p.hands[loser].push(...p.pile);
         p.status=(lie?'抓到吹牛':'质疑失败')+'，'+safe(loser)+' 收走 '+p.pile.length+' 张';
         p.open=cards;p.pile=[];if(!lie)r.turn=by
       }else p.status=safe(i)+' 选择相信';
       p.last=null;p.target=(p.target+1)%13;
       if(!p.hands[by].length)end('🏆 '+safe(by)+' 最先出完',[p.status]);
     }else return false
   }else if(id==='chain'){
     if(op!=='place'||!playables(p,i).includes(k)||!p.rev&&k!==p.first)return false;
     const l=p.lines[suit(k)],v=rank(k);
     p.lines[suit(k)]=l?[Math.min(l[0],v),Math.max(l[1],v)]:[v,v];
     p.hands[i]=h.filter(c=>c!==k);p.open=[k];p.status=safe(i)+' 接上 '+face(k);
     if(!p.hands[i].length)end('🏆 '+safe(i)+' 最先接完',seats.map(j=>safe(j)+' · 剩 '+p.hands[j].length+' 张'));
     else r.turn=ring(r,i,j=>playables(p,j).length>0)
   }else if(id==='pyramid'){
     if(op!=='draw'||p.rev>=15)return false;
     const c=p.rows[p.rev],weight=p.opts.weight?1:[1,2,3,4,5][[5,9,12,14,15].findIndex(t=>p.rev<t)];
     let hit=seats.filter(j=>p.hands[j].some(x=>rank(x)===rank(c)));
     hit.forEach(j=>p.points[j]+=weight);
     p.status=face(c)+' · '+(hit.length?hit.map(safe).join('、')+' 各记 '+weight+' 点':'无人命中');
     if(p.rev===14){
       p.peak=hit;const value=j=>p.points[j];
       end('最高分 · '+top(seats,value),ordered(seats,value).map(j=>safe(j)+' · '+value(j)+' 点'));
       if(!seats.some(value)){p.title='本轮无人命中';r.out=p.title}
     }else next()
   }else return false;
   p.rev++;return true
 }

 let roundKey='',chosen=[],uncovered=false,lastRev=-1;
 function card(c,index=0){
  const back=c==null;
  const joker=!back&&c>=52;
  const red=!back&&(joker?c===53:suit(c)===1||suit(c)===2);
  const src=joker?'./cards/'+(c===53?'joker-red':'joker-black')+'.webp':'./cards/s'+suit(c)+'r'+rank(c)+'.webp';
  return '<span class="pc97 '+(back?'back97':red?'red97':'')+'" style="--delay:'+Math.min(index,8)*55+'ms" aria-label="'+(back?'暗牌':face(c))+'">'+(back?'♠':'<img class="realCard97" src="'+src+'" alt="'+face(c)+'">')+'</span>'
 }
 const row=a=>'<div class="row97">'+a.map(card).join('')+'</div>';
 function table(r){
   if(r.id==='holdem')return holdem().table(r);
   if(isBank(r.id))return bank().table(r);
   if(r.id==='longmen')return longmen().table(r);
   if(r.id==='shuiyu')return fish().table(r);
   const {p,id,seats,done}=r,own=p.hands[me]||[],mine=r.turn===me,parallel=sim(id);
   if(roundKey!==r.uid){roundKey=r.uid;chosen=[];uncovered=false;lastRev=-1}
   const fresh=lastRev!==p.rev;
   lastRev=p.rev;
   const btn=(op,title,k='',cls='opt')=>button('p97',title,op+':'+k,cls);
   const play=(op,title,k)=>btn(op,title,k,'go');
   const canSee=j=>done||id==='indian'&&j!==me;
   const status=j=>parallel?(p.vault[j]!=null?'已选':'选择中'):id==='pyramid'?p.points[j]+' 点':
     id==='golden'?(p.active.includes(j)?p.points[j]+' 分':'出局'):id==='twentyone'&&!p.active.includes(j)?'停牌':p.hands[j].length?p.hands[j].length+' 张':'';
   const seat=j=>'<div class="seat97 '+(!done&&!parallel&&j===r.turn?'active97':'')+'"><b>'+nm(j)+(j===me?' · 我':'')+'</b><small>'+status(j)+'</small>'+
    (id==='indian'?card(canSee(j)?p.hands[j][0]:null):'')+'</div>';
   let center='',action='',hint=done?'结算完成':parallel?'各自选择 · '+Object.keys(p.vault).length+'/'+seats.length:mine?'到你了':'轮到 '+safe(r.turn);
   if(id==='cardbomb'||id==='bluff'||id==='chain')center=row(p.open.length?p.open:[null]);
   if(id==='twentyone'){
     center='庄家'+row(done?p.house:[p.house[0],null]);
     if(mine)action='<div class="line">'+(sum21(own)<21?play('hit','要牌'):'')+play('stand','停牌')+'</div>'
   }
   if(id==='cardbomb'){
     center='炸弹点数 · '+(done||p.opts.shown?ranks[p.bomb]:'？')+center+'剩余 '+p.deck.length+' 张';
     if(mine)action=play('draw','翻一张')
   }
   if(id==='golden'){
     center='桌面 '+seats.reduce((n,j)=>n+p.points[j],0)+' 分 · '+Math.max(0,p.opts.limit*seats.length-p.rev)+' 步后摊牌';
     if(!done&&p.active.includes(me))action=btn('look',uncovered?'收起手牌':'查看手牌');
     if(mine)action+='<div class="line">'+play('call','跟 1 分')+btn('fold','弃牌')+'</div>'+help('选择一人比牌 · 1 分')+'<div class="line">'+p.active.filter(j=>j!==me).map(j=>btn('duel',safe(j),j)).join('')+'</div>'
   }
   if(id==='indian'){
     center='你的牌 · '+(done?face(own[0]):'？');
     if(p.vault[me]==null)action='<div class="line">'+play('keep',p.opts.swap?'保留':'确认亮牌')+(p.opts.swap?play('swap','盲换一张'):'')+'</div>'
   }
   if(id==='bluff'){
     center='报 '+ranks[p.target]+' · 桌上 '+p.pile.length+' 张'+center;
     if(mine)action=p.last?'<div class="line">'+play('trust','相信')+play('doubt','质疑')+'</div>':
       help('最多选 '+p.opts.max+' 张，可说谎')+play('lay','盖下 '+chosen.length+' 张，报 '+ranks[p.target])
   }
   if(id==='chain'){
     center='<div class="line">'+p.lines.map((l,j)=>'<span>'+suits[j]+' '+(l?ranks[l[0]]+' – '+ranks[l[1]]:'等 '+ranks[p.opts.center])+'</span>').join('')+'</div>'+center;
     if(mine)action=help('点亮起的牌接龙，没有可出牌会自动跳过')
   }
   if(id==='pyramid'){
     center='<div class="pyr97">'+[14,12,9,5,0].map((start,j)=>'<div class="row97">'+p.rows.slice(start,start+j+1).map((c,k)=>card(start+k<p.rev?c:null).replace('pc97 ',start+k===p.rev-1?'pc97 new97 ':'pc97 ')).join('')+'</div>').join('')+'</div>';
     if(mine)action=play('draw','翻开第 '+(p.rev+1)+' 张')
   }
   let hand='';
   if(!done&&own.length&&id!=='indian'){
     const hidden=id==='golden'&&!uncovered;
     const use=mine&&(id==='chain'||id==='bluff'&&!p.last);
     let legal=id==='chain'?(p.rev?playables(p,me):[p.first]):own;
     hand='<div class="hand97"><strong>我的手牌'+(id==='twentyone'?' · '+sum21(own)+' 点':id==='golden'&&uncovered?' · '+golden(own).name:'')+'</strong><div class="row97">'+own.map((c,k)=>{
       if(!use)return card(hidden?null:c,k);
       return '<button class="choose97 '+(chosen.includes(c)?'selected97':'')+'" data-do="p97" data-v="'+(id==='chain'?'place':'pick')+':'+c+'" '+(legal.includes(c)?'':'disabled')+'>'+card(c,k)+'</button>'
     }).join('')+'</div></div>'
   }
   if(parallel&&p.vault[me]!=null&&!done)action=help('已确认，等待其他人选择。');
   if(!action&&!done)action=help(hint+'，请稍候');
   if(done&&!['indian','chain','bluff','cardbomb'].includes(id))action=seats.map(j=>'<div class="show97">'+nm(j)+' '+row(p.hands[j])+'</div>').join('');
   else if(done)action='';
   let pinned=!done&&(mine&&['cardbomb','pyramid','twentyone'].includes(id)||id==='indian'&&p.vault[me]==null);
   return (done?ledger(r):'')+summary(id,p.opts)+'<section class="felt97 '+(fresh?'update97 ':'')+(fresh&&!p.rev?'deal97':'')+'"><div class="head97"><span>♠ 龙门牌桌</span><b>'+esc(hint)+'</b></div><div class="seats97">'+seats.map(seat).join('')+'</div><div class="center97">'+center+'</div>'+
    (p.status?'<div class="log97">'+esc(p.status)+'</div>':'')+hand+'</section>'+
    (done?'<div class="box"><strong>本轮结果</strong><div class="result">'+esc(r.out)+'</div>'+action+'</div>':pinned?'<div class="actionSpace"></div><div class="actionDock pokerDock97">'+action+'</div>':'<div class="action97">'+action+'</div>')
 }
 function click(r,v){
   if(r?.id==='holdem'&&r.p&&!r.done)return holdem().click(r,v);
   if(isBank(r?.id)&&r.p&&!r.done)return bank().click(r,v);
   if(!r?.p||r.done)return;
   if(r.id==='longmen')return longmen().click(r,v);
   if(r.id==='shuiyu')return fish().click(r,v);
   let [op,key]=v.split(':'),k=Number(key);
   if(op==='look'){uncovered=!uncovered;return render()}
   if(op==='pick'){
     if(chosen.includes(k))chosen=chosen.filter(c=>c!==k);
     else if(chosen.length<r.p.opts.max)chosen.push(k);
     else return showToast('最多选 '+r.p.opts.max+' 张');
     return render()
   }
   if(op==='lay'){
     if(!chosen.length)return showToast('请先点选手牌');
     k=chosen.slice();chosen=[]
   }
   if(op==='skip'&&present(k))return showToast('玩家已经回来');
   if(op==='skip')return send('pSkip',{seat:k,rev:r.p.rev},r);
   send('poker',{op,k,rev:r.p.rev},r)
 }
 function away(r){
   if(r.id==='holdem')return help('等待暂离玩家返回');
   if(isBank(r.id))return help('等待暂离玩家返回');
   if(r.id==='longmen')return help('等待暂离玩家返回');
   if(r.id==='shuiyu')return fish().away(r);
   const who=sim(r.id)?r.seats.find(i=>!present(i)&&r.p.vault[i]==null):!present(r.turn)?r.turn:null;
   return who==null?'':button('p97','代跳过 · '+safe(who),'skip:'+who)
 }
 function skip(r,m){
   if(r.id==='holdem')return false;
   if(isBank(r.id))return false;
   if(r.id==='longmen')return false;
   if(r.id==='shuiyu')return fish().skip(r,m);
   const {id,p,seats}=r,i=m.seat;
   if(!seats.includes(i)||p.rev!==m.rev||!sim(id)&&r.turn!==i)return false;
   let op={indian:'keep',twentyone:'stand',golden:'fold',cardbomb:'draw',pyramid:'draw',bluff:p.last?'trust':'lay',chain:'place'}[id];
   let k=id==='chain'?p.rev?playables(p,i)[0]:p.first:id==='bluff'?[p.hands[i][0]]:1;
   return step(r,i,{rev:m.rev,op,k})
 }
 const conceal=()=>{if(uncovered){uncovered=false;return true}};
 return {holdem,isBank,bank,longmen,settings,remember,start,table,click,step,skip,away,conceal,fish}
};


