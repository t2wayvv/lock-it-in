const test = require('node:test');
const assert = require('node:assert/strict');
const speed = require('./wolf-speed');

test('each seat gets independent credit, including alternate spellings', t => {
  t.mock.method(Math,'random',()=>0);
  const room = {speedHistory:[],players:{a:{score:100},b:{score:0}}};
  const seats = [{id:'a'},{id:'b'}];
  speed.begin(room,seats);
  assert.match(room.lwPrompt,/months/);
  assert.equal(speed.submit(room,'a',' January '),'Added');
  assert.equal(speed.submit(room,'a','JAN.'),'Already entered');
  assert.equal(speed.submit(room,'b','january'),'Added');
  assert.equal(speed.submit(room,'a','not a month'),'Added');
  assert.equal(speed.submit(room,'a','  '),undefined);
  assert.equal(speed.submit(room,'spectator','May'),undefined);
  const result = speed.results(room);
  assert.equal(result.tied,true);
  assert.deepEqual(result.rows.map(r=>r.points),[1,1]);
  assert.equal(result.rows[0].entries[1].correct,false);
  assert.equal(speed.submit(room,'b','April'),'Added');
  assert.equal(speed.results(room).rows[0].id,'b','prior points cannot override the Speed Round');
  for (let i=0;i<22;i++) {
    const last=room.lwPrompt;
    speed.begin(room,seats);
    assert.notEqual(room.lwPrompt,last);
  }
});

function match(t) {
  const {io}=require('./server');
  const states=[],privateEvents=[];
  let now=1000, tick, timeout;
  t.mock.method(io,'to',target=>({emit(event,value){
    if (event==='stateUpdate') states.push(structuredClone(value));
    else privateEvents.push({target,event,value:structuredClone(value)});
  }}));
  t.mock.method(Date,'now',()=>now);
  t.mock.method(Math,'random',()=>0);
  t.mock.method(global,'setInterval',fn=>{tick=fn; return 0;});
  t.mock.method(global,'setTimeout',(fn,ms)=>{timeout={fn,ms}; return 0;});
  function connect(id) {
    const events={receipts:[]};
    io.listeners('connection')[0]({id,join(){},on:(name,fn)=>events[name]=fn,
      emit(name,data){if(name==='speedReceipt') events.receipts.push(data);if(name==='sessionReady') events.session=data;}});
    return events;
  }
  const state=()=>states.at(-1);
  const host=connect('a'),guest=connect('b');
  host.createRoom({gameType:'lone-wolf',name:'Alex'});
  const roomCode=state().roomCode;
  guest.joinGame({roomCode,name:'Bea'});
  host.updateSettings({lwStartingLives:1,lwMode:'knockout',lwBlind:true});
  t.after(()=>{host.backToLobby();host.endRoom();});
  return {host,guest,state,connect,roomCode,privateEvents,
    wait:ms=>{now+=ms;},tick:()=>tick(),
    countdown(){for (let i=3;i>0;i--) {
      assert.equal(state().phase,'COUNTDOWN');
      assert.equal(state().countdownLeft,i);
      assert.equal(state().lwPrompt,'');
      assert.deepEqual(state().lwPromptHand,[]);
      now+=1000;
      tick();
    }},
    reveal(ms){assert.equal(timeout.ms,ms);now+=ms;timeout.fn();}
  };
}

test('simultaneous 10s round, private entries, strict deadline, tie and winner',t=>{
  const m=match(t);
  const {host,guest,state}=m;
  host.startRound();
  assert.equal(state().lwReveal.kind,'sudden');
  m.reveal(3000);
  assert.equal(state().phase,'SPEED_RULES');
  assert(!m.privateEvents.some(e=>e.event==='speedChoices'));
  m.reveal(4000);
  m.countdown();
  assert.equal(state().phase,'PLAYING');
  assert.equal(state().timeLeft,10);
  assert.match(state().lwPrompt,/months/);
  host.submitLoneWolfAnswer({round:1,answer:'Jan',lock:true});
  host.submitLoneWolfAnswer({round:1,answer:'January'});
  guest.submitLoneWolfAnswer({round:1,answer:'jan',lock:true});
  assert.equal(host.receipts[1].message,'Already entered');
  assert.equal(guest.receipts.length,1);
  const watcher=m.connect('c');
  watcher.joinGame({roomCode:m.roomCode,name:'Chris'});
  watcher.submitLoneWolfAnswer({round:1,answer:'May'});
  assert.equal(watcher.receipts.length,0);
  assert.equal(state().phase,'PLAYING');
  assert.deepEqual(state().lwAnswers,{});
  assert.equal(state().players.a.score,undefined);
  assert.equal(state().players.a.answers,undefined);
  assert.equal(state().speedResult,null);
  assert.ok(!JSON.stringify(state()).includes('Jan'));
  m.wait(10000);
  guest.submitLoneWolfAnswer({round:1,answer:'May'});
  m.tick();
  assert.equal(state().phase,'SPEED_RESULTS');
  assert.ok(state().speedResult.tied);
  assert.deepEqual(state().speedResult.rows.map(r=>r.points),[1,1]);
  host.startRound();
  assert.equal(state().phase,'SPEED_RESULTS');
  m.reveal(7500);
  m.countdown();
  assert.match(state().lwPrompt,/planets/);
  assert.equal(state().currentRound,2);
  assert.equal(state().speedResult,null);
  host.submitLoneWolfAnswer({round:1,answer:'Mars'});
  host.submitLoneWolfAnswer({round:2,answer:'Pluto'});
  guest.submitLoneWolfAnswer({round:2,answer:'Venus'});
  m.wait(9999);
  guest.submitLoneWolfAnswer({round:2,answer:'Earth'});
  m.wait(1);
  m.tick();
  assert.deepEqual(state().speedResult.rows.map(r=>r.points),[2,0]);
  m.reveal(7500);
  assert.equal(state().phase,'REVEAL');
  assert.equal(state().lwWinnerId,'b');
  assert.equal(state().players.a.lives,0);
  assert.equal(state().players.b.score,3);
  m.reveal(4000);
  assert.equal(state().phase,'GAMEOVER');
  host.backToLobby();
  assert.equal(state().speedResult,null);
  assert.equal(state().lwDuel,null);
});

test('ordinary knockout collision restores one life and enters Speed Round',t=>{
  const m=match(t);
  const {host,guest,state}=m;
  host.updateSettings({lwStartingLives:2,lwBlind:false});
  host.startRound();
  host.confirmWolfPrompt({prompt:'Name a fruit',type:'text'});
  for(let i=0;i<3;i++) m.tick();
  for(const seat of [host,guest]) seat.submitLoneWolfAnswer({answer:'apple',lock:true});
  assert.equal(state().phase,'VOTING');
  host.finishVoting();
  assert.equal(state().lwDuel.seconds,10);
  m.reveal(3000);
  assert.equal(state().phase,'SPEED_PICK');
  assert.equal(state().lwPrompt,'');
  const menu=m.privateEvents.find(e=>e.event==='speedChoices');
  assert.equal(menu.target,'a');
  assert.equal(menu.value.length,speed.cards.length);
  assert.deepEqual(Object.keys(menu.value[0]),['id','prompt']);
  guest.chooseSpeedPrompt(1);
  host.chooseSpeedPrompt(500);
  assert.equal(state().phase,'SPEED_PICK');
  host.chooseSpeedPrompt(1);
  assert.equal(state().phase,'SPEED_RULES');
  assert.equal(state().lwPrompt,'');
  m.reveal(4000);
  m.countdown();
  assert.match(state().lwPrompt,/planets/);
  assert.equal(state().timeLeft,10);
  m.wait(10000);
  m.tick();
  assert.equal(state().speedResult.tied,true);
  m.reveal(7500);
  m.countdown();
  assert.match(state().lwPrompt,/months/);
});
test('every bank alias resolves and common variants get one canonical answer',()=>{
  const sizes=[12,8,12,7,7,50,32,12,7,44,54,27,20];
  assert.equal(speed.cards.length,sizes.length);
  for (const [i,card] of speed.cards.entries()) {
    assert.equal(new Set(card.valid.values()).size,sizes[i]);
    for (const [alias,answer] of card.valid) assert.equal(speed.lookup(card,alias),answer);
  }
  for(const [index,text,answer] of [
    [5,'N.Y.','New York'],[6,'Co. Londonderry','Derry'],[9,' U.K. ','United Kingdom'],
    [10,"Cote D'Ivoire",'Ivory Coast'],[11,'Wien','Vienna'],[12,'Man    Utd FC','Manchester United']
  ]) assert.equal(speed.lookup(speed.cards[index],text),answer);
});

test('manual pick falls back, a returning seat recovers its own list and no more',t=>{
  const m=match(t);
  const {host,guest,state}=m;
  host.updateSettings({lwBlind:false});
  host.startRound();
  m.reveal(3000);
  assert.equal(state().phase,'SPEED_PICK');
  m.reveal(20000);
  m.reveal(4000);
  m.countdown();
  host.submitLoneWolfAnswer({round:1,answer:'April'});
  guest.submitLoneWolfAnswer({round:1,answer:'May'});
  guest.disconnect();
  m.wait(4000);
  const back=m.connect('return');
  back.verifyRoomSession({roomCode:m.roomCode,token:'b',session:guest.session.session});
  assert.equal(state().speedRemaining,6000);
  assert(!JSON.stringify(state()).includes('April'));
  assert(!JSON.stringify(state()).includes('May'));
  const restored=m.privateEvents.find(e=>e.event==='speedList' && e.target==='return');
  assert.deepEqual(restored.value.answers,['May']);
  back.submitLoneWolfAnswer({round:1,answer:'may'});
  assert.equal(back.receipts[0].message,'Already entered');
  back.submitLoneWolfAnswer({round:1,answer:'Feb'});
  m.wait(6000);
  m.tick();
  assert.deepEqual(state().speedResult.rows.map(r=>r.points),[2,1]);
});

test('an eliminated player cannot submit after regular knockout rounds',t=>{
  const m=match(t);
  const {host,guest,state}=m;
  const third=m.connect('c');
  third.joinGame({roomCode:m.roomCode,name:'C'});
  host.updateSettings({lwBlind:false});
  host.startRound();
  host.confirmWolfPrompt({prompt:'Name a fruit',type:'text'});
  for(let i=0;i<3;i++) m.tick();
  host.submitLoneWolfAnswer({answer:'apple',lock:true});
  guest.submitLoneWolfAnswer({answer:'pear',lock:true});
  third.submitLoneWolfAnswer({answer:'orange',lock:true});
  host.finishVoting();
  m.reveal(3000);
  host.startRound();
  host.confirmWolfPrompt({prompt:'Name a colour',type:'text'});
  for(let i=0;i<3;i++) m.tick();
  host.submitLoneWolfAnswer({answer:'blue',lock:true});
  guest.submitLoneWolfAnswer({answer:'green',lock:true});
  third.submitLoneWolfAnswer({answer:'',lock:true});
  host.finishVoting();
  assert.equal(state().lwReveal.kind,'sudden');
  m.reveal(3000);
  host.chooseSpeedPrompt(0);
  m.reveal(4000);
  m.countdown();
  third.submitLoneWolfAnswer({round:3,answer:'June'});
  assert.equal(third.receipts.length,0);
  guest.submitLoneWolfAnswer({round:3,answer:'July'});
  m.wait(10000);m.tick();m.reveal(7500);
  assert.equal(state().lwWinnerId,'b');
});

test('0–0 waits if both wolves disconnect and restarts with a fresh countdown',t=>{
  const m=match(t);
  m.host.startRound();
  m.reveal(3000);
  m.reveal(4000);
  m.countdown();
  const question=m.state().lwPrompt;
  m.guest.disconnect();
  m.host.disconnect();
  m.wait(10000);
  m.tick();
  assert.deepEqual(m.state().speedResult.rows.map(r=>r.points),[0,0]);
  m.reveal(7500);
  assert.equal(m.state().phase,'SPEED_WAIT');
  m.host.verifyRoomSession({roomCode:m.roomCode,token:'a',session:m.host.session.session});
  m.countdown();
  assert.notEqual(m.state().lwPrompt,question);
  m.reveal(10000);
  assert.equal(m.state().phase,'SPEED_RESULTS');
});

test('Points Race still uses the normal prompt, timer and scoring with two players',t=>{
  const m=match(t);
  const {host,guest,state}=m;
  host.updateSettings({lwBlind:false,lwMode:'points',lwRoundTime:7,totalRounds:1});
  host.startRound();
  assert.equal(state().phase,'PICK_PROMPT');
  host.confirmWolfPrompt({prompt:'Name a fruit',type:'text'});
  for(let i=0;i<3;i++) m.tick();
  assert.equal(state().lwDuel,null);
  assert.equal(state().timeLeft,7);
  host.submitLoneWolfAnswer({answer:'apple',lock:true});
  guest.submitLoneWolfAnswer({answer:'pear',lock:true});
  assert.equal(state().phase,'VOTING');
  host.finishVoting();
  assert.equal(state().players.a.score,10);
  assert.equal(state().players.b.score,10);
  assert.equal(state().phase,'GAMEOVER');
});
