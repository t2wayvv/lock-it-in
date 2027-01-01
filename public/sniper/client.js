function mountSniper(root, socket) {
  let lastKey='';
  let countdownTimer=null;
  const esc=s=>String(s??'').replace(/[&<>"']/g,c=>({'&':'&amp;','<':'&lt;','>':'&gt;','"':'&quot;',"'":'&#39;'}[c]));
  function send(type, extra={}) { socket.emit('sniperAction',{type,...extra}); }
  function board(b) {
    const key=`${b.phase}:${b.step}:${b.currentVictim}`;
    const fresh=key!==lastKey;
    if (fresh) delete root.dataset.move;
    delete root.dataset.notice;
    if (fresh) { root.dataset.key=key; lastKey=key; }
    const own=b.players.find(p=>p.id===b.myId), alive=b.alive.filter(p=>p.id!==b.myId);
    const targets=alive.map(p=>`<button data-id="${esc(p.id)}">${esc(p.name)} · ${p.lives}❤️</button>`).join('');
    const beat=b.beats.at(-1);
    const beatKind=beat?.kind||'idle';
    let controls='';
    if (b.phase==='lobby') {
      const ready=b.players.length>=4;
      controls=`<p class="hint">${b.players.length} / 10 players${ready?'':' · At least four needed'}</p>
        ${b.myId===b.host?`<button data-do="start" ${ready?'':'disabled'}>Start Sniper</button>`:'<p>Waiting for the host to start…</p>'}`;
    }
    if (b.phase==='lockin' || b.phase==='final2') {
      if (!own || own.eliminated) controls='<p>Watching the remaining players.</p>';
      else if (b.locked) controls='<p>Move locked. Waiting for the other players…</p>';
      else {
        const moves = b.final2
          ? [['FIRE','Fire'],['DIRECT_SHIELD','Direct Shield'],['BAIT','Bait']]
          : [['FIRE','Fire'],['DIRECT_SHIELD','Direct Shield'],['SHIELD_ALL','Shield All · '+own.shields]];
        controls=`<h3>${b.final2?'Final two':'Choose your move'}</h3>
          <div class="sniper-actions">${moves.map(([type,label])=>
            `<button data-move="${type}" aria-pressed="${root.dataset.move===type}" ${type==='SHIELD_ALL'&&!own.shields?'disabled':''}>${label}</button>`
          ).join('')}</div>
          ${b.final2?'<p class="hint">Fire beats Bait. Bait beats Direct Shield. Direct Shield beats Fire.</p>':
            `<div class="sniper-targets" ${root.dataset.move?'':'hidden'}>${targets}</div>
            <p id="sniperHint" class="hint" role="status">${root.dataset.move?'Choose a target.':'Fire and Direct Shield need a target.'}</p>`}`;
      }
    }
    if (b.phase==='last_breath') controls=b.currentVictim===b.myId?`<div class="sniper-countdown" data-deadline="${b.deadline}"><span class="sniper-count-number">${Math.max(0,Math.ceil((b.deadline-Date.now())/1000))}</span><strong>LAST BREATH</strong></div><p>Who shot you?</p><div class="sniper-targets">${targets}</div>`:'<p class="sniper-wait">Last Breath: waiting for the victim’s call…</p>';
    if (b.phase==='reveal') controls=b.myId===b.host?'<button data-do="continue">Continue reveal</button>':'';
    if (b.phase==='intermission') controls='<p>Next round loading…</p>';
    if (b.phase==='over') {
      const winner=b.players.find(p=>p.id===b.winner);
      controls=`<h1>${winner?esc(winner.name)+' wins!':'No winner'}</h1>`;
    }
    if (b.phase==='over' && b.myId===b.host) controls+='<button data-do="lobby">Return to lobby</button>';
    root.innerHTML=`<section class="card">
      <h2 class="sniper-heading">Sniper ${b.round?`<span>Round ${b.round}</span>`:''}</h2>
      <div class="sniper-status">${b.players.map(p=>
        `<span class="pill sniper-player ${p.eliminated?'is-out':''} ${p.id===b.myId?'is-you':''}">
          ${esc(p.name)} <b>${p.eliminated?'Out':p.lives+' ❤️'}</b>${p.id===b.myId?' · You':''}
        </span>`
      ).join('')}</div>
      ${beat?.text?`<div class="sniper-story ${fresh?'sniper-enter':''} kind-${esc(beatKind)}" role="status" aria-live="polite">
        <span>${esc(beat.text)}</span>
      </div>`:''}
      ${controls}
      ${own && !own.eliminated && b.phase!=='lobby' && b.phase!=='over'?`<p class="hint">Shield All uses left · ${own.shields}</p>`:''}
    </section>`;
    root.querySelector('[data-do="lobby"]')?.addEventListener('click',()=>send('lobby'));
    root.querySelector('[data-do="start"]')?.addEventListener('click',()=>send('start'));
    root.querySelector('[data-do="continue"]')?.addEventListener('click',()=>send('continue'));
    root.querySelectorAll('[data-move]').forEach(button=>button.onclick=()=>{
      const type=button.dataset.move;
      if (type==='SHIELD_ALL') return send('lock',{action:{type}});
      if (b.final2 || type==='BAIT') return send('lock',{action:{type}});
      root.querySelectorAll('[data-move]').forEach(x=>x.setAttribute('aria-pressed',String(x===button)));
      root.querySelector('.sniper-targets').hidden=false;
      root.dataset.move=type;
      root.querySelector('#sniperHint').textContent=type==='FIRE'?'Choose who to fire at.':'Choose whose shot to block.';
    });
    root.querySelectorAll('.sniper-targets button').forEach(button=>button.onclick=()=>{
      if (b.phase==='last_breath') return send('guess',{target:button.dataset.id});
      if (!root.dataset.move) return;
      send('lock',{action:{type:root.dataset.move,target:button.dataset.id}});
    });
    clearInterval(countdownTimer);
    const countdown=root.querySelector('.sniper-count-number');
    if(countdown) countdownTimer=setInterval(()=>{
      const left=Math.max(0,Math.ceil((Number(b.deadline)-Date.now())/1000));
      countdown.textContent=String(left);
      countdown.parentElement.classList.toggle('is-urgent',left<=2);
    },120);
  }
  function notice(message) { root.dataset.notice=message; }
  return {board,notice,close(){clearInterval(countdownTimer);root.innerHTML='';lastKey='';delete root.dataset.notice;}};
}
