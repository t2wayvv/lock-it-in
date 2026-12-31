const test = require('node:test');
const assert = require('node:assert/strict');
const { readFileSync, existsSync } = require('node:fs');
const { join } = require('node:path');
const { io } = require('../server');

test('the homepage ships all local scripts and stylesheets', () => {
  const root = join(__dirname, '../public');
  const html = readFileSync(join(root, 'index.html'), 'utf8');
  for (const [, path] of html.matchAll(/(?:src|href)="(\/[^"]+\.(?:js|css))"/g)) {
    if (path === '/socket.io/socket.io.js') continue;
    assert.ok(existsSync(join(root, path)), path);
  }
  for (const [, source] of html.matchAll(/<script[^>]*>([\s\S]*?)<\/script>/g)) {
    new Function(source);
  }
});

test('four lobby seats can start Sniper, target a string ID and take a Last Breath', t => {
  t.mock.timers.enable({apis: ['setTimeout']});
  let state;
  const boards = new Map();
  t.mock.method(io, 'to', target => ({ emit(event, data) {
    if (event === 'stateUpdate') state = structuredClone(data);
    if (event === 'sniperBoard') boards.set(target, structuredClone(data));
  }}));
  function connect(id) {
    const seat = {};
    io.listeners('connection')[0]({
      id, join(){}, emit(){}, on(event, handler){ seat[event] = handler; }
    });
    return seat;
  }
  const players = ['p_blue','p_red','p_green','p_gold'].map(connect);
  const [host, shooter, third, fourth] = players;
  host.createRoom({name:'Alex', avatar:'😎'});
  t.after(() => host.endRoom());
  const roomCode = state.roomCode;
  for (const [i, seat] of players.entries()) {
    if (i) seat.joinGame({roomCode, name:'Player '+i});
  }
  host.switchGameType({gameType:'sniper'});
  assert.equal(boards.get('p_blue').players.length, 4);
  host.sniperAction({type:'start'});
  assert.equal(state.phase, 'SNIPER');
  host.switchGameType({gameType:'lock-it-in'});
  assert.equal(state.gameType, 'sniper');
  const lock = (seat, type, target) => seat.sniperAction({type:'lock', action:{type, target}});
  lock(host, 'DIRECT_SHIELD', 'p_green');
  lock(shooter, 'FIRE', 'p_blue');
  lock(third, 'SHIELD_ALL');
  lock(fourth, 'SHIELD_ALL');
  assert.equal(boards.get('p_blue').phase, 'reveal');
  host.sniperAction({type:'continue'});
  assert.equal(boards.get('p_blue').currentVictim, 'p_blue');
  host.sniperAction({type:'guess', target:'p_red'});
  assert.equal(boards.get('p_red').me.lives, 1);
  assert.equal(boards.get('p_blue').me.lives, 2);
});
