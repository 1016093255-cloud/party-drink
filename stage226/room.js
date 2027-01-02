(()=>{
const el=id=>document.getElementById(id);
// Keep pending player actions outside the relay-only scope so iframe actions
// can be queued safely while the table is still synchronizing.
let queuedMove=null;
// Unlock on a room gesture even when another player will start the deal.
if(!table){
 const prime=()=>{
  try{
   if(!window.AudioContext||localStorage.getItem('lm206.sound')==='off')return;
   const ctx=window.lmRoomAudio??=new AudioContext();
   if(ctx.state!=='running')ctx.resume().catch(()=>{});
  }catch{}
 };
 document.addEventListener('click',e=>{if(e.target.closest('#lobby,#online'))prime()},true)
}
if(table){
 let applying=false;
 const items='[data-score-delta],[data-nn-card],[data-rm-slice]'.split(',');
 const statics=[...document.querySelectorAll('button,#playingCardTrigger')].filter(x=>!x.closest('#playerModal')&&!x.matches('.nn-seat-btn,#online,#scoreAddPlayerBtn,#playerToggleBtn,#muteBtn,#showRulesBtn,#closeRulesModalBtn,#editWheelBtn,#closeWheelEditorBtn'));
 const nodes=()=>statics.concat(...items.map(s=>Array.from(document.querySelectorAll(s))));
 const idFor=x=>items.find(s=>x.matches(s))||'base';
 function send(x){
   if(state.spinning&&x.matches('#spinBtn,#wheelSpinAgainBtn,.preset-btn,#addSliceBtn,[data-rm-slice]'))return;
   if(x.id==='playerToggleBtn')return parent.openLobby();
   let group=idFor(x),idx=(group==='base'?statics:[...document.querySelectorAll(group)]).indexOf(x);
   if(idx<0)return;
   let value=x.id==='bombGuessBtn'?el('bombGuessInput').value:x.id==='addSliceBtn'?el('newSliceInput').value:'';
   parent.playMove({group,idx,value});
 }
 document.addEventListener('click',e=>{
   if(applying)return;
   const x=e.target.closest('button,#playingCardTrigger,[data-nn-card]');
   if(!x||(!nodes().includes(x)&&x.id!=='playerToggleBtn'))return;
   e.stopImmediatePropagation();e.preventDefault();queueMicrotask(()=>send(x));
 },true);
 document.addEventListener('keydown',e=>{
   if(e.key!=='Enter')return;
   const id={bombGuessInput:'bombGuessBtn',newSliceInput:'addSliceBtn'}[e.target.id];
   if(id){e.stopImmediatePropagation();e.preventDefault();send(el(id))}
 },true);
 window.hostOnly=i=>statics[i]?.hasAttribute('data-tab')||statics[i]?.id==='resetScoresBtn';
 window.applyMove=({group,idx,value,seat})=>{
   if(!Number.isInteger(idx)||typeof value!=='string'||value.length>60||!table.names[seat])return;
   if(group==='[data-rm-slice]')renderSliceEditor();
   const x=group==='base'?statics[idx]:items.includes(group)?document.querySelectorAll(group)[idx]:null;
   if(!x||x.id==='resetScoresBtn'&&seat!==0)return;
   if(x.id==='bombGuessBtn')el('bombGuessInput').value=value;
   if(x.id==='addSliceBtn')el('newSliceInput').value=value;
   applying=true;
   try{
     window.actor100=seat;applyWheelMove(x,window.replayingTable);
     if(x.dataset.tab)x.scrollIntoView({block:'nearest',inline:'nearest'});
   }finally{applying=false}
 };
 window.addEventListener('load',()=>parent.tableReady(window));
 return;
}
const style=document.createElement('style');style.textContent=`
#lobby{background:#19172b;color:#fff;width:min(92vw,420px);margin:auto;padding:22px;border-radius:24px;border:1px solid #ffffff22;max-height:90dvh;overflow:auto;text-align:left}
#lobby::backdrop{background:#080618dc}
#lobby input,#lobby button,#partyBar button{padding:11px;border-radius:14px;background:#ffffff12;color:white;font-weight:600}
#lobby input{width:100%;margin:6px 0 12px;font-size:16px}
#lobby button{margin:4px 0;font-size:14px}
#lobby .hot{background:linear-gradient(110deg,#ffd366,#ff9370);color:#261528;width:100%}
#lobby button:disabled{opacity:.45}
#lobby small{color:#c5bedb;display:block;line-height:1.65;margin:10px 0}
#partyBar{position:fixed;inset:0 0 auto;z-index:9998;background:#201931;color:#ffda86;font-size:13px;display:flex;align-items:center;padding:env(safe-area-inset-top) 12px 0;height:calc(48px + env(safe-area-inset-top));gap:8px}
#partyBar button{padding:5px 10px;margin-left:auto;white-space:nowrap}
#partyFrame[data-wheel-large]{height:100%;z-index:2147483646}
#partyFrame{position:fixed;inset:auto 0 0;width:100%;height:calc(100% - 48px - env(safe-area-inset-top));background:#100d21;z-index:9997;border:0}
#lobby [hidden],#partyBar[hidden]{display:none!important}
#partyQR img{margin:10px auto;border-radius:10px}
`;document.head.append(style);
document.body.insertAdjacentHTML('beforeend',`
<div id="partyBar" hidden><span id="partyInfo"></span><button id="voiceBtn">🎙️ 语音</button><button id="backLobby">房间</button></div>
<dialog id="lobby">
<button id="dismiss" style="float:right;padding:5px 12px">关闭</button>
<h2 style="font-size:23px;font-weight:800">联机大厅</h2>
<small>2–10 人 · 同桌或异地 · 无需账号</small>
<div id="entry">
<label>昵称<input id="nick" maxlength="8" placeholder="怎么称呼你？"></label>
<button class="hot" id="relay">创建中转房间 · 推荐</button>
<small>不用两台手机直连。仅用邀请链接或扫码加入。加密消息经 EMQX 公共测试服务转发，服务可能中断。邀请链接含房间密钥，只发给熟人。开局后房主可暂离，其他人继续玩。请保留游戏页面。</small>
<div id="direct"><button id="createRoom">创建直连房间</button>
<small>或输入朋友发来的 6 位房间号</small>
<div style="display:flex;gap:8px"><input id="pin" inputmode="numeric" maxlength="6" placeholder="房间号" style="min-width:0;margin:4px 0"><button style="min-width:90px" id="joinRoom">加入</button></div>
<small>通过 PeerJS 撮合，设备直接连接，网络地址可能对同桌可见。仅邀请熟人，部分网络无法直连。房主请保持前台，刷新或退出会解散房间。</small></div>
</div>
<div id="waiting" hidden>
<strong id="codeLabel" style="font-size:24px;letter-spacing:3px;color:#ffce70"></strong>
<div id="partyQR"></div><button id="invite">复制邀请链接</button>
<p id="seats" style="margin:10px 0;overflow-wrap:anywhere"></p>
<small>中转房开局后，房主暂离时其他人可切换游戏。新一局按在线人数开局，暂离者回来后下一局入座。轮到暂离玩家时可跳过，发起人暂离时可重新开局。记分按当前玩家。仅适合熟人娱乐，暗牌不防作弊。开局后锁定座位，断线可重连。</small>
<button id="begin" class="hot">开始游戏</button>
<button id="repair" hidden>恢复中转连接</button> <button id="awake" hidden>保持亮屏</button><small id="health" role="status"></small><button id="again">重新连接</button>
<button id="leave">退出房间</button>
</div>
<p id="notice" style="font-size:14px;color:#ffc778;margin-top:10px" role="status"></p>
</dialog>`);
const lobby=el('lobby'),note=t=>el('notice').textContent=t;
let peer,host=false,code,me=0,roster=[],active=false,ready=false,link,seq=[],engine,token,started=false,attempt=0,connections=new Map(),config,identity,assets;
let voiceStream=null,voiceCalls=new Map(),voiceOn=false;
async function toggleVoice(){
 if(voiceOn){voiceCalls.forEach(c=>c.close?.());voiceCalls.clear();voiceStream?.getTracks().forEach(t=>t.stop());voiceStream=null;voiceOn=false;el('voiceBtn').textContent='🎙️ 语音';return}
 if(!navigator.mediaDevices?.getUserMedia)return note('当前浏览器不支持麦克风');
 if(relayKey)return note('中转房语音正在连接，请先使用直连房间');
 try{voiceStream=await navigator.mediaDevices.getUserMedia({audio:true});voiceOn=true;el('voiceBtn').textContent='🔇 关闭语音';
  connections.forEach(c=>{if(c.id&&peer?.call){const call=peer.call(c.id,voiceStream);call.on('stream',stream=>{const audio=new Audio();audio.srcObject=stream;audio.autoplay=true;audio.play().catch(()=>{})});voiceCalls.set(c.id,call)}})
 }catch{note('未获得麦克风权限')}
}
el('voiceBtn').onclick=toggleVoice;
const random=()=>crypto.getRandomValues(new Uint32Array(1))[0];
const load=src=>new Promise((ok,no)=>{let s=document.createElement('script');s.src=src+'?v=238';s.onload=ok;s.onerror=no;document.head.append(s)});
const getAssets=()=>assets??=Promise.all([load('peer.js'),load('qr.js')]).catch(e=>{assets=null;throw e});
const previewVersion='244';
const url=()=>location.origin+location.pathname+'?v='+previewVersion+(relayKey?'#join='+relayKey:'#room='+code);
window.openLobby=()=>{
 if(window.welcomePending){window.addEventListener('welcomeaccepted',openLobby,{once:true});return}
 if(!lobby.open)lobby.showModal()
};
el('online').onclick=el('backLobby').onclick=openLobby;
el('dismiss').onclick=()=>lobby.close();
let hash=location.hash.match(/^#room=(\d{6})$/);
if(hash){el('pin').value=hash[1];openLobby()}
let lock=null,keep=false;
async function screenOn(){
 if(!keep||document.hidden||lock)return;
 try{lock=await navigator.wakeLock.request('screen');lock.addEventListener('release',()=>{lock=null;el('awake').textContent=keep?'重新保持亮屏':'保持亮屏'});el('awake').textContent='关闭常亮'}
 catch{keep=false;el('awake').textContent='系统未允许常亮'}
}
el('awake').onclick=async()=>{if(lock){keep=false;await lock.release()}else{keep=true;screenOn()}};
document.addEventListener('visibilitychange',screenOn);
let shared=null;let relayKey='',mqLoad;
window.addEventListener('hashchange',()=>{if(!active&&location.hash.startsWith('#join='))location.reload()});
const ticket=location.hash.match(/^#join=([a-f0-9]{64})$/);
if(ticket){el('direct').hidden=true;el('relay').textContent='加入朋友的中转房间';openLobby()}
el('relay').onclick=()=>startRelay(!ticket);
async function startRelay(owner){
 const name=el('nick').value.trim().slice(0,8);
 if(!el('nick').value.trim())return note('先填昵称');
 const run=++attempt;peer?.destroy();host=owner;active=false;
 const valid=()=>run===attempt;
 const buttons=v=>['relay','createRoom','joinRoom'].forEach(id=>el(id).disabled=v);
 buttons(true);note('正在连接加密中转…');
 let client,watch,deadline,interval,closed=false;
 const stop=()=>{closed=true;clearInterval(interval);clearTimeout(deadline);clearTimeout(watch);client?.end(true)};
 peer={destroy:stop};
 const error=msg=>{if(valid()&&!closed){stop();fail(msg);buttons(false)}};
 deadline=setTimeout(()=>error('中转连接超时，请在浏览器中重试，或改用直连房间'),25000);
 try{
 relayKey=owner?crypto.randomUUID().replaceAll('-','')+crypto.randomUUID().replaceAll('-',''):ticket[1];
 const raw=Uint8Array.from(relayKey.match(/../g),x=>parseInt(x,16));
 const key=await crypto.subtle.importKey('raw',raw,'AES-GCM',false,['encrypt','decrypt']);
 const topic='pt90/'+Array.from(new Uint8Array(await crypto.subtle.digest('SHA-256',raw))).slice(0,16).map(x=>x.toString(16).padStart(2,'0')).join('');
 code='中转房';identity=topic;
 token=sessionStorage.getItem(identity)||crypto.randomUUID();sessionStorage.setItem(identity,token);
 const self=owner?'host':(sessionStorage.getItem(topic+'-id')||crypto.randomUUID()),peers=new Map(),seen=new Set();
 sessionStorage.setItem(topic+'-id',self);await Promise.all([mqLoad??=load('mqtt.min.js').catch(e=>{mqLoad=null;throw e}),window.qrcode?null:load('qr.js')]);
 if(!valid()||closed)return;
 client=mqtt.connect('wss://broker.emqx.io:8084/mqtt',{clientId:'pt4'+crypto.randomUUID().replaceAll('-','').slice(0,19),connectTimeout:7500,reconnectPeriod:1500,keepalive:20,resubscribe:false,clean:true});
 let output=Promise.resolve(),input=Promise.resolve(),last=0,live=false;
 function send(to,data){
   if(!valid()||closed||!live)return;
   const bytes=new TextEncoder().encode(JSON.stringify({from:self,to,data,ts:Date.now()}));
   output=output.then(async()=>{
    const iv=crypto.getRandomValues(new Uint8Array(12));
    const cipher=await crypto.subtle.encrypt({name:'AES-GCM',iv},key,bytes);
    const packet=new Uint8Array(12+cipher.byteLength);packet.set(iv);packet.set(new Uint8Array(cipher),12);
    if(!closed&&live)client.publish(topic+'/'+to,packet,{qos:1,retain:false})
   }).catch(()=>note('发送失败，请重连'));
 }
 let established=false,probe=Date.now(),lastReset=0;
 function health(t){el('health').textContent=t;bar(t)}
 function repair(force=false){
  if(!valid()||closed||document.hidden)return;
  if(!force&&Date.now()-lastReset<25000)return;
  lastReset=Date.now();active=false;live=false;health('正在恢复中转连接…');
  try{client.reconnect()}catch{note('请稍后再点恢复中转连接')}
 }
 el('repair').onclick=()=>repair(true);
 const hello=()=>send('host',{t:'hello',name,token,offset:started?seq.length:0,game:config?.seed});
 function status(c,v){
  const p=roster[c.seat];if(!p||p.away===v)return;
  p.away=v;sync()
 }
 // Once the game starts, every seat keeps its own copy of the ordered game log.
 let clock=0,serial=0;
 const byId=new Map(),seenAt=[],counts=[],rows=[],pending=new Map();
 const compare=(a,b)=>a.tick-b.tick||a.seat-b.seat||a.serial-b.serial;
 function validMove(a){
   return a&&Number.isSafeInteger(a.tick)&&a.tick>0&&a.tick<1e12&&
     Number.isInteger(a.seat)&&!!roster[a.seat]&&Number.isSafeInteger(a.serial)&&a.serial>0&&
     typeof a.group==='string'&&a.group.length<=30&&Number.isInteger(a.idx)&&a.idx>=0&&
     typeof a.value==='string'&&a.value.length<=(a.group==='hub'?16000:60)
 }
 function merge(list,replay=false){
   let add=[];
   for(const a of list){
    if(!validMove(a))continue;
    const id=a.seat+'-'+a.serial;
    if(byId.has(id))continue;
    byId.set(id,a);add.push(a);clock=Math.max(clock,a.tick);
    if(a.seat===me)serial=Math.max(serial,a.serial);
    const row=rows[a.seat]??=new Map();row.set(a.serial,a);
    counts[a.seat]??=0;
    while(row.has(counts[a.seat]+1))counts[a.seat]++;
   }
   if(!add.length)return;
   add.sort(compare);
   if(seq.length&&compare(seq.at(-1),add[0])>=0){
    // Independent submissions commute. Keep the current frame and any unfinished input.
    const overlap=seq.slice(seq.findIndex(m=>compare(m,add[0])>=0)).concat(add);
    let independent=false;
    if(overlap.every(m=>m.group==='hub')&&new Set(overlap.map(m=>m.seat)).size===overlap.length){
      try{
        const ops=overlap.map(m=>JSON.parse(m.value));
        const onlyGestures=ops.every(o=>o.t==='lmGift');
        const withPlay=ops.filter(o=>o.t!=='lmGift').length===1&&ops.some(o=>o.t==='poker')&&ops.every(o=>o.r&&o.r===ops[0].r);
        independent=onlyGestures||withPlay||ops.every(o=>o.t==='poker'&&o.r===ops[0].r&&['split','keep','swap','surrender'].includes(o.x?.op))||ops.every(o=>o.t==='key')||ops.every(o=>o.t==='answer'&&o.r&&o.r===ops[0].r);
      }catch{}
    }
    seq=seq.concat(add).sort(compare);
    // In Bull, separate seat reveals commute. Keep authority responses ordered.
    if(!independent&&overlap.every(m=>m.group==='hub')){
     try{
      const ops=overlap.map(m=>JSON.parse(m.value));
      independent=ops.every(o=>o.t==='bull'&&o.r===ops[0].r&&o.x?.seq===ops[0].x.seq&&['flip','opened'].includes(o.x?.op))&&
       new Set(ops.filter(o=>o.x.op==='opened').map(o=>o.x.i)).size===ops.filter(o=>o.x.op==='opened').length;
     }catch{}
    }
    if(!independent)launch();
    else if(ready)for(const m of add)engine.applyMove(m);
    return
   }
   if(replay&&ready)engine.replayingTable=true;
   try{for(const a of add)apply(a)}finally{if(replay&&ready)engine.replayingTable=false}
 }
 function group(data){send('table',{...data,round:config.seed,seat:me})}
 let replyTimer,lastPulse=0;
 function replySoon(){
   if(replyTimer||document.hidden)return;
   replyTimer=setTimeout(()=>{replyTimer=null;pulse()},Math.max(180,800-(Date.now()-lastPulse))+me*35)
 }
 function pulse(request=false){
   if(!started||!live||document.hidden)return;
   lastPulse=Date.now();group({t:'presence',counts,request});
 }
 function mark(i,away){
   let p=roster[i];if(!p)return;
   if(!away)seenAt[i]=Date.now();
   if(!!p.away!==away||!p.on){p.away=away;p.on=true;draw();if(i===0&&me!==0)health(away?'房主暂离 · 可继续玩和切换游戏':'房主已回来')}
 }
 function tableMessage(from,m){
   if(!started||m.round!==config.seed||!Number.isInteger(m.seat)||config.ids[m.seat]!==from)return;
   if(from===self)return;
   if(m.t==='end'&&m.seat===0){error('房主已解散房间');openLobby();return}
   // Background catch-up packets do not signal a foreground return.
   if(m.t!=='missing')mark(m.seat,m.t==='away');
   if(m.t==='turn'&&m.move?.seat===m.seat)merge([m.move]);
   if(m.t==='missing'&&Array.isArray(m.moves)){merge(m.moves,true);el('health').textContent='已补齐 '+seq.length+' 次操作';replySoon()}
   if(m.t==='presence'&&Array.isArray(m.counts)){
     if(m.request)replySoon();if(!m.request&&active)el('health').textContent='中转已连接 · 已记录 '+seq.length+' 次操作';
     let batch=[],need=false;
     for(let i=0;i<roster.length;i++){
       const n=m.counts[i]||0;if(!Number.isSafeInteger(n)||n<0)continue;
       if(n>(counts[i]||0))need=true;
       for(let j=n+1;j<=Math.min(counts[i]||0,n+240);j++)batch.push(rows[i].get(j))
     }
     if(batch.length&&!pending.has(from)){
       const rank=roster.filter((p,i)=>i<me&&!p.away&&i!==m.seat).length;
       pending.set(from,setTimeout(()=>{
         pending.delete(from);
         if(!live||closed)return;
         // Send the oldest missing events first, across all seats.
         batch.sort(compare);
         for(let i=0;i<Math.min(240,batch.length);i+=16)send(from,{t:'missing',round:config.seed,seat:me,moves:batch.slice(i,i+16)})
       },(m.request?0:350)+rank*700))
     }else if(!batch.length&&pending.has(from)){clearTimeout(pending.get(from));pending.delete(from)}
     if(need&&!m.request&&Date.now()-(peer.lastAsk||0)>1500){peer.lastAsk=Date.now();replySoon()}
   }
 }
 shared={
  id:self,
  announce(data){send('table',data)},
  start(){
    if(!byId.size&&seq.length){let old=seq;seq=[];merge(old)}
    for(let i=0;i<roster.length;i++)seenAt[i]??=Date.now();
    replySoon()
  },
  move(a){
    if(!live)return;
    if(engine.hostOnly(a.idx)&&a.group==='base'&&me!==0&&!roster[0].away)return bar('房主在线，由房主切换游戏');
    let move={...a,seat:me,serial:++serial,tick:++clock};
    if(!validMove(move)){serial--;return}
    merge([move]);group({t:'turn',move})
  },
  exit(){group({t:owner?'end':'away'})}
 };

 function receive(from,m){
  if(m.round!=null){
    if(!started&&!owner&&m.t==='presence'&&Date.now()-last>3000){last=Date.now();hello()}
    return tableMessage(from,m)
  }
  if(m.t==='kickoff'&&!owner&&from==='host'&&!started){
    const seat=m.config?.ids?.indexOf(self);
    if(!(seat>0))return;
    m={...m,t:'init',me:seat,seq:[],total:0}
  }
  if(started&&m.t!=='check'&&m.t!=='hello'&&m.t!=='end')return;

  if(from===self&&m.t==='check'){probe=Date.now();return}
  if(owner){
   if(!/^[a-f0-9-]{36}$/.test(from))return;
   let c=peers.get(from);
   if(started&&m.t==='hello'&&c?.seat!=null){c.send({t:'kickoff',config,roster});return}
   if(!c&&m.t==='hello'){
    let events={};
    c={id:from,open:true,on:(e,f)=>events[e]=f,send:data=>send(from,data),close(){if(!this.open)return;this.open=false;peers.delete(from);events.close?.()},push:m=>events.data?.(m)};
    peers.set(from,c);incoming(c)
   }
   if(!c)return;
   c.time=Date.now();
   if(m.t==='away'){status(c,true);return}
   status(c,false);
   if(m.t==='hello'){c.offset=Number.isSafeInteger(m.offset)&&m.game===config?.seed&&m.offset>=0&&m.offset<=seq.length?m.offset:0;c.v5=Number.isSafeInteger(m.offset)}
   if(m.t==='bye')return c.close();
   if(m.t==='ping')return;
   if(m.t==='hello'&&c.seat!=null)return snapshot(c);
   c.push(m);return
  }
  if(from!=='host')return;
  last=Date.now();
  if(m.t==='resume'){hello();return}
  if(m.t==='away'){active=false;health('房主暂离 · 等待返回');return}
  if(m.t==='batch'){
    if(m.start>seq.length||!Array.isArray(m.moves))return;
    for(let i=0;i<m.moves.length;i++)if(m.start+i===seq.length){seq.push(m.moves[i]);if(ready){engine.replayingTable=true;try{engine.applyMove(m.moves[i])}finally{engine.replayingTable=false}}}
    if(seq.length>=m.total){active=true;health('已恢复同步')}
    return
  }
  if(m.t==='no'||m.t==='end')return error(m.why||'房主已解散房间');
  if(m.t==='init'){
   clearTimeout(deadline);established=true;
   const same=started&&m.config&&config?.seed===m.config.seed&&m.me===me;
   me=m.me;roster=m.roster;config=m.config;
   if(!same)seq=m.seq;
   else if(m.seq.length>seq.length)for(const a of m.seq.slice(seq.length))apply(a);
   active=seq.length>=(m.total||0);draw();note('中转已连接');
   if(config&&!same)launch();
   health(active?'已连接':'正在补齐进度…')
  }else if(m.t==='list'){roster=m.roster;draw()}
  else if(m.t==='move'&&active){if(m.n===seq.length+1)apply(m.move);else if(m.n>seq.length)hello()}
  else if(m.t==='pong'&&(m.n!==seq.length||m.started!==started))hello()
 }
 client.on('message',(_,packet)=>{
  if(!live||packet.length<29||packet.length>512000)return;
  input=input.then(async()=>{
   const iv=packet.slice(0,12),id=iv.toString('hex');if(seen.has(id))return;
   const body=await crypto.subtle.decrypt({name:'AES-GCM',iv},key,packet.slice(12));
   let m=JSON.parse(new TextDecoder().decode(body));
   if(!valid()||closed||(m.to!==self&&m.to!=='table')||!m.data||seen.has(id))return;
   seen.add(id);if(seen.size>4096)seen.delete(seen.values().next().value);
   receive(m.from,m.data)
  }).catch(()=>{})
 });
 link={get open(){return live},send:m=>send('host',m)};
 client.on('connect',()=>client.subscribe([topic+'/'+self,topic+'/table'],{qos:1},(e,grants)=>{
  if(e||grants?.length!==2||grants.some(g=>g.qos>2))return error('中转订阅失败，请重试');
  if(!valid()||closed)return;
  live=true;probe=Date.now();clearTimeout(watch);if(started){active=true;health('已重连 · 正在同步');pulse(true);return}
  if(owner){
    clearTimeout(deadline);established=true;active=true;me=0;health('中转已连接');if(!roster.length)roster=[{name,on:true}];
    draw();note('中转已连接，请分享链接或二维码。返回后保持页面打开。');bar('中转已连接');
    broadcast({t:'resume'})
  }else{note('中转已连接，等待房主响应…');hello();
   clearTimeout(deadline);if(!established)deadline=setTimeout(()=>{if(!active)error('房主未响应，请房主回到游戏页面后重试')},24000)}
 }));
 client.on('error',()=>note('正在重试中转连接…'));
 client.on('close',()=>{if(!valid()||closed||!live)return;live=false;active=false;health('网络中断 · 自动重连中');note('正在恢复中转连接…');bar('正在重连');});

 interval=setInterval(()=>{
   if(!valid()||closed||document.hidden||!live)return;
   if(Date.now()-probe>30000){repair();return}
   send(self,{t:'check'});
   if(started){
    for(let i=0;i<roster.length;i++)if(i!==me&&Date.now()-seenAt[i]>16000)mark(i,true);
    pulse();return
   }
   if(owner){
    for(let c of peers.values()){
     let age=Date.now()-c.time;
     if(age>300000)c.close();else if(age>20000)status(c,true)
    }
    broadcast({t:'pong',n:seq.length,started})
   }else if(!active||Date.now()-last>20000){active=false;health('等待房主 · 自动重连中');hello()}
   else send('host',{t:'ping'})
 },5000);
 function resume(){
  if(!valid()||closed)return;
  if(document.hidden){if(started){group({t:'away'});return}if(live){if(owner)broadcast({t:'away'});else send('host',{t:'away'})}return}
  if(!client.connected||!live||Date.now()-probe>30000){repair(true);return}
  if(started){active=true;pulse(true);return}
  if(!owner)hello();else broadcast({t:'resume'})
 }
 window.addEventListener('pageshow',resume);
 window.addEventListener('offline',()=>{if(valid()&&!closed){active=false;health('网络已断开 · 请保持页面打开')}});
 document.addEventListener('visibilitychange',resume);window.addEventListener('online',resume);
 }catch{error('中转启动失败，请使用新版 Safari 或 Chrome 重试')}
}

el('invite').onclick=async()=>{try{await navigator.clipboard.writeText(url());note('已复制，发给朋友即可加入')}catch{note(url())}};
function bar(t){el('partyInfo').textContent=code+' · '+t}
function draw(){
 if(ready&&started)engine?.refreshAway?.();
 el('repair').hidden=!relayKey;el('awake').hidden=!navigator.wakeLock;el('entry').hidden=true;el('waiting').hidden=false;
 el('codeLabel').textContent=relayKey?'中转房间 · 扫码加入':'房间 '+code;
 el('seats').textContent=roster.filter(p=>p.on&&!p.away).length+'/10 在线 · '+roster.map((p,i)=>p.name+(i===0?' ♛':'')+(i===me?'（你）':'')+(!p.on?' 离线':p.away?' 暂离':' 在线')).join('、');
 el('begin').hidden=!host||started;el('begin').disabled=roster.length<2||roster.some(p=>p.away||!p.on);
 el('again').hidden=host||active||!!relayKey;
 el('leave').textContent=host?'解散房间':'退出房间';
 if(!started&&!el('partyQR').children.length){let q=qrcode(0,'M');q.addData(url());q.make();el('partyQR').innerHTML=q.createImgTag(4,16)}
 el('partyQR').hidden=started;el('invite').hidden=started;
}
function broadcast(m){if(relayKey&&shared)return shared.announce(m);for(let c of connections.values())if(c.open)c.send(m)}
function sync(){draw();broadcast({t:'list',roster})}
function snapshot(c){
 if(!c.v5)return c.send({t:'init',roster,config,seq,me:c.seat});
 c.send({t:'init',roster,config,seq:[],me:c.seat,total:seq.length});
 for(let i=c.offset||0;i<seq.length;i+=8)c.send({t:'batch',start:i,total:seq.length,moves:seq.slice(i,i+8)});
}
function launch(){
 let first=!started;started=true;ready=false;if(first&&relayKey)shared.start();engine=null;window.partyConfig={...config,me};
 el('partyFrame')?.remove();let frame=document.createElement('iframe');frame.id='partyFrame';frame.title='联机游戏';frame.src='./v244.html?v='+previewVersion+'#table';
 document.body.style.overflow='hidden';document.body.append(frame);el('partyBar').hidden=false;draw();lobby.close();bar('同步中…');
}
window.tableReady=w=>{
 if(el('partyFrame')?.contentWindow!==w)return;
 engine=w;w.replayingTable=true;try{for(const a of seq)w.applyMove(a)}finally{w.replayingTable=false}
 ready=true;bar(roster[me].name+' · 已同步');
 if(queuedMove){const next=queuedMove;queuedMove=null;window.playMove(next)}
};
function apply(a){seq.push(a);if(ready)engine.applyMove(a);bar(roster[a.seat].name+' · 已操作 '+seq.length)}
function accept(a,seat){
 if(!started||!ready||!a||typeof a.group!=='string'||a.group.length>30||!Number.isInteger(a.idx)||typeof a.value!=='string'||a.value.length>(a.group==='hub'?16000:60))return;
 if(a.group==='base'&&a.idx>=0&&engine.hostOnly(a.idx)&&seat!==0)return;
 const move={seat,group:a.group,idx:a.idx,value:a.value};apply(move);broadcast({t:'move',move,n:seq.length});
}
// Only dealer handoffs consult this flag. A closed tab can keep its data channel open for a while.
window.chairReachable=i=>i===me||!roster[i]?.chairAway;
window.partyPresent=i=>i===me||(!!roster[i]?.on&&!roster[i].away);
window.canStartHub=()=>host||!!(relayKey&&roster[0]?.away);
window.playMove=a=>{
 if(!active){queuedMove=a;return bar('连接中断，正在排队重连')}
 if(!ready){queuedMove=a;return bar('正在同步，操作已排队')}
 if(relayKey&&shared)return shared.move(a);
 if(host)accept(a,0);
 else if(a.group==='base'&&engine.hostOnly(a.idx))bar('请房主切换游戏或重置');
 else if(link?.open)link.send({t:'play',a});
};
el('begin').onclick=()=>{
 if(!host||!active||started||roster.length<2||roster.some(p=>p.away||!p.on))return;
 config={seed:random(),names:roster.map(p=>p.name)};if(relayKey)config.ids=roster.map((_,i)=>i?connections.get(i).id:'host');
 if(relayKey)shared.announce({t:'kickoff',config,roster});
 else for(let c of connections.values())snapshot(c);
 launch()
};
const tokens=[];
function incoming(c){
 let last=0;
 c.on('error',()=>c.close());
 c.on('data',m=>{
 if(!m||typeof m!=='object')return;
 if(c.seat!=null){
 if(connections.get(c.seat)!==c)return;
 if(m.t==='play'&&(m.a?.group==='hub'||Date.now()-last>75)){last=Date.now();accept(m.a,c.seat)}
 return}
 if(m.t!=='hello'||typeof m.token!=='string'||!/^[a-f0-9-]{36}$/.test(m.token)||typeof m.name!=='string')return;
 const reject=why=>{c.send({t:'no',why});setTimeout(()=>c.close(),600)};
 let i=tokens.indexOf(m.token);
 if(i<1){
 if(started)return reject('已开局，请等下一局');
 if(roster.length>=10)return reject('房间已满，最多 10 人（含房主）');
 let name=m.name.trim().slice(0,10);
 if(!name||roster.some(p=>p.name===name))return reject('昵称已被使用，请换一个');
 i=roster.length;tokens[i]=m.token;roster.push({name,on:true})
 }
 let old=connections.get(i);connections.set(i,c);c.seat=i;roster[i].on=true;roster[i].away=false;old?.close();
 const pc=c.peerConnection;
 const checkSeat=()=>{
  if(connections.get(c.seat)!==c)return;
  const seat=roster[c.seat],away=['failed','closed','disconnected'].includes(pc.connectionState);
  if(!!seat.chairAway===away)return;
  seat.chairAway=away;
  if(engine?.chairTable236?.())sync()
 };
 delete roster[i].chairAway;
 pc?.addEventListener('connectionstatechange',checkSeat);
 snapshot(c);sync()
 });
 c.on('close',()=>{
 let i=c.seat;if(i==null||connections.get(i)!==c)return;
 connections.delete(i);roster[i].on=false;
 if(!started){
 roster.splice(i,1);tokens.splice(i,1);
 let rest=[...connections.values()];connections.clear();
 for(let x of rest){if(x.seat>i)x.seat--;connections.set(x.seat,x);snapshot(x)}
 }
 sync()
 })
}
function fail(msg){
 active=false;note(msg);bar('连接中断 · 点房间重连');
 el('again').hidden=host;el('relay').disabled=el('createRoom').disabled=el('joinRoom').disabled=false;
}
async function connect(owner,retries=0){relayKey='';
 const name=el('nick').value.trim().slice(0,8);if(!el('nick').value.trim())return note('先填昵称');
 if(!owner&&!/^\d{6}$/.test(el('pin').value))return note('请输入 6 位房间号');
 const run=++attempt;peer?.destroy();host=owner;active=false;
 code=host?String(100000+random()%900000):el('pin').value;
 identity='party8-v90-'+code;
 token=sessionStorage.getItem(identity)||crypto.randomUUID();sessionStorage.setItem(identity,token);
 el('relay').disabled=el('createRoom').disabled=el('joinRoom').disabled=true;note('正在连接…');
 try{
 await getAssets();if(run!==attempt)return;
 const p=peer=new Peer(host?identity:'guest-'+crypto.randomUUID(),{debug:1});
 let timer=setTimeout(()=>{if(run===attempt&&!active){fail('直连超时，请让房主创建中转房间并发送邀请链接');p.destroy()}},30000);
 p.on('error',e=>{if(run!==attempt)return;
 if(host&&active){note('直连异常（'+e.type+'），建议解散后创建中转房间');return}
 if(!active){clearTimeout(timer);if(retries<4&&e.type!=='peer-unavailable'){p.destroy();note('连接重试中…');setTimeout(()=>{if(run===attempt)connect(owner,retries+1)},700);return}fail(e.type==='peer-unavailable'?'未找到房间，请确认房主在线':'连接失败，请重试或换网络');p.destroy()}});
 p.on('disconnected',()=>{if(!p.destroyed&&run===attempt)setTimeout(()=>{if(!p.destroyed&&p.disconnected)p.reconnect()},1800)});
 p.on('call',call=>{if(!voiceStream)return call.close?.();call.answer(voiceStream);call.on('stream',stream=>{const audio=new Audio();audio.srcObject=stream;audio.autoplay=true;audio.play().catch(()=>{});voiceCalls.set(call.peer,call)})});
 if(host)p.on('connection',incoming);
 p.on('open',()=>{
 if(run!==attempt||active)return;
 if(host){clearTimeout(timer);active=true;me=0;roster=[{name,on:true}];draw();note('等待朋友加入，至少 2 人开局');return}
 let c=link=p.connect(identity,{reliable:true,serialization:'json'});
 c.on('open',()=>c.send({t:'hello',name,token}));
 c.on('data',m=>{
 if(run!==attempt||!m)return;
 if(m.t==='no'){clearTimeout(timer);fail(String(m.why));return}
 if(m.t==='init'){
 clearTimeout(timer);active=true;me=m.me;roster=m.roster;seq=m.seq;config=m.config;draw();note(config?'已连接':'已入座，等待房主开始');if(config)launch()
 }else if(m.t==='list'){roster=m.roster;draw()}
 else if(m.t==='move')apply(m.move);
 else if(m.t==='end'){active=false;fail('房间已解散，请退出');openLobby()}
 });
 c.on('error',()=>c.close());
 c.on('close',()=>{if(run!==attempt||!active)return;fail('已断线，正在尝试重连');setTimeout(()=>{if(run===attempt&&!active)connect(false)},2000)})
 })
 }catch{fail('无法启动联机，请在新版 Safari 或 Chrome 中重试')}
}
el('createRoom').onclick=()=>connect(true);
el('joinRoom').onclick=el('again').onclick=()=>ticket?startRelay(false):connect(false);
el('leave').onclick=()=>{
 if(host&&!confirm('解散房间并结束本局？'))return;
 if(started&&relayKey)shared.exit();else if(host)broadcast({t:'end'});else if(relayKey)link?.send({t:'bye'});
 setTimeout(()=>{attempt++;peer?.destroy();location.replace(location.href.split('#')[0]);location.reload()},180)
};
})();
