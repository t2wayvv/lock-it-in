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

test('both decks balance difficulty, vary categories per team and exhaust every case', () => {
  const challenge = new Set(require('./challenge.json'));
  const hard = c => challenge.has(c.answer);
  for (const pool of [cases, cases.filter(hard)]) {
    const used = new Set();
    for (let cycle=0;cycle<2;cycle++) {
      const seen = new Set();
      for (let i=0;i<pool.length/10;i++) {
        const deck = deal(pool,used);
        assert.equal(deck.length,10);
        for (const side of [0,1]) {
          const team = deck.filter((_,j)=>j%2===side);
          assert.equal(new Set(team.map(c=>c.category)).size,5);
          assert.equal(team.filter(hard).length,pool===cases?1:5);
        }
        deck.forEach((c,j)=>{
          assert.notEqual(c.category,deck[j^1].category);
          assert.equal(hard(c),hard(deck[j^1]));
          assert(!seen.has(c.id));
          seen.add(c.id);
        });
      }
      assert.equal(seen.size,pool.length);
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

test('one clue per case, round-based word cap, category reveal and optional extra ban',()=>{
  const {r,players:[writer,captain,agent,rival],send,next,read}=setup();
  assert(send(writer,'start')); next();
  for(let turn=0;turn<10;turn++){
    if(turn){
      const team=turn%2;
      // start-case progression uses the four original alternating team seats
      assert.equal(r.turn,turn);
    }
    const lead=r.players.find(p=>p.id===r.lead),informant=r.players.find(p=>p.id===r.informant);
    const correct=r.deck[turn].answer, limit=turn<2?1:2;
    assert.equal(read(lead).category,undefined);
    assert.equal(read(lead).clueLimit,limit);
    const other=playersForOpposing(r);
    other.forEach(p=>send(p,'suggest',['quartz','velvet']));
    if(r.phase==='vote') other.forEach(p=>send(p,'vote',[0,1]));
    assert.equal(r.phase,'play');
    if(limit===1) assert(!send(informant,'clue','two word',{open:0}));
    assert(send(informant,'clue',limit===1?'single':'two word',{open:0}));
    assert(!send(informant,'clue','third',{open:1}));
    assert(!send(lead,'request',null,{open:1}));
    assert.equal(read(lead).category,r.deck[turn].category);
    if(turn>=2){
      assert.equal(read(lead).banLimit,r.limit+1);
      assert(send(lead,'extraBan','ordinary'));
      assert(!send(lead,'extraBan','another'));
      assert(read(lead).banned.includes('ordinary'));
      assert(read(informant).banned.includes('ordinary'));
      assert.equal(read(lead).banned.length,r.banned.length);
      assert.equal(read(lead).banned.at(-1),'ordinary');
      assert.equal(read(informant).banned.at(-1),'ordinary');
    } else assert.equal(read(lead).banLimit,r.limit);
    assert(send(lead,'guess',correct));
    assert.equal(r.result.points,turn>=8?200:100);
    if(turn<9){next();next();}
  }
  function playersForOpposing(room){return room.players.filter(p=>p.team!==room.active);}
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

test('one clue per case, three misses and no clue penalty',()=>{
  const {r,players:[a,b,c,d],send,next,read}=setup();
  send(a,'start');next();
  send(b,'suggest',['trains']);send(d,'suggest',['moss']);send(c,'suggest',['puddle']);
  assert.equal(r.phase,'play');
  assert.equal(r.banned.length,2);
  assert(send(a,'clue','single',{open:0}));
  assert(!send(a,'clue','second',{open:1}));
  assert(!send(c,'request',null,{open:1}));
  for(const guess of ['test1','test2','test3']) assert(send(c,'guess',guess));
  assert.equal(r.result.reason,'failed');
  assert.deepEqual(r.scores,[0,0]);
  next();next();
  assert.equal(r.phase,'suggest');
  for(const p of r.players.filter(p=>p.team!==r.active)) send(p,'suggest',[]);
  assert.equal(r.phase,'play');
  assert.equal(read(c).clueLimit,1);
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
  assert.equal(read(c).category,r.deck[0].category);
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
