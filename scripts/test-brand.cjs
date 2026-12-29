const fs=require('node:fs'),vm=require('node:vm'),assert=require('node:assert/strict');
const src=fs.readFileSync('docs/assets/app.js','utf8').split('// First-visit static brand intro, then fade; never blocks input.')[1].split('// Brand watermark parallax:')[0];
const css=fs.readFileSync('docs/assets/care-bento-v5.css','utf8');
assert(src);assert.match(css,/animation:practice-intro-fade 2\.4s both/);assert.match(css,/0%,83\.3333%\{opacity:1\}100%\{opacity:0\}/);
assert.doesNotMatch(css.match(/\.practice-intro img\{[^}]*\}/)[0],/transform|animation:/);
function scenario({home=true,reduced=false,stored=false,hash='',ready=true,now=100}={}){
 const overlays=[],listeners=new Map(),state=new Map(stored?[['practiceIntro3D','1']]:[]);let at=now,latestTimer=null;
 const element=()=>({className:'',attrs:{},setAttribute(k,v){this.attrs[k]=v},append(n){this.child=n},remove(){const i=overlays.indexOf(this);if(i>=0)overlays.splice(i,1)},addEventListener(k,fn){this[k]=fn}});
 const ctx={URL,location:{hash},performance:{now:()=>at},sessionStorage:{getItem:k=>state.get(k),setItem:(k,v)=>state.set(k,v)},matchMedia:()=>({matches:reduced,addEventListener(){},removeEventListener(){}}),Image:function(){this.complete=ready;this.naturalWidth=ready?465:0;this.addEventListener=function(k,f){listeners.set('img-'+k,f)}},document:{visibilityState:'visible',currentScript:{src:'https://example.test/assets/app.js'},body:{classList:{contains:()=>home},append(node){overlays.push(node)}},createElement:element},addEventListener:(k,fn)=>listeners.set(k,fn),removeEventListener:(k)=>listeners.delete(k),setTimeout:(fn,ms)=>{latestTimer={fn,ms};return 1},clearTimeout:()=>{}};
 vm.runInNewContext(src,ctx);
 return {overlays,listeners,state,timeout:()=>latestTimer,setTime:t=>{at=t}};
}
let first=scenario();assert.equal(first.overlays.length,1);assert.equal(first.overlays[0].child.src.href,'https://example.test/assets/icon.png?v=20261229crossbalanced');assert.equal(first.overlays[0].attrs['aria-hidden'],'true');assert.equal(first.state.get('practiceIntro3D'),'1');assert.equal(first.timeout().ms,2550);
first.overlays[0].animationend({target:first.overlays[0]});assert.equal(first.overlays.length,0);
for(const options of [{home:false},{reduced:true},{stored:true},{hash:'#kunjungan'},{now:901},{ready:false}])assert.equal(scenario(options).overlays.length,0);
const click=scenario();click.listeners.get('pointerdown')();assert.equal(click.overlays.length,0);
const fail=scenario();fail.timeout().fn();assert.equal(fail.overlays.length,0);
console.log('PASS static 2-second icon + 400ms fade; first session, reduced motion, blog, repeat, hash, slow load, interrupt, fail-safe.');

const parallax=fs.readFileSync('docs/assets/app.js','utf8').split('// Brand watermark parallax:')[1].split('// Section-level reveal:')[0].replace(/^.*\n/,'');
assert.match(css,/left:0;bottom:var\(--brand-bottom\);width:var\(--brand-mark-size\)/);
assert.match(css,/parallax-front\.png\?v=20261229front/);
assert.match(css,/rotate\(calc\(180deg \* var\(--brand-progress\)\)\)/);
assert.match(css,/\.practice-home \.hero-copy::before\{left:-7%;right:auto;top:0/);
assert.doesNotMatch(css,/\.practice-home \.hero::before/);
const hooks=new Map(),vals=new Map(),frames=new Map(),mq={matches:false,addEventListener(k,fn){hooks.set('motion',fn)}};
let n=0;
const ctx={matchMedia:()=>mq,document:{documentElement:{scrollHeight:3000},body:{matches:()=>true,style:{setProperty:(k,v)=>vals.set(k,v),removeProperty:k=>vals.delete(k)}}},innerHeight:1000,scrollY:0,window:{},addEventListener:(k,fn)=>hooks.set(k,fn),removeEventListener:k=>hooks.delete(k),requestAnimationFrame:fn=>{frames.set(++n,fn);return n},cancelAnimationFrame:id=>frames.delete(id)};
const flush=()=>{for(const [id,fn] of [...frames]){frames.delete(id);fn()}};
vm.runInNewContext(parallax,ctx);assert.equal(frames.size,1);flush();assert.equal(vals.get('--brand-progress'),'0.00000');assert.equal(frames.size,0);
for(const [y,progress] of [[1000,'0.50000'],[2000,'1.00000'],[4000,'1.00000'],[500,'0.25000'],[-10,'0.00000']]){ctx.scrollY=y;hooks.get('scroll')();hooks.get('scroll')();assert.equal(frames.size,1);flush();assert.equal(vals.get('--brand-progress'),progress);assert.equal(frames.size,0)}
hooks.get('scroll')();mq.matches=true;hooks.get('motion')();assert.equal(frames.size,0);assert.equal(vals.has('--brand-progress'),false);assert.equal(hooks.has('scroll'),false);
mq.matches=false;hooks.get('motion')();flush();assert.equal(vals.get('--brand-progress'),'0.00000');
console.log('PASS front-facing parallax: diagonal progress, clockwise rotation, reverse scroll, clamping, single-frame scheduling, reduced motion and separate hero watermark.');
