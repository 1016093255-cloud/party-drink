// node tests/room239.cjs <base URL> <2|4|6|10> --direct
const {webkit,devices}=require('@playwright/test'),assert=require('node:assert/strict');
const n=Number(process.argv[3]);
const direct=process.argv.includes('--direct');
const base=process.argv[2]||'http://127.0.0.1:4283/',dir='test-results/239.1/relay/',mode=base.startsWith('https')?'online':'local';
(async()=>{
 require('node:fs').mkdirSync(dir,{recursive:true});
 const b=await webkit.launch({executablePath:process.env.CHROME_BIN||webkit.executablePath()});
 const pages=[],errs=[];
 try{
 let invite;
 for(let i=0;i<n;i++){
  const p=await b.newPage({...{...devices['iPhone 13'],viewport:{width:390,height:844}}});
  p.setDefaultTimeout(15000);
  pages.push(p);
  p.on('pageerror',e=>{errs.push(e.message);console.log(e.message)});
  p.on('response',r=>{if(r.status()>=400)console.log('HTTP',r.status(),r.url().split('#')[0])});
  await p.addInitScript(()=>Object.defineProperty(navigator,'clipboard',{value:{writeText:async s=>window.invite=s,readText:async()=>window.invite}}));
  await p.route('**/v239.1.html*',async route=>{
   if(route.request().frame().parentFrame())await new Promise(ok=>setTimeout(ok,i*500));
   await route.continue()
  });
  await p.goto(i?invite:base+'v239.1.html',{waitUntil:'domcontentloaded'});
  await p.click('#welcome106-yes');if(!i)await p.click('#online');
  await p.fill('#nick',['水哥','水勇','水毛','阿杰','小鹿','老陈','阿珍','小林','小满','大熊'][i]);await p.click(direct?(i?'#joinRoom':'#createRoom'):'#relay');
  for(let k=0;k<4;k++){
   try{await p.waitForSelector('#waiting',{timeout:26000});break}
   catch(e){if(k===3||direct){console.log(await p.locator("#waiting").isVisible(),(await p.locator("body").innerText()).slice(-300));throw e;}await p.click('#relay')}
  }
  if(!i){
   await p.click('#invite');invite=await p.evaluate(()=>navigator.clipboard.readText());
   assert(invite.startsWith(base+'v239.1.html?v=239.1#'+(direct?'room=':'join=')));
  }
  console.log('joined',i);
 }
 const host=pages[0];
 await host.waitForFunction(n=>document.querySelector('#seats').textContent.includes(n+'/10'),pages.length);
 await host.click('#begin');
 await Promise.all(pages.map(p=>p.waitForSelector('#partyFrame')));
 const frames=pages.map(p=>p.frameLocator('#partyFrame'));
 await host.waitForTimeout(3200+500*n);console.log(await host.locator('#partyInfo').textContent());
 const at=(i,s)=>frames[i].locator(s);
 const shot=(i,label)=>pages[i].screenshot({path:dir+mode+n+'-'+label+'.png',scale:'css'});
 const every=fn=>Promise.all(pages.map((p,i)=>fn(i)));
 host.on('dialog',d=>d.accept());
 const fits=async i=>{
  const b=await at(i,'.actionDock').boundingBox(),c=await at(i,'#chatToggle128').boundingBox();
  if(!b||b.y+b.height>844||!c||c.y>230)throw Error(JSON.stringify({i,b,c}))
 };
 await host.evaluate(n=>{
  const orig=window.playMove;
  window.playMove=a=>{
   if(a.group==='hub'){
    const m=JSON.parse(a.value);
    if(m.t==='new'&&m.x.id==='balloon'){
     m.x.turn=0;
     // Fixture only. End a three-stroke turn on stroke 1, 2 or 3.
     const target=n===10?11:n===6?12:10;
     m.x.uid=Math.ceil((target-7)*4294967296/(n===10?18:n===4?30:42)).toString(16).padStart(8,'0')+m.x.uid.slice(8);
     a={...a,value:JSON.stringify(m)}
    }
   }
   return orig(a)
  }
 },n);
 await at(0,'[data-do=cat][data-v="2"]').click();
 await at(0,'[data-do=pick][data-v=balloon]').click();
 await at(0,'#bpPay').waitFor();
 assert.equal(await at(0,'#bpRange').inputValue(),'8');
 const range=n===10?'0':n===4?'4':'8';
 await at(0,'#bpRange').selectOption(range);
 await shot(0,'rules');
 if(n===4){
  await at(0,'[data-tour=balloon]').click();await at(0,'[data-change=next]').click();await at(0,'[data-change=next]').click();
  await host.waitForTimeout(330);await shot(0,'preview');await at(0,'[data-change=next]').click()
 }
 if(n===2||n===6){await at(0,'#bpRisk').selectOption('2');await at(0,'#bpPay').selectOption('1')}
 for(let j=0;j<7&&await at(0,'[data-do=start]').isVisible();j++){await at(0,'[data-do=start]').click();await host.waitForTimeout(1400)}
 const ready='.bpTable:not(.bpLoading)';
 await every(i=>at(i,ready).waitFor());
 await host.waitForTimeout(320);await shot(0,'start');
 const key=(i,k)=>at(i,'.bpKeys button:nth-child('+k+'):enabled');
 if(n===10){
  await at(0,'[data-player="1"]').click();
  const items=at(0,'.fishMenu [data-item]');
  await items.first().waitFor();assert.equal(await items.count(),8);await shot(0,'gift');
  await items.first().click();
  await at(1,'.roomGift225[data-phase=hit]').first().waitFor({state:'attached'});
  assert.match(await at(0,'.bpBadge').innerText(),/已充 0 下/)
 }
 await every(i=>at(i,'.bpTable').evaluate(t=>{
  window.rig=t.querySelector('.bp-body');
  window.values=[];new MutationObserver(()=>values.push(t.querySelector('.bpBadge').textContent)).observe(t.querySelector('.bpBadge'),{childList:true})
 }));
 const steps=n===10?Array(9).fill(1):[3,3,3];
 for(let j=0;j<steps.length;j++){
  await key(j%n,steps[j]).click({timeout:12000})
 }
 const cur=steps.length%n;
 await key(cur,3).waitFor();await pages[cur].waitForTimeout(320);
 await shot(cur,'danger');
 if(n===2||n===6)await every(async i=>assert.equal(await at(i,'.bpHot').count(),0));
 await key(cur,3).click();
 await at(0,'.bpPop').waitFor();assert.equal(await at(0,'.bpBill').count(),0);await shot(0,'pop');
 await every(i=>at(i,'.bpBill').waitFor());await host.waitForTimeout(330);await shot(0,'done');await shot(1,'guest');
 await every(fits);
 const cost=(n===2||n===6)?1:2,end=n===10?11:n===6?12:10;
 await every(async i=>{
  const a=await at(i,'.bpTable').evaluate(t=>[rig===t.querySelector('.bp-body'),values]);
  assert(a[0]);assert.deepEqual([...new Set(a[1].map(s=>Number(s.match(/\d+/)[0])))],Array.from({length:end},(_,k)=>k+1));
  assert.match(await at(i,'.bpBill').innerText(),new RegExp('喝 '+cost+' 口.*','s'));
  assert.match(await at(i,'.bpBill').innerText(),/其余玩家免喝/)
 });
 if(n===10){await host.setViewportSize({width:1280,height:860});await host.waitForTimeout(220);await shot(0,'desktop')}
 await at(0,'[data-board101]').click();await host.waitForTimeout(280);await shot(0,'board');
 assert.match(await at(0,'#board101').innerText(),new RegExp('全桌累计 '+cost+' 口'));
 await at(0,'#board101 button').first().click();
 await at(0,'[data-do=again]').click();
 await every(i=>at(i,'.bpTable:not(.txDone):not(.bpLoading)').waitFor());
 await every(async i=>assert((await at(i,'#hub>h2+p').innerText()).includes('7～'+(24+3*Number(range)))));
 console.log('PASS',n);
 assert.deepEqual(errs,[]);
 }catch(e){for(let i=0;i<Math.min(2,pages.length);i++)await pages[i].screenshot({path:dir+'err'+n+'-'+i+'.png',scale:'css'});throw e}
 finally{await b.close()}
})()
