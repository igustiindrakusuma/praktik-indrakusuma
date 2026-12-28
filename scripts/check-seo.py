#!/usr/bin/env python3
"""Check canonical URLs, sitemap, crawlable links, and article metadata."""
import json
import re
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
urls=[BASE,BASE+'blog/']+[BASE+'blog/'+c['href'] for c in cards]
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
    if url not in (BASE,BASE+'blog/'):
        ld=[json.loads(d) for d in re.findall(r'<script type="application/ld\+json">(.*?)</script>',src,re.S)]
        b=[o for o in ld if o.get('@type')=='BreadcrumbList']
        assert len(b)==1 and [i['item'] for i in b[0]['itemListElement']]==[BASE,BASE+'blog/',url],p
        assert any(o.get('@type')=='BlogPosting' and o.get('mainEntityOfPage',{}).get('@id')==url for o in ld),p
assert set(urls)-{BASE} <= incoming
assert all(f'href="{c["href"]}"' in (ROOT/'blog/index.html').read_text() for c in cards)
print(f'PASS SEO: {len(urls)} unique canonical URLs, sitemap, titles, descriptions, H1, internal links, and article breadcrumbs')
