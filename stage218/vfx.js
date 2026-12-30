(()=>{
 const clamp=x=>Math.max(0,Math.min(x,1));
 const makeSprite=(kind)=>{const s=256,c=document.createElement('canvas');c.width=c.height=s;const g=c.getContext('2d'),m=s/2;
  if(kind==='flash'){const q=g.createRadialGradient(m,m,0,m,m,m);q.addColorStop(0,'#fff');q.addColorStop(.12,'#fff9cf');q.addColorStop(.38,'#ffd45a');q.addColorStop(1,'rgba(255,160,0,0)');g.fillStyle=q;g.fillRect(0,0,s,s)}
  else if(kind==='spark'){g.strokeStyle='#fff7c4';g.lineCap='round';g.lineWidth=7;g.beginPath();g.moveTo(18,m);g.lineTo(226,m);g.stroke();g.strokeStyle='#f6a51b';g.lineWidth=3;g.beginPath();g.moveTo(4,m);g.lineTo(245,m);g.stroke()}
  else {g.strokeStyle='#ffd45a';g.lineWidth=12;g.shadowColor='#ff9d18';g.shadowBlur=18;g.beginPath();g.arc(m,m,82,0,Math.PI*2);g.stroke();g.strokeStyle='#fff3a1';g.lineWidth=3;g.shadowBlur=0;g.beginPath();g.arc(m,m,82,0,Math.PI*2);g.stroke()}
  return c};
 const sprites={flash:makeSprite('flash'),ring:makeSprite('ring'),spark:makeSprite('spark')};
 function play(fx,level){const felt=document.querySelector('.lmFelt')?.getBoundingClientRect();if(!felt)return;const c=document.createElement('canvas'),d=Math.min(devicePixelRatio||1,2);c.className='lmVfxCanvas';c.width=Math.max(1,Math.round(felt.width*d));c.height=Math.max(1,Math.round(felt.height*d));c.style.cssText='position:fixed;left:'+felt.left+'px;top:'+felt.top+'px;width:'+felt.width+'px;height:'+felt.height+'px;z-index:950;pointer-events:none;overflow:hidden';document.body.append(c);window.__lmFx218Active=true;window.__lmFx215Active=true;const g=c.getContext('2d');g.scale(d,d);const W=felt.width,H=felt.height,cx=W/2,cy=H/2,start=performance.now(),seed=level*17;
  const sparks=Array.from({length:20+level*2},(_,i)=>{const a=(i*2.399+seed)%6.283;return{a,v:45+(i*19%80),len:12+(i*7%22),w:1+(i%3)}});
  function frame(now){const u=(now-start)/1000;if(u>1.25){c.remove();window.__lmFx218Active=false;window.__lmFx215Active=false;return}g.clearRect(0,0,W,H);const p=clamp(u/.24),fade=clamp((1.12-u)*2.2);
   if(u<.22){const a=1-u/.22;g.globalAlpha=a*.95;const z=40+u*260;g.drawImage(sprites.flash,cx-z/2,cy-z/2,z,z)}
   g.globalAlpha=fade*.82;for(let j=0;j<2;j++){const z=40+(u*420)+j*22;g.drawImage(sprites.ring,cx-z/2,cy-z/2,z,z)}
   g.globalAlpha=fade;for(const s of sparks){const dist=s.v*u*3, x=cx+Math.cos(s.a)*dist,y=cy+Math.sin(s.a)*dist*.62;g.save();g.translate(x,y);g.rotate(s.a);g.drawImage(sprites.spark,-s.len/2,-s.w/2,s.len,s.w);g.restore()}
   g.globalAlpha=1;requestAnimationFrame(frame)} requestAnimationFrame(frame)}
 window.lmFx218={play};window.lmFx217=window.lmFx218;window.lmFx215=window.lmFx218;
})();

