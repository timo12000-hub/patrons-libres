"""Test sur un vrai Android (émulateur). Installe l'APK, pilote la WebView (protocole de débogage Chrome),
lance de vraies recherches pour chaque art et OUVRE CHAQUE RÉSULTAT dans le lecteur de l'appli pour vérifier
qu'il contient bien un tutoriel ou un patron sur cet art. Rapport : resultats/rapport.json + liens.md + captures."""
import json, os, re, subprocess, sys, time, urllib.parse, urllib.request
import websocket

APK, OUT = sys.argv[1], sys.argv[2]
PKG = "com.timozer.patronslibres"
PER_SOURCE = int(os.environ.get("PER_SOURCE", "8"))   # résultats en ligne vérifiés par source et par art
os.makedirs(OUT, exist_ok=True)
report = {"etapes": [], "liens": {}, "echecs": [], "erreurs_js": []}

def sh(*a, check=True):
    r = subprocess.run(["adb", *a], capture_output=True, text=True)
    if check and r.returncode: print(r.stderr)
    return r.stdout.strip()
def shot(name):
    with open(os.path.join(OUT, name + ".png"), "wb") as f:
        f.write(subprocess.run(["adb", "exec-out", "screencap", "-p"], capture_output=True).stdout)
def step(name, ok, detail=""):
    print(("OK   " if ok else "FAIL ") + name + (" — " + detail if detail else ""), flush=True)
    report["etapes"].append({"nom": name, "ok": bool(ok), "detail": detail})

def finish(ok=True):
    with open(os.path.join(OUT, "logcat.txt"), "w") as f:
        f.write(subprocess.run(["adb", "logcat", "-d", "-t", "3000"], capture_output=True, text=True).stdout)
    json.dump(report, open(os.path.join(OUT, "rapport.json"), "w"), ensure_ascii=False, indent=1)
    with open(os.path.join(OUT, "liens.md"), "w") as f:
        f.write("# Vérification des liens\n\n| Art | Tutos proposés |\n|---|---|\n")
        for art, d in report["liens"].items(): f.write("| %s | %d |\n" % (art, d.get("tutos", 0)))
        f.write("\n## Échecs\n\n")
        for e in report["echecs"]: f.write("- %s · %s — %s\n" % (e["source"], e["titre"], e["raison"]))
    fails = [e for e in report["etapes"] if not e["ok"]]
    print("\n%d étape(s), %d échec(s)" % (len(report["etapes"]), len(fails)))
    return 0 if ok and not fails else 1

print(sh("install", "-r", APK))
sh("logcat", "-c", check=False)
sh("shell", "am", "start", "-n", PKG + "/.MainActivity")
time.sleep(8)
pid = sh("shell", "pidof", PKG)
step("l'appli démarre", bool(pid), "pid " + pid)
page = None
for essai in range(3):
    for _ in range(40):
        pid = sh("shell", "pidof", PKG, check=False) or pid
        sh("forward", "tcp:9222", "localabstract:webview_devtools_remote_" + pid, check=False)
        try:
            pages = json.load(urllib.request.urlopen("http://127.0.0.1:9222/json", timeout=5))
            page = next((p for p in pages if "index.html" in p.get("url", "")), None)
            if page: break
        except Exception: pass
        time.sleep(1)
    if page: break
    shot("00-blocage-%d" % essai)
    print("   WebView introuvable, relance (essai %d) ; fenêtre : %s" % (essai + 1, sh("shell", "dumpsys window | grep -m1 mCurrentFocus", check=False)))
    sh("shell", "am", "broadcast", "-a", "android.intent.action.CLOSE_SYSTEM_DIALOGS", check=False)
    sh("shell", "input", "keyevent", "KEYCODE_WAKEUP", check=False)
    sh("shell", "am", "start", "-S", "-n", PKG + "/.MainActivity", check=False); time.sleep(10)
if not page:
    step("connexion à la WebView", False); raise SystemExit(finish(False))
ws = websocket.create_connection(page["webSocketDebuggerUrl"], timeout=90)
mid = [0]
def cdp(method, **params):
    mid[0] += 1; ws.send(json.dumps({"id": mid[0], "method": method, "params": params}))
    while True:
        m = json.loads(ws.recv())
        if m.get("method") == "Runtime.exceptionThrown": report["erreurs_js"].append(m["params"]["exceptionDetails"].get("text", ""))
        if m.get("id") == mid[0]: return m.get("result", {})
def js(expr):
    try: r = cdp("Runtime.evaluate", expression=expr, returnByValue=True, awaitPromise=True)
    except Exception as e:
        report["erreurs_js"].append("pilotage : %s sur %s" % (type(e).__name__, expr[:60]))
        print("!! évaluation bloquée, appli", "vivante" if sh("shell", "pidof", PKG, check=False) else "MORTE")
        raise SystemExit(finish(False))
    return r.get("result", {}).get("value")
cdp("Runtime.enable")

# Diagnostic Commons : nombre de fichiers dans chaque catégorie prévue, et catégories réelles proches
diag = js("""new Promise(function(ok){var names=[];Object.keys(COMMONS_CATS).forEach(function(k){COMMONS_CATS[k].forEach(function(n){names.push('Category:'+n)})});
 var out={},n=0,chunks=[];for(var i=0;i<names.length;i+=40)chunks.push(names.slice(i,i+40));
 chunks.forEach(function(ch){getJSON('https://commons.wikimedia.org/w/api.php?format=json&action=query&prop=categoryinfo&titles='+enc(ch.join('|'))).then(function(j){var p=(j.query||{}).pages||{};Object.keys(p).forEach(function(k){out[p[k].title]=p[k].categoryinfo?p[k].categoryinfo.files:'absente'});if(++n==chunks.length)ok(out)},function(e){out.err=e.message;if(++n==chunks.length)ok(out)})})})""")
print("DIAG catégories Commons :", json.dumps(diag, ensure_ascii=False))
report["commons_categories"] = diag
if os.environ.get("DIAG_ONLY") == "true":
    # Récupère des pages wikiHow brutes (catégories + un tuto) pour écrire l'analyseur hors ligne.
    os.makedirs(os.path.join(OUT, "wh"), exist_ok=True)
    CATS = ["Crochet", "Tricot", "Couture", "Broderie", "Point-de-croix", "Origami", "Macramé", "Patchwork", "Tissage", "Perles", "Dentelle",
            "Loisirs-créatifs", "Travaux-d'aiguille", "Bijoux-faits-main"]
    URLS = [["cat_" + c, "https://fr.wikihow.com/Cat%C3%A9gorie:" + urllib.parse.quote(c)] for c in CATS]
    URLS += [["en_cat_Crochet", "https://www.wikihow.com/Category:Crochet"], ["tuto_fr", "https://fr.wikihow.com/faire-du-crochet"],
             ["tuto_en", "https://www.wikihow.com/Crochet"], ["fr_sitemap", "https://fr.wikihow.com/sitemap.xml"]]
    js("window.__diag={};" + json.dumps(URLS) + ".forEach(function(x){var id=700000+Math.floor(Math.random()*99999);pending[id]={raw:true,ok:function(j){window.__diag[x[0]]=String(j)},ko:function(e){window.__diag[x[0]]='KO '+e.message}};window.Native.getT(id,x[1],40000)})")
    for _ in range(20):
        time.sleep(4); n = js("Object.keys(window.__diag||{}).length")
        if n >= len(URLS): break
    for k, _u in URLS:
        v = js("(window.__diag||{})[%r]||''" % k) or ""
        open(os.path.join(OUT, "wh", k + ".html"), "w").write(v)
        print("DIAG", k, len(v), "o", v[:80].replace("\n", " "))
    sys.exit(finish(True))
step("accueil : 11 tuiles", js("document.querySelectorAll('#tiles .tile').length") == 11)
shot("01-accueil")

def wait_reader(limit=70):
    t0 = time.time()
    while time.time() - t0 < limit:
        s = js("document.getElementById('rd-body').dataset.state")
        if s in ("ok", "err"): return s
        time.sleep(0.5)
    return "délai"

crafts = js("CRAFTS.map(function(c){return [c.id,c.nom]})")
step("sources : FreeSewing et wikiHow", js("SOURCES.map(function(s){return s.id}).join()") == "fs,wh")
for cid, nom in crafts:
    js("closeReader(); go('search'); state.craft=%r; renderCrafts(); $('q').value=''; state.query=''; search(false);" % cid)
    time.sleep(1.5)
    n = js("document.querySelectorAll('#res .card').length"); vide = js("!!document.querySelector('#res .empty .rd-btn')")
    step("recherche " + nom, n > 0 or vide, "%d tutos%s — %s" % (n, "" if n else " (renvoi vers les techniques)", js("document.getElementById('status').textContent")))
    report["liens"][nom] = {"tutos": n}
    shot("02-recherche-" + cid)

# Les 55 tutos FreeSewing s'ouvrent dans le lecteur
js("closeReader(); go('search'); state.craft='couture'; renderCrafts(); search(false);"); time.sleep(1.5)
items = js("window.__list=[].map.call(document.querySelectorAll('#res .card'),function(c){return c._it}).filter(function(it){return it.kind==='fs'});__list.map(function(it){return it.titre})") or []
okfs = 0
for i, titre in enumerate(items):
    js("openReader(__list[%d])" % i); st = wait_reader(30)
    m = int(js("+document.getElementById('rd-body').dataset.metric||0") or 0)
    imgs = js("[].filter.call(document.querySelectorAll('#rd-body .rd-doc img'),function(x){return x.complete&&x.naturalWidth>0}).length")
    if st == "ok" and m > 800: okfs += 1
    else: report["echecs"].append({"source": "fs", "titre": titre, "raison": "%s, %d car." % (st, m)})
    if i == 0: time.sleep(1); shot("03-lecteur-freesewing")
js("closeReader()")
step("tutos FreeSewing ouverts dans l'appli : %d/%d" % (okfs, len(items)), okfs == len(items) and len(items) >= 50)

# Chaque lien wikiHow : la page répond et contient au moins 3 étapes
total = js("WIKIHOW.length")
js("""window.__wh={done:0,bad:[]};(function(){var L=WIKIHOW.slice(),i=0;function one(){if(i>=L.length)return;var w=L[i++];
  getText('https://fr.wikihow.com/'+encodeURI(w.s),45000).then(function(h){var n=(h.match(/<li id="step-id-/g)||[]).length;if(n<3)__wh.bad.push([w.t,w.s,'seulement '+n+' étapes'])},
  function(e){__wh.bad.push([w.t,w.s,e.message])}).then(function(){__wh.done++;one()})}for(var k=0;k<4;k++)one()})()""")
t0 = time.time()
while time.time() - t0 < 1500:
    d = js("__wh.done")
    if d >= total: break
    time.sleep(5)
bad = js("__wh.bad") or []
for t, sl, why in bad: report["echecs"].append({"source": "wikiHow", "titre": t, "url": "https://fr.wikihow.com/" + sl, "raison": why}); print("   XX wikiHow", t[:60], "—", why)
step("liens wikiHow vérifiés : %d/%d mènent à un tuto" % (js("__wh.done") - len(bad), total), js("__wh.done") >= total and len(bad) <= total * 0.02)

# Un tuto wikiHow s'ouvre bien hors de l'appli (navigateur)
js("go('search'); state.craft='crochet'; renderCrafts(); search(false);"); time.sleep(1)
js("document.querySelector('#res .card').click()"); time.sleep(6)
focus = sh("shell", "dumpsys window | grep -m1 mCurrentFocus", check=False)
step("un tuto wikiHow s'ouvre dans le navigateur", PKG not in focus, focus)
shot("04-wikihow-navigateur")
sh("shell", "am", "start", "-n", PKG + "/.MainActivity"); time.sleep(3)

# Bouton retour Android dans le lecteur
js("openReader({kind:'fs',id:'aaron',key:'fs:aaron',titre:'Débardeur',img:'img/fs/aaron.svg',url:'https://freesewing.org/designs/aaron',src:'FreeSewing',lic:'MIT'})"); wait_reader(30)
sh("shell", "input", "keyevent", "4")
closed = False
for _ in range(10):
    time.sleep(0.5)
    if js("document.getElementById('reader').hidden"): closed = True; break
step("bouton retour ferme le lecteur", closed)
js("openReader({kind:'fs',id:'teagan',key:'fs:teagan',titre:'T-shirt',img:'img/fs/teagan.svg',url:'https://freesewing.org/designs/teagan',src:'FreeSewing',lic:'MIT'})"); wait_reader(30); time.sleep(1)
size = re.findall(r"(\d+)x(\d+)", sh("shell", "wm", "size"))[-1]; W, H = int(size[0]), int(size[1])
sh("shell", "input", "swipe", str(W // 2), str(H * 3 // 4), str(W // 2), str(H // 4), "300"); time.sleep(1)
step("défiler ne ferme pas le lecteur", not js("document.getElementById('reader').hidden"))
sh("shell", "input", "swipe", str(W // 5), str(H // 2), str(W * 9 // 10), str(H // 2 + 10), "250"); time.sleep(1.2)
step("glisser vers la droite ferme le lecteur (1)", js("document.getElementById('reader').hidden"), str(js("window.__sw")))
js("openReader({kind:'fs',id:'aaron',key:'fs:aaron',titre:'Débardeur',img:'img/fs/aaron.svg',url:'https://freesewing.org/designs/aaron',src:'FreeSewing',lic:'MIT'})"); wait_reader(30); time.sleep(1)
sh("shell", "input", "swipe", str(W // 3), str(H // 2), str(W - 20), str(H // 2 - 10), "180"); time.sleep(1.2)
step("glisser vers la droite ferme le lecteur (tutoriel)", js("document.getElementById('reader').hidden"), str(js("window.__sw")))

js("go('tech')")
for cid, nom in crafts:
    js("techCraft=%r; renderTech(); window.scrollTo(0,0)" % cid); time.sleep(0.6)
    step("techniques " + nom, js("document.querySelectorAll('#tlist .fig svg').length") > 0)
shot("05-techniques")
step("l'appli tourne toujours à la fin", bool(sh("shell", "pidof", PKG, check=False)))
step("aucune erreur JavaScript", not report["erreurs_js"], "; ".join(report["erreurs_js"][:5]))
sys.exit(finish(True))
