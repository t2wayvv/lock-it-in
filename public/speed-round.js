function createSpeedRound(socket,tone) {
  const view=document.getElementById('speedView');
  const reduced=()=>window.matchMedia('(prefers-reduced-motion: reduce)').matches;
  let key='', round, timer, end, lastBeat, choices, list, status, input, button;
  function add(parent,tag,text='',cls='') {
    const node=document.createElement(tag);
    node.className=cls;
    node.textContent=text;
    parent.append(node);
    return node;
  }
  function stop() {
    clearInterval(timer);
    if (input) input.disabled=button.disabled=true;
    key='';
    list=status=choices=input=button=null;
  }
  function playSound(...args) {
    if (!document.hidden) tone(...args);
  }
  function results(parent,s,live=false) {
    parent.replaceChildren();
    const {rows,tied,elapsed}=s.speedResult;
    const reveal=(node,delay)=>{
      if (!live || !node.animate) return;
      const animation=node.animate({opacity:[0,1],transform:[reduced()?'none':'translateY(12px)','none']},
        {duration:320,delay,fill:'both',easing:'ease-out'});
      animation.currentTime=elapsed;
    };
    add(parent,'div',live?'Time’s up':'Speed Round',live?'sr-kicker sr-timeout':'sr-kicker');
    add(parent,'h2',s.lwPrompt);
    const grid=add(parent,'div','','sr-columns');
    for (const {id,entries,points} of rows) {
      const col=add(grid,'article');
      add(col,'strong',Avatars.label(s.players[id]));
      reveal(add(col,'b',String(points)),3650);
      if (!entries.length) reveal(add(col,'p','No answers'),650);
      entries.forEach(({text,correct},i)=>{
        reveal(add(col,'p',(correct?'✓ ':'✕ ')+text,correct?'sr-good':'sr-miss'),650+Math.min(i*175,2400));
      });
    }
    const verdict=add(parent,'div',tied?'Draw · New question coming up':Avatars.label(s.players[rows[0].id])+' wins!', 'sr-verdict');
    if(live) grid.before(verdict);
    reveal(verdict,5000);
    if (live && elapsed<250) playSound(280,.55,'triangle',0,60);
  }

  socket.on('speedChoices',cards=>{
    if (!choices || choices.childElementCount) return;
    for (const {id,prompt} of cards) {
      const pick=add(choices,'button',prompt);
      pick.onclick=()=>socket.emit('chooseSpeedPrompt',id);
    }
  });
  socket.on('speedList',data=>{
    if (!list || data.round!==round) return;
    list.replaceChildren();
    for (const answer of data.answers) add(list,'span',answer);
  });
  socket.on('speedReceipt',data=>{
    if (!list || data.round!==round) return;
    if (data.answer) add(list,'span',data.answer);
    status.textContent=data.message+' · '+list.childElementCount+' submitted';
    list.scrollTop=list.scrollHeight;
  });

  function clock() {
    const remaining=add(view,'div','','sr-clock');
    const track=add(view,'div','','sr-track');
    const bar=add(track,'div');
    lastBeat=null;
    const tick=()=>{
      const ms=Math.max(0,end-performance.now());
      const seconds=Math.ceil(ms/1000);
      remaining.textContent=seconds+'s';
      bar.style.transform='scaleX('+ms/10000+')';
      view.dataset.urgency=ms<=3000?'critical':ms<=6000?'urgent':'normal';
      const beat=ms>3000?seconds:Math.ceil(ms/500)/2;
      if (ms && beat!==lastBeat && ms<=6000) playSound(ms<=3000?1050:760,.075);
      lastBeat=beat;
      if (!ms) {
        clearInterval(timer);
        if(input) input.disabled=button.disabled=true;
        remaining.textContent='Time’s up';
      }
    };
    timer=setInterval(tick,50);
    return tick;
  }

  function show(s,isHost,watching) {
    const phase=s.phase;
    if(!s.lwDuel || !(phase.startsWith('SPEED_') || phase==='PLAYING' || phase==='COUNTDOWN')) {
      if (key) stop();
      return false;
    }
    view.classList.remove('hidden');
    const next=[phase,s.currentRound,watching,phase==='SPEED_PICK'&&isHost].join('/');
    if (phase==='PLAYING' || phase==='SPEED_PICK') end=performance.now()+(s.speedRemaining??s.speedPickRemaining);
    if (next===key) {
      if (phase==='COUNTDOWN') view.querySelector('.sr-count').textContent=s.countdownLeft;
      return true;
    }
    stop();
    round=s.currentRound;
    key=next;
    view.replaceChildren();
    view.dataset.urgency='normal';
    window.scrollTo(0,0);
    if (phase==='SPEED_RESULTS') {
      results(view,s,true);
      return true;
    }
    add(view,'div','Sudden death  /  Speed Round','sr-kicker');
    if (phase==='SPEED_WAIT') {
      add(view,'h2','Waiting for the finalists to reconnect');
    } else if (phase==='SPEED_PICK') {
      add(view,'h2',isHost?'Choose the final question':'The host is choosing a question…');
      const info=add(view,'p');
      const tick=()=>info.textContent='Random pick in '+Math.max(0,Math.ceil((end-performance.now())/1000))+'s';
      tick();
      timer=setInterval(tick,200);
      if (isHost) {
        add(view,'button','Surprise me','sr-add').onclick=()=>socket.emit('chooseSpeedPrompt',null);
        choices=add(view,'div','','sr-picks');
      }
    } else if (phase==='SPEED_RULES') {
      add(view,'h2','Speed Round','sr-title');
      add(view,'p','10 seconds. One point per correct answer.');
      add(view,'p','Press Enter or Add after each answer. Both players can score for the same answer.');
      add(view,'strong','Most correct wins. A tie means a new question.');
      playSound(140,.72,'triangle',0,480);
    } else if (phase==='COUNTDOWN') {
      add(view,'div',s.countdownLeft,'sr-count');
      add(view,'strong',watching?'Watching the final':'Get ready');
    } else {
      const tick=clock();
      add(view,'h2',s.lwPrompt);
      if (watching) {
        add(view,'p','Spectating · Both lists are private until time’s up.');
      } else {
        const form=add(view,'form','','sr-form');
        input=add(form,'input');
        input.maxLength=80;
        input.inputMode='text';
        input.autocomplete='off';
        input.autocapitalize='off';
        input.spellcheck=false;
        input.setAttribute('autocorrect','off');
        input.enterKeyHint='send';
        input.placeholder='One answer at a time';
        input.setAttribute('aria-label','Speed Round answer');
        button=add(form,'button','Add','sr-add');
        button.onpointerdown=e=>e.preventDefault();
        status=add(view,'p','Enter or tap Add to submit');
        status.setAttribute('role','status');
        list=add(view,'div','','sr-list');
        form.onsubmit=e=>{
          e.preventDefault();
          if (!input || input.disabled || !socket.connected || performance.now()>=end) return;
          const answer=input.value.trim();
          if (answer) {
            socket.emit('submitLoneWolfAnswer',{answer,round});
            input.value='';
          }
          input.focus();
        };
        input.focus();
      }
      tick();
    }
    return true;
  }
  return {show,stop,results};
}
