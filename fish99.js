// Guangxi Water Fish. The deal and all rules are frozen in the new-round event.
window.makeFish98=({me,safe,nm,esc,range,shuffle,send,button,help,present,render,card})=>{
 const ranks='A 2 3 4 5 6 7 8 9 10 J Q K'.split(' '),suits='♠♥♦♣';
 const fields=[
 ['bankMode','坐庄方式','随机坐庄','轮流坐庄','房主坐庄'],
 ['wild','大小王','不加王','两张万能牌'],
 ['counter','四大麻反杀水鱼','关闭','开启'],
 ['suit','同点比较','算平','比花色'],
 ['ace','A＋8 最大九点','关闭','开启'],
 ['one','一胜一平','走过','胜方赢'],
 ['equal','两墩完全相同','庄赢','走过'],
 ['attack','强攻方式','关闭','软攻开一','强攻全开'],
 ['base','每份底数','只记分','1 口','2 口','3 口'],
 ...['走水','强攻','水鱼','至尊'].map((x,i)=>['m'+i,x+'倍数',...range(10).map(j=>j+1+' 倍')])
 ];
 const defaults={bankMode:1,wild:1,counter:1,suit:0,ace:0,one:0,equal:0,attack:2,base:1,m0:1,m1:2,m2:3,m3:7};
 const modes=['开牌','走水','软攻开一','强攻全开'];
 const valid=(o,m)=>m>=0&&m<=3;
 const rulesText=o=>'A 算 1，10/J/Q/K 算 0。对子从对 A 到对 2 递减。同点'+(o.suit?'按 ♠ > ♥ > ♣ > ♦ 逐张比花色':'算平')+'。'+(o.counter?'原牌 10、J、Q、K 可反杀水鱼，不能反杀至尊。':'')+'强攻必比，倍数取最高项，不叠乘。';
 const summary=o=>'<details class="frules"><summary>本局桌规 · '+fields[0][o.bankMode+2]+' · '+(o.wild?'带王':'无王')+'</summary>'+fields.map(([k,t,...labels])=>'<div>'+t+'<b>'+labels[o[k]]+'</b></div>').join('')+help(rulesText(o))+'</details>';
 let saved={...defaults},previous=null;
 function settings(online){
   if(!online||me!==0)return summary(saved)+help('由房主在联机开局前设置，开局后以本局桌规为准。');
   return '<div class="fsettings"><strong>👑 房主桌规</strong>'+fields.map(([k,t,...labels],i)=>
    (i===3?'<details><summary>叫牌、平局和倍数设置</summary>':'')+'<label>'+t+'<select data-f98="'+k+'">'+labels.map((x,j)=>'<option value="'+j+'" '+(saved[k]===j?'selected':'')+'>'+x+'</option>').join('')+'</select></label>').join('')+'</details>'+help('轮庄首局房主先坐庄。强攻必比，倍数取最高项。底数只作娱乐参考，可用水或跳过。')+'</div>'
 }
 function remember(p){saved={...p.opts};previous=p.bank}
 function start(r){
   const opts={...saved},a=r.seats;
   if(me===0)for(const el of document.querySelectorAll('[data-f98]'))opts[el.dataset.f98]=Number(el.value);
   let bank=opts.bankMode===0?r.turn:opts.bankMode===2||previous==null?a[0]:a.find(j=>j>previous)??a[0];
   const k=a.indexOf(bank),order=a.slice(k+1).concat(a.slice(0,k));
   const deck=shuffle(range(opts.wild?54:52));
   let p=r.p={opts,bank,order,hands:{},vault:{},rev:0,rows:[],points:{},surrendered:{},stage:'arrange'};
   r.turn=bank;
   for(const j of [...order,bank]){p.hands[j]=deck.splice(0,4);p.points[j]=0}
 }
 const strength=c=>[4,3,1,2][Math.floor(c/13)];
 function duo(a,b,o){
   const x=a%13,y=b%13;
   const v=x===y?10+(x||13):((x<9?x+1:0)+(y<9?y+1:0))%10;
   const high=o.ace&&v===9&&x+y===7&&(x===0||y===0);
   const m=strength(a),n=strength(b);
   return {v,score:v*100+(high?40:0)+(o.suit?Math.max(m,n)*5+Math.min(m,n):0),name:v>=10?'对'+ranks[x]:high?'A8 九点':v+' 点'}
 }
 function evaluate(hand,k,o){
   const pairs=[[0,k],[1,2,3].filter(j=>j!==k)];
   const wild=range(4).filter(i=>hand[i]>=52);
   let best,work=hand.slice();
   function expand(depth){
     if(depth<wild.length){
       const j=wild[depth];
       for(let v=0;v<13;v++){
         const c=[v,v+13,v+39,v+26].find(c=>!work.some((x,i)=>x===c&&i!==j&&(hand[i]<52||wild.indexOf(i)<depth)));
         if(c!=null){work[j]=c;expand(depth+1)}
       }
       return
     }
     const groups=pairs.map(ix=>({...duo(work[ix[0]],work[ix[1]],o),ix})).sort((a,b)=>b.score-a.score);
     const [head,tail]=groups;
     const kind=tail.v<10?0:head.v===tail.v?2:1;
     const weight=kind*1e8+tail.score*10000+head.score;
     if(!best||weight>best.weight)best={k,groups,kind,weight,as:work.slice(),counter:o.counter&&[9,10,11,12].every(v=>hand.some(c=>c<52&&c%13===v))}
   }
   expand(0);return best
 }
 const recommend=(h,o)=>[1,2,3].map(k=>evaluate(h,k,o)).sort((a,b)=>b.weight-a.weight)[0];
 const title=f=>f.kind===2?'至尊':f.kind===1?'水鱼':f.counter?'四大麻':'';
 const description=f=>(title(f)?title(f)+' · ':'')+f.groups.map(g=>g.name).join(' / ');
 function compare(g,b,o,mode){
   const [x,y]=g.groups.map((v,i)=>Math.sign(v.score-b.groups[i].score));
   let diff,why;
   if(g.counter&&b.kind===1||b.counter&&g.kind===1){diff=g.counter?1:-1;why='四大麻反杀'}
   else if(g.kind!==b.kind){diff=Math.sign(g.kind-b.kind);why=title(diff>0?g:b)+'压制'}
   else{
     const result=v=>['负','平','胜'][v+1];
     why='闲家头'+result(x)+' · 尾'+result(y);
     if(x===y&&x)diff=x;
     else if(mode===1&&o.cover===1){diff=-1;why+='，盖牌未全胜'}
     else if(!x&&!y){diff=o.equal?0:-1;why+=o.equal?'':'，同牌庄赢'}
     else diff=o.one?Math.sign(x+y):0
   }
   const kind=Math.max(g.kind,b.kind);
   return {diff,why,mult:Math.max(mode===1?o.m0+1:mode>1?o.m1+1:1,kind===2?o.m3+1:kind===1?o.m2+1:1)}
 }
 const focus=p=>p.order.filter(i=>!p.surrendered[i])[p.rows.filter(x=>!x.surrendered).length];
 function move(r,i,m){
   const p=r.p,o=p.opts;
   if(!m||r.done||!r.seats.includes(i))return false;
   if(m.op==='surrender'){
    if((p.stage!=='arrange'&&p.stage!=='compare')||p.surrendered[i]||p.rows.some(x=>x.j===i))return false;
   p.surrendered[i]=true;p.vault[i]=p.vault[i]||{mode:0,expose:0,f:recommend(p.hands[i],o),auto:true};p.vault[i].surrendered=true;
   if(i!==p.bank){
    p.rows.push({j:i,diff:-1,why:'投降，直接判负并按基础口数翻倍',mult:2,surrendered:true});
    p.points[i]=-2;p.points[p.bank]=(p.points[p.bank]||0)+2;
   }
   if(i===p.bank){r.done=true;p.stage='end';r.out='庄家投降，本局结束，请重新开局';p.rev++;return true}
   const active=p.order.filter(j=>!p.surrendered[j]);
   if(!active.length){r.done=true;p.stage='end';r.out='所有闲家都已投降，请重新开局';p.rev++;return true}
   if(r.seats.every(j=>p.vault[j]||p.surrendered[j]))p.stage='compare';
     p.rev++;return true;
   }
   if(p.stage==='arrange'){
     if(m.op!=='split'||p.vault[i]||![1,2,3].includes(m.k)||!valid(o,m.mode)||i===p.bank&&m.mode!==0||!range(4).includes(m.expose))return false;
     p.vault[i]={mode:m.mode,expose:m.expose,f:evaluate(p.hands[i],m.k,o),auto:!!m.auto};
     if(r.seats.every(j=>p.vault[j]))p.stage='compare'
   }else{
     const j=focus(p),g=p.vault[j],b=p.vault[p.bank];
     if(j==null){r.done=true;p.stage='end';return true}
     if(i!==p.bank||m.rev!==p.rev||m.against!==j||!['fight','pass'].includes(m.op)||g.mode>1&&m.op==='pass')return false;
     const result=m.op==='pass'||g.mode===1?{diff:0,why:g.mode===2?'庄家走水':g.mode===1?'闲家走水':'庄家走过',mult:0}:compare(g.f,b.f,o,g.mode);
     p.rows.push({j,...result,auto:!!m.auto,surrendered:!!p.surrendered[j]});
     p.points[j]=result.diff*result.mult;p.points[p.bank]-=p.points[j];
   if(p.rows.filter(x=>!x.surrendered).length===p.order.filter(j=>!p.surrendered[j]).length){
       r.done=true;p.stage='end';
       r.out=p.rows.map(({j,diff,why,mult})=>safe(j)+' · '+modes[p.vault[j].mode]+' · '+(diff?(diff>0?'闲赢':'庄赢')+' ×'+mult:'走过')+'\n'+why).join('\n')
     }
   }
   p.rev++;return true
 }
 function absent(r){
   const p=r.p;
   return p.stage==='arrange'?r.seats.find(i=>!p.vault[i]&&!present(i)):!present(p.bank)?p.bank:null
 }
 function away(r){
   const i=absent(r);
   return i==null?'':button('p97',safe(i)+' 暂离 · '+(r.p.stage==='arrange'?'代为推荐摆牌':'按牌面比牌'),'skip:'+i)
 }
 function skip(r,m){
   const p=r.p,i=m.seat;
   if(p.rev!==m.rev||!r.seats.includes(i))return false;
   return move(r,i,p.stage==='arrange'?{op:'split',k:recommend(p.hands[i],p.opts).k,mode:0,expose:0,auto:true}:{op:'fight',against:focus(p),rev:p.rev,auto:true})
 }

 let uid='',selected=[],mode=0,expose=0,hidden=false,lastRev=-1;
 const btn=(op,text,css='opt')=>button('p97',text,op,css);
 const face=c=>c<52?suits[Math.floor(c/13)]+ranks[c%13]:c===52?'小王':'大王';
 const draw=(c,index=0)=>c==null||c<52?card(c,index):'<span class="pc97 joker98 '+(c===53?'red97':'')+'"><img class="realCard97" src="./cards/'+(c===53?'joker-red':'joker-black')+'.webp" alt="'+face(c)+'"></span>';
 const chip=(i,html,on)=>'<button class="fcard '+(on?'marked':'')+'" data-do="p97" data-v="mark:'+i+'" aria-pressed="'+on+'">'+html+'</button>';
 function pairView(h,f){
   return '<div class="pair98">'+f.groups.map((g,j)=>'<div><span>'+(j?'尾牌':'头牌')+' · '+g.name+'</span><div class="row97">'+g.ix.map((v,l)=>draw(h[v],l)).join('')+'</div></div>').join('')+'</div>'+
    h.map((c,j)=>c>=52?'<small>'+face(c)+' → '+face(f.as[j])+'　</small>':'').join('')
 }
 const splitIndex=()=>selected.includes(0)?selected.find(i=>i!==0):[1,2,3].find(i=>!selected.includes(i));
 function showdown(p,x){
   const {j,diff,why,mult}=x,v=p.vault[j];
   return '<div class="shown98 kind'+v.f.kind+'"><strong>'+nm(j)+' · '+modes[v.mode]+' · '+(diff?(diff>0?'闲赢':'庄赢')+' ×'+mult:'走过')+'</strong>'+
     pairView(p.hands[j],v.f)+help((x.auto?'庄家暂离，自动比牌 · ':'')+why)+'</div>'
 }
 function totals(r){
   const p=r.p;
   let detail=r.seats.map(i=>{
     const lost=p.rows.reduce((n,x)=>n+((x.diff<0&&i===x.j||x.diff>0&&i===p.bank)?x.mult:0),0);
     return '<div><b>'+(i===p.bank?'👑 ':'')+nm(i)+'</b><span>'+(p.points[i]>0?'+':'')+p.points[i]+' 分</span>'+(p.opts.base?'<em>'+(lost?lost*p.opts.base+' 口':'免杯')+'</em>':'')+'</div>'
   });
   return '<div class="box totals98"><strong>本轮结果 · 庄家 '+nm(p.bank)+'</strong><div class="result">'+detail.join('')+'</div>'+help(p.opts.base?'分数按净输赢计算，口数按每笔输局相加。仅供自愿参考，可换水或跳过。':'本局仅记娱乐分。')+'</div>'
 }
 function table(r){
   const {p,seats}=r,{bank,hands,vault,opts:o}=p,own=hands[me],self=vault[me],isBank=me===bank;
   const fresh=uid!==r.uid;
   if(fresh){uid=r.uid;selected=[];mode=0;expose=0;hidden=false;lastRev=-1}
   const changed=lastRev!==p.rev;lastRev=p.rev;
   let html=summary(o);
   const locked=Object.keys(vault).length;
   const j=focus(p);
   html+='<section class="felt97 fish98 '+(fresh&&!r.done?'deal97':'')+'"><div class="head97"><span>👑 '+nm(bank)+' 坐庄</span><b>'+(r.done?'比牌结束':p.stage==='arrange'?locked+'/'+seats.length+' 已锁牌':'第 '+(p.rows.length+1)+' / '+p.order.length+' 家')+'</b></div>';
   html+='<div class="seats97">'+[bank,...p.order].map(i=>{
     const v=vault[i],row=p.rows.find(x=>x.j===i);
     const state=i===bank?'庄家':p.surrendered[i]?'已投降':row?['闲输','走过','闲赢'][row.diff+1]:p.stage==='arrange'?'已锁定':(v?modes[v.mode]:'待处理');
     return '<div class="seat97 '+(p.stage==='compare'&&i===j?'active97':'')+'"><b>'+(i===me?'我 · ':'')+nm(i)+'</b><small>'+(v?(v.auto?'代摆 · ':'')+state:'摆牌中')+'</small></div>'
   }).join('')+'</div>';
   if(r.done){
     const bankVault=vault[bank]||{};
     let f=bankVault.f||evaluate(hands[bank]||[],0,o);
     if(!f)f={kind:'single',value:0,score:0};
     html+='<div class="shown98 kind'+f.kind+'">庄家 · '+description(f)+pairView(hands[bank],f)+'</div></section>'+totals(r);
     return html+'<div class="box"><strong>逐家明细</strong>'+p.rows.map(x=>showdown(p,x)).join('')+'</div>'
   }
   if(!self){
     const f=selected.length===2?evaluate(own,splitIndex(),o):null;
     html+='<div class="center97">我的手牌 · '+(isBank?'庄家':'闲家')+'</div>';
     if(hidden)return html+btn('hide','显示手牌')+'</section>';
     html+='<div class="row97">'+own.map((c,i)=>chip(i,draw(c,i),selected.includes(i))).join('')+'</div>'+
       '<div class="line">'+btn('best','✦ 智能摆牌')+btn('hide','收起手牌')+'</div>'+
       (f?'<strong>'+description(f)+'</strong>'+pairView(own,f):help('点两张组成一墩，另外两张自动成墩。大墩在前。'))+'</section>';
     if(!isBank){
       html+='<div class="line calls98">'+modes.map((name,k)=>valid(o,k)?btn('mode:'+k,name+' ×'+(k===0?1:k===1?o.m0+1:o.m1+1),'opt '+(mode===k?'chosen98':'')):'').join('')+'</div>';
       if(mode>1)html+=help(mode===2?'选唯一亮出的牌 · 庄家必须比牌':'选唯一盖住的牌 · 庄家必须比牌')+'<div class="row97">'+own.map((c,i)=>btn('expose:'+i,face(c),'opt '+(i===expose?'chosen98':''))).join('')+'</div>';
       else html+=help(mode===0?'庄家看到你的组合后，可走过或杀。':mode===1?'本轮走水，不进行比牌。':mode===2?'软攻开一，庄家可以杀或走水。':'强攻全开，庄家必须接招比牌。')
     }
     return html+'<div class="actionSpace"></div><div class="actionDock">'+(f?btn('lock',isBank?'锁定庄家手牌':'确认'+modes[mode]+'并锁定','go'):btn('best','智能摆牌','go'))+btn('surrender','投降')+help(f?'锁定后不能修改':'点击任意两张牌自由分头牌和尾牌，选好后再确认')+'</div>'
   }
   if(p.stage==='arrange')return html+'<div class="center97">'+(isBank?'庄家':modes[self.mode])+' · 已锁定</div>'+(!hidden?pairView(own,self.f):'')+btn('hide',hidden?'查看我的牌':'收起手牌')+'</section>'+(!p.surrendered[me]?btn('surrender','投降'):'')+help(p.surrendered[me]?'你已投降，等待本局结束。':'等其他玩家摆好牌后，庄家逐家处理。');
   const guest=vault[j],m=guest.mode;
   html+='<div class="center97">'+nm(j)+' · '+modes[m]+'</div>';
   if(!m||me===j&&!hidden)html+=pairView(hands[j],guest.f);
   else html+='<div class="row97">'+hands[j].map((c,i)=>draw((m===2&&i===guest.expose||m===3&&i!==guest.expose)?c:null)).join('')+'</div>';
   if(isBank)html+='<strong>我的庄牌</strong>'+(!hidden?pairView(own,self.f):'')+btn('hide',hidden?'查看庄牌':'收起庄牌');
   html+='</section>';
   if(isBank)html+='<div class="actionSpace"></div><div class="actionDock">'+(m!==3?btn('pass:'+j,m===2?'走水':'走过'):'')+btn('fight:'+j,m===0?'杀 · 比牌':m===2?'杀 · 软攻开一':'接招 · 强攻全开','go')+(!p.rows.some(x=>x.j===me)&&!p.surrendered[me]?btn('surrender','投降'):'')+'</div>';
   else html+=(!p.rows.some(x=>x.j===me)&&!p.surrendered[me]?btn('surrender','投降'):'')+help('等待庄家处理第 '+(p.rows.length+1)+' 家。庄牌在整桌结束时公开。');
   if(p.rows.length)html+='<div class="box '+(changed?'turn98':'')+'">'+showdown(p,p.rows.at(-1))+'</div>';
   return html
 }
 function click(r,v){
   const p=r.p,[op,key]=v.split(':'),k=Number(key);
   if(op==='skip'){
     if(present(k))return;
     return send('pSkip',{seat:k,rev:p.rev},r)
   }
   if(op==='hide')hidden=!hidden;
   else if(op==='mark'){
     selected=selected.includes(k)?selected.filter(i=>i!==k):selected.length===2?[k]:selected.concat(k)
   }else if(op==='best')selected=[0,recommend(p.hands[me],p.opts).k];
   else if(op==='mode')mode=k;
   else if(op==='expose')expose=k;
   else if(op==='surrender')return send('poker',{op:'surrender',rev:p.rev},r);
   else if(op==='lock'&&selected.length===2)return send('poker',{op:'split',k:splitIndex(),mode,expose},r);
   else if(op==='pass'||op==='fight')return send('poker',{op,against:k,rev:p.rev},r);
   render()
 }
 function conceal(){hidden=true;return true}
 return {settings,start,remember,move,click,table,skip,away,conceal}
}

