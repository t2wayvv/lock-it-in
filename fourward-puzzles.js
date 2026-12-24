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
      ['Things you can draw without sketching', ['BATH', 'CONCLUSION', 'CROWD', 'CURTAINS']],
      ['Things you can crack', ['CODE', 'JOKE', 'EGG', 'SAFE']],
      ['Words before “bell”', ['COW', 'SCHOOL', 'DINNER', 'CHURCH']]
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
      ['Words after “screen”', ['SAVER', 'DOOR', 'TIME', 'SHOT']],
      ['Words that follow “off” in familiar terms', ['SIDE', 'SHORE', 'KEY', 'BEAT']],
      ['Can go flat through loss of charge or fizz', ['BATTERY', 'SODA', 'BEER', 'CHAMPAGNE']],
      ['Words before “book”', ['NOTE', 'CASE', 'TEXT', 'COOK']]
    ],
    decoys: [
      'Begin with SH or CH',
      'Contain an adjacent A–Z pair like AB',
      'Words before “keeper”',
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
      ['Words before “book”', ['CHEQUE', 'SCRAP', 'AUDIO', 'NOTE']],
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
      ['Things commonly paired with “spill”', ['BEANS', 'TEA', 'GUTS', 'BLOOD']],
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
      ['Things you can roll', ['DICE', 'CREDITS', 'TAPE', 'CARPET']],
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
      ['Words after “blind”', ['SPOT', 'DATE', 'ALLEY', 'FOLD']]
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
      ['Words before “line” in sport, comedy or palmistry', ['FISHING', 'PUNCH', 'BASE', 'LIFE']],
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
      'Use one vowel twice and no others (AEIOU)',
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
  },

  // Puzzle 36
  {
    groups: [
      ['Newspaper layout terms', ['HEADLINE', 'COLUMN', 'BYLINE', 'MASTHEAD']],
      ['Verbs meaning to tolerate', ['BEAR', 'STAND', 'STOMACH', 'TAKE']],
      ['Words after “copper”', ['WIRE', 'COIN', 'PIPE', 'KETTLE']],
      ['Banking terms', ['DRAFT', 'INTEREST', 'BRANCH', 'DEPOSIT']]
    ],
    decoys: [
      'Words after “bank”',
      'Parts of a tree',
      'Have three vowel letters in total (AEIOU)',
      'Have a vowel exactly in the middle (AEIOU)'
    ]
  },

  // Puzzle 37
  {
    groups: [
      ['Verbs meaning to cheat', ['ROOK', 'FLEECE', 'CON', 'SWINDLE']],
      ['Words after “night”', ['OWL', 'CAP', 'SHIFT', 'FALL']],
      ['Parts of a shoe', ['TONGUE', 'HEEL', 'SOLE', 'UPPER']],
      ['Words before “bird”', ['BLACK', 'HUMMING', 'SONG', 'BLUE']]
    ],
    decoys: [
      'Birds',
      'Words after “snow”',
      'Five-letter words',
      'Contain a double consonant'
    ]
  },

  // Puzzle 38
  {
    groups: [
      ['Words meaning to wander', ['MEANDER', 'ROAM', 'DRIFT', 'RAMBLE']],
      ['Words after “prime”', ['TIME', 'SUSPECT', 'NUMBER', 'MINISTER']],
      ['Words before “roll” in food', ['SWISS', 'SAUSAGE', 'CINNAMON', 'BREAD']],
      ['Words before “break”', ['DAY', 'LUNCH', 'TIE', 'HEART']]
    ],
    decoys: [
      'Words after “snow”',
      'Words after “bed”',
      'Seven-letter words',
      'End in consonant + E (including YE)'
    ]
  },

  // Puzzle 39
  {
    groups: [
      ['Equipment for playing pool', ['CUE', 'TABLE', 'RACK', 'CHALK']],
      ['Words after “soft”', ['SPOT', 'SERVE', 'DRINK', 'LANDING']],
      ['Two identical halves', ['PAPA', 'TUTU', 'BONBON', 'BERIBERI']],
      ['Words before “code”', ['BAR', 'DRESS', 'MORSE', 'ZIP']]
    ],
    decoys: [
      'Words after “sweet”',
      'Words after “table”',
      'Contain an adjacent A–Z pair like AB',
      'Have exactly one repeated letter, used twice'
    ]
  },

  // Puzzle 40
  {
    groups: [
      ['Words meaning to leave quickly', ['BOLT', 'FLEE', 'DASH', 'SCRAM']],
      ['Words with a silent B', ['LIMB', 'DEBT', 'DOUBT', 'SUBTLE']],
      ['Parts of a knife', ['BLADE', 'HANDLE', 'EDGE', 'TIP']],
      ['Words before “sauce”', ['SOY', 'TARTAR', 'APPLE', 'HOT']]
    ],
    decoys: [
      'Parts of a sword',
      'Words after “sharp”',
      'Six-letter words',
      'Use one vowel twice and no others (AEIOU)'
    ]
  },

  // Puzzle 41
  {
    groups: [
      ['Made from the same four letters', ['POST', 'POTS', 'OPTS', 'TOPS']],
      ['Words after “deep”', ['END', 'FREEZE', 'FRY', 'DIVE']],
      ['Words before “start”', ['JUMP', 'FALSE', 'HEAD', 'KICK']],
      ['Means of securing a door', ['CHAIN', 'LOCK', 'BAR', 'LATCH']]
    ],
    decoys: [
      'Words after “high”',
      'Words after “head”',
      'Begin with two consonants',
      'Contain three consecutive consonants (Y counts)'
    ]
  },

  // Puzzle 42
  {
    groups: [
      ['Words for a small amount', ['DASH', 'TRACE', 'PINCH', 'HINT']],
      ['Words after “gold”', ['RUSH', 'MINE', 'MEDAL', 'LEAF']],
      ['Parts of a theatre', ['WINGS', 'PIT', 'STALLS', 'BALCONY']],
      ['Kinds of dance', ['SWING', 'TAP', 'SALSA', 'TWIST']]
    ],
    decoys: [
      'Ways to hurry',
      'Olympic prizes',
      'Contain an adjacent A–Z pair like AB',
      'Contain three consecutive consonants (Y counts)'
    ]
  },

  // Puzzle 43
  {
    groups: [
      ['Things with a tongue', ['SHOE', 'BELL', 'BUCKLE', 'MOUTH']],
      ['Words after “high”', ['CHAIR', 'NOTE', 'WIRE', 'NOON']],
      ['Verbs meaning to irritate', ['NEEDLE', 'BUG', 'GRATE', 'RILE']],
      ['Words paired with “stitch” in needlework', ['CHAIN', 'CROSS', 'RUNNING', 'BLANKET']]
    ],
    decoys: [
      'Words after “barbed”',
      'Things used in knitting',
      'Contain just one vowel (A, E, I, O, U)',
      'Contain a pair like BA or DC in reverse A–Z order'
    ]
  },

  // Puzzle 44
  {
    groups: [
      ['Terms in a tennis score', ['LOVE', 'ALL', 'DEUCE', 'ADVANTAGE']],
      ['Words for falsehoods', ['LIE', 'FIB', 'UNTRUTH', 'WHOPPER']],
      ['Words meaning to give in', ['CAVE', 'BEND', 'FOLD', 'RELENT']],
      ['Words before “suit”', ['TRACK', 'BIRTHDAY', 'BUSINESS', 'WET']]
    ],
    decoys: [
      'Card table terms',
      'Words after “white”',
      'Start with a vowel (A, E, I, O, U)',
      'Contain a double consonant'
    ]
  },

  // Puzzle 45
  {
    groups: [
      ['Verbs meaning to steal', ['SWIPE', 'LIFT', 'PINCH', 'POCKET']],
      ['Words after “rain”', ['CHECK', 'COAT', 'FOREST', 'DROP']],
      ['Parts of a rowing boat', ['OAR', 'HULL', 'SEAT', 'RUDDER']],
      ['Homophones of letters', ['SEA', 'WHY', 'QUEUE', 'JAY']]
    ],
    decoys: [
      'Touchscreen gestures',
      'Words after “cross”',
      'Repeat a Roman numeral letter (IVXLCDM)',
      'Six-letter words'
    ]
  },

  // Puzzle 46
  {
    groups: [
      ['Cooking methods using water', ['POACH', 'BOIL', 'BLANCH', 'STEAM']],
      ['Types of lane', ['BUS', 'FAST', 'BOWLING', 'BIKE']],
      ['Words meaning to rise abruptly', ['JUMP', 'LEAP', 'SPIKE', 'SURGE']],
      ['Have exactly one repeated letter, used twice', ['STYLUS', 'RHYTHM', 'PLATTER', 'MOTOR']]
    ],
    decoys: [
      'Words after “high”',
      'Parts of a record player',
      'Contain an adjacent A–Z pair like AB',
      'End in consonant + E (including YE)'
    ]
  },

  // Puzzle 47
  {
    groups: [
      ['Five-letter words', ['SMART', 'STARE', 'SLICK', 'SHARP']],
      ['Words after “box”', ['OFFICE', 'SEAT', 'SPRING', 'CUTTER']],
      ['Parts of a plant', ['ROOT', 'BUD', 'STEM', 'LEAF']],
      ['Hide a number from one to ten', ['THRONE', 'OUTWORN', 'HEIGHT', 'TENDER']]
    ],
    decoys: [
      'Words meaning stylish',
      'Words after “spring”',
      'Four letters with two vowels in the middle',
      'Contain a letter twice in a row'
    ]
  },

  // Puzzle 48
  {
    groups: [
      ['Amounts on a payslip', ['GROSS', 'TAX', 'NET', 'DEDUCTION']],
      ['Chess pieces that can move backwards', ['BISHOP', 'KNIGHT', 'ROOK', 'QUEEN']],
      ['Words before “range”', ['MOUNTAIN', 'PRICE', 'DRIVING', 'FREE']],
      ['Verbs meaning to finance', ['BACK', 'FUND', 'SPONSOR', 'BANKROLL']]
    ],
    decoys: [
      'Golf terms',
      'Words after “tax”',
      'Contain two different vowels side by side',
      'Have a double letter at the end'
    ]
  },

  // Puzzle 49
  {
    groups: [
      ['Words meaning to approve formally', ['RATIFY', 'SANCTION', 'ENDORSE', 'PASS']],
      ['Words after “sea”', ['LION', 'HORSE', 'SHELL', 'WEED']],
      ['Hide a three-letter weekday abbreviation', ['MONARCH', 'WEDGE', 'FRIAR', 'SATIN']],
      ['Words before “cut”', ['SHORT', 'HAIR', 'PAPER', 'CREW']]
    ],
    decoys: [
      'Animals',
      'Members of religious orders',
      'End in a single vowel after two consonants',
      'Four letters with two vowels in the middle'
    ]
  },

  // Puzzle 50
  {
    groups: [
      ['What a clock can do', ['TICK', 'CHIME', 'STRIKE', 'TOLL']],
      ['Complete a single word starting with “fire”', ['ARM', 'PLACE', 'FLY', 'WALL']],
      ['Words meaning to trick', ['FOOL', 'DUPE', 'HOODWINK', 'DECEIVE']],
      ['Parts of a cricket ground', ['PITCH', 'BOUNDARY', 'CREASE', 'OUTFIELD']]
    ],
    decoys: [
      'Insects',
      'Words after “home”',
      'Five-letter words',
      'Have three vowel letters in total (AEIOU)'
    ]
  },

  // Puzzle 51
  {
    groups: [
      ['Ways to speak softly', ['WHISPER', 'MURMUR', 'MUTTER', 'BREATHE']],
      ['Computer menu commands', ['COPY', 'PASTE', 'CUT', 'UNDO']],
      ['Collective nouns for animals', ['FLOCK', 'SCHOOL', 'PRIDE', 'HERD']],
      ['Words before “court”', ['FOOD', 'TENNIS', 'SUPREME', 'KANGAROO']]
    ],
    decoys: [
      'Group names for birds',
      'Tennis terms',
      'Contain a doubled vowel',
      'End in two consonants (Y counts)'
    ]
  },

  // Puzzle 52
  {
    groups: [
      ['Terms on a bank statement', ['INTEREST', 'DEBIT', 'CREDIT', 'DEPOSIT']],
      ['Words after “spring”', ['BOARD', 'CHICKEN', 'CLEAN', 'FEVER']],
      ['Verbs meaning to annoy', ['PESTER', 'BADGER', 'HOUND', 'IRK']],
      ['Parts of a sailing ship', ['BOW', 'STERN', 'HULL', 'MAST']]
    ],
    decoys: [
      'Animals',
      'Words after “star”',
      'Contain two different vowels side by side',
      'Six-letter words'
    ]
  },

  // Puzzle 53
  {
    groups: [
      ['Parts of a song', ['VERSE', 'CHORUS', 'INTRO', 'BRIDGE']],
      ['Complete a single word starting with “light”', ['HOUSE', 'BULB', 'WEIGHT', 'HEARTED']],
      ['Words meaning to invalidate', ['VOID', 'CANCEL', 'NULLIFY', 'ANNUL']],
      ['Kinds of kick in football', ['FREE', 'CORNER', 'GOAL', 'PENALTY']]
    ],
    decoys: [
      'Words after “new”',
      'Words after “goal”',
      'Seven-letter words',
      'End in a single vowel after two consonants'
    ]
  },

  // Puzzle 54
  {
    groups: [
      ['Words for a short sleep', ['NAP', 'DOZE', 'SNOOZE', 'KIP']],
      ['Words after “ice”', ['CREAM', 'AGE', 'HOCKEY', 'BERG']],
      ['Words before “bag”', ['MAIL', 'HAND', 'SLEEPING', 'PUNCH']],
      ['Parts of a camera', ['LENS', 'SHUTTER', 'SENSOR', 'FLASH']]
    ],
    decoys: [
      'Words before “light” in photography',
      'Words after “sleep”',
      'Contain a letter twice in a row',
      'Five-letter words'
    ]
  },

  // Puzzle 55
  {
    groups: [
      ['Parts of a book jacket', ['FLAP', 'BLURB', 'TITLE', 'ARTWORK']],
      ['Words after “black”', ['SHEEP', 'SMITH', 'HOLE', 'TIE']],
      ['Hide a three-letter month abbreviation', ['MAYHEM', 'MARCHING', 'DECOY', 'NOVEL']],
      ['Types of knot', ['SQUARE', 'SLIP', 'REEF', 'GRANNY']]
    ],
    decoys: [
      'Ways of fastening clothes',
      'Words after “sheep”',
      'Two letters in a row from ASDFGHJKL',
      'End in consonant + E (including YE)'
    ]
  },

  // Puzzle 56
  {
    groups: [
      ['Have three vowel letters in total (AEIOU)', ['EXCUSE', 'ALIBI', 'PRETENCE', 'TROMBONE']],
      ['Lose a silent K to make another word', ['KNOT', 'KNOW', 'KNIGHT', 'KNIT']],
      ['Parts of a guitar', ['NECK', 'NUT', 'BODY', 'FRETS']],
      ['Go ___ (spoil or deteriorate)', ['BAD', 'SOUR', 'STALE', 'OFF']]
    ],
    decoys: [
      'Body parts',
      'Words for a pretext',
      'Start with a vowel (A, E, I, O, U)',
      'Contain two distinct vowels, each once (AEIOU)'
    ]
  },

  // Puzzle 57
  {
    groups: [
      ['Golf shots', ['CHIP', 'PUTT', 'DRIVE', 'PITCH']],
      ['Words after “wind”', ['CHILL', 'MILL', 'FALL', 'PIPE']],
      ['Words for a weak point', ['FLAW', 'CRACK', 'DEFECT', 'FAULT']],
      ['Computer memory terms', ['RAM', 'CACHE', 'FLASH', 'ROM']]
    ],
    decoys: [
      'Geological features',
      'Words after “sand”',
      'Contain a letter twice with one in between',
      'Contain an adjacent A–Z pair like AB'
    ]
  },

  // Puzzle 58
  {
    groups: [
      ['Hide a three-letter animal', ['SCATTER', 'HENNA', 'FLYER', 'RAMBLE']],
      ['Words after “blood”', ['PRESSURE', 'TYPE', 'BANK', 'ORANGE']],
      ['Mountain features', ['PEAK', 'RIDGE', 'SUMMIT', 'SLOPE']],
      ['Keys on a keyboard', ['SHIFT', 'SPACE', 'RETURN', 'CONTROL']]
    ],
    decoys: [
      'Words after “space”',
      'Words after “orange”',
      'Four-letter words',
      'Have a vowel exactly in the middle (AEIOU)'
    ]
  },

  // Puzzle 59
  {
    groups: [
      ['Things with a spine', ['CACTUS', 'BOOK', 'PORCUPINE', 'HUMAN']],
      ['Words after “sweet”', ['HEART', 'SPOT', 'TOOTH', 'POTATO']],
      ['Ways to throw something', ['LOB', 'HURL', 'TOSS', 'FLING']],
      ['One letter followed by ART', ['CART', 'DART', 'MART', 'PART']]
    ],
    decoys: [
      'Human body parts',
      'Words after “hot”',
      'Contain a pair like BA or DC in reverse A–Z order',
      'Contain two distinct vowels, each once (AEIOU)'
    ]
  },

  // Puzzle 60
  {
    groups: [
      ['Start with a vowel (A, E, I, O, U)', ['OATH', 'INDIA', 'ECHO', 'OSCAR']],
      ['Terms for a large success', ['HIT', 'SMASH', 'TRIUMPH', 'BLOCKBUSTER']],
      ['Kinds of band in music', ['ROCK', 'MARCHING', 'JAZZ', 'BRASS']],
      ['Things wound on a spool', ['THREAD', 'FILM', 'LINE', 'RIBBON']]
    ],
    decoys: [
      'Sewing supplies',
      'NATO spelling alphabet words',
      'Have three vowel letters in total (AEIOU)',
      'Contain a double consonant'
    ]
  },

  // Puzzle 61
  {
    groups: [
      ['Words for the main idea', ['GIST', 'POINT', 'ESSENCE', 'CRUX']],
      ['Words after “open”', ['SECRET', 'MIND', 'SESAME', 'SEASON']],
      ['Parts of a sailing vessel', ['KEEL', 'RUDDER', 'BOOM', 'DECK']],
      ['Words before “clock”', ['ALARM', 'BODY', 'GRANDFATHER', 'CUCKOO']]
    ],
    decoys: [
      'Members of a family',
      'Words after “closed”',
      'Contain a letter twice with one in between',
      'Contain a doubled vowel'
    ]
  },

  // Puzzle 62
  {
    groups: [
      ['Ways to move on ice', ['SKATE', 'SLIDE', 'GLIDE', 'SKID']],
      ['Words meaning melancholy', ['BLUE', 'DOWN', 'GLOOMY', 'GLUM']],
      ['Terms in a card trick', ['DECK', 'CUT', 'SHUFFLE', 'FORCE']],
      ['A ___ of luck', ['STROKE', 'BIT', 'PIECE', 'RUN']]
    ],
    decoys: [
      'Dance moves',
      'Words after “full”',
      'End in two consonants (Y counts)',
      'Have exactly one repeated letter, used twice'
    ]
  },

  // Puzzle 63
  {
    groups: [
      ['Parts of a courtroom', ['DOCK', 'BENCH', 'GALLERY', 'STAND']],
      ['Complete a single word starting with “water”', ['MARK', 'COLOUR', 'MELON', 'PROOF']],
      ['Verbs meaning to tease', ['KID', 'RIB', 'JOSH', 'NEEDLE']],
      ['Kinds of race', ['ARMS', 'SACK', 'RELAY', 'RAT']]
    ],
    decoys: [
      'Animals',
      'Words after “birth”',
      'Contain two distinct vowels, each once (AEIOU)',
      'Contain a letter twice in a row'
    ]
  },

  // Puzzle 64
  {
    groups: [
      ['Parts of a window', ['PANE', 'SILL', 'FRAME', 'LATCH']],
      ['Words after “silver”', ['LINING', 'SCREEN', 'SPOON', 'BULLET']],
      ['Hide a number from one to ten', ['HONEY', 'FREIGHT', 'CANINE', 'SIXTH']],
      ['Use only the top row of a QWERTY keyboard', ['EWE', 'EYE', 'WEE', 'TYPE']]
    ],
    decoys: [
      'Parts of the face',
      'Homophones of pronouns',
      'Same vowel one letter apart, as in EVE',
      'Repeat a Roman numeral letter (IVXLCDM)'
    ]
  },

  // Puzzle 65
  {
    groups: [
      ['Verbs meaning to follow persistently', ['TAIL', 'DOG', 'STALK', 'TRACK']],
      ['Words with a silent W', ['WRIST', 'WRONG', 'ANSWER', 'SWORD']],
      ['Flower parts involved in pollination', ['STYLE', 'STIGMA', 'POLLEN', 'ANTHER']],
      ['Words before “burn”', ['SUN', 'HEART', 'FREEZER', 'RAZOR']]
    ],
    decoys: [
      'Words after “cold”',
      'Words before “ache”',
      'Contain a pair like BA or DC in reverse A–Z order',
      'Contain three consecutive consonants (Y counts)'
    ]
  },

  // Puzzle 66
  {
    groups: [
      ['Parts of a bicycle', ['CHAIN', 'CRANK', 'SADDLE', 'SPOKE']],
      ['Words after “grand”', ['PIANO', 'SLAM', 'JURY', 'TOTAL']],
      ['Verbs meaning to complain', ['CARP', 'BEEF', 'GROUSE', 'BELLYACHE']],
      ['Words before “chart”', ['BAR', 'PIE', 'FLOW', 'WALL']]
    ],
    decoys: [
      'Animals',
      'Words after “key”',
      'Repeat a Roman numeral letter (IVXLCDM)',
      'Have three vowel letters in total (AEIOU)'
    ]
  },

  // Puzzle 67
  {
    groups: [
      ['Ways to carry yourself', ['POSTURE', 'STANCE', 'GAIT', 'DEMEANOUR']],
      ['Words for a forceful collision', ['IMPACT', 'CRASH', 'SMASH', 'BUMP']],
      ['Contain a letter twice in a row', ['COFFEE', 'BONNET', 'BOOT', 'WHEEL']],
      ['Types of pass in ball sports', ['BOUNCE', 'CHEST', 'FORWARD', 'BACKWARD']]
    ],
    decoys: [
      'Parts of a car',
      'Words after “rear”',
      'Four-letter words',
      'Contain only one kind of vowel, repeated (AEIOU)'
    ]
  },

  // Puzzle 68
  {
    groups: [
      ['Words for a loud sound', ['BANG', 'CRASH', 'BLAST', 'BOOM']],
      ['Words after “private”', ['EYE', 'PARTS', 'SCHOOL', 'JET']],
      ['Types of rock', ['SLATE', 'GRANITE', 'MARBLE', 'BASALT']],
      ['Sections of an orchestra', ['STRINGS', 'BRASS', 'WOODWIND', 'PERCUSSION']]
    ],
    decoys: [
      'Metals',
      'Words after “public”',
      'Contain a doubled vowel',
      'Six-letter words'
    ]
  },

  // Puzzle 69
  {
    groups: [
      ['Things with a point', ['NEEDLE', 'PENCIL', 'SPEAR', 'ARGUMENT']],
      ['Words after “time”', ['TABLE', 'BOMB', 'CAPSULE', 'ZONE']],
      ['Words meaning exhausted', ['BEAT', 'WEARY', 'DRAINED', 'WIPED']],
      ['Parts of a wave', ['CREST', 'TROUGH', 'AMPLITUDE', 'WAVELENGTH']]
    ],
    decoys: [
      'Words after “high”',
      'Terms in music',
      'Use exactly three distinct vowels (AEIOU)',
      'Four-letter words'
    ]
  },

  // Puzzle 70
  {
    groups: [
      ['Words meaning to restrain', ['CURB', 'BRAKE', 'CHECK', 'ARREST']],
      ['Words after “home”', ['PLATE', 'WORK', 'SICK', 'STRETCH']],
      ['Words before “hole”', ['PEEP', 'BLOW', 'LOOP', 'BLACK']],
      ['Things a printer uses', ['INK', 'TONER', 'PAPER', 'DRUM']]
    ],
    decoys: [
      'Baseball terms',
      'Words after “rain”',
      'Contain a pair from QWERTYUIOP in order, side by side',
      'Two letters in a row from ASDFGHJKL'
    ]
  },

  // Puzzle 71
  {
    groups: [
      ['Parts of a feather', ['SHAFT', 'VANE', 'BARB', 'QUILL']],
      ['Words after “cross”', ['EXAMINATION', 'COUNTRY', 'WORD', 'REFERENCE']],
      ['Verbs meaning to praise', ['HAIL', 'SALUTE', 'APPLAUD', 'CHEER']],
      ['Ways of moving on horseback', ['TROT', 'CANTER', 'GALLOP', 'LOPE']]
    ],
    decoys: [
      'Words after “weather”',
      'Sounds made by crowds',
      'Begin with two consonants',
      'Repeat a Roman numeral letter (IVXLCDM)'
    ]
  },

  // Puzzle 72
  {
    groups: [
      ['Homophones of letters', ['OH', 'BEE', 'TEA', 'EX']],
      ['Features of posted correspondence', ['STAMP', 'ADDRESS', 'POSTMARK', 'SALUTATION']],
      ['Words before “drop”', ['EAVES', 'MIC', 'BACK', 'JAW']],
      ['Commands in a file manager', ['OPEN', 'DELETE', 'RENAME', 'COPY']]
    ],
    decoys: [
      'Parts of an envelope',
      'Words after “tea”',
      'Letters in A–Z order, repeats allowed',
      'Contain two different vowels side by side'
    ]
  },

  // Puzzle 73
  {
    groups: [
      ['Parts of a staircase', ['FLIGHT', 'TREAD', 'RISER', 'LANDING']],
      ['Words after “brain”', ['TEASER', 'DRAIN', 'POWER', 'WAVE']],
      ['Verbs meaning to deceive', ['FOX', 'CON', 'TRICK', 'MISLEAD']],
      ['Kitchen knife cuts', ['DICE', 'JULIENNE', 'CHOP', 'SLICE']]
    ],
    decoys: [
      'Air travel terms',
      'Words after “sound”',
      'End in two consonants (Y counts)',
      'Four-letter words'
    ]
  },

  // Puzzle 74
  {
    groups: [
      ['Repeat a Roman numeral letter (IVXLCDM)', ['POMPOM', 'COCO', 'CIVIL', 'COUSCOUS']],
      ['Words after “milk”', ['SHAKE', 'TOOTH', 'MAN', 'CARTON']],
      ['Words for a quick look', ['PEEK', 'GLANCE', 'GLIMPSE', 'GANDER']],
      ['Words before “house”', ['LIGHT', 'GREEN', 'WARE', 'OPERA']]
    ],
    decoys: [
      'Words after “white”',
      'Two identical halves',
      'Have exactly two different letters repeated',
      'Contain a doubled vowel'
    ]
  },

  // Puzzle 75
  {
    groups: [
      ['Verbs for lavish spending', ['SPLURGE', 'BLOW', 'SQUANDER', 'LAVISH']],
      ['Complete a single word starting with “hand”', ['SHAKE', 'WRITING', 'CUFF', 'BAG']],
      ['Words before “pass”', ['BOARDING', 'BUS', 'MOUNTAIN', 'SEASON']],
      ['Fishing tackle', ['HOOK', 'LINE', 'SINKER', 'FLOAT']]
    ],
    decoys: [
      'Boxing terms',
      'Words after “free”',
      'Use exactly three distinct vowels (AEIOU)',
      'End in consonant + E (including YE)'
    ]
  },

  // Puzzle 76
  {
    groups: [
      ['Sound like tree names', ['BEACH', 'YOU', 'FUR', 'PAIR']],
      ['Words after “rock”', ['BOTTOM', 'SALT', 'STAR', 'SLIDE']],
      ['Back out of a commitment', ['WITHDRAW', 'CANCEL', 'RENEGE', 'BAIL']],
      ['Words before “board”', ['SURF', 'SKATE', 'SCORE', 'NOTICE']]
    ],
    decoys: [
      'Marine animals',
      'Words before “tree”',
      'End in two consonants (Y counts)',
      'Contain an adjacent A–Z pair like AB'
    ]
  },

  // Puzzle 77
  {
    groups: [
      ['Words meaning to restrain', ['CURB', 'LIMIT', 'CHECK', 'STEM']],
      ['Words after “glass”', ['CEILING', 'EYE', 'JAW', 'HOUSE']],
      ['Parts of a playing card', ['SUIT', 'RANK', 'PIP', 'BACK']],
      ['Make a ___', ['FUSS', 'DENT', 'WISH', 'SPLASH']]
    ],
    decoys: [
      'Parts of the head',
      'Poker terms',
      'Same vowel one letter apart, as in EVE',
      'Begin with two consonants'
    ]
  },

  // Puzzle 78
  {
    groups: [
      ['Words for a disappointing result', ['FLOP', 'BUST', 'DUD', 'TURKEY']],
      ['Terms beginning with “double”', ['TAKE', 'ACT', 'BED', 'DEALING']],
      ['People credited on a film', ['CAST', 'DIRECTOR', 'PRODUCER', 'EDITOR']],
      ['Parts of a watch', ['CROWN', 'BAND', 'DIAL', 'HANDS']]
    ],
    decoys: [
      'Jobs at a newspaper',
      'Royal regalia',
      'Have a vowel exactly in the middle (AEIOU)',
      'Have exactly one repeated letter, used twice'
    ]
  },

  // Puzzle 79
  {
    groups: [
      ['Things that are cast', ['VOTE', 'NET', 'SPELL', 'SHADOW']],
      ['Words after “common”', ['SENSE', 'GROUND', 'LAW', 'ROOM']],
      ['Parts of a microscope', ['EYEPIECE', 'STAGE', 'LENS', 'MIRROR']],
      ['Words before “track”', ['RACE', 'SOUND', 'FAST', 'ONE']]
    ],
    decoys: [
      'Words after “middle”',
      'Parts of a theatre',
      'Contain two different vowels side by side',
      'Six-letter words'
    ]
  },

  // Puzzle 80
  {
    groups: [
      ['Things with a sole', ['SHOE', 'FOOT', 'BOOT', 'SANDAL']],
      ['Ways to get around on foot', ['WALK', 'HIKE', 'STROLL', 'TRUDGE']],
      ['Words for a deliberate deception', ['HOAX', 'SHAM', 'FRAUD', 'RUSE']],
      ['Made from the same six letters', ['SILENT', 'ENLIST', 'TINSEL', 'LISTEN']]
    ],
    decoys: [
      'Words after “cross”',
      'Words before “print”',
      'Contain just one vowel (A, E, I, O, U)',
      'Use one vowel twice and no others (AEIOU)'
    ]
  },

  // Puzzle 81
  {
    groups: [
      ['Homophones of body parts', ['HARE', 'HEAL', 'SOUL', 'WASTE']],
      ['Words after “safe”', ['HAVEN', 'HOUSE', 'BET', 'GUARD']],
      ['Parts of a newspaper article', ['HEADLINE', 'QUOTE', 'CAPTION', 'BYLINE']],
      ['Verbs meaning to give up', ['YIELD', 'QUIT', 'SURRENDER', 'RESIGN']]
    ],
    decoys: [
      'Words after “front”',
      'Words after “body”',
      'Four letters with two vowels in the middle',
      'Contain a pair from QWERTYUIOP in order, side by side'
    ]
  },

  // Puzzle 82
  {
    groups: [
      ['Things on a map', ['KEY', 'SCALE', 'LEGEND', 'COMPASS']],
      ['Words after “long”', ['SHOT', 'FACE', 'JUMP', 'WEEKEND']],
      ['Words with a silent initial letter', ['KNOB', 'WRENCH', 'GNAT', 'PSYCHIC']],
      ['Words before “pit”', ['CHERRY', 'PEACH', 'TAR', 'ORCHESTRA']]
    ],
    decoys: [
      'Musical terms',
      'Words after “short”',
      'Start with a silent letter in KN, WR or GN',
      'Seven-letter words'
    ]
  },

  // Puzzle 83
  {
    groups: [
      ['Words for a large crowd', ['THRONG', 'MASS', 'MOB', 'MULTITUDE']],
      ['Words after “dead”', ['HEAT', 'END', 'LOCK', 'GIVEAWAY']],
      ['Ways to laugh', ['CHUCKLE', 'SNICKER', 'CACKLE', 'ROAR']],
      ['Things that carry an electric current', ['WIRE', 'CABLE', 'COIL', 'CIRCUIT']]
    ],
    decoys: [
      'Words after “power”',
      'Words after “live”',
      'End in a single vowel after two consonants',
      'Contain a letter twice with one in between'
    ]
  },

  // Puzzle 84
  {
    groups: [
      ['Things with a head and a tail', ['COIN', 'COMET', 'SNAKE', 'TADPOLE']],
      ['Words after “fair” in familiar compounds or idioms', ['PLAY', 'TRADE', 'GAME', 'GROUND']],
      ['Words meaning to evaluate', ['RATE', 'JUDGE', 'MARK', 'GRADE']],
      ['Words before “strike”', ['GENERAL', 'WILDCAT', 'HUNGER', 'RENT']]
    ],
    decoys: [
      'Animals',
      'Words after “market”',
      'Contain just one vowel (A, E, I, O, U)',
      'Seven-letter words'
    ]
  },

  // Puzzle 85
  {
    groups: [
      ['Words for inside information', ['SCOOP', 'DIRT', 'GOSSIP', 'LOWDOWN']],
      ['Words for a quick burst of speed', ['DASH', 'SPRINT', 'SPURT', 'RUSH']],
      ['Parts of a wheel assembly', ['HUB', 'RIM', 'SPOKE', 'AXLE']],
      ['Verbs meaning to take without permission', ['PINCH', 'NICK', 'SWIPE', 'STEAL']]
    ],
    decoys: [
      'Words after “centre”',
      'Touchscreen gestures',
      'Contain a pair from QWERTYUIOP in order, side by side',
      'End in consonant + E (including YE)'
    ]
  },

  // Puzzle 86
  {
    groups: [
      ['Things you can lodge formally', ['APPEAL', 'COMPLAINT', 'CLAIM', 'OBJECTION']],
      ['Words after “thin”', ['AIR', 'ICE', 'SKIN', 'LINE']],
      ['Words before “brush”', ['PAINT', 'WIRE', 'TOOTH', 'SCRUB']],
      ['Words meaning extremely tired', ['DEAD', 'BEAT', 'SPENT', 'KNACKERED']]
    ],
    decoys: [
      'Body parts',
      'Words after “fine”',
      'Have exactly two different letters repeated',
      'Contain just one vowel (A, E, I, O, U)'
    ]
  },

  // Puzzle 87
  {
    groups: [
      ['Verbs meaning to reserve', ['BOOK', 'HOLD', 'SAVE', 'EARMARK']],
      ['Words after “coffee”', ['BREAK', 'TABLE', 'BEAN', 'POT']],
      ['Terms in basic arithmetic', ['PRODUCT', 'SUM', 'DIFFERENCE', 'QUOTIENT']],
      ['Words before “case”', ['PILLOW', 'SUIT', 'LOWER', 'UPPER']]
    ],
    decoys: [
      'Furniture',
      'Words after “tea”',
      'Four letters with two vowels in the middle',
      'Contain a double consonant'
    ]
  },

  // Puzzle 88
  {
    groups: [
      ['Words for a verbal dig', ['SLIGHT', 'BARB', 'TAUNT', 'JAB']],
      ['Words for a novice', ['ROOKIE', 'BEGINNER', 'GREENHORN', 'CUB']],
      ['Parts of a ship', ['BRIDGE', 'DECK', 'HOLD', 'GALLEY']],
      ['Words before “jump”', ['HIGH', 'LONG', 'TRIPLE', 'SKI']]
    ],
    decoys: [
      'Words after “air”',
      'Boxing punches',
      'Begin and end with the same consonant',
      'End in a single vowel after two consonants'
    ]
  },

  // Puzzle 89
  {
    groups: [
      ['Things a person can nurse', ['GRUDGE', 'DRINK', 'INJURY', 'BABY']],
      ['Words after “green”', ['ROOM', 'BELT', 'HOUSE', 'LIGHT']],
      ['Verbs meaning to hit hard', ['SLAM', 'WHACK', 'POUND', 'BATTER']],
      ['Words before “fish”', ['GOLD', 'SHELL', 'BLOW', 'SAW']]
    ],
    decoys: [
      'Things with teeth',
      'Precious metals',
      'Contain a letter twice in a row',
      'Contain a pair like BA or DC in reverse A–Z order'
    ]
  },

  // Puzzle 90
  {
    groups: [
      ['Hide a three-letter drink', ['STEAM', 'GINGER', 'RUMOUR', 'PALE']],
      ['Words after “double”', ['VISION', 'DIGITS', 'STANDARDS', 'CROSS']],
      ['Words before “age”', ['STONE', 'SPACE', 'ICE', 'MIDDLE']],
      ['Wedding attire or accessories', ['VEIL', 'TRAIN', 'GARTER', 'RING']]
    ],
    decoys: [
      'Words after “love”',
      'Words after “ice”',
      'Contain an adjacent A–Z pair like AB',
      'Contain a pair from QWERTYUIOP in order, side by side'
    ]
  },

  // Puzzle 91
  {
    groups: [
      ['Repeated on either side of “by” in common phrases', ['DAY', 'STEP', 'SIDE', 'LITTLE']],
      ['Words after “wild”', ['CARD', 'FIRE', 'LIFE', 'FLOWER']],
      ['Ways to walk heavily', ['TRAMP', 'STOMP', 'PLOD', 'MARCH']],
      ['Parts of a lock', ['PIN', 'CYLINDER', 'BOLT', 'KEY']]
    ],
    decoys: [
      'Calendar terms',
      'Words after “dead”',
      'Contain three consecutive consonants (Y counts)',
      'Five-letter words'
    ]
  },

  // Puzzle 92
  {
    groups: [
      ['Words meaning unenthusiastic', ['COOL', 'COLD', 'INDIFFERENT', 'TEPID']],
      ['Words after “shoulder”', ['BLADE', 'STRAP', 'BAG', 'PAD']],
      ['Parts of a chair', ['ARM', 'BACK', 'SEAT', 'LEG']],
      ['Ways to say “a lot”', ['HEAPS', 'LOADS', 'PLENTY', 'TONS']]
    ],
    decoys: [
      'Words after “front”',
      'Parts of the human torso',
      'Begin with two consonants',
      'Contain two different vowels side by side'
    ]
  },

  // Puzzle 93
  {
    groups: [
      ['Types of tennis shot', ['LOB', 'VOLLEY', 'FOREHAND', 'BACKHAND']],
      ['Words after “air”', ['PORT', 'TRAFFIC', 'BAG', 'MAIL']],
      ['Verbs meaning to put up with', ['BEAR', 'ENDURE', 'STAND', 'ABIDE']],
      ['Things with a neck', ['BOTTLE', 'SWAN', 'SHIRT', 'FLASK']]
    ],
    decoys: [
      'Animals',
      'Words after “hand”',
      'Have three vowel letters in total (AEIOU)',
      'Contain a double consonant'
    ]
  },

  // Puzzle 94
  {
    groups: [
      ['Strike a ___', ['DEAL', 'CHORD', 'BALANCE', 'POSE']],
      ['Words after “half”', ['TIME', 'TRUTH', 'MOON', 'HEARTED']],
      ['Terms at a card table', ['ANTE', 'POT', 'BLUFF', 'FOLD']],
      ['Words before “fall”', ['WATER', 'NIGHT', 'DOWN', 'RAIN']]
    ],
    decoys: [
      'Words after “full”',
      'Weather terms',
      'Begin with two consonants',
      'Four letters with two vowels in the middle'
    ]
  },

  // Puzzle 95
  {
    groups: [
      ['Things that can be pitched', ['TENT', 'IDEA', 'BALL', 'VOICE']],
      ['Words for something outdated', ['STALE', 'DATED', 'OLD', 'OBSOLETE']],
      ['Words meaning to dismiss from a job', ['SACK', 'FIRE', 'AXE', 'CAN']],
      ['Mountain features', ['SUMMIT', 'PASS', 'RIDGE', 'VALLEY']]
    ],
    decoys: [
      'Words after “camp”',
      'Firefighting equipment',
      'Begin and end with a vowel (A, E, I, O, U)',
      'Have a vowel exactly in the middle (AEIOU)'
    ]
  },

  // Puzzle 96
  {
    groups: [
      ['Devices for catching animals', ['SNARE', 'LASSO', 'CAGE', 'NET']],
      ['Complete a single word starting with “butter”', ['FLY', 'MILK', 'CUP', 'FINGERS']],
      ['Parts of a golf hole', ['TEE', 'FAIRWAY', 'GREEN', 'ROUGH']],
      ['Verbs meaning to criticise', ['PAN', 'KNOCK', 'SLAM', 'BLAST']]
    ],
    decoys: [
      'Kitchen utensils',
      'Words after “tea”',
      'Four-letter words',
      'Contain a letter twice in a row'
    ]
  },

  // Puzzle 97
  {
    groups: [
      ['Things broken figuratively', ['HEART', 'PROMISE', 'RECORD', 'ICE']],
      ['Words after “book”', ['END', 'CLUB', 'COVER', 'CASE']],
      ['Contain an adjacent A–Z pair like AB', ['TWIST', 'SHIFT', 'STAGE', 'REVERSAL']],
      ['Parts of a jacket', ['LAPEL', 'ZIP', 'POCKET', 'LINING']]
    ],
    decoys: [
      'Words after “silver”',
      'Words for a reversal or change of direction',
      'Have exactly one repeated letter, used twice',
      'Contain a pair from QWERTYUIOP in order, side by side'
    ]
  },

  // Puzzle 98
  {
    groups: [
      ['Verbs meaning to attract', ['LURE', 'DRAW', 'ENTICE', 'TEMPT']],
      ['Words after “first”', ['AID', 'CLASS', 'HAND', 'LIGHT']],
      ['Terms in a theatre programme', ['CAST', 'DIRECTOR', 'INTERVAL', 'CREDITS']],
      ['Words before “room”', ['BALL', 'COURT', 'CHAT', 'NEWS']]
    ],
    decoys: [
      'Words after “day”',
      'Sports venues',
      'Start with a vowel (A, E, I, O, U)',
      'Have a vowel exactly in the middle (AEIOU)'
    ]
  },

  // Puzzle 99
  {
    groups: [
      ['Electrically charged particles', ['ION', 'PROTON', 'POSITRON', 'ELECTRON']],
      ['Words after “full”', ['HOUSE', 'STOP', 'CIRCLE', 'BOARD']],
      ['Parts of a legal case', ['PLAINTIFF', 'DEFENDANT', 'VERDICT', 'WITNESS']],
      ['Parts of a sentence', ['SUBJECT', 'VERB', 'OBJECT', 'CLAUSE']]
    ],
    decoys: [
      'Punctuation marks',
      'Words after “round”',
      'Same vowel one letter apart, as in EVE',
      'Start with a vowel (A, E, I, O, U)'
    ]
  },

  // Puzzle 100
  {
    groups: [
      ['Made from the same four letters', ['MEAT', 'TEAM', 'TAME', 'MATE']],
      ['Words after “final”', ['STRAW', 'CUT', 'COUNTDOWN', 'WHISTLE']],
      ['Words before “mark”', ['QUESTION', 'EXCLAMATION', 'TRADE', 'BENCH']],
      ['Words before “time”', ['BED', 'HALF', 'OVER', 'LUNCH']]
    ],
    decoys: [
      'Punctuation marks',
      'Film editing terms',
      'Two letters in a row from ASDFGHJKL',
      'Have a vowel exactly in the middle (AEIOU)'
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
    // Assign before the client shuffles anything. Only solved groups expose their direction.
    solutions: groups.map(([linker, groupWords], index) => ({
      direction: 'NESW'[index],
      linker,
      words: groupWords
    }))
  });
}

module.exports = puzzles;
