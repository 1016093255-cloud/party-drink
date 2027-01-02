// node tests/room243.cjs <base URL> <2|4|6|10> --direct
const {webkit,devices}=require('@playwright/test'),assert=require('node:assert/strict');
const n=Number(process.argv[3]);
const direct=process.argv.includes('--direct');
const base=process.argv[2]||'http://127.0.0.1:4283/',dir='test-results/243/relay/',mode=base.startsWith('https')?'online':'local';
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
  await p.route('**/v243.html*',async route=>{
   if(route.request().frame().parentFrame())await new Promise(ok=>setTimeout(ok,i*500));
   await route.continue()
  });
  await p.goto(i?invite:base+'v243.html',{waitUntil:'domcontentloaded'});
  await p.click('#welcome106-yes');if(!i)await p.click('#online');
  await p.fill('#nick',['水哥','水勇','水毛','阿杰','小鹿','老陈','阿珍','小林','小满','大熊'][i]);await p.click(direct?(i?'#joinRoom':'#createRoom'):'#relay');
  for(let k=0;k<4;k++){
   try{await p.waitForSelector('#waiting',{timeout:26000});break}
   catch(e){if(k===3||direct){console.log(await p.locator("#waiting").isVisible(),(await p.locator("body").innerText()).slice(-300));throw e;}await p.click('#relay')}
  }
  if(!i){
   await p.click('#invite');invite=await p.evaluate(()=>navigator.clipboard.readText());
   assert(invite.startsWith(base+'v243.html?v=243#'+(direct?'room=':'join=')));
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
 await at(0,'[data-do=pick][data-v=wheel]').first().click();
 if(n>5){
  await host.waitForTimeout(200);await shot(0,'limit');
  assert((await at(0,'body').innerText()).includes('最多 5 人'));assert.equal(await at(0,'.wPanel').count(),0);console.log('PASS limit');return
 }
 await every(i=>at(i,'.wLoaded').waitFor());
 await every(async i=>{const seats=at(i,'.wNames button');assert.equal(await seats.count(),n);
 assert(await seats.evaluateAll(es=>es.every(e=>e.offsetTop===es[0].offsetTop)));
 const box=await at(i,'.wLegal').boundingBox();assert(box.y+box.height<=844);
 });
 await shot(0,'start');
 await at(0,'[data-player="1"]').click();assert.equal(await at(0,'.fishMenu [data-item]').count(),8);await shot(0,'gift');
 await at(0,'.fishMenu [data-item]').first().click();await host.waitForTimeout(650);
 assert.equal(await at(0,'.wMoving').count(),0);
 const button=(i,key)=>at(i,'[data-w="'+key+'"]');
 await button(0,'edit').click();const edits=at(0,'.w243Dialog input');
 for(let j=0;j<8;j++)await edits.nth(j).fill('喝 '+(j+1)+' 口');
 await at(0,'[data-act=save]').click();
 await button(0,'next').click();
 await every(i=>at(i,'.txDealer[data-player="1"]').waitFor());
 await button(1,'spin').click();await every(i=>at(i,'.wWon').waitFor());
 const result=await at(0,'.wResult strong').innerText();
 await every(async i=>assert.equal(await at(i,'.wResult strong').innerText(),result));
 await shot(1,'result');await button(1,'confirm').click();
 await every(i=>at(i,'.wResult').filter({hasText:'已记账'}).waitFor());
 await every(async i=>{await at(i,'[data-board101]').first().click();assert((await at(i,'#board101').innerText()).includes('全桌累计 '+result.match(/[0-9]+/)[0]+' 口'))});
 console.log('PASS',n,result);assert.deepEqual(errs,[]);
 }catch(e){for(let i=0;i<Math.min(2,pages.length);i++)await pages[i].screenshot({path:dir+'err'+n+'-'+i+'.png',scale:'css'});throw e}
 finally{await b.close()}
})()
