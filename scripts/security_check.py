#!/usr/bin/env python3
"""Apply/verify static-site security without dependencies or network calls."""
import argparse
import html
import json
import re
import subprocess
from html.parser import HTMLParser
from pathlib import Path
from urllib.parse import urlsplit

ROOT = Path(__file__).resolve().parents[1]
DOCS = ROOT / 'docs'
BASE = "default-src 'none'; base-uri 'none'; object-src 'none'; form-action 'none'; frame-src 'none'; worker-src 'none';"
GA_SCRIPT = ' https://www.googletagmanager.com'
GA_IMG = ' https://www.googletagmanager.com https://*.google-analytics.com'
GA_CONNECT = GA_IMG + ' https://*.google.com'

def policy(home):
    return (BASE + " script-src 'self'" + (GA_SCRIPT if home else '') +
            "; style-src 'self'; img-src 'self'" + (GA_IMG if home else '') +
            "; font-src 'self'; connect-src 'self'" + (GA_CONNECT if home else '') + ';')

def harden(path):
    source = path.read_text()
    source = re.sub(r'<meta\s+[^>]*(?:http-equiv=["\']Content-Security-Policy["\']|name=["\']referrer["\'])[^>]*>\s*', '', source, flags=re.I)
    meta = '<meta http-equiv="Content-Security-Policy" content="' + html.escape(policy(path == DOCS/'index.html'), quote=False) + '">\n<meta name="referrer" content="no-referrer">'
    source, n = re.subn(r'(<meta\s+charset=["\']utf-8["\'][^>]*>)', r'\1\n' + meta, source, count=1, flags=re.I)
    assert n == 1, path.name
    path.write_text(source)

class Page(HTMLParser):
    def __init__(self, source):
        super().__init__(convert_charrefs=True)
        self.tags = []
        self.feed(source)
    def handle_starttag(self, tag, attrs):
        self.tags.append((tag, dict(attrs)))

def require(condition, path, message):
    if not condition:
        raise ValueError(f'{path.relative_to(ROOT)}: {message}')

def check_page(path):
    src = path.read_text()
    home = path == DOCS/'index.html'
    tags = Page(src).tags
    csp = [(i,a.get('content')) for i,(t,a) in enumerate(tags) if t=='meta' and a.get('http-equiv','').lower()=='content-security-policy']
    ref = [a.get('content') for t,a in tags if t=='meta' and a.get('name','').lower()=='referrer']
    require(len(csp)==1 and csp[0][1]==policy(home), path, 'missing/changed CSP')
    require(ref==['no-referrer'], path, 'missing/changed referrer policy')
    scripts=[]
    for i,(tag,attrs) in enumerate(tags):
        require(not any(k.startswith('on') or k=='style' for k in attrs),path,'inline handler/style')
        require(tag not in ('form','textarea','iframe','object','embed','style','base'),path,f'forbidden element {tag}')
        if tag=='input':
            # Only the static, unnamed blog search; no form and no analytics on this page.
            require(path in (DOCS/'blog'/'index.html', DOCS/'en'/'blog'/'index.html') and attrs.get('id')=='article-search' and attrs.get('type')=='search' and attrs.get('autocomplete')=='off' and not any(k in attrs for k in ('name','value','form','formaction')),path,'unexpected input or submission path')
        if tag in ('script','link','img'):
            require(csp[0][0]<i,path,'resource before CSP')
        for key in ('href','src','action','poster','data'):
            v=attrs.get(key,'').strip()
            require(not v.lower().startswith(('javascript:','vbscript:','http:','//')),path,'unsafe or mixed URL')
        if tag=='script':
            if 'src' in attrs:
                rel=urlsplit(attrs['src'])
                expected={'assets/app.js','assets/analytics.js'} if home else {'assets/app.js'} if path == DOCS/'lab.html' else {'../../assets/app.js'} if path.is_relative_to(DOCS/'en'/'blog') else {'../assets/app.js'}
                require(not rel.scheme and not rel.netloc and rel.path in expected,path,'unexpected script source')
                scripts.append(rel.path)
            else:
                require(attrs.get('type')=='application/ld+json',path,'inline executable script')
        if tag=='img':
            rel=urlsplit(attrs.get('src',''))
            require(not rel.scheme and not rel.netloc,path,'remote image')
            for entry in attrs.get('srcset','').split(','):
                if not entry.strip():continue
                tokens=entry.strip().split();rel=urlsplit(tokens[0]);require(not rel.scheme and not rel.netloc and not tokens[0].startswith('//') and not rel.query and not rel.fragment,path,'remote or unsafe srcset')
                require(len(tokens)==2 and re.fullmatch(r'[1-9][0-9]*w',tokens[1]) is not None,path,'unexpected srcset descriptor')
                require((path.parent/rel.path).resolve().is_file() and (path.parent/rel.path).resolve().is_relative_to(DOCS),path,'missing or unsafe srcset image')
        if tag=='link' and attrs.get('rel') in ('stylesheet','icon'):
            rel=urlsplit(attrs.get('href',''))
            require(not rel.scheme and not rel.netloc,path,'remote stylesheet/icon')
        if tag=='a' and attrs.get('target')=='_blank':
            require({'noopener','noreferrer'}.issubset(attrs.get('rel','').split()),path,'external link missing noreferrer/noopener')
    custom_lab = [a for t,a in tags if t=='a' and urlsplit(a.get('href','')).netloc=='hdrx.id']
    expected_lab = {'https://hdrx.id/y/'+code for code in ('9PH4D29E','Cg8CxsL5','PdK5EFAt','PdXlaupi','KYSXpuds','e0K5s9V3','gidG26de','2ptonDtn','8rEw99rS','LAsgN1WL','6p4292uo','wBgIZBbQ','0GkdReLV','DAtKPfI4')} if path in (DOCS/'lab.html',DOCS/'en/lab.html') else set()
    require(len(custom_lab)==len(expected_lab) and {a['href'] for a in custom_lab}==expected_lab,path,'unexpected Halodoc custom link')
    require(all(a.get('target')=='_blank' and {'noopener','noreferrer','sponsored'}.issubset(a.get('rel','').split()) for a in custom_lab),path,'unsafe Halodoc custom link')
    require(('assets/analytics.js' in scripts)==home,path,'analytics scope mismatch')
    require(not re.search(r'(?i)(?:Rp|IDR)\s*50[.,]?000',src),path,'consultation price must not appear')
    dm_links=[a for t,a in tags if t=='a' and 'fab' in a.get('class','').split()]
    require(len(dm_links)==1 and dm_links[0].get('href')=='https://ig.me/m/dokterindrakusuma',path,'FAB must link directly to Instagram DM')
    header_dm=[a for t,a in tags if t=='a' and 'header-cta' in a.get('class','').split()]
    require(len(header_dm)==1 and header_dm[0].get('href')=='https://ig.me/m/dokterindrakusuma',path,'header DM route changed')
    consult=[a for t,a in tags if t=='a' and 'header-consult' in a.get('class','').split()]
    require(len(consult)==1 and consult[0].get('href')=='https://www.halodoc.com/tanya-dokter/dr-i-gusti-ngurah-lanang-indrakusuma' and consult[0].get('target')=='_blank' and consult[0].get('aria-label'),path,'missing or incorrect Halodoc header CTA')
    require(not any(t=='dialog' and a.get('id')=='contact-sheet' for t,a in tags),path,'obsolete contact dialog')
    require('↗' not in src,path,'diagonal arrow in site UI')
    require(not any(t=='nav' and 'desktop-nav' in a.get('class','').split() for t,a in tags),path,'top nav must not return')
    require(sum(t=='nav' and 'bottom-nav' in a.get('class','').split() for t,a in tags)==1,path,'missing bottom dock')
    dock=Page(re.search(r'<nav class="bottom-nav"[^>]*>.*?</nav>',src,re.S).group()).tags
    require(sum(t in ('a','button') for t,a in dock)==6,path,'six dock destinations required')
    homecare=[a for t,a in dock if t=='a' and a.get('class')=='dock-homecare']
    expected=('../' if path.parent.name=='blog' else '')+'lab.html'
    require(len(homecare)==1 and homecare[0].get('href')==expected,path,'Homecare dock route mismatch')
    require((homecare[0].get('aria-current')=='page')==(path.name=='lab.html'),path,'Homecare dock selected state mismatch')
    require(sum(t=='a' and 'google-review' in a.get('class','').split() for t,a in tags)==1,path,'missing shared Google review badge')
    require(not any(t=='a' and a.get('href','').lower().startswith(('mailto:','tel:','https://wa.me/')) for t,a in tags),path,'non-DM contact route')
    require(any(t=='link' and a.get('rel')=='stylesheet' and urlsplit(a.get('href','')).path.endswith('assets/care-bento-v5.css') for t,a in tags),path,'missing approved visual stylesheet')
    if not home:
        require(not re.search(r'googletagmanager|google-analytics\.com|G-3G1E5JFB8F',src,re.I),path,'tracking reference on blog')
    for block in re.findall(r'<script\s+type="application/ld\+json"[^>]*>(.*?)</script>',src,flags=re.S|re.I):
        json.loads(block)

# Detect common credential patterns; this is a guardrail, not proof of absence.
SECRETS = [
    r'-----BEGIN (?:RSA |EC |OPENSSH |DSA )?PRIVATE KEY-----',
    r'\b(?:gh[pousr]_[A-Za-z0-9]{30,}|github_pat_[A-Za-z0-9_]{30,})\b',
    r'\b(?:AKIA|ASIA)[A-Z0-9]{16}\b',
    r'\bAIza[0-9A-Za-z_-]{35}\b',
    r'(?im)^\s*(?:api[_-]?key|secret[_-]?key|password|access[_-]?token|client[_-]?secret)\s*[:=]\s*["\x27][^"\x27]{8,}["\x27]',
]
def check_secrets():
    paths=subprocess.check_output(['git','ls-files','--cached','--others','--exclude-standard','-z'],cwd=ROOT).decode().split('\0')
    for name in sorted(set(filter(None,paths))):
        path=ROOT/name
        if not path.is_file():
            continue
        require(not re.search(r'(?i)(?:^|/)(?:\.env(?:\..*)?|id_rsa|credentials\.json|secrets\.json)(?:$|/)|\.(?:pem|p12|key|sqlite|db)$',name),path,'sensitive file type/name')
        try:
            txt=path.read_text()
        except UnicodeDecodeError:
            continue
        require(not any(re.search(pattern,txt) for pattern in SECRETS),path,'possible credential pattern (value withheld)')

def run(apply=False):
    pages=sorted(DOCS.rglob('*.html'))
    assert pages
    for path in pages:
        if apply:
            harden(path)
        check_page(path)
    check_secrets()
    print(f'PASS security: {len(pages)} HTML pages, strict CSP, no-referrer, asset scope, credential pattern check')

if __name__=='__main__':
    p=argparse.ArgumentParser()
    p.add_argument('--apply',action='store_true',help='insert the enforced policy before checking')
    run(p.parse_args().apply)
