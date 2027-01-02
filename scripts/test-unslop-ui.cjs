'use strict';
// Optional developer browser QA; no dependency loaded by the public site.
const assert=require('node:assert/strict'),fs=require('node:fs'),path=require('node:path'),http=require('node:http');
const {chromium}=require(process.env.PRAKTIK_PLAYWRIGHT_PATH||'playwright');
const root=path.join(__dirname,'../docs'),types={'.html':'text/html','.css':'text/css','.js':'text/javascript','.json':'application/json','.png':'image/png','.webp':'image/webp','.svg':'image/svg+xml'};
const server=http.createServer((q,r)=>{let file=path.resolve(root,'.'+new URL(q.url,'http://localhost').pathname);if(!file.startsWith(root+'/')&&file!==root){r.writeHead(404).end();return}try{if(fs.statSync(file).isDirectory())file=path.join(file,'index.html');r.setHeader('Content-Type',types[path.extname(file)]||'text/plain');r.end(fs.readFileSync(file))}catch{r.writeHead(404).end()}});
(async()=>{await new Promise(ok=>server.listen(0,'127.0.0.1',ok));const base='http://127.0.0.1:'+server.address().port;
const browser=await chromium.launch({headless:true,...(process.env.PRAKTIK_CHROMIUM_PATH?{executablePath:process.env.PRAKTIK_CHROMIUM_PATH}:{})});try{
 const paths=['/','/blog/','/blog/mata-merah-dan-belekan.html','/en/','/en/blog/','/en/blog/nausea-phone-car.html'];
 const count=JSON.parse(fs.readFileSync(path.join(root,'blog/articles.json'),'utf8')).length;
 for(const width of [320,390,768,1024,1280,1440]){
  for(const url of paths){
   const page=await browser.newPage({viewport:{width,height:844},reducedMotion:'reduce'}),errors=[],external=[],bad=[];
   await page.route('**/*',r=>{if(r.request().url().startsWith(base))return r.continue();external.push(r.request().url());return r.abort()});
   page.on('pageerror',e=>errors.push(e.message));page.on('response',r=>{if(r.status()>=400)bad.push(r.url())});
   await page.goto(base+url);await page.waitForFunction(()=>!!document.querySelector('main h1'));
   if(url==='/'){const no=page.locator('[data-analytics=no]');if(await no.isVisible())await no.click();assert(await page.locator('#analytics-preference').isHidden());}
   const facts=await page.evaluate(()=>({overflow:document.documentElement.scrollWidth-innerWidth,h1:document.querySelectorAll('h1').length,nav:document.querySelector('.bottom-nav')?.getBoundingClientRect().width,cta:document.querySelector('.header-cta')?.getBoundingClientRect().height,header:document.querySelector('.header')?.getBoundingClientRect().height,canonical:document.querySelector('link[rel=canonical]')?.href}));
   assert(facts.overflow<=1,JSON.stringify({width,url,facts}));assert.equal(facts.h1,1);assert(facts.nav<=width&&facts.nav>0);assert(facts.cta>=44||width===320);assert(facts.header>0);assert(facts.canonical.includes('igustiindrakusuma.github.io/praktik-indrakusuma/'));
   if(url==='/'){assert.equal(await page.locator('.latest-card').count(),3);assert((await page.locator('.fee-card').textContent()).includes('Identitas diri'));assert(!/Rp\s*50[.,]?000/i.test(await page.locator('body').textContent()));assert.equal(await page.locator('.header-cta').getAttribute('href'),'https://ig.me/m/dokterindrakusuma');}
   if(url==='/blog/'||url==='/en/blog/'){
    const grid=await page.evaluate(()=>{const grid=document.querySelector('.blog-grid:not(.blog-skeleton)'),cards=[...grid.querySelectorAll('.blog-card')];return{cols:getComputedStyle(grid).gridTemplateColumns.split(' ').length,first:cards.slice(0,3).map(c=>{const b=c.getBoundingClientRect(),i=c.querySelector('img').getBoundingClientRect(),a=c.querySelector('.article-action').getBoundingClientRect();return{x:b.x,y:b.y,w:b.width,h:b.height,iw:i.width,ih:i.height,action:a.bottom,span:getComputedStyle(c).gridColumn}})}});
    const cols=width>1050?3:width>640?2:1;assert.equal(grid.cols,cols);
    for(const c of grid.first){assert(Math.abs(c.iw/c.ih-1.5)<.03);assert(!c.span.includes('span 2'));assert(Math.abs(c.w-grid.first[0].w)<=1);}
    for(const c of grid.first.slice(0,cols)){assert(Math.abs(c.y-grid.first[0].y)<=1);assert(Math.abs(c.h-grid.first[0].h)<=1);assert(Math.abs(c.action-grid.first[0].action)<=1);}
   }
   if(url==='/blog/'){
    assert.equal(await page.locator('.blog-grid:not(.blog-skeleton) .blog-card').count(),count);
    const search=page.locator('#article-search');await search.fill('mata merah');assert.equal(await page.locator('.blog-grid:not(.blog-skeleton) .blog-card:visible').count(),1);await search.clear();assert.equal(await page.locator('.blog-grid:not(.blog-skeleton) .blog-card:visible').count(),count);
    await page.getByRole('button',{name:'Kesehatan mata',exact:true}).click();assert.equal(await page.locator('.blog-grid:not(.blog-skeleton) .blog-card:visible').count(),1);
    await page.getByRole('button',{name:'Semua',exact:true}).click();assert.equal(await page.locator('.blog-grid:not(.blog-skeleton) .blog-card:visible').count(),count);
   }
   if(url.includes('mata-merah')||url.includes('nausea-phone-car')){assert(await page.locator('.reader-sources').first().isVisible());const like=page.locator('[data-article-like]');await like.click();assert.equal(await like.getAttribute('aria-pressed'),'true');await like.click();assert.equal(await like.getAttribute('aria-pressed'),'false');}
   const lang=page.locator('.language-switch');assert(await lang.isVisible());assert((await lang.boundingBox()).width>=44);assert((await lang.boundingBox()).height>=44);
   assert(await lang.getAttribute('href'));if(url.startsWith('/en/')){assert.equal(await page.locator('html').getAttribute('lang'),'en');assert.equal(await lang.innerText(),'ID');assert.equal(await page.locator('script[src*="analytics.js"]').count(),0);}else{assert.equal(await lang.innerText(),'EN');}
   if(url==='/en/blog/'){assert.equal(await page.locator('.blog-grid:not(.blog-skeleton) .blog-card').count(),count);await page.locator('#article-search').fill('nausea');assert((await page.locator('.blog-grid:not(.blog-skeleton) .blog-card:visible').count())>=1);assert((await page.locator('.result-count').textContent()).includes('articles found'));}
   if(url==='/en/'){assert.equal(await page.locator('.latest-card').count(),3);assert((await page.locator('.fee-card').textContent()).includes('Identification'));assert(!/Rp\s*50[.,]?000/i.test(await page.locator('body').textContent()));}
   const loaded=await page.evaluate(async()=>{for(const i of document.images){if(i.loading==='lazy')i.loading='eager'}await Promise.all([...document.images].map(i=>i.decode().catch(()=>{})));return [...document.images].filter(i=>i.getClientRects().length&&!i.naturalWidth).map(i=>i.src)});
   assert.deepEqual(loaded,[]);assert.deepEqual(errors,[]);assert.deepEqual(bad,[]);assert.deepEqual(external,[]);
   await page.close();
  }console.log('PASS responsive, controls, local search, consent, images, no remote traffic:',width)
 }
 const page=await browser.newPage({viewport:{width:1440,height:950},reducedMotion:'no-preference'});
 await page.route('**/*',r=>r.request().url().startsWith(base)?r.continue():r.abort());await page.goto(base+'/');await page.waitForTimeout(2500);
 const no=page.locator('[data-analytics=no]');if(await no.isVisible())await no.click();
 const menu=page.locator('.bottom-nav button[aria-controls="menu-popover"]'),panel=page.locator('#menu-popover');await menu.click();await panel.waitFor({state:'visible'});await page.keyboard.press('Escape');await panel.waitFor({state:'hidden'});
 const faq=page.locator('.faq details').first(),summary=faq.locator('summary');await summary.evaluate(n=>n.scrollIntoView({block:'center',behavior:'instant'}));await page.waitForTimeout(1000);await summary.click();await page.waitForFunction(()=>document.querySelector('.faq details').open);await page.waitForTimeout(450);assert(await faq.evaluate(e=>e.open));await summary.click();await page.waitForFunction(()=>!document.querySelector('.faq details').open);assert(!await faq.evaluate(e=>e.open));
 const samples=await page.evaluate(()=>new Promise(resolve=>{let start=null,previous=null,frames=[];const tick=t=>{if(start===null)start=t;if(previous!==null)frames.push(t-previous);previous=t;window.scrollTo({top:Math.min(document.documentElement.scrollHeight-innerHeight,(t-start)*1.7),behavior:'instant'});if(t-start<650)requestAnimationFrame(tick);else resolve(frames)};requestAnimationFrame(tick)}));
 const sorted=samples.slice().sort((a,b)=>a-b),p95=sorted[Math.ceil(sorted.length*.95)-1];assert(samples.length>=15);console.log('PASS native FAQ/menu motion; local Chromium scroll frame p95 '+p95.toFixed(1)+'ms, '+samples.length+' sample intervals (not universal FPS guarantee)');
 await page.close();
}finally{await browser.close();server.close()}})().catch(e=>{console.error(e.stack);server.close();process.exitCode=1});
