const fs=require('node:fs'),vm=require('node:vm'),assert=require('node:assert/strict');
const css=fs.readFileSync('docs/assets/care-bento-v5.css','utf8');
const base=fs.readFileSync('docs/assets/style.css','utf8');
const code=fs.readFileSync('docs/assets/app.js','utf8').split('// Native navigation polish')[1].replace(/^.*\n/,'');
assert.match(base,/html\{scroll-behavior:smooth/);
assert.match(css,/::selection\{background:#235347;color:#fff\}/);
assert.match(css,/:focus-visible\{outline:3px solid #235347/);
assert.match(css,/@media\(prefers-reduced-motion:no-preference\)\{\s*@view-transition\{navigation:auto\}/);
assert.match(css,/animation-duration:240ms/);
assert.match(css,/\.back-to-top\{[^}]*width:46px;height:46px/);
assert.match(css,/\.back-to-top\{[^}]*visibility:hidden;pointer-events:none/);
assert.match(css,/@media\(prefers-reduced-motion:reduce\)\{\s*\.back-to-top\{transform:none!important;transition:none!important\}/);
function scenario({y=0,h=800,reduced=false,intro=false}={}){
 const attrs=new Map(),hooks=new Map(),buttonHooks=new Map(),frames=new Map();
 let index=0,scrolls=[],skips=0,focus=0;
 const button={attrs,setAttribute:(k,v)=>attrs.set(k,v),toggleAttribute:(k,v)=>v?attrs.set(k,''):attrs.delete(k),addEventListener:(k,f)=>buttonHooks.set(k,f)};
 const media={matches:reduced},body={append:node=>assert.equal(node,button)},doc={body,activeElement:null,createElement:tag=>(assert.equal(tag,'button'),button)};
 const brand={focus:opts=>{assert.equal(opts.preventScroll,true);focus++;doc.activeElement=brand}};
 doc.querySelector=s=>s==='.header .brand'?brand:s==='.practice-intro'&&intro?{}:null;
 const ctx={document:doc,innerHeight:h,scrollY:y,matchMedia:()=>media,window:{scrollTo:o=>{scrolls.push(o)}},
  addEventListener:(k,f,o)=>{hooks.set(k,f);if(k==='scroll')assert.equal(o.passive,true)},
  requestAnimationFrame:f=>{frames.set(++index,f);return index}};
 vm.runInNewContext(code,ctx);
 return {button,doc,ctx,attrs,media,scrolls,frames,focus:()=>focus,skips:()=>skips,
  reveal:()=>hooks.get('pagereveal')({viewTransition:{skipTransition:()=>skips++}}),
  scroll:y=>{ctx.scrollY=y;hooks.get('scroll')()},flush:()=>{for(const [i,f] of [...frames]){frames.delete(i);f()}},
  click:()=>buttonHooks.get('click')(),blur:()=>buttonHooks.get('blur')()};
}
const r=scenario();
assert.equal(r.attrs.get('aria-label'),'Kembali ke atas');assert.equal(r.button.tabIndex,-1);assert.equal(r.button.inert,true);
r.scroll(719);r.scroll(719);assert.equal(r.frames.size,1);r.flush();assert.equal(r.attrs.has('data-visible'),false);
r.scroll(720);r.flush();assert.equal(r.attrs.has('data-visible'),true);assert.equal(r.button.tabIndex,0);assert.equal(r.button.inert,false);
r.doc.activeElement=r.button;r.scroll(0);r.flush();assert.equal(r.attrs.has('data-visible'),true);
r.click();assert.equal(r.focus(),1);assert.equal(r.scrolls[0].top,0);assert.equal(r.scrolls[0].behavior,'smooth');r.flush();assert.equal(r.attrs.has('data-visible'),false);
r.reveal();assert.equal(r.skips(),0);
const reduced=scenario({y:900,reduced:true});assert.equal(reduced.attrs.has('data-visible'),true);reduced.click();assert.equal(reduced.scrolls[0].behavior,'auto');reduced.reveal();assert.equal(reduced.skips(),1);
const intro=scenario({intro:true});intro.reveal();assert.equal(intro.skips(),1);
const small=scenario({h:400,y:479});assert.equal(small.attrs.has('data-visible'),false);small.scroll(480);small.flush();assert.equal(small.attrs.has('data-visible'),true);
console.log('PASS six polish features: native scroll/crossfade, selection, focus, threshold/rAF, accessible return, reduced motion and intro priority.');
