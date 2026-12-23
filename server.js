const lockResults = require('./lock-results');
const express = require('express');
const http = require('http');
const { Server } = require('socket.io');
const path = require('path');
const maskPuzzle = require('./fourward-masks');
const fourwardPuzzles = require('./fourward-puzzles').map(maskPuzzle);

const app = express();
const server = http.createServer(app);
const io = new Server(server);

app.use(express.static(path.join(__dirname, 'public')));

const previewFourward = process.argv.includes('--fourward-preview');
const fourwardByDate = new Map(fourwardPuzzles.map(puzzle => [puzzle.date, puzzle]));
const dublinCalendar = new Intl.DateTimeFormat('en-CA', {
  timeZone: 'Europe/Dublin', year: 'numeric', month: '2-digit', day: '2-digit'
});
function dublinDate() {
  // Locale punctuation and field order can vary between Node/ICU versions.
  const parts = Object.fromEntries(dublinCalendar.formatToParts(new Date()).map(p => [p.type, p.value]));
  return [parts.year, parts.month, parts.day].join('-');
}
function fourwardDate(requestedDate) {
  const today = dublinDate();
  // Only the separate loopback preview server accepts a date from a player.
  if (!previewFourward) return today;
  if (requestedDate) return requestedDate;
  const tomorrow = new Date(today + 'T00:00:00Z');
  tomorrow.setUTCDate(tomorrow.getUTCDate() + 1);
  return tomorrow.toISOString().slice(0, 10);
}

app.post('/api/fourward/reveal', express.json(), (req, res) => {
  const { date } = req.body || {};
  const puzzle = fourwardByDate.get(fourwardDate(req.body?.date));
  if (!puzzle || date !== puzzle.date) return res.status(400).json({ error: 'Puzzle unavailable.' });
  res.json({ solutions: puzzle.solutions });
});
app.get('/api/fourward/today', (req, res) => {
  res.set('Cache-Control', 'no-store');
  const date = fourwardDate(req.query.date);
  const puzzle = fourwardByDate.get(date);
  const preview = previewFourward ? {
    first: fourwardPuzzles[0].date, last: fourwardPuzzles.at(-1).date
  } : undefined;
  if (!puzzle) return res.status(404).json({
    preview,
    unavailable: true, date, launchDate: fourwardPuzzles[0].date,
    error: `No FourWard puzzle is scheduled for ${date} (Dublin time).`
  });
  res.json({ preview, id: puzzle.id, date: puzzle.date, words: shuffleArray(puzzle.words), linkers: shuffleArray(puzzle.linkers) });
});
app.post('/api/fourward/lifeline', express.json(), (req, res) => {
  const puzzle = fourwardByDate.get(fourwardDate(req.body?.date));
  if (!puzzle || req.body?.date !== puzzle.date) {
    return res.status(400).json({ error: 'Puzzle unavailable.' });
  }
  const answers = new Set(puzzle.solutions.map(s => s.linker));
  const decoys = puzzle.linkers.filter(linker => !answers.has(linker));
  res.json({ removed: shuffleArray(decoys).slice(0, 2) });
});
app.post('/api/fourward/check', express.json(), (req, res) => {
  const { date, linker, words } = req.body || {};
  const puzzle = fourwardByDate.get(fourwardDate(req.body?.date));
  if (!puzzle || date !== puzzle.date || !Array.isArray(words) || words.length !== 4) return res.status(400).json({ error: 'Invalid daily selection.' });
  if (new Set(words).size !== 4 || !words.every(w => puzzle.words.includes(w)) || !puzzle.linkers.includes(linker)) {
    return res.status(400).json({ error: 'Refresh to load the current board.' });
  }
  const solution = puzzle.solutions.find(s => s.linker === linker && s.tiles.every(t => words.includes(t)));
  res.json(solution ? { correct: true, solution } : { correct: false });
});

const FULL_ALPHABET = 'ABCDEFGHIJKLMNOPQRSTUVWXYZ'.split('');
const DEFAULT_LETTERS = 'ABCDEFGHIJKLMNOPRSTUVW'.split('');
const ROOM_CHARS = 'ABCDEFGHJKLMNPQRSTUVWXYZ23456789';
const ROOM_IDLE_TTL_MS = 30 * 60 * 1000;
const MAX_PLAYERS_PER_ROOM = 15;

const LONE_WOLF_PROMPTS = [
  // Original prompts
  { text: 'Name your favourite person here', type: 'player', trap: false },
  { text: 'Who in this room is most likely to be late?', type: 'player', trap: false },
  { text: 'Who would survive a zombie apocalypse longest?', type: 'player', trap: false },
  { text: 'Who gives the worst advice in this group?', type: 'player', trap: false },
  { text: 'Who is most likely to accidentally text their ex?', type: 'player', trap: false },
  { text: 'Who would win in a bar debate with zero facts?', type: 'player', trap: false },
  { text: 'Pick a number between 1 and 6', type: 'text', trap: true },
  { text: 'Name a primary or secondary color', type: 'text', trap: true },
  { text: 'Name a day of the week', type: 'text', trap: true },
  { text: 'Name a fruit', type: 'text', trap: false },
  { text: 'Name a Nigerian street food or snack', type: 'text', trap: false },
  { text: 'Name a European city', type: 'text', trap: false },
  { text: 'Name a Premier League club', type: 'text', trap: false },
  { text: 'Name a late-night takeaway', type: 'text', trap: false },
  { text: 'Name a streaming platform', type: 'text', trap: false },
  { text: 'Name a social media app', type: 'text', trap: false },
  { text: 'Name a fast-food chain', type: 'text', trap: false },
  { text: 'Name a cartoon or anime character', type: 'text', trap: false },

  // Music, instruments & culture
  { text: 'Name a musical instrument', type: 'text', trap: false },
  { text: 'Name a pop star or solo singer', type: 'text', trap: false },
  { text: 'Name a rock or hip-hop band', type: 'text', trap: false },
  { text: 'Name a movie franchise', type: 'text', trap: false },
  { text: 'Name a superhero', type: 'text', trap: false },
  { text: 'Name a video game', type: 'text', trap: false },
  { text: 'Name a sitcom or TV show', type: 'text', trap: false },

  // Food, drink & everyday life
  { text: 'Name a vegetable', type: 'text', trap: false },
  { text: 'Name a pizza topping', type: 'text', trap: false },
  { text: 'Name a coffee shop chain', type: 'text', trap: false },
  { text: 'Name a cheese', type: 'text', trap: false },
  { text: 'Name a type of pasta', type: 'text', trap: false },
  { text: 'Name a cocktail or mocktail', type: 'text', trap: false },
  { text: 'Name a breakfast food', type: 'text', trap: false },
  { text: 'Name a chocolate bar', type: 'text', trap: false },
  { text: 'Name a crisp/chip flavour', type: 'text', trap: false },

  // Places, travel & nature
  { text: 'Name a country in South America', type: 'text', trap: false },
  { text: 'Name an Asian country', type: 'text', trap: false },
  { text: 'Name a US state', type: 'text', trap: false },
  { text: 'Name a dog breed', type: 'text', trap: false },
  { text: 'Name a sea creature', type: 'text', trap: false },
  { text: 'Name a bird', type: 'text', trap: false },
  { text: 'Name a planet or moon', type: 'text', trap: false },
  { text: 'Name a weather phenomenon', type: 'text', trap: false },

  // Sports, brands & objects
  { text: 'Name an Olympic sport', type: 'text', trap: false },
  { text: 'Name a board or card game', type: 'text', trap: false },
  { text: 'Name a car brand', type: 'text', trap: false },
  { text: 'Name a shoe or sneaker brand', type: 'text', trap: false },
  { text: 'Name a clothing brand', type: 'text', trap: false },
  { text: 'Name something you find in a backpack', type: 'text', trap: false },
  { text: 'Name an app on your phone home screen', type: 'text', trap: false },
  { text: 'Name a superpower', type: 'text', trap: false },

  // More room-player prompts
  { text: 'Who would win on a trivia game show?', type: 'player', trap: false },
  { text: 'Who takes the longest to get ready?', type: 'player', trap: false },
  { text: 'Who is most likely to sleep through an alarm?', type: 'player', trap: false },
  { text: 'Who orders the safest thing on a menu?', type: 'player', trap: false },
  { text: 'Who would accidentally start a kitchen fire?', type: 'player', trap: false },

  // Trap prompts (high collision risk)
  { text: 'Name a month of the year', type: 'text', trap: true },
  { text: 'Name a coin or bill denomination', type: 'text', trap: true },
  { text: 'Pick a vowel (A, E, I, O, U)', type: 'text', trap: true },
  { text: 'Name a compass direction', type: 'text', trap: true }
];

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

function shuffleArray(items) {
  const copy = [...items];
  for (let i = copy.length - 1; i > 0; i -= 1) {
    const j = Math.floor(Math.random() * (i + 1));
    [copy[i], copy[j]] = [copy[j], copy[i]];
  }
  return copy;
}

function drawPromptHand(room, count = 6) {
  let available = LONE_WOLF_PROMPTS.filter(p => !room.lwUsedPrompts.includes(p.text));
  if (available.length < count) {
    room.lwUsedPrompts = [];
    available = [...LONE_WOLF_PROMPTS];
  }
  return shuffleArray(available).slice(0, count);
}

function createRoom(code, gameType = 'lock-it-in') {
  const validGame = gameType === 'lone-wolf' ? 'lone-wolf' : 'lock-it-in';
  const room = {
    code,
    gameType: validGame,
    phase: 'LOBBY',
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
    lockResults: null,
    lwMode: 'knockout',
    lwStartingLives: 3,
    lwRoundTime: 6,
    lwPrompt: 'Name your favourite person here',
    lwPromptType: 'player',
    lwTrapPrompt: false,
    lwPromptHand: [],
    lwUsedPrompts: [],
    lwAnswers: {},
    lwLocked: {},
    lwGroups: {},
    lwRejected: {},
    lwEliminatedThisRound: [],
    lwWinnerId: null,
    lwSuddenDeath: false,
    revealTimeout: null,
    lwReveal: null,
    timerInterval: null,
    countdownInterval: null,
    cleanupTimeout: null
  };
  room.lwPromptHand = drawPromptHand(room, 6);
  rooms.set(code, room);
  return room;
}

function clearRoomIntervals(room) {
  clearTimeout(room.revealTimeout);
  room.revealTimeout = null;
  room.lwReveal = null;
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

function normalizeAnswer(raw) {
  return String(raw || '')
    .toLowerCase()
    .replace(/\b(the|a|an)\b/g, ' ')
    .replace(/[^a-z0-9\s]/g, ' ')
    .replace(/\s+/g, ' ')
    .trim();
}

function isKnockout(room) {
  return room.gameType === 'lone-wolf' && room.lwMode === 'knockout';
}

function isContender(room, player) {
  return player.connected !== false && !(isKnockout(room) && (player.spectator || player.eliminated));
}

function activeContenders(room) {
  return Object.values(room.players).filter(p => isContender(room, p));
}

function serializeRoomState(room) {
  const activePlayers = activeContenders(room);
  const lockedCount = activePlayers.filter(p => !!room.lwLocked[p.id]).length;
  const hostPlayer = room.hostId ? room.players[room.hostId] : null;

  return {
    roomCode: room.code,
    gameType: room.gameType,
    phase: room.phase,
    hostId: room.hostId,
    hostName: hostPlayer ? hostPlayer.name : '',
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
    vetoThreshold: getVetoThreshold(room),
    vetoedKeys: room.vetoedKeys,
    stoppedBy: room.stoppedBy,
    streakCallout: room.streakCallout,
    lockResults: room.lockResults && {
      ...room.lockResults, elapsed: Math.max(0, Date.now() - room.lockResults.startedAt)
    },
    lwMode: room.lwMode,
    lwStartingLives: room.lwStartingLives,
    lwRoundTime: room.lwRoundTime,
    lwPrompt: room.lwPrompt,
    lwPromptType: room.lwPromptType,
    lwTrapPrompt: room.lwTrapPrompt,
    lwPromptHand: room.lwPromptHand,
    lwAnswers: room.lwAnswers,
    lwLockedCount: lockedCount,
    lwActiveCount: activePlayers.length,
    lwGroups: room.lwGroups,
    lwRejected: room.lwRejected,
    lwEliminatedThisRound: room.lwEliminatedThisRound,
    lwWinnerId: room.lwWinnerId,
    lwReveal: room.lwReveal && {
      ...room.lwReveal, elapsed: Math.max(0, Date.now() - room.lwReveal.startedAt)
    },
    lwSuddenDeath: room.lwSuddenDeath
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

function getVetoThreshold(room) {
  // One vote per two players, rounded down, with a minimum of one and a cap of four.
  const count = isKnockout(room) ? activeContenders(room).length : Object.keys(room.players).length;
  return Math.max(1, Math.min(4, Math.floor(count / 2)));
}

function ensureHost(room, socket, roomCode) {
  const found = findPlayerInRoom(room, socket.id);
  const hostPlayer = room.hostId ? room.players[room.hostId] : null;
  if (!found || found.token !== room.hostId) {
    socket.emit('hostNotice', {
      type: 'demoted',
      newHostId: room.hostId,
      newHostName: hostPlayer ? hostPlayer.name : '',
      message: hostPlayer
        ? `You are no longer the host. ${hostPlayer.name} 👑 is hosting Room ${roomCode}.`
        : `You are no longer the host of Room ${roomCode}.`
    });
    socket.emit('stateUpdate', serializeRoomState(room));
    return null;
  }
  return found;
}

function resetPlayersForNewMatch(room) {
  room.lastLockCelebration = null;
  room.lwWinnerId = null;
  room.lwEliminatedThisRound = [];
  room.streakCallout = '';
  room.lockResults = null;
  Object.values(room.players).forEach(p => {
    p.score = 0;
    p.streak = 0;
    p.lives = room.lwStartingLives;
    p.eliminated = false;
    p.eliminatedRound = null;
    p.lostLifeRound = null;
    p.spectator = false;
    p.answers = {};
  });
}

function launchCountdown(room) {
  room.countdownLeft = 3;
  room.phase = 'COUNTDOWN';
  room.stopCalled = false;
  room.stoppedBy = null;
  room.streakCallout = '';
  room.lockResults = null;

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
}

function beginPlayingPhase(room) {
  clearRoomIntervals(room);
  room.phase = 'PLAYING';
  room.stopCalled = false;
  room.stoppedBy = null;

  if (room.gameType === 'lone-wolf') {
    room.timeLeft = room.lwRoundTime;
    room.lwAnswers = {};
    room.lwLocked = {};
    room.lwGroups = {};
    room.lwRejected = {};
    room.lwEliminatedThisRound = [];
  } else {
    room.timeLeft = room.roundTime;
    Object.values(room.players).forEach(p => {
      p.answers = {};
    });
  }

  broadcastRoomState(room);

  room.timerInterval = setInterval(() => {
    room.timeLeft -= 1;
    io.to(room.code).emit('timerTick', { timeLeft: room.timeLeft, stopCalled: room.stopCalled });
    if (room.timeLeft <= 0) {
      if (room.gameType === 'lone-wolf') endLoneWolfRound(room);
      else endRound(room, room.stoppedBy || 'Time is up!');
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

  broadcastRoomState(room);
}

function endLoneWolfRound(room) {
  if (room.phase !== 'PLAYING') return;
  clearRoomIntervals(room);
  room.phase = 'VOTING';
  room.vetoes = {};
  room.vetoedKeys = {};
  room.lwGroups = {};
  room.lwRejected = {};

  const contenders = activeContenders(room);

  contenders.forEach(p => {
    const raw = String(room.lwAnswers[p.id] || '').trim();
    if (!raw) {
      room.lwRejected[p.id] = true;
      room.lwGroups[p.id] = '__BLANK__';
    } else if (room.lwPromptType === 'player') {
      room.lwGroups[p.id] = `PLAYER_${raw}`;
    } else {
      room.lwGroups[p.id] = `NORM_${normalizeAnswer(raw) || raw.toLowerCase()}`;
    }
  });

  broadcastRoomState(room);
}

function calculateLockItInScores(room) {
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
    player.streak = roundGotUnique[token] ? (player.streak || 0) + 1 : 0;
  });

  room.lockResults = lockResults(room, roundEarned);
  room.lastLockCelebration = room.lockResults.special;

  // Draw once per scored round so every player sees the same names.
  const eligible = Object.values(room.players).filter(p => p.streak >= 2);
  const featured = shuffleArray(eligible).slice(0, 3);
  room.streakCallout = featured.length
    ? '🔥 Hot streaks! ' + featured.map(p => `${p.name} (${p.streak} rounds)`).join(' · ')
    : '';
}

// Freeze the outcome at scoring time. Connections can change during the reveal.
function revealKnockoutRound(room, contenders, nextPhase) {
  const losses = contenders.filter(p => p.lostLifeRound === room.currentRound);
  const remaining = contenders.filter(p => !p.eliminated).length;
  const caught = room.lwEliminatedThisRound.length;
  let kind;
  if (nextPhase === 'GAMEOVER') kind = room.lwWinnerId ? 'winner' : 'empty';
  else if (room.lwSuddenDeath) kind = 'sudden';
  else if (caught) kind = caught === 1 ? 'caught' : 'multiple';
  else if (!losses.length) kind = 'safe';
  else kind = losses.length === contenders.length ? 'wipeout' : 'hit';

  const duration = kind === 'winner' ? 4000 : 3000;
  room.lwReveal = {
    kind, duration, startedAt: Date.now(), remaining,
    winner: room.players[room.lwWinnerId]?.name,
    losses: losses.map(p => ({ name: p.name, out: p.eliminated }))
  };
  startReveal(room, duration, nextPhase);
}

function startReveal(room, duration, nextPhase) {
  room.phase = 'REVEAL';
  broadcastRoomState(room);
  room.revealTimeout = setTimeout(() => {
    room.revealTimeout = null;
    room.lwReveal = null;
    room.phase = nextPhase;
    broadcastRoomState(room);
  }, duration);
}

function calculateLoneWolfScores(room) {
  const contenders = activeContenders(room);
  const groupCounts = {};
  const validGroups = {};

  contenders.forEach(p => {
    const raw = String(room.lwAnswers[p.id] || '').trim();
    const isRejected = !!room.lwRejected[p.id] || !raw;
    if (isRejected) return;
    const grp = room.lwGroups[p.id] || `NORM_${normalizeAnswer(raw)}`;
    validGroups[p.id] = grp;
    groupCounts[grp] = (groupCounts[grp] || 0) + 1;
  });

  const uniquePlayers = contenders.filter(p => validGroups[p.id] && groupCounts[validGroups[p.id]] === 1);
  const trapWipeout = room.lwTrapPrompt && uniquePlayers.length === 0;
  const eliminatedIds = [];

  if (room.lwMode === 'knockout') {
    contenders.forEach(p => {
      const raw = String(room.lwAnswers[p.id] || '').trim();
      const isRejected = !!room.lwRejected[p.id] || !raw;
      const grp = validGroups[p.id];
      const isUnique = !isRejected && grp && groupCounts[grp] === 1 && !trapWipeout;

      if (isUnique) {
        p.score += 10;
        p.streak = (p.streak || 0) + 1;
      } else {
        p.streak = 0;
        p.lostLifeRound = room.currentRound;
        p.lives = Math.max(0, (p.lives ?? room.lwStartingLives) - 1);
        if (p.lives <= 0) {
          p.eliminated = true;
          p.eliminatedRound = room.currentRound;
          eliminatedIds.push(p.id);
        }
      }
    });

    room.lwEliminatedThisRound = eliminatedIds;
    const alive = contenders.filter(p => !p.eliminated && p.lives > 0);

    // Record the survivor now so later reconnects cannot change the result.
    if (alive.length === 1 || (alive.length === 0 && eliminatedIds.length < 2)) {
      room.lwWinnerId = alive[0]?.id ?? null;
      room.lwSuddenDeath = false;
      return revealKnockoutRound(room, contenders, 'GAMEOVER');
    }

    if (alive.length === 0) {
      room.lwSuddenDeath = true;
      room.lwEliminatedThisRound = [];
      eliminatedIds.forEach(id => {
        if (room.players[id]) {
          room.players[id].eliminated = false;
          room.players[id].eliminatedRound = null;
          room.players[id].lives = 1;
        }
      });
    } else {
      room.lwSuddenDeath = false;
    }

    return revealKnockoutRound(room, contenders, 'LEADERBOARD');
  }

  contenders.forEach(p => {
    const raw = String(room.lwAnswers[p.id] || '').trim();
    const isRejected = !!room.lwRejected[p.id] || !raw;
    const grp = validGroups[p.id];
    const isUnique = !isRejected && grp && groupCounts[grp] === 1 && !trapWipeout;
    if (isUnique) {
      p.score += 10;
      p.streak = (p.streak || 0) + 1;
    } else {
      p.streak = 0;
    }
  });

  room.lwEliminatedThisRound = [];
  if (room.currentRound >= room.totalRounds) {
    room.phase = 'GAMEOVER';
    broadcastRoomState(room);
  } else {
    room.phase = 'LEADERBOARD';
    broadcastRoomState(room);
  }
}

function normalizeCode(raw) {
  return String(raw || '').toUpperCase().replace(/[^A-Z0-9]/g, '').slice(0, 6);
}

io.on('connection', (socket) => {
  let currentRoomCode = null;

  socket.on('createRoom', ({ name, token, gameType } = {}) => {
    const code = generateRoomCode(4);
    const room = createRoom(code, gameType);
    clearRoomCleanup(room);

    if (currentRoomCode && currentRoomCode !== code) socket.leave(currentRoomCode);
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
      lives: room.lwStartingLives,
      eliminated: false,
      answers: {},
      connected: true
    };
    room.hostId = playerToken;

    socket.emit('sessionReady', { roomCode: code, playerToken, name: cleanName });
    broadcastRoomState(room);
  });

  socket.on('joinGame', ({ roomCode, name, token, isReconnect = false } = {}) => {
    const code = normalizeCode(roomCode);
    if (!code) return socket.emit('roomError', 'Enter a valid room code or create a new room.');
    const room = rooms.get(code);
    if (!room) {
      socket.emit('roomExpired', { roomCode: code, message: `Room "${code}" no longer exists.` });
      return;
    }

    const playerToken = (token && typeof token === 'string' ? token : socket.id).slice(0, 40);
    const activeCount = Object.values(room.players).filter(p => p.connected !== false).length;
    if (!room.players[playerToken] && activeCount >= MAX_PLAYERS_PER_ROOM) {
      return socket.emit('roomError', `This room is full (${MAX_PLAYERS_PER_ROOM} players max).`);
    }

    clearRoomCleanup(room);
    if (currentRoomCode && currentRoomCode !== code) socket.leave(currentRoomCode);
    currentRoomCode = code;
    socket.join(code);

    const cleanName = (name || 'Player').trim().slice(0, 18);
    if (room.players[playerToken]) {
      room.players[playerToken].socketId = socket.id;
      room.players[playerToken].connected = true;
      if (!isReconnect && cleanName) room.players[playerToken].name = cleanName;
    } else {
      const spectator = isKnockout(room) && room.phase !== 'LOBBY';
      room.players[playerToken] = {
        spectator,
        id: playerToken,
        socketId: socket.id,
        name: cleanName,
        score: 0,
        streak: 0,
        lives: spectator ? 0 : room.lwStartingLives,
        eliminated: false,
        answers: {},
        connected: true
      };
    }

    socket.emit('sessionReady', {
      roomCode: code,
      playerToken,
      name: room.players[playerToken].name,
      verified: true
    });
    broadcastRoomState(room);
  });

  socket.on('verifyRoomSession', ({ roomCode, token } = {}) => {
    const code = normalizeCode(roomCode);
    const room = rooms.get(code);
    const playerToken = typeof token === 'string' ? token.slice(0, 40) : '';
    if (!room || !playerToken || !room.players[playerToken]) {
      socket.emit('roomExpired', { roomCode: code, message: `Room "${code}" expired or your session is no longer active.` });
      return;
    }
    currentRoomCode = code;
    socket.join(code);
    room.players[playerToken].socketId = socket.id;
    room.players[playerToken].connected = true;
    socket.emit('sessionReady', {
      roomCode: code,
      playerToken,
      name: room.players[playerToken].name,
      verified: true
    });
    broadcastRoomState(room);
  });

  socket.on('transferHost', ({ targetId } = {}) => {
    if (!currentRoomCode) return;
    const room = rooms.get(currentRoomCode);
    if (!room) return;
    if (!ensureHost(room, socket, currentRoomCode)) return;

    const target = targetId && room.players[targetId];
    if (!target || target.connected === false || targetId === room.hostId) return;

    room.hostId = targetId;
    io.to(room.code).emit('hostNotice', {
      type: 'transferred',
      newHostId: targetId,
      newHostName: target.name,
      message: `Host transferred to ${target.name} 👑.`
    });
    broadcastRoomState(room);
  });

  socket.on('switchGameType', ({ gameType } = {}) => {
    if (!currentRoomCode) return;
    const room = rooms.get(currentRoomCode);
    if (!room || room.phase !== 'LOBBY') return;
    if (!ensureHost(room, socket, currentRoomCode)) return;

    room.gameType = gameType === 'lone-wolf' ? 'lone-wolf' : 'lock-it-in';
    room.currentRound = 0;
    room.lwSuddenDeath = false;
    resetPlayersForNewMatch(room);
    broadcastRoomState(room);
  });

  socket.on('updateSettings', (payload = {}) => {
    if (!currentRoomCode) return;
    const room = rooms.get(currentRoomCode);
    if (!room || room.phase !== 'LOBBY') return;
    if (!ensureHost(room, socket, currentRoomCode)) return;

    const {
      categories, roundTime, totalRounds, allowedLetters,
      lwMode, lwStartingLives, lwRoundTime, lwPrompt, lwPromptType, lwTrapPrompt
    } = payload;

    if (Array.isArray(categories) && categories.length > 0) {
      room.categories = categories.map(c => String(c).trim()).filter(Boolean).slice(0, 10);
    }
    if (roundTime >= 15 && roundTime <= 300) room.roundTime = Number(roundTime);
    if (totalRounds >= 1 && totalRounds <= 30) room.totalRounds = Number(totalRounds);
    if (Array.isArray(allowedLetters) && allowedLetters.length > 0) {
      room.allowedLetters = allowedLetters.filter(l => FULL_ALPHABET.includes(l));
    }

    if (lwMode === 'knockout' || lwMode === 'points') room.lwMode = lwMode;
    if (lwStartingLives >= 1 && lwStartingLives <= 5) {
      room.lwStartingLives = Number(lwStartingLives);
      Object.values(room.players).forEach(p => { p.lives = room.lwStartingLives; });
    }
    if (lwRoundTime >= 4 && lwRoundTime <= 20) room.lwRoundTime = Number(lwRoundTime);
    if (typeof lwPrompt === 'string' && lwPrompt.trim()) room.lwPrompt = lwPrompt.trim().slice(0, 120);
    if (lwPromptType === 'player' || lwPromptType === 'text') room.lwPromptType = lwPromptType;
    if (typeof lwTrapPrompt === 'boolean') room.lwTrapPrompt = lwTrapPrompt;

    broadcastRoomState(room);
  });

  socket.on('shuffleWolfPrompts', () => {
    if (!currentRoomCode) return;
    const room = rooms.get(currentRoomCode);
    if (!room || room.phase !== 'PICK_PROMPT') return;
    if (!ensureHost(room, socket, currentRoomCode)) return;

    room.lwPromptHand = drawPromptHand(room, 6);
    broadcastRoomState(room);
  });

  socket.on('confirmWolfPrompt', ({ prompt, type, trap } = {}) => {
    if (!currentRoomCode) return;
    const room = rooms.get(currentRoomCode);
    if (!room || room.phase !== 'PICK_PROMPT') return;
    if (!ensureHost(room, socket, currentRoomCode)) return;

    const cleanPrompt = String(prompt || '').trim().slice(0, 120);
    if (!cleanPrompt) return;

    room.lwPrompt = cleanPrompt;
    room.lwPromptType = type === 'player' ? 'player' : 'text';
    room.lwTrapPrompt = !!trap;
    if (!room.lwUsedPrompts.includes(cleanPrompt)) {
      room.lwUsedPrompts.push(cleanPrompt);
    }
    room.lwPromptHand = drawPromptHand(room, 6);
    room.currentLetter = '🐺';
    launchCountdown(room);
  });

  socket.on('startRound', (payload = {}) => {
    if (!currentRoomCode) return;
    const room = rooms.get(currentRoomCode);
    if (!room || Object.keys(room.players).length === 0) return;
    if (!ensureHost(room, socket, currentRoomCode)) return;
    if (['COUNTDOWN', 'PLAYING', 'PICK_PROMPT', 'REVEAL'].includes(room.phase)) return;

    const isFreshMatch = room.phase === 'LOBBY' || room.phase === 'GAMEOVER';
    if (isFreshMatch) {
      room.currentRound = 1;
      room.usedLetters = [];
      room.lwUsedPrompts = [];
      room.lwSuddenDeath = false;
      resetPlayersForNewMatch(room);
    } else {
      room.currentRound += 1;
    }

    if (room.gameType === 'lone-wolf') {
      room.lwPromptHand = drawPromptHand(room, 6);
      room.phase = 'PICK_PROMPT';
      clearRoomIntervals(room);
      broadcastRoomState(room);
      return;
    }

    const pool = room.allowedLetters.length > 0 ? room.allowedLetters : DEFAULT_LETTERS;
    const requested = (payload && typeof payload.letter === 'string')
      ? payload.letter.trim().toUpperCase()
      : '';
    const manualLetter = (/^[A-Z]$/.test(requested) && pool.includes(requested)) ? requested : null;

    let available = pool.filter(l => !room.usedLetters.includes(l));
    if (available.length === 0) {
      room.usedLetters = [];
      available = [...pool];
    }
    const letter = manualLetter || available[Math.floor(Math.random() * available.length)];
    if (!room.usedLetters.includes(letter)) room.usedLetters.push(letter);
    room.currentLetter = letter;
    launchCountdown(room);
  });

  socket.on('syncAnswers', (answers) => {
    if (!currentRoomCode) return;
    const room = rooms.get(currentRoomCode);
    if (!room || room.phase !== 'PLAYING' || room.gameType !== 'lock-it-in') return;
    const found = findPlayerInRoom(room, socket.id);
    if (found) found.player.answers = answers || {};
  });

  socket.on('submitLoneWolfAnswer', ({ answer, lock = false } = {}) => {
    if (!currentRoomCode) return;
    const room = rooms.get(currentRoomCode);
    if (!room || room.phase !== 'PLAYING' || room.gameType !== 'lone-wolf') return;
    const found = findPlayerInRoom(room, socket.id);
    if (!found) return;
    if (!isContender(room, found.player)) return;

    room.lwAnswers[found.token] = String(answer || '').trim().slice(0, 80);
    if (lock) room.lwLocked[found.token] = true;

    const contenders = activeContenders(room);
    const allLocked = contenders.length > 0 && contenders.every(p => !!room.lwLocked[p.id]);
    if (allLocked) endLoneWolfRound(room);
    else broadcastRoomState(room);
  });

  socket.on('callStop', (answers) => {
    if (!currentRoomCode) return;
    const room = rooms.get(currentRoomCode);
    if (!room || room.phase !== 'PLAYING' || room.stopCalled || room.gameType !== 'lock-it-in') return;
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
    if (!ensureHost(room, socket, currentRoomCode)) return;

    if (room.gameType === 'lone-wolf') {
      room.lwRejected[targetId] = !room.lwRejected[targetId];
      room.vetoes[targetId] = [];
      room.vetoedKeys[targetId] = false;
      broadcastRoomState(room);
      return;
    }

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

    if (!Object.hasOwn(room.players, targetId)) return;
    const loneWolf = room.gameType === 'lone-wolf';
    if (isKnockout(room) && (!isContender(room, found.player) || !isContender(room, room.players[targetId]))) return;
    if (!loneWolf && (!Number.isInteger(catIdx) || catIdx < 0 || catIdx >= room.categories.length)) return;

    const key = loneWolf ? targetId : `${targetId}_${catIdx}`;
    const rejected = loneWolf ? room.lwRejected : room.rejected;
    if (room.vetoedKeys[key] || rejected[key]) return;

    const votes = room.vetoes[key] ??= [];
    const idx = votes.indexOf(found.token);
    if (idx === -1) votes.push(found.token);
    else votes.splice(idx, 1);

    if (votes.length >= getVetoThreshold(room)) {
      rejected[key] = true;
      if (!loneWolf) delete room.dupGroups[key];
      room.vetoedKeys[key] = true;
    }
    broadcastRoomState(room);
  });

  socket.on('setDupGroup', ({ targetId, catIdx, group } = {}) => {
    if (!currentRoomCode) return;
    const room = rooms.get(currentRoomCode);
    if (!room || room.phase !== 'VOTING' || room.gameType !== 'lock-it-in') return;
    if (!ensureHost(room, socket, currentRoomCode)) return;

    const key = `${targetId}_${catIdx}`;
    if (!group) delete room.dupGroups[key];
    else {
      room.dupGroups[key] = group;
      room.rejected[key] = false;
    }
    broadcastRoomState(room);
  });

  socket.on('finishVoting', () => {
    if (!currentRoomCode) return;
    const room = rooms.get(currentRoomCode);
    if (!room || room.phase !== 'VOTING') return;
    if (!ensureHost(room, socket, currentRoomCode)) return;

    if (room.gameType === 'lone-wolf') return calculateLoneWolfScores(room);

    calculateLockItInScores(room);
    const nextPhase = room.currentRound >= room.totalRounds ? 'GAMEOVER' : 'LEADERBOARD';
    const { duration } = room.lockResults;
    if (duration) return startReveal(room, duration, nextPhase);
    room.phase = nextPhase;
    broadcastRoomState(room);
  });

  socket.on('backToLobby', () => {
    if (!currentRoomCode) return;
    const room = rooms.get(currentRoomCode);
    if (!room) return;
    if (!ensureHost(room, socket, currentRoomCode)) return;

    clearRoomIntervals(room);
    resetPlayersForNewMatch(room);
    room.phase = 'LOBBY';
    room.currentRound = 0;
    room.lwSuddenDeath = false;
    broadcastRoomState(room);
  });

  socket.on('resetScores', () => {
    if (!currentRoomCode) return;
    const room = rooms.get(currentRoomCode);
    if (!room || room.phase === 'REVEAL' || (isKnockout(room) && room.phase !== 'LOBBY')) return;
    if (!ensureHost(room, socket, currentRoomCode)) return;

    resetPlayersForNewMatch(room);
    room.usedLetters = [];
    room.lwUsedPrompts = [];
    room.currentRound = 0;
    room.lwSuddenDeath = false;
    broadcastRoomState(room);
  });

  socket.on('disconnect', () => {
    if (!currentRoomCode) return;
    const room = rooms.get(currentRoomCode);
    if (!room) return;
    const found = findPlayerInRoom(room, socket.id);
    if (!found) return;

    found.player.connected = false;
    found.player.socketId = null;

    // Keep the host even if they background/lock their screen; transfer only via transferHost.
    if (found.token !== room.hostId && room.phase === 'LOBBY') {
      delete room.players[found.token];
    }

    broadcastRoomState(room);
    scheduleRoomCleanupIfEmpty(room);
  });
});

if (previewFourward) {
  server.listen(3001, '127.0.0.1', () => {
    console.log('FourWard preview: http://127.0.0.1:3001/?game=fourward');
  });
} else {
  const PORT = process.env.PORT || 3000;
  server.listen(PORT, () => {
    console.log(`Game server running at http://localhost:${PORT}`);
  });
}
