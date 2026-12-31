// Run with node tests/room230.cjs [base URL]. Creates a temporary 10-player relay room.
const {chromium,devices}=require('@playwright/test'),assert=require('node:assert/strict');
const direct=process.argv.includes('--direct');
const base=process.argv[2]||'http://127.0.0.1:4283/',dir='test-results/230/',mode=base.startsWith('https')?'online':'local';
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
  await p.addInitScript(()=>{
   const decode=Image.prototype.decode;
   window.decoded=new Set();
   Image.prototype.decode=async function(){
    await decode.call(this);
    if(this.src.startsWith('data:image/svg+xml,')||/\/(stage225\/assets|shared\/dice\/assets|fishdice)\//.test(this.src))decoded.add(this.src);
   };
  });
  await p.goto(i?invite:base+'v230.html',{waitUntil:'domcontentloaded'});
  await p.click('#welcome106-yes');if(!i)await p.click('#online');
  await p.fill('#nick',['水哥','水勇','水毛','阿杰','小鹿','老陈','阿珍','小林','小满','大熊'][i]);await p.click(direct?(i?'#joinRoom':'#createRoom'):'#relay');
  for(let k=0;k<4;k++){
   try{await p.waitForSelector('#waiting',{timeout:13000});break}
   catch(e){if(k===3||direct)throw e;await p.click('#relay')}
  }
  if(!i){
   await p.click('#invite');invite=await p.evaluate(()=>navigator.clipboard.readText());
   assert(invite.startsWith(base+'v230.html?v=230#'+(direct?'room=':'join=')));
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
 await frames[0].locator('[data-v="maida"]').first().click();
 await frames[0].locator("[data-do=start]").waitFor();await host.waitForTimeout(1600); await frames[0].locator('[data-do=start]').click();
 const at=(i,s)=>frames[i].locator(s);
 const shot=(i,n)=>pages[i].screenshot({path:dir+mode+'-'+n+'.png',scale:'css'});
 const every=fn=>Promise.all(pages.map((p,i)=>fn(i)));
 const fits=async(i,s)=>{
  const b=await at(i,s).boundingBox();
  console.log(i,s,b?.y+b?.height);
  assert.ok(b&&b.y>=0&&b.y+b.height<=844&&b.x>=0&&b.x+b.width<=390.1)
 };
 await every(i=>at(i,'.plMany').waitFor());
 await host.waitForTimeout(500);
 await fits(1,'.mdBets');await shot(1,'start');
 await at(1,'.plMore').click();await shot(1,'players');
 assert.equal(await at(1,'.plPanel [data-player]').count(),10);
 await at(1,'.plPanel [data-player="8"]').click();await shot(1,'gifts');
 await at(2,'.plMore').click();await at(2,'.plPanel [data-player="9"]').click();
 await Promise.all([1,2].map(i=>at(i,'[data-item="6"]').click()));
 await at(0,'.plNotices span').first().waitFor();
 await host.waitForTimeout(700);await shot(0,'fallback');
 assert.equal(await at(0,'.ds227').getAttribute('data-phase'),'idle');
 // Use reproducible test rolls at the sending edge. Actual room transport and settlement are unmodified.
 await host.evaluate(()=>{
  const send=window.playMove,rolls=[[1,5,6],[1,2,4]];
  window.playMove=a=>{
   if(a.group==='hub'){
    const m=JSON.parse(a.value);
    if(m.t==='poker'&&m.x.op==='open'){m.x.dice=rolls.shift();a={...a,value:JSON.stringify(m)}}
   }
   return send(a)
  }
 });
 for(let round=0;round<2;round++){
  const bets=round?['small:sip','small:cup','small:two','big:half','big:half','big:sip','big:cup','small:sip','triple:three']:['big:sip','big:half','big:two','big:cup','small:sip','small:half','small:two','small:cup','triple:three'];
  await at(0,'[data-v=shake]').click();
  await every(i=>at(i,'[data-phase=ready]').waitFor());
  await Promise.all(bets.map((b,j)=>at(j+1,'[data-v="bet:'+b+'"]').click()));
  await at(0,'[data-v=open]').waitFor();
  assert.equal(await at(0,'.plCount b').innerText(),'已下注 9/9');
  await pages[1].frames()[1].evaluate(()=>{
   window.early=false;
   document.addEventListener('animationstart',e=>{
    if(e.animationName!=='dsFall'||e.target.querySelector('canvas')?.dataset.slot!=='2')return;
    window.early=!!document.querySelector('.mdOpening')&&['.mdBill','.dsWords','.actionDock'].every(s=>document.querySelector(s).getClientRects().length===0);
   },{once:false})
  });
  await at(0,'[data-v=open]').click();
  await every(i=>at(i,'.mdBill:visible').waitFor());
  await host.waitForTimeout(550);
  assert.equal(await pages[1].frames()[1].evaluate(()=>window.early),true);
  const totals=await every(i=>at(i,'.mdBank').innerText());
  console.log(totals);assert.equal(new Set(totals).size,1);
  assert.match(totals[0],round?/2 口.*3 杯/:/1 口.*3 杯半/);
  await fits(0,'.actionDock');await fits(1,'.actionDock');
  await at(0,'.mdDetail summary').click();
  await fits(0,'.actionDock');await shot(0,'bill'+round);
  assert.equal(await at(0,'.fishRows>div').count(),9);
  if(!round)await at(0,'[data-do=again]').click()
 }
 await every(i=>at(i,'[data-board101]').click());
 await shot(0,'score');
 const last=await at(0,'#board101 article').last().boundingBox();
 assert.ok(last.y+last.height<=(await at(0,'#board101 footer').boundingBox()).y+1);
 const scores=await every(i=>at(i,'#board101 article strong').allInnerTexts());
 console.log(scores[0]);assert.equal(scores[0][0],'3 口 + 6 杯半');
 for(const values of scores)assert.deepEqual(values,scores[0]);
 await at(0,'[data-clear101]').click();
 await every(i=>at(i,'#board101 section').filter({hasText:'全桌累计 0 口'}).waitFor());
 await shot(0,'reset');
 await every(i=>at(i,'[data-close101]').click());
 await at(0,'[data-do=home]').last().click();
 await frames[0].locator('[data-do=cat][data-v="5"]').click();
 await frames[0].locator('[data-v="yuxiexie"]').first().click();
 await host.waitForTimeout(1100);await at(0,'[data-do=start]').click();
 await at(1,'.fishPicks').waitFor();await fits(1,'.fishPicks');
 await shot(1,'fish');await at(1,'.plMore').click();await at(1,'.plPanel [data-player="9"]').click();assert.equal(await at(1,'.fishMenu [data-item]').count(),8);assert.equal(await at(1,'.fishPicks button').count(),6);
 assert.deepEqual(errs,[]);
 }catch(e){for(let i=0;i<Math.min(2,pages.length);i++)await pages[i].screenshot({path:dir+'err'+i+'.png',scale:'css'});throw e}
 finally{await b.close()}
})()
