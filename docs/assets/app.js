(() => {
 const en=document.documentElement?.lang==="en";
 const $$ = (selector, root=document) => Array.from(root.querySelectorAll(selector));
 let opener = null;
 const reduced=matchMedia('(prefers-reduced-motion: reduce)');
 function closeSheet(sheet) { if (sheet?.open) sheet.close(); }
 for (const sheet of $$('dialog.sheet')) {
   sheet.addEventListener('close', () => { document.body.classList.remove('modal-open');  sheet.style.transform=''; opener?.focus(); opener=null; });
   sheet.addEventListener('click', e => { if(e.target===sheet) { const r=sheet.getBoundingClientRect(); if(e.clientY<r.top || e.clientX<r.left || e.clientX>r.right) closeSheet(sheet); } });
   for(const el of $$('[data-close-sheet], a',sheet)) el.addEventListener('click',()=>closeSheet(sheet));
   const top=sheet.querySelector('.sheet-top'); let start=null,dy=0;
   top.addEventListener('pointerdown',e=>{if(e.pointerType!=='touch'&&e.pointerType!=='pen')return; start=e.clientY;dy=0;top.setPointerCapture(e.pointerId);});
   top.addEventListener('pointermove',e=>{if(start===null)return;dy=Math.max(0,e.clientY-start);sheet.style.transform='translateY('+dy+'px)';});
   function release(){if(start===null)return;if(dy>75)closeSheet(sheet);else sheet.style.transform='';start=null;dy=0;}
   top.addEventListener('pointerup',release);top.addEventListener('pointercancel',()=>{start=null;dy=0;sheet.style.transform='';});
 }
 for (const trigger of $$('[data-open-sheet]')) trigger.addEventListener('click',e=>{const sheet=document.getElementById(trigger.dataset.openSheet);if(!sheet||sheet.open)return;e.preventDefault();opener=trigger;sheet.showModal();document.body.classList.add('modal-open');sheet.querySelector('.sheet-close')?.focus();});
 const indicator=document.querySelector('.refresh-indicator'), refreshText=indicator?.querySelector('.refresh-text');
 let start=null, pulling=false, distance=0;
 function refresh(){if(indicator){indicator.hidden=false;refreshText.textContent=(en?'Refreshing…':'Menyegarkan…');}location.reload();}
 $$('[data-refresh]').forEach(b=>b.addEventListener('click',refresh));
 document.addEventListener('touchstart',e=>{if(e.touches.length===1&&scrollY<=0&&!document.querySelector('dialog[open]')&&!document.querySelector('#menu-popover:not([hidden])')&&!e.target.closest('button,a,dialog,.bottom-nav,.menu-popover')){start={x:e.touches[0].clientX,y:e.touches[0].clientY};distance=0;pulling=false;}else start=null;},{passive:true});
 document.addEventListener('touchmove',e=>{if(!start)return;const dy=e.touches[0].clientY-start.y,dx=e.touches[0].clientX-start.x;if(dy<0||Math.abs(dx)>dy||scrollY>0){start=null;return;}if(dy>12){pulling=true;distance=dy;if(e.cancelable)e.preventDefault();indicator.hidden=false;refreshText.textContent=distance>=90?(en?'Release to refresh':'Lepaskan untuk menyegarkan'):(en?'Pull to refresh':'Tarik untuk menyegarkan');}},{passive:false});
 document.addEventListener('touchend',()=>{if(pulling&&distance>=90){refresh();return;}if(indicator)indicator.hidden=true;start=null;pulling=false;},{passive:true});
 document.addEventListener('touchcancel',()=>{start=null;pulling=false;if(indicator)indicator.hidden=true;},{passive:true});
 // One small same-origin public aggregate, maintained by the daily SEO workflow. No external API or personal data.
 const reviewLink=document.querySelector('.google-review');
 if(reviewLink){
   const app=document.querySelector('script[src*="assets/app.js"]');
   if(app){const url=new URL('review-summary.json',app.src);
     if(url.origin===location.origin)fetch(url,{credentials:'omit'}).then(r=>{if(!r.ok)throw Error('review summary');return r.json()}).then(data=>{
       const n=data.reviewCount,r=data.rating;const valid=Number.isInteger(n)&&n>=0&&((n===0&&r===null)||(n>0&&typeof r==='number'&&Number.isFinite(r)&&r>=1&&r<=5));
       if(!valid||data.profileUrl!==reviewLink.href||!/^\d{4}-\d{2}-\d{2}$/.test(data.checkedDate))return;
       reviewLink.dataset.reviewCount=String(n);reviewLink.dataset.reviewRating=r===null?'':String(r);
       if(n===0){reviewLink.querySelector('.review-value').textContent=(en?'0 reviews':'0 ulasan');reviewLink.querySelector('.review-label').textContent='Google';reviewLink.setAttribute('aria-label',(en?'Google reviews: no rating, 0 reviews':'Ulasan Google: belum ada rating, 0 ulasan'))}else{const rate=r.toLocaleString(en?'en-US':'id-ID',{minimumFractionDigits:1,maximumFractionDigits:1});reviewLink.querySelector('.review-value').textContent=rate+'/5';reviewLink.querySelector('.review-label').textContent=n.toLocaleString(en?'en-US':'id-ID')+(en?' reviews':' ulasan');reviewLink.setAttribute('aria-label',(en?'Google rating '+rate+' out of 5, '+n+' reviews':'Rating Google '+rate+' dari 5, '+n+' ulasan'))}
       reviewLink.title=(en?'Checked ':'Diperiksa ')+data.checkedDate;
     }).catch(()=>{});
   }
 }
 // Static article catalog is already generated and crawlable. Filter the existing DOM locally; no search requests or persistence.
 const blog=document.querySelector('[data-blog-feed]');
 if(blog){
   const controls=blog.querySelector('.blog-controls'),search=blog.querySelector('#article-search'),filter=blog.querySelector('.filterbar'),status=blog.querySelector('[role=status]');
   const cards=$$('.blog-grid:not(.blog-skeleton) .blog-card',blog),grid=blog.querySelector('.blog-grid:not(.blog-skeleton)');
   if(controls&&search&&filter&&status){
     controls.hidden=false;filter.hidden=false;let selected='';const cats=[...new Set(cards.map(c=>c.querySelector('.category')?.textContent.trim()).filter(Boolean))];
     function render(){const q=search.value.trim().toLocaleLowerCase(en?'en':'id');let visible=0;for(const c of cards){const category=c.querySelector('.category')?.textContent.trim();const show=(!selected||category===selected)&&(!q||c.textContent.toLocaleLowerCase(en?'en':'id').includes(q));c.hidden=!show;if(show)visible++}grid?.classList.toggle('filtered',Boolean(q||selected));status.textContent=visible+(en?(visible===1?' article found':' articles found'):' artikel ditemukan')+(visible?'':en?'. Try another search.':'. Coba kata pencarian lain.')}
     for(const category of ['',...cats]){const button=document.createElement('button');button.type='button';button.textContent=category||(en?'All':'Semua');button.setAttribute('aria-pressed',String(!category));button.addEventListener('click',()=>{selected=category;for(const b of filter.querySelectorAll('button'))b.setAttribute('aria-pressed',String(b===button));render()});filter.append(button)}
     search.addEventListener('input',render);render();
   }
   blog.setAttribute('aria-busy','false');
 }
 // Local accordion animation: semantic details, one bounded measured height transition, interruptible.
 const accordionStates=new WeakMap();
 for(const d of $$('.faq details')){const summary=d.querySelector('summary');summary?.addEventListener('click',e=>{
   if(reduced.matches||!d.animate)return;e.preventDefault();const old=accordionStates.get(d),next=old?!old.opening:!d.open,startHeight=d.getBoundingClientRect().height;old?.animation.cancel();d.style.height='auto';d.style.overflow='hidden';d.open=next;const targetHeight=d.getBoundingClientRect().height;d.open=true;d.style.height=startHeight+'px';
   const animation=d.animate([{height:startHeight+'px'},{height:targetHeight+'px'}],{duration:340,easing:'cubic-bezier(.22,.8,.24,1)',fill:'both'});const token={animation,opening:next};accordionStates.set(d,token);animation.onfinish=()=>{if(accordionStates.get(d)!==token)return;d.open=next;animation.cancel();d.style.height='';d.style.overflow='';accordionStates.delete(d)};
 })}
 // Immediate selected state on click, then follow visible section after scrolling.
 const home=document.querySelector('.practice-home');
 if(home){
   const nav=$$('.bottom-nav a[href^="./#"],.desktop-nav a[href^="./#"]');let lock=0;
   function pick(id){nav.forEach(a=>{if(a.hash==='#'+id)a.setAttribute('aria-current','location');else a.removeAttribute('aria-current')})}
   for(const a of nav)a.addEventListener('click',()=>{lock=performance.now()+650;pick(a.hash.slice(1))});
   for(const a of $$('#menu-popover a[href^="./#"],.hero-actions a[href^="#"],.actions a[href="#layanan"]'))a.addEventListener('click',()=>{if(a.hash){lock=performance.now()+650;pick(a.hash.slice(1))}});
   if(location.hash&&['#utama','#layanan','#kunjungan'].includes(location.hash))pick(location.hash.slice(1));
   if('IntersectionObserver' in window){const sections=[home.querySelector('.hero'),document.getElementById('layanan'),document.getElementById('kunjungan')].filter(Boolean);
     const observer=new IntersectionObserver(entries=>{if(performance.now()<lock)return;for(const entry of entries){if(entry.isIntersecting){const id=entry.target.classList.contains('hero')?'utama':entry.target.id;pick(id);}}},{rootMargin:'-18% 0px -56% 0px'});sections.forEach(s=>observer.observe(s));}
 }
})();

// Anchored navigation popover: nonmodal, interruptible compositor animation.
(() => {
 const trigger=document.querySelector('[data-menu-toggle]'),panel=document.getElementById('menu-popover');
 if(!trigger||!panel)return;
 const motion=matchMedia('(prefers-reduced-motion: reduce)');
 const controls=Array.from(panel.querySelectorAll('a[href],button'));
 let expanded=false,animation=null;
 const setExpanded=value=>{expanded=value;trigger.setAttribute('aria-expanded',String(value));trigger.classList.toggle('is-active',value);panel.inert=!value};
 function position(){
   const r=trigger.getBoundingClientRect(),viewport=document.documentElement.clientWidth,w=panel.offsetWidth;
   const left=Math.max(12,Math.min(viewport-w-12,r.right-w+5));
   panel.style.left=left+'px';panel.style.bottom=Math.max(12,innerHeight-r.top+9)+'px';
   panel.style.maxHeight=Math.max(52,r.top-18)+'px';
   panel.style.setProperty('--popover-origin',Math.min(w-12,Math.max(12,r.left+r.width/2-left))+'px');
 }
 function sample(){const c=getComputedStyle(panel);return {opacity:c.opacity,transform:c.transform==='none'?'translateY(0) scale(1)':c.transform}}
 function cancel(){if(animation){animation.onfinish=null;animation.cancel();animation=null}}
 function play(open,from){
   cancel();const end=open?{opacity:1,transform:'translateY(0) scale(1)'}:{opacity:0,transform:'translateY(9px) scale(.92)'};
   if(motion.matches||!panel.animate){panel.hidden=!open;return}
   const a=panel.animate([from,end],{duration:open?230:165,easing:open?'cubic-bezier(.22,.8,.25,1)':'cubic-bezier(.4,0,.7,1)',fill:'both'});animation=a;
   a.onfinish=()=>{if(animation!==a)return;animation=null;panel.hidden=!open;a.cancel()};
 }
 function open(keyboard=false){
   if(expanded)return;
   const from=panel.hidden?{opacity:0,transform:'translateY(9px) scale(.92)'}:sample();
   panel.hidden=false;position();setExpanded(true);play(true,from);
   if(keyboard)controls[0]?.focus({preventScroll:true});
 }
 function close(returnFocus=false){
   if(!expanded)return;
   const from=sample();setExpanded(false);play(false,from);
   if(returnFocus)trigger.focus({preventScroll:true});
 }
 trigger.addEventListener('click',e=>{if(expanded)close(true);else open(e.detail===0)});
 trigger.addEventListener('keydown',e=>{if(e.key==='ArrowDown'||e.key==='ArrowUp'){e.preventDefault();if(!expanded)open(true);(e.key==='ArrowUp'?controls.at(-1):controls[0])?.focus({preventScroll:true})}});
 document.addEventListener('pointerdown',e=>{if(expanded&&!panel.contains(e.target)&&!trigger.contains(e.target))close()},{passive:true});
 document.addEventListener('focusin',e=>{if(expanded&&!panel.contains(e.target)&&!trigger.contains(e.target))close()});
 document.addEventListener('keydown',e=>{if(expanded&&e.key==='Escape'){e.preventDefault();close(true)}});
 controls.forEach(el=>el.addEventListener('click',()=>close()));
 const resize=()=>{if(expanded)position()};window.addEventListener('resize',resize,{passive:true});window.visualViewport?.addEventListener('resize',resize,{passive:true});
 motion.addEventListener?.('change',()=>{if(motion.matches){cancel();panel.hidden=!expanded}});
 setExpanded(false);
})();

// First-visit static brand intro, then fade; never blocks input.
(() => {
 const reduced=matchMedia('(prefers-reduced-motion: reduce)');
 if(!document.body.classList.contains('practice-home'))return;
 if(reduced.matches||location.hash||document.visibilityState!=='visible')return;
 try{if(sessionStorage.getItem('practiceIntro3D'))return}catch{return}
 const started=performance.now(),img=new Image();
 img.src=new URL('icon.png?v=20261229square3d',document.currentScript.src);
 img.alt='';img.width=465;img.height=465;img.decoding='async';
 let cancelled=false,veil=null,timer=0;
 const finish=()=>{cancelled=true;veil?.remove();clearTimeout(timer);removeEventListener('pointerdown',finish,true);removeEventListener('keydown',finish,true);removeEventListener('wheel',finish,true);reduced.removeEventListener('change',finish)};
 addEventListener('pointerdown',finish,{capture:true,once:true,passive:true});addEventListener('keydown',finish,{capture:true,once:true});addEventListener('wheel',finish,{capture:true,once:true,passive:true});reduced.addEventListener('change',finish,{once:true});
 // Never cover content late on a slow/hidden tab or interrupt interaction.
 function run(){
   if(cancelled||reduced.matches||performance.now()-started>350||performance.now()>900||document.visibilityState!=='visible'||!img.naturalWidth){finish();return}
   try{sessionStorage.setItem('practiceIntro3D','1')}catch{finish();return}
   veil=document.createElement('div');veil.className='practice-intro';veil.setAttribute('aria-hidden','true');veil.append(img);
   document.body.append(veil);veil.addEventListener('animationend',e=>{if(e.target===veil)finish()});clearTimeout(timer);timer=setTimeout(finish,2550);
 }
 timer=setTimeout(finish,350);
 if(img.complete)run();else img.addEventListener('load',run,{once:true});
})();

// Brand watermark parallax: scroll-driven only, no perpetual animation or layout changes.
(() => {
 const body=document.body, reduced=matchMedia('(prefers-reduced-motion: reduce)');
 if(!body.matches('.practice-home,.practice-blog,.practice-article'))return;
 let limit=1,frame=0,enabled=false;
 const measure=()=>{limit=Math.max(1,document.documentElement.scrollHeight-innerHeight);schedule()};
 function paint(){frame=0;if(!enabled)return;const progress=Math.max(0,Math.min(1,scrollY/limit));
  body.style.setProperty('--brand-progress',progress.toFixed(5));
 }
 function schedule(){if(enabled&&!frame)frame=requestAnimationFrame(paint)}
 const observer='ResizeObserver' in window?new ResizeObserver(measure):null;
 function toggle(){enabled=!reduced.matches;
  if(enabled){measure();addEventListener('scroll',schedule,{passive:true});addEventListener('resize',measure,{passive:true});observer?.observe(body)}
  else{removeEventListener('scroll',schedule);removeEventListener('resize',measure);observer?.disconnect();if(frame)cancelAnimationFrame(frame);frame=0;body.style.removeProperty('--brand-progress')}
 }
 reduced.addEventListener('change',toggle);toggle();
})();


// Section-level reveal: progressive enhancement, never hide already visible content.
(() => {
 const reduced=matchMedia('(prefers-reduced-motion: reduce)');
 if(reduced.matches||!('IntersectionObserver' in window))return;
 const selector=document.body.classList.contains('practice-home')
   ?'main > section:not(.analytics-preference)'
   :document.body.classList.contains('practice-blog')?'.library-hero,.blog-grid:not(.blog-skeleton)':'';
 if(!selector)return; // Clinical article bodies are never gated by animation.
 const targets=[...document.querySelectorAll(selector)];let observer;
 const pending=new Set();
 function show(el,animate=true){
   observer?.unobserve(el);pending.delete(el);el.classList.remove('reveal-pending');
   if(animate&&!reduced.matches){
     el.classList.add('reveal-enter');
     const end=()=>el.classList.remove('reveal-enter');
     el.addEventListener('animationend',end,{once:true});setTimeout(end,1030);
   }else el.classList.remove('reveal-enter');
 }
 function restore(){for(const el of targets)show(el,false);observer?.disconnect()}
 try{
   observer=new IntersectionObserver(entries=>{for(const entry of entries)if(entry.isIntersecting)show(entry.target)},{threshold:0,rootMargin:'0px 0px -3% 0px'});
   for(const el of targets){
     if(el.getBoundingClientRect().top>=innerHeight+8&&!el.contains(document.activeElement)){
       pending.add(el);el.classList.add('reveal-pending');observer.observe(el);
     }
   }
   document.addEventListener('focusin',e=>{const el=e.target.closest?.('.reveal-pending,.reveal-enter');if(el)show(el,false)});
   addEventListener('hashchange',()=>{for(const el of pending){if(el.getBoundingClientRect().top<innerHeight)show(el,false)}});
   reduced.addEventListener('change',()=>{if(reduced.matches)restore()});
 }catch{restore()}
})();

// Native sharing and local, ephemeral appreciation: no storage, network or tracking.
(() => {
 if(!document.body.classList.contains('practice-article'))return;
 const en=document.documentElement?.lang==='en';
 const bar=document.querySelector('.article-engagement');
 const like=bar?.querySelector('[data-article-like]'),share=bar?.querySelector('[data-article-share]'),status=bar?.querySelector('.article-action-status');
 if(!bar||!like||!share||!status)return;
 const canonical=document.querySelector('link[rel="canonical"]')?.href;
 const title=document.querySelector('h1')?.textContent?.trim();
 if(!canonical||!title)return;
 let url;try{url=new URL(canonical);if(url.protocol!=='https:'||url.hostname!=='igustiindrakusuma.github.io'||!/^\/praktik-indrakusuma\/(?:en\/)?blog\/[a-z0-9-]+\.html$/.test(url.pathname))return;url.search='';url.hash=''}catch{return}
 function bump(button){button.classList.remove('is-bumping');requestAnimationFrame(()=>{button.classList.add('is-bumping');setTimeout(()=>button.classList.remove('is-bumping'),450)})}
 like.addEventListener('click',()=>{
   const next=like.getAttribute('aria-pressed')!=='true';
   like.setAttribute('aria-pressed',String(next));like.querySelector('span').textContent=next?(en?'Liked':'Disukai'):(en?'Like':'Suka');bump(like);
   status.textContent=next?(en?'Liked on this page.':'Disukai pada halaman ini.'):'';
 });
 share.addEventListener('click',async()=>{
   bump(share);status.textContent='';
   if(navigator.share){try{await navigator.share({title,url:url.href});return}catch(error){if(error?.name==='AbortError')return}}
   try{await navigator.clipboard.writeText(url.href);status.textContent=(en?'Article link copied.':'Tautan artikel disalin.')}
   catch{status.textContent=(en?'Copy the article link from your address bar.':'Salin tautan artikel dari bilah alamat browser.')}
 });
 bar.hidden=false;
})();

// Native navigation polish and smart return to top; no navigation interception or tracking.
(() => {
 const body=document.body,brand=document.querySelector('.header .brand');
 if(!body||!brand)return;
 const motion=matchMedia('(prefers-reduced-motion: reduce)');
 // The existing first-visit intro takes precedence over a native document crossfade.
 addEventListener('pagereveal',e=>{
   if(e.viewTransition&&(motion.matches||document.querySelector('.practice-intro')))e.viewTransition.skipTransition();
 });
 const button=document.createElement('button');
 button.type='button';button.className='back-to-top';button.textContent='↑';
 button.setAttribute('aria-label',document.documentElement?.lang==='en'?'Back to top':'Kembali ke atas');button.title=document.documentElement?.lang==='en'?'Back to top':'Kembali ke atas';
 button.setAttribute('aria-hidden','true');button.tabIndex=-1;button.inert=true;
 body.append(button);
 let frame=0,visible=false;
 function update(){
   frame=0;
   const next=scrollY>=Math.max(480,innerHeight*.9)||document.activeElement===button;
   if(next===visible)return;
   visible=next;button.toggleAttribute('data-visible',next);button.inert=!next;
   button.tabIndex=next?0:-1;button.setAttribute('aria-hidden',String(!next));
 }
 function schedule(){if(!frame)frame=requestAnimationFrame(update)}
 addEventListener('scroll',schedule,{passive:true});
 addEventListener('resize',schedule,{passive:true});
 addEventListener('pageshow',schedule,{passive:true});
 button.addEventListener('blur',schedule);
 button.addEventListener('click',()=>{
   brand.focus({preventScroll:true});
   window.scrollTo({top:0,behavior:motion.matches?'auto':'smooth'});
   schedule();
 });
 update();
})();
