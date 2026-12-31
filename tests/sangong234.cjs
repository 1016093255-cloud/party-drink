// Real table iframe, simulated room moves and deterministic deals.
const {webkit,devices}=require('@playwright/test'),assert=require('node:assert/strict');
const base=process.argv[2]||'http://127.0.0.1:4283/';
(async()=>{
 const browser=await webkit.launch();
 try{
 const page=await browser.newPage({...devices['iPhone 13'],viewport:{width:390,height:844}});
 page.setDefaultTimeout(12000);
 page.on('pageerror',e=>console.log('error',e.message));
 await page.goto(base+'v234.html?v=234',{waitUntil:'domcontentloaded'});
 await page.click('#welcome106-yes');
 const shot=n=>page.screenshot({path:'test-results/234/'+(base.startsWith('https')?'online':'local')+'-'+n+'.png',scale:base.startsWith('https')&&page.viewportSize().width===390?'device':'css'});
 for(const mode of ['four','ten','bank','two','six','desktop']){
  const n=({two:2,four:4,six:6})[mode]||10,me=['bank','desktop'].includes(mode)?0:1;
  if(mode==='desktop')await page.setViewportSize({width:1280,height:850});
  await page.evaluate(async({n,me})=>{
   const names=['水哥','水勇','水毛','阿杰','小鹿','老陈','阿珍','小林','小满','大熊'].slice(0,n);
   window.partyConfig={names,me,seed:12};
   window.canStartHub=window.partyPresent=()=>true;
   window.tableReady=()=>{};
   document.querySelector('#partyFrame')?.remove();
   document.getElementById('partyBar').hidden=false;
   document.getElementById('partyInfo').textContent='模拟房 · '+names[me]+' · '+n+' 人';
   document.body.style.overflow='hidden';
   const el=document.createElement('iframe');
   el.id='partyFrame';el.src='./v234.html?v=234#table';
   window.playMove=a=>{if(JSON.parse(a.value).t!=='key')el.contentWindow.applyMove({...a,seat:me})};
   await new Promise(r=>{el.onload=r;document.body.append(el)});
  },{n,me});
  const f=page.frames().find(f=>f.url().endsWith('#table')),uid='test'+mode;
  const play=(seat,t,x)=>f.evaluate(({seat,t,x,uid})=>window.applyMove({group:'hub',seat,idx:0,value:JSON.stringify({t,x,r:uid})}),{seat,t,x,uid});
  const r=await f.evaluate(({uid,n})=>{
   const seats=Array.from({length:n},(_,i)=>i);
   const deck=[0,1,3,10,24,38,8,9,22,12,25,51,35,48,13];
   const api=makeBank105({me:0,range:n=>Array.from({length:n},(_,i)=>i),shuffle:a=>[...deck,...a.filter(c=>!deck.includes(c))]});
   const r={uid,id:'sangong',seats,dealer:0,score:seats.map(()=>0)};api.start(r);return r
  },{uid,n});
  assert.equal(new Set(Object.values(r.p.hands).flat()).size,n*3);
  await play(0,'new',r);
  const loc=s=>f.locator(s),card=k=>loc('.sgMine button').nth(k);
  const fits=async s=>{
   const b=await loc(s).boundingBox();console.log(mode,s,b.y+b.height);
   assert(b.y+b.height<=page.viewportSize().height+.1&&b.x>=0&&b.x+b.width<=page.viewportSize().width+.1)
  };
  await fits('.sgReady');
  await page.waitForTimeout(440);
  assert.equal(await loc('.sgUp').count(),0);
  if(me){
   await card(0).click();await f.waitForSelector('.sgMine button[aria-label="♠J"]');
   assert.equal(await loc('.sgHint').innerText(),'已看 1/3');
   if(n===4)await shot('four');
   if(n>2)await play(2,'poker',{op:'pick'});
   const b=await card(1).boundingBox();
   for(const dy of [13,53]){
    await page.mouse.move(b.x+20,b.y+75);await page.mouse.down();
    await page.mouse.move(b.x+20,b.y+75-dy,{steps:6});await page.mouse.up();await page.waitForTimeout(500);
    if(dy>20)await f.waitForFunction(()=>document.querySelector('.sgHint').innerText.includes('2/3'));
    assert.equal(await loc('.sgHint').innerText(),dy===13?'已看 1/3':'已看 2/3')
   }
   if(mode==='ten'){await f.waitForSelector('.sgMine .sgUp canvas');await shot('ten')}
   if(n!==4){
    await loc('.sgAll').click();await loc('.sgHint .sgGrade').waitFor();
    assert.match(await loc('.sgHint').innerText(),/混三公/)
   }
   await loc('.sgReady').click();
   await loc('.sgLocked').waitFor()
  }else{
   await loc('.sgAll').click();await loc('.sgHint .sgGrade').waitFor();
   assert.match(await loc('.sgHint').innerText(),/7 点/)
  }
  for(let j=1;j<n;j++)if(j!==me&&!(me&&j===2))await play(j,'poker',{op:'pick'});
  if(mode==='ten')await f.evaluate(()=>{
   const animate=Element.prototype.animate;
   Element.prototype.animate=function(...args){
    const a=animate.apply(this,args);
    if(this.matches('.sgHouse .sgCard:nth-child(3),.sgMine .sgCard:nth-child(3)')&&!this.classList.contains('sgUp')){
     a.pause();a.currentTime=37;(window.paused??=[]).push(a)
    }
    return a
   }
  });
  if(me)await play(0,'poker',{op:'reveal'});else await loc('.sgReady').click();
  if(mode==='ten'){
   await f.waitForFunction(()=>window.paused?.length===2);await f.waitForFunction(()=>document.querySelectorAll('.sgTable .sgUp[aria-label]').length===4);
   assert.equal(await loc('.sgWords,.sgGrade,.actionDock:visible,.sgBill:visible').count(),0);
   assert.equal(await loc('.sgUp').count(),4);
   await shot('flip');await f.evaluate(()=>paused.forEach(a=>a.play()))
  }
  await loc('.sgBill:visible').waitFor();await page.waitForTimeout(470);
  assert.equal(await loc('.sgRows>div').count(),n-1);
  await f.waitForFunction(n=>document.querySelectorAll('.sgMini canvas').length===(n-1)*3,n,{timeout:35000});
  console.log(await loc('.sgWords').innerText());
  await shot(mode+'-bill');await fits('.actionDock');
  if(me)assert.match(await loc('.sgWords').innerText(),/混三公.*庄家喝 3 口/);
  if(mode==='ten'||mode==='desktop'){
   await loc('.txSeats [data-player="9"]').click();assert.equal(await loc('.fishMenu [data-item]').count(),8);
   await shot(mode+'-gift');await loc('.fishMenu [data-item="6"]').click();
   await loc('.roomGift225[data-phase=hit]').waitFor();
   await loc('[data-board101]').click();
   assert.deepEqual(await loc('#board101 article strong').allInnerTexts(),['12 口','1 口','1 口','1 口',...Array(6).fill('0 口')]);
   await loc('[data-close101]').click()
  }
  if(mode==='bank'){
   await loc('[data-do=fishRules]').click();
   assert.equal(await loc('#sgMode').inputValue(),'classic');
   await shot('rules');await loc('#sgMode').selectOption('basic');
   await loc('[data-tour=sangong]').click();
   await loc('[data-change=next]').click();await loc('[data-change=next]').click();
   await page.waitForTimeout(650);await shot('guide')
  }
 }
 }finally{await browser.close()}
})().catch(e=>{console.error(e);process.exitCode=1});
