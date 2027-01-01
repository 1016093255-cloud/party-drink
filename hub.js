(()=>{
const $=id=>document.getElementById(id),online=!!table,me=table?.me??0,names=table?.names||[],n=names.length,range=k=>Array.from({length:k},(_,i)=>i),ids=range(n),esc=x=>escapeHtml(String(x)),safe=i=>names[i]||'弃权',nm=i=>esc(safe(i)),list=a=>a.map(safe).join('、'),rand=k=>Math.floor(crypto.getRandomValues(new Uint32Array(1))[0]/4294967296*k),one=a=>a[rand(a.length)],shuffle=a=>{let b=[...a];for(let i=b.length-1;i;i--){let j=rand(i+1);[b[i],b[j]]=[b[j],b[i]]}return b};
const groups=[['热门','人气开场','🎉','#ffca75'],['整蛊','整蛊互动','🎭','#bda4ff'],['竞技','竞技场','🏁','#75e1da'],['心动','心动深夜局','💗','#ff96c9'],['经典','经典桌游','🎡','#ffc879'],['♠️ 扑克','扑克专区','♠️','#ffda87']];
const games={};
let chatLines=[];
function ensureChatUI(){
 if(!online||$('chatDock128'))return;
 const box=document.createElement('div');box.id='chatDock128';box.innerHTML='<button id="chatToggle128">💬 聊天</button><div id="chatBody128" hidden><div id="chatLog128"></div><div><input id="chatInput128" maxlength="120" placeholder="输入消息"><button id="chatSend128">发送</button></div></div>';
 document.body.append(box);
 let dragging=false,moved=false,startX=0,startY=0,startLeft=0,startTop=0;
 const toggle=$('chatToggle128');
 toggle.onclick=()=>{if(!moved)$('chatBody128').hidden=!$('chatBody128').hidden;moved=false};
 toggle.onpointerdown=e=>{dragging=true;moved=false;startX=e.clientX;startY=e.clientY;const r=box.getBoundingClientRect();startLeft=r.left;startTop=r.top;toggle.setPointerCapture?.(e.pointerId)};
 const moveChat=e=>{if(!dragging)return;const dx=e.clientX-startX,dy=e.clientY-startY;if(Math.abs(dx)+Math.abs(dy)>4)moved=true;box.style.left=Math.max(4,startLeft+dx)+'px';box.style.top=Math.max(4,startTop+dy)+'px';box.style.right='auto';box.style.bottom='auto'};
 const stopChat=()=>{dragging=false};
 document.addEventListener('pointermove',moveChat);document.addEventListener('pointerup',stopChat);
 $('chatSend128').onclick=()=>{const input=$('chatInput128'),text=input.value.trim();if(!text||!round)return;send('chat',text,round);input.value=''};
 $('chatInput128').onkeydown=e=>{if(e.key==='Enter')$('chatSend128').click()};
}
function showChatLine(name,text){
 chatLines.push({name,text});chatLines=chatLines.slice(-30);
 const log=$('chatLog128');if(log){log.innerHTML=chatLines.map(x=>'<div><b>'+esc(x.name)+'</b> '+esc(x.text)+'</div>').join('');log.scrollTop=log.scrollHeight}
}
for(let line of `0 spy 🕵️ 谁是卧底 4 各自看词，轮流描述。单独票出卧底则平民赢，平票卧底赢。
0 bombpass 💣 定时炸弹 2 选一人传递炸弹。限时随机，爆炸时拿着的人输。
0 speed ⚡ 手速之王 2 各自点准备，变绿后立刻按下。按手机本地反应时间排名，抢跑无效。
0 likely 👉 谁最有可能 3 选出最符合描述的人。只公布票数，不能投自己。
0 high 🃏 扑克比大小 2 偷看牌面，可换一次暗牌。A最大，同点并列。
0 race 🏇 疯狂赛马 2 选一匹马，可以选同一匹。揭晓后一起看比赛。
1 lies 🤥 两真一假 3 出题人写三句话，指定一句假话。其余玩家猜哪句是假的。
1 choice ⚖️ 终极二选一 2 各选一边，少数派做鬼脸。平票或全选同边则大家赢。
1 traitor 🎭 谁是内鬼 4 一人收到秘密任务，其余人观察。内鬼完成任务且没被单独票出就赢。
1 king 👑 国王下令 3 国王选号码和挑战，再揭晓执行者。挑战可拒绝。
1 secret 🫧 匿名爆料 3 各写一件自己的趣事，抽一条猜作者。只写愿意公开的内容。
1 heart 💌 心动连线 2 秘密选择一人，只公布互相选择的组合。可以弃权。
2 croc 🐊 鳄鱼拔牙 2 轮流拔牙，拔到坏牙的人中招。
2 balloon 🎈 气球爆炸 2 每次充气一至三下，气球在谁手里爆掉谁输。
2 wire 🧨 幸运拆弹 2 轮流剪线，剪到唯一的引爆线就输。
2 rps ✊ 石头剪刀布 2 同时出拳，输家淘汰。三种拳同时出现或全同则重来。
2 ten ⏱️ 极限十秒 2 按开始，凭感觉十秒后按停。误差最小获胜。
2 escape 🚪 幸运大逃杀 3 选一间房，每轮封锁一间有人房。全员同房则重选。
2 memory 🍓 记忆翻牌 2 轮流翻两张。同图得分继续翻，翻错换人，配完比总分。
0 drawguess 🎨 你画我猜 2 一人画图，其他人抢答。轮流作画，答对得分。
0 describeguess 🗣️ 你说我猜 2 一人描述词语，其他人抢答。不能直接说出答案。
0 quickbuzz ⚡ 抢答王 2 看到题目后抢先按铃，答对得分，答错扣分。
0 memorymulti 🧠 记忆翻牌多人版 2 轮流翻牌配对，配对成功继续，最后按分数排名。
3 vote 🫶 匿名投票局 3 轻松、暧昧、深夜三档话题。只公布票数，不能投自己。
3 duo 👫 默契大考验 2 随机两人回答五题，其他人竞猜每题答案是否一致。
3 task 🤫 秘密任务 2 偷看后收起，玩其他游戏时暗中完成。回来报完成、指认和揭晓。
3 match 💘 灵魂匹配 2 各自回答十题，比较两两答案相似度。仅供娱乐。
3 mail 📬 匿名信箱 2 各寄一封预设短笺。收件人可拒收、私读、公开或猜作者。
3 pick 🌙 今晚你选谁 2 情境选人，可选择只看票数、双向匹配或自愿公开。
3 pulse 💓 心动温度计 2 给同一个暧昧瞬间打分，只公布平均温度。
3 line 🚦 恋爱红线 2 匿名表态，看看全桌能否达成共识。只公布总票数。
3 mind 🔮 猜透你的心 2 随机一位主角公开答案，其他人猜主角会怎么选。
3 date 🌃 午夜碰头 2 选个地点秘密赴约，揭晓各地点的人数，看看谁落单。
5 holdem ♠ 德州扑克 2 两张底牌配五张公共牌，比最佳五张。
5 maida 🎲 买大买小 2 闲家选大小或围骰及酒量，庄家摇盅开骰。
5 yuxiexie 🦀 鱼虾蟹 2 闲家各选一个图案，庄家开盅逐家结算。
5 sangong 🃏 三公 2 每人三张牌，闲家逐一和庄家比大小。
5 longmen ♠️ 龙门锄大地 3 方块2首出，变子组炸，按龙门规则接牌。
5 shuiyu 🐢 龙门水鱼 2 每人四张，摆好头尾两墩。闲家选开牌、盖牌或强攻，庄家逐家比牌。
5 cardbomb 💣 扑克炸弹 2 每局设一个炸弹点数，按顺序轮流抽牌，翻到这个点数的人中招。
5 twentyone 🂡 21点 2 轮流要牌或停牌，每个人与系统庄家比。超过21点就输，庄家按游戏规则补牌。
5 golden 👑 炸金花 2 三张牌比牌型，轮到你可跟、弃或指定比牌。每人起始放1分，达到桌规行动上限时，剩余玩家摊牌。
5 bluff 🤥 吹牛扑克 3 轮流盖牌，依次报A到K。下家可相信或质疑，先出完且通过检验的人赢。
5 indian 🪶 印第安扑克 2 只看别人的牌，按游戏规则决定能否盲换。全部确认后比大小。
5 chain 🔗 扑克接龙 2 从指定牌开始，同花色向两侧接牌，其他花色可从相同点数开始。无牌自动跳过，先出完获胜。
5 pyramid 🔺 死亡金字塔 2 从底层向上翻15张牌，手牌有同点数就按游戏规则计分。
4 wheel 🎡 喝酒大转盘 1 自定义转盘
4 kings 🃏 国王扑克牌 1 抽牌看规则
4 cards 💬 真心话大冒险 1 153张题卡
4 bomb 💣 数字炸弹 1 猜数字缩范围
4 gate 🥅 射龙门 1 两张牌之间
4 niuniu 🐮 斗牛 1 五张牌比大小
4 scoreboard 🏆 记分榜 1 查看战绩`.split('\n')){
 let [g,id,icon,title,m,rule]=line.split(' ');games[id]={group:+g,id,icon,title,min:+m,rule}
}
const arr=x=>x.split('|'),questions=arr('旅行去哪 海边 山里|约会 看电影 散步|晚餐 在家做 下馆子|养宠物 猫 狗|假日 睡懒觉 早起|沟通 电话 文字|生活 随性 计划|季节 夏天 冬天|感情 主动 等暗示|收到礼物 惊喜 事先商量|旅行 故地重游 探索新城|矛盾 立即沟通 冷静再聊|一起听歌 摇滚 民谣|聚会 大桌热闹 三五好友|合拍 爱好相同 性格互补|浪漫 鲜花 手写信|散心 独处 找好友|生活地点 繁华都市 安静小镇|遇到难题 想听安慰 想听建议|周末 出门玩 宅在家').map(x=>x.split(' ')),
missions=arr('让人主动夸你|让人问时间|带动一次鼓掌|让人说你名字两次|引出家乡话|让大家倒数三秒|让人讲笑话|让人提到水果|让人哼歌|让人说真的假的|让人说一种颜色|引出明天的计划|引出一个地名|让大家讨论一道菜|让人说一部电影|让朋友模仿你|引出生日快乐|让人自报星座|引出童年故事|引出一声猫叫'),
horses=arr('闪电|桃子|追风|阿福|小满|乌龙'),rooms=arr('🌲森林|🏖海滩|🏰城堡|🌋火山|🌙月球'),rps=arr('石头 ✊|剪刀 ✌️|布 🖐️'),letters=arr('你笑起来很好看。|今晚有你在，气氛真好。|谢谢你总是照顾大家。|很高兴今天认识你。|你真的很有趣！|下次还想和你一队。|希望你最近一切顺利。|你值得被认真喜欢。'),challenges=arr('夸夸自己|模仿刚睡醒的猫|给今晚起电影名|哼首歌让人猜|说绕口令|分享小确幸');
const rules={
 heart:'双向心动的两人举杯，单向保密',vote:'得票最多的人举杯，并列一起',
 pick:'只看票数时最高票举杯，双向模式配对举杯，公开模式只展示选择',
 task:'未报完成的人举杯',match:'最高匹配组合举杯，并列一起',mail:'信箱只传心意，不点名',
 duo:'五题结束后，默契不足三题的搭档举杯',
 pulse:'偏离平均分最远的人举杯，并列一起，全员相同免杯',
 line:'两边都有人选时全桌举杯，一致则免杯',
 mind:'猜错的人举杯，主角跳过则免杯',date:'独自到场的人举杯'
};
const targets100={
 spy:'落败阵营',traitor:'被单独票出的内鬼',
 speed:'最慢及抢跑者',ten:'误差最大',high:'最小点数',memory:'最低分',
 race:'没选中冠军',likely:'最高票（含并列）',lies:'猜错者',secret:'猜错者（作者除外）',
 choice:'有少数派时全桌',king:'指定号码',
 rps:'每轮淘汰者',escape:'每轮被封锁者',
 bombpass:'爆炸时持有人',croc:'拔坏牙的人',wire:'剪错的人',balloon:'撑爆者',
 heart:rules.heart,pick:rules.pick,
 vote:rules.vote,duo:rules.duo,task:rules.task,match:rules.match,
 mail:rules.mail,pulse:rules.pulse,line:rules.line,
 mind:rules.mind,date:rules.date,
 wheel:'按转盘方向和标注口数结算，未标口数按 1 口，最多 10 口',kings:'抽牌人',cards:'未完成时抽题人',
 bomb:'踩雷者',gate:'射偏 1 口，撞柱 2 口',niuniu:'最小牌'
};
const hands100={};
function config100(id){
 const timing=({bombpass:12,balloon:7,croc:12,wire:12})[id]||3;
 return {base:1,mult:1,timing}
}
function summary100(id){
 return esc(targets100[id])+(['wheel','gate','mail'].includes(id)?'':' · 每人 1 口')
}
function bill100(id,c,seats,who,label=safe,factor=1,note=''){
 const count=c.base*c.mult*factor,hit=seats.filter(i=>who?.includes(i)&&count);
 return '<section class="bill100" aria-live="polite"><b>🥂 '+(note?esc(note):'本轮结算')+'</b><small>'+summary100(id,c)+'</small>'+
 (hit.length?hit.map(i=>'<div><span>'+esc(label(i))+'</span><strong>'+count+' 口</strong></div>').join('')+(seats.length>hit.length?'<small>其余玩家免杯</small>':''):'<div>本轮免杯</div>')+
 '<small>自愿参与 · 可换水或跳过 · 按结算累计</small></section>'
}
function rank100(c,a,f){
 const scores=a.map(f),lo=Math.min(...scores),hi=Math.max(...scores);
 return lo===hi?[]:a.filter(i=>f(i)===lo)
}
async function losers100(r,v,a,rev,e){
 const {id,seats:s}=r,c=r.cfg100,regular=e.cups||[];
 if(id==='spy'||id==='traitor'||id==='likely'){
 const votes=i=>a.filter(k=>v[k]===i).length,top=s.filter(i=>votes(i)&&votes(i)===Math.max(...s.map(votes)));
 if(id==='likely')return top;
 if(!a.length)return [];
 if(top.length===1&&top[0]===rev[0])return top;
 return id==='spy'?s.filter(i=>i!==rev[0]):[]
 }
 if(id==='speed'||id==='ten')return [...a.filter(i=>v[i]<0),...rank100(c,a.filter(i=>v[i]>=0),i=>-Math.abs(v[i]-(id==='ten'?10000:0)))];
 if(id==='high')return rank100(c,a,i=>v[i]%13);
 if(id==='race')return a.filter(i=>v[i]!==r.order[0]);
 if(id==='choice'){
 const left=a.filter(i=>v[i]===0),right=a.filter(i=>v[i]===1);
 return !left.length||!right.length||left.length===right.length?[]:a
 }
 if(id==='lies'||id==='secret'){
 const author=id==='lies'?r.writer:await read(r.author),answer=id==='lies'?await read(r.correct):author;
 const players=a.filter(i=>i!==author),wrong=players.filter(i=>v[i]!==answer);
 return wrong
 }
 if(id==='rps'||id==='escape')return a.filter(i=>!e.alive.includes(i));
 return regular
}

const places100={wheel:'wheelResultText',kings:'kingRuleDesc',cards:'promptCardBox',bomb:'bombFeedback',gate:'gateResultDesc',niuniu:'nnStatusText'};
for(const [id,anchor] of Object.entries(places100)){
 (id==='niuniu'?$(anchor)?.parentElement:$(anchor))?.insertAdjacentHTML('afterend','<div id="bill-'+id+'"></div>')
}
// A table replay starts with empty seats. Only the event ending a hand adds sips.
const posted101=new Set();
let serial101=0;
function credit101(entries){
 for(const [i,value,halves] of entries){
  const p=state.players[i];
  if(p&&Number.isSafeInteger(value)&&value>0)p.sips=(p.sips||0)+value
  if(p&&Number.isSafeInteger(halves)&&halves>0)p.halves=(p.halves||0)+halves
 }
 saveState();renderPlayersUI()
}
function post101(r){
 if(!r.done||posted101.has(r.uid))return;
 posted101.add(r.uid);
 if(r.id==='shuiyu'){
  const p=r.p;
  return credit101(p.rows.map(row=>[row.diff>0?p.bank:row.j,row.diff?row.mult*p.opts.base:0]))
 }
 if(r.p)return credit101((r.p.drinks||[]).map(d=>[d.i,d.sips,r.id==='maida'?d.halves:0]));
 if(r.cfg100)credit101(r.seats.filter(i=>r.cups?.includes(i)).map(i=>[i,r.cfg100.base*r.cfg100.mult]))
}
function classicCredit101(id,h){
 if(h.posted)return;
 h.posted=true;
 const used=new Set();
 const entries=h.targets.map(i=>{
  let seat=i;
  if(!online){
   const label=h.labels[i];
   seat=state.players.findIndex((p,k)=>!used.has(k)&&p.name===label);
   if(seat<0){
    seat=state.players.length;
    state.players.push({id:'p_'+crypto.randomUUID(),name:label,sips:0,drinks:0})
   }
   used.add(seat)
  }
  return [seat,h.amount]
 });
 credit101(entries)
}
function resolve101({id,serial,failed},i){
 const h=hands100[id];
 if(id==='wheel'&&h?.serial===serial&&state.spinning&&(i===0||i===h.seat))finishSpin?.();
 if(!h?.pending||h.serial!==serial||(i!==0&&i!==h.seat))return;
 h.pending=false;
 if(failed)classicCredit101(id,h);
 const el=$('bill-'+id);
 el.querySelector('.check101')?.remove();
 if(id==='wheel')el.innerHTML='';
 else if(!failed)el.innerHTML='<div class="bill100">✓ 已完成 · 本轮免杯</div>';
 else el.querySelector('b').textContent='已按未完成结算';
 addLink101(el)
}
function addLink101(el){
 if(el&&!el.querySelector('[data-board101]'))el.insertAdjacentHTML('beforeend','<button type="button" class="link101" data-board101>🏆 查看累计榜 ›</button>')
}
window.reset101=()=>{
 for(const h of Object.values(hands100)){
  h.posted=true;h.pending=false
 }
 document.querySelectorAll('.check101').forEach(el=>el.replaceWith('已清零'));
 state.players.forEach(p=>{p.sips=0;p.halves=0});
 saveState();renderPlayersUI();if(!window.replayingTable)showToast('口数和杯量已清零')
};
const board101=document.createElement('dialog');
board101.id='board101';board101.setAttribute('aria-label','房间累计榜');
document.body.append(board101);
window.update101=()=>{
 if(!board101.open)return;
 const top=board101.scrollTop;
 board101.innerHTML='<header><b>🏆 房间累计榜</b><button data-close101>关闭</button></header><p>按游戏规则累计，不代表实际饮酒量。'+(online?'本房间有效。':'保存在本机。')+'</p>'+$('scoreboardList').innerHTML+
 (me===0?'<footer><span>可用 − / ＋ 修正口数</span><button data-clear101>一键清零</button></footer>':'<p>仅房主可调整或清零</p>');
 board101.scrollTop=top
};
document.addEventListener('click',e=>{
 const t=e.target.closest('button');if(!t)return;
 if(t.matches('[data-board101]')){
  board101.showModal();window.update101()
 }else if(t.matches('[data-close101]'))board101.close();
 else if(t.matches('[data-clear101]')&&me===0)$('resetScoresBtn').click();
 else if(t.matches('[data-adjust101]')&&me===0){
  const x={seat:+t.dataset.seat,delta:+t.dataset.adjust101};
  if(online)send('adjust101',x);else adjust101(x)
 }else if(t.matches('[data-verdict101]')){
  const x={id:t.dataset.game,serial:+t.dataset.serial,failed:t.dataset.verdict101==='fail'};
  if(online)send('verdict101',x);else resolve101(x,0)
 }
});
function adjust101({seat,delta}){
 if(!Number.isInteger(seat)||!state.players[seat]||![1,-1].includes(delta))return;
 if(state.spinning)finishSpin?.();
 const p=state.players[seat];p.sips=Math.max(0,(p.sips||0)+delta);
 saveState();renderPlayersUI()
}


window.start100=id=>{
 hands100[id]={serial:++serial101,c:config100(id),seat:online?window.actor100:state.currentPlayerIdx};
 $('bill-'+id).innerHTML=''
};
window.end100=(id,x)=>{
 const {c,seat}=hands100[id]||{c:config100(id)},labels=id==='niuniu'?nn.hands.map(h=>h.name):state.players.map(p=>p.name);
 if(!labels.length)labels.push('玩家 1');
 const seats=range(labels.length),k=(id==='bomb'||id==='gate'?(online?window.actor100:state.currentPlayerIdx):seat)||0;
 const left=(k+labels.length-1)%labels.length,right=(k+1)%labels.length;
 let who=[k],factor=1,note='';
 if(id==='cards'&&state.promptCat!=='drink')note='未完成时 · 完成则免杯';
 if(id==='niuniu')who=rank100(c,seats,i=>nn.hands[i].res.score);
 if(id==='gate'){who=x?[k]:[];factor=x===2?2:1}
 if(id==='wheel'){
 who=[k];
 if(/安全|免喝|免死|免杯|过关|^真心话$|^大冒险$|新规矩/.test(x))who=[];
 else{
 factor=Math.min(10,Number(x.match(/(\d+)\s*口/)?.[1]||1));
 if(/全场|全体|大家/.test(x))who=seats;
 else if(/左右|左邻/.test(x))who=[left,right];
 else if(/左/.test(x))who=[left];
 else if(/右/.test(x))who=[right];
 else if(/指定|挑一人|异性/.test(x)){who=/两人|交杯/.test(x)?[k,right]:[right];note='指定类默认下一座，双人含自己'}
 else if(/拒喝/.test(x))note='未完成时 · 完成则免杯'
 }
 }
 const h=hands100[id],el=$('bill-'+id);
 if(!h||h.ended)return;
 h.ended=true;
 h.targets=seats.filter(i=>who.includes(i));h.labels=labels;h.amount=c.base*c.mult*factor;
 el.innerHTML=id==='wheel'?'':bill100(id,c,seats,who,i=>labels[i],factor,note);
 if(h.posted){el.innerHTML+='<small>本局已清零</small>'}
 else if(note.startsWith('未完成')&&h.amount&&h.targets.length){
  h.pending=true;
  const btn=(value,text)=>'<button type="button" data-game="'+id+'" data-serial="'+h.serial+'" data-verdict101="'+value+'">'+text+'</button>';
  el.innerHTML+='<div class="check101">'+(me===0||me===h.seat?btn('ok','已完成 · 免杯')+btn('fail','未完成 · 结算'):'等待本人或房主确认')+'</div>'
 }else classicCredit101(id,h);
 addLink101(el)
};
if($('wheelCanvas')){
 const disc=$('wheelCanvas').parentElement,wrap=document.createElement('div'),bar=document.createElement('div');
 wrap.className='pan100';bar.className='zoom100';
 const hint=document.createElement('small');hint.hidden=true;hint.textContent='可左右滑动查看 · 点百分比还原';hint.style.color='#ffdc9e';
 disc.before(bar,hint,wrap);wrap.append(disc);
 bar.innerHTML='<button type="button">− 缩小</button><button type="button" title="还原大小">100%</button><button type="button">＋ 放大</button>';
 let pct=100;
 function zoom(){
 const size=Math.min(340,wrap.clientWidth)*pct/100;if(!size)return;
 disc.style.cssText='margin:auto;width:'+size+'px;height:'+size+'px;max-width:none';
 hint.hidden=wrap.scrollWidth<=wrap.clientWidth;wrap.scrollLeft=(wrap.scrollWidth-wrap.clientWidth)/2;
 resizeAndDrawWheel();
 }
 const [minus,reset,plus]=bar.children;
 bar.onclick=e=>{
 if(!e.target.matches('button'))return;
 pct=e.target===reset?100:Math.min(160,Math.max(60,pct+(e.target===plus?20:-20)));
 reset.textContent=pct+'%';minus.disabled=pct===60;plus.disabled=pct===160;zoom()
 };
 if(window.ResizeObserver)new ResizeObserver(zoom).observe(wrap);
 window.addEventListener('resize',zoom)
}


const drinkRule=id=>rules[id]?help('🥂 '+rules[id]+'。可换水或跳过。'):'';
const drinkResult=r=>r.cfg100?bill100(r.id,r.cfg100,r.seats,r.cups,safe,1,r.why):rules[r.id]?'<div class="toast90"><strong>🥂 本轮谁喝</strong>'+txt(r.cups?.length?list(r.cups):'本轮免杯')+help(r.why||rules[r.id])+help('自愿参与 · 可换水或跳过')+'</div>':'';
let cat=0,view='',round=null,preview='',task=null,secret='',draft=[],privateMode=false,timer=0,startedAt=0,timeout,openLock=false,keys={},pair,mailbox=[],letterText='',remember=null;
const button=(op,label,v='',cls='opt')=>'<button class="'+cls+'" data-do="'+op+'" data-v="'+esc(v)+'">'+esc(label)+'</button>',go=(op,label,v)=>button(op,label,v,'go'),line=s=>'<div class="line">'+s+'</div>',options=(op,a)=>line(a.map((x,i)=>button(op,x,i)).join('')),players=(op,a=ids)=>line(a.map(i=>button(op,safe(i),i)).join('')),txt=s=>'<div class="result">'+esc(s)+'</div>',help=s=>'<p>'+esc(s)+'</p>',warn='熟人娱乐 · 匿名仅指界面隐藏身份，结算者设备可处理答案。请勿填写隐私。';
const hub=document.createElement('section');hub.id='hub';document.querySelector('main').before(hub);
const back=document.createElement('button');back.id='hubBack';back.textContent='‹ 游戏大厅';$('online').before(back);
// Each guide is local: opening one never creates a room or sends a game move.
const tours=Object.fromEntries(`holdem|♠ 两张底牌|🃏 五张公共牌|🏆 比最佳五张|每人两张底牌，先从盲注左手开始操作。|可过牌、跟注、加注或弃牌。依次翻三张、一张、一张。|用七张里最佳五张比大小。同牌分底池。
maida|🎲 选大小|🥂 选酒量|🏆 开盅|4–10 点为小，11–17 点为大。三颗相同为围骰。|买小或买大可选一口、半杯、一杯或两杯。买围骰为三杯。|押中庄家喝，未中自己喝。围骰时仅押围骰的闲家赢。
yuxiexie|👑 真人坐庄|🎲 选一个图案|🏆 逐家结算|默认连庄，结算后可换庄，由新庄家开局。|每位闲家锁定一个图案，庄家开三颗骰。|中几颗庄家记几口，没中闲家记一口。
sangong|♠ 自己看牌|👑 闲家比庄|🏆 按赢家赔付|点击或上拖单张牌，也可一键全开。闲家准备后，庄家同时亮牌。|A 算 1，10 和 J/Q/K 算 0，取总和个位。三张 J/Q/K 胜点数牌。点数相同或双方都是三公则平局。|经典翻倍按赢家牌型计算。0–8 点 1 口，爆九 2 口，混三公 3 口，同点大三公 4 口。基础模式固定 1 口，平局免喝。
longmen|♦ 出牌方块|💣 变子组炸|🚨 报单|持有方块2的人首出，第一手必须带它。|所有10和启用的变子都能组炸，按炸数再按点数比较。|有普通牌能接就要接，保炸和接一炸有例外。剩牌最多者结算。
shuiyu|👑 房主定桌规|两两组牌 · 锁定|庄家逐家回应|先确认是否带王、同点规则及倍数。每人四张，庄家最后拿牌。|A 算 1，10 至 K 算 0，取个位。选两张或点智能摆牌，确认后锁定。对子大于散点，对 A 最大。|闲家选开、盖或强攻。庄家可走过或杀，强攻必比。头比头、尾比尾，双对为水鱼，四张相同为至尊。
cardbomb|本局炸弹 8|♠ 5 安全|💥 ♥ 8|从 A 至 K 随机指定一个危险点数。|轮到你时点翻一张，没踩雷就传给下一位。|四种花色都算，第一张撞中该点数的牌结束本局。
twentyone|真人坐庄|双倍 ×2|黑杰克 › 五小龙 › 普通|两副牌，A 算 1 或 11。闲家先行动，庄家再掀暗牌，自由要牌或停牌。系统庄家可选，默认软 17 停。|闲家起手可双倍，补一张即停。起手 A 配 10 或公牌为黑杰克。五张不爆为五小龙。爆点先输。|经典按赢家牌型，普通 1 口、黑杰克 2 口、五小龙 3 口。双倍至少 2 口，取高不叠加。基础固定 1 口。平局免喝，真人庄家逐家结算。
golden|闷 1 分 · 看 2 分|加倍 / 全下 / 比牌|金花 ×2 · 顺金 ×3 · 豹子 ×4|每人先投 1 分。经典模式闷牌跟注或比牌 1 分，看牌后 2 分，收起仍按已看计。加倍翻番，全下封顶 20 分（含底注）。|豹子 ＞ 顺金 ＞ 金花 ＞ 顺子 ＞ 对子 ＞ 散牌。QKA 最大，A23 最小，235 无特例。比牌完全相同默认发起者输。|默认步数为人数乘 3，全部全下或步数用完摊牌，最高牌并列平分底池。除赢家外按赢家牌型记 1 至 4 口。基础模式跟或比 1 分，输家 1 口。
bluff|声称两张 A|相信 / 质疑|翻开验牌|每人五张。报 A 的人可盖下任意一至四张，真假自选。|下家相信就接着报 2。质疑时只查上一手，有假则出牌者收整堆，否则质疑者收。|质疑赢家继续报下个点数。最后一手也要经下家确认或查验。
indian|只看别人|保留 / 盲换|A 最大|每人头顶一张牌，只有自己的看不见。|比较其他人的牌，再决定是否换牌，不能看替换牌。|所有人决定后统一翻牌。A 最大，2 最小，同点并列。
chain|♠ 7 开局|♠ 6 或 ♠ 8|先出完获胜|整副牌分完，持黑桃 7 的人先出。|点高亮的牌，同花色必须紧挨两端，也能打出其他 7。|A 是下界，K 是上界。无牌可接自动跳过，可能连续出牌。
pyramid|底层 5 张|翻到 ♦ 9|第 3 层 ＋3|每人三张，桌上五层依次有五、四、三、二、一张。|轮流翻牌，手里有相同点数就记该层分数，每张桌牌最多记一次。|手牌不消耗，顶层记五分。全部翻完后最高分中招，并列一起。
spy|🍊 橙子 / 橘子|轮流描述|🗳 找出卧底|先查看自己的词，再收起卡片。|例如说「剥开会有香味」，不要直接念词。|讨论后投票，卧底独获最高票就被揪出。
bombpass|💣 接住|小林 → 小雨|💥 时间到|炸弹随机落到一人手里。|轮到你就点别人的名字传出去。|倒计时不公开，爆炸时拿着的人中招。
speed|🟠 准备|🟢 现在点|⚡ 268 ms|每个人在自己屏幕点准备开始。|等按钮变绿再点，提前点算抢跑。|按有效反应时间排名，用时越短越好。
likely|谁最爱熬夜？|👉 小雨|小雨 2 票|大家看到同一道题。|选择最符合描述的朋友，不能投自己。|公布统计票数，不显示投票人。
high|♠ 7|保留 / 换牌|♥ A 胜出|点查看私密牌，记住手里的点数。|可以保留，也可以盲换一次。|比较最终点数，A 最大，同点并列。
race|③ 追风|🏇 最后冲刺|🏆 冲线排名|从六匹马中选一匹，可以和朋友选同一匹。|全员交齐后倒数三秒，一起看比赛。|最先冲线的马夺冠，名次旁列出选它的人。
lies|两真一假|🤔 猜第 2 句|✓ 揭晓假话|出题人写三句话，点选其中的假话提交。|其他人分别猜哪句是假的。|揭晓假话和猜对的人，下一局换人出题。
choice|海边 / 山里|🌊 选海边|3 票 vs 1 票|根据同一道题二选一。|每人独立决定，不用跟随别人。|少数派做鬼脸，平票或全员一致都过关。
traitor|🎭 偷看身份|秘密行动|🔎 投票|只有一人收到秘密任务。|内鬼暗中完成任务，其他人观察。|投票后核实完成情况，内鬼完成且未被单独票出就赢。
king|👑 国王|3 号哼首歌|🎤 揭晓 3 号|查看自己是国王还是持有号码。|国王选号并点一项挑战。|发起人揭晓号码对应的人，挑战可以拒绝。
secret|🫧 一件趣事|随机抽出一条|🕵 猜作者|每人写一件愿意公开的小故事。|抽中一条后，全桌阅读。|选出你认为的作者，再看正确答案。
heart|💌 秘密选择|小林 ⇄ 小雨|💕 双向心动|各自点选一人，也可以跳过。|例如小林选小雨，小雨也选小林。|只展示双向组合，单向选择不会出现在名单中。
croc|12 颗牙|按下 5 号|咔嚓！|轮到你时，从没被拔掉的牙齿里选一颗。|安全就交给下一人，拔过的不能再选。|拔到隐藏的坏牙就中招，立即结算。
balloon|轮流充气|逐下加压|气球爆裂|每人每回合选择充 1、2 或 3 下。|气球逐下变大，爆裂时立即停止。|撑爆者喝，其他玩家免喝。
wire|🧨 12 根线|✂ 剪 7 号|💥 引爆|只有一根是引爆线。|按顺序点一根还没剪断的线。|剪到安全线就换人，剪中引爆线就结束。
rps|✊ ✌️ 🖐|石头胜剪刀|🏆 最后赢家|各自选一个手势，提交后一起揭晓。|只有两种手势时淘汰输家，否则重来。|晋级的人继续出拳，直到剩一人。
ten|⏱ 开始|心里数十秒|9.84 秒|点准备开始后计时，屏幕不显示秒数。|觉得十秒到了就按停。|比较绝对误差，早停晚停都算，最接近者胜。
escape|🚪 选一间房|🌋 火山封锁|🏃 继续逃生|秘密选择一个地点躲藏。|每轮随机封锁一间有人选择的房间。|没被封锁的人继续，所有人同房则重选。
memory|🂠 选两张|🍓 🍓|＋ 1 分|轮到你时连续翻两张牌。|图案相同得分并继续，不同则翻回换人。|全部配对后比较总分。
vote|🫶 选择话题|谁最懂浪漫？|小雨 3 票|发起人从轻松、暧昧、深夜三档中选一档。|读题后选一位朋友，不投自己。|只展示票数，最高票并列也算。
duo|👫 随机搭档|电影 / 散步|默契度 80%|随机两人做搭档，其余人负责预测。|搭档各自答题，其余人竞猜两人是否一致。|共五题，例如一致四题就是 80%。
task|🤫 偷看任务|让人说出颜色|✓ 我完成了|看完自己的任务后收起，可以去玩其他游戏。|暗中完成，再回到秘密任务报完成或指认别人。|由发起人揭晓所有任务和完成情况。
match|💘 十道题|🐈 猫 / 狗|相似度 90%|每人分别回答十个偏好问题。|全部答完要点提交十题。|按两两答案比较，九题相同就是 90%。
mail|📬 选收件人|寄出一封短笺|💌 打开来信|先选收件人，再点一句预设短笺寄出。|也可以选择本轮不收不发。|收件人可私读、猜作者或主动公开，发起人结束收信。
pick|🌙 情境选人|一起看日出？|查看本轮模式|发起人决定只看票数、双向匹配或自愿公开。|读题后选人，不想回答可以跳过。|公开模式会展示你选了谁，提交前先看模式。
pulse|💓 心动几分？|25 · 50 · 75|平均 50 分|读同一个情境，选择零到一百分。|例如三人给出 25、50、75 分。|均分 50，两个偏离最远的人并列。
line|🚦 恋爱界限|接受 / 踩线|2 票 vs 2 票|阅读恋爱场景。|选可以接受或踩到红线，也可以跳过。|展示两边票数，看看大家是否一致。
mind|🔮 随机主角|深夜告白怎么办？|公开主角答案|看提示确认谁是主角。|主角按真实想法选，其他人猜主角会选什么。|公布答案和猜错的人，主角跳过则免杯。
date|🌃 午夜赴约|天台 / 海边|🌊 海边 1 人|各自秘密选择一个地点。|选到同一处的人成功碰头。|公布每处人数和落单的人。
wheel|🎡 选转盘|点击开始|🎉 指针停下|选预设，或编辑转盘选项，至少保留两项。|点转盘中央开始，等待转盘减速。|看指针指向的结果，可以再转一次。
kings|🃏 抽一张|阅读牌面规则|换下一位|按顺序轮流抽牌。|翻开后按画面里的牌面说明互动。|完成后交给下一人，牌用完再洗牌。
cards|💬 选题型|抽一张题卡|回答或换题|选择真心话或大冒险。|抽题后朗读内容，轮到的人自愿回答或挑战。|不舒服就跳过，换下一位继续。
bomb|1 ～ 100|猜 48|💣 缩小范围|先看本轮数字范围，系统藏好炸弹。|轮流输入范围内的数字，按提示缩小范围。|谁猜中隐藏数字谁中招。
gate|♣ 3　♥ 9|射门翻出 6|⚽ 进球！|发两张牌作为左右门柱。|点击射门翻牌，第三张严格在两张之间才进球。|例如 6 在 3 和 9 中间，等于门柱则撞柱。
niuniu|🐮 每人五张|2 ＋ 3 ＋ 5|7 ＋ 9 ＝ 牛六|发牌后看五张牌，A 算 1，J、Q、K 算 10。|任意三张凑出十的倍数，另外两张看个位。|例如另两张合计 16 就是牛六，个位为零就是牛牛。
scoreboard|🏆 查看玩家|＋ 1 / − 1|核对记录|每局按游戏规则自动累计，按口数排名。|房主可以用加减按钮修正记录。|房主点一键清零，即可重新累计。`.split('\n').map(row=>{const [id,...parts]=row.split('|');return [id,parts]}));

// Original plush photo used as a texture, with independent articulated parts.
const bearParts={
 leftFoot:'M486 808L603 807L588 892Q556 920 516 892Z',
 rightFoot:'M606 811L737 800L699 884Q674 912 624 896Z',
 leftArm:'M352 550Q278 684 337 720Q389 742 418 657L434 562Z',
 rightArm:'M836 546Q923 666 862 720Q816 739 792 656L766 561Z',
 belly:'M363 526Q348 723 478 826Q594 886 749 820Q842 713 825 535Z',
 head:'M406 145C354 64 467 4 505 103Q596 89 688 104C707 7 844 66 797 148C940 254 984 445 856 582Q610 646 347 582C224 444 254 263 406 145Z'
};
const mascot=document.createElement('div');
mascot.id='bear95';mascot.setAttribute('aria-hidden','true');
mascot.innerHTML='<svg viewBox="244 20 710 920"><defs><image id="plush95" href="./bear95.jpg" width="1290" height="1025"/>'+
 Object.entries(bearParts).map(([id,d])=>'<clipPath id="clip95'+id+'"><path d="'+d+'"/></clipPath>').join('')+'</defs>'+
 Object.keys(bearParts).map(id=>'<g class="'+id+'"><use href="#plush95" clip-path="url(#clip95'+id+')"/></g>').join('')+'</svg><i>♥</i><i>♥</i><i>♥</i>';
const anchor=document.createElement('div');anchor.id='anchor95';$('online').before(anchor);anchor.append(mascot);
let danceTimer, bearSound;
function stopBearSound(){
 if(!bearSound)return;
 for(const note of bearSound)note.disconnect();
 bearSound=null;
}
function playBearSound(){
 if(bearSound||Sound.muted)return;
 const audio=Sound.ensure();
 if(!audio)return;
 const start=audio.currentTime+.015;
 const melody=[[0,72,.19],[.18,76,.19],[.36,79,.22],[.59,81,.18],[.77,79,.23],[1.03,76,.19],[1.23,79,.22],[1.48,84,.5]];
 bearSound=melody.map(([offset,pitch,duration],i)=>{
  const note=audio.createOscillator(),volume=audio.createGain(),time=start+offset;
  note.type=i%2?'sine':'triangle';
  note.frequency.value=440*2**((pitch-69)/12);
  volume.gain.setValueAtTime(.0001,time);
  volume.gain.exponentialRampToValueAtTime(.048,time+.015);
  volume.gain.exponentialRampToValueAtTime(.0001,time+duration);
  note.connect(volume);volume.connect(audio.destination);
  note.start(time);note.stop(time+duration);
  note.onended=()=>{note.disconnect();volume.disconnect();if(i===melody.length-1&&bearSound?.at(-1)===note)bearSound=null};
  return note
 });
}
$('muteBtn').addEventListener('click',()=>{if(Sound.muted)stopBearSound()});
document.addEventListener('visibilitychange',()=>{if(document.hidden)stopBearSound()});
function dance(){
 const offscreen=anchor.getBoundingClientRect().top < -38;
 mascot.classList.toggle("floating95",offscreen&&!guide.open);
 if(!mascot.animate&&typeof window.requestAnimationFrame!=='function')return;
 mascot.classList.remove('dance95');void mascot.offsetWidth;
 mascot.classList.add('dance95');playBearSound();clearTimeout(danceTimer);
 danceTimer=setTimeout(()=>mascot.classList.remove('dance95','floating95'),2000)
}
window.addEventListener('click',e=>{
 if(e.isTrusted&&e.target.closest('button,[role="button"],#playingCardTrigger')&&!e.target.closest('#muteBtn,#welcome106-no'))dance()
},true);
const guide=document.createElement('dialog');guide.id='tour95';guide.setAttribute('aria-labelledby','tourTitle95');document.body.append(guide);
const tourButton=id=>'<button type="button" class="tourBtn95" data-tour="'+id+'">▷ 玩法预览</button>';
let tourId,step;
function showStep(){
 const g=games[tourId],p=tourId==='balloon'?Balloon239.preview(tours[tourId],preview?null:round):tours[tourId];
 const pic=tourId==='balloon'?Balloon239.icon():tourId==='race'?'<span class="demoHorse">'+pony(2)+'</span>':g.icon;
 guide.innerHTML='<div class="tourHead"><b id="tourTitle95">'+g.title+'</b><button data-change="close" aria-label="关闭预览">✕</button></div>'+
 '<div class="demo95 '+(rules[tourId]?'pink95':'')+'"><small>'+(g.group===5?'默认规则示例':'玩法示例')+'　'+(step+1)+' / 3</small><div class="demoIcon">'+pic+'</div><b>'+p[step]+'</b></div>'+
 '<p aria-live="polite">'+p[step+3]+'</p>'+(step===2?drinkRule(tourId):'')+
 '<div class="tourNav"><button data-change="back" '+(!step?'disabled':'')+'>上一步</button><button data-change="next">'+(step===2?'知道了':'下一步 →')+'</button></div>';
 mascot.classList.remove('floating95');guide.append(mascot);if(!guide.open)guide.showModal();
 guide.querySelector('[data-change="next"]').focus({preventScroll:true})
}
document.addEventListener('click',e=>{
 const b=e.target.closest('[data-tour]');if(!b)return;
 tourId=b.dataset.tour;step=0;showStep()
});
guide.onclick=e=>{
 const op=e.target.closest('button')?.dataset.change;
 if(!op)return;
 if(op==='close'||op==='next'&&step===2)return guide.close();
 step+=op==='back'?-1:1;showStep()
};
for(const tab of document.querySelectorAll('.tab-panel')){
 const id=tab.id.slice(4);
 if(games[id])tab.insertAdjacentHTML('afterbegin','<div class="classicTour95">'+tourButton(id)+'</div>')
}
const loveIcons={heart:'💞',pick:'🌙',vote:'🫶',duo:'💕',task:'🗝️',match:'💘',mail:'💌',pulse:'💓',line:'🚦',mind:'🔮',date:'🌃'};
function accents95(id){
 if(id==='pulse')return '<svg class="beatLine95" viewBox="0 0 340 76" preserveAspectRatio="none" aria-hidden="true"><path pathLength="100" d="M0 40H43L51 34 60 46 71 10 82 62 91 40H246L255 31 263 48 273 12 284 61 291 40H340"/></svg>';
 if(id==='date'||id==='pick')return '<div class="skyline95" aria-hidden="true">'+range(22).map(i=>'<i style="height:'+(14+(i*31)%36)+'px"></i>').join('')+'</div>';
 if(id==='mind'||id==='match')return '<div class="orbit95" aria-hidden="true">✦</div>';
 if(id==='heart'||id==='duo')return '<div class="thread95" aria-hidden="true"></div>';
 return ''
}
function loveStage(id,r){
 const done=r?.done;
 const paired=['heart','duo','match','date'].includes(id);
 const icon=loveIcons[id];
 const label=done?'本轮揭晓':id==='match'&&r?'默契问答 · '+Math.min(10,draft.length+1)+' / 10':id==='duo'&&r?'搭档挑战 · '+(r.phase+1)+' / 5':games[id].title;
 const progress=id==='match'&&r&&!done?draft.length*10:id==='duo'&&r?(r.phase+Number(done))*20:null;
 return '<div class="love95 '+(done?'revealed95 ':'')+'love-'+id+'">'+accents95(id)+'<div class="stars95" aria-hidden="true">'+range(8).map(i=>'<i style="left:'+(6+i*12)+'%;animation-delay:-'+(i*.73)+'s">'+(i%2?'✦':'♥')+'</i>').join('')+'</div>'+
 '<div class="loveArt95" aria-hidden="true">'+(paired?'<b>♥</b>':'')+'<span>'+icon+'</span>'+(paired?'<b>♥</b>':'')+'</div><strong>'+label+'</strong>'+
 (progress!==null?'<div class="meter95"><i style="width:'+progress+'%"></i></div>':'')+'</div>'
}
function reveal95(id){
 if(rules[id])return loveStage(id,round);
 if(['wire','bombpass','memory'].includes(id))return burst(id);
 return '<div class="medal95" aria-hidden="true">'+games[id].icon+'</div>'
}


document.body.classList.toggle('inRoom95',online);
guide.addEventListener('close',()=>{if(!guide.open)anchor.append(mascot)});
function home(){
 document.body.classList.add('home95');
 let g=groups[cat];hub.style.setProperty('--tint',g[3]);
 let a=Object.values(games).filter(x=>x.group===cat||cat===3&&x.id==='heart');
 hub.innerHTML='<div class="rail">'+[0,5,1,2,3,4].map(i=>button('cat',groups[i][0],i,i===cat?'chosen':'')).join('')+'</div><div class="banner" data-icon="'+g[2]+'"><p class="legal110 legalTop110">本游戏仅供朋友娱乐，严禁赌博。饮酒自愿，拒绝劝酒，酒后严禁驾车。</p><strong>'+(online?n+' 人已入座':'今晚喝点啥 · 47 款游戏')+'</strong><h2>'+g[1]+'</h2>'+help(cat===4?'单机或联机都能玩':online?'选择游戏，全桌同步':'和朋友一起玩 · 先进入联机大厅')+'</div>'+(task?button('task','🤫 查看秘密任务'):'')+(round&&!round.done&&round!==task?button('return','继续 · '+games[round.id].title):'')+'<div class="tiles">'+a.map(x=>'<button class="tile" data-do="pick" data-v="'+x.id+'"><small>'+(x.group===4?'经典':x.id==='longmen'?'3 或 4 人':x.min+'–10 人')+'</small><span>'+x.icon+'</span><b>'+x.title+'</b>'+help(x.rule.split(/[。，]/)[0])+'</button>').join('')+'</div><div class="foot">刘俊熙 制作 9.0版本</div><p class="legal110">本游戏仅供朋友娱乐，严禁赌博。饮酒自愿，拒绝劝酒，酒后严禁驾车。</p>';
 if(cat===0){
 const classics=Object.values(games).filter(g=>g.group===4&&g.id!=='scoreboard');
 hub.querySelector('.rail').insertAdjacentHTML('afterend','<div class="sub"><b>经典游戏</b>'+button('pick','🏆 记分榜','scoreboard','tiny')+'</div><div class="quick91">'+classics.map(g=>button('pick',g.icon+' '+g.title,g.id,'quickGame')).join('')+'</div>')
 }
 hub.querySelector('.chosen')?.scrollIntoView?.({block:'nearest',inline:'center'})
}
function lobby(){document.body.classList.add('hubMode');if(!online)$('online').style.display='block';view='';preview='';home()}

function classic(){document.body.classList.remove('home95');requestAnimationFrame(()=>window.dispatchEvent(new Event("resize")));document.body.classList.remove('hubMode');view='';preview='';if(!online)$('online').style.display='none'}
back.onclick=lobby;document.querySelectorAll('[data-tab]').forEach(e=>e.addEventListener('click',classic));
let poker;
function cards97(){return poker??=window.makePoker97({me,safe,nm,esc,range,one,shuffle,send,button,help,present,render})}
function details(id){
 document.body.classList.remove('home95');
 if(id==='balloon')Balloon239.preload();
 if(id==='croc')Croc238.preload();
 preview=id;view='';let g=games[id],modes=id==='vote'?['轻松','暧昧','深夜']:id==='pick'?['只看票数','只看双向','自愿公开']:[];
 hub.innerHTML=button('home','‹ 返回大厅','','tiny')+'<div class="box"><div class="sub"><strong>'+(id==='longmen'?'3 或 4':g.min+'–10')+' 人</strong>'+tourButton(id)+'</div><h2>'+g.icon+' '+g.title+'</h2>'+(rules[id]?loveStage(id):'')+txt(g.rule)+(id==='balloon'?Balloon239.settings():g.group<4?help('🥂 '+summary100(id)):drinkRule(id))+(modes.length?'<select id="mode">'+modes.map((a,i)=>'<option value="'+i+'">'+a+'</option>').join('')+'</select>':'')+(id==='holdem'?cards97().holdem().settings(online):cards97().isBank(id)?cards97().bank().settings(id,online):id==='longmen'?cards97().longmen().settings(online):id==='shuiyu'?cards97().fish().settings(online):g.group===5?cards97().settings(id,online):'')+(online?n<g.min?help('至少需要 '+g.min+' 人，当前 '+n+' 人'):go('start','邀请全桌开始'):go('online','进入联机大厅'))+help(g.group===5?'熟人娱乐 · 暗牌仅在界面隐藏，不防作弊。积分仅限当局，不可兑换。':warn)+'</div>'
}
const b64=b=>btoa(String.fromCharCode(...new Uint8Array(b))),bytes=s=>Uint8Array.from(atob(s),c=>c.charCodeAt(0)),algorithm={name:'RSA-OAEP',hash:'SHA-256'};
async function seal(i,x){const k=await crypto.subtle.importKey('spki',bytes(keys[i]),algorithm,false,['encrypt']);return b64(await crypto.subtle.encrypt(algorithm,k,new TextEncoder().encode(JSON.stringify(x))))}
async function read(x){return JSON.parse(new TextDecoder().decode(await crypto.subtle.decrypt(algorithm,pair.privateKey,bytes(x))))}
function send(t,x={},r=round){parent.playMove({group:'hub',idx:0,value:JSON.stringify({t,x,r:r?.uid})})}
async function register(){
 try{
 parent.hubPair??=crypto.subtle.generateKey({...algorithm,modulusLength:2048,publicExponent:new Uint8Array([1,0,1])},false,['decrypt','encrypt']);
 pair=await parent.hubPair;
 const pub=b64(await crypto.subtle.exportKey('spki',pair.publicKey));
 const announce=()=>{if(keys[me]!==pub){send('key',pub);setTimeout(announce,3000)}};announce()
 }catch{showToast('请用新版 Safari 或 Chrome 打开')}
}
// Membership is stored in the game event so reconnects replay the same seats.
const present=i=>parent.partyPresent?.(i)??true;
const nextSeat=(seats,i)=>seats[(seats.indexOf(i)+1)%seats.length];
const turns=['balloon','memory','croc','wire','bombpass'];
// A settlement keeps its original dealer. Only the next deal follows the transfer.
const hasChair=r=>!!r?.p&&(['maida','yuxiexie','sangong','holdem','golden'].includes(r.id)||r.id==='twentyone'&&r.p.opts.house===0);
window.chairTable236=()=>hasChair(round);
const dealtBy=r=>r.id==='holdem'?r.p.dealer:r.p.bank;
const chair=r=>r.nextChair??dealtBy(r);
const atTable236=i=>present(i)&&parent.chairReachable?.(i)!==false;
const eligible236=(r,i)=>i!==chair(r)&&r.seats.includes(i)&&atTable236(i);
function handoffBar(r){
 if(!hasChair(r)||!r.done||view!==r.uid)return;
 const bar=hub.querySelector('.actionDock');
 if(!bar)return;
 const id=chair(r),mine=id===me;
 const admin=mine&&me===0&&['twentyone','sangong','holdem','golden'].includes(r.id);
 const actions=mine?go('again','开启下一局')+button('chairChange','换庄')+(admin?button('fishRules','改桌规'):''):
  '<span class="chairWait">等待庄家 '+nm(id)+' 开启下一局</span>';
 bar.classList.add('chairBar');
 bar.innerHTML=(r.chairRev?'<span class="chairHint">庄家已移交给 '+nm(id)+'，请新庄家开局</span>':'')+actions+button('home','回到大厅');
 for(const el of hub.querySelectorAll('.plBar [data-player]')){
  const current=+el.dataset.player===id;
  el.classList.toggle('chairNow',current);
  if(el.closest('.fishPlayers')){
   el.classList.toggle('isBank',current);
   const status=el.querySelector('small');
   status.dataset.before??=status.textContent;
   status.textContent=current?'庄家':status.dataset.before==='庄家'?'上局庄':status.dataset.before
  }else{
   el.classList.toggle('txDealer',current);
   const name=el.querySelector('b');
   for(const em of name.querySelectorAll('em'))if(em.textContent==='庄')em.remove();
   if(current)name.querySelector('span').insertAdjacentHTML('afterend','<em>庄</em>')
  }
 }
}
function chooseChair(r){
 if(!r.done||chair(r)!==me)return;
 const picker=document.createElement('dialog');
 picker.className='dealerPicker chairPicker';
 picker.refresh=()=>{
  const choices=r.seats.filter(i=>eligible236(r,i));
  picker.innerHTML='<strong>选择新庄家</strong><div>'+choices.map(i=>'<button value="'+i+'">'+nm(i)+'</button>').join('')+'</div>'+
   (choices.length?'':help('暂无其他在线玩家'))+'<button>取消</button>'
 };
 picker.refresh();
 document.body.append(picker);
 picker.onclose=()=>picker.remove();
 picker.onclick=e=>{
  const item=e.target.closest('button');
  if(!item)return;
  picker.close();
  if(!item.value||round!==r||chair(r)!==me)return;
  const to=Number(item.value);
  if(!eligible236(r,to))return showToast('玩家已离线，请重新选择');
  send('chair236',{to,rev:r.chairRev||0},r)
 };
 picker.showModal()
}
function transfer236(r,i,x){
 if(!hasChair(r)||!r.done||!x||x.rev!==(r.chairRev||0)||x.to===chair(r)||!r.seats.includes(x.to))return;
 // Presence can change during replay. The room owner alone emits a recovery event.
 if(i!==chair(r)&&!(x.recover&&i===0&&x.to===0))return;
 r.nextChair=x.to;r.chairRev=x.rev+1;
 document.querySelector('.chairPicker')?.close();
 if(view===r.uid){handoffBar(r);refreshAway()}
 else if(me===x.to){view=r.uid;preview='';render()}
}
async function begin(id,mode=0,old=null,restart=false,forcedDealer=null){
 if(!online||n<games[id].min||openLock)return;
 const follow=round?.id===id&&round.done&&hasChair(round);
 if(follow&&chair(round)!==me)return showToast('等待庄家 '+safe(chair(round))+' 开启下一局');
 if(!follow&&!old&&!parent.canStartHub()&&round?.dealer!==me)return showToast('由房主选择游戏，房主暂离时可代选');
 const seats=ids.filter(follow?atTable236:present);
 if(id==='longmen'&&![3,4].includes(seats.length))return showToast('龙门锄大地需要 3 或 4 位在线玩家');
 if(!seats.includes(me)||seats.length<games[id].min)return showToast('当前在线人数不足，需要 '+games[id].min+' 人');
 if(old&&old.id!=='lies'&&old.seats?.join()!==seats.join()){
   if(!confirm('在线人数已变化，重新开始这一局？'))return;
   old=null
 }
 if(seats.some(i=>!keys[i]))return showToast('正在等待其他设备准备好，请稍后再试');
 if(round&&!round.done&&round.id!=='task'&&round.id!==id&&!confirm('开始新游戏将结束当前一轮，继续吗？'))return;if(!restart&&id==='task'&&task&&!task.done)return send('restore',{},task);
 openLock=true;
 try{
 let r={id,mode,uid:crypto.randomUUID(),dealer:id==='maida'?(forcedDealer??old?.p?.bank??old?.dealer??me):(forcedDealer??me),seats,alive:id==="lies"?seats:old?.alive||seats,turn:one(seats),answers:{},used:[],phase:0,score:ids.map(()=>0),log:''};
 if(games[id].group<4)r.cfg100=config100(id);
 if(follow)r.chairTicket={uid:round.uid,rev:round.chairRev||0};
 if(games[id].group===5)cards97().start(r);
 if(id==='likely')r.q=one(arr('谁最有可能突然辞职去旅行？|谁最可能追剧到天亮？|谁最可能走错婚礼现场？|谁最可能成为网红？|谁最可能带大家去吃夜宵？|谁最可能在荒岛上活到最后？|谁最可能开一家小店？|谁最可能忘记自己生日？'));
 if(id==='vote')r.q=one(arr(['谁最会偷偷攒钱？|谁最会选餐厅？|谁最能和陌生人聊起来？|谁最会拍照？|谁最擅长救场？','谁笑起来最让人心动？|谁最擅长制造惊喜？|谁最容易被表白？|谁最懂浪漫？','谁最能藏住心事？|谁最容易旧情复燃？|谁最可能写过没寄出的信？|谁最会假装不在乎？|谁最可能把心动说成玩笑？|谁最可能偷偷喜欢朋友很久？|谁最可能在散场后单独约人？|谁最可能先说喜欢又撤回？'][mode]));
 if(id==='pick')r.q=one(arr('一起去海边看日出，你选谁？|谁是最好的双人旅行搭子？|谁适合陪你听一场演唱会？|如果要搭档出演爱情电影，你选谁？|你想和谁交换一天生活？|一起开咖啡馆，你选谁？|散场想多走一站，你想和谁同行？|如果今晚要拍一张情侣照，你选谁？|谁说一句想你最容易让你失眠？|假装情侣一天，你选谁？'));
 if(id==='heart')r.q='今晚，你想把心动票投给谁？';
 if(id==='pulse'){r.q=one(arr('对视三秒，对方突然说「你脸红了」，有多心动？|喜欢的人半夜发来「我想见你」，心动几分？|对方把你设成唯一置顶，心动几分？|散场时对方问「能再陪我走一会吗」，你有多心动？|暗恋的人突然问「你觉得我们像情侣吗」，心动几分？|对方记得你随口提过的小愿望，心动几分？'));r.opts=['0 分','25 分','50 分','75 分','100 分']}
 if(id==='line'){r.q=one(arr('恋人和前任单独吃饭，你能接受吗？|暧昧期同时和两个人约会，能接受吗？|恋爱半年仍对朋友保密，能接受吗？|恋人留着前任送的情书，能接受吗？|恋人和朋友互称宝贝，能接受吗？|约会时一直回别人的消息，能接受吗？'));r.opts=['可以接受','踩到红线']}
 if(id==='mind'){let [q,...opts]=one(arr('收到深夜告白，第一反应？ 立刻回拨 假装睡了 截图问朋友|最招架不住哪一招？ 直球表白 温柔照顾 眼神拉丝|约会快结束了，会怎么做？ 约下一次 再走一段 等对方开口|发现好友暗恋自己，会怎么办？ 当面问清 先装不懂 试探一下|最怕被谁看到聊天记录？ 前任 暗恋对象 父母')).split(' ');r.q=q;r.opts=opts}
 if(id==='date'){r.q='午夜十二点，你会在哪里等心动的人？';r.opts=['天台看星星','海边听浪','街角吃夜宵','末班车站'].slice(0,Math.min(4,seats.length))}
 if(id==='choice')r.opts=one(questions);
 if(id==='race'){r.order=shuffle(range(6));r.mid=horses.map(()=>20+rand(45))}
 if(id==='match'||id==='duo'){r.questions=old?.questions||shuffle(questions).slice(0,id==='duo'?5:10);r.duo=old?.duo||shuffle(seats).slice(0,2);r.phase=old?old.phase+1:0;r.points=old?.points||0;r.score=old?.score||r.score}
 if(id==='bombpass')r.until=Date.now()+(r.cfg100.timing*1000)+rand(({6:10,12:19,20:21})[r.cfg100.timing]*1000);
 if(id==='balloon'){r.size=0;r.mode=mode&15}
 if(id==='croc'||id==='wire')r.trap=rand(r.cfg100.timing);
 if(id==='memory'){r.faces=shuffle([...range(8),...range(8)]);r.up=[]}
 if(id==='rps'||id==='escape')r.phase=old?old.phase+1:0;
 if(id==='lies')r.writer=old?nextSeat(seats,old.writer):r.turn;
 if(['spy','traitor','king','task','high'].includes(id)){
 let who=one(seats),cards,rev;
 if(id==='spy'){let w=shuffle(one(arr('豆浆 牛奶|海豚 鲨鱼|高铁 地铁|口红 唇膏|外卖 快递|咖啡 奶茶|露营 野餐|橘子 柚子|电影 电视剧|枕头 抱枕|火锅 麻辣烫|西瓜 哈密瓜|吉他 尤克里里|相机 手机|蛋糕 面包|沙漠 海滩|饺子 馄饨|春晚 演唱会|台灯 手电筒|雪糕 刨冰')).split(' '));cards=ids.map(i=>w[+(i===who)]);rev=[who,...w]}
 if(id==='traitor'){cards=ids.map(i=>i===who?'内鬼 · '+one(missions):'观察员 · 找出正在做任务的人');rev=[who,cards[who]]}
 if(id==='king'){let nums=shuffle(range(seats.length-1).map(i=>i+1));cards=ids.map(i=>!seats.includes(i)?'':i===who?'你是国王':'你的号码 '+nums.pop());r.king=who;rev=cards.map(x=>+x.split(' ')[1]||0)}
 if(id==='task'){let a=shuffle(range(20)).slice(0,n);cards=a.map(i=>missions[i]);r.claim={};r.accuse={};rev=a}
 if(id==='high'){let deck=shuffle(range(52));cards=ids.map(()=>[deck.pop(),deck.pop()])}
 r.cards=await Promise.all(cards.map((x,i)=>seats.includes(i)?seal(i,x):null));
 if(rev)r.reveal=await seal(me,rev)
 }
 send('new',r)
 }finally{openLock=false}
}
const card=v=>'♠♥♦♣'[Math.floor(v/13)]+'23456789TJQKA'[v%13].replace('T','10'),eligible=r=>r.id==='lies'?r.alive.filter(i=>i!==r.writer):r.alive,submitted=r=>eligible(r).filter(i=>r.answers[i]);
async function submit(x){
 let r=round;if(r.answers[me]||openLock)return;
 openLock=true;try{let a=await seal(r.dealer,x);if(r===round)send('answer',a,r)}finally{openLock=false}
}
async function settle(){
 let r=round;if(me!==r.dealer||r.done||openLock)return;
 let a=submitted(r),id=r.id,ids=r.seats;if(!a.length&&id!=='task')return showToast('还没人提交');
 if(a.length<eligible(r).length&&id!=='task'&&!confirm('有人未提交，按现有结果揭晓？'))return;
 openLock=true;
 try{
 let v={},out='',extra={};for(let i of a)v[i]=await read(r.answers[i]);
 let ok=a.filter(i=>v[i]!==null),vals=ok.map(i=>v[i]);
 const rev=r.reveal?await read(r.reveal):null;
 if(rules[id])extra.cups=[];
 if(['pulse','mind','line','date'].includes(id)){
 const counts=r.opts.map((_,k)=>vals.filter(x=>x===k).length);
 const summary=r.opts.map((x,k)=>x+' · '+counts[k]+' 人').join('\n');
 out=summary;
 if(id==='pulse'&&ok.length){
 let sum=vals.reduce((a,b)=>a+b,0),dist=i=>Math.abs(v[i]*ok.length-sum),max=Math.max(...ok.map(dist));
 out='平均心动值 '+(25*sum/ok.length).toFixed(1)+' 分';
 if(max)extra.cups=ok.filter(i=>dist(i)===max)
 }
 if(id==='date')extra.cups=ok.filter(i=>counts[v[i]]===1);
 if(id==='line'&&counts.every(Boolean))extra.cups=ids;
 if(id==='mind'){
 let valid=ok.includes(r.turn);
 out=valid?safe(r.turn)+' 的答案：'+r.opts[v[r.turn]]:'主角没有作答';
 if(valid)extra.cups=ok.filter(i=>v[i]!==v[r.turn])
 }
 if(ok.length<2){extra.cups=[];extra.why='有效回答不足两人'}
 }
 if(id==='heart'||id==='pick'&&r.mode===1)extra.cups=ok.filter(i=>v[i]!==i&&v[v[i]]===i);
 if(id==='task')extra.cups=ids.filter(i=>!r.claim[i]);
 if(['likely','vote','spy','traitor','pick','secret'].includes(id)){
 let count=i=>vals.filter(x=>x===i).length,rank=ids.filter(count).sort((i,j)=>count(j)-count(i));
 if(id==='vote'||id==='pick'&&r.mode===0)extra.cups=rank.filter(i=>count(i)===count(rank[0]));
 out=rank.map(i=>safe(i)+'　'+count(i)+' 票').join('\n')||'无人投票';
 if(rev)out+='\n'+(rank[0]===rev[0]&&count(rank[0])>count(rank[1])?'抓到了！':'未能锁定目标。')+'\n'+safe(rev[0])+' · '+(id==='spy'?'卧底词「'+rev[2]+'」\n平民词「'+rev[1]+'」':rev[1]+'\n请大家确认任务是否完成')
 }
 if(id==='heart'||id==='pick'&&r.mode===1)out=ok.filter(i=>v[i]>i&&v[v[i]]===i).map(i=>safe(i)+' ♥ '+safe(v[i])).join('\n')||'这轮没有双向选择，单向票已隐藏';
 if(id==='pick'&&r.mode===2)out=ok.map(i=>safe(i)+' → '+safe(v[i])).join('\n')||'无人公开';
 if(id==='choice'){let a=vals.filter(x=>x===0).length,b=ok.length-a;out=r.opts[1]+' '+a+' 票\n'+r.opts[2]+' '+b+' 票\n'+(a===b?'平票！':!a||!b?'心有灵犀！':'少数派：'+r.opts[a<b?1:2])}
 if(id==='high'){let rank=ok.sort((a,b)=>v[b]%13-v[a]%13);out=rank.map(i=>(v[i]%13===v[rank[0]]%13?'👑 ':'')+safe(i)+'　'+card(v[i])).join('\n')}
 if(id==='speed'||id==='ten'){
 let order=ok.filter(i=>v[i]>=0).sort((i,j)=>Math.abs(v[i]-(id==='ten'?10000:0))-Math.abs(v[j]-(id==='ten'?10000:0)));
 out=order.map((i,j)=>(j+1)+'. '+safe(i)+'　'+(id==='speed'?v[i]+' ms':(v[i]/1000).toFixed(3)+' 秒')).concat(ok.filter(i=>v[i]<0).map(i=>safe(i)+' 抢跑')).join('\n')
 }
 if(id==='race')out=r.order.map((x,j)=>(j+1)+'. '+horses[x]+'　'+list(ok.filter(i=>v[i]===x))).join('\n');
 if(id==='lies'){let correct=await read(r.correct);out='假话是「'+r.lines[correct]+'」\n猜对：'+(list(ok.filter(i=>v[i]===correct))||'无人')}
 if(id==='secret'&&!r.story){
   if(!ok.length)return send('end',{out:'本轮全员跳过'});
   let author=one(ok);return send('story',{story:String(v[author]).slice(0,42),author:await seal(me,author)},r)
 }
 if(id==='secret')out+='\n故事主人：'+safe(await read(r.author));
 if(id==='task')out=ids.map(i=>safe(i)+' · '+missions[rev[i]]+(r.claim[i]?' ✓ 自报完成':'')+'\n被指认 '+Object.values(r.accuse).filter(j=>j===i).length+' 次').join('\n');
 if(id==='rps'||id==='escape'){
 let choices=[...new Set(vals)],lost=id==='escape'?one(choices):choices.find(x=>choices.includes((x+2)%3));
 let alive=ok.filter(i=>v[i]!==lost);
 if(id==='rps'&&choices.length!==2||!alive.length)alive=ok;
 out=ok.map(i=>safe(i)+' '+(id==='rps'?rps:rooms)[v[i]]).join('\n')+'\n'+(alive.length===1?'冠军：'+list(alive):alive.length===ok.length?'平局，重新选择':(id==='escape'?rooms[lost]+' 被封锁':'本轮晋级')+' · '+list(alive));
 extra={alive}
 }
 if(id==='duo'){
 let [i,j]=r.duo,qs=r.questions[r.phase],same=v[i]===v[j];
 if(!ok.includes(i)||!ok.includes(j))return showToast('请等两位搭档回答');
 let points=r.points+Number(same),score=r.score.map((x,k)=>x+Number(!r.duo.includes(k)&&v[k]===(same?0:1)));
 out=r.duo.map(k=>safe(k)+'：'+qs[1+v[k]]).join('\n')+'\n'+(same?'默契成功！':'各有所爱')+' · '+points+'/'+(r.phase+1);
 if(r.phase===4&&points<3)extra.cups=r.duo;else if(r.phase<4)extra.why="第 5 题结束后结算";
 if(r.phase===4)out+='\n默契度 '+points*20+'%\n'+ids.filter(k=>!r.duo.includes(k)).map(k=>safe(k)+' 猜中 '+score[k]+' 题').join('\n');
 Object.assign(extra,{points,score})
 }
 if(id==='match'){
 const rows=[];for(let i of ok)for(let j of ok)if(i<j)rows.push([v[i].filter((x,k)=>x===v[j][k]).length*10,i,j]);
 out=rows.sort((a,b)=>b[0]-a[0]).map(([p,i,j])=>safe(i)+' × '+safe(j)+'　'+p+'%').join('\n')||'有效回答不足两人'
 extra.cups=[...new Set(rows.filter(row=>row[0]===rows[0][0]).flatMap(row=>row.slice(1)))]
 }
 extra.cups=await losers100(r,v,ok,rev,extra);
 if(r===round)send('end',{out:out||'本轮没有有效回答',...extra},r)
 }finally{openLock=false}
}
function act(r,x,i){
 const ids=r.seats,next=()=>r.turn=nextSeat(ids,r.turn);
 if(r.done||i!==r.turn)return;
 const end=msg=>{r.done=true;r.out=msg;r.cups=r.id==='memory'?rank100(r.cfg100,ids,j=>r.score[j]):[i]};
 if(r.id==='bombpass'){
 if(x===-1)end('💥 炸弹在 '+safe(i)+' 手里爆炸了！');
 else if(ids.includes(x)&&x!==i)r.turn=x
 }
 if(r.id==='balloon'&&[1,2,3].includes(x)){
 if(Balloon239.pump(r,i,x))end('气球爆了');else next()
 }
 if(['croc','wire'].includes(r.id)&&range(r.cfg100.timing).includes(x)&&!r.used.includes(x)){
 if(r.id==='croc'&&x!==r.trap)r.score[i]++;
 r.used.push(x);if(x===r.trap)end('第 '+(x+1)+' 号！'+safe(i)+' 中招了');else next()
 }
 if(r.id==='memory'){
 if(x===-1&&r.up.length===2){r.up=[];next();return}
 if(!range(16).includes(x)||r.up.length===2||r.used.includes(x)||r.up.includes(x))return;
 r.up.push(x);
 if(r.up.length===2&&r.faces[r.up[0]]===r.faces[r.up[1]]){
 r.score[i]++;r.used.push(...r.up);r.up=[];
 if(r.used.length===16)end([...ids].sort((a,b)=>r.score[b]-r.score[a]).map(k=>safe(k)+' '+r.score[k]+' 分').join('\n'))
 }
 }
}
function receive({value,seat:i}){
 let {t,x,r:uid}=JSON.parse(value),r=round;
 if(t==='adjust101'){if(i===0)adjust101(x);return}
 if(t==='verdict101'){resolve101(x,i);return}
 if(t==='key'){keys[i]=x;return}
 if(t==='chat'){
   const text=String(x??'').trim().slice(0,120);
   if(text)showChatLine(safe(i),text);
   return
 }
 if(t==='chair236'){if(r&&uid===r.uid)transfer236(r,i,x);return}
 if(t==='new'&&games[x.id]&&x.dealer===i){
   if(x.chairTicket&&(!hasChair(r)||!r.done||r.id!==x.id||x.chairTicket.uid!==r.uid||x.chairTicket.rev!==(r.chairRev||0)))return;
   if(r?.id===x.id&&r.done&&hasChair(r)&&(!x.chairTicket||i!==chair(r)))return;
   if(hasChair(x)&&(!x.seats.includes(i)||dealtBy(x)!==i))return;
   document.querySelector('.chairPicker')?.close();
   if(games[x.id].group<4)x.cfg100=config100(x.id);x.seats??=ids;r=round=x;if(x.id==='shuiyu')cards97().fish().remember(x.p);else if(x.p)cards97().remember(x);if(x.id==='task')task=r
 }else if(t==='restore'&&task?.uid===uid){round=r=task}
 else{
 if(t==='lmGift'&&r?.id==='balloon'&&uid===r.uid){TablePlayers.gift(r,i,x);return}
 if(t==='lmGift'&&r?.id==='croc'&&uid===r.uid){TablePlayers.gift(r,i,x);return}
 if(t==='lmGift'&&(r?.id==='twentyone'||r?.id==='golden')&&uid===r.uid){TablePlayers.gift(r,i,x);return}
 if(t==='lmGift'&&r?.id==='sangong'&&uid===r.uid){TablePlayers.gift(r,i,x);return}
 if(t==='lmGift'&&r?.id==='holdem'&&uid===r.uid){TablePlayers.gift(r,i,x);return}
 if(t==='lmGift'&&r?.id==='maida'&&uid===r.uid){Maida229.gift(r,i,x);return}
 if(t==='lmGift'&&r?.id==='yuxiexie'&&uid===r.uid){FishTable227.gift(r,i,x);return}
 if(!r||r.uid!==uid||r.done)return;
 if(!r.seats.includes(i))return;
 if(t==='chat'){if(typeof x==='string'&&x.length<=120)showChatLine(safe(i),x);return}
 if(r.p){
   if(t==='lmGift'&&r.id==='longmen'){cards97().longmen().gift(r,i,x);return}
   if(t==='poker'){if(!cards97().step(r,i,x))return;
    if(r.id==='golden'&&x.op==='look'&&view===uid&&Golden237.seen(r,i))return
    if(r.id==='sangong'&&x.op==='pick'&&view===uid&&Sangong234.refresh(r))return
   }
   else if(t==='pSkip'){if(!cards97().skip(r,x))return}
   else return
 }
 if(t==='skipSeat'&&turns.includes(r.id)&&r.id!=='bombpass'&&x.from===r.turn&&r.seats.includes(x.to)&&x.from!==x.to){
   if(r.id==='memory')r.up=[];
   r.turn=x.to;r.log=safe(x.from)+' 暂离，本次跳过'
 }
 if(t==='answer'&&!r.answers[i]&&!r.done){r.answers[i]=x;if(i===me){privateMode=false;if(view===r.uid)render()}progress();return}
 if(t==='end'&&i===r.dealer){Object.assign(r,x,{done:true});if(r.id==='task')task=null}
 if(t==='story'&&i===r.dealer&&!r.story){Object.assign(r,x,{answers:{}})}
 if(t==='lines'&&r.writer===i&&!r.lines)Object.assign(r,x);
 if(t==='order'&&i===r.king)r.order=x;
 if(t==='act')act(r,x,i);
 if(t==='expire'&&r.id==='bombpass'&&r.turn===x)act(r,-1,x);
 if(t==='claim')r.claim[i]=true;
 if(t==='accuse')r.accuse[i]=x;
 if(t==='mail'&&!r.answers[i]){r.answers[i]=true;if(x.to===me&&!r.refuse?.[me])mailbox.push({from:i,box:x.box});if(i!==me&&x.to!==me){progress();return}}
 if(t==='refuse'){r.refuse??={};r.refuse[i]=true;r.answers[i]=true}
 if(t==='public'){r.log=safe(i)+' 公开了一封来信：'+String(x).slice(0,45)}
 if(t==='syncEnd'&&i===r.dealer){r.done=true;r.out=x.out||x;r.cups=r.id==='king'?[x.who]:[]}
 }
 if(r?.done&&(r.id==='sangong'||r.id==='twentyone'||r.id==='golden')&&board101.open)board101.close();
 if(r?.done)post101(r);
 if(guide.open&&(t==='new'||t==='restore'||r.done))guide.close();
 if(t==='new'||t==='restore'){document.documentElement.scrollTop=0;secret='';privateMode=false;draft=[];mailbox=[];letterText='';startedAt=0;clearTimeout(timeout);clearInterval(timer)}
 if(t==='new'||t==='restore'||view===r.uid){
  view=r.uid;preview='';document.body.classList.add('hubMode');render()
 }
}

const dock=html=>'<div class="actionSpace"></div><div class="actionDock">'+html+'</div>';
let revealTimer, pendingAnswers;
function countdown(r){
 if(r.done||['mail','task','king'].includes(r.id)||!submitted(r).length||submitted(r).length!==eligible(r).length||pendingAnswers===r.answers)return;
 clearInterval(revealTimer);
 const batch=pendingAnswers=r.answers, deadline=Date.now()+(r.cfg100?.timing||3)*1000;
 async function tick(){
   if(r!==round||r.done||r.answers!==batch){clearInterval(revealTimer);return}
   const left=Math.ceil((deadline-Date.now())/1000);
   const status=$('count9');
   if(status&&view===r.uid)status.textContent=left>0?'全员已提交 · '+left+' 秒后'+(r.id==='secret'&&!r.story?'抽取故事':'揭晓结果'):'等待发起人同步结果…';
   if(left>0||openLock)return;
   clearInterval(revealTimer);
   if(me===r.dealer){
     try{await settle()}catch(e){console.error(e)}
     if(r===round&&!r.done&&r.answers===batch&&$('count9'))$('count9').textContent='未能同步，请手动揭晓';
   }
 }
 revealTimer=setInterval(tick,150);tick()
}
function progress(){
 if(round)countdown(round);
 if(!round||!$('count9'))return;
 $('count9').textContent=submitted(round).length+' / '+eligible(round).length+' 已提交';
 if(round.answers[me]&&$('answer9')&&round.id!=='task'&&round.id!=='mail')$('answer9').innerHTML=help('已提交，全员交齐后倒数 '+(round.cfg100?.timing||3)+' 秒自动揭晓。')
}
const silks=['#ffce55','#ff829e','#66ebd2','#a6a3ff','#9ade63','#76c4ff'];
function pony(i){
 const coat=['#b35d32','#e4c3a2','#835047','#ab6547','#c87b3c','#d9def1'][i];
 return `<svg viewBox="0 0 90 56" aria-hidden="true" class="pony" style="--coat:${coat};--silk:${silks[i]};--phase:-${i*.07}s">
 <ellipse cx="44" cy="52" rx="32" ry="2" fill="#101524" opacity=".4"/>
 <g class="gallop" stroke-linecap="round" stroke-linejoin="round">
 <path class="leg rear far" d="M29 31L23 41 15 48 11 48"/>
 <path class="leg front far" d="M56 31L64 40 73 47 77 47"/>
 <path fill="#392332" d="M28 26Q19 16 9 25L1 24Q6 31 19 28L10 33Q20 33 28 26"/>
 <path fill="#392332" d="M47 27Q53 11 71 11L58 26Z"/>
 <path fill="var(--coat)" stroke="#301d2b" stroke-width="1.3" d="M22 31Q20 20 33 22L49 25Q58 17 65 14L65 8 70 14 75 13 83 22Q85 27 79 27L68 23Q64 29 60 36Q55 41 39 37Q23 40 22 31Z"/>
 <path class="leg rear" d="M29 31L23 41 15 48 11 48"/>
 <path class="leg front" d="M56 31L64 40 73 47 77 47"/>
 <path stroke="#342033" stroke-width="1.5" fill="none" d="M77 17L73 25Q64 31 54 21"/>
 <circle cx="73" cy="18" r="1.5" fill="#241621"/>
 <path d="M33 23L50 24 48 34 34 33Z" fill="var(--silk)" stroke="#fff"/>
 <path d="M42 21L51 25 46 30" stroke="white" stroke-width="5" fill="none"/>
 <path d="M46 30L42 33" stroke="#282232" stroke-width="4"/>
 <path d="M42 20L53 11" stroke="var(--silk)" stroke-width="9"/>
 <path d="M52 13L54 21 63 21" stroke="var(--silk)" stroke-width="4" fill="none"/>
 <circle cx="59" cy="10" r="5" fill="#ffcea4"/>
 <path d="M53 9Q55 -2 64 6L67 8Z" fill="var(--silk)"/>
 <path d="M60 10L63 10" stroke="#201830" stroke-width="2"/>
 </g></svg>`
}
function derby(){
 return '<section class="derby"><div class="sky"><b>龙门杯 ‧ 冲刺赛</b><span id="call94" aria-live="polite">各就各位</span></div>'+
 horses.map((x,i)=>'<div class="lane" style="--team:'+silks[i]+'"><b>'+(i+1)+' '+x+'</b><div class="runway"><div class="runner">'+pony(i)+'</div></div><em></em></div>').join('')+'</section>'
}
function runDerby(r){
 const track=hub.querySelector('.derby'),panel=$('podium94');
 if(!track||!panel)return;
 const reduced=window.replayingTable||window.matchMedia?.('(prefers-reduced-motion: reduce)').matches;
 const call=$('call94'),lanes=[...track.querySelectorAll('.lane')];
 const finish=()=>{
   if(!track.isConnected)return;
   call.textContent='🏆 '+horses[r.order[0]]+' 夺冠';
   lanes.forEach((lane,i)=>{
     const rank=r.order.indexOf(i);
     lane.classList.remove('running');
     lane.querySelector('em').textContent=rank+1;
     lane.classList.toggle('winner',rank===0)
   });
   panel.hidden=false
 };
 if(reduced||!track.animate){
   lanes.forEach(l=>l.querySelector('.runner').style.transform='translateX(100%)');
   finish();return
 }
 const cue=(ms,text)=>setTimeout(()=>{if(track.isConnected)call.textContent=text},ms);
 cue(450,'开跑！');cue(2350,'弯道加速');cue(3850,'最后冲刺！');
 // Use the room's shared pace and finishing order, never local randomness.
 const runs=lanes.map((lane,i)=>{
   const runner=lane.querySelector('.runner'),rank=r.order.indexOf(i);
   const pace=(r.mid[i]-42)/22;
   lane.classList.add('running');
   const frames=[0,19+pace*7,43-pace*9,68+pace*6,85-pace*3,100].map((x,j)=>({
     offset:[0,.21,.43,.67,.84,1][j],transform:'translateX('+x+'%)'
   }));
   const anim=runner.animate(frames,{duration:4400+rank*190,delay:450,fill:'both'});
   anim.onfinish=()=>{
     lane.classList.remove('running');
     lane.querySelector('em').textContent=rank+1;
     if(!rank){lane.classList.add('winner');call.textContent='🏆 '+horses[i]+' 夺冠'}
   };
   return anim.finished
 });
 Promise.all(runs).then(finish,finish)
}
function burst(id){
 const icon={wire:'💥',bombpass:'💥',memory:'🏆'}[id];
 return icon?'<div class="burst" aria-hidden="true">'+icon+range(14).map(i=>'<i style="--angle:'+i*360/14+'deg;background:'+silks[i%6]+'"></i>').join('')+'</div>':''
}


function refreshAway(){
 const r=round,box=$('away96');
 if(!box||!r||view!==r.uid)return;
 const here=hasChair(r)&&r.done?atTable236:present;
 const missing=r.seats.filter(i=>!here(i));
 let html=missing.length?help(esc(list(missing))+' 暂离'):'';
 if(r.p&&!r.done&&missing.length&&r.seats.includes(me))html+=cards97().away(r);
 if(!r.done&&turns.includes(r.id)&&r.id!=='bombpass'&&missing.includes(r.turn)&&r.seats.includes(me))
   html+=button('pass96','跳过暂离玩家');
 if(missing.length&&(parent.canStartHub()||me===r.dealer))
   html+=button('restart96',r.done?'按在线人数再来一局':'在线玩家重新开局');
 if(r.id==='twentyone'||r.id==='golden')hub.querySelectorAll('.txSeats [data-player]').forEach(el=>el.classList.toggle('txAway',missing.includes(Number(el.dataset.player))));
 if(r.id==='holdem'||r.id==='sangong'){
  hub.querySelectorAll('.txSeats [data-player]').forEach(el=>el.classList.toggle('txAway',missing.includes(Number(el.dataset.player))));
  html=missing.length&&(parent.canStartHub()||me===r.dealer)?button('restart96',r.done?'按在线人数再来一局':'在线玩家重新开局'):''
 }
 if(hasChair(r)&&r.done){
  html=!atTable236(chair(r))&&me===0&&r.seats.includes(0)?button('chairRecover','庄家暂离 · 房主接管'):'';
  document.querySelector('.chairPicker')?.refresh()
 }
 box.innerHTML=html
}
window.refreshAway=refreshAway;
function render(){
 ensureChatUI();
 document.body.classList.remove('home95');
 const r=round,g=games[r.id],id=r.id,lead=me===r.dealer,ids=r.seats,n=ids.length;
 clearInterval(timer);
 hub.style.setProperty('--tint',groups[g.group][3]);
 let h='<div class="sub">'+button('home','‹ 大厅','','tiny')+'<strong>'+nm(r.dealer)+' 发起</strong>'+tourButton(id)+'</div><h2>'+g.icon+' '+g.title+'</h2>'+help(g.rule)+(r.cfg100?help('🥂 '+summary100(id,r.cfg100)+' · 自愿参与，可换水或跳过'):drinkRule(id));
 h+='<div id="away96"></div>';
 queueMicrotask(refreshAway);
 if(!r.done&&!ids.includes(me)){
   hub.innerHTML=h+txt('本局开始时你暂离了，正在观战。下一局自动入座。')+help(ids.length+' 人正在游戏')+button('home','回到大厅');return
 }
 if(id==='balloon'){
   const header=h.slice(0,h.indexOf('<h2>'))+'<h2>气球爆炸</h2>'+help(Balloon239.subtitle(r.mode))+'<div id="away96"></div>';
   const actions=()=>dock((lead?go('again','开启下一局')+button('airRules','改桌规'):help('等待 '+nm(r.dealer)+' 开启下一局'))+button('home','回到大厅'));
   Balloon239.table(hub,r,{header,actions,me,nm,send,addLink101});return
 }
 if(id==='croc'){
   const header=h.slice(0,h.indexOf('<h2>'))+'<h2>鳄鱼拔牙</h2>'+help('轮流按一颗牙，按到坏牙会被咬中！每人 1 口')+'<div id="away96"></div>';
   const actions=()=>dock((lead?go('again','开启下一局'):help('等待 '+nm(r.dealer)+' 开启下一局'))+button('home','回到大厅'));
   Croc238.table(hub,r,{header,actions,me,nm,send,addLink101});return
 }
 if(r.p){
   if(r.done)document.documentElement.scrollTop=0;
   let actions='';
   const dealerGame=['shuiyu'].includes(id);
   if(r.done){
    if(hasChair(r))actions='';
    else if(dealerGame){
     actions=me===r.p.bank?
      '<button class="opt" data-do="maidaStart" disabled>新庄开局</button>'+go('again','继续开')+button('maidaChange','换庄'):
      help('等待庄家开启下一局');
    }else actions=(me===0?button('fishRules','改桌规'):'')+(lead?go('again','再来一局'):help('等待庄家开启下一局'));

    actions+=button('home','回到大厅')
   }
   hub.innerHTML=(id==='longmen'?'':h)+cards97().table(r)+(r.done?dock(actions):id==='longmen'?'':help('仅供熟人娱乐 · 暗牌仅界面隐藏 · 无现金交易'));
   if(id==='twentyone'){
    Twenty235.header(hub,r);
   }
   if(id==='golden')Golden237.header(hub,r);
   if(id==='yuxiexie'){
    hub.querySelector('h2').textContent='鱼虾蟹';
   }
   if(r.done&&hasChair(r))handoffBar(r);
   if(dealerGame&&r.done&&me===r.p.bank){
    const bar=hub.querySelector('.actionDock');
    bar.classList.add('dealerActions');
    bar.insertAdjacentHTML('afterbegin','<small role="status">先点换庄选择新庄家</small>');
   }
   if(r.done)addLink101(hub.querySelector('.totals98'));return
 }
 if(rules[id]&&!r.done)h+=loveStage(id,r);
 if(r.done){
 document.documentElement.scrollTop=0;
 let more=(id==='rps'||id==='escape')&&r.alive.length>1||id==='duo'&&r.phase<4;
 const racing=id==='race';
 const result='<div class="box"><strong>本轮结果</strong>'+drinkResult(r)+txt(r.out)+'</div>'+dock((lead?go(more?'next':'again',more?'下一轮':'再来一局'):help('等待 '+nm(r.dealer)+' 开启下一局'))+button('home','回到大厅'));
 hub.innerHTML=h+(racing?derby()+'<div id="podium94" hidden>'+result+'</div>':reveal95(id)+result);
 addLink101(hub.querySelector('.bill100'));if(racing)runDerby(r);
 return
 }
 if(['memory','wire','bombpass'].includes(id)){
 let mine=r.turn===me;
 h+='<div class="box"><strong>'+(mine?'轮到你了':'轮到 '+nm(r.turn))+'</strong>'+help(r.log);
 if(id==='bombpass'){
 h+='<div class="orb fuse">💣</div>'+(mine?players('act',ids.filter(i=>i!==me)):help('等对方传递炸弹'));
 timer=setInterval(()=>{if(Date.now()>=r.until){clearInterval(timer);if(mine||(!present(r.turn)&&me===ids.find(present)))send('expire',r.turn,r)}},150)
 }
 else{
 let mem=id==='memory';
 h+='<div class="board">'+range(mem?16:r.cfg100.timing).map(k=>{
 let used=r.used.includes(k),face=mem&&r.up.includes(k);
 let val=used?'✓':face?Array.from('🍓🍋🍏🍉🍇🍒🥝🥭')[r.faces[k]]:mem?'？':['🔴','🟢','🟡','🔵'][k%4]+(k+1);
 const wire=id==='wire'&&!used;
 const cls=used?'spent94':face?'face94':wire?'cut94':'';
 const style=wire?' style="--wire:'+['#ff567e','#45e1ac','#ffca56','#588eff'][k%4]+'"':'';
 return '<button class="opt '+cls+'" data-do="act" data-v="'+k+'"'+style+(used||face||!mine?' disabled':'')+'>'+(wire?'<b>'+(k+1)+'</b>':val)+'</button>'}).join('')+'</div>';
 if(mem)h+=(r.up.length===2?go('act','翻回并换人',-1):'')+help(ids.map(i=>nm(i)+' '+r.score[i]+' 分').join(' · '))
 }
 hub.innerHTML=h+'</div>';return
 }
 let a='',skip=true,manual=true;
 if(r.q)h+=txt(r.q);
 if(r.cards&&!(id==='high'&&r.answers[me]))h+=button('peek',privateMode?'收起我的牌':'查看我的私密牌')+(privateMode?txt(secret):'');
 if(['spy','traitor','likely','vote','pick','heart'].includes(id)){
 if(id==='pick')a+=help(['只看票数','仅双向公布','提交即自愿公开选择'][r.mode]);
 a+=players('answer',ids.filter(i=>i!==me))
 }
 if(id==='mind')h+=help(me===r.turn?'你是主角，答案会公开':'猜猜 '+nm(r.turn)+' 怎么选');
 if(['mind','pulse','line','date'].includes(id))a=options('answer',r.opts);
 if(id==='choice')a=txt(r.opts[0])+options('answer',r.opts.slice(1));
 if(id==='high')a=options('card',['保留原牌','换一张']);
 if(id==='race')a=line(horses.map((x,i)=>'<button class="opt racePick" data-do="answer" data-v="'+i+'" style="color:'+silks[i]+'">'+pony(i)+(i+1)+' '+x+'</button>').join(''));
 if(id==='speed'||id==='ten')a=go('clock','准备开始');
 if(id==='rps'||id==='escape'){h+=help('第 '+(r.phase+1)+' 轮 · '+esc(list(r.alive)));a=options('answer',id==='rps'?rps:rooms)}
 if(id==='lies'){
 if(!r.lines){
 manual=skip=false;
 a=me!==r.writer?help('请 '+nm(r.writer)+' 写下三句话'):range(3).map(i=>'<input maxlength="36" id="lie'+i+'" placeholder="第 '+(i+1)+' 句">').join('')+help('点选哪句是假话并提交')+options('lies',['第一句','第二句','第三句'])
 }else{h+=help(nm(r.writer)+' 的三句话');a=me===r.writer?help('等待其他人猜答案'):r.lines.map((l,i)=>button('answer',l,i)).join('');skip=me!==r.writer}
 }
 if(id==='secret')a=r.story?txt('“'+r.story+'”')+players('answer',ids):'<input id="story9" maxlength="36" placeholder="一句匿名小趣事">'+go('story','提交故事');
 if(id==='king'){
 manual=skip=false;
 if(r.order)a=txt(r.order.num+' 号 · '+challenges[r.order.c])+(lead?go('kingEnd','揭晓号码'):'');
 else a=me===r.king?'<select id="num9">'+range(n-1).map(i=>'<option value="'+(i+1)+'">'+(i+1)+' 号</option>').join('')+'</select>'+options('order',challenges):help('等待国王 '+nm(r.king)+' 下令')
 }
 if(id==='task'){
 skip=false;a=button('claim',r.claim[me]?'已报完成 ✓':'我完成了')+help('自报完成：'+(esc(list(ids.filter(i=>r.claim[i])))||'暂无'))+help('你觉得谁正在执行任务？')+players('accuse',ids.filter(i=>i!==me))+(r.accuse[me]!=null?help('你指认了 '+nm(r.accuse[me])):'')+button('home','收起任务，继续玩别的游戏')
 }
 if(id==='duo'){
 let q=r.questions[r.phase];h+=help('搭档：'+esc(list(r.duo))+' · 第 '+(r.phase+1)+' / 5 题')+txt(q[0]);
 a=r.duo.includes(me)?options('answer',q.slice(1)):help('猜猜他们的答案')+options('answer',['一致','不同']);skip=!r.duo.includes(me)
 }
 if(id==='match'){
 const q=r.questions[draft.length];a=q?help('第 '+(draft.length+1)+' / 10 题')+txt(q[0])+options('quiz',q.slice(1)):go('quizSend','提交十题')
 }
 if(id==='mail'){
 manual=skip=false;
 if(!r.answers[me])a='<select id="recipient">'+ids.filter(i=>i!==me&&!r.refuse?.[i]).map(i=>'<option value="'+i+'">'+nm(i)+'</option>').join('')+'</select>'+options('letter',letters)+button('refuse','本轮不收也不发');
 else a=help(r.refuse?.[me]?'本轮拒收':'已寄出');
 if(!r.refuse?.[me])a+=txt('收件箱 · '+mailbox.length)+mailbox.map((m,i)=>button('read','打开第 '+(i+1)+' 封信',i)).join('')+(letterText?txt(letterText)+button('publish','公开这条短笺')+help('猜猜是谁？只有自己能看见猜测结果')+players('guess',ids.filter(i=>i!==me)):'');
 a+=txt(r.log)+(lead?button('finish','结束收信'):'')
 }
 if(skip)a+=button('skip','跳过 / 弃权');
 if(!eligible(r).includes(me)&&id!=='lies')a=help('本轮观战中');
 h+='<div class="box"><div id="answer9">'+a+'</div></div>';
 let actions=manual&&id!=='task'?'<strong id="count9" role="status"></strong>':'';
 if(manual&&lead)actions+=go('settle',id==='secret'&&!r.story?'随机抽一条故事':'揭晓结果');
 if(!lead&&id==='task')actions+=help('由 '+nm(r.dealer)+' 揭晓');
 hub.innerHTML=h+help(warn)+(actions?dock(actions):'');progress()
}
hub.onclick=async e=>{
 let b=e.target.closest('button[data-do]');if(!b||b.disabled)return;
 let op=b.dataset.do,v=b.dataset.v,k=Number(v),r=round;
 try{
 if(hasChair(r)&&r.done){
  if(op==='chairRecover'){
   if(me===0&&!atTable236(chair(r))&&r.seats.includes(0))send('chair236',{rev:r.chairRev||0,to:0,recover:true},r);
   return
  }
  if(op==='chairChange')return chooseChair(r);
  if(op==='again')return me===chair(r)&&begin(r.id,r.mode,r,true,me);
  if(op==='restart96')return
 }
 if(op==='airRules'&&r?.id==='balloon'&&r.done&&me===r.dealer){
  details('balloon');$('bpRange').value=r.mode&12;$('bpPay').value=r.mode&1;$('bpRisk').value=r.mode&2;return
 }
 if(op==='fishRules'&&r?.p){document.documentElement.scrollTop=0;return details(r.id)}
 if(op==='p97')return cards97().click(r,v);
 if(op==='cat'){cat=k;return home()}
 if(op==='return'){privateMode=false;view=r.uid;return render()}if(op==='home'){privateMode=false;letterText='';return lobby()}
 if(op==='online')return window.openLobby();
 if(op==='task'){if(round!==task&&round&&!round.done&&!confirm('返回秘密任务会结束当前游戏，继续吗？'))return;return send('restore',{},task)}
 if(op==='pick'){document.documentElement.scrollTop=0;
  let g=games[v];if(v==='scoreboard'&&online){board101.showModal();window.update101();return}
  if(g.group===4){
   if(!online)classic();
   document.querySelector('[data-tab="'+v+'"]').click();return
  }
  if(round?.id===v&&(!round.done||hasChair(round)&&chair(round)!==me)){view=round.uid;return render()}
  return details(v)
 }
 if(r?.p&&['shuiyu'].includes(r.id)&&['maidaChange','maidaStart','again'].includes(op)){
  if(!r.done||me!==r.p.bank)return;
  if(op==='again')return begin(r.id,r.mode,r,true,me);
  const eligible=j=>j!==me&&r.seats.includes(j)&&present(j);
  if(op==='maidaStart'){
   const target=Number(b.dataset.seat);
   if(!eligible(target))return showToast('该玩家已离线，请重新换庄');
   return begin(r.id,r.mode,r,true,target)
  }
  const choices=r.seats.filter(eligible);
  if(!choices.length)return showToast('暂无在线闲家可换庄');
  const picker=document.createElement('dialog');
  picker.className='dealerPicker';
  picker.innerHTML='<strong>选择新庄家</strong>'+choices.map(j=>'<button value="'+j+'">'+nm(j)+'</button>').join('')+'<button>取消</button>';
  document.body.append(picker);
  picker.onclose=()=>picker.remove();
  picker.onclick=e=>{
   const item=e.target.closest('button');
   if(!item)return;
   picker.close();
   if(!item.value||round!==r||!b.isConnected)return;
   const j=Number(item.value),bar=b.closest('.actionDock'),start=bar.querySelector('[data-do="maidaStart"]');
   start.dataset.seat=item.value;
   start.disabled=false;
   bar.querySelector('small').textContent='已选 '+safe(j)+' · 点新庄开局确认';
  };
  picker.showModal();return
 }
 if(op==='restart96'){
   if(confirm('将结束当前局，已提交的答案不会转交。按在线人数重新开局？'))return begin(r.id,r.mode,null,true);
   return
 }
 if(op==='pass96'){
   if(present(r.turn))return;
   const seats=r.seats.filter(present);
   if(seats.length<2)return showToast('请等另一位玩家回来');
   let to=r.turn;
   do{to=nextSeat(r.seats,to)}while(!seats.includes(to));
   return send('skipSeat',{from:r.turn,to})
 }
 if(op==='start')return await begin(preview,preview==='balloon'?Balloon239.mode():Number($('mode')?.value||0));
 if(op==='answer')return await submit(k);
 if(op==='skip')return await submit(null);
 if(op==='peek'){
  if(!privateMode){let a=await read(r.cards[me]);if(r!==round)return;secret=r.id==='high'?card(a[0]):a}
  privateMode=!privateMode;return render()
 }
 if(op==='card'){let a=await read(r.cards[me]);return await submit(a[k])}
 if(op==='act'){if(r.id!=='bombpass'||Date.now()<r.until)send('act',k);return}
 if(op==='air'&&r?.id==='balloon'&&!r.done&&r.turn===me)return send('act',k+1);
 if(op==='settle')return await settle();
 if(op==='next'||op==='again')return await begin(r.id,r.mode,op==='next'||r.id==='lies'?r:null);
 if(op==='claim'||op==='refuse')return send(op);
 if(op==='accuse')return send(op,k);
 if(op==='order')return send(op,{num:Number($('num9').value),c:k});
 if(op==='kingEnd'){
 const a=await read(r.reveal);let who=a.indexOf(r.order.num);
 return send('syncEnd',{out:safe(who)+' · '+challenges[r.order.c],who},r)
 }
 if(op==='story'){let s=$('story9').value.trim();if(s)await submit(s);return}
 if(op==='lies'){
 let lines=range(3).map(i=>$('lie'+i).value.trim());
 if(lines.every(Boolean)&&new Set(lines).size===3)send('lines',{lines,correct:await seal(r.dealer,k)},r);else showToast('请写三句不同的话');return
 }
 if(op==='quiz'){draft.push(k);return render()}
 if(op==='quizSend')return await submit(draft);
 if(op==='letter'){if(!$('recipient').value)return showToast('暂无收件人');let to=Number($('recipient').value);return send('mail',{to,box:await seal(to,k)},r)}
 if(op==='read'){remember=mailbox[k].from;letterText=letters[await read(mailbox[k].box)];return render()}
 if(op==='guess')return showToast(k===remember?'猜对了！':'再猜一次');
 if(op==='publish')return send('public',letterText);
 if(op==='finish')return send('syncEnd','本轮信箱已关闭');
 if(op==='clock'){clearTimeout(timeout);
  let fast=r.id==='speed';startedAt=fast?0:performance.now();
  $('answer9').innerHTML=button('stop',fast?'等变绿再点':'计时中 · 到十秒按停','','opt pad');
  if(fast)timeout=setTimeout(()=>{if(r!==round||!$('answer9'))return;startedAt=performance.now();$('answer9').innerHTML=button('stop','现在点！','','opt pad hot')},1400+rand(3500));return
 }
 if(op==='stop'){clearTimeout(timeout);await submit(startedAt?Math.round(performance.now()-startedAt):-1)}
 }catch(err){showToast('操作没有完成，请重试或重新开局');console.error(err)}
};
if(online){
 const old=window.applyMove;
 window.applyMove=a=>{if(a.group==='hub'){try{receive(a)}catch(e){console.error(e)}}else old(a)};
 window.addEventListener('load',()=>setTimeout(register,200))
}
document.addEventListener('visibilitychange',()=>{
 if(document.hidden&&round&&view===round.uid&&((round.id==='shuiyu'&&!round.done?poker?.fish().conceal():poker?.conceal())||privateMode||letterText)){privateMode=false;letterText='';render()}
});
lobby();
})();




