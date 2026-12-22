const checkWordplay = require('./fourward-word-rules');
const puzzles = require('./fourward-puzzles');
const errors=[];
if (!Array.isArray(puzzles) || puzzles.length !== 35) errors.push(`Expected 35 puzzles; found ${puzzles.length}.`);
const ids=new Set(), dates=new Set();
for (const [i,p] of puzzles.entries()) {
  const where=`Puzzle ${i+1}`;
  if (!/^FW-\d{3}$/.test(p.id) || ids.has(p.id)) errors.push(`${where}: invalid or duplicate ID ${p.id}.`); ids.add(p.id);
  if (!/^\d{4}-\d\d-\d\d$/.test(p.date) || dates.has(p.date) || new Date(`${p.date}T00:00:00Z`).toISOString().slice(0,10)!==p.date) errors.push(`${where}: invalid or duplicate date ${p.date}.`); dates.add(p.date);
  if (!Array.isArray(p.words)||p.words.length!==16||new Set(p.words).size!==16) errors.push(`${where}: expected 16 unique words.`);
  if (!Array.isArray(p.linkers)||p.linkers.length!==8||new Set(p.linkers).size!==8) errors.push(`${where}: expected 8 unique linkers.`);
  if (!Array.isArray(p.solutions)||p.solutions.length!==4) { errors.push(`${where}: expected exactly 4 valid linkers.`); continue; }
  checkWordplay(p, errors);
  const assigned=p.solutions.flatMap(s=>s.words||[]);
  if (p.solutions.some(s=>!p.linkers.includes(s.linker))||new Set(p.solutions.map(s=>s.linker)).size!==4) errors.push(`${where}: invalid or duplicate solution linker.`);
  if (p.solutions.some(s=>!Array.isArray(s.words)||s.words.length!==4||new Set(s.words).size!==4)) errors.push(`${where}: each solution must have 4 unique words.`);
  if (assigned.length!==16||new Set(assigned).size!==16||p.words.some(w=>!assigned.includes(w))||assigned.some(w=>!p.words.includes(w))) errors.push(`${where}: answers must assign every word exactly once.`);
}
for(let i=0;i<35;i++){const expected=new Date(Date.UTC(2026,11,22+i)).toISOString().slice(0,10);if(!dates.has(expected))errors.push(`Missing date ${expected}.`)}
if(errors.length){console.error(errors.join('\n'));process.exit(1)} console.log(`Validated ${puzzles.length} FourWard puzzles.`);
