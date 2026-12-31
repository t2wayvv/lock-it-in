const Avatars = require('./public/avatars');
// Record both positions at scoring time so reconnects cannot change the race.
function rank(rows, field, rankField) {
  const ordered = [...rows].sort((a, b) => b[field] - a[field]);
  ordered.forEach((row, i) => {
    const previous = ordered[i - 1];
    row[rankField] = previous && previous[field] === row[field] ? previous[rankField] : i + 1;
  });
  return ordered;
}

function celebration(room, rows) {
  const event = (kind, players, detail) => ({ kind, names: players.map(p => p.name), detail });
  const leaders = rows.filter(p => p.rank === 1);
  if (room.currentRound >= room.totalRounds) {
    return event('champion', leaders, `${rows[0].score} points${leaders.length > 1 ? ' each' : ''}`);
  }
  if (rows.every(p => !p.earned)) return event('blank', [], 'No points this round');

  // Only announce a streak when it crosses a new three-round milestone.
  const hot = rows.filter(p => p.streak > 0 && p.streak % 3 === 0);
  if (hot.length) {
    const milestone = Math.max(...hot.map(p => p.streak));
    return event('fire', hot.filter(p => p.streak === milestone), `${milestone} rounds in a row`);
  }
  const climbers = rows.filter(p => p.rocket && p.change >= 3);
  if (climbers.length) return event('comeback', climbers, `Up ${climbers[0].change} places`);

  const perfect = rows.filter(p => p.earned === room.categories.length * 10);
  if (perfect.length) return event('flawless', perfect, 'A unique answer in every category');

  const oldLeaders = rows.filter(p => p.oldRank === 1);
  const changed = oldLeaders.length !== leaders.length || leaders.some(p => p.oldRank !== 1);
  if (leaders.length > 1 && (changed || room.currentRound === 1)) {
    return event('tie', leaders, `Tied for first · ${leaders[0].score} points`);
  }
  if (room.currentRound > 1 && changed && leaders.length === 1) {
    return event('leader', leaders, `${leaders[0].score} points`);
  }
  return null;
}

module.exports = function lockResults(room, earned) {
  const rows = Object.values(room.players).map(({ id, name, avatar, score, streak }) => ({
    id, name: Avatars.label({name, avatar}), score, streak, earned: earned[id], before: score - earned[id]
  }));
  rank(rows, 'before', 'oldRank').forEach((row, i) => { row.oldIndex = i; });
  const ordered = rank(rows, 'score', 'rank');
  for (const row of ordered) {
    // All players begin tied. Joining later in the list isn't a comeback.
    row.change = room.currentRound === 1 ? 0 : row.oldRank - row.rank;
  }
  const climb = Math.max(0, ...ordered.map(row => row.change));
  for (const row of ordered) row.rocket = climb > 0 && row.change === climb;

  let special = celebration(room, ordered);
  const last = room.lastLockCelebration;
  if (special && last && special.kind !== 'champion' && special.kind === last.kind &&
      special.detail === last.detail && special.names.length === last.names.length &&
      special.names.every(name => last.names.includes(name))) {
    special = null;
  }
  const duration = special ? (special.kind === 'champion' ? 4000 : 3000) : 0;
  return { rows: ordered, special, duration, startedAt: Date.now() };
};
