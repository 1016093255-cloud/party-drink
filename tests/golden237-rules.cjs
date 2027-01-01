const assert=require('node:assert/strict');
global.window=global;
global.document={querySelectorAll:()=>[],addEventListener(){}};
require('../poker97.js');require('../golden237.js');
const range=n=>Array.from({length:n},(_,i)=>i);
const api=makePoker97({me:0,range,shuffle:a=>a.sort(()=>Math.random()-.5)});
const game=n=>{
 const r={id:'golden',dealer:0,turn:0,seats:range(n)};api.start(r);
 assert.equal(new Set(Object.values(r.p.hands).flat()).size,n*3);
 return r
};
const move=(r,op,k)=>api.step(r,r.turn,{op,k,rev:r.p.rev});
const score=a=>api.golden(a).score;
assert(score([0,14,28])<score([1,15,29]));
assert(score([0,24,38])>score([10,24,38]));
assert.equal(api.golden([1,15,30]).kind,0);
for(const tie of [0,1]){
 const r=game(2),p=r.p;p.hands=[[0,4,8],[13,17,21]];p.opts.tie=tie;
 assert(!move(r,'duel',0));assert(!move(r,'duel',9));assert(move(r,'duel',1));
 assert.equal(p.winners[0],tie?0:1);
 assert.equal(p.drinks[tie].sips,2)
}
const a=game(3);
assert.equal(Golden237.price(a.p,0).call,1);
assert(move(a,'look'));assert(!move(a,'look'));assert.equal(a.p.rev,0);
assert.equal(Golden237.price(a.p,0).call,2);
assert(move(a,'raise'));assert.equal(a.p.points[0],5);assert.equal(Golden237.price(a.p,1).call,2);
assert(move(a,'all'));assert.equal(Golden237.price(a.p,2).call,19);
assert(move(a,'call'));assert.equal(Golden237.price(a.p,0).call,15);assert(move(a,'call'));assert(a.done);
const b=game(2);b.p.hands=[[1,3,7],[14,16,20]];
while(!b.done)assert(move(b,'call'));assert.equal(b.p.rev,6);assert.deepEqual(b.p.net,[0,0]);assert.equal(b.p.winners.length,2);
for(let k=0;k<500;k++){
 const r=game(k%9+2),p=r.p;
 p.opts.mode=k%2;p.opts.limit=k%5+1;
 while(!r.done){
  if(Math.random()<.3)move(r,'look');
  const op=['raise','fold','duel','all','call'][Math.floor(Math.random()*5)];
  if(!move(r,op,p.active.find(i=>i!==r.turn)))assert(move(r,'call'));
  assert(p.rev<=p.opts.limit*r.seats.length);
 }
 assert(p.net.every(Number.isFinite));assert(Math.abs(p.net.reduce((a,b)=>a+b,0))<.06);
 assert(p.drinks.every(d=>Number.isInteger(d.sips)&&d.sips<=(p.opts.mode?1:4)));
 assert(Object.values(p.points).every(v=>Number.isInteger(v)&&(p.opts.mode||v<=20)))
}
console.log('PASS golden grades, ties, cap, prices, payouts and 500 games');
