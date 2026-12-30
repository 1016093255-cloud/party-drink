// Run with node tests/impact223.cjs [base URL]. Only the parent transport is simulated.
const {webkit,devices}=require('@playwright/test');
const assert=require('node:assert/strict'),fs=require('node:fs');
const base=process.argv[2]||'http://127.0.0.1:4283/';
const dir='test-results/'+(base.startsWith('https')?'online':'local')+'-webkit';
(async()=>{
 fs.mkdirSync('test-results',{recursive:true});
 const browser=await webkit.launch();
 try{
  const page=await browser.newPage({...devices['iPhone 13'],viewport:{width:390,height:844}});
  page.on('pageerror',e=>console.log('error',e.message));
  page.setDefaultTimeout(12000);
  await page.route('**/fixture223.html',r=>r.fulfill({contentType:'text/html',body:'<meta name="viewport" content="width=device-width,initial-scale=1"><body></body>'}));
  await page.goto(base+'fixture223.html');
  await page.evaluate(async()=>{
   window.partyConfig={names:['水哥','水勇','水毛'],me:0,seed:12};
   window.canStartHub=window.partyPresent=()=>true;
   window.tableReady=()=>{};
   const el=document.createElement('iframe');
   el.style='position:fixed;inset:0;border:0;width:100%;height:100%';
   el.src='./v223.html?v=223#table';
   window.playMove=a=>{if(JSON.parse(a.value).t!=='key')el.contentWindow.applyMove({...a,seat:0})};
   await new Promise(r=>{el.onload=r;document.body.append(el)});
  });
  const f=page.frames()[1];
  for(const [name,hand] of [['两炸5',[4,13,22,31]],['两炸3',[2,11,20,29]],['三炸6',[5,14,23,32,36]],['六炸2',[1,10,19,28,36,37,38,39]]]){
   await f.evaluate(({name,hand})=>{
    const p={hands:[hand,[6,8],[15,16]],single:[],bottom:0,blasts:0,by:[0,0,0],passes:0,rev:1,sips:1};
    window.applyMove({group:'hub',seat:0,idx:0,value:JSON.stringify({t:'new',x:{id:'longmen',dealer:0,turn:0,seats:[0,1,2],uid:name,score:[0,0,0],p}})});
   },{name,hand});
   await f.getByText('v223',{exact:true}).waitFor();
   await page.waitForTimeout(2100);
   for(const button of ['炸弹','出牌'])await f.getByRole('button',{name:button,exact:true}).click();
   await f.waitForFunction(()=>document.querySelector('.lmImpact223[data-phase=burst]'));
   await page.screenshot({path:dir+'-'+name+'.png',scale:'css'});
   const result=await f.evaluate(()=>{
    const el=document.querySelector('.lmImpact223 canvas'),ctx=el.getContext('2d'),d=ctx.getImageData(0,0,el.width,el.height).data;
    let gold=0,clear=0;
    for(let i=0;i<d.length;i+=4){
     if(d[i]>225&&d[i+1]>150&&d[i+3]>120)gold++;
     if(!d[i+3])clear++;
    }
    const rect=s=>document.querySelector(s).getBoundingClientRect(),a=rect('.lmFelt'),r=rect('.lmImpact223');
    return {name:document.querySelector('.lmCentre strong').innerText,gold,clear,center:Math.hypot(r.left+r.width/2-a.left-a.width/2,r.top+r.height/2-a.top-a.height/2),inside:r.bottom<=a.bottom,old:!!document.querySelector('.lmBlast')};
   });
   console.log(result);
   assert(result.name.includes(name)&&result.gold>300&&result.clear>500&&result.center<1&&result.inside&&!result.old);
   const replay=await f.getByRole('button',{name:'再来一局'}).boundingBox();
   const layer=await f.locator('.lmImpact223').boundingBox();
   assert(layer.y+layer.height<=replay.y);
   await f.waitForSelector('.lmImpact223',{state:'detached'});
  }
 }finally{await browser.close()}
})();
