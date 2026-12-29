// English inflections for redactions. Match whole words, so "red" allows "tired".
function plain(s) {
  return s.toLowerCase().normalize('NFD').replace(/\p{M}/gu,'').replace(/['’]/g,'');
}

function forms(text) {
  const word = plain(text);
  const variants = new Set([word]);
  if (word.length >= 4 && /s$/.test(word) && !/(ss|us|is)$/.test(word)) variants.add(word.slice(0,-1));
  if (/(ches|shes|xes|zes|sses|oes)$/.test(word)) variants.add(word.slice(0,-2));
  if (/(ies|ied)$/.test(word)) variants.add(word.slice(0,-3)+'y');
  if (/(ing|ed)$/.test(word)) {
    const root = word.replace(/(ing|ed)$/,'');
    if (root.length >= 3) {
      variants.add(root);
      variants.add(root+'e');
      if (/(.)\1$/.test(root)) variants.add(root.slice(0,-1));
    }
  }
  return variants;
}

function related(a,b) {
  const keys = forms(a);
  return [...forms(b)].some(k=>keys.has(k));
}

function words(text) {
  return text.match(/[\p{L}\d]+(?:['’][\p{L}\d]+)*/gu) || [];
}

function containsAnswer(entry, tokens) {
  const names = [entry.answer,...entry.aliases];
  const ignore = new Set(['the','and','for','of','to','in','on','a','an','with','is','i','you','my','it']);
  const parts = words(entry.answer).filter(w=>!ignore.has(plain(w)));
  const keys = names.map(name=>words(name).map(plain).join(''));
  for (let i=0;i<tokens.length;i++) {
    if (parts.some(w=>related(w,tokens[i]))) return true;
    let joined = '';
    for (const token of tokens.slice(i)) {
      joined += plain(token);
      if (keys.some(key=>related(key,joined))) return true;
    }
  }
  return false;
}

function validateIdeas(entry, list) {
  if (!Array.isArray(list) || list.length>2) return 'Suggest up to two words.';
  const seen = [];
  for (const word of list) {
    if (typeof word!=='string' || word.length>24 || !/^[\p{L}\d]{2,24}$/u.test(word))
      return 'Use one word per box, 2–24 letters or digits.';
    if (containsAnswer(entry,[word])) return 'The answer is already off limits. Try another word.';
    if (seen.some(w=>related(w,word))) return 'Choose two different words.';
    seen.push(word);
  }
}

function validateClue(entry, banned, text, limit) {
  if (typeof text!=='string' || !text.trim() || text.length>120 ||
      !/^[\p{L}\d\s'’.,!?-]+$/u.test(text)) return 'Write a short clue using words or numbers.';
  const tokens = words(text);
  if (!tokens.length || tokens.length>limit) return 'Use up to '+limit+' word'+(limit===1?'':'s')+'. Hyphens separate words.';
  if (containsAnswer(entry,tokens)) return 'Redacted! Avoid the answer, its main words and other names for it.';
  for (const word of banned) {
    for (let i=0;i<tokens.length;i++) {
      let joined='';
      for (const token of tokens.slice(i)) {
        joined+=plain(token);
        if (related(word,joined)) return 'Redacted! Avoid “'+word+'” and its variations.';
      }
    }
  }
}

const ClassifiedWords = { related, validateIdeas, validateClue };
if (typeof module!=='undefined') module.exports=ClassifiedWords;
