(()=>{
'use strict';
const levels=[['标准',15,60],['快节奏',12,40],['心惊肉跳',30,90]],assets=['body','shell','fire','smoke'].map(s=>'pass242/'+s+'.webp?v=242');
const images=assets.map(()=>new Image());
let loading,clock,scene;
const preload=()=>loading??=Promise.all(images.map((im,i)=>{im.src=assets[i];return im.decode()})).catch(e=>{loading=null;throw e});
const range=m=>levels[m&3]||levels[0],label=m=>{const [s,a,b]=range(m);return s+' '+a+'~'+b+'s'};
const subtitle=m=>label(m)+' · '+(m&4?'允许回传':'3人起禁秒回传')+' · 中招 1 口';
const preview=m=>[label(m),m&4?'允许直接回传':'3 人起禁秒回传','持弹人喝 1 口','每局随机选首位持弹人，实际引爆时间保密。','点可传座位、顺传或随机甩出。'+(m&4?'可以传回上一位。':'在线只剩两人时可以互传。'),'以发起人确认的最后一次传递为准。其余玩家免喝。'];
function settings(){
 return '<fieldset class="fuse242Rules"><legend>改桌规</legend><label>爆炸时间档位<select>'+levels.map((_,i)=>'<option value="'+i+'">'+label(i)+'</option>').join('')+'</select></label><label>回传规则<select><option value="0">禁止秒回传（3人+生效）</option><option value="4">允许直接回传</option></select></label><small>设置从下一局生效。剩两人时自动允许互传。</small></fieldset>'
}
const selects=()=>document.querySelectorAll('.fuse242Rules select');
function mode(){const [a,b]=selects();return Number(a?.value)|Number(b?.value)}
function tune(m){const [a,b]=selects();a.value=m&3;b.value=m&4}
function choices(r,present){
 const others=r.seats.filter(j=>j!==r.turn&&present(j));
 return (r.mode&4)||others.length<2?others:others.filter(j=>j!==r.last)
}
function pick(r,present,to){
 const a=choices(r,present),k=r.seats.indexOf(r.turn);
 if(to==='random')return a[Math.floor(Math.random()*a.length)];
 if(to==='next')return [...r.seats.slice(k+1),...r.seats.slice(0,k)].find(j=>a.includes(j));
 return a.includes(to)?to:undefined
}
// The room UUID is stable across relay replay. Only the initiator arbitrates the deadline.
function duration(r){
 const [,lo,hi]=range(r.mode);
 return lo*1000+Math.floor(parseInt(r.uid.slice(0,8),16)/4294967296*((hi-lo)*1000+1))
}
function init(r,{me,present,send,current}){
 clearInterval(clock);
 r.rev=0;r.last=-1;r.sent=[];
 if(me!==r.dealer)return;
 let retry=0,issued=-1,ending=false;
 clock=setInterval(()=>{
  if(r.done||!current()){clearInterval(clock);return}
  if(window.replayingTable)return;
  const over=Date.now()-r.start>=duration(r);
  if(issued===r.rev&&ending===over&&Date.now()<retry)return;
  if(!over&&!r.ask)return;
  const to=over?null:pick(r,present,r.ask.to);
  if(to===undefined){r.ask=null;return}
  issued=r.rev;ending=over;retry=Date.now()+750;
  send('fuse242Confirm',{rev:r.rev,to},r)
 },32)
}
function step(r,i,t,x){
 if(!x||r.done||x.rev!==r.rev)return false;
 if(t==='fuse242Ask'&&r.turn===i){r.ask=x;return false}
 if(t!=='fuse242Confirm'||i!==r.dealer)return false;
 if(x.to===null){r.done=true;r.cups=[r.turn]}
 else{
  if(!r.seats.includes(x.to)||r.turn===x.to)return false;
  r.sent[r.turn]=true;r.last=r.turn;r.turn=x.to;r.rev++
 }
 r.ask=null;return true
}
function sound(type,p=0){
 if(document.hidden||window.replayingTable||typeof Sound!=='undefined'&&Sound.muted)return;
 const c=DiceAudio.unlock();if(!c||c.state!=='running')return;
 function hit(h,z,d,len,vol,noise=false){
  const t=c.currentTime+d,g=c.createGain(),o=noise?c.createBufferSource():c.createOscillator();
  if(noise){
   const b=c.createBuffer(1,Math.ceil(c.sampleRate*len),c.sampleRate),w=b.getChannelData(0);
   for(let j=0;j<w.length;j++)w[j]=Math.random()*2-1;
   o.buffer=b;const f=c.createBiquadFilter();f.type='bandpass';f.frequency.setValueAtTime(h,t);f.frequency.exponentialRampToValueAtTime(z,t+len);o.connect(f).connect(g)
  }else{o.frequency.setValueAtTime(h,t);o.frequency.exponentialRampToValueAtTime(z,t+len);o.connect(g)}
  g.gain.setValueAtTime(.0001,t);g.gain.exponentialRampToValueAtTime(vol,t+(type==='hiss'?.08:.009));g.gain.exponentialRampToValueAtTime(.0001,t+len);g.connect(c.destination);o.start(t);o.stop(t+len)
 }
 if(type==='hiss')hit(5300,3400,0,1.4,.035+p*.021,true);
 if(type==='tick'){hit(135,48,0,.19,.08+p*.08);hit(105,45,.126,.14,.065);hit(2400,900,0,.05,.04,true)}
 if(type==='fly'){hit(470,3200,0,.31,.26,true);hit(1350,290,.27,.32,.2,true)}
 if(type==='boom'){
  hit(240,31,0,1.18,.38);hit(3900,145,0,.56,.63,true);hit(410,75,.055,1.7,.7,true);
  for(let j=0;j<12;j++)hit(2600+211*j,680,.12+Math.random()*.7,.24,.095,true)
 }
}
for(const ev of ['click','touchend'])document.addEventListener(ev,()=>{if(document.querySelector('.fuse242Table,.fuse242Rules'))DiceAudio.unlock()},{capture:true,passive:true});

function paint(s,now){
 const {board,q,r,g,canvas}=s;
 if(!board.isConnected||scene!==s)return;
 if(!s.ready){requestAnimationFrame(s.draw);return}
 const area=q('.fuse242Stage'),W=board.clientWidth,H=board.clientHeight;
 if(canvas.width!==W*2||canvas.height!==H*2){canvas.width=W*2;canvas.height=H*2;g.setTransform(2,0,0,2,0,0)}
 g.clearRect(0,0,W,H);
 const x=W/2,y=area.offsetTop+area.offsetHeight*.58;
 const size=Math.min(W*.76,area.offsetHeight*.64,r.seats.length>5?224:269);
 const age=now-s.burst,dead=age>=120,p=Math.max(0,Math.min(.99,(Date.now()-r.start)/duration(r))),danger=p>.76;
 const toy=q('.fuse242Toy'),base=q('.fuse242Base'),haze=q('.fuse242Haze'),fire=q('.fuse242Fire');
 const place=(el,X,Y,w,rot=0)=>{el.style.width=w+'px';el.style.transform='translate('+X+'px,'+Y+'px) translate(-50%,-50%) rotate('+rot+'deg)'};
 if(!r.done){
  board.classList.toggle('fuse242Risk',danger);
  const msg='已传 '+r.rev+' 次'+(danger?' · 随时会炸！':' · 引线燃烧中');
  if(q('.fuse242Badge').textContent!==msg)q('.fuse242Badge').textContent=msg;
  if(now>s.tick){s.tick=now+1460-1180*p*p;sound('tick',p)}
  if(now>s.hiss){s.hiss=now+480;sound('hiss',p)}
 }
 function dot(X,Y,R,c){g.fillStyle=c;g.beginPath();g.arc(X,Y,R,0,7);g.fill()}
 function glow(X,Y,R,color){
  const a=g.createRadialGradient(X,Y,0,X,Y,R);a.addColorStop(0,color);a.addColorStop(1,'rgba(255,69,0,0)');dot(X,Y,R,a)
 }
 const fly=(now-s.flight)/625;
 let X=x,Y=y,scale=1;
 if(fly>=0&&fly<1&&!r.done){
  const t=q('[data-player="'+r.turn+'"]').getBoundingClientRect(),b=board.getBoundingClientRect();
  const tx=t.left+t.width/2-b.left,ty=t.top+t.height/2-b.top;
  const path=f=>{const k=f<.48?Math.sin(f/.48*1.571):Math.cos((f-.48)/.52*1.571);
   return [x+(tx-x)*k+Math.sin(k*Math.PI)*(tx>x?-56:56),y+(ty-y)*k-30*Math.sin(k*Math.PI),1-k*.84]};
  [X,Y,scale]=path(fly);
  for(let j=1;j<32;j++){
   const [a,b]=path(Math.max(0,fly-j*.008));g.globalAlpha=1-j/32;dot(a,b,4-j/9,'#ffe9a1');dot(a+Math.sin(j*14)*j,b+Math.cos(j)*j,1.8,'#ffac30')
  }g.globalAlpha=1
 }else if(fly>=1&&fly<1.28&&!r.done)scale+=.05*Math.sin((fly-1)*11);
 if(age>=0&&!dead)scale=1+.095*Math.min(1,age/90);
 if(danger&&!r.done){X+=1.6*Math.sin(now*.083);Y+=1.3*Math.cos(now*.119)}
 const w=size*scale;
 place(base,x,y+size*.53,size*1.26);
 place(toy,X,Y,w);
 toy.style.opacity=dead?0:1;
 if(!dead){
  s.pulse=(s.pulse||0)+Math.min(60,now-(s.frame||now))*(.004+.017*p*p);s.frame=now;
  const led=.5+.5*Math.sin(s.pulse);
  toy.lastElementChild.style.opacity=.14+.86*led;
  if(danger)glow(X,Y,w*.66,'rgba(255,42,0,'+(.09+.14*led)+')');
  g.save();g.translate(X,Y);g.scale(w/466,w/466);
  const length=1-.76*p,pt=t=>[3+142*t*t,-227-198*t+57*t*t];
  for(let j=0;j<=Math.floor(87*length);j++){
   const [a,b]=pt(j/87);dot(a,b,12,'#482d1b');dot(a-1,b,10,'#a56e42');dot(a-3,b-1,8,'#ffda99');
   if(j%3===0){g.strokeStyle='#81502c';g.lineWidth=3;g.beginPath();g.moveTo(a-10,b-5);g.lineTo(a+9,b+5);g.stroke()}
  }
  const [a,b]=pt(length);
  for(let j=0;j<21;j++){const f=(now/1650+j/21)%1;dot(a+Math.sin(7*f+now*.002)*22*f+27*f,b-f*160,3+17*f,'rgba(226,235,233,'+.093*(1-f)+')')}
  glow(a,b,66,'#fff792');glow(a,b,30,'white');
  for(let j=1;j<35+p*48;j++){
   const t=(now/440+j*.618)%1,ang=j*45.33,l=t*(67+118*Math.sin(j*71)**2);
   g.globalAlpha=Math.sqrt(1-t);g.strokeStyle=j%3?'#ffbc54':'#fffbd1';g.lineWidth=1.5+j%3;
   g.beginPath();g.moveTo(a+Math.cos(ang)*l,b+Math.sin(ang)*l+40*t*t);g.lineTo(a+Math.cos(ang)*l*.79,b+Math.sin(ang)*l*.79+37*t*t);g.stroke()
  }
  g.globalAlpha=1;dot(a,b,10,'#fff');g.restore()
 }else{
  const u=(age-120)/1000;
  if(!s.boom){
   s.boom=true;sound('boom');navigator.vibrate?.([90,30,55]);board.classList.add('fuse242Bang');
   const title=q('.fuse242Badge'),msg='轰！'+s.nmText+' 手里炸了 · 1 口';
   title.innerHTML='<span></span>';title.firstChild.textContent=msg;title.firstChild.dataset.caption=msg;
   q('.fuse242Hint').textContent='第 '+r.rev+' 次传递后引爆'
  }
  place(q('.fuse242Shell'),x,y+size*.14,size*1.58);
  place(fire,x,y-size*.13,size*(.72+1.6*Math.min(1,u*3)));
  place(haze,x+12*Math.sin(u*2),y-size*(.04+.4*Math.min(u,1)),size*(.7+Math.min(1,u*2)));
  fire.style.opacity=Math.max(0,1-u*1.64);
  haze.style.opacity=Math.max(.14,Math.min(.92,u*3,1.7-u*1.4));
  if(u<.85){
   g.globalAlpha=Math.max(0,1-u*2.7);g.strokeStyle='white';g.lineWidth=9;g.beginPath();g.arc(x,y,20+u*W*2.2,0,7);g.stroke();
   g.fillStyle='rgba(255,255,255,'+Math.max(0,.95-u*10)+')';g.fillRect(0,0,W,H);
   for(let j=1;j<70;j++){
    const a=j*32.13,l=(120+j%8*64)*u;
    g.save();g.translate(x+l*Math.cos(a),y+l*Math.sin(a)+250*u*u);g.rotate(a+u*15);g.globalAlpha=1-u;
    g.fillStyle=j%3?'#292524':'#ffbc46';g.beginPath();g.moveTo(0,-1);g.lineTo(4+j%10,1);g.lineTo(2,2+j%4);g.fill();g.fillStyle='#ffd287';g.fillRect(0,0,4,1);g.restore()
   }g.globalAlpha=1
  }
  if(u>=1.08&&!s.finished){s.finished=true;s.finish();s.draw(now);return}
  if(u>1.7){s.still=true;return}
 }
 requestAnimationFrame(s.draw)
}
function table(hub,r,{header,actions,me,nm,send,present,addLink101}){
 const n=r.seats.length;
 if(scene?.r!==r||!scene.board.isConnected){
  hub.innerHTML=header+'<section class="txTable lmFelt fuse242Table"><span class="lmVersionStamp">v242</span><div class="plBar txSeats" style="--cols:'+(n<=5?n:Math.ceil(n/2))+'"></div><div class="fuse242Badge">正在准备…</div><div class="fuse242Stage"></div><div class="fuse242Hint"></div><div class="fuse242Buttons"><button>顺传下一位</button><button>随机甩出</button></div><div class="fuse242Art"><i class="fuse242Base"></i><div class="fuse242Toy"><img src="'+assets[0]+'"><img src="'+assets[0]+'"></div><img class="fuse242Shell" src="'+assets[1]+'"><img class="fuse242Fire" src="'+assets[2]+'"><img class="fuse242Haze" src="'+assets[3]+'"><canvas></canvas></div></section><div class="fuse242Foot">自愿参与，可换水或跳过 · 按结算累计</div>';
  const board=hub.querySelector('.fuse242Table'),q=t=>board.querySelector(t),canvas=q('canvas');
  const s=scene={r,board,q,canvas,g:canvas.getContext('2d'),tick:0,hiss:0,flight:-Infinity,burst:Infinity,rev:0};
  s.draw=function drawPass242(t){paint(s,t)};
  new ResizeObserver(()=>{if(s.still)requestAnimationFrame(s.draw)}).observe(board);
  TablePlayers.bind(board,r,{nm,send});
  const gift=board.onclick;
  const flash=msg=>{clearTimeout(s.note);q('.fuse242Hint').textContent=msg;s.note=setTimeout(()=>{if(!r.done)s.refresh()},1120)};
  const pass=to=>{
   if(r.done||me!==r.turn||!s.ready||performance.now()<s.block)return;
   if(pick(r,present,to)===undefined){flash('暂无可传的在线玩家');return}
   s.block=performance.now()+440;send('fuse242Ask',{rev:r.rev,to},r)
  };
  board.onclick=e=>{
   if(e.target.closest('dialog'))return;
   const el=e.target.closest('button');if(!el||el.disabled)return;
   if(el.closest('.fuse242Buttons'))return pass(el.previousElementSibling?'random':'next');
   if(!el.hasAttribute('data-player'))return;
   if(!r.done&&me===r.turn){
    const to=Number(el.dataset.player);
    if(!choices(r,present).includes(to)){
     el.animate([{transform:'translateX(-3px)'},{transform:'translateX(3px)'},{transform:'none'}],{duration:115,iterations:2});
     return flash(present(to)?'不能秒回传给刚传你的人':'对方暂离')
    }
    pass(to)
   }else if(performance.now()>s.block||!s.block)gift(e)
  };
  s.refresh=()=>{
   const mine=r.turn===me,ok=choices(r,present),on=r.seats.map(present);
   q('.txSeats').innerHTML=r.seats.map((i,k)=>{
    const hot=r.turn===i,prev=mine&&!hot&&on[k]&&!ok.includes(i)&&!r.done;
    const state=r.done?(hot?'炸·1口':'免喝'):hot?'持弹中':!on[k]?'暂离':prev?'刚传':mine?'可传':r.sent[i]?'已传':'安全';
    return '<button data-player="'+i+'" '+(i===me?'disabled':'')+' class="'+(i===me?'txMe ':'')+(hot?'fuse242Hot':prev?'fuse242Prev':'')+'"><b><span>'+nm(i)+'</span>'+(i===me?'<em>我</em>':'')+'</b><small>'+state+'</small></button>'
   }).join('');
   board.classList.toggle('fuse242Mine',mine&&!r.done);
   q('.fuse242Hint').innerHTML=mine?'点上方可传座位，或用下方快捷键':'等待 '+nm(r.turn)+' 传递炸弹…';
   s.online=on.join()
  };
  const watch=setInterval(()=>{
   if(scene!==s||!board.isConnected||r.done)return clearInterval(watch);
   if(s.online!==r.seats.map(present).join())s.refresh()
  },600);
  s.finish=()=>{
   board.classList.add('txDone');
   q('.fuse242Hint').textContent='已传 '+r.rev+' 次 · 其余玩家免喝';
   const rows=[r.turn,...r.seats.filter(i=>i!==r.turn)].map(i=>'<div><b>'+nm(i)+'</b><span>'+(i===r.turn?'喝 1 口':'免喝')+'</span></div>');
   hub.querySelector('.fuse242Foot').outerHTML='<section class="fuse242Bill"><b>本轮结果 · '+n+' 人'+(n>3?' · 可滑动':'')+'</b><div>'+rows.join('')+'</div><small>自愿参与，可换水或跳过 · 按结算累计</small></section>'+actions();
   addLink101(hub.querySelector('.fuse242Bill'))
  };
  function load(){
   Promise.all([preload(),...[...board.querySelectorAll('img')].map(im=>im.decode())]).then(()=>{
    s.ready=true;board.classList.add('fuse242Ready');requestAnimationFrame(s.draw)
   }).catch(()=>{q('.fuse242Badge').innerHTML='<button>重新加载</button>';q('.fuse242Badge button').onclick=load})
  }
  load()
 }
 const s=scene;
 if(s.burst!==Infinity)return;
 clearTimeout(s.note);s.refresh();
 if(r.done){
  s.burst=performance.now()-(window.replayingTable?1300:0);
  s.nmText=s.q('.fuse242Hot span').textContent;
  s.q('.fuse242Badge').textContent='已传 '+r.rev+' 次';
  s.q('.fuse242Hint').textContent='引线燃尽';
  s.board.querySelector('dialog[open]')?.close()
 }else if(r.rev!==s.rev&&!window.replayingTable){
  s.flight=performance.now();sound('fly');
  s.q('.fuse242Badge').textContent='已传 '+r.rev+' 次 · 传递中';
  s.q('.fuse242Hint').innerHTML=nm(r.last)+' 甩给 '+nm(r.turn)+'！';
  s.note=setTimeout(()=>{if(!r.done)s.refresh()},950);
  if(r.turn===me)s.board.querySelector('dialog[open]')?.close()
 }
 s.rev=r.rev
}
const icon=()=>'<img style="display:inline-block;height:1.1em;vertical-align:middle" src="'+assets[0]+'">';
window.Pass242={icon,init,step,table,mode,settings,subtitle,preview,preload,tune};
})();
