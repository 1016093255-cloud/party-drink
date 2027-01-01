(()=>{
 const pictures=Array.from({length:6},(_,i)=>'./fishdice/face'+i+'.jpg');
 DiceStage.preload(pictures);
 let active;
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
  const players=TablePlayers.render(r,{me,nm,status:i=>locked(i)?faces[p.picks[i]]:'待选',locked,verb:'选择'});
  const controls=r.done?'':bank?!all?'等待闲家选择图案':button('p97',p.shaken?'开盅':'摇盅',p.shaken?'open':'shake','go'):locked(me)?'已锁定 · '+faces[p.picks[me]]:'<div class="fishPicks">'+faces.map(choice).join('')+'</div>';
  const result=!r.done?'':`<div class="box totals98 fishBill"><strong>逐家结算</strong><div class="fishRows">${p.rows.map(x=>`<div><b>${nm(x.j)}</b><span>${faces[x.choice]} · 中 ${x.hits} 颗</span><em>${nm(x.loser)} ${x.amount} 口</em></div>`).join('')}</div><strong>本轮喝口</strong><div class="fishTotals">${p.drinks.map(x=>'<span>'+nm(x.i)+' '+x.sips+' 口</span>').join('')}</div></div>`;
  queueMicrotask(()=>{
   const board=document.querySelector('.fish227');
   if(!board||active.uid!==r.uid||board.dataset.bound)return;
   board.dataset.bound="1";
   board.querySelectorAll('.fishPicks img').forEach((img,i)=>{
    img.style.visibility='hidden';
    DiceStage.cardPrint(pictures[i]).then(src=>{
     if(img.isConnected)img.src=src
    }).catch(()=>{/* Keep the original image if Canvas export is unavailable. */})
     .finally(()=>img.style.visibility='')
   });
   const ds=board.querySelector('.ds227'),open=board.querySelector('[data-v=open]');
   if(open&&shaking)open.disabled=true;
   DiceStage.mount(ds,animate,!bank&&matched.length>0,1110-(now-active.started));
   TablePlayers.bind(board,r,{nm,send});
  });
  return `<section class="fish227 lmFelt"><span class="lmVersionStamp">v238</span>${players}${stage}<div class="fishControls">${controls}</div></section>${result}`
 }
 window.FishTable227={render,gift:TablePlayers.gift}
})();
