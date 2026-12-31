(()=>{
 const lid='shared/dice/assets/cup-lid.webp?v=227',tray='shared/dice/assets/tray.webp?v=227';
 const cache=new Map(),escape=s=>String(s).replaceAll('&','&amp;').replaceAll('"','&quot;').replaceAll('<','&lt;');
 function preload(faces){
  for(const src of [lid,tray,...faces]){
   if(cache.has(src))continue;
   const im=new Image();cache.set(src,im);im.src=src;
   im.decode?.().catch(()=>cache.delete(src))
  }
 }
 // Values index the supplied textures. Never put covered results in the DOM.
 function render({faces,labels,values,phase,matched=[],dimMiss=false,words='',repeat=false}){
  preload(faces);
  const open=phase==='open',shake=phase==='shake';
  const dice=open?values.map((v,i)=>`<div class="dsDie ${i===1?'rear':''} ${matched.includes(i)?'hit':dimMiss?'miss':''}" style="--i:${i}">
   <div class="dsCube"><i></i><i></i><i></i><i></i><i></i><i></i><i></i><i></i><i></i><img src="${escape(faces[v])}" alt="${escape(labels[v])}"></div></div>`).join(''):'';
  return `<div class="ds227" data-phase="${phase}">
   <img class="dsTray" src="${tray}" alt="">
   ${repeat&&open?'<i class="dsWave"></i>':''}${dice}
   <img class="dsLid" src="${lid}" alt="骰盅">
   ${open?`<b class="giftWords225 dsWords" data-words="${escape(words)}">${escape(words)}</b>`:
    `<span class="dsHint" role="status">${shake?'摇盅中':phase==='ready'?'已摇好 · 待开盅':'等待摇盅'}</span>`}
  </div>`
 }
 function mount(el,animate,win,remaining=1110){
  const phase=el.dataset.phase;
  if((!animate&&phase!=='shake')||window.replayingTable){el.classList.add('dsStill');return}
  if(phase==='shake'){
   if(animate)DiceAudio.play('shake');
   else el.querySelector('.dsLid').style.animationDelay=(remaining-1110)+'ms,'+(remaining-200)+'ms';
   setTimeout(()=>{
    if(!el.isConnected)return;
    el.dataset.phase='ready';el.querySelector('.dsHint').textContent='已摇好 · 待开盅';
    const button=el.parentElement.querySelector('[data-v="open"]');
    if(button)button.disabled=false
   },remaining)
  }
  if(phase==='open'){DiceAudio.play('lift');if(win)DiceAudio.play('win')}
 }
 window.DiceStage={render,mount,preload}
})();
