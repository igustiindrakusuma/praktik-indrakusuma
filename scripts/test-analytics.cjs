const vm=require('node:vm'),assert=require('node:assert/strict');
const code=require('node:fs').readFileSync(require('node:path').join(__dirname,'../docs/assets/analytics.js'),'utf8');
const id='G-3G1E5JFB8F', canonical='https://igustiindrakusuma.github.io/praktik-indrakusuma/';
function go({saved=null,query='',hash='',ref='',pathname='/praktik-indrakusuma/',panel=true,storageFails=false}={}){
 const control=()=>({hidden:true,attrs:{},setAttribute(k,v){this.attrs[k]=v},addEventListener(k,f){this[k]=f},focus(){},scrollIntoView(){}});
 const buttons={yes:control(),no:control()},status={},scripts=[],cookies=[],settings=control(),el=control();
 el.querySelector=s=>s==='[role="status"]'?status:buttons[s.includes('yes')?'yes':'no'];
 const document={querySelector:s=>s==='#analytics-preference'?(panel?el:null):s==='#analytics-settings'?settings:null,referrer:ref,createElement:()=>({}),head:{appendChild:s=>scripts.push(s)},set cookie(s){cookies.push(s)}};
 const window={},location={origin:'https://igustiindrakusuma.github.io',pathname,search:query,hash,reloaded:false,reload(){this.reloaded=true}},localStorage={getItem(){if(storageFails)throw Error('blocked');return saved},setItem(k,v){if(storageFails)throw Error('blocked');saved=v}};
 vm.runInNewContext(code,{window,location,document,localStorage,URL,Date});
 return {buttons,settings,status,scripts,cookies,window,location,el,saved:()=>saved};
}
let m=go();assert(!m.el.hidden);assert.equal(m.scripts.length,0);
m.buttons.no.click();assert(m.el.hidden);assert.equal(m.scripts.length,0);assert.equal(m.saved(),'no');
m.settings.click();assert(!m.el.hidden);assert.equal(m.settings.attrs['aria-expanded'],'true');
m.buttons.yes.click();assert(m.el.hidden);assert.equal(m.scripts.length,1);assert.equal(m.saved(),'yes');
assert.equal(m.scripts[0].referrerPolicy,'no-referrer');assert.equal(m.scripts[0].src,'https://www.googletagmanager.com/gtag/js?id='+id);m.buttons.yes.click();assert.equal(m.scripts.length,1);
const rows=m.window.dataLayer.map(a=>Array.from(a)),cfg=rows.find(a=>a[0]==='config')[2],evt=rows.find(a=>a[0]==='event')[2],consent=rows.find(a=>a[0]==='consent')[2];
assert.equal(rows.filter(a=>a[0]==='event'&&a[1]==='page_view').length,1);assert.equal(cfg.send_page_view,false);assert.equal(cfg.allow_google_signals,false);assert.equal(cfg.allow_ad_personalization_signals,false);assert.equal(cfg.page_referrer,'');assert.equal(evt.page_location,canonical);assert.equal(evt.page_title,'Beranda praktik');
for(const key of ['ad_storage','ad_user_data','ad_personalization'])assert.equal(consent[key],'denied');
m.settings.click();m.buttons.no.click();assert(m.el.hidden);assert.equal(m.window['ga-disable-'+id],true);assert.equal(m.location.reloaded,true);assert.equal(m.cookies.length,4);
for(const opts of [{query:'?patient=private'},{hash:'#patient'},{ref:canonical+'blog/cara-mengatasi-mimisan.html'},{ref:'https://example.com/?email=test'},{pathname:'/praktik-indrakusuma/blog/'},{panel:false}])assert.equal(go({...opts,saved:'yes'}).scripts.length,0,JSON.stringify(opts));
assert.equal(go({saved:'yes',ref:'https://www.google.com/'}).scripts.length,1);
for(const saved of ['yes','no'])assert(go({saved}).el.hidden);
assert.equal(go({saved:'no'}).scripts.length,0);
assert.equal(go({saved:'yes',storageFails:true}).scripts.length,0);
console.log('PASS: consent, stored choice, preference reopen, revoke, no duplicate tag, safe URL/referrer, private payload and ad denial');
