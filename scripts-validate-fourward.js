const checkWordplay = require('./fourward-word-rules');
const puzzles = require('./fourward-puzzles');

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
  // The server selects by array index, so even a swap of two valid dates matters.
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

  checkWordplay(p, errors);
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
