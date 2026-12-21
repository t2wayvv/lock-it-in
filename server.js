const express = require('express');
const http = require('http');
const { Server } = require('socket.io');
const path = require('path');

const app = express();
const server = http.createServer(app);
const io = new Server(server);

app.use(express.static(path.join(__dirname, 'public')));

const FULL_ALPHABET = 'ABCDEFGHIJKLMNOPQRSTUVWXYZ'.split('');
const DEFAULT_LETTERS = 'ABCDEFGHIJKLMNOPRSTUVW'.split('');
const ROOM_CHARS = 'ABCDEFGHJKLMNPQRSTUVWXYZ23456789';
const ROOM_IDLE_TTL_MS = 30 * 60 * 1000;

const rooms = new Map();

function generateRoomCode(length = 4) {
  let code = '';
  for (let attempt = 0; attempt < 50; attempt += 1) {
    code = '';
    for (let i = 0; i < length; i += 1) {
      code += ROOM_CHARS[Math.floor(Math.random() * ROOM_CHARS.length)];
    }
    if (!rooms.has(code)) return code;
  }
  return `${code}${Math.floor(Math.random() * 9)}`;
}

function createRoom(code) {
  const room = {
    code,
    phase: 'LOBBY', // LOBBY | COUNTDOWN | PLAYING | VOTING | LEADERBOARD | GAMEOVER
    hostId: null,
    players: {},
    categories: ["Boy's Name", "Girl's Name", "Animal", "Food", "Country or City"],
    roundTime: 60,
    totalRounds: 5,
    currentRound: 0,
    timeLeft: 60,
    countdownLeft: 3,
    stopCalled: false,
    allowedLetters: [...DEFAULT_LETTERS],
    currentLetter: '',
    usedLetters: [],
    rejected: {},
    dupGroups: {},
    vetoes: {},
    vetoedKeys: {},
    stoppedBy: null,
    streakCallout: '',
    timerInterval: null,
    countdownInterval: null,
    cleanupTimeout: null
  };
  rooms.set(code, room);
  return room;
}

function clearRoomIntervals(room) {
  clearInterval(room.timerInterval);
  clearInterval(room.countdownInterval);
  room.timerInterval = null;
  room.countdownInterval = null;
}

function clearRoomCleanup(room) {
  if (room.cleanupTimeout) {
    clearTimeout(room.cleanupTimeout);
    room.cleanupTimeout = null;
  }
}

function scheduleRoomCleanupIfEmpty(room) {
  const hasConnected = Object.values(room.players).some(p => p.connected !== false);
  if (hasConnected) {
    clearRoomCleanup(room);
    return;
  }
  clearRoomCleanup(room);
  room.cleanupTimeout = setTimeout(() => {
    const stillActive = Object.values(room.players).some(p => p.connected !== false);
    if (!stillActive) {
      clearRoomIntervals(room);
      rooms.delete(room.code);
    }
  }, ROOM_IDLE_TTL_MS);
}

function serializeRoomState(room) {
  return {
    roomCode: room.code,
    phase: room.phase,
    hostId: room.hostId,
    players: room.players,
    categories: room.categories,
    roundTime: room.roundTime,
    totalRounds: room.totalRounds,
    currentRound: room.currentRound,
    timeLeft: room.timeLeft,
    countdownLeft: room.countdownLeft,
    stopCalled: room.stopCalled,
    allowedLetters: room.allowedLetters,
    currentLetter: room.currentLetter,
    usedLetters: room.usedLetters,
    rejected: room.rejected,
    dupGroups: room.dupGroups,
    vetoes: room.vetoes,
    vetoedKeys: room.vetoedKeys,
    stoppedBy: room.stoppedBy,
    streakCallout: room.streakCallout
  };
}

function broadcastRoomState(room) {
  io.to(room.code).emit('stateUpdate', serializeRoomState(room));
}

function findPlayerInRoom(room, socketId) {
  const token = Object.keys(room.players).find(
    t => room.players[t].socketId === socketId
  );
  return token ? { token, player: room.players[token] } : null;
}

function getVetoThreshold(room, targetId) {
  const eligibleCount = Object.values(room.players).filter(
    p => p.connected !== false && p.id !== room.hostId && p.id !== targetId
  ).length;
  if (eligibleCount <= 1) return 1;
  return Math.min(4, Math.ceil(eligibleCount / 2));
}

function reassignHostIfNeeded(room) {
  const tokens = Object.keys(room.players);
  if (tokens.length === 0) {
    clearRoomIntervals(room);
    room.phase = 'LOBBY';
    room.hostId = null;
    room.currentRound = 0;
    return;
  }
  if (!room.hostId || !room.players[room.hostId] || room.players[room.hostId].connected === false) {
    const connectedToken = tokens.find(t => room.players[t].connected !== false);
    room.hostId = connectedToken || tokens[0];
  }
}

function beginPlayingPhase(room) {
  clearRoomIntervals(room);
  room.phase = 'PLAYING';
  room.timeLeft = room.roundTime;
  room.stopCalled = false;
  room.stoppedBy = null;

  Object.values(room.players).forEach(p => {
    p.answers = {};
  });

  broadcastRoomState(room);

  room.timerInterval = setInterval(() => {
    room.timeLeft -= 1;
    io.to(room.code).emit('timerTick', { timeLeft: room.timeLeft, stopCalled: room.stopCalled });
    if (room.timeLeft <= 0) {
      endRound(room, room.stoppedBy || 'Time is up!');
    }
  }, 1000);
}

function endRound(room, reasonText = 'Time is up!') {
  if (room.phase !== 'PLAYING') return;
  clearRoomIntervals(room);
  room.phase = 'VOTING';
  room.stoppedBy = reasonText;
  room.rejected = {};
  room.dupGroups = {};
  room.vetoes = {};
  room.vetoedKeys = {};

  const letter = room.currentLetter.toLowerCase();
  const playerTokens = Object.keys(room.players);

  playerTokens.forEach(token => {
    const player = room.players[token];
    room.categories.forEach((_, idx) => {
      const ans = (player.answers[idx] || '').trim().toLowerCase();
      if (!ans || ans.length < 2 || !ans.startsWith(letter)) {
        room.rejected[`${token}_${idx}`] = true;
      }
    });
  });

  const hotPlayers = Object.values(room.players)
    .filter(p => (p.streak || 0) >= 2)
    .sort((a, b) => b.streak - a.streak);

  room.streakCallout = hotPlayers.length > 0
    ? `🔥 ${hotPlayers[0].name} is on a ${hotPlayers[0].streak}-round hot streak!`
    : '';

  broadcastRoomState(room);
}

function calculateScores(room) {
  const playerTokens = Object.keys(room.players);
  const roundEarned = {};
  const roundGotUnique = {};

  playerTokens.forEach(token => {
    roundEarned[token] = 0;
    roundGotUnique[token] = false;
  });

  room.categories.forEach((_, idx) => {
    const matchCounts = {};
    const playerMatchKeys = {};

    playerTokens.forEach(token => {
      const raw = (room.players[token].answers[idx] || '').trim();
      const norm = raw.toLowerCase();
      const key = `${token}_${idx}`;

      if (norm && !room.rejected[key]) {
        const group = room.dupGroups[key];
        const matchKey = group ? `GROUP_${group}` : `TEXT_${norm}`;
        playerMatchKeys[token] = matchKey;
        matchCounts[matchKey] = (matchCounts[matchKey] || 0) + 1;
      }
    });

    playerTokens.forEach(token => {
      const matchKey = playerMatchKeys[token];
      if (matchKey) {
        const isUnique = matchCounts[matchKey] === 1;
        const pts = isUnique ? 10 : 5;
        roundEarned[token] += pts;
        if (isUnique) roundGotUnique[token] = true;
      }
    });
  });

  playerTokens.forEach(token => {
    const player = room.players[token];
    player.score += roundEarned[token];
    if (roundGotUnique[token]) {
      player.streak = (player.streak || 0) + 1;
    } else if (roundEarned[token] === 0) {
      player.streak = 0;
    }
  });
}

function normalizeCode(raw) {
  return String(raw || '').toUpperCase().replace(/[^A-Z0-9]/g, '').slice(0, 6);
}

io.on('connection', (socket) => {
  let currentRoomCode = null;

  socket.on('createRoom', ({ name, token } = {}) => {
    const code = generateRoomCode(4);
    const room = createRoom(code);
    clearRoomCleanup(room);

    if (currentRoomCode && currentRoomCode !== code) {
      socket.leave(currentRoomCode);
    }
    currentRoomCode = code;
    socket.join(code);

    const playerToken = (token && typeof token === 'string' ? token : socket.id).slice(0, 40);
    const cleanName = (name || 'Host').trim().slice(0, 18);

    room.players[playerToken] = {
      id: playerToken,
      socketId: socket.id,
      name: cleanName,
      score: 0,
      streak: 0,
      answers: {},
      connected: true
    };
    room.hostId = playerToken;

    socket.emit('sessionReady', { roomCode: code, playerToken, name: cleanName });
    broadcastRoomState(room);
  });

  socket.on('joinGame', ({ roomCode, name, token } = {}) => {
    const code = normalizeCode(roomCode);
    if (!code) {
      socket.emit('roomError', 'Enter a valid room code or create a new room.');
      return;
    }
    const room = rooms.get(code);
    if (!room) {
      socket.emit('roomError', `Room "${code}" was not found. Check the code or create a new room.`);
      return;
    }

    clearRoomCleanup(room);
    if (currentRoomCode && currentRoomCode !== code) {
      socket.leave(currentRoomCode);
    }
    currentRoomCode = code;
    socket.join(code);

    const playerToken = (token && typeof token === 'string' ? token : socket.id).slice(0, 40);
    const cleanName = (name || 'Player').trim().slice(0, 18);

    if (room.players[playerToken]) {
      room.players[playerToken].socketId = socket.id;
      room.players[playerToken].connected = true;
      if (typeof room.players[playerToken].streak !== 'number') {
        room.players[playerToken].streak = 0;
      }
      if (cleanName) {
        room.players[playerToken].name = cleanName;
      }
    } else {
      room.players[playerToken] = {
        id: playerToken,
        socketId: socket.id,
        name: cleanName,
        score: 0,
        streak: 0,
        answers: {},
        connected: true
      };
    }

    reassignHostIfNeeded(room);
    socket.emit('sessionReady', {
      roomCode: code,
      playerToken,
      name: room.players[playerToken].name
    });
    broadcastRoomState(room);
  });

  socket.on('updateSettings', ({ categories, roundTime, totalRounds, allowedLetters } = {}) => {
    if (!currentRoomCode) return;
    const room = rooms.get(currentRoomCode);
    if (!room || room.phase !== 'LOBBY') return;
    const found = findPlayerInRoom(room, socket.id);
    if (!found || found.token !== room.hostId) return;

    if (Array.isArray(categories) && categories.length > 0) {
      room.categories = categories.map(c => String(c).trim()).filter(Boolean).slice(0, 10);
    }
    if (roundTime >= 15 && roundTime <= 300) {
      room.roundTime = Number(roundTime);
    }
    if (totalRounds >= 1 && totalRounds <= 20) {
      room.totalRounds = Number(totalRounds);
    }
    if (Array.isArray(allowedLetters) && allowedLetters.length > 0) {
      room.allowedLetters = allowedLetters.filter(l => FULL_ALPHABET.includes(l));
    }
    broadcastRoomState(room);
  });

  socket.on('startRound', () => {
    if (!currentRoomCode) return;
    const room = rooms.get(currentRoomCode);
    if (!room || Object.keys(room.players).length === 0) return;
    const found = findPlayerInRoom(room, socket.id);
    if (!found || found.token !== room.hostId) return;
    if (room.phase === 'COUNTDOWN' || room.phase === 'PLAYING') return;

    if (room.phase === 'LOBBY' || room.phase === 'GAMEOVER') {
      room.currentRound = 1;
      Object.values(room.players).forEach(p => {
        p.score = 0;
        p.streak = 0;
      });
      room.usedLetters = [];
    } else {
      room.currentRound += 1;
    }

    const pool = room.allowedLetters.length > 0 ? room.allowedLetters : DEFAULT_LETTERS;
    let available = pool.filter(l => !room.usedLetters.includes(l));
    if (available.length === 0) {
      room.usedLetters = [];
      available = [...pool];
    }

    const letter = available[Math.floor(Math.random() * available.length)];
    room.usedLetters.push(letter);
    room.currentLetter = letter;
    room.countdownLeft = 3;
    room.phase = 'COUNTDOWN';
    room.stopCalled = false;
    room.stoppedBy = null;
    room.streakCallout = '';

    clearRoomIntervals(room);
    broadcastRoomState(room);
    io.to(room.code).emit('countdownTick', { count: room.countdownLeft });

    room.countdownInterval = setInterval(() => {
      room.countdownLeft -= 1;
      if (room.countdownLeft > 0) {
        io.to(room.code).emit('countdownTick', { count: room.countdownLeft });
        broadcastRoomState(room);
      } else {
        beginPlayingPhase(room);
      }
    }, 1000);
  });

  socket.on('syncAnswers', (answers) => {
    if (!currentRoomCode) return;
    const room = rooms.get(currentRoomCode);
    if (!room || room.phase !== 'PLAYING') return;
    const found = findPlayerInRoom(room, socket.id);
    if (found) found.player.answers = answers || {};
  });

  socket.on('callStop', (answers) => {
    if (!currentRoomCode) return;
    const room = rooms.get(currentRoomCode);
    if (!room || room.phase !== 'PLAYING' || room.stopCalled) return;
    const found = findPlayerInRoom(room, socket.id);
    if (!found) return;

    found.player.answers = answers || {};
    room.stopCalled = true;
    room.stoppedBy = `${found.player.name} locked it in!`;
    if (room.timeLeft > 8) room.timeLeft = 8;
    io.to(room.code).emit('stopTriggered', { stopperName: found.player.name, timeLeft: room.timeLeft });
  });

  socket.on('toggleReject', ({ targetId, catIdx } = {}) => {
    if (!currentRoomCode) return;
    const room = rooms.get(currentRoomCode);
    if (!room || room.phase !== 'VOTING') return;
    const found = findPlayerInRoom(room, socket.id);
    if (!found || found.token !== room.hostId) return;

    const key = `${targetId}_${catIdx}`;
    room.rejected[key] = !room.rejected[key];
    if (room.rejected[key]) delete room.dupGroups[key];
    room.vetoes[key] = [];
    room.vetoedKeys[key] = false;
    broadcastRoomState(room);
  });

  socket.on('toggleVeto', ({ targetId, catIdx } = {}) => {
    if (!currentRoomCode) return;
    const room = rooms.get(currentRoomCode);
    if (!room || room.phase !== 'VOTING') return;
    const found = findPlayerInRoom(room, socket.id);
    if (!found || found.token === room.hostId || found.token === targetId) return;

    const key = `${targetId}_${catIdx}`;
    if (room.vetoedKeys[key]) return;

    if (!room.vetoes[key]) room.vetoes[key] = [];
    const idx = room.vetoes[key].indexOf(found.token);
    if (idx === -1) room.vetoes[key].push(found.token);
    else room.vetoes[key].splice(idx, 1);

    const threshold = getVetoThreshold(room, targetId);
    if (room.vetoes[key].length >= threshold) {
      room.rejected[key] = !room.rejected[key];
      if (room.rejected[key]) delete room.dupGroups[key];
      room.vetoedKeys[key] = true;
    }
    broadcastRoomState(room);
  });

  socket.on('setDupGroup', ({ targetId, catIdx, group } = {}) => {
    if (!currentRoomCode) return;
    const room = rooms.get(currentRoomCode);
    if (!room || room.phase !== 'VOTING') return;
    const found = findPlayerInRoom(room, socket.id);
    if (!found || found.token !== room.hostId) return;

    const key = `${targetId}_${catIdx}`;
    if (!group) {
      delete room.dupGroups[key];
    } else {
      room.dupGroups[key] = group;
      room.rejected[key] = false;
    }
    broadcastRoomState(room);
  });

  socket.on('finishVoting', () => {
    if (!currentRoomCode) return;
    const room = rooms.get(currentRoomCode);
    if (!room || room.phase !== 'VOTING') return;
    const found = findPlayerInRoom(room, socket.id);
    if (!found || found.token !== room.hostId) return;

    calculateScores(room);
    if (room.currentRound >= room.totalRounds) {
      room.phase = 'GAMEOVER';
      broadcastRoomState(room);
      Object.values(room.players).forEach(p => {
        p.score = 0;
        p.streak = 0;
      });
    } else {
      room.phase = 'LEADERBOARD';
      broadcastRoomState(room);
    }
  });

  socket.on('backToLobby', () => {
    if (!currentRoomCode) return;
    const room = rooms.get(currentRoomCode);
    if (!room) return;
    const found = findPlayerInRoom(room, socket.id);
    if (!found || found.token !== room.hostId) return;

    clearRoomIntervals(room);
    Object.values(room.players).forEach(p => {
      p.score = 0;
      p.streak = 0;
    });
    room.phase = 'LOBBY';
    room.currentRound = 0;
    broadcastRoomState(room);
  });

  socket.on('resetScores', () => {
    if (!currentRoomCode) return;
    const room = rooms.get(currentRoomCode);
    if (!room) return;
    const found = findPlayerInRoom(room, socket.id);
    if (!found || found.token !== room.hostId) return;

    Object.values(room.players).forEach(p => {
      p.score = 0;
      p.streak = 0;
    });
    room.usedLetters = [];
    room.currentRound = 0;
    broadcastRoomState(room);
  });

  socket.on('disconnect', () => {
    if (!currentRoomCode) return;
    const room = rooms.get(currentRoomCode);
    if (!room) return;
    const found = findPlayerInRoom(room, socket.id);
    if (found) {
      found.player.connected = false;
      if (room.phase === 'LOBBY') {
        delete room.players[found.token];
      }
    }
    reassignHostIfNeeded(room);
    broadcastRoomState(room);
    scheduleRoomCleanupIfEmpty(room);
  });
});

const PORT = process.env.PORT || 3000;
server.listen(PORT, () => {
  console.log(`Game server running at http://localhost:${PORT}`);
});
