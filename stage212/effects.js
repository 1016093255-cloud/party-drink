// Cosmetic only. The game passes the already validated hand and impact time.
window.lmFx212=(()=>{
 function ornament(parent,cls){
  const node=document.createElement('i');
  node.className=cls;
  parent.append(node);
  return node
 }
 function crown(parent){
  const jewel=ornament(parent,'lmCrown');
  jewel.innerHTML='<svg viewBox="0 0 100 52" fill="#ffcd62" stroke="#fff1b1" stroke-width="2"><path d="M13 39 5 7 31 26 50 3 69 26 95 7 87 39Z"/><path d="M15 46H85" stroke="#ffcc64" stroke-width="6"/><path fill="#c53342" d="m50 15 7 10-7 10-7-10Z"/></svg>'
 }
 function hand(pile,kind,title,suit,sound,trips){
  sound(['','','triple','run','flush','house','royal'][kind]);
  const banner=ornament(pile,'lmAccent lmRibbon kind'+kind);
  banner.setAttribute('aria-hidden','true');
  if(kind===6)crown(banner);
  const label=ornament(banner,'lmTitle');
  label.textContent=title;
  for(const side of [-1,1]){
   const wings=ornament(banner,'lmWing');
   wings.style.setProperty('--side',side);
   for(let i=0;i<3;i++)ornament(wings,'')
  }
  let missing=3-trips.length;
  pile.querySelectorAll('.lmFace').forEach((face,i)=>{
   const gleam=ornament(banner,'lmGem');
   gleam.textContent=kind===4||kind===6?suit:'✦';
   gleam.style.setProperty('--index',i);
   const edge=ornament(face,'lmEdge');
   const card=Number(face.dataset.card);
   const firstGroup=kind===5&&(trips.includes(card)||(card>=36&&missing-- > 0));
   edge.style.setProperty('--index',kind===5?(firstGroup?0:3):i);
   if(kind===5&&!firstGroup)edge.style.borderColor='#ffa070';
   edge.onanimationend=()=>edge.remove()
  });
  setTimeout(()=>banner.remove(),1390)
 }
 function bomb(fx,play,delay){
  fx.classList.add('lmNova');
  fx.dataset.count=play.blasts;
  fx.style.setProperty('--hit',delay+'ms');
  const tier=Number(fx.dataset.level);
  if(tier>=2)ornament(fx,'lmRays');
  if(tier>=3)for(const sign of [-1,1]){
   const bolt=ornament(fx,'lmBolt');
   bolt.style.setProperty('--sign',sign)
  }
  if(tier>=4)crown(fx);
  if(tier>=5)ornament(fx,'lmOrbit');
  fx.querySelectorAll('.fire,.smoke').forEach((n,i)=>{
   n.style.animationDelay=(delay+[0,170,90,190][i])+'ms'
  })
 }
 return {hand,bomb}
})();
