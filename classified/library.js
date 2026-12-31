const titles = {
  films: 'Movies & TV', music: 'Music', people: 'Famous people', places: 'Geography',
  animals: 'Animals', sports: 'Sports', food: 'Food & drink', objects: 'Everyday objects',
  brands: 'Brands & technology', wildcard: 'Wildcard'
};

function normalize(text) {
  return text.toLowerCase().normalize('NFD').replace(/\p{M}/gu, '')
    .replace(/&/g, ' and ').replace(/^(the|an|a)\s+/, '').replace(/[^\p{L}\d]/gu, '');
}

function load() {
  return Object.entries(titles).flatMap(([key, category], index) =>
    require('./cases/' + key + '.json').map(([names], i) => {
      const [answer, ...aliases] = names.split('|').map(s => s.trim());
      return { id: String(index * 50 + i + 1).padStart(3, '0'), category, answer, aliases,
        keys: [...new Set([answer, ...aliases].map(normalize))] };
    }));
}

// Allow one insert, deletion, substitution or neighbour swap on longer names.
function near(a, b) {
  if (b.length < 6 || Math.abs(a.length - b.length) > 1 || /\d/.test(b + a)) return false;
  let i = 0;
  while (i < a.length && a[i] === b[i]) i++;
  if (a.length !== b.length) {
    return a.length > b.length ? a.slice(i + 1) === b.slice(i) : a.slice(i) === b.slice(i + 1);
  }
  return a.slice(i + 1) === b.slice(i + 1) ||
    (a[i] === b[i+1] && a[i+1] === b[i] && a.slice(i+2) === b.slice(i+2));
}

function matcher(cases) {
  const known = new Set(cases.flatMap(c => c.keys));
  return (entry, guess) => {
    const key = normalize(guess);
    if (entry.keys.includes(key)) return true;
    if (known.has(key) || !entry.keys.some(name => near(key, name))) return false;
    return !cases.some(c => c !== entry && c.keys.some(name => near(key, name)));
  };
}

function shuffle(items) {
  const result = items.slice();
  for (let i = result.length - 1; i > 0; i--) {
    const j = Math.floor(Math.random() * (i + 1));
    [result[i], result[j]] = [result[j], result[i]];
  }
  return result;
}

const challenge = new Set(require('./challenge.json'));
const isChallenge = entry => challenge.has(entry.answer);

// Draw from the fullest categories first so every case is used before recycling.
// Within a tier, one case per category suffices except in Challenge-only games.
function draw(pool, count, cap = 1) {
  const buckets = new Map();
  for (const entry of pool) {
    if (!buckets.has(entry.category)) buckets.set(entry.category, []);
    buckets.get(entry.category).push(entry);
  }
  const slots = [];
  for (const bucket of buckets.values()) {
    for (let i=0; i<Math.min(cap,bucket.length); i++) slots.push(bucket);
  }
  const picks = shuffle(slots).sort((a,b)=>b.length-a.length).slice(0,count);
  return picks.map(bucket=>bucket.splice(Math.floor(Math.random()*bucket.length),1)[0]);
}

function deal(cases, used) {
  if (used.size === cases.length) used.clear();
  const fresh = cases.filter(c=>!used.has(c.id));
  const standard = fresh.filter(c=>!isChallenge(c));
  const hard = fresh.filter(isChallenge);
  const bonus = standard.length ? draw(hard,2) : [];
  const rest = standard.length ? draw(standard,8) : draw(hard,10,2);

  // Split repeated categories across teams, including those in the harder pair.
  const sides = [[],[]];
  const singles = [];
  for (const entry of rest) {
    const other = bonus.findIndex(c=>c.category===entry.category);
    if (other !== -1) sides[1-other].push(entry);
    else {
      const match = singles.findIndex(c=>c.category===entry.category);
      if (match === -1) singles.push(entry);
      else {
        sides[0].push(singles.splice(match,1)[0]);
        sides[1].push(entry);
      }
    }
  }
  for (const entry of shuffle(singles)) {
    const side = sides[0].length === sides[1].length
      ? Math.floor(Math.random()*2) : Number(sides[0].length > sides[1].length);
    sides[side].push(entry);
  }
  const [blue,red] = sides.map(shuffle);
  // A swap cannot create another collision because each side has unique topics.
  blue.forEach((c,i)=>{
    if (c.category !== red[i].category) return;
    const j = (i+1)%red.length;
    [red[i],red[j]] = [red[j],red[i]];
  });
  const rounds = blue.map((c,i)=>[c,red[i]]);
  if (bonus.length) rounds.push(bonus);
  const deck = shuffle(rounds).flat();
  deck.forEach(c=>used.add(c.id));
  return deck;
}

module.exports = { load, normalize, near, matcher, deal, shuffle, isChallenge };
