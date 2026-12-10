"""Tests de l'interface dans Chrome (hors ligne : FreeSewing et le catalogue wikiHow sont intégrés).
Usage : python3 tests/ui_test.py [dossier captures]"""
import os, sys
from playwright.sync_api import sync_playwright

ROOT = os.path.abspath(os.path.join(os.path.dirname(__file__), '..', 'www', 'index.html'))
SHOT = sys.argv[1] if len(sys.argv) > 1 else '/tmp'
fails = []
def check(c, m):
    print(('OK   ' if c else 'FAIL ') + m)
    if not c: fails.append(m)

with sync_playwright() as p:
    b = p.chromium.launch(executable_path='/usr/bin/google-chrome', args=['--allow-file-access-from-files'])
    pg = b.new_page(viewport={'width': 390, 'height': 844})
    errs = []; pg.on('pageerror', lambda e: errs.append(str(e)))
    pg.add_init_script("window.Native={get:function(){},getT:function(){},open:function(u){window.__opened=u}};")
    pg.route('https://**', lambda r: r.abort())
    pg.goto('file://' + ROOT)
    def wait_reader():
        for _ in range(80):
            s = pg.get_attribute('#rd-body', 'data-state')
            if s in ('ok', 'err'): return s
            pg.wait_for_timeout(100)
    def pick(nom):
        pg.click('#tabs button[data-v=search]'); pg.locator('#crafts .chip', has_text=nom).click(); pg.wait_for_timeout(150)

    check(pg.evaluate("SOURCES.map(function(s){return s.id}).join()") == 'fs,wh', 'sources : FreeSewing et wikiHow uniquement')
    check(pg.evaluate("WIKIHOW.length") >= 300, 'catalogue wikiHow intégré : %d tutos' % pg.evaluate("WIKIHOW.length"))
    check(pg.evaluate("WIKIHOW.every(function(w){return w.n>=3&&w.s&&w.t&&CRAFTS.some(function(c){return c.id===w.c})})"), 'chaque tuto wikiHow : au moins 3 étapes et un art connu')
    bad = pg.evaluate(r"WIKIHOW.filter(function(w){return /verrou|serrure|perruque|tuyau|fichier|sourcier|plafond|nettoyer|laver/i.test(w.s+' '+w.t)}).map(function(w){return w.t})")
    check(not bad, 'aucun intrus connu dans le catalogue %s' % bad)
    pg.screenshot(path=SHOT + '/0-accueil.png')

    pick('Couture')
    nfs = pg.locator('#res .card .badge', has_text='FreeSewing').count(); nwh = pg.locator('#res .card .badge', has_text='wikiHow').count()
    check(nfs >= 50 and nwh >= 100, f'couture : {nfs} patrons FreeSewing + {nwh} tutos wikiHow')
    check(pg.locator('#status').inner_text().count('indisponible') == 0, 'aucune source en panne')
    pg.screenshot(path=SHOT + '/1-couture.png')
    for nom, mini in [('Crochet', 20), ('Tricot', 15), ('Origami', 60), ('Perles', 10)]:
        pick(nom); n = pg.locator('#res .card').count()
        check(n >= mini and pg.locator('#res .card .badge', has_text='FreeSewing').count() == 0, f'{nom} : {n} tutos')
    pick('Crochet'); pg.screenshot(path=SHOT + '/2-crochet.png')
    pg.locator('#res .card').first.click()
    check((pg.evaluate('window.__opened') or '').startswith('https://fr.wikihow.com/'), 'un tuto wikiHow ouvre la page wikiHow')
    check(pg.is_hidden('#reader'), "le lecteur intégré n'est pas utilisé pour wikiHow")

    pick('Dentelle')
    check(pg.locator('#res .empty .rd-btn').count() == 1, 'dentelle : renvoi vers les techniques illustrées')
    pg.locator('#res .empty .rd-btn').click(); pg.wait_for_timeout(200)
    check(pg.is_visible('#v-tech') and pg.evaluate('techCraft') == 'dentelle', 'le bouton ouvre les techniques de dentelle')

    pg.click('#tabs button[data-v=search]'); pg.locator('#crafts .chip', has_text='Tout').click(); pg.fill('#q', 'écharpe'); pg.press('#q', 'Enter'); pg.wait_for_timeout(200)
    check(pg.locator('#res .card', has_text='charpe').count() >= 2, 'recherche « écharpe » (accents ignorés)')
    pg.fill('#q', ''); pick('Couture')

    pg.locator('#res .card', has_text='Débardeur').first.click()
    n = int(pg.get_attribute('#rd-body', 'data-metric') or 0) if wait_reader() == 'ok' else 0
    check(n > 1500 and pg.locator('#rd-body .rd-doc img').count() >= 5, f'tuto FreeSewing intégré ({n} caractères)')
    pg.screenshot(path=SHOT + '/3-tuto-fs.png')
    check(pg.evaluate('window.__back()') is True and pg.is_hidden('#reader'), 'retour ferme le lecteur')
    pg.locator('#res .card', has_text='Débardeur').first.click(); wait_reader()
    pg.evaluate('''(function(){var R=document.getElementById('reader');function ev(type,x,y){var t=new Touch({identifier:1,target:R,clientX:x,clientY:y});R.dispatchEvent(new TouchEvent(type,{touches:type==='touchend'?[]:[t],changedTouches:[t],bubbles:true}))}
      ev('touchstart',20,400);for(var x=40;x<=300;x+=20)ev('touchmove',x,405);ev('touchend',300,405)})()''')
    pg.wait_for_timeout(400); check(pg.is_hidden('#reader'), 'glisser vers la droite ferme le lecteur')

    bad = pg.evaluate("""new Promise(function(ok){var ks=Object.keys(FS_INDEX),bad=[],i=0;(function next(){if(i>=ks.length)return ok(bad);var k=ks[i++];
        loadScript('fs/'+k+'.js').then(function(){var d=FS_DOCS[k];if(!d||d.html.length<800)bad.push(k);next()},function(){bad.push(k);next()})})()})""")
    check(not bad, 'les %d tutos FreeSewing se chargent %s' % (pg.evaluate('Object.keys(FS_INDEX).length'), bad))

    pg.locator('#res .card .star').first.click(); pg.click('#tabs button[data-v=fav]')
    check(pg.locator('#favs .card').count() == 1, 'favori enregistré')
    pg.click('#tabs button[data-v=tech]')
    for c in ['Couture', 'Broderie', 'Point de croix', 'Tricot', 'Crochet', 'Dentelle', 'Patchwork', 'Macramé', 'Tissage', 'Origami', 'Perles']:
        pg.locator('#tcrafts .chip', has_text=c).click()
        nd = pg.locator('#tlist details').count(); nf = pg.locator('#tlist .fig svg').count()
        check(nd >= 4 and nf == nd, f'techniques {c} : {nd} fiches illustrées')
    pg.evaluate("localStorage.setItem('pl_src', JSON.stringify(['fs','ia','gut','wc'])); localStorage.removeItem('pl_v')")
    pg.goto('file://' + ROOT)
    check(pg.evaluate('state.enabled.join()') == 'fs,wh', 'mise à jour : anciennes sources remplacées')
    for v in ['search', 'tech', 'fav', 'info']:
        pg.click(f'#tabs button[data-v={v}]')
        check(pg.evaluate('document.documentElement.scrollWidth<=innerWidth'), f'pas de défilement horizontal ({v})')
    pg.click('#tabs button[data-v=info]'); pg.screenshot(path=SHOT + '/4-sources.png')
    check(not errs, 'aucune erreur JS ' + str(errs))
    b.close()
print(f'\n{len(fails)} échec(s)'); sys.exit(1 if fails else 0)
