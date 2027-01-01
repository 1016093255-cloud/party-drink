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
function sound(event){
 if(document.hidden||window.replayingTable||typeof Sound!=='undefined'&&Sound.muted)return;
 const c=DiceAudio.unlock();if(!c)return;
 function hit(f,end,s,v,delay=0,noise=false){
  const t=c.currentTime+delay,g=c.createGain(),o=noise?c.createBufferSource():c.createOscillator();
  if(noise){
   const buf=c.createBuffer(1,Math.ceil(c.sampleRate*s),c.sampleRate),arr=buf.getChannelData(0);
   for(let j=0;j<arr.length;j++)arr[j]=Math.random()*2-1;
   const filter=c.createBiquadFilter();filter.type='bandpass';filter.frequency.value=f;
   o.buffer=buf;o.connect(filter).connect(g)
  }else{o.frequency.setValueAtTime(f,t);o.frequency.exponentialRampToValueAtTime(end,t+s);o.connect(g)}
  g.gain.setValueAtTime(.0001,t);g.gain.exponentialRampToValueAtTime(v,t+(s>1?.24:.006));g.gain.exponentialRampToValueAtTime(.0001,t+s);
  g.connect(c.destination);o.start(t);o.stop(t+s)
 }
 if(event==='gate'){hit(2300,0,.39,.25,0,true);hit(190,48,.24,.18);hit(1110,1100,.6,.07)}
 if(event==='count')hit(740,725,.13,.07);
 if(event==='pass')hit(450,870,.17,.038);
 if(event==='hoof')for(const d of [0,.045,.103]){hit(175,54,.098,.106,d);hit(750,0,.077,.12,d,true)}
 if(event==='crowd')for(const f of [620,1260,1770])hit(f,0,3,.065,0,true);
 if(event==='finish'){hit(1300,1290,1,.09);hit(1850,1820,.82,.046,.09);hit(290,62,.42,.1,.5);sound('crowd')}
}
// Shared elapsed time, not frame counts. Columns are finish places, not horse numbers.
const splits=[
 [1.5,0,0,0,0,0,0],[2.4,42,65,89,24,52,8],[3.2,79,100,48,56,6,30],
 [4.1,113,66,89,50,40,1],[5,82,105,132,64,4,33],[6.1,134,146,109,58,45,13],
 [7.45,154,165,149,94,25,55],[8.5,184,174,158,114,78,48],[9.7,202,192,176,132,96,66]
];
const clamp=x=>Math.max(0,Math.min(1,x));
function positions(t,order){
 const j=splits.findIndex(s=>s[0]>=t),a=splits[Math.max(0,j-1)],b=splits[j<0?splits.length-1:j];
 const u=j<0?1:clamp((t-a[0])/(b[0]-a[0]||1)),ease=u*u*(3-2*u);
 return names.map((_,i)=>{const k=order.indexOf(i)+1;return a[k]+ease*(b[k]-a[k])})
}
function paint(canvas,t,pos,order,mine){
 const w=canvas.clientWidth,h=canvas.clientHeight;if(!w||!h||!runners)return;
 const scale=Math.min(devicePixelRatio,2);
 if(canvas.width!==Math.round(w*scale)||canvas.height!==Math.round(h*scale)){canvas.width=Math.round(w*scale);canvas.height=Math.round(h*scale)}
 const g=canvas.getContext('2d');g.setTransform(scale,0,0,scale,0,0);
 const speed=Math.max(0,t-1.5)-Math.max(0,t-8.5)*.89,dist=speed*278;
 const bend=Math.sin(Math.PI*clamp(speed/4.1)),zoom=clamp((t-5)/3),compact=h<300;
 const step=h*.122,far=h*.222,curve=x=>h*(.034*(1-x/w)+bend*(.28*(x/w-.58)**2-.025));
 const ground=(x,l)=>far+curve(x)+step*l;
 const box=(x,y,a,b,col)=>{g.fillStyle=col;g.fillRect(x,y,a,b)};
 const line=(x,y,l,m,c,s)=>{g.strokeStyle=c;g.lineWidth=s;g.beginPath();g.moveTo(x,y);g.lineTo(l,m);g.stroke()};
 g.drawImage(course,-dist*.13,0,w+310,h*.335);
 const sand=g.createLinearGradient(0,far,0,h);
 sand.addColorStop(0,'#a07340');sand.addColorStop(.2,'#d6a76a');sand.addColorStop(.75,'#bf8548');sand.addColorStop(1,'#8d572f');
 g.beginPath();g.moveTo(0,h);for(let x=0;x<=w+6;x+=6)g.lineTo(x,ground(x,0));g.lineTo(w,h);g.fillStyle=sand;g.fill();
 g.save();g.clip();
 for(let j=0;j<8;j++){
  const dy=h/8,tw=340+j*22,off=dist*(.75+j*.09)%tw;
  for(let left=-off;left<w;left+=tw)g.drawImage(dirt,0,j*64,512,64,left,j*dy,tw+.5,dy+.5)
 }
 g.restore();
 for(let i=0;i<540;i++){
  const z=(i*137%1249)/1249,x=(i*61.71-dist*(.81+z*.49)+4000*w)%w;
  box(x,ground(x,z*6),1+z,1,i%3?'#59270d29':'#ffeac74a')
 }
 function fence(l){
  const gap=l?72:46;
  for(let x=gap-dist*(l?1.35:.84)%gap;x<w;x+=gap){
   const y=ground(x,l);line(x,y,x+10,y+4,'#2418044a',3);box(x,y-13,4,15,'#fcf7db')
  }
  for(let x=0;x<w;x+=8)for(const [dy,c] of [[-9,'#787762'],[-12,'#fffce8']])line(x,ground(x,l)+dy,x+8,ground(x+8,l)+dy,c,3)
 }
 fence(0);
 const stepX=(w-38)/306,origin=l=>stepX*(102-l*4)+(1-clamp((t-6)/2))*l*5,finish=l=>origin(l)+stepX*(184+Math.max(0,8.5-t)*245);
 if(t>7.65){
  for(let j=0;j<54;j++)for(let k=0;k<2;k++){
   const z=j/9,x=finish(z)+k*5;box(x,ground(x,z),5,step/9+1,(j+k)%2?'#fffcea':'#19191d')
  }
  const x=finish(0),y=ground(x,0);box(x,y-33,5,34,'#f6f4ed');box(x-5,y-36,16,10,'#172435');box(x+5,y-34,4,4,'#fa523c')
 }
 const labels=[];
 for(let i=0;i<6;i++){
  const place=order.indexOf(i),x=origin(i)+stepX*pos[i],y=ground(x,.86+i);
  const size=Math.min(x*.98,Math.min(step*2.02,w*.34)*(.84+i*.032+zoom*.08));
  const gate=origin(i)-dist;
  if(gate>-10){
   box(gate-size,y-step,size+4,step,'#183d33');box(gate-size,y-step,size+4,3,'#d5e4dc')
  }
  g.fillStyle='#321b0e52';g.beginPath();g.ellipse(x-size*.48,y,size*.39,step*.077,-.04,0,7);g.fill();
  if(speed>0)for(let k=0;k<10+zoom*12;k++){
   const f=(speed*3.7+k*.179+i*.3)%1;
   box(x-size*(.65+.7*f),y-step*f*(.2+k%4*.12),1+k%4,1+k%3,k%3?'#ffe2ab88':'#67301496')
  }
  const frame=t<1.5?2:Math.floor(speed*15+Math.max(0,Math.min(3.5,t-5))*3+i*1.7)%6;
  const sy=[0,0,334,334,680,680][frame],sh=[330,331,343,340,342,342][frame];
  const nose=[668,676,653,632,642,643][frame],ratio=size/650;
  const top=y-size*(.503+[.024,0,0,.026,-.003,0][frame]);
  g.drawImage(runners[i],frame%2*420,sy*560/1024,420,sh*560/1024,x-nose*ratio,top,768*ratio,sh*ratio);
  if(gate>-10){
   const a=clamp(1-speed*6);
   box(gate,y-step,5,step,'#eee7c9');for(let j=0;j<5;j++)box(gate-22*a,y-j*step/5,23*a,3,'#fff2bf')
  }
  const fs=compact?9:12;
  g.font='900 '+fs+'px system-ui';g.textAlign='center';
  box(x-size*.52,top+size*.18,fs+2,fs+2,colors[i]);g.fillStyle='white';g.fillText(i+1,x-size*.52+fs/2+1,top+size*.18+fs);
  const bw=compact?54:73,bh=compact?14:20;
  // Put the nameplate alongside the horse so it cannot hide the next rider.
  const left=x+8+bw<w-8?x+8:x-size-5-bw;
  labels.push([i,Math.min(w-bw-2,Math.max(2,left)),y-step*.69,bw,bh,place])
 }
 fence(6.15);
 for(const [i,x,y,bw,bh,p] of labels){
  g.beginPath();g.roundRect(x,y,bw,bh,6);g.fillStyle=i===mine?'#004e43':'#071e20df';g.fill();g.lineWidth=i===mine?2:1;g.strokeStyle=i===mine?'#ffed85':'#ffffff99';g.stroke();
  g.font='bold '+(compact?9:12)+'px system-ui';g.fillStyle=i===mine?'#83ffec':'white';g.fillText(tag(i)+(t<=1.5?'':' · '+(p+1)+'位'),x+bw/2,y+bh*.72)
 }
 if(t>=8.5){
  if(t<8.69)box(0,0,w,h,'rgba(255,255,255,'+(.7*(8.69-t)/.19)+')');
  for(let j=0;j<58;j++)box((j*79.23+Math.sin(j)*29+30)%w,(t-8.5)*h*(.16+j%9*.08)-j%6*11,3,6,['#fbe684','#fff','#ef435a','#43f4cf'][j%4])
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
 hub.innerHTML=header+'<section class="txTable lmFelt rcBoard"><span class="lmVersionStamp">v240</span><div class="plBar txSeats" style="--cols:'+(n<=5?n:Math.ceil(n/2))+'">'+seats(false)+'</div>'+(r.done?track:choices)+'</section><div class="rcNote">自愿参与，可换水或跳过</div>';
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
 let previous='',phase='',beat=0,finished=false;
 function tick(){
  if(!b.isConnected)return;
  const t=Math.min(9.9,(Date.now()-r.startAt)/1000),pos=positions(Math.min(t,9.7),r.order);
  const order=names.map((_,i)=>i).sort((a,b)=>pos[b]-pos[a]||a-b);
  const next=t<1.5?'起跑倒数 '+Math.min(3,Math.ceil((1.5-t)*2)):t<2?'开闸！':t<5?'弯道拉锯':t<8.5?'最后冲刺 · 胜负一线！':'冲线';
  if(phase!==next){
   phase=next;call.textContent=next;call.className=t>=5?'rcSprint':'';
   if(t<9.7)sound(t<1.5?'count':t<2?'gate':t<8.5?'crowd':'finish');
   if(t>=8.5){call.remove();scene.insertAdjacentHTML('afterbegin',title)}
  }
  if(t>=1.5&&t<8.5&&t>=beat){sound('hoof');beat=t+(t<5?.274:.19)}
  if(previous!==order.join('')||t>=1.5&&!b.dataset.order){
   if(t>2&&t<8.5&&previous[0]!=order[0])sound('pass');
   previous=order.join('');
   if(t>=1.5)b.dataset.order=previous;
   q('.rcRank').innerHTML=t<1.5?'各就各位':order.map((i,p)=>'<span class="'+(i===selected?'rcMine':'')+'">'+tag(i)+(p===5?'垫底':'')+'</span>').join('›')
  }
  if(t>=9.8&&!finished){finished=true;panel()}
  paint(canvas,Math.min(t,9.7),pos,order,selected);
  if(!finished)requestAnimationFrame(tick)
  else{
   const ro=new ResizeObserver(()=>{if(!canvas.isConnected)return ro.disconnect();paint(canvas,9.7,pos,order,selected)});ro.observe(canvas)
  }
 }
 assets.then(async()=>{if(!runners)await preload();tick()})
}
window.Race240={table,cost,settings,preview,subtitle,valid,preload,icon}
})();
