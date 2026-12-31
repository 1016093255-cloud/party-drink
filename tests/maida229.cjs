// Run with node tests/maida229.cjs [base URL]. Fixed rolls for WebKit visual and gift checks. Parent transport simulated.
const {webkit,chromium,devices}=require('@playwright/test');
const assert=require('node:assert/strict'),fs=require('node:fs');
const base=process.argv[2]||'http://127.0.0.1:4283/';
const dir='test-results/'+(base.startsWith('https')?'online':'local')+(process.argv.includes('--desktop')?'-229-desktop':'-229-mobile');
(async()=>{
 fs.mkdirSync('test-results',{recursive:true});
 const desktop=process.argv.includes('--desktop');
 const browser=desktop?await chromium.launch({executablePath:chromium.executablePath()}):await webkit.launch();
 try{
  const page=await browser.newPage({...desktop?{viewport:{width:1280,height:800},deviceScaleFactor:2}:{...devices['iPhone 13'],viewport:{width:390,height:844}}});
  page.on('pageerror',e=>console.log('error',e.message));
  page.setDefaultTimeout(12000);
  await page.route('**/fixture229.html',r=>r.fulfill({contentType:'text/html',body:'<meta name="viewport" content="width=device-width,initial-scale=1"><body></body>'}));
  await page.goto(base+'fixture229.html');
  await page.unrouteAll();await page.evaluate(async()=>{
   window.partyConfig={names:['水哥','水勇','水毛'],me:1,seed:12};
   window.canStartHub=window.partyPresent=()=>true;
   window.tableReady=()=>{};
   const el=document.createElement('iframe');
   el.style='position:fixed;inset:0;border:0;width:100%;height:100%';
   el.src='./v229.html?v=229#table';
   window.playMove=a=>{if(JSON.parse(a.value).t!=='key')el.contentWindow.applyMove({...a,seat:0})};
   await new Promise(r=>{el.onload=r;document.body.append(el)});
  });
  const f=page.frames()[1];

  let uid;
  const play=(seat,t,x)=>f.evaluate(({seat,t,x,uid})=>window.applyMove({group:'hub',seat,idx:0,value:JSON.stringify({t,x,r:uid})}),{seat,t,x,uid});
  const shot=n=>page.screenshot({path:dir+'-'+n+'.png',scale:'css'});
  for(const triple of [false,true]){
   uid=triple?'triple':'normal';
   await play(0,'new',{id:'maida',uid,dealer:0,seats:[0,1,2],turn:0,score:[0,0,0],p:{bank:0,rev:0,bets:{},dice:[],opened:false,shaken:false}});
   await f.waitForFunction(()=>[...document.querySelectorAll('.ds227 img')].every(i=>i.naturalWidth));
   assert.equal(await f.locator('.mdBet').count(),9);
   if(!triple){
    await shot('start');
    await f.click('[data-player="0"]');await shot('gifts');
    await f.click('.fishMenu .close');
   }
   await play(1,'poker',{op:'bet',k:{choice:'big',mult:5}});
   assert.equal(await f.locator('.mdBet').count(),9);
   await play(1,'poker',{op:'bet',k:triple?{choice:'triple',tier:'three'}:{choice:'big',tier:'cup'}});
   await play(2,'poker',{op:'bet',k:{choice:'small',tier:'half'}});
   await play(0,'poker',{op:'shake'});
   await f.waitForSelector('[data-phase=ready]');
   await play(0,'poker',{op:'open',dice:triple?[4,4,4]:[2,4,6]});
   if(!triple){
    for(let t of [252,638]){
     await f.evaluate(t=>document.querySelector('.ds227').getAnimations({subtree:true}).forEach(a=>{a.pause();a.currentTime=t}),t);
     await page.waitForTimeout(t===252?100:750);
     assert.equal(await f.locator('.dsWords:visible,.mdBill:visible,.actionDock:visible,.mdHit,.dsWave').count(),0);
     await shot(t===252?'lift':'before')
    }
    await f.evaluate(()=>document.querySelector('.ds227').getAnimations({subtree:true}).forEach(a=>a.play()));
   }
   await f.waitForSelector('.mdBill:visible');
   await page.waitForTimeout(410);
   await shot(uid);
   assert.equal(await f.locator('.dsWords').innerText(),triple?'12点 · 围骰':'12点 · 大');
   assert.equal(await f.locator('.dsWave').count(),Number(triple));
   assert.equal(await f.locator('.mdHit').count(),3);
   const bill=await f.locator('.mdBill').innerText();
   assert.ok(bill.includes(triple?'庄家喝 三杯':'庄家喝 一杯')&&bill.includes('自己喝 半杯'));
   assert.ok(!/NaN|倍/.test(bill));
   console.log(uid,bill)
  }
 }finally{await browser.close()}
})()
