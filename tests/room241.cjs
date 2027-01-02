// node tests/room241.cjs <base URL> <2|4|6|10> --direct
const {webkit,devices}=require('@playwright/test'),assert=require('node:assert/strict');
const n=Number(process.argv[3]);
const direct=process.argv.includes('--direct');
const base=process.argv[2]||'http://127.0.0.1:4283/',dir='test-results/241/relay/',mode=base.startsWith('https')?'online':'local';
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
  await p.route('**/v241.html*',async route=>{
   if(route.request().frame().parentFrame())await new Promise(ok=>setTimeout(ok,i*500));
   await route.continue()
  });
  await p.goto(i?invite:base+'v241.html',{waitUntil:'domcontentloaded'});
  await p.click('#welcome106-yes');if(!i)await p.click('#online');
  await p.fill('#nick',['水哥','水勇','水毛','阿杰','小鹿','老陈','阿珍','小林','小满','大熊'][i]);await p.click(direct?(i?'#joinRoom':'#createRoom'):'#relay');
  for(let k=0;k<4;k++){
   try{await p.waitForSelector('#waiting',{timeout:26000});break}
   catch(e){if(k===3||direct){console.log(await p.locator("#waiting").isVisible(),(await p.locator("body").innerText()).slice(-300));throw e;}await p.click('#relay')}
  }
  if(!i){
   await p.click('#invite');invite=await p.evaluate(()=>navigator.clipboard.readText());
   assert(invite.startsWith(base+'v241.html?v=241#'+(direct?'room=':'join=')));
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
 await host.evaluate(()=>{
  const orig=window.playMove;
  window.playMove=a=>{if(a.group==='hub'){const m=JSON.parse(a.value);if(m.t==='new')window.testNew=m.x}return orig(a)}
 });
 await at(0,'[data-do=cat][data-v="2"]').click();
 await at(0,'[data-do=pick][data-v=memory]').click();
 await at(0,'.mmRules select').nth(1).selectOption('1');
 for(let j=0;j<6&&await at(0,'[data-do=start]').isVisible();j++){await at(0,'[data-do=start]').click();await host.waitForTimeout(1500)}
 await every(i=>at(i,'.mmReveal').waitFor());
 const r=await host.evaluate(()=>window.testNew);
 const vm=require('vm'),ctx={window:{},Image:class{},document:{addEventListener(){}}};
 vm.runInNewContext(require('fs').readFileSync('memory241.js','utf8').replace('window.Memory241={','window.Memory241={decks,'),ctx);
 const api=ctx.window.Memory241;api.init(r);
 const deck=api.decks.get(r).cards;
 const tap=async k=>{
  await at(r.turn,'.mmCell').nth(k).click();
  assert(api.step(r,r.turn,{rev:r.rev,k},null,null));
  if(!r.pending)return every(i=>at(i,'.mmUp').first().waitFor());
  const kind=r.pending;
  if(kind!=='pair')await every(i=>at(i,'.mmStatus.'+kind).waitFor());
  assert(api.step(r,r.turn,{rev:r.rev,close:true},(a,i)=>a[(a.indexOf(i)+1)%n],(c,a,fn)=>a.filter(i=>fn(i)===Math.min(...a.map(fn)))));
  await every(i=>at(i,'.mmStatus.'+kind).waitFor({state:'hidden'}));
  // Relay recovery can replay a pair and its close in one batch. Verify exact settled slots.
  await every(i=>require('@playwright/test').expect.poll(()=>at(i,'.mmCell').evaluateAll(es=>es.flatMap((e,j)=>e.classList.contains('mmPair')&&e.querySelector('.mmMark').textContent==='✓'?[j]:[])).catch(()=>null),{timeout:20000}).toEqual([...r.used].sort((a,b)=>a-b)))
 };
 await at(0,'[data-player="1"]').click();await at(0,'.fishMenu [data-item]').first().click();
 assert.equal(await at(0,'.mmUp').count(),0);
 for(let j=0;j<3;j++){
  const k=deck.indexOf(12);await tap((k+1)%25);await tap(k);assert.notEqual(deck.indexOf(12),k)
 }
 for(let j=0;j<12;j++){await tap(deck.indexOf(j));await tap(deck.lastIndexOf(j))}
 await every(i=>at(i,'.mmBill').waitFor());
 await every(fits);
 await host.waitForTimeout(600);await shot(0,'end');
 const result=await at(0,'.mmBill').innerText();
 await every(async i=>assert.equal(await at(i,'.mmBill').innerText(),result));
 await at(0,'[data-board101]').click();await host.waitForTimeout(350);
 assert((await at(0,'#board101').innerText()).includes('全桌累计 '+(n+2)+' 口'));
 await at(0,'[data-close101]').first().click();
 await at(0,'[data-do=again]').click();await every(i=>at(i,'.mmReveal:not(.txDone)').waitFor());
 console.log('PASS',n,result);
 assert.deepEqual(errs,[]);
 }catch(e){for(let i=0;i<pages.length;i++)await pages[i].screenshot({path:dir+'err'+n+'-'+i+'.png',scale:'css'});throw e}
 finally{await b.close()}
})()
