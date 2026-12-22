// Daily FourWard puzzles.
// Solutions remain server-side; the API exposes only words and linkers.

const addedSets = [
  {
    groups: [
      ['Things that follow “I can’t”', ['STAND', 'EVEN', 'HELP', 'WAIT']],
      ['Words before “breaker”', ['ICE', 'CIRCUIT', 'HEART', 'GROUND']],
      ['Things you keep after shopping', ['RECEIPT', 'WARRANTY', 'MANUAL', 'PACKAGING']],
      ['Air movement', ['DRAFT', 'BREEZE', 'FLOW', 'CURRENT']]
    ],
    decoys: [
      'Types of weather',
      'Things that can be drawn',
      'Things that can be frozen',
      'Things associated with electricity'
    ]
  },
  {
    groups: [
      ['Informal ways to say “leave”', ['BOUNCE', 'SPLIT', 'DIP', 'BAIL']],
      ['Things you can draw', ['BATH', 'CONCLUSION', 'CROWD', 'CURTAINS']],
      ['Things you can crack', ['CODE', 'JOKE', 'EGG', 'SAFE']],
      ['Things with handles', ['MUG', 'SUITCASE', 'DOOR', 'PAN']]
    ],
    decoys: [
      'Things you can break',
      'Things you can wear',
      'Things found in a kitchen',
      'Things associated with banking'
    ]
  },
  {
    groups: [
      ['Words after “screen”', ['SAVER', 'DOOR', 'TIME', 'TEST']],
      ['Things you can miss', ['BUS', 'POINT', 'TARGET', 'CHANCE']],
      ['Things that can be flat', ['TYRE', 'BATTERY', 'SODA', 'NOTE']],
      ['Things you can save', ['SEAT', 'FILE', 'FACE', 'GAME']]
    ],
    decoys: [
      'Things you can lose',
      'Things found in a car',
      'Things you can check',
      'Things you can play'
    ]
  },
  {
    groups: [
      ['Things you can lose', ['TEMPER', 'SLEEP', 'TRACK', 'TOUCH']],
      ['Things you can hold', ['BREATH', 'GRUDGE', 'MEETING', 'TONGUE']],
      ['Things you can break', ['SILENCE', 'PROMISE', 'RECORD', 'HABIT']],
      ['Things you can make', ['SCENE', 'POINT', 'EFFORT', 'LIVING']]
    ],
    decoys: [
      'Things you can find',
      'Things you can keep',
      'Things you can tell',
      'Things you can change'
    ]
  },
  {
    groups: [
      ['Words before “light”', ['TRAFFIC', 'PORCH', 'GREEN', 'CANDLE']],
      ['Words after “high”', ['SCHOOL', 'HORSE', 'FIVE', 'TIDE']],
      ['Things you can blow', ['WHISTLE', 'FUSE', 'KISS', 'BUBBLE']],
      ['Things you can cross', ['STREET', 'FINGERS', 'LINE', 'WIRES']]
    ],
    decoys: [
      'Words before “way”',
      'Things associated with driving',
      'Things you can throw',
      'Things associated with the sea'
    ]
  },
  {
    groups: [
      ['Things you can book', ['FLIGHT', 'TABLE', 'HOTEL', 'APPOINTMENT']],
      ['Things you can file', ['TAXES', 'NAILS', 'COMPLAINT', 'DOCUMENTS']],
      ['Things you can run', ['BATH', 'BUSINESS', 'ERRANDS', 'RISK']],
      ['Things you can set', ['ALARM', 'RECORD', 'BOUNDARY', 'DATE']]
    ],
    decoys: [
      'Things you can make',
      'Things you can cancel',
      'Things you can arrange',
      'Things you can manage'
    ]
  },
  {
    groups: [
      ['Words before “out”', ['FIGURE', 'WEAR', 'PHASE', 'POINT']],
      ['Tools', ['WRENCH', 'PLIERS', 'LEVEL', 'CHISEL']],
      ['Things you can spill', ['BEANS', 'TEA', 'SECRETS', 'GUTS']],
      ['Things associated with a crown', ['TOOTH', 'KING', 'BOTTLE', 'TREE']]
    ],
    decoys: [
      'Things you can wear',
      'Things you can swallow',
      'Things you can build',
      'Things associated with royalty'
    ]
  },
  {
    groups: [
      ['Things you can roll', ['EYES', 'SLEEVES', 'DICE', 'CREDITS']],
      ['Things you can check', ['LUGGAGE', 'PULSE', 'SPELLING', 'BOX']],
      ['Things you can plant', ['IDEA', 'TREE', 'EVIDENCE', 'KISS']],
      ['Things you can tell', ['TIME', 'JOKE', 'STORY', 'LIE']]
    ],
    decoys: [
      'Things you can throw',
      'Things you can read',
      'Things you can wear',
      'Things you can hide'
    ]
  },
  {
    groups: [
      ['Ways to pass the time', ['DOODLE', 'DAYDREAM', 'SCROLL', 'PEOPLE-WATCH']],
      ['Things that can be awkward', ['SILENCE', 'HUG', 'CONVERSATION', 'ENCOUNTER']],
      ['Things associated with “draft”', ['BEER', 'EMAIL', 'HORSE', 'CONSTITUTION']],
      ['Words after “brain”', ['FREEZE', 'STORM', 'WASH', 'CHILD']]
    ],
    decoys: [
      'Things you can postpone',
      'Things associated with school',
      'Things you can watch',
      'Things you can drink'
    ]
  },
  {
    groups: [
      ['Words after “green”', ['THUMB', 'LIGHT', 'HORN', 'SALAD']],
      ['Things you can take', ['PHOTO', 'HINT', 'SEAT', 'BREATH']],
      ['Things you can break', ['ICE', 'RECORD', 'PROMISE', 'HABIT']],
      ['Things associated with a queue', ['LINE', 'TICKET', 'WAIT', 'NUMBER']]
    ],
    decoys: [
      'Things you can make',
      'Things associated with music',
      'Things you can throw',
      'Things associated with traffic'
    ]
  },
  {
    groups: [
      ['Words before “proof”', ['BULLET', 'WATER', 'FIRE', 'SOUND']],
      ['Words that sound like letters', ['BEE', 'SEA', 'TEA', 'WHY']],
      ['Parts of a book', ['SPINE', 'PREFACE', 'CHAPTER', 'INDEX']],
      ['Words meaning to confuse', ['BAFFLE', 'PERPLEX', 'BEWILDER', 'FLUMMOX']]
    ],
    decoys: [
      'Types of insects',
      'Things associated with swimming',
      'Parts of a skeleton',
      'Things that produce heat'
    ]
  },
  {
    groups: [
      ['Words after “blind”', ['DATE', 'SPOT', 'FAITH', 'SIDE']],
      ['Words meaning reluctant', ['HESITANT', 'AVERSE', 'UNWILLING', 'LOATH']],
      ['Words containing colour names', ['CREDIT', 'YELLOWISH', 'BROWNIE', 'PINKY']],
      ['Things measured in degrees', ['ANGLES', 'TEMPERATURE', 'LATITUDE', 'LONGITUDE']]
    ],
    decoys: [
      'Types of desserts',
      'Religious ceremonies',
      'Things associated with dating',
      'Units of distance'
    ]
  },
  {
    groups: [
      ['Things with teeth but no mouth', ['COMB', 'ZIPPER', 'SAW', 'COG']],
      ['Boxing terminology', ['ROUND', 'CORNER', 'RING', 'HOOK']],
      ['Words meaning to criticise severely', ['SLAM', 'LAMBASTE', 'BERATE', 'CASTIGATE']],
      ['Words that form new words if first letter removed', ['CHAIR', 'PLATE', 'TRAIN', 'BREAD']]
    ],
    decoys: [
      'Jewellery',
      'Dental equipment',
      'Types of furniture',
      'Things found in a bakery'
    ]
  },
  {
    groups: [
      ['Words after “cold”', ['SHOULDER', 'TURKEY', 'FEET', 'CASE']],
      ['Words containing hidden animals', ['CATALOGUE', 'DOGMA', 'SCOWL', 'BEARABLE']],
      ['Courtroom terminology', ['OBJECTION', 'VERDICT', 'WITNESS', 'JURY']],
      ['Words meaning unoriginal or overused', ['BANAL', 'TRITE', 'HACKNEYED', 'CLICHED']]
    ],
    decoys: [
      'Christmas dinner',
      'Parts of the body',
      'Types of birds',
      'Things worn in winter'
    ]
  },
  {
    groups: [
      ['Homophones of numbers', ['WON', 'TOO', 'ATE', 'FOR']],
      ['Magician accessories', ['WAND', 'RABBIT', 'CAPE', 'TOP HAT']],
      ['Words before “board”', ['KEY', 'SKATE', 'DASH', 'CUP']],
      ['Words describing someone easily deceived', ['GULLIBLE', 'NAIVE', 'CREDULOUS', 'UNSUSPECTING']]
    ],
    decoys: [
      'Kitchen utensils',
      'Types of transport',
      'Things associated with royalty',
      'Things associated with eating'
    ]
  }
];

const newSets = [
  // Puzzle 16
  {
    groups: [
      ['Words after “paper”', ['TRAIL', 'CUT', 'WEIGHT', 'CLIP']],
      ['Words with a silent initial letter', ['KNIFE', 'GNOME', 'PSALM', 'WRIST']],
      ['Typography terminology', ['SERIF', 'KERNING', 'ITALICS', 'BASELINE']],
      ['Expressions of disbelief', ['NO WAY', 'AS IF', 'GET OUT!', "YOU'RE KIDDING"]]
    ],
    decoys: [
      'Garden ornaments',
      'Religious terminology',
      'Things associated with exercise',
      'Ways to give permission'
    ]
  },

  // Puzzle 17
  {
    groups: [
      ['Words after “black”', ['MAIL', 'BIRD', 'BERRY', 'OUT']],
      ['Computer mouse actions', ['SCROLL', 'CLICK', 'DRAG', 'HOVER']],
      ['Words meaning very small', ['MINUTE', 'TINY', 'MICROSCOPIC', 'MINUSCULE']],
      ['Things with a face but no eyes', ['CLOCK', 'COIN', 'DICE', 'CLIFF']]
    ],
    decoys: [
      'Types of fruit',
      'Things delivered by post',
      'Things associated with gambling',
      'Things associated with climbing'
    ]
  },

  // Puzzle 18
  {
    groups: [
      ['Words before “stone”', ['MILE', 'GEM', 'LIME', 'SAND']],
      ['Informal terms of address', ['MATE', 'BUDDY', 'PAL', 'CHAMP']],
      ['Words whose meaning changes with syllable stress', ['PRESENT', 'OBJECT', 'CONDUCT', 'PRODUCE']],
      ['Words meaning talkative', ['CHATTY', 'GABBY', 'LOQUACIOUS', 'GARRULOUS']]
    ],
    decoys: [
      'Types of fruit',
      'Christmas gifts',
      'Things associated with athletics',
      'Units of measurement'
    ]
  },

  // Puzzle 19
  {
    groups: [
      ['Words after “ghost”', ['TOWN', 'WRITER', 'STORY', 'SHIP']],
      ['Words meaning suspicious', ['FISHY', 'DODGY', 'SKETCHY', 'QUESTIONABLE']],
      ['Things with strings', ['KITE', 'MARIONETTE', 'VIOLIN', 'YO-YO']],
      ['Palindromes', ['LEVEL', 'RADAR', 'CIVIC', 'ROTOR']]
    ],
    decoys: [
      'Types of boats',
      'Things associated with fishing',
      'Types of vehicles',
      'Things associated with music'
    ]
  },

  // Puzzle 20
  {
    groups: [
      ['Words before “ball”', ['SNOW', 'MEAT', 'FOOT', 'CRYSTAL']],
      ['Computer keyboard keys', ['ESCAPE', 'SHIFT', 'CONTROL', 'ENTER']],
      ['Animal sounds', ['BARK', 'HISS', 'ROAR', 'BUZZ']],
      ['Excessively eager-to-please behaviour', ['FAWNING', 'OBSEQUIOUS', 'INGRATIATING', 'SERVILE']]
    ],
    decoys: [
      'Things found in a freezer',
      'Types of jewellery',
      'Things associated with prisons',
      'Parts of the human body'
    ]
  },

  // Puzzle 21
  {
    groups: [
      ['Words after “double”', ['DATE', 'DUTCH', 'TROUBLE', 'AGENT']],
      ['Auction terminology', ['BID', 'GAVEL', 'RESERVE', 'LOT']],
      ['Colours that are also surnames', ['WHITE', 'BROWN', 'BLACK', 'GREEN']],
      ['Words meaning an increase', ['SURGE', 'SPIKE', 'UPSWING', 'UPTICK']]
    ],
    decoys: [
      'Nationalities',
      'Things associated with spies',
      'Types of furniture',
      'Things associated with electricity'
    ]
  },

  // Puzzle 22
  {
    groups: [
      ['Words containing hidden numbers', ['STONE', 'TWOFOLD', 'FREIGHT', 'NINETY']],
      ['Things associated with a judge', ['ROBE', 'BENCH', 'SENTENCE', 'GAVEL']],
      ['Words meaning to reduce in severity', ['MITIGATE', 'ALLEVIATE', 'EASE', 'LESSEN']],
      ['Actions associated with nervous hands', ['FIDGET', 'WRING', 'CLENCH', 'TWIDDLE']]
    ],
    decoys: [
      'Types of clothing',
      'Units of distance',
      'Types of furniture',
      'Things associated with transport'
    ]
  },

  // Puzzle 23
  {
    groups: [
      ['Words after “hot”', ['DOG', 'HEAD', 'LINE', 'SPOT']],
      ['Detective terminology', ['CLUE', 'SUSPECT', 'ALIBI', 'MOTIVE']],
      ['Words that reverse to form a different word beginning with P', ['STOP', 'TRAP', 'LOOP', 'SNAP']],
      ['Words describing a difficult situation', ['DILEMMA', 'PREDICAMENT', 'QUANDARY', 'FIX']]
    ],
    decoys: [
      'Types of animals',
      'Parts of the body',
      'Things found in a kitchen',
      'Things associated with photography'
    ]
  },

  // Puzzle 24
  {
    groups: [
      ['Words before “fish”', ['STAR', 'JELLY', 'CAT', 'SWORD']],
      ['Words meaning to complain', ['MOAN', 'GRUMBLE', 'WHINE', 'GRIPE']],
      ['Containers with a neck', ['BOTTLE', 'DECANTER', 'VASE', 'FLASK']],
      ['Words meaning short-lived', ['FLEETING', 'BRIEF', 'EPHEMERAL', 'MOMENTARY']]
    ],
    decoys: [
      'Things found in space',
      'Types of desserts',
      'Weapons',
      'Things associated with singing'
    ]
  },

  // Puzzle 25
  {
    groups: [
      ['Words after “moon”', ['LIGHT', 'WALK', 'SHOT', 'STONE']],
      ['Words that are nouns and verbs involving money', ['CASH', 'BANK', 'FUND', 'CREDIT']],
      ['Words made negative by adding “in”', ['ACTIVE', 'DIRECT', 'COMPLETE', 'VISIBLE']],
      ['Words meaning difficult to understand', ['CRYPTIC', 'OPAQUE', 'ENIGMATIC', 'ARCANE']]
    ],
    decoys: [
      'Types of rocks',
      'Things associated with basketball',
      'Words meaning transparent',
      'Things associated with telescopes'
    ]
  },

  // Puzzle 26
  {
    groups: [
      ['Words before “work”', ['FRAME', 'NET', 'HOME', 'CLOCK']],
      ['Pirate associations', ['PATCH', 'PLANK', 'PARROT', 'TREASURE']],
      ['Words ending in a silent B', ['COMB', 'LAMB', 'THUMB', 'CRUMB']],
      ['Words meaning exceptionally careful', ['METICULOUS', 'THOROUGH', 'PAINSTAKING', 'FASTIDIOUS']]
    ],
    decoys: [
      'Types of birds',
      'Things found in a bakery',
      'Things worn on your face',
      'Things associated with computers'
    ]
  },

  // Puzzle 27
  {
    groups: [
      ['Words after “under”', ['COVER', 'DOG', 'GROUND', 'STUDY']],
      ['Traditional good-luck charms', ['HORSESHOE', 'FOUR-LEAF CLOVER', "RABBIT'S FOOT", 'LUCKY PENNY']],
      ['Printing press terminology', ['INK', 'TYPE', 'PLATE', 'IMPRESSION']],
      ['Words meaning to avoid giving a direct answer', ['EVADE', 'DODGE', 'PREVARICATE', 'EQUIVOCATE']]
    ],
    decoys: [
      'Types of pets',
      'Things found underground',
      'Things associated with gardening',
      'Academic qualifications'
    ]
  },

  // Puzzle 28
  {
    groups: [
      ['Words before “line”', ['DEAD', 'PUNCH', 'PIPE', 'SKY']],
      ['Orchestra conductor associations', ['BATON', 'SCORE', 'PODIUM', 'TEMPO']],
      ['Words with opposite meanings', ['DUST', 'CLEAVE', 'SANCTION', 'BOLT']],
      ['Words meaning lacking enthusiasm', ['TEPID', 'LUKEWARM', 'HALF-HEARTED', 'LISTLESS']]
    ],
    decoys: [
      'Types of sports equipment',
      'Things associated with plumbing',
      'Things associated with cleaning',
      'Things found in a courtroom'
    ]
  },

  // Puzzle 29
  {
    groups: [
      ['Words after “blue”', ['PRINT', 'BERRY', 'TOOTH', 'BIRD']],
      ['Board meeting terminology', ['AGENDA', 'MINUTES', 'MOTION', 'QUORUM']],
      ['Words meaning to copy someone', ['MIMIC', 'IMITATE', 'EMULATE', 'IMPERSONATE']],
      ['Words containing consecutive repeated vowels other than OO', ['AARDVARK', 'VACUUM', 'EERIE', 'SKIING']]
    ],
    decoys: [
      'Types of fruit',
      'Things associated with dentistry',
      'Units of time',
      'Types of animals'
    ]
  },

  // Puzzle 30
  {
    groups: [
      ['Words before “head”', ['ARROW', 'FIGURE', 'LETTER', 'BULK']],
      ['Words that are first names and common nouns', ['ROSE', 'GRACE', 'HOPE', 'FAITH']],
      ['Video game controller features', ['JOYSTICK', 'TRIGGER', 'VIBRATION', 'D-PAD']],
      ['Words meaning to praise', ['EXTOL', 'LAUD', 'EULOGISE', 'EXALT']]
    ],
    decoys: [
      'Types of flowers',
      'Things associated with archery',
      'Religious buildings',
      'Things found in a post office'
    ]
  },

  // Puzzle 31
  {
    groups: [
      ['Words after “cross”', ['ROAD', 'WORD', 'BOW', 'FIRE']],
      ['Email terminology', ['SUBJECT', 'ATTACHMENT', 'INBOX', 'RECIPIENT']],
      ['Words meaning to move stealthily', ['SNEAK', 'CREEP', 'TIPTOE', 'SLINK']],
      ['Cutting or suggestive remarks', ['DIG', 'BARB', 'JIBE', 'INNUENDO']]
    ],
    decoys: [
      'Things associated with warfare',
      'Types of weapons',
      'Things associated with ballet',
      'Things associated with gardening'
    ]
  },

  // Puzzle 32
  {
    groups: [
      ['Words before “man”', ['SNOW', 'BAT', 'SUPER', 'IRON']],
      ['Tailoring terminology', ['HEM', 'SEAM', 'DART', 'BASTE']],
      ['Words containing hidden body parts', ['HEARTY', 'ELBOWROOM', 'CHINCHILLA', 'LEGACY']],
      ['Words meaning stubborn', ['OBSTINATE', 'ADAMANT', 'INTRANSIGENT', 'UNYIELDING']]
    ],
    decoys: [
      'Types of metal',
      'Things associated with winter',
      'Types of animals',
      'Things associated with cooking'
    ]
  },

  // Puzzle 33
  {
    groups: [
      ['Words after “eye”', ['LASH', 'BROW', 'WITNESS', 'SORE']],
      ['Words meaning to postpone', ['DEFER', 'DELAY', 'ADJOURN', 'RESCHEDULE']],
      ['Things associated with a beach holiday', ['SUNSCREEN', 'PARASOL', 'SANDCASTLE', 'FLIP-FLOPS']],
      ['Words derived from names associated with planets', ['MERCURIAL', 'VENUSIAN', 'MARTIAN', 'SATURNINE']]
    ],
    decoys: [
      'Things associated with a courtroom',
      'Types of footwear',
      'Things associated with makeup',
      'Things associated with construction'
    ]
  },

  // Puzzle 34
  {
    groups: [
      ['Words before “cake”', ['CUP', 'PAN', 'CHEESE', 'SHORT']],
      ['Weather forecast terminology', ['HUMIDITY', 'PRECIPITATION', 'PRESSURE', 'VISIBILITY']],
      ['Words made from the same four letters', ['EAST', 'EATS', 'SEAT', 'TEAS']],
      ['Words describing wasteful spending or spenders', ['EXTRAVAGANT', 'PRODIGAL', 'PROFLIGATE', 'SPENDTHRIFT']]
    ],
    decoys: [
      'Things associated with navigation',
      'Types of desserts',
      'Compass directions',
      'Types of furniture'
    ]
  },

  // Puzzle 35
  {
    groups: [
      ['Words after “back”', ['PACK', 'BONE', 'STAGE', 'DROP']],
      ['Chess terminology', ['CLOCK', 'CHECKMATE', 'OPENING', 'GAMBIT']],
      ['Words pronounced differently depending on meaning', ['WIND', 'TEAR', 'BOW', 'LEAD']],
      ['Words describing a desire to cause harm', ['MALICIOUS', 'MALEVOLENT', 'SPITEFUL', 'VINDICTIVE']]
    ],
    decoys: [
      'Parts of the skeleton',
      'Things associated with archery',
      'Types of weather',
      'Things associated with the theatre'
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
