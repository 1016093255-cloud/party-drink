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
    <b><span>${nm(i)}</span>${mine?' · 我':''}</b><small>${i===bank?'庄家':status(i)}</small></button>`
  }
  const seats=many?[bank,...others]:r.seats;
  return '<div class="fishPlayers plBar '+(many?'plMany':'')+'" data-count="'+seats.length+'" data-progress="'+(me===bank&&!r.done?progress:'')+'">'+seats.map(card).join('')+'</div>'
 }
 function bind(board,r,{nm,send}){
  const prev=current?.uid===r.uid?current:null;
  const state=current={uid:r.uid,board};
  document.querySelector('#hub>h2')?.append(board.querySelector('.lmVersionStamp'));
  const hint=board.querySelector('.dsHint');
  if(hint)hint.dataset.progress=board.querySelector('.plBar').dataset.progress;
  const show=to=>{
   state.to=to;
   const dialog=document.createElement('dialog');
   dialog.className='lmMenu giving fishMenu';
   dialog.innerHTML='<strong>送给 '+nm(to)+'</strong><div>'+
    order.map(roomGifts.button).join('')+
    '</div><button class="close">关闭</button>';
   board.append(dialog);dialog.showModal();
   dialog.onclose=()=>{if(state.dialog===dialog)delete state.to;dialog.remove()};
   state.dialog=dialog;
   dialog.onclick=e=>{
    const item=e.target.closest('button');
    if(!item||item.disabled)return;
    dialog.close();
    if(item.hasAttribute('data-item'))send('lmGift',{to,j:Number(item.dataset.item)},r)
   }
  };
  board.onclick=e=>{
   if(e.target.closest('dialog'))return;
   const target=e.target.closest('button');if(!target||target.disabled)return;
   if(target.hasAttribute('data-player'))show(Number(target.dataset.player))
  };
  if(prev?.dialog?.open&&prev.to!==undefined)show(prev.to)
 }
 function gift(r,i,x){
  if(current?.uid!==r.uid||window.replayingTable||document.hidden||!r.seats.includes(i)||!r.seats.includes(x?.to)||i===x.to||!order.includes(x.j))return;
  const target=j=>{
   if(current.uid!==r.uid||!current.board.isConnected)return null;
   return current.board.querySelector('.plBar [data-player="'+j+'"]')
  };
  const from=target(i);if(!from||!target(x.to))return;
  const audio=DiceAudio.unlock();
  roomGifts.play(roomGifts.names[x.j],from,()=>target(x.to),true,()=>typeof Sound!=='undefined'&&Sound.muted?null:audio,()=>{})
 }
 window.TablePlayers={format,render,bind,gift}
})();
