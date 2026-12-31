const Avatars = require('../public/avatars');
// Classified uses the arcade's roster, socket and host. Never put case data
// into the public room state. Each socket gets only its own board.
const { load } = require('./library');
const { newRoom, addPlayer, presence, advance, makeGame, view } = require('./game');
const act = makeGame(load());

module.exports = function classifiedBridge(io, broadcast) {
  function sync(room) {
    const game = room.classified ??= newRoom(room.code);
    for (const agent of game.players) {
      const member=room.players[agent.memberId];
      if (agent.online && !member?.connected) presence(game,agent,false);
    }
    for (const member of Object.values(room.players)) {
      if (!member.connected) continue;
      let agent=game.players.find(p=>p.memberId===member.id);
      if (!agent) {
        agent=addPlayer(game,member.name);
        agent.memberId=member.id;
        if (game.phase!=='lobby') agent.team=null;
      }
      agent.name=Avatars.label(member);
      if (!agent.online) presence(game,agent,true);
    }
    game.host=game.players.find(p=>p.memberId===room.hostId)?.id;
    publish(room);
  }

  function publish(room) {
    const game=room.classified;
    const now=Date.now();
    clearTimeout(game.timer);
    for (const agent of game.players) {
      const member=room.players[agent.memberId];
      if (member?.connected) io.to(member.socketId).emit('classifiedBoard',view(game,agent,now));
    }
    if (game.deadline) {
      game.timer=setTimeout(()=>{
        advance(game,Date.now());
        publish(room);
      },Math.max(1,game.deadline-now));
    }
  }

  function action(room,member,socket,payload) {
    const game=room.classified;
    const agent=game.players.find(p=>p.memberId===member.id);
    if (!agent) return;
    const now=Date.now();
    if (advance(game,now)) return publish(room);
    let error;
    if (!act(game,agent,payload,now,msg=>{error=msg;})) {
      socket.emit('classifiedNotice',error || 'That action is unavailable. Check your role or previous guesses.');
      return;
    }
    const phase=game.phase==='lobby'?'LOBBY':'CLASSIFIED';
    if (room.phase!==phase) {
      room.phase=phase;
      broadcast(room);
    } else publish(room);
  }
  return {sync,action};
};
