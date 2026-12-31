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
    if (key!==lastKey) { root.dataset.key=key; lastKey=key; }
    const own=b.players.find(p=>p.id===b.myId), alive=b.alive.filter(p=>p.id!==b.myId);
    const targets=alive.map(p=>`<button data-id="${esc(p.id)}">${esc(p.name)} · ${p.lives}❤️</button>`).join('');
    const beat=b.beats.at(-1);
    const beatKind=beat?.kind||'idle';
    let controls='';
    if (b.phase==='lobby') controls=`<p>${b.players.length}/10 players · needs 4</p>${b.myId===b.host?'<button data-do="start">Start SNIPER</button>':''}`;
    if (b.phase==='lockin' || b.phase==='final2') {
      controls=!own || own.eliminated?'<p>Watching the remaining players.</p>':b.locked?'<p>Locked in. Keep your move secret.</p>':`<p>Round ${b.round} · ${b.final2?'FINAL 2 SUDDEN DEATH':'Choose privately'}</p><div class="sniper-actions"><button data-move="FIRE">FIRE</button><button data-move="DIRECT_SHIELD">DIRECT SHIELD</button>${!b.final2?`<button data-move="SHIELD_ALL" ${!own?.shields?'disabled':''}>SHIELD ALL · ${own?.shields||0}</button>`:'<button data-move="BAIT">BAIT</button>'}</div>${b.final2?'':`<div class="sniper-targets">${targets}</div><p id="sniperHint">Choose a move, then a target if needed.</p>`}`;
    }
    if (b.phase==='last_breath') controls=b.currentVictim===b.myId?`<div class="sniper-countdown" data-deadline="${b.deadline}"><span class="sniper-count-number">${Math.max(0,Math.ceil((b.deadline-Date.now())/1000))}</span><strong>LAST BREATH</strong></div><p>Who shot you?</p><div class="sniper-targets">${targets}</div>`:'<p class="sniper-wait">Last Breath: waiting for the victim’s call…</p>';
    if (b.phase==='reveal') controls=b.myId===b.host?'<button data-do="continue">Continue reveal</button>':'';
    if (b.phase==='intermission') controls='<p>Next round loading…</p>';
    if (b.phase==='over') controls=`<h1>${esc(b.players.find(p=>p.id===b.winner)?.name||'No winner')} WINS!</h1>`;
    if (b.phase==='over' && b.myId===b.host) controls+='<button data-do="lobby">Return to lobby</button>';
    root.innerHTML=`<section class="card"><h2 class="sniper-heading">SNIPER <span>ROUND ${b.round||'—'}</span></h2><div class="sniper-status">${b.players.map(p=>`<span class="pill sniper-player ${p.eliminated?'is-out':''} ${p.id===b.myId?'is-you':''}">${esc(p.name)} <b>${p.eliminated?'OUT':p.lives+'❤️'}</b>${p.id===b.myId?' · YOU':''}</span>`).join('')}</div>${beat?.text?`<div class="sniper-story ${fresh?'sniper-enter':''} kind-${esc(beatKind)}" role="status" aria-live="polite"><span class="sniper-kicker">${esc(beatKind.replaceAll('_',' ').toUpperCase())}</span><span>${esc(beat.text)}</span></div>`:''}${controls}<p class="hint">Your status: ${own?.lives??0} lives · ${own?.shields??0} Shield All</p></section>`;
    root.querySelector('[data-do="lobby"]')?.addEventListener('click',()=>send('lobby'));
    root.querySelector('[data-do="start"]')?.addEventListener('click',()=>send('start'));
    root.querySelector('[data-do="continue"]')?.addEventListener('click',()=>send('continue'));
    root.querySelectorAll('[data-move]').forEach(button=>button.onclick=()=>{
      const type=button.dataset.move;
      if (type==='SHIELD_ALL') return send('lock',{action:{type}});
      if (b.final2 || type==='BAIT') return send('lock',{action:{type}});
      root.querySelectorAll('[data-move]').forEach(x=>x.classList.toggle('selected',x===button));
      root.dataset.move=type;
      root.querySelector('#sniperHint').textContent='Now select a living target.';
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
