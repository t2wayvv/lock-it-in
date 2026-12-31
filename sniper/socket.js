const gameApi = require('./game');
const Avatars = require('../public/avatars');

module.exports = function sniperBridge(io, broadcast) {
  function sync(room) {
    const game = room.sniper ??= gameApi.newGame(room.code);
    if (game.phase === 'lobby') {
      game.players = game.players.filter(p => room.players[p.id]?.connected);
    }
    for (const agent of game.players) {
      const member = room.players[agent.id];
      agent.online = !!member?.connected;
      if (member) agent.name = Avatars.label(member);
    }
    game.host = room.hostId;
    for (const member of Object.values(room.players)) {
      if (member.connected && !game.players.some(p => p.id === member.id)) gameApi.addPlayer(game, member.id, Avatars.label(member));
    }
    publish(room);
  }
  function publish(room) {
    const g = room.sniper; if (!g) return;
    for (const member of Object.values(room.players)) if (member.connected) io.to(member.socketId).emit('sniperBoard', gameApi.view(g, member.id));
    clearTimeout(g.timer);
    if (g.deadline) g.timer = setTimeout(() => { gameApi.advance(g, Date.now()); publish(room); }, Math.max(1, g.deadline - Date.now()));
  }
  function action(room, member, socket, payload = {}) {
    const g = room.sniper; if (!g) return;
    const now = Date.now();
    if (gameApi.advance(g, now)) return publish(room);
    let ok = false;
    if (payload.type === 'lobby' && member.id === g.host && g.phase === 'over') {
      clearTimeout(g.timer);
      room.sniper = null;
      room.phase = 'LOBBY';
      return broadcast(room);
    }
    if (payload.type === 'start') {
      ok = gameApi.start(g, member.id, now);
      if (ok) {
        room.phase = 'SNIPER';
        return broadcast(room);
      }
    }
    else if (payload.type === 'lock') ok = gameApi.lock(g, member.id, payload.action, now);
    else if (payload.type === 'guess') ok = gameApi.guess(g, member.id, payload.target, now);
    else if (payload.type === 'continue' && member.id === g.host) ok = gameApi.continueReveal(g, now);
    if (!ok) { socket.emit('sniperNotice', 'That action is unavailable.'); return; }
    if (g.phase === 'lockin' && Object.keys(g.locked).length === g.players.filter(p => !p.eliminated).length) gameApi.beginReveal(g, now);
    if (g.phase === 'final2' && Object.keys(g.locked).length === 2) gameApi.resolveFinal2(g, now);
    publish(room);
  }
  return {sync, action};
};
