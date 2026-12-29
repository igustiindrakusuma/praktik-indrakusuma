const vm=require('node:vm'),fs=require('node:fs'),assert=require('node:assert/strict');
const script=fs.readFileSync('docs/assets/app.js','utf8');
const reveal=script.split('// Section-level reveal:')[1].split('// Native sharing and local, ephemeral appreciation:')[0].replace(/^.*\n/,'');
const engage=script.split('// Native sharing and local, ephemeral appreciation:')[1].split('// Native navigation polish')[0].replace(/^.*\n/,'');
const element=(top=1000)=>{
 const classes=new Set(),attrs=new Map(),events={},span={textContent:''};
 return {classList:{add:k=>classes.add(k),remove:k=>classes.delete(k),contains:k=>classes.has(k)},getBoundingClientRect:()=>({top}),contains:()=>false,addEventListener:(k,fn)=>events[k]=fn,events,attrs,getAttribute:k=>attrs.get(k),setAttribute:(k,v)=>attrs.set(k,v),querySelector:()=>span,span};
};
function revealScenario({home=true,blog=false,reduced=false,io=true}={}){
 const first=element(30),below=element(1000),targets=[first,below],observed=new Set(),media={matches:reduced,addEventListener(){}};
 let selector='',callback=null;
 const context={window:{},document:{body:{classList:{contains:k=>(k==='practice-home'&&home)||(k==='practice-blog'&&blog)}},querySelectorAll:s=>{selector=s;return targets},addEventListener(){}},matchMedia:()=>media,innerHeight:800,addEventListener(){},setTimeout:()=>1};
 if(io){context.window.IntersectionObserver=true;context.IntersectionObserver=class{constructor(cb){callback=cb}observe(el){observed.add(el)}unobserve(el){observed.delete(el)}disconnect(){observed.clear()}}}
 vm.runInNewContext(reveal,context);
 return {first,below,observed,selector,callback};
}
const a=revealScenario();assert.equal(a.selector,'main > section:not(.analytics-preference)');assert.equal(a.first.classList.contains('reveal-pending'),false);assert.equal(a.below.classList.contains('reveal-pending'),true);a.callback([{target:a.below,isIntersecting:true}]);assert.equal(a.below.classList.contains('reveal-enter'),true);assert.equal(a.below.classList.contains('reveal-pending'),false);assert.equal(a.observed.size,0);
for(const x of [{reduced:true},{io:false},{home:false,blog:false}])assert.equal(revealScenario(x).observed.size,0);
assert.equal(revealScenario({home:false,blog:true}).selector,'.library-hero,.blog-grid:not(.blog-skeleton)');
async function testEngagement({native=false,abort=false}={}){
 const like=element(),share=element(),status={textContent:''},bar={hidden:true,querySelector:s=>s==='[data-article-like]'?like:s==='[data-article-share]'?share:status};
 like.attrs.set('aria-pressed','false');let copied='',shared=null;
 const canonical='https://igustiindrakusuma.github.io/praktik-indrakusuma/blog/sample.html';
 const nav={clipboard:{writeText:async url=>{copied=url}}};
 if(native)nav.share=async data=>{if(abort){const e=new Error('cancel');e.name='AbortError';throw e}shared=data};
 vm.runInNewContext(engage,{URL,document:{body:{classList:{contains:()=>true}},querySelector:s=>s==='.article-engagement'?bar:s==='h1'?{textContent:'Contoh'}:{href:canonical}},navigator:nav,requestAnimationFrame:fn=>fn(),setTimeout:()=>1});
 assert.equal(bar.hidden,false);like.events.click();assert.equal(like.attrs.get('aria-pressed'),'true');assert.equal(like.span.textContent,'Disukai');like.events.click();assert.equal(like.attrs.get('aria-pressed'),'false');
 await share.events.click();
 if(native&&!abort){assert.equal(shared.url,canonical);assert.equal(copied,'')}
 else if(abort)assert.equal(copied,'');
 else {assert.equal(copied,canonical);assert.equal(status.textContent,'Tautan artikel disalin.')}
}
(async()=>{await testEngagement();await testEngagement({native:true});await testEngagement({native:true,abort:true});console.log('PASS section reveal, no reveal in medical text, local like toggle, native share, canonical copy and cancellation; no storage/network.')})().catch(e=>{console.error(e);process.exit(1)});
