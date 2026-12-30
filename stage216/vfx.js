(()=>{
 const A=new Image();A.src='stage213/atlas.png';
 const clamp=x=>Math.max(0,Math.min(x,1)),rand=i=>{let a=Math.sin(i*752.31+43)*40387;return a-Math.floor(a)};
 function play(fx,level,text){
  const c=document.createElement('canvas'),d=devicePixelRatio||1,w=innerWidth,h=innerHeight;
  c.className='lmVfxCanvas';c.width=w*d;c.height=h*d;c.style.cssText='position:fixed;inset:0;width:100vw;height:100vh;z-index:952;pointer-events:none;mix-blend-mode:screen';
  const x=c.getContext('2d');x.scale(d,d);document.body.append(c);window.__lmFx215Active=true;
  const r=fx.getBoundingClientRect(),cx=r.left+r.width/2,cy=r.top+r.height/2,start=performance.now(),dur=1500;
  function sprite(id,px,py,size,alpha=1,ang=0){
   x.save();x.globalAlpha=alpha;x.translate(px,py);x.rotate(ang);x.globalCompositeOperation='screen';
   if(A.complete&&A.naturalWidth){
    const s=A.naturalWidth/2;x.drawImage(A,(id%2)*s,Math.floor(id/2)*s,s,s,-size/2,-size/2,size,size)
   }else{
    const g=x.createRadialGradient(0,0,0,0,0,size*.5);g.addColorStop(0,'#fff8d8');g.addColorStop(.18,'#ffd36a');g.addColorStop(.48,'#ff6d22');g.addColorStop(1,'transparent');
    x.fillStyle=g;x.beginPath();x.arc(0,0,size*.5,0,Math.PI*2);x.fill()
   }
   x.restore()
  }
  function frame(now){
   const u=(now-start)/1000;if(u>1.55){c.remove();window.__lmFx215Active=false;return}
   x.clearRect(0,0,w,h);
   if(u<1.25){x.fillStyle='rgba(0,0,0,.16)';x.fillRect(0,0,w,h)}
   const fade=clamp((1.45-u)*4),scale=Math.min(innerWidth*.8,360)*(1+level*.05);
   x.save();x.translate(cx,cy);
   for(let j=0;j<Math.min(3,level>=5?3:1);j++){
    const f=clamp((u-.1*j)/.45);
    if(f){x.globalAlpha=(1-f)**2;x.strokeStyle='#ffd188';x.lineWidth=2;x.beginPath();x.ellipse(0,0,scale*ease(f),scale*.46*ease(f),0,0,7);x.stroke()}
   }
   sprite(1,0,0,scale*(.8+level*.04),fade*.9);
   sprite(2,0,0,scale*(.7+level*.03),fade*.7);
   for(let i=0;i<20+level*8;i++){const a=rand(i)*6.28,dd=(u*160+rand(i+4)*180),px=Math.cos(a)*dd,py=Math.sin(a)*dd*.72+u*u*90;x.globalAlpha=clamp(1-u/.9);x.fillStyle=i%4?'#ff9d34':'#ffe8a0';x.fillRect(px,py,2,2)}
   if(level>=6)sprite(3,0,0,scale*.9,fade*.95,.2);
   // The DOM blast label remains above the board text layer. Keeping the canvas text
   // out avoids a doubled label during the overlap window.
   x.restore();requestAnimationFrame(frame)
  }
  function ease(q){q=clamp(q);return 1-(1-q)**3}
  requestAnimationFrame(frame)
 }
 window.lmFx216={play};window.lmFx215=window.lmFx216
})();