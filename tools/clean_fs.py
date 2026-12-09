"""Nettoie les SVG FreeSewing : garde seulement les contours des pièces, applique le style de l'appli."""
import re, sys, os, xml.etree.ElementTree as ET
SRC, DST = sys.argv[1], sys.argv[2]
NS = '{http://www.w3.org/2000/svg}'
KEEP = re.compile(r'\b(fabric|lining|interfacing|various|canvas)\b')
def rnd(s): return re.sub(r'-?\d+\.\d+', lambda m: ('%.1f' % float(m.group())).rstrip('0').rstrip('.'), s)
DROP = re.compile(r'\b(note|mark|logo|hidden|sa|help|text[-\w]*|center)\b')
LOOSE = [False]
def keep(c):
    if LOOSE[0]: return not DROP.search(c)
    return bool(KEEP.search(c)) and 'hidden' not in c
def clean(el):
    out = []
    for ch in list(el):
        tag = ch.tag.replace(NS, '')
        if tag == 'g':
            kids = clean(ch)
            if kids:
                t = ch.get('transform'); out.append('<g%s>%s</g>' % (' transform="%s"' % rnd(t) if t else '', ''.join(kids)))
        elif tag in ('circle', 'ellipse', 'rect'):
            c = ch.get('class') or ''
            if keep(c):
                a = ' '.join('%s="%s"' % (k, rnd(v)) for k, v in ch.attrib.items() if k in ('cx','cy','r','rx','ry','x','y','width','height','transform'))
                out.append('<%s class="f" %s/>' % (tag, a))
        elif tag == 'path':
            c = ch.get('class') or ''
            if keep(c) and not re.search(r'\bsa\b', c) and ch.get('d'):
                k = 'd' if re.search(r'dash|dott|lash', c) else ('l' if 'lining' in c or 'interfacing' in c else 'f')
                out.append('<path class="%s" d="%s"/>' % (k, rnd(ch.get('d', ''))))
    return out
for fn in sorted(os.listdir(SRC)):
    root = ET.parse(os.path.join(SRC, fn)).getroot()
    vb = root.get('viewBox')
    LOOSE[0] = False; body = ''.join(clean(root))
    if '<path' not in body and '<circle' not in body: LOOSE[0] = True; body = ''.join(clean(root))
    svg = ('<svg xmlns="http://www.w3.org/2000/svg" viewBox="%s"><style>path,circle,ellipse,rect{fill:none;stroke-linejoin:round;vector-effect:non-scaling-stroke}'
           '.f{fill:#f6e3d8;stroke:#b5523b;stroke-width:1.6}.l{fill:#e6ecdf;stroke:#5f7a5a;stroke-width:1.4}.d{stroke:#b5523b;stroke-width:1;stroke-dasharray:4 3;opacity:.6}</style>%s</svg>') % (vb, body)
    open(os.path.join(DST, fn), 'w').write(svg)
print('ok')
