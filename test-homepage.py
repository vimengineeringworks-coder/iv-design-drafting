"""Check homepage links, artwork and script references without dependencies."""
from html.parser import HTMLParser
from pathlib import Path
import xml.etree.ElementTree as ET

root = Path(__file__).parent

class Page(HTMLParser):
    def __init__(self):
        super().__init__()
        self.ids = set()
        self.links = []
        self.files = []
    def handle_starttag(self, tag, attrs):
        attrs = dict(attrs)
        if 'id' in attrs:
            assert attrs['id'] not in self.ids, f"Duplicate ID: {attrs['id']}"
            self.ids.add(attrs['id'])
        if tag == 'a' and attrs.get('href', '').startswith('#'):
            self.links.append(attrs['href'][1:])
        if tag in ('img', 'script') and attrs.get('src'):
            self.files.append(attrs['src'])
        if tag == 'link' and attrs.get('rel') == 'stylesheet':
            self.files.append(attrs['href'])

page = Page()
page.feed((root / 'index.html').read_text(encoding='utf-8'))
dynamic = {'civil-plan', 'solar-sheet', 'wind-sheet', 'storage-sheet', 'hybrid-sheet', 'grid-sheet',
           'features', 'workflow', 'toolkit', 'deliverables', 'faq',
           *('solution-' + key for key in ('solar','wind','bess','hybrid','ga','substation','civil'))}
for link in page.links:
    assert link in page.ids | dynamic, f"Missing anchor: {link}"
for file in page.files:
    assert (root / file.split('?')[0]).is_file(), f"Missing file: {file}"
for art in (root / 'assets').glob('engineering-*.svg'):
    ET.parse(art)
print(f"OK: {len(page.links)} anchors, {len(page.files)} assets, SVG artwork valid")
