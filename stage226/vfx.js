(()=>{
  // CraftPix Explosion_1 and Explosion_2, frames 5–10. Each cell is square.
  let atlas, loading, active;
  function preload(){
    if(loading)return loading;
    const img=new Image();
    loading=new Promise(resolve=>{
      img.onload=()=>{atlas=img;resolve(true)};
      img.onerror=()=>{loading=null;resolve(false)};
      img.src='stage223/impact.webp?v=237';
    });
    return loading;
  }
  function mount(){
    const felt=document.querySelector('.lmFelt');
    if(!felt)return;
    if(!felt.querySelector('.lmVersionStamp')){
      const stamp=document.createElement('span');
      stamp.className='lmVersionStamp';
      stamp.textContent='v237';
      felt.append(stamp);
      preload();
    }
    // Passing can redraw the board before the impact is over.
    if(active && active.parentNode!==felt)felt.append(active);
  }
  new MutationObserver(mount).observe(document.documentElement,{childList:true,subtree:true});
  function stop(){active?.remove();active=null}
  document.addEventListener('visibilitychange',()=>{if(document.hidden)stop()});
  function play(felt,tier,label,hold,impact){
    stop();
    const layer=active=document.createElement('div');
    layer.className='lmImpact223';
    layer.dataset.level=tier;
    layer.setAttribute('aria-hidden','true');
    layer.innerHTML='<svg viewBox="0 0 64 64" width="52" height="52"><path d="M38 18 Q40 5 53 10" fill="none" stroke="#ffc555" stroke-width="4"/><path d="M32 19 L36 11 L47 16 L43 24" fill="#e9a635"/><circle cx="30" cy="37" r="21" fill="#181525" stroke="#ffcc61" stroke-width="3"/><path d="M16 34 Q18 26 26 24" stroke="white" stroke-width="3" fill="none" stroke-linecap="round"/><circle cx="54" cy="10" r="4" fill="#fffdd1"/></svg><canvas></canvas>';
    felt.append(layer);
    const icon=layer.firstChild,canvas=layer.lastChild,g=canvas.getContext('2d');
    const d=Math.min(devicePixelRatio||1,2),level=Math.min(tier,3);
    const size=Math.min(felt.clientWidth*.99,felt.clientHeight*.96,460)*[0,.74,.89,1][level];
    canvas.width=canvas.height=Math.round(size*d);
    layer.style.width=size+'px';
    g.translate(canvas.width/2,canvas.height/2);
    g.scale(canvas.width/384,canvas.height/384);
    const first=performance.now(),drop=185;
    let hit;
    function sprite(frame,x,y,width,alpha){
      if(!atlas||alpha<=0)return;
      g.globalAlpha=alpha;
      g.drawImage(atlas,frame%3*384,Math.floor(frame/3)*384,384,384,x-width/2,y-width/2,width,width);
      g.globalAlpha=1;
    }
    function plume(t,x,y,k){
      if(t<0||t>=600)return;
      const pos=t/100,i=Math.floor(pos),mix=pos-i;
      const w=k*(254+112*(1-Math.exp(-t/100)));
      sprite(i,x,y,w,i===5?1-mix:1-mix*mix);
      if(i<5)sprite(i+1,x,y,w,mix);
    }
    function flash(t,x,y,r){
      if(t<0||t>250)return;
      const glow=g.createRadialGradient(x,y,0,x,y,r);
      glow.addColorStop(0,'#fff');glow.addColorStop(.33,'#fffbdc');
      glow.addColorStop(.64,'#ffce49ba');glow.addColorStop(1,'#ff850000');
      g.save();g.globalCompositeOperation='lighter';g.globalAlpha=Math.min(1,(250-t)/165);
      g.fillStyle=glow;g.fillRect(x-r,y-r,r*2,r*2);g.restore();
    }
    function draw(t){
      g.clearRect(-192,-192,384,384);
      if(level>=2&&t<350){
        const p=t/350;
        g.save();g.globalAlpha=(1-p)**1.5;g.strokeStyle='#fff1a0';
        g.shadowColor='#ff9800';g.shadowBlur=10;g.lineWidth=7-6*p;
        g.beginPath();g.arc(0,0,83+101*(1-(1-p)**3),0,Math.PI*2);g.stroke();g.restore();
      }
      plume(t,0,0,1);
      if(t<480){
        sprite(6+Math.floor(t/80),-18,-54-t*.05,296,.85*(1-t/480));
      }
      if(level===3){
        plume(t-100,-65,-26,.6);plume(t-175,65,-36,.57);
        flash(t-100,-65,-26,57);flash(t-175,65,-36,58);
      }
      flash(t,0,0,88+level*12);
      if(t<450){
        g.save();g.lineCap='round';
        for(let j=0;j<16+level*6;j++){
          const a=j*2.4,p=Math.min(1,t/(240+j%7*32)),r=85+(78+j%5*6)*(1-(1-p)**2);
          const x=Math.cos(a),y=Math.sin(a);
          g.globalAlpha=1-p;g.shadowColor='#ff7e00';g.shadowBlur=4;g.strokeStyle=j%2?'#ffbb32':'#fff8ba';g.lineWidth=1.6+j%3;
          g.beginPath();g.moveTo(x*r,y*r+p*p*14);g.lineTo(x*(r-32*(1-p)),y*(r-32*(1-p))+p*p*14);g.stroke();
        }
        g.restore();
      }
      // Stroke first, then fill. No CSS text clipping or inherited tier animation.
      g.save();
      const scale=(t<70?1+.10*t/70:1+.10*Math.max(0,1-(t-70)/95))*(level===1?1.12:1);
      g.scale(scale,scale);g.globalAlpha=Math.min(1,(900-t)/165);
      g.font='900 54px system-ui, sans-serif';g.textAlign='center';g.textBaseline='middle';
      g.lineJoin='round';g.lineWidth=10;g.strokeStyle='#190e09';
      g.strokeText(label,0,5);g.strokeText(label,0,0);
      const gold=g.createLinearGradient(0,-25,0,25);
      gold.addColorStop(0,'white');gold.addColorStop(.46,'#fffbd6');gold.addColorStop(1,'#ffbb24');
      g.fillStyle=gold;g.fillText(label,0,0);g.restore();
    }
    function tick(now){
      if(active!==layer)return;
      if(!layer.isConnected||document.hidden)return stop();
      const age=now-first-hold;
      if(age<drop||(!atlas&&age<drop+210)){
        const p=Math.min(1,Math.max(0,age/drop));
        icon.style.opacity=Math.min(1,p*5);
        icon.style.transform='translateY('+(-size*.31*(1-p*p))+'px) rotate('+(-32*(1-p))+'deg)';
      }else{
        if(hit===undefined){
          hit=now;icon.remove();layer.dataset.phase='burst';
          impact();
        }
        if(now-hit>=900)return stop();
        draw(now-hit);
      }
      requestAnimationFrame(tick);
    }
    preload();
    requestAnimationFrame(tick);
  }
  window.lmFx223={play,stop};
})();
