const assert=require('node:assert/strict');
global.window=global;
global.DiceStage={preload(){}};
require('../shared/players/players.js');require('../maida229.js');require('../bank110.js');
let msg,count=0;
const bank=makeBank105({send:(t,x)=>{assert.equal(t,'poker');msg=JSON.parse(JSON.stringify(x))}});
for(const choice of ['big','small','triple']){
 for(const tier of choice==='triple'?['three']:['sip','half','cup','two']){
  for(let n=0;n<216;n++){
   const r={id:'maida',seats:[0,1],dealer:0};
   bank.start(r);
   assert.equal(bank.step(r,1,{op:'bet',k:{choice,mult:5}}),false);
   assert.equal(bank.step(r,1,{op:'bet',k:{choice,tier:choice==='triple'?'cup':'three'}}),false);
   bank.click(r,'bet:'+choice+':'+tier);
   assert.ok(bank.step(r,1,msg));
   assert.equal(bank.step(r,1,msg),false);
   assert.ok(bank.step(r,0,{op:'shake'}));
   const dice=[n%6+1,Math.floor(n/6)%6+1,Math.floor(n/36)+1];
   assert.ok(bank.step(r,0,{op:'open',dice}));
   const actual=new Set(dice).size===1?'triple':dice.reduce((a,b)=>a+b)<=10?'small':'big';
   const loser=choice===actual?0:1;
   assert.equal(r.p.rows[0].win,loser===0);
   assert.deepEqual(r.p.drinks[loser],{i:loser,sips:tier==='sip'?1:0,halves:{sip:0,half:1,cup:2,two:4,three:6}[tier]});
   assert.equal(r.p.drinks[1-loser].sips+r.p.drinks[1-loser].halves,0);
   count++
  }
 }
}
console.log(count,'bets and outcomes passed');
