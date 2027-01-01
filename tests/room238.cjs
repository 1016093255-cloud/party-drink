// node tests/room238.cjs <base URL> <2|4|6|10> --direct
const {chromium,devices}=require('@playwright/test'),assert=require('node:assert/strict');
const n=Number(process.argv[3]);
const direct=process.argv.includes('--direct');
const base=process.argv[2]||'http://127.0.0.1:4283/',dir='test-results/238/relay/',mode=base.startsWith('https')?'online':'local';
(async()=>{
 require('node:fs').mkdirSync(dir,{recursive:true});
 const b=await chromium.launch({executablePath:process.env.CHROME_BIN||chromium.executablePath()});
 const pages=[],errs=[];
 try{
 let invite;
 for(let i=0;i<n;i++){
  const p=await b.newPage({...{...devices['iPhone 13'],viewport:{width:390,height:844}},permissions:['clipboard-read','clipboard-write']});
  p.setDefaultTimeout(15000);
  pages.push(p);
  p.on('pageerror',e=>{errs.push(e.message);console.log(e.message)});
  p.on('response',r=>{if(r.status()>=400)console.log('HTTP',r.status(),r.url().split('#')[0])});
  await p.goto(i?invite:base+'v238.html',{waitUntil:'domcontentloaded'});
  await p.click('#welcome106-yes');if(!i)await p.click('#online');
  await p.fill('#nick',['水哥','水勇','水毛','阿杰','小鹿','老陈','阿珍','小林','小满','大熊'][i]);await p.click(direct?(i?'#joinRoom':'#createRoom'):'#relay');
  for(let k=0;k<4;k++){
   try{await p.waitForSelector('#waiting',{timeout:26000});break}
   catch(e){if(k===3||direct)throw e;await p.click('#relay')}
  }
  if(!i){
   await p.click('#invite');invite=await p.evaluate(()=>navigator.clipboard.readText());
   assert(invite.startsWith(base+'v238.html?v=238#'+(direct?'room=':'join=')));
  }
  console.log('joined',i);
 }
 const host=pages[0];
 await host.waitForFunction(n=>document.querySelector('#seats').textContent.includes(n+'/10'),pages.length);
 await host.click('#begin');
 await Promise.all(pages.map(p=>p.waitForSelector('#partyFrame')));
 const frames=pages.map(p=>p.frameLocator('#partyFrame'));
 await host.waitForFunction(n=>document.querySelector('#partyInfo').textContent.endsWith('已操作 '+n),n,{timeout:50000});await host.waitForTimeout(1600);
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
  window.playMove=a=>{
   if(a.group==='hub'){
    const m=JSON.parse(a.value);
    if(m.t==='new'&&m.x.id==='croc'){
     m.x.turn=0;m.x.trap=6;a={...a,value:JSON.stringify(m)}
    }
   }
   return orig(a)
  }
 });
 await at(0,'[data-do=cat][data-v="2"]').click();
 await at(0,'[data-do=pick][data-v=croc]').click();
 await at(0,'[data-do=start]').click();
 const ready='.crTable:not(.loading)';
 await every(i=>at(i,ready).waitFor());
 await host.waitForTimeout(380);
 await shot(0,'start');
 assert.equal(await at(0,'.crKey').count(),12);
 assert.equal(await at(1,'.crKey:enabled').count(),0);
 assert(await at(0,'.crKey').evaluateAll(keys=>keys.every(k=>{
  const b=k.getBoundingClientRect();
  const tag=k.previousElementSibling.querySelector("span").getBoundingClientRect();
  return document.elementFromPoint(tag.x+tag.width/2,tag.y+tag.height/2)===k&&document.elementFromPoint(b.left+b.width/2,b.top+b.height/2)===k
 })));
 if(n===10){
  await at(0,'[data-player="1"]').click();
  const items=at(0,'.fishMenu [data-item]');
  await items.first().waitFor();assert.equal(await items.count(),8);await shot(0,'gift');
  await items.first().click();
  await at(1,'.roomGift225[data-phase=hit]').first().waitFor({state:'attached'});
  assert.equal(await at(0,'.crKey:enabled').count(),12);
 }
 const order=[0,11,2,10,4,7,1,3,9,5,8,6];
 for(let j=0;j<12;j++){
  const i=j%n;
  const key=at(i,ready+' .crKey[data-v="'+order[j]+'"]:enabled');
  await key.click({timeout:6500});
  await at(i,'.crSocket.sunk').nth(j).waitFor({state:'attached'});
  if(j===5||j===8){
   await host.waitForTimeout(370);const turn=(j+1)%n;
   assert.equal(await at(turn,'.crKey:enabled').count(),11-j);
   await shot(turn,j===5?'mid':'danger')
  }
 }
 await at(0,'.shut').waitFor();
 assert.equal(await at(0,'.crBill').count(),0);
 await shot(0,'snap');
 await every(i=>at(i,'.crBill').waitFor());
 await host.waitForTimeout(350);
 await shot(0,'done');
 await every(fits);
 assert.match(await at(0,'.crBill').innerText(),/其余玩家免喝/);
 assert.equal(await at(1,'[data-do=again]').count(),0);
 if(n===10){
  await host.setViewportSize({width:1280,height:860});await host.waitForTimeout(280);
  await shot(0,'desktop');await at(0,'[data-player="1"]').click();await shot(0,'desktopGift');
  await at(0,'.fishMenu .close').click();
 }
 await at(0,'[data-board101]').click();await host.waitForTimeout(250);assert.match(await at(0,"#board101").innerText(),/全桌累计 1 口/);await shot(0,'board');await host.keyboard.press('Escape');
 await at(0,'[data-do=again]').click();
 await every(i=>at(i,'.crTable:not(.txDone) .crSocket:not(.sunk)').first().waitFor());
 console.log('PASS',n);
 assert.deepEqual(errs,[]);
 }catch(e){for(let i=0;i<Math.min(2,pages.length);i++)await pages[i].screenshot({path:dir+'err'+i+'.png',scale:'css'});throw e}
 finally{await b.close()}
})()
