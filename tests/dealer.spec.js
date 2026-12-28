import {test,expect} from '@playwright/test';
test('三端指定换庄、续庄、再换回',async({page})=>{
 const names=['水哥','水勇','水毛'];
 await page.setViewportSize({width:390,height:844});
 await page.route('**/fixture.html',route=>route.fulfill({contentType:'text/html',body:'<body></body>'}));
 await page.goto(new URL('fixture.html',process.env.PARTY_URL || 'http://127.0.0.1:4173/').href);
 await page.evaluate(async names=>{
  window.framesList=[];
  window.canStartHub=()=>window.actor===0;
  window.partyPresent=()=>true;
  window.tableReady=()=>{};
  for(let me=0;me<3;me++){
   window.partyConfig={names,me,seed:12};
   const frame=document.createElement('iframe');
   frame.style='position:fixed;inset:0;width:100%;height:100%;border:none';
   frame.src='./index.html?v=188#table';
   window.playMove=a=>{
    const seat=window.actor;
    if(JSON.parse(a.value).t==='key')return;
    for(const child of framesList)child.applyMove({...a,seat})
   };
   await new Promise(resolve=>{frame.onload=resolve;document.body.append(frame)});
   framesList.push(frame.contentWindow);
  }
  for(const child of framesList){
   for(let seat=0;seat<3;seat++)child.applyMove({group:'hub',seat,value:JSON.stringify({t:'key',x:'fixture'})});
   child.applyMove({group:'hub',seat:0,value:JSON.stringify({t:'new',x:{id:'maida',uid:'initial',dealer:0,mode:0,seats:[0,1,2],turn:0,score:[0,0,0],p:{bank:0,rev:0,bets:{},dice:[],shaken:false,opened:false,base:1}}})})
  }
 },names);
 const clients=page.frames().slice(1);
 async function click(i,name){
  await page.evaluate(i=>{window.actor=i;document.querySelectorAll('iframe').forEach((f,j)=>f.style.zIndex=j===i?2:1)},i);
  await clients[i].getByRole('button',{name,exact:true}).click({timeout:2500});
 }
 async function play(i){
  for(const c of clients)await expect(c.locator('.bank105')).toContainText(names[i]+' 坐庄',{timeout:1500});
  await click(i,'摇骰');
  for(let j=0;j<3;j++)if(j!==i)await click(j,'买小 1倍');
  await click(i,'开骰');
  const results=await Promise.all(clients.map(c=>c.locator('.maidaShakeTable178 img').evaluateAll(a=>a.map(x=>x.alt))));
  expect(results[0]).toHaveLength(3);
  expect(results).toEqual(Array(3).fill(results[0]));
 }
 await play(0);
 await click(0,'换庄');await click(0,'取消');
 await click(0,'换庄');await click(0,'水毛');
 await expect(clients[0].locator('.bank105')).toContainText('水哥 坐庄');
 await click(0,'新庄开局');await play(2);
 await click(2,'继续开');await play(2);
 await click(2,'换庄');await click(2,'水哥');await click(2,'新庄开局');await play(0);
});

