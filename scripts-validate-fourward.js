const checkWordplay = require('./fourward-word-rules');
const puzzles = require('./fourward-puzzles');

const maskPuzzle = require('./fourward-masks');
const fs = require('node:fs');

// Optionally pass a newline-separated dictionary to check additional readings.
const vocabulary = new Set(puzzles.flatMap(p => p.words));
if (process.argv[2]) {
  const entries = fs.readFileSync(process.argv[2], 'utf8').split(/\r?\n/);
  for (const word of entries) if (/^[a-z]+$/.test(word)) vocabulary.add(word.toUpperCase());
}
const expectedCount = 100;
const errors = [];
const triples = new Map();

function uniqueStrings(values, count) {
  return Array.isArray(values) && values.length === count &&
    values.every(v => typeof v === 'string' && v && v === v.trim()) &&
    new Set(values.map(v => v.toUpperCase())).size === count;
}

if (!Array.isArray(puzzles) || puzzles.length !== expectedCount) {
  errors.push(`Expected ${expectedCount} puzzles, found ${puzzles?.length}.`);
}

for (const [i, p] of puzzles.entries()) {
  // Keep the published IDs and dates in chronological order.
  const date = new Date(Date.UTC(2026, 11, 22 + i)).toISOString().slice(0, 10);
  const id = 'FW-' + String(i + 1).padStart(3, '0');
  if (p?.id !== id || p.date !== date) errors.push(`Expected ${id} on ${date} at index ${i}.`);
  if (!uniqueStrings(p?.words, 16) || !uniqueStrings(p.linkers, 8)) {
    errors.push(`${id} needs 16 unique words and 8 unique linkers.`);
    continue;
  }
  if (!Array.isArray(p.solutions) || !uniqueStrings(p.solutions.map(s => s?.linker), 4) ||
      p.solutions.some(s => !p.linkers.includes(s.linker) || !uniqueStrings(s.words, 4))) {
    errors.push(`${id} needs four distinct listed linkers with four words each.`);
    continue;
  }
  const assigned = new Set(p.solutions.flatMap(s => s.words));
  if (assigned.size !== 16 || p.words.some(w => !assigned.has(w))) {
    errors.push(`${id} must use every tile exactly once.`);
    continue;
  }

  const board = maskPuzzle(p);
  const readings = new Map();
  for (const [answer, alternate] of board.alternatives) {
    const tile = board.words[p.words.indexOf(answer)];
    const options = new Set([answer, alternate]);
    for (const letter of 'ABCDEFGHIJKLMNOPQRSTUVWXYZ') {
      const word = tile.replace('_', letter);
      if (vocabulary.has(word)) options.add(word);
    }
    readings.set(answer, [...options]);
  }
  checkWordplay(p, errors, readings);
  for (const { words } of p.solutions) {
    // All four ways of choosing three tiles, independent of display order.
    const keys = words.map((_, omit) => words.filter((_, j) => j !== omit).sort().join('|'));
    const repeat = keys.find(key => triples.has(key));
    if (repeat) errors.push(`${id} reuses ${repeat} from ${triples.get(repeat)}.`);
    for (const key of keys) triples.set(key, id);
  }
}

if (errors.length) {
  console.error(errors.join('\n'));
  process.exit(1);
}
console.log(`Validated ${puzzles.length} FourWard puzzles from ${puzzles[0].date} to ${puzzles.at(-1).date}.`);
