const assert=require('node:assert/strict'),vm=require('node:vm'),fs=require('node:fs');
let now=0,run;
const ctx={window:{},document:{addEventListener(){}},Image:class{},clearInterval(){},setInterval(f){run=f},Date:{now:()=>now}};
vm.runInNewContext(fs.readFileSync('pass242.js','utf8').replace('window.Pass242={','window.Pass242={duration,pick,'),ctx);
const api=ctx.window.Pass242;
for(const [mode,lo,hi] of [[0,15,60],[1,12,40],[2,30,90]]){
 for(const [uid,value] of [['00000000',lo],['ffffffff',hi]])assert.equal(api.duration({uid,mode}),value*1000);
 for(const n of [2,3,4,6,10]){
  const r={uid:'80000000',mode,turn:1,start:0,dealer:0,seats:Array.from({length:n},(_,j)=>j)};
  now=0;
  let log=[];
  api.init(r,{me:0,present:()=>true,current:()=>true,send:(t,x)=>log.push([t,x])});
  r.last=2%n;
  for(let i=0;i<200;i++){
   assert.equal(api.pick(r,()=>true,2%n),n===2?0:undefined);
   assert.equal(api.pick(r,()=>true,'next'),n<=3?0:3);
   const rnd=api.pick(r,()=>true,'random');assert(rnd!==1&&(n===2||rnd!==2));
   assert.equal(api.pick(r,j=>[1,r.last].includes(j),'random'),r.last);
   assert.equal(api.pick({...r,mode:mode|4},()=>true,r.last),r.last)
  }
  now=api.duration(r)-1;api.step(r,1,'fuse242Ask',{rev:0,to:0});run();
  const [t,x]=log.shift();assert(!api.step(r,1,t,x));assert(api.step(r,0,t,x));assert.equal(r.turn,0);
  now++;api.step(r,0,'fuse242Ask',{rev:1,to:'random'});run();
  assert(api.step(r,0,...log.shift()));assert.equal(r.cups[0],0);
  assert(!api.step(r,0,t,x));assert(!api.step(r,0,'fuse242Confirm',{rev:1,to:null}))
 }
}
console.log('PASS ranges, direct/random/next, two left, late transfer, duplicate verdict')
