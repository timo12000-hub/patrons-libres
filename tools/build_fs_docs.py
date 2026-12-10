"""Construit les tutoriels FreeSewing intégrés à l'appli.

Source : dépôt freesewing/freesewing, dossier markdown/org/docs/designs (licence CC BY 4.0 pour la doc).
Pour chaque modèle : Fournitures, Tissu, Coupe, Instructions (français si disponible, sinon anglais).
Sortie : www/fs/<modèle>.js (définit FS_DOCS[nom]) et www/fs/img/<modèle>/*.webp (images compressées).
Les modèles dont les instructions ne sont pas rédigées (trop courtes ou « à faire ») sont exclus.
Usage : python3 build_fs_docs.py <dossier designs> <dossier www>
"""
import json, os, re, sys, html
import markdown
from PIL import Image

SRC, WWW = sys.argv[1], sys.argv[2]
OUT = os.path.join(WWW, "fs"); os.makedirs(os.path.join(OUT, "img"), exist_ok=True)
SECTIONS = [("needs", "Fournitures"), ("fabric", "Tissu"), ("cutting", "Coupe"), ("instructions", "Instructions")]
CALLOUT = {"Note": "note", "Tip": "tip", "Warning": "warn", "Fixme": "note", "Comment": "note", "Related": "note"}

def pick(d):
    for lang in ("fr", "en"):
        p = os.path.join(d, lang + ".md")
        if os.path.exists(p): return p, lang
    return None, None

def img(name, srcdir, design):
    src = os.path.join(srcdir, name)
    if not os.path.exists(src): return None
    base = re.sub(r"[^a-z0-9_-]", "_", os.path.splitext(name)[0].lower())
    if name.lower().endswith(".svg"):   # SVG : copié tel quel, sans script
        rel = "fs/img/%s/%s.svg" % (design, base); dst = os.path.join(WWW, rel); os.makedirs(os.path.dirname(dst), exist_ok=True)
        svg = open(src, encoding="utf-8", errors="ignore").read()
        svg = re.sub(r"<script.*?</script>", "", svg, flags=re.S | re.I); svg = re.sub(r"\son\w+=\"[^\"]*\"", "", svg)
        open(dst, "w", encoding="utf-8").write(svg); return rel
    rel = "fs/img/%s/%s.webp" % (design, base)
    dst = os.path.join(WWW, rel); os.makedirs(os.path.dirname(dst), exist_ok=True)
    if not os.path.exists(dst):
        try:
            im = Image.open(src); im.seek(0); im = im.convert("RGBA")
            bg = Image.new("RGBA", im.size, (255, 255, 255, 255)); bg.alpha_composite(im); im = bg.convert("RGB")
            if im.width > 560: im = im.resize((560, round(im.height * 560 / im.width)), Image.LANCZOS)
            im.save(dst, "WEBP", quality=58, method=6)
        except Exception as e:
            print("  image ignorée", src, e); return None
    return rel

def convert(md, srcdir, design):
    md = re.sub(r"^---\n.*?\n---\n", "", md, flags=re.S)
    md = re.sub(r"<YouTube id=['\"]([^'\"]+)['\"]\s*(playlist)?\s*/>",
                lambda m: "\n[▶ Voir la vidéo sur YouTube](https://www.youtube.com/%s%s)\n" % ("playlist?list=" if m.group(2) else "watch?v=", m.group(1)), md)
    md = re.sub(r"<(DesignOptions|DesignMeasurements|DocsLink|ReadMore)[^>]*/>", "", md)
    for comp, cls in CALLOUT.items():
        md = re.sub(r"<%s[^>]*>" % comp, '\n<div class="callout %s" markdown="1">\n' % cls, md)
        md = md.replace("</%s>" % comp, "\n</div>\n")
    md = re.sub(r"<[A-Z][A-Za-z]*[^>]*/?>|</[A-Z][A-Za-z]*>", "", md)   # composants inconnus
    md = re.sub(r"\]\((/[^)]+)\)", lambda m: "](https://freesewing.org%s)" % m.group(1), md)  # liens internes
    def im(m):
        rel = img(m.group(2), srcdir, design)
        return '![%s](%s)' % (m.group(1), rel) if rel else ""
    md = re.sub(r"!\[([^\]]*)\]\(\.?/?([^)\s]+\.(?:png|jpe?g|gif|webp|svg))\)", im, md, flags=re.I)
    md = re.sub(r"!\[[^\]]*\]\((?!fs/)[^)]*\)", "", md)                 # images distantes ou introuvables
    h = markdown.markdown(md, extensions=["md_in_html", "tables", "sane_lists"])
    h = re.sub(r"<h[56]>", "<p class=\"ct\">", h); h = re.sub(r"</h[56]>", "</p>", h)
    h = re.sub(r"<h1>", "<h3>", h); h = re.sub(r"</h1>", "</h3>", h)
    h = re.sub(r'<a href="(https?://[^"]+)"', r'<a data-ext="\1" href="#"', h)
    h = re.sub(r"<(script|iframe|style)[^>]*>.*?</\1>", "", h, flags=re.S)
    return h

index, skipped = {}, []
for design in sorted(os.listdir(SRC)):
    d = os.path.join(SRC, design)
    ip, lang = pick(os.path.join(d, "instructions"))
    if not ip: skipped.append((design, "pas d'instructions")); continue
    raw = open(ip, encoding="utf-8").read()
    body = re.sub(r"<[^>]+>|^---.*?---", "", raw, flags=re.S)
    words = len(re.findall(r"\w+", body)); steps = len(re.findall(r"^#{2,4} ", raw, re.M))
    unfinished = re.search(r"<Fixme>", raw) and words < 400
    if words < 90 or steps < 2 or unfinished:
        skipped.append((design, "instructions inachevées (%d mots, %d étapes)" % (words, steps))); continue
    parts, langs = [], set()
    for key, label in SECTIONS:
        p, lg = pick(os.path.join(d, key))
        if not p: continue
        langs.add(lg)
        parts.append('<section class="fsd"><h2>%s</h2>%s</section>' % (label, convert(open(p, encoding="utf-8").read(), os.path.join(d, key), design)))
    doc = "".join(parts)
    open(os.path.join(OUT, design + ".js"), "w", encoding="utf-8").write("window.FS_DOCS=window.FS_DOCS||{};FS_DOCS[%s]=%s;\n" % (json.dumps(design), json.dumps({"html": doc, "lang": "fr" if langs == {"fr"} else "fr+en" if "fr" in langs else "en", "steps": steps})))
    index[design] = {"steps": steps, "lang": lang}
open(os.path.join(OUT, "index.js"), "w").write("var FS_INDEX=%s;\n" % json.dumps(index, sort_keys=True))
print("tutoriels :", len(index)); print("exclus :", skipped)
