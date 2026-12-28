#!/usr/bin/env python3
"""Generate crawlable article cards and XML sitemap from the published catalog."""
import json
import html
import re
from pathlib import Path
import xml.etree.ElementTree as ET

ROOT=Path(__file__).resolve().parents[1]/"docs"
BLOG=ROOT/"blog"
BASE="https://igustiindrakusuma.github.io/praktik-indrakusuma/"
cards=json.loads((BLOG/"articles.json").read_text())
assert isinstance(cards,list)
seen=set()
rendered=[]
for card in cards:
    slug=card["href"]
    assert re.fullmatch(r"[a-z0-9-]+\.html",slug) and slug not in seen
    assert (BLOG/slug).is_file(), slug
    seen.add(slug)
    url=BASE+"blog/"+slug
    assert f'rel="canonical" href="{url}"' in (BLOG/slug).read_text(), slug
    e=html.escape
    icon='<svg viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="1.65" stroke-linecap="round" aria-hidden="true"><rect x="5" y="3" width="14" height="18" rx="3"/><path d="M9 8h6M9 12h6M9 16h4"/></svg>'
    media=''
    image=card.get('image')
    if image:
        for filename in (image['cover'],image['thumb']):
            assert re.fullmatch(r'[a-z0-9-]+\.webp',filename) and (ROOT/'assets/articles'/filename).is_file(),filename
        assert image['width']==1200 and image['height']==800 and image['alt'].strip()
        media=f'<img class="card-image" src="../assets/articles/{e(image["thumb"],quote=True)}" width="480" height="320" alt="{e(image["alt"],quote=True)}" loading="lazy" decoding="async">'
    cls='blog-card has-image' if media else 'blog-card'
    rendered.append(f'<a class="{cls}" href="{e(slug,quote=True)}">{media}<div class="card-top"><span class="card-icon">{icon}</span><p class="category">{e(card["category"])}</p></div><h3>{e(card["title"])}</h3><p class="article-excerpt">{e(card["excerpt"])}</p><span class="text-link article-action">Baca artikel</span></a>')
index=BLOG/"index.html"
s=index.read_text()
start="<!-- BEGIN STATIC BLOG CARDS -->"
end="<!-- END STATIC BLOG CARDS -->"
generated=start+'<div class="blog-grid">'+''.join(rendered)+'</div>'+end
if start in s:
    s=s[:s.index(start)]+generated+s[s.index(end)+len(end):]
else:
    assert s.count('<div class="blog-grid" hidden></div>')==1
    s=s.replace('<div class="blog-grid" hidden></div>',generated,1)
s=re.sub(r"<noscript>.*?</noscript>","",s,flags=re.S)
index.write_text(s)
# Only canonical URLs for public pages; never include unapproved drafts.
ns="http://www.sitemaps.org/schemas/sitemap/0.9"
ET.register_namespace("",ns)
urlset=ET.Element("{"+ns+"}urlset")
image_ns="http://www.google.com/schemas/sitemap-image/1.1"
ET.register_namespace("image",image_ns)
card_by_url={BASE+"blog/"+c["href"]: c for c in cards}
for url in [BASE,BASE+"blog/"]+list(card_by_url):
    node=ET.SubElement(urlset,"{"+ns+"}url")
    ET.SubElement(node,"{"+ns+"}loc").text=url
    image=card_by_url.get(url,{}).get('image')
    if image:
        ET.SubElement(ET.SubElement(node,"{"+image_ns+"}image"),"{"+image_ns+"}loc").text=BASE+"assets/articles/"+image['cover']
ET.indent(urlset)
ET.ElementTree(urlset).write(ROOT/"sitemap.xml",encoding="utf-8",xml_declaration=True)
print(f"PASS {len(cards)} crawlable cards, {len(cards)+2} canonical sitemap URLs")

# Apply the canonical privacy policy to new pages before publication.
from security_check import run as check_security
check_security(apply=True)
