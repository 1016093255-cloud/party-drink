import {test,expect} from '@playwright/test';
test('体验版龙门三端牌桌',async({page})=>{
 test.setTimeout(120000);
 const errors=[];page.on('pageerror',e=>errors.push(e.stack));
 const names=['水哥','水勇','水毛','阿明'];
 await page.setViewportSize({width:390,height:844});
 await page.route('**/fixture.html',route=>route.fulfill({contentType:'text/html',body:'<meta name="viewport" content="width=device-width, initial-scale=1"><body></body>'}));
 await page.goto(new URL('stage209/fixture.html',process.env.PARTY_URL || 'http://127.0.0.1:4173/').href);
 await page.evaluate(async names=>{
  window.framesList=[];
  window.lmRoomAudio=new AudioContext();
  await lmRoomAudio.resume();
  window.starts=[];
  const stop=AudioBufferSourceNode.prototype.stop;
  window.canceled=0;
  AudioBufferSourceNode.prototype.stop=function(...args){canceled++;return stop.apply(this,args)};
  const start=AudioBufferSourceNode.prototype.start;
  AudioBufferSourceNode.prototype.start=function(at,...args){
   starts.push({at,length:this.buffer.duration,source:this});
   return start.call(this,at,...args)
  };
  window.canStartHub=()=>window.actor===0;
  window.partyPresent=()=>true;
  window.tableReady=()=>{};
  for(let me=0;me<4;me++){
   window.partyConfig={names,me,seed:12};
   const frame=document.createElement('iframe');
   frame.style='position:fixed;inset:0;width:100%;height:100%;border:none';
   frame.src='../stage209.html?v=217#table';
   window.playMove=a=>{
    const seat=window.actor;
    if(JSON.parse(a.value).t==='key')return;
    for(const child of framesList)child.applyMove({...a,seat})
   };
   await new Promise(resolve=>{frame.onload=resolve;document.body.append(frame)});
   framesList.push(frame.contentWindow);
  }
  for(const child of framesList){
   for(let seat=0;seat<4;seat++)child.applyMove({group:'hub',seat,value:JSON.stringify({t:'key',x:'fixture'})});
   child.applyMove({group:'hub',seat:0,value:JSON.stringify({t:'new',x:{id:'longmen',uid:'first',dealer:0,seats:[0,1,2],turn:0,score:[0,0,0],p:{hands:[[1,10,2,11,20,4,6,7,9,12,21,26,36,37],[5,14,23,32,8],[3,13,22]],by:[0,0,0],blasts:0,rev:0,single:[false,false,false],bottom:0,sips:1,passes:0}}})})
  }
 },names);
 const clients=page.frames().slice(1,4);
 async function click(i,name){
  await page.evaluate(i=>{window.actor=i;document.querySelectorAll('iframe').forEach((f,j)=>f.style.zIndex=j===i?2:1)},i);
  await clients[i].getByRole('button',{name,exact:true}).click({timeout:2500});
 }
 const c=clients[0];

 await expect(c.locator('.lmBack').first()).toBeAttached();
 await expect(c.locator('.lmPack')).toHaveCSS('background-image',/back.svg/);
 await page.evaluate(()=>document.querySelector('iframe').style.zIndex=5);
 await expect(c.locator('.lmShuffle')).toHaveCount(8);
 await page.waitForTimeout(90);
 await page.screenshot({path:'test-results/shuffle.jpg',scale:'css'});
 await page.waitForTimeout(730);
 await page.screenshot({path:'test-results/dealing.jpg',scale:'css'});
 // Each of the 3 seated players hears the same 14 passes. Last landing is at 1.788–1.808 s.
 expect(await page.evaluate(()=>starts.length)).toBe(42);
 expect(await page.evaluate(()=>[0,14,28].map(i=>Math.round(1000*(starts[i+13].at-starts[i].at))))).toEqual([1204,1184,1164]);

 await expect(c.locator('.lmBack')).toHaveCount(0);
 await page.evaluate(()=>document.querySelector('iframe').style.zIndex=5);
 await c.waitForTimeout(400);
 for(const [width,height] of [[390,796],[320,510],[844,342],[667,270],[390,796]]){
  await page.setViewportSize({width,height});
  await c.waitForTimeout(120);
  if(width===320)await page.screenshot({path:'test-results/small.jpg',scale:'css'});
  expect(await c.locator('.lmBoard').evaluate(e=>[...e.querySelectorAll('button')].every(b=>{
   const a=b.getBoundingClientRect();return a.left>=-1&&a.right<=innerWidth+1&&a.top>=0&&a.bottom<=innerHeight+1
  })),width+' layout').toBe(true);
 }
 await page.screenshot({path:'test-results/board.jpg',scale:'css'});
 await click(0,'设置');
 await click(0,'音效 开');
 await click(0,'特效 开');
 await expect(c.locator('.lmBoard')).toHaveClass(/still/);
 await click(0,'特效 关');await click(0,'音效 关');await click(0,'关闭');
 async function checkSplat(target,shot){
  await Promise.all(clients.map(async f=>{
   const impact=f.locator('.lmSplat[data-target="'+target+'"]');
   await f.waitForFunction(()=>document.querySelector('.lmSplat')!==null,null,{timeout:2500});
   expect(await impact.evaluate(el=>{
    const seat=document.querySelector('[data-seat="'+el.dataset.target+'"]').getBoundingClientRect();
    const r=el.getBoundingClientRect();
    return Math.abs(r.left+r.width/2-seat.left-seat.width/2)<2&&Math.abs(r.top+r.height/2-seat.top-seat.height/2)<2&&
     el.querySelectorAll('i').length===20&&getComputedStyle(el).pointerEvents==='none'&&!document.querySelector('.lmFlight.tomato');
   })).toBe(true)
  }));
  await page.waitForTimeout(145);
  await page.screenshot({path:'test-results/'+shot+'.jpg',scale:'css'});
  await Promise.all(clients.map(f=>expect(f.locator('.lmSplat')).toHaveCount(0)))
 }
 await click(0,'与水勇互动');await click(0,'🍅');
 await expect(c.locator('.lmFlight.tomato')).toHaveCount(1);
 await checkSplat(1,'tomato');
 for(const [icon,type] of [['🍻','cheers'],['🌹','rose'],['👍','like'],['💩','poop']]){
  if(type==='like')await page.setViewportSize({width:844,height:390});
  await click(0,'与水勇互动');
  await page.screenshot({path:'test-results/gifts.jpg',scale:'css'});
  await click(0,icon);
  await Promise.all(clients.map(async f=>{
   const hit=f.locator('.lmReaction.'+type+'[data-target="1"]');
   await hit.waitFor({state:'attached',timeout:2500});
   expect(await hit.evaluate(el=>{
    const a=el.getBoundingClientRect(),b=document.querySelector('[data-seat="1"]').getBoundingClientRect();
    return Math.abs(a.left+a.width/2-b.left-b.width/2)<2&&Math.abs(a.top+a.height/2-b.top-b.height/2)<2&&el.children.length>=12
   })).toBe(true)
  }));
  await page.waitForTimeout(290);
  await page.screenshot({path:'test-results/'+type+'.jpg',scale:'css'});
  await expect(c.locator('.lmReaction')).toHaveCount(0);
 }
 await page.setViewportSize({width:390,height:796});
 await page.waitForTimeout(160);
 await expect(c.locator('.lmHand button')).toHaveCount(14);
 const first=await c.locator('.lmHand button').first().boundingBox();
 expect(first.height/first.width).toBeCloseTo(1.716,2);
 const session=await page.context().newCDPSession(page);
 const touch=(type,x)=>session.send('Input.dispatchTouchEvent',{type,touchPoints:x?[{x:first.x+x,y:first.y+26}]:[]});
 await touch('touchStart',6);await touch('touchMove',29);await touch('touchEnd');
 await session.detach();
 await expect(c.locator('[aria-pressed=true]')).toHaveCount(2);
 await page.setViewportSize({width:844,height:390});
 await click(1,'与水哥互动');await click(1,'🍅');
 await click(0,'出牌');
 await checkSplat(0,'tomato-wide');
 await page.setViewportSize({width:390,height:796});
 for(const f of clients)await expect(f.locator('.lmPile img')).toHaveCount(2);
 await expect(clients[1].getByText('必须出炸')).toBeVisible();
 await click(1,'提示');await click(1,'出牌');
 for(const f of clients)await expect(f.locator('.lmCentre')).toContainText('两炸6');
 await expect(c.locator('.lmFlight.shell')).toHaveCount(1);
 expect(await c.locator('.lmCentre').evaluate(el=>el.getAnimations().some(a=>a.effect.getTiming().delay===395&&a.effect.getKeyframes()[0].transform==='none'))).toBe(true);
 await page.waitForTimeout(580);
 for(const f of clients)await expect(f.locator('.lmBlast b')).toHaveText('两炸6');
 await expect(c.locator('.lmBlast .ember')).toHaveCount(28);
 await page.screenshot({path:'test-results/burst.jpg',scale:'css'});
 await expect(c.locator('.lmBlast')).toHaveCount(0);
 await click(2,'过');
 for(const f of clients)await expect(f.locator('.lmBlast')).toHaveCount(0);
 await expect(c.locator('[data-seat="2"] .lmTrail')).toHaveText('过');
 await page.setViewportSize({width:844,height:342});
 await page.waitForTimeout(150);
 for(const f of clients)expect(await f.locator('.lmFelt').evaluate(table=>{
  const seats=[...table.querySelectorAll('.lmSeat')];
  return [...table.querySelectorAll('.lmTrail')].every(trail=>seats.every(seat=>{
   const a=trail.getBoundingClientRect(),b=seat.getBoundingClientRect();
   return a.right<=b.left||a.left>=b.right||a.bottom<=b.top||a.top>=b.bottom
  }))
 })).toBe(true);
 expect(await c.evaluate(()=>document.querySelector('.lmStatus strong').getBoundingClientRect().top-document.querySelector('.lmCentre strong').getBoundingClientRect().bottom)).toBeGreaterThan(1);
 await page.screenshot({path:'test-results/played.jpg',scale:'css'});
 await page.setViewportSize({width:390,height:796});
 await click(0,'过');
 await click(1,'提示');await click(1,'出牌');
 for(const f of clients)await expect(f.locator('.lmBoard .totals98')).toContainText('水勇 出完手牌');
 await page.waitForTimeout(500);
 await page.screenshot({path:'test-results/end.jpg',scale:'css'});
 await expect(c.locator('.lmRest img')).toHaveCount(15);
 await expect(c.locator('.totals98')).toContainText('最强炸弹');
 await click(1,'🏆 查看累计榜 ›');await expect(clients[1].locator('#board101')).toBeVisible();
 await click(1,'关闭');
 expect(errors).toEqual([]);
 await page.evaluate(()=>{for(const f of framesList){
  f.applyMove({group:'hub',seat:0,value:JSON.stringify({t:'new',x:{id:'longmen',dealer:0,turn:0,seats:[0,1,2,3],uid:'four',score:[0,0,0,0],p:{hands:[[1,2,3,4,5,6,7,8,9,10],[11,12],[13,14],[15,16]],single:[],bottom:0,blasts:0,by:[0,0,0,0],passes:0,rev:0}}})})
 }});
 await expect(c.locator('.lmSeat')).toHaveCount(4);
 // Mute during dealing, while all scheduled sources are still pending.
 const mute=await c.evaluate(()=>{
  const press=v=>document.querySelector(v).click();
  const n=parent.starts.length,old=parent.canceled;
  press('[data-v="config"]');press('[data-item="1"]');press('[data-item="1"]');press('.lmMenu .close');
  return [parent.canceled-old,parent.starts.length-n]
 });
 expect(mute[0]).toBeGreaterThan(0);
 expect(mute[1]).toBe(0);
 await page.evaluate(()=>document.querySelector('iframe').style.zIndex=5);await page.setViewportSize({width:667,height:270});
 await c.waitForTimeout(2300);
 await page.screenshot({path:'test-results/wide.jpg',scale:'css'});
 await page.setViewportSize({width:844,height:390});
 await page.waitForTimeout(200);
 await page.screenshot({path:'test-results/four.jpg',scale:'css'});
 await page.setViewportSize({width:667,height:270});
 expect(await c.locator('.lmBoard').evaluate(el=>el.getAnimations({subtree:true}).filter(a=>a.playState==='running').length)).toBe(0);
 await page.evaluate(()=>{for(const f of framesList){
  f.applyMove({group:'hub',seat:0,value:JSON.stringify({t:'new',x:{id:'longmen',dealer:0,turn:0,seats:[0,1,2,3],uid:'last-bomb',score:[0,0,0,0],p:{hands:[[1,10,19,28],[11,12],[13,14],[15,16]],single:[],bottom:0,blasts:0,by:[0,0,0,0],passes:0,rev:0,sips:1}}})})
 }});
 await click(0,'提示');await click(0,'出牌');
 await page.waitForTimeout(470);
 await expect(c.locator('.lmBlast b')).toHaveText('两炸2');
 await expect(c.locator('.lmVfxCanvas')).toHaveCount(1);
 expect(await c.evaluate(()=>window.__lmFx215Active)).toBeTruthy();
 const canvasPaint=await c.locator('.lmVfxCanvas').evaluate(el=>{
  const ctx=el.getContext('2d'),d=ctx.getImageData(0,0,el.width,el.height).data;
  let alpha=0;for(let i=3;i<d.length;i+=4)if(d[i]>8)alpha++;
  return {width:el.width,height:el.height,alpha};
 });
 expect(canvasPaint.width).toBeGreaterThan(0);
 expect(canvasPaint.height).toBeGreaterThan(0);
 expect(canvasPaint.alpha).toBeGreaterThan(100);
 await page.screenshot({path:'test-results/finishblast.jpg',scale:'css'});
 await expect(c.locator('.lmBlast')).toHaveCount(0);
 await page.setViewportSize({width:390,height:796});
 await page.evaluate(()=>{for(const f of framesList){
  f.applyMove({group:'hub',seat:0,value:JSON.stringify({t:'new',x:{id:'longmen',dealer:0,turn:0,seats:[0,1,2,3],uid:'epic',score:[0,0,0,0],p:{hands:[[1,10,19,28,36,37,38,39],[11,12],[13,14],[15,16]],single:[],bottom:0,blasts:0,by:[0,0,0,0],passes:0,rev:0,sips:1}}})})
 }});
 await click(1,'设置');await click(1,'特效 开');await click(1,'关闭');
 await click(0,'与水勇互动');await click(0,'🍅');
 await expect(clients[1].locator('.lmGiftLabel')).toHaveText('🍅');
 await expect(c.locator('.lmSplat')).toHaveCount(1);
 await expect(clients[1].locator('.lmSplat')).toHaveCount(0);
 await click(0,'提示');await click(0,'出牌');
 await expect(c.locator('.lmBlast.epic b')).toHaveText('六炸2');
 await expect(clients[1].locator('.lmBlast')).toHaveCount(0);
 for(const f of clients)await expect(f.locator('.lmCentre')).toContainText('六炸2');
 await expect(c.locator('.lmTransform')).toHaveText(['2','2','2','2']);
 await expect(clients[1].locator('.lmTransform')).toHaveCount(0);
 await page.waitForTimeout(450);
 await page.screenshot({path:'test-results/wild.jpg',scale:'css'});
 await page.waitForTimeout(480);
 await expect(c.locator('.lmTransform')).toHaveCount(0);
 await expect(c.locator('.lmPile img')).toHaveCount(8);
 await page.screenshot({path:'test-results/six.jpg',scale:'css'});
 // Exercise the other blast tiers and every five-card effect with legal opening hands.
 for(const [kind,h,level] of [
  ['炸弹',[1,10,19,36],1],['炸弹',[1,10,19,28,36],3],
  ['炸弹',[1,10,19,28,36,37],4],['炸弹',[1,10,19,28,36,37,38],5],
  ['三条',[1,10,19]],['顺子',[1,2,3,4,14]],['同花',[1,2,3,4,7]],['葫芦',[1,10,19,4,13]],['同花顺',[1,2,3,4,5]]
 ]){
  await page.evaluate(h=>{
   for(const f of framesList){
    const p={hands:[h,[6,8],[15,16]],single:[],bottom:0,blasts:0,by:[0,0,0],passes:0,rev:0,sips:1};
    f.applyMove({group:'hub',seat:0,value:JSON.stringify({t:'new',x:{id:'longmen',dealer:0,turn:0,seats:[0,1,2],uid:h.join('-'),score:[0,0,0],p}})});
   }
  },h);
  await click(0,kind);await click(0,'出牌');
  if(level){
   await expect(c.locator('.lmBlast.lmNova')).toHaveAttribute('data-level',String(level));
   await expect(c.locator('.lmBolt')).toHaveCount(level>=3?2:0);
   await expect(c.locator('.lmCrown')).toHaveCount(level>=4?1:0);
   await expect(c.locator('.lmOrbit')).toHaveCount(level>=5?1:0);
  }
  else {
   await expect(c.locator('.lmTitle')).toHaveText(kind);
   await expect(clients[1].locator('.lmRibbon')).toHaveCount(0);
   if(kind==='同花顺')await expect(c.locator('.lmCrown')).toHaveCount(1);
   await expect(c.locator('.lmGem')).toHaveCount(h.length);
  }
  await page.waitForTimeout(level?970:540);
  await page.screenshot({path:'test-results/fx'+(level||h.join('_'))+'.jpg',scale:'css'});
  await expect(c.locator('.totals98')).toBeVisible();
 }
 // A replay flag is reset before the queued DOM mount runs.
 const replay=await page.evaluate(async()=>{
  const f=framesList[0],n=starts.length;
  const p={hands:[[1,10,19,28],[6,8],[15,16]],single:[],bottom:0,blasts:0,by:[0,0,0],passes:0,rev:0,sips:1};
  f.replayingTable=true;
  f.applyMove({group:'hub',seat:0,value:JSON.stringify({t:'new',x:{id:'longmen',dealer:0,turn:0,seats:[0,1,2],uid:'restore',score:[0,0,0],p}})});
  f.replayingTable=false;
  await Promise.resolve();
  const deal=f.document.querySelectorAll('.lmBack').length;
  f.replayingTable=true;
  f.applyMove({group:'hub',seat:0,value:JSON.stringify({t:'poker',r:'restore',x:{op:'lay',k:[1,10,19,28],rev:0}})});
  f.replayingTable=false;
  await Promise.resolve();
  return [deal,starts.length-n,!!f.document.querySelector('.lmBlast'),!!f.document.querySelector('.totals98')]
 });
 expect(replay).toEqual([0,0,false,true]);
 expect(errors).toEqual([]);
});
