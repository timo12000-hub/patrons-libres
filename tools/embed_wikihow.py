"""Intègre le catalogue wikiHow (branche « catalogue ») dans l'appli, en retirant ce qui n'est pas un tuto d'art.
Usage : python3 embed_wikihow.py <wikihow.js du catalogue> <www/js/wikihow.js>"""
import json, re, sys
src, dst = sys.argv[1], sys.argv[2]
s = open(src, encoding="utf-8").read()
W = json.loads(s[s.index("["):s.rindex("]") + 1])
NOT_TUTO = re.compile(r"(?:^|[-\s’'(])(laver|lavage|nettoyer|entretenir|identifier|reconnaître|accrocher|démontage|démonter|sourcier|serrage|cotte|teindre|mesurer|choisir|acheter|vendre|ranger|stocker|repasser|détacher|retirer|enlever|réponses?|questions?|guide-de)", re.I)
keep = [w for w in W if not NOT_TUTO.search(w["s"] + " " + w["t"])]
gone = [w["t"] for w in W if w not in keep]
open(dst, "w", encoding="utf-8").write("/* Tutos wikiHow en français vérifiés : texte CC BY-NC-SA (wikiHow). Généré par tools/wikihow_catalog.py puis tools/embed_wikihow.py. */\nvar WIKIHOW = "
                                      + json.dumps(keep, ensure_ascii=False, separators=(",", ":")) + ";\n")
c = {}
for w in keep: c[w["c"]] = c.get(w["c"], 0) + 1
print("intégrés", len(keep), c); print("retirés", len(gone), gone)
