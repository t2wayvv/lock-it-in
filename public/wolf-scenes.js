// The server draws a scene once per outcome. All screens use that same index.
const WolfScenes = (() => {
  const names = {
    safe:['Moonlight howl','Forest sprint','Clifftop reunion'],
    hit:['Heartbreak','Claw marks','Deep freeze'],
    wipeout:['Thunderstrike','Avalanche','Meteor impact'],
    caught:['Steel trap','Thin ice','Twister'],
    multiple:['The net','Broken bridge','Dominoes'],
    sudden:['Split by lightning','Last grains','Circling rivals'],
    winner:['Coronation','The summit','Solid gold'],
    empty:['Total eclipse','Tumbleweed','Graveyard']
  };
  function draw(room,kind,random=Math.random) {
    const history=room.wolfScenes ??= {};
    const bag=history[kind] ??= {left:[],last:null};
    if (!bag.left.length) bag.left=names[kind].map((_,i)=>i);
    const choices=bag.left.filter(i=>i!==bag.last);
    const index=choices[Math.floor(random()*choices.length)];
    bag.left.splice(bag.left.indexOf(index),1);
    bag.last=index;
    return {variant:index,rare:random()<.02};
  }

  // Local coordinates keep pivots on joints, hinges and impact points.
  const at=(x,y,art,scale=1)=>`<g transform="translate(${x} ${y}) scale(${scale})">${art}</g>`;
  const use=id=>`<use href="#wr-${id}"/>`;
  const path=(d,fill,stroke='none',width=2)=>`<path d="${d}" fill="${fill}" stroke="${stroke}" stroke-width="${width}" stroke-linejoin="round" stroke-linecap="round"/>`;
  const disc=(r,fill)=>`<circle r="${r}" fill="${fill}"/>`;
  const many=(n,fn)=>Array.from({length:n},(_,i)=>fn(i)).join('');
  const shift=(x,y)=>`translate(${x}px,${y}px)`;
  const ink='#0b1021', snow='#d8f6ff', gold='url(#wr-gold)', white='#fff7e2', red='#ff415d';
  const face=use('wolf');
  const heart=path('M0 75C-29 46 -86 9 -78 -32C-73 -68 -29 -79 0 -45C29 -79 73 -68 78 -32C86 9 29 46 0 75Z',red,ink,6)
    +path('M-62 -26Q-54 -55 -28 -46','none','#ffb8ae',8);
  const ledge=path('M-210 65L-142 32L-74 17L-34 0L70 4L96 23L180 49L110 70L-48 83Z',ink)
    +path('M-142 32L-34 0L70 4L30 15L9 45L-5 20Z','#56698b');
  function build(kind,variant,rare=false,motion=true) {
    const motions=[];
    function animate(art,frames,ms,delay=0,easing='ease-out',iterations=1) {
      const id='wr-motion-'+motions.length;
      motions.push({id,frames,ms,delay,easing,iterations});
      return `<g class="${id}">${art}</g>`;
    }
    const move=(art,transform,...args)=>animate(art,{transform},...args);
    const arrive=(art,x,y,t)=>move(art,[shift(x,y),shift(0,-6),shift(0,0)],550,t);
    const pack=many(3,i=>at(126+i*114,i===1?150:177,face,i===1 ? .79 : .54));
    const burst=(x,y,color,t,n=14)=>!motion?'':at(x,y,many(n,i=>{
      const a=i*2*Math.PI/n;
      const r=66+(i*53)%65;
      return animate(at(0,0,use('star'),.65+i%3*.25),{
        transform:['scale(.2)',shift(Math.round(Math.cos(a)*r),Math.round(Math.sin(a)*r))+' rotate(150deg)'],
        opacity:[0,1,1,0]},740,t+i%3*40);
    }).replaceAll('<use ','<use fill="'+color+'" '));
    const bolt=path('M10 -110L-30 -17L-3 -21L-32 84L36 -41L6 -34L43 -110Z',white,'#ffe177',3);
    const flash=(x,y,t)=>at(x,y,animate(bolt,{opacity:[0,1,1,.2,0],transform:['scaleY(.25)','scaleY(1)','scaleY(1)']},530,t));
    const shake=(art,t)=>move(art,[shift(0,0),shift(-7,6),shift(5,-3),shift(-3,1),shift(0,0)],320,t);
    const crack=path('M3 -49L-11 -17L9 0L-7 22L5 65M-10 -16L-34 -11L-42 -24M-6 22L23 24L39 8','none',ink,5);
    function runner() {
      const legs=(rear)=>many(2,i=>{
        const bone=path(i?'M-8 -3L8 0L-3 20L3 34L14 38L11 43L-4 42L-12 19Z':'M-12 -4L10 0L4 13L-9 24L-6 38L3 42L-14 42L-19 20Z',rear?'#222d49':'#56688a');
        const sign=(i===0?1:-1)*(rear?1:-1);
        return at(i?25:-30,0,move(bone,[sign*43,-sign*39,sign*43].map(n=>'rotate('+n+'deg)'),360,rear?70:0,'ease-in-out',9));
      });
      return legs(true)+path('M-34 -18Q-62 -24 -81 6L-56 -2L-64 8L-35 3L-9 12L25 11L43 -12L61 -16L68 -24L49 -31L37 -48L34 -31L28 -46L24 -28L8 -21Z','#45597b',ink,2)
        +path('M-37 -15L9 -19L34 -28L25 -10L7 -15L-12 -8Z','#97adcd')
        +path('M23 7L42 -12L61 -16L49 -20L31 -15Z',snow)
        +path('M40 -29L47 -26L42 -24Z',white)+legs(false);
    }
    let art='';
    switch(kind+variant) {
      case 'safe1':
        art=many(3,i=>at(112+i*120,155+(i%2)*52,
          move(move(runner(),[shift(0,0),shift(0,-8),shift(0,0)],180,0,'ease-in-out',17),
            [shift(-330,12),shift(-88,0),shift(0,0),shift(58,-10)],3000,70*i,'ease-out'),.85))
          +many(6,i=>at(510,153+i%3*16,move(at(0,0,'<use href="#wr-fir" fill="#060b17"/>',2.45),
            ['none',shift(-570,0)],1150,i*455,'linear')))
          +many(8,i=>at(70+i*43,242-i%3*20,move(path('M0 0H44','none','#92ffdf',2),
            [shift(230,0),shift(-510,0)],760,i*30,'linear',4)));
        break;
      case 'safe2':
        art=at(240,202,ledge)+many(3,i=>at([138,342,240][i],[175,175,140][i],
          arrive(face,[-150,150,0][i],-90,200+i*335),i===2?.73:.45))+burst(240,125,white,1370);
        break;
      case 'hit0':
        art=at(240,144,[-1,1].map(side=>move(`<g transform="scale(${side} 1)">`+
          path('M0 -45C29 -79 73 -68 78 -32C86 9 29 46 0 75L0 30L15 10L0 -6Z',red,ink,4)+'</g>',
          ['none',shift(side*12,-20)+' rotate('+side*8+'deg)',shift(side*56,41)+' rotate('+side*32+'deg)'],850,650,'ease-in'))
          .join(''))+burst(240,147,red,630);
        break;
      case 'hit1':
        art=shake(at(240,144,heart),550)+many(3,i=>at(199+i*40,143,
          move(path('M47 -97Q4 19 -47 97Q-26 31 47 -97Z',ink,white,2),['scaleY(0)','scaleY(1)'],210,430+i*115)))
          +burst(217,180,'#ffb299',720);
        break;
      case 'hit2':
        art=at(240,144,heart+animate(path('M0 75L-68 5L-79 -39L-44 -67L0 -46L44 -67L79 -39L68 5Z','#78cfff',snow,4)
          +path('M-68 5L-44 -67L0 -46L-20 1L0 75L29 0L44 -67L79 -39L29 0Z','#afeaff'),{opacity:[0,1]},680,220)
          +move(crack,['scale(0)','scale(1)'],295,1100))+burst(240,144,snow,1160);
        break;
      case 'wipeout0':
        art=shake(pack,760)+[125,350,240].map((x,i)=>flash(x,115,300+i*260)).join('')+burst(240,146,white,890);
        break;
      case 'wipeout1':
        art=pack+many(11,i=>at(43+40*i,216-i%3*21,
          move(disc(46,'#86aad8')+at(-3,-8,disc(41,snow)),[shift(120,-360),shift(0,0),shift(-8,-9),shift(-14,0)],1120,200+(10-i)*60,'ease-in')))
          +burst(236,156,snow,1200,22);
        break;
      case 'wipeout2': {
        const rock=path('M-30 -12Q-10 -58 153 -142L22 18Z','#ff892e')+path('M-8 -19L97 -98L17 4Z','#fff2a1')+disc(29,'#602845')+at(-7,-8,disc(11,'#aa4b45'));
        art=animate(pack,{opacity:[1,0],transform:[shift(0,0),shift(0,85)]},340,1050)
          +at(218,210,move(rock,[shift(330,-320),shift(0,0)],930,110,'ease-in'))
          +burst(225,174,'#ffcf55',1040,24);
        break;
      }
      case 'caught1':
        art=at(240,211,path('M-180 0L-65 -18L155 -6L181 15L-13 43L-182 18Z','#78bee9',snow,3)
          +move(crack,['scale(0)','scale(1.7,.45) rotate(72deg)'],490,280)
          +at(0,5,'<ellipse rx="79" ry="15" fill="#162844"/>'))
          +at(240,133,animate(at(0,0,face,.74),{transform:['none',shift(0,-13),shift(0,82)+' scale(.65,.12)'],opacity:[1,1,0]},700,800,'ease-in'))
          +burst(240,213,snow,1340);
        break;
      case 'caught2':
        art=at(240,147,move(many(10,i=>at(0,-90+i*21,
          move(`<ellipse rx="${114-i*10}" ry="17" stroke="${i%2?snow:'#6c94b6'}" stroke-width="8" fill="#8bb4ea55"/>`,
          [shift(-14,0),shift(14,0),shift(-14,0)],470,i*40,'ease-in-out',6))),
          [shift(-255,0),shift(0,0),shift(40,0),shift(110,0)],2600))
          +at(240,135,move(at(0,0,face,.68),['none',shift(74,5)+' rotate(250deg) scale(.8)',shift(-62,-46)+' rotate(510deg) scale(.55)',shift(180,-230)+' rotate(1090deg) scale(.2)'],1640,480,'ease-in'));
        break;

      case 'multiple0': {
        const mesh=many(9,i=>path(`M${-176+i*44} -63L${-176+i*44} 71 M-176 ${-63+i*17}H176`,'none','#f8cb86',2));
        const net=at(240,166,move('<rect x="-179" y="-66" width="358" height="140" rx="8" fill="#331c2744" stroke="#ffd99b" stroke-width="6"/>'+mesh+
          path('M-177 -65L-48 -192M177 -65L48 -192','none','#eed0a6',6),
          [shift(0,-320),shift(0,0)],520,240,'ease-in'));
        art=move(pack+net,['none',shift(0,-75)+' rotate(-4deg)',shift(0,-42)+' rotate(2deg)',shift(0,-56)],1280,790);
        break;
      }
      case 'multiple1': {
        const bridge=path('M0 0H182M0 -47Q90 -20 182 -47M10 0V-44M58 0V-34M116 0V-34M176 0V-46','none','#bd864f',5)
          +many(9,i=>at(i*20,-1,path('M0 -6H17V6H0Z','#f1b067',ink)));
        art=[1,-1].map(side=>at(side===1?58:422,212,
          move(bridge,['none','rotate(73deg)','rotate(58deg)','rotate(66deg)'],850,890,'ease-in'),side===1?'1 1':'-1 1')).join('')
          +many(3,i=>at(140+i*100,161,move(at(0,0,face,.45),['none',shift(0,-24),shift(0,230)+' rotate(130deg)'],900,630+i%2*180,'ease-in')))
          +burst(240,208,'#ffc079',880);
        break;
      }
      case 'multiple2':
        art=many(5,i=>at(79+i*68,228,move(
          '<rect x="-30" y="-130" width="60" height="130" rx="9" fill="#283553" stroke="#c3d6fd" stroke-width="3"/>'
          +at(0,-87,face,.26)+path('M-20 -50H20','none',snow)
          +at(0,-25,disc(7,red)),['none','rotate(88deg)','rotate(76deg)','rotate(84deg)'],530,350+190*i,'ease-in')))
          +burst(375,214,red,1470);
        break;
      case 'sudden0':
        art=[-1,1].map(side=>at(240+side*107,149,arrive(at(0,0,face,.8),side*147,0,40))).join('')
          +at(240,151,animate(at(0,0,bolt,1.3),{opacity:[0,1,.6,1]},700,540))+burst(240,155,white,560);
        break;
      case 'sudden1': {
        const glass=path('M-57 -90H57Q58 -35 5 0Q58 35 57 90H-57Q-58 35 -5 0Q-58 -35 -57 -90Z','#122441',snow,4)
          +path('M-66 -94H66M-66 94H66','none','#ffb947',13);
        const fire=many(10,i=>at(127+i*25,243,move(path('M-14 3Q-23 -22 5 -51L4 -28L15 -38Q29 5 0 7Z',i%2?'#ff8b38':'#ffce56'),
          ['scaleY(.5)','scaleY(1.35)','scaleY(.5)'],390+i*14,150,'ease-in-out',7)));
        art=fire+at(240,133,glass+
          move(path('M-50 -69H50L0 0Z',gold),['scaleY(1)','scaleY(0)'],2100,260,'linear')
          +path('M0 0V85','none','#ffdd67',3)
          +at(0,86,move(path('M-52 0L0 -61L52 0Z',gold),['scaleY(.08)','scaleY(1)'],2100,260,'linear')));
        break;
      }
      case 'sudden2':
        art=at(240,148,'<ellipse rx="146" ry="80" fill="none" stroke="#f1daff" stroke-width="3" stroke-dasharray="3 12"/>'
          +many(2,i=>move(at(motion?0:(i?135:-135),0,face,.57),Array.from({length:25},(_,j)=>{
            const a=(i+j/12)*Math.PI;
            return shift(Math.round(148*Math.cos(a)),Math.round(78*Math.sin(a)))+' scale('+(1+.25*Math.sin(a))+')';
          }),2680,60,'ease-in-out'))+at(0,0,bolt,.42));
        break;
      case 'winner1':
        art=at(240,174,path('M-218 90L-69 7L-29 12L4 -42L41 -27L102 25L195 83Z','#243354')
          +path('M-103 29L-69 7L-29 12L4 -42L41 -27L102 25L31 -9L41 20L2 -12L-48 38L-54 21Z',snow))
          +at(235,77,move(at(0,0,face,.49),[shift(-180,132),shift(-127,60),shift(-92,85),shift(-45,2),shift(-16,17),'none'],1660,100))
          +burst(240,83,'#ffec93',1790,21);
        break;
      case 'winner2': {
        const statue='<filter id="wr-gild"><feColorMatrix values=".54 .6 .33 0 .11 .38 .54 .18 0 .02 .14 .27 .1 0 0 0 0 0 1 0"/></filter>';
        art=statue+at(240,221,path('M-100 31L-84 0H84L100 31Z',gold,ink,4)+path('M-107 32H107','none',white,5))
          +at(240,139,move('<g filter="url(#wr-gild)">'+at(0,0,face,.88)+'</g>',
            ['scale(.06,.06)','scale(1.05,1.1)','scale(1,1)'],880,100))
          +many(8,i=>at(166+i*21,102+i%3*36,animate('<use href="#wr-star" fill="white"/>',
            {transform:['scale(0)','scale(2.4)','scale(0)'],opacity:[0,1,0]},720,950+i*199)));
        break;
      }
      case 'empty0':
        art=at(240,148,move(disc(126,'#070917'),[shift(-310,-46),shift(-38,0),'none'],1800,40,'ease-in-out'))
          +animate('<rect width="480" height="300" fill="#060815"/>',{opacity:[0,.75]},1800);
        break;
      case 'empty1': {
        const tumble=many(8,i=>`<ellipse rx="30" ry="15" stroke="${i%2?'#ffe199':'#b0753f'}" stroke-width="3" fill="none" transform="rotate(${i*26}) translate(${i%3} ${i%5})"/>`)
          +path('M-36 12L20 -25L10 -38M37 -8L-26 -21L-32 19L-5 34L22 11','none','#dfaa67',3);
        art=at(235,215,move(tumble,[-288,-153,-83,-10,63,154,298].map((x,i)=>shift(x,[0,-19,4,-42,6,-13,4][i])+' rotate('+i*149+'deg)'),2860,50,'linear'))
          +many(4,i=>at(20,215-i*26,move(path('M0 0H45Q70 0 59 -12Q51 -20 47 -10','none','#e7c19a',2),[shift(-100,0),shift(500,0)],1540,i*395,'linear')));
        break;
      }
      case 'empty2': {
        const stone=path('M-49 0V-87C-49 -143 49 -143 49 -87V0Z','#75839e',ink,5)
          +path('M-39 -15V-83C-39 -126 39 -126 39 -83V-15Z','#48536b','#a1b3c9',3)
          +at(0,-64,face,.28)+path('M-59 0H59','none',ink,14);
        art=many(3,i=>at(115+i*125,i===1?246:216,arrive(stone,0,210,210+[0,2,1][i]*440),i===1?1.12:.9));
        break;
      }
    }
    const comet=rare && motion?move(at(0,0,path('M-160 -37L0 -9L0 6Z',gold)+at(0,0,'<use href="#wr-star" fill="#fff7a4"/>',2.2)),
      [shift(-40,10),shift(540,125)],920,1750,'linear')+burst(350,82,'#ffe074',2370,12):'';
    return {art,comet,motions};
  }

  return {names,draw,build};
})();
if (typeof module!=='undefined') module.exports=WolfScenes;
