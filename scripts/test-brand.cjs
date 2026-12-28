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
let first=scenario();assert.equal(first.overlays.length,1);assert.equal(first.overlays[0].child.src.href,'https://example.test/assets/icon.png?v=20261229brandright');assert.equal(first.overlays[0].attrs['aria-hidden'],'true');assert.equal(first.state.get('practiceIntro3D'),'1');assert.equal(first.timeout().ms,2550);
first.overlays[0].animationend({target:first.overlays[0]});assert.equal(first.overlays.length,0);
for(const options of [{home:false},{reduced:true},{stored:true},{hash:'#kunjungan'},{now:901},{ready:false}])assert.equal(scenario(options).overlays.length,0);
const click=scenario();click.listeners.get('pointerdown')();assert.equal(click.overlays.length,0);
const fail=scenario();fail.timeout().fn();assert.equal(fail.overlays.length,0);
console.log('PASS static 2-second icon + 400ms fade; first session, reduced motion, blog, repeat, hash, slow load, interrupt, fail-safe.');
