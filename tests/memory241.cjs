const {webkit,devices}=require('@playwright/test'),assert=require('node:assert/strict'),fs=require('fs');
const base=process.argv[2]||'http://127.0.0.1:4283/',dir='test-results/241/'+(base.startsWith('https')?'online':'local');
fs.mkdirSync(dir,{recursive:true});
(async()=>{
 const b=await webkit.launch({executablePath:webkit.executablePath()});
 try{
 const p=await b.newPage({...devices['iPhone 13'],viewport:{width:390,height:844}});
 const errors=[];p.on('pageerror',e=>errors.push(e.message));p.on('console',m=>{if(m.type()==='error')console.log(m.text().slice(0,120))});
 await p.goto(base+'v241.html?v=241',{waitUntil:'domcontentloaded'});
 await p.click('#welcome106-yes');
 await p.evaluate(()=>{
  const names=['水哥','水勇','水毛','阿杰','小鹿','老陈','阿珍','小林','小满','大熊'];
  window.partyConfig={me:0,names,seed:234};window.tableReady=()=>{};window.queue=[];window.playMove=a=>{if(a.group==='hub'&&JSON.parse(a.value).t==='mm')window.queue.push(a)};window.partyPresent=()=>true;window.canStartHub=()=>true;
  document.querySelector('#partyBar').hidden=false;document.querySelector('#partyInfo').textContent='模拟房 · 水哥 · 10 人';
  let f=document.createElement('iframe');f.id='partyFrame';f.src='./v241.html?v=241#table';document.body.append(f)
 });
 const f=await (await p.waitForSelector('#partyFrame')).contentFrame();
 const shot=name=>p.screenshot({path:dir+'/'+name+'.png',scale:'css'});
 await f.waitForFunction(()=>window.Memory241&&document.querySelector('#hub .rail'));

 const q=s=>f.locator(s);
 await q('[data-do=cat][data-v="2"]').click();await q('[data-do=pick][data-v=memory]').click();
 await q('.mmRules').waitFor();await shot('rules');
 await q('[data-tour=memory]').click();await q('[data-change=next]').click();await p.waitForTimeout(330);await shot('preview');await q('[data-change=close]').click();
 await f.evaluate(()=>Memory241.preload());
 const vm=require('vm'),ctx={window:{},Image:class{},document:{addEventListener(){}}};
 // Keep the reference deck exclusively in Node. No fixture API in the browser.
 vm.runInNewContext(fs.readFileSync('memory241.js','utf8').replace('window.Memory241={','window.Memory241={decks,'),ctx);
 const api=ctx.window.Memory241;
 const move=(seat,t,x,r)=>f.evaluate(m=>window.applyMove(m),{seat,group:'hub',value:JSON.stringify({t,x,r})});
 for(const [n,mode] of [[10,4],[10,1],[2,2],[4,8+32],[6,4+16+64]]){
  const r={id:'memory',mm241:true,mode,seats:Array.from({length:n},(_,i)=>i),score:Array(n).fill(0),turn:0,used:[],dealer:0};
  let deck;
  for(let j=0;j<500;j++){
   r.uid='test'+n+'-'+mode+'-'+j;api.init(r);deck=api.decks.get(r).cards;
   if(mode!==4||deck[12]===0&&deck.indexOf(12)>5)break
  }
  await move(0,'new',r);await p.evaluate(()=>window.queue=[]);
  const cell=k=>q('.mmCell').nth(k);
  await q('.mmReveal').waitFor();assert.equal(await q('.mmCell').count(),deck.length);
  const check=async()=>{assert.equal(await q('.mmPair').count(),r.used.length);assert.equal(await q('.mmMark').evaluateAll(es=>es.filter(e=>e.innerText==='✓').length),r.used.length)};
  const send=async(x,actor=r.turn)=>{
   assert(api.step(r,actor,x,(a,i)=>a[(a.indexOf(i)+1)%n],(c,a,fn)=>a.filter(i=>fn(i)===Math.min(...a.map(fn)))));
   await move(actor,'mm',x,r.uid)
  };
  const tap=async(k,real=false)=>{
   if(real){
    await cell(k).click();
    let a=await p.evaluate(()=>window.queue.shift());assert(a);const x=JSON.parse(a.value).x;assert.equal(x.k,k);await send(x)
   }else await send({k,rev:r.rev})
  };
  const close=async(auto=false)=>{
   if(auto){
    await p.waitForFunction(()=>window.queue.length>0,null,{timeout:21000});
    const a=await p.evaluate(()=>window.queue.shift());let x=JSON.parse(a.value).x;assert(x.close);await send(x,0)
   }else await send({close:true,rev:r.rev})
  };
  const free=()=>deck.map((v,j)=>j).filter(j=>!r.used.includes(j)&&deck[j]<12);
  const miss=async()=>{let [j]=free();await tap(j);await tap(free().find(i=>deck[i]!==deck[j]));await close()};
  const targets=await q('.mmCell').evaluateAll(es=>es.every(el=>{const b=el.getBoundingClientRect();return b.bottom<750&&document.elementFromPoint(b.x+b.width/2,b.y+b.height/2)?.closest('button')===el}));
  assert(targets,'grid centers');
  if(mode===4){
   await p.waitForTimeout(400);await shot('back');await tap(12,true);
   await p.waitForTimeout(610);await shot('fruit');
   assert(await cell(7).evaluate(e=>{let b=e.getBoundingClientRect();return document.elementFromPoint(b.x+b.width/2,b.bottom-5)?.closest('button')===e}));
   for(const [frame,at] of [['flip',113],['pop',320],['settled',510]]){
    await cell(12).evaluate((el,at)=>{for(const a of el.getAnimations({subtree:true})){a.pause();a.currentTime=at}},at);
    await p.waitForTimeout(160);await shot(frame)
   }
   await cell(12).evaluate(el=>el.getAnimations({subtree:true}).forEach(a=>a.finish()));
   await q('[data-player="1"]').click();assert.equal(await q('.fishMenu [data-item]').count(),8);await shot('gift');await q('.fishMenu .close').click();
   await tap(free().find(i=>i!==12&&deck[i]===0),true);await p.waitForTimeout(530);await shot('pair');await close(true);await check();await p.waitForTimeout(350);await shot('checks');
   const a=free()[0];await tap(a,true);await tap(free().find(i=>deck[i]!==deck[a]),true);await close(true);
   for(let times=0;times<2;times++){
    const k=deck.indexOf(12);assert.equal(r.turn,1);
    await tap(free()[0]);await tap(k);assert.equal(await q('.mmUp').count(),1);
    if(!times){
     for(const [name,ms] of [['mine',670],['smoke',1260]]){
      await cell(k).evaluate((el,t)=>el.getAnimations({subtree:true}).forEach(a=>{a.pause();a.currentTime=t}),ms);
      await p.waitForTimeout(160);await shot(name)
     }
     await cell(k).evaluate(el=>el.getAnimations({subtree:true}).forEach(a=>a.finish()));await close(true)}else await close();
    assert.notEqual(k,deck.indexOf(12));assert(!r.used.includes(deck.indexOf(12)));await check();
    assert.equal(await q('.mmUp').count(),0);
    if(!times){
     await p.waitForTimeout(440);await shot('hide');await tap(k);await p.waitForTimeout(570);await shot('reuse');
     await tap(free().find(i=>deck[i]!==deck[k]));await close();while(r.turn!==1)await miss()
    }
   }
   assert.equal(r.hits[1],2)
  }
  if(mode===1){await tap(free()[0],true);await p.waitForTimeout(650);await shot('wide');await tap(free().find(i=>deck[i]===deck[r.up[0]]&&i!==r.up[0]));await close()}
  if(n===4||n===6){
   await tap(free()[0]);await tap(deck.findIndex(v=>v>=12));await close();assert(r.lock>=0);assert.equal(r.turn,n===4?0:1);
   const a=free()[0];await tap(a);await tap(free().find(i=>deck[i]!==deck[a]));
   if(n===4)await close(true);else{await p.waitForTimeout(2200);await q('.mmClose').click();await close(true)}
  }
  while(free().length){
   let j=free()[0],l=free().find(i=>deck[i]===deck[j]&&i!==j);assert(l!==undefined);
   await tap(j);await tap(l);await close();await check()
  }
  await q('.mmBill').waitFor();assert(r.done);assert(!/免杯/.test(await q('#hub').innerText()));
  const dock=await q('.actionDock').boundingBox();assert(dock.y+dock.height<=844);
  if(mode===4){
   assert((await q('.mmBill').innerText()).includes('共 3 口'));await p.waitForTimeout(500);await shot('end');
   await q('[data-board101]').click();await p.waitForTimeout(350);await shot('board');assert.match(await q('#board101').innerText(),/全桌累计 10 口/);await q('[data-close101]').first().click();
   await p.setViewportSize({width:1280,height:936});await p.waitForTimeout(400);await shot('desk');await p.setViewportSize({width:390,height:844})
  }
  console.log('PASS',n,mode,r.used.length)
 }
 assert.deepEqual(errors,[])
 }finally{await b.close()}
})()
