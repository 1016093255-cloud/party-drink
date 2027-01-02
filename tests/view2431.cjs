const {webkit}=require('@playwright/test'),assert=require('node:assert/strict'),fs=require('fs');
const base=process.argv[2]||'http://127.0.0.1:4283/',dir='test-results/2431/'+(base.startsWith('https')?'online':'local')+'/';
fs.mkdirSync(dir,{recursive:true});
(async()=>{const b=await webkit.launch(),p=await b.newPage({isMobile:true,hasTouch:true,deviceScaleFactor:2,viewport:{width:390,height:844}});try{
 p.setDefaultTimeout(8000);
 const err=[];p.on('pageerror',e=>{console.log(e.message);err.push(e.message)});
 const q=s=>p.locator(s),tap=k=>q('[data-view='+k+']').tap(),wait=n=>p.waitForTimeout(n),size=async(width,height)=>{await p.setViewportSize({width,height});await wait(300)};
 async function shot(f){
 await wait(170);
 const data=await p.evaluate(()=>{let rect=s=>document.querySelector(s).getBoundingClientRect(),c=document.querySelector('.wDisk canvas');return [innerWidth,rect('.wSpace').width,rect('.wSpace').height,rect('.wDisk').width,c.width,rect('.wLegal').bottom,rect('.wRuby').top,rect('.wSpace').top,document.documentElement.scrollHeight]});
 console.log(f,data.join(' '));await p.screenshot({path:dir+f+'.png',scale:'css'});
 assert(Math.abs(data[3]*2-data[4])<2);assert(data[5]<=p.viewportSize().height+1);assert(data[6]>=data[7]-1)
 }
 await p.goto(base+'v243.1.html?v=243.1',{waitUntil:'domcontentloaded'});await p.click('#welcome106-yes');await p.click('[data-do=pick][data-v=wheel]');await q('.wLoaded').waitFor();
 await shot('phone');await tap('expand');await tap('more');await tap('more');await shot('zoom');
 await size(820,1180);await shot('tablet');await size(1024,768);for(let i=0;i<4;i++)await tap('more');await shot('wide');
 await size(390,844);assert.equal(await q('.wTools output').first().textContent(),'120%');await size(1024,768);assert.equal(await q('.wTools output').first().textContent(),'140%');
 await tap('reset');await tap('large');await shot('full');assert.equal((await q('.wPanel').boundingBox()).y,0);
 await p.evaluate(()=>{let seq=[.33,.66,.9];const orig=crypto.getRandomValues.bind(crypto);crypto.getRandomValues=a=>{if(seq.length&&a instanceof Uint32Array){a[0]=Math.floor(seq.shift()*4294967296);return a}return orig(a)}});
 await q('[data-w=spin]').tap();await wait(1100);await p.screenshot({path:dir+'chase.png',scale:'css'});await q('.wWon').waitFor();await p.screenshot({path:dir+'lit.png',scale:'css'});await wait(1100);await shot('question');
 await q('[data-w=change]').tap();await q('[data-w=confirm]').tap();await tap('large');await size(390,844);await tap('expand');await tap('reset');await shot('back');
 for(let i=0;i<3;i++)await tap('less');
 assert.equal(await q('.wTools output').first().textContent(),'75%');await tap('reset');
 await tap('more');await tap('more');await wait(3700);assert.equal(await q('[data-view=more]').isVisible(),false);
 const d=await q('.wDisk').boundingBox();
 await p.mouse.move(d.x+d.width*.24,d.y+d.height*.2);await p.mouse.down();await p.mouse.move(d.x+d.width*.6,d.y+d.height*.12,{steps:7});await p.mouse.up();
 await q('.wMoving').waitFor();await q('.wWon').waitFor();await p.reload({waitUntil:'domcontentloaded'});
 if(await q('#welcome106-yes').isVisible())await p.click('#welcome106-yes');
 await p.click('[data-do=pick][data-v=wheel]');await q('.wLoaded').waitFor();
 assert.equal(await q('.wTools output').first().textContent(),'120%');
 await size(1440,1000);assert.equal(await q('.wTools output').first().textContent(),'100%');
 for(let i=0;i<6;i++)await tap('more');await shot('desktop');await tap('reset');
 assert.deepEqual(err,[]);console.log('PASS')
 }finally{await b.close()}})()
