"use strict";
var VERSION = "1.3.0";
var $ = function (id) { return document.getElementById(id); };
function el(tag, cls, txt) { var e = document.createElement(tag); if (cls) e.className = cls; if (txt != null) e.textContent = txt; return e; }
function enc(s) { return encodeURIComponent(s); }

/* ---------- Réseau : pont natif Android (pas de CORS), sinon fetch ---------- */
var pending = {}, reqSeq = 0;
window.__net = function (id, status, body) {
  var p = pending[id]; if (!p) return; delete pending[id];
  if (status >= 200 && status < 300) { if (p.raw) p.ok(body); else { try { p.ok(JSON.parse(body)); } catch (e) { p.ko(new Error("réponse illisible")); } } }
  else p.ko(new Error(status ? "HTTP " + status : (body || "réseau")));
};
function request(url, raw, ms) {
  ms = ms || 20000;
  if (window.Native && window.Native.get) {
    return new Promise(function (ok, ko) {
      var id = ++reqSeq; pending[id] = { ok: ok, ko: ko, raw: raw };
      setTimeout(function () { if (pending[id]) { delete pending[id]; ko(new Error("délai dépassé")); } }, ms);
      if (window.Native.getT) window.Native.getT(id, url, ms); else window.Native.get(id, url);
    });
  }
  return fetch(url).then(function (r) { if (!r.ok) throw new Error("HTTP " + r.status); return raw ? r.text() : r.json(); });
}
function getJSON(url, ms) { return request(url, false, ms); }
function getText(url, ms) { return request(url, true, ms); }
function openUrl(u) { if (window.Native && window.Native.open) window.Native.open(u); else window.open(u, "_blank", "noopener"); }

/* ---------- Requêtes ---------- */
function translate(q) {
  return q.toLowerCase().split(/[\s,;]+/).filter(Boolean).map(function (w) { return DICO[w] || w; }).join(" ");
}
var GUT_TOPIC = { couture: "sewing", broderie: "embroidery", croix: "embroidery", tricot: "knitting", crochet: "crochet",
  dentelle: "lace", patchwork: "quilt", macrame: "knot", tissage: "weaving", origami: "folding", perles: "bead" };
var NEEDLE = "(needlework OR embroidery OR knitting OR crochet OR sewing OR lace OR quilting OR \"fancy work\")";

/* Pertinence : le titre (ou le sujet) doit parler de l'art choisi ; les livres d'histoire sans mode d'emploi sont écartés. */
var CRAFT_RX = {
  couture: "sew(ing|n|s)?\\b|dressmak|tailor|garment|cutting.out|couture|coupe\\b|patrons?\\b|needlework|clothing|plain.work",
  broderie: "embroider|needlework|broderie|crewel|stitch|fancy.work|art.needlework|ouvrages? de dames",
  croix: "cross.?stitch|sampler|embroider|needlework|point de croix|berlin.work|canvas.work|broderie|marking",
  tricot: "knit|tricot",
  crochet: "crochet",
  dentelle: "lace(s|work|-making| making)?\\b|tatting|frivolit|dentelle|bobbin|filet\\b|netting",
  patchwork: "quilt|patchwork",
  macrame: "macram|knot(s|ting|work)?\\b|netting|sennit",
  tissage: "weav|loom|tissage|tapestr|basket",
  origami: "\\bfold|origami|kindergarten|paper.(work|craft)|pliage",
  perles: "bead|perle"
};
var ALL_RX = Object.keys(CRAFT_RX).map(function (k) { return CRAFT_RX[k]; }).join("|");
var HIST_RX = /\b(history|histoire|story of|origin|development|invention|chats on|collector|poe(m|tical)|catalogue of|exhibition)/i;
var HOWTO_RX = /how to|instruction|lesson|manual|handbook|guide|book of|patterns?\b|le[çc]ons?|cours\b|m[ée]thode|album|make them|designs?\b|work.?table|treatise|course|practical|simple|easy|beginner|primer|teach/i;
var FICTION_RX = /\b(fiction|novels?|romans?|stories|tales|poems|poetry|juvenile literature|\boz\b)/i;
function relevant(c, title, subject) {
  var rx = new RegExp("(" + (c ? CRAFT_RX[c.id] : ALL_RX) + ")", "i"), txt = title + " " + (subject || "");
  if (!rx.test(txt)) return false;
  if (FICTION_RX.test(txt) || /\bgirl of oz\b/i.test(title)) return false;
  if (HIST_RX.test(title) && !HOWTO_RX.test(title)) return false;
  return true;
}
/* Catégories Wikimedia Commons qui ne contiennent que des patrons, grilles ou diagrammes. */
var COMMONS_CATS = {
  couture: ["Sewing patterns", "Sewing pattern diagrams", "Dressmaking patterns", "Garment patterns"],
  broderie: ["Embroidery patterns", "Embroidery designs", "Redwork patterns"],
  croix: ["Cross-stitch patterns", "Cross-stitch charts", "Cross stitch patterns"],
  tricot: ["Knitting patterns", "Knitting charts", "Knitting diagrams"],
  crochet: ["Crochet patterns", "Crochet diagrams", "Crochet charts"],
  dentelle: ["Bobbin lace patterns", "Lace patterns", "Tatting patterns", "Bobbin lace prickings"],
  patchwork: ["Quilt patterns", "Quilt block patterns", "Quilt blocks"],
  macrame: ["Knot diagrams", "Macramé knots", "Knot charts"],
  tissage: ["Weaving drafts", "Weave diagrams", "Weaving patterns"],
  origami: ["Origami diagrams", "Origami crease patterns"],
  perles: ["Beadwork patterns", "Bead loom patterns", "Beading patterns"]
};

var SOURCES = [
  { id: "fs", nom: "FreeSewing", lic: "Patrons MIT · tutos CC BY", desc: "Patrons de couture libres, générés à vos mesures, avec le tutoriel complet intégré à l'appli : fournitures, tissu, coupe et étapes illustrées.", url: "https://freesewing.org",
    run: function (c, t, page) {
      if ((c && c.id !== "couture") || page > 0) return Promise.resolve([]);
      var words = t.raw.toLowerCase().split(/\s+/).filter(Boolean).concat(t.en.split(/\s+/).filter(Boolean));
      if (!c && !words.length) return Promise.resolve([]);
      return Promise.resolve(FREESEWING.filter(function (d) {
        if (!FS_INDEX[d[0]]) return false;  // uniquement les modèles avec un tutoriel rédigé
        if (!words.length) return true;
        var hay = (d[0] + " " + d[1] + " " + d[2] + " " + d[3]).toLowerCase();
        return words.some(function (w) { return w.length > 2 && hay.indexOf(w) >= 0; });
      }).map(function (d) {
        return { kind: "fs", id: d[0], key: "fs:" + d[0], titre: d[1], sous: "Modèle « " + d[0][0].toUpperCase() + d[0].slice(1) + " » · " + d[2] + " · " + FS_INDEX[d[0]].steps + " étapes",
          img: "img/fs/" + d[0] + ".svg", fit: "contain", craft: "couture", url: "https://freesewing.org/designs/" + d[0], src: "FreeSewing", lic: "MIT · tuto CC BY" };
      }));
    } },
  { id: "gut", nom: "Projet Gutenberg", lic: "Domaine public", desc: "Manuels complets (Dillmont, Beeton, Weldon…), lisibles en entier dans l'appli avec leurs gravures.", url: "https://www.gutenberg.org",
    run: function (c, t, page) {
      var topic = c ? GUT_TOPIC[c.id] : "needlework";
      var opds = "https://www.gutenberg.org/ebooks/search.opds/?query=" + enc(("s." + topic + " " + t.en).trim()) + (page ? "&start_index=" + (page * 25 + 1) : "");
      function book(id, titre, auteur) {
        return { kind: "gut", id: String(id), key: "gut:" + id, titre: titre, sous: auteur || "Livre", img: "https://www.gutenberg.org/cache/epub/" + id + "/pg" + id + ".cover.medium.jpg",
          url: "https://www.gutenberg.org/ebooks/" + id, src: "Projet Gutenberg", lic: "Domaine public" };
      }
      function viaGutendex() {
        var u = "https://gutendex.com/books/?page=" + (page + 1) + "&topic=" + enc(topic) + (t.en ? "&search=" + enc(t.en) : "");
        return getJSON(u, 45000).then(function (j) {
          return (j.results || []).filter(function (b) { return relevant(c, b.title, (b.subjects || []).join(" ")); })
            .map(function (b) { var a = (b.authors || [])[0]; return book(b.id, b.title, a && a.name); });
        });
      }
      return getText(opds, 25000).then(function (xml) {
        var out = parseOpds(xml).filter(function (e) { return relevant(c, e.titre, ""); }).map(function (e) { return book(e.id, e.titre, e.auteur); });
        return (!out.length && !page) ? viaGutendex() : out;
      }, viaGutendex);
    } },
  { id: "ia", nom: "Internet Archive", lic: "Domaine public", desc: "Albums de motifs et manuels anciens numérisés (DMC, Weldon, Butterick…), feuilletables page par page dans l'appli.", url: "https://archive.org",
    run: function (c, t, page) {
      var terms = c ? c.ia : "needlework OR embroidery OR knitting OR crochet OR lace OR quilting";
      var q = "(title:(" + terms + ") OR subject:(" + terms + "))" + (t.en ? " AND (" + t.en + ")" : "") + " AND mediatype:texts AND year:[1500 TO 1929]";
      var u = "https://archive.org/advancedsearch.php?q=" + enc(q) + "&fl[]=identifier&fl[]=title&fl[]=year&fl[]=creator&fl[]=subject&fl[]=imagecount&rows=30&page=" + (page + 1) + "&sort[]=downloads+desc&output=json";
      return getJSON(u).then(function (j) {
        return ((j.response || {}).docs || []).filter(function (d) {
          var subj = [].concat(d.subject || []).join(" ");
          return relevant(c, String(d.title || ""), subj) && !(d.imagecount && +d.imagecount < 6);
        }).map(function (d) {
          var cr = Array.isArray(d.creator) ? d.creator[0] : d.creator;
          return { kind: "ia", id: d.identifier, key: "ia:" + d.identifier, titre: d.title || d.identifier, sous: [cr, d.year].filter(Boolean).join(" · ") || "Livre ancien",
            img: "https://archive.org/services/img/" + enc(d.identifier), url: "https://archive.org/details/" + enc(d.identifier), src: "Internet Archive", lic: "Domaine public" };
        });
      });
    } },
  { id: "wc", nom: "Wikimedia Commons", lic: "CC / domaine public", desc: "Grilles de point de croix, diagrammes de tricot, de crochet, de dentelle et d'origami : uniquement des patrons, à agrandir dans l'appli.", url: "https://commons.wikimedia.org",
    run: function (c, t, page) {
      var API = "https://commons.wikimedia.org/w/api.php?format=json&action=query";
      var cats = c ? COMMONS_CATS[c.id] : COMMONS_CATS.croix.concat(COMMONS_CATS.tricot);
      function strip(v) { return v ? String(v.value).replace(/<[^>]+>/g, " ").replace(/\s+/g, " ").trim() : ""; }
      function inCat(cat, n) {
        var q = (t.en ? t.en + " " : "") + 'incategory:"' + cat.replace(/^Category:/, "") + '"';
        return getJSON(API + "&generator=search&gsrnamespace=6&gsrlimit=" + n + "&gsroffset=" + (page * n) + "&gsrsearch=" + enc(q) +
          "&prop=imageinfo&iiprop=url|size|extmetadata&iiurlwidth=400&iiextmetadatafilter=LicenseShortName|Artist|ImageDescription").then(function (j) {
          var pages = (j.query || {}).pages || {};
          return Object.keys(pages).map(function (k) { return pages[k]; }).sort(function (a, b) { return (a.index || 0) - (b.index || 0); }).map(function (p) {
            var ii = (p.imageinfo || [])[0] || {}, m = ii.extmetadata || {};
            // Grande image : rendu standard 1280 px (les originaux peuvent être énormes, vectoriels ou refusés).
            var big = (ii.thumburl && (/\.(svg|tiff?|gif|pdf|djvu)$/i.test(ii.url || "") || (ii.width || 0) > 1280)) ? ii.thumburl.replace(/\/\d+px-/, "/1280px-") : (ii.url || ii.thumburl);
            return { kind: "wc", id: String(p.pageid), key: "wc:" + p.pageid, titre: p.title.replace(/^File:/, "").replace(/\.[a-z0-9]+$/i, "").replace(/_/g, " "),
              sous: strip(m.Artist).slice(0, 60) || "Wikimedia Commons", img: ii.thumburl || "", full: "", desc: strip(m.ImageDescription).slice(0, 600), big: big,
              url: ii.descriptionurl || "https://commons.wikimedia.org", src: "Wikimedia Commons", lic: strip(m.LicenseShortName) || "Libre" };
          }).filter(function (it) { return it.img; });
        }, function () { return []; });
      }
      function merge(lists) { var out = [], seen = {}; lists.forEach(function (l) { l.forEach(function (it) { if (!seen[it.key]) { seen[it.key] = 1; out.push(it); } }); }); return out; }
      function all(list) { return Promise.all(list.map(function (cat) { return inCat(cat, 12); })).then(merge); }
      return all(cats).then(function (out) {
        if (out.length || page) return out;
        // Aucune catégorie connue ne répond : on cherche les vraies catégories de patrons sur Commons.
        var q = (c ? c.commons : "needlework") + " pattern";
        return getJSON(API + "&list=search&srnamespace=14&srlimit=15&srsearch=" + enc(q)).then(function (j) {
          var found = ((j.query || {}).search || []).map(function (r) { return r.title; })
            .filter(function (ti) { return /pattern|chart|diagram|draft|pricking|design|crease/i.test(ti) && !/\b(fabric|textile) patterns\b/i.test(ti); }).slice(0, 4);
          return found.length ? all(found) : [];
        });
      });
    } }
];

/* Lecture d'un flux OPDS (Atom) de Gutenberg. */
function parseOpds(xml) {
  var doc = new DOMParser().parseFromString(xml, "application/xml"), out = [], seen = {};
  [].forEach.call(doc.getElementsByTagName("entry"), function (e) {
    var id = null;
    [].forEach.call(e.getElementsByTagName("link"), function (l) { var m = /\/ebooks\/(\d+)/.exec(l.getAttribute("href") || ""); if (m && !id) id = m[1]; });
    if (!id) { var m2 = /(\d+)\s*$/.exec((e.getElementsByTagName("id")[0] || {}).textContent || ""); if (m2) id = m2[1]; }
    if (!id || seen[id]) return; seen[id] = 1;
    var ti = (e.getElementsByTagName("title")[0] || {}).textContent || "";
    var au = (e.getElementsByTagName("name")[0] || e.getElementsByTagName("content")[0] || {}).textContent || "";
    out.push({ id: id, titre: ti.trim(), auteur: au.trim().slice(0, 80) });
  });
  return out;
}

/* ---------- État ---------- */
var store = {
  get: function (k, d) { try { var v = localStorage.getItem(k); return v ? JSON.parse(v) : d; } catch (e) { return d; } },
  set: function (k, v) { try { localStorage.setItem(k, JSON.stringify(v)); } catch (e) {} }
};
var ALL_SRC = SOURCES.map(function (s) { return s.id; });
var state = { craft: null, query: "", page: 0, run: 0, seen: {}, enabled: store.get("pl_src", ALL_SRC.slice()), favs: store.get("pl_favs", []) };
(function () { // nouvelles sources activées d'office, sources disparues retirées
  var known = store.get("pl_src_known", ["fs", "ia", "gut", "wc", "ov", "met", "aic", "cma"]);
  state.enabled = state.enabled.filter(function (id) { return ALL_SRC.indexOf(id) >= 0; });
  ALL_SRC.forEach(function (id) { if (known.indexOf(id) < 0 && state.enabled.indexOf(id) < 0) state.enabled.push(id); });
  store.set("pl_src_known", ALL_SRC); store.set("pl_src", state.enabled);
})();

/* ---------- Cartes ---------- */
function isFav(it) { return state.favs.some(function (f) { return f.key === it.key; }); }
function toggleFav(it) {
  if (isFav(it)) state.favs = state.favs.filter(function (f) { return f.key !== it.key; });
  else state.favs.unshift(it);
  store.set("pl_favs", state.favs);
  document.querySelectorAll('.star[data-k="' + CSS.escape(it.key) + '"]').forEach(function (b) { b.classList.toggle("on", isFav(it)); });
  renderFavs();
}
var STAR = '<svg viewBox="0 0 24 24"><path d="m12 3.5 2.6 5.3 5.8.8-4.2 4.1 1 5.8L12 16.8l-5.2 2.7 1-5.8-4.2-4.1 5.8-.8z"/></svg>';
function mono(it) { return it.mono || (it.titre || "?").trim().charAt(0).toUpperCase(); }
function placeholder(it, cls) {
  var d = el("span", cls || "mono");
  if (it.craft && window.ILLUS) { d.className = (cls || "mono") + " ico"; d.innerHTML = ILLUS.icon(it.craft); } else d.textContent = mono(it);
  return d;
}
function card(it) {
  var c = el("div", "card"); c.setAttribute("role", "button"); c.tabIndex = 0;
  var ph = el("div", "ph" + (it.fit === "contain" ? " contain" : ""));
  if (it.img) {
    var im = new Image(); im.loading = "lazy"; im.alt = ""; im.referrerPolicy = "no-referrer"; im.src = it.img;
    im.onerror = function () {
      if (it.img2 && im.src !== it.img2) { im.src = it.img2; return; }
      if (it.kind === "wc") { c.remove(); return; }   // une grille sans image ne sert à rien
      ph.textContent = ""; ph.appendChild(placeholder(it));
    };
    ph.appendChild(im);
  } else ph.appendChild(placeholder(it));
  c.appendChild(ph);
  var tx = el("div", "tx");
  tx.appendChild(el("span", "badge", it.src));
  tx.appendChild(el("span", "ti", it.titre));
  tx.appendChild(el("span", "me", it.sous));
  c.appendChild(tx);
  var st = el("button", "star" + (isFav(it) ? " on" : "")); st.innerHTML = STAR; st.dataset.k = it.key; st.setAttribute("aria-label", "Favori");
  st.onclick = function (e) { e.stopPropagation(); toggleFav(it); };
  c.appendChild(st);
  c.onclick = function () { openReader(it); };
  c._it = it;
  return c;
}

/* ---------- Lecteur intégré : chaque résultat s'ouvre dans l'appli ---------- */
var reader = { it: null, run: 0 };
function loadScript(src) {
  return new Promise(function (ok, ko) {
    var s = document.createElement("script"); s.src = src; s.onload = ok; s.onerror = function () { ko(new Error("fichier absent")); };
    document.head.appendChild(s);
  });
}
function extLink(label, url, cls) { var b = el("button", cls || "rd-btn", label); b.dataset.ext = url; return b; }

function readFs(it) {
  var ready = window.FS_DOCS && FS_DOCS[it.id] ? Promise.resolve() : loadScript("fs/" + it.id + ".js");
  return ready.then(function () {
    var doc = (window.FS_DOCS || {})[it.id]; if (!doc) throw new Error("tutoriel absent");
    var f = document.createDocumentFragment();
    var fig = el("figure", "rd-pattern"); var im = new Image(); im.src = it.img; im.alt = "Pièces du patron"; fig.appendChild(im);
    fig.appendChild(el("figcaption", null, "Les pièces du patron (taille de démonstration). Pour l'imprimer à vos mesures, générez-le sur FreeSewing."));
    f.appendChild(fig);
    f.appendChild(extLink("Générer le patron à mes mesures", "https://freesewing.org/designs/" + it.id, "rd-btn pri"));
    if (doc.lang !== "fr") f.appendChild(el("p", "rd-note", "Une partie de ce tutoriel n'existe qu'en anglais."));
    var d = el("div", "rd-doc"); d.innerHTML = doc.html; f.appendChild(d);
    return { node: f, metric: d.textContent.length };
  });
}

/* Nettoie une page HTML extérieure : ni script, ni style, ni formulaire ; liens et images rendus absolus. */
function cleanHtml(html, base) {
  var doc = new DOMParser().parseFromString(html, "text/html");
  doc.querySelectorAll("script,style,link,meta,iframe,frame,object,embed,form,input,button,select,textarea,noscript,svg,#pg-header,#pg-footer,.pg-boilerplate,[id^=pg-machine]").forEach(function (n) { n.remove(); });
  doc.body.querySelectorAll("*").forEach(function (n) {
    [].slice.call(n.attributes).forEach(function (a) {
      var k = a.name.toLowerCase();
      if (k.indexOf("on") === 0 || k === "style" || k === "class" || k === "srcset") n.removeAttribute(a.name);
    });
    if (n.id) n.id = "bk-" + n.id;
    if (n.tagName === "IMG") { try { n.src = new URL(n.getAttribute("src") || "", base).href; } catch (e) { n.remove(); return; } n.loading = "lazy"; n.referrerPolicy = "no-referrer"; }
    if (n.tagName === "A") {
      var h = n.getAttribute("href") || "";
      n.removeAttribute("href"); n.removeAttribute("target");
      if (h.charAt(0) === "#") n.dataset.anchor = "bk-" + h.slice(1);
      else if (h) { try { var u = new URL(h, base); if (u.protocol === "https:" || u.protocol === "http:") n.dataset.ext = u.href.replace(/^http:/, "https:"); } catch (e) {} }
      if (n.getAttribute("name")) { n.id = "bk-" + n.getAttribute("name"); }
    }
  });
  var f = document.createDocumentFragment();
  [].slice.call(doc.body.childNodes).forEach(function (n) { f.appendChild(document.importNode(n, true)); });
  return f;
}
function readGut(it) {
  var base = "https://www.gutenberg.org/cache/epub/" + it.id + "/";
  return getText(base + "pg" + it.id + "-images.html", 60000).then(function (html) {
    var d = el("div", "rd-doc rd-book"); d.appendChild(cleanHtml(html, base));
    var n = d.textContent.replace(/\s+/g, " ").length;
    if (n < 2000) throw new Error("livre vide");
    return { node: d, metric: n };
  }, function () {
    return getText(base + "pg" + it.id + ".txt", 60000).then(function (txt) {
      var d = el("div", "rd-doc rd-book");
      txt.replace(/\r/g, "").split(/\n{2,}/).forEach(function (p) { p = p.trim(); if (p) d.appendChild(el(p.length < 70 && p === p.toUpperCase() ? "h3" : "p", null, p.replace(/\n/g, " "))); });
      if (d.textContent.length < 2000) throw new Error("livre vide");
      return { node: d, metric: d.textContent.length };
    });
  });
}
function readIa(it) {
  return getJSON("https://iiif.archive.org/iiif/3/" + enc(it.id) + "/manifest.json", 40000).then(function (m) {
    var pages = (m.items || []).map(function (cv, i) {
      var body = ((((cv.items || [])[0] || {}).items || [])[0] || {}).body || {};
      var svc = [].concat(body.service || [])[0] || {};
      var srv = svc.id || svc["@id"];
      var lab = cv.label && (cv.label.none || cv.label.fr || cv.label.en || [])[0];
      return { src: srv ? srv + "/full/900,/0/default.jpg" : body.id, label: lab || String(i + 1) };
    }).filter(function (p) { return p.src; });
    if (pages.length < 3) throw new Error("pas de pages");
    var d = el("div", "rd-pages");
    pages.forEach(function (p, i) {
      var fg = el("figure", "rd-page"); fg.id = "pg-" + (i + 1);
      var im = new Image(); im.loading = "lazy"; im.referrerPolicy = "no-referrer"; im.alt = "Page " + p.label; im.src = p.src;
      fg.appendChild(im); fg.appendChild(el("figcaption", null, "Page " + p.label + " / " + pages.length)); d.appendChild(fg);
    });
    return { node: d, metric: pages.length, pages: pages.length };
  });
}
function readWc(it) {
  var f = document.createDocumentFragment();
  var box = el("div", "rd-zoom"); var im = new Image(); im.src = it.big || it.full || it.img; im.alt = it.titre; im.referrerPolicy = "no-referrer";
  box.appendChild(im); f.appendChild(box);
  var z = el("div", "rd-zbar"), lvl = 1;
  [["−", -1], ["Taille écran", 0], ["+", 1]].forEach(function (b) {
    var x = el("button", "rd-btn", b[0]);
    x.onclick = function () { lvl = b[1] === 0 ? 1 : Math.max(1, Math.min(5, lvl + b[1])); im.style.width = (lvl * 100) + "%"; };
    z.appendChild(x);
  });
  f.appendChild(z);
  if (it.desc) f.appendChild(el("p", "rd-desc", it.desc));
  f.appendChild(el("p", "rd-note", "Auteur : " + it.sous + " · Licence : " + it.lic));
  return new Promise(function (ok, ko) {   // on attend que l'image soit chargée avant d'afficher
    if (im.complete && im.naturalWidth) { ok({ node: f, metric: im.naturalWidth }); return; }
    im.onload = function () { ok({ node: f, metric: im.naturalWidth }); };
    im.onerror = function () { if (it.img && im.src !== it.img) { im.src = it.img; return; } ko(new Error("image introuvable")); };
  });
}

function buildToc() {
  var sel = $("rd-toc"); sel.textContent = "";
  var hs = $("rd-body").querySelectorAll(".rd-doc h2, .rd-doc h3, .rd-page");
  var list = [].filter.call(hs, function (h) { return h.classList.contains("rd-page") ? (+h.id.slice(3) % 10 === 1) : h.textContent.trim().length > 1; }).slice(0, 300);
  if (list.length < 3) { sel.hidden = true; return; }
  sel.appendChild(el("option", null, "Aller à…"));
  list.forEach(function (h, i) {
    if (!h.id) h.id = "toc-" + i;
    var o = el("option", null, h.classList.contains("rd-page") ? "Page " + h.id.slice(3) : (h.tagName === "H3" ? "   " : "") + h.textContent.trim().slice(0, 70));
    o.value = h.id; sel.appendChild(o);
  });
  sel.hidden = false; sel.value = "Aller à…";
}
$("rd-toc").onchange = function () { var t = document.getElementById(this.value); if (t) t.scrollIntoView(); this.selectedIndex = 0; };

function openReader(it) {
  var run = ++reader.run; reader.it = it;
  $("rd-title").textContent = it.titre; $("rd-src").textContent = it.src + " · " + it.lic;
  $("rd-star").classList.toggle("on", isFav(it));
  var body = $("rd-body"); body.textContent = ""; body.dataset.state = "loading"; body.dataset.metric = "0";
  body.appendChild(el("div", "rd-wait", "Ouverture du tutoriel…"));
  $("rd-toc").hidden = true; $("reader").hidden = false; document.body.classList.add("noscroll"); $("rd-scroll").scrollTop = 0;
  var fn = { fs: readFs, gut: readGut, ia: readIa, wc: readWc }[it.kind];
  var job = fn ? fn(it) : Promise.reject(new Error("ancien favori"));
  job.then(function (r) {
    if (run !== reader.run) return;
    body.textContent = ""; body.appendChild(r.node); body.dataset.state = "ok"; body.dataset.metric = String(r.metric || 0); buildToc();
  }, function (e) {
    if (run !== reader.run) return;
    body.textContent = ""; body.dataset.state = "err";
    var b = el("div", "rd-err"); b.appendChild(el("p", null, "Ce tutoriel n'a pas pu s'ouvrir dans l'appli (" + e.message + ")."));
    b.appendChild(extLink("Ouvrir la page d'origine", it.url, "rd-btn pri")); body.appendChild(b);
  });
}
function closeReader() { reader.run++; $("reader").hidden = true; document.body.classList.remove("noscroll"); $("rd-body").textContent = ""; }
$("rd-back").onclick = closeReader;
/* Glisser vers la droite pour fermer le lecteur (le contenu suit le doigt). */
(function () {
  var R = $("reader"), x0 = null, y0 = 0, dx = 0, horiz = null, t0 = 0;
  R.addEventListener("touchstart", function (e) {
    var t = e.touches[0]; if (e.touches.length > 1 || e.target.closest(".rd-zoom")) { x0 = null; return; }
    x0 = t.clientX; y0 = t.clientY; dx = 0; horiz = null; t0 = Date.now(); R.style.transition = "none";
  }, { passive: true });
  R.addEventListener("touchmove", function (e) {
    if (x0 === null) return;
    var t = e.touches[0], ddx = t.clientX - x0, ddy = t.clientY - y0;
    if (horiz === null && (Math.abs(ddx) > 12 || Math.abs(ddy) > 12)) horiz = Math.abs(ddx) > Math.abs(ddy) * 1.4 && ddx > 0;
    if (!horiz) return;
    dx = Math.max(0, ddx); R.style.transform = "translateX(" + dx + "px)"; R.style.opacity = String(1 - Math.min(.5, dx / innerWidth));
  }, { passive: true });
  function end() {
    if (x0 === null) return; x0 = null; R.style.transition = "transform .2s ease, opacity .2s ease";
    var fast = dx > 50 && Date.now() - t0 < 350;
    if (horiz && (dx > innerWidth * 0.25 || fast)) { R.style.transform = "translateX(100%)"; setTimeout(function () { closeReader(); R.style.transform = ""; R.style.opacity = ""; }, 200); }
    else { R.style.transform = ""; R.style.opacity = ""; }
  }
  R.addEventListener("touchend", end); R.addEventListener("touchcancel", end);
})();
$("rd-orig").onclick = function () { if (reader.it) openUrl(reader.it.url); };
$("rd-star").onclick = function () { if (reader.it) { toggleFav(reader.it); this.classList.toggle("on", isFav(reader.it)); } };
$("rd-body").addEventListener("click", function (e) {
  var a = e.target.closest("[data-ext]"); if (a) { e.preventDefault(); openUrl(a.dataset.ext); return; }
  var n = e.target.closest("[data-anchor]"); if (n) { var t = document.getElementById(n.dataset.anchor); if (t) t.scrollIntoView(); }
});

/* ---------- Recherche ---------- */
function craftById(id) { return CRAFTS.filter(function (c) { return c.id === id; })[0] || null; }
function renderWelcome() {
  var g = $("tiles"); g.textContent = "";
  CRAFTS.forEach(function (c) {
    var b = el("button", "tile"); var i = el("span", "ti-ico"); i.innerHTML = ILLUS.icon(c.id); b.appendChild(i);
    b.appendChild(el("b", null, c.nom)); b.appendChild(el("small", null, TECHNIQUES[c.id].items.length + " techniques illustrées"));
    b.onclick = function () { state.craft = c.id; renderCrafts(); state.query = $("q").value; search(false); };
    g.appendChild(b);
  });
}
function search(more) {
  var c = craftById(state.craft), raw = state.query.trim();
  if (!c && !raw) { $("res").textContent = ""; $("status").textContent = ""; $("more").hidden = true; $("welcome").hidden = false; return; }
  $("welcome").hidden = true;
  if (!more) { state.page = 0; state.seen = {}; $("res").textContent = ""; window.scrollTo(0, 0); } else state.page++;
  var run = ++state.run, t = { raw: raw, en: translate(raw) }, page = state.page;
  var active = SOURCES.filter(function (s) { return state.enabled.indexOf(s.id) >= 0 && !(s.id === "fs" && c && c.id !== "couture"); });
  if (!active.length) { $("status").textContent = "Aucune source cochée."; return; }
  var st = {}, buckets = {};
  active.forEach(function (s) { st[s.id] = "…"; });
  function paint() {
    if (run !== state.run) return;
    $("status").innerHTML = active.map(function (s) {
      var v = st[s.id]; return v === "err" ? '<span class="err">' + s.nom + " : indisponible</span>" : s.nom + " : <b>" + v + "</b>";
    }).join(" · ");
  }
  paint(); $("more").hidden = true;
  var added = 0;
  function flush() {
    // Entrelace les sources pour varier l'affichage.
    var ids = Object.keys(buckets), more = true, frag = document.createDocumentFragment();
    while (more) { more = false; ids.forEach(function (id) { var it = buckets[id].shift(); if (it) { more = true; if (!state.seen[it.key]) { state.seen[it.key] = 1; frag.appendChild(card(it)); added++; } } }); }
    $("res").appendChild(frag);
  }
  // Attend un peu les sources en ligne pour mélanger les résultats, puis affiche au fil de l'eau.
  var flushed = false;
  setTimeout(function () { if (run === state.run && !flushed) { flushed = true; flush(); } }, 2500);
  var jobs = active.map(function (s) {
    return s.run(c, t, page).then(function (items) {
      if (run !== state.run) return; items.forEach(function (it) { if (!it.craft && c) it.craft = c.id; }); st[s.id] = items.length; buckets[s.id] = items; paint(); if (flushed) flush();
      return items.length;
    }, function () { if (run !== state.run) return; st[s.id] = "err"; paint(); return 0; });
  });
  Promise.all(jobs).then(function (n) {
    if (run !== state.run) return;
    flushed = true; flush();
    var tot = n.reduce(function (a, b) { return a + (b || 0); }, 0);
    $("more").hidden = tot < 10;
    if (!$("res").children.length) $("res").appendChild(el("div", "empty", "Rien trouvé. Essayez un mot plus simple ou un autre art."));
  });
}
$("f").onsubmit = function (e) { e.preventDefault(); state.query = $("q").value; $("q").blur(); search(false); };
$("more").onclick = function () { search(true); };

/* ---------- Puces ---------- */
function chips(box, list, current, onPick, allLabel) {
  box.textContent = "";
  if (allLabel) list = [{ id: null, nom: allLabel }].concat(list);
  list.forEach(function (c) {
    var b = el("button", "chip" + (c.id === current ? " on" : ""));
    if (c.id && window.ILLUS) b.innerHTML = ILLUS.icon(c.id);
    b.appendChild(document.createTextNode(c.nom));
    b.onclick = function () { onPick(c.id); };
    box.appendChild(b);
  });
}
function renderCrafts() { chips($("crafts"), CRAFTS, state.craft, function (id) { state.craft = id; renderCrafts(); state.query = $("q").value; search(false); }, "Tout"); }
function renderSrcs() {
  var box = $("srcs"); box.textContent = "";
  SOURCES.forEach(function (s) {
    var b = el("button", "chip src" + (state.enabled.indexOf(s.id) >= 0 ? " on" : ""), s.nom);
    b.onclick = function () {
      var i = state.enabled.indexOf(s.id);
      if (i >= 0) state.enabled.splice(i, 1); else state.enabled.push(s.id);
      store.set("pl_src", state.enabled); renderSrcs();
    };
    box.appendChild(b);
  });
  $("srccount").textContent = "(" + state.enabled.length + "/" + SOURCES.length + ")";
}

/* ---------- Techniques ---------- */
var techCraft = "couture";
function renderTech() {
  chips($("tcrafts"), CRAFTS, techCraft, function (id) { techCraft = id; renderTech(); window.scrollTo(0, 0); });
  var T = TECHNIQUES[techCraft], box = $("tlist"); box.textContent = "";
  $("tintro").textContent = T.intro;
  T.items.forEach(function (it, i) {
    var d = el("details", "tech"); if (i === 0) d.open = true;
    var sm = el("summary"); sm.appendChild(el("span", "tn", String(i + 1))); sm.appendChild(el("span", "tt", it.t)); d.appendChild(sm);
    var fig = el("div", "fig"); fig.innerHTML = ILLUS.get(it.k); d.appendChild(fig);
    var ol = el("ol"); it.s.forEach(function (s) { ol.appendChild(el("li", null, s)); }); d.appendChild(ol);
    if (it.tip) { var tp = el("p", "tip"); tp.appendChild(el("b", null, "Astuce ")); tp.appendChild(document.createTextNode(it.tip)); d.appendChild(tp); }
    box.appendChild(d);
  });
  var l = el("div", "tlinks");
  var b = el("button", null, "Voir des patrons de " + craftById(techCraft).nom.toLowerCase());
  b.onclick = function () { state.craft = techCraft; renderCrafts(); go("search"); search(false); };
  l.appendChild(b); box.appendChild(l);
}

/* ---------- Favoris, infos ---------- */
function renderFavs() {
  var g = $("favs"); g.textContent = "";
  state.favs.forEach(function (it) { g.appendChild(card(it)); });
  $("favempty").hidden = state.favs.length > 0;
}
function renderInfo() {
  var box = $("srcinfo"); box.textContent = "";
  SOURCES.forEach(function (s) {
    var d = el("div", "src"); d.appendChild(el("b", null, s.nom + " — " + s.lic)); d.appendChild(el("span", null, s.desc));
    var a = el("button", "link", "Visiter le site"); a.onclick = function () { openUrl(s.url); }; d.appendChild(el("br")); d.appendChild(a);
    box.appendChild(d);
  });
  var r = $("reads"); r.textContent = "";
  LECTURES.forEach(function (x) {
    var d = el("div", "src"); d.appendChild(el("b", null, x.t)); d.appendChild(el("span", null, x.d));
    var a = el("button", "link", "Ouvrir"); a.onclick = function () { openUrl(x.u); }; d.appendChild(el("br")); d.appendChild(a);
    r.appendChild(d);
  });
  box.parentNode.querySelector(".note").textContent += " Version " + VERSION + ".";
}

/* ---------- Navigation ---------- */
var view = "search";
function go(v) {
  view = v;
  document.querySelectorAll(".view").forEach(function (s) { s.classList.toggle("on", s.id === "v-" + v); });
  document.querySelectorAll("#tabs button").forEach(function (b) { b.classList.toggle("on", b.dataset.v === v); });
  window.scrollTo(0, 0);
}
document.querySelectorAll("#tabs button").forEach(function (b) { b.onclick = function () { go(b.dataset.v); }; });
/* Bouton retour Android : renvoie true si l'appli l'a géré. */
window.__back = function () {
  if (!$("reader").hidden) { closeReader(); return true; }
  if (view !== "search") { go("search"); return true; }
  return false;
};

renderWelcome(); renderCrafts(); renderSrcs(); renderTech(); renderFavs(); renderInfo();
