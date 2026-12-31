// The same allowlist drives the face picker and server validation.
const Avatars = (() => {
  const faces = {
    '😁':'Grinning', '😎':'Cool', '🥳':'Party', '🤩':'Starry eyes',
    '😇':'Angel', '😈':'Devil', '🤓':'Nerd', '🤠':'Cowboy',
    '🥸':'Disguise', '😜':'Winking', '🤔':'Thinking', '😴':'Sleepy'
  };
  const valid = face => typeof face === 'string' && Object.hasOwn(faces, face);
  const label = player => valid(player.avatar) ? player.avatar + ' ' + player.name : player.name;
  return {faces, valid, label};
})();
if (typeof module !== 'undefined') module.exports = Avatars;
