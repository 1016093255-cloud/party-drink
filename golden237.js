(()=>{
 const art=window.TableCardArt,cap=20;
 const pool=r=>r.seats.reduce((sum,i)=>sum+r.p.points[i],0);
 const remaining=r=>r.p.opts.limit*r.seats.length-r.p.rev;
 const full=(p,i)=>!p.opts.mode&&p.points[i]>=cap;
 function price(p,i){
  if(p.opts.mode)return {call:1,raise:0,all:0};
  const all=cap-p.points[i],base=p.unit*(p.seen[i]?2:1);
  return {call:Math.min(base,all),raise:base*2<=all?base*2:0,all}
 }
 function finish(r,grade){
  const {p,seats}=r,best=Math.max(...p.active.map(j=>grade(p.hands[j]).score));
  p.winners=p.active.filter(j=>grade(p.hands[j]).score===best);
  const kind=grade(p.hands[p.winners[0]]).kind;
  p.mult=p.opts.mode?1:[1,1,1,2,3,4][kind];
  p.drinks=seats.map(i=>({i,sips:p.winners.includes(i)?0:p.mult}));
  p.net=seats.map(i=>Number(((p.winners.includes(i)?pool(r)/p.winners.length:0)-p.points[i]).toFixed(2)));
  r.done=true;r.out='底池 '+pool(r)+' 分'+(p.winners.length>1?' · 平分':'')
 }
 function step(r,i,{op,k,rev},grade){
  const {p,seats}=r;
  if(r.done||!seats.includes(i))return false;
  if(op==='look'){
   if(p.seen[i])return false;
   p.seen[i]=true;return true
  }
  if(i!==r.turn||rev!==p.rev||!p.active.includes(i)||full(p,i))return false;
  const cost=price(p,i);
  if(!['call','raise','all','duel','fold'].includes(op)||op==='raise'&&!cost.raise||op==='all'&&!cost.all)return false;
  let loser=null;
  if(op==='duel'){
   if(i===k||!p.active.includes(k))return false;
   const diff=grade(p.hands[i]).score-grade(p.hands[k]).score;
   loser=diff>0||diff===0&&p.opts.tie?k:i
  }else if(op==='fold'){loser=i;p.folds.push(i)}
  if(op!=='fold')p.points[i]+=cost[op==='duel'?'call':op];
  if(op==='raise')p.unit*=2;
  if(full(p,i))p.unit=cap;
  if(loser!==null){p.fold.push(loser);p.active=p.active.filter(j=>j!==loser)}
  p.lastMove={op,i,k,loser};p.rev++;
  const start=seats.indexOf(i)+1;
  const next=seats.slice(start).concat(seats.slice(0,start)).find(j=>p.active.includes(j)&&!full(p,j));
  if(p.active.length===1||remaining(r)<=0||next===undefined)finish(r,grade);
  else r.turn=next;
  return true
 }
 function settings(fields,o,host,help){
  art.warm();
  return '<section class="sgRules gfRules"><strong>炸金花 · 桌规</strong>'+fields.map(f=>'<label>'+f.title+
   (host?'<select data-rule99="'+f.key+'" data-game99="golden">'+f.labels.map((v,k)=>k<f.min?'':'<option value="'+k+'" '+(o[f.key]===k?'selected':'')+'>'+v+'</option>').join('')+'</select>':f.labels[o[f.key]])+'</label>').join('')+
   '<div><span>顺子及以下 1 口</span><span>金花 2 口</span><span>顺金 3 口</span><span>豹子 4 口</span></div>'+
   help('每人先投 1 分。经典模式闷牌跟或比 1 分，看牌后 2 分。收起不恢复闷价。加倍提高全桌单注，全下后跟或比需补至 20 分，含底注。')+
   help('所有输家按最终赢家牌型记口。基础模式跟或比固定 1 分，输家 1 口，关闭加倍和全下。底池由赢家平分，分与口分开记。')+'</section>'
 }
 function header(hub,r){
  hub.querySelector('h2').textContent='♠ 炸金花';
  hub.querySelector('h2+p').textContent=r.p.opts.mode?'基础模式 · 跟注或比牌 1 分 · 输家 1 口':'闷牌1分 / 看牌2分 · 金花×2 / 顺金×3 / 豹子×4'
 }
 const wait=ms=>new Promise(ok=>setTimeout(ok,ms));
 const slots=()=>art.slot()+art.slot()+art.slot();
 const group=(cl,title)=>'<div class="gfGroup '+cl+'"><strong>'+title+'</strong><div class="sgHand">'+slots()+'</div></div>';
 const badge=g=>'<span class="gfBadge gfK'+g.kind+'">'+g.name+'</span>';
 let live,local;
 function sound(type){
  if(document.hidden||window.replayingTable||typeof Sound!=='undefined'&&Sound.muted)return;
  if(type==='fold')return art.cue('rub');
  if(type==='duel')art.cue('flip');
  if(!['call','raise','all','duel'].includes(type))return art.cue(type);
  const ctx=DiceAudio.unlock();if(!ctx)return;
  ctx.resume().then(()=>{
   for(let i=0;i<(type==='all'?5:type==='raise'?3:2);i++){
    const t=ctx.currentTime+i*.045,o=ctx.createOscillator(),g=ctx.createGain();
    o.frequency.value=type==='duel'?210:i%2?1290:1780;if(type==='duel')o.frequency.exponentialRampToValueAtTime(60,t+.08);g.gain.value=.042;g.gain.exponentialRampToValueAtTime(.0001,t+.08);
    o.connect(g).connect(ctx.destination);o.start(t);o.stop(t+.09)
   }
  }).catch(()=>{})
 }
 function seatStatus(p,i){
  if(p.folds.includes(i))return '已弃牌';
  if(p.fold.includes(i))return '比牌输';
  return '投'+p.points[i]+'·'+(full(p,i)?'全下':p.seen[i]?'已看':'闷牌')
 }
 function table(r,ctx){
  art.warm();
  const {p,seats,done}=r,{me,nm,button}=ctx,n=seats.length;
  if(local?.uid!==r.uid)local={uid:r.uid,open:false,rev:-1};
  const cards=seats.map(i=>'<button data-player="'+i+'" '+(i===me?'disabled':'')+' class="'+
   [i===me?'txMe':'',i===p.bank?'txDealer':'',i===r.turn&&!done?'gfTurn':'',p.fold.includes(i)?'txOut':'',!done&&full(p,i)?'gfAll':''].join(' ')+'"><b><span>'+nm(i)+'</span>'+(i===p.bank?'<em>庄</em>':'')+(i===me?'<em>我</em>':'')+'</b><small>'+seatStatus(p,i)+'</small></button>').join('');
  const winner=done?p.winners[0]:null;
  const keys=['fold','call','raise','duel','all'].map(op=>button('p97','',op).replace('<button','<button disabled')).join('');
  if(live?.r===r&&!live.board.isConnected){local.open=false;local.ready=false}
  const state={r,...ctx,local,rev:p.rev};
  queueMicrotask(()=>{if(state.rev===p.rev)mount(state)});
  return '<section class="txTable lmFelt gfTable '+(done?'txDone txBusy':'')+'"><span class="lmVersionStamp">v237</span><div class="plBar txSeats" style="--cols:'+(n<=5?n:Math.ceil(n/2))+'">'+cards+'</div>'+
   (done?group('gfWinner','摊牌中'):'<div class="gfPool">底池 '+pool(r)+' 分 · 剩 '+remaining(r)+' 步摊牌</div>')+
   (p.hands[me]&&winner!==me?'<div class="gfPrivate">'+group('gfMine','我的手牌')+(done?'':button('p97','查看手牌','look','gfLook'))+'</div>':'')+
   (done?'<strong class="giftWords225 txTitle"></strong>':'<div class="gfBottom"><div class="gfHint"></div><div class="gfKeys">'+keys+'</div></div>')+
   '</section>'+(done?'<section class="txBill totals98 gfBill"></section>':'')
 }
 function controls(s){
  const {board,me,r,nm}=s,{p}=r;
  if(r.done)return;
  const {call,raise,all}=price(p,me);
  const mine=me===r.turn,locked=s.flipping||s.dueling||s.pending;
  const labels=['弃牌','跟 '+call+' 分',raise?'加倍 '+raise:'加倍','比牌 '+call,'全下'];
  board.querySelectorAll('.gfKeys button').forEach((b,k)=>{
   b.textContent=labels[k];b.disabled=!mine||locked||k===2&&!raise||k===4&&!all
  });
  board.querySelector('.gfHint').innerHTML=s.flipping?'翻牌中…':s.dueling?'比牌中…':mine?'轮到你了':'轮到 '+nm(r.turn)+'，请稍候';
  const look=board.querySelector('.gfLook');
  look.textContent=s.local.open?'收起手牌':'查看手牌'
 }
 function up(el,c){art.paint(el,c);el.classList.add('sgUp')}
 async function flip(group,cards){
  for(let j=0;j<3;j++){
   const el=group.querySelectorAll('.sgCard')[j];
   if(!el?.isConnected)return false;
   art.prepare(cards[j]);
   await el.animate([{transform:'none'},{transform:'rotateY(89deg)'}],90).finished.catch(()=>{});
   if(!el.isConnected)return false;
   up(el,cards[j]);sound('flip');
   await el.animate([{transform:'rotateY(-89deg)'},{transform:'none'}],105).finished.catch(()=>{});
   if(!el.isConnected)return false
  }
  return true
 }
 function hide(s){
  s.local.open=false;s.local.ready=false;s.flipping=false;
  const group=s.board.querySelector('.gfMine');
  group.querySelector('.sgHand').innerHTML=slots();
  group.querySelector('strong').textContent='我的手牌';
  controls(s)
 }
 async function reveal(s){
  const {r,board,me,golden}=s,group=board.querySelector('.gfMine'),cards=r.p.hands[me];
  s.local.open=true;s.flipping=true;controls(s);
  if(s.local.ready)group.querySelectorAll('.sgCard').forEach((el,j)=>up(el,cards[j]));
  else if(!await flip(group,cards))return;
  if(!board.isConnected||!s.local.open)return;
  group.querySelector('strong').innerHTML='我的手牌　'+badge(golden(cards));
  s.local.ready=true;s.flipping=false;controls(s)
 }
 function seen(r,i){
  const s=live;
  if(s?.r!==r||!s.board.isConnected)return false;
  s.board.querySelector('[data-player="'+i+'"] small').textContent=seatStatus(r.p,i);
  if(i===s.me&&s.requested){s.requested=false;reveal(s)}
  else controls(s);
  return true
 }
 function challenge(s){
  const {r,board,present,nm,me}=s;
  const dialog=document.createElement('dialog');
  dialog.className='dealerPicker chairPicker gfPicker';
  board.append(dialog);
  const ok=i=>r.p.active.includes(i)&&i!==me&&present(i)&&parent.chairReachable?.(i)!==false;
  const list=r.p.active.filter(ok),fee=price(r.p,me).call;
  dialog.innerHTML='<strong>选择比牌对手 · '+fee+' 分</strong><div>'+list.map(i=>'<button value="'+i+'">'+nm(i)+'</button>').join('')+'</div>'+(list.length?'':'没有可比的在线对手')+'<button>取消</button>';
  dialog.onclose=()=>dialog.remove();
  let target=null;
  dialog.onclick=e=>{
   const b=e.target.closest('button');if(!b)return;
   if(!b.value){dialog.close();return}
   if(target===null){
    target=Number(b.value);
    dialog.innerHTML='<strong>与 '+nm(target)+' 比牌？</strong><div><button>取消</button><button value="yes">确认 '+fee+' 分</button></div>';return
   }
   dialog.close();
   if(!ok(target))return showToast('对手已离线，请重新选择');
   if(s===live&&fee===price(r.p,me).call)submit(s,'duel',target)
  };
  dialog.showModal()
 }
 function submit(s,op,k){
  if(s.pending||s.flipping||s.dueling||s.r.turn!==s.me||s.rev!==s.r.p.rev)return;
  s.pending=true;controls(s);
  s.send('poker',{op,k,rev:s.rev},s.r);
  setTimeout(()=>{if(live===s&&s.board.isConnected&&!s.r.done){s.pending=false;controls(s)}},2500)
 }
 function action(r,v){
  const s=live;if(s?.r!==r||r.done||!s.board.isConnected)return;
  if(v==='look'){
   if(s.local.open)return hide(s);
   if(r.p.seen[s.me])return reveal(s);
   if(s.requested)return;
   s.requested=true;s.flipping=true;controls(s);
   s.send('poker',{op:'look'},r);
   setTimeout(()=>{if(s===live&&s.requested&&s.board.isConnected&&!r.done){s.requested=false;s.flipping=false;controls(s)}},2500);
   return
  }
  if(v==='duel')return challenge(s);
  submit(s,v)
 }
 async function duel(s,m){
  const {board,nm,me,r}=s;
  s.dueling=true;
  if(!r.done)controls(s);
  const panel=document.createElement('div');
  panel.className='gfDuel';panel.setAttribute('role','status');
  const involved=me===m.i||me===m.k;
  panel.innerHTML='<b>'+nm(m.i)+'　比牌　'+nm(m.k)+'</b><div class="sgMini">'+slots()+'</div><span>'+nm(m.loser)+' 比牌输</span>';
  board.append(panel);
  if(involved)panel.querySelectorAll('.sgCard').forEach((el,k)=>up(el,r.p.hands[m.loser][k]));
  sound('duel');await wait(1150);panel.remove();s.dueling=false;
  if(board.isConnected&&!r.done)controls(s)
 }
 async function showdown(s){
  const {r,me,nm,golden,board}=s,p=r.p,w=p.winners[0],groups=[[board.querySelector('.gfWinner'),w]];
  const mine=board.querySelector('.gfMine');
  if(mine)groups.push([mine,me]);
  await Promise.all(groups.map(([el,i])=>flip(el,p.hands[i])));
  if(!board.isConnected)return;
  for(const [group,i] of groups){
   group.querySelector('strong').innerHTML=(i===w?'赢家 '+nm(i):'我的手牌')+'　'+badge(golden(p.hands[i]))
  }
  const kind=golden(p.hands[w]);
  const text=(p.winners.length>1?p.winners.length+' 家平分':'底池 '+pool(r)+' 分')+' · '+kind.name+(p.mult>1?' ×'+p.mult:'');
  const title=board.querySelector('.txTitle');
  title.textContent=title.dataset.words=text;
  const rows=p.drinks.map(({i,sips},j)=>{
   const win=p.winners.includes(i),visible=!p.folds.includes(i)||i===me;
   const seat=board.querySelector('[data-player="'+i+'"]');
   seat.classList.toggle('txWin',win);
   seat.querySelector('small').textContent=win?kind.name+'·赢':(p.folds.includes(i)?'弃·':p.fold.includes(i)?'比输·':'')+'喝'+sips+'口';
   const net=p.net[j];
   return '<div><b>'+nm(i)+'</b><span class="sgMini">'+slots()+'</span><span>'+(visible?badge(golden(p.hands[i])):'已弃牌')+'</span><span>'+(net>0?'+':'')+net+' 分</span><b>'+(win?'免喝':'喝 '+sips+' 口')+'</b></div>'
  });
  const bill=board.nextElementSibling;
  bill.insertAdjacentHTML('afterbegin','<strong>本轮谁喝 · 共 '+p.drinks.reduce((n,x)=>n+x.sips,0)+' 口</strong><div>本轮结果 · '+rows.length+' 家 · 可滑动</div><div class="gfRows">'+rows.join('')+'</div>');
  bill.querySelectorAll('.sgMini').forEach((group,k)=>{
   const i=r.seats[k];if(p.folds.includes(i)&&i!==me)return;
   group.querySelectorAll('.sgCard').forEach((el,j)=>up(el,p.hands[i][j]))
  });
  board.classList.remove('txBusy');
  sound(kind.kind>=3?'special':'win')
 }
 async function mount(s){
  const board=s.board=document.querySelector('.gfTable');
  if(!board)return;
  live=s;
  const {r,me,nm,send,local}=s,p=r.p;
  TablePlayers.bind(board,r,{nm,send});
  const chat=document.getElementById('chatBody128');
  if(chat&&(local.rev===-1||r.done))chat.hidden=true;
  const fresh=local.rev!==p.rev&&!window.replayingTable;
  local.rev=p.rev;
  if(!r.done){
   controls(s);
   for(const c of p.hands[me])art.prepare(c);
   if(local.open)reveal(s)
  }
  if(fresh&&p.lastMove?.op==='duel')await duel(s,p.lastMove);
  else if(fresh)sound(p.lastMove?.op||'deal');
  if(r.done&&board.isConnected)await showdown(s)
 }
 document.addEventListener('visibilitychange',()=>{
  if(document.hidden&&live?.board.isConnected&&!live.r.done){live.requested=false;hide(live)}
 });
 for(const type of ['click','touchend'])document.addEventListener(type,()=>{
  if(document.querySelector('.gfTable'))DiceAudio.unlock()
 },{capture:true,passive:true});
 window.Golden237={step,price,table,action,settings,seen,header}
})();
