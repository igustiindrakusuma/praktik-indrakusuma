(() => {
 const $$ = (selector, root=document) => Array.from(root.querySelectorAll(selector));
 let opener = null;
 function closeSheet(sheet) { if (sheet?.open) sheet.close(); }
 for (const sheet of $$('dialog.sheet')) {
   sheet.addEventListener('close', () => { document.body.classList.remove('modal-open'); sheet.style.transform=''; opener?.focus(); opener=null; });
   sheet.addEventListener('click', e => { if(e.target===sheet) { const r=sheet.getBoundingClientRect(); if(e.clientY<r.top || e.clientX<r.left || e.clientX>r.right) closeSheet(sheet); } });
   for(const el of $$('[data-close-sheet], a',sheet)) el.addEventListener('click',()=>closeSheet(sheet));
   const top=sheet.querySelector('.sheet-top'); let start=null,dy=0;
   top.addEventListener('pointerdown',e=>{if(e.pointerType!=='touch'&&e.pointerType!=='pen')return; start=e.clientY;dy=0;top.setPointerCapture(e.pointerId);});
   top.addEventListener('pointermove',e=>{if(start===null)return;dy=Math.max(0,e.clientY-start);sheet.style.transform='translateY('+dy+'px)';});
   function release(){if(start===null)return;if(dy>75)closeSheet(sheet);else sheet.style.transform='';start=null;dy=0;}
   top.addEventListener('pointerup',release);top.addEventListener('pointercancel',()=>{start=null;dy=0;sheet.style.transform='';});
 }
 for (const trigger of $$('[data-open-sheet]')) trigger.addEventListener('click',()=>{const sheet=document.getElementById(trigger.dataset.openSheet);if(!sheet||sheet.open)return;opener=trigger;sheet.showModal();document.body.classList.add('modal-open');sheet.querySelector('.sheet-close').focus();});
 const indicator=document.querySelector('.refresh-indicator'), refreshText=indicator?.querySelector('.refresh-text');
 let start=null, pulling=false, distance=0;
 function refresh(){if(indicator){indicator.hidden=false;refreshText.textContent='Menyegarkan…';}location.reload();}
 $$('[data-refresh]').forEach(b=>b.addEventListener('click',refresh));
 document.addEventListener('touchstart',e=>{if(e.touches.length===1&&scrollY<=0&&!document.querySelector('dialog[open]')&&!e.target.closest('button,a,dialog,.bottom-nav')){start={x:e.touches[0].clientX,y:e.touches[0].clientY};distance=0;pulling=false;}else start=null;},{passive:true});
 document.addEventListener('touchmove',e=>{if(!start)return;const dy=e.touches[0].clientY-start.y,dx=e.touches[0].clientX-start.x;if(dy<0||Math.abs(dx)>dy||scrollY>0){start=null;return;}if(dy>12){pulling=true;distance=dy;if(e.cancelable)e.preventDefault();indicator.hidden=false;refreshText.textContent=distance>=90?'Lepaskan untuk menyegarkan':'Tarik untuk menyegarkan';}},{passive:false});
 document.addEventListener('touchend',()=>{if(pulling&&distance>=90){refresh();return;}if(indicator)indicator.hidden=true;start=null;pulling=false;},{passive:true});
 document.addEventListener('touchcancel',()=>{start=null;pulling=false;if(indicator)indicator.hidden=true;},{passive:true});
 const blog=document.querySelector('[data-blog-feed]');
 if(blog){
   const grid=blog.querySelector('.blog-grid:not(.blog-skeleton)'), skeleton=blog.querySelector('.blog-skeleton'), empty=blog.querySelector('.blog-empty'), status=blog.querySelector('[role=status]');
   async function loadArticles(){
     const hasStatic=grid.children.length>0;skeleton.hidden=hasStatic;grid.hidden=!hasStatic;empty.hidden=true;blog.setAttribute('aria-busy','true');status.textContent='Memuat artikel…';
     try{const response=await fetch('articles.json',{cache:'no-cache'});if(!response.ok)throw Error('Tidak dapat memuat artikel');const articles=await response.json();if(!Array.isArray(articles))throw Error('Format artikel tidak valid');
       grid.replaceChildren();
       for(const item of articles){if(!/^[a-z0-9-]+\.html$/.test(item.href))continue;const a=document.createElement('a');a.className='blog-card';a.href=item.href;for(const [tag,cls,value] of [['p','category',item.category],['h3','',item.title],['p','',item.excerpt],['span','text-link','Baca artikel →']]){const el=document.createElement(tag);el.className=cls;el.textContent=value;a.append(el);}grid.append(a);}
       if(grid.children.length){grid.hidden=false;status.textContent='Artikel tersedia';}else{empty.hidden=false;status.textContent='Belum ada artikel yang diterbitkan';}
     }catch(e){if(grid.children.length){grid.hidden=false;status.textContent='Menampilkan daftar artikel tersimpan';}else{empty.hidden=false;empty.querySelector('h3').textContent='Artikel belum dapat dimuat';empty.querySelector('p').textContent='Coba segarkan halaman untuk memuat lagi.';status.textContent='Pemuatan gagal';}}
     finally{skeleton.hidden=true;blog.setAttribute('aria-busy','false');}
   }
   loadArticles();
 }
 // Highlight the section actually in view on the homepage.
 const home=document.querySelector('.hero');
 if(home&&'IntersectionObserver' in window){
  const dock=$$('.bottom-nav a[href^="./#"]');const sections=[home,document.getElementById('layanan'),document.getElementById('kunjungan')].filter(Boolean);
  const observer=new IntersectionObserver(entries=>{for(const entry of entries){if(entry.isIntersecting){const id=entry.target===home?'utama':entry.target.id;dock.forEach(a=>{if(a.hash==='#'+id)a.setAttribute('aria-current','location');else a.removeAttribute('aria-current');});}}},{rootMargin:'-20% 0px -60% 0px'});
  sections.forEach(s=>observer.observe(s));
 }
})();