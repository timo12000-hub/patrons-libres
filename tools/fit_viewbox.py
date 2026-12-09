"""Recadre chaque SVG sur l'encombrement réel de ses pièces (via Chrome)."""
import os, re, sys
from playwright.sync_api import sync_playwright
D = sys.argv[1]
with sync_playwright() as p:
    b = p.chromium.launch(executable_path='/usr/bin/google-chrome'); pg = b.new_page()
    for fn in sorted(os.listdir(D)):
        path = os.path.join(D, fn); s = open(path).read()
        pg.set_content('<body>' + s + '</body>')
        bb = pg.evaluate("""() => { const g=document.querySelector('svg'); const r=g.getBBox(); return [r.x,r.y,r.width,r.height]; }""")
        x, y, w, h = bb; pad = max(w, h) * 0.04
        vb = '%.1f %.1f %.1f %.1f' % (x - pad, y - pad, w + 2 * pad, h + 2 * pad)
        s = re.sub(r'viewBox="[^"]*"', 'viewBox="%s"' % vb, s, count=1)
        open(path, 'w').write(s)
    b.close()
print('ok')
