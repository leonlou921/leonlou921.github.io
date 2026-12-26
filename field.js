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
    const grad = ctx.createLinearGradient(0,0,span,0);
    const ink = dark ? '105,151,255' : '26,80,245';
    const stops = mobile ? [[0,.45],[.25,1],[.76,.96],[1,.75]] :
      [[0,0],[Math.max(0,fade-.04),0],[fade,.055],[fade+.10,.94],[.78,1],[1,.95]];
    stops.forEach(([at,alpha])=>grad.addColorStop(at,'rgba('+ink+','+alpha+')'));
    ctx.strokeStyle=grad;
    const steps = Math.min(260, Math.ceil(span/4));
    const count = mobile ? 64 : 91;
    for (let j = 0; j<count; j++) {
      const v = j / (count - 1);
      const k = v * 2 - 1;
      const theta = v * PI;
      const front = .5 + .5*cos(theta*2 + t*.53);
      const weight = (1.16 - .46*front) * (mobile ? .87 : 1);
      ctx.lineWidth = weight * 1.25;
      ctx.setLineDash([.01,3.65+.97*front]);
      ctx.lineDashOffset = -elapsed*.004 + k*18;
      ctx.globalAlpha = .29 + .52*(1-front);
      ctx.beginPath();
      for (let i=0;i<=steps;i++) {
        const u=i/steps;
        const phase = 9.6*u + .36*sin(t*.78) + 1.14;
        const high = sin(phase + .65*k + .1*cos(t));
        const fold = k*.14*cos(phase + .3) + .085*sin(theta*1.68 + u*5.6 + .6*sin(t));
        const ripple = .044 * sin(14*u + theta*1.7 + t*.47);
        const center = .66 - .24*u + high*.146;
        const y = (center + fold + ripple + pos*.052*sin(u*PI*1.6+theta) + .03*cos(t*.9+u*7))*depth;
        const x = span*(u + .032*k*cos(phase + theta) + .014*cos(phase+t+theta));
        ctx.lineTo(x,y);
      }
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
