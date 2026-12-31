// Real table iframe, simulated room moves and deterministic rolls.
const {webkit,devices}=require('@playwright/test'),assert=require('node:assert/strict');
const base=process.argv[2]||'http://127.0.0.1:4283/';
(async()=>{
 const browser=await webkit.launch();
 try{
 const page=await browser.newPage({...devices['iPhone 13'],viewport:{width:390,height:844}});
 page.setDefaultTimeout(6000);
 page.on('pageerror',e=>console.log('error',e.message));
 await page.goto(base+'v232.html?v=232',{waitUntil:'domcontentloaded'});
 await page.click('#welcome106-yes');
 const shot=n=>page.screenshot({path:'test-results/232/'+(base.startsWith('https')?'online':'local')+'-'+n+'.png',scale:'device'});
 for(const mode of ['fish','bill','fishBill','bill6','bill4','bill2','fishBill6','bill3','bill5','bill7','bill8','bill9','triple']){
  const n=Number(mode.slice(-1))||10,fish=mode.startsWith('fish')||mode==='triple',me=mode==='fish'?1:0;
  await page.evaluate(async({n,me})=>{
   const names=['水哥','水勇','水毛','阿杰','小鹿','老陈','阿珍','小林','小满','大熊'].slice(0,n);
   window.partyConfig={names,me,seed:12};
   window.canStartHub=window.partyPresent=()=>true;
   window.tableReady=()=>{};
   document.querySelector('#partyFrame')?.remove();
   document.getElementById('partyBar').hidden=false;
   document.getElementById('partyInfo').textContent='模拟房 · '+names[me]+' · '+n+' 人';
   document.body.style.overflow='hidden';
   const el=document.createElement('iframe');
   el.id='partyFrame';el.src='./v232.html?v=232#table';
   window.playMove=a=>{if(JSON.parse(a.value).t!=='key')el.contentWindow.applyMove({...a,seat:me})};
   await new Promise(r=>{el.onload=r;document.body.append(el)});
  },{n,me});
  const f=page.frames().find(f=>f.url().endsWith('#table')),uid='test'+mode;
  const play=(seat,t,x)=>f.evaluate(({seat,t,x,uid})=>window.applyMove({group:'hub',seat,idx:0,value:JSON.stringify({t,x,r:uid})}),{seat,t,x,uid});
  const inspect=async(time)=>{
   const collision=await f.evaluate(t=>{
    const ds=document.querySelector('.ds227');
    ds.getAnimations({subtree:true}).forEach(a=>{a.pause();a.currentTime=t});
    const lid=ds.querySelector('.dsLid').getBoundingClientRect();
    return [...document.querySelectorAll('.plBar button')].filter(el=>{
     const b=el.getBoundingClientRect();
     return b.left<lid.right&&b.right>lid.left&&b.top<lid.bottom&&b.bottom>lid.top
    }).map(el=>el.dataset.player)
   },time);
   assert.deepEqual(collision,[], 'lid at '+time+' ms: '+collision);
  };
  const resume=()=>f.evaluate(()=>document.querySelector('.ds227').getAnimations({subtree:true}).forEach(a=>a.play()));
  const seats=Array.from({length:n},(_,i)=>i);
  await play(0,'new',{id:fish?'yuxiexie':'maida',uid,dealer:0,seats,turn:0,score:seats.map(()=>0),p:{bank:0,rev:0,bets:{},picks:{},dice:mode==='triple'?[4,4,4]:fish?[0,4,2]:[],opened:false,shaken:false}});
  for(let i=me?2:1;i<n;i++){
   if(me&&[6,8].includes(i))continue;
   const [choice,tier]=['small sip','big half','small half','big two','triple three','big cup','small half','small sip','big sip','big cup'][i].split(' ');
   await play(i,'poker',fish?{op:'pick',k:i%6}:{op:'bet',k:{choice,tier}});
  }
  await f.waitForFunction(()=>[...document.querySelectorAll('.ds227 img,.fishPicks img')].every(i=>i.naturalWidth));
  const box=s=>f.locator(s).last().boundingBox();
  const end=async s=>{const b=await box(s);return Math.round(b.y+b.height)};
  console.log(mode,(await box('.dsTray')).width,await end('.fish227'),await end('.fishControls'));
  assert.equal(await f.locator('.plBar button').count(),n);
  const rects=await f.locator('.plBar button').evaluateAll(nodes=>nodes.map(el=>el.getBoundingClientRect().y));
  const rows=[...new Set(rects)].map(y=>rects.filter(v=>v===y).length);
  assert.deepEqual(rows,n<5?[n]:n<7?[3,n-3]:n<9?[4,n-4]:[4,4,n-8]);
  assert.equal(await f.locator('.lmVersionStamp:visible').count(),1);
  assert((await end('.fishControls'))<=805);
  if(me){
   assert.equal(await f.locator(fish?'.fishPicks button':'.mdBet').count(),fish?6:9);
   await f.waitForFunction(()=>[...document.querySelectorAll('.fishPicks img')].every(i=>i.src.startsWith('data:')&&i.complete));
   await shot(mode);
   if(fish){
    await f.click('[data-player="9"]');
    assert.equal(await f.locator('.fishMenu [data-item]').count(),8);
    await shot('gift');
    await f.click('.fishMenu [data-item="6"]');
    const gift=f.locator('.roomGift225[data-phase=hit]');
    await gift.waitFor();
    assert(await gift.evaluate(el=>{
     const r=document.querySelector('[data-player="9"]').getBoundingClientRect();
     return Math.hypot(parseFloat(el.style.left)-r.x-r.width/2,parseFloat(el.style.top)-r.y-r.height/2)<1
    }));
   }
  }else{
   await play(0,'poker',{op:'shake'});
   if(n===10)for(let t=0;t<1110;t+=16)await inspect(t);
   await resume();
   await f.waitForSelector('[data-phase=ready]');
   await play(0,'poker',{op:'open',dice:[2,4,6]});
   if(n===10)for(let t=0;t<360;t+=16)await inspect(t);
   if(!fish)assert.equal(await f.locator('.mdBill:visible,.dsWords:visible').count(),0);
   await resume();
   await f.waitForSelector('.fishBill:visible');
   if(!fish&&n>3)await f.click('.mdDetail summary');
   await page.waitForTimeout(fish?980:420);
   if(!fish)assert.equal(await f.locator('.dsWords').innerText(),'12点 · 大');
   assert((await end('.actionDock'))<=844);
   assert.equal((await box('.dsTray')).width,n<=4?268:n<=6?254:238);
   const words=await box('.dsWords'),cube=await box('.dsDie.rear');
   assert(words.y+words.height<cube.y);
   const ratio=cube.width/(await box('.dsTray')).width/(54/190);
   assert(ratio>=1.2&&ratio<=1.3);
   console.log('bottom',await end('.actionDock'));
   await shot(mode);
  }
 }
 }finally{await browser.close()}
})().catch(e=>{console.error(e);process.exitCode=1});
