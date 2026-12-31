// Run with node tests/room229.cjs [base URL]. Creates a temporary 3-player relay room.
const {chromium,devices}=require('@playwright/test'),assert=require('node:assert/strict');
const direct=process.argv.includes('--direct');
const base=process.argv[2]||'http://127.0.0.1:4283/',dir='test-results/229/',mode=base.startsWith('https')?'online':'local';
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
    if(this.src.startsWith('data:image/svg+xml,')||/\/(stage225\/assets|shared\/dice\/assets|fishdice)\//.test(this.src))decoded.add(this.src);
   };
  });
  await p.goto(i?invite:base+'v229.html',{waitUntil:'domcontentloaded'});
  await p.click('#welcome106-yes');if(!i)await p.click('#online');
  await p.fill('#nick',['水哥','水勇','水毛'][i]);await p.click(direct?(i?'#joinRoom':'#createRoom'):'#relay');
  await p.waitForSelector('#waiting',{timeout:27000});
  if(!i){
   await p.click('#invite');invite=await p.evaluate(()=>navigator.clipboard.readText());
   assert(invite.startsWith(base+'v229.html?v=229#'+(direct?'room=':'join=')));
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
 await frames[0].locator('[data-v="maida"]').first().click();
 await frames[0].locator("[data-do=start]").waitFor();await host.waitForTimeout(1600); await frames[0].locator('[data-do=start]').click();
 const at=(i,s)=>frames[i].locator(s);
 const shot=(i,n)=>pages[i].screenshot({path:dir+mode+'-'+n+'.png',scale:'css'});
 for(let i=0;i<3;i++)await at(i,'.maida229').waitFor();
 await host.waitForTimeout(600);
 for(let i=0;i<3;i++){
   assert.equal(pages[i].frames()[1].url(),base+'v229.html?v=229#table');
   assert.equal(await at(i,'.lmVersionStamp').innerText(),'v229');
   assert.equal(await pages[i].frames()[1].evaluate(()=>decoded.size),31);
   await pages[i].waitForFunction(()=>navigator.serviceWorker.controller?.scriptURL.endsWith('sw.js?v=229'));
  }
 const fits=async(i,s)=>{
  const box=await at(i,s).boundingBox();
  console.log(i,s,box.y+box.height);
  assert.ok(box.y>=0&&box.y+box.height<=(i===2?800:844));
 };
 await fits(1,'.mdBets');await shot(1,'start');await shot(2,'desktop');
 await at(1,'[data-player="0"]').click();await shot(1,'gifts');
 assert.equal(await at(1,'.fishMenu [data-item]').count(),8);
 await at(1,'.fishMenu [data-item="5"]').click();
 await at(0,'.roomGift225').waitFor({state:'attached'});
 assert.equal(await at(0,'.ds227').getAttribute('data-phase'),'idle');
 for(let round=0;round<2;round++){
  await at(0,'[data-v=shake]').click();
  await at(1,'[data-phase=ready]').waitFor();
  await at(1,round?'[data-v="bet:triple:three"]':'[data-v="bet:big:cup"]').click();
  await at(0,'.fishPlayers').getByText(round?'买围骰 · 三杯':'买大 · 一杯').waitFor();
  await at(2,round?'[data-v="bet:big:sip"]':'[data-v="bet:small:half"]').click();
  await at(0,'[data-v=open]').click();
  await Promise.all(frames.map((_,i)=>at(i,'.mdBill').waitFor({state:'visible'})));
  await host.waitForTimeout(450);
  const data=await Promise.all(frames.map(async(_,i)=>[
   await at(i,'.dsCube').evaluateAll(cs=>cs.map(c=>c.getAttribute('aria-label'))),
   await at(i,'.fishRows').innerText(),await at(i,'.fishTotals').innerText()]));
  console.log(data[0]);assert.deepEqual(data[0],data[1]);assert.deepEqual(data[2],data[1]);
  await fits(0,'.actionDock');await fits(1,'.actionDock');await fits(2,'.actionDock');
  await shot(0,'host'+round);await shot(1,'guest'+round);await shot(2,'desktopResult');
  await at(0,'[data-player="1"]').click();await at(0,'[data-item="6"]').click();
  await at(1,'.roomGift225').waitFor({state:'attached'});
  assert.equal(await at(1,'.fishTotals').innerText(),data[0][2]);
  await at(1,'[data-board101]').click();
  await at(1,'#board101').waitFor();
  const tally=await at(1,'#board101').innerText();
  console.log('board',tally);
  await at(1,'[data-close101]').click();
  if(!round)await at(0,'[data-do=again]').click();
 }
 assert.deepEqual(errs,[]);
 }catch(e){for(let i=0;i<pages.length;i++)await pages[i].screenshot({path:dir+'err'+i+'.png',scale:'css'});throw e}
 finally{await b.close()}
})()
