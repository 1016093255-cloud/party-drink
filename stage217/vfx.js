(()=>{
 const clamp=x=>Math.max(0,Math.min(x,1)),rand=i=>{let a=Math.sin(i*752.31+43)*40387;return a-Math.floor(a)};
 function play(fx,level,text){
  const c=document.createElement('canvas'),d=devicePixelRatio||1,w=innerWidth,h=innerHeight;
  c.className='lmVfxCanvas';c.width=w*d;c.height=h*d;
  c.style.cssText='position:fixed;inset:0;width:100vw;height:100vh;z-index:952;pointer-events:none';
  const x=c.getContext('2d');x.scale(d,d);document.body.append(c);window.__lmFx215Active=true;
  const r=fx.getBoundingClientRect(),cx=r.left+r.width/2,cy=r.top+r.height/2,start=performance.now();
  function smoke(px,py,size,alpha,hot){
   const g=x.createRadialGradient(px-size*.12,py-size*.16,0,px,py,size);
   g.addColorStop(0,hot?'rgba(255,214,126,'+alpha+')':'rgba(210,215,210,'+alpha+')');
   g.addColorStop(.28,hot?'rgba(184,76,25,'+alpha*.8+')':'rgba(88,92,94,'+alpha*.82+')');
   g.addColorStop(.7,'rgba(34,38,40,'+alpha*.65+')');g.addColorStop(1,'rgba(8,10,12,0)');
   x.fillStyle=g;x.beginPath();x.arc(px,py,size,0,Math.PI*2);x.fill();
  }
  function frame(now){
   const u=(now-start)/1000;if(u>1.65){c.remove();window.__lmFx215Active=false;return}
   x.clearRect(0,0,w,h);const q=clamp(u/.9),fade=clamp((1.55-u)*3.5),size=Math.min(innerWidth*.52,190)*(1+level*.035);
   x.save();x.translate(cx,cy);
   if(u<.18){x.globalAlpha=(1-u/.18)*.8;x.fillStyle='#fff9dc';x.beginPath();x.arc(0,0,size*.25+u*size,0,Math.PI*2);x.fill()}
   x.globalCompositeOperation='source-over';
   const spread=size*(.35+q*.75);
   for(let i=0;i<10+level;i++){
    const a=rand(i*3+level)*6.28,rr=spread*(.28+rand(i+8)*.62),px=Math.cos(a)*rr,py=Math.sin(a)*rr*.7-u*18;
    smoke(px,py,size*(.23+rand(i+19)*.22),fade*(.42+rand(i+27)*.25),i%3===0);
   }
   x.globalAlpha=fade*.8;
   for(let i=0;i<16+level*5;i++){
    const a=rand(i+51)*6.28,rr=size*(.25+u*1.5+rand(i+71)*.45),px=Math.cos(a)*rr,py=Math.sin(a)*rr*.72+u*u*65;
    x.fillStyle=i%5===0?'#ffe6a0':'#d5682a';x.fillRect(px,py,2.5,2.5);
   }
   x.globalAlpha=fade*.22;x.strokeStyle='#ffbf62';x.lineWidth=2;
   for(let j=0;j<Math.min(3,level);j++){const rr=size*(.45+q*.8+j*.12);x.beginPath();x.arc(0,0,rr,0,Math.PI*2);x.stroke()}
   x.restore();requestAnimationFrame(frame)
  }
  requestAnimationFrame(frame)
 }
 window.lmFx217={play};window.lmFx215=window.lmFx217
})();
