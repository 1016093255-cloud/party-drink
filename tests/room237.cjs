// node tests/room237.cjs <base URL> <2|4|6|10> --direct
const {chromium,devices}=require('@playwright/test'),assert=require('node:assert/strict');
const n=Number(process.argv[3]);
const direct=process.argv.includes('--direct');
const base=process.argv[2]||'http://127.0.0.1:4283/',dir='test-results/237/relay/',mode=base.startsWith('https')?'online':'local';
(async()=>{
 require('node:fs').mkdirSync(dir,{recursive:true});
 const b=await chromium.launch({executablePath:process.env.CHROME_BIN||chromium.executablePath()});
 const pages=[],errs=[];
 try{
 let invite;
 for(let i=0;i<n;i++){
  const p=await b.newPage({...{...devices['iPhone 13'],viewport:{width:390,height:844}},permissions:['clipboard-read','clipboard-write']});
  p.setDefaultTimeout(15000);
  pages.push(p);
  p.on('pageerror',e=>{errs.push(e.message);console.log(e.message)});
  p.on('response',r=>{if(r.status()>=400)console.log('HTTP',r.status(),r.url().split('#')[0])});
  await p.goto(i?invite:base+'v237.html',{waitUntil:'domcontentloaded'});
  await p.click('#welcome106-yes');if(!i)await p.click('#online');
  await p.fill('#nick',['水哥','水勇','水毛','阿杰','小鹿','老陈','阿珍','小林','小满','大熊'][i]);await p.click(direct?(i?'#joinRoom':'#createRoom'):'#relay');
  for(let k=0;k<4;k++){
   try{await p.waitForSelector('#waiting',{timeout:26000});break}
   catch(e){if(k===3||direct)throw e;await p.click('#relay')}
  }
  if(!i){
   await p.click('#invite');invite=await p.evaluate(()=>navigator.clipboard.readText());
   assert(invite.startsWith(base+'v237.html?v=237#'+(direct?'room=':'join=')));
  }
  console.log('joined',i);
 }
 const host=pages[0];
 await host.waitForFunction(n=>document.querySelector('#seats').textContent.includes(n+'/10'),pages.length);
 await host.click('#begin');
 await Promise.all(pages.map(p=>p.waitForSelector('#partyFrame')));
 const frames=pages.map(p=>p.frameLocator('#partyFrame'));
 await host.waitForFunction(n=>document.querySelector('#partyInfo').textContent.endsWith('已操作 '+n)||document.querySelector('#partyInfo').textContent.includes('已同步'),n,{timeout:50000});await host.waitForTimeout(1600);
 const at=(i,s)=>frames[i].locator(s);
 const shot=(i,label)=>pages[i].screenshot({path:dir+mode+n+'-'+label+'.png',scale:'css'});
 const every=fn=>Promise.all(pages.map((p,i)=>fn(i)));
 host.on('dialog',d=>d.accept());
 const fits=async i=>{
  const b=await at(i,'.actionDock').boundingBox(),c=await at(i,'#chatToggle128').boundingBox();
  if(!b||b.y+b.height>844||!c||c.y>230)throw Error(JSON.stringify({i,b,c}))
 };
 const play=(i,v)=>at(i,'[data-v="'+v+'"]:enabled').first().click();
 await host.evaluate(n=>{
  const orig=window.playMove;
  window.playMove=a=>{
   if(a.group==='hub'){
    const m=JSON.parse(a.value);
    if(m.t==='new'&&m.x.id==='golden'&&!m.x.chairTicket){
     const r=m.x,p=r.p;
     const hands=[n===4?[0,6,9]:n===6?[10,11,12]:[12,25,38],[24,37,2],[5,15,33],[1,16,32],[3,20,39],[8,22,41],[13,30,45],[17,31,46],[18,28,49],[19,27,47]].slice(0,n);
     if(new Set(hands.flat()).size!==3*n)throw Error('duplicate card');
     for(const i of r.seats)p.hands[i]=hands[i];
     p.deck=Array.from({length:52},(_,i)=>i).filter(c=>!hands.flat().includes(c));r.turn=1;
     a={...a,value:JSON.stringify(m)}
    }
   }
   return orig(a)
  }
 },n);
 await at(0,'[data-do=cat][data-v="5"]').click();
 await at(0,'[data-do=pick][data-v=golden]').click();
 await at(0,'[data-do=start]').waitFor();
 if(n===10){
  await shot(0,'rules');await at(0,'[data-tour=golden]').click();
  await at(0,'[data-change=next]').click();await at(0,'[data-change=next]').click();
  await host.waitForTimeout(550);await shot(0,'guide');await at(0,'[data-change=done], [data-change=close]').first().click({timeout:1500}).catch(()=>host.keyboard.press('Escape'))
 }
 if(n===2){await at(0,'[data-rule99=mode]').selectOption('1');await shot(0,'basic')}
 if(n===4&&!base.startsWith('https'))await pages[1].frames().find(f=>f.url().endsWith('#table')).evaluate(()=>{
  const original=Image.prototype.decode,gate=new Promise(ok=>window.allowArt=ok);
  Image.prototype.decode=async function(){if(this.src.includes('/cards/'))await gate;return original.call(this)}
 });
 await at(0,'[data-do=start]').click();
 await every(i=>at(i,'.gfTable').waitFor());
 assert.equal(await at(1,'.gfGroup .sgUp').count(),0);
 assert.equal(await at(1,'.gfBadge').count(),0);
 assert.equal(await at(1,'.gfKeys [data-v=call]').innerText(),'跟 1 分');
 if(n===4){
  await pages[1].frames().find(f=>f.url().endsWith('#table')).evaluate(()=>{
   const orig=Element.prototype.animate;
   Element.prototype.animate=function(...args){
    const a=orig.apply(this,args);
    if(this.matches('.sgCard:nth-child(3)')&&!window.paused){window.paused=a;a.pause()}
    return a
   }
  })
 }
 await play(1,'look');
 if(n===4){
  await at(1,'.gfMine .sgUp:nth-child(2)').waitFor();
  await pages[1].waitForTimeout(250);
  assert.equal(await at(1,'.gfBadge').count(),0);await shot(1,'flip');
  await pages[1].frames().find(f=>f.url().endsWith('#table')).evaluate(()=>paused.play())
 }
 await at(1,'.gfBadge').waitFor();assert.equal(await at(1,'.gfBadge').innerText(),'对子');
 assert.equal(await at(0,'.gfBadge').count(),0);
 if(n===4&&!base.startsWith('https')){
  assert.equal(await at(1,'.gfMine canvas').count(),0);
  assert(await at(1,'.gfMine .sgFront').evaluateAll(els=>els.length===3&&els.every(el=>el.textContent)));
  await shot(1,'slow');await pages[1].frames().find(f=>f.url().endsWith('#table')).evaluate(()=>allowArt())
 }
 await at(1,'.gfMine canvas').nth(2).waitFor({timeout:35000});
 const price=n===2?'跟 1 分':'跟 2 分';
 assert.equal(await at(1,'.gfKeys [data-v=call]').innerText(),price);
 await shot(1,'start');
 await play(1,'look');assert.equal(await at(1,'.gfKeys [data-v=call]').innerText(),price);
 await play(1,'look');await at(1,'.gfBadge').waitFor();
 if(n===2){
  assert(await at(1,'[data-v=all]').isDisabled());
  for(let k=0;k<6;k++)await play(1-k%2,'call')
 }else{
  await at(1,'[data-player="2"]').click();assert.equal(await at(1,'.fishMenu [data-item]').count(),8);
  await shot(1,'gift');await at(1,'.fishMenu [data-item]').first().click();
  await at(0,'.roomGift225[data-phase=hit]').waitFor();await host.waitForTimeout(1700);
  await play(1,'duel');await shot(1,'picker');
  assert.equal(await at(1,'.gfPicker [value]').count(),n-1);
  await at(1,'.gfPicker [value="2"]').click();await shot(1,'confirm');
  await at(1,'.gfPicker button:not([value])').click();
  assert.match(await at(1,'.gfPool').innerText(),new RegExp('底池 '+n+' 分'));
  await play(1,'duel');await at(1,'.gfPicker [value="2"]').click();await at(1,'.gfPicker [value=yes]').click();
  await at(0,'.gfDuel').waitFor();assert.equal(await at(0,'.gfDuel .sgUp').count(),0);
  await shot(1,'duel');await play(3,'raise');
  for(const j of [...Array.from({length:n-4},(_,k)=>4+k),0,1,3])await play(j,'all')
 }
 await every(i=>at(i,'.gfBill:visible').waitFor());
 await every(fits);
 const mult=n===2?1:n===4?2:n===6?3:4;
 const sum=(n-1)*mult;
 await every(async i=>{
  assert.equal(await at(i,'.gfRows>div').count(),n);
  assert.equal(await at(i,'.gfRows .sgUp').count(),3*n);
  assert.doesNotMatch(await at(i,'#hub').innerText(),/免杯/);
  assert.match(await at(i,'.gfBill strong').innerText(),new RegExp('共 '+sum+' 口'));
 });
 await host.waitForTimeout(450);
 await shot(1,'bill');await shot(0,'winner');
 await at(0,'[data-board101]').click();
 assert.match(await at(0,'#board101').innerText(),new RegExp('全桌累计 '+sum+' 口'));
 await shot(0,'score');await at(0,'[data-close101]').click();
 await at(0,'[data-do=chairChange]').click();await at(0,'.chairPicker [value="1"]').click();
 await every(i=>at(i,'.chairNow[data-player="1"]').waitFor());
 await every(fits);
 await shot(0,'old');await shot(1,'new');
 assert.equal(await at(0,'[data-do=again]').count(),0);
 if(n===10){await host.setViewportSize({width:1280,height:860});await shot(0,'desktop')}
 await at(1,'[data-do=again]').click();
 await every(i=>at(i,'.gfTable:not(.txDone) [data-player="1"].txDealer').waitFor());
 console.log('PASS',n,sum);
 assert.deepEqual(errs,[]);
 }catch(e){for(let i=0;i<Math.min(2,pages.length);i++)await pages[i].screenshot({path:dir+'err'+i+'.png',scale:'css'});throw e}
 finally{await b.close()}
})()
