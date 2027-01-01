// Real table iframe, simulated room moves and deterministic deals.
const {webkit,devices}=require('@playwright/test'),assert=require('node:assert/strict');
const base=process.argv[2]||'http://127.0.0.1:4283/';
(async()=>{
 const browser=await webkit.launch();
 try{
 const page=await browser.newPage({...devices['iPhone 13'],viewport:{width:390,height:844}});
 page.setDefaultTimeout(12000);
 page.on('pageerror',e=>console.log('error',e.message));
 await page.goto(base+'v235.html?v=235',{waitUntil:'domcontentloaded'});
 await page.click('#welcome106-yes');
 const shot=n=>page.screenshot({path:'test-results/235/'+(base.startsWith('https')?'online':'local')+'-'+n+'.png',scale:base.startsWith('https')&&page.viewportSize().width===390?'device':'css'});
 for(const mode of ['four','ten','two','six','desktop']){
  const n=({two:2,four:4,six:6})[mode]||10,me=mode==='four'?1:0;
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
   el.id='partyFrame';el.src='./v235.html?v=235#table';
   window.playMove=a=>{if(JSON.parse(a.value).t!=='key')el.contentWindow.applyMove({...a,seat:me})};
   await new Promise(r=>{el.onload=r;document.body.append(el)});
  },{n,me});
  const f=page.frames().find(f=>f.url().endsWith('#table')),uid='test'+mode;
  const play=(seat,t,x)=>f.evaluate(({seat,t,x,uid})=>window.applyMove({group:'hub',seat,idx:0,value:JSON.stringify({t,x,r:uid})}),{seat,t,x,uid});
  const r=await f.evaluate(({uid,n,me,mode})=>{
   const seats=Array.from({length:n},(_,i)=>i);
   const r={uid,id:'twentyone',seats,dealer:0,turn:me,score:seats.map(()=>0)};
   const pack=Array.from({length:104},(_,i)=>i%52);
   const hands=[[13,43],[26,12],[1,14],[22,7],[35,18],[6,5],[3,12],[29,21],[40,9],[32,33]].slice(0,n);
   if(mode==='four'||mode==='two')hands[me]=[9,7];
   const start=[...hands.flat(),11,4],draw=mode==='four'||mode==='two'?[36,2,15,27,28]:[39,2,15,27,28];
   for(const c of [...start,...draw]){const i=pack.indexOf(c);if(i<0)throw Error('bad deck');pack.splice(i,1)}
   const api=makePoker97({me,range:n=>Array.from({length:n},(_,i)=>i),shuffle:()=>[...start,...pack,...draw.reverse()]});
   api.start(r);window.testR=r;window.testAPI=api;return r
  },{uid,n,me,mode});
  assert.equal(r.p.deck.length,102-2*n);
  const loc=s=>f.locator(s);
  const fits=async s=>{
   const b=await loc(s).boundingBox();console.log(mode,s,b.y+b.height);
   assert(b.y+b.height<=page.viewportSize().height+.1&&b.x>=0&&b.x+b.width<=page.viewportSize().width+.1)
  };
  const slow=mode==='four'&&!base.startsWith('https');
  if(slow)await f.evaluate(()=>{
   const decode=Image.prototype.decode;
   const hold=new Promise(ok=>window.releaseFaces=ok);
   Image.prototype.decode=async function(){if(this.src.includes('/cards/'))await hold;return decode.call(this)}
  });
  await play(0,'new',r);
  if(mode==='four'){
   assert.equal(await loc('.bjKeys button:enabled').count(),0);
   assert.doesNotMatch(await loc('.bjMine strong').innerText(),/18/);
  }
  await loc('.bjKeys button:enabled').first().waitFor();
  assert.equal(await loc('.txSeats button').count(),n);
  assert.equal(await loc('.bjHouse .sgUp').count(),1);
  await fits('.bjKeys');
  if(mode==='four'&&!base.startsWith('https')){
   assert(await loc('.sgUp .sgFront').evaluateAll(els=>els.every(el=>el.textContent||el.querySelector('canvas'))));
   assert.equal(await loc('.bjTable canvas').count(),0);await shot('slow');await f.evaluate(()=>releaseFaces())
  }
  await f.waitForFunction(()=>document.querySelectorAll('.bjTable canvas').length===3,null,{timeout:35000});
  await shot(mode);
  const mine=async op=>{
   await loc('[data-v='+op+']:enabled').click();
   await f.evaluate(({me,op})=>testAPI.step(testR,me,{op,rev:testR.p.rev}),{me,op})
  };
  if(mode==='four'||mode==='two'){
   await mine('hit');await loc('.bjBust').waitFor();
   assert.equal(await loc('.bjMine .sgUp').count(),3);
   assert.equal(await loc('.bjBill:visible').count(),0);await shot(mode==='four'?'bust':'last-bust')
  }else{
   assert.match(await loc('.bjMine strong').innerText(),/6 \/ 16/);
   if(mode==='six'){
    await mine('hit');await loc('[data-v=stand]:enabled').waitFor();
    assert(await loc('[data-v=double]').isDisabled());await mine('stand')
   }else await mine('double')
  }
  while(true){
   const move=await f.evaluate(()=>{
    if(testR.done)return null;
    const i=testR.turn,op=i===2?'hit':'stand',rev=testR.p.rev;
    if(!testAPI.step(testR,i,{op,rev}))throw Error('bad action');
    return {i,op,rev}
   });
   if(!move)break;
   await play(move.i,'poker',move)
  }
  await loc('.bjHouse .sgCard:nth-child(2).sgUp').waitFor();
  assert.equal(await loc('.bjBill:visible').count(),0);
  await loc('.bjBill:visible').waitFor();await page.waitForTimeout(440);
  assert.equal(await loc('.bjRows>div').count(),n);
  assert.equal(await loc('.bjHouse .sgUp').count(),3);
  await f.waitForFunction(()=>[...document.querySelectorAll('.sgUp')].every(el=>el.querySelector('canvas')),null,{timeout:35000});
  await fits('.actionDock');await shot(mode+'-bill');
  assert.doesNotMatch(await loc('#hub').innerText(),/免杯/);
  console.log(await loc('.txTitle').innerText());
  if(mode==='ten'||mode==='desktop'){
   await loc('.txSeats [data-player="9"]').click();assert.equal(await loc('.fishMenu [data-item]').count(),8);
   await shot(mode+'-gift');await loc('.fishMenu [data-item="6"]').click();
   await loc('.roomGift225[data-phase=hit]').waitFor();
  }
  if(mode==='ten'){
   await page.waitForTimeout(1500);
   await loc('[data-board101]').click();await shot('score');assert.match(await loc('#board101').innerText(),/全桌累计 8 口/);
   await f.evaluate(()=>document.querySelector('#board101').close());
   await loc('[data-do=fishRules]').click();
   await shot('rules');await loc('[data-rule99=mode]').selectOption('1');
   await shot('basic');
   assert.equal(await f.evaluate(()=>{const r={id:'twentyone',turn:0,seats:[0,1]};testAPI.start(r);return r.p.opts.mode}),1);
   await loc('[data-tour=twentyone]').click();
   await loc('[data-change=next]').click();await loc('[data-change=next]').click();
   await page.waitForTimeout(650);await shot('guide')
  }
 }
 }finally{await browser.close()}
})().catch(e=>{console.error(e);process.exitCode=1});
