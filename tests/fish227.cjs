// Run with node tests/room227.cjs [base URL]. Creates a temporary 3-player relay room.
const {chromium,devices}=require('@playwright/test'),assert=require('node:assert/strict');
const direct=process.argv.includes('--direct');
const base=process.argv[2]||'http://127.0.0.1:4283/',dir='test-results/227/',mode=base.startsWith('https')?'online':'local';
(async()=>{
 require('node:fs').mkdirSync(dir,{recursive:true});
 const b=await chromium.launch({executablePath:process.env.CHROME_BIN||chromium.executablePath()});
 const pages=[],errs=[];
 try{
 let invite;
 for(let i=0;i<3;i++){
  const p=await b.newPage({...i==2?{viewport:{width:1280,height:800}}:{...devices['iPhone 13'],viewport:{width:390,height:844}},permissions:['clipboard-read','clipboard-write']});
  p.setDefaultTimeout(15000);pages.push(p);
  p.on('pageerror',e=>{errs.push(e.message);console.log(e.message)});
  p.on('response',r=>{if(r.status()>=400)console.log('HTTP',r.status(),r.url().split('#')[0])});
  await p.addInitScript(()=>{
   const decode=Image.prototype.decode;
   window.decoded=new Set();
   Image.prototype.decode=async function(){
    await decode.call(this);
    if(/\/(stage225\/assets|shared\/dice\/assets|fishdice)\//.test(this.src))decoded.add(this.src);
   };
  });
  await p.goto(i?invite:base+'v227.html',{waitUntil:'domcontentloaded'});
  await p.click('#welcome106-yes');if(!i)await p.click('#online');
  await p.fill('#nick',['水哥','水勇','水毛'][i]);await p.click(direct?(i?'#joinRoom':'#createRoom'):'#relay');
  await p.waitForSelector('#waiting',{timeout:27000});
  if(!i){
   await p.click('#invite');invite=await p.evaluate(()=>navigator.clipboard.readText());
   assert(invite.startsWith(base+'v227.html?v=227#'+(direct?'room=':'join=')));
  }
  console.log('joined',i);
 }
 const host=pages[0];
 await host.waitForFunction(()=>document.querySelector('#seats').textContent.includes('3/10'));
 await host.click('#begin');
 await Promise.all(pages.map(p=>p.waitForSelector('#partyFrame')));
 const frames=pages.map(p=>p.frameLocator('#partyFrame'));
 await host.waitForTimeout(2300);
 await frames[0].locator('[data-do=cat][data-v="5"]').click();
 await host.waitForTimeout(1500);
 await frames[0].locator('[data-v="yuxiexie"]').first().click();
 await frames[0].locator("[data-do=start]").waitFor();await host.waitForTimeout(1600); await frames[0].locator('[data-do=start]').click();
 const at=(i,s)=>frames[i].locator(s);
 const shot=(i,n)=>pages[i].screenshot({path:dir+mode+'-'+n+'.png',scale:'css'});
 for(let i=0;i<3;i++)await at(i,'.fish227').waitFor();
 await host.waitForTimeout(600);
 for(let i=0;i<3;i++){
   assert.equal(pages[i].frames()[1].url(),base+'v227.html?v=227#table');
   assert.equal(await at(i,'.lmVersionStamp').innerText(),'v227');
   assert.equal(await pages[i].frames()[1].evaluate(()=>decoded.size),25);
   await pages[i].waitForFunction(()=>navigator.serviceWorker.controller?.scriptURL.endsWith('sw.js?v=227'));
  }
  assert.ok((await at(1,'.fishPicks').boundingBox()).y+(await at(1,'.fishPicks').boundingBox()).height<=844);
  await shot(1,'start');await shot(2,'desktop');
 await at(1,'[data-player="0"]').click();await shot(1,'gifts');
 assert.equal(new Set(await at(1,'.fishMenu [data-item]').evaluateAll(els=>els.map(e=>e.offsetTop))).size,2);
 assert.equal(await at(1,'.fishMenu [data-item]').count(),8);
 await at(1,'.fishMenu [data-item="5"]').click();
 await at(0,'.roomGift225').waitFor({state:'attached'});
 assert.equal(await at(0,'.ds227').getAttribute('data-phase'),'idle');
 for(let round=0;round<8;round++){
  await at(1,'.fishPicks button').nth(1).click();await host.waitForTimeout(500);
  await at(2,'.fishPicks button').nth(2).click();
  await at(0,'[data-v=shake]').click();
  await at(1,'[data-phase=ready]').waitFor();await shot(0,'ready');
  await at(0,'[data-v=open]').click();
  await at(1,'[data-phase=open]').waitFor();
  await host.waitForTimeout(690);
  const hit=await at(1,'.hit').count();
  await shot(1,'result');await shot(0,'host');await shot(2,'desktopResult');
  const values=await Promise.all(pages.map((_,i)=>at(i,'.dsCube img').evaluateAll(a=>a.map(x=>x.alt))));
  console.log(values,hit);
  assert.deepEqual(values[0],values[1]);assert.deepEqual(values[1],values[2]);
  const next=await at(0,'[data-do=again]').boundingBox();
  assert.ok(next.y+next.height<=844);
  if(hit){
   await shot(1,'win');await shot(0,'winnerHost');
   if(round>=1)break;
  }
  if(round<7)await at(0,'[data-do=again]').click();
 }
 assert.deepEqual(errs,[]);
 }catch(e){for(let i=0;i<pages.length;i++)await pages[i].screenshot({path:dir+'err'+i+'.png',scale:'css'});throw e}
 finally{await b.close()}
})()
