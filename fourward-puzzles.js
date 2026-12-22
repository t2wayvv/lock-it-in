// Daily FourWard puzzles.
// Solutions remain server-side; the API exposes only words and linkers.

const addedSets = [
  {
    groups: [
      ['Words after “even”', ['ODDS', 'NUMBER', 'HANDED', 'TEMPERED']],
      ['Words before “breaker”', ['ICE', 'CIRCUIT', 'HEART', 'GROUND']],
      ['Words after “paper”', ['TRAIL', 'WEIGHT', 'CUT', 'WORK']],
      ['Words before “air”', ['OPEN', 'HOT', 'FRESH', 'MID']]
    ],
    decoys: [
      'Contain an adjacent A–Z pair like AB',
      'Repeat a Roman numeral letter (IVXLCDM)',
      'Words after “under”',
      'Words after “heavy”'
    ]
  },
  {
    groups: [
      ['Informal ways to say “leave”', ['BOUNCE', 'SPLIT', 'DIP', 'BAIL']],
      ['Draw ___ (familiar expressions)', ['BATH', 'CONCLUSION', 'CROWD', 'CURTAINS']],
      ['Crack ___ (familiar expressions)', ['CODE', 'JOKE', 'EGG', 'SAFE']],
      ['Words before “bell”', ['DOOR', 'SCHOOL', 'DINNER', 'CHURCH']]
    ],
    decoys: [
      'Letters in A–Z order, repeats allowed',
      'Use exactly three distinct vowels (AEIOU)',
      'Words after “double”',
      'Words after “back”'
    ]
  },
  {
    groups: [
      ['Words after “screen”', ['SAVER', 'DOOR', 'TIME', 'TEST']],
      ['Off-___ (position, pitch or rhythm)', ['SIDE', 'SHORE', 'KEY', 'BEAT']],
      ['Can go flat through loss of charge or fizz', ['BATTERY', 'SODA', 'BEER', 'CHAMPAGNE']],
      ['Words before “book”', ['NOTE', 'CASE', 'TEXT', 'COOK']]
    ],
    decoys: [
      'Contain a doubled vowel',
      'Contain an adjacent A–Z pair like AB',
      'Words after “back”',
      'Words after “bed”'
    ]
  },
  {
    groups: [
      ['Lose your ___', ['TEMPER', 'BALANCE', 'TOUCH', 'COOL']],
      ['Hold your ___ (orders to wait or be quiet)', ['BREATH', 'TONGUE', 'HORSES', 'FIRE']],
      ['Break the ___', ['SILENCE', 'ICE', 'LAW', 'NEWS']],
      ['Make a ___', ['SCENE', 'WISH', 'TOAST', 'SPEECH']]
    ],
    decoys: [
      'Words after “free”',
      'Contain just one vowel (A, E, I, O, U)',
      'Five-letter words',
      'Begin with two consonants'
    ]
  },
  {
    groups: [
      ['Words before “light”', ['SUN', 'PORCH', 'CANDLE', 'FLASH']],
      ['Words after “high”', ['SCHOOL', 'HORSE', 'FIVE', 'TIDE']],
      ['Words before “blower”', ['WHISTLE', 'LEAF', 'SNOW', 'GLASS']],
      ['Words after “street”', ['WISE', 'SMART', 'FOOD', 'WEAR']]
    ],
    decoys: [
      'Words after “race”',
      'Words after “fast”',
      'Contain a letter twice in a row',
      'Four letters with two vowels in the middle'
    ]
  },
  {
    groups: [
      ['Words before “book”', ['CHEQUE', 'COOK', 'TEXT', 'NOTE']],
      ['Words after “file”', ['NAME', 'CABINET', 'SIZE', 'FORMAT']],
      ['Run a ___', ['BATH', 'RISK', 'FEVER', 'MILE']],
      ['Set a ___', ['GOAL', 'TIMER', 'TRAP', 'PRECEDENT']]
    ],
    decoys: [
      'Contain an adjacent A–Z pair like AB',
      'Words after “high”',
      'Words after “target”',
      'Words after “personal”'
    ]
  },
  {
    groups: [
      ['___ out (solve, exhaust, discontinue or withdraw)', ['FIGURE', 'WEAR', 'PHASE', 'OPT']],
      ['Words before “driver”', ['SCREW', 'BUS', 'TAXI', 'PILE']],
      ['Spill ___ (familiar expressions)', ['BEANS', 'TEA', 'GUTS', 'BLOOD']],
      ['Things with a crown', ['TOOTH', 'KING', 'BOTTLE', 'TREE']]
    ],
    decoys: [
      'Contain a doubled vowel',
      'Contain two different vowels side by side',
      'Words after “family”',
      'Words after “baby”'
    ]
  },
  {
    groups: [
      ['Roll the ___', ['DICE', 'CREDITS', 'TAPE', 'CARPET']],
      ['Words after “check”', ['MATE', 'POINT', 'LIST', 'MARK']],
      ['Plant a ___', ['SEED', 'TREE', 'KISS', 'FLAG']],
      ['Tell a ___', ['JOKE', 'STORY', 'LIE', 'TALE']]
    ],
    decoys: [
      'Contain a letter twice in a row',
      'Words after “fairy”',
      'Words after “bed”',
      'Contain the letter K'
    ]
  },
  {
    groups: [
      ['Words before “dream”', ['DAY', 'PIPE', 'FEVER', 'BAD']],
      ['Words before “silence”', ['RADIO', 'DEAD', 'COMPLETE', 'STONY']],
      ['Words after “draft”', ['BEER', 'HORSE', 'PICK', 'DODGER']],
      ['Words after “brain”', ['FREEZE', 'STORM', 'WASH', 'CHILD']]
    ],
    decoys: [
      'Same vowel one letter apart, as in EVE',
      'Words after “snow”',
      'Words after “horse”',
      'Words after “deep”'
    ]
  },
  {
    groups: [
      ['One-word compounds ending in “drop”', ['RAIN', 'TEAR', 'DEW', 'GUM']],
      ['Words before “print”', ['FINGER', 'FOOT', 'BLUE', 'FINE']],
      ['Break a ___', ['RECORD', 'PROMISE', 'HABIT', 'LEG']],
      ['Words after “punch”', ['LINE', 'CARD', 'BOWL', 'BAG']]
    ],
    decoys: [
      'End in consonant + E (including YE)',
      'Contain two different vowels side by side',
      'Body parts below the waist',
      'Penalties in football'
    ]
  },
  {
    groups: [
      ['Words before “proof”', ['BULLET', 'WATER', 'FIRE', 'SOUND']],
      ['Words that sound like letters', ['BEE', 'SEA', 'TEA', 'WHY']],
      ['Structural parts of a book', ['SPINE', 'PREFACE', 'CHAPTER', 'INDEX']],
      ['Words after “cross”', ['WORD', 'WALK', 'BOW', 'EXAMINATION']]
    ],
    decoys: [
      'End in consonant + E (including YE)',
      'Have exactly one repeated letter, used twice',
      'Drinks served hot or iced',
      'Words after “salt”'
    ]
  },
  {
    groups: [
      ['Words after “blind”', ['DATE', 'SPOT', 'FAITH', 'SIDE']],
      ['Words expressing reluctance or opposition', ['LEERY', 'AVERSE', 'UNWILLING', 'LOATH']],
      ['Hide a colour of at least three letters', ['CREDIT', 'TANGLED', 'BROWNIE', 'PINKY']],
      ['Things measured in degrees', ['ANGLES', 'TEMPERATURE', 'LATITUDE', 'LONGITUDE']]
    ],
    decoys: [
      'Contain two different vowels side by side',
      'End in Y or IE',
      'Words after “double”',
      'Words after “high”'
    ]
  },
  {
    groups: [
      ['Things with teeth but no mouth', ['COMB', 'ZIPPER', 'SAW', 'COG']],
      ['Boxing terms', ['JAB', 'CORNER', 'RING', 'HOOK']],
      ['Words meaning to criticise severely', ['SLAM', 'LAMBASTE', 'BERATE', 'CASTIGATE']],
      ['Drop the first letter to leave a four-letter word', ['CHAIR', 'PLATE', 'TRAIN', 'BREAD']]
    ],
    decoys: [
      'Contain a pair from QWERTYUIOP in order, side by side',
      'Words after “left”',
      'Words after “bread”',
      'Words after “wedding”'
    ]
  },
  {
    groups: [
      ['Words after “cold”', ['SHOULDER', 'TURKEY', 'FEET', 'SNAP']],
      ['Hide a three-letter animal', ['CATALOGUE', 'DOGMA', 'SCOWL', 'RAMPAGE']],
      ['Jury trial terms', ['OBJECTION', 'VERDICT', 'WITNESS', 'JURY']],
      ['Words meaning unoriginal or overused', ['BANAL', 'TRITE', 'STALE', 'CLICHED']]
    ],
    decoys: [
      'Contain two different vowels side by side',
      'Contain an adjacent A–Z pair like AB',
      'Body parts',
      'People in a courtroom'
    ]
  },
  {
    groups: [
      ['Homophones of numbers', ['WON', 'TOO', 'ATE', 'FOR']],
      ['Classic magician’s props or costume pieces', ['WAND', 'RABBIT', 'CAPE', 'HAT']],
      ['Words before “board”', ['KEY', 'SKATE', 'DASH', 'CUP']],
      ['Words after “blind”', ['SPOT', 'DATE', 'FAITH', 'FOLD']]
    ],
    decoys: [
      'Words after “magic”',
      'Words after “top”',
      'Words after “hot”',
      'End in ATE'
    ]
  }
];

const newSets = [
  // Puzzle 16
  {
    groups: [
      ['Words after “paper”', ['TRAIL', 'BAG', 'WEIGHT', 'CLIP']],
      ['Words with a silent initial letter', ['KNEE', 'GNOME', 'PSALM', 'WRIST']],
      ['Typography terms', ['SERIF', 'KERNING', 'ITALICS', 'BASELINE']],
      ['Words after “short”', ['HAND', 'LIST', 'CHANGE', 'FALL']]
    ],
    decoys: [
      'End in consonant + E (including YE)',
      'Body parts',
      'Words after “hand”',
      'Words after “shopping”'
    ]
  },

  // Puzzle 17
  {
    groups: [
      ['Words after “black”', ['MAIL', 'BIRD', 'BERRY', 'OUT']],
      ['Computer mouse actions', ['SCROLL', 'CLICK', 'DRAG', 'HOVER']],
      ['Words meaning very small', ['MINUTE', 'TINY', 'MICROSCOPIC', 'MINUSCULE']],
      ['Things with a face but no eyes', ['CLOCK', 'COIN', 'DIE', 'CLIFF']]
    ],
    decoys: [
      'Contain a double consonant',
      'Words after “blue”',
      'Words after “double”',
      'Words after “rock”'
    ]
  },

  // Puzzle 18
  {
    groups: [
      ['Words before “stone”', ['MILE', 'GEM', 'LIME', 'HEAD']],
      ['Friendly ways to address someone', ['MATE', 'BUDDY', 'PAL', 'CHAMP']],
      ['Words whose meaning changes with syllable stress', ['PRESENT', 'OBJECT', 'CONDUCT', 'PRODUCE']],
      ['Words before “box”', ['CHAT', 'MAIL', 'TOOL', 'MATCH']]
    ],
    decoys: [
      'Words after “school”',
      'Words after “play”',
      'Words after “pen”',
      'Five-letter words'
    ]
  },

  // Puzzle 19
  {
    groups: [
      ['Words after “ghost”', ['TOWN', 'WRITER', 'STORY', 'SHIP']],
      ['___ line in sport, comedy or palmistry', ['FISHING', 'PUNCH', 'BASE', 'LIFE']],
      ['Things operated or played using strings', ['KITE', 'MARIONETTE', 'VIOLIN', 'YO-YO']],
      ['Palindromes', ['LEVEL', 'RADAR', 'CIVIC', 'ROTOR']]
    ],
    decoys: [
      'Contain an adjacent A–Z pair like AB',
      'Have exactly one repeated letter, used twice',
      'Words after “space”',
      'Words after “high”'
    ]
  },

  // Puzzle 20
  {
    groups: [
      ['Words before “ball”', ['SNOW', 'MEAT', 'FOOT', 'CRYSTAL']],
      ['Animal sounds', ['BARK', 'HISS', 'ROAR', 'BUZZ']],
      ['Computer keyboard keys', ['DELETE', 'SHIFT', 'TAB', 'ENTER']],
      ['Form a single word with “room” at the end', ['CLASS', 'SHOW', 'MUSH', 'BED']]
    ],
    decoys: [
      'Contain a double consonant',
      'Letters in A–Z order, repeats allowed',
      'Words after “dog”',
      'Words after “ground”'
    ]
  },

  // Puzzle 21
  {
    groups: [
      ['Words after “double”', ['DATE', 'DUTCH', 'TROUBLE', 'AGENT']],
      ['Auction terms', ['BID', 'GAVEL', 'RESERVE', 'LOT']],
      ['Colours that are also common surnames', ['WHITE', 'BROWN', 'BLACK', 'GREY']],
      ['Words meaning an increase', ['SURGE', 'SPIKE', 'UPSWING', 'UPTICK']]
    ],
    decoys: [
      'Words after “power”',
      'Words after “secret”',
      'Words after “blind”',
      'Start with a vowel (A, E, I, O, U)'
    ]
  },

  // Puzzle 22
  {
    groups: [
      ['Hide a number from one to nine', ['STONE', 'NETWORK', 'FREIGHT', 'CANINE']],
      ['Items or terms linked to a judge', ['ROBE', 'BENCH', 'SENTENCE', 'GAVEL']],
      ['Words meaning to reduce in severity', ['MITIGATE', 'ALLEVIATE', 'EASE', 'LESSEN']],
      ['Words after “finger”', ['PRINT', 'TIP', 'NAIL', 'FOOD']]
    ],
    decoys: [
      'Contain a letter twice in a row',
      'Use exactly three distinct vowels (AEIOU)',
      'Furniture found in a courtroom',
      'Words after “dog”'
    ]
  },

  // Puzzle 23
  {
    groups: [
      ['Words after “hot”', ['DOG', 'HEAD', 'LINE', 'SPOT']],
      ['Criminal investigation terms', ['SUSPECT', 'ALIBI', 'MOTIVE', 'EVIDENCE']],
      ['Reverse to make a word starting with P', ['STOP', 'TRAP', 'LOOP', 'SNAP']],
      ['Nouns for a difficult situation', ['DILEMMA', 'PREDICAMENT', 'QUANDARY', 'BIND']]
    ],
    decoys: [
      'End in consonant + E (including YE)',
      'Contain an adjacent A–Z pair like AB',
      'Words after “speed”',
      'Words after “bus”'
    ]
  },

  // Puzzle 24
  {
    groups: [
      ['Words before “fish”', ['STAR', 'JELLY', 'CAT', 'SWORD']],
      ['Words meaning to complain', ['MOAN', 'GRUMBLE', 'WHINE', 'GRIPE']],
      ['Containers with a neck', ['BOTTLE', 'DECANTER', 'VASE', 'FLASK']],
      ['Words before “case”', ['BRIEF', 'SHOW', 'SUIT', 'BOOK']]
    ],
    decoys: [
      'Contain two different vowels side by side',
      'Contain a letter twice in a row',
      'Words after “sea”',
      'Words after “wine”'
    ]
  },

  // Puzzle 25
  {
    groups: [
      ['Words after “moon”', ['LIGHT', 'WALK', 'SHOT', 'STONE']],
      ['Financial nouns also used as financial verbs', ['CASH', 'BANK', 'FUND', 'CREDIT']],
      ['Words made negative by adding “in”', ['ACTIVE', 'DIRECT', 'COMPLETE', 'VISIBLE']],
      ['Words meaning difficult to understand', ['CRYPTIC', 'OPAQUE', 'ENIGMATIC', 'ARCANE']]
    ],
    decoys: [
      'Begin and end with a vowel (A, E, I, O, U)',
      'Contain an adjacent A–Z pair like AB',
      'Words after “sun”',
      'Words before “card”'
    ]
  },

  // Puzzle 26
  {
    groups: [
      ['Words before “work”', ['FRAME', 'NET', 'HOME', 'CLOCK']],
      ['Add “ship” to make an abstract noun', ['FRIEND', 'OWNER', 'PARTNER', 'MEMBER']],
      ['Words ending in a silent B', ['COMB', 'LAMB', 'THUMB', 'CRUMB']],
      ['Words meaning very careful', ['METICULOUS', 'THOROUGH', 'PAINSTAKING', 'FASTIDIOUS']]
    ],
    decoys: [
      'Contain an adjacent A–Z pair like AB',
      'Have exactly one repeated letter, used twice',
      'Words after “picture”',
      'Words after “time”'
    ]
  },

  // Puzzle 27
  {
    groups: [
      ['Words after “under”', ['COVER', 'DOG', 'GROUND', 'STUDY']],
      ['Words before “shoe”', ['HORSE', 'SNOW', 'GUM', 'BRAKE']],
      ['Printing terminology', ['INK', 'TYPE', 'PLATE', 'IMPRESSION']],
      ['Avoid giving a direct answer', ['EVADE', 'DODGE', 'PREVARICATE', 'EQUIVOCATE']]
    ],
    decoys: [
      'Contain two different vowels side by side',
      'Have exactly one repeated letter, used twice',
      'Words after “snow”',
      'Animals'
    ]
  },

  // Puzzle 28
  {
    groups: [
      ['Words before “line”', ['DEAD', 'PUNCH', 'PIPE', 'SKY']],
      ['Things an orchestra conductor uses or sets', ['BATON', 'STAND', 'PODIUM', 'TEMPO']],
      ['Verbs with opposing senses', ['DUST', 'CLEAVE', 'SANCTION', 'SCREEN']],
      ['Words meaning lacking enthusiasm', ['TEPID', 'LUKEWARM', 'HALF-HEARTED', 'LISTLESS']]
    ],
    decoys: [
      'End in consonant + E (including YE)',
      'Use exactly three distinct vowels (AEIOU)',
      'Words after “water”',
      'Words after “big”'
    ]
  },

  // Puzzle 29
  {
    groups: [
      ['Words after “blue”', ['PRINT', 'BERRY', 'TOOTH', 'BIRD']],
      ['Formal meeting terms', ['AGENDA', 'MINUTES', 'MOTION', 'QUORUM']],
      ['Words meaning to copy someone', ['MIMIC', 'IMITATE', 'EMULATE', 'IMPERSONATE']],
      ['Contain a doubled vowel other than OO', ['AARDVARK', 'VACUUM', 'EERIE', 'SKIING']]
    ],
    decoys: [
      'Start and end with the same letter',
      'Contain two different vowels side by side',
      'Words after “black”',
      'Animals'
    ]
  },

  // Puzzle 30
  {
    groups: [
      ['Words before “head”', ['ARROW', 'FIGURE', 'LETTER', 'BULK']],
      ['Feminine names that are also abstract nouns', ['CHARITY', 'GRACE', 'HOPE', 'FAITH']],
      ['Game controller inputs', ['JOYSTICK', 'TRIGGER', 'BUTTON', 'D-PAD']],
      ['Words meaning to praise', ['EXTOL', 'LAUD', 'EULOGISE', 'EXALT']]
    ],
    decoys: [
      'Contain two different vowels side by side',
      'Words after “love”',
      'Words after “chain”',
      'Words after “capital”'
    ]
  },

  // Puzzle 31
  {
    groups: [
      ['Words after “cross”', ['ROAD', 'WORD', 'BOW', 'STITCH']],
      ['Email terms', ['SUBJECT', 'ATTACHMENT', 'INBOX', 'RECIPIENT']],
      ['Words meaning to move stealthily', ['SNEAK', 'CREEP', 'TIPTOE', 'SLINK']],
      ['Words before “ball”', ['CURVE', 'BASE', 'EYE', 'SNOW']]
    ],
    decoys: [
      'End in consonant + E (including YE)',
      'Words after “back”',
      'Words after “chain”',
      'Words after “snow”'
    ]
  },

  // Puzzle 32
  {
    groups: [
      ['Words before “man”, including hero names', ['SNOW', 'BAT', 'SUPER', 'SPIDER']],
      ['Sewing terms', ['HEM', 'SEAM', 'DART', 'BASTE']],
      ['Hide a body part of three or more letters', ['HEARTY', 'ELBOWROOM', 'CHINCHILLA', 'LEGACY']],
      ['Words meaning stubborn', ['OBSTINATE', 'ADAMANT', 'INTRANSIGENT', 'UNYIELDING']]
    ],
    decoys: [
      'Contain two different vowels side by side',
      'Contain a letter at least three times',
      'Animal names',
      'Words before “ball”'
    ]
  },

  // Puzzle 33
  {
    groups: [
      ['Words after “eye”', ['LASH', 'BROW', 'WITNESS', 'SORE']],
      ['Words meaning to postpone', ['DEFER', 'DELAY', 'ADJOURN', 'SHELVE']],
      ['Words before “block”', ['SUN', 'ROAD', 'CELL', 'CINDER']],
      ['Adjectives linked to planets by name', ['MERCURIAL', 'VENUSIAN', 'MARTIAN', 'SATURNINE']]
    ],
    decoys: [
      'End in consonant + E (including YE)',
      'Courtroom terms',
      'Words after “sun”',
      'Words after “prison”'
    ]
  },

  // Puzzle 34
  {
    groups: [
      ['Words before “cake”', ['CUP', 'PAN', 'CHEESE', 'SHORT']],
      ['Weather forecast terms', ['HUMIDITY', 'PRECIPITATION', 'PRESSURE', 'VISIBILITY']],
      ['Words made from the same four letters', ['EAST', 'EATS', 'SEAT', 'TEAS']],
      ['Words describing wasteful spending or spenders', ['EXTRAVAGANT', 'PRODIGAL', 'PROFLIGATE', 'SPENDTHRIFT']]
    ],
    decoys: [
      'End in consonant + E (including YE)',
      'Repeat a Roman numeral letter (IVXLCDM)',
      'Forecast figures often given as percentages',
      'Words after “air”'
    ]
  },

  // Puzzle 35
  {
    groups: [
      ['Words after “back”', ['PACK', 'BONE', 'STAGE', 'DROP']],
      ['Chess terms', ['CLOCK', 'CHECKMATE', 'OPENING', 'GAMBIT']],
      ['Words pronounced differently depending on meaning', ['WIND', 'TEAR', 'BOW', 'LEAD']],
      ['Words describing a desire to cause harm', ['MALICIOUS', 'MALEVOLENT', 'SPITEFUL', 'VINDICTIVE']]
    ],
    decoys: [
      'Contain two different vowels side by side',
      'Use exactly three distinct vowels (AEIOU)',
      'Words after “head”',
      'Words after “grand”'
    ]
  }
];

const harderReviewOrder = [
  addedSets[1],
  addedSets[2],
  addedSets[4],
  addedSets[7],
  addedSets[9],
  addedSets[0],
  addedSets[3],
  addedSets[5],
  addedSets[6],
  addedSets[8],
  ...addedSets.slice(10, 15),
  ...newSets
];

const puzzles = [];

for (let i = 0; i < harderReviewOrder.length; i++) {
  const source = harderReviewOrder[i];
  const groups = source.groups;

  const words = groups.flatMap(g => g[1]);

  const linkers = groups
    .map(g => g[0])
    .concat(source.decoys);

  puzzles.push({
    id: `FW-${String(i + 1).padStart(3, '0')}`,
    date: new Date(Date.UTC(2026, 11, 22 + i))
      .toISOString()
      .slice(0, 10),
    words,
    linkers,
    solutions: groups.map(([linker, groupWords]) => ({
      linker,
      words: groupWords
    }))
  });
}

module.exports = puzzles;
