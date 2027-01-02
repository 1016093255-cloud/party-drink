const fs=require('fs'),assert=require('node:assert/strict'),vm=require('node:vm');
const base=fs.readFileSync('v244.html','utf8'),source=fs.readFileSync('bull244.js','utf8');
const ctx={window:{}};
vm.runInNewContext(base.slice(base.indexOf('const NN_POINT'),base.indexOf('function getSeatName'))+
source.replace('return {init,offline','return {bill,grade,init,offline'),ctx);
const {grade,bill}=ctx.window.Bull244({});
const club=[12,0,8,6,2],heart=[25,13,34,19,15],tiny=[0,13,26,1,14],four=[12,25,38,51,5],flower=[10,11,12,23,24],weak=[0,1,2,3,7];
assert.equal(grade(club).sum,20);assert.equal(grade(club).other,10);assert(grade(club).score>grade(heart).score);
assert.equal(grade(tiny).tier,13);assert.equal(grade(four).tier,12);assert.equal(grade(flower).tier,11);
const costs=(hands,...opts)=>Array.from(bill(hands.map((_,i)=>i),hands,0,...opts).rows,x=>x.sips);
assert.deepEqual(costs([club,heart,weak]),[0,1,1]);
assert.deepEqual(costs([heart,club,weak]),[1,0,1]);
assert.deepEqual(costs([weak,heart,club]),[2,0,0]);
assert.deepEqual(costs([weak,club,heart,tiny],false,false,true),[3,0,0,0]);
assert.deepEqual(costs([heart,tiny,weak],false,true),[4,0,3]);
assert.deepEqual(costs([weak,heart,club],false,true),[3,0,0]);
assert.deepEqual(costs([heart,club,weak],true,true),[0,0,3]);
assert.deepEqual(costs([heart,club,weak],true,false),[0,0,1]);
const ranks=new Set();
for(let i=0;i<15000;i++){
 const deck=Array.from({length:52},(_,j)=>j);const h=Array.from({length:5},()=>deck.splice(Math.floor(Math.random()*deck.length),1)[0]);
 const g=grade(h);ranks.add(g.tier);assert(h.includes(g.max));
 if(g.tier&&g.tier<=10){
 assert.equal(g.sum%10,0);assert.equal(g.other%10||10,g.tier);assert.equal(new Set([...g.triple,...g.rest]).size,5)
 }else assert.equal(g.triple.length,0)
}
console.log('PASS 15000 hands + preset bills',ranks.size);
