"""Test sur un vrai Android (émulateur). Installe l'APK, pilote la WebView (protocole de débogage Chrome),
lance de vraies recherches pour chaque art et OUVRE CHAQUE RÉSULTAT dans le lecteur de l'appli pour vérifier
qu'il contient bien un tutoriel ou un patron sur cet art. Rapport : resultats/rapport.json + liens.md + captures."""
import json, os, re, subprocess, sys, time, urllib.request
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
        f.write("# Vérification des liens\n\n| Art | Source | Vérifiés | Tutoriel OK |\n|---|---|---|---|\n")
        for art, d in report["liens"].items():
            for src, v in d.items(): f.write("| %s | %s | %d | %d |\n" % (art, src, v["testes"], v["ok"]))
        f.write("\n## Échecs\n\n")
        for e in report["echecs"]: f.write("- **%s** · %s · %s — %s\n" % (e["art"], e["source"], e["titre"], e["raison"]))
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
    URLS = [
      ["fr_cat_crochet", "https://fr.wikihow.com/api.php?action=query&format=json&list=categorymembers&cmlimit=20&cmtitle=Cat%C3%A9gorie:Crochet"],
      ["fr_cat_tricot", "https://fr.wikihow.com/api.php?action=query&format=json&list=categorymembers&cmlimit=20&cmtitle=Cat%C3%A9gorie:Tricot"],
      ["en_cat_crochet", "https://www.wikihow.com/api.php?action=query&format=json&list=categorymembers&cmlimit=20&cmtitle=Category:Crochet"],
      ["fr_opensearch", "https://fr.wikihow.com/api.php?action=opensearch&format=json&limit=10&search=crochet"],
      ["fr_prefix", "https://fr.wikihow.com/api.php?action=query&format=json&list=prefixsearch&pslimit=10&pssearch=faire+du+crochet"],
      ["fr_allcats", "https://fr.wikihow.com/api.php?action=query&format=json&list=allcategories&aclimit=50&acprefix=C"],
      ["fr_page_cats", "https://fr.wikihow.com/api.php?action=query&format=json&prop=categories&redirects=1&titles=Faire%20du%20crochet"],
      ["fr_parse", "https://fr.wikihow.com/api.php?action=parse&format=json&prop=text&redirects=1&page=Faire%20du%20crochet"],
    ]
    js("window.__diag={};" + json.dumps(URLS) + ".forEach(function(x){var id=800000+Math.floor(Math.random()*99999),t0=Date.now();pending[id]={raw:true,ok:function(j){window.__diag[x[0]]=x[0]==='fr_parse'?String(j):'OK '+(Date.now()-t0)+'ms '+String(j).length+' o : '+String(j).slice(0,600)},ko:function(e){window.__diag[x[0]]='KO '+(Date.now()-t0)+'ms '+e.message}};window.Native.getT(id,x[1],30000)})")
    for _ in range(12):
        time.sleep(5); d = js("JSON.parse(JSON.stringify(window.__diag||{}))") or {}
        if len(d) >= len(URLS): break
    for k, v in sorted(d.items()): print("DIAG", k, v.replace("\n", " ")[:620])
    srcs = js("""(function(){var t=(window.__diag||{}).fr_parse||'';var m=t.match(/(?:data-src|src)=\\\\?"([^"\\\\]+\\.(?:jpg|png)[^"\\\\]*)/g)||[];return m.slice(0,6)})()""")
    print("DIAG images trouvées", srcs)
    raw = js("(function(){var t=(window.__diag||{}).fr_parse||'';var i=t.indexOf('steps');return t.slice(Math.max(0,i-200),i+1500)})()")
    print("DIAG extrait étapes", (raw or "")[:1700].replace("\n", " "))
    open(os.path.join(OUT, "wikihow_parse.txt"), "w").write(js("(window.__diag||{}).fr_parse||''") or "")
    sys.exit(finish(True))
step("accueil : 11 tuiles", js("document.querySelectorAll('#tiles .tile').length") == 11)
step("sources de tutoriels uniquement", js("SOURCES.map(function(s){return s.id}).join()") == "fs,gut,ia,wc")
shot("01-accueil")

def wait_reader(limit=70):
    t0 = time.time()
    while time.time() - t0 < limit:
        s = js("document.getElementById('rd-body').dataset.state")
        if s in ("ok", "err"): return s
        time.sleep(0.5)
    return "délai"

# Vérification : ouvrir chaque résultat dans le lecteur et contrôler son contenu
CHECK = r"""(function(cid){
  var b=document.getElementById('rd-body'), it=reader.it, rx=new RegExp('('+CRAFT_RX[cid]+')','gi');
  var txt=b.textContent||'', hits=(txt.match(rx)||[]).length, m=+b.dataset.metric||0;
  if(it.kind==='fs') return {ok: m>800 && b.querySelectorAll('.rd-doc h2').length>=2, why:'tuto '+m+' car.'};
  if(it.kind==='gut') return {ok: m>4000 && hits>=5, why:m+' car., '+hits+' mentions de l\'art'};
  if(it.kind==='ia') return {ok: m>=6, why:m+' pages', pages:m};
  if(it.kind==='wc') return {ok: m>=200, why:'image '+m+' px'};
  return {ok:false, why:'type inconnu'};
})(%r)"""
PAGE_IMG = r"""new Promise(function(ok){var ims=[].slice.call(document.querySelectorAll('#rd-body .rd-page img'),0,3);if(!ims.length)return ok(0);
  ims.forEach(function(i){i.loading='eager';var s=i.src;i.src='';i.src=s});var t0=Date.now();
  (function w(){var n=ims.filter(function(i){return i.complete&&i.naturalWidth>0}).length;if(n===ims.length||Date.now()-t0>25000)return ok(n);setTimeout(w,500)})()})"""
crafts = js("CRAFTS.map(function(c){return [c.id,c.nom]})")
deja = {}
for cid, nom in crafts:
    js("closeReader(); go('search'); state.craft=%r; renderCrafts(); $('q').value=''; state.query=''; search(false);" % cid)
    for _ in range(60):
        if js("document.getElementById('status').textContent.indexOf('…')<0"): break
        time.sleep(1)
    time.sleep(1)
    status = js("document.getElementById('status').textContent")
    items = js("window.__list=[].map.call(document.querySelectorAll('#res .card'),function(c){return c._it});__list.map(function(it,i){return [i,it.kind,it.titre,it.key,it.url]})") or []
    step("recherche " + nom, len(items) > 0, "%d résultats — %s" % (len(items), status))
    shot("02-recherche-" + cid)
    stats, pris, captures = {}, {}, set()
    for i, kind, titre, key, url in items:
        if kind != "fs" and pris.get(kind, 0) >= PER_SOURCE: continue
        pris[kind] = pris.get(kind, 0) + 1
        st = stats.setdefault(kind, {"testes": 0, "ok": 0})
        st["testes"] += 1
        if key in deja and kind != "gut":
            ok, why = deja[key]
        else:
            js("openReader(window.__list[%d])" % i)
            s = wait_reader(90 if kind in ("gut", "ia") else 30)
            if s == "ok":
                r = js(CHECK % cid) or {}
                ok, why = bool(r.get("ok")), r.get("why", "")
                if ok and kind == "ia":
                    n = js(PAGE_IMG); ok = n >= 2; why += ", %d/3 pages affichées" % n
            else:
                ok, why = False, "ne s'ouvre pas (%s) : %s" % (s, (js("document.getElementById('rd-body').textContent") or "")[:100])
            deja[key] = (ok, why)
            if kind not in captures and kind != "fs" or (kind == "fs" and "fs" not in captures):
                captures.add(kind); time.sleep(1.5); shot("03-lecteur-%s-%s" % (cid, kind))
        if ok: st["ok"] += 1
        else: report["echecs"].append({"art": nom, "source": kind, "titre": titre, "url": url, "raison": why})
        print("   %s %-4s %s — %s" % ("ok " if ok else "XX ", kind, titre[:60], why), flush=True)
    js("closeReader()")
    report["liens"][nom] = stats
    tot = sum(v["testes"] for v in stats.values()); okn = sum(v["ok"] for v in stats.values())
    step("liens %s : %d/%d mènent à un tutoriel" % (nom, okn, tot), tot > 0 and okn / tot >= 0.9,
         ", ".join("%s %d/%d" % (k, v["ok"], v["testes"]) for k, v in stats.items()))

# Bouton retour Android dans le lecteur
js("openReader(__list[0])"); wait_reader(30)
sh("shell", "input", "keyevent", "4")
closed = False
for _ in range(10):
    time.sleep(0.5)
    if js("document.getElementById('reader').hidden"): closed = True; break
step("bouton retour ferme le lecteur", closed)
js("openReader(__list[0])"); wait_reader(30); time.sleep(1)
size = re.findall(r"(\d+)x(\d+)", sh("shell", "wm", "size"))[-1]; W, H = int(size[0]), int(size[1])
sh("shell", "input", "swipe", str(W // 2), str(H * 3 // 4), str(W // 2), str(H // 4), "300"); time.sleep(1)
step("défiler ne ferme pas le lecteur", not js("document.getElementById('reader').hidden"))
sh("shell", "input", "swipe", str(W // 5), str(H // 2), str(W * 9 // 10), str(H // 2 + 10), "250"); time.sleep(1.2)
step("glisser vers la droite ferme le lecteur (album de pages)", js("document.getElementById('reader').hidden"))
js("openReader({kind:'fs',id:'aaron',key:'fs:aaron',titre:'Débardeur',img:'img/fs/aaron.svg',url:'https://freesewing.org/designs/aaron',src:'FreeSewing',lic:'MIT'})"); wait_reader(30); time.sleep(1)
sh("shell", "input", "swipe", str(W // 3), str(H // 2), str(W - 20), str(H // 2 - 10), "180"); time.sleep(1.2)
step("glisser vers la droite ferme le lecteur (tutoriel)", js("document.getElementById('reader').hidden"))

js("go('tech')")
for cid, nom in crafts:
    js("techCraft=%r; renderTech(); window.scrollTo(0,0)" % cid); time.sleep(0.6)
    step("techniques " + nom, js("document.querySelectorAll('#tlist .fig svg').length") > 0)
shot("05-techniques")
step("l'appli tourne toujours à la fin", bool(sh("shell", "pidof", PKG, check=False)))
step("aucune erreur JavaScript", not report["erreurs_js"], "; ".join(report["erreurs_js"][:5]))
sys.exit(finish(True))
