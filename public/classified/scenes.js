// Motion and the local scene preview use the same renderers as a live room.
const ClassifiedScenes = (() => {
  const esc = text => String(text ?? '').replace(/[&<>"']/g, c =>
    ({'&':'&amp;','<':'&lt;','>':'&gt;','"':'&quot;',"'":'&#39;'})[c]);
  const fingerprint = `<svg class="print" viewBox="0 0 180 170" aria-hidden="true">
    <g fill="none" stroke="currentColor" stroke-width="3.2" stroke-linecap="round">
      <path d="M8 41V9H40M140 9H172V41M172 129V161H140M40 161H8V129" opacity=".6"/>
      <path d="M36 69C44 18 115 7 138 55M141 66Q141 92 151 111"/>
      <path d="M31 109Q39 97 36 81M46 74C50 26 116 24 129 65Q131 111 143 122"/>
      <path d="M36 123Q48 106 46 84M55 76C57 42 100 32 116 58M119 69Q120 111 134 132"/>
      <path d="M47 132Q54 118 56 105M57 94C49 48 105 40 109 75Q111 114 124 138"/>
      <path d="M57 140C77 102 54 74 79 65Q99 59 99 84M100 97Q101 125 112 143"/>
      <path d="M70 140Q79 110 76 82C76 69 91 69 90 83Q89 116 100 146M85 130L82 144"/>
    </g><rect class="scan" x="10" width="160" height="3" fill="currentColor"/>
  </svg>`;
  const vault = `<svg class="vault" viewBox="0 0 240 210" aria-hidden="true">
    <defs><linearGradient id="steel" x2=".6" y2="1"><stop stop-color="#adc6b9"/><stop offset=".45" stop-color="#536765"/><stop offset="1" stop-color="#233434"/></linearGradient></defs>
    <circle cx="120" cy="105" r="95" fill="#121918" stroke="url(#steel)" stroke-width="12"/>
    <circle cx="120" cy="105" r="80" fill="currentColor" opacity=".22"/>
    <path d="M88 104L111 126L153 82" stroke="currentColor" fill="none" stroke-width="10" stroke-linecap="round"/>
    <g class="door"><circle cx="120" cy="105" r="84" fill="url(#steel)" stroke="#101c1b" stroke-width="3"/>
      <circle cx="120" cy="105" r="71" fill="#182625" stroke="#90a69d" stroke-width="6" stroke-dasharray="2 7.3"/>
      <g class="wheel"><circle cx="120" cy="105" r="48" stroke="url(#steel)" stroke-width="9" fill="#253432"/>
      ${Array.from({length:6},(_,i)=>`<rect transform="rotate(${i*60} 120 105)" x="115" y="46" width="10" height="59" rx="4" fill="url(#steel)"/>`).join('')}
      <circle cx="120" cy="105" r="19" fill="url(#steel)" stroke="#172524" stroke-width="4"/></g>
    </g>
  </svg>`;
  function paper() {
    return '<div class="shred" aria-hidden="true">'+Array.from({length:12},(_,i)=>
      `<i style="--delay:${(i*7%12)*32}ms;--tilt:${i*5-27}deg"></i>`).join('')+'</div>';
  }
  function scoreboard(s) {
    const max = Math.max(100,...s.scores);
    const old = s.result.before;
    const leader = scores => Math.sign(scores[0]-scores[1]);
    const change = leader(old) && leader(s.scores) && leader(old) !== leader(s.scores);
    const note = s.banned.length ? 'Redacted · '+s.banned.map(esc).join(' / ') : 'No words redacted';
    return `<section class="scene">
      <small>Round ${Math.floor(s.turn/2)+1} / 5 · Case ${s.file}</small>
      <h2>${change?'Lead change!':s.turn===9?'Final scores':'Standings'}</h2>
      ${s.names.map((name,i)=>`<div class="bar" data-team="${i}"><div class="line"><strong>${esc(name)}</strong>
        <span class="accent">+${s.scores[i]-old[i]} &nbsp; <b>${s.scores[i]}</b></span></div>
        <div class="track"><i style="--from:${old[i]/max};--to:${s.scores[i]/max}"></i></div></div>`).join('')}
      <p>${note}</p><small>${s.turn===9?'Mission report incoming':'Next up · '+esc(s.names[1-s.active])}</small>
    </section>`;
  }
  function screen(s) {
    if (s.phase === 'score') return scoreboard(s);
    if (s.phase === 'intro') return `<section class="scene"><small>Agency network / Secure channel</small>
      ${fingerprint}<div class="envelope"><small>Mission 01 · Co-operative intelligence</small>
      <h1>CLASSIFIED</h1><p>Clearance verified</p><div class="stamp slam">Top secret</div></div></section>`;
    if (s.phase === 'result') {
      const win = s.result.reason === 'correct';
      return `<section class="scene ${win?'granted':'denied'}">
        <small>File ${s.file} / ${esc(s.names[s.active])} / ${esc(s.category)}</small>
        ${win?vault:paper()}<div class="stamp slam">${win?'Access granted':s.result.reason==='offline'?'Case skipped':s.result.reason==='surrender'?'Case surrendered':'Mission failed'}</div>
        <h2>${esc(s.answer)}</h2><div class="big">${win?'+'+s.result.points+' points':'Case closed · 0 points'}</div>
        <p class="muted">${s.clues.length} clue · ${s.attempts.length} of 3 guesses</p>
        ${s.attempts.length?'<p class="last-guess">Last guess · '+esc(s.attempts.at(-1))+'</p>':''}</section>`;
    }
    const tie = s.scores[0]===s.scores[1];
    const best = s.scores[0]>s.scores[1]?0:1;
    const agents = s.players.filter(p => p.team !== null && (tie || p.team===best));
    return `<section class="scene" ${tie?'':'data-team="'+best+'"'}>
      <div class="rain" aria-hidden="true">${Array.from({length:42},(_,i)=>`<i style="left:${i*31%100}%;animation-delay:${i*37}ms"></i>`).join('')}</div>
      <small>Final report / 10 cases</small><div class="stamp slam">Mission accomplished</div>
      <h2 class="accent">${tie?'Honours even':esc(s.names[best])+' wins'}</h2>
      <div class="big">${Math.max(...s.scores)} points${tie?' each':''}</div>
      <p class="agents">${agents.map(p=>esc(p.name)).join(' · ')}</p>
      ${s.names.map((n,i)=>`<div class="line bar" data-team="${i}"><strong>${esc(n)}</strong><b class="accent">${s.scores[i]}</b></div>`).join('')}
    </section>`;
  }
  return { screen, esc };
})();
