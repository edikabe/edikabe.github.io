"""Refresh the static repository list from GitHub's public user endpoint."""
from html import escape
import json
from pathlib import Path
import sys

pages = json.load(sys.stdin)
rows = []
for page in pages:
    for repo in page:
        if repo['visibility'] != 'public' or repo['owner']['login'] != 'edikabe':
            continue
        name = escape(repo['name'])
        if name == 'edikabe.github.io':
            continue
        language = escape(repo['language'] or '—')
        rows.append(f'<li><a href="https://github.com/edikabe/{name}">{name}<span>{language}</span>↗</a></li>')
if not rows:
    raise SystemExit('Empty repository list')
path = Path('index.html')
start, rest = path.read_text().split('<ul>')
_, end = rest.split('</ul>')
path.write_text(start + '<ul>\n' + '\n'.join(rows) + '\n</ul>' + end)
