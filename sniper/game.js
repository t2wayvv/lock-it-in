const cleanName = (s) => String(s || '').trim().replace(/\s+/g, ' ').slice(0, 24) || 'Player';
const pick = (items) => items[Math.floor(Math.random() * items.length)];

const lines = {
  all: ['{n} raises a fortress of light. Every bullet bounces away!', '{n} is wrapped in steel. Safe this round!'],
  direct: ['{v} reads the shot! It ricochets off {v} and slams into {s}!', '{v} catches {s}’s bullet and sends it screaming home!'],
  shot: ['{v} got shot!', 'The room goes silent. {v} got hit from multiple angles!'],
  save: ['{v} names the right shooter! The bullet snaps back into {s}!', '{v} calls the shot. {s} takes the ricochet!'],
  hit: ['Wrong call. {v} takes the hit. Shooter: {s}.', '{v} guesses wrong. {s}’s shot lands!'],
  eliminate: ['{v} is out! The arena claims another.', '{v} drops to zero. ELIMINATED!'],
  clash: ['{a} outplays {b}!', '{a} catches {b} completely off guard!'],
  tie: ['Both players commit to the same move. Standoff!', 'A perfect mirror. The duel pushes on!']
};
function line(key, values = {}) { return pick(lines[key]).replace(/\{(\w+)\}/g, (_, k) => values[k] ?? ''); }

function newGame(code, opts = {}) {
  return { code, phase: 'lobby', step: 0, players: [], host: null, round: 0,
    lockSeconds: Math.max(15, Math.min(20, opts.lockSeconds || 18)), lastBreathSeconds: Math.max(3, Math.min(5, opts.lastBreathSeconds || 5)),
    locked: {}, lastShieldRound: {}, beats: [], beatIndex: 0, pendingVictims: [], currentVictim: null, result: null, deadline: 0, winner: null };
}
function addPlayer(game, id, name) {
  if (game.players.some(p => p.id === id)) return game.players.find(p => p.id === id);
  if (game.phase !== 'lobby' || game.players.length >= 10) return null;
  const p = { id, name: cleanName(name), lives: 2, shields: 2, eliminated: false, online: true };
  game.players.push(p); game.host ??= id; return p;
}
function alive(g) { return g.players.filter(p => !p.eliminated && p.lives > 0); }
function start(g, actor, now = Date.now()) {
  if (g.phase !== 'lobby' || actor !== g.host || g.players.length < 4 || g.players.length > 10) return false;
  g.players.forEach(p => { p.lives = 2; p.shields = 2; p.eliminated = false; });
  g.round = 0; g.winner = null; beginRound(g, now); return true;
}
function beginRound(g, now) {
  g.round++; g.locked = {}; g.beats = []; g.beatIndex = 0; g.pendingVictims = []; g.currentVictim = null; g.result = null;
  g.phase = alive(g).length === 2 ? 'final2' : 'lockin';
  g.step++; g.deadline = now + g.lockSeconds * 1000;
}
function damage(p) { p.lives = Math.max(0, p.lives - 1); if (!p.lives) p.eliminated = true; }
function lock(g, actor, input, now = Date.now()) {
  if (!['lockin', 'final2'].includes(g.phase) || now >= g.deadline || g.locked[actor] || !alive(g).some(p => p.id === actor)) return false;
  const a = typeof input === 'string' ? { type: input } : input || {};
  const type = String(a.type || '').toUpperCase();
  if (!['FIRE', 'SHIELD_ALL', 'DIRECT_SHIELD', 'BAIT'].includes(type)) return false;
  const p = g.players.find(x => x.id === actor);
  if (g.phase === 'final2') {
    if (type === 'SHIELD_ALL') return false;
    if (!['FIRE', 'DIRECT_SHIELD', 'BAIT'].includes(type)) return false;
    g.locked[actor] = { type }; return true;
  }
  if (type === 'BAIT') return false;
  if (type === 'SHIELD_ALL') {
    if (!p.shields || g.lastShieldRound[actor] === g.round - 1) return false;
    p.shields--; g.lastShieldRound[actor] = g.round;
  } else {
    const target = a.target;
    if (!target || target === actor || !alive(g).some(x => x.id === target)) return false;
    g.locked[actor] = { type, target }; return true;
  }
  g.locked[actor] = { type }; return true;
}
function beginReveal(g, now) {
  if (g.phase === 'final2') return resolveFinal2(g, now);
  g.phase = 'reveal'; g.step++; g.deadline = 0; g.beats = [];
  const all = alive(g).filter(p => g.locked[p.id]?.type === 'SHIELD_ALL');
  if (all.length) g.beats.push({ kind: 'shield_all', text: all.map(p => line('all', { n: p.name })).join(' '), players: all.map(p => p.id) });
  const direct = alive(g).filter(p => g.locked[p.id]?.type === 'DIRECT_SHIELD');
  const intercepted = new Set();
  for (const victim of direct) {
    for (const shooter of g.players.filter(p => !p.eliminated)) if (g.locked[shooter.id]?.type === 'FIRE' && g.locked[shooter.id].target === victim.id && g.locked[victim.id].target === shooter.id) {
      intercepted.add(shooter.id); damage(shooter);
      g.beats.push({ kind: 'direct_ricochet', text: line('direct', {v:victim.name,s:shooter.name}), players:[victim.id,shooter.id] });
    }
  }
  const shots = new Map();
  for (const shooter of g.players.filter(p => !p.eliminated)) {
    const a = g.locked[shooter.id];
    if (a?.type !== 'FIRE' || intercepted.has(shooter.id)) continue;
    const victim = g.players.find(p => p.id === a.target);
    if (!victim || victim.eliminated || g.locked[victim.id]?.type === 'SHIELD_ALL') continue;
    if (g.locked[victim.id]?.type === 'DIRECT_SHIELD' && g.locked[victim.id].target === shooter.id) continue;
    const arr = shots.get(victim.id) || []; arr.push(shooter.id); shots.set(victim.id, arr);
  }
  for (const [id, shooters] of shots) g.pendingVictims.push({ id, shooters });
  const firstText = g.beats[0]?.text;
  if (firstText) { g.beatIndex=0; g.phase='reveal'; g.step++; return true; }
  g.beatIndex=-1; startVictim(g,now); return true;
}
function continueReveal(g, now=Date.now()) {
  if (g.phase !== 'reveal') return false;
  if (g.beatIndex < g.beats.length-1) { g.beatIndex++; g.step++; return true; }
  if (g.pendingVictims.length) { startVictim(g,now); return true; }
  status(g,now); return true;
}
function nextBeat(g, now) {
  const visibleEnd=g.beats.findIndex((b,i)=>i>g.beatIndex && b.kind==='shot_announcement');
  if (visibleEnd>=0) { g.beatIndex=visibleEnd; g.phase='last_breath'; const c=g.pendingVictims.shift(); g.currentVictim=c; g.deadline=now+g.lastBreathSeconds*1000; g.step++; return; }
  if (g.pendingVictims.length) return startVictim(g,now);
  status(g, now);
}
function startVictim(g, now) {
  const next = g.pendingVictims.shift();
  if (!next) return status(g, now);
  const v = g.players.find(p => p.id === next.id);
  if (!v || v.eliminated) return startVictim(g, now);
  g.currentVictim = next; g.phase = 'last_breath'; g.step++; g.deadline = now + g.lastBreathSeconds * 1000;
  g.beats.push({ kind: 'shot_announcement', text: next.shooters.length > 1 ? `${v.name} got hit from multiple angles!` : `${v.name} got shot!`, victim:v.id });
  g.beatIndex = g.beats.length - 1;
}
function guess(g, actor, target, now = Date.now()) {
  if (g.phase !== 'last_breath' || actor !== g.currentVictim?.id || now >= g.deadline || !alive(g).some(p => p.id === target)) return false;
  resolveGuess(g, target, now); return true;
}
function resolveGuess(g, target, now) {
  const c = g.currentVictim, victim = g.players.find(p => p.id === c.id);
  if (c.shooters.includes(target)) {
    const s = g.players.find(p => p.id === target); damage(s);
    g.beats.push({ kind:'last_breath_save', text:line('save',{v:victim.name,s:s.name}), players:[victim.id,s.id] });
  } else {
    damage(victim);
    const names = c.shooters.map(id => g.players.find(p=>p.id===id)?.name).filter(Boolean).join(' and ');
    g.beats.push({ kind:'last_breath_hit', text:line('hit',{v:victim.name,s:names}), players:[victim.id,...c.shooters] });
    if (victim.eliminated) g.beats.push({ kind:'elimination', text:line('eliminate',{v:victim.name}), players:[victim.id] });
  }
  g.currentVictim = null; g.deadline = 0; g.phase = 'reveal'; g.step++;
  g.beatIndex = g.beats.length - 1;
  if (g.pendingVictims.length) startVictim(g, now); else status(g,now);
}
function resolveFinal2(g, now) {
  const ps = alive(g); if (ps.length !== 2) return status(g, now);
  const [a,b] = ps, x=g.locked[a.id]?.type, y=g.locked[b.id]?.type;
  if (x === y) g.beats = [{kind:'standoff',text:line('tie'),players:[a.id,b.id]}];
  else {
    const wins = { FIRE:'BAIT', DIRECT_SHIELD:'FIRE', BAIT:'DIRECT_SHIELD' };
    const loser = wins[x] === y ? b : a, winner = loser === a ? b : a;
    damage(loser);
    g.beats = [{kind:'duel',text:line('clash',{a:winner.name,b:loser.name}) + (loser.eliminated ? ` ${line('eliminate',{v:loser.name})}` : ''),players:[winner.id,loser.id]}];
  }
  status(g, now); return true;
}
function status(g, now) {
  const survivors = alive(g);
  g.phase = survivors.length <= 1 ? 'over' : 'status'; g.step++; g.deadline = 0;
  g.winner = survivors.length === 1 ? survivors[0].id : null;
  if (g.phase === 'status') { g.phase = 'intermission'; g.deadline = now + 1800; }
}
function advance(g, now = Date.now()) {
  if (g.phase === 'lockin' && now >= g.deadline) return beginReveal(g, now);
  if (g.phase === 'final2' && now >= g.deadline) return resolveFinal2(g, now);
  if (g.phase === 'last_breath' && now >= g.deadline) { resolveGuess(g, null, now); return true; }
  if (g.phase === 'intermission' && now >= g.deadline) { beginRound(g, now); return true; }
  return false;
}
function view(g, player) {
  const own = player && g.players.find(p => p.id === player);
  const active = alive(g).map(({id,name,lives,shields,eliminated}) => ({id,name,lives,shields,eliminated}));
  return {code:g.code,phase:g.phase,step:g.step,round:g.round,deadline:g.deadline,players:g.players.map(({id,name,lives,shields,eliminated})=>({id,name,lives,shields,eliminated})),alive:active,host:g.host,beats:g.beats.slice(0,g.beatIndex+1),currentVictim:g.currentVictim?.id ?? null,locked:!!g.locked[player],myId:player,me:own ? {lives:own.lives,shields:own.shields,eliminated:own.eliminated} : null,winner:g.winner,final2:alive(g).length===2};
}
module.exports = { newGame, addPlayer, start, lock, guess, advance, view, beginReveal, continueReveal, resolveFinal2 };
