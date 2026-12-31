const Avatars = require('./public/avatars');
const { prompts: wolfPrompts, categoryNames: wolfCategories } = require('./lone-wolf-prompts');
const lockResults = require('./lock-results');
const wolfScenes = require('./public/wolf-scenes');
const express = require('express');
const http = require('http');
const { Server } = require('socket.io');
const path = require('path');
const maskPuzzle = require('./fourward-masks');
const fourwardPuzzles = require('./fourward-puzzles').map(maskPuzzle);

const app = express();
const server = http.createServer(app);
const io = new Server(server);
const classified = require('./classified/socket')(io,broadcastRoomState);
const sniper = require('./sniper/socket')(io,broadcastRoomState);
const { randomUUID } = require('node:crypto');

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

const speed = require('./wolf-speed');
const { drawBlindPrompt, trapCategories } = require('./wolf-random');

function updateDuel(room) {
  const players = roundContenders(room);
  if (!isKnockout(room) || players.length !== 2 || !players.every(p => p.lives === 1)) {
    room.lwDuel = null;
    return;
  }
  room.lwDuel = {seconds:speed.seconds};
  room.lwSuddenDeath = true;
}

function drawPromptHand(room, count = 6) {
  const pool = wolfPrompts.filter(p =>
    !room.lwCategory || p.category === room.lwCategory || p.topic === room.lwCategory
  );
  const used = new Set(room.lwUsedPrompts);
  const previous = new Set(room.lwPromptHand.map(p => p.text));
  // Keep fresh suggestions first and fill any spare slots with marked repeats.
  // Never offer the last prompt twice in a row.
  const available = pool.filter(p => !used.has(p.text) || p.text !== room.lwPrompt);
  const priority = p => 2 * Number(used.has(p.text)) + Number(previous.has(p.text));
  return shuffleArray(available)
    .sort((a, b) => priority(a) - priority(b))
    .slice(0, count)
    .map(p => ({ ...p, played: used.has(p.text) }));
}

function createRoom(code, gameType = 'lock-it-in') {
  const validGame = ['classified','lone-wolf','sniper'].includes(gameType) ? gameType : 'lock-it-in';
  const room = {
    code,
    gameType: validGame,
    phase: 'LOBBY',
    hostId: null,
    sessions: new Map(),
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
    lwBlind: false,
    lwRandomCategory: '',
    lwTrapInterval: 4,
    lwIncludePlayers: true,
    lwPrompt: 'Name your favourite person here',
    lwPromptType: 'player',
    lwTrapPrompt: false,
    lwCategory: '',
    lwPromptHand: [],
    lwUsedPrompts: [],
    lwAnswers: {},
    lwLocked: {},
    lwDuel: null,
    speed:null, speedResult:null, speedHistory:[], speedChoice:null,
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
      clearTimeout(room.classified?.timer);
      clearTimeout(room.sniper?.timer);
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

// A dropped connection does not remove a wolf from Knockout scoring.
// Their submitted answer still counts, and a missing answer is a blank.
function isRoundContender(room, player) {
  return isKnockout(room) ? !player.spectator && !player.eliminated : player.connected !== false;
}

function roundContenders(room) {
  return Object.values(room.players).filter(p => isRoundContender(room, p));
}

function connectedContenders(room) {
  return roundContenders(room).filter(p => p.connected !== false);
}

function serializeRoomState(room) {
  const hiddenPrompt = (room.lwDuel && !['PLAYING','SPEED_RESULTS'].includes(room.phase))
    || (room.gameType === 'lone-wolf' && room.lwBlind && ['LOBBY','COUNTDOWN'].includes(room.phase));
  const activePlayers = connectedContenders(room);
  const lockedCount = activePlayers.filter(p => !!room.lwLocked[p.id]).length;
  const hostPlayer = room.hostId ? room.players[room.hostId] : null;

  return {
    roomCode: room.code,
    gameType: room.gameType,
    phase: room.phase,
    hostId: room.hostId,
    hostName: hostPlayer ? Avatars.label(hostPlayer) : '',
    players: room.speed
      ? Object.fromEntries(Object.entries(room.players).map(([id,{answers,score,...player}]) => [id,player]))
      : room.players,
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
    lwBlind: room.lwBlind,
    lwRandomCategory: room.lwRandomCategory,
    lwTrapInterval: room.lwTrapInterval,
    lwIncludePlayers: room.lwIncludePlayers,
    lwRandomCategories: room.phase === 'LOBBY' ? wolfCategories : undefined,
    lwTrapCategories: room.phase === 'LOBBY' ? trapCategories : undefined,
    lwPrompt: hiddenPrompt ? '' : room.lwPrompt,
    lwPromptType: hiddenPrompt ? null : room.lwPromptType,
    lwTrapPrompt: hiddenPrompt ? false : room.lwTrapPrompt,
    lwCategory: room.lwCategory,
    lwDuel: room.lwDuel,
    lwCategories: room.phase === 'PICK_PROMPT' ? wolfCategories : undefined,
    lwPromptHand: room.lwBlind || room.lwDuel ? [] : room.lwPromptHand,
    lwAnswers: room.lwDuel && room.phase === 'PLAYING' ? {} : room.lwAnswers,
    speedResult: room.speedResult && {...room.speedResult, elapsed: Date.now()-room.speedResult.startedAt},
    speedRemaining: room.speed ? Math.max(0,room.speed.deadline-Date.now()) : undefined,
    speedPickRemaining: room.phase==='SPEED_PICK' ? Math.max(0,room.pickDeadline-Date.now()) : undefined,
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
  if (room.phase==='SPEED_WAIT' && connectedContenders(room).length) {
    return launchCountdown(room);
  }
  io.to(room.code).emit('stateUpdate', serializeRoomState(room));
  if (room.phase==='SPEED_PICK') {
    const host=room.players[room.hostId];
    if (host?.connected) io.to(host.socketId).emit('speedChoices',
      speed.cards.map(({id,prompt})=>({id,prompt})));
  }
  if (room.speed) {
    for (const [id,seat] of room.speed.seats) {
      const player=room.players[id];
      if (player.connected) io.to(player.socketId).emit('speedList',{
        round:room.currentRound, answers:seat.entries.map(entry=>entry.text)
      });
    }
  }
  if (room.gameType==='classified') classified.sync(room);
  if (room.gameType==='sniper') sniper.sync(room);
}

function findPlayerInRoom(room, socketId) {
  const token = Object.keys(room.players).find(
    t => room.players[t].socketId === socketId
  );
  return token ? { token, player: room.players[token] } : null;
}

function getVetoThreshold(room) {
  // One vote per two players, rounded down, with a minimum of one and a cap of four.
  const count = isKnockout(room) ? connectedContenders(room).length : Object.keys(room.players).length;
  return Math.max(1, Math.min(4, Math.floor(count / 2)));
}

function ensureHost(room, socket, roomCode) {
  const found = findPlayerInRoom(room, socket.id);
  const hostPlayer = room.hostId ? room.players[room.hostId] : null;
  if (!found || found.token !== room.hostId) {
    socket.emit('hostNotice', {
      type: 'demoted',
      newHostId: room.hostId,
      newHostName: hostPlayer ? Avatars.label(hostPlayer) : '',
      message: hostPlayer
        ? `You are no longer the host. ${Avatars.label(hostPlayer)} 👑 is hosting Room ${roomCode}.`
        : `You are no longer the host of Room ${roomCode}.`
    });
    socket.emit('stateUpdate', serializeRoomState(room));
    return null;
  }
  return found;
}

function resetPlayersForNewMatch(room) {
  room.lwDuel = null;
  room.speed = null;
  room.speedResult = null;
  room.speedHistory = [];
  room.speedChoice = null;
  room.lwCategory = '';
  room.lwPromptHand = [];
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

function prepareSpeedRound(room) {
  room.currentLetter='🐺';
  room.lwPromptHand=[];
  room.speedChoice=null;
  if (room.lwBlind) return speedRules(room);
  room.phase='SPEED_PICK';
  room.pickDeadline=Date.now()+20000;
  broadcastRoomState(room);
  room.revealTimeout=setTimeout(()=>speedRules(room),20000);
}

function speedRules(room) {
  clearRoomIntervals(room);
  room.phase='SPEED_RULES';
  broadcastRoomState(room);
  room.revealTimeout=setTimeout(()=>launchCountdown(room),4000);
}

function launchCountdown(room) {
  room.speedResult = null;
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
    // The chosen card is only published when the clock begins.
    if (room.lwDuel) speed.begin(room, roundContenders(room));
    else if (room.lwBlind) drawBlindPrompt(room);
    room.timeLeft = room.lwDuel?.seconds ?? room.lwRoundTime;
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

  if (room.speed) {
    // The deadline is authoritative even when interval callbacks run late.
    const expire = () => {
      if (!room.speed) return;
      const remaining = room.speed.deadline - Date.now();
      if (remaining <= 0) return endLoneWolfRound(room);
      room.revealTimeout = setTimeout(expire, remaining);
    };
    expire();
  }
  room.timerInterval = setInterval(() => {
    room.timeLeft = room.speed
      ? Math.max(0, Math.ceil((room.speed.deadline-Date.now())/1000))
      : room.timeLeft-1;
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

// All clients see the same frozen lists before the winner or the next countdown.
function revealSpeedRound(room) {
  const {rows,tied} = room.speedResult = speed.results(room);
  room.speed = null;
  room.phase = 'SPEED_RESULTS';
  for (const row of rows) room.players[row.id].score += row.points;
  broadcastRoomState(room);
  room.revealTimeout = setTimeout(() => {
    room.revealTimeout = null;
    if (tied) {
      // Avoid running abandoned rooms in an endless loop.
      room.currentRound++;
      if (!connectedContenders(room).length) {
        room.phase = 'SPEED_WAIT';
        return broadcastRoomState(room);
      }
      return launchCountdown(room);
    }
    const finalists = rows.map(row => room.players[row.id]);
    const [winner, loser] = finalists;
    winner.streak++;
    loser.streak = 0;
    loser.lives = 0;
    loser.lostLifeRound = loser.eliminatedRound = room.currentRound;
    loser.eliminated = true;
    room.lwEliminatedThisRound = [loser.id];
    room.lwWinnerId = winner.id;
    room.lwDuel = null;
    room.lwSuddenDeath = false;
    revealKnockoutRound(room,finalists,'GAMEOVER');
  }, 7500);
}

function endLoneWolfRound(room) {
  if (room.phase !== 'PLAYING') return;
  clearRoomIntervals(room);
  if (room.speed) return revealSpeedRound(room);
  room.phase = 'VOTING';
  room.vetoes = {};
  room.vetoedKeys = {};
  room.lwGroups = {};
  room.lwRejected = {};

  const contenders = roundContenders(room);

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
    ? '🔥 Hot streaks! ' + featured.map(p => `${Avatars.label(p)} (${p.streak} rounds)`).join(' · ')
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
    ...wolfScenes.draw(room,kind),
    kind, duration, startedAt: Date.now(), remaining,
    winner: room.lwWinnerId ? Avatars.label(room.players[room.lwWinnerId]) : undefined,
    losses: losses.map(p => ({ name: Avatars.label(p), out: p.eliminated }))
  };
  startReveal(room, duration, nextPhase);
}

function startReveal(room, duration, nextPhase) {
  room.phase = 'REVEAL';
  broadcastRoomState(room);
  room.revealTimeout = setTimeout(() => {
    room.revealTimeout = null;
    room.lwReveal = null;
    if (nextPhase==='SPEED_NEXT') room.currentRound++;
    if (nextPhase==='SPEED_NEXT' || nextPhase==='SPEED') return prepareSpeedRound(room);
    room.phase = nextPhase;
    broadcastRoomState(room);
  }, duration);
}

function calculateLoneWolfScores(room) {
  const contenders = roundContenders(room);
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
      room.lwDuel = null;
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

    updateDuel(room);
    if (room.lwDuel) {
      // Preserve round numbers for the life-loss animation, then advance.
      return revealKnockoutRound(room, contenders, 'SPEED_NEXT');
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

function seatId(token,fallback) {
  return typeof token==='string' && /^[a-zA-Z0-9_-]{1,40}$/.test(token) && !(token in Object.prototype)
    ? token : fallback;
}

function displayName(name) {
  return typeof name==='string' && !/[<>]/.test(name) ? name.trim().slice(0,18) : '';
}

io.on('connection', (socket) => {
  let currentRoomCode = null;

  socket.on('createRoom', ({ name, token, gameType, avatar } = {}) => {
    const cleanName=displayName(name);
    if (!cleanName) return socket.emit('roomError','Enter your name to create a room.');
    const code = generateRoomCode(4);
    const room = createRoom(code, gameType);
    clearRoomCleanup(room);

    if (currentRoomCode && currentRoomCode !== code) socket.leave(currentRoomCode);
    currentRoomCode = code;
    socket.join(code);

    const playerToken = seatId(token,socket.id);
    room.sessions.set(playerToken,randomUUID());

    room.players[playerToken] = {
      id: playerToken,
      socketId: socket.id,
      name: cleanName,
      avatar: Avatars.valid(avatar) ? avatar : '😁',
      score: 0,
      streak: 0,
      lives: room.lwStartingLives,
      eliminated: false,
      answers: {},
      connected: true
    };
    room.hostId = playerToken;

    socket.emit('sessionReady', { roomCode: code, playerToken, name: cleanName, session:room.sessions.get(playerToken) });
    broadcastRoomState(room);
  });

  socket.on('joinGame', ({ roomCode, name, token, session, avatar, isReconnect = false } = {}) => {
    const code = normalizeCode(roomCode);
    if (!code) return socket.emit('roomError', 'Enter a valid room code or create a new room.');
    const room = rooms.get(code);
    if (!room) {
      socket.emit('roomExpired', { roomCode: code, message: `Room "${code}" no longer exists.` });
      return;
    }

    const playerToken = seatId(token,socket.id);
    const cleanName=displayName(name);
    if (!cleanName) return socket.emit('roomError','Enter your name to join.');
    if (room.players[playerToken] && (!session || room.sessions.get(playerToken)!==session)) {
      return socket.emit('roomError','This seat is already in use. Rejoin from your original browser.');
    }
    const activeCount = Object.values(room.players).filter(p => p.connected !== false).length;
    if (!room.players[playerToken]?.connected && activeCount >= MAX_PLAYERS_PER_ROOM) {
      return socket.emit('roomError', `This room is full (${MAX_PLAYERS_PER_ROOM} players max).`);
    }

    clearRoomCleanup(room);
    if (currentRoomCode && currentRoomCode !== code) socket.leave(currentRoomCode);
    currentRoomCode = code;
    socket.join(code);

    if (!room.players[playerToken]) room.sessions.set(playerToken,randomUUID());
    if (room.players[playerToken]) {
      room.players[playerToken].socketId = socket.id;
      room.players[playerToken].connected = true;
      if (!isReconnect && room.phase === 'LOBBY' && Avatars.valid(avatar)) {
        room.players[playerToken].avatar = avatar;
      }
      if (!isReconnect && cleanName) room.players[playerToken].name = cleanName;
    } else {
      const spectator = isKnockout(room) && room.phase !== 'LOBBY';
      room.players[playerToken] = {
        spectator,
        id: playerToken,
        socketId: socket.id,
        name: cleanName,
        avatar: Avatars.valid(avatar) ? avatar : '😁',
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
      session:room.sessions.get(playerToken),
      verified: true
    });
    broadcastRoomState(room);
  });

  socket.on('verifyRoomSession', ({ roomCode, token, session } = {}) => {
    const code = normalizeCode(roomCode);
    const room = rooms.get(code);
    const playerToken = typeof token === 'string' ? token.slice(0, 40) : '';
    if (!room || !playerToken || !room.players[playerToken] || !session || room.sessions.get(playerToken)!==session) {
      socket.emit('roomExpired', { roomCode: code, message: `Room "${code}" expired or your session is no longer active.` });
      return;
    }
    clearRoomCleanup(room);
    currentRoomCode = code;
    socket.join(code);
    room.players[playerToken].socketId = socket.id;
    room.players[playerToken].connected = true;
    socket.emit('sessionReady', {
      roomCode: code,
      playerToken,
      name: room.players[playerToken].name,
      session:room.sessions.get(playerToken),
      verified: true
    });
    broadcastRoomState(room);
  });

  socket.on('setAvatar', avatar => {
    const room = rooms.get(currentRoomCode);
    if (!room || room.phase !== 'LOBBY' || !Avatars.valid(avatar)) return;
    const seat = findPlayerInRoom(room, socket.id);
    if (!seat || seat.player.avatar === avatar) return;
    seat.player.avatar = avatar;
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
      newHostName: Avatars.label(target),
      message: `Host transferred to ${Avatars.label(target)} 👑.`
    });
    broadcastRoomState(room);
  });

  socket.on('switchGameType', ({ gameType } = {}) => {
    if (!currentRoomCode) return;
    const room = rooms.get(currentRoomCode);
    if (!room || room.phase !== 'LOBBY') return;
    if (!ensureHost(room, socket, currentRoomCode)) return;

    if (!['classified','lone-wolf','sniper','lock-it-in'].includes(gameType)) return;
    room.gameType = gameType;
    room.currentRound = 0;
    room.lwSuddenDeath = false;
    resetPlayersForNewMatch(room);
    broadcastRoomState(room);
  });

  socket.on('classifiedAction', payload => {
    const room=rooms.get(currentRoomCode);
    if (room?.gameType!=='classified' || !room.classified) return;
    const found=findPlayerInRoom(room,socket.id);
    if (found) classified.action(room,found.player,socket,payload);
  });

  socket.on('sniperAction', payload => {
    const room=rooms.get(currentRoomCode);
    if (room?.gameType!=='sniper') return;
    const found=findPlayerInRoom(room,socket.id);
    if (found) sniper.action(room,found.player,socket,payload);
  });

  socket.on('endRoom', () => {
    const room=rooms.get(currentRoomCode);
    if (!room || room.phase!=='LOBBY' || !ensureHost(room,socket,currentRoomCode)) return;
    clearRoomCleanup(room);
    clearRoomIntervals(room);
    clearTimeout(room.classified?.timer);
    clearTimeout(room.sniper?.timer);
    rooms.delete(room.code);
    io.to(room.code).emit('roomExpired',{roomCode:room.code,message:'The host closed this room.'});
    io.in(room.code).socketsLeave(room.code);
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

    if (typeof payload.lwBlind === 'boolean') room.lwBlind = payload.lwBlind;
    if (payload.lwRandomCategory === '' || wolfCategories.includes(payload.lwRandomCategory)) {
      room.lwRandomCategory = payload.lwRandomCategory;
    }
    if ([0, 3, 4, 6].includes(payload.lwTrapInterval)) room.lwTrapInterval = payload.lwTrapInterval;
    if (typeof payload.lwIncludePlayers === 'boolean') room.lwIncludePlayers = payload.lwIncludePlayers;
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

  socket.on('shuffleWolfPrompts', (category) => {
    if (!currentRoomCode) return;
    const room = rooms.get(currentRoomCode);
    if (!room || room.phase !== 'PICK_PROMPT') return;
    if (!ensureHost(room, socket, currentRoomCode)) return;

    if (category !== undefined) {
      const categories = wolfCategories;
      if (category !== '' && !categories.includes(category)) return;
      room.lwCategory = category;
    }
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
    room.currentLetter = '🐺';
    launchCountdown(room);
  });

  socket.on('chooseSpeedPrompt', id => {
    const room=rooms.get(currentRoomCode);
    if (!room || room.phase!=='SPEED_PICK' || Date.now()>=room.pickDeadline ||
        !ensureHost(room,socket,currentRoomCode)) return;
    if (id!==null && (!Number.isInteger(id) || !speed.cards[id])) return;
    room.speedChoice=id;
    speedRules(room);
  });

  socket.on('startRound', (payload = {}) => {
    if (!currentRoomCode) return;
    const room = rooms.get(currentRoomCode);
    if (!room || ['classified','sniper'].includes(room.gameType) || Object.keys(room.players).length === 0) return;
    if (!ensureHost(room, socket, currentRoomCode)) return;
    if (room.phase.startsWith('SPEED_') || ['COUNTDOWN','PLAYING','PICK_PROMPT','REVEAL'].includes(room.phase)) return;
    if (room.gameType === 'lone-wolf' && room.lwBlind && room.phase === 'VOTING') return;

    const isFreshMatch = room.phase === 'LOBBY' || room.phase === 'GAMEOVER';
    if (isFreshMatch) {
      room.currentRound = 1;
      room.usedLetters = [];
      room.lwUsedPrompts = [];
      room.lwSuddenDeath = false;
      resetPlayersForNewMatch(room);
      // A player absent at the start of a new match joins it as a spectator.
      if (isKnockout(room)) {
        for (const player of Object.values(room.players)) {
          if (player.connected === false) {
            player.spectator = true;
            player.lives = 0;
          }
        }
      }
    } else {
      room.currentRound += 1;
    }

    if (room.gameType === 'lone-wolf') {
      updateDuel(room);
      if (room.lwDuel) return revealKnockoutRound(room, roundContenders(room), 'SPEED');
      if (room.lwBlind) {
        room.currentLetter = '🐺';
        return launchCountdown(room);
      }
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

  socket.on('submitLoneWolfAnswer', ({ answer, lock = false, round } = {}) => {
    if (!currentRoomCode) return;
    const room = rooms.get(currentRoomCode);
    if (!room || room.phase !== 'PLAYING' || room.gameType !== 'lone-wolf') return;
    const found = findPlayerInRoom(room, socket.id);
    if (!found) return;
    if (!isRoundContender(room, found.player)) return;

    if (room.lwDuel) {
      if (round !== room.currentRound) return;
      const message = speed.submit(room,found.token,answer);
      if (message) socket.emit('speedReceipt',{round,message,answer:message==='Added'?answer.trim():undefined});
      return;
    }
    room.lwAnswers[found.token] = String(answer || '').trim().slice(0, 80);
    if (lock) room.lwLocked[found.token] = true;

    const contenders = connectedContenders(room);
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
    room.stoppedBy = `${Avatars.label(found.player)} locked it in!`;
    if (room.timeLeft > 8) room.timeLeft = 8;
    io.to(room.code).emit('stopTriggered', { stopperName: Avatars.label(found.player), timeLeft: room.timeLeft });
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
    if (isKnockout(room) && (!isRoundContender(room, found.player) || !isRoundContender(room, room.players[targetId]))) return;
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
    if (!room || ['classified','sniper'].includes(room.gameType)) return;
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
    if (!room || ['classified','sniper'].includes(room.gameType) || room.phase === 'REVEAL' || (isKnockout(room) && room.phase !== 'LOBBY')) return;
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
      room.sessions.delete(found.token);
    }

    broadcastRoomState(room);
    scheduleRoomCleanupIfEmpty(room);
  });
});

module.exports = { io, server };

if (previewFourward) {
  server.listen(3001, '127.0.0.1', () => {
    console.log('FourWard preview: http://127.0.0.1:3001/?game=fourward');
  });
} else if (require.main === module) {
  const PORT = process.env.PORT || 3000;
  server.listen(PORT, () => {
    console.log(`Game server running at http://localhost:${PORT}`);
  });
}
