const {webkit,devices}=require('@playwright/test'),assert=require('node:assert/strict'),fs=require('fs');
const base=process.argv[2]||'http://127.0.0.1:4283/',dir='test-results/242/'+(base.startsWith('https')?'online':'local');
fs.mkdirSync(dir,{recursive:true});
(async()=>{
 const b=await webkit.launch({executablePath:webkit.executablePath()});
 try{
 const p=await b.newPage({...devices['iPhone 13'],viewport:{width:390,height:844}});
 const errors=[];p.on('pageerror',e=>errors.push(e.message));p.on('console',m=>{if(m.type()==='error')console.log(m.text().slice(0,120))});
 await p.goto(base+'v242.html?v=242',{waitUntil:'domcontentloaded'});
 await p.click('#welcome106-yes');
 await p.evaluate(()=>{
  const names=['水哥','水勇','水毛','阿杰','小鹿','老陈','阿珍','小林','小满','大熊'];
  window.partyConfig={me:0,names,seed:234};window.tableReady=()=>{};window.queue=[];window.playMove=a=>{if(a.group==='hub'&&JSON.parse(a.value).t.startsWith('fuse242'))window.queue.push(a)};window.partyPresent=()=>true;window.canStartHub=()=>true;
  document.querySelector('#partyBar').hidden=false;document.querySelector('#partyInfo').textContent='模拟房 · 水哥 · 10 人';
  let f=document.createElement('iframe');f.id='partyFrame';f.src='./v242.html?v=242#table';document.body.append(f)
 });
 const f=await (await p.waitForSelector('#partyFrame')).contentFrame();
 const shot=name=>p.screenshot({path:dir+'/'+name+'.png',scale:'css'});
 await f.waitForFunction(()=>window.Pass242&&document.querySelector('#hub .rail'));

 const q=s=>f.locator(s);
 p.setDefaultTimeout(7000);
 await q('[data-do=pick][data-v=bombpass]').click();
 await q('.fuse242Rules').waitFor();await shot('rules');for(const [j,name] of [[1,'quick'],[2,'long'],[0,'standard']]){await q('.fuse242Rules select').first().selectOption(String(j));await shot(name)}
 await q('[data-tour=bombpass]').click();await p.waitForTimeout(850);await shot('preview');await q('[data-change=close]').click();
 await f.evaluate(async()=>{
  await Pass242.preload();
  const orig=window.requestAnimationFrame;
  window.requestAnimationFrame=cb=>{if(cb.name==='drawPass242'){window.draw=cb;if(window.pausePump)return 0}return orig.call(window,cb)}
 });
 let r;
 const move=(seat,t,x)=>f.evaluate(m=>window.applyMove(m),{seat,group:'hub',value:JSON.stringify({t,x,r:r.uid})});
 const take=async()=>{await p.waitForFunction(()=>queue.length>0);const {t,x}=await p.evaluate(()=>JSON.parse(queue.shift().value));return {t,x}};
 for(const [n,mode] of [[4,0],[2,1],[3,0],[6,6],[10,0]]){
  await p.evaluate(n=>{queue=[];document.querySelector('#partyInfo').textContent='模拟房 · 水哥 · '+n+' 人'},n);
  r={id:'bombpass',mode,uid:'80000000-game'+n,seats:Array.from({length:n},(_,j)=>j),dealer:0,turn:0,start:Date.now()-(n===10?29300:1000)};
  await move(0,'new',r);await q('.fuse242Ready').waitFor();await p.waitForTimeout(500);
  assert(!((await q('.fuse242Table').evaluate(el=>el.outerHTML)).includes(String(r.start))));
  if(n===4)await shot('start');
  const pass=async(i,to,rev)=>{
   if(i===0){await q('[data-player="'+to+'"]').click();const m=await take();assert.equal(m.t,'fuse242Ask');assert.equal(m.x.to,to)}
   await move(i,'fuse242Ask',{rev,to});const m=await take();assert.equal(m.t,'fuse242Confirm');assert.equal(m.x.rev,rev);
   await move(0,m.t,m.x);return m.x.to
  };
  if(n===10)await f.evaluate(()=>window.pausePump=true);
  await pass(0,1,0);
  if(n===10){
   await f.evaluate(()=>window.draw(performance.now()+105));await p.waitForTimeout(120);await shot('fly');await f.evaluate(()=>{window.pausePump=false;window.draw(performance.now())});
   await p.waitForTimeout(700);await q('[data-player="2"]').click();assert.equal(await q('.fishMenu [data-item]').count(),8);await shot('gift');await q('.fishMenu .close').click()
  }
  if(n===2||n===6)assert.equal(await pass(1,0,1),0);
  else{
   assert.equal(await pass(1,2,1),2);
   assert.equal(await pass(2,0,2),0);
   await q('.fuse242Prev').click();assert.equal(await q('.fishMenu').count(),0);
   assert.match(await q('.fuse242Hint').innerText(),/不能秒回传/);
  }
  if(n===10){
   await p.waitForTimeout(1250);await shot('risk');
   assert(await q('.fuse242Risk').count());
   await f.evaluate(()=>{window.pausePump=true})
   await p.waitForTimeout(130);
  }
  const rev=n===2||n===6?2:3;
  await move(1,'fuse242Confirm',{rev,to:null});assert.equal(await q('.fuse242Bang').count(),0);
  await move(0,'fuse242Confirm',{rev,to:null});
  if(n===10){
   await f.evaluate(()=>window.t0=performance.now());
   const mounted=await q('.fuse242Art img').evaluateAll(es=>es.map(el=>[el.src,el.naturalWidth]));
   assert(mounted.length===5&&mounted.every(a=>a[1]>0));
   let previous=0;
   for(const [ms,name] of [[86,'hold'],[195,'flash'],[367,'fire'],[841,'smoke'],[1260,'open'],[1660,'rest']]){
    await f.evaluate(([from,to])=>{
     for(let j=from;j<to;j+=16){
      window.draw(window.t0+j);
      if(!['Toy','Shell'].some(k=>{const im=document.querySelector('.fuse242'+k);return im.offsetWidth&&getComputedStyle(im).opacity==='1'}))throw Error('Blank at '+j)
     }
     window.draw(window.t0+to)
    },[previous,ms]);previous=ms;await p.waitForTimeout(100);await shot(name);
    assert.deepEqual(await q('.fuse242Art img').evaluateAll(es=>es.map(el=>[el.src,el.naturalWidth])),mounted);
   }
  }
  await q('.fuse242Bill').waitFor();await p.waitForTimeout(500);
  const box=await q('.actionDock').boundingBox();assert(box.y+box.height<=844);assert(!/免杯/.test(await q('#hub').innerText()));
  if(n===10){
   assert(await q('.fuse242Badge').isVisible());await shot('end');await q('[data-board101]').click();assert.match(await q('#board101').innerText(),/全桌累计 5 口/);await q('[data-close101]').first().click();
   await f.evaluate(()=>{window.pausePump=false;window.draw(window.t0+2100)});
   await p.setViewportSize({width:1280,height:936});await p.waitForTimeout(460);const shell=await q('.fuse242Shell').boundingBox();assert(Math.abs(shell.x+shell.width/2-640)<8);await shot('desk')
  }
  console.log('PASS',n)
 }
 assert.deepEqual(errors,[])
 }
 finally{await b.close()}
})()
