(()=>{
'use strict';
const names=['闪电','桃子','追风','阿福','小满','乌龙'],colors=['#dc323a','#d23689','#2156c2','#b67103','#007560','#7344b7'];
const tag=i=>(i+1)+names[i],pick=(r,i)=>r.answers[i]?.pick;
const rank=(r,i)=>r.order.indexOf(pick(r,i))+1;
function cost(r,i){
 const place=rank(r,i);
 return place<=1?0:place===6&&!r.mode?2:1
}
const valid=x=>Number.isFinite(x?.startAt)&&Array.isArray(x.order)&&x.order.length===6&&names.every((_,i)=>x.order.includes(i));
const subtitle=m=>'选一匹马 · '+(m?'未中 1 口':'未中 1 口 · 第 6 名 2 口');
const preview=m=>['选一匹马','闸门开启',m?'基础 1 口':'垫底翻倍罚','可以多人同选一匹。六匹马胜率相同，标签只是风格。','全员提交后倒数开跑，青金框标出你选的马。','冠军和跳过者免喝，'+(m?'第 2～6 名喝 1 口。':'第 2～5 名喝 1 口，第 6 名喝 2 口。')];
const settings=()=>'<fieldset class="rcRules"><legend>改桌规 · 结算</legend><select id="mode" aria-label="赛马结算"><option value="0">垫底翻倍罚</option><option value="1">基础 1 口</option></select><small>冠军、跳过免喝 · 其余喝 1 口<br>开启翻倍时，第 6 名喝 2 口</small></fieldset>';
const icon=()=>'<span class="rcPortrait"></span>';
let loading,course,runners,dirt;
function texture(){
 const a=document.createElement('canvas');a.width=512;a.height=512;
 const g=a.getContext('2d');
 let seed=42;
 const rand=()=>((seed=Math.imul(seed,1664525)+1013904223>>>0)/4294967296);
 for(let i=0;i<93000;i++){
  const x=rand()*512,y=rand()*512;
  g.fillStyle=rand()>.52?'#ffe4a84a':'#52260448';
  g.fillRect(x,y,rand()*3,.6+rand())
 }
 for(let i=0;i<960;i++){
  const x=rand()*512,y=rand()*512;
  g.fillStyle='#38190324';g.beginPath();g.ellipse(x,y,rand()*6,rand()*2,.04,0,7);g.fill()
 }
 return a
}
function preload(){
 if(!loading)loading=Promise.all(['stride','course','field'].map(async name=>{
  const im=new Image();im.src='race240/'+name+'.webp?v=240';await im.decode();return im
 })).then(([sheet,bg])=>{
  course=bg;dirt=texture();
  // Preserve the six photographed poses. Separate warm coat and blue silks by chroma.
  runners=colors.map((_,i)=>{
   const c=document.createElement('canvas');c.width=sheet.width;c.height=sheet.height;
   const g=c.getContext('2d');g.drawImage(sheet,0,0);
   const pixels=g.getImageData(0,0,c.width,c.height),p=pixels.data;
   const silk=[[1,.11,.08],[1,.16,.62],[.12,.42,1],[1,.83,.08],[.05,1,.71],[.68,.24,1]][i];
   for(let k=0;k<p.length;k+=4){
    if(!p[k+3])continue;
    let a=p[k],b=p[k+1],d=p[k+2];
    if(d>a+24&&d>b+16){
     for(let j=0;j<3;j++)p[k+j]=a+(d-a)*silk[j]*1.32
    }else if(a>d+9){
     const l=a*.5+b*.35+d*.15;
     const rgb=[[a,b,d],[l*1.45+55,l*1.43+53,l*1.39+51],[l*.46,l*.43,l*.43],[a*1.32,b*1.65,d*1.5],[a*.64,b*.55,d*.59],[l*1.1,l*1.12,l*1.17]][i];
     p.set(rgb,k)
    }
   }
   g.putImageData(pixels,0,0);return c
  })
 }).catch(()=>{loading=null});
 return loading
}
for(const type of ['click','touchend'])document.addEventListener(type,()=>{
 if(document.querySelector('.rcBoard,.rcRules'))DiceAudio.unlock()
},{passive:true,capture:true});
function sound(event,pace=0,step=0){
 if(document.hidden||window.replayingTable||typeof Sound!=='undefined'&&Sound.muted)return;
 const c=DiceAudio.unlock();if(!c)return;
 const out=c.createGain();out.gain.value=.77;out.connect(c.destination);
 function hit(f,end,s,v,delay=0,noise=false,pan=0){
  const t=c.currentTime+delay,g=c.createGain(),o=noise?c.createBufferSource():c.createOscillator();
  if(noise){
   const buf=c.createBuffer(1,Math.ceil(c.sampleRate*s),c.sampleRate),arr=buf.getChannelData(0);
   for(let j=0;j<arr.length;j++)arr[j]=(Math.random()*2-1)*(s>1?.78+.22*Math.sin(j/c.sampleRate*18):1);
   const filter=c.createBiquadFilter();filter.type='bandpass';filter.frequency.value=f;filter.Q.value=s>1?2:.85;
   o.buffer=buf;o.connect(filter).connect(g)
  }else{o.frequency.setValueAtTime(f,t);o.frequency.exponentialRampToValueAtTime(end,t+s);o.connect(g)}
  g.gain.setValueAtTime(.0001,t);g.gain.exponentialRampToValueAtTime(v,t+(s>1?.19:.004));
  if(s>1)g.gain.setValueAtTime(v*.65,t+s*.64);
  g.gain.exponentialRampToValueAtTime(.0001,t+s);
  if(pan&&c.createStereoPanner){const p=c.createStereoPanner();p.pan.value=pan;g.connect(p).connect(out)}else g.connect(out);
  o.start(t);o.stop(t+s)
 }
 if(event==='gate'){
  for(const d of [0,.072,.14]){hit(2050,0,.28,.18,d,true);hit(265,65,.16,.12,d)}
  for(const f of [1110,1640,2620])hit(f,f*.997,.81,.047,.09)
 }
 if(event==='count')hit(740,725,.13,.07);
 if(event==='pass')hit(430,760,.22,.036);
 if(event==='hoof'){
  // Stagger dirt impacts across the pack, with a quiet late reflection on the straight.
  for(const [j,delay] of [0,.063,.179,.245,.316].entries()){
   const d=(delay+.009*Math.sin(step*4+j*8))*(1-.17*pace)+.012;
   const vol=[1,.52,.83,.45,.3][j],side=Math.sin(j*7+step)*.58;
   hit(117+16*Math.sin(step+j),43,.125,.12*vol,d,false,side);
   hit(230+j*37,0,.137,.36*vol,d,true,side);
   hit(1350+j*107,0,.09,.07*vol,d+.007,true,side);
   if(pace>.15)hit(460,0,.2,.052*pace*vol,d+.083,true,-side)
  }
 }
 if(event==='crowd'||event==='finish'){
  for(const f of [560,910,1460,2380])hit(f,0,event==='finish'?2:3.6,event==='finish'?.106:.023+pace*.014,0,true)
 }
 if(event==='finish')for(const [j,f] of [1350,2010,3210].entries())hit(f,f*.997,1.35,.102/(1+j),.018*j)
}
// Relative gaps in camera space. Each column follows one authoritative finishing place.
const splits=[
 [2,0,0,0,0,0,0],[4,42,51,66,30,23,14],[6,72,88,77,59,31,43],
 [8,107,91,98,74,56,40],[10,114,119,130,90,62,73],
 [12,143,151,140,116,98,87],[14,162,171,154,133,110,118],
 [16,184,171,158,144,130,114]
];
const clamp=x=>Math.max(0,Math.min(1,x)),smooth=x=>clamp(x)**2*(3-2*clamp(x));
function positions(t,order){
 const j=splits.findIndex(s=>s[0]>=t),b=splits[j<0?splits.length-1:j],a=j>0?splits[j-1]:b;
 const u=smooth((t-a[0])/(b[0]-a[0]||1));
 return names.map((_,i)=>{const k=order.indexOf(i)+1;return a[k]+u*(b[k]-a[k])})
}
// The sprite atlas is 840px wide. These are the rightmost muzzle pixels (+ half a pixel).
const noses=[365.5,368.5,356.5,345.5,350.5,351.5];
function project(w,elapsed,finishOrder){
 const t=Math.min(elapsed,splits.at(-1)[0]),run=Math.max(0,t-2);
 const pos=positions(t,finishOrder),bend=Math.sin(Math.PI*smooth((run-2)/6));
 const start=.35*w+Math.sin(run*1.4)*bend*4,unit=w*.48/184;
 const nose=pos.map(v=>start+v*unit);
 const lineX=.83*w+Math.max(0,14-run)*156;
 const touched=nose[finishOrder[0]]+1e-6>=lineX;
 return {t,run,bend,nose,lineX,touched,order:names.map((_,i)=>i).sort((a,b)=>nose[b]-nose[a]||a-b)}
}
function paint(canvas,view,mine,age){
 const {t,run,bend,nose,order}=view;
 const w=canvas.clientWidth,h=canvas.clientHeight;if(!w||!h||!runners)return;
 const scale=Math.min(devicePixelRatio,1.75);
 if(canvas.width!==Math.round(w*scale)||canvas.height!==Math.round(h*scale)){canvas.width=Math.round(w*scale);canvas.height=Math.round(h*scale)}
 const g=canvas.getContext('2d');g.setTransform(scale,0,0,scale,0,0);
 const drift=smooth((age-.1)/.77),speed=run+drift*.064,dist=speed*172;
 const zoom=smooth((t-10)/5),compact=canvas.closest('.txDone')!==null;
 const step=h*.125,far=h*.164,curve=x=>h*(.022*(1-x/w)+bend*(.38*(x/w-.59)**2-.045+.05*(x/w-.5)));
 const ground=(x,l)=>far+curve(x)+step*l;
 const box=(x,y,a,b,col)=>{g.fillStyle=col;g.fillRect(x,y,a,b)};
 const line=(x,y,l,m,c,s)=>{g.strokeStyle=c;g.lineWidth=s;g.beginPath();g.moveTo(x,y);g.lineTo(l,m);g.stroke()};
 g.save();g.translate(w/2,h*.1);g.rotate(-.039*bend);g.translate(-w/2,-h*.1);
 g.drawImage(course,-dist*.081-12-bend*18,-h*(.036+.03*zoom),w+264+zoom*50,h*.33);
 g.restore();
 const sand=g.createLinearGradient(0,far,0,h);
 sand.addColorStop(0,'#a07340');sand.addColorStop(.2,'#d6a76a');sand.addColorStop(.75,'#bf8548');sand.addColorStop(1,'#8d572f');
 g.beginPath();g.moveTo(0,h);for(let x=0;x<=w+6;x+=6)g.lineTo(x,ground(x,0));g.lineTo(w,h);g.fillStyle=sand;g.fill();
 g.save();g.clip();
 for(let j=0;j<8;j++){
  const dy=h/8,tw=340+j*22,off=dist*(.75+j*.09)%tw;
  for(let left=-off;left<w;left+=tw)g.drawImage(dirt,0,j*64,512,64,left,j*dy,tw+.5,dy+.5)
 }
 g.restore();
 function fence(l){
  const gap=l?72:46;
  for(let x=gap-dist*(l?1.35:.84)%gap;x<w;x+=gap){
   const y=ground(x,l);line(x,y,x+10,y+4,'#2418044a',3);box(x,y-13,4,15,'#fcf7db')
  }
  for(const [dy,c] of [[-9,'#787762'],[-12,'#fffce8']]){
   g.beginPath();g.strokeStyle=c;g.lineWidth=3;
   for(let x=0;x<=w+8;x+=8)g.lineTo(x,ground(x,l)+dy);
   g.stroke()
  }
 }
 fence(0);
 const finish=view.lineX-drift*10;
 if(finish<w){
  const y=ground(finish,0),tile=step/9;
  for(let j=0;j<54;j++)for(let k=0;k<2;k++){
   box(finish+k*5,y+j*tile,5,tile+.5,(j+k)%2?'#fffcea':'#19191d')
  }
  box(finish,y-26,5,27,'#f6f4ed');box(finish-5,y-30,16,10,'#172435');box(finish+5,y-28,4,4,'#fa523c')
 }
 const behind=Math.max(...nose)>w-82;
 const labels=[];
 for(let i=0;i<6;i++){
  // Widen the photo finish around the winning nose without changing the ratios of the gaps.
  const place=order.indexOf(i),x=compact?view.lineX-(view.lineX-nose[i])*2.55:nose[i],y=ground(x,.86+i);
  const size=Math.min(x*.98,Math.min(step*(compact?2.13:1.91),w*.34)*(.84+i*.032+zoom*.08));
  const gate=w*.35-dist;
  if(gate>-10){
   box(gate-size,y-step,size+4,step,'#183d33');box(gate-size,y-step,size+4,3,'#d5e4dc')
  }
  for(const k of [1,.68]){
   g.fillStyle=k===1?'#3318074c':'#31130355';g.beginPath();g.ellipse(x-size*.49,y,size*.44*k,step*.092*k,-.04,0,7);g.fill()
  }
  if(speed>0)for(let k=0;k<17+zoom*18;k++){
   const f=(speed*2.23+k*.179+i*.3)%1;
   const dx=x-size*(.65+.65*f+.055*Math.sin(k)),dy=y-step*f*(1-f)*(1.25+k%6*.31);
   g.globalAlpha=(1-f)*.72;
   g.fillStyle=k%4?'#ffdda4':'#5c3618';const radius=.55+k%5*.48+f*.95;g.beginPath();g.arc(dx,dy,radius,0,7);g.fill()
  }
  g.globalAlpha=1;
  const stride=speed*12+2.4*Math.max(0,speed-8)**2/12+i*1.7;
  const frame=t<2?2:Math.floor(stride)%6;
  const sy=[0,0,334,334,680,680][frame],sh=[330,331,343,340,342,342][frame];
  const ratio=size/650,anchor=noses[frame]*768/420;
  const top=y-(t<2?0:Math.sin(stride*Math.PI/3)*size*.012)-size*(.503+[.024,0,0,.026,-.003,0][frame]);
  g.drawImage(runners[i],frame%2*420,sy*560/1024,420,sh*560/1024,x-anchor*ratio,top,768*ratio,sh*ratio);
  if(gate>-10){
   const a=clamp(1-speed*6);
   box(gate,y-step,5,step,'#eee7c9');for(let j=0;j<5;j++)box(gate-22*a,y-j*step/5,23*a,3,'#fff2bf')
  }
  const fs=compact?8:12;
  g.font='900 '+fs+'px system-ui';g.textAlign='center';
  box(x-size*.52,top+size*.18,fs+2,fs+2,colors[i]);g.fillStyle='white';g.fillText(i+1,x-size*.52+fs/2+1,top+size*.18+fs);
  if(compact||age>=0)continue;
  const bw=i===mine?75:65,bh=19;
  // Put the nameplate alongside the horse so it cannot hide the next rider.
  const left=behind?x-size-3-bw:x+5;
  labels.push([i,Math.min(w-bw-2,Math.max(2,left)),y-step*.69,bw,bh,place])
 }
 fence(6.45);
 for(const [i,x,y,bw,bh,p] of labels){
  g.beginPath();g.roundRect(x,y,bw,bh,6);g.fillStyle=i===mine?'#004e43':'#071e20df';g.fill();g.lineWidth=i===mine?2:1;g.strokeStyle=i===mine?'#ffed85':'#ffffff99';g.stroke();
  g.font='bold 11px system-ui';g.fillStyle=i===mine?'#83ffec':'white';g.fillText((i===mine?'◆ ':'')+tag(i)+(t<2?'':' · '+(p+1)+'位'),x+bw/2,y+bh*.72)
 }
 if(age>=.08){
  if(age<.26)box(0,0,w,h,'rgba(255,255,255,'+(.43*(.26-age)/.18)+')');
  for(let j=0;j<58;j++)box((j*79.23+Math.sin(j)*29+30)%w,(age-.08)*h*(.16+j%9*.08)-j%6*11,3,6,['#fbe684','#fff','#ef435a','#43f4cf'][j%4])
 }
}
function table(hub,r,{header,actions,me,nm,send,addLink101}){
 const n=r.seats.length,selected=pick(r,me),ready=!!r.answers[me];
 const seats=done=>r.seats.map(i=>{
  const v=pick(r,i),p=done?rank(r,i):0;
  const status=!r.answers[i]?(r.done?'未选':'待选'):v===null?'跳过':done?(p===1?'猜中·免喝':p===6?'垫底·'+cost(r,i)+'口':'喝1口'):r.done?'<i style="background:'+colors[v]+'"></i>押'+tag(v):'已选';
  return '<button data-player="'+i+'" class="'+(i===me?'txMe ':'')+(p===1?'rcWin':p===6?'rcLast':'')+'" '+(i===me?'disabled':'')+'><b><span>'+nm(i)+'</span>'+(i===me?'<em>我</em>':'')+'</b><small>'+status+'</small></button>'
 }).join('');
 const card=(name,i)=>{
  const supporters=r.seats.filter(j=>pick(r,j)===i);
  return '<button class="rcPick '+(selected===i?'rcChosen':'')+'" data-horse="'+i+'" style="--silk:'+colors[i]+';--pos:'+i%3*50+'% '+Math.floor(i/3)*100+'%" '+(ready?'disabled':'')+'><span></span><i>'+(i+1)+'</i><b>'+name+'<em>'+['爆发','灵巧','追击','耐力','稳健','逆袭'][i]+'型</em></b><small>'+(supporters.length?supporters.map(nm).join('、')+'<span>'+supporters.length+'人</span>':'暂无人选')+'</small></button>'
 };
 const choices='<div class="rcChoices">'+names.map(card).join('')+'</div><div class="rcFoot"><span>已提交 '+Object.keys(r.answers).length+'/'+n+' · 齐后倒数开跑</span><button data-horse="-1" '+(ready?'disabled':'')+'>跳过 / 弃权</button></div>';
 const track='<div class="rcScene"><canvas></canvas><strong></strong></div><div class="rcRank"></div>';
 hub.innerHTML=header+'<section class="txTable lmFelt rcBoard"><span class="lmVersionStamp">v240.1</span><div class="plBar txSeats" style="--cols:'+(n<=5?n:Math.ceil(n/2))+'">'+seats(false)+'</div>'+(r.done?track:choices)+'</section><div class="rcNote">自愿参与，可换水或跳过</div>';
 const b=hub.querySelector('.rcBoard'),q=s=>b.querySelector(s);
 TablePlayers.bind(b,r,{nm,send});
 const assets=preload();
 if(!r.done){
  b.addEventListener('click',e=>{
   const el=e.target.closest('[data-horse]');if(!el||el.disabled||ready)return;
   el.classList.add('rcChosen');b.querySelectorAll('[data-horse]').forEach(a=>a.disabled=true);
   const id=+el.dataset.horse;send('racePick',id<0?null:id,r)
  });
  return
 }
 const winner=r.order[0],last=r.order[5];
 const headline=(winner+1)+' 号 '+names[winner]+' 夺冠！';
 const title='<div class="rcTitle"><b data-title="'+headline+'">'+headline+'</b><small>第 6 名 · '+tag(last)+' · '+(r.mode?1:2)+' 口</small></div>';
 const panel=()=>{
  b.classList.add('txDone');q('.txSeats').innerHTML=seats(true);
  hub.querySelector('.rcNote').outerHTML='<section class="rcBill"><b>本轮结果 · '+n+' 人'+(n>2?' · 可滑动':'')+'</b><div>'+r.seats.map(i=>{
   const p=rank(r,i),s=cost(r,i);
   return '<div class="'+(p===6?'rcLast':p===1?'rcWin':'')+'"><span>'+nm(i)+'</span><span>'+(p?tag(pick(r,i))+' · '+(p===6?'垫底':p===1?'猜中':'未中'):'跳过')+'</span><b>'+(s?'喝 '+s+' 口':'免喝')+'</b></div>'
  }).join('')+'</div><small>自愿参与，可换水或跳过 · 按结算累计</small></section>'+actions();
  addLink101(hub.querySelector('.rcBill'))
 };
 const scene=q('.rcScene'),canvas=q('canvas'),call=q('.rcScene strong');
 let previous='',phase='',beat=0,group=0,crowd=2,contact=null,finished=false;
 function tick(){
  if(!b.isConnected)return;
  const now=(Date.now()-r.startAt)/1000;
  if(!canvas.clientWidth||!canvas.clientHeight){requestAnimationFrame(tick);return}
  const view=project(canvas.clientWidth,now,r.order),{order,t,touched}=view;
  if(touched&&contact===null)contact=now>18?now-1.3:now;
  const age=touched?now-contact:-1;
  const next=t<2?'起跑倒数 '+Math.min(3,Math.ceil((2-t)*1.5)):t<4?'开闸加速':t<10?'弯道拉锯':'最后冲刺 · 胜负一线！';
  if(phase!==next){
   phase=next;call.textContent=next;call.className=t>=10?'rcSprint':'';
   if(t<4)sound(t<2?'count':'gate')
  }
  if(age>=.08&&call.isConnected){
   call.remove();scene.insertAdjacentHTML('afterbegin',title);
   if(age<1.2)sound('finish')
  }
  const pace=smooth((t-10)/5);
  if(!touched&&t>=crowd){sound('crowd',pace);crowd=t+2.7}
  if(!touched&&t>=2&&t>=beat){sound('hoof',pace,group++);beat=t+6/(12+2.4*pace)}
  if(previous!==order.join('')||t>=2&&!b.dataset.order){
   if(t>=4&&t<10&&previous[0]!=order[0])sound('pass');
   previous=order.join('');
   if(t>=2)b.dataset.order=previous;
   q('.rcRank').innerHTML=t<2?'各就各位':order.map((i,p)=>'<span class="'+(i===selected?'rcMine':'')+'">'+tag(i)+(p===5?'垫底':'')+'</span>').join('›')
  }
  if(age>=1.24&&!finished){finished=true;panel()}
  paint(canvas,view,selected,age);
  if(!finished)requestAnimationFrame(tick)
  else{
   const ro=new ResizeObserver(()=>{if(!canvas.isConnected)return ro.disconnect();paint(canvas,project(canvas.clientWidth,now,r.order),selected,1.24)});ro.observe(canvas)
  }
 }
 assets.then(async()=>{if(!runners)await preload();tick()})
}
window.Race240={table,cost,settings,preview,subtitle,valid,preload,icon}
})();
