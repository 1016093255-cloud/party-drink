(()=>{
'use strict';
const tau=Math.PI*2,mod=x=>(x%tau+tau)%tau,clamp=(x,a,b)=>Math.min(b,Math.max(a,x));
const titles=['微醺局','狂欢局','猛人局'],levels=['chill','spicy','wild'];
const defaults=i=>Object.values(WHEEL_PRESETS)[i].map(s=>s.text);
const images=['onyx','ruby','button','lamp'].map(name=>{let im=new Image();im.src='wheel243/'+name+'.webp?v=243.1';return im});
const ready=Promise.all(images.map(im=>im.decode())).catch(()=>false);
const rand=n=>Math.floor(crypto.getRandomValues(new Uint32Array(1))[0]/4294967296*n);
const read=(k,d)=>{try{return JSON.parse(localStorage.getItem('wheel243.'+k))??d}catch{return d}};
const save=(k,v)=>{try{localStorage.setItem('wheel243.'+k,JSON.stringify(v))}catch{}};
const valid=a=>Array.isArray(a)&&a.length>=4&&a.length<=12&&a.every(t=>typeof t==='string'&&t.trim()&&[...t].length<=10);
function init(r,local=false){
 const names=local?read('names',[]):table.names;
 const items=local?read('edits',[]):[];
 if(local&&!items.length&&Array.isArray(state.slices)){
  const legacy=state.slices.map(o=>o.text),i=Object.keys(WHEEL_PRESETS).indexOf(state.preset);
  if(i>=0&&valid(legacy))items[i]=legacy
 }
 Object.assign(r,{local,names,items:titles.map((_,i)=>valid(items[i])?items[i]:defaults(i)),turn:0,mode:0,rev:0,angle:0,shields:local?read('shields',[]):[],history:{},result:null});
 if(local)r.seats=names.map((_,i)=>i)
}
let ui,solo;
function sound(key,delay=0){
 if(document.hidden||Sound.muted||window.replayingTable)return;
 const c=DiceAudio.unlock();if(!c||c.state!=='running')return;
 function tap(h,end,len,gain,offset=0,noise=false){
  const t=c.currentTime+offset+delay,g=c.createGain(),o=noise?c.createBufferSource():c.createOscillator();
  if(noise){
   const b=c.createBuffer(1,Math.ceil(c.sampleRate*len),c.sampleRate),a=b.getChannelData(0);
   for(let i=0;i<a.length;i++)a[i]=Math.random()*2-1;
   o.buffer=b;const f=c.createBiquadFilter();f.type='bandpass';f.frequency.value=h;o.connect(f).connect(g)
  }else{o.frequency.setValueAtTime(h,t);o.frequency.exponentialRampToValueAtTime(end,t+len);o.connect(g)}
  g.gain.setValueAtTime(.0001,t);g.gain.exponentialRampToValueAtTime(gain,t+.003);g.gain.exponentialRampToValueAtTime(.0001,t+len);g.connect(c.destination);o.start(t);o.stop(t+len)
 }
 if(key==='press'){tap(2800,700,.07,.28,0,true);tap(480,190,.15,.13,.04);return}
 if(key==='tick'){tap(2950,420,.038,.19,0,true);tap(1130,520,.048,.058);return}
 tap(1090,1084,.9,.09);tap(2205,2180,.54,.04);tap(940,920,1.05,.065,.04,true);
 tap(1280,780,.64,.036,.08,true);tap(720,1460,.72,.035,.11,true);
 if(key==='shield')tap(1660,2190,.58,.065,.12);
 if(key==='drink')tap(265,58,.45,.13,.21)
}
const labels={'获得免死金牌':'免死金牌','左边喝 1 口':'左边1口','右边喝 1 口':'右边1口','指定一人喝':'指定一人','大冒险(拒喝1杯)':'大冒险'};
function draw(u,angle,ms,hit=-1){
 const {canvas,r}=u,g=canvas.getContext('2d'),a=r.items[r.mode],n=a.length,arc=tau/n;
 const sz=Math.round(canvas.clientWidth*Math.min(3,window.devicePixelRatio||1));if(!sz)return;
 if(canvas.width!==sz)canvas.width=canvas.height=sz;
 g.setTransform(sz/1000,0,0,sz/1000,sz/2,sz/2);g.clearRect(-500,-500,1000,1000);
 const circle=(x,y,R,fill)=>{g.fillStyle=fill;g.beginPath();g.arc(x,y,R,0,tau);g.fill()};
 const grad=(x,y,X,Y,colors)=>{const l=g.createLinearGradient(x,y,X,Y);colors.forEach((c,i)=>l.addColorStop(i/(colors.length-1),c));return l};
 const metal=grad(-300,-250,350,230,['#795020','#fff0c3','#b47b37','#fff7de','#b07a3b']);
 circle(0,0,400,'#251a13');
 for(let i=0;i<n;i++){
  const t=angle+i*arc-Math.PI/2,k=i===n-1&&i%3===0?1:i%3;
  g.save();g.beginPath();g.moveTo(0,0);g.arc(0,0,399,t-arc/2,t+arc/2);g.closePath();
  g.fillStyle=grad(-140,-410,55,430,[['#9d2336','#741427','#520c19','#801426'],['#f7e8cf','#fff9e9','#dfcda7','#fff6e5'],['#35363d','#14161c','#090a0c','#28262b']][k]);g.fill();
  g.lineWidth=7;g.strokeStyle=metal;g.stroke();g.clip();
  if(hit===i){g.fillStyle='rgba(255,198,53,.39)';g.fillRect(-420,-420,840,840);g.lineWidth=21;g.strokeStyle='#ffec90';g.stroke()}
  g.fillStyle=grad(-100,-375,0,130,['#ffffff23','#ffffff05','#ffffff00']);g.beginPath();g.ellipse(-80,-300,460,161,-.42,0,tau);g.fill();
  g.translate(257*Math.cos(t),257*Math.sin(t));
  let str=(labels[a[i]]||a[i]).replaceAll(' ','');
  const parts=[...str],lines=parts.length>5?[parts.slice(0,Math.ceil(parts.length/2)).join(''),parts.slice(Math.ceil(parts.length/2)).join('')]:[str];
  const vertical=Math.abs(Math.cos(t))<Math.min(.34,2.2/n);
  if(!vertical)g.rotate(t+(Math.cos(t)<0?Math.PI:0));
  const font=Math.min(n>=11?46:52,231/[...lines[0]].length,lines.length>1?Math.min(39,445/n):60);
  g.font='900 '+font+'px "PingFang SC","Microsoft YaHei",system-ui,sans-serif';g.textAlign='center';g.textBaseline='middle';
  g.fillStyle=k===1?'#41270f':'#ffedc7';g.shadowColor=k===1?'#fff9':'#000b';g.shadowOffsetY=1.4;
  lines.forEach((line,j)=>{
   const dy=(j-(lines.length-1)/2)*font*1.05;
   if(vertical)[...line].forEach((ch,h)=>g.fillText(ch,dy,(h-([...line].length-1)/2)*font));
   else g.fillText(line,0,dy,230)
  });g.restore()
 }
 if(images[0].naturalWidth)g.drawImage(images[0],-500,-500,1000,1000);
 for(let i=0;i<n;i++){
  g.save();g.rotate(angle+(i+.5)*arc);g.translate(0,-392);
  g.shadowColor='#351800';g.shadowBlur=5;g.shadowOffsetY=3;
  g.fillStyle=grad(-12,0,12,0,['#8f5320','#fff4cc','#f1cc86','#97591f']);g.beginPath();g.moveTo(-14,-24);g.lineTo(14,-24);g.lineTo(8,23);g.lineTo(-8,23);g.closePath();g.fill();g.restore()
 }
 for(let i=0;i<16;i++){
  const t=tau*(i+.5)/16,x=455*Math.sin(t),y=-455*Math.cos(t);
  const lit=hit>=0&&ms<1050?.56+.44*Math.cos(ms*.018):u.moving?.08+.92*Math.pow(.5+.5*Math.cos(2*t-ms*.012),6):.42;
  circle(x,y,15,'#15100b');
  circle(x,y,13,grad(x-9,y-10,x+8,y+10,['#ffefb7','#996539','#38291d','#fcd888']));
  const aura=g.createRadialGradient(x,y,4,x,y,24+lit*27);
  aura.addColorStop(0,'rgba(255,214,127,'+lit+')');aura.addColorStop(1,'#ff9d1800');
  circle(x,y,52,aura);
  g.globalAlpha=.3+.7*lit;
  if(images[3].naturalWidth)g.drawImage(images[3],x-32,y-32,64,64);
  circle(x,y,10,'#ffe2a2');circle(x,y,8,'#fffae7');g.globalAlpha=1
 }
 if(hit>=0&&ms<1050){
  for(let i=0;i<46;i++){let p=ms/1050;g.save();g.globalAlpha=1-p;g.translate(Math.sin(i*53)*470*p,-330+p*p*810-(i%9)*p*43);g.rotate(i+p*9);g.fillStyle=['#ffa920','#fff5c1','#ec4d40'][i%3];g.fillRect(0,0,8,18);g.restore()}
 }
}
function animate(u){
 const {r,spinBtn,pointer}=u,spin=r.spin,arc=tau/r.items[r.mode].length;
 if(!spin){u.moving=false;u.panel.classList.remove('wMoving');pointer.style.transform='translateX(-50%)';draw(u,r.angle,1100,r.result?.index);return}
 if(u.spin===spin)return;
 u.spin=spin;u.moving=true;u.panel.classList.add('wMoving');
 const start=performance.now()-clamp(Date.now()-spin.start,0,spin.ms),end=spin.from+spin.delta;
 let last=Math.floor(spin.from/arc+.5),snap=-999;
 sound('press');
 function frame(now){
  if(ui!==u||!u.panel.isConnected||u.spin!==spin||r.spin!==spin)return;
  const t=clamp((now-start)/spin.ms,0,1);
  const f=t<.05?-.0018*Math.sin(Math.PI*t/.05):1-Math.pow((1-t)/.95,3.05);
  const angle=spin.from+f*spin.delta,idx=Math.floor(angle/arc+.5);
  if(idx>last){for(let j=last;j<idx;j++)sound('tick',.013*(j-last));last=idx;snap=now}
  const d=now-snap;
  pointer.style.transform='translateX(-50%) rotate('+(-27*Math.cos(d*.038)*Math.exp(-d/84))+'deg)';
  draw(u,angle,now);
  if(t<1)return requestAnimationFrame(frame);
  pointer.style.transform='translateX(-50%)';u.moving=false;u.panel.classList.remove('wMoving');
  if(r.spin===spin){settle(r);sound(r.result.kind);update(u)}
  const litAt=performance.now();
  function glow(time){
   if(ui!==u||u.spin!==spin||!u.panel.isConnected||!r.result)return;
   draw(u,end,time-litAt,spin.index);if(time-litAt<1050)requestAnimationFrame(glow)
  }
  requestAnimationFrame(glow)
 }
 requestAnimationFrame(frame)
}
function question(r,z){
 const key=z.category+levels[r.mode],pool=PROMPTS[z.category][levels[r.mode]],seen=r.history[key]??=[];
 if(seen.length===pool.length)seen.splice(0,seen.length-1);
 const options=pool.map((_,i)=>i).filter(i=>!seen.includes(i)),i=options[(z.seed+seen.length*137)%options.length];
 seen.push(i);z.question=pool[i].t
}
function challenge(r,z){
 z.guard=z.targets.find(i=>r.shields[i]&&!z.decided.includes(i));
 if(!z.targets.length&&z.decided.length){z.message='金牌抵消 · 免喝';z.resolved=!z.question}
}
function settle(r){
 const {index,seed,delta,from}=r.spin;
 r.angle=mod(from+delta);r.spin=null;
 const title=r.items[r.mode][index],s=title.replaceAll(' ',''),k=r.turn,n=r.names.length,l=(k+n-1)%n,b=(k+1)%n;
 const z=r.result={index,title,seed,targets:[],decided:[],message:'',kind:'win'};
 if(/真心话|大冒险/.test(s)){z.category=s.includes('真心话')?'truth':'dare';question(r,z)}
 if(/免死/.test(s)){
  z.kind='shield';if(n)r.shields[k]=1;
  z.message=n?r.names[k]+' 获得免死×1':'线下记一次免死，下次可抵消';z.resolved=true
 }else if(/安全|免喝|过关|新规矩/.test(s)){
  z.message=/新规矩/.test(s)?'请说一条新规矩':'本轮免喝';z.resolved=true
 }else if(/拒喝/.test(s)||z.question&&!/喝.*(口|杯)/.test(s))return;
 else if(/喝|指定|干杯|碰杯|交杯|满杯|[0-9]口/.test(s)){
  z.kind='drink';
  const cup=s.match(/(半|满|\d+)杯/);
  z.amount=clamp(Number(s.match(/(\d+)口/)?.[1]||1),1,10);
  z.halves=cup?(cup[1]==='半'?1:2*clamp(Number(cup[1])||1,1,10)):0;
  z.unit=z.halves?TablePlayers.format(0,z.halves):z.amount+' 口';
  if(!n){
   z.message=/左右|左邻/.test(s)?'线下左右两位朋友喝 '+z.unit:/左|右/.test(s)?'线下你'+(s.includes('左')?'左':'右')+'边的朋友喝 '+z.unit:/指定|挑一人/.test(s)?'请在线下点名':/全场|全体|异性/.test(s)?'请线下共同完成':'轮到你喝 '+z.unit;
   z.resolved=!z.question;return
  }
  if(/指定|挑一人|异性/.test(s)){
   z.pick=/两人/.test(s)?Math.min(n-1,2):1;z.withMe=/交杯/.test(s);z.message='选择'+z.pick+' 位朋友';return
  }
  if(/全场|全体|大家/.test(s))z.targets=[...r.seats];
  else if(/左右|左邻/.test(s))z.targets=[...new Set([l,b])];
  else if(/左|右/.test(s)){z.targets=[s.includes('左')?l:b];z.prefix=r.names[k]+' 的'+(s.includes('左')?'左':'右')+'边 → '}
  else z.targets=[k];
  challenge(r,z)
 }else{z.resolved=true;z.message='请按盘面提示完成'}
}
function can(r,i){return r.local||i===r.turn||i===r.dealer}
function issue(r,i,op,v,send){
 if(r.spin&&Date.now()>=r.spin.start+r.spin.ms)settle(r);
 if(!can(r,i)||r.spin||!['spin','random'].includes(op))return;
 if(op==='random'&&r.seats.length<2)return;
 const seed=rand(0x100000000),index=rand(r.items[r.mode].length),offset=(rand(2001)-1000)/2850;
 const data={op,rev:r.rev,index,seed,offset,power:clamp(Number(v)||.5,.1,1),start:Date.now(),who:r.seats.filter(j=>j!==r.turn)[rand(r.seats.length-1)]};
 if(r.local)apply(r,0,data);else send('wPlay',data,r)
}
function apply(r,i,x,credit){
 if(!x||x.rev!==r.rev||!r.local&&!r.seats.includes(i))return;
 const {op,v}=x;
 if(r.spin){if(x.start&&x.start<r.spin.start+r.spin.ms)return;settle(r)}
 const z=r.result;
 if(op==='shield'){
  if(z?.guard==null||!r.local&&i!==z.guard&&!(i===r.dealer&&!parent.partyPresent(z.guard)))return;
  const j=z.guard;z.decided.push(j);
  if(v){r.shields[j]=0;z.targets=z.targets.filter(t=>t!==j)}
  challenge(r,z)
 }else{
  if(!can(r,i))return;
  if(op==='spin'||op==='random'){
   if(i!==r.dealer||z&&!z.resolved)return;
   if(op==='spin'){
    const n=r.items[r.mode].length,arc=tau/n;
    if(!Number.isFinite(x.offset)||!Number.isFinite(x.start)||!Number.isInteger(x.index)||x.index<0||x.index>=n||Math.abs(x.offset)>.4||!(x.power>=.1&&x.power<=1))return;
    r.spin={...x,from:r.angle,delta:tau*(2+Math.round(x.power*4))+mod((x.offset-x.index)*arc-r.angle),ms:Math.round(4320+x.power*1050)};
    r.last=null
   }else{if(!r.seats.includes(x.who))return;r.turn=x.who}
   r.result=null
  }else if(op==='next'){
   if(r.names.length)r.turn=(r.turn+1)%r.names.length;
   r.result=null
  }else if(op==='mode'||op==='edit'){
   if(i!==r.dealer||z&&!z.resolved)return;
   if(op==='mode'){if(![0,1,2].includes(v))return;r.mode=v}
   else{if(!valid(v))return;r.items[r.mode]=v;if(r.local)save('edits',r.items)}
   r.result=null;r.angle=0
  }else{
   if(!z||z.resolved)return;
   if(op==='change'&&z.question)question(r,z);
   else if(op==='pick'&&z.pick&&r.seats.includes(v)&&v!==r.turn&&!z.targets.includes(v)){
    z.targets.push(v);z.pick--;
    if(!z.pick){if(z.withMe)z.targets.push(r.turn);z.message='';challenge(r,z)}
   }else if(op==='skip'){z.resolved=true;z.guard=null;z.message='已跳过 · 免喝'}
   else if(op==='confirm'&&!z.pick&&z.guard==null){
    if(!r.local&&z.targets.length)credit(z.targets.map(j=>[j,z.halves?0:z.amount,z.halves]));
    r.last=z.targets.slice();z.resolved=true;z.message=z.targets.length?z.targets.map(j=>r.names[j]).join('、')+' · '+z.unit+(r.local?' 已完成':' 已记账'):'已完成'
   }else return
  }
 }
 if(r.local)save('shields',r.shields);
 r.rev++;
 if(ui?.r===r&&ui.panel.isConnected)update(ui)
}
function receive(r,i,t,x,ctx){
 if(t==='lmGift'){TablePlayers.gift(r,i,x);return}
 if(t==='wAsk'&&ctx.me===r.dealer&&x?.rev===r.rev&&!window.replayingTable){
  queueMicrotask(()=>{if(x.rev===r.rev)issue(r,i,x.op,x.v,ctx.send)})
 }else if(t==='wPlay')apply(r,i,x,ctx.credit)
}
function cmd(u,op,v){
 const {r,me,send}=u;
 if(r.spin)return;
 if(op==='random'||op==='spin'){
  if(r.local||me===r.dealer)return issue(r,me,op,v,send);
  send('wAsk',{rev:r.rev,op,v},r);return
 }
 if(r.local)apply(r,0,{op,v,rev:r.rev});else send('wPlay',{op,v,rev:r.rev},r)
}
const esc=x=>escapeHtml(String(x));
function editor(u,people){
 const {r,panel}=u,dialog=document.createElement('dialog');
 dialog.className='w243Dialog';panel.append(dialog);
 const min=people?2:4,max=people?10:12;
 let rows=(people?r.names:r.items[r.mode]).map((text,i)=>({text,shield:people?r.shields[i]:0}));
 while(rows.length<min)rows.push({text:''});
 dialog.innerHTML='<header><strong>'+(people?'围坐名单':'编辑转盘 · '+titles[r.mode])+'</strong><button data-act="close" aria-label="关闭">×</button></header><small>'+(people?'按座位顺序填写 2～10 位朋友，右边是下一位':'4～12 格，每格最多 10 个字')+'</small><div></div><p></p><footer><button data-act="reset">'+(people?'清空名单':'恢复默认')+'</button><button data-act="add">＋ 添加</button><button data-act="save">保存</button></footer>';
 const box=dialog.querySelector('div'),msg=dialog.querySelector('p');
 function list(){box.innerHTML=rows.map((o,i)=>'<label>'+(i+1)+'<input maxlength="10" placeholder="'+(people?'朋友昵称':'转盘文字')+'" value="'+esc(o.text)+'"><button data-act="del" data-k="'+i+'">−</button></label>').join('');msg.textContent=''}
 function names(a){r.names=a;r.seats=a.map((_,j)=>j);r.turn=0;r.shields=a.map((_,j)=>rows[j].shield||0);r.result=null;r.last=null;save('names',a);save('shields',r.shields);update(u)}
 dialog.addEventListener('close',()=>dialog.remove());
 dialog.onclick=e=>{
  const b=e.target.closest('[data-act]');if(!b)return;
  [...box.querySelectorAll('input')].forEach((input,i)=>rows[i].text=input.value.trim());
  switch(b.dataset.act){
   case 'close':return dialog.close();
   case 'del':if(rows.length<=min){msg.textContent='至少保留 '+min+' 项';return}rows.splice(+b.dataset.k,1);break;
   case 'reset':if(people){names([]);return dialog.close()}rows=defaults(r.mode).map(text=>({text}));break;
   case 'add':if(rows.length>=max){msg.textContent='最多 '+max+' 项';return}rows.push({text:''});list();box.lastChild.querySelector('input').focus();return;
   case 'save':{
    const a=rows.map(o=>o.text);
    if(a.some(t=>!t)||people&&new Set(a).size!==a.length){msg.textContent='请填完整，昵称不能重复';return}
    if(people)names(a);else cmd(u,'edit',a);
    return dialog.close()
   }
  }
  list()
 };
 list();dialog.showModal()
}
function update(u){
 const {r,panel,me,q,spinBtn}=u,local=r.local,actor=can(r,me),admin=r.dealer===me,z=r.result,busy=!!r.spin,locked=busy||z&&!z.resolved;
 const name=i=>esc(r.names[i]||'你'),who=name(r.turn);
 if(local)document.querySelector('#playerCountLabel').dataset.wheel=r.names.length?'玩家 '+r.names.length:'单机';
 if(local)q('.wNames').innerHTML='<button data-w="names" '+(locked?'disabled':'')+'>'+(r.names.length?'当前轮到　<b>'+who+'</b>'+(r.shields[r.turn]?'　免死×1':'')+'　'+(r.turn+1)+' / '+r.names.length+'　›':'单机轮流 · 点击可加朋友昵称　›')+'</button>';
 else q('.wNames').innerHTML=r.seats.map(i=>'<button data-player="'+i+'" class="'+(i===me?'txMe ':'')+(i===r.turn?'txDealer':'')+'" '+(i===me?'disabled':'')+'><b><span>'+name(i)+'</span>'+(i===me?'<em>我</em>':'')+'</b><small>'+(r.shields[i]?'<i>免死×1</i>':r.last?.includes(i)?'刚喝':i!==r.turn?'待轮':busy?'转动中':z?.resolved?'免喝':'当前回合')+'</small></button>').join('');
 q('.wModes').innerHTML=titles.map((s,i)=>'<button data-w="mode" data-i="'+i+'" aria-pressed="'+(i===r.mode)+'" '+(!admin||locked?'disabled':'')+'>'+s+'</button>').join('')+'<button data-w="edit" '+(!admin||locked?'disabled':'')+'>编辑</button>';
 spinBtn.disabled=!actor||!!locked||!u.loaded;
 spinBtn.textContent=busy?'转动中':!actor?'等待':'开转';
 q('[data-w=random]').disabled=!actor||!!locked;
 q('[data-w=next]').disabled=busy||!actor;
 const ctl=(op,text,i='')=>'<button data-w="'+op+'" data-i="'+i+'">'+text+'</button>';
 let line=busy?'转动中…':!actor?'等待 '+who+' 开转…':!local&&r.turn!==me?'轮到 '+who+' · 可代转':'轻拨外环甩转，或点中心开转',actions='';
 if(z){
  const target=z.targets.map(name).join('、');
  const caption=esc(z.title.replaceAll('免杯','免喝'));
  line='<strong data-caption="'+caption+'">'+caption+'</strong> ';
  if(z.guard!=null){
   line+=name(z.guard)+' · 使用免死金牌抵消？';
   if(local||me===z.guard||admin&&!parent.partyPresent(z.guard))actions=ctl('shield','使用金牌',1)+ctl('shield','保留',0)
  }else if(z.resolved)line+=esc(z.message);
  else{
   line+=z.question?esc(z.question):z.pick?esc(z.message):esc(z.prefix||'')+target+' 喝 '+z.unit;
   if(actor){
    if(z.pick)actions=r.seats.filter(j=>j!==r.turn&&!z.targets.includes(j)).map(j=>ctl('pick',name(j),j)).join('');
    else actions=(z.question?ctl('change','换一题'):'')+ctl('confirm',z.targets.length&&!local?'确认记 '+z.unit:z.targets.length?'确认完成':'已完成');
    actions+=ctl('skip','跳过')
   }
  }
 }
 const result=q('.wResult');
 result.innerHTML='<div>'+line+'</div>'+(actions?'<section>'+actions+'</section>':'');
 result.classList.toggle('wWon',!!z);
 if(z?.guard!=null&&(local||me===z.guard||admin&&!parent.partyPresent(z.guard))&&!q('.wShield')){
  const d=document.createElement('dialog');d.className='w243Dialog wShield';d.innerHTML='<header><strong>免死金牌</strong><button data-w="shield" data-i="0">×</button></header><p>'+name(z.guard)+' · 使用免死金牌抵消？</p><footer>'+actions+'</footer>';panel.append(d);d.showModal()
 }else if(z?.guard==null)q('.wShield')?.remove();
 if(u.loaded)animate(u)
}
function installView(u,disk){
 const {panel,q,r}=u,area=q('.wSpace'),tools=q('.wTools'),toggle=q('.wExpand');
 const narrow=matchMedia('(max-width:599px)');
 let zoom,phone,timer;
 function resize(){
  if(!panel.isConnected){obs.disconnect();if(!document.querySelector('.wImmersive'))window.frameElement?.removeAttribute('data-wheel-large');return}
  if(phone!==narrow.matches){
   phone=narrow.matches;
   zoom=clamp(Math.round(Number(read(phone?'phone':'large',100)))||100,75,phone?130:160);
   tools.classList.remove('expanded')
  }
  const h=area.clientHeight,w=area.clientWidth;
  if(!h||!w)return;
  const d=Math.round(Math.min(w-4,h*.91)*zoom/100);
  // Keep the ratchet and winning sector in view at high magnifications.
  const top=Math.max(Math.round(d*.024),Math.round((h-d)/2));
  disk.style.cssText='width:'+d+'px;top:'+top+'px;left:'+Math.round((w-d)/2)+'px;--cap:'+d*.062+'px';
  for(const b of tools.querySelectorAll('output'))b.textContent=zoom+'%';
  q('[data-view=less]').disabled=zoom<=75;
  q('[data-view=more]').disabled=zoom>=(phone?130:160);
  if(u.loaded&&!u.moving)draw(u,r.angle,1100,r.result?.index)
 }
 const obs=new ResizeObserver(resize);
 obs.observe(area);obs.observe(panel);
 function collapse(){tools.classList.remove('expanded');clearTimeout(timer)}
 panel.addEventListener('pointerdown',e=>{if(!tools.contains(e.target))collapse()});
 tools.onclick=e=>{
  const op=e.target.closest('[data-view]')?.dataset.view;if(!op)return;
  if(op==='large'){
   const on=panel.classList.toggle('wImmersive');
   toggle.textContent=on?'退出大盘':'大盘';toggle.setAttribute('aria-pressed',String(on));
   if(window.frameElement)window.frameElement.toggleAttribute('data-wheel-large',on);
   collapse();resize();return
  }
  if(op!=='expand'){
   zoom=op==='reset'?100:clamp(zoom===75?80:zoom+(op==='more'?10:-10),75,phone?130:160);
   save(phone?'phone':'large',zoom);resize()
  }
  if(phone){tools.classList.add('expanded');clearTimeout(timer);timer=setTimeout(collapse,3500)}
 };
 obs.observe(document.documentElement);resize()
}
function open(hub,round,ctx){
 const r=round||solo||(solo={uid:crypto.randomUUID(),dealer:0},init(solo,true),solo);
 const {me,nm,send}=ctx;
 hub.innerHTML='<div class="wTop"><button data-do="home">‹ 大厅</button><h2>喝酒大转盘</h2><small class="wStamp">v243.1</small>'+(r.local?'':'<button data-board101>查看累计榜 ›</button>')+'</div><section class="wPanel lmFelt"><div class="wNames '+(r.local?'':'plBar txSeats')+'" style="--cols:'+r.seats.length+'"></div><div class="wModes"></div><div class="wSpace"><div class="wDisk"><canvas></canvas><img class="wRuby" src="'+images[1].src+'"><button data-w="spin" disabled>开转</button></div><div class="wTools"><div><button data-view="expand" aria-label="调节缩放"><output></output></button><button data-view="less" aria-label="缩小">−</button><button data-view="reset" aria-label="恢复原大"><output></output></button><button data-view="more" aria-label="放大">＋</button></div><button class="wExpand" data-view="large" aria-pressed="false">大盘</button></div></div><div class="wResult" role="status"></div><div class="wBottom"><button data-w="random">随机点名</button><button data-w="next">下一位</button></div></section><div class="wLegal">仅供熟人娱乐 · 自愿参与，可换水或跳过</div>';
 const panel=hub.querySelector('.wPanel'),q=s=>panel.querySelector(s);
 const u=ui={...ctx,r,panel,q,canvas:q('canvas'),pointer:q('.wRuby'),spinBtn:q('[data-w=spin]')};
 if(!r.local)TablePlayers.bind(panel,r,{nm,send});
 panel.addEventListener('click',e=>{
  const b=e.target.closest('[data-w]');if(!b||b.disabled)return;
  const op=b.dataset.w;DiceAudio.unlock();
  if(op==='edit'||op==='names')return editor(u,op==='names');
  if((op==='next'||op==='random')&&!r.names.length)return editor(u,true);
  if(op==='shield')q('.wShield')?.remove();
  cmd(u,op,+b.dataset.i)
 });
 const disk=q('.wDisk');let swipe;
 disk.onpointerdown=e=>{
  if(e.target.closest('button')||u.spinBtn.disabled)return;
  const b=disk.getBoundingClientRect(),x=e.clientX-b.left-b.width/2,y=e.clientY-b.top-b.height/2;
  if(Math.hypot(x,y)<b.width*.22)return;
  DiceAudio.unlock();disk.setPointerCapture(e.pointerId);swipe={x:e.clientX,y:e.clientY,t:e.timeStamp,id:e.pointerId}
 };
 disk.onpointercancel=()=>swipe=null;
 disk.onpointerup=e=>{
  if(!swipe||swipe.id!==e.pointerId)return;
  const d=Math.hypot(e.clientX-swipe.x,e.clientY-swipe.y);
  if(d>17&&!u.spinBtn.disabled)cmd(u,'spin',d/Math.max(16,e.timeStamp-swipe.t)/1.8);
  swipe=null
 };
 installView(u,disk);
 update(u);
 ready.then(()=>{if(ui!==u||!panel.isConnected)return;u.loaded=true;panel.classList.add('wLoaded');update(u)})
}
document.addEventListener('click',e=>{
 if(ui?.r.local&&ui.panel.isConnected&&e.target.closest('#playerToggleBtn')){
  e.stopImmediatePropagation();if(!ui.q('[data-w=names]').disabled)editor(ui,true)
 }
},true);
window.Wheel243={open,receive,init};
})();
