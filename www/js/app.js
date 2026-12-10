"use strict";
var VERSION = "1.4.0";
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
function fold(x) { return String(x || "").toLowerCase().normalize("NFD").replace(/[\u0300-\u036f]/g, "").replace(/[’']/g, " "); }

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
  { id: "wh", nom: "wikiHow", lic: "Texte CC BY-NC-SA", desc: "Tutos pas à pas en français, une image par étape. Chaque tuto a été vérifié (au moins 3 étapes illustrées) et s'ouvre sur la page wikiHow d'origine, seule à pouvoir montrer ses images.", url: "https://fr.wikihow.com",
    run: function (c, t, page) {
      if (page > 0) return Promise.resolve([]);
      var words = fold(t.raw).split(/\s+/).filter(function (w) { return w.length > 2; });
      if (!c && !words.length) return Promise.resolve([]);
      return Promise.resolve(WIKIHOW.filter(function (w) {
        if (c && w.c !== c.id) return false;
        if (!words.length) return true;
        var hay = fold(w.t + " " + w.s.replace(/-/g, " ") + " " + w.d);
        return words.every(function (x) { return hay.indexOf(x) >= 0 || (x.length > 4 && hay.indexOf(x.slice(0, -1)) >= 0); });
      }).sort(function (a, b) { return b.n - a.n; }).map(function (w) {
        return { kind: "wh", id: w.s, key: "wh:" + w.s, titre: w.t, sous: w.n + " étapes illustrées" + (w.p > 1 ? " · " + w.p + " méthodes" : ""), desc: w.d,
          img: "", craft: w.c, url: "https://fr.wikihow.com/" + encodeURI(w.s), src: "wikiHow", lic: "texte CC BY-NC-SA" };
      }));
    } }
];

/* ---------- État ---------- */
var store = {
  get: function (k, d) { try { var v = localStorage.getItem(k); return v ? JSON.parse(v) : d; } catch (e) { return d; } },
  set: function (k, v) { try { localStorage.setItem(k, JSON.stringify(v)); } catch (e) {} }
};
var ALL_SRC = SOURCES.map(function (s) { return s.id; });
var state = { craft: null, query: "", page: 0, run: 0, seen: {}, enabled: store.get("pl_src", ALL_SRC.slice()), favs: store.get("pl_favs", []) };
(function () { // nouvelles sources activées d'office, sources disparues retirées
  var known = store.get("pl_src_known", ["fs", "ia", "gut", "wc", "ov", "met", "aic", "cma"]);
  if (store.get("pl_v", "") !== "1.4") { state.enabled = ALL_SRC.slice(); store.set("pl_v", "1.4"); }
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
  var c = el("div", "card" + (it.kind === "wh" ? " row" : "")); c.setAttribute("role", "button"); c.tabIndex = 0;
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
  tx.appendChild(el("span", "badge", it.kind === "wh" ? it.src + " ↗" : it.src));
  tx.appendChild(el("span", "ti", it.titre));
  tx.appendChild(el("span", "me", it.sous));
  if (it.kind === "wh" && it.desc) tx.appendChild(el("span", "ds", it.desc.replace(/^Comment [^.]*\.\s*/, "")));
  c.appendChild(tx);
  var st = el("button", "star" + (isFav(it) ? " on" : "")); st.innerHTML = STAR; st.dataset.k = it.key; st.setAttribute("aria-label", "Favori");
  st.onclick = function (e) { e.stopPropagation(); toggleFav(it); };
  c.appendChild(st);
  c.onclick = function () { if (it.kind === "wh") openUrl(it.url); else openReader(it); };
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

document.addEventListener("dragstart", function (e) { if (e.target.closest && e.target.closest("#reader")) e.preventDefault(); });
function openReader(it) {
  var run = ++reader.run; reader.it = it;
  $("rd-title").textContent = it.titre; $("rd-src").textContent = it.src + " · " + it.lic;
  $("rd-star").classList.toggle("on", isFav(it));
  var body = $("rd-body"); body.textContent = ""; body.dataset.state = "loading"; body.dataset.metric = "0";
  body.appendChild(el("div", "rd-wait", "Ouverture du tutoriel…"));
  $("rd-toc").hidden = true; $("reader").hidden = false; document.body.classList.add("noscroll"); $("rd-scroll").scrollTop = 0;
  var fn = { fs: readFs }[it.kind];
  var job = fn ? fn(it) : Promise.reject(new Error("ce type de résultat n'existe plus dans l'appli"));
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
    window.__sw = { start: [Math.round(x0), Math.round(y0)], moves: 0, cancel: false, on: (e.target.tagName || "") };
  }, { passive: true });
  R.addEventListener("touchmove", function (e) {
    if (x0 === null) return;
    var t = e.touches[0], ddx = t.clientX - x0, ddy = t.clientY - y0; if (window.__sw) window.__sw.moves++;
    if (horiz === null && (Math.abs(ddx) > 10 || Math.abs(ddy) > 10)) horiz = Math.abs(ddx) > Math.abs(ddy) * 1.2 && ddx > 0;
    if (!horiz) return;
    if (e.cancelable) e.preventDefault();   // le geste horizontal prend la main sur le défilement
    dx = Math.max(0, ddx); R.style.transform = "translateX(" + dx + "px)"; R.style.opacity = String(1 - Math.min(.5, dx / innerWidth));
  }, { passive: false });
  function end(e) {
    if (x0 === null) return; x0 = null; R.style.transition = "transform .2s ease, opacity .2s ease";
    if (window.__sw) { window.__sw.cancel = e && e.type === "touchcancel"; window.__sw.dx = Math.round(dx); window.__sw.horiz = horiz; }
    var fast = dx > 40 && (Date.now() - t0 < 350 || (e && e.type === "touchcancel"));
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
    if (!$("res").children.length) {
      var box = el("div", "empty");
      if (c && !state.query.trim()) {
        box.appendChild(el("p", null, "Pas encore de tuto vérifié en français pour " + c.nom.toLowerCase() + ". Les gestes de base sont illustrés pas à pas dans l'appli :"));
        var bt = el("button", "rd-btn pri", "Voir les techniques de " + c.nom.toLowerCase());
        bt.onclick = function () { techCraft = c.id; renderTech(); go("tech"); };
        box.appendChild(bt);
      } else box.appendChild(el("p", null, "Rien trouvé. Essayez un mot plus simple ou un autre art."));
      $("res").appendChild(box);
    }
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
