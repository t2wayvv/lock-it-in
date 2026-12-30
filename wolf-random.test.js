const test = require('node:test');
const assert = require('node:assert/strict');
const {drawBlindPrompt} = require('./wolf-random');
const {prompts,categoryNames} = require('./lone-wolf-prompts');

function setup(category='',interval=4) {
  return {lwRandomCategory:category,lwTrapInterval:interval,lwIncludePlayers:true,lwUsedPrompts:[]};
}

test('trap rates match the settings without back-to-back traps in mixed draws',()=>{
  let seed=123;
  const random=()=>((seed=Math.imul(seed,1664525)+1013904223>>>0)/4294967296);
  for (const interval of [0,6,4,3]) {
    let count=0;
    for(let i=0;i<500;i++) {
      const room=setup('',interval);
      for(let j=0;j<20;j++) {
        const last=room.lwTrapPrompt;
        drawBlindPrompt(room,random);
        assert(!(last && room.lwTrapPrompt));
        count+=Number(room.lwTrapPrompt);
      }
      assert.equal(room.lwUsedPrompts.length,20);
    }
    const rate=count/10000;
    assert(interval ? Math.abs(rate-1/interval)<.02 : !count);
    console.log('Trap interval',interval,'observed',count,'/ 10000');
  }
});

test('each category handles exclusions, exhausted pools and text-only duels',()=>{
  const byText=new Map(prompts.map(p=>[p.text,p]));
  for(const name of ['',...categoryNames]) {
    const room=setup(name);
    room.lwIncludePlayers=false;
    for(let i=0;i<50;i++) {
      room.lwDuel=i>=40;
      const previous=room.lwPrompt;
      drawBlindPrompt(room);
      const card=byText.get(room.lwPrompt);
      assert.notEqual(room.lwPrompt,previous);
      if(room.lwDuel) {
        assert.equal(card.type,'text');
        assert.equal(card.trap,false);
      } else {
        assert(!name || card.category===name || card.topic===name);
        assert.equal(card.type,name==='Player picker'?'player':'text');
        if(name==='Traps') assert(card.trap);
      }
    }
  }
});

test('the host sees no prompt until play begins and manual picking remains available',t=>{
  const {io}=require('./server');
  const states=[];
  t.mock.method(io,'to',()=>({emit(event,value){
    if(event==='stateUpdate') states.push(structuredClone(value));
  }}));
  let tick;
  t.mock.method(global,'setInterval',fn=>{tick=fn; return 0;});
  function connect(id) {
    const events={};
    io.listeners('connection')[0]({id,join(){},on:(event,fn)=>events[event]=fn,emit(){}});
    return events;
  }
  const host=connect('a'), guest=connect('b');
  host.createRoom({gameType:'lone-wolf',name:'Alex'});
  guest.joinGame({roomCode:states.at(-1).roomCode,name:'Bea'});
  guest.updateSettings({lwBlind:true});
  assert.equal(states.at(-1).lwBlind,false);
  host.updateSettings({lwBlind:true,lwRandomCategory:'Traps',lwTrapInterval:42});
  assert.equal(states.at(-1).lwTrapInterval,4);
  host.startRound();
  for(let n=3;n>0;n--) {
    const state=states.at(-1);
    assert.equal(state.phase,'COUNTDOWN');
    assert.equal(state.lwPrompt,'');
    assert.deepEqual(state.lwPromptHand,[]);
    assert.equal(state.lwPromptType,null);
    assert.equal(state.lwTrapPrompt,false);
    tick();
  }
  assert.equal(states.at(-1).phase,'PLAYING');
  assert(states.at(-1).lwPrompt);
  assert(states.at(-1).lwTrapPrompt);
  host.backToLobby();
  host.updateSettings({lwBlind:false});
  host.startRound();
  assert.equal(states.at(-1).phase,'PICK_PROMPT');
  assert.equal(states.at(-1).lwPromptHand.length,6);
  host.backToLobby();
  host.endRoom();
});
