// node tests/room240.cjs <base URL> <2|4|6|10> --direct
const {webkit,devices}=require('@playwright/test'),assert=require('node:assert/strict');
const n=Number(process.argv[3]);
const direct=process.argv.includes('--direct');
const base=process.argv[2]||'http://127.0.0.1:4283/',dir='test-results/240/relay/',mode=base.startsWith('https')?'online':'local';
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
  await p.route('**/v240.html*',async route=>{
   if(route.request().frame().parentFrame())await new Promise(ok=>setTimeout(ok,i*500));
   await route.continue()
  });
  await p.goto(i?invite:base+'v240.html',{waitUntil:'domcontentloaded'});
  await p.click('#welcome106-yes');if(!i)await p.click('#online');
  await p.fill('#nick',['水哥','水勇','水毛','阿杰','小鹿','老陈','阿珍','小林','小满','大熊'][i]);await p.click(direct?(i?'#joinRoom':'#createRoom'):'#relay');
  for(let k=0;k<4;k++){
   try{await p.waitForSelector('#waiting',{timeout:26000});break}
   catch(e){if(k===3||direct){console.log(await p.locator("#waiting").isVisible(),(await p.locator("body").innerText()).slice(-300));throw e;}await p.click('#relay')}
  }
  if(!i){
   await p.click('#invite');invite=await p.evaluate(()=>navigator.clipboard.readText());
   assert(invite.startsWith(base+'v240.html?v=240#'+(direct?'room=':'join=')));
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
 await at(0,'[data-do=pick][data-v=race]').waitFor();
 const lobby=at(0,'#hub');assert.match(await lobby.innerText(),/43 款游戏/);
 await shot(0,'lobby');
 if(n===2){
 const ids=new Set();
 for(const k of [5,2,3,4,0]){
 await at(0,'[data-do=cat][data-v="'+k+'"]').click();
 assert.doesNotMatch(await lobby.innerText(),/整蛊|幸运拆弹|幸运大逃杀|石头剪刀布|心动连线/);
 for(const x of await at(0,'.tiles [data-do=pick]').evaluateAll(els=>els.map(a=>a.dataset.v)))if(x!=='scoreboard')ids.add(x)
 }
 assert.equal(ids.size,43)
 }
 await at(0,'[data-do=pick][data-v=race]').click();
 const rule=at(0,'#mode');assert.equal(await rule.inputValue(),'0');
 await shot(0,'rules');
 if(n===4||n===6)await rule.selectOption('1');
 await at(0,'[data-tour=race]').click();await at(0,'[data-change=next]').click();await at(0,'[data-change=next]').click();
 await host.waitForTimeout(330);await shot(0,'preview');await at(0,'[data-change=next]').click();
 for(let j=0;j<7&&await at(0,'[data-do=start]').isVisible();j++){await at(0,'[data-do=start]').click();await host.waitForTimeout(1400)}
 await every(i=>at(i,'.rcChoices').waitFor());
 await at(0,'[data-player="1"]').click();
 const items=at(0,'.fishMenu [data-item]');
 await items.first().waitFor();assert.equal(await items.count(),8);await shot(0,'gift');await items.first().click();
 await host.waitForTimeout(600);assert.equal(await at(0,'.rcChosen').count(),0);
 const choice=i=>i===9?-1:i%6;
 for(let i=0;i<n;i++){
 await at(i,'[data-horse="'+choice(i)+'"]').click();
 if(i<n-1)await at(0,'.rcFoot span').filter({hasText:'已提交 '+(i+1)+'/'}).waitFor();
 if(i===n-2)await shot(0,'pick')
 }
 await at(0,'.rcScene').waitFor();
 await shot(0,'start');await host.waitForTimeout(2850);await shot(0,'curve');
 await host.waitForTimeout(3300);await shot(0,'sprint');
 await at(0,'.rcTitle').waitFor();await shot(0,'finish');
 await every(i=>at(i,'.rcBill').waitFor());
 await host.waitForTimeout(520);await shot(0,'end');
 const order=await at(0,'.rcBoard').getAttribute('data-order');
 assert.equal([...order].sort().join(''),'012345');
 let sum=0;
 await every(async i=>{
 assert.equal(await at(i,'.rcBoard').getAttribute('data-order'),order);
 await fits(i);
 const rank=order.indexOf(String(choice(i))),cost=rank<1?0:rank===5&&n!==4&&n!==6?2:1;sum+=cost;
 const row=await at(0,'.rcBill>div>div').nth(i).innerText();
 assert(row.includes(cost?'喝 '+cost+' 口':'免喝'),row)
 });
 await at(0,'[data-board101]').click();await host.waitForTimeout(280);await shot(0,'board');
 assert((await at(0,'#board101').innerText()).includes('全桌累计 '+sum+' 口'));
 await at(0,'#board101 button').first().click();
 if(n===10){await host.setViewportSize({width:1360,height:950});await host.waitForTimeout(550);await shot(0,'desk')}
 await at(0,'[data-do=again]').click();await every(i=>at(i,'.rcChoices').waitFor());
 console.log('PASS',n,sum,order);
 assert.deepEqual(errs,[]);
 }catch(e){for(let i=0;i<Math.min(2,pages.length);i++)await pages[i].screenshot({path:dir+'err'+n+'-'+i+'.png',scale:'css'});throw e}
 finally{await b.close()}
})()
