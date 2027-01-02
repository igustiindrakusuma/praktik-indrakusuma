"""Build the English library and verified translation pairs; no runtime translation."""
import html, json, re, hashlib, xml.etree.ElementTree as ET
from pathlib import Path
from datetime import date
from urllib.parse import urlsplit
ROOT=Path(__file__).resolve().parents[1]
DOC=ROOT/'docs'
BASE='https://igustiindrakusuma.github.io/praktik-indrakusuma/'
EN=DOC/'en'
META=EN/'blog/translations.json'
SOURCE=ROOT/'operations/translations'
CATEGORIES={'TELINGA, HIDUNG, DAN TENGGOROKAN':'Ear, nose and throat','KESEHATAN TULANG DAN SENDI':'Bone and joint health','KESEHATAN GIGI DAN MULUT':'Oral health','PERTOLONGAN PERTAMA':'First aid','KESEHATAN MATA':'Eye health','PENYAKIT INFEKSI':'Infections','PENCERNAAN':'Digestive health','KESEHATAN JANTUNG':'Heart health','KESEHATAN PERNAPASAN':'Respiratory health','KESEHATAN SEHARI-HARI':'Everyday health','KESEHATAN PANGAN':'Food safety'}
SHARED={'Beranda Praktik Mandiri dr. I G N Lanang Indrakusuma':'Home of dr. I G N Lanang Indrakusuma’s private practice','Praktik Mandiri dr. I G N Lanang Indrakusuma':'Private practice of dr. I G N Lanang Indrakusuma','Langsung ke konten':'Skip to content','Lihat ulasan Google praktik Sukawati':'View Google reviews for the Sukawati practice','Ulasan':'Reviews','Hubungi praktik melalui DM Instagram':'Contact the practice via Instagram DM','Navigasi cepat':'Quick navigation','Menu tambahan':'More navigation','Segarkan halaman':'Refresh page','Tarik untuk menyegarkan':'Pull to refresh','Blog kesehatan':'Health blog','Instagram & edukasi':'Instagram &amp; education','Beranda':'Home','Layanan':'Services','Kunjungan':'Visit','Interaksi artikel':'Article actions','Pilihan suka hanya pada halaman ini':'Likes apply to this page only','>Suka<':'>Like<','>Bagikan<':'>Share<','Ilustrasi AI, bukan foto pasien atau dokumentasi kasus.':'AI-generated illustration, not a photograph of a patient or case documentation.','Informasi kesehatan umum, bukan pengganti pemeriksaan dokter.':'General health information is not a substitute for a medical examination.','Informasi kesehatan umum tidak menggantikan pemeriksaan atau konsultasi dokter.':'General health information is not a substitute for a medical examination or consultation.','Kembali ke blog':'Back to the blog','Rujukan ilmiah':'References','>Referensi<':'>References<','Artikel kesehatan lainnya':'Related health articles','Artikel lain':'Related articles'}
MONTHS={'Januari':'January','Februari':'February','Maret':'March','April':'April','Mei':'May','Juni':'June','Juli':'July','Agustus':'August','September':'September','Oktober':'October','November':'November','Desember':'December'}
def esc(t): return html.escape(t,quote=True)
def put_marker(s,start,end,v):
 assert s.count(start)==s.count(end)==1,(start,end)
 return s[:s.index(start)]+start+v+end+s[s.index(end)+len(end):]
def canonical(p):
 q=p.relative_to(DOC).as_posix()
 return BASE+(q.removesuffix('index.html') if q.endswith('index.html') else q)
def pair_links(s,p,other,language):
 s=re.sub(r"(assets/app\.js)(?:\?v=[^\"\s]+)?",r"\1?v=20270102bilingual",s)
 css_version="20270103homecaredock"
 s=re.sub(r"(assets/care-bento-v5\.css)(?:\?v=[^\"\s]+)?",r"\1?v="+css_version,s)
 if p.name=='index.html' and p.parent.name=='blog':
  s=re.sub(r"(assets/article-images-v1\.css)(?:\?v=[^\"\s]+)?",r"\1?v=20270102fluid",s)

 s=re.sub(r'<!-- BEGIN LANG ALTERNATES -->.*?<!-- END LANG ALTERNATES -->\s*','',s,flags=re.S)
 s=re.sub(r'<!-- BEGIN LANGUAGE SWITCH -->.*?<!-- END LANGUAGE SWITCH -->','',s,flags=re.S)
 s=re.sub(r'\n{2,}</head>', '\n</head>', s)
 if other is not None:
  a,b=(canonical(p),canonical(other)) if language=='id' else (canonical(other),canonical(p))
  tag=''.join(f'<link rel="alternate" hreflang="{l}" href="{u}">' for l,u in [('id',a),('en',b),('x-default',a)])
  s=s.replace('</head>','<!-- BEGIN LANG ALTERNATES -->'+tag+'<!-- END LANG ALTERNATES -->\n</head>',1)
 target=canonical(other) if other is not None else BASE+'en/blog/'
 label=('English version' if other is not None else 'English article library (this article is available in Indonesian)') if language=='id' else 'Versi Bahasa Indonesia'
 code='EN' if language=='id' else 'ID'
 switch=f'<!-- BEGIN LANGUAGE SWITCH --><a class="language-switch" href="{target}" lang="{"en" if language=="id" else "id"}" hreflang="{"en" if language=="id" else "id"}" aria-label="{esc(label)}" title="{esc(label)}">{code}</a><!-- END LANGUAGE SWITCH -->'
 assert s.count('<div class="header-actions">')==1,p
 s=s.replace('<div class="header-actions">','<div class="header-actions">'+switch,1)
 # Keep a distinct Halodoc consultation link beside Instagram DM in every static header.
 s=re.sub(r'<!-- BEGIN HALODOC CTA -->.*?<!-- END HALODOC CTA -->','',s,flags=re.S)
 label='Konsultasi online via Halodoc' if language=='id' else 'Online consultation via Halodoc'
 desktop='Konsultasi Halodoc' if language=='id' else 'Consult via Halodoc'
 consult=f'<!-- BEGIN HALODOC CTA --><a class="header-consult" href="https://www.halodoc.com/tanya-dokter/dr-i-gusti-ngurah-lanang-indrakusuma" target="_blank" rel="noopener noreferrer" aria-label="{label}" title="{label}"><svg viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="1.7" stroke-linecap="round" stroke-linejoin="round" aria-hidden="true"><rect x="3" y="6" width="13" height="12" rx="3"/><path d="m16 10 5-3v10l-5-3"/></svg><span class="consult-label">{desktop}</span><span class="consult-short">Halodoc</span></a><!-- END HALODOC CTA -->'
 needle='<a class="header-cta liquid-pill"'
 assert s.count(needle)==1,p
 s=s.replace(needle,consult+needle,1)
 # Homecare is an independent page, not a homepage anchor. Keep the locale route and active state.
 def dock(m):
  nav=re.sub(r'<a class="dock-homecare"[^>]*>.*?</a>','',m.group(),flags=re.S)
  href=('../' if p.parent.name=='blog' else '')+'lab.html'
  current=' aria-current="page"' if p.name=='lab.html' else ''
  item=f'<a class="dock-homecare" href="{href}"{current}><svg aria-hidden="true" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="1.7" stroke-linecap="round" stroke-linejoin="round"><path d="m3 11 9-8 9 8v9H3z"/><path d="M12 10v6m-3-3h6"/></svg><span>Homecare</span></a>'
  nav,n=re.subn(r'(<a\b[^>]*>(?:(?!</a>).)*<span>Blog</span></a>)',lambda z:item+z.group(),nav,count=1,flags=re.S)
  assert n==1,p
  return nav
 s,n=re.subn(r'<nav class="bottom-nav"[^>]*>.*?</nav>',dock,s,count=1,flags=re.S)
 assert n==1,p
 return s
def body(s):
 m=re.search(r'<div class="reader-body">(.*?)</div>',s,re.S)
 assert m
 return m.group(1)
def source_digest(s):
 # Require rechecking translation whenever clinical content or source citations change.
 refs=re.search(r'<section class="reader-sources" aria-label="Rujukan ilmiah">.*?</section>',s,re.S)
 assert refs
 clinical_body=re.sub(r'<h2 id="reader-section-\d+">','<h2>',body(s))
 return hashlib.sha256((clinical_body+refs.group()).encode()).hexdigest()
def translate_article(card,t,meta,cards,complete):
 p=DOC/'blog'/card['href'];src=p.read_text();slug=t['slug'];out=EN/'blog'/slug
 assert re.fullmatch(r'[a-z0-9-]+\.html',slug)
 translated=(SOURCE/slug).read_text().strip()
 assert t['source_sha256']==source_digest(src),f"Translation source changed: {p.name}; verify before regenerating"
 assert translated.startswith('<p>') and len(translated)>300
 # References remain exactly those of the validated Indonesian original; language-neutral identity, no implied physician review.
 s=src.replace('<html lang="id">','<html lang="en">')
 s=re.sub(r'<!-- BEGIN LANG ALTERNATES -->.*?<!-- END LANG ALTERNATES -->\s*|<!-- BEGIN LANGUAGE SWITCH -->.*?<!-- END LANGUAGE SWITCH -->','',s,flags=re.S)
 s=s.replace('href="../assets/','href="../../assets/').replace('src="../assets/','src="../../assets/').replace('srcset="../assets/','srcset="../../assets/').replace(', ../assets/',', ../../assets/')
 s=re.sub(r'<div class="reader-body">.*?</div>',lambda _: '<div class="reader-body">'+translated+'</div>',s,count=1,flags=re.S)
 title=t['title'];excerpt=t['excerpt'];alt=t['alt'];url=BASE+'en/blog/'+slug
 s=re.sub(r'<title>.*?</title>',lambda _: '<title>'+esc(title)+' | Health Blog</title>',s,count=1,flags=re.S)
 for key,value in [('name="description"',excerpt),('property="og:title"',title),('property="og:description"',excerpt),('property="og:url"',url),('property="og:image:alt"',alt),('name="twitter:image:alt"',alt)]:
  s,n=re.subn(r'(<meta '+key+r' content=")[^"]*(")',lambda m:m[1]+esc(value)+m[2],s,count=1)
  assert n==1,(p,key)
 s=re.sub(r'(<link rel="canonical" href=")[^"]*(")',lambda m:m[1]+url+m[2],s,count=1)
 s=re.sub(r'<h1[^>]*>.*?</h1>',lambda _: '<h1>'+esc(title)+'</h1>',s,count=1,flags=re.S)
 cat=CATEGORIES.get(card['category'],'Health education')
 s=re.sub(r'<p class="eyebrow">.*?</p>',lambda _: '<p class="eyebrow">'+esc(cat.upper())+' · HEALTH EDUCATION</p>',s,count=1,flags=re.S)
 def byline(m):
  iso=m[1];d=date.fromisoformat(iso)
  return f'<p class="reader-byline">Practice health education · English translation · <time datetime="{iso}">{d.day} {d.strftime("%B %Y")}</time></p>'
 s=re.sub(r'<p class="reader-byline">.*?<time datetime="([^"]+)">.*?</time></p>',byline,s,count=1,flags=re.S)
 # The illustration is reused for the translated edition of the same article.
 s=s.replace('alt="'+esc(card['image']['alt'])+'"','alt="'+esc(alt)+'"')
 def schema(m):
  o=json.loads(m[1])
  if o.get('@type')=='BlogPosting':
   o.update(headline=title,description=excerpt,inLanguage='en');o.pop('reviewedBy',None)
   o['mainEntityOfPage']={'@type':'WebPage','@id':url}
   o['image']['caption']='AI illustration: '+alt
  if o.get('@type')=='BreadcrumbList':
   for item,n,u in zip(o['itemListElement'],['Home','Health blog',title],[BASE+'en/',BASE+'en/blog/',url]):
    item.update(name=n,item=u)
  return '<script type="application/ld+json">'+json.dumps(o,ensure_ascii=False,separators=(',',':'))+'</script>'
 s=re.sub(r'<script type="application/ld\+json">(.*?)</script>',schema,s,flags=re.S)
 # Localize shared surrounding interface only, leaving clinical translation and cited source titles intact.
 before,rest=s.split('<div class="reader-body">',1);medical,after=rest.split('</div>',1)
 for k,v in sorted(SHARED.items(),key=lambda x:-len(x[0])):
  before=before.replace(k,v);after=after.replace(k,v)
 # Retain references (metadata dates translated, non-English source titles preserved in original language).
 after=after.replace('Ditinjau ','Reviewed ').replace('Diakses ','Accessed ')
 for k,v in MONTHS.items(): after=after.replace(k,v)
 def related(m):
  key=m[1];x=meta.get(key)
  if key in complete: return '<a href="'+complete[key]+'">'+esc(x['title'])+'</a>'
  label=esc(x['title']) if x else m[2]
  return '<a href="../../blog/'+key+'">'+label+' (Indonesian)</a>'
 after=re.sub(r'<a href="([a-z0-9-]+\.html)">(.*?)</a>',related,after,flags=re.S)
 # Body links to related articles retain canonical locale if translated, otherwise original.
 medical=re.sub(r'href="([a-z0-9-]+\.html)"',lambda m:'href="'+complete.get(m[1],'../../blog/'+m[1])+'"',medical)
 return before+'<div class="reader-body">'+medical+'</div>'+after
def generate(cards):
 meta=json.loads(META.read_text())
 known={c['href'] for c in cards}
 assert set(meta)<=known
 complete={k:v['slug'] for k,v in meta.items() if 'source_sha256' in v}
 assert len(set(complete.values()))==len(complete)
 for c in cards:
  k=c['href'];t=meta.get(k,{})
  if k in complete:
   p=EN/'blog'/complete[k];p.write_text(translate_article(c,t,meta,cards,complete))
 # Cards on English pages are translated summaries; clearly mark full article language.
 def entry(c,latest):
  k=c['href'];t=meta.get(k);has_en=k in complete
  prefix='blog/' if latest else ''
  original='../blog/' if latest else '../../blog/'
  target=prefix+complete[k] if has_en else original+k
  title=t['title'] if t else c['title'];desc=t['excerpt'] if t else c['excerpt']
  lang='' if t else ' lang="id"'
  category=CATEGORIES.get(c['category'],'Health education')
  tag='Read in English' if has_en else 'Read in Indonesian'
  image=c.get('image');media=''
  if image:
   path=('../' if latest else '../../')+'assets/articles/'+image['thumb']
   media=f'<img class="{"latest-media" if latest else "card-image"}" src="{esc(path)}" width="480" height="320" alt="{esc(t["alt"] if t else image["alt"])}" loading="lazy" decoding="async">'
  if latest:
   return f'<a class="latest-card" href="{esc(target)}">{media}<div class="latest-card-body"><p class="latest-category">{esc(category)}</p><h3{lang}>{esc(title)}</h3><p class="latest-excerpt"{lang}>{esc(desc)}</p><span class="latest-read">{tag}</span></div></a>'
  return f'<a class="blog-card{" has-image" if media else ""}" href="{esc(target)}">{media}<div class="card-top"><p class="category">{esc(category)}</p></div><h3{lang}>{esc(title)}</h3><p class="article-excerpt"{lang}>{esc(desc)}</p><span class="text-link article-action">{tag}</span></a>'
 home=EN/'index.html';blog=EN/'blog/index.html'
 home.write_text(put_marker(home.read_text(),'<!-- BEGIN STATIC LATEST ARTICLES -->','<!-- END STATIC LATEST ARTICLES -->','<div class="latest-grid">'+''.join(entry(c,True) for c in cards[:3])+'</div>'))
 blog.write_text(put_marker(blog.read_text(),'<!-- BEGIN STATIC BLOG CARDS -->','<!-- END STATIC BLOG CARDS -->','<div class="blog-grid">'+''.join(entry(c,False) for c in cards)+'</div>'))
 pairs={DOC/'index.html':home,DOC/'blog/index.html':blog,DOC/'lab.html':EN/'lab.html'}
 pairs.update({DOC/'blog'/k:EN/'blog'/v for k,v in complete.items()})
 for p in [DOC/'index.html',DOC/'blog/index.html',DOC/'lab.html']+[DOC/'blog'/c['href'] for c in cards]:
  p.write_text(pair_links(p.read_text(),p,pairs.get(p),'id'))
 for a,b in pairs.items():
  b.write_text(pair_links(b.read_text(),b,a,'en'))
 # Add English canonicals and their local illustrations to the existing XML sitemap.
 xml=ET.parse(DOC/'sitemap.xml');root=xml.getroot();ns='http://www.sitemaps.org/schemas/sitemap/0.9';image_ns='http://www.google.com/schemas/sitemap-image/1.1'
 for url,k in [(BASE+'en/',None),(BASE+'en/blog/',None),(BASE+'en/lab.html',None)]+[(BASE+'en/blog/'+complete[c['href']],c) for c in cards if c['href'] in complete]:
  node=ET.SubElement(root,'{'+ns+'}url');ET.SubElement(node,'{'+ns+'}loc').text=url
  if k and k.get('image'): ET.SubElement(ET.SubElement(node,'{'+image_ns+'}image'),'{'+image_ns+'}loc').text=BASE+'assets/articles/'+k['image']['cover']
 ET.indent(root);xml.write(DOC/'sitemap.xml',encoding='utf-8',xml_declaration=True)
 print(f'PASS bilingual library and {len(complete)}/{len(cards)} complete English article pairs')
