// One deterministic table per round. Only the initial deal uses random numbers.
// Casual play: card faces are hidden in the UI, not from an inspecting client.
window.makePoker97=({me,safe,nm,esc,range,one,shuffle,send,button,help,present,render})=>{
 const suits='♠♥♦♣',ranks='A 2 3 4 5 6 7 8 9 10 J Q K'.split(' ');
 const suit=c=>Math.floor(c/13),rank=c=>c%13,high=c=>rank(c)||13;
 const face=c=>suits[suit(c)]+ranks[rank(c)],label=a=>a.map(face).join(' ');
 const sum21=a=>{
   let sum=a.reduce((n,c)=>n+Math.min(10,rank(c)+1),0);
   return sum<=11&&a.some(c=>!rank(c))?sum+10:sum
 };
 const fishScore=([a,b])=>rank(a)===rank(b)?10+rank(a):(Math.min(10,rank(a)+1)+Math.min(10,rank(b)+1))%10;
 function fish(h,k){
   let a=[[h[0],h[k]],h.filter((_,i)=>i!==0&&i!==k)].sort((a,b)=>fishScore(b)-fishScore(a));
   let [x,y]=a.map(fishScore);
   return {a,x,y,kind:y<10?0:x===y?2:1}
 }
 function fishName(f){
   const v=x=>x>=10?'对'+ranks[x-10]:x+' 点';
   return ['','水鱼 · ','四条 · '][f.kind]+v(f.x)+' / '+v(f.y)
 }
 function fishCompare(a,b){
   if(a.kind!==b.kind)return Math.sign(a.kind-b.kind);
   let x=Math.sign(a.x-b.x),y=Math.sign(a.y-b.y);
   return Math.sign(x+y)
 }
 function golden(a){
   let h=a.map(high).sort((a,b)=>b-a),[x,y,z]=h;
   let flush=a.every(c=>suit(c)===suit(a[0])),straight=x===y+1&&y===z+1||x===13&&y===2&&z===1;
   let kind=x===z?5:straight&&flush?4:flush?3:straight?2:x===y||y===z?1:0;
   let tie=kind===1?[y,x===y?z:x]:straight?[x===13&&z===1?2:x]:h;
   return {name:['散牌','对子','顺子','同花','同花顺','豹子'][kind],score:range(3).reduce((s,i)=>s*16+(tie[i]||0),kind)}
 }
 const ring=(r,i,filter)=>{let a=r.seats,k=a.indexOf(i);return range(a.length).map(j=>a[(j+k+1)%a.length]).find(filter)};
 const playables=(p,i)=>p.hands[i].filter(c=>{
   const line=p.lines[suit(c)],k=rank(c);
   return !line?k===6:k===line[0]-1||k===line[1]+1
 });
 const sim=id=>id==='shuiyu'||id==='indian';
 function start(r){
   let {seats,id}=r;
   let deck=shuffle(range(id==='twentyone'?104:52).map(c=>c%52));
   const p=r.p={deck,rev:0,hands:{},vault:{},fold:[],points:{},open:[],line:[],lines:[null,null,null,null],bank:r.turn,pile:[],target:0,active:seats.slice(),status:'',steps:0};
   const count={shuiyu:4,twentyone:2,golden:3,bluff:5,indian:1,pyramid:3}[id]||0;
   for(let i of seats){p.hands[i]=deck.splice(0,count);p.points[i]=id==='golden'?1:0}
   if(id==='chain'){
     for(let k=0;deck.length;k++)p.hands[seats[k%seats.length]].push(deck.pop());
     seats.forEach(i=>p.hands[i].sort((a,b)=>a-b));
     r.turn=seats.find(i=>p.hands[i].includes(6));p.status='持有 ♠7 的玩家先出 ♠7'
   }
   if(id==='cardbomb')p.bomb=one(range(13));
   if(id==='twentyone')p.house=deck.splice(0,2);
   if(id==='pyramid')p.rows=deck.splice(0,15);
 }
 function step(r,i,m){
   let p=r.p,{id,seats}=r;
   if(!p||r.done||!m||!seats.includes(i))return false;
   let {op,k}=m;
   if(sim(id)?p.vault[i]!=null:i!==r.turn||m.rev!==p.rev)return false;
   let h=p.hands[i],next=()=>r.turn=ring(r,i,j=>p.active.includes(j));
   const end=(title,lines=[])=>{r.done=true;r.out=[title,...lines].join('\n');p.title=title};
   const ordered=(players,value)=>players.slice().sort((a,b)=>value(b)-value(a));
   const top=(a,f)=>a.filter(i=>f(i)===Math.max(...a.map(f))).map(safe).join('、');
   if(id==='shuiyu'){
     if(op!=='split'||![1,2,3].includes(k))return false;
     p.vault[i]=k;
     if(seats.every(j=>p.vault[j]!=null)){
       let rows=seats.map(j=>{
         const f=fish(p.hands[j],p.vault[j]);p.hands[j]=f.a.flat();
         return f
       });
       const bank=rows[seats.indexOf(p.bank)];
       end('庄家 · '+safe(p.bank),seats.map((j,l)=>{
         let f=rows[l],diff=fishCompare(f,bank);
         return safe(j)+'　'+fishName(f)+'　'+(p.bank===j?'庄':diff>0?'赢':diff<0?'输':'走过')
       }))
     }
   }else if(id==='indian'){
     if(!['keep','swap'].includes(op))return false;
     p.vault[i]=op;
     if(seats.every(j=>p.vault[j]!=null)){
       // Fixed seat order keeps simultaneous choices independent of arrival order.
       for(let j of seats)if(p.vault[j]==='swap')p.hands[j]=[p.deck.pop()];
       let value=j=>high(p.hands[j][0]);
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
         while(sum21(p.house)<17)p.house.push(p.deck.pop());
         let d=sum21(p.house);
         end('庄家 '+d+' 点'+(d>21?' · 爆点':''),seats.map(j=>{
           let s=sum21(p.hands[j]);
           return safe(j)+'　'+s+' 点　'+(s>21?'爆点输':d>21||s>d?'赢':s===d?'平':'输')
         }))
       }
     }
   }else if(id==='golden'){
     if(!['call','fold','duel'].includes(op))return false;
     let loser=null;
     if(op==='duel'){
       if(!p.active.includes(k)||i===k)return false;
       loser=golden(h).score>golden(p.hands[k]).score?k:i;
       p.status=safe(i)+' 与 '+safe(k)+' 比牌，'+safe(loser)+' 出局'
     }else{
       if(op==='fold')loser=i;
       p.status=safe(i)+(loser===null?' 跟 1 分':' 弃牌')
     }
     if(op!=='fold')p.points[i]++;
     if(loser!==null){p.active=p.active.filter(j=>j!==loser);p.fold.push(loser)}
     if(p.active.length===1||p.rev+1>=3*seats.length){
       const value=j=>golden(p.hands[j]).score;
       let wins=p.active.filter(j=>value(j)===Math.max(...p.active.map(value)));
       let pool=seats.reduce((n,j)=>n+p.points[j],0);
       end('🏆 '+wins.map(safe).join('、')+' · '+pool+' 分'+(wins.length>1?'平分':''),seats.map(j=>{
         let net=(wins.includes(j)?pool/wins.length:0)-p.points[j];
         return safe(j)+'　'+(p.fold.includes(j)?'出局':golden(p.hands[j]).name)+'　'+(net>0?'+':'')+Number(net.toFixed(2))+' 分'
       }))
     }else next()
   }else if(id==='bluff'){
     if(op==='lay'&&!p.last){
       if(!Array.isArray(k)||!k.length||k.length>4||new Set(k).size!==k.length||!k.every(c=>h.includes(c)))return false;
       p.last={by:i,cards:k};p.pile.push(...k);p.hands[i]=h.filter(c=>!k.includes(c));
       p.status=safe(i)+' 声称出了 '+k.length+' 张 '+ranks[p.target];p.open=[];next()
     }else if(p.last&&['trust','doubt'].includes(op)){
       const {by,cards}=p.last;
       let lie=cards.some(c=>rank(c)!==p.target);
       if(op==='doubt'){
         let loser=lie?by:i;
         p.hands[loser].push(...p.pile);
         p.status=(lie?'抓到吹牛':'质疑失败')+'，'+safe(loser)+' 收走 '+p.pile.length+' 张';
         p.open=cards;p.pile=[];if(!lie)r.turn=by
       }else p.status=safe(i)+' 选择相信';
       p.last=null;p.target=(p.target+1)%13;
       if(!p.hands[by].length)end('🏆 '+safe(by)+' 最先出完',[p.status]);
     }else return false
   }else if(id==='chain'){
     if(op!=='place'||!playables(p,i).includes(k)||!p.rev&&k!==6)return false;
     const l=p.lines[suit(k)],v=rank(k);
     p.lines[suit(k)]=l?[Math.min(l[0],v),Math.max(l[1],v)]:[v,v];
     p.hands[i]=h.filter(c=>c!==k);p.open=[k];p.status=safe(i)+' 接上 '+face(k);
     if(!p.hands[i].length)end('🏆 '+safe(i)+' 最先接完',seats.map(j=>safe(j)+' · 剩 '+p.hands[j].length+' 张'));
     else r.turn=ring(r,i,j=>playables(p,j).length>0)
   }else if(id==='pyramid'){
     if(op!=='draw'||p.rev>=15)return false;
     const c=p.rows[p.rev],weight=[1,2,3,4,5][[5,9,12,14,15].findIndex(t=>p.rev<t)];
     let hit=seats.filter(j=>p.hands[j].some(x=>rank(x)===rank(c)));
     hit.forEach(j=>p.points[j]+=weight);
     p.status=face(c)+' · '+(hit.length?hit.map(safe).join('、')+' 各记 '+weight+' 点':'无人命中');
     if(p.rev===14){
       const value=j=>p.points[j];
       end('本轮中招 · '+top(seats,value),ordered(seats,value).map(j=>safe(j)+' · '+value(j)+' 点'));
       if(!seats.some(value)){p.title='本轮无人命中';r.out=p.title}
     }else next()
   }else return false;
   p.rev++;return true
 }

 let roundKey='',chosen=[],uncovered=false,lastRev=-1;
 function card(c,index=0){
   const back=c==null;
   const corner=back?'':ranks[rank(c)]+'<br>'+suits[suit(c)];
   return '<span class="pc97 '+(back?'back97':suit(c)===1||suit(c)===2?'red97':'')+'" style="--delay:'+Math.min(index,8)*55+'ms" aria-label="'+(back?'暗牌':face(c))+'">'+(back?'♠':'<i>'+corner+'</i><b>'+suits[suit(c)]+'</b><i>'+corner+'</i>')+'</span>'
 }
 const row=a=>'<div class="row97">'+a.map(card).join('')+'</div>';
 function table(r){
   const {p,id,seats,done}=r,own=p.hands[me]||[],mine=r.turn===me,parallel=sim(id);
   if(roundKey!==r.uid){roundKey=r.uid;chosen=[];uncovered=false;lastRev=-1}
   const fresh=lastRev!==p.rev;
   lastRev=p.rev;
   const btn=(op,title,k='',cls='opt')=>button('p97',title,op+':'+k,cls);
   const play=(op,title,k)=>btn(op,title,k,'go');
   const canSee=j=>done||id==='indian'&&j!==me;
   const status=j=>parallel?(p.vault[j]!=null?'已选':'选择中'):id==='pyramid'?p.points[j]+' 点':
     id==='golden'?(p.active.includes(j)?p.points[j]+' 分':'出局'):id==='twentyone'&&!p.active.includes(j)?'停牌':id==='shuiyu'?'':p.hands[j].length?p.hands[j].length+' 张':'';
   const seat=j=>'<div class="seat97 '+(!done&&!parallel&&j===r.turn?'active97':'')+'"><b>'+nm(j)+(j===me?' · 我':'')+'</b><small>'+(id==='shuiyu'&&j===p.bank?'庄 · ':'')+status(j)+'</small>'+
    (id==='indian'?card(canSee(j)?p.hands[j][0]:null):'')+'</div>';
   let center='',action='',hint=done?'结算完成':parallel?'各自选择 · '+Object.keys(p.vault).length+'/'+seats.length:mine?'到你了':'轮到 '+safe(r.turn);
   if(id==='cardbomb'||id==='bluff'||id==='chain')center=row(p.open.length?p.open:[null]);
   if(id==='shuiyu'){
     center='<div>庄家 · '+nm(p.bank)+'</div>';
     if(!done&&p.vault[me]==null)action= [1,2,3].map(k=>{
       let f=fish(own,k);
       return btn('split',f.a.map(a=>label(a)).join(' ｜ ')+'　'+fishName(f),k)
     }).join('')
   }
   if(id==='twentyone'){
     center='庄家'+row(done?p.house:[p.house[0],null]);
     if(mine)action='<div class="line">'+(sum21(own)<21?play('hit','要牌'):'')+play('stand','停牌')+'</div>'
   }
   if(id==='cardbomb'){
     center='炸弹点数 · '+ranks[p.bomb]+center+'剩余 '+p.deck.length+' 张';
     if(mine)action=play('draw','翻一张')
   }
   if(id==='golden'){
     center='桌面 '+seats.reduce((n,j)=>n+p.points[j],0)+' 分 · '+Math.max(0,3*seats.length-p.rev)+' 步后摊牌';
     if(!done&&p.active.includes(me))action=btn('look',uncovered?'收起手牌':'查看手牌');
     if(mine)action+='<div class="line">'+play('call','跟 1 分')+btn('fold','弃牌')+'</div>'+help('选择一人比牌 · 1 分')+'<div class="line">'+p.active.filter(j=>j!==me).map(j=>btn('duel',safe(j),j)).join('')+'</div>'
   }
   if(id==='indian'){
     center='你的牌 · '+(done?face(own[0]):'？');
     if(p.vault[me]==null)action='<div class="line">'+play('keep','保留')+play('swap','盲换一张')+'</div>'
   }
   if(id==='bluff'){
     center='报 '+ranks[p.target]+' · 桌上 '+p.pile.length+' 张'+center;
     if(mine)action=p.last?'<div class="line">'+play('trust','相信')+play('doubt','质疑')+'</div>':
       help('点选 1–4 张，可说谎')+play('lay','盖下 '+chosen.length+' 张，报 '+ranks[p.target])
   }
   if(id==='chain'){
     center='<div class="line">'+p.lines.map((l,j)=>'<span>'+suits[j]+' '+(l?ranks[l[0]]+' – '+ranks[l[1]]:'等 7')+'</span>').join('')+'</div>'+center;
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
     let legal=id==='chain'?(p.rev?playables(p,me):[6]):own;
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
   return '<section class="felt97 '+(fresh?'update97 ':'')+(fresh&&!p.rev?'deal97':'')+'"><div class="head97"><span>♠ 龙门牌桌</span><b>'+esc(hint)+'</b></div><div class="seats97">'+seats.map(seat).join('')+'</div><div class="center97">'+center+'</div>'+
    (p.status?'<div class="log97">'+esc(p.status)+'</div>':'')+hand+'</section>'+
    (done?'<div class="box"><strong>本轮结果</strong><div class="result">'+esc(r.out)+'</div>'+action+'</div>':pinned?'<div class="actionSpace"></div><div class="actionDock pokerDock97">'+action+'</div>':'<div class="action97">'+action+'</div>')
 }
 function click(r,v){
   if(!r?.p||r.done)return;
   let [op,key]=v.split(':'),k=Number(key);
   if(op==='look'){uncovered=!uncovered;return render()}
   if(op==='pick'){
     if(chosen.includes(k))chosen=chosen.filter(c=>c!==k);
     else if(chosen.length<4)chosen.push(k);
     else return showToast('最多选四张');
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
   const who=sim(r.id)?r.seats.find(i=>!present(i)&&r.p.vault[i]==null):!present(r.turn)?r.turn:null;
   return who==null?'':button('p97','代跳过 · '+safe(who),'skip:'+who)
 }
 function skip(r,m){
   const {id,p,seats}=r,i=m.seat;
   if(!seats.includes(i)||p.rev!==m.rev||!sim(id)&&r.turn!==i)return false;
   let op={shuiyu:'split',indian:'keep',twentyone:'stand',golden:'fold',cardbomb:'draw',pyramid:'draw',bluff:p.last?'trust':'lay',chain:'place'}[id];
   let k=id==='chain'?p.rev?playables(p,i)[0]:6:id==='bluff'?[p.hands[i][0]]:1;
   return step(r,i,{rev:m.rev,op,k})
 }
 const conceal=()=>{if(uncovered){uncovered=false;return true}};
 return {start,table,click,step,skip,away,conceal}
};

