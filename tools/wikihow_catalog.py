"""Construit le catalogue des tutos wikiHow en français pour l'appli.

1. Parcourt les catégories « Passe-temps » de fr.wikihow.com (et leurs sous-catégories liées aux loisirs créatifs).
2. Ajoute les pages du plan du site dont l'adresse parle clairement d'un art (crochet, tricot, origami…).
3. Ouvre chaque tuto et ne garde que ceux qui ont au moins 3 étapes illustrées.
4. Classe chaque tuto dans un des 11 arts de l'appli.

Le texte de wikiHow est sous licence CC BY-NC-SA ; leurs images ne sont pas libres, donc l'appli
ne les copie pas : elle ouvre la page wikiHow d'origine.
Usage : python3 wikihow_catalog.py <sortie.js> <rapport.json>
"""
import html, json, re, sys, time, urllib.parse, urllib.request
from concurrent.futures import ThreadPoolExecutor

BASE = "https://fr.wikihow.com/"
UA = "PatronsLibres/1.3 (https://github.com/timo12000-hub/patrons-libres; catalogue de tutos)"
OUT_JS, OUT_REPORT = sys.argv[1], sys.argv[2]

def get(url, tries=3):
    for k in range(tries):
        try:
            req = urllib.request.Request(url, headers={"User-Agent": UA, "Accept-Language": "fr"})
            with urllib.request.urlopen(req, timeout=30) as r:
                return r.read().decode("utf-8", "replace")
        except Exception as e:
            err = e; time.sleep(2 + 3 * k)
    print("  échec", url, err); return ""

def slug_of(href):
    href = urllib.parse.unquote(href)
    href = href.replace("https://fr.wikihow.com/", "/")
    return href[1:] if href.startswith("/") else href

# --- 1. Catégories -------------------------------------------------------------------------
CRAFTY = re.compile(r"couture|tricot|confection|crochet|broder|origami|papier|bijou|perle|artisanat|cr[ée]ati|bricolage|loisir|passetemps|tissage|macram|textile|aiguille|tissu|v[êe]tement|accessoire|d[ée]coration", re.I)
seen_cats, cat_articles, cats_of = set(), {}, {}
queue = [("Passetemps", 0)]
while queue:
    cat, depth = queue.pop(0)
    if cat in seen_cats or depth > 3: continue
    seen_cats.add(cat)
    h = get(BASE + "Cat%C3%A9gorie:" + urllib.parse.quote(cat))
    if not h: continue
    i = h.find('id="cat_all"')
    arts = [slug_of(x) for x in re.findall(r'href="(https://fr\.wikihow\.com/[^"#?]+)"', h[i:]) if i >= 0]
    arts = [a for a in dict.fromkeys(arts) if ":" not in a and "/" not in a]
    cat_articles[cat] = arts
    for a in arts: cats_of.setdefault(a, set()).add(cat)
    subs = [slug_of(x).split(":", 1)[1] for x in re.findall(r'href="((?:https://fr\.wikihow\.com)?/Cat%C3%A9gorie:[^"#?]+)"', h)]
    for s in dict.fromkeys(subs):
        if s not in seen_cats and (depth == 0 or CRAFTY.search(s)): queue.append((s, depth + 1))
    print("catégorie", cat, len(arts), "tutos ;", len(subs), "liens de catégorie")
    time.sleep(0.4)

# --- 2. Plan du site -----------------------------------------------------------------------
STRONG = re.compile(r"crochet|tricot|point-de-croix|broder|broderie|coudre|couture|ourlet|machine-à-coudre|macramé|origami|en-papier|patchwork|courtepointe|frivolité|dentelle|tisser|tissage|bracelet-brésilien|bracelet-de-l.amitié|scoubidou|perles|enfiler-des-perles|pompon|feutrine|amigurumi|granny", re.I)
NOISE = re.compile(r"côtes-(de|d|cassées)|fracture|cuire|recette|cuisine|crochet-(de|à)-|serrure|cheveux|capillaire|fièvre|acné|aisselle|piercing|quiz|iphone|android|ordinateur|pâtisser|cocotte-(en-fonte|minute)", re.I)
sm = get(BASE + "sitemap.xml")
for loc in re.findall(r"<loc>([^<]*)</loc>", sm):
    s = slug_of(loc)
    if STRONG.search(s) and not NOISE.search(s): cats_of.setdefault(s, set()).add("plan-du-site")

# --- 3. Vérification de chaque tuto --------------------------------------------------------
def inspect(slug):
    h = get(BASE + urllib.parse.quote(slug, safe="-()'’,.!"))
    if not h: return None
    m = re.search(r"<title>(.*?)</title>", h, re.S)
    title = re.sub(r"\s*[:|-]\s*\d+\s+étapes.*$|\s*-\s*wikiHow.*$", "", (m.group(1) if m else slug).strip())
    title = re.sub(r"^Comment\s+", "", title).strip()
    first = h.find('class="steps_list_2"')
    steps = len(re.findall(r'<li id="step-id-', h))
    imgs = len(re.findall(r'class="mwimg', h[first:])) if first >= 0 else 0
    parts = len(re.findall(r'class="altblock"', h))
    desc = re.search(r'<meta name="description" content="([^"]*)"', h)
    cats = set(slug_of(c).split(":", 1)[1] for c in re.findall(r'href="(/Cat%C3%A9gorie:[^"#?]+)"', h))
    title = html.unescape(title)
    return {"s": slug, "t": title[:1].upper() + title[1:], "n": steps, "img": imgs, "p": parts,
            "d": html.unescape(desc.group(1) if desc else "")[:240], "cats": sorted(cats)}

slugs = sorted(cats_of)
print(len(slugs), "tutos à vérifier")
with ThreadPoolExecutor(4) as ex: pages = list(ex.map(inspect, slugs))

# --- 4. Classement par art -----------------------------------------------------------------
RULES = [
    ("croix", r"point-de-croix|point de croix|aïda"),
    ("crochet", r"crochet|amigurumi|granny"),
    ("tricot", r"tricot|tricoter|mailles?|aiguilles-à-tricoter|torsade"),
    ("broderie", r"broder|broderie|point-de-tige|point-de-chaînette|nœud-français|point de bourdon"),
    ("dentelle", r"dentelle|frivolité|fuseaux|napperon"),
    ("patchwork", r"patchwork|courtepointe|quilt|matelass"),
    ("macrame", r"macramé|bracelet-brésilien|bracelet-de-l.amitié|scoubidou|nœuds?-(plat|coulant|de-base)|paracorde|attrape-rêve"),
    ("tissage", r"tisser|tissage|métier-à-tisser|tapisserie|panier-tressé|tresser-du-|tresser-avec"),
    ("origami", r"origami|en-papier|plier-du-papier|pliage|cocotte-en-papier|guirlande-de-personnages|flocon"),
    ("perles", r"perles?|bijou|bracelet|collier|boucles?-d.oreilles|bague|pendentif"),
    ("couture", r"coudre|couture|ourlet|machine-à-coudre|patron|fermeture-éclair|bouton|pince|biais|repriser|raccommod|faufil|jupe|robe|tablier|coussin|taie|chouchou|sac|trousse|doudou|peluche|poupée|costume|déguisement|masque-en-tissu|feutrine"),
]
CRAFT_CATS = re.compile(r"Couture|tricot|confection|Origami|Bijou|Artisanat|Loisirs-cr|Papier|Perles|Bricolage", re.I)
out, rejets = [], []
for p in pages:
    if not p: continue
    hay = (p["s"] + " " + p["t"]).lower()
    craft = next((c for c, rx in RULES if re.search(rx, hay)), None)
    crafty_cat = any(CRAFT_CATS.search(c) for c in p["cats"])
    if not craft and crafty_cat and any(re.search("Origami|Papier", c) for c in p["cats"]): craft = "origami"
    if not craft and crafty_cat and any(re.search("Couture|confection", c) for c in p["cats"]): craft = "couture"
    reason = None
    if p["n"] < 3: reason = "moins de 3 étapes"
    elif p["img"] < 3: reason = "étapes sans images"
    elif not craft: reason = "pas un art de l'appli"
    elif not crafty_cat and not re.search(STRONG.pattern, p["s"], re.I): reason = "hors loisirs créatifs"
    elif NOISE.search(p["s"]): reason = "hors sujet"
    if reason: rejets.append({"s": p["s"], "raison": reason, "cats": p["cats"]}); continue
    out.append({"s": p["s"], "t": p["t"], "c": craft, "n": p["n"], "p": p["p"], "d": p["d"]})

out.sort(key=lambda x: (x["c"], x["t"]))
with open(OUT_JS, "w", encoding="utf-8") as f:
    f.write("/* Tutos wikiHow en français vérifiés (texte CC BY-NC-SA, wikiHow). Généré par tools/wikihow_catalog.py. */\n")
    f.write("var WIKIHOW = " + json.dumps(out, ensure_ascii=False, separators=(",", ":")) + ";\n")
counts = {}
for o in out: counts[o["c"]] = counts.get(o["c"], 0) + 1
json.dump({"gardes": len(out), "par_art": counts, "rejets": rejets, "categories": {k: len(v) for k, v in cat_articles.items()}},
          open(OUT_REPORT, "w"), ensure_ascii=False, indent=1)
print("gardés", len(out), counts, "rejetés", len(rejets))
