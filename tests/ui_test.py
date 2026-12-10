"""Tests de l'interface dans Chrome, sources simulées. Usage : python3 tests/ui_test.py [dossier captures]"""
import json, os, sys
from playwright.sync_api import sync_playwright

ROOT = os.path.abspath(os.path.join(os.path.dirname(__file__), '..', 'www', 'index.html'))
SHOT = sys.argv[1] if len(sys.argv) > 1 else '/tmp'
OPDS = ('<?xml version="1.0"?><feed xmlns="http://www.w3.org/2005/Atom">'
        '<entry><title>Sort by popularity</title><link href="/ebooks/search.opds/?sort_order=downloads"/></entry>'
        '<entry><id>urn:gutenberg:20776</id><title>Encyclopedia of Needlework</title><content>Thérèse de Dillmont</content><link href="/ebooks/20776.opds"/></entry>'
        '<entry><title>Knitting, Crochet and Netting</title><content>Mrs. Gaugain</content><link href="/ebooks/28800.opds"/></entry>'
        '<entry><title>Black Beauty</title><content>Anna Sewell</content><link href="/ebooks/271.opds"/></entry>'
        '<entry><title>The Polity of the Lacedaemonians</title><content>Xenophon</content><link href="/ebooks/1178.opds"/></entry>'
        '<entry><title>History of Lace</title><content>Mrs Palliser</content><link href="/ebooks/40000.opds"/></entry></feed>')
BOOK = ('<html><head><style>body{color:red}</style><script>window.PWNED=1</script></head><body>'
        '<section id="pg-header">Project Gutenberg boilerplate</section>'
        '<h2 id="ch1">CHAPTER I. PLAIN SEWING</h2><p onclick="window.PWNED=2">' + 'Hemming is done with a fine needle. ' * 80 + '</p>'
        '<img src="images/fig1.jpg" onerror="window.PWNED=3"><p><a href="#ch2">see chapter II</a> <a href="https://example.org/x">ext</a></p>'
        '<h2 id="ch2">CHAPTER II. KNITTING</h2><p>' + 'Cast on twenty stitches. ' * 80 + '</p><h3>Stocking stitch</h3><p>Knit one row, purl one row.</p>'
        '<section id="pg-footer">End of the Project Gutenberg EBook</section></body></html>')
MANIFEST = {'items': [{'label': {'none': [str(i)]}, 'items': [{'items': [{'body': {'id': 'https://iiif.archive.org/x/full.jpg',
            'service': [{'id': 'https://iiif.archive.org/image/iiif/3/dmcalbum%2fpage' + str(i)}]}}]}]} for i in range(1, 25)]}
MOCK = {
 'archive.org/advancedsearch': {'response': {'docs': [
    {'identifier': 'dmcalbum1920', 'title': 'Album de broderies au point de croix', 'year': '1920', 'creator': 'Th. de Dillmont', 'subject': ['Embroidery'], 'imagecount': 40},
    {'identifier': 'kniteasy', 'title': 'Knitting made easy', 'year': '1905', 'subject': 'Knitting', 'imagecount': 60},
    {'identifier': 'chevreul', 'title': 'The laws of contrast of colour', 'year': '1860', 'subject': ['Color']},
    {'identifier': 'histlace', 'title': 'A history of lace', 'year': '1875', 'subject': ['Lace']},
    {'identifier': 'oz', 'title': 'The patchwork girl of Oz', 'year': '1913', 'subject': ['Fantasy fiction'], 'imagecount': 300},
    {'identifier': 'tiny', 'title': 'Crochet leaflet', 'year': '1915', 'subject': ['Crochet'], 'imagecount': 2}]}},
 'iiif.archive.org/iiif/3/': MANIFEST,
 'gutenberg.org/ebooks/search.opds': OPDS,
 'pg20776-images.html': BOOK,
 'gutendex.com': {'results': [{'id': 999, 'title': 'Needlework secours', 'authors': [{'name': 'X'}], 'subjects': ['Needlework'], 'formats': {}}]},
 'commons.wikimedia.org': {'query': {'pages': {'1': {'pageid': 1, 'index': 1, 'title': 'File:Cross_stitch_rose.png', 'imageinfo': [{
    'thumburl': 'img/fs/aaron.svg', 'url': 'img/fs/aaron.svg', 'width': 800, 'descriptionurl': 'https://commons.wikimedia.org/wiki/File:X',
    'extmetadata': {'LicenseShortName': {'value': 'CC BY-SA 4.0'}, 'Artist': {'value': '<a>Jane</a>'}, 'ImageDescription': {'value': 'A rose chart'}}}]}}}},
}
fails, calls = [], []
def check(c, m):
    print(('OK   ' if c else 'FAIL ') + m)
    if not c: fails.append(m)
def mock(url):
    calls.append(url)
    v = next((v for k, v in MOCK.items() if k in url), None)
    return 'null' if v is None else (v if isinstance(v, str) else json.dumps(v))

with sync_playwright() as p:
    b = p.chromium.launch(executable_path='/usr/bin/google-chrome', args=['--allow-file-access-from-files'])
    pg = b.new_page(viewport={'width': 390, 'height': 844})
    errs = []; pg.on('pageerror', lambda e: errs.append(str(e)))
    pg.expose_function('pyget', mock)
    pg.add_init_script("""window.Native={get:function(id,url){this.getT(id,url,0)},getT:function(id,url){window.pyget(url).then(function(b){ if(b==='null') window.__net(id,500,''); else setTimeout(function(){window.__net(id,200,b)},30)})},open:function(u){window.__opened=u}};""")
    pg.route('https://**', lambda r: r.abort())
    pg.goto('file://' + ROOT)
    def wait_cards(n, tries=60):
        for _ in range(tries):
            if pg.locator('#res .card').count() >= n and '…' not in pg.inner_text('#status'): return
            pg.wait_for_timeout(100)
    def wait_reader():
        for _ in range(80):
            s = pg.get_attribute('#rd-body', 'data-state')
            if s in ('ok', 'err'): return s
            pg.wait_for_timeout(100)
        return 'timeout'

    check(pg.locator('#tiles .tile').count() == 11, "tuiles d'accueil")
    check(pg.evaluate("SOURCES.map(function(s){return s.id}).join()") == 'fs,gut,ia,wc', 'seules les sources de tutoriels restent (FreeSewing, Gutenberg, Archive, Commons)')
    pg.screenshot(path=SHOT + '/0-accueil.png')

    # Couture : FreeSewing uniquement avec tutoriel
    pg.locator('#crafts .chip', has_text='Couture').click(); wait_cards(50)
    nfs = pg.locator('#res .card .badge', has_text='FreeSewing').count()
    check(nfs == pg.evaluate("Object.keys(FS_INDEX).filter(function(k){return FREESEWING.some(function(d){return d[0]===k})}).length") and nfs >= 50, f'FreeSewing : {nfs} patrons, tous avec tutoriel')
    check(pg.locator('#res .card', has_text='Combinaison').count() == 0 or pg.evaluate("!!FS_INDEX.onyx"), 'pas de patron sans tutoriel')
    check(pg.locator('#res .card', has_text='Black Beauty').count() == 0 and pg.locator('#res .card', has_text='Lacedaemonians').count() == 0, 'Gutenberg : hors-sujet filtrés')
    check(pg.locator('#res .card', has_text='History of Lace').count() == 0, "Gutenberg : livres d'histoire sans mode d'emploi écartés")
    check(any('query=s.sewing' in c for c in calls), 'Gutenberg : recherche par sujet')
    ia = [c for c in calls if 'advancedsearch' in c][-1]
    check('title%3A' in ia and 'subject%3A' in ia, 'Archive : recherche sur titre et sujet')
    check(pg.locator('#res .card', has_text='laws of contrast').count() == 0, 'Archive : hors-sujet filtrés')
    check(pg.locator('#res .card', has_text='Crochet leaflet').count() == 0, 'Archive : livrets sans pages écartés')
    wc = [c for c in calls if 'commons' in c][-1]
    check('incategory' in wc and any('Sewing%20patterns' in c for c in calls), 'Commons : limité aux catégories de patrons')
    pg.screenshot(path=SHOT + '/1-couture.png')

    # Lecteur FreeSewing (hors ligne)
    pg.locator('#res .card', has_text='Débardeur').first.click()
    st = wait_reader(); n = int(pg.get_attribute('#rd-body', 'data-metric') or 0)
    check(st == 'ok' and n > 1500, f'tuto FreeSewing intégré ouvert ({n} caractères)')
    check(pg.locator('#rd-body .rd-doc h2', has_text='Instructions').count() == 1 and pg.locator('#rd-body .rd-doc img').count() >= 5, 'tuto FreeSewing : sections et images')
    pg.wait_for_timeout(400)
    okimg = pg.evaluate("[].filter.call(document.querySelectorAll('#rd-body .rd-doc img'),function(i){return i.complete&&i.naturalWidth>0}).length")
    check(okimg >= 5, f'images du tuto chargées : {okimg}')
    check(not pg.is_hidden('#rd-toc'), 'sommaire présent')
    pg.screenshot(path=SHOT + '/2-tuto-fs.png')
    pg.locator('#rd-body').evaluate("b=>b.querySelector('.rd-doc img').scrollIntoView()"); pg.screenshot(path=SHOT + '/2b-tuto-fs-etapes.png')
    pg.click('#rd-body .rd-btn.pri'); check((pg.evaluate('window.__opened') or '').startswith('https://freesewing.org/designs/aaron'), 'bouton « générer à mes mesures »')
    check(pg.evaluate('window.__back()') is True and pg.is_hidden('#reader'), 'retour ferme le lecteur')
    pg.locator('#res .card', has_text='Débardeur').first.click(); wait_reader()
    pg.evaluate('''(function(){var R=document.getElementById('reader');function ev(type,x,y){var t=new Touch({identifier:1,target:R,clientX:x,clientY:y});R.dispatchEvent(new TouchEvent(type,{touches:type==='touchend'?[]:[t],changedTouches:[t],bubbles:true}))}
      ev('touchstart',20,400);for(var x=40;x<=300;x+=20)ev('touchmove',x,405);ev('touchend',300,405)})()''')
    pg.wait_for_timeout(400); check(pg.is_hidden('#reader'), 'glisser vers la droite ferme le lecteur')
    pg.locator('#res .card', has_text='Débardeur').first.click(); wait_reader()
    pg.evaluate('''(function(){var R=document.getElementById('reader');function ev(type,x,y){var t=new Touch({identifier:1,target:R,clientX:x,clientY:y});R.dispatchEvent(new TouchEvent(type,{touches:type==='touchend'?[]:[t],changedTouches:[t],bubbles:true}))}
      ev('touchstart',200,600);for(var y=580;y>=200;y-=20)ev('touchmove',205,y);ev('touchend',205,200)})()''')
    pg.wait_for_timeout(400); check(not pg.is_hidden('#reader'), 'faire défiler vers le bas ne ferme pas le lecteur')
    pg.click('#rd-back')

    # Tous les tutos FreeSewing s'ouvrent
    bad = pg.evaluate("""new Promise(function(ok){var ks=Object.keys(FS_INDEX),bad=[],i=0;(function next(){if(i>=ks.length)return ok(bad);var k=ks[i++];
        loadScript('fs/'+k+'.js').then(function(){var d=FS_DOCS[k];if(!d||d.html.length<800)bad.push(k);next()},function(){bad.push(k);next()})})()})""")
    check(not bad, 'les %d tutos FreeSewing se chargent %s' % (pg.evaluate('Object.keys(FS_INDEX).length'), bad))
    broken = pg.evaluate("""new Promise(function(ok){var srcs=[];Object.keys(FS_DOCS).forEach(function(k){var d=document.createElement('div');d.innerHTML=FS_DOCS[k].html;[].forEach.call(d.querySelectorAll('img'),function(i){srcs.push(i.getAttribute('src'))})});
        var bad=[],n=0;if(!srcs.length)ok(['aucune']);srcs.forEach(function(s){var im=new Image();im.onload=function(){if(++n==srcs.length)ok(bad)};im.onerror=function(){bad.push(s);if(++n==srcs.length)ok(bad)};im.src=s})})""")
    check(not broken, 'toutes les images des tutos FreeSewing existent %s' % broken[:5])

    # Lecteur Gutenberg (livre nettoyé)
    pg.locator('#res .card', has_text='Encyclopedia of Needlework').first.click()
    st = wait_reader(); n = int(pg.get_attribute('#rd-body', 'data-metric') or 0)
    check(st == 'ok' and n > 2000, f'livre Gutenberg lu dans l\'appli ({n} caractères)')
    check(pg.evaluate('window.PWNED') is None, 'livre nettoyé : aucun script exécuté')
    check(pg.locator('#rd-body', has_text='boilerplate').count() == 0, 'mentions Gutenberg retirées')
    check(pg.get_attribute('#rd-body img', 'src') == 'https://www.gutenberg.org/cache/epub/20776/images/fig1.jpg', 'images du livre en adresse absolue')
    check(pg.locator('#rd-toc option').count() >= 3, 'sommaire du livre')
    pg.locator('#rd-body [data-ext]').first.click(); check(pg.evaluate('window.__opened') == 'https://example.org/x', 'liens externes ouverts dans le navigateur')
    pg.screenshot(path=SHOT + '/3-livre.png'); pg.click('#rd-back')

    # Lecteur Internet Archive (pages)
    pg.locator('#crafts .chip', has_text='Patchwork').click(); wait_cards(1); pg.wait_for_timeout(300)
    check(pg.locator('#res .card', has_text='girl of Oz').count() == 0, 'Archive : romans écartés')
    pg.locator('#crafts .chip', has_text='Tricot').click(); wait_cards(2)
    pg.locator('#res .card', has_text='Knitting made easy').first.click()
    st = wait_reader(); n = int(pg.get_attribute('#rd-body', 'data-metric') or 0)
    check(st == 'ok' and n == 24, f'album Archive feuilletable ({n} pages)')
    check('/full/900,/0/default.jpg' in (pg.get_attribute('#rd-body .rd-page img', 'src') or ''), 'pages en IIIF')
    pg.click('#rd-back')

    # Lecteur Commons
    pg.locator('#res .card .badge', has_text='Wikimedia Commons').first.click()
    st = wait_reader(); check(st == 'ok' and pg.locator('#rd-body .rd-zoom img').count() == 1, 'grille Commons affichée en grand')
    pg.locator('.rd-zbar button', has_text='+').click(); check('200%' in (pg.get_attribute('#rd-body .rd-zoom img', 'style') or ''), 'zoom de la grille')
    pg.click('#rd-back')

    # Échec d'ouverture : message + lien
    MOCK.pop('iiif.archive.org/iiif/3/')
    pg.locator('#res .card', has_text='Knitting made easy').first.click()
    check(wait_reader() == 'err' and pg.locator('#rd-body .rd-err .rd-btn').count() == 1, "échec : message clair et lien vers l'original")
    pg.click('#rd-back')

    # Secours Gutendex
    MOCK.pop('gutenberg.org/ebooks/search.opds'); pg.locator('#crafts .chip', has_text='Broderie').click(); wait_cards(1); pg.wait_for_timeout(400)
    check(pg.locator('#res .card', has_text='Needlework secours').count() == 1, 'Gutenberg : secours Gutendex')

    # Favoris, techniques, sources
    pg.locator('#res .card .star').first.click(); pg.click('#tabs button[data-v=fav]')
    check(pg.locator('#favs .card').count() == 1, 'favori enregistré')
    pg.locator('#favs .card').first.click(); check(wait_reader() in ('ok', 'err') and not pg.is_hidden('#reader'), 'favori ouvert dans le lecteur'); pg.click('#rd-back')
    pg.click('#tabs button[data-v=tech]')
    for c in ['Couture', 'Broderie', 'Point de croix', 'Tricot', 'Crochet', 'Dentelle', 'Patchwork', 'Macramé', 'Tissage', 'Origami', 'Perles']:
        pg.locator('#tcrafts .chip', has_text=c).click()
        nd = pg.locator('#tlist details').count(); nf = pg.locator('#tlist .fig svg').count()
        check(nd >= 4 and nf == nd, f'techniques {c} : {nd} fiches illustrées')
    pg.evaluate("localStorage.setItem('pl_src', JSON.stringify(['fs','ia','gut','wc','ov','aic','cma'])); localStorage.removeItem('pl_src_known')")
    pg.goto('file://' + ROOT)
    check(pg.evaluate('state.enabled.join()') == 'fs,ia,gut,wc', 'mise à jour : anciennes sources retirées')
    for v in ['search', 'tech', 'fav', 'info']:
        pg.click(f'#tabs button[data-v={v}]')
        check(pg.evaluate('document.documentElement.scrollWidth<=innerWidth'), f'pas de défilement horizontal ({v})')
    pg.click('#tabs button[data-v=info]'); pg.screenshot(path=SHOT + '/4-sources.png')
    check(not errs, 'aucune erreur JS ' + str(errs))
    b.close()
print(f'\n{len(fails)} échec(s)'); sys.exit(1 if fails else 0)
