(()=>{
 const amount={sip:'一口',half:'半杯',cup:'一杯',two:'两杯',three:'三杯'};
 const halves=Object.freeze({half:1,cup:2,two:4,three:6});
 const sides={small:'买小',big:'买大',triple:'买围骰'};
 const tiers=['sip','half','cup','two'];
 const valid=b=>b?.choice==='triple'?b.tier==='three':
  ['small','big'].includes(b?.choice)&&tiers.includes(b.tier);
 const label=b=>sides[b.choice]+' · '+amount[b.tier];
 function total({sips,halves:h}){
  const cups=['','半杯','一杯','一杯半','两杯','两杯半','三杯'][h]|| (h?Math.floor(h/2)+'杯'+(h%2?'半':''):'');
  return [sips?(sips===1?'一口':sips+'口'):'',cups].filter(Boolean).join(' + ')||'免喝'
 }
 // Transparent point textures leave the shared ivory shell and its lighting intact.
 const labels=['1','2','3','4','5','6'];
 const faces=['4','08','048','0268','02468','023568'].map((pattern,i)=>{
  const dots=[...pattern].map(k=>'<circle cx="'+(20+k%3*30)+'" cy="'+(20+Math.floor(k/3)*30)+'" r="'+(i===0?20:11)+'"/>').join('');
  const ink=i===0||i===3?'#cf211d':'#15151b';
  return 'data:image/svg+xml,'+encodeURIComponent('<svg xmlns="http://www.w3.org/2000/svg" width="288" height="288" viewBox="0 0 100 100" fill="'+ink+'">'+dots+'</svg>')
 });
 DiceStage.preload(faces);
 const gifts=[0,1,5,2,6,7,8,4];
 let active;
 function gift(r,i,x){
  if(active?.uid!==r.uid||window.replayingTable||document.hidden||!r.seats.includes(i)||!r.seats.includes(x?.to)||i===x.to||!gifts.includes(x.j))return;
  const seat=j=>active?.uid===r.uid&&document.querySelector('.maida229 [data-player="'+j+'"]');
  if(!seat(i)||!seat(x.to))return;
  const list=seat(i).parentElement;
  if(list.scrollWidth>list.clientWidth)list.scrollLeft=seat(x.to).offsetLeft-list.clientWidth/2+seat(x.to).offsetWidth/2;
  const audio=DiceAudio.unlock();
  roomGifts.play(roomGifts.names[x.j],seat(i),()=>seat(x.to),true,()=>typeof Sound!=='undefined'&&Sound.muted?null:audio,()=>{})
 }
 function bindGifts(board,r,nm,send){
  board.onclick=e=>{
   const target=e.target.closest('[data-player]');
   if(!target||target.disabled)return;
   const to=Number(target.dataset.player),dialog=document.createElement('dialog');
   dialog.className='lmMenu giving fishMenu';
   dialog.innerHTML='<strong>送给 '+nm(to)+'</strong><div>'+gifts.map(roomGifts.button).join('')+'</div><button class="close">关闭</button>';
   board.append(dialog);dialog.showModal();
   dialog.onclose=()=>dialog.remove();
   dialog.onclick=ev=>{
    const item=ev.target.closest('button');if(!item)return;
    dialog.close();
    if(item.hasAttribute('data-item'))send('lmGift',{to,j:Number(item.dataset.item)},r)
   }
  }
 }
 function betting(button){
  return '<div class="mdBets">'+['small','big'].map(side=>
   '<div class="mdRow '+side+'"><b>'+sides[side]+'</b>'+tiers.map(t=>
   button('p97',amount[t],'bet:'+side+':'+t,'mdBet')).join('')+'</div>').join('')+
   button('p97','买围骰 · 三杯','bet:triple:three','mdBet mdTriple')+'</div>'
 }
 function result(p,me,nm){
  const rows=p.rows.map(x=>'<div><b>'+nm(x.j)+'</b><span>'+sides[p.bets[x.j].choice]+'</span><em>'+(x.win?'庄家':'自己')+'喝 '+amount[x.tier]+'</em></div>').join('');
  const totals=p.drinks.filter(d=>d.sips||d.halves).map(d=>'<span>'+nm(d.i)+' '+total(d)+'</span>').join('');
  const mine=p.rows.find(x=>x.j===me);
  const due=total(p.drinks.find(d=>d.i===p.bank));
  const msg=mine?(mine.win?'赢了 · 庄家喝 ':'未中 · 自己喝 ')+amount[mine.tier]:
   due==='免喝'?'庄家免喝':'庄家喝 '+due;
  return '<div class="giftWords225 mdMessage" data-words="'+msg+'">'+msg+'</div><div class="fishRows">'+rows+'</div><strong>本轮喝罚</strong><div class="fishTotals">'+totals+'</div><small>累计榜只记口数，杯量仅计本轮</small>'
 }
 function settle(board,ds,r,me,nm,live){
  if(!board.isConnected||active.uid!==r.uid||board.dataset.landed)return;
  const p=r.p,win=p.rows.some(x=>x.j===me&&x.win);
  active.landed=true;board.dataset.landed='yes';
  const words=ds.querySelector('.dsWords');
  words.textContent=words.dataset.words=p.sum+'点 · '+(p.triple?'围骰':p.sum>=11?'大':'小');
  if(win){
   ds.querySelectorAll('.dsDie').forEach(el=>el.classList.add('mdHit'));
   if(live)DiceAudio.play('win')
  }
  if(p.triple)ds.insertAdjacentHTML('afterbegin','<i class="dsWave"></i>');
  const bill=board.nextElementSibling;
  bill.insertAdjacentHTML('afterbegin',result(p,me,nm));
  board.classList.remove('mdOpening')
 }
 function render(r,{me,nm,button,send}){
  if(active?.uid!==r.uid)active={uid:r.uid};
  const p=r.p,bank=p.bank===me,live=!window.replayingTable;
  const now=performance.now(),all=r.seats.every(i=>i===p.bank||p.bets[i]);
  if(p.shaken&&active.start==null)active.start=live?now:-2000;
  const remaining=1110-(now-active.start);
  const phase=p.opened?'open':!p.shaken?'idle':remaining>0?'shake':'ready';
  const animate=live&&active.phase!==phase;
  active.phase=phase;
  const players=r.seats.map(i=>`<button data-player="${i}" ${i===me?'disabled':''}><b><span>${nm(i)}</span>${i===me?' · 我':' 🎁'}</b><small>${i===p.bank?'庄家':p.bets[i]?label(p.bets[i]):'等待下注'}</small></button>`).join('');
  const stage=DiceStage.render({faces,labels,values:p.dice.map(v=>v-1),phase});
  const controls=p.opened?'':bank?(!p.shaken?button('p97','摇盅','shake','go'):all?button('p97','开盅','open','go'):'等待闲家下注'):
   p.bets[me]?'已确认 · '+label(p.bets[me]):betting(button);
  queueMicrotask(()=>{
   const board=document.querySelector('.maida229');
   if(!board||active.uid!==r.uid||board.dataset.bound)return;
   board.dataset.bound='1';bindGifts(board,r,nm,send);
   const ds=board.querySelector('.ds227'),open=board.querySelector('[data-v=open]');
   if(open&&phase==='shake')open.disabled=true;
   DiceStage.mount(ds,animate,false,remaining);
   if(!p.opened)return;
   const reveal=()=>settle(board,ds,r,me,nm,live&&animate);
   if(!live||active.landed)return reveal();
   // Wait for actual CSS completion, including stagger delays and paused frames.
   const falls=[...ds.querySelectorAll('.dsDie')].flatMap(el=>el.getAnimations()).filter(a=>a.animationName==='dsFall');
   Promise.all(falls.map(a=>a.finished)).then(()=>{
    if(!board.isConnected)return;
    if(ds.querySelectorAll('canvas[data-ready]').length===3)return reveal();
    const observer=new MutationObserver(()=>{
     if(ds.querySelectorAll('canvas[data-ready]').length===3){observer.disconnect();reveal()}
    });
    observer.observe(ds,{attributes:true,subtree:true,attributeFilter:['data-ready']})
   }).catch(()=>{})
  });
  return '<section class="fish227 maida229 lmFelt '+(p.opened?'mdOpening':'')+'"><span class="lmVersionStamp">v229</span><div class="fishPlayers">'+players+'</div>'+stage+'<div class="fishControls">'+controls+'</div></section>'+
   (p.opened?'<div class="box totals98 fishBill mdBill"></div>':'')
 }
 window.Maida229={render,gift,valid,halves}
})();
