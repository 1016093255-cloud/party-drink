// Run with node tests/impact228.cjs [base URL]. Fixed double for WebKit visual and gift checks. Parent transport simulated.
const {webkit,chromium,devices}=require('@playwright/test');
const assert=require('node:assert/strict'),fs=require('node:fs');
const base=process.argv[2]||'http://127.0.0.1:4283/';
const dir='test-results/'+(base.startsWith('https')?'online':'local')+(process.argv.includes('--desktop')?'-228-desktop':'-228-mobile');
(async()=>{
 fs.mkdirSync('test-results',{recursive:true});
 const desktop=process.argv.includes('--desktop');
 const browser=desktop?await chromium.launch({executablePath:chromium.executablePath()}):await webkit.launch();
 try{
  const page=await browser.newPage({...desktop?{viewport:{width:1280,height:800},deviceScaleFactor:2}:{...devices['iPhone 13'],viewport:{width:390,height:844}}});
  page.on('pageerror',e=>console.log('error',e.message));
  page.setDefaultTimeout(12000);
  await page.route('**/fixture228.html',r=>r.fulfill({contentType:'text/html',body:'<meta name="viewport" content="width=device-width,initial-scale=1"><body></body>'}));
  await page.goto(base+'fixture228.html');
  await page.evaluate(async()=>{
   window.partyConfig={names:['水哥','水勇','水毛'],me:1,seed:12};
   window.canStartHub=window.partyPresent=()=>true;
   window.tableReady=()=>{};
   const el=document.createElement('iframe');
   el.style='position:fixed;inset:0;border:0;width:100%;height:100%';
   el.src='./v228.html?v=228#table';
   window.playMove=a=>{if(JSON.parse(a.value).t!=='key')el.contentWindow.applyMove({...a,seat:0})};
   await new Promise(r=>{el.onload=r;document.body.append(el)});
  });
  const f=page.frames()[1];

  const play=async(t,x)=>f.evaluate(({t,x})=>window.applyMove({group:'hub',seat:0,idx:0,value:JSON.stringify({t,x,r:'example'})}),{t,x});
  await play('new',{id:'yuxiexie',uid:'example',dealer:0,seats:[0,1,2],turn:0,score:[0,0,0],p:{bank:0,rev:0,picks:{1:4,2:2},dice:[0,4,2],opened:false,shaken:false}});
  await play('poker',{op:'shake'});
  await f.waitForSelector('[data-phase=ready]');
  await play('poker',{op:'open'});

  await f.waitForSelector('.dsCube[data-ready]');
  const dice=f.locator('.dsCube');
  assert.deepEqual(await dice.evaluateAll(a=>a.map(x=>x.getAttribute('aria-label'))),['鸡','铜钱','蟹']);
  assert.ok(await dice.evaluateAll(a=>a.every(x=>new Set(JSON.parse(x.dataset.sources)).size===6)));
  assert.equal(await f.locator('.dsDie.hit canvas').getAttribute('aria-label'),'铜钱');
  for(const t of [0,150,245,320,410,620,1020]){
   await f.evaluate(t=>document.querySelector('.ds227').getAnimations({subtree:true}).forEach(a=>{a.pause();a.currentTime=t}),t);
   await page.waitForTimeout(60);
   await f.locator('.ds227').screenshot({path:dir+'-'+t+'.png'});
  }
  await page.screenshot({path:dir+'.png',scale:'css'});
  console.log(dir,await f.locator('.lmVersionStamp').innerText());
 }finally{await browser.close()}
})()
