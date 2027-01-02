// node tests/room242.cjs <base URL> <2|4|6|10> --direct
const {webkit,devices}=require('@playwright/test'),assert=require('node:assert/strict');
const n=Number(process.argv[3]);
const direct=process.argv.includes('--direct');
const base=process.argv[2]||'http://127.0.0.1:4283/',dir='test-results/242/relay/',mode=base.startsWith('https')?'online':'local';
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
  await p.route('**/v242.html*',async route=>{
   if(route.request().frame().parentFrame())await new Promise(ok=>setTimeout(ok,i*500));
   await route.continue()
  });
  await p.goto(i?invite:base+'v242.html',{waitUntil:'domcontentloaded'});
  await p.click('#welcome106-yes');if(!i)await p.click('#online');
  await p.fill('#nick',['水哥','水勇','水毛','阿杰','小鹿','老陈','阿珍','小林','小满','大熊'][i]);await p.click(direct?(i?'#joinRoom':'#createRoom'):'#relay');
  for(let k=0;k<4;k++){
   try{await p.waitForSelector('#waiting',{timeout:26000});break}
   catch(e){if(k===3||direct){console.log(await p.locator("#waiting").isVisible(),(await p.locator("body").innerText()).slice(-300));throw e;}await p.click('#relay')}
  }
  if(!i){
   await p.click('#invite');invite=await p.evaluate(()=>navigator.clipboard.readText());
   assert(invite.startsWith(base+'v242.html?v=242#'+(direct?'room=':'join=')));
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
 await at(0,'[data-do=pick][data-v=bombpass]').click();
 await at(0,'.fuse242Rules select').first().selectOption(n===4?'2':n===6?'0':'1');
 await at(0,'[data-do=start]').click();
 await every(i=>at(i,'.fuse242Ready').waitFor({timeout:30000}));console.log('start',n);
 const holder=()=>at(0,'.fuse242Hot').evaluate(el=>Number(el.dataset.player));
 await shot(await holder(),'start');
 for(let j=0;j<4;j++){
  let h=await holder();
  await every(i=>at(i,'.fuse242Hot[data-player="'+h+'"]').waitFor());
  if(j&&n>=3){
   await at(h,'.fuse242Prev').evaluate(b=>b.click());
   await at(h,'.fuse242Hint').filter({hasText:'不能秒回传'}).waitFor({timeout:2000});
   assert.equal(await at(h,'.fishMenu').count(),0)
  }
  if(j===0)await at(h,'[data-player="'+((h+n-1)%n)+'"]').click();
  else await at(h,'.fuse242Buttons button').nth(j%2).click();
  await every(i=>at(i,'.fuse242Badge').filter({hasText:'已传 '+(j+1)+' 次'}).waitFor());
  assert.notEqual(await holder(),h)
 }
 await every(i=>at(i,'.fuse242Bill').waitFor({timeout:98000}));
 const result=await at(0,'.fuse242Bill').innerText();
 await every(async i=>{await fits(i);assert.equal(await at(i,'.fuse242Bill').innerText(),result)});
 await shot(0,'end');await at(0,'[data-board101]').click();
 assert((await at(0,'#board101').innerText()).includes('全桌累计 1 口'));
 await at(0,'[data-close101]').first().click();
 await at(0,'[data-do=again]').click();await every(i=>at(i,'.fuse242Ready:not(.txDone)').waitFor());
 console.log('PASS',n,result);assert.deepEqual(errs,[]);
 }catch(e){for(let i=0;i<Math.min(2,pages.length);i++)await pages[i].screenshot({path:dir+'err'+n+'-'+i+'.png',scale:'css'});throw e}
 finally{await b.close()}
})()
