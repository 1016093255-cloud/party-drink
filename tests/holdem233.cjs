// Real table iframe, simulated room moves and deterministic rolls.
const {webkit,devices}=require('@playwright/test'),assert=require('node:assert/strict');
const base=process.argv[2]||'http://127.0.0.1:4283/';
(async()=>{
 const browser=await webkit.launch();
 try{
 const page=await browser.newPage({...devices['iPhone 13'],viewport:{width:390,height:844}});
 page.setDefaultTimeout(12000);
 page.on('pageerror',e=>console.log('error',e.message));
 await page.goto(base+'v233.html?v=233',{waitUntil:'domcontentloaded'});
 await page.click('#welcome106-yes');
 const shot=n=>page.screenshot({path:'test-results/233/'+(base.startsWith('https')?'online':'local')+'-'+n+'.png',scale:base.startsWith('https')&&page.viewportSize().width===390?'device':'css'});
 for(const mode of ['six','flop','ten','desktop']){
  const n=mode==='six'?6:10,me=mode==='flop'?1:0;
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
   el.id='partyFrame';el.src='./v233.html?v=233#table';
   window.playMove=a=>{if(JSON.parse(a.value).t!=='key')el.contentWindow.applyMove({...a,seat:me})};
   await new Promise(r=>{el.onload=r;document.body.append(el)});
  },{n,me});
  const f=page.frames().find(f=>f.url().endsWith('#table')),uid='test'+mode;
  const play=(seat,t,x)=>f.evaluate(({seat,t,x,uid})=>window.applyMove({group:'hub',seat,idx:0,value:JSON.stringify({t,x,r:uid})}),{seat,t,x,uid});
  const round=await f.evaluate(({n,uid})=>{
   const range=k=>Array.from({length:k},(_,i)=>i);

   const others=[0,14,27,43,18,32,1,28,10,41,8,30,39,5,15,46,33,48];
   const order=[25,11,...others.slice(0,2*n-2),49,7,16,3,50,36,51,24];
   const api=window.txTest=makeHoldem110({me:0,range,shuffle:a=>order.concat(a.filter(c=>!order.includes(c)))});
   const r=window.txRound={id:'holdem',uid,dealer:0,seats:range(n),score:range(n).map(()=>0)};
   api.start(r);return r
  },{n,uid});
  await play(0,'new',round);
  const ready=()=>f.waitForSelector('.txTable:not(.txBusy)');
  const fits=async s=>{
   const b=await f.locator(s).boundingBox();
   console.log(mode,s,Math.round(b.y+b.height));
   assert(b.y+b.height<=page.viewportSize().height&&b.x>=0&&b.x+b.width<=page.viewportSize().width+.1)
  };
  await ready();
  assert.equal(await f.locator('.txSeats button').count(),n);
  await fits('.txActions');
  const move=async op=>{
   const a=await f.evaluate(op=>{
    const r=txRound,seat=r.turn,x={rev:r.p.rev,op};
    if(!txTest.step(r,seat,x))throw Error('illegal '+op+' '+seat);
    return {seat,x,street:r.p.street,done:r.done}
   },op);
   if(a.seat===me){
    await ready();
    await f.click('.txActions [data-v="'+op+'"]')
   }else await play(a.seat,'poker',a.x);
   assert.equal(await f.locator('.txTable').getAttribute('data-rev'),String(a.x.rev+1));
   return a
  };
  if(n===6){
   for(let j=0;j<3;j++)await move('call');
   await ready();await shot('six');continue
  }
  if(mode==='flop')await f.evaluate(()=>{
   const animate=Element.prototype.animate;
   Element.prototype.animate=function(...args){
    const a=animate.apply(this,args);
    if(this.matches('.txBoard .txCard:nth-child(3)')&&!this.classList.contains('txUp')){
     a.pause();a.currentTime=42;window.lastFlip=a
    }
    return a
   }
  });
  await move('raise4');await move('fold');await move('fold');
  for(let j=0;j<7;j++)await move('call');
  await f.waitForSelector('.txBoard .txUp');
  assert.equal(await f.locator('.txActions :enabled').count(),0);
  if(mode==='flop'){
   await f.waitForFunction(()=>window.lastFlip&&document.querySelectorAll('.txBoard .txUp').length===2);
   await page.waitForTimeout(220);
   assert.equal(await f.locator('.txActions :enabled').count(),0);
   await shot('flip');
   await f.evaluate(()=>lastFlip.play());
   await ready();assert.equal(await f.locator('.txActions :enabled').count(),5);continue
  }
  await ready();
  for(let j=0;j<16;j++)await move('call');
  await ready();
  for(let j=0;j<7;j++)await move('call');
  await ready();
  assert.equal(await f.locator('.txActions :enabled').count(),5);
  assert.equal(await f.locator('.txBoard .txUp').count(),5);
  if(mode==='ten')await shot('river');
  await move('all');
  for(let j=0;j<7;j++)await move(j===4?'fold':'call');
  await ready();await f.waitForSelector('.txBill:visible');
  await fits('.actionDock');
  assert.equal(await f.locator('.txBest').count(),5);
  assert.equal(await f.locator('.txRows>div').count(),10);
  console.log(await f.locator('.txTitle').innerText());
  await shot(mode);
  if(mode==='desktop'){
   await f.click('.txSeats [data-player="9"]');
   assert.equal(await f.locator('.fishMenu [data-item]').count(),8);
   await shot('gifts');
   await f.click('.fishMenu [data-item="6"]');
   await f.waitForSelector('.roomGift225[data-phase=hit]');
   await f.evaluate(()=>{parent.partyPresent=i=>i!==8;refreshAway()});
   await fits('.actionDock');
   assert.equal(await f.locator('.txAway').count(),1);
   await f.click('[data-do=fishRules]');await f.waitForSelector('#holdemBase')
  }
 }
 }finally{await browser.close()}
})().catch(e=>{console.error(e);process.exitCode=1});
