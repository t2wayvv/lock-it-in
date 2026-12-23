// Spelling clues are evaluated against the whole board, including decoys.
// Vocabulary lists cover the relevant everyday senses and can be extended.
function contains(names) {
  const terms = names.split(' ');
  return word => terms.some(term => word.includes(term));
}
const letters = word => word.replace(/[^A-Z]/g, '');
const vowels = word => letters(word).replace(/[^AEIOU]/g, '');
const reversed = word => [...word].reverse().join('');
const rules = new Map([
  ['Begin with SH or CH', w => /^[SC]H/.test(w)],
  ['Use only the top row of a QWERTY keyboard', w => /^[QWERTYUIOP]+$/.test(w)],
  // Common silent-letter patterns for these boards. Pronunciation and
  // whether the remaining letters make a word still need editorial review.
  ['Words with a silent B', w => /MB$|BT/.test(w)],
  ['Words with a silent W', w => /^WR|SWOR|NSWER/.test(w)],
  ['Lose a silent K to make another word', w => /^KN/.test(w)],
  ['Words with a silent initial letter', w => /^(KN|WR|GN|PS)/.test(w)],
  ['Hide a three-letter weekday abbreviation', contains('MON TUE WED THU FRI SAT SUN')],
  ['Hide a three-letter month abbreviation', contains('JAN FEB MAR APR MAY JUN JUL AUG SEP OCT NOV DEC')],
  ['Hide a number from one to ten', contains('ONE TWO THREE FOUR FIVE SIX SEVEN EIGHT NINE TEN')],
  ['Hide a three-letter drink', contains('TEA GIN RUM ALE POP RYE IPA')],
  ['One letter followed by ART', w => /^.ART$/.test(w)],
  ['Two identical halves', w => /^(.+)\1$/.test(w)],
  ['Contain three consecutive consonants (Y counts)', w => /[B-DF-HJ-NP-TV-Z]{3}/.test(w)],
  ['Have a double letter at the end', w => /(.)\1$/.test(w)],
  ['Contain a pair like BA or DC in reverse A–Z order', w => [...w].some((c,i) => c.charCodeAt(0) === w.charCodeAt(i+1)+1)],
  ['Four-letter words', w => w.length === 4],
  ['Six-letter words', w => w.length === 6],
  ['Seven-letter words', w => w.length === 7],
  ['End in two consonants (Y counts)', w => /[B-DF-HJ-NP-TV-Z]{2}$/.test(w)],
  ['Use one vowel twice and no others (AEIOU)', w => /^([AEIOU])\1$/.test(vowels(w))],
  ['Contain only one kind of vowel, repeated (AEIOU)', w => /^([AEIOU])\1+$/.test(vowels(w))],
  ['Start with a silent letter in KN, WR or GN', w => /^(KN|WR|GN)/.test(w)],
  ['Contain a letter twice with one in between', w => /(.).\1/.test(w)],
  ['Have exactly two different letters repeated', w => [...new Set(w)].filter(c => w.split(c).length > 2).length === 2],
  ['End in a single vowel after two consonants', w => /[B-DF-HJ-NP-TV-Z]{2}[AEIOU]$/.test(w)],
  ['Contain two distinct vowels, each once (AEIOU)', w => vowels(w).length === 2 && vowels(w)[0] !== vowels(w)[1]],
  ['Have a vowel exactly in the middle (AEIOU)', w => w.length % 2 === 1 && /[AEIOU]/.test(w[(w.length-1)/2])],
  ['Begin and end with the same consonant', w => /^[^AEIOU]/.test(w) && w.at(-1) === w[0]],
  ['Have three vowel letters in total (AEIOU)', w => vowels(w).length === 3],
  ['Two letters in a row from ASDFGHJKL', w => /[ASDFGHJKL]{2}/.test(w)],
  ['Hide a three-letter animal', contains('ANT APE ASP BAT BEE BOA BUG CAT COD COW DOG DOE EEL ELK EMU EWE FLY FOX GNU HEN HOG JAY KOI OWL PIG PUG RAM RAT RAY ROE YAK')],
  ['Hide a number from one to nine', contains('ONE TWO THREE FOUR FIVE SIX SEVEN EIGHT NINE')],
  ['Hide a colour of at least three letters', contains('RED TAN BLUE GREEN GREY GRAY PINK BROWN BLACK WHITE YELLOW PURPLE ORANGE TEAL CYAN LIME GOLD ROSE RUST NAVY VIOLET INDIGO BEIGE SILVER MAROON OLIVE')],
  ['Hide a body part of three or more letters', contains('EAR EYE TOE ARM LEG LIP RIB JAW GUM HIP ABS LID LAP GUT BACK FOOT HEART HEAD NOSE BROW ELBOW CHIN HAND MOUTH NECK KNEE HAIR SKIN LUNG HEEL FACE PALM FINGER THUMB WRIST CHEST BONE NAIL SHIN')],
  ['Palindromes', w => letters(w) === reversed(letters(w))],
  ['Contain a doubled vowel other than OO', w => /([AEIU])\1/.test(w)],
  ['Words ending in a silent B', w => /MB$/.test(w)],
  ['Contain the letter K', w => w.includes('K')],
  ['End in Y or IE', w => /Y$|IE$/.test(w)],
  ['End in ATE', w => w.endsWith('ATE')],
  ['Five-letter words', w => letters(w).length === 5],
  ['Four letters with two vowels in the middle', w => /^.[AEIOU]{2}.$/.test(w)],
  ['Begin with two consonants', w => /^[^AEIOU]{2}/.test(w)],
  ['Contain just one vowel (A, E, I, O, U)', w => vowels(w).length === 1],
  ['Start with a vowel (A, E, I, O, U)', w => /^[AEIOU]/.test(w)],
  ['Contain a double consonant', w => /([^AEIOU])\1/.test(w)],
  ['Contain a doubled vowel', w => /([AEIOU])\1/.test(w)],
  ['Start and end with the same letter', w => w[0] === w.at(-1)],
  ['End in consonant + E (including YE)', w => /[^AEIOU]E$/.test(w)],
  ['Contain two different vowels side by side', w => /([AEIOU])(?!\1)[AEIOU]/.test(w)],
  ['Contain a letter twice in a row', w => /(.)\1/.test(w)],
  ['Contain an adjacent A–Z pair like AB', w => [...w].some((c,i) => w.charCodeAt(i+1) === c.charCodeAt(0)+1)],
  ['Same vowel one letter apart, as in EVE', w => /([AEIOU]).\1/.test(w)],
  ['Use exactly three distinct vowels (AEIOU)', w => new Set(vowels(w)).size === 3],
  ['Have exactly one repeated letter, used twice', w => letters(w).length === new Set(letters(w)).size+1],
  ['Begin and end with a vowel (A, E, I, O, U)', w => /^[AEIOU].*[AEIOU]$/.test(w)],
  ['Letters in A–Z order, repeats allowed', w => [...letters(w)].sort().join('') === letters(w)],
  ['Contain a letter at least three times', w => /(.).*\1.*\1/.test(w)],
  ['Repeat a Roman numeral letter (IVXLCDM)', w => /([IVXLCDM]).*\1/.test(w)],
  ['Contain a pair from QWERTYUIOP in order, side by side', w => /QW|WE|ER|RT|TY|YU|UI|IO|OP/.test(w)],
]);
// Check all structurally possible candidates, even when a new word is
// unfamiliar. A reviewer can then decide whether the result is a word.
rules.set('Reverse to make a word starting with P', w => reversed(w).startsWith('P'));
rules.set('Drop the first letter to leave a four-letter word',
  w => w.slice(1).length === 4);

function checkWordplay(puzzle, errors, readings = new Map()) {
  // Count tiles, not spellings. Independent blanks allow all these
  // interpretations to be chosen simultaneously.
  const options = word => readings.get(word) || [word];
  const signature = w => [...w].sort().join('');
  const anagrams = new Map([
    ['Words made from the same four letters', 4],
    ['Made from the same four letters', 4],
    ['Made from the same six letters', 6],
  ]);
  for (const [linker, length] of anagrams) {
    if (!puzzle.linkers.includes(linker)) continue;
    const groups = new Map();
    for (const word of puzzle.words.filter(w => w.length === length)) {
      for (const key of new Set(options(word).map(signature))) {
        groups.set(key, (groups.get(key) || 0) + 1);
      }
    }
    const answer = puzzle.solutions.find(s => s.linker === linker);
    const full = [...groups].filter(([, count]) => count >= 4);
    if (full.length !== 1 || full[0][1] !== 4 || !answer?.words.every(w => signature(w) === full[0][0])) {
      errors.push(puzzle.id + ' ambiguous or missing anagram group');
    }
  }
  let nearMiss = false;
  for (const linker of puzzle.linkers) {
    const matches = rules.get(linker);
    if (!matches) continue;
    const hits = puzzle.words.filter(matches);
    const possible = puzzle.words.filter(w => options(w).some(matches));
    const answer = puzzle.solutions.find(s => s.linker === linker);
    if (answer) {
      if (hits.length !== 4 || possible.length !== 4 || hits.some(w => !answer.words.includes(w))) {
        errors.push(puzzle.id + ' ' + linker + ' could match ' + possible.join(', '));
      }
    } else {
      if (possible.length >= 4) errors.push(puzzle.id + ' possible valid decoy: ' + linker + ' / ' + possible.join(', '));
      if (hits.length === 3) nearMiss = true;
    }
  }
  if (!nearMiss) errors.push(puzzle.id + ' has no verified three-word decoy.');
}

module.exports = checkWordplay;
