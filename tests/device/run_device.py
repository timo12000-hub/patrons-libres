"""Test sur un vrai Android (émulateur) : installe l'APK, pilote la WebView par le protocole
de débogage Chrome, lance de VRAIES recherches sur chaque source, fait des captures d'écran."""
import json, os, subprocess, sys, time, urllib.request
import websocket

APK, OUT = sys.argv[1], sys.argv[2]
PKG = "com.timozer.patronslibres"
os.makedirs(OUT, exist_ok=True)
report = {"etapes": [], "sources": {}, "erreurs_js": []}

def sh(*a, check=True):
    r = subprocess.run(["adb", *a], capture_output=True, text=True)
    if check and r.returncode: print(r.stderr)
    return r.stdout.strip()

def shot(name):
    with open(os.path.join(OUT, name + ".png"), "wb") as f:
        f.write(subprocess.run(["adb", "exec-out", "screencap", "-p"], capture_output=True).stdout)

def step(name, ok, detail=""):
    print(("OK   " if ok else "FAIL ") + name + (" — " + detail if detail else ""))
    report["etapes"].append({"nom": name, "ok": bool(ok), "detail": detail})

print(sh("install", "-r", APK))
sh("logcat", "-c", check=False)
sh("shell", "am", "start", "-n", PKG + "/.MainActivity")
time.sleep(8)
pid = sh("shell", "pidof", PKG)
step("l'appli démarre", bool(pid), "pid " + pid)
sh("forward", "tcp:9222", "localabstract:webview_devtools_remote_" + pid)
pages = []
for _ in range(20):
    try:
        pages = json.load(urllib.request.urlopen("http://127.0.0.1:9222/json")); break
    except Exception: time.sleep(1)
page = [p for p in pages if "index.html" in p.get("url", "")][0]
ws = websocket.create_connection(page["webSocketDebuggerUrl"], timeout=90)
mid = [0]
def cdp(method, **params):
    mid[0] += 1; ws.send(json.dumps({"id": mid[0], "method": method, "params": params}))
    while True:
        m = json.loads(ws.recv())
        if m.get("method") == "Runtime.exceptionThrown": report["erreurs_js"].append(m["params"]["exceptionDetails"].get("text", ""))
        if m.get("id") == mid[0]: return m.get("result", {})
def js(expr):
    try:
        r = cdp("Runtime.evaluate", expression=expr, returnByValue=True, awaitPromise=True)
    except Exception as e:
        report["erreurs_js"].append("pilotage : %s sur %s" % (type(e).__name__, expr[:60]))
        alive = sh("shell", "pidof", PKG, check=False)
        print("!! évaluation bloquée (%s), appli %s" % (type(e).__name__, "vivante" if alive else "MORTE"))
        raise SystemExit(finish(False))
    return r.get("result", {}).get("value")
def finish(ok=True):
    with open(os.path.join(OUT, "logcat.txt"), "w") as f:
        f.write(subprocess.run(["adb", "logcat", "-d", "-t", "4000"], capture_output=True, text=True).stdout)
    shot("99-fin")
    json.dump(report, open(os.path.join(OUT, "rapport.json"), "w"), ensure_ascii=False, indent=1)
    fails = [e for e in report["etapes"] if not e["ok"]]
    print("\n%d étape(s), %d échec(s)" % (len(report["etapes"]), len(fails)))
    return 0 if ok and not fails else 1
cdp("Runtime.enable")

# Diagnostic brut des sources : statut et début de réponse, via le pont natif
js("""window.__diag={};[['aic_img843','https://www.artic.edu/iiif/2/2d484387-2509-5e8e-2c43-22f9981972eb/full/843,/0/default.jpg'],['aic_img200','https://www.artic.edu/iiif/2/2d484387-2509-5e8e-2c43-22f9981972eb/full/200,/0/default.jpg'],['aic_lake','https://lakeimagesweb.artic.edu/iiif/2/2d484387-2509-5e8e-2c43-22f9981972eb/full/200,/0/default.jpg'],['gutenberg_opds','https://www.gutenberg.org/ebooks/search.opds/?query=knitting'],['aic','https://api.artic.edu/api/v1/artworks/search?q=embroidery&limit=2'],['cma','https://openaccess-api.clevelandart.org/api/artworks/?q=embroidery&cc0=1&has_image=1&limit=2']].forEach(function(x){var id=900000+Math.floor(Math.random()*9999),t0=Date.now();pending[id]={raw:true,ok:function(j){window.__diag[x[0]]='OK '+(Date.now()-t0)+'ms '+String(j).slice(0,160)},ko:function(e){window.__diag[x[0]]='KO '+(Date.now()-t0)+'ms '+e.message}};window.Native.getT(id,x[1],30000)})""")
for _ in range(8):
    time.sleep(5)
    report["diagnostic"] = js("JSON.parse(JSON.stringify(window.__diag||{}))")
    print("diag", report["diagnostic"])
    if len(report["diagnostic"] or {}) >= 6: break
for k, v in (report["diagnostic"] or {}).items(): print("DIAG", k, v)
report["img_aic_webview"] = ( js("new Promise(function(ok){var r={};var n=0;['https://www.artic.edu/iiif/2/2d484387-2509-5e8e-2c43-22f9981972eb/full/843,/0/default.jpg','https://www.artic.edu/iiif/2/2d484387-2509-5e8e-2c43-22f9981972eb/full/200,/0/default.jpg'].forEach(function(u,i){var im=new Image();im.referrerPolicy='no-referrer';im.onload=function(){r[i]='OK '+im.naturalWidth;if(++n==2)ok(r)};im.onerror=function(){r[i]='KO';if(++n==2)ok(r)};im.src=u});setTimeout(function(){ok(r)},20000)})"))
print("img webview", report["img_aic_webview"])
step("image du musée de Chicago affichée dans l'appli", (report["img_aic_webview"] or {}).get("0", "").startswith("OK"), str(report["img_aic_webview"]))
step("accueil : 11 tuiles", js("document.querySelectorAll('#tiles .tile').length") == 11)
shot("01-accueil")

# Vraies recherches, art par art
crafts = js("CRAFTS.map(function(c){return [c.id,c.nom]})")
for cid, nom in crafts:
    js("state.craft=%r; renderCrafts(); $('q').value=''; state.query=''; search(false);" % cid)
    for _ in range(40):
        done = js("document.getElementById('status').textContent.indexOf('…')<0")
        if done: break
        time.sleep(1)
    st = js("document.getElementById('status').textContent")
    n = js("document.querySelectorAll('#res .card').length")
    time.sleep(3)
    for y in range(0, 12):
        js("window.scrollBy(0, innerHeight)"); time.sleep(0.8)
    time.sleep(5); js("window.scrollTo(0,0)")
    imgs = js("(function(){var a=[].slice.call(document.querySelectorAll('#res .card'));var ok=0,tot=0,par={};a.forEach(function(c){var s=c.querySelector('.badge').textContent,i=c.querySelector('img');par[s]=par[s]||[0,0];par[s][1]++;tot++;if(i&&i.complete&&i.naturalWidth>0){ok++;par[s][0]++}});return [ok,tot,par]})()")
    report["sources"][nom + " images"] = imgs[2]
    titres = js("[].slice.call(document.querySelectorAll('#res .card')).filter(function(c){return /Gutenberg/.test(c.textContent)}).map(function(c){return c.querySelector('.ti').textContent}).slice(0,6)")
    print("   gutenberg :", " | ".join(titres or []))
    print("   images par source :", imgs[2])
    report["sources"][nom] = {"statut": st, "resultats": n, "vignettes_visibles": imgs}
    step("recherche réelle " + nom, n > 0, "%s résultats — %s — vignettes %s/%s" % (n, st, imgs[0], imgs[1]))
    shot("02-recherche-" + cid)

# Recherche en français traduite
js("state.craft='tricot'; renderCrafts(); $('q').value='bonnet'; state.query='bonnet'; search(false);")
time.sleep(15)
step("recherche « bonnet » en tricot", js("document.querySelectorAll('#res .card').length") > 0, js("document.getElementById('status').textContent"))
shot("03-bonnet")

# Fiche détaillée
js("document.querySelector('#res .card').click()"); time.sleep(2)
step("fiche détaillée", js("!document.getElementById('sheet').hidden")); shot("04-fiche")
sh("shell", "input", "keyevent", "4")
closed = False
for _ in range(10):
    time.sleep(0.5)
    if js("document.getElementById('sheet').hidden"): closed = True; break
alive = bool(sh("shell", "pidof", PKG, check=False))
step("bouton retour ferme la fiche", closed, "appli %s, focus : %s" % ("ouverte" if alive else "FERMÉE", sh("shell", "dumpsys window | grep -m1 mCurrentFocus", check=False)))

# Techniques : une capture par art
js("go('tech')")
for cid, nom in crafts:
    js("techCraft=%r; renderTech(); window.scrollTo(0,0)" % cid); time.sleep(1)
    nf = js("document.querySelectorAll('#tlist .fig svg').length")
    step("techniques " + nom, nf > 0, "%s dessins" % nf); shot("05-tech-" + cid)

js("go('fav')"); time.sleep(1); shot("06-favoris")
js("go('info')"); time.sleep(1); shot("07-sources")
alive = sh("shell", "pidof", PKG)
step("l'appli tourne toujours à la fin", bool(alive))
step("aucune erreur JavaScript", not report["erreurs_js"], "; ".join(report["erreurs_js"][:5]))
sys.exit(finish(True))
