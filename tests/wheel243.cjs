const {webkit,devices}=require('@playwright/test'),assert=require('node:assert/strict'),fs=require('fs');
const base=process.argv[2]||'http://127.0.0.1:4283/',dir='test-results/243/'+(base.startsWith('https')?'online':'local')+'/';
fs.mkdirSync(dir,{recursive:true});
(async()=>{
const b=await webkit.launch(),p=await b.newPage({...devices['iPhone 13'],viewport:{width:390,height:844}});
p.setDefaultTimeout(5500);
const errors=[];p.on('pageerror',e=>{errors.push(e.message);console.log(e.message)});
const q=s=>p.locator(s),click=s=>q(s).first().click(),w=k=>click('[data-w="'+k+'"]'),shot=async f=>{await p.waitForTimeout(220);await p.screenshot({path:dir+f+'.png',scale:'css'})};
try{
 await p.goto(base+'v243.html?v=243',{waitUntil:'domcontentloaded'});await click('#welcome106-yes');
 await click('[data-do=pick][data-v=wheel]');
 await q('.wLoaded').waitFor();await shot('solo');
 console.log(await q('.wLegal').boundingBox(),await q('.wDisk').boundingBox());
const roll=async(index,hand=false,frames=false)=>{
 await p.evaluate(({index,frames})=>{
  window.orig??=window.requestAnimationFrame.bind(window);
  window.requestAnimationFrame=cb=>{if(frames&&cb.name==='frame'){window.nextFrame=cb;return 0}return window.orig(cb)};
  const count=document.querySelector('.wPanel').dataset.len||8;
  let seq=[.28,(index+.25)/Number(count),.91];const cryptoOrig=crypto.getRandomValues.bind(crypto);
  crypto.getRandomValues=a=>{if(seq.length&&a instanceof Uint32Array){a[0]=Math.floor(seq.shift()*4294967296);return a}return cryptoOrig(a)}
 },{index,frames});
 if(hand){const box=await q('.wDisk').boundingBox();await p.mouse.move(box.x+42,box.y+box.height*.36);await p.mouse.down();await p.mouse.move(box.x+70,box.y+box.height*.7,{steps:6});await p.mouse.up()}
 else await w('spin');
 await q('.wMoving').waitFor();
 if(frames){
  await p.evaluate(()=>{window.zero=performance.now()});
  for(const [t,f] of [[2170,'run'],[3540,'ratchet'],[3690,'slow'],[4846,'stop']]){
   await p.evaluate(t=>{if(t===2170)window.nextFrame(window.zero+t-80);window.nextFrame(window.zero+t)},t);if(index===5)await shot(f)
  }
  await p.evaluate(()=>window.requestAnimationFrame=window.orig)
 }
 await q('.wWon').waitFor({timeout:8500});console.log('result',await q('.wWon').innerText())
};
await roll(5,false,true);await shot('truth');const question=await q('.wResult').innerText();await w('change');assert.notEqual(await q('.wResult').innerText(),question);await w('confirm');
await w('names');
for(let j=0;j<3;j++)await click('[data-act=add]');
for(const [j,name] of ['水哥','水勇','水毛','阿杰','小鹿'].entries())await q('.w243Dialog input').nth(j).fill(name);
await click('[data-act=save]');await w('next');assert.match(await q('.wNames').innerText(),/水勇/);await shot('names');
await roll(7,true);await shot('badge');assert.match(await q('.wNames').innerText(),/免死/);
await roll(0);await shot('shield');await click('.wShield [data-w=shield][data-i="1"]');assert.match(await q('.wResult').innerText(),/抵消/);
await roll(4,false,true);assert.match(await q('.wResult').innerText(),/水毛/);await w('confirm');
await roll(3,false,true);assert.match(await q('.wResult').innerText(),/水哥/);await w('skip');
await w('random');assert.doesNotMatch(await q('.wNames').innerText(),/水勇/);
await roll(2,false,true);await w('pick');await w('confirm');
for(const count of [6,10,12]){
 await w('edit');
 while(await q('.w243Dialog input').count()>count)await q('[data-act=del]').last().click();
 while(await q('.w243Dialog input').count()<count){await click('[data-act=add]');await q('.w243Dialog input').last().fill('大冒险')}
 if(count===10)await shot('edit');
 await click('[data-act=save]');await shot('size'+count)
}
await w('edit');await click('[data-act=reset]');await click('[data-act=save]');
await p.setViewportSize({width:1280,height:936});await shot('desk');
assert.deepEqual(errors,[]);console.log('PASS');
}catch(e){await shot('error');throw e}finally{await b.close()}})()
