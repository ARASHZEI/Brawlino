"""Offline structural validation for the static landing page (standard library only)."""
from html.parser import HTMLParser
from pathlib import Path
import re
from urllib.parse import urlparse

ROOT=Path(__file__).resolve().parents[1]/'docs'
class Page(HTMLParser):
    def __init__(self):
        super().__init__(); self.html={}; self.ids=set(); self.links=[]; self.images=[]; self.h1=0
    def handle_starttag(self, tag, attrs):
        a=dict(attrs)
        if tag=='html': self.html=a
        if tag=='h1': self.h1+=1
        if 'id' in a:
            assert a['id'] not in self.ids; self.ids.add(a['id'])
        if 'href' in a: self.links.append(a['href'])
        if tag=='img':
            assert 'alt' in a
            self.images.append(a['src'])
        assert tag not in ('script','iframe','form'), tag
page=Page(); page.feed((ROOT/'index.html').read_text())
assert page.html=={'lang':'fa','dir':'rtl'} and page.h1==1
for link in page.links+page.images:
    if link.startswith('#'): assert link[1:] in page.ids,link
    elif urlparse(link).scheme: assert urlparse(link).scheme=='https' and urlparse(link).netloc,link
    else: assert (ROOT/link).is_file(),link
assert {'https://daramet.com/Random_bs','https://t.me/arzyn09','https://github.com/ARASHZEI/Brawlino'}.issubset(page.links)
css=(ROOT/'style.css').read_text()
for url in re.findall(r"url\(['\"]?([^)'\"]+)",css): assert (ROOT/url).is_file(),url
assert '@media(max-width:390px)' in css and 'prefers-reduced-motion' in css and ':focus-visible' in css
assert (ROOT/'.nojekyll').is_file() and (ROOT/'assets/OFL.txt').is_file()
print('Website: offline structure, anchors, local assets, language and support links OK')
