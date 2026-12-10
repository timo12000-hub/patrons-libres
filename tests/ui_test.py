import json, sys, os
from playwright.sync_api import sync_playwright
ROOT = os.path.abspath(os.path.join(os.path.dirname(__file__), '..', 'www', 'index.html'))
SHOT = sys.argv[1] if len(sys.argv) > 1 else '/tmp'
MOCK = {
 'archive.org/advancedsearch': {'response': {'docs': [{'identifier': 'dmcalbum1920', 'title': 'Album de broderies au point de croix', 'year': '1920', 'creator': 'Th. de Dillmont'}]*1 + [{'identifier': f'book{i}', 'title': f'Knitting manual {i}', 'year': '1905'} for i in range(5)]}},
 'gutenberg.org/ebooks/search.opds': '<?xml version="1.0"?><feed xmlns="http://www.w3.org/2005/Atom"><entry><title>Sort by popularity</title><link href="/ebooks/search.opds/?sort_order=downloads"/></entry><entry><id>urn:gutenberg:20776</id><title>Encyclopedia of Needlework</title><content type="text">Thérèse de Dillmont</content><link type="application/atom+xml;profile=opds-catalog" href="/ebooks/20776.opds"/></entry><entry><title>Knitting, Crochet and Netting</title><content>Mrs. Gaugain</content><link href="/ebooks/28800.opds"/></entry><entry><title>Black Beauty</title><content>Anna Sewell</content><link href="/ebooks/271.opds"/></entry><entry><title>The Polity of the Lacedaemonians</title><content>Xenophon</content><link href="/ebooks/1178.opds"/></entry></feed>',
 'gutendex.com': {'results': [{'id': 999, 'title': 'Secours Gutendex', 'authors': [{'name': 'X'}], 'formats': {}}]},
 'commons.wikimedia.org': {'query': {'pages': {'1': {'pageid': 1, 'index': 1, 'title': 'File:Cross_stitch_rose.png', 'imageinfo': [{'thumburl': '', 'descriptionurl': 'https://commons.wikimedia.org/wiki/File:X', 'extmetadata': {'LicenseShortName': {'value': 'CC BY-SA 4.0'}, 'Artist': {'value': '<a>Jane</a>'}}}]}}}},
 'api.openverse.org': {'results': [{'id': 'a1', 'title': 'Crochet flower', 'creator': 'bob', 'source': 'flickr', 'thumbnail': '', 'foreign_landing_url': 'https://flickr.com/x', 'license': 'by', 'license_version': '2.0'}]},
 'api.artic.edu': {'data': [{'id': 1, 'title': 'Embroidered sampler', 'image_id': 'abc', 'date_display': '1790', 'place_of_origin': 'England'}, {'id': 2, 'title': 'No image', 'image_id': None}]},
 'openaccess-api.clevelandart.org': {'data': [{'id': 5, 'title': 'Lace border', 'creation_date': '1600s', 'culture': ['Italy'], 'url': 'https://www.clevelandart.org/art/5', 'images': {'web': {'url': 'https://openaccess-cdn.clevelandart.org/x.jpg'}}}]},
}
fails = []; calls = []
def check(c, m):
    print(('OK   ' if c else 'FAIL ') + m)
    if not c: fails.append(m)
with sync_playwright() as p:
    b = p.chromium.launch(executable_path='/usr/bin/google-chrome', args=['--allow-file-access-from-files'])
    pg = b.new_page(viewport={'width': 390, 'height': 844})
    errs = []; pg.on('pageerror', lambda e: errs.append(str(e)))
    pg.expose_function('pyget', lambda url: (calls.append(url), (lambda v: v if isinstance(v, str) else json.dumps(v))(next((v for k, v in MOCK.items() if k in url), None)))[1])
    pg.add_init_script("""window.Native={get:function(id,url){window.pyget(url).then(function(b){ if(b==='null') window.__net(id,500,''); else setTimeout(function(){window.__net(id,200,b)},30)})},open:function(u){window.__opened=u}};""")
    pg.route('https://**', lambda r: r.abort())
    pg.goto('file://' + ROOT)
    check(pg.locator('#crafts .chip').count() == 12, 'puces des 11 arts + Tout')
    check(pg.locator('#tiles .tile').count() == 11 and pg.locator('#crafts .chip svg').count() == 11, 'tuiles d\'accueil et icônes des arts')
    pg.screenshot(path=SHOT + '/0-accueil.png')
    pg.locator('#crafts .chip', has_text='Couture').click()
    for _ in range(60):
        if pg.locator('#res .card').count() >= 75: break
        pg.wait_for_timeout(100)
    n = pg.locator('#res .card').count(); check(n >= 75, f'couture : {n} résultats (FreeSewing + sources)')
    first = pg.locator('#res .card .badge').all_inner_texts()[:6]; check(len(set(first)) >= 4, 'sources mélangées en tête : ' + str(first))
    st = pg.inner_text('#status'); check('FreeSewing : 73' in st, 'statut FreeSewing : ' + st[:120])
    for _ in range(40):
        pg.mouse.wheel(0, 700); pg.wait_for_timeout(60)
    pg.wait_for_timeout(500)
    okimg = pg.evaluate("Array.from(document.querySelectorAll('#res .ph.contain img')).filter(function(i){return i.complete&&i.naturalWidth>0}).length")
    check(okimg >= 73, f'images des patrons FreeSewing chargées : {okimg}')
    pg.evaluate('window.scrollTo(0,0)'); pg.wait_for_timeout(200)
    pg.screenshot(path=SHOT + '/1-couture.png')
    # recherche FR traduite
    pg.locator('#crafts .chip', has_text='Tricot').click(); pg.fill('#q', 'bonnet fleurs'); pg.press('#q', 'Enter')
    pg.wait_for_timeout(600)
    ia = [c for c in calls if 'advancedsearch' in c][-1]
    check('hat' in ia and 'flowers' in ia and 'knitting' in ia, 'traduction FR→EN dans la requête Archive')
    check(pg.locator('#res .card', has_text='Requin').count() == 0, 'FreeSewing exclu hors couture')
    # erreur d'une source
    check(pg.locator('#res .card', has_text='Encyclopedia of Needlework').count() == 1 and pg.locator('#res .card', has_text='Sort by').count() == 0, 'Gutenberg : flux OPDS lu, entrées de navigation ignorées')
    check(pg.locator('#res .card', has_text='Black Beauty').count() == 0 and pg.locator('#res .card', has_text='Lacedaemonians').count() == 0, 'Gutenberg : livres hors sujet filtrés (Sewell, Lacedaemon)')
    check(any('query=s.' in c for c in calls if 'search.opds' in c), 'Gutenberg : recherche par sujet')
    check(pg.locator('#res .card', has_text='Embroidered sampler').count() == 1 and pg.locator('#res .card', has_text='No image').count() == 0, 'Art Institute : œuvres sans image exclues')
    check(pg.locator('#res .card', has_text='Lace border').count() == 1, 'Cleveland Museum : résultats affichés')
    MOCK.pop('gutenberg.org/ebooks/search.opds'); pg.locator('#crafts .chip', has_text='Broderie').click(); pg.wait_for_timeout(700)
    check(pg.locator('#res .card', has_text='Secours Gutendex').count() == 1, 'Gutenberg : secours Gutendex si le catalogue officiel échoue')
    MOCK.pop('gutendex.com'); pg.locator('#crafts .chip', has_text='Crochet').click(); pg.wait_for_timeout(700)
    check('Projet Gutenberg : indisponible' in pg.inner_text('#status'), 'source en panne signalée sans bloquer les autres')
    check(pg.locator('#res .card').count() > 0, 'autres sources affichées malgré la panne')
    # Met filtre domaine public
    # fiche + ouverture
    pg.locator('#res .card').first.click(); check(pg.is_visible('#sheet'), 'fiche ouverte')
    pg.screenshot(path=SHOT + '/2-fiche.png')
    pg.click('#panel .pri'); check(pg.evaluate('window.__opened||""').startswith('https://'), 'ouverture du lien source')
    check(pg.evaluate('window.__back()') is True and not pg.is_visible('#sheet'), 'retour ferme la fiche')
    # favoris
    pg.locator('#res .card .star').first.click()
    pg.click('#tabs button[data-v=fav]'); check(pg.locator('#favs .card').count() == 1, 'favori enregistré')
    check(pg.evaluate("JSON.parse(localStorage.getItem('pl_favs')).length") == 1, 'favori persistant')
    # techniques
    pg.click('#tabs button[data-v=tech]')
    for c in ['Couture','Broderie','Point de croix','Tricot','Crochet','Dentelle','Patchwork','Macramé','Tissage','Origami','Perles']:
        pg.locator('#tcrafts .chip', has_text=c).click()
        nd = pg.locator('#tlist details').count(); nf = pg.locator('#tlist details .fig svg').count(); nt = pg.locator('#tlist details .tip').count()
        check(nd >= 4 and nf == nd and nt == nd, f'techniques {c} : {nd} fiches, {nf} dessins, {nt} astuces')
    pg.locator('#tcrafts .chip', has_text='Tricot').click(); pg.screenshot(path=SHOT + '/3-techniques.png')
    pg.locator('#tcrafts .chip', has_text='Crochet').click(); pg.locator('#tlist summary').nth(7).click(); pg.locator('#tlist summary').nth(7).scroll_into_view_if_needed(); pg.screenshot(path=SHOT + '/3b-granny.png')
    pg.locator('#tcrafts .chip', has_text='Tricot').click()
    pg.locator('#tlist .tlinks button').click(); pg.wait_for_timeout(400)
    check(pg.is_visible('#v-search') and pg.locator('#crafts .chip.on').inner_text() == 'Tricot', 'lien techniques → patrons')
    # sources désactivées
    pg.click('.srcbox summary')
    for s in ['Internet Archive','Projet Gutenberg','Wikimedia Commons','Openverse','Art Institute of Chicago','Cleveland Museum of Art']: pg.locator('#srcs .chip', has_text=s).click()
    calls.clear(); pg.locator('#crafts .chip', has_text='Couture').click(); pg.wait_for_timeout(300)
    check(len(calls) == 0, 'sources décochées non interrogées')
    pg.click('#tabs button[data-v=info]'); pg.screenshot(path=SHOT + '/4-sources.png')
    # débordements horizontaux
    for v in ['search','tech','fav','info']:
        pg.click(f'#tabs button[data-v={v}]')
        check(pg.evaluate('document.documentElement.scrollWidth<=innerWidth'), f'pas de défilement horizontal ({v})')
    # mode sombre
    pg.emulate_media(color_scheme='dark'); pg.click('#tabs button[data-v=search]'); pg.screenshot(path=SHOT + '/5-sombre.png')
    pg.evaluate("localStorage.setItem('pl_src', JSON.stringify(['fs','ia','gut','wc','ov','met'])); localStorage.removeItem('pl_src_known')")
    pg.goto('file://' + ROOT)
    en = pg.evaluate("state.enabled")
    check('met' not in en and 'aic' in en and 'cma' in en, 'mise à jour : Met retiré, nouveaux musées activés ' + str(en))
    check(not errs, 'aucune erreur JS ' + str(errs))
    b.close()
print(f'\n{len(fails)} échec(s)'); sys.exit(1 if fails else 0)
