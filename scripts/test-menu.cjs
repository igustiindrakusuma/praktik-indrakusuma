const fs=require('node:fs'),assert=require('node:assert/strict'),vm=require('node:vm');
const src=fs.readFileSync('docs/assets/app.js','utf8').split('// Anchored navigation popover: nonmodal, interruptible compositor animation.')[1].split('// First-visit static brand intro')[0];
function scenario(reduced=false,width=390){
 const registry=new Map(),animations=[],props={},attributes={},classes=new Set(),focus=[];
 const make=(key)=>({addEventListener:(k,fn)=>registry.set(key+':'+k,fn),contains:n=>n?.key===key||n?.owner===key,focus:()=>focus.push(key),key});
 const trigger=Object.assign(make('trigger'),{getBoundingClientRect:()=>({left:width-84,right:width-20,top:600,width:64}),setAttribute:(k,v)=>attributes[k]=v,classList:{toggle:(k,v)=>v?classes.add(k):classes.delete(k)}});
 const controls=[make('link1'),make('link2')];controls.forEach(x=>x.owner='panel');
 const panel=Object.assign(make('panel'),{hidden:true,inert:false,offsetWidth:Math.min(280,width-24),style:{setProperty:(k,v)=>props[k]=v},querySelectorAll:()=>controls,animate:(frames,opts)=>{const a={frames,opts,cancelled:false,cancel(){this.cancelled=true}};animations.push(a);return a}});
 const doc=Object.assign(make('doc'),{querySelector:()=>trigger,getElementById:()=>panel,documentElement:{clientWidth:width}});
 const motion=Object.assign(make('motion'),{matches:reduced});
 const ctx={document:doc,window:make('window'),matchMedia:()=>motion,innerHeight:680,getComputedStyle:()=>({opacity:'.5',transform:'none'}),};
 vm.runInNewContext(src,ctx);const event=(key,kind,extras={})=>registry.get(key+':'+kind)({target:trigger,detail:1,preventDefault(){},...extras});
 return {panel,trigger,controls,attributes,classes,focus,animations,event,motion,props};
}
let s=scenario();assert.equal(s.attributes['aria-expanded'],'false');assert.equal(s.panel.hidden,true);s.event('trigger','click');
assert.equal(s.panel.hidden,false);assert.equal(s.panel.inert,false);assert.equal(s.attributes['aria-expanded'],'true');assert.ok(s.classes.has('is-active'));assert.equal(s.animations[0].opts.duration,230);assert.equal(s.panel.style.bottom,'89px');assert.equal(s.panel.style.left,'95px');
s.animations[0].onfinish();assert.equal(s.panel.hidden,false);
s.event('doc','pointerdown',{target:{key:'outside'}});assert.equal(s.panel.inert,true);assert.equal(s.animations.at(-1).opts.duration,165);assert.equal(s.attributes['aria-expanded'],'false');s.animations.at(-1).onfinish();assert.equal(s.panel.hidden,true);
s.event('trigger','click',{detail:0});assert.equal(s.focus.at(-1),'link1');s.event('doc','keydown',{key:'Escape'});assert.equal(s.focus.at(-1),'trigger');s.animations.at(-1).onfinish();assert.ok(s.panel.hidden);
s=scenario();s.event('trigger','click');const first=s.animations[0];s.event('trigger','click');const second=s.animations[1];assert.ok(first.cancelled);s.event('trigger','click');assert.ok(second.cancelled);s.animations.at(-1).onfinish();assert.equal(s.panel.hidden,false);
const r=scenario(true,320);r.event('trigger','click');assert.equal(r.animations.length,0);assert.equal(r.panel.hidden,false);r.event('trigger','keydown',{key:'ArrowUp'});assert.equal(r.focus.at(-1),'link2');r.event('doc','keydown',{key:'Escape'});assert.ok(r.panel.hidden);assert.equal(r.focus.at(-1),'trigger');
console.log('PASS anchored popover: nonmodal, geometry, smooth open/close, interrupted toggle, outside dismissal, keyboard/focus and reduced motion.');
