import {test,expect} from '@playwright/test';
test('龙门三端牌桌',async({page})=>{
 const errors=[];page.on('pageerror',e=>errors.push(e.stack));
 const names=['水哥','水勇','水毛','阿明'];
 await page.setViewportSize({width:390,height:844});
 await page.route('**/fixture.html',route=>route.fulfill({contentType:'text/html',body:'<meta name="viewport" content="width=device-width, initial-scale=1"><body></body>'}));
 await page.goto(new URL('fixture.html',process.env.PARTY_URL || 'http://127.0.0.1:4173/').href);
 await page.evaluate(async names=>{
  window.framesList=[];
  window.canStartHub=()=>window.actor===0;
  window.partyPresent=()=>true;
  window.tableReady=()=>{};
  for(let me=0;me<4;me++){
   window.partyConfig={names,me,seed:12};
   const frame=document.createElement('iframe');
   frame.style='position:fixed;inset:0;width:100%;height:100%;border:none';
   frame.src='./index.html?v=205#table';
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
 await expect(c.locator('.lmBack')).toHaveCount(0);
 await page.evaluate(()=>document.querySelector('iframe').style.zIndex=5);
 await c.waitForTimeout(400);
 for(const [width,height] of [[390,796],[320,510],[844,342],[667,270],[390,796]]){
  await page.setViewportSize({width,height});
  await c.waitForTimeout(120);
  expect(await c.locator('.lmBoard').evaluate(e=>[...e.querySelectorAll('button')].every(b=>{
   const a=b.getBoundingClientRect();return a.left>=-1&&a.right<=innerWidth+1&&a.top>=0&&a.bottom<=innerHeight+1
  })),width+' layout').toBe(true);
 }
 await page.screenshot({path:'test-results/board.jpg',scale:'css'});
 const first=await c.locator('.lmHand button').first().boundingBox();
 expect(first.height/first.width).toBeCloseTo(1.716,2);
 const session=await page.context().newCDPSession(page);
 const touch=(type,x)=>session.send('Input.dispatchTouchEvent',{type,touchPoints:x?[{x:first.x+x,y:first.y+26}]:[]});
 await touch('touchStart',6);await touch('touchMove',29);await touch('touchEnd');
 await session.detach();
 await expect(c.locator('[aria-pressed=true]')).toHaveCount(2);
 await click(0,'出牌');
 for(const f of clients)await expect(f.locator('.lmPile img')).toHaveCount(2);
 await expect(clients[1].getByText('必须出炸')).toBeVisible();
 await click(1,'提示');await click(1,'出牌');
 for(const f of clients)await expect(f.locator('.lmCentre')).toContainText('两炸6');
 await page.waitForTimeout(370);
 for(const f of clients)await expect(f.locator('.lmBlast b')).toHaveText('两炸6');
 await expect(c.locator('.lmBlast .ember')).toHaveCount(28);
 await page.screenshot({path:'test-results/burst.jpg',scale:'css'});
 await click(2,'过');await click(0,'过');
 await click(1,'提示');await click(1,'出牌');
 for(const f of clients)await expect(f.locator('.lmBoard .totals98')).toContainText('水勇 出完手牌');
 await page.waitForTimeout(500);
 await page.screenshot({path:'test-results/end.jpg',scale:'css'});
 expect(errors).toEqual([]);
 await page.evaluate(()=>{for(const f of framesList){
  f.applyMove({group:'hub',seat:0,value:JSON.stringify({t:'new',x:{id:'longmen',dealer:0,turn:0,seats:[0,1,2,3],uid:'four',score:[0,0,0,0],p:{hands:[[1,2,3,4,5,6,7,8,9,10],[11,12],[13,14],[15,16]],single:[],bottom:0,blasts:0,by:[0,0,0,0],passes:0,rev:0}}})})
 }});
 await expect(c.locator('.lmSeat')).toHaveCount(4);
 await page.evaluate(()=>document.querySelector('iframe').style.zIndex=5);await page.setViewportSize({width:667,height:270});
 await c.waitForTimeout(1800);
 await page.screenshot({path:'test-results/wide.jpg',scale:'css'});
 expect(await c.locator('.lmBoard').evaluate(el=>el.getAnimations({subtree:true}).filter(a=>a.playState==='running').length)).toBe(0);
 await page.evaluate(()=>{for(const f of framesList){
  f.applyMove({group:'hub',seat:0,value:JSON.stringify({t:'new',x:{id:'longmen',dealer:0,turn:0,seats:[0,1,2,3],uid:'last-bomb',score:[0,0,0,0],p:{hands:[[1,10,19,28],[11,12],[13,14],[15,16]],single:[],bottom:0,blasts:0,by:[0,0,0,0],passes:0,rev:0,sips:1}}})})
 }});
 await click(0,'提示');await click(0,'出牌');
 await page.waitForTimeout(470);
 await expect(c.locator('.lmBlast b')).toHaveText('两炸2');
 await page.screenshot({path:'test-results/finishblast.jpg',scale:'css'});
 await expect(c.locator('.lmBlast')).toHaveCount(0);
 expect(errors).toEqual([]);
});
