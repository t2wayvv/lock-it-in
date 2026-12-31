const { deal, normalize, matcher, shuffle, isChallenge } = require('./library');
const { randomUUID } = require('node:crypto');

const { related, validateIdeas, validateClue } = require('../public/classified/words');
const clean = (s,n) => typeof s === 'string' ? s.trim().replace(/\s+/g,' ').slice(0,n) : '';

const settings = {
  suggestions:[15,20,30,45,60], voting:[10,15,20,30], bans:[0,2,3,4], deck:['all','challenge']
};

function newRoom(code) {
  return { code, phase:'lobby', step:0, players:[], host:null, names:['Blue','Red'],
    settings:{suggestions:20,voting:15,bans:0,deck:'all'},
    used:new Set(), challengeUsed:new Set(), scores:[0,0], informants:[null,null], turn:0, deck:[], deadline:0 };
}

function smallerTeam(room) {
  const count = t => room.players.filter(p => p.team === t && p.online).length;
  return count(0) <= count(1) ? 0 : 1;
}

function addPlayer(room, name) {
  const player = { id:room.players.length + 1, name:clean(name,18) || 'Agent',
    team:smallerTeam(room), online:true };
  player.token = randomUUID();
  room.players.push(player);
  room.host ??= player.id;
  return player;
}

function teamOf(room) { return room.turn % 2; }
function multiplier(room) { return room.turn >= 8 ? 2 : 1; }
function clueLimit(room) { return room.turn < 2 ? 1 : 2; }
function banLimit(room) { return room.limit + (room.turn >= 2 && room.clues.length > 0 ? 1 : 0); }
function value(room) { return 100 * multiplier(room); }
function teamPlayers(room, team) {
  return room.players.filter(p => p.team === team && p.online);
}

function assignLead(room) {
  const members = teamPlayers(room,teamOf(room)).filter(p=>p.id!==room.informant);
  if (!members.some(p=>p.id===room.lead)) room.lead = members[0]?.id;
}

function presence(room, player, online, now=Date.now()) {
  player.online = online;
  if (online && room.phase === 'lobby' && player.team === null) player.team = smallerTeam(room);
  if (!room.players.some(p => p.id === room.host && p.online)) {
    room.host = room.players.find(p => p.online)?.id ?? null;
  }
  if (['suggest','vote','play'].includes(room.phase)) {
    // The Informant keeps their seat through a disconnection. They know the answer.
    assignLead(room);
    if (!online) checkReady(room,now);
  }
}

function phase(room, name, now, seconds = 0) {
  room.phase = name;
  room.step++;
  room.deadline = seconds ? now + seconds * 1000 : 0;
}

function beginCase(room, now) {
  const team=teamOf(room);
  const members=room.players.filter(p=>p.team===team);
  const last=room.informants[team] || 0;
  const pool=members.some(p=>p.online) ? members.filter(p=>p.online) : members;
  const agent=pool.find(p=>p.id>last) || pool[0];
  room.informant=room.informants[team]=agent.id;
  room.lead=members.find(p=>p.online && p.id>agent.id)?.id;
  assignLead(room);
  room.limit=room.settings.bans || [2,2,3,3,4][Math.floor(room.turn/2)];
  room.ideas={};
  room.ballots={};
  room.options=[];
  room.banned=[];
  room.extraBanUsed=false;
  room.attempts=[];
  room.tips=[];
  room.clues=[];
  room.requested=false;
  room.result=null;
  phase(room,'suggest',now,room.settings.suggestions);
}

function startPlay(room,now) {
  const totals=room.options.map(()=>0);
  for (const ballot of Object.values(room.ballots)) for (const i of ballot) totals[i]++;
  // Shuffle before stable sorting so neither submission order nor seat breaks a tie.
  room.banned=shuffle(room.options.map((word,i)=>({word,count:totals[i]})))
    .sort((a,b)=>b.count-a.count).slice(0,room.limit).map(x=>x.word);
  phase(room,'play',now);
  room.remindAt=now+90000;
}

function closeSuggestions(room,now) {
  for (const word of Object.values(room.ideas).flat()) {
    if (!room.options.some(w=>related(w,word))) room.options.push(word);
  }
  room.options=shuffle(room.options);
  if (room.options.length<=room.limit) startPlay(room,now);
  else phase(room,'vote',now,room.settings.voting);
}

function checkReady(room,now) {
  const submit=room.phase==='suggest';
  if (!submit && room.phase!=='vote') return;
  const responses=submit ? room.ideas : room.ballots;
  const voters=teamPlayers(room,1-teamOf(room));
  if (voters.length && voters.every(p=>responses[p.id])) {
    if (submit) closeSuggestions(room,now);
    else startPlay(room,now);
  }
}

function finish(room, reason, now) {
  const points=reason==='correct' ? value(room) : 0;
  room.result={reason,points,before:room.scores.slice()};
  room.scores[teamOf(room)]+=points;
  phase(room,'result',now,3);
}

function advance(room, now) {
  if (!room.deadline || now < room.deadline) return false;
  switch (room.phase) {
    case 'intro': beginCase(room,now); break;
    case 'suggest': closeSuggestions(room,now); break;
    case 'vote': startPlay(room,now); break;
    case 'result': phase(room,'score',now,5); break;
    case 'score':
      if (room.turn === room.deck.length-1) phase(room,'over',now);
      else { room.turn++; beginCase(room,now); }
      break;
    default: return false;
  }
  return true;
}

function stranded(room) {
  return !room.lead || !room.players.some(p=>p.id===room.informant && p.online);
}

function makeGame(cases) {
  const accepts = matcher(cases);
  const harder=cases.filter(isChallenge);
  return function act(room, player, action, now, reject=()=>{}) {
    if (!player.online || !action || action.step !== room.step || (room.deadline && now >= room.deadline)) return false;
    const { type, value:input } = action;
    const host = player.id === room.host;
    if (type === 'lobby' && host && room.phase !== 'lobby') {
      room.scores = [0,0];
      room.turn = 0;
      room.deck = [];
      for (const p of room.players) if (p.online && p.team === null) p.team = smallerTeam(room);
      phase(room,'lobby',now);
      return true;
    }
    if (room.phase === 'lobby') {
      if (type==='setting' && host && Object.hasOwn(settings,action.key) && settings[action.key].includes(input)) {
        room.settings[action.key]=input;
      } else if (type === 'team' && [0,1].includes(input)) player.team = input;
      else if (type === 'name' && host && [0,1].includes(action.team)) {
        const name = clean(input,18);
        if (!name || name.toLowerCase() === room.names[1-action.team].toLowerCase()) return false;
        room.names[action.team] = name;
      } else if (type === 'shuffle' && host) {
        shuffle(room.players.filter(p => p.online)).forEach((p,i) => { p.team = i%2; });
      } else if (type === 'start' && host && teamPlayers(room,0).length>=2 && teamPlayers(room,1).length>=2) {
        // Absent agents cannot take a seat or switch sides once a case is open.
        for (const p of room.players) if (!p.online) p.team = null;
        room.deck = room.settings.deck==='challenge' ? deal(harder,room.challengeUsed) : deal(cases,room.used);
        room.informants = [null,null];
        room.lead = null;
        phase(room,'intro',now,4);
      } else return false;
      return true;
    }
    if (player.team === null) return false;
    const entry=room.deck[room.turn];
    if (player.team!==teamOf(room) && room.phase==='suggest' && type==='suggest' && !room.ideas[player.id]) {
      const error=validateIdeas(entry,input);
      if (error) { reject(error); return false; }
      room.ideas[player.id]=input.map(w=>w.toLowerCase());
      checkReady(room,now);
      return true;
    }
    if (player.team!==teamOf(room) && room.phase==='vote' && type==='vote' && !room.ballots[player.id]) {
      if (!Array.isArray(input) || input.length>room.limit || new Set(input).size!==input.length ||
          !input.every(i=>Number.isInteger(i) && i>=0 && i<room.options.length)) return false;
      room.ballots[player.id]=input.slice();
      checkReady(room,now);
      return true;
    }
    if (room.phase!=='play') return false;
    if (host && type==='skip' && stranded(room)) {
      finish(room,'offline',now);
      return true;
    }
    if (player.team!==teamOf(room)) return false;
    if (player.id===room.informant) {
      if (type!=='clue' || room.clues.length || action.open!==0) return false;
      const error=validateClue(entry,room.banned,input,clueLimit(room));
      if (error) { reject(error); return false; }
      room.clues.push(clean(input,120));
      return true;
    }
    if (player.id===room.lead && type==='surrender') {
      finish(room,'surrender',now);
      return true;
    }
    if (!room.clues.length) return false;
    const guess=clean(input,80);
    if (type==='extraBan' && player.id===room.lead && room.turn>=2 && room.clues.length && !room.extraBanUsed) {
      const word=clean(input,24);
      const error=validateIdeas(entry,[word]);
      if (error || room.banned.some(w=>normalize(w)===normalize(word))) { reject(error || 'That word is already blocked.'); return false; }
      room.extraBan=word.toLowerCase();
      room.banned.push(room.extraBan);
      room.extraBanUsed=true;
      return true;
    }
    if (type==='tip' && player.id!==room.lead && guess) {
      room.tips=[...room.tips.filter(t=>t.id!==player.id), {id:player.id,text:guess}].slice(-8);
      return true;
    }
    if (player.id!==room.lead) return false;
    if (type!=='guess' || !normalize(guess) || room.attempts.some(a=>normalize(a)===normalize(guess))) return false;
    room.attempts.push(guess);
    if (accepts(entry,guess)) finish(room,'correct',now);
    else if (room.attempts.length===3) finish(room,'failed',now);
    return true;
  };
}

function view(room, player, now) {
  const { phase, step, code, host, names, scores, turn } = room;
  const active = teamOf(room);
  const data = { phase, step, code, host, names, scores, turn, active, me:player.id,
    remaining:Math.max(0,room.deadline-now), multiplier:multiplier(room),
    players:room.players.map(({id,name,team,online}) => ({id,name,team,online})) };
  if (phase==='lobby') data.settings=room.settings;
  if (!['suggest','vote','play','result','score'].includes(phase) || player.team===null) return data;
  const opponent=player.team!==active;
  const writer=player.id===room.informant;
  const done=phase==='score' || phase==='result';
  const item=room.deck[turn];
  Object.assign(data,{file:String(turn+1).padStart(3,'0'),
    lead:room.lead,informant:room.informant,limit:room.limit,value:value(room),
    clues:room.clues,attempts:room.attempts,clueLimit:clueLimit(room),banLimit:banLimit(room)});
  if (opponent || writer || done || room.clues.length > 0) data.category=item.category;
  if (opponent || writer || done) data.answer=item.answer;
  if (opponent || writer || done) data.extraBanUsed=room.extraBanUsed;
  if (opponent && (phase==='suggest' || phase==='vote')) {
    const responses=phase==='suggest' ? room.ideas : room.ballots;
    data.submitted=!!responses[player.id];
    data.ready=teamPlayers(room,1-active).filter(p=>responses[p.id]).length;
    if (phase==='vote') data.options=room.options;
  }
  if (done || (phase==='play' && (opponent || writer || (player.team===active && player.id!==room.informant)))) data.banned=room.banned;
  if (phase==='play') {
    data.requested=room.requested;
    data.extraBanUsed=room.extraBanUsed;
    if (!opponent) data.reminderIn=Math.max(0,room.remindAt-now);
    if (!opponent && !writer) data.tips=room.tips;
    if (player.id===host && stranded(room)) data.canSkip=true;
  }
  if (done) data.result=room.result;
  return data;
}

module.exports = { newRoom, addPlayer, presence, advance, makeGame, view, clean };
