const test = require('node:test');
const assert = require('node:assert/strict');
const { load, normalize, deal, matcher } = require('./library');
const { newRoom, addPlayer, presence, advance, makeGame, view } = require('./game');

const cases = load();
const act = makeGame(cases);

test('500 answers with unambiguous aliases and no built-in clues', () => {
  const keys = new Map(), topics = new Map();
  const accepts = matcher(cases);
  assert.equal(new Set(cases.map(c=>c.id)).size,500);
  for (const c of cases) {
    topics.set(c.category,(topics.get(c.category)||0)+1);
    const names = [c.answer,...c.aliases];
    for (const name of names) {
      assert(normalize(name) && accepts(c,name),name);
      const key = normalize(name);
      assert(!keys.has(key) || keys.get(key)===c, 'Ambiguous answer '+name);
      keys.set(key,c);
    }
    assert(!('clues' in c));
  }
  assert.equal(topics.size,10);
  for (const count of topics.values()) assert.equal(count,50);
  assert(!keys.has('kite'),'Training case must stay outside the live deck');
});

test('one typo for longer answers, never a competing answer or ambiguous typo', () => {
  const entries = ['planet','planer','planned','cat','year1999'].map(key=>({keys:[key]}));
  const check = matcher(entries);
  assert(check(entries[0],'The PLÁNET!'));
  assert(check(entries[0],'plnaet'));
  assert(check(entries[0],'planett'));
  assert(check(entries[0],'plnet'));
  assert(!check(entries[0],'planer'));
  assert(!check(entries[0],'planes'));
  assert(!check(entries[3],'car'));
  assert(!check(entries[4],'year1998'));
});

test('50 matches per cycle with five different paired categories and no recycled case', () => {
  const used = new Set();
  for (let cycle=0;cycle<2;cycle++) {
    const seen = new Set();
    for(let i=0;i<50;i++) {
      const deck = deal(cases,used);
      assert.equal(deck.length,10);
      assert.equal(new Set(deck.map(c=>c.category)).size,5);
      deck.forEach((c,j)=>{
        assert.equal(c.category,deck[j^1].category);
        assert(!seen.has(c.id));
        seen.add(c.id);
      });
    }
  }
});

function setup() {
  const r = newRoom('CF1234');
  const players = ['Amy','Bob','Cam','Dee'].map(name=>addPlayer(r,name));
  let now=100;
  const send = (p,type,value,extra={}) => act(r,p,{step:r.step,type,value,...extra},now++);
  const next = () => {
    now = r.deadline;
    assert(advance(r,now));
  };
  return {r,players,send,next,read:p=>view(r,p,now)};
}

test('ten turns rotate Informants and captains and apply the ban caps and finale multiplier',()=>{
  const {r,players,send,next,read}=setup();
  assert(send(players[0],'start'));
  next();
  for(let i=0;i<10;i++) {
    const writer=players[i%4], captain=players[(i%4)^2], rivals=players.filter(p=>p.team!==writer.team);
    assert.equal(r.informant,writer.id);
    assert.equal(r.lead,captain.id);
    assert.equal(r.limit,[2,2,2,2,3,3,3,3,4,4][i]);
    assert.equal(read(writer).answer,r.deck[i].answer);
    assert(!send(writer,'suggest',['ban']));
    assert(send(rivals[0],'suggest',['puddle','lilac']));
    assert(!send(rivals[0],'suggest',[]));
    assert(!('ideas' in read(rivals[1])));
    assert(send(rivals[1],'suggest',['velvet','quartz']));
    if(r.limit<4) {
      assert.equal(r.phase,'vote');
      assert(!send(writer,'vote',[0]));
      assert(!send(rivals[0],'vote',[0,0]));
      assert(!send(rivals[0],'vote',[8]));
      assert(!send(rivals[0],'vote',[0,1,2,3]));
      assert(send(rivals[0],'vote',[0,1]));
      assert(!('ballots' in read(rivals[1])));
      assert(!('options' in read(writer)));
      assert(!('options' in read(captain)));
      assert(send(rivals[1],'vote',[0,1]));
      assert(r.banned.includes(r.options[0]));
      assert(r.banned.includes(r.options[1]));
    }
    assert.equal(r.phase,'play');
    assert.equal(read(writer).banned.length,r.limit);
    assert.deepEqual(read(rivals[1]).banned,r.banned);
    for(const key of ['deck','answer','aliases','keys','banned','ideas','ballots','options']) assert(!(key in read(captain)));
    assert(!JSON.stringify(read(captain)).includes(writer.token));
    assert(!send(captain,'guess',r.deck[i].answer));
    assert(!send(captain,'clue','hello',{open:0}));
    assert(!send(writer,'clue',r.banned[0],{open:0}));
    assert(!send(writer,'clue','two words',{open:0}));
    assert(send(writer,'clue','indigo',{open:0}));
    assert(!send(writer,'clue','bonus',{open:1}));
    assert(!send(writer,'guess',r.deck[i].answer));
    assert(!send(rivals[0],'guess',r.deck[i].answer));
    assert.deepEqual(read(captain).clues,['indigo']);
    assert(send(captain,'request',null,{open:1}));
    assert(!send(captain,'request',null,{open:1}));
    assert(!send(writer,'clue','new idea',{open:0}));
    assert(send(writer,'clue','new idea',{open:1}));
    assert(send(captain,'guess','nope'));
    assert(!send(captain,'guess','Nope!'));
    assert(send(captain,'guess',r.deck[i].answer));
    assert.equal(read(captain).answer,r.deck[i].answer);
    assert.equal(r.result.points,i<8?80:160);
    next();next();
  }
  assert.equal(r.phase,'over');
  assert.deepEqual(r.scores,[480,480]);
});

test('common inflections, answer parts, aliases, punctuation and clue lengths',()=>{
  const {validateClue,validateIdeas}=require('../public/classified/words');
  const item={answer:'Ice cream',aliases:['Gelato']};
  const banned=['rain','fly','red','run','berry'];
  for(const word of ['creams','gelato','Ice','ICECREAM','rainING','RÁINS','r.a.i.n','flies','running','berries','flying']) {
    assert(validateClue(item,banned,word,5),word);
  }
  assert(!validateClue(item,banned,'Tired train',2));
  assert(validateClue(item,banned,'inside-out',1));
  assert(validateIdeas(item,['bats','bat']));
  assert(validateIdeas(item,['one two']));
  assert(validateIdeas(item,['a','b','c']));
  for(const c of cases) for(const name of [c.answer,...c.aliases]) assert(validateClue(c,[],name,5),name);
});

test('pool duplicate suggestions, skip unnecessary vote and allow five clues and three misses',()=>{
  const {r,players:[a,b,c,d],send,next}=setup();
  send(a,'start');next();
  send(b,'suggest',['trains']);
  send(d,'suggest',['Train','moss']);
  assert.equal(r.phase,'play');
  assert.equal(r.banned.length,2);
  for(let open=0;open<5;open++) {
    if(open) assert(send(c,'request',null,{open}));
    assert(send(a,'clue',Array(open+1).fill('fresh').join(' '),{open}));
  }
  assert(!send(c,'request',null,{open:5}));
  assert(!send(a,'clue','extra',{open:5}));
  for(const guess of ['test1','test2','test3']) assert(send(c,'guess',guess));
  assert.equal(r.result.reason,'failed');
  assert.deepEqual(r.scores,[0,0]);
});

test('deadlines progress with missing responses, investigations stay untimed',()=>{
  const {r,players:[a,b,c],send,next,read}=setup();
  send(a,'start');
  const begin=r.deadline;
  next();
  assert.equal(r.deadline,begin+20000);
  send(b,'suggest',['puddle']);
  next();
  assert.equal(r.phase,'play');
  assert.equal(r.deadline,0);
  assert.deepEqual(r.banned,['puddle']);
  assert(!('reminderIn' in read(b)));
  assert.equal(view(r,c,begin+110000).reminderIn,0);
  assert(!advance(r,begin+600000));
  assert(act(r,a,{type:'clue',step:r.step,open:0,value:'maroon'},begin+600000));
  assert(act(r,c,{type:'guess',step:r.step,value:r.deck[0].answer},begin+600001));
  assert.equal(r.result.points,100);
});

test('Informant stays private across disconnects, captain transfers, host can skip a stranded case',()=>{
  const {r,players:[a,b,c,d],send,next,read}=setup();
  const extra=addPlayer(r,'Eva');
  send(a,'start');next();
  send(b,'suggest',['teal','pink']);send(d,'suggest',['beige','purple']);
  assert.equal(r.phase,'vote');
  const first=r.options[0];
  send(b,'vote',[0]);next();
  assert(r.banned.includes(first));
  assert(send(a,'clue','maroon',{open:0}));
  assert(send(extra,'tip','private'));
  assert.equal(read(c).tips[0].text,'private');
  assert(!read(a).tips && !read(b).tips);
  presence(r,c,false);
  assert.equal(r.lead,extra.id);
  presence(r,a,false);
  assert.equal(r.host,b.id);
  assert(read(b).canSkip);
  assert(!read(extra).answer);
  presence(r,a,true);
  assert.equal(read(a).answer,r.deck[0].answer);
  assert(!send(b,'skip'));
  assert(!send(a,'surrender'));
  assert(send(extra,'surrender'));
  assert.equal(r.result.reason,'surrender');
  next();next();next();
  presence(r,b,false);
  assert(send(a,'skip'));
  assert.equal(r.result.reason,'offline');
});

test('host settings control both timers, fixed ban count and the challenge deck',()=>{
  const {r,players:[a,b,c,d],send,next}=setup();
  const hard=new Set(require('./challenge.json'));
  const selected=cases.filter(x=>hard.has(x.answer));
  assert.equal(selected.length,100);
  const used=new Set();
  for(let n=0;n<10;n++) {
    const deck=deal(selected,used);
    assert.equal(deck.length,10);
    assert.equal(used.size,10*(n+1));
  }
  assert(!send(b,'setting',60,{key:'suggestions'}));
  assert(!send(a,'setting',999,{key:'voting'}));
  assert(!send(a,'setting',5,{key:'bans'}));
  for (const [key,value] of Object.entries({deck:'challenge',suggestions:45,voting:30,bans:3})) {
    assert(send(a,'setting',value,{key}));
  }
  assert(send(a,'start'));
  assert(r.deck.every(item=>hard.has(item.answer)));
  assert(!send(a,'setting',20,{key:'suggestions'}));
  const start=r.deadline;
  next();
  assert.equal(r.deadline-start,45000);
  assert.equal(r.limit,3);
  send(b,'suggest',['cloudy','prism']);
  send(d,'suggest',['amber','violet']);
  assert.equal(r.phase,'vote');
  assert.equal(r.deadline-start,30001);
  next();
  assert.equal(r.banned.length,3);
  assert.equal(r.deadline,0);
});

test('one arcade lobby requires names, switches games and reconnects private seats',t=>{
  const {io}=require('../server');
  const records=new Map();
  t.mock.method(io,'to',id=>({emit(event,data){
    for(const client of records.values()) {
      if(client.id===id || client.code===id) client.data[event]=structuredClone(data);
    }
  }}));
  function connect(id) {
    const handlers={},data={};
    const client={id,data,on:(event,fn)=>handlers[event]=fn,emit:(event,d)=>data[event]=d,
      join:code=>client.code=code,send:(event,payload)=>handlers[event](payload),
      play:(type,value,extra)=>handlers.classifiedAction({type,value,...extra,step:data.classifiedBoard.step})};
    records.set(id,client);
    io.listeners('connection')[0](client);
    return client;
  }
  const host=connect('first');
  host.send('createRoom',{name:'  '});
  assert(!host.data.sessionReady);
  host.send('createRoom',{name:' Host ',token:'one'});
  const roomCode=host.code;
  const members=[host];
  for(const name of ['Ben','Clara','Dana']) {
    const member=connect(name);
    member.send('joinGame',{roomCode,name:'   '});
    assert(!member.data.sessionReady);
    member.send('joinGame',{roomCode,name});
    members.push(member);
  }
  const second=members[1];
  second.send('switchGameType',{gameType:'classified'});
  assert.equal(host.data.stateUpdate.gameType,'lock-it-in');
  host.send('switchGameType',{gameType:'lone-wolf'});
  host.send('switchGameType',{gameType:'classified'});
  assert.equal(host.data.stateUpdate.gameType,'classified');
  assert(!host.data.stateUpdate.sessions);
  assert(!host.data.stateUpdate.classified);
  assert.deepEqual(host.data.classifiedBoard.players.map(p=>p.team),[0,1,0,1]);
  host.play('setting',45,{key:'suggestions'});
  assert.equal(second.data.classifiedBoard.settings.suggestions,45);
  host.play('start');
  t.after(()=>host.send('endRoom'));
  assert.equal(second.data.classifiedBoard.phase,'intro');
  host.send('switchGameType',{gameType:'lone-wolf'});
  assert.equal(second.data.stateUpdate.gameType,'classified');
  const {playerToken,session}=second.data.sessionReady;
  second.send('disconnect');
  const back=connect('new-socket');
  back.send('joinGame',{roomCode,name:'Ben',token:playerToken});
  assert(!back.data.sessionReady);
  back.send('verifyRoomSession',{roomCode,token:playerToken,session});
  assert.equal(back.data.classifiedBoard.me,second.data.classifiedBoard.me);
  host.play('lobby');
  host.send('switchGameType',{gameType:'lock-it-in'});
  assert.equal(back.data.stateUpdate.gameType,'lock-it-in');
  assert.equal(back.data.stateUpdate.roomCode,roomCode);
  assert.equal(Object.keys(back.data.stateUpdate.players).length,4);
  host.send('endRoom');
  assert.equal(back.data.roomExpired.roomCode,roomCode);
});
