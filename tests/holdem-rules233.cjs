const assert=require('node:assert/strict');
global.window={};global.document={addEventListener(){}};
require('../holdem111.js');
const range=n=>Array.from({length:n},(_,i)=>i);
const api=window.makeHoldem110({range,shuffle:a=>a});
let base=1;
global.document={getElementById:()=>({value:String(base)})};
const newHand=n=>{const r={seats:range(n)};api.start(r);return r};
function move(r,op){
 const m={op,rev:r.p.rev},seat=r.turn;
 assert(api.step(r,seat,m));
 assert(!api.step(r,seat,m));
 assert(Object.values(r.p.paid).every(x=>Number.isSafeInteger(x)&&x<=20))
}
function verify(r){
 assert(r.done);
 assert.equal(r.p.result.reduce((n,h)=>n+h.net,0),0);
 assert.equal(r.p.drinks.every(x=>x.sips===(r.p.winners.includes(x.i)?0:base)),true);
 if(r.p.showdown)assert.equal(r.p.bestFive.length,5)
}
for(let n=2;n<=10;n++){
 for(base=0;base<=3;base++){
  const r=newHand(n);
  move(r,'all');
  assert(!api.step(r,r.turn,{op:'raise2',rev:1}));
  for(let j=1;j<n;j++)move(r,'call');
  assert.equal(r.p.board.length,5);
  assert.equal(r.p.result.reduce((sum,h)=>sum+h.won,0),n*20);
  verify(r);
  const next=newHand(n);assert.equal(next.p.dealer,(r.p.dealer+1)%n);
  for(let j=1;j<n;j++)move(next,'fold');
  verify(next);assert(!next.p.showdown);
  const normal=newHand(n);
  for(let j=0;j<4;j++){
   move(normal,j%2?'raise4':'raise2');
   assert(!api.step(normal,normal.turn,{op:'all',rev:normal.p.rev}));
   for(let k=1;k<n;k++)move(normal,'call')
  }
  verify(normal);
 }
}
base=1;
const split=newHand(3);
split.p.deck=[46,8,9,10,47,11,48,12];
move(split,'all');move(split,'fold');move(split,'call');
verify(split);assert.equal(split.p.winners.length,2);
assert.equal(split.p.result.filter(x=>x.won).map(x=>x.won).sort().join(), '20,21');
console.log('2–10 seats, four sip settings, raises, shove, fold, split and rotation passed');
