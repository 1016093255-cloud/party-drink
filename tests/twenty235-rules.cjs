const assert=require('node:assert/strict');
global.window=global;
global.document={addEventListener(){},querySelectorAll:()=>[]};
require('../twenty235.js');
require('../poker97.js');
const {hand,result,begin,step}=Twenty235;
const A=0,T=9,J=10,Q=11,K=12;
function check(h,house,double,mode,expected){
 const d=result({hands:[h],house,double:[double],opts:{mode,tie:0}},0);
 assert.deepEqual([d.outcome,d.units,d.sips],expected)
}
assert.equal(hand([A,4]).label,'6 / 16 点');
assert.equal(hand([A,A,9]).value,12);
for(const ten of [T,J,Q,K])check([A,ten],[A,K],false,0,[0,0,0]);
check([A,T],[4,5,T],false,0,[1,2,0]);
check([4,5,T],[A,K],false,0,[-1,2,2]);
check([1,1,1,1,1],[K,Q],false,0,[1,3,0]);
check([1,1,1,1,1],[A,Q],false,0,[-1,2,2]);
check([1,1,1,1,1],[2,2,2,2,2],false,0,[0,0,0]);
check([K,Q,1],[A,1,1,1,1],true,0,[-1,3,3]);
check([K,5,1],[A,1,1,1,1],true,1,[-1,1,1]);
check([T,3,5],[A,Q],true,0,[-1,2,2]);
check([T,3,5],[Q,8],true,0,[1,2,0]);
check([T,3,5],[Q,Q],true,0,[0,0,0]);
check([T,5,T],[K,4,T],false,0,[-1,1,1]);
const r={turn:0,seats:[0,1],p:{rev:0,hands:[[1,1],[1,1]],house:[A,5],deck:[1,1,1,1,1],opts:{stand:17,tie:0}}};
begin(r);
assert(!step(r,1,{op:'double',rev:0}));
assert(step(r,0,{op:'double',rev:0}));
assert.equal(r.turn,1);assert.equal(r.p.hands[0].length,3);
assert(!step(r,1,{op:'hit',rev:0}));
assert(step(r,1,{op:'hit',rev:1}));
assert(!step(r,1,{op:'double',rev:2}));
assert(step(r,1,{op:'hit',rev:2}));assert(step(r,1,{op:'hit',rev:3}));
assert(r.done);assert.equal(r.p.house.length,2);assert.equal(r.p.drinks[1].units,3);
const range=n=>Array.from({length:n},(_,i)=>i),api=makePoker97({me:0,range,shuffle:a=>a.sort(()=>Math.random()-.5)});
for(let k=0;k<500;k++){
 const g={turn:k%10,id:'twentyone',seats:range(10)};
 api.start(g);
 while(!g.done){
  const p=g.p;
  assert(api.step(g,g.turn,{op:k%3===0&&!p.houseTurn?'double':'hit',rev:p.rev}));
  assert(p.rev<=30)
 }
 const {deck,house,hands,drinks}=g.p;
 assert.deepEqual([...deck,...house,...Object.values(hands).flat()].sort(),[...range(52),...range(52)].sort());
 assert(deck.length>=54&&drinks.length===10&&drinks.every(d=>Number.isInteger(d.sips)))
}
for(const system of [0,1]){
 const r={turn:1,seats:[0,1],p:{bank:0,hands:{0:system?[12,10]:[],1:[9,8]},rev:0,opts:{house:system,tie:0,mode:0,stand:17},deck:[9,9],house:[3,2]}};
 begin(r);assert(step(r,1,{rev:0,op:'hit'}));
 if(system)assert(step(r,0,{rev:1,op:'stand'}));
 assert(r.done);assert.equal(r.p.house.length,system?3:2)
}
for(const mode of [0,1]){
 const r={turn:1,seats:[0,1,2,3],p:{bank:0,hands:[[],[0,11],[9,8],[9,7]],rev:0,opts:{house:0,tie:0,mode},deck:[0],house:[13,5]}};
 begin(r);assert.equal(r.turn,2);
 assert(step(r,2,{op:'stand',rev:0}));assert(step(r,3,{op:'stand',rev:1}));
 assert(r.p.houseTurn);assert(!step(r,0,{op:'double',rev:2}));
 assert(step(r,0,{op:'hit',rev:2}));assert(!r.done);
 assert(step(r,0,{op:'stand',rev:3}));assert(r.done);
 assert.equal(r.p.drinks.find(d=>d.i===0).sips,mode?2:3)
}
console.log('OK: payouts, soft 17, double restrictions, five-card stops, 500 full tables');
