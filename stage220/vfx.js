(()=>{
 const clamp=x=>Math.max(0,Math.min(x,1));
 const sprite=(kind)=>{const s=256,c=document.createElement('canvas');c.width=c.height=s;const g=c.getContext('2d'),m=128;
  if(kind==='core'){g.save();g.translate(m,m);g.rotate(Math.PI/4);const q=g.createRadialGradient(0,0,0,0,0,78);q.addColorStop(0,'#fff');q.addColorStop(.22,'#fff9c9');q.addColorStop(.52,'#ffd65c');q.addColorStop(1,'rgba(255,167,10,0)');g.fillStyle=q;g.fillRect(-72,-72,144,144);g.restore()}
  if(kind==='ring'){g.strokeStyle='#ffc83d';g.shadowColor='#ff9f19';g.shadowBlur=16;g.lineWidth=13;g.beginPath();g.arc(m,m,82,-.35,Math.PI*1.55);g.stroke();g.beginPath();g.arc(m,m,82,2.8,4.4);g.stroke();g.strokeStyle='#fff4a2';g.shadowBlur=0;g.lineWidth=3;g.beginPath();g.arc(m,m,82,-.35,Math.PI*1.55);g.stroke();g.beginPath();g.arc(m,m,82,2.8,4.4);g.stroke()}
  if(kind==='spark'){g.lineCap='round';g.strokeStyle='#fff8c9';g.lineWidth=6;g.beginPath();g.moveTo(10,128);g.lineTo(225,128);g.stroke();g.strokeStyle='#f4a21b';g.lineWidth=2;g.beginPath();g.moveTo(0,128);g.lineTo(250,128);g.stroke()}
  if(kind==='dust'){const q=g.createRadialGradient(m,m,10,m,m,105);q.addColorStop(0,'rgba(255,245,210,.55)');q.addColorStop(.35,'rgba(201,187,153,.35)');q.addColorStop(1,'rgba(80,72,61,0)');g.fillStyle=q;g.fillRect(0,0,s,s)} return c};
 const S={core:sprite('core'),ring:sprite('ring'),spark:sprite('spark'),dust:sprite('dust')};
 function play(fx,level){const felt=document.querySelector('.lmFelt')?.getBoundingClientRect();if(!felt)return;const c=document.createElement('canvas'),d=Math.min(devicePixelRatio||1,2);c.className='lmVfxCanvas';c.width=Math.round(felt.width*d);c.height=Math.round(felt.height*d);c.style.cssText='position:fixed;left:'+felt.left+'px;top:'+felt.top+'px;width:100%;height:100%;z-index:950;pointer-events:none;overflow:hidden';document.querySelector('.lmFelt')?.append(c);window.__lmFx220Active=true; if(!document.querySelector('.lmVersionStamp')){const s=document.createElement('span');s.className='lmVersionStamp';s.textContent='v220';document.querySelector('.lmFelt')?.append(s)}window.__lmFx215Active=true;const g=c.getContext('2d');g.scale(d,d);const W=felt.width,H=felt.height,cx=W/2,cy=H/2,start=performance.now();const sparks=Array.from({length:18+level*2},(_,i)=>({a:-2.8+i*.37+(i%2)*.1,v:70+(i*23%90),len:10+(i*11%26),w:1+(i%2)}));
  function frame(now){const u=(now-start)/1000;if(u>1.18){c.remove();window.__lmFx220Active=false;window.__lmFx215Active=false;return}g.clearRect(0,0,W,H);const fade=clamp((1.08-u)*2.6);
   if(u<.42){g.globalAlpha=(1-u/.42)*.95;const z=30+u*300;g.drawImage(S.core,cx-z/2,cy-z/2,z,z)}
   g.globalAlpha=fade*.95;for(let j=0;j<2;j++){const z=45+u*380+j*28;g.save();g.translate(cx,cy);g.rotate(j?-.35:.2);g.drawImage(S.ring,-z/2,-z/2,z,z);g.restore()}
   if(u>.16&&u<.7){g.globalAlpha=fade*.42;const z=80+u*100;g.drawImage(S.dust,cx-z/2,cy-z*.22,z,z*.45)}
   g.globalAlpha=fade;for(const s of sparks){const dist=s.v*u*3.1,x=cx+Math.cos(s.a)*dist,y=cy+Math.sin(s.a)*dist*.58;g.save();g.translate(x,y);g.rotate(s.a);g.drawImage(S.spark,-s.len/2,-s.w/2,s.len,s.w);g.restore()}
   g.globalAlpha=1;requestAnimationFrame(frame)}requestAnimationFrame(frame)}
 window.lmFx220={play};window.lmFx218=window.lmFx220;window.lmFx217=window.lmFx220;window.lmFx215=window.lmFx220;
})();



