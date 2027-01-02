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
    # Add the same accessible, non-tracking actions to every public article.
    article=BLOG/slug
    source=article.read_text()
    action_start='<!-- BEGIN ARTICLE ENGAGEMENT -->'
    action_end='<!-- END ARTICLE ENGAGEMENT -->'
    heart='<svg viewBox="0 0 24 24" aria-hidden="true" fill="none" stroke="currentColor" stroke-width="1.8" stroke-linecap="round" stroke-linejoin="round"><path d="M20.8 8.7c0 4.1-4.9 7.8-8.8 11.1C8.1 16.5 3.2 12.8 3.2 8.7a4.7 4.7 0 0 1 8.8-2.3 4.7 4.7 0 0 1 8.8 2.3Z"/></svg>'
    share='<svg viewBox="0 0 24 24" aria-hidden="true" fill="none" stroke="currentColor" stroke-width="1.8" stroke-linecap="round" stroke-linejoin="round"><path d="M12 15V3m-4 4 4-4 4 4M7 10H5a1.5 1.5 0 0 0-1.5 1.5v8A1.5 1.5 0 0 0 5 21h14a1.5 1.5 0 0 0 1.5-1.5v-8A1.5 1.5 0 0 0 19 10h-2"/></svg>'
    action=action_start+'<div class="article-engagement" aria-label="Interaksi artikel" hidden><button class="engagement-button article-like" data-article-like type="button" aria-pressed="false" title="Pilihan suka hanya pada halaman ini">'+heart+'<span>Suka</span></button><button class="engagement-button article-share" data-article-share type="button">'+share+'<span>Bagikan</span></button><span class="article-action-status" role="status" aria-live="polite"></span></div>'+action_end
    if action_start in source:
        assert source.count(action_start)==source.count(action_end)==1
        source=source[:source.index(action_start)]+action+source[source.index(action_end)+len(action_end):]
    else:
        byline=re.search(r'<p class="reader-byline">.*?</p>',source,re.S)
        if byline:source=source[:byline.end()]+'\n'+action+source[byline.end():]
        else:
            marker='<div class="reader-body">'
            assert source.count(marker)==1,slug
            source=source.replace(marker,action+'\n'+marker,1)
    article.write_text(source)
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
    rendered.append(f'<a class="{cls}" href="{e(slug,quote=True)}">{media}<div class="card-top"><span class="card-icon">{icon}</span><p class="category">{e(card["category"].capitalize())}</p></div><h3>{e(card["title"])}</h3><p class="article-excerpt">{e(card["excerpt"])}</p><span class="text-link article-action">Baca artikel</span></a>')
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

# Landing page: catalog order is newest-first. Render three crawlable links with
# the same verified article thumbnails; no fetching or JavaScript is required.
latest=[]
for card in cards[:3]:
    e=html.escape
    image=card.get('image')
    media=''
    if image:
        media=f'<img class="latest-media" src="assets/articles/{e(image["thumb"],quote=True)}" width="480" height="320" alt="{e(image["alt"],quote=True)}" loading="lazy" decoding="async">'
    latest.append(f'<a class="latest-card" href="blog/{e(card["href"],quote=True)}">{media}<div class="latest-card-body"><p class="latest-category">{e(card["category"].capitalize())}</p><h3>{e(card["title"])}</h3><p class="latest-excerpt">{e(card["excerpt"])}</p><span class="latest-read">Baca artikel</span></div></a>')
home=ROOT/"index.html"
s=home.read_text()
start="<!-- BEGIN STATIC LATEST ARTICLES -->"
end="<!-- END STATIC LATEST ARTICLES -->"
assert s.count(start)==s.count(end)==1, "homepage latest cards markers missing"
home.write_text(s[:s.index(start)]+start+'<div class="latest-grid">'+''.join(latest)+'</div>'+end+s[s.index(end)+len(end):])
print(f"PASS {len(latest)} latest article cards on homepage")
# Only canonical URLs for public pages; never include unapproved drafts.
ns="http://www.sitemaps.org/schemas/sitemap/0.9"
ET.register_namespace("",ns)
urlset=ET.Element("{"+ns+"}urlset")
image_ns="http://www.google.com/schemas/sitemap-image/1.1"
ET.register_namespace("image",image_ns)
card_by_url={BASE+"blog/"+c["href"]: c for c in cards}
for url in [BASE,BASE+"blog/",BASE+"lab.html"]+list(card_by_url):
    node=ET.SubElement(urlset,"{"+ns+"}url")
    ET.SubElement(node,"{"+ns+"}loc").text=url
    image=card_by_url.get(url,{}).get('image')
    if image:
        ET.SubElement(ET.SubElement(node,"{"+image_ns+"}image"),"{"+image_ns+"}loc").text=BASE+"assets/articles/"+image['cover']
ET.indent(urlset)
ET.ElementTree(urlset).write(ROOT/"sitemap.xml",encoding="utf-8",xml_declaration=True)
print(f"PASS {len(cards)} crawlable cards, {len(cards)+3} canonical sitemap URLs")

from bilingual import generate as generate_bilingual
generate_bilingual(cards)

# Build localized reading navigation after both language editions exist.
import runpy
runpy.run_path(str(Path(__file__).with_name("reader-layout.py")),run_name="__main__")

# Apply the canonical privacy policy to new pages before publication.
from security_check import run as check_security
check_security(apply=True)
