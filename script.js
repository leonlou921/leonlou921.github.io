(() => {
  'use strict';
  const $ = (selector, root = document) => root.querySelector(selector);
  const all = (selector, root = document) => [...root.querySelectorAll(selector)];
  const html = document.documentElement;
  const zh = () => html.lang === 'zh-CN';
  const msg = (en, cn) => zh() ? cn : en;
  const icon = (button, id) => $('use', button).setAttribute('href', '#i-' + id);
  const save = (key, value) => { try { localStorage.setItem('zl-' + key, value); } catch {} };
  const label = (selector, en, cn) => all(selector).forEach(el => el.setAttribute('aria-label', msg(en, cn)));

  // Keep the originals intact. The same three URLs are used in both views.
  const photoDialog = $('#photo-dialog');
  const photos = [
    ['Zhenye Lou in the city', '娄臻烨在城市露台上'],
    ['Zhenye Lou at a research poster session', '娄臻烨在学术海报展示现场'],
    ['Zhenye Lou in the mountains', '娄臻烨在雪山前']
  ];
  let photo = 0;
  function displayPhoto(n) {
    photo = (n + photos.length) % photos.length;
    const number = String(photo + 1).padStart(2, '0');
    const url = 'assets/profile-' + number + '.jpg';
    $('.portrait').href = url;
    all('.portrait img,.large-photo img').forEach(img => {
      img.dataset.photo = photo;
      img.alt = msg(...photos[photo]);
      if (img.getAttribute('src') !== url) img.src = url;
    });
    all('.thumb').forEach((b, i) => b.setAttribute('aria-pressed', i === photo));
    all('.current').forEach(el => { el.textContent = number; });
    all('.progress').forEach(el => el.style.setProperty('--offset', (100 * photo) + '%'));
  }
  function openDialog(dialog) {
    const current = $('dialog[open]');
    if (current) current.close();
    dialog.showModal();
    dialog.scrollTop = 0;
    $('.close',dialog).focus({preventScroll:true});
    window.dispatchEvent(new Event('zl-state'));
  }
  all('dialog').forEach(dialog => {
    $('.close',dialog).onclick = () => dialog.close();
    dialog.addEventListener('click', event => {
      if (event.target !== dialog) return;
      const r = dialog.getBoundingClientRect();
      if (event.clientX < r.left || event.clientX > r.right || event.clientY < r.top || event.clientY > r.bottom) dialog.close();
    });
    dialog.addEventListener('close', () => window.dispatchEvent(new Event('zl-state')));
  });
  all('.prev').forEach(el => el.onclick = () => displayPhoto(photo - 1));
  all('.next').forEach(el => el.onclick = () => displayPhoto(photo + 1));
  all('.thumb').forEach(button => button.onclick = () => displayPhoto(Number(button.dataset.photoIndex)));
  let swipeTime = -1000;
  $('.portrait').onclick = event => {
    event.preventDefault();
    if (performance.now() - swipeTime > 350) openDialog(photoDialog);
  };
  [$('.gallery'),photoDialog].forEach(view => {
    view.addEventListener('keydown', event => {
      if (event.key === 'ArrowRight' || event.key === 'ArrowLeft') {
        event.preventDefault();
        displayPhoto(photo + (event.key === 'ArrowRight' ? 1 : -1));
      }
    });
    let start;
    view.addEventListener('touchstart', e => { start = e.touches.length === 1 ? e.touches[0] : null; }, {passive:true});
    view.addEventListener('touchend', e => {
      if (!start || e.touches.length) return;
      const dx = e.changedTouches[0].clientX - start.clientX;
      const dy = e.changedTouches[0].clientY - start.clientY;
      if (Math.abs(dx) > 40 && Math.abs(dx) > Math.abs(dy) * 1.5) {
        swipeTime = performance.now();
        displayPhoto(photo + (dx < 0 ? 1 : -1));
      }
      start = null;
    }, {passive:true});
  });

  // Project notes are linkable without requiring a server-side router.
  all('[data-open]').forEach(a => a.addEventListener('click', e => {
    if (e.metaKey || e.ctrlKey || e.shiftKey || e.altKey) return;
    e.preventDefault();
    openDialog(document.getElementById(a.dataset.open));
  }));
  all('[data-jump]').forEach(a => a.addEventListener('click',e=>{
    if(e.metaKey||e.ctrlKey||e.shiftKey||e.altKey)return;
    a.closest('dialog')?.close();
  }));
  const papers = all('.paper');
  // Counts in Figure 4 are examples, kept independent from the cohort means.
  const exemplars = {mets:[4,10,10],men:[6,8,8],gli:[6,9,9]};
  all('[data-case]').forEach(button => {
    button.onclick = () => {
      const key=button.dataset.case;
      const [base,ours,total] = exemplars[key];
      all('[data-case]').forEach(b => b.setAttribute('aria-pressed',b === button));
      $('.panels').dataset.example=key;
      $('[data-count=base]').textContent=base+' / '+total;
      $('[data-count=ours]').textContent=ours+' / '+total;
      $('[data-count=ref]').textContent=total;
    };
  });
  const search = $('#search');
  const index = papers.map(p=>({
    p, text:[...p.querySelectorAll('.authors,.one-liner,h3,.venue,.alias')].map(el=>el.textContent).concat($('template',p).content.textContent).join(' ').toLocaleLowerCase()
  }));
  let previousFilter = 'selected';
  search.addEventListener('input',()=>{
    const q = search.value.trim().toLocaleLowerCase();
    if(!q){filter(previousFilter);return;}
    if(!search.dataset.searching) previousFilter=$('[data-filter][aria-pressed=true]').dataset.filter;
    search.dataset.searching='1';
    const tokens=q.split(/\s+/);
    index.forEach(({p,text}) => {p.hidden=!tokens.every(word=>text.includes(word));});
    filters.forEach(el=>el.setAttribute('aria-pressed',el.dataset.filter==='all'));
    $('.empty').hidden=papers.some(p=>!p.hidden);
    $('.more').hidden=true;
  });
  $('.empty button').onclick=()=>{ filter(previousFilter); search.focus(); };
  all('.walk').forEach(walk => {
    const stages = all('.steps p',walk);
    const buttons = all('[data-step]',walk);
    buttons.forEach(button => button.addEventListener('click',()=>{
      buttons.forEach(b => b.setAttribute('aria-pressed',button === b));
      stages.forEach((stage,n) => { stage.hidden = n !== Number(button.dataset.step); });
    }));
  });

  const filters = all('[data-filter]');
  function filter(by) {
    search.value = ''; delete search.dataset.searching;
    $('.empty').hidden = true;
    filters.forEach(el => el.setAttribute('aria-pressed', el.dataset.filter === by));
    papers.forEach(p => {
      p.hidden = !(by === 'all' || p.dataset.kind === by || (by === 'selected' && p.classList.contains('selected')));
    });
    $('.more').hidden = by !== 'selected';
  }
  filters.forEach(el => { el.onclick = () => filter(el.dataset.filter); });
  $('.more').onclick = () => {
    const first = papers.find(p => p.hidden);
    filter('all');
    if (first) $('h3 a', first).focus({preventScroll:true});
  };
  filter('selected');
  function directLink() {
    const el = document.getElementById(location.hash.slice(1));
    if (el?.classList.contains('project-note')) openDialog(el);
    if (el?.classList.contains('paper') && el.hidden) {
      filter('all');
      el.scrollIntoView({block:'start',behavior:'instant'});
    }
  }
  directLink();
  window.addEventListener('hashchange', directLink);
  const cite = $('#cite-dialog');
  all('.pub-cite').forEach(button => {
    button.onclick = () => {
      $('pre',cite).textContent = $('template',button.closest('.paper')).content.textContent.trim();
      $('.copy span',cite).textContent = msg('Copy BibTeX','复制 BibTeX');
      openDialog(cite);
    };
  });
  $('.copy').onclick = async () => {
    const block = $('pre',cite);
    let copied = false;
    try {
      await navigator.clipboard.writeText(block.textContent);
      copied = true;
    } catch {
      const range = document.createRange();
      range.selectNodeContents(block);
      const selection = window.getSelection();
      selection.removeAllRanges();
      selection.addRange(range);
      try { copied = document.execCommand('copy'); } catch {}
    }
    $('.copy span',cite).textContent = copied ? msg('Copied','已复制') : msg('Selected — press Ctrl/Cmd+C','已选中，请按 Ctrl/Cmd+C 复制');
  };

  const nav = $('#nav'), menu = $('#menu');
  function showMenu(visible) {
    nav.classList.toggle('visible', visible);
    menu.setAttribute('aria-expanded', visible);
    icon(menu, visible ? 'close' : 'menu');
    label('#menu', visible ? 'Close menu' : 'Open menu', visible ? '关闭菜单' : '打开菜单');
  }
  menu.onclick = event => {
    showMenu(!nav.classList.contains('visible'));
    if (!event.detail && nav.classList.contains('visible')) $('a',nav).focus();
  };
  document.addEventListener('click', event => {
    if (nav.classList.contains('visible') && !menu.contains(event.target)) showMenu(false);
  });
  document.addEventListener('focusin', e => {
    if (nav.classList.contains('visible') && !e.target.closest('.mast')) showMenu(false);
  });
  window.addEventListener('keydown', e => {
    if (e.key === 'Escape' && nav.classList.contains('visible')) {showMenu(false);menu.focus();}
  });
  const links = all('a', nav);
  let section;
  function sectionChanged() {
    const line = $('.mast').offsetHeight + Math.min(150, innerHeight * .2);
    const active = links.filter(a => $(a.hash).getBoundingClientRect().top <= line).pop() || links[0];
    if (section === active) return;
    section = active;
    links.forEach(a => a === active ? a.setAttribute('aria-current', 'location') : a.removeAttribute('aria-current'));
  }
  window.addEventListener('scroll',sectionChanged,{passive:true});
  window.addEventListener('resize', () => {if (innerWidth>760) showMenu(false);sectionChanged();});
  function themeChanged() {
    const dark = html.dataset.theme === 'dark';
    icon($('#theme'), dark ? 'sun' : 'moon');
    label('#theme', dark ? 'Use light theme' : 'Use dark theme', dark ? '切换浅色模式' : '切换深色模式');
    $('meta[name="theme-color"]').content = dark ? '#0e1117' : '#ffffff';
    window.dispatchEvent(new Event('zl-state'));
  }
  function languageChanged() {
    search.placeholder = msg('Search all papers','搜索全部论文');
    search.setAttribute('aria-label', search.placeholder);
    label('#language', '切换到中文', 'Switch to English');
    label('.close','Close','关闭');
    label('.prev','Previous photo','上一张照片');
    label('.next','Next photo','下一张照片');
    label('.portrait','View original photo','查看完整原图');
    label('.nav-links','Main navigation','主导航');
    all('.cv').forEach(a => a.href = 'assets/Zhenye-Lou-CV' + (zh() ? '-zh' : '') + '.pdf');
    document.title = msg('Zhenye Lou · 娄臻烨 — Multimodal Creative Agents & AI4Health','娄臻烨 · Zhenye Lou — 多模态创作 Agent 与 AI4Health');
    showMenu(false);
    displayPhoto(photo);
    themeChanged();
    sectionChanged();
  }
  $('#theme').onclick = () => {
    html.dataset.theme = html.dataset.theme === 'dark' ? 'light' : 'dark';
    save('theme',html.dataset.theme);
    themeChanged();
  };
  $('#language').onclick = () => {
    const top = $('.mast').offsetHeight;
    const anchor = all('main section,.paper:not([hidden]),.position,footer').filter(el=>el.getBoundingClientRect().top <= top + 24).pop();
    const y = anchor?.getBoundingClientRect().top;
    html.lang = zh() ? 'en' : 'zh-CN';
    save('language',zh() ? 'zh' : 'en');
    try {
      const url = new URL(location.href);
      url.searchParams.set('lang',zh() ? 'zh' : 'en');
      history.replaceState(null,'',url);
    } catch {}
    languageChanged();
    if (anchor) window.scrollBy({top:anchor.getBoundingClientRect().top - y,behavior:'instant'});
  };
  languageChanged();
})();
