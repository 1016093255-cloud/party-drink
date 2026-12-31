// Run with node tests/room226.cjs [base URL]. Creates a temporary 3-player relay room.
const {chromium,devices}=require('@playwright/test'),assert=require('node:assert/strict');
const direct=process.argv.includes('--direct');
const base=process.argv[2]||'http://127.0.0.1:4283/',dir='test-results/226/',mode=base.startsWith('https')?'online':'local';
(async()=>{
 require('node:fs').mkdirSync(dir,{recursive:true});
 const b=await chromium.launch({executablePath:process.env.CHROME_BIN||chromium.executablePath()});
 const pages=[],errs=[];
 try{
 let invite;
 for(let i=0;i<3;i++){
  const p=await b.newPage({...i==2?{viewport:{width:1280,height:800}}:{...devices['iPhone 13'],viewport:{width:390,height:844}},permissions:['clipboard-read','clipboard-write']});
  p.setDefaultTimeout(15000);pages.push(p);
  p.on('pageerror',e=>{errs.push(e.message);console.log(e.message)});
  p.on('response',r=>{if(r.status()>=400)console.log('HTTP',r.status(),r.url().split('#')[0])});
  await p.addInitScript(()=>{
   const decode=Image.prototype.decode;
   window.decoded=new Set();
   Image.prototype.decode=async function(){
    await decode.call(this);
    if(this.src.includes('/stage225/assets/'))decoded.add(this.src);
   };
  });
  await p.goto(i?invite:base+'v226.html',{waitUntil:'domcontentloaded'});
  await p.click('#welcome106-yes');if(!i)await p.click('#online');
  await p.fill('#nick',['水哥','水勇','水毛'][i]);await p.click(direct?(i?'#joinRoom':'#createRoom'):'#relay');
  await p.waitForSelector('#waiting',{timeout:27000});
  if(!i){
   await p.click('#invite');invite=await p.evaluate(()=>navigator.clipboard.readText());
   assert(invite.startsWith(base+'v226.html?v=226#'+(direct?'room=':'join=')));
  }
  console.log('joined',i);
 }
 const host=pages[0];
 await host.waitForFunction(()=>document.querySelector('#seats').textContent.includes('3/10'));
 await host.click('#begin');
 await Promise.all(pages.map(p=>p.waitForSelector('#partyFrame')));
 const frames=pages.map(p=>p.frameLocator('#partyFrame'));
 await host.waitForTimeout(2300);
 await frames[0].locator('[data-do=cat][data-v="5"]').click();
 await host.waitForTimeout(1500);
 await frames[0].locator('[data-v="longmen"]').first().click();
 await frames[0].locator("[data-do=start]").waitFor();await host.waitForTimeout(1600); await frames[0].locator('[data-do=start]').click();
 for(let i=0;i<3;i++){
  await frames[i].locator('.lmFelt .lmVersionStamp').waitFor();
  const f=pages[i].frames()[1];
  console.log(i,f.url(),await f.evaluate(()=>document.querySelector('.lmVersionStamp').textContent));
  assert.equal(f.url(),base+'v226.html?v=226#table');
  await pages[i].waitForFunction(()=>navigator.serviceWorker.controller?.scriptURL.endsWith('sw.js?v=226'));
 }
 await host.waitForTimeout(2150);
 await pages[1].screenshot({path:dir+mode+'-room.png',scale:'css'});
 console.log('room passed');

 const clients=pages.map(p=>p.frames()[1]);
 for(const f of clients)await f.evaluate(()=>{
  if(decoded.size!==17)throw Error("Gift predecode failed: "+decoded.size);
  window.giftLog={voices:0,impacts:0,hits:[],sounds:0};
  const audio=parent.lmRoomAudio,create=audio.createBufferSource.bind(audio);
  audio.createBufferSource=()=>{
   const source=create(),start=source.start.bind(source);
   source.start=(...args)=>{if(Math.abs(source.buffer.duration-.46)<.001)giftLog.sounds++;return start(...args)};
   return source;
  };
  window.oldSpeak=speechSynthesis.speak;speechSynthesis.speak=()=>giftLog.voices++;
  new MutationObserver(records=>{for(const record of records)for(const node of record.addedNodes)if(node.className==='lmImpact223')giftLog.impacts++}).observe(document.body,{childList:true,subtree:true});
 });
 const counts=()=>Promise.all(clients.map(f=>f.locator('.lmSeat small').allTextContents()));
 const before=await counts();
 for(const sender of [0,2]){
  const to=sender===0?2:0;
  const items=['tomato','beer','rose',null,'poop','bomb','cow','sheep','fish'];
  let count=sender?8:0;
  for(const j of [6,7,8,0,1,2,4,5]){
   const key=items[j];count++;
   const frame=clients[sender];
   await frame.locator('[data-seat="'+to+'"] .lmGive').click();
   await frame.locator('.giving[open]').waitFor();
   if(j===6){
    const layout=await frame.locator('.giving [data-item]').evaluateAll(nodes=>nodes.map(n=>{
     const b=n.getBoundingClientRect(),tag=n.querySelector('span')?.getBoundingClientRect();
     return [+n.dataset.item,b.top,b.width,b.height,!tag||tag.width<=b.width&&tag.height<20];
    }));
    assert.deepEqual(layout.map(v=>v[0]),[0,1,5,2,6,7,8,4]);
    assert(new Set(layout.map(v=>v[1])).size===2&&layout.every(v=>v[2]>=44&&v[3]>=44&&v[4]));
   }
   if(j===6)await pages[sender].screenshot({path:dir+mode+'-menu-'+sender+'.png',scale:'css'});
   await frame.locator('[data-item="'+j+'"]').click();
   await Promise.all(clients.map(async(f,i)=>{
    const sel='.roomGift225[data-gift="'+key+'"]';
    await f.waitForSelector(sel+'[data-phase=flight]',{timeout:5500});
    await f.waitForSelector(sel+'[data-phase=hit]',{timeout:2000});
    await pages[i].waitForTimeout(key==='bomb'?35:key==='sheep'?408:138);
    if(j>=6){
     const text=await f.locator('.giftWords225').innerText();
     assert.equal(text,['水牛勇','2027 新年快乐','水鱼毛'][j-6]);
     assert(await f.evaluate(()=>{
      const r=document.querySelector('.giftWords225').getBoundingClientRect(),felt=document.querySelector('.lmFelt').getBoundingClientRect();
      return r.left>=felt.left&&r.right<=felt.right&&r.top>felt.top&&r.bottom<felt.bottom;
     }));
    }
    const result=await f.evaluate(({sel,to})=>{
     const c=document.querySelector(sel),r=c.getBoundingClientRect(),b=document.querySelector('[data-seat="'+to+'"]').getBoundingClientRect();
     const data=c.getContext('2d').getImageData(0,0,c.width,c.height).data;
     const pixels=data.filter((v,k)=>k%4===3&&v>30).length;
     const delta=Math.hypot(r.left+r.width/2-b.left-b.width/2,r.top+r.height/2-b.top-b.height/2);
     return [pixels,delta,giftLog.sounds,giftLog.impacts,giftLog.voices];
    },{sel,to});
    console.log(sender,key,i,...result);
    assert(result[0]>500&&result[1]<4&&result[2]===count&&!result[3]&&!result[4]);
    await pages[i].screenshot({path:dir+mode+'-'+sender+'-'+key+'-'+i+'.png',scale:'css'});
    if(key==='bomb')await f.waitForSelector(sel+'[data-frame="4"]',{timeout:1200});
   }));
   assert.deepEqual(await counts(),before);
   await host.waitForTimeout(1100);
  }
 }
 for(const f of clients)await f.evaluate(()=>{speechSynthesis.speak=oldSpeak});
 console.log('GIFTS PASS');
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
    return [get('.lmCentre strong').textContent,get('.lmImpact223').dataset.level,Math.round(r.width),Math.abs(r.left+r.width/2-a.left-a.width/2),Math.abs(r.top+r.height/2-a.top-a.height/2),color,get('.lmBlast')===null, r.bottom<=a.bottom+1,performance.getEntriesByType('resource').some(x=>x.name.includes('impact.webp?v=226')),parent.lmRoomAudio?.state,trace.includes("drop"),heard[0]];
   });
   console.log(i,info.join(' '));
   if(level===3)await p.waitForTimeout(i===0?75:i===1?158:45);await p.screenshot({path:dir+mode+'-'+level+'-'+i+'.png',scale:'css'});
   await played;assert(info[1]==Math.min(level,3)&&info[3]<1&&info[4]<1&&info[5]>500&&info[6]&&info[7]&&info[8]&&info[10]&&info[11]>0&&info[11]<.5);
   await f.waitForSelector('.lmImpact223',{state:'detached'});
   assert.equal(await f.locator('.lmVersionStamp').innerText(),'v226');
  }));
 }
 assert.deepEqual(errs,[]);console.log('PASS');
 }catch(e){console.log(e.message.slice(0,400));for(const p of pages)console.log(await p.locator('#partyInfo').textContent(),await p.frames()[1]?.evaluate(()=>[window.trace,document.querySelector('.lmCentre strong')?.innerText]));process.exitCode=1}finally{await b.close()}
})();
