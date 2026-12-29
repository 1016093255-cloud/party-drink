const $=s=>document.querySelector(s),canvas=$('canvas'),c=canvas.getContext('2d'),seek=$('input');
canvas.width=800;canvas.height=860;c.scale(2,2);
const img=src=>Object.assign(new Image(),{src}),felt=img('../stage210/felt.webp'),atlas=img('atlas.png');
const cards=[1,2,3,4,5,6,7,8].map((_,i)=>img('../cards/s'+[2,3,1,0][i%4]+'r'+(i<4?1:9)+'.webp'));
const names=['一炸','两炸','三炸','四炸','五炸','六炸'];
let level=3,frame,loop=false,slow=false,enabled=true,ready=false,ac,bus,noise;
const clamp=x=>Math.max(0,Math.min(x,1)),ease=x=>1-(1-clamp(x))**3;
const rand=i=>{let a=Math.sin(i*752.31+43)*40387;return a-Math.floor(a)};
function stopSound(){if(bus)bus.disconnect();bus=null}
function audio(){
 stopSound();if(!enabled||!(window.AudioContext||window.webkitAudioContext))return;
 ac??=new (window.AudioContext||window.webkitAudioContext)();ac.resume();
 bus=ac.createGain();bus.gain.value=.54;bus.connect(ac.destination);
 if(!noise){noise=ac.createBuffer(1,ac.sampleRate,ac.sampleRate);const d=noise.getChannelData(0);for(let i=0;i<d.length;i++)d[i]=Math.random()*2-1}
 const start=ac.currentTime,k=slow?2.5:1;
 function hit(delay,duration,hz,end,volume,tone=false){
  const t=start+delay*k,src=tone?ac.createOscillator():ac.createBufferSource(),g=ac.createGain(),filter=ac.createBiquadFilter();
  if(!tone)src.buffer=noise;
  const pitch=tone?src.frequency:filter.frequency;
  pitch.setValueAtTime(hz,t);pitch.exponentialRampToValueAtTime(end,t+duration);
  g.gain.setValueAtTime(0,t);g.gain.linearRampToValueAtTime(volume,t+.006);g.gain.exponentialRampToValueAtTime(.0001,t+duration);
  src.connect(filter).connect(g).connect(bus);src.start(t);src.stop(t+duration)
 }
 hit(.04,.3,500,4000,.14);for(let i=0;i<14;i++)hit(.12+i*.025,.04,8900,2000,.09);
 for(const delay of level>=5?[.48,.57,.66]:[.48]){
  hit(delay,.48,180,38,.68,true);hit(delay,.22,7800,440,.68);hit(delay,.88,630,90,1.1)
 }
 for(let i=0;i<level*3;i++)hit(.55+rand(i)*.54,.075,2800+rand(i)*4100,890,.08)
}
function sprite(id,x,y,w,angle=0,alpha=1){
 if(alpha<=0||w<=0)return;
 c.save();c.translate(x,y);c.rotate(angle);c.globalAlpha=clamp(alpha);c.globalCompositeOperation='screen';
 const s=atlas.width/2;
 c.drawImage(atlas,(id%2)*s,Math.floor(id/2)*s,s,s,-w/2,-w/2,w,w);c.restore()
}
function glow(x,y,r,color,a){
 if(r<=0||a<=0)return;
 const g=c.createRadialGradient(x,y,0,x,y,r);g.addColorStop(0,color);g.addColorStop(1,'transparent');
 c.save();c.globalAlpha=clamp(a);c.fillStyle=g;c.fillRect(x-r,y-r,r*2,r*2);c.restore()
}
function bomb(x,y,w,angle,t){
 c.save();c.translate(x,y);c.rotate(angle);c.scale(w/640,w/640);
 c.fillStyle='#020202';c.beginPath();c.arc(0,38,187,0,7);c.fill();
 c.strokeStyle='#1b1b1b';c.lineWidth=3;c.stroke();
 c.fillStyle='#050505';c.fillRect(-20,-151,40,25);
 c.strokeStyle='#1d1d1d';c.lineWidth=6;c.beginPath();c.moveTo(0,-126);c.quadraticCurveTo(5,-166,38,-178);c.stroke();
 glow(43,-179,54,'#ffb932',.8);
 for(let i=0;i<20;i++){
  const a=rand(i)*6.28,d=(t*7+rand(i+6))%1;
  c.fillStyle='#ffda84';c.fillRect(43+Math.cos(a)*d*65,-179+Math.sin(a)*d*65,5*(1-d),6)
 }
 c.restore()
}
function sparks(u,n){
 c.save();c.globalCompositeOperation='lighter';
 for(let i=0;i<28+n*21;i++){
  const age=u-rand(i+22)*.12;
  if(age<=0)continue;
  const a=rand(i)*6.283,v=(140+30*n)*(1+rand(i+30)*2.7),dx=Math.cos(a)*v,dy=Math.sin(a)*v*.73-68;
  const d=(1-Math.exp(-age*3))*.333,x=dx*d,y=dy*d+age*age*166;
  c.globalAlpha=clamp(1-age/(.38+rand(i+9)*.6));
  if(n>=3&&i%6===0){
   c.save();c.translate(x,y);c.rotate(a+age*14);c.fillStyle=i%12?'#ffd37a':'#d45e17';c.fillRect(-2,-1,4,2);c.restore()
  }else{
   const tail=.031*Math.exp(-age*4);
   c.strokeStyle=i%3?'#ff972e':'#fff6ad';c.lineWidth=.48+rand(i+12)*1.3;
   c.beginPath();c.moveTo(x,y);c.lineTo(x-dx*tail,y-(dy+332*age)*tail);c.stroke()
  }
 }
 c.restore()
}
function explode(u,n){
 const r=99+22*n,fade=clamp((1.02-u)*4);
 c.save();c.translate(200,174);
 glow(0,0,191,'#090504',fade);
 for(let j=0;j<(n>1?2:1);j++){
  const f=(u-.095*j)/.48;if(f<=0||f>=1)continue;
  c.save();c.globalAlpha=(1-f)**2;c.shadowBlur=14;c.shadowColor='#ff9b30';c.strokeStyle='#ffd188';c.lineWidth=3*(1-f);
  c.beginPath();c.ellipse(0,0,211*ease(f),104*ease(f),0,0,7);c.stroke();c.restore()
 }
 for(let i=0;i<6;i++){
  const a=i*2.4;
  sprite(2,Math.cos(a)*r*.3*ease(u*2),Math.sin(a)*r*.18-u*42,r*.66*ease(u*3),a+u*.35,.38*fade)
 }
 const count=n>=5?3:1;
 for(let j=0;j<count;j++){
  const f=u-j*.09;if(f<=0)continue;
  const x=[0,-62,62][j],y=j?16:0,w=r*ease(f*5)*(j?.66:1);
  sprite(1,x,y-f*45,w,f*.22+j,clamp((.57-f)*2.5));
  for(let i=0;i<6;i++){
   const a=i*2.4+j;
   sprite(1,x+Math.cos(a)*w*.33,y+Math.sin(a)*w*.25-f*40,w*(.24+rand(i)*.29),a-f,.52*clamp((.44-f)*3))
  }
 }
 glow(0,0,r*.84,'#fff4c1',1-u*7);
 sparks(u,n);
 if(n===6)sprite(3,0,4,226*ease((u-.11)*5),-.26+.35*ease(u*2),fade);
 if(u>.13){
  const f=ease((u-.13)*5);
  c.save();c.globalAlpha=fade*f;c.translate(0,14-12*f);c.scale(.8+.2*f,.8+.2*f);
  glow(0,0,100,'#120800',1);glow(0,0,86,'#170900',.95);
  c.font='bold 43px STSong,SimSun,serif';c.textAlign='center';c.textBaseline='middle';
  const g=c.createLinearGradient(0,-22,0,23);
  ['#fff8cc','#ffd587','#fff8c8','#cb8128','#ffe1a0'].forEach((v,i)=>g.addColorStop(i/4,v));
  c.shadowColor='#100700';c.shadowBlur=9;c.fillStyle='#6d3712';c.fillText(names[n-1]+' 2',0,3);
  c.fillStyle=g;c.fillText(names[n-1]+' 2',0,0);c.restore()
 }
 c.restore()
}
function draw(ms,idle=false){
 const t=ms/1000,u=t-.48,n=level,count=n===1?4:n+2,step=Math.min(56,277/(count-1));
 seek.value=ms;$('#now').textContent=t.toFixed(2);
 c.drawImage(felt,0,0,400,430);
 c.fillStyle='#00261c55';c.fillRect(0,0,400,430);c.save();
 if(n>=4&&u>0&&u<.17)c.translate(Math.sin(u*145)*4*(1-u/.17),Math.cos(u*125)*2);
 const dark=idle?.24:Math.min(clamp(t*5),clamp((1.5-t)*4))*.67;
 c.fillStyle='rgba(5,8,5,'+dark+')';c.fillRect(-8,-8,420,450);
 if(t<.48&&!idle)glow(200,340,161,'#ffb434',Math.sin(t*6.54));
 for(let i=0;i<count;i++){
  const y=idle?305:305+105*(1-ease((t-.013*i)*6));
  c.save();c.translate(200+step*(i-(count-1)/2),y);
  c.shadowColor='#080401';c.shadowBlur=9;c.fillStyle='#fff2d4';
  c.beginPath();c.roundRect(-26,0,52,74,5);c.fill();c.clip();c.drawImage(cards[n===1&&i===3?4:i],-25,1,50,72);c.restore()
 }
 if(idle)bomb(200,169,210,-.09,0);
 else if(t<.48){
  const f=clamp((t-.065)/.415);
  bomb(200+65*Math.sin(f*Math.PI),312-138*f-110*Math.sin(f*Math.PI),ease(f*3)*(120+42*Math.sin(f*Math.PI)),(f-1)*3.2,t)
 }else if(ms<1500)explode(u,n);
 c.restore()
}

function select(n){
 level=n;$('#stats').textContent='水哥　·　'+names[n-1]+' 2';
 document.querySelectorAll('nav button').forEach((b,i)=>b.setAttribute('aria-pressed',i+1===n))
}
function stop(){
 cancelAnimationFrame(frame);stopSound();loop=false;$('#all').textContent='连续看';$('#go').textContent='重播'
}
function play(n,series=false){
 if(!ready)return;
 stop();select(n);loop=series;$('#all').textContent=series?'停止':'连续看';$('#go').textContent='重播';
 const start=performance.now();audio();
 function tick(time){
  const t=Math.max(0,(time-start)/(slow?2.5:1));
  draw(Math.min(1500,t));
  if(t<1500||(loop&&t<1750))frame=requestAnimationFrame(tick);
  else if(loop&&n<6)play(n+1,true);
  else stop()
 }
 frame=requestAnimationFrame(tick)
}
names.forEach((name,i)=>{
 const b=document.createElement('button');b.textContent=name;b.onclick=()=>play(i+1);$('nav').append(b)
});
select(3);
$('#go').onclick=canvas.onclick=()=>play(level);
$('#slow').onclick=()=>{slow=!slow;$('#slow').setAttribute('aria-pressed',slow);play(level)};
$('#all').onclick=()=>loop?stop():play(1,true);
$('#sound').onclick=()=>{enabled=!enabled;$('#sound').textContent='音效 '+(enabled?'开':'关');if(!enabled)stopSound();else play(level)};
seek.oninput=()=>{if(ready){stop();draw(+seek.value)}};
document.onvisibilitychange=()=>{if(document.hidden&&ready){stop();draw(1500)}};
Promise.all([atlas,felt,...cards].map(im=>im.decode())).then(()=>{
 ready=true;draw(0,true);$('#go').textContent='播放三炸'
}).catch(()=>{$('#go').textContent='重试加载';$('#go').onclick=()=>location.reload()});
