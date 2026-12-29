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

// Use a different topic each round and exhaust unused cases before repeating.
function deal(cases, used) {
  if (used.size === cases.length) used.clear();
  const topics = [...new Set(cases.map(c => c.category))];
  const decks = shuffle(topics).map(topic => {
    const all = cases.filter(c => c.category === topic);
    const fresh = all.filter(c => !used.has(c.id));
    return { all, fresh };
  }).sort((a,b) => b.fresh.length - a.fresh.length);
  return decks.slice(0, 5).flatMap(({ all, fresh }) => {
    if (fresh.length < 2) {
      all.forEach(c => used.delete(c.id));
      fresh = all;
    }
    const pair = shuffle(fresh).slice(0,2);
    pair.forEach(c => used.add(c.id));
    return pair;
  });
}

module.exports = { load, normalize, near, matcher, deal, shuffle };
