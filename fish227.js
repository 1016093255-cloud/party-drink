(()=>{
 const order=[0,1,5,2,6,7,8,4];
 const pictures=Array.from({length:6},(_,i)=>'./fishdice/face'+i+'.jpg');
 DiceStage.preload(pictures);
 let active,dialog;
 function gift(r,i,x){
  if(active?.uid!==r.uid||window.replayingTable||document.hidden||!r.seats.includes(i)||!r.seats.includes(x?.to)||x.to===i||!order.includes(x.j))return;
  const seat=j=>active?.uid===r.uid&&document.querySelector('.fish227 [data-player="'+j+'"]');
  if(!seat(i)||!seat(x.to))return;
  const list=seat(x.to).parentElement;
  if(list.scrollWidth>list.clientWidth)list.scrollLeft=seat(x.to).offsetLeft-list.clientWidth/2+seat(x.to).offsetWidth/2;
  const audio=DiceAudio.unlock();
  roomGifts.play(roomGifts.names[x.j],seat(i),()=>seat(x.to),true,()=>typeof Sound!=="undefined"&&Sound.muted?null:audio,()=>{})
 }
 function render(r,{me,nm,faces,faceImage,choice,button,send}){
  if(active?.uid!==r.uid)active={uid:r.uid};
  const p=r.p,bank=me===p.bank,locked=j=>Object.hasOwn(p.picks,j);
  const all=r.seats.every(i=>i===p.bank||locked(i));
  const now=performance.now(),live=!window.replayingTable;
  if(p.shaken&&!active.started)active.started=live?now:-2000;
  const shaking=live&&now-active.started<1110;
  const phase=p.opened?'open':shaking?'shake':p.shaken?'ready':'idle';
  const animate=live&&active.phase!==phase;
  active.phase=phase;
  const matched=[],counts=faces.map(()=>0);
  let words='',repeat=false;
  if(p.opened){
   p.dice.forEach((v,i)=>{
    counts[v]++;
    if(bank?Object.values(p.picks).includes(v):p.picks[me]===v)matched.push(i)
   });
   const k=counts.findIndex(n=>n>=2);repeat=k>=0;
   const combo=repeat?(counts[k]===3?'三':'双')+faces[k]:'';
   const total=p.drinks.find(x=>x.i===p.bank).sips;
   words=bank?(combo||'庄家')+' · '+total+' 口':matched.length>1?combo+' · '+matched.length+' 口':matched.length?'中 1 颗':(combo?combo+' · ':'')+'未中'
  }
  const stage=DiceStage.render({faces:faces.map((_,i)=>faceImage(i)),labels:faces,values:p.dice,phase,matched,dimMiss:!bank||matched.length>0,words,repeat});
  const players=r.seats.map(i=>`<button data-player="${i}" ${i===me?'disabled':''}><b>${nm(i)}${i===me?' · 我':' 🎁'}</b><small>${i===p.bank?'庄家':locked(i)?i===me||r.done?'已选'+faces[p.picks[i]]:'已锁定':'选择中'}</small></button>`).join('');
  const controls=r.done?'':bank?!all?'等待闲家选择图案':button('p97',p.shaken?'开盅':'摇盅',p.shaken?'open':'shake','go'):locked(me)?'已锁定 · '+faces[p.picks[me]]:'<div class="fishPicks">'+faces.map(choice).join('')+'</div>';
  const result=!r.done?'':`<div class="box totals98 fishBill"><strong>逐家结算</strong><div class="fishRows">${p.rows.map(x=>`<div><b>${nm(x.j)}</b><span>${faces[x.choice]} · 中 ${x.hits} 颗</span><em>${nm(x.loser)} ${x.amount} 口</em></div>`).join('')}</div><strong>本轮喝口</strong><div class="fishTotals">${p.drinks.map(x=>'<span>'+nm(x.i)+' '+x.sips+' 口</span>').join('')}</div></div>`;
  queueMicrotask(()=>{
   const board=document.querySelector('.fish227');
   if(!board||active.uid!==r.uid||board.dataset.bound)return;
   board.dataset.bound="1";
   const ds=board.querySelector('.ds227'),open=board.querySelector('[data-v=open]');
   if(open&&shaking)open.disabled=true;
   DiceStage.mount(ds,animate,!bank&&matched.length>0,1110-(now-active.started));
   board.onclick=e=>{
    const target=e.target.closest('[data-player]');if(!target||target.disabled)return;
    const to=Number(target.dataset.player);
    dialog?.remove();dialog=document.createElement('dialog');
    dialog.className='lmMenu giving fishMenu';
    dialog.innerHTML='<strong>送给 '+nm(to)+'</strong><div>'+order.map(roomGifts.button).join('')+'</div><button class="close">关闭</button>';
    board.append(dialog);dialog.showModal();
    const current=dialog;
    current.onclose=()=>current.remove();
    current.onclick=ev=>{
     const item=ev.target.closest('button');if(!item)return;
     current.close();
     if(item.hasAttribute('data-item'))send('lmGift',{to,j:Number(item.dataset.item)},r)
    }
   }
  });
  return `<section class="fish227 lmFelt"><span class="lmVersionStamp">v229</span><div class="fishPlayers">${players}</div>${stage}<div class="fishControls">${controls}</div></section>${result}`
 }
 window.FishTable227={render,gift}
})();
