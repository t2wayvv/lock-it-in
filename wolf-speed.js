// Fixed, exhaustive lists keep scoring automatic and identical for both seats.
// Commas separate answers. A slash separates spellings of the same answer.
const bank = [
  ['Name the months of the year', 'January/Jan,February/Feb,March/Mar,April/Apr,May,June/Jun,July/Jul,August/Aug,September/Sep/Sept,October/Oct,November/Nov,December/Dec'],
  ['Name the planets in our Solar System', 'Mercury,Venus,Earth/The Earth,Mars,Jupiter,Saturn,Uranus,Neptune'],
  ['Name the 12 Western zodiac signs', 'Aries,Taurus,Gemini,Cancer,Leo,Virgo,Libra,Scorpio,Sagittarius,Capricorn,Aquarius,Pisces'],
  ['Name the days of the week', 'Monday/Mon,Tuesday/Tue/Tues,Wednesday/Wed,Thursday/Thu/Thur/Thurs,Friday/Fri,Saturday/Sat,Sunday/Sun'],
  ['Name the seven colours of the rainbow', 'Red,Orange,Yellow,Green,Blue,Indigo,Violet'],
  ['Name US states', 'Alabama/AL,Alaska/AK,Arizona/AZ,Arkansas/AR,California/CA,Colorado/CO,Connecticut/CT,Delaware/DE,Florida/FL,Georgia/GA,Hawaii/HI,Idaho/ID,Illinois/IL,Indiana/IN,Iowa/IA,Kansas/KS,Kentucky/KY,Louisiana/LA,Maine/ME,Maryland/MD,Massachusetts/MA,Michigan/MI,Minnesota/MN,Mississippi/MS,Missouri/MO,Montana/MT,Nebraska/NE,Nevada/NV,New Hampshire/NH,New Jersey/NJ,New Mexico/NM,New York/NY,North Carolina/NC,North Dakota/ND,Ohio/OH,Oklahoma/OK,Oregon/OR,Pennsylvania/PA,Rhode Island/RI,South Carolina/SC,South Dakota/SD,Tennessee/TN,Texas/TX,Utah/UT,Vermont/VT,Virginia/VA,Washington/WA,West Virginia/WV,Wisconsin/WI,Wyoming/WY'],
  ['Name the 32 traditional counties on the island of Ireland', 'Carlow,Cavan,Clare,Cork,Donegal,Dublin,Galway,Kerry,Kildare,Kilkenny,Laois,Leitrim,Limerick,Longford,Louth,Mayo,Meath,Monaghan,Offaly,Roscommon,Sligo,Tipperary,Waterford,Westmeath,Wexford,Wicklow,Antrim,Armagh,Down,Fermanagh,Derry/Londonderry,Tyrone'],
  ['Name the 12 animals of the Chinese zodiac', 'Rat/Mouse,Ox/Oxen/Bull,Tiger,Rabbit/Hare,Dragon,Snake,Horse,Goat/Sheep/Ram,Monkey,Rooster/Cock/Chicken,Dog,Pig/Boar'],
  ['Name the seven continents', 'Africa,Antarctica,Asia,Australia/Oceania,Europe,North America,South America'],
  // UN M49 regions, sovereign states only (including the Holy See).
  ['Name countries in Europe (UN region, including Vatican City)',
    'Albania,Andorra,Austria,Belarus,Belgium,Bosnia and Herzegovina/Bosnia/Bosnia Herzegovina/BiH,Bulgaria,Croatia,Czechia/Czech Republic,Denmark,Estonia,Finland,France,Germany,Greece,Hungary,Iceland,Ireland/Republic of Ireland/Eire,Italy,Latvia,Liechtenstein,Lithuania,Luxembourg,Malta,Moldova/Republic of Moldova,Monaco,Montenegro,Netherlands/Holland,North Macedonia/Macedonia,Norway,Poland,Portugal,Romania,Russia/Russian Federation,San Marino,Serbia,Slovakia,Slovenia,Spain,Sweden,Switzerland,Ukraine,United Kingdom/UK/Great Britain/Britain/United Kingdom of Great Britain and Northern Ireland,Vatican City/Vatican/Holy See'],
  ['Name African countries that are UN members',
    'Algeria,Angola,Benin,Botswana,Burkina Faso,Burundi,Cabo Verde/Cape Verde,Cameroon,Central African Republic/CAR,Chad,Comoros,Republic of the Congo/Republic of Congo/Congo Brazzaville/Congo,Democratic Republic of the Congo/DR Congo/DRC/Democratic Republic of Congo/Congo Kinshasa,Ivory Coast/Côte d’Ivoire,Djibouti,Egypt,Equatorial Guinea,Eritrea,Eswatini/Swaziland,Ethiopia,Gabon,Gambia,Ghana,Guinea,Guinea-Bissau,Kenya,Lesotho,Liberia,Libya,Madagascar,Malawi,Mali,Mauritania,Mauritius,Morocco,Mozambique,Namibia,Niger,Nigeria,Rwanda,São Tomé and Príncipe/Sao Tome,Senegal,Seychelles,Sierra Leone,Somalia,South Africa/RSA,South Sudan,Sudan,Tanzania/United Republic of Tanzania,Togo,Tunisia,Uganda,Zambia,Zimbabwe'],
  ['Name capital cities of EU member countries (2025)',
    'Amsterdam,Athens/Athina,Berlin,Bratislava,Brussels/Bruxelles/Brussel,Bucharest/Bucuresti,Budapest,Copenhagen/København,Dublin/Baile Atha Cliath,Helsinki,Lisbon/Lisboa,Ljubljana,Luxembourg/Luxembourg City,Madrid,Nicosia/Lefkosia,Paris,Prague/Praha,Riga,Rome/Roma,Sofia,Stockholm,Tallinn,Valletta,Vienna/Wien,Vilnius,Warsaw/Warszawa,Zagreb'],
  ['Name English Premier League clubs from the 2024/25 season',
    'Arsenal,Aston Villa/Villa/AVFC,Bournemouth/AFC Bournemouth,Brentford,Brighton and Hove Albion/Brighton/Brighton Hove Albion/BHAFC,Chelsea,Crystal Palace/Palace,Everton,Fulham,Ipswich Town/Ipswich,Leicester City/Leicester,Liverpool/LFC,Manchester City/Man City/MCFC,Manchester United/Manchester Utd/Man United/Man Utd/Man U/MUFC,Newcastle United/Newcastle/Newcastle Utd/NUFC,Nottingham Forest/Notts Forest/Nottm Forest/Forest/NFFC,Southampton/Saints,Tottenham Hotspur/Tottenham/Spurs/THFC,West Ham United/West Ham/West Ham Utd/WHUFC,Wolverhampton Wanderers/Wolves/Wolverhampton']
];
function normalize(text) {
  return text.toLowerCase().normalize('NFD').replace(/\p{M}/gu,'')
    .replace(/ø/g,'o').replace(/&/g,' and ').replace(/[.’']/g,'')
    .replace(/-/g,' ').trim().replace(/\s+/g,' ').replace(/^the /,'');
}

const cards = bank.map(([prompt,list],id) => {
  const valid = new Map();
  for (const entry of list.split(',')) {
    const names = entry.split('/');
    for (const name of names) {
      const key=normalize(name);
      if (!key || (valid.has(key) && valid.get(key)!==names[0])) throw Error('Invalid alias: '+name);
      valid.set(key,names[0]);
    }
  }
  return {id,prompt,valid};
});
const seconds = 10;

function lookup(card,text) {
  let key=normalize(text);
  if (card.prompt.includes('counties')) key=key.replace(/^(county|co) /,'');
  if (card.prompt.includes('Premier League')) key=key.replace(/ fc$/,'');
  return card.valid.get(key);
}

function begin(room, players) {
  const fresh = cards.filter(c => !room.speedHistory.includes(c.prompt));
  const options = fresh.length ? fresh : cards.filter(c => c.prompt !== room.lwPrompt);
  if (!fresh.length) room.speedHistory = [];
  const card = cards[room.speedChoice] ?? options[Math.floor(Math.random()*options.length)];
  room.speedChoice = null;
  room.speedHistory.push(card.prompt);
  room.lwPrompt = card.prompt;
  room.lwPromptType = 'text';
  room.lwTrapPrompt = false;
  room.speed = {
    deadline:Date.now()+seconds*1000, card,
    seats:new Map(players.map(p => [p.id,{seen:new Set(),entries:[]}]))
  };
}

function submit(room, id, answer) {
  const seat = room.speed?.seats.get(id);
  if (!seat || Date.now() >= room.speed.deadline || typeof answer !== 'string' ||
      answer.length > 80 || !answer.trim()) return;
  const text = answer.trim().replace(/\s+/g,' ');
  const valid = lookup(room.speed.card,text);
  const key = normalize(valid || text);
  if (!key) return;
  if (seat.seen.has(key)) return 'Already entered';
  if (seat.entries.length >= 100) return 'Entry limit reached';
  seat.seen.add(key);
  seat.entries.push({text,correct:!!valid});
  return 'Added';
}

function results(room) {
  const rows = Array.from(room.speed.seats, ([id,{entries}]) => ({
    id, entries, points:entries.filter(e => e.correct).length
  }));
  rows.sort((a,b) => b.points-a.points);
  return {rows, startedAt:Date.now(), tied:rows[0].points===rows[1].points};
}

// The local preview loads this file directly. Live rooms only run it on the server.
if (typeof module !== "undefined") module.exports = {seconds,begin,submit,results,cards,lookup};
