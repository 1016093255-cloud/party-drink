const {webkit,devices}=require('@playwright/test'),assert=require('node:assert/strict'),fs=require('fs');
const base=process.argv[2]||'http://127.0.0.1:4283/',dir='test-results/244/'+(base.startsWith('https')?'online':'local')+'/';
fs.mkdirSync(dir,{recursive:true});
(async()=>{const b=await webkit.launch(),p=await b.newPage({...devices['iPhone 13'],viewport:{width:390,height:844}});try{
p.setDefaultTimeout(4800);p.on('pageerror',e=>console.log(e.message,e.stack?.slice(0,200)));const q=s=>p.locator(s),tap=s=>q(s).first().click(),wait=n=>p.waitForTimeout(n),shot=f=>p.screenshot({path:dir+f+'.png',scale:'css'});
await p.goto(base+'v244.html?v=244',{waitUntil:'domcontentloaded'});await tap('#welcome106-yes');await wait(1800);await shot('home');let games=[];
for(const i of [0,2,4,5]){await tap('[data-do=cat][data-v="'+i+'"]');const a=await q('.tile').evaluateAll(es=>es.map(e=>e.dataset.v));games.push(...a);console.log(i,a.join(','))}
await wait(1200);await shot('poker');assert.equal(new Set(games).size,26);assert.equal(games.filter(i=>i!=='scoreboard').length,25);assert.equal(await q('[data-do=cat]').count(),4);assert(games.includes('memory'));assert(!games.some(i=>'speed likely drawguess describeguess quickbuzz memorymulti kings gate vote duo task match mail pick pulse line mind date'.split(' ').includes(i)));assert.equal(await q('[data-v=niuniu]').count(),1);await tap('[data-v=niuniu]');await wait(400);await shot('before');
await tap('[data-bf=deal]');await wait(1200);await shot('start');await tap('[data-bf=open]');await wait(1100);await shot('mine');await tap('[data-player="1"]');await tap('[data-bf=open]');await wait(1500);await shot('bill');console.log(await q('.bfBill').innerText());
}finally{await b.close()}})()
