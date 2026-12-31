(()=>{
 let ctx;
 function unlock(){
  try{
   if(navigator.audioSession && navigator.audioSession.type!=='playback')navigator.audioSession.type='playback';
  }catch{}
  try{
   const Audio=window.AudioContext||window.webkitAudioContext;
   ctx=parent.lmRoomAudio||ctx;
   if(!ctx||ctx.state==='closed')ctx=parent.lmRoomAudio=new Audio();
   if(ctx.state!=='running')ctx.resume().catch(()=>{});
   return ctx
  }catch{return null}
 }
 for(const type of ['click','touchend'])document.addEventListener(type,()=>{
  if(document.querySelector('.ds227'))unlock()
 },{capture:true,passive:true});
 async function play(effect){
  if((typeof Sound!=="undefined"&&Sound.muted)||window.replayingTable||document.hidden)return;
  const c=unlock();if(!c)return;
  try{await c.resume()}catch{return}
  if(c.state!=='running'||document.hidden)return;
  const now=c.currentTime+.01;
  function note(t,hz,end,len,level,wave='sine'){
   const o=c.createOscillator(),g=c.createGain(),a=now+t;
   o.type=wave;o.frequency.setValueAtTime(hz,a);o.frequency.exponentialRampToValueAtTime(end,a+len);
   g.gain.setValueAtTime(.0001,a);g.gain.linearRampToValueAtTime(level,a+.003);
   g.gain.exponentialRampToValueAtTime(.0001,a+len);
   o.connect(g).connect(c.destination);o.start(a);o.stop(a+len+.01)
  }
  if(effect==='shake'){
   for(let t of [0,.035,.11,.14,.21,.28,.32,.36,.49,.54,.56,.63,.7,.75,.78,.84]){
    note(t,950+Math.random()*750,410,.048,.066,'triangle');
    note(t,2450+Math.random()*900,1640,.035,.029)
   }
   note(.92,175,51,.24,.18);note(.94,480,160,.076,.065,'triangle')
  }
  if(effect==='lift'){note(0,260,850,.18,.064,'triangle');note(.06,1430,940,.15,.035);
   for(let t of [.34,.43,.52])note(t,410,117,.085,.055)}
  if(effect==='win'){note(.46,1320,1318,.4,.064);note(.55,1763,1760,.49,.045)}
 }
 window.DiceAudio={unlock,play}
})();
