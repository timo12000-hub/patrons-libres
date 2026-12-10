"use strict";
var VERSION = "1.2.0";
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
var GUT_WORDS = "needle|knit|crochet|lace(?:s|work|-making| making)?\\b|embroider|sew|stitch|quilt|tatting|weav|bead|fancy work|dress|pattern|handicraft|craft|paper.folding|paper.work|fold|kindergarten|basket|knot|macram|loom|textile|tapestr|sampler|ouvrage|tricot|broderie|dentelle|couture|work-table|workbox|household";
var NEEDLE = "(needlework OR embroidery OR knitting OR crochet OR sewing OR lace OR quilting OR \"fancy work\")";

var SOURCES = [
  { id: "fs", nom: "FreeSewing", lic: "Licence MIT", desc: "Plus de 70 patrons de couture libres, générés à vos mesures exactes. Catalogue intégré, consultable hors ligne.", url: "https://freesewing.org",
    run: function (c, t, page) {
      if (c && c.id !== "couture") return Promise.resolve([]);
      if (page > 0) return Promise.resolve([]);
      var words = t.raw.toLowerCase().split(/\s+/).filter(Boolean).concat(t.en.split(/\s+/).filter(Boolean));
      var out = FREESEWING.filter(function (d) {
        if (!words.length) return true;
        var hay = (d[0] + " " + d[1] + " " + d[2] + " " + d[3]).toLowerCase();
        return words.some(function (w) { return w.length > 2 && hay.indexOf(w) >= 0; });
      });
      if (!c && !words.length) return Promise.resolve([]);
      return Promise.resolve(out.map(function (d) {
        return { key: "fs:" + d[0], titre: d[1], sous: "Modèle « " + d[0][0].toUpperCase() + d[0].slice(1) + " » · " + d[2], img: "img/fs/" + d[0] + ".svg", fit: "contain", craft: "couture",
          url: "https://freesewing.org/designs/" + d[0], src: "FreeSewing", lic: "MIT, sur mesure" };
      }));
    } },
  { id: "ia", nom: "Internet Archive", lic: "Domaine public", desc: "Livres et albums de motifs numérisés publiés avant 1930 : vieux albums DMC, manuels de tricot, broderie, dentelle.", url: "https://archive.org",
    run: function (c, t, page) {
      var q = (c ? "(" + c.ia + ")" : NEEDLE) + (t.en ? " AND (" + t.en + ")" : "") + " AND mediatype:texts AND year:[1500 TO 1929]";
      var u = "https://archive.org/advancedsearch.php?q=" + enc(q) + "&fl[]=identifier&fl[]=title&fl[]=year&fl[]=creator&rows=20&page=" + (page + 1) + "&sort[]=downloads+desc&output=json";
      return getJSON(u).then(function (j) {
        return ((j.response || {}).docs || []).map(function (d) {
          var cr = Array.isArray(d.creator) ? d.creator[0] : d.creator;
          return { key: "ia:" + d.identifier, titre: d.title || d.identifier, sous: [cr, d.year].filter(Boolean).join(" · ") || "Livre ancien",
            img: "https://archive.org/services/img/" + enc(d.identifier), url: "https://archive.org/details/" + enc(d.identifier), src: "Internet Archive", lic: "Domaine public" };
        });
      });
    } },
  { id: "gut", nom: "Projet Gutenberg", lic: "Domaine public", desc: "Ouvrages complets libres, dont l'Encyclopédie des ouvrages de dames de Thérèse de Dillmont. Lecture en ligne ou en ePub.", url: "https://www.gutenberg.org",
    run: function (c, t, page) {
      var topic = c ? GUT_TOPIC[c.id] : "needlework";
      var q = ("s." + topic + " " + t.en).trim();
      var opds = "https://www.gutenberg.org/ebooks/search.opds/?query=" + enc(q) + (page ? "&start_index=" + (page * 25 + 1) : "");
      function book(id, titre, auteur) {
        return { key: "gut:" + id, titre: titre, sous: auteur || "Livre", img: "https://www.gutenberg.org/cache/epub/" + id + "/pg" + id + ".cover.medium.jpg",
          url: "https://www.gutenberg.org/ebooks/" + id, src: "Projet Gutenberg", lic: "Domaine public" };
      }
      function viaGutendex() {
        var u = "https://gutendex.com/books/?page=" + (page + 1) + (c ? "&topic=" + enc(GUT_TOPIC[c.id]) : "&topic=needlework") + (t.en ? "&search=" + enc(t.en) : "");
        return getJSON(u, 45000).then(function (j) {
          return (j.results || []).map(function (b) { var a = (b.authors || [])[0]; return book(b.id, b.title, a && a.name); });
        });
      }
      return getText(opds, 25000).then(function (xml) {
        // Filtre de pertinence : le titre doit parler d'un art textile ou du mot cherché (évite « Sewell » ou « Lacedaemon »).
        var words = (t.en ? t.en.split(/\s+/) : []).concat([topic]).filter(function (w) { return w.length > 2; });
        var rx = new RegExp("\\b(" + GUT_WORDS + (words.length ? "|" + words.map(function (w) { return w.replace(/[^a-z]/gi, ""); }).join("|") : "") + ")", "i");
        var out = parseOpds(xml).filter(function (e) { return rx.test(e.titre); }).map(function (e) { return book(e.id, e.titre, e.auteur); });
        if (!out.length && !page) return viaGutendex();
        return out;
      }, function () { return viaGutendex(); });
    } },
  { id: "wc", nom: "Wikimedia Commons", lic: "CC / domaine public", desc: "Grilles de point de croix, diagrammes de tricot, de crochet et de dentelle sous licence libre.", url: "https://commons.wikimedia.org",
    run: function (c, t, page) {
      var s = ((c ? c.commons : "needlework pattern") + " " + t.en).trim() + " filetype:bitmap|drawing";
      var u = "https://commons.wikimedia.org/w/api.php?action=query&format=json&generator=search&gsrnamespace=6&gsrlimit=20&gsroffset=" + (page * 20) +
        "&gsrsearch=" + enc(s) + "&prop=imageinfo&iiprop=url|extmetadata&iiurlwidth=400&iiextmetadatafilter=LicenseShortName|Artist";
      return getJSON(u).then(function (j) {
        var pages = (j.query || {}).pages || {};
        return Object.keys(pages).map(function (k) { return pages[k]; }).sort(function (a, b) { return (a.index || 0) - (b.index || 0); }).map(function (p) {
          var ii = (p.imageinfo || [])[0] || {}, m = ii.extmetadata || {};
          var art = m.Artist ? String(m.Artist.value).replace(/<[^>]+>/g, "").trim() : "";
          return { key: "wc:" + p.pageid, titre: p.title.replace(/^File:/, "").replace(/\.[a-z0-9]+$/i, "").replace(/_/g, " "),
            sous: art.slice(0, 60) || "Wikimedia Commons", img: ii.thumburl || "", url: ii.descriptionurl || "https://commons.wikimedia.org", src: "Wikimedia Commons",
            lic: m.LicenseShortName ? m.LicenseShortName.value : "Libre" };
        });
      });
    } },
  { id: "ov", nom: "Openverse", lic: "Creative Commons", desc: "Moteur libre de la fondation WordPress : des millions d'images sous licence Creative Commons, venant de Flickr, de musées et de bibliothèques.", url: "https://openverse.org",
    run: function (c, t, page) {
      var q = ((c ? c.en : "needlework pattern") + " " + t.en).trim();
      return getJSON("https://api.openverse.org/v1/images/?page_size=20&page=" + (page + 1) + "&q=" + enc(q)).then(function (j) {
        return (j.results || []).map(function (r) {
          return { key: "ov:" + r.id, titre: r.title || "Sans titre", sous: [r.creator, r.source].filter(Boolean).join(" · "), img: r.thumbnail || r.url, img2: r.thumbnail ? r.url : "",
            url: r.foreign_landing_url || r.url, src: "Openverse", lic: ("CC " + (r.license || "").toUpperCase() + " " + (r.license_version || "")).replace("CC CC0", "CC0").replace("CC PDM", "Domaine public").trim() };
        });
      });
    } },
  { id: "aic", nom: "Art Institute of Chicago", lic: "CC0", desc: "Textiles, broderies, dentelles et échantillons anciens du musée de Chicago, en domaine public (CC0).", url: "https://www.artic.edu/collection",
    run: function (c, t, page) {
      var q = ((c ? c.met : "embroidery") + " " + t.en).trim();
      var u = "https://api.artic.edu/api/v1/artworks/search?q=" + enc(q) + "&" + enc("query[term][is_public_domain]") + "=true&fields=id,title,image_id,date_display,place_of_origin,artist_title&limit=20&page=" + (page + 1);
      return getJSON(u).then(function (j) {
        return (j.data || []).filter(function (o) { return o.image_id; }).map(function (o) {
          return { key: "aic:" + o.id, titre: o.title || "Sans titre", sous: [o.place_of_origin || o.artist_title, o.date_display].filter(Boolean).join(" · "),
            img: "https://www.artic.edu/iiif/2/" + o.image_id + "/full/843,/0/default.jpg", url: "https://www.artic.edu/artworks/" + o.id, src: "Art Institute Chicago", lic: "CC0" };
        });
      });
    } },
  { id: "cma", nom: "Cleveland Museum of Art", lic: "CC0", desc: "Plus de 60 000 œuvres en accès libre, dont une très belle collection de textiles, de broderies et de dentelles.", url: "https://www.clevelandart.org/art/collection/search",
    run: function (c, t, page) {
      var q = ((c ? c.met : "embroidery") + " " + t.en).trim();
      var u = "https://openaccess-api.clevelandart.org/api/artworks/?q=" + enc(q) + "&cc0=1&has_image=1&limit=20&skip=" + (page * 20);
      return getJSON(u).then(function (j) {
        return (j.data || []).filter(function (o) { return o.images && o.images.web; }).map(function (o) {
          return { key: "cma:" + o.id, titre: o.title || "Sans titre", sous: [(o.culture || [])[0], o.creation_date].filter(Boolean).join(" · "),
            img: o.images.web.url, url: o.url || "https://www.clevelandart.org", src: "Cleveland Museum", lic: "CC0" };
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
  var known = store.get("pl_src_known", ["fs", "ia", "gut", "wc", "ov", "met"]);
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
    im.onerror = function () { if (it.img2 && im.src !== it.img2) { im.src = it.img2; return; } ph.textContent = ""; ph.appendChild(placeholder(it)); };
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
  c.onclick = function () { openSheet(it); };
  return c;
}

/* ---------- Fiche ---------- */
function openSheet(it) {
  var p = $("panel"); p.textContent = "";
  p.appendChild(el("div", "grab"));
  if (it.img) { var im = new Image(); im.className = "big" + (it.fit === "contain" ? " contain" : ""); im.referrerPolicy = "no-referrer"; im.src = it.img; im.onerror = function () { if (it.img2 && im.src !== it.img2) { im.src = it.img2; return; } im.replaceWith(placeholder(it, "bigph")); }; p.appendChild(im); }
  else p.appendChild(placeholder(it, "bigph"));
  var bd = el("div", "bd");
  bd.appendChild(el("span", "badge", it.src + " · " + it.lic));
  bd.appendChild(el("h3", null, it.titre));
  if (it.sous) bd.appendChild(el("p", null, it.sous));
  var acts = el("div", "acts");
  var o = el("button", "pri", "Ouvrir le patron"); o.onclick = function () { openUrl(it.url); };
  var f = el("button", null, isFav(it) ? "Retirer des favoris" : "Ajouter aux favoris");
  f.onclick = function () { toggleFav(it); f.textContent = isFav(it) ? "Retirer des favoris" : "Ajouter aux favoris"; };
  acts.appendChild(o); acts.appendChild(f); bd.appendChild(acts);
  p.appendChild(bd);
  $("sheet").hidden = false;
}
function closeSheet() { $("sheet").hidden = true; }
$("scrim").onclick = closeSheet;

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
  if (!$("sheet").hidden) { closeSheet(); return true; }
  if (view !== "search") { go("search"); return true; }
  return false;
};

renderWelcome(); renderCrafts(); renderSrcs(); renderTech(); renderFavs(); renderInfo();
