const {webkit,devices}=require('@playwright/test'),assert=require('node:assert/strict'),fs=require('fs');
const base=process.argv[2]||'http://127.0.0.1:4283/',dir='test-results/244/'+(base.startsWith('https')?'online':'local')+'/';
fs.mkdirSync(dir,{recursive:true});
(async()=>{const b=await webkit.launch(),p=await b.newPage({...devices['iPhone 13'],viewport:{width:390,height:844}});try{
p.setDefaultTimeout(4800);p.on('pageerror',e=>console.log(e.message,e.stack?.slice(0,200)));const q=s=>p.locator(s),tap=s=>q(s).first().click(),wait=n=>p.waitForTimeout(n),shot=f=>p.screenshot({path:dir+f+'.png',scale:'css'});
await p.goto(base+'v244.html?v=244',{waitUntil:'domcontentloaded'});await tap('#welcome106-yes');await wait(500);
await tap('[data-do=cat][data-v="5"]');await tap('[data-v=niuniu]');await wait(350);
 // Feed only the shuffle deterministic cards for the tie and split screenshots.
 await q('.bfTable').evaluate(()=>{
 const first=[25,13,34,19,15,12,0,8,6,2];
 const target=[...first,...Array.from({length:52},(_,i)=>i).filter(i=>!first.includes(i))];
 const a=Array.from({length:52},(_,i)=>i),seq=[];
 for(let i=51;i;i--){const j=a.indexOf(target[i]);seq.push(Math.floor((j+.25)/(i+1)*4294967296));[a[i],a[j]]=[a[j],a[i]]}
 const orig=crypto.getRandomValues.bind(crypto);
 crypto.getRandomValues=b=>{if(seq.length&&b instanceof Uint32Array&&b.length===1){b[0]=seq.shift();return b}return orig(b)}
 });

await tap('[data-bf=deal]');await wait(1000);await shot('covered');
for(let i=0;i<4;i++){
 if(i===3){await wait(300);await shot('three')}
 await tap('.bfMine [data-pos="'+i+'"]');await wait(265)
}
const box=await q('.bfMine [data-pos="4"]').boundingBox();
await p.mouse.move(box.x+box.width/2,box.y+box.height/2);await p.mouse.down();await p.mouse.move(box.x+box.width/2,box.y-10,{steps:6});await p.mouse.up();
await q('.bfMine.split').waitFor();await shot('gather');await wait(670);await shot('badge');console.log(await q('.bfLabels').innerText());assert.match(await q('.bfLabels').innerText(),/20/);
}finally{await b.close()}})()
