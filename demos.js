(() => {
  'use strict';
  const q = (s,root=document)=>root.querySelector(s);
  const all = (s,root=document)=>Array.from(root.querySelectorAll(s));
  const {sin,cos,exp,PI} = Math;
  const set=(el,key,value)=>el.setAttribute(key,value);
  const xy=(el,x,y=0,r=0,s=1)=>set(el,'transform','translate('+x+' '+y+') rotate('+r+') scale('+s+')');
  const reduce=matchMedia('(prefers-reduced-motion: reduce)');
  const state={cue:'hello',turn:'speak',lag:4, rigview:'mesh'};
  function controls(attr, callback){
    const btns=all('[data-'+attr+']');
    for(const b of btns)b.addEventListener('click',()=>{
      state[attr]=b.dataset[attr];
      for(const opt of btns)set(opt,'aria-pressed',opt===b);
      callback(state[attr]);
    });
  }
  const parts=['head','trunk','ears','ear-l','ear-r','cranial','mask','dial-l','dial-r','expression','eye-l','eye-r','wink-l','wink-r','mouth','arm-l','arm-r','paw-l','paw-r','leg-l','leg-r'];
  function mount(id) {
    const host=q('[data-rig="'+id+'"]');
    return Object.fromEntries(parts.map(n=>[n,q('.'+n,host)]));
  }
  const rig=mount('host'), speaker=mount('speaker'), model=mount('parts');
  const studio=q('.stage'), speech=q('.speech'), bench=q('.timing');
  const marker=q('.sound-marker');
  const tickMarks=all('.bars path');
  const clamp=x=>Math.min(1,Math.max(0,x));
  const smooth=x=>(x=clamp(x),x*x*(3-2*x));
  let pointer={x:0,y:0};
  studio.addEventListener('pointermove',e=>{
    if(e.pointerType!=='mouse'||!plays.director.running) return;
    const b=studio.getBoundingClientRect();
    pointer={x:2*(e.clientX-b.left)/b.width-1,y:2*(e.clientY-b.top)/b.height-1};
  });
  studio.addEventListener('pointerleave',()=>{pointer={x:0,y:0};});
  // A nested shoulder, elbow, head, ears and face rig. Each joint has a local rest pose.
  function pose(p,t,v,freeze) {
    const {wave,listen,wink,voice,gazeX,gazeY}=v;
    const sway=sin(2.25*t), nod=sin(4.8*t-.52);
    const tilt=-4-7*wave+(18+2.5*sway)*listen-5*wink+voice*nod*5 + 3*gazeX;
    const rise=4.2*sway;
    xy(p.trunk,0,rise,2.8*wave+3*listen+1.8*sin(t*1.5));
    xy(p.head,listen*9+gazeX*3,-79+rise+voice*4.3*nod+gazeY*3,tilt);
    xy(p['ear-l'],0,0,-6+3.6*sin(3.3*t-.7)-10*listen+12*wink);
    xy(p['ear-r'],0,0,6-3.4*sin(3.3*t-.1)-18*listen+3*wave);
    xy(p.mask,listen*9+3*gazeX-2,listen*2+voice*4*nod);
    xy(p.expression,gazeX*10+9*listen+2*sin(t),gazeY*6+voice*2*nod);
    const z=t%3.42;
    const natural=freeze?1:1-.98*exp(-(((z-2.84)/.081)**2));
    for(const side of ['l','r']){
      const shut=side==='l'?wink:0;
      const open=Math.max(.035,natural*(1-.98*shut));
      set(p['eye-'+side],'transform','scale(1 '+open+')');
      set(p['wink-'+side],'opacity',shut);
      set(p['eye-'+side],'opacity',1-shut);
    }
    const talking=voice*(.44+.34*sin(t*13)+.14*cos(t*24)+.08*cos(t*31));
    set(p.mouth,'d','M-12 16Q0 '+(29+wink*7-listen*3-talking*10)+' 12 16Q0 '+(29+wink*7-listen*3+talking*17)+' -12 16');
    set(p.mouth,'fill',voice>.1?'#73eaff':'none');
    xy(p['arm-l'],0,0,27+6*cos(2.8*t)+21*voice+22*wink);
    xy(p['paw-l'],0,0,-25-4*sway+23*voice*nod);
    xy(p['arm-r'],0,0,-25-4*sway-(68+7*sin(t*5.4))*wave-35*listen-31*wink);
    xy(p['paw-r'],0,0,14+(-66+20*sin(t*5.4-.9))*wave-96*listen-19*wink);
    set(p['leg-l'],'transform','translate(-27 69) rotate('+(12+5*sin(2.25*t-.5))+')');
    set(p['leg-r'],'transform','translate(27 69) rotate('+(-10+5*cos(2.25*t))+') scale(-1 1)');
  }
  function adjust(prev,target,dt,rate=10) {
    for (const key in target)prev[key]+= (target[key]-prev[key])*(dt>=1?1:1-exp(-rate*dt));
    return prev;
  }
  const directing={wave:1,listen:0,wink:0,voice:0,gazeX:0,gazeY:0};
  const speaking={wave:0,listen:0,wink:0,voice:1,gazeX:0,gazeY:0};
  function director(t,dt,still) {
    const cue=state.cue;
    adjust(directing,{wave:+(cue==='hello'),listen:+(cue==='hear'),wink:cue==='wink'?(still?1:.5+.5*cos(t*3.4)):0,gazeX:pointer.x,gazeY:pointer.y},dt,12);
    pose(rig,t,directing,still);
  }
  function act(t,dt,still) {
    const listen=state.turn==='listen';
    adjust(speaking,{voice:+!listen,listen:+listen,gazeX:listen ? .43:state.turn==='resume'?-.78:0},dt,9);
    pose(speaker,t,speaking,still);
    const progress=listen ? .515:((t*0.27)%1)*.4+(state.turn==='resume' ? .596:.02);
    const n=Math.floor(tickMarks.length*progress);
    if(marker._last!==n){
      tickMarks.forEach((bar,i)=>set(bar,'opacity',i<=n?1:.35));
      marker._last=n;
    }
    xy(marker,25+progress*380);
  }
  // The blink profile is an authored timing example, unrelated to a measured project score.
  const blink=(frame,lag)=>smooth((frame-7-lag)/3.1)*(1-smooth((frame-10.3-lag)/4.5));
  const timing=['ref','probe'].map(key=>({
    trace:q('.'+key+'-path'),point:q('.'+key+'-point'),lid:q('.'+key+' .lid'),aperture:q('.'+key+' .aperture')
  }));
  const cursor=q('.scan'), phase=q('#phase');
  function curves(){
    timing.forEach((line,i)=>{
      let d='';
      for(let j=0;j<=128;j++)d+=(j?'L':'M')+(34+362*j/128)+' '+(164+58*blink(j/4,i*state.lag)).toFixed(2);
      set(line.trace,'d',d);
      if(i)set(line.trace,'stroke-dasharray',state.lag?'none':'5 7');
    });
  }
  function evaluation(t,dt,still){
    const f=still?10:(t*11+10)%32, x=34+362*f/32;
    xy(cursor,x);
    timing.forEach((line,i)=>{
      const a=blink(f,i*state.lag);
      xy(line.point,x,164+58*a);
      const edge='M-72 0Q0 '+(-71+114*a)+' 72 0';
      set(line.lid,'d',edge);
      set(line.aperture,'d',edge+'Q0 '+(62-19*a)+' -72 0Z');
    });
  }
  curves();
  const plays={};
  for(const [key,el,draw] of [['director',studio,director],['speech',speech,act],['bench',bench,evaluation]]){
    const toggle=q('.lab-play',el);
    const obj=plays[key]={el,toggle,draw,visible:false,running:!reduce.matches,t:0};
    obj.redraw=()=>draw(obj.t,1,!obj.running);
    obj.update=()=>{
      const cn=document.documentElement.lang==='zh-CN';
      const caption=cn?{director:'角色动作',speech:'对话动作',bench:'眨眼对照'}[key]:{director:'character motion',speech:'turn-taking',bench:'blink comparison'}[key];
      const action=cn?(obj.running?'暂停':'播放'):(obj.running?'Pause ':'Play ');
      set(toggle,'aria-label',action+caption);
      set(toggle,'aria-pressed',obj.running);
      set(q('use',toggle),'href',obj.running?'#i-pause':'#i-play');
      toggle.title=action+caption;
    };
    toggle.onclick=()=>{obj.running=!obj.running;obj.update();schedule();};
    obj.update();obj.redraw();
  }
  let handle=null,previous=0;
  const trackers=Object.values(plays);
  function step(now){
    handle=null;
    const dt=previous?Math.min(.07,(now-previous)/1000):1/30;
    if(dt>=.032){
      previous=now;
      for(const it of trackers)if(it.visible&&it.running){
        it.t+=dt;
        it.draw(it.t,dt,false);
      }
    }
    schedule();
  }
  function schedule(){
    const on=!document.hidden&&!q('dialog[open]')&&trackers.some(it=>it.running&&it.visible);
    if(on&&!handle) handle=requestAnimationFrame(step);
    else if(!on){if(handle)cancelAnimationFrame(handle);handle=null;previous=0;}
  }
  const observer=new IntersectionObserver(entries=>{
    for(const entry of entries)plays[entry.target.dataset.player].visible=entry.isIntersecting;
    schedule();
  });
  trackers.forEach(it=>observer.observe(it.el));
  document.addEventListener('visibilitychange',schedule);
  window.addEventListener('zl-state',()=>{trackers.forEach(it=>it.update());schedule();});
  reduce.addEventListener('change',()=>{trackers.forEach(it=>{it.running=!reduce.matches;it.update();it.redraw();});schedule();});
  function cue(key) {
    const obj=plays[key];
    if(!obj.running){obj.t=0;obj.redraw();}
    else if(key==='director'&&state.cue==='wink')directing.wink=1;
    schedule();
  }
  controls('cue',name=>{
    all('[data-plan]').forEach(p=>p.hidden=p.dataset.plan!==name);
    cue('director');
  });
  controls('turn',value=>{speech.dataset.turn=value;cue('speech');});
  const yaw=q('#yaw'), tech=q('.technical'), mesh=q('.mask-grid');
  function turn(){
    const x=Number(yaw.value)/28;
    const hasLayers=state.rigview==='parts';
    const a=hasLayers?0:x;
    const sx=1-.13*Math.abs(a);
    const delta='translate('+(a*18)+' '+(a*a*2)+') scale('+sx+' 1)';
    // The cage and the faceplate share a parent pose. The far earpiece recedes.
    set(model.mask,'transform',delta);
    xy(model.expression,9*a);
    xy(model['dial-l'],0,0,0,1+.085*a);
    xy(model['dial-r'],0,0,0,1-.085*a);
    xy(model['ear-l'],0,0,5*a);
    xy(model['ear-r'],0,0,6*a);
    set(mesh,'transform','translate(215 149) scale(.89) '+delta);
    set(yaw,'aria-valuetext',yaw.value+'°');
  }
  yaw.addEventListener('input',turn);
  controls('rigview',value=>{
    tech.dataset.mode=value;
    yaw.disabled=value==='parts';
    turn();
  });
  turn();
  phase.addEventListener('input',()=>{
    state.lag=Number(phase.value);
    q('output b',bench).textContent=state.lag;
    curves();
    plays.bench.t=0;
    plays.bench.redraw();
  });
})();

(() => {
  'use strict';
  // HER-Seg, arXiv:2504.06205v2, Fig. 4 & Table I.
  // Column order: dataset, x-independent row offset, HER-Seg Dice / IoU, nnUNet Dice / IoU.
  const resolutions=[
    ['ISIC-2018',5.43,[88.63,81.62],[85.08,76.74]],
    ['PCXA',28.73,[96.86,94.00],[96.74,93.78]],
    ['REFUGE',51.88,[89.81,81.84],[89.13,80.76]],
    ['UDIAT',75.12,[85.50,77.30],[77.07,70.08]],
    ['DSB-2018',98.10,[92.10,85.78],[90.48,82.89]]
  ];
  // NuSegDG, arXiv:2408.11787v3, Figs. 2–3. Tables 2 & 4, target domains S1–S4.
  // Each row supplies semantic Dice / mIoU and instance PQ / AJI.
  const domains=[
    ['DSB-2018',5.50,[80.55,70.71],[58.07,63.31]],
    ['MoNuSeg-2018',35.91,[82.43,70.23],[54.63,58.18]],
    ['TNBC',66.66,[82.88,71.24],[51.61,58.30]],
    ['CryoNuSeg',97.37,[83.90,72.49],[48.51,55.56]]
  ];
  const views=['Dermoscopy|皮肤镜','Chest X-ray|胸部 X 光','Fundus|眼底','Ultrasound|超声','Microscopy|显微图像'];
  const cn=()=>document.documentElement.lang==='zh-CN';
  for(const card of document.querySelectorAll('[data-study]')){
    const get=s=>card.querySelector(s);
    const choose=get('select');
    const buttons=[...card.querySelectorAll('.measure button')];
    const her=card.dataset.study==='her';
    function draw(){
      const idx=Number(choose.value);
      const primary=buttons[0].getAttribute('aria-pressed')==='true';
      const row=her?resolutions[idx]:domains[idx];
      const val=row[her===primary?2:3];
      const label=her?(primary?'HER-Seg':'nnUNet'):'NuSegDG';
      const kind=her?(primary?'her':'nnunet'):(primary?'instance':'semantic');
      card.dataset.layer=kind;
      const data=get('.specimens');
      data.style.setProperty('--cy',row[1]+'%');
      const txt=(sel,text)=>{get(sel).textContent=text;};
      txt('.method',label);txt('.dataset',row[0]);
      txt('.score',val[0].toFixed(2)+'%');txt('.score2',val[1].toFixed(2)+'%');
      txt('.metric',kind==='instance'?'PQ ↑':'Dice ↑');
      txt('.metric2',kind==='instance'?'AJI ↑':'mIoU ↑');
      get('.readout').setAttribute('aria-label',row[0]+' · '+label);
      data.setAttribute('aria-label',row[0]+' · '+label+' · '+buttons[primary?0:1].innerText);
      if(!her){
        get('.figure-src').href='assets/nusegdg-fig'+(primary?3:2)+'.webp';
        get('.data-src').href='https://arxiv.org/pdf/2408.11787v3#page='+(primary?9:8);
      }
    }
    for(const b of buttons)b.onclick=()=>{buttons.forEach(x=>x.setAttribute('aria-pressed',x===b));draw();};
    function localize(){
      if(her)[...choose.options].forEach((o,i)=>o.text=views[i].split('|')[cn()?1:0]);
      draw();
    }
    choose.addEventListener('change',draw);
    new MutationObserver(localize).observe(document.documentElement,{attributes:true,attributeFilter:['lang']});
    localize();
  }
})();
