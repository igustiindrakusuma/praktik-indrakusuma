const assert=require('node:assert/strict'), fs=require('node:fs'), vm=require('node:vm');
const code=fs.readFileSync('docs/assets/magazine.js','utf8');
class E{
 constructor(){this.children=[];this.listeners={};this.classes=new Set();this.style={};this.offsetHeight=719;this.classList={contains:n=>this.classes.has(n),toggle:(n,b)=>b?this.classes.add(n):this.classes.delete(n)};this.hidden=false;this.attrs={}}
 append(...c){this.children.push(...c);c.forEach(x=>x.parent=this)}
 remove(){this.parent.children=this.parent.children.filter(c=>c!==this)}
 setAttribute(k,v){this.attrs[k]=v}
 addEventListener(k,f){this.listeners[k]=f}
 fire(k,e={}){this.listeners[k]?.(e)}
 querySelector(s){return this.nodes?.[s]||null}
 querySelectorAll(){return this.cards}
 contains(t){return this===t||this.children.includes(t)}
 cloneNode(){return new E()}
 animate(){const a={cancel(){}};this.animation=a;return a}
}
const feed=new E(),grid=new E(),bar=new E(),nav=new E(),toggle=new E(),prev=new E(),next=new E(),count=new E();
const cards=Array.from({length:5},()=>new E());cards.forEach(x=>{x.append(new E());x.classes.add('has-image')});grid.cards=cards;grid.append(...cards);
feed.nodes={'.blog-grid:not(.blog-skeleton)':grid,'[data-magazine-toolbar]':bar,'[data-magazine-pagination]':nav};
bar.nodes={'[data-magazine-toggle]':toggle};nav.nodes={'[data-magazine-prev]':prev,'[data-magazine-next]':next,'[data-magazine-count]':count};
const small={matches:false,addEventListener(k,f){this.change=f}},reduced={matches:false,addEventListener(k,f){this.change=f}};let observed;
class Obs{constructor(fn){observed=fn}observe(){}}
const ctx={document:{querySelector:()=>feed,createElement:()=>new E()},window:{matchMedia:true,MutationObserver:Obs,innerWidth:1200,addEventListener(k,f){this[k]=f}},matchMedia:q=>q.includes('767')?small:reduced,MutationObserver:Obs,performance:{now:()=>1000}};
vm.runInNewContext(code,ctx);
const on=()=>cards.filter(x=>!x.hidden&&!x.classes.has('magazine-offstage'));
assert.equal(on().length,2);assert.equal(prev.disabled,true);assert.match(count.textContent,/1–2 dari 5/);
next.fire('click');assert.deepEqual(on(),cards.slice(2,4));assert.ok(grid.children.some(x=>x.className?.includes('magazine-sheet')));
const sheet=grid.children.find(x=>x.className?.includes('magazine-sheet'));
const underlay=grid.children.find(x=>x.className?.includes('magazine-underlay-left'));
assert.ok(underlay.inert && underlay.attrs['aria-hidden']==='true');assert.ok(sheet.inert);assert.ok(sheet.children[0].children[0].className.includes('has-image'));assert.equal(grid.style.minHeight,'719px');
sheet.animation.onfinish();assert.ok(!grid.children.includes(sheet));assert.ok(!grid.children.includes(underlay));assert.ok(!grid.classes.has('magazine-turning'));
next.fire('click');assert.deepEqual(on(),cards.slice(4));grid.children.find(x=>x.className?.includes('magazine-sheet')).animation.onfinish();assert.equal(next.disabled,true);
small.matches=true;small.change();assert.equal(on().length,1);assert.equal(grid.style.minHeight,'');
prev.fire('click');assert.deepEqual(on(),cards.slice(3,4));assert.ok(!grid.children.some(x=>x.className?.includes('magazine-underlay')));grid.children.find(x=>x.className?.includes('magazine-sheet')).animation.onfinish();
toggle.fire('click');assert.equal(grid.style.minHeight,'');assert.equal(on().length,5);assert.equal(nav.hidden,true);
toggle.fire('click');assert.equal(on().length,1);
cards[0].hidden=true;cards[2].hidden=true;observed();assert.deepEqual(on(),[cards[1]]);
reduced.matches=true;next.fire('click');assert.deepEqual(on(),[cards[3]]);assert.ok(!grid.children.some(x=>x.className?.includes('magazine-sheet')));
cards.forEach(c=>c.hidden=true);observed();assert.equal(nav.hidden,true);assert.equal(on().length,0);
const html=fs.readFileSync('docs/blog/index.html','utf8'),catalog=JSON.parse(fs.readFileSync('docs/blog/articles.json','utf8'));
for(const c of catalog) assert.ok(html.includes('href="'+(c.url||c.href||c.slug)+ '"')||html.includes(c.slug||c.title),'static article '+c.title);
assert.ok(!/<div class="blog-grid" hidden/.test(html));
console.log('PASS magazine desktop/mobile, flip cleanup, list, filtering, reduced motion, no results and static anchors');
