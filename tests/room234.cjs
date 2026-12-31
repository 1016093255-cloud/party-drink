// Run with node tests/room234.cjs [base URL]. Creates a temporary 10-player relay room.
const {chromium,devices}=require('@playwright/test'),assert=require('node:assert/strict');
const direct=process.argv.includes('--direct');
const base=process.argv[2]||'http://127.0.0.1:4283/',dir='test-results/234/relay/',mode=base.startsWith('https')?'online':'local';
(async()=>{
 require('node:fs').mkdirSync(dir,{recursive:true});
 const b=await chromium.launch({executablePath:process.env.CHROME_BIN||chromium.executablePath()});
 const pages=[],errs=[];
 try{
 let invite;
 for(let i=0;i<10;i++){
  const p=await b.newPage({...{...devices['iPhone 13'],viewport:{width:390,height:844}},permissions:['clipboard-read','clipboard-write']});
  p.setDefaultTimeout(15000);pages.push(p);
  p.on('pageerror',e=>{errs.push(e.message);console.log(e.message)});
  p.on('response',r=>{if(r.status()>=400)console.log('HTTP',r.status(),r.url().split('#')[0])});
  await p.goto(i?invite:base+'v234.html',{waitUntil:'domcontentloaded'});
  await p.click('#welcome106-yes');if(!i)await p.click('#online');
  await p.fill('#nick',['水哥','水勇','水毛','阿杰','小鹿','老陈','阿珍','小林','小满','大熊'][i]);await p.click(direct?(i?'#joinRoom':'#createRoom'):'#relay');
  for(let k=0;k<4;k++){
   try{await p.waitForSelector('#waiting',{timeout:13000});break}
   catch(e){if(k===3||direct)throw e;await p.click('#relay')}
  }
  if(!i){
   await p.click('#invite');invite=await p.evaluate(()=>navigator.clipboard.readText());
   assert(invite.startsWith(base+'v234.html?v=234#'+(direct?'room=':'join=')));
  }
  console.log('joined',i);
 }
 const host=pages[0];
 await host.waitForFunction(()=>document.querySelector('#seats').textContent.includes('10/10'));
 await host.click('#begin');
 await Promise.all(pages.map(p=>p.waitForSelector('#partyFrame')));
 const frames=pages.map(p=>p.frameLocator('#partyFrame'));
 await host.waitForTimeout(2300);
 await frames[0].locator('[data-do=cat][data-v="5"]').click();
 await host.waitForTimeout(1500);
 await frames[0].locator('[data-v="sangong"]').first().click();
 await frames[0].locator("[data-do=start]").waitFor();await host.waitForTimeout(1600); await frames[0].locator('[data-do=start]').click();
 const at=(i,s)=>frames[i].locator(s);
 const shot=(i,n)=>pages[i].screenshot({path:dir+mode+'-'+n+'.png',scale:'css'});
 const every=fn=>Promise.all(pages.map((p,i)=>fn(i)));
 const fits=async(i,s)=>{
  const b=await at(i,s).boundingBox();
  console.log(i,s,b?.y+b?.height);
  assert.ok(b&&b.y>=0&&b.y+b.height<=844&&b.x>=0&&b.x+b.width<=390.1)
 };

 await every(i=>at(i,'.sgTable').waitFor());
 await fits(9,'.sgReady');
 await at(1,'.sgMine button').first().click();
 await at(1,'.sgHint').filter({hasText:'1/3'}).waitFor();
 assert.equal(await at(0,'.sgUp').count(),0);
 await at(2,'.sgAll').click();await at(2,'.sgGrade').waitFor();
 assert.equal(await at(1,'.sgUp').count(),1);
 await at(1,'[data-player="9"]').click();
 await at(1,'[data-item="6"]').click();
 await at(0,'.roomGift225[data-phase=hit]').first().waitFor();
 for(let round=0;round<3;round++){
  const bank=round===2?1:0;
  await every(i=>i===bank?null:at(i,'.sgReady').click());
  await at(bank,'.sgReady:enabled').click();
  await every(i=>at(i,'.sgBill:visible').waitFor());
  const totals=await every(i=>at(i,'.sgTotal').innerText());
  console.log('round',round,totals[0]);
  assert.equal(new Set(totals).size,1);
  await fits(0,'.actionDock');await fits(1,'.actionDock');
  await every(i=>at(i,'[data-board101]').click());
  const scores=await every(i=>at(i,'#board101 article strong').allInnerTexts());
  assert.equal(new Set(scores.map(s=>JSON.stringify(s))).size,1);
  console.log('scores',scores[0]);
  await every(i=>at(i,'[data-close101]').click());
  if(round===0){
   await at(0,'[data-do=fishRules]').click();await at(0,'#sgMode').selectOption('basic');
   await at(0,'[data-do=start]').click()
  }else if(round===1){
   await at(0,'[data-do=maidaChange]').click();await at(0,'.dealerPicker [value="1"]').click();
   await at(0,'[data-do=maidaStart]').click()
  }else break;
  await every(i=>at(i,'.sgMeta').filter({hasText:'基础 1 口'}).waitFor());
  if(round===1)await every(i=>at(i,'.txDealer[data-player="1"]').waitFor())
 }
 assert.deepEqual(errs,[]);
 }catch(e){for(let i=0;i<Math.min(2,pages.length);i++)await pages[i].screenshot({path:dir+'err'+i+'.png',scale:'css'});throw e}
 finally{await b.close()}
})()
