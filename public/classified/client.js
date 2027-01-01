function mountClassified(container,socket) {
  const preview=!socket;
  const root=container.attachShadow({mode:'open'});
  root.innerHTML=`<link rel="stylesheet" href="${preview?'style.css':'/classified/style.css'}">
  <header>
    <strong>CLASSIFIED</strong>
    <button id="rules">How to play</button>
    <button id="sound" aria-label="Mute sounds">Sound on</button>
  </header>
  <div id="status" role="status" hidden></div>
  <main>
    <section id="game" hidden></section>
    <section id="demo" hidden></section>
    <button id="again" class="wide" hidden>← All animations</button>
  </main>
  <dialog id="guide" aria-labelledby="guideTitle">
    <div class="line"><small>Field manual</small><button id="skip">Skip</button></div>
    <h2 id="guideTitle">How to play</h2>
    <div id="lesson"></div>
    <div class="line"><button id="pause">Pause</button><button id="continue" class="primary">Next →</button></div>
  </dialog>
`;
  const { screen, esc } = ClassifiedScenes;
  const $ = id => root.getElementById(id);
  const game = $('game');
  let state;
  let clockEnd = 0, reminderAt = 0, audio, noticeTimer;
  let muted = localStorage.getItem('classifiedMute') === '1';

  function notice(message) {
    $('status').classList.toggle('blocked',message.startsWith('Redacted!'));
    $('status').textContent = message;
    $('status').hidden = !message;
    clearTimeout(noticeTimer);
    if (message) noticeTimer = setTimeout(() => notice(''),4500);
  }
  function unlock() {
    if (muted || !(window.AudioContext || window.webkitAudioContext)) return;
    audio ||= new (window.AudioContext || window.webkitAudioContext)();
    if (audio.state === 'suspended') audio.resume().catch(()=>{});
  }
  root.addEventListener('pointerdown',unlock);
  root.addEventListener('keydown',unlock);
  function tone(hz, endHz=hz, length=.12, delay=0, type='sine') {
    if (muted || !audio || audio.state !== 'running' || document.hidden) return;
    const at = audio.currentTime+delay;
    const osc = audio.createOscillator(), gain = audio.createGain();
    osc.type=type;
    osc.frequency.setValueAtTime(hz,at);
    osc.frequency.exponentialRampToValueAtTime(endHz,at+length);
    gain.gain.setValueAtTime(.055,at);
    gain.gain.exponentialRampToValueAtTime(.0001,at+length);
    osc.connect(gain).connect(audio.destination);
    osc.start(at); osc.stop(at+length);
  }
  function updateSound() {
    $('sound').textContent = muted ? 'Sound off':'Sound on';
    $('sound').setAttribute('aria-label', muted?'Turn on sound':'Mute sound');
  }
  updateSound();
  $('sound').onclick = () => {
    muted=!muted;
    localStorage.setItem('classifiedMute',muted?'1':'0');
    updateSound();
    if (!muted) { unlock(); tone(650); }
  };
  function cue(s) {
    switch (s.phase) {
      case 'intro': tone(280,1200,.75);tone(120,50,.2,2.1,'triangle');break;
      case 'suggest': case 'vote': tone(400,630,.35);break;
      case 'play': tone(880,880,.3);break;
      case 'result':
        if (s.result.reason==='correct') {tone(260,960,.4);tone(1200,1550,.45,.45);}
        else tone(185,60,.75,0,'sawtooth');
        break;
      case 'score': tone(240,800,.85);break;
      case 'over': tone(460,1400,.65);tone(930,1800,.5,.5);break;
    }
  }

  function file(s, fresh=false) {
    const clue = s.clues[0];
    const declassified = fresh && active() && !informant() && !!s.category;
    return `<div class="file ${declassified?'declassify':''}">
      <small>File ${s.file} / ${s.category ? esc(s.category) : 'Category sealed'}</small>
      ${declassified?'<div class="clearance" role="status">Declassified</div>':''}
      <div class="clue ${clue ? fresh?'new':'' : 'sealed'}">
        <span>${clue?esc(clue):'Waiting for your clue'}</span>
      </div>
      <small>${s.clueLimit===1?'One word':'Up to two words'} · ${s.value} points</small>
    </div>`;
  }

  const lessons = [
    ['Two teams, two secrets','Each team gets five different categories. The Informant and opponents see the answer and category. The Informant rotates.','Blue investigates · Red redacts'],
    ['Sabotage in silence','Opponents see the answer too. Suggest up to two forbidden words before the timer ends. Vote anonymously if there are too many.','Kite · Ban sky and string'],
    ['One clue per case','The Informant sends one clue for the whole case. Round 1 allows one word. Rounds 2–5 allow up to two.','100 points · Diamond'],
    ['Three guesses, no time limit','Guess up to three times. The category appears with the clue. From round 2, the captain can add a forbidden word.','Round 2 · Two-word maximum'],
    ['Switch sides','Both teams play five cases. The host chooses how many words to ban. The final round is worth double. Highest total wins.','100 points · Final round ×2']
  ];
  let page=0, lessonTimer, paused=false;
  function lesson() {
    clearTimeout(lessonTimer);
    const [title,copy,example]=lessons[page];
    $('lesson').innerHTML=`<strong>${title}</strong><p>${copy}</p><div class="file"><small>Training / ${page+1} of 5</small><h3>${example}</h3></div>`;
    $('pause').textContent=paused?'Resume':'Pause';
    $('continue').textContent=page===lessons.length-1?'Got it':'Next →';
    if (!paused) lessonTimer=setTimeout(nextLesson,6200);
  }
  function nextLesson() {
    if (++page===lessons.length) $('guide').close();
    else lesson();
  }
  $('rules').onclick=()=>{page=0;paused=false;$('guide').showModal();lesson();};
  $('skip').onclick=()=>$('guide').close();
  $('continue').onclick=nextLesson;
  $('pause').onclick=()=>{paused=!paused;lesson();};
  $('guide').onclose=()=>{clearTimeout(lessonTimer);localStorage.setItem('classifiedInformantGuide','1');};

  const getPlayer = id => state.players.find(p=>p.id===id);
  const user = () => getPlayer(state.me);
  const captain = () => state.me===state.lead;
  const active = () => user().team===state.active;
  const host = () => state.me===state.host;
  let previewAction;
  const send = (type,value,extra={}) => {
    if (preview) return previewAction(type,value);
    if (!socket.connected) return notice('Reconnecting…');
    socket.emit('classifiedAction',{type,value,step:state.step,...extra});
  };
  const configFields=[
    ['deck','Answers',[['all','All 500'],['challenge','Challenge · 100']]],
    ['bans','Forbidden words',[[0,'2 → 3 → 4'],[2,'Always 2'],[3,'Always 3'],[4,'Always 4']]],
    ['suggestions','Suggestion time',[15,20,30,45,60].map(n=>[n,n+' seconds'])],
    ['voting','Voting time',[10,15,20,30].map(n=>[n,n+' seconds'])]
  ];
  function optionsPanel() {
    return `<div class="config">${configFields.map(([key,title,choices])=>
      `<label>${title}<select data-setting="${key}" ${host()?'':'disabled'}>${choices.map(([value,label])=>
        `<option value="${value}" ${state.settings[key]===value?'selected':''}>${label}</option>`).join('')}</select></label>`
    ).join('')}</div>
    <p class="muted">${state.settings.deck==='challenge'?'Challenge uses a smaller set of less obvious answers. ':''}Both timers end early when everyone submits. Guessing is untimed.</p>`;
  }
  function lobby() {
    const canStart = [0,1].every(t=>state.players.filter(p=>p.team===t && p.online).length>=2);
    const drafts = [0,1].map(t=>root.activeElement?.id==='name'+t ? root.activeElement.value:null);
    game.innerHTML=`<p class="muted">Pick a team. Keep your screen private. The opposing team chooses the forbidden words.</p>
      <div class="teams">${state.names.map((name,t)=>{
        const agents=state.players.filter(p=>p.team===t&&p.online);
        return `<section class="team" data-team="${t}">
          <h3>${esc(name)}</h3>
          ${host()?`<form id="rename${t}"><input aria-label="Team ${t+1} name" id="name${t}" maxlength="18" value="${esc(drafts[t]??name)}" required><button class="compact">Rename</button></form>`:''}
          <ul>${agents.map(p=>`<li>${esc(p.name)} <em>${p.id===state.me?'You':''} ${state.host===p.id?'Host':''}</em></li>`).join('') || '<li>Waiting…</li>'}</ul>
          <button id="team${t}" ${user().team===t?'disabled':''}>${user().team===t?'Your team':'Join team'}</button>
        </section>`;
      }).join('')}</div>
      ${host()?`<div class="stack"><button id="shuffle">Randomise teams</button>
        <button id="start" class="primary" ${canStart?'':'disabled'}>Start mission →</button></div>
        <p class="muted">${canStart?'Five rounds · Untimed cases · Double points in round five':'You need at least two players on each team.'}</p>`
        :'<p class="muted">Waiting for the host to start…</p>'}
      <details class="mission-settings" ${$('missionSettings')?.open?'open':''} id="missionSettings">
        <summary>Game settings</summary>${optionsPanel()}
      </details>`;
    game.querySelectorAll('[data-setting]').forEach(select=>select.onchange=()=>{
      const key=select.dataset.setting;
      send('setting',key==='deck'?select.value:Number(select.value),{key});
    });
    for(const t of [0,1]) {
      $('team'+t).onclick=()=>send('team',t);
      if (host()) {
        $('rename'+t).onsubmit=e=>{e.preventDefault();send('name',$('name'+t).value,{team:t});};
        if (drafts[t]!==null) $('name'+t).focus();
      }
    }
    if (host()) {
      $('shuffle').onclick=()=>send('shuffle');
      $('start').onclick=()=>send('start');
    }
  }

  const scores = s => `<div class="scores">${s.names.map((n,t)=>`<div data-team="${t}"><strong>${esc(n)}</strong><b>${s.scores[t]}</b></div>`).join('')}</div>`;
  const informant = () => state.me===state.informant;
  const secret = s => `<div class="secret"><small>Answer · Eyes only</small><strong>${esc(s.answer)}</strong></div>`;
  const bans = s => `<section class="redactions"><small>Redacted words</small><div>${s.banned.map(word=>`<b>${esc(word)}</b>`).join('') || 'No words submitted'}</div></section>`;
  const round = s => `Round ${Math.floor(s.turn/2)+1} / 5${s.multiplier===2?' · ×2':''}`;
  function briefing(s,previous) {
    const total=s.players.filter(p=>p.online && p.team===1-s.active).length;
    const count=s.ready+' of '+total+' locked in';
    if (previous?.step===s.step && previous.submitted===s.submitted && previous.lead===s.lead) {
      if ($('progress')) $('progress').textContent=count;
      return;
    }
    const suggest=s.phase==='suggest';
    let body;
    if (active()) {
      body=informant() ? secret(s)+`<h2>You’re the Informant</h2>
        <p>Plan a clue of ${s.clueLimit===1?'one word':'up to two words'} in silence. Wait for the other team to ban up to ${s.limit} words before you send it.</p>`
        : `<div class="envelope"><small>Case ${s.file} / Category sealed</small>
        <h2>${esc(getPlayer(s.informant)?.name)} is your Informant</h2>
        <p>${captain()?'You’re the captain. You have three guesses once the clue arrives.':'Send private ideas to your captain once the clue arrives.'}</p>
        <div class="stamp">Stand by</div></div>`;
      body+=`<p class="muted">${esc(s.names[1-s.active])} ${suggest?'is suggesting forbidden words':'is voting in secret'}…</p>`;
    } else {
      body=secret(s)+`<h2>${suggest?'Redaction room':'Silent vote'}</h2>`;
      if (s.submitted) body+='<div class="stamp slam">Locked in</div><p>Keep the answer secret while your team finishes.</p>';
      else if (suggest) body+=`<p>Suggest up to two words to ban. Your team can block ${s.limit} this round. The answer itself is already forbidden.</p>
        <form class="stack" id="ideas">
          <input id="idea1" autocomplete="off" maxlength="24" placeholder="First word" aria-label="First word">
          <input id="idea2" autocomplete="off" maxlength="24" placeholder="Second word" aria-label="Second word">
          <button class="primary">Lock suggestions</button>
        </form><p class="muted">One word per box. Leave both blank to pass.</p>`;
      else body+=`<p>Pick up to ${s.limit} words to block. The most votes win. Ties are settled at random.</p>
        <div id="options">${s.options.map((word,i)=>`<button data-index="${i}" aria-pressed="false">${esc(word)}</button>`).join('')}</div>
        <button id="vote" class="primary wide">Pass vote</button>`;
      body+=`<p id="progress" class="muted" role="status">${count}</p>`;
    }
    game.innerHTML=`<section class="mission" data-team="${s.active}">
      <div class="line"><span class="chip">${round(s)} · ${esc(s.names[s.active])}</span><b class="timer"></b></div>
      <p class="muted">${s.category ? esc(s.category) : 'Category sealed'} · ${s.banLimit} redactions${s.banLimit>s.limit?' · +1 final ban available':''}</p>${body}${scores(s)}</section>`;
    if ($('ideas')) $('ideas').onsubmit=e=>{
      e.preventDefault();
      send('suggest',[$('idea1').value.trim(),$('idea2').value.trim()].filter(Boolean));
    };
    if ($('vote')) {
      const chosen=new Set();
      game.querySelectorAll('[data-index]').forEach(b=>b.onclick=()=>{
        const i=Number(b.dataset.index);
        if (chosen.has(i)) chosen.delete(i);
        else if (chosen.size<s.limit) chosen.add(i);
        else return notice('Deselect a word before choosing another.');
        b.classList.toggle('chosen',chosen.has(i));
        b.setAttribute('aria-pressed',String(chosen.has(i)));
        $('vote').textContent=chosen.size?'Lock vote · '+chosen.size+' / '+s.limit:'Pass vote';
      });
      $('vote').onclick=()=>send('vote',[...chosen]);
    }
  }

  function play(s,previous) {
    const guessing=active() && !informant();
    const writing=informant() && !s.clues.length;
    const start=previous?.step!==s.step || previous.lead!==s.lead ||
      previous.extraBanUsed!==s.extraBanUsed || previous.canSkip!==s.canSkip || previous.players.find(p=>p.id===s.informant)?.online!==getPlayer(s.informant)?.online;
    const fresh=previous?.phase==='play' && previous.clues.length<s.clues.length;
    if (start || fresh) {
      const role=informant()?'Informant':captain()?'Captain':guessing?'Agent':'Observe';
      const max=s.clueLimit;
      const waiting=!s.clues.length && !informant();
      const input=writing || (guessing && !!s.clues.length);
      const placeholder=writing?'Your clue':captain()?'Your answer':'Private suggestion';
      const lead=getPlayer(s.lead);
      const writer=getPlayer(s.informant);
      game.innerHTML=`<div data-team="${s.active}">
        <div id="playClock">
          <div class="line"><span class="chip">${esc(s.names[s.active])} · ${role}</span><small>${round(s)}</small></div>
          ${active()?'<div id="nudge" role="status" hidden></div>':''}
        </div>
        ${guessing?(s.extraBanUsed?bans(s):''):secret(s)+bans(s)}
        ${!writer?.online || !lead?'<p class="bad">Waiting for the '+(!writer?.online?'Informant':'guessing team')+' to reconnect.</p>':''}
        ${writing?`<h3>Your clue · ${max===1?'one word':'up to two words'}</h3>
          <p class="muted">Your team sees the category with your clue. Avoid the answer, its aliases and redacted words. Hyphens separate words.</p>`:''}
        ${!writing?file(s,fresh):''}
        ${waiting?`<p role="status">Waiting for ${esc(writer?.name)} to send the clue…</p>`:''}
        ${informant()&&!writing?'<p>Your one clue is in. Your team has up to three guesses.</p>':''}
        ${input?`<form id="turnForm"><input maxlength="${writing?120:80}" autocomplete="off" required id="answer" aria-label="${placeholder}" placeholder="${placeholder}">
          <button class="primary">${writing?'Send clue':captain()?'Guess':'Send'}</button></form>`:''}
        ${captain() && s.turn>=2 && s.clues.length && !s.extraBanUsed?
          '<details class="bonus"><summary>Add a forbidden word</summary><form id="bonusBan"><input id="bonusWord" aria-label="Extra forbidden word" maxlength="24" required placeholder="One word"><button type="submit">Add</button></form></details>':''}
        <div id="history" aria-live="polite"></div><div id="tips"></div>

        <p class="muted">Informant · ${esc(writer?.name)} / Captain · ${esc(lead?.name||'Offline')}</p>
        ${scores(s)}
        ${captain()?'<button class="compact" id="surrender">Surrender case</button>':''}
        ${s.canSkip?'<button id="skipCase" class="compact">Skip disconnected case</button>':''}
      </div>`;
      if (fresh) {
        notice('');
        if (guessing && s.category && s.clues.length===1) {
          tone(140,72,.19,0,'triangle');
          tone(540,950,.2,.4);
        } else tone(240,720,.16);
      }
      if ($('surrender')) $('surrender').onclick=()=>{
        if (confirm('Surrender this case for zero points?')) send('surrender');
      };
      if ($('skipCase')) $('skipCase').onclick=()=>{
        if (confirm('Skip this case for zero points?')) send('skip');
      };
      if ($('bonusBan')) $('bonusBan').onsubmit=e=>{
        e.preventDefault();
        send('extraBan',$('bonusWord').value.trim());
      };
      if (input) $('turnForm').onsubmit=e=>{
        e.preventDefault();
        const field=$('answer'), text=field.value.trim();
        if (!text) return;
        send(writing?'clue':captain()?'guess':'tip',text,{open:s.clues.length});
        if (!writing) field.value='';
      };
    }
    const denied=previous?.step===s.step && previous.attempts.length<s.attempts.length;
    $('history').innerHTML=`<b>${3-s.attempts.length} guesses left</b>
      ${s.attempts.length?`<div class="bad">Access denied · ${s.attempts.map(esc).join(' / ')}</div>`:''}`;
    if (denied) {
      tone(190,85,.28,0,'triangle');
      $('history').classList.add('buzz');
      setTimeout(()=>$('history')?.classList.remove('buzz'),500);
    }
    if (s.clues.length && s.tips?.length) {
      $('tips').innerHTML='<small>Private team ideas</small><br>'+s.tips.map((tip,i)=>
        `<button data-tip="${i}" ${captain()?'':'disabled'}>${esc(getPlayer(tip.id)?.name)} · ${esc(tip.text)}</button>`).join('');
      if (captain()) $('tips').querySelectorAll('button').forEach(b=>b.onclick=()=>{
        $('answer').value=s.tips[Number(b.dataset.tip)].text;$('answer').focus();
      });
    }
  }
  function updateClock() {
    if (state?.phase==='play') {
      const nudge=$('nudge');
      if (nudge?.hidden && performance.now()>=reminderAt) {
        nudge.textContent='90 seconds in · What’s your best theory so far? There’s no time limit.';
        nudge.hidden=false;
      }
      return;
    }
    const clock = game.querySelector('.timer');
    if (!clock || !state) return;
    const left=Math.max(0,clockEnd-performance.now());
    const sec=Math.ceil(left/1000);
    clock.textContent=sec+'s';
    clock.classList.toggle('urgent',sec<=5);
  }
  setInterval(updateClock,100);
  function render(s) {
    const previous=state;
    const entered=previous?.step!==s.step || previous.code!==s.code;
    state=s;
    if (entered) {
      window.scrollTo(0,0);
      notice('');
      if (s.phase!=='lobby' && $('guide').open) $('guide').close();
      cue(s);
    }
    clockEnd=performance.now()+s.remaining;
    if (s.reminderIn!=null) reminderAt=performance.now()+s.reminderIn;
    game.hidden=false;
    if (s.phase==='lobby') lobby();
    else if (user().team===null) game.innerHTML='<div class="sheet">You joined after the mission started. You can play in the next game.</div>';
    else if (s.phase==='suggest' || s.phase==='vote') briefing(s,previous);
    else if (s.phase==='play') play(s,previous);
    else if (entered) game.innerHTML=screen(s);

    $('resetRoom')?.remove();
    if (host() && s.phase!=='lobby' && !preview) {
      const back=document.createElement('button');
      back.id='resetRoom';
      back.className=s.phase==='over'?'primary wide':'compact';
      back.textContent=s.phase==='over'?'Return to lobby':'End match';
      back.onclick=()=>{
        if (s.phase==='over' || confirm('End this match for both teams and return to the lobby?')) send('lobby');
      };
      game.append(back);
    }
    updateClock();
  }

  if (preview) {
    $('demo').hidden=false;
    $('demo').innerHTML='<small>Local preview · Sample data</small><h2>Mission scenes</h2><div class="stack"></div>';
    let step=0, timer;
    const samples=[
      ['Fingerprint clearance','intro'],['Suggest forbidden words','suggest'],['Vote in secret','vote'],
      ['Write the first clue','play'],['Investigate as captain','play'],['Observe the other team','play'],
      ['Access granted','result'],['Mission failed','result'],['Case surrendered','result'],
      ['Lead change','score'],['Mission accomplished','over']
    ];
    const clues=['Diamond'];
    const demo=(i,patch={})=>{
      clearTimeout(timer);
      const s={step:++step,phase:samples[i][1],active:0,turn:4,remaining:0,me:i===3?1:i===4?3:2,host:1,
        names:['Blue','Red'],players:['Tumi','Sarah','Noah','Zoe'].map((name,j)=>({id:j+1,name,team:j%2,online:true})),
        lead:3,informant:1,multiplier:1,value:100,scores:[180,160],category:'Everyday objects',file:'005',
        answer:'Kite',clues:i===3?[]:clues.slice(0,1),requested:i===3,clueLimit:1,banLimit:3,limit:3,ready:1,reminderIn:90000,
        banned:['sky','fly','string'],options:['sky','fly','string','tail','breeze'],tips:[],attempts:[],
        result:{reason:i===7?'failed':i===8?'surrender':'correct',points:100,before:[80,160]},...patch};
      if (i===4 && !s.clues.length) delete s.category;
      $('demo').hidden=true;
      $('again').hidden=false;
      if (i===0) timer=setTimeout(()=>demo(1),4000);
      if (i===1 || i===2) {
        s.remaining=i===1?20000:15000;
        timer=setTimeout(()=>previewAction(i===1?'suggest':'vote',[]),s.remaining);
      }
      render(s);
    };
    previewAction=(type,value)=>{
      const s=state;
      const item={answer:'Kite',aliases:[]};
      if (type==='suggest') {
        value=value.map(w=>w.toLowerCase());
        const error=ClassifiedWords.validateIdeas(item,value);
        if (error) return notice(error);
        return demo(2,{options:[...new Set([...value,...s.options])]});
      }
      if (type==='vote') {
        const order=[...new Set([...value,...s.options.map((_,i)=>i)])];
        return demo(3,{banned:order.slice(0,3).map(i=>s.options[i])});
      }
      if (type==='clue') {
        const error=ClassifiedWords.validateClue(item,s.banned,value,s.clueLimit);
        if (error) return notice(error);
        if (s.clues.length) return notice('Each case gets one clue.');
        demo(4,{clues:[value],category:s.category,value:s.value,banned:s.banned,attempts:s.attempts,requested:false});
        return notice('You’re now the captain. You have three guesses.');
      }
      const played={...s,reminderIn:reminderAt-performance.now()};
      if (type==='extraBan') {
        const error=ClassifiedWords.validateIdeas(item,[value]);
        if (error) return notice(error);
        return render({...played,extraBanUsed:true,banned:[...s.banned,value]});
      }
      if (type==='guess') {
        played.attempts=[...s.attempts,value];
        if (!/^(a |the )?kite$/i.test(value) && played.attempts.length<3) return render(played);
      }
      const reason=type==='surrender'?'surrender':/^(a |the )?kite$/i.test(value)?'correct':'failed';
      render({...played,step:++step,phase:'result',category:'Everyday objects',result:{reason,points:reason==='correct'?s.value:0}});
    };
    samples.forEach(([label],i)=>{
      const button=document.createElement('button');
      button.textContent=label;
      button.onclick=()=>demo(i);
      $('demo').querySelector('.stack').append(button);
    });
    const revealButton=document.createElement('button');
    revealButton.textContent='Declassified · Category reveal';
    revealButton.onclick=()=>{
      demo(4,{turn:2,clueLimit:2,clues:[]});
      timer=setTimeout(()=>demo(4,{turn:2,clueLimit:2,clues:['Windy day']}),1600);
    };
    $('demo').querySelector('.stack').prepend(revealButton);
    $('again').onclick=()=>{
      clearTimeout(timer);
      state=null;
      game.replaceChildren();game.hidden=true;$('again').hidden=true;$('demo').hidden=false;
    };
    return;
  }


  return {
    notice,
    board(s) {
      const first=!state;
      render(s);
      if (first && s.phase==='lobby' && !localStorage.getItem('classifiedInformantGuide')) $('rules').click();
    },
    close() {
      if ($('guide').open) $('guide').close();
      state=null;
      game.replaceChildren();
      notice('');
    }
  };
}
