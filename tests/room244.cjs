// node tests/room244.cjs <base URL> <2|3|4|6|10> --direct
const {webkit,devices}=require('@playwright/test'),assert=require('node:assert/strict');
const n=Number(process.argv[3]);
const direct=process.argv.includes('--direct');
const base=process.argv[2]||'http://127.0.0.1:4283/',dir='test-results/244/relay/',mode=base.startsWith('https')?'online':'local';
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
  await p.route('**/v244.html*',async route=>{
   if(route.request().frame().parentFrame())await new Promise(ok=>setTimeout(ok,i*500));
   await route.continue()
  });
  await p.goto(i?invite:base+'v244.html',{waitUntil:'domcontentloaded'});
  await p.click('#welcome106-yes');if(!i)await p.click('#online');
  await p.fill('#nick',['水哥','水勇','水毛','阿杰','小鹿','老陈','阿珍','小林','小满','大熊'][i]);await p.click(direct?(i?'#joinRoom':'#createRoom'):'#relay');
  for(let k=0;k<4;k++){
   try{await p.waitForSelector('#waiting',{timeout:26000});break}
   catch(e){if(k===3||direct){console.log(await p.locator("#waiting").isVisible(),(await p.locator("body").innerText()).slice(-300));throw e;}await p.click('#relay')}
  }
  if(!i){
   await p.click('#invite');invite=await p.evaluate(()=>navigator.clipboard.readText());
   assert(invite.startsWith(base+'v244.html?v=244#'+(direct?'room=':'join=')));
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
 host.on('dialog',d=>d.accept());await shot(0,'home');
 await at(0,'[data-do=cat][data-v="5"]').click();
 await host.waitForTimeout(1200);await shot(0,'poker');await at(0,'[data-v=niuniu]').click();
 const action=(i,k)=>at(i,'[data-bf='+k+']').click();
 await every(i=>at(i,'.bfTable').waitFor());
 await action(0,'rules');await shot(0,'rules');await at(0,'.bfSave').click();
 await action(0,'preview');await shot(0,'preview');await at(0,'.bfModal header button').click();
 if(n===3){
const action=(i,k)=>at(i,'[data-bf='+k+']').click();
await every(i=>at(i,'.bfTable').waitFor());
await action(0,'chair');await at(0,'.chairPicker [value="1"]').click();await at(1,'[data-bf=deal]').waitFor();
await pages[1].close();await at(2,'[data-bf=deal]').waitFor({timeout:50000});
await action(2,'deal');await at(0,'[data-bf=open]:enabled').waitFor();await shot(2,'recover');
await action(2,'open');await at(2,'[data-bf=force]').waitFor({timeout:22000});await action(2,'force');
await at(0,'.bfEnd').waitFor();console.log('PASS disconnect and timeout');
await host.setViewportSize({width:1280,height:936});await host.waitForTimeout(450);await shot(0,'desk');
await at(0,'[data-do=home]').click();await at(0,'[data-v="2"][data-do=cat]').click();await at(0,'[data-v="memory"]').click();await at(0,'[data-do=start]').click();await at(0,'.mmTable').waitFor();await shot(0,'memory');console.log('PASS memory');
return}
 // Feed only the shuffle deterministic cards for the tie and split screenshots.
 await at(0,'.bfTable').evaluate(()=>{
 const first=[25,13,34,19,15,12,0,8,6,2];
 const target=[...first,...Array.from({length:52},(_,i)=>i).filter(i=>!first.includes(i))];
 const a=Array.from({length:52},(_,i)=>i),seq=[];
 for(let i=51;i;i--){const j=a.indexOf(target[i]);seq.push(Math.floor((j+.25)/(i+1)*4294967296));[a[i],a[j]]=[a[j],a[i]]}
 const orig=crypto.getRandomValues.bind(crypto);
 crypto.getRandomValues=b=>{if(seq.length&&b instanceof Uint32Array&&b.length===1){b[0]=seq.shift();return b}return orig(b)}
 });
 await action(0,'deal');await every(i=>at(i,'[data-bf=open]:enabled').waitFor());await host.waitForTimeout(350);await shot(1,'start');
 assert.equal(await at(0,'[data-bf=chair]').count(),0);
 await at(1,'.bfMine .bfCard').first().click();await at(1,'.bfMine .up').first().waitFor();await host.waitForTimeout(280);await shot(1,'first');
 assert.equal(await at(0,'.bfOpp canvas').count(),0);
 await action(1,'open');await at(1,'.bfMine .up').nth(1).waitFor();await host.waitForTimeout(135);await shot(1,'middle');await at(1,'.bfMine.split').waitFor();await host.waitForTimeout(650);await shot(1,'split');
 console.log('split',await at(1,'.bfSelf').innerText());
 await at(1,'[data-player="0"]').click();await shot(1,'gift');assert.equal(await at(1,'.fishMenu [data-item]').count(),8);await at(1,'.fishMenu .close').click();
 for(let i=2;i<n;i++)await action(i,'open');
 await action(0,'open');await every(i=>at(i,'.bfEnd').waitFor());await host.waitForTimeout(550);await shot(0,'end');await shot(1,'tie');
 const txt=await at(0,'.bfBill').innerText();console.log(txt.slice(0,140));
 await every(async i=>{
 assert.equal(await at(i,'.bfBill').innerText(),txt);
 const bottom=await at(i,'.bfLegal').boundingBox();assert(bottom.y+bottom.height<=845);assert(!txt.includes('免杯'))
 });
 await at(0,'.bfBill button').click();await shot(0,'board');await at(0,'#board101').evaluate(d=>d.close());
 await action(0,'chair');await shot(0,'chair');await at(0,'.chairPicker [value="1"]').click();await at(1,'[data-bf=deal]').waitFor();await action(1,'deal');await every(i=>at(i,'[data-bf=open]:enabled').waitFor());await shot(1,'new');
 await every(i=>action(i,'open'));await at(1,'.bfEnd').waitFor();
 await action(1,'rules');await at(1,'[name=all]').selectOption('1');await at(1,'[name=plus]').selectOption('1');await at(1,'.bfSave').click();
 await at(1,'.bfSub').filter({hasText:'全员通比'}).waitFor();await action(1,'deal');await every(i=>at(i,'[data-bf=open]:enabled').waitFor());await every(i=>action(i,'open'));await every(i=>at(i,'.bfEnd').waitFor());await shot(1,'all');assert((await at(1,'.bfBill').innerText()).includes('全员通比'));
 console.log('PASS',n);assert.deepEqual(errs,[]); }catch(e){for(let i=0;i<Math.min(2,pages.length);i++)await pages[i].screenshot({path:dir+'err'+n+'-'+i+'.png',scale:'css'});throw e}
 finally{await b.close()}
})()
