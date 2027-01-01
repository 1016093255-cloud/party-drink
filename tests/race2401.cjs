const {webkit,devices}=require('@playwright/test'),assert=require('node:assert/strict'),fs=require('fs');
const base=process.argv[2]||'http://127.0.0.1:4283/',dir='test-results/240.1/'+(base.startsWith('https')?'online':'local');
fs.mkdirSync(dir,{recursive:true});
(async()=>{
 const b=await webkit.launch({executablePath:webkit.executablePath()});
 try{
 const p=await b.newPage({...devices['iPhone 13'],viewport:{width:390,height:844}});
 const errors=[];p.on('pageerror',e=>errors.push(e.message));p.on('console',m=>{if(m.type()==='error')console.log(m.text().slice(0,120))});
 await p.goto(base+'v240.1.html?v=240.1',{waitUntil:'domcontentloaded'});
 await p.click('#welcome106-yes');
 await p.evaluate(()=>{
  const names=['水哥','水勇','水毛','阿杰','小鹿','老陈','阿珍','小林','小满','大熊'];
  window.partyConfig={me:0,names,seed:234};window.tableReady=()=>{};window.playMove=()=>{};window.partyPresent=()=>true;window.canStartHub=()=>true;
  document.querySelector('#partyBar').hidden=false;document.querySelector('#partyInfo').textContent='模拟房 · 水哥 · 10 人';
  let f=document.createElement('iframe');f.id='partyFrame';f.src='./v240.1.html?v=240.1#table';document.body.append(f)
 });
 const f=await (await p.waitForSelector('#partyFrame')).contentFrame();
 const shot=name=>p.screenshot({path:dir+'/'+name+'.png',scale:'css'});
 await f.waitForFunction(()=>typeof window.applyMove==='function'&&window.Race240&&document.querySelector('#hub .rail'));
 await f.evaluate(async()=>{
  await Race240.preload();
  const seats=Array.from({length:10},(_,i)=>i);
  const answers=seats.map(i=>({pick:i===9?null:i%6}));
  const msg=(t,x)=>window.applyMove({group:'hub',seat:0,value:JSON.stringify({t,x,r:'race-test'})});
  window.playTest=(at)=>{msg('new',{id:'race',dealer:0,uid:'race-test',seats,alive:seats,mode:0,answers});msg('end',{order:[3,2,4,0,5,1],startAt:at,answers})};
 });
 await shot('lobby');
 const fast=process.argv.includes('--frames');
 if(!fast){
 const results=await f.evaluate(()=>new Promise(resolve=>{
  const start=Date.now(),read=()=>document.querySelector('.rcScene strong')?.textContent;
  let gate,contact,award,frames=0;
  playTest(start);
  function frame(){
   const label=read(),t=performance.now();frames++;

   if(document.querySelector('.rcTitle')&&!award)award=t;
   if(document.querySelector('.rcBill'))return resolve({seconds:(contact-gate)/1000,awardDelay:award-contact,frames});
   requestAnimationFrame(frame)
  }
  const proto=CanvasRenderingContext2D.prototype,draw=proto.drawImage,fill=proto.fillRect;
  // Record both boundaries in the drawing calls, before the frame is presented.
  let line=Infinity;
  proto.fillRect=function(x,y,w,h,...rest){if(this.canvas.closest('.rcScene')&&w===5&&h<10)line=Math.min(line,x);return fill.call(this,x,y,w,h,...rest)};
  proto.drawImage=function(im,x,y,w,h,left,top,width,height){
   if(!gate&&im.width===840&&read()==='开闸加速')gate=performance.now();
   if(!contact&&im.width===840&&this.canvas.closest('.rcScene')&&line!==Infinity){
    const idx=Math.round(y/185)*2+(x?1:0),nose=left+[365.5,368.5,356.5,345.5,350.5,351.5][idx]*width/420;
    if(nose>=line-.00001)contact=performance.now()
   }
   return draw.apply(this,arguments)
  };
  frame()
 }));
 console.log(results);assert(results.seconds>13.8&&results.seconds<14.2&&results.awardDelay>=0)
 }
 await f.evaluate(()=>{
  Date.now=()=>window.at;window.at=0;playTest(0);
 });
 for(const [name,ms] of Object.entries({gate:2050,curve:6820,sprint:12800,late:14950,before:15800,touch:16000,burst:16160,after:16500,end:17350})){
  await f.evaluate(t=>window.at=t,ms);await f.evaluate(()=>new Promise(ok=>requestAnimationFrame(()=>requestAnimationFrame(()=>ok()))));await p.waitForTimeout(ms===17350?700:280);
  await shot(name);
  assert.equal(await f.locator('.rcTitle').count(),Number(ms>16000));
 }
 const box=await f.locator('.actionDock').boundingBox();console.log(box,errors);assert(box.y+box.height<844);assert.deepEqual(errors,[]);
 await f.locator('.actionDock [data-do=home]').click();await p.waitForTimeout(950);await shot('lobby');
 }finally{await b.close()}
})()
