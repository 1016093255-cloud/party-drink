// Run with node tests/impact227.cjs [base URL]. Fixed double for WebKit visual and gift checks. Parent transport simulated.
const {webkit,devices}=require('@playwright/test');
const assert=require('node:assert/strict'),fs=require('node:fs');
const base=process.argv[2]||'http://127.0.0.1:4283/';
const dir='test-results/'+(base.startsWith('https')?'online':'local')+'-227-webkit';
(async()=>{
 fs.mkdirSync('test-results',{recursive:true});
 const browser=await webkit.launch();
 try{
  const page=await browser.newPage({...devices['iPhone 13'],viewport:{width:390,height:844}});
  page.on('pageerror',e=>console.log('error',e.message));
  page.setDefaultTimeout(12000);
  await page.route('**/fixture227.html',r=>r.fulfill({contentType:'text/html',body:'<meta name="viewport" content="width=device-width,initial-scale=1"><body></body>'}));
  await page.goto(base+'fixture227.html');
  await page.evaluate(async()=>{
   window.partyConfig={names:['水哥','水勇','水毛'],me:1,seed:12};
   window.canStartHub=window.partyPresent=()=>true;
   window.tableReady=()=>{};
   const el=document.createElement('iframe');
   el.style='position:fixed;inset:0;border:0;width:100%;height:100%';
   el.src='./v227.html?v=227#table';
   window.playMove=a=>{if(JSON.parse(a.value).t!=='key')el.contentWindow.applyMove({...a,seat:0})};
   await new Promise(r=>{el.onload=r;document.body.append(el)});
  });
  const f=page.frames()[1];

  const play=async(t,x)=>f.evaluate(({t,x})=>window.applyMove({group:'hub',seat:0,idx:0,value:JSON.stringify({t,x,r:'example'})}),{t,x});
  await play('new',{id:'yuxiexie',uid:'example',dealer:0,seats:[0,1,2],turn:0,score:[0,0,0],p:{bank:0,rev:0,picks:{1:1,2:2},dice:[1,2,1],opened:false,shaken:false}});
  await play('poker',{op:'shake'});
  await f.waitForSelector('[data-phase=ready]');
  await play('poker',{op:'open'});
  await f.evaluate(()=>document.querySelector('.ds227').getAnimations({subtree:true}).forEach(a=>{a.pause();a.currentTime=231}));
  await page.screenshot({path:dir+'-lift.png',scale:'css'});
  await f.evaluate(()=>document.querySelector('.ds227').getAnimations({subtree:true}).forEach(a=>a.play()));
  await page.waitForTimeout(550);
  assert.equal(await f.locator('.dsDie.hit').count(),2);
  assert.equal(await f.locator('.dsWords').innerText(),'双鱼 · 2 口');
  await page.screenshot({path:dir+'-double.png',scale:'css'});
  if(process.argv.includes('--quick'))return;
  const bill=await f.locator('.fishBill').innerText();
  for(const j of [0,1,5,2,6,7,8,4]){
   await play('lmGift',{to:1,j});
   await f.waitForSelector('.roomGift225[data-phase=hit]');
   await f.waitForSelector('.roomGift225',{state:'detached'});
   assert.equal(await f.locator('.fishBill').innerText(),bill);
  }
  console.log('8 gifts isolated, double hit OK');
 }finally{await browser.close()}
})()
