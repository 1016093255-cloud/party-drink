// Run with node tests/room233.cjs [base URL]. Creates a temporary 10-player relay room.
const {chromium,devices}=require('@playwright/test'),assert=require('node:assert/strict');
const direct=process.argv.includes('--direct');
const base=process.argv[2]||'http://127.0.0.1:4283/',dir='test-results/233/relay/',mode=base.startsWith('https')?'online':'local';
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
  await p.goto(i?invite:base+'v233.html',{waitUntil:'domcontentloaded'});
  await p.click('#welcome106-yes');if(!i)await p.click('#online');
  await p.fill('#nick',['水哥','水勇','水毛','阿杰','小鹿','老陈','阿珍','小林','小满','大熊'][i]);await p.click(direct?(i?'#joinRoom':'#createRoom'):'#relay');
  for(let k=0;k<4;k++){
   try{await p.waitForSelector('#waiting',{timeout:13000});break}
   catch(e){if(k===3||direct)throw e;await p.click('#relay')}
  }
  if(!i){
   await p.click('#invite');invite=await p.evaluate(()=>navigator.clipboard.readText());
   assert(invite.startsWith(base+'v233.html?v=233#'+(direct?'room=':'join=')));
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
 await frames[0].locator('[data-v="holdem"]').first().click();
 await frames[0].locator("[data-do=start]").waitFor();await host.waitForTimeout(1600); await frames[0].locator('[data-do=start]').click();
 const at=(i,s)=>frames[i].locator(s);
 const shot=(i,n)=>pages[i].screenshot({path:dir+mode+'-'+n+'.png',scale:'css'});
 const every=fn=>Promise.all(pages.map((p,i)=>fn(i)));
 const fits=async(i,s)=>{
  const b=await at(i,s).boundingBox();
  console.log(i,s,b?.y+b?.height);
  assert.ok(b&&b.y>=0&&b.y+b.height<=844&&b.x>=0&&b.x+b.width<=390.1)
 };

 await every(i=>at(i,'.txTable:not(.txBusy)').waitFor());
 await at(1,'.txSeats [data-player="9"]').click();
 await at(1,'[data-item="6"]').click();
 await at(0,'.roomGift225[data-phase=hit]').first().waitFor();
 let rev=0;
 const move=async(i,op)=>{
  await at(i,'.txTable[data-rev="'+rev+'"]:not(.txBusy) .txActions [data-v="'+op+'"]:enabled').click();
  rev++
 };
 const live=[1,2,3,6,7,8,9,0];
 for(const i of [3,4,5,6,7,8,9,0,1,2])await move(i,i===3?'raise4':i===4||i===5?'fold':'call');
 for(const street of ['翻牌圈','转牌圈','河牌圈']){
  await every(i=>at(i,'.txPot span').filter({hasText:street}).waitFor());
  console.log(street);
  if(street==='河牌圈')break;
  for(const i of live)await move(i,'call')
 }
 await move(1,'all');
 for(const i of live.slice(1))await move(i,'call');
 await every(i=>at(i,'.txBill:visible').waitFor());
 const bills=await every(i=>at(i,'.txRows').innerText());
 assert.equal(new Set(bills).size,1);
 console.log(bills[0]);
 await fits(0,'.actionDock');await fits(1,'.actionDock');await shot(0,'showdown');
 await at(0,'[data-board101]').click();
 await at(0,'#board101 article').first().waitFor();await at(0,'[data-close101]').click();
 await at(0,'[data-do=again]').click();
 await every(i=>at(i,'.txTable[data-rev="0"] .txDealer[data-player="1"]').waitFor());
 rev=0;await move(4,'all');
 for(const i of [5,6,7,8,9,0,1,2,3])await move(i,i===5?'call':'fold');
 await every(i=>at(i,'.txBill:visible').waitFor());
 assert.equal(await at(0,'.txBoard .txUp').count(),5);
 assert.deepEqual(errs,[]);
 }catch(e){for(let i=0;i<Math.min(2,pages.length);i++)await pages[i].screenshot({path:dir+'err'+i+'.png',scale:'css'});throw e}
 finally{await b.close()}
})()
