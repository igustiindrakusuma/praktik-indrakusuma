#!/usr/bin/env python3
"""Check canonical URLs, sitemap, crawlable links, and article metadata."""
import json
import re
import struct
from pathlib import Path
from html.parser import HTMLParser
from urllib.parse import urljoin, urlsplit, unquote
import xml.etree.ElementTree as ET

ROOT=Path(__file__).resolve().parents[1]/'docs'
BASE='https://igustiindrakusuma.github.io/praktik-indrakusuma/'
class Page(HTMLParser):
    def __init__(self,s):
        super().__init__(convert_charrefs=True); self.tags=[]; self.feed(s)
    def handle_starttag(self,t,a): self.tags.append((t,dict(a)))

def canonical_of(p):
    path=p.relative_to(ROOT).as_posix()
    return BASE+path.removesuffix('index.html') if path.endswith('index.html') else BASE+path

cards=json.loads((ROOT/'blog/articles.json').read_text())
urls=[BASE,BASE+'blog/',BASE+'lab.html']+[BASE+'blog/'+c['href'] for c in cards]
translations=json.loads((ROOT/'en/blog/translations.json').read_text())
english=[BASE+'en/blog/'+translations[c['href']]['slug'] for c in cards if 'source_sha256' in translations.get(c['href'],{})]
urls += [BASE+'en/',BASE+'en/blog/',BASE+'en/lab.html']+english
xml=ET.parse(ROOT/'sitemap.xml')
assert [e.text for e in xml.findall('{http://www.sitemaps.org/schemas/sitemap/0.9}url/{http://www.sitemaps.org/schemas/sitemap/0.9}loc')]==urls
pages={canonical_of(p):p for p in ROOT.rglob('*.html')}
assert set(pages)==set(urls)
titles=set();desc=set();incoming=set()
for url,p in pages.items():
    src=p.read_text(); tags=Page(src).tags
    title=re.findall(r'<title>(.*?)</title>',src,re.S); description=[a.get('content') for t,a in tags if t=='meta' and a.get('name')=='description']; canon=[a.get('href') for t,a in tags if t=='link' and a.get('rel')=='canonical']
    assert len(title)==len(description)==1 and title[0].strip() and description[0].strip(),p
    assert title[0] not in titles and description[0] not in desc,p
    titles.add(title[0]);desc.add(description[0]);assert canon==[url],p
    assert not any('noindex' in a.get('content','').lower() for t,a in tags if t=='meta' and a.get('name','').lower() in ('robots','googlebot')),p
    assert sum(t=='h1' for t,a in tags)==1,p
    assert sum(t=='button' and 'data-menu-toggle' in a and a.get('aria-controls')=='menu-popover' and a.get('aria-expanded')=='false' for t,a in tags)==1,p
    assert sum(t=='div' and a.get('id')=='menu-popover' and 'hidden' in a for t,a in tags)==1,p
    assert not any(t=='dialog' and a.get('id')=='menu-sheet' for t,a in tags),p

    # Preserve the same accessible responsive brand lockup on every future page.
    brand=re.findall(r'<a\b[^>]*class="brand"[^>]*>(.*?)</a>',src,re.S)
    assert len(brand)==1,p
    bt=Page(brand[0]).tags
    assert sum(t=='picture' for t,a in bt)==1,p
    for tag,filename,attr in [('img','logo.png','src'),('source','logo-compact.png','srcset')]:
        a=[a for t,a in bt if t==tag and urlsplit(a.get(attr,'')).path.endswith('/'+filename)]
        assert len(a)==1,(p,filename)
        data=(ROOT/'assets'/filename).read_bytes(); assert data[:8]==b'\x89PNG\r\n\x1a\n'
        w,h=struct.unpack('>II',data[16:24])
        assert a[0].get('width')==str(w) and a[0].get('height')==str(h),(p,filename)
        if tag=='img': assert a[0].get('alt','').strip(),p
        else: assert a[0].get('media')=='(max-width:480px)',p

    for t,a in tags:
        if t!='a' or not a.get('href'): continue
        target=urljoin(url,a['href']); parts=urlsplit(target)
        if not target.startswith(BASE): continue
        path=unquote(parts.path.removeprefix(urlsplit(BASE).path)); dest=ROOT/path
        if dest.is_dir(): dest=dest/'index.html'
        assert dest.is_file(),(p,target)
        if dest.suffix=='.html' and dest!=p: incoming.add(canonical_of(dest))
        if parts.fragment:
            assert any(v.get('id')==unquote(parts.fragment) for _,v in Page(dest.read_text()).tags),(p,target)
    if url not in (BASE,BASE+'blog/',BASE+'en/',BASE+'en/blog/',BASE+'lab.html',BASE+'en/lab.html'):
        assert sum(t=='button' and 'data-article-like' in a and a.get('aria-pressed')=='false' for t,a in tags)==1,p
        assert sum(t=='button' and 'data-article-share' in a for t,a in tags)==1,p
        ld=[json.loads(d) for d in re.findall(r'<script type="application/ld\+json">(.*?)</script>',src,re.S)]
        b=[o for o in ld if o.get('@type')=='BreadcrumbList']
        locale=BASE+'en/' if url in english else BASE
        assert len(b)==1 and [i['item'] for i in b[0]['itemListElement']]==[locale,locale+'blog/',url],p
        assert any(o.get('@type')=='BlogPosting' and o.get('mainEntityOfPage',{}).get('@id')==url for o in ld),p
assert set(urls)-{BASE} <= incoming
pairs={BASE:BASE+'en/',BASE+'blog/':BASE+'en/blog/',BASE+'lab.html':BASE+'en/lab.html'}
pairs.update({BASE+'blog/'+c['href']:BASE+'en/blog/'+translations[c['href']]['slug'] for c in cards if 'source_sha256' in translations.get(c['href'],{})})
for url,p in pages.items():
    tags=Page(p.read_text()).tags; lang='en' if url.startswith(BASE+'en/') else 'id'
    assert [a.get('lang') for t,a in tags if t=='html']==[lang],p
    links=[a for t,a in tags if t=='a' and a.get('class')=='language-switch']
    assert len(links)==1,p
    reverse={v:k for k,v in pairs.items()}
    source=reverse.get(url,url);target=pairs.get(source)
    alternate={a.get('hreflang'):a.get('href') for t,a in tags if t=='link' and a.get('rel')=='alternate'}
    if target:
        assert alternate=={'id':source,'en':target,'x-default':source},p
        assert links[0]['href']==(source if lang=='en' else target)
    else:
        assert not alternate and links[0]['href']==BASE+'en/blog/',p
print('PASS bilingual language navigation, self-canonical and reciprocal hreflang')
assert all(f'href="{c["href"]}"' in (ROOT/'blog/index.html').read_text() for c in cards)
print(f'PASS SEO: {len(urls)} unique canonical URLs, sitemap, titles, descriptions, H1, internal links, and article breadcrumbs')
print(f'PASS responsive brand lockup: {len(urls)} pages, native PNG dimensions and accessible alt')
# Visible icon, not merely the square SVG canvas: projected geometry must remain square.
master=ET.parse(ROOT.parent/'brand/primary-icon.svg')
paths=master.findall('{http://www.w3.org/2000/svg}path')
points=[(float(x),float(y)) for p in paths for x,y in re.findall(r'([\d.]+),([\d.]+)',p.get('d',''))]
w=max(x for x,y in points)-min(x for x,y in points)
h=max(y for x,y in points)-min(y for x,y in points)
assert .995 <= w/h <= 1.005, (w,h)
print('PASS master projected icon silhouette 1:1, not just canvas dimensions')

# Exactly the first three catalog entries, present in static HTML with local images.
home=(ROOT/'index.html').read_text()
latest=home.split('<!-- BEGIN STATIC LATEST ARTICLES -->',1)[1].split('<!-- END STATIC LATEST ARTICLES -->',1)[0]
assert [a['href'] for t,a in Page(latest).tags if t=='a']==['blog/'+c['href'] for c in cards[:3]]
assert sum(t=='h3' for t,a in Page(latest).tags)==min(3,len(cards))
for c in cards[:3]:
    image=c.get('image')
    if image:assert any(t=='img' and a.get('src')=='assets/articles/'+image['thumb'] and a.get('alt')==image['alt'] and a.get('loading')=='lazy' for t,a in Page(latest).tags),c['href']
print('PASS homepage latest links: newest three catalog entries with crawlable cards and verified local thumbnails')


# Image enhancements are optional for historical articles pending illustration; enhanced ones must be fully consistent.
image_ns='http://www.google.com/schemas/sitemap-image/1.1'; sitemap_ns='http://www.sitemaps.org/schemas/sitemap/0.9'
image_cards=[c for c in cards if c.get('image')];used=set()
for c in image_cards:
    img=c['image'];cover=img['cover'];thumb=img['thumb'];alt=img['alt'];url=BASE+'blog/'+c['href'];media=BASE+'assets/articles/'+cover
    assert cover not in used and re.fullmatch(r'[a-z0-9-]+\.webp',cover) and re.fullmatch(r'[a-z0-9-]+\.webp',thumb) and alt.strip(),c['href'];used.add(cover)
    for filename,maximum in [(cover,150_000),(thumb,45_000)]:
        p=ROOT/'assets/articles'/filename;data=p.read_bytes();assert data[:4]==b'RIFF' and data[8:12]==b'WEBP' and len(data)<=maximum,p
    src=(ROOT/'blog'/c['href']).read_text();tags=Page(src).tags
    assert any(t=='img' and a.get('src')=='../assets/articles/'+cover and a.get('alt')==alt and a.get('width')=='1200' and a.get('height')=='800' for t,a in tags),url
    assert any(t=='meta' and a.get('property')=='og:image' and a.get('content')==media for t,a in tags),url
    assert any(t=='meta' and a.get('property')=='og:image:alt' and a.get('content')==alt for t,a in tags),url
    assert any(o.get('@type')=='BlogPosting' and o.get('image',{}).get('url')==media for o in [json.loads(d) for d in re.findall(r'<script type="application/ld\+json">(.*?)</script>',src,re.S)]),url
    index=Page((ROOT/'blog/index.html').read_text()).tags
    assert any(t=='img' and a.get('src')=='../assets/articles/'+thumb and a.get('alt')==alt and a.get('loading')=='lazy' for t,a in index),url
    matches=[n for n in xml.findall('{'+sitemap_ns+'}url') if n.find('{'+sitemap_ns+'}loc').text==url]
    assert len(matches)==1 and [n.text for n in matches[0].findall('{'+image_ns+'}image/{'+image_ns+'}loc')]==[media],url
print(f'PASS image SEO: {len(image_cards)}/{len(cards)} articles with verified local WebP, descriptive alt, Open Graph, BlogPosting image, and image sitemap')

# Translation editions preserve verified references, source digest, illustrations and clinical structure.
from bilingual import source_digest, body as reader_body, CATEGORIES
for c in cards:
    t=translations.get(c['href'],{})
    if 'source_sha256' not in t: continue
    original=(ROOT/'blog'/c['href']).read_text()
    enfile=ROOT/'en/blog'/t['slug']; translated=enfile.read_text()
    assert t['source_sha256']==source_digest(original),enfile
    def refs(src):
        return [a['href'] for k,a in Page(re.search(r'<section class="reader-sources"[^>]*>.*?</section>',src,re.S).group()).tags if k=='a']
    assert refs(original)==refs(translated),enfile
    for tag in ('p','h2','h3','ul','ol','li'):
        assert sum(k==tag for k,_ in Page(reader_body(original)).tags)==sum(k==tag for k,_ in Page(reader_body(translated)).tags),(enfile,tag)
    assert 'reviewedBy' not in translated and 'Ditinjau oleh' not in translated,enfile
    img=c['image'];tags=Page(translated).tags
    assert any(k=='img' and a.get('src')=='../../assets/articles/'+img['cover'] and a.get('alt')==t['alt'] for k,a in tags),enfile
    assert any(k=='meta' and a.get('property')=='og:image:alt' and a.get('content')==t['alt'] for k,a in tags),enfile
    assert any(o.get('@type')=='BlogPosting' and o.get('inLanguage')=='en' and o.get('image',{}).get('url')==BASE+'assets/articles/'+img['cover'] for o in [json.loads(d) for d in re.findall(r'<script type="application/ld\+json">(.*?)</script>',translated,re.S)]),enfile
    assert not any(k=='script' and 'analytics.js' in a.get('src','') for k,a in tags)
print('PASS English article structure, source provenance, illustration, neutral byline and privacy')

# Blog layout may not reintroduce special first-card placement or duplicate style tags.
for stylesheet in ('care-bento-v5.css','article-images-v1.css'):
    css=(ROOT/'assets'/stylesheet).read_text()
    assert 'blog-grid:not(.filtered)>.blog-card' not in css,stylesheet
for blog in ('blog/index.html','en/blog/index.html'):
    tags=Page((ROOT/blog).read_text()).tags
    for style in ('care-bento-v5.css','article-images-v1.css'):
        links=[a for t,a in tags if t=='link' and a.get('rel')=='stylesheet' and urlsplit(a.get('href','')).path.endswith(style)]
        version='20270102halodocheader' if style=='care-bento-v5.css' else '20270102fluid'
        assert len(links)==1 and 'v='+version in links[0]['href'],(blog,style)
print('PASS identical grid stylesheet versions and no featured-card placement in both languages')

# Article contents navigation is generated, complete and uses real in-page anchors.
for folder in ('blog','en/blog'):
    for p in (ROOT/folder).glob('*.html'):
        if p.name=='index.html': continue
        s=p.read_text()
        body=reader_body(s)
        ids=re.findall(r'<h2 id="(reader-section-\d+)">',body)
        toc=re.search(r'<!-- BEGIN READER CONTENTS -->(.*?)<!-- END READER CONTENTS -->',s,re.S)
        assert toc and ids and len(ids)==len(re.findall(r'<h2\b',body)),p
        assert re.findall(r'href="#(reader-section-\d+)"',toc.group(1))==ids,p
        assert len(ids)==len(set(ids)) and 'article-images-v1.css?v=20270102fluidreader' in s,p
print('PASS article contents navigation: localized static links and unique real anchors')
