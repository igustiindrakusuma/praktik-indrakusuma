/* Progressive enhancement of the static crawlable article links: no network or persistence. */
(function () {
  'use strict';
  const feed = document.querySelector('[data-blog-feed]');
  if (!feed || !window.matchMedia || !window.MutationObserver) return;
  const grid = feed.querySelector('.blog-grid:not(.blog-skeleton)');
  const bar = feed.querySelector('[data-magazine-toolbar]');
  const nav = feed.querySelector('[data-magazine-pagination]');
  if (!grid || !bar || !nav) return;
  const cards = Array.from(grid.querySelectorAll(':scope > .blog-card'));
  const toggle = bar.querySelector('[data-magazine-toggle]');
  const prev = nav.querySelector('[data-magazine-prev]');
  const next = nav.querySelector('[data-magazine-next]');
  const count = nav.querySelector('[data-magazine-count]');
  if (!toggle || !prev || !next || !count || !cards.length) return;
  const small = matchMedia('(max-width: 767px)');
  const reduced = matchMedia('(prefers-reduced-motion: reduce)');
  let index = 0, list = false, sheet = null, underlay = null, turn = null;
  let visible = () => cards.filter(c => !c.hidden);
  const pageSize = () => small.matches ? 1 : 2;
  const blank = document.createElement('div');
  blank.className = 'magazine-blank';
  blank.hidden = true;
  blank.setAttribute('aria-hidden','true');
  blank.textContent = 'CATATAN KESEHATAN · DR. INDRAKUSUMA';
  grid.append(blank);
  function clearTurn() {
    const a = turn; turn = null;
    if (a) { a.onfinish = null; a.oncancel = null; a.cancel(); }
    if (sheet) { sheet.remove(); sheet = null; }
    if (underlay) { underlay.remove(); underlay = null; }
    grid.classList.toggle('magazine-turning',false);
  }
  function resetHeight() { grid.style.minHeight = ''; }
  function render() {
    const results = visible(), n = pageSize();
    index = Math.min(Math.max(0, index), Math.max(0, Math.floor((results.length-1)/n)*n));
    if (list) index = 0;
    grid.classList.toggle('magazine-mode', !list && results.length>0);
    cards.forEach(card => {
      const p = results.indexOf(card)-index;
      card.classList.toggle('magazine-offstage', !list && (p<0 || p>=n));
      card.classList.toggle('magazine-left', !list && p===0);
      card.classList.toggle('magazine-right', !list && p===1);
    });
    blank.hidden = list || small.matches || results.length===0 || results.length-index>=2;
    nav.hidden = list || results.length===0;
    toggle.setAttribute('aria-pressed', String(list));
    toggle.textContent = list ? 'Buka majalah' : 'Tampilkan daftar';
    prev.disabled = index===0;
    next.disabled = index+n>=results.length;
    count.textContent = results.length ? 'Halaman '+(index+1)+(n===2 && index+1<results.length ? '–'+(index+2) : '')+' dari '+results.length : 'Tidak ada artikel';
  }
  function paper(card) {
    const el = document.createElement('div');
    el.className = 'blog-card'+(card && card.classList.contains('has-image')?' has-image':'');
    if (card) for (const child of card.children) el.append(child.cloneNode(true));
    else el.textContent = 'CATATAN KESEHATAN';
    return el;
  }
  function flip(direction) {
    if (list || turn) return;
    const results = visible(), n = pageSize(), target = index+direction*n;
    if (target<0 || target>=results.length) return;
    const from = results[index+(direction>0 ? n-1 : 0)];
    const to = results[target+(direction>0 ? 0 : n-1)];
    // Keep page controls stable even when the next spread has shorter text.
    grid.style.minHeight = grid.offsetHeight+'px';
    // Only the temporary noninteractive paper layer rotates. The catalogue itself never animates layout.
    if (!reduced.matches && typeof grid.animate==='function' && from) {
      if(n===2) {
        // The book's other old page remains stationary until the sheet finishes turning.
        underlay = document.createElement('div');
        underlay.className = 'magazine-underlay '+(direction>0?'magazine-underlay-left':'magazine-underlay-right');
        underlay.setAttribute('aria-hidden','true');underlay.inert = true;
        const oldOpposite = paper(results[index+(direction>0?0:1)]);
        oldOpposite.classList.toggle('magazine-left',direction>0);
        oldOpposite.classList.toggle('magazine-right',direction<0);
        underlay.append(oldOpposite);grid.append(underlay);
      }
      sheet = document.createElement('div');
      sheet.className = 'magazine-sheet '+(direction>0?'magazine-forward':'magazine-backward');
      sheet.setAttribute('aria-hidden','true');sheet.inert = true;
      const front = document.createElement('div');front.className = 'magazine-face';front.append(paper(from));
      const back = document.createElement('div');back.className = 'magazine-face magazine-face-back';back.append(paper(to));
      sheet.append(front,back);grid.append(sheet);
    }
    index = target;render();
    grid.style.minHeight = grid.offsetHeight+'px';
    if (sheet) {
      grid.classList.toggle('magazine-turning',true);
      try {
        turn = sheet.animate([{transform:'perspective(1500px) rotateY(0deg)'},{transform:'perspective(1500px) rotateY('+(direction>0?'-180':'180')+'deg)'}],{duration:560,easing:'cubic-bezier(.25,.65,.25,1)',fill:'forwards'});
        turn.onfinish = clearTurn;
        turn.oncancel = clearTurn;
      } catch (_) { clearTurn(); }
    }
  }
  toggle.addEventListener('click',()=>{clearTurn();resetHeight();list=!list;index=0;render()});
  prev.addEventListener('click',()=>flip(-1));
  next.addEventListener('click',()=>flip(1));
  feed.addEventListener('keydown',e=>{
    if(list || ![grid,nav].some(el=>el.contains(e.target)))return;
    if(e.key==='ArrowLeft'||e.key==='ArrowRight'){e.preventDefault();flip(e.key==='ArrowRight'?1:-1)}
  });
  let start=null,suppressUntil=0;
  grid.addEventListener('pointerdown',e=>{if(!list&&e.isPrimary&&e.pointerType!=='mouse')start={x:e.clientX,y:e.clientY,id:e.pointerId}});
  grid.addEventListener('pointercancel',()=>{start=null});
  grid.addEventListener('pointerup',e=>{
    if(!start||start.id!==e.pointerId)return;
    const dx=e.clientX-start.x,dy=e.clientY-start.y;start=null;
    if(Math.abs(dx)>48&&Math.abs(dx)>Math.abs(dy)*1.5){suppressUntil=performance.now()+450;flip(dx<0?1:-1)}
  });
  grid.addEventListener('click',e=>{if(performance.now()<suppressUntil){e.preventDefault();e.stopPropagation()}},true);
  // Existing filter/search sets hidden on static cards. Reset to the first matching spread.
  const observer = new MutationObserver(()=>{clearTurn();resetHeight();index=0;render()});
  cards.forEach(c=>observer.observe(c,{attributes:true,attributeFilter:['hidden']}));
  const resize = ()=>{clearTurn();resetHeight();index=Math.floor(index/pageSize())*pageSize();render()};
  if(small.addEventListener){small.addEventListener('change',resize);reduced.addEventListener('change',clearTurn)}
  else {small.addListener(resize);reduced.addListener(clearTurn)}
  let lastWidth=window.innerWidth;
  window.addEventListener('resize',()=>{if(window.innerWidth!==lastWidth){lastWidth=window.innerWidth;resize()}});
  bar.hidden = false;render();
}());
