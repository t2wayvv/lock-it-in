const test = require('node:test');
const assert = require('node:assert/strict');
const fs = require('node:fs');
const WolfScenes = require('./public/wolf-scenes');

test('each room cycles through three distinct scenes per outcome without boundary repeats', () => {
  const room={};
  const seen={};
  assert.equal(Object.keys(WolfScenes.names).length,8);
  for (let turn=0;turn<90;turn++) {
    for (const kind of Object.keys(WolfScenes.names)) {
      const draws=seen[kind] ??= [];
      const draw=WolfScenes.draw(room,kind);
      assert.notEqual(draw.variant,draws.at(-1));
      draws.push(draw.variant);
      if (turn%3===2) assert.deepEqual(draws.slice(-3).sort(),[0,1,2]);
    }
  }
  assert.equal(WolfScenes.draw({},'safe',()=>.0199).rare,true);
  assert.equal(WolfScenes.draw({},'safe',()=>.02).rare,false);
});

test('all 24 scenes target real SVG groups, with an optional comet and static fallback',()=>{
  const titles=new Set();
  for(const [kind,names] of Object.entries(WolfScenes.names)) {
    names.forEach((name,variant)=>{
      titles.add(name);
      const scene=WolfScenes.build(kind,variant,true);
      assert.equal(!!scene.art,variant!==0 || !['safe','winner','caught'].includes(kind));
      assert(scene.comet);
      assert(!WolfScenes.build(kind,variant,false).comet);
      assert(!WolfScenes.build(kind,variant,true,false).comet);
      const svg=scene.art+scene.comet;
      assert(!/NaN|undefined|Infinity/.test(svg));
      for(const {id,frames,ms,iterations} of scene.motions) {
        assert(svg.includes('class="'+id+'"'));
        assert(ms>0 && iterations>0);
        assert(Object.values(frames).every(values=>values.length>1));
      }
    });
  }
  assert.equal(titles.size,24);
});

test('late arrivals seek the server timeline, repeated updates stay quiet, reduced motion stays static',()=>{
  const nodes={},animations=[],sounds=[];
  function element() {
    return {dataset:{},style:{},classList:{toggle(){}},addEventListener(){},
      showModal(){this.open=true;},close(){this.open=false;},
      children:[],append(...children){this.children.push(...children);},
      get firstElementChild(){return this.children[0];},
      replaceChildren(){this.children=[];},
      querySelectorAll(){return this.children.map(span=>span.firstElementChild);},
      querySelector(selector){return nodes[selector]??=element();},
      animate(){const entry={};animations.push(entry);return entry;}};
  }
  const dialog=element();
  const document={getElementById:()=>dialog,createElement:element};
  let reduced=false, start=0;
  const renderer=new Function('WolfScenes','document','matchMedia','playTone',
    fs.readFileSync(require.resolve('./public/wolf-reveal.js'),'utf8')+';return wolfReveal;')(
    WolfScenes,document,()=>({matches:reduced}),(...tone)=>sounds.push(tone));
  for (const kind of Object.keys(WolfScenes.names)) {
    for(let variant=0;variant<3;variant++){
      const state={phase:'REVEAL',currentRound:3,lwReveal:{kind,variant,rare:true,
        winner:'Tumi',remaining:3,losses:[{name:'Kai',out:true}],startedAt:++start,
        elapsed:0,duration:kind==='winner'?4000:3000}};
      reduced=false;
      sounds.length=0;
      renderer.show(state);
      const count=sounds.length;
      assert(count>=2);
      renderer.show(state);
      assert.equal(sounds.length,count);
      assert.equal(nodes['.wr-losses'].children[0].children[1],'Kai');
      renderer.close();
      animations.length=0;
      state.lwReveal.elapsed=1210;
      renderer.show(state);
      assert.equal(sounds.length,count);
      assert(animations.length && animations.every(a=>a.currentTime===1210));
      renderer.close();
      reduced=true;
      animations.length=0;
      renderer.show(state);
      assert.equal(animations.length,0);
      renderer.close();
    }
  }
});
