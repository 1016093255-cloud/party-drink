(()=>{
 const order=[0,1,5,2,6,7,8,4];
 let current;
 function format(sips=0,halves=0){
  const cups=halves===1?'半杯':halves?Math.floor(halves/2)+' 杯'+(halves%2?'半':''):'';
  return [sips?sips+' 口':'',cups].filter(Boolean).join(' + ')||'0 口'
 }
 function render(r,{me,nm,status,locked,verb}){
  const bank=r.p.bank,others=r.seats.filter(i=>i!==bank);
  const count=others.filter(locked).length,progress='已'+verb+' '+count+'/'+others.length;
  const many=r.seats.length>3;
  function card(i){
   const mine=i===me;
   return `<button type="button" data-player="${i}" ${mine?'disabled':''} class="${i===bank?'isBank':''}">
    <b><span>${nm(i)}</span>${mine?' · 我':' 🎁'}</b><small>${i===bank?'庄家':status(i)}</small></button>`
  }
  const pinned=me===bank||!r.seats.includes(me)?[bank]:[bank,me];
  const cards=many?pinned.map(card).join('')+(pinned.length===1?'<div class="plCount"><b>'+progress+'</b><small>闲家进度</small></div>':'')+
    '<button class="plMore" type="button"><b>玩家 '+r.seats.length+'/10</b><small>展开 · 送礼 🎁</small></button>':r.seats.map(card).join('');
  const wait=!many&&me===bank&&!r.done?'<span class="plWait">'+progress+'</span>':'';
  return '<div class="fishPlayers plBar '+(many?'plMany':'')+'">'+cards+'</div>'+wait+
   '<div class="plCenter" aria-hidden="true"></div><div class="plNotices" aria-live="polite"></div>'+
   (many?'<template class="plList">'+r.seats.map(card).join('')+'</template>':'')
 }
 function bind(board,r,{nm,send}){
  const prev=current?.uid===r.uid?current:null;
  const state=current={uid:r.uid,board,nm};
  const show=to=>{
   const list=to===null;
   state.to=to;
   const dialog=document.createElement('dialog');
   dialog.className=list?'plPanel':'lmMenu giving fishMenu';
   dialog.innerHTML='<strong>'+(list?'玩家 '+r.seats.length+'/10 · 点卡片送礼':'送给 '+nm(to))+'</strong><div>'+
    (list?board.querySelector('.plList').innerHTML:order.map(roomGifts.button).join(''))+
    '</div><button class="close">关闭</button>';
   board.append(dialog);dialog.showModal();
   dialog.onclose=()=>{if(state.dialog===dialog)delete state.to;dialog.remove()};
   state.dialog=dialog;
   dialog.onclick=e=>{
    const item=e.target.closest('button');
    if(!item||item.disabled)return;
    dialog.close();
    if(item.hasAttribute('data-player'))show(Number(item.dataset.player));
    else if(item.hasAttribute('data-item'))send('lmGift',{to,j:Number(item.dataset.item)},r)
   }
  };
  board.onclick=e=>{
   if(e.target.closest('dialog'))return;
   const target=e.target.closest('button');if(!target||target.disabled)return;
   if(target.matches('.plMore'))show(null);
   else if(target.hasAttribute('data-player'))show(Number(target.dataset.player))
  };
  if(prev?.dialog?.open&&prev.to!==undefined)show(prev.to)
 }
 function gift(r,i,x){
  if(current?.uid!==r.uid||window.replayingTable||document.hidden||!r.seats.includes(i)||!r.seats.includes(x?.to)||i===x.to||!order.includes(x.j))return;
  const target=j=>{
   if(current.uid!==r.uid||!current.board.isConnected)return null;
   const board=current.board,seat=board.querySelector('.plBar [data-player="'+j+'"]');
   if(seat){
    const box=seat.getBoundingClientRect(),bar=seat.parentElement.getBoundingClientRect();
    if(box.left>=bar.left-1&&box.right<=bar.right+1&&box.top>=0&&box.bottom<=innerHeight)return seat
   }
   return board.querySelector('.plCenter')
  };
  const from=target(i),to=target(x.to);if(!from||!to)return;
  if(to.matches('.plCenter')||from.matches('.plCenter')){
   const note=document.createElement('span');
   note.innerHTML=current.nm(i)+' 送给 '+current.nm(x.to);
   current.board.querySelector('.plNotices').append(note);setTimeout(()=>note.remove(),1950)
  }
  const audio=DiceAudio.unlock();
  roomGifts.play(roomGifts.names[x.j],from,()=>target(x.to),true,()=>typeof Sound!=='undefined'&&Sound.muted?null:audio,()=>{})
 }
 window.TablePlayers={format,render,bind,gift}
})();
