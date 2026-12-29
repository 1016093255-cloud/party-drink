const test=require('node:test'),assert=require('node:assert/strict'),vm=require('node:vm'),fs=require('node:fs');
const window={};let seed=204;
const random=n=>((seed=Math.imul(seed,1664525)+1013904223>>>0)%n);
vm.runInNewContext(fs.readFileSync('longmen104.js','utf8'),{window,document:{addEventListener(){},getElementById:()=>null,querySelector:()=>null}});
const api=window.makeLongmen104({nm:String,range:n=>Array.from({length:n},(_,i)=>i),shuffle:a=>{
 for(let i=a.length-1;i;i--){const j=random(i+1);[a[i],a[j]]=[a[j],a[i]]}return a
}});
const opts=(hand,last={kind:1,score:19})=>api.options({turn:0,seats:[0,1,2],p:{hands:[hand,[6,7],[8,9]],rev:1,last}});
test('对5，唯一三条6和两变子不可拆，四条6也必须炸，有对9可接',()=>{
 for(const h of [[5,14,23,36,37,8],[5,14,23,32,8]]){
  const a=opts(h);assert.equal(a.pass,false);assert.equal(a.plays.length,1);assert.equal(a.plays[0].blasts,2);
  assert.ok(opts([...h,17]).plays.some(x=>x.kind===1&&x.cards.includes(17)))
 }
 assert.ok(opts([5,14,23,6,15,24,36]).plays.some(x=>x.kind===1&&x.cards.includes(14)));
 assert.equal(opts([5,14,23,36],{kind:2,score:19}).forced,true);
 assert.equal(opts([5,14,23,36],{kind:2,score:31}).pass,true);
 assert.equal(opts([5,14,23,36],{kind:3,score:1}).pass,true);
 assert.equal(opts([5,14,23,36,8,17],{kind:3,score:1}).forced,true)
});
test('纯炸比较与变子',()=>{
 const h=[5,14,23,32,36,37];
 for(const rank of [3,7]){
 const a=opts(h,{kind:7,score:32+rank,blasts:2,natural:true,naturalRank:rank});
 assert.equal(a.pass,rank===7);assert.equal(a.plays[0].blasts,4)
 }
});
test('三四人局，固定种子，120局直到有人出完，每步检查重复消息',()=>{
 for(let i=0;i<120;i++){
  api.remember({p:{extras:i%4<2?[]:['J','Q','K'],sips:1}});
  const r={seats:i%2?[0,1,2]:[0,1,2,3]};api.start(r);
  for(let j=0;j<200&&!r.done;j++){
   const {plays,pass}=api.options(r),seat=r.turn;
   assert.ok(plays.length||pass,JSON.stringify(r));
   const m={rev:r.p.rev,...(pass&&(!plays.length||random(2))?{op:'pass'}:{op:'lay',k:plays[random(plays.length)].cards})};
   if(!j)assert.ok(m.k.includes(1));
   assert.ok(api.step(r,seat,m));assert.equal(api.step(r,seat,m),false);
  }
  assert.ok(r.done)
 }
});

