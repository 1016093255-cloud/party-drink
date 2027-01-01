// Run with node tests/room236.cjs [base URL]. Use --direct for peer rooms and --offline for the 3-player recovery test.
const {chromium,devices}=require('@playwright/test'),assert=require('node:assert/strict');
const offline=process.argv.includes('--offline');
const direct=process.argv.includes('--direct');
const base=process.argv[2]||'http://127.0.0.1:4283/',dir='test-results/236/relay/',mode=base.startsWith('https')?'online':'local';
(async()=>{
 require('node:fs').mkdirSync(dir,{recursive:true});
 const b=await chromium.launch({executablePath:process.env.CHROME_BIN||chromium.executablePath()});
 const pages=[],errs=[];
 try{
 let invite;
 for(let i=0;i<(offline?3:10);i++){
  const p=await b.newPage({...{...devices['iPhone 13'],viewport:{width:390,height:844}},permissions:['clipboard-read','clipboard-write']});
  p.setDefaultTimeout(15000);
  if(offline&&!i)await p.addInitScript(()=>{window.pcs=[];window.RTCPeerConnection=class extends RTCPeerConnection{constructor(...a){super(...a);window.pcs.push(this)}}});pages.push(p);
  p.on('pageerror',e=>{errs.push(e.message);console.log(e.message)});
  p.on('response',r=>{if(r.status()>=400)console.log('HTTP',r.status(),r.url().split('#')[0])});
  await p.goto(i?invite:base+'v236.html',{waitUntil:'domcontentloaded'});
  await p.click('#welcome106-yes');if(!i)await p.click('#online');
  await p.fill('#nick',['水哥','水勇','水毛','阿杰','小鹿','老陈','阿珍','小林','小满','大熊'][i]);await p.click(direct?(i?'#joinRoom':'#createRoom'):'#relay');
  for(let k=0;k<4;k++){
   try{await p.waitForSelector('#waiting',{timeout:26000});break}
   catch(e){if(k===3||direct)throw e;await p.click('#relay')}
  }
  if(!i){
   await p.click('#invite');invite=await p.evaluate(()=>navigator.clipboard.readText());
   assert(invite.startsWith(base+'v236.html?v=236#'+(direct?'room=':'join=')));
  }
  console.log('joined',i);
 }
 const host=pages[0];
 await host.waitForFunction(n=>document.querySelector('#seats').textContent.includes(n+'/10'),pages.length);
 await host.click('#begin');
 await Promise.all(pages.map(p=>p.waitForSelector('#partyFrame')));
 const frames=pages.map(p=>p.frameLocator('#partyFrame'));
 await host.waitForTimeout(2300);
 const at=(i,s)=>frames[i].locator(s);
 const shot=(i,n)=>pages[i].screenshot({path:dir+mode+'-'+n+'.png',scale:'css'});
 const every=fn=>Promise.all(pages.map((p,i)=>fn(i)));
 host.on('dialog',d=>d.accept());
 const fits=async i=>{
  const b=await at(i,'.actionDock').boundingBox(),c=await at(i,'#chatToggle128').boundingBox();
  if(!b||b.y+b.height>844||!c||c.y>230)throw Error(JSON.stringify({i,b,c}))
 };
 // A known two-deck deal in the test browser only. Send the same deal through the room.
 await host.evaluate(()=>{
  const orig=window.playMove;
  window.playMove=a=>{
   if(a.group==='hub'){
    const m=JSON.parse(a.value);
    if(m.t==='new'&&m.x.id==='twentyone'){
     const r=m.x,p=r.p;
     const cards=[[5,4],[13,12],[8,9],[7,5],[35,6],[2,28],[10,19],[12,24],[29,16]];
     p.house=[22,4];p.deck=Array.from({length:104},(_,i)=>i%52);
     p.active=[];p.hands={0:[]};r.turn=1;delete r.done;delete p.houseTurn;
     cards.forEach((h,k)=>{p.hands[k+1]=h;if(k!==1)p.active.push(k+1)});
     for(const c of [...cards.flat(),...p.house,21,1]){const k=p.deck.indexOf(c);if(k<0)throw Error('deal');p.deck.splice(k,1)}
     p.deck.push(1,21);a={...a,value:JSON.stringify(m)}
    }
   }
   return orig(a)
  }
 });
 const act=(i,v)=>at(i,'[data-v="'+v+'"]:enabled').first().click();
 for(const id of offline?['sangong']:['twentyone','maida','yuxiexie','sangong','holdem']){
  console.log('START',id);
  await at(0,'[data-do=cat][data-v="5"]').click();
  await at(0,'[data-do=pick][data-v="'+id+'"]').click();
  if(id==='twentyone'){
   const type=at(0,'[data-rule99=house]');
   assert.equal(await type.inputValue(),'0');
   assert(await at(0,'[data-rule99=stand]').isHidden());
   await type.selectOption('1');assert(await at(0,'[data-rule99=stand]').isVisible());
   await type.selectOption('0');await shot(0,'rules')
  }
  await at(0,'[data-do=start]').click();
  await every(i=>at(i,'.plBar [data-player="0"]:is(.isBank,.txDealer)').waitFor());
  if(id==='twentyone'){
   await every(i=>at(i,'.bjTable:not(.txBusy)').waitFor());
   await every(async i=>{
    assert.equal(await at(i,'.bjHouse .sgUp').count(),1);
    assert.equal(await at(i,'.bjHouse .sgCard:not(.sgUp) .lmBack').count(),1);
    assert.equal(await at(i,'.bjMine').count(),i?1:0)
   });
   await shot(0,'hidden');
   for(const j of [1,3,4,5,6,7,8,9])await act(j,j===1?'double':'stand');
   await at(0,'[data-v=hit]:enabled').waitFor();await shot(0,'dealer');
   assert.equal(await at(0,'[data-v=double]').count(),0);
   await act(0,'hit');await at(0,'.bjHouse .sgCard:nth-child(3).sgUp').waitFor();
   await act(0,'stand')
  }else if(id==='holdem'){
   for(let k=0;k<9;k++){
    const turn=at(0,'.txTurn');await turn.waitFor();
    const who=Number(await turn.getAttribute('data-player'));
    await act(who,'fold');await at(0,'.txTurn[data-player="'+who+'"]').waitFor({state:'detached'})
   }
  }else{
   await every(i=>i?(id==='sangong'?at(i,'.sgReady').click():id==='maida'?at(i,'.mdBet').first().click():at(i,'.fishChoice105').first().click()):null);
   if(id==='sangong')await at(0,'.sgReady:enabled').click();
   else {await act(0,'shake');await act(0,'open')}
  }
  await every(i=>at(i,'.chairBar:visible').waitFor());
  await host.waitForTimeout(500);await every(fits);
  if(!offline){await shot(0,id+'-bill');await shot(1,id+'-guest')}
  if(id==='twentyone'){
   const summary=await at(0,'.bjBill strong').innerText();console.log(summary);
   assert.match(summary,/共喝 6 口/);
   await at(0,'[data-board101]').click();assert.match(await at(0,'#board101').innerText(),/全桌累计 9 口/);await shot(0,'score');await at(0,'[data-close101]').click()
  }
  if(offline){
   const pass=async(i,to)=>{
    await at(i,'[data-do=chairChange]').click();
    await at(i,'.chairPicker [value="'+to+'"]').click();
    await at(0,'.chairNow[data-player="'+to+'"]').waitFor()
   };
   await pass(0,1);await pass(1,2);
   await pages[2].close();
   await at(0,'[data-do=chairRecover]').waitFor({timeout:30000});await shot(0,'recovery');await at(0,'[data-do=chairRecover]').click();
   await at(0,'[data-do=chairChange]').click();
   assert.equal(await at(0,'.chairPicker [value]').count(),1);
   await at(0,'.chairPicker button:not([value])').click();
   await at(0,'[data-do=again]').click();
   await at(1,'.sgReady').waitFor();
   assert.equal(await at(1,'.txSeats button').count(),2);
   console.log('PASS offline transfer, host recovery, reconnect with two active seats');
   break
  }
  const next=1;
  await at(0,'[data-do=chairChange]').click();
  const list=await at(0,'.chairPicker [value]').evaluateAll(els=>els.map(e=>e.value));
  assert.deepEqual(list,['1','2','3','4','5','6','7','8','9']);await shot(0,id+'-picker');
  await at(0,'.chairPicker [value="1"]').click();
  await every(async i=>{
   await at(i,'.chairNow[data-player="1"]').waitFor();
   assert.equal(await at(i,'[data-do=again]').count(),i===next?1:0);
   if(i!==next)assert.match(await at(i,'.chairWait').innerText(),/等待庄家 水勇 开启下一局/);
   await fits(i)
  });
  await shot(0,id+'-old');await shot(1,id+'-new');
  await at(next,'[data-do=again]').click();
  await every(i=>at(i,'.actionDock').waitFor({state:'detached'}));
  await every(i=>at(i,'.plBar [data-player="1"]:is(.isBank,.txDealer)').waitFor());
  await host.waitForTimeout(1300);await shot(1,id+'-next');
  console.log('PASS',id);
  await at(0,'.sub [data-do=home]').click()
 }
 assert.deepEqual(errs,[]);
 }catch(e){for(let i=0;i<Math.min(2,pages.length);i++)await pages[i].screenshot({path:dir+'err'+i+'.png',scale:'css'});throw e}
 finally{await b.close()}
})()
