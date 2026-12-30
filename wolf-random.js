const { prompts, categoryNames } = require('./lone-wolf-prompts');

const inCategory = (p, name) => !name || p.category === name || p.topic === name;
const duelPool = prompts.filter(p => p.type === 'text' && !p.trap);
const trapCategories = categoryNames.filter(name =>
  prompts.some(p => p.trap && inCategory(p,name)) &&
  prompts.some(p => !p.trap && inCategory(p,name)));

function drawBlindPrompt(room, random = Math.random) {
  const { lwRandomCategory: category, lwTrapInterval: interval, lwDuel: duel } = room;
  const source = duel ? duelPool : prompts;
  const matching = source.filter(p => inCategory(p,category));
  // Traps and Player picker have no legal duel questions.
  const pool = matching.length ? matching : source;
  const traps = pool.filter(p => p.trap);
  const regular = pool.filter(p => !p.trap && (room.lwIncludePlayers || category === 'Player picker' || p.type === 'text'));
  const first = room.lwUsedPrompts.length === 0;
  // A forced regular round after each trap leaves N-1 eligible rounds per N.
  const chance = !interval || (!first && room.lwTrapPrompt) ? 0 : 1 / (first ? interval : interval-1);
  const wantTrap = !regular.length || (traps.length && random() < chance);
  const candidates = wantTrap ? traps : regular;
  const used = new Set(room.lwUsedPrompts);
  const fresh = candidates.filter(p => !used.has(p.text));
  // Once exhausted, recycle the oldest half so recent questions stay out.
  const choices = fresh.length ? fresh : candidates
    .sort((a,b) => room.lwUsedPrompts.indexOf(a.text)-room.lwUsedPrompts.indexOf(b.text))
    .slice(0, Math.ceil(candidates.length/2));
  const card = choices[Math.floor(random()*choices.length)];
  room.lwUsedPrompts = room.lwUsedPrompts.filter(text => text !== card.text);
  room.lwUsedPrompts.push(card.text);
  room.lwPrompt = card.text;
  room.lwPromptType = card.type;
  room.lwTrapPrompt = card.trap;
}

module.exports = { drawBlindPrompt, trapCategories, duelPool };
