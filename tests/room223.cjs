// Run with node tests/room223.cjs [base URL]. Creates a temporary 3-player relay room.
const {chromium,devices}=require('@playwright/test'),assert=require('node:assert/strict');
const base=process.argv[2]||'http://127.0.0.1:4283/',dir='test-results/',mode=base.startsWith('https')?'online':'local';
(async()=>{
 require('node:fs').mkdirSync(dir,{recursive:true});
 const b=await chromium.launch({executablePath:process.env.CHROME_BIN||chromium.executablePath()});
 const pages=[],errs=[];
 try{
 let invite;
 for(let i=0;i<3;i++){
  const p=await b.newPage({...i==2?{viewport:{width:1280,height:800}}:devices['iPhone 13'],permissions:['clipboard-read','clipboard-write']});
  p.setDefaultTimeout(15000);pages.push(p);
  p.on('pageerror',e=>{errs.push(e.message);console.log(e.message)});
  p.on('response',r=>{if(r.status()>=400)console.log('HTTP',r.status(),r.url().split('#')[0])});
  await p.goto(i?invite:base+'v223.html',{waitUntil:'domcontentloaded'});
  await p.click('#welcome106-yes');if(!i)await p.click('#online');
  await p.fill('#nick',['水哥','水勇','水毛'][i]);await p.click('#relay');
  await p.waitForSelector('#waiting',{timeout:27000});
  if(!i){
   await p.click('#invite');invite=await p.evaluate(()=>navigator.clipboard.readText());
   assert(invite.startsWith(base+'v223.html?v=223#join='));
  }
  console.log('joined',i);
 }
 const host=pages[0];
 await host.waitForFunction(()=>document.querySelector('#seats').textContent.includes('3/10'));
 await host.click('#begin');
 await Promise.all(pages.map(p=>p.waitForSelector('#partyFrame')));
 const frames=pages.map(p=>p.frameLocator('#partyFrame'));
 await frames[0].locator('[data-do=cat][data-v="5"]').click();
 await frames[0].locator('[data-v="longmen"]').first().click();
 await host.waitForFunction(()=>/已操作 [3-9]/.test(document.querySelector('#partyInfo').innerText),null,{timeout:30000}); await frames[0].locator('[data-do=start]').click();
 for(let i=0;i<3;i++){
  await frames[i].locator('.lmFelt .lmVersionStamp').waitFor();
  const f=pages[i].frames()[1];
  console.log(i,f.url(),await f.evaluate(()=>document.querySelector('.lmVersionStamp').textContent));
  assert.equal(f.url(),base+'v223.html?v=223#table');
  await pages[i].waitForFunction(()=>navigator.serviceWorker.controller?.scriptURL.endsWith('sw.js?v=223'));
 }
 await host.waitForTimeout(2150);
 await pages[1].screenshot({path:dir+mode+'-room.png',scale:'css'});
 console.log('room passed');
 for(let level=1;level<=4;level++){
  const hands=[[1,10,19,36],[1,10,19,28],[1,10,19,28,36]];
  // Install identical hands in this isolated room, then send the actual play via relay.
  await Promise.all(pages.map(p=>p.frames()[1].evaluate(({h,level})=>{
    window.trace=[];window.heard=[];
    if(level===1){
      const audio=parent.lmRoomAudio,create=audio.createBufferSource.bind(audio);
      audio.createBufferSource=()=>{
       const src=create(),start=src.start.bind(src);
       src.start=(...args)=>{
        if(Math.abs(src.buffer.duration-.4)<.001)window.heard.push(Math.max(...src.buffer.getChannelData(0).map(Math.abs)));
        return start(...args)
       };return src;
      }
    }
    new MutationObserver(events=>{for(const e of events)for(const n of e.addedNodes)if(n.className==='lmImpact223')trace.push(n.querySelector('svg')?'drop':'impact')}).observe(document.body,{childList:true,subtree:true});
    if(level===1){
     const orig=window.applyMove;window.applyMove=a=>{trace.push([JSON.parse(a.value).t,!!window.replayingTable,document.hidden]);return orig(a)}
    }
    window.applyMove({group:'hub',seat:0,idx:0,value:JSON.stringify({t:'new',x:{id:'longmen',uid:'test'+level,dealer:0,seats:[0,1,2],turn:0,score:[0,0,0],p:{hands:[h,[11,12],[13,14]],single:[],bottom:0,blasts:0,by:[0,0,0],passes:0,rev:0,sips:1}}})});
  },{h:level===4?hands[2]:[...hands[level-1],7,8],level})));
  await host.waitForTimeout(2050);
  const click=name=>frames[0].getByRole('button',{name,exact:true}).click();
  await click('炸弹');const played=click('出牌');
  await Promise.all(pages.map(async(p,i)=>{
   const f=p.frames()[1];

   await f.waitForFunction(()=>document.querySelector('.lmImpact223[data-phase=burst]'),null,{timeout:7000});
   const info=await f.evaluate(()=>{
    const get=s=>document.querySelector(s),c=get('.lmImpact223 canvas'),r=c.getBoundingClientRect(),a=get('.lmFelt').getBoundingClientRect();
    const pixels=c.getContext('2d').getImageData(0,0,c.width,c.height).data;
    let color=0;for(let j=0;j<pixels.length;j+=4)if(pixels[j]>200&&pixels[j+3]>60)color++;
    return [get('.lmCentre strong').textContent,get('.lmImpact223').dataset.level,Math.round(r.width),Math.abs(r.left+r.width/2-a.left-a.width/2),Math.abs(r.top+r.height/2-a.top-a.height/2),color,get('.lmBlast')===null, r.bottom<=a.bottom+1,performance.getEntriesByType('resource').some(x=>x.name.includes('impact.webp?v=223')),parent.lmRoomAudio?.state,trace.includes("drop"),heard[0]];
   });
   console.log(i,info.join(' '));
   if(level===3)await p.waitForTimeout(i===0?75:i===1?158:45);await p.screenshot({path:dir+mode+'-'+level+'-'+i+'.png',scale:'css'});
   await played;assert(info[1]==Math.min(level,3)&&info[3]<1&&info[4]<1&&info[5]>500&&info[6]&&info[7]&&info[8]&&info[10]&&info[11]>0&&info[11]<.5);
   await f.waitForSelector('.lmImpact223',{state:'detached'});
   assert.equal(await f.locator('.lmVersionStamp').innerText(),'v223');
  }));
 }
 assert.deepEqual(errs,[]);console.log('PASS');
 }catch(e){console.log(e.message.slice(0,400));for(const p of pages)console.log(await p.locator('#partyInfo').textContent(),await p.frames()[1]?.evaluate(()=>[window.trace,document.querySelector('.lmCentre strong')?.innerText]));process.exitCode=1}finally{await b.close()}
})();
