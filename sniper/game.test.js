const test=require('node:test');
const assert=require('node:assert/strict');
const {newGame,addPlayer,start,lock,beginReveal,continueReveal,guess,resolveFinal2}=require('./game');

function setup(n=4) {
  const g=newGame('SNP'); const ps=Array.from({length:n},(_,i)=>addPlayer(g,i+1,`P${i+1}`));
  assert(start(g,1,100)); return {g,ps,now:100};
}
function allLock(g, moves, now=101) { for(const [id,a] of Object.entries(moves)) assert(lock(g,Number(id),a,now)); }

test('Shield All charges cap at two and cannot be used in consecutive rounds',()=>{
  const {g,ps}=setup();
  assert.equal(ps[0].shields,2);
  assert(lock(g,1,{type:'SHIELD_ALL'},101));
  assert.equal(ps[0].shields,1);
  assert(!lock(g,1,{type:'SHIELD_ALL'},102));
  allLock(g,{2:{type:'SHIELD_ALL'},3:{type:'SHIELD_ALL'},4:{type:'SHIELD_ALL'}});
  beginReveal(g,103); g.phase='intermission'; g.deadline=104; g.players[1].eliminated=true; g.players[2].eliminated=true; // isolate next-round cooldown
  require('./game').advance(g,104);
  assert.equal(g.phase,'final2');
  assert(!lock(g,1,{type:'SHIELD_ALL'},105));
});

test('Direct Shield ricochets a targeted shot into the shooter',()=>{
  const {g,ps}=setup();
  allLock(g,{1:{type:'DIRECT_SHIELD',target:2},2:{type:'FIRE',target:1},3:{type:'SHIELD_ALL'},4:{type:'SHIELD_ALL'}});
  beginReveal(g,102);
  assert.equal(ps[1].lives,1);
  assert.equal(ps[0].lives,2);
  assert(g.beats.some(b=>b.kind==='direct_ricochet'));
});

test('multi-shooter Last Breath guess saves victim and ricochets one guessed shooter',()=>{
  const {g,ps}=setup();
  allLock(g,{1:{type:'DIRECT_SHIELD',target:4},2:{type:'FIRE',target:1},3:{type:'FIRE',target:1},4:{type:'SHIELD_ALL'}});
  beginReveal(g,102);
  while(g.phase==='reveal') continueReveal(g,102);
  assert.equal(g.phase,'last_breath');
  assert(guess(g,1,2,103));
  assert.equal(ps[0].lives,2); assert.equal(ps[1].lives,1); assert.equal(ps[2].lives,2);
});

test('victim loses at most one life when multiple shots land',()=>{
  const {g,ps}=setup();
  allLock(g,{1:{type:'DIRECT_SHIELD',target:4},2:{type:'FIRE',target:1},3:{type:'FIRE',target:1},4:{type:'SHIELD_ALL'}});
  beginReveal(g,102);
  while(g.phase==='reveal') continueReveal(g,102);
  assert.equal(g.phase,'last_breath');
  assert(guess(g,1,4,103));
  assert.equal(ps[0].lives,1);
});

test('Final 2 RPS triangle and identical moves resolve correctly',()=>{
  const {g,ps}=setup(4);
  ps[2].eliminated=true; ps[3].eliminated=true; g.phase='final2'; g.locked={};
  assert(lock(g,1,{type:'FIRE'},101)); assert(lock(g,2,{type:'BAIT'},101)); resolveFinal2(g,102);
  assert.equal(ps[1].lives,1);
  g.locked={}; g.phase='final2'; ps[1].lives=2; ps[1].eliminated=false;
  assert(lock(g,1,{type:'DIRECT_SHIELD'},103)); assert(lock(g,2,{type:'FIRE'},103)); resolveFinal2(g,104);
  assert.equal(ps[1].lives,1); assert.equal(ps[0].lives,2);
  ps[1].lives=2; ps[1].eliminated=false; g.locked={}; g.phase='final2';
  assert(lock(g,1,{type:'BAIT'},105)); assert(lock(g,2,{type:'DIRECT_SHIELD'},105)); resolveFinal2(g,106);
  assert.equal(ps[1].lives,1);
  ps[1].lives=2; ps[1].eliminated=false; g.locked={}; g.phase='final2';
  assert(lock(g,1,{type:'FIRE'},107)); assert(lock(g,2,{type:'FIRE'},107)); resolveFinal2(g,108);
  assert.equal(ps[0].lives,2); assert.equal(ps[1].lives,2); assert.equal(g.beats[0].kind,'standoff');
});

test('lobby accepts more than ten players and host can start the match',()=>{
  const g=newGame('MANY');
  for(let id=1;id<=16;id++) assert(addPlayer(g,id,`P${id}`));
  assert.equal(g.players.length,16);
  assert(start(g,1,100));
  assert.equal(g.phase,'lockin');
});
