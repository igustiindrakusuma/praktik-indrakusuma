"""Generate localized, crawlable article contents navigation without changing clinical text."""
import html
import re
from pathlib import Path

ROOT=Path(__file__).resolve().parents[1]/'docs'
START='<!-- BEGIN READER CONTENTS -->'
END='<!-- END READER CONTENTS -->'

def generate(path):
    s=path.read_text()
    s=re.sub(re.escape(START)+r'.*?'+re.escape(END),'',s,flags=re.S)
    en='<html lang="en">' in s
    links=[]
    def heading(m):
        label=html.unescape(re.sub(r'<[^>]+>','',m[1])).strip()
        ident=f'reader-section-{len(links)+1}'
        links.append(f'<li><a href="#{ident}">{html.escape(label)}</a></li>')
        return f'<h2 id="{ident}">{m[1]}</h2>'
    def body(m):
        return m[1]+re.sub(r'<h2(?: id="reader-section-\d+")?>(.*?)</h2>',heading,m[2],flags=re.S)+m[3]
    s,n=re.subn(r'(<div class="reader-body">)(.*?)(</div>)',body,s,count=1,flags=re.S)
    assert n==1 and links,path
    label='In this article' if en else 'Dalam artikel ini'
    sidebar=START+f'<aside class="reader-contents"><nav aria-label="{label}"><p class="reader-contents-title">{label}</p><ol>{"".join(links)}</ol></nav></aside>'+END
    assert s.count('</article></main>')==1,path
    s=s.replace('</article></main>','</article>'+sidebar+'</main>',1)
    # Strip previously generated version, add a version only on article pages.
    s=re.sub(r'(assets/article-images-v1\.css)(?:\?v=[^"\s]+)?',r'\1?v=20270102fluidreader',s)
    path.write_text(s)

if __name__=='__main__':
    for directory in (ROOT/'blog',ROOT/'en/blog'):
        for path in sorted(directory.glob('*.html')):
            if path.name!='index.html':
                generate(path)
