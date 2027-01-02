#!/usr/bin/env python3
"""Attach one verified, original 1200x800 WebP illustration and its 480x320 thumbnail."""
import argparse, html, json, re
from pathlib import Path
ROOT=Path(__file__).resolve().parents[1]/'docs'
BASE='https://igustiindrakusuma.github.io/praktik-indrakusuma/'
CSS='<link rel="stylesheet" href="../assets/article-images-v1.css">'
CSS_RE=r'<link rel="stylesheet" href="\.\./assets/article-images-v1\.css(?:\?v=[^\"]+)?">'

def attach(slug, image_base, alt):
    assert re.fullmatch(r'[a-z0-9-]+\.html',slug),slug
    assert re.fullmatch(r'[a-z0-9-]+',image_base),image_base
    assert 12 <= len(alt.strip()) <= 180 and not re.search(r'[<>]',alt),alt
    cover=image_base+'.webp'; thumb=image_base+'-480.webp'
    for name,max_bytes in [(cover,150_000),(thumb,45_000)]:
        file=ROOT/'assets/articles'/name
        assert file.is_file() and 1000 <= file.stat().st_size <= max_bytes,name
        data=file.read_bytes();assert data[:4]==b'RIFF' and data[8:12]==b'WEBP',name
    catalog=ROOT/'blog/articles.json'; cards=json.loads(catalog.read_text())
    card=next(c for c in cards if c['href']==slug)
    assert all(c is card or c.get('image',{}).get('cover')!=cover for c in cards),'image must be unique to the article'
    card['image']={'cover':cover,'thumb':thumb,'alt':alt.strip(),'width':1200,'height':800}
    catalog.write_text(json.dumps(cards,ensure_ascii=False,indent=2)+'\n')
    p=ROOT/'blog'/slug; s=p.read_text(); media=BASE+'assets/articles/'+cover; esc=html.escape
    if not re.search(CSS_RE,s):s=re.sub(r'(<link rel="stylesheet" href="\.\./assets/care-bento-v5\.css[^\"]*">)',r'\1'+CSS,s,count=1)
    assert re.search(CSS_RE,s)
    # Keep article text, publication and clinical review dates untouched.
    s=re.sub(r'<figure class="article-hero">.*?</figure>\s*','',s,flags=re.S)
    figure=f'<figure class="article-hero"><img src="../assets/articles/{cover}" srcset="../assets/articles/{thumb} 480w, ../assets/articles/{cover} 1200w" sizes="(max-width: 720px) 92vw, 880px" width="1200" height="800" alt="{esc(alt,quote=True)}" loading="eager" decoding="async" fetchpriority="high"><figcaption>Ilustrasi AI, bukan foto pasien atau dokumentasi kasus.</figcaption></figure>\n'
    assert '<div class="reader-body">' in s
    s=s.replace('<div class="reader-body">',figure+'<div class="reader-body">',1)
    # Remove prior image-specific meta only to make the operation repeatable.
    s=re.sub(r'<meta\s+(?:property|name)="(?:og:image(?::(?:alt|width|height|type))?|twitter:(?:card|image|image:alt))"[^>]*>\s*','',s,flags=re.I)
    pmeta=f'<meta property="og:image" content="{media}"><meta property="og:image:width" content="1200"><meta property="og:image:height" content="800"><meta property="og:image:type" content="image/webp"><meta property="og:image:alt" content="{esc(alt,quote=True)}"><meta name="twitter:card" content="summary_large_image"><meta name="twitter:image" content="{media}"><meta name="twitter:image:alt" content="{esc(alt,quote=True)}">\n'
    if not re.search(r'<meta\s+name="robots"',s,re.I):pmeta+='<meta name="robots" content="max-image-preview:large">\n'
    s=s.replace('</head>',pmeta+'</head>',1)
    def enrich(m):
        obj=json.loads(m.group(1))
        if obj.get('@type')=='BlogPosting':
            obj['image']={'@type':'ImageObject','url':media,'width':1200,'height':800,'caption':'Ilustrasi AI: '+alt.strip()}
            return '<script type="application/ld+json">'+json.dumps(obj,ensure_ascii=False,separators=(',',':'))+'</script>'
        return m.group(0)
    s=re.sub(r'<script type="application/ld\+json">(.*?)</script>',enrich,s,flags=re.S);p.write_text(s)
    blog=ROOT/'blog/index.html'; bs=blog.read_text()
    if not re.search(CSS_RE,bs):blog.write_text(re.sub(r'(<link rel="stylesheet" href="\.\./assets/care-bento-v5\.css[^\"]*">)',r'\1'+CSS,bs,count=1))
    print('Attached',slug,cover)

if __name__=='__main__':
 p=argparse.ArgumentParser();p.add_argument('slug');p.add_argument('image_base');p.add_argument('alt');a=p.parse_args();attach(a.slug,a.image_base,a.alt)
