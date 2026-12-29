// The SVG is static artwork. Player names are always inserted as text.
const wolfReveal = (() => {
  const dialog = document.getElementById('wolfReveal');
  dialog.addEventListener('cancel', event => event.preventDefault());
  const find = selector => dialog.querySelector(selector);
  dialog.innerHTML = `
    <div class="wr-stage">
      <div class="wr-round"></div>
      <svg class="wr-scene" viewBox="0 0 480 300" aria-hidden="true">
        <defs>
          <linearGradient id="wr-moon" x2="0" y2="1">
            <stop stop-color="#fff5db"/><stop offset=".65" stop-color="var(--moon)"/>
            <stop offset="1" stop-color="var(--moon)" stop-opacity=".5"/>
          </linearGradient>
          <linearGradient id="wr-gold" x2=".2" y2="1">
            <stop stop-color="#fff8b6"/><stop offset=".55" stop-color="#ffc84a"/><stop offset="1" stop-color="#c57312"/>
          </linearGradient>
          <path id="wr-fir" d="M0 0L-8 22L-4 20L-13 34L-7 32L-18 50H18L7 32L13 34L4 20L8 22Z"/>
          <path id="wr-star" d="M0 -7L1.5 -1.5L6 0L1.5 1.5L0 7L-1.5 1.5L-6 0L-1.5 -1.5Z"/>
          <g id="wr-forest" fill="#090e1e">
            <use href="#wr-fir" transform="translate(49 178) scale(1.42)"/>
            <use href="#wr-fir" transform="translate(80 148) scale(2.2)"/>
            <use href="#wr-fir" transform="translate(117 186) scale(1.6)"/>
            <use href="#wr-fir" transform="translate(143 171) scale(2)"/>
            <use href="#wr-fir" transform="translate(176 188) scale(1.6)"/>
          </g>
          <!-- One side of a faceted wolf mask, mirrored at the muzzle. -->
          <g id="wr-half">
            <path fill="#101426" stroke="#101426" stroke-width="5" stroke-linejoin="round"
              d="M1 -55L-33 -49L-89 -95L-82 -18L-101 20L-86 18L-101 45L-62 56L-65 69L1 102Z"/>
            <path fill="#8d9ebe" d="M-83 -83L-35 -43L-60 -27L-77 -15Z"/>
            <path fill="#323550" d="M-76 -68L-44 -40L-63 -29L-72 -23Z"/>
            <path fill="#ecac9e" d="M-70 -57L-50 -40L-65 -32Z"/>
            <path fill="#526182" d="M0 -51L-36 -45L-74 -13L-91 12L-69 7L-90 40L-46 46L0 90Z"/>
            <path fill="#a9bbd4" d="M0 -51L-36 -45L-61 -20L-32 -29L0 32Z"/>
            <path fill="#374362" d="M0 -51L-17 -32L0 33Z"/>
            <path fill="#f3eee1" d="M-74 17L-55 39L-83 39L-48 53L-57 60L0 94L0 50L-25 34L-47 20Z"/>
            <path fill="#a1b3cc" d="M-55 39L-18 50L0 89L-38 53Z"/>
            <path fill="#101426" d="M-62 -11L-13 9L-8 40L-26 24L-43 20Z"/>
            <path fill="var(--moon)" d="M-48 2L-20 13L-24 17L-38 14Z"/>
            <path fill="#101426" d="M-35 6L-31 16L-29 9Z"/>
            <path fill="#fff9ee" d="M0 19L-22 52L-15 69L0 75Z"/>
          </g>
          <g id="wr-wolf">
            <use href="#wr-half"/><use href="#wr-half" transform="scale(-1 1)"/>
            <path fill="#101426" d="M-16 51L-9 47H9L16 51L0 67Z M-18 73L0 62L18 73L0 69Z"/>
            <path fill="#65718e" d="M-10 51H6L-6 54Z"/>
          </g>
          <g id="wr-jaw">
            <path fill="#252c43" stroke="#b3bdd2" stroke-width="3" d="M-110 8L-105 -19L-86 0L-71 -26L-54 -4L-37 -29L-20 -6L0 -29L20 -6L37 -29L54 -4L71 -26L86 0L105 -19L110 8Q0 41 -110 8Z"/>
            <path fill="none" stroke="#677491" stroke-width="5" d="M-103 6Q0 33 103 6"/>
          </g>
        </defs>
        <g transform="translate(240 148)">
          <g class="wr-orb">
            <circle r="137" fill="none" stroke="var(--moon)" stroke-opacity=".22"/>
            <circle r="125" fill="url(#wr-moon)"/>
            <path d="M-124 15H124M-120 36H120M-112 57H112M-96 78H96" stroke="var(--sky)" stroke-width="3" opacity=".22"/>
          </g>
          <g class="wr-stars" fill="var(--moon)">
            <use href="#wr-star" x="-161" y="-58"/><use href="#wr-star" x="146" y="-76"/>
            <use href="#wr-star" x="-105" y="-119"/><use href="#wr-star" x="176" y="12"/>
            <use href="#wr-star" x="60" y="-118"/><use href="#wr-star" x="-186" y="-10"/>
            <circle cx="-139" cy="-87" r="2"/><circle cx="185" cy="-44" r="2"/>
            <circle cx="133" cy="-104" r="1.5"/><circle cx="-151" cy="5" r="2"/>
          </g>
        </g>
        <path fill="#202c48" d="M43 235L130 133L179 190L266 130L312 177L366 121L443 236L240 272Z"/>
        <path fill="#9baac9" d="M99 169L130 133L151 158L130 148L121 167L120 155Z M334 154L366 121L391 159L366 138L356 157L355 143Z"/>
        <use href="#wr-forest"/><use href="#wr-forest" transform="translate(480 0) scale(-1 1)"/>
        <path fill="#090e1e" d="M30 245Q240 191 450 245Q240 315 30 245Z"/>
        <g class="wr-original">
        <g class="wr-pack">
          <use href="#wr-wolf" transform="translate(130 192) scale(.52)"/>
          <use href="#wr-wolf" transform="translate(350 192) scale(.52)"/>
        </g>
        <g transform="translate(240 160)">
          <g class="wr-face">
            <use href="#wr-wolf"/>
            <g class="wr-howl">
              <ellipse cx="0" cy="73" rx="9" ry="12" fill="#101426"/>
              <path d="M-5 80Q0 73 5 80Q0 86 -5 80" fill="#d97878"/>
            </g>
          </g>
          <g class="wr-trap">
            <g class="wr-upper"><use href="#wr-jaw" transform="translate(0 26) scale(1 -1)"/></g>
            <g class="wr-lower"><use href="#wr-jaw" transform="translate(0 76)"/></g>
          </g>
          <g class="wr-crown">
            <path fill="url(#wr-gold)" stroke="#442915" stroke-width="4" stroke-linejoin="round"
              d="M-44 -49L-58 -107L-24 -84L0 -123L24 -84L58 -107L44 -49Q0 -61 -44 -49Z"/>
            <path fill="none" stroke="#fff4b1" stroke-width="4" d="M-44 -60Q0 -71 44 -60"/>
            <path fill="#ad3028" d="M0 -102L9 -87L0 -76L-9 -87Z"/>
            <g fill="#ffe89c"><circle cy="-123" r="6"/><circle cx="-58" cy="-107" r="5"/><circle cx="58" cy="-107" r="5"/></g>
          </g>
        </g>
        </g>
        <svg width="480" height="300" overflow="hidden" class="wr-variant"></svg>
      </svg>
      <h2 class="wr-title" id="wrTitle"></h2>
      <div class="wr-detail" id="wrDetail"></div>
      <div class="wr-losses" id="wrLosses"></div>
      <div class="wr-count" id="wrCount"></div>
      <div class="wr-track" aria-hidden="true"><div></div></div>
    </div>`;

  // Short sweeps and impacts, scheduled relative to the action in each scene.
  function effects(kind,variant,rare) {
    const sweep=(delay,from,to,length=.32,type='sine')=>playTone(from,length,type,delay,to);
    const thud=t=>sweep(t,145,35,.29,'triangle');
    const cracks=(n,t,gap)=>{for(let i=0;i<n;i++) sweep(t+i*gap,810+i*60,112,.095,'triangle');};
    switch(kind+variant) {
      case 'safe0': sweep(.42,294,583,1.15); break;
      case 'safe1': for(let i=0;i<7;i++) thud(.26+i*.31); break;
      case 'safe2': [.35,.67,1].forEach(thud); sweep(1.37,480,1180); break;
      case 'hit0': thud(.4); cracks(3,.68,.06); break;
      case 'hit1': for(let i=0;i<3;i++) sweep(.43+i*.115,1400,130,.18,'triangle'); break;
      case 'hit2': sweep(.24,680,1690,.85); cracks(4,1.1,.07); break;
      case 'wipeout0': [.3,.56,.82].forEach(thud); cracks(3,.33,.26); break;
      case 'wipeout1': sweep(.35,230,41,1.62,'triangle'); [.98,1.24,1.49].forEach(thud); break;
      case 'wipeout2': sweep(.11,850,98,.94); thud(1.04); sweep(1.06,82,30,.97); break;
      case 'caught0': sweep(.45,510,190,.25); cracks(2,.68,.04); thud(.7); break;
      case 'caught1': cracks(3,.3,.11); sweep(.84,430,90,.63); sweep(1.46,250,592,.16); break;
      case 'caught2': sweep(.28,180,780,1.58); sweep(1.44,450,1800,.76); break;
      case 'multiple0': sweep(.24,560,95,.52); thud(.76); sweep(.88,158,560,.55); break;
      case 'multiple1': cracks(3,.79,.055); sweep(.9,520,45,.94); break;
      case 'multiple2': cracks(5,.6,.19); thud(1.48); break;
      case 'sudden0': cracks(3,.52,.06); sweep(.59,90,35,.92,'triangle'); break;
      case 'sudden1': cracks(6,.25,.38); break;
      case 'sudden2': sweep(.1,160,509,1.2); sweep(1.4,508,125,1.22); break;
      case 'winner0': sweep(.37,1030,550,.45); sweep(.83,540,1210,1.1); break;
      case 'winner1': thud(.68); thud(1.37); sweep(1.78,290,1180,1.29); break;
      case 'winner2': sweep(0,120,680,.93); sweep(.95,1360,1350,1.7); break;
      case 'empty0': sweep(.16,183,36,2); break;
      case 'empty1': sweep(.21,510,770,.85); sweep(1.12,770,297,1.24); break;
      case 'empty2': [.61,1.05,1.49].forEach(thud); break;
    }
    if (rare) sweep(1.8,760,1900,.79);
  }

  function show(state) {
    const reveal = state.lwReveal;
    if (state.phase !== 'REVEAL' || !reveal) {
      if (dialog.open) dialog.close();
      return;
    }
    const { kind, variant=0, rare=false, winner, remaining, losses, duration, startedAt, elapsed } = reveal;
    if (dialog.open && dialog.dataset.start === String(startedAt)) return;
    const caught = losses.filter(p => p.out);
    const [title, detail] = {
      safe: ['The pack survives', 'Everyone scored +10'],
      hit: ['The pack takes a hit', losses.length === 1 ? 'One wolf lost a life' : `${losses.length} wolves lost a life`],
      wipeout: ['Nobody is safe', 'Everyone lost a life'],
      caught: ['Caught!', caught[0]?.name],
      multiple: [`${caught.length} wolves caught!`, 'The pack grows smaller'],
      sudden: state.lwDuel?.showdown ? ['Final showdown', '3 seconds · First valid lock wins']
        : ['Sudden death', state.lwDuel ? `${state.lwDuel.seconds} seconds · ${['The clock is ticking.', 'Think fast.', 'No hesitation.'][state.lwDuel.stage - 1]}` : 'One life each. One more chance.'],
      winner: ['The Lone Wolf', winner],
      empty: ['No survivors', 'The last wolf fell']
    }[kind];

    dialog.getAnimations?.({ subtree:true }).forEach(animation => animation.cancel());
    dialog.dataset.start = String(startedAt);
    dialog.dataset.kind = kind;
    dialog.classList.toggle('wr-crowded', losses.length > 5);
    find('.wr-round').textContent = `Lone Wolf  /  Round ${state.currentRound}`;
    find('.wr-title').textContent = title;
    find('.wr-detail').textContent = detail;
    find('.wr-count').textContent = kind === 'winner' ? 'Last wolf standing'
      : remaining === 1 ? '1 wolf remains' : `${remaining} wolves remain`;
    const list = find('.wr-losses');
    list.replaceChildren();
    const motion = !matchMedia('(prefers-reduced-motion: reduce)').matches && !!dialog.animate;
    for (const player of losses) {
      const chip = document.createElement('span');
      const icon = document.createElement('b');
      icon.textContent = player.out ? '💀' : '💔';
      if (motion) {
        const heart = document.createElement('i');
        heart.textContent = '❤️';
        icon.append(heart);
      }
      if (player.out) chip.className = 'wr-out';
      chip.append(icon, player.name);
      list.append(chip);
    }

    const scene=WolfScenes.build(kind,variant,rare,motion);
    find('.wr-original').style.display=scene.art?'none':'';
    find('.wr-variant').innerHTML=scene.art+(motion?scene.comet:'');
    dialog.dataset.variant=variant;
    const howl = kind === 'safe' || kind === 'winner';
    find('.wr-howl').style.display = howl && motion ? '' : 'none';
    const trapped = kind==='caught';
    find('.wr-crown').style.display = kind === 'winner' ? '' : 'none';
    find('.wr-trap').style.display = trapped ? '' : 'none';
    find('.wr-pack').style.display = kind==='safe' ? '' : 'none';
    if (!dialog.open) dialog.showModal();
    dialog.scrollTop = 0;

    // Seek each animation to the server's timeline when joining mid-reveal.
    if (motion) {
      const move = (node, frames, ms, delay = 0, easing = 'ease-out', iterations = 1) => {
        const animation = node.animate(frames, { duration:ms, delay, easing, iterations, fill:'both' });
        animation.currentTime = elapsed;
      };
      move(find('.wr-track div'), { transform:['scaleX(1)','scaleX(0)'] }, duration, 0, 'linear');
      move(find('.wr-orb'), { transform:['translateY(45px) scale(.8)','translateY(0) scale(1)'] }, 650);
      move(find('.wr-stars'), { opacity:[.3,1,.6,1], transform:['scale(.86)','scale(1.09)'] }, duration);
      move(find('.wr-title'), { transform:['scale(.7)','scale(1.05)','scale(1)'], opacity:[0,1,1] }, 410);
      for (const {id,frames,ms,delay,easing,iterations} of scene.motions) {
        move(find('.'+id),frames,ms,delay,easing,iterations);
      }
      if (!scene.art) {
        move(find('.wr-face'), { transform:['scale(.68)','scale(1.06)','scale(1)'] }, 440);
        if (howl) {
          move(find('.wr-howl'), { opacity:[0,1,1,0], transform:['scaleY(.5)','scaleY(1)','scaleY(1)','scaleY(.5)'] }, 920, 460);
        }
        if (kind === 'winner') {
          move(find('.wr-crown'), { transform:['translateY(-110px)','translateY(5px)','translateY(-6px)','translateY(0)'], opacity:[0,1,1,1] }, 780, 370);
        } else if (trapped) {
          move(find('.wr-upper'), { transform:['translateY(-160px)','translateY(0)'], opacity:[0,1] }, 240, 460, 'ease-in');
          move(find('.wr-lower'), { transform:['translateY(100px)','translateY(0)'], opacity:[0,1] }, 240, 460, 'ease-in');
          move(find('.wr-scene'), { translate:['0','-6px','5px','-3px','0'] }, 240, 700);
        } else {
          move(find('.wr-pack'), { transform:['translateY(30px)','translateY(0)'], opacity:[0,1] }, 420, 180);
        }
      }
      list.querySelectorAll('b').forEach((icon, i) => {
        const delay = 290 + i * 32;
        move(icon, { transform:['scale(1)','scale(1.45) rotate(-12deg)','scale(1)'] }, 590, delay);
        move(icon.firstElementChild, { opacity:[1,1,0], transform:['translateY(0)','translateY(-3px)','translateY(14px) rotate(25deg)'] }, 410, delay);
      });
    }
    if (elapsed < 200 && !document.hidden) {
      effects(kind,variant,rare);
    }
  }

  return { show, close: () => dialog.close() };
})();
