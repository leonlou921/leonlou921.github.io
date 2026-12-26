// A ruled surface sampled in screen space. It has no access to the photographs.
(() => {
  const canvas = document.getElementById('field');
  const ctx = canvas.getContext('2d');
  const control = document.querySelector('.motion-control');
  if (!ctx) {control.hidden=true;return;}
  const hero = canvas.parentElement;
  const gallery = hero.querySelector('.gallery');
  const reduced = matchMedia('(prefers-reduced-motion: reduce)');
  let paused = reduced.matches;
  try {
    const saved = localStorage.getItem('zl-motion');
    if (saved) paused = saved === 'off' || reduced.matches;
  } catch {}
  let width, height, left, top, span, depth, mobile, fade, visible = true, dark;
  let id = 0, elapsed = 0, previous = 0, pos = 0, target = 0;
  const {sin, cos, PI} = Math;
  function layout() {
    width = hero.clientWidth; height = hero.clientHeight;
    const scale = Math.min(2, window.devicePixelRatio || 1);
    canvas.width = Math.round(width*scale);
    canvas.height = Math.round(height*scale);
    ctx.setTransform(scale,0,0,scale,0,0);
    mobile = width<=760;
    const frame = gallery.getBoundingClientRect();
    left = mobile ? -.16*width : frame.left - frame.width*.97;
    top = mobile ? frame.top - hero.getBoundingClientRect().top - 25 : 0;
    span = mobile ? width*1.33 : Math.min((width-left)*1.05,frame.width*3.55);
    const edge = document.querySelector('.intro-text').getBoundingClientRect().right;
    fade = Math.max(.08, (edge-left)/span);
    depth = mobile ? frame.height : height;
    draw();
  }
  function draw() {
    if (!span) return;
    const t = elapsed * .00031;
    ctx.clearRect(0,0,width,height);
    ctx.save();
    ctx.translate(left,top);
    ctx.lineCap = 'round';
    // A folded sheet of curves: the parameter varies along each rib.
    // Nothing from the portrait is sampled or painted onto this canvas.
    const start = mobile ? 0 : Math.min(.42, Math.max(.04,fade-.028));
    const colors = dark ? ['67,131,255','93,173,255','169,145,255'] :
                          ['60,82,240','23,107,249','112,70,229'];
    const makeInk = rgb=>{
      const g=ctx.createLinearGradient(0,0,span,0);
      const color=a=>'rgba('+rgb+','+a+')';
      g.addColorStop(0,color(mobile ? .78:0));
      g.addColorStop(start,color(mobile ? .86:0));
      g.addColorStop(start+.115,color(.9));
      g.addColorStop(.64,color(.95));g.addColorStop(1,color(.86));
      return g;
    };
    const hues=colors.map(makeInk);
    const count=mobile?56:86, steps=Math.min(208,Math.ceil(span/5));
    const phase=t*.68;
    const bend = (u,v)=>{
      const k=2*v-1, x=u*span;
      const a=2*PI*(1.14*u-.05*phase)+.09*sin(phase*.9);
      const xOffset=span*(.012*cos(5*u+phase+v*3)+.014*k*sin(a));
      const flow=.675-u*.36+.155*sin(7.55*u+.91+sin(phase)*.49)
                    +.03*cos(4*u+.55*t)+pos*.061*sin(2*PI*u);
      const curve=.182*k*cos(a+.76+.24*sin(t))+.075*sin(3.9*v+6.6*u+.5*sin(phase))
                   +.04*k*sin(13*u+t*.59);
      return [x+xOffset,(flow+curve)*depth];
    };
    for(let j=0;j<count;j++){
      const v=j/(count-1), edge=(j===0||j===count-1), rib=j%12===0;
      ctx.beginPath();
      for(let i=0;i<=steps;i++)ctx.lineTo(...bend(i/steps,v));
      ctx.strokeStyle=hues[v<.24?2:v<.7?0:1];
      ctx.lineWidth=edge?1.3:rib?1:.78;
      ctx.globalAlpha=edge ? .73:rib ? .54:.13+.23*sin(v*PI);
      ctx.stroke();
      if(rib){
        ctx.lineWidth=2.8;
        ctx.setLineDash([.01,35]);ctx.lineDashOffset=-elapsed*.005;
        ctx.globalAlpha=.84;ctx.stroke();ctx.setLineDash([]);
      }
    }
    ctx.strokeStyle=hues[0];ctx.lineWidth=.62;ctx.globalAlpha=.21;
    for(let i=1;i<52;i++){
      ctx.beginPath();
      for(let j=0;j<12;j++)ctx.lineTo(...bend(i/52,j/11));
      ctx.stroke();
    }

    ctx.restore();
  }
  function frame(now) {
    if (now-previous >= 1000/30 - 1) {
      elapsed += previous ? Math.min(70,now-previous) : 0;
      previous=now;
      pos += .09*(target-pos);
      draw();
    }
    id=requestAnimationFrame(frame);
  }
  function refresh() {
    cancelAnimationFrame(id);
    previous=0;
    const cn=document.documentElement.lang==='zh-CN';
    const hint = paused ? (cn?'播放背景动效':'Play background motion') : (cn?'暂停背景动效':'Pause background motion');
    control.setAttribute('aria-label',hint);
    control.title=hint;
    control.querySelector('use').setAttribute('href',paused?'#i-play':'#i-pause');
    dark=document.documentElement.dataset.theme==='dark';
    if (!visible || document.hidden || document.querySelector('dialog[open]')) return;
    draw();
    if (!paused) id=requestAnimationFrame(frame);
  }
  control.onclick=()=>{
    paused=!paused;
    try {localStorage.setItem('zl-motion',paused?'off':'on');} catch {}
    refresh();
  };
  hero.addEventListener('pointermove',e=>{
    if (!paused && e.pointerType==='mouse') target=(e.clientY-hero.getBoundingClientRect().top)/height*2-1;
  });
  hero.addEventListener('pointerleave',()=>{target=0;});
  reduced.addEventListener('change',()=>{paused=reduced.matches; refresh();});
  document.addEventListener('visibilitychange',refresh);
  window.addEventListener('zl-state',refresh);
  new ResizeObserver(layout).observe(hero);
  new IntersectionObserver(entries=>{visible=entries[0].isIntersecting;refresh();}).observe(hero);
  layout();
  refresh();
})();
