const lockShow = (() => {
  const byId = id => document.getElementById(id);
  const dialog = byId('lockShow');
  const motion = () => !matchMedia('(prefers-reduced-motion: reduce)').matches && !!dialog.animate;
  const titles = {
    fire: 'On fire!', champion: 'Champion!', comeback: 'What a comeback!',
    flawless: 'Flawless!', tie: 'Neck and neck!', leader: 'New leader!', blank: 'Round to forget!'
  };
  const notes = {
    fire:[294,440,587,880], champion:[392,494,587,784,988,1175], comeback:[262,330,392,523,659],
    flawless:[523,659,784,1046], tie:[392,523,392,523], leader:[392,494,784], blank:[165,110,82]
  };
  const crown = `<path fill="url(#lsGold)" d="M-78 -43L-36 -14L0 -66L36 -14L78 -43L59 41H-59Z"/>
    <path d="M-61 24H61M-54 42H54" stroke="#ad501a"/>
    <path fill="#ed4c64" d="M0 -30L15 -11L0 8L-15 -11Z"/>
    <g fill="#fff3a3"><circle cx="-78" cy="-43" r="8"/><circle cy="-66" r="8"/><circle cx="78" cy="-43" r="8"/></g>`;
  const letters = ['A','B','C'].map((letter,i) => `
    <g transform="translate(${(i-1)*65} ${i===1?-20:0}) rotate(${(i-1)*14})">
      <g class="ls-letter"><rect x="-32" y="-35" width="64" height="70" rx="10" fill="url(#lsGold)"/>
      <text y="18" font-size="51" font-weight="1000" stroke="none" fill="#331b28" text-anchor="middle">${letter}</text></g>
    </g>`).join('');
  const art = {
    flawless: letters,
    blank: `<g transform="translate(0 -38) scale(.67)">${letters}</g>
      <g transform="translate(0 42)"><path fill="#646482" d="M-80 20V-4Q0 -32 80 -4V20Q0 46 -80 20Z"/>
      <g class="ls-button"><rect x="-63" y="-36" width="126" height="50" rx="22" fill="#c11632"/>
      <ellipse cy="-23" rx="62" ry="22" fill="#ff5363"/><path stroke="#fff" d="M-18 -31L18 -15M18 -31L-18 -15"/></g></g>`,
    leader: `<g class="ls-crown">${crown}</g>`,
    tie: [-1,1].map(side => `<g transform="translate(${side*60} 0) rotate(${side*14}) scale(.72)">
      <g class="ls-crown">${crown}</g></g>`).join(''),
    fire: `<g class="ls-flame"><path fill="#fa4429" d="M-18 83C-95 61 -80 -7 -53 -34Q-56 -6 -37 3C-53 -38 -3 -59 -16 -97Q43 -75 35 -17Q54 -28 53 -51C91 13 74 75 13 84Z"/>
      <path fill="#ffae25" stroke="none" d="M-8 80Q-63 63 -38 13L-23 32Q-31 2 9 -36Q7 -6 33 14Q46 21 47 3Q64 73 4 80Z"/>
      <path fill="#fff6a1" stroke="none" d="M0 81Q-32 73 -15 41L-8 53L8 16Q40 73 0 81Z"/></g>`,
    comeback: `<g transform="rotate(32)"><g class="ls-rocket">
      <path class="ls-exhaust" d="M-20 41L0 94L20 41Z" fill="#ffab31"/>
      <path fill="#f45346" d="M-23 0Q-61 12 -52 63L-19 41H19L52 63Q61 12 23 0Z"/>
      <path fill="#f3fbff" d="M0 -91Q51 -52 26 41H-26Q-51 -52 0 -91Z"/>
      <path fill="#f45346" d="M0 -91Q-20 -77 -27 -50H27Q20 -77 0 -91Z"/>
      <circle cy="-9" r="18" fill="#5bdeea"/><path stroke="#fff" d="M-8 -10L0 -17"/></g></g>`,
    champion: `<g class="ls-cup"><path fill="none" stroke="#ffb629" stroke-width="14" d="M-52 -56H-92Q-92 5 -33 7M52 -56H92Q92 5 33 7"/>
      <path fill="url(#lsGold)" d="M-61 -77H61Q58 13 12 23V49L44 62H-44L-12 49V23Q-58 13 -61 -77Z"/>
      <path fill="#fff4ba" stroke="#bd6415" d="M0 -60L8 -42L28 -40L13 -26L18 -6L0 -16L-18 -6L-13 -26L-28 -40L-8 -42Z"/>
      <rect x="-53" y="59" width="106" height="23" rx="6" fill="#483360"/><path stroke="#ffda71" d="M-22 70H22"/></g>`
  };
  dialog.addEventListener('cancel', e => e.preventDefault());
  dialog.innerHTML = `<div class="ls-stage">
    <div class="ls-particles" aria-hidden="true"></div>
    <div class="ls-round"></div>
    <svg viewBox="-150 -118 300 225" class="ls-art" aria-hidden="true">
      <defs><linearGradient id="lsGold" x2=".32" y2="1">
        <stop stop-color="#fff6bd"/><stop offset=".45" stop-color="#ffce47"/><stop offset="1" stop-color="#e57b15"/>
      </linearGradient></defs>
      <g class="ls-icon" stroke="#261529" stroke-width="5" stroke-linejoin="round" stroke-linecap="round"></g>
    </svg>
    <h2 class="ls-title" id="lsTitle"></h2>
    <div class="ls-names" id="lsNames"></div>
    <div class="ls-detail" id="lsDetail"></div>
    <div class="ls-timer"><div></div></div>
  </div>`;
  function celebrate(result, round) {
    const { special, startedAt, elapsed, duration } = result;
    if (dialog.open && dialog.dataset.start === String(startedAt)) return;
    const { kind, names, detail } = special;
    const find = sel => dialog.querySelector(sel);
    dialog.getAnimations?.({subtree:true}).forEach(a => a.cancel());
    dialog.dataset.start = String(startedAt);
    dialog.dataset.kind = kind;
    find('.ls-round').textContent = `Lock It In  /  Round ${round}`;
    find('.ls-title').textContent = kind === 'champion' && names.length > 1 ? 'Joint champions!' : titles[kind];
    find('.ls-names').textContent = names.join(' · ');
    find('.ls-names').classList.toggle('many', names.length > 3);
    find('.ls-detail').textContent = detail;
    find('.ls-icon').innerHTML = art[kind];
    const particles = find('.ls-particles');
    particles.replaceChildren();
    if (!dialog.open) dialog.showModal();
    dialog.scrollTop = 0;
    if (elapsed < 200 && !document.hidden) {
      notes[kind].forEach((hz,i) => playTone(hz,.45,kind === 'blank' ? 'sawtooth' : 'triangle',.1+i*.14));
    }
    if (!motion()) return;
    const animate = (node, frames, ms, delay=0, easing='ease-out', iterations=1) => {
      node.animate(frames,{duration:ms, delay, easing, iterations, fill:'both'}).currentTime = elapsed;
    };
    animate(find('.ls-timer div'),{transform:['scaleX(1)','scaleX(0)']},duration,0,'linear');
    animate(find('.ls-title'),{scale:[.6,1.08,1],opacity:[0,1,1]},480);
    animate(find('.ls-names'),{transform:['translateY(12px)','translateY(0)'],opacity:[0,1]},320,180);
    if (kind === 'leader' || kind === 'champion') {
      animate(find('.ls-icon'),{transform:['translateY(-145px) scale(.5)','translateY(7px) scale(1.09)','translateY(0) scale(1)'],opacity:[0,1,1]},820);
    } else if (kind === 'comeback') {
      animate(find('.ls-rocket'),{transform:['translateY(200px)','translateY(-15px)','translateY(4px)','translateY(-10px)']},1800);
      animate(find('.ls-exhaust'),{transform:['scaleY(.75)','scaleY(1.12)','scaleY(.75)']},220,0,'linear',14);
    } else if (kind === 'tie') {
      dialog.querySelectorAll('.ls-crown').forEach((node,i) => {
        const d = i ? 1 : -1;
        animate(node,{transform:[160,-12,16,0].map(x => `translateX(${x*d}px)`)},900,0,'ease-in-out');
      });
    } else if (kind === 'fire') {
      animate(find('.ls-flame'),{transform:['scale(1)','scale(.94,1.1) skewX(4deg)','scale(1)']},480,0,'ease-in-out',6);
      animate(find('.ls-names'),{textShadow:['0 0 5px #ff5b24','0 -7px 22px #ff8424','0 0 5px #ff5b24']},720,0,'linear',4);
    } else {
      dialog.querySelectorAll('.ls-letter').forEach((node,i) => {
        if (kind === 'blank') animate(node,{transform:['translateY(0)',`translateY(125px) rotate(${55*i-35}deg)`],opacity:[1,0]},550,500+i*90,'ease-in');
        else animate(node,{transform:['scale(.1)','scale(1.14)','scale(1)']},550,i*110);
      });
      if (kind === 'blank') animate(find('.ls-button'),{transform:['translateY(0)','translateY(14px)','translateY(0)']},410,440);
    }
    if (kind !== 'blank') scatter(particles,kind,animate);
  }

  function scatter(container, kind, animate) {
    const colors = ['#ffda71','#ff5f79','#68ffe6','#fff5dc'];
    const fireworks = kind === 'champion';
    const sparks = kind === 'fire' || kind === 'comeback';
    for (let i=0; i<(fireworks ? 96 : 34); i++) {
      const bit = document.createElement('i');
      container.append(bit);
      if (fireworks) {
        const group = Math.floor(i/16);
        bit.className = 'burst';
        bit.style.background = colors[group%4];
        bit.style.left = [23,73,48,17,82,57][group]+'%';
        bit.style.top = [32,28,15,62,58,24][group]+'%';
        const rotation = `rotate(${i%16*22.5}deg)`;
        animate(bit,{transform:[rotation+' translateY(-4px)',rotation+' translateY(-26vmin)'],opacity:[0,1,0]},1120,group*490);
      } else {
        bit.style.left = (i*37%100)+'%';
        bit.textContent = kind === 'flawless' ? String.fromCharCode(65+i%26) : sparks ? '•' : '✦';
        animate(bit,{transform:[`translateY(${sparks?105:0}vh)`,`translateY(${sparks?0:110}vh) rotate(295deg)`],opacity:[0,.8,0]},1850+i%6*150,i*42-380,'linear');
      }
    }
  }

  let frame = 0;
  let boardKey = '';
  function close() {
    if (dialog.open) dialog.close();
    cancelAnimationFrame(frame);
    boardKey = '';
  }

  function show(state, myToken) {
    const result = state.lockResults;
    if (!result) {
      close();
      return;
    }
    if (state.phase === 'REVEAL') {
      celebrate(result, state.currentRound);
      return;
    }
    if (dialog.open) dialog.close();
    const final = state.phase === 'GAMEOVER';
    byId(final ? 'gameOverView' : 'boardView').classList.remove('hidden');
    const key = [state.roomCode, result.startedAt, myToken].join('/');
    if (boardKey === key) return;
    boardKey = key;
    cancelAnimationFrame(frame);
    const list = byId(final ? 'finalScoreList' : 'scoreList');
    const podium = byId(final ? 'podiumRow' : 'boardPodiumRow');
    const streaks = byId(final ? 'finalStreaks' : 'boardStreaks');
    streaks.textContent = state.streakCallout || '';
    streaks.hidden = !streaks.textContent;
    const { rows, elapsed, duration } = result;
    const leaders = rows.filter(p => p.rank === 1);
    if (final) {
      byId('winnerName').textContent = leaders.map(p => p.name).join(' · ');
      byId('winnerScore').textContent = leaders.length > 1
        ? `Joint winners · ${rows[0].score} pts each` : `${rows[0].score} pts`;
    } else {
      byId('nextRoundBtn').textContent = 'Next Round';
      byId('boardLetterPickWrap').classList.remove('hidden');
      syncHostLetterSelect(state.allowedLetters);
    }

    const grid = document.createElement('div');
    grid.className = 'li-list';
    list.replaceChildren(grid);
    const items = rows.map(p => {
      const row = document.createElement('div');
      row.className = 'li-row' + (p.id === myToken ? ' mine' : '');
      row.innerHTML = `<span class="li-rank"></span><span class="li-player"><span></span><small class="li-flags"></small></span>
        <span class="li-points"><span></span> pts<small class="li-up">+${p.earned}</small></span>
        <span class="li-change"></span>`;
      row.querySelector('.li-player span').textContent = p.name;
      const rank = row.querySelector('.li-rank');
      rank.textContent = state.currentRound === 1 ? '–' : '#'+p.oldRank;
      const labels = row.querySelector('.li-flags');
      if (p.id === myToken) labels.append('You ');
      const flags = document.createElement('span');
      flags.textContent = [p.rocket ? '🚀' : '',p.streak >= 2 ? '🔥'+p.streak : ''].filter(Boolean).join(' · ');
      labels.append(flags);
      const points = row.querySelector('.li-points span');
      points.textContent = p.before;
      const delta = row.querySelector('.li-change');
      delta.textContent = p.change ? (p.change > 0 ? '▲ ' : '▼ ') + Math.abs(p.change) : '—';
      if (p.change) delta.classList.add(p.change > 0 ? 'li-up' : 'li-down');
      return {p,row,points,rank,delta,flags,gain:row.querySelector('.li-points small')};
    });
    const oldOrder = [...items].sort((a,b) => a.p.oldIndex - b.p.oldIndex);
    grid.append(...oldOrder.map(item => item.row));
    const offset = Math.max(0, elapsed - duration);
    const moving = motion() && offset < 3000 && !document.hidden;
    // Measure both layouts so long names and wrapped labels travel with their rows.
    if (moving) items.forEach(item => { item.top = item.row.offsetTop; });
    grid.append(...items.map(item => item.row));
    if (moving) items.forEach(item => { item.distance = item.top - item.row.offsetTop; });

    function medals(top, old) {
      podium.style.gridTemplateColumns = `repeat(${top.length},minmax(0,1fr))`;
      podium.replaceChildren(...top.map(({p}) => {
        const card = document.createElement('div');
        card.className = 'rules-box li-podium';
        const place = old ? p.oldRank : p.rank;
        const icon = place === 1 ? '👑' : place === 2 ? '🥈' : '🥉';
        card.innerHTML = `<b>${icon}</b><strong></strong><div class="hint">${old ? p.before : p.score} pts</div>`;
        card.querySelector('strong').textContent = p.name;
        if (!old && moving && place === 1 && (p.oldRank !== 1 || state.currentRound === 1 || result.special?.kind === 'leader')) {
          card.animate({boxShadow:['0 0 0 transparent','0 0 20px #ffc64299','0 0 0 transparent']},630);
          card.querySelector('b').animate({transform:['translateY(-28px) rotate(-12deg)','translateY(3px)','translateY(0)']},510);
        }
        return card;
      }));
    }

    const start = performance.now() - offset;
    let settled = false;
    let tick = -1;
    const earned = rows.some(p => p.earned);
    if (moving) {
      medals(oldOrder.slice(0,3),true);
      if (state.currentRound === 1) podium.querySelectorAll('b').forEach(icon => { icon.textContent = '•'; });
    }

    function draw() {
      const t = moving ? performance.now() - start : 3000;
      const count = Math.min(1, Math.max(0,(t-380)/940));
      const slide = Math.min(1, Math.max(0,(t-1400)/930));
      const ease = slide*slide*(3-2*slide);
      if (moving && earned && count > 0 && count < 1 && Math.floor(count*7) > tick) {
        tick = Math.floor(count*7);
        playTone(480+tick*56,.05);
      }
      for (const {row,p,points,rank,delta,flags,gain,distance} of items) {
        points.textContent = p.before + Math.round(p.earned * count);
        gain.style.visibility = t >= 380 && p.earned ? '' : 'hidden';
        delta.style.visibility = flags.style.visibility = slide === 1 ? '' : 'hidden';
        row.style.transform = slide === 1 ? '' : `translateY(${distance*(1-ease)}px)`;
        row.style.zIndex = slide < 1 && distance > 0 ? '1' : '';
        if (slide === 1) {
          rank.textContent = '#'+p.rank;
          row.classList.toggle('leading',p.rank === 1);
        }
      }
      if (!settled && slide === 1) {
        settled = true;
        medals(items.slice(0,3),false);
        if (moving) playTone(784,.32,'triangle');
      }
      streaks.style.visibility = settled ? '' : 'hidden';
      if (!settled) frame = requestAnimationFrame(draw);
    }
    draw();
  }
  return { show, close };
})();
