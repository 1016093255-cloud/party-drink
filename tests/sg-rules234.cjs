const assert=require('node:assert/strict');
global.window=global;global.document={addEventListener(){}};
require('../sangong234.js');require('../bank110.js');
let mode='classic';
global.document={getElementById:id=>id==='sgMode'?{value:mode}:null};
const range=n=>Array.from({length:n},(_,i)=>i);
const api=makeBank105({range,shuffle:a=>a});
const g=Sangong234.grade;
const mixed=[10,24,38],big=[12,25,51],nine=[8,9,22],seven=[0,1,3],tens=[9,22,35];
function hand(a,b,loser,amount){
 const r={id:'sangong',seats:[0,1],dealer:0};api.start(r);
 const p=r.p;p.hands={0:a,1:b};
 assert(!api.step(r,0,{op:'reveal'}));
 assert(api.step(r,1,{op:'pick'}));
 assert(!api.step(r,1,{op:'reveal'}));
 assert(api.step(r,0,{op:'reveal'}));
 assert(!api.step(r,0,{op:'reveal'}));
 assert.equal(p.rows[0].loser,loser);
 assert.equal(p.rows[0].amount,amount);
 assert.deepEqual(p.drinks.map(d=>d.sips),[0,1].map(i=>i===loser?amount:0))
}
assert.deepEqual(g(tens),{score:0,name:'0 点',mult:1});
assert.equal(g([9,10,11]).score,0);
assert.equal(g([0,13,26]).score,3);
hand(mixed,seven,1,3);hand(seven,nine,0,2);hand(nine,big,0,4);
hand(seven,tens,1,1);hand(big,mixed,null,0);hand(seven,[13,14,16],null,0);
mode='basic';hand(mixed,seven,1,1);hand(seven,big,0,1);hand(nine,seven,1,1);
mode='zero';hand(big,seven,1,0);
mode='two';hand(big,seven,1,2);
mode='three';hand(big,seven,1,3);
mode='classic';
const r={id:'sangong',dealer:0,seats:range(10)};api.start(r);
assert.equal(new Set(Object.values(r.p.hands).flat()).size,30);
r.p.hands[0]=big;
for(const i of r.seats.slice(1)){r.p.hands[i]=seven;api.step(r,i,{op:'pick'})}
api.step(r,0,{op:'reveal'});
assert.equal(r.p.drinks[0].sips,0);
assert.equal(r.p.drinks.reduce((n,x)=>n+x.sips,0),36);
console.log('Sangong payouts, ties, modes and 30-card deal passed');
