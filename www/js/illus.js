/* Illustrations dessinées des techniques (SVG). Chaque clé renvoie une chaîne SVG. */
"use strict";
var ILLUS = (function () {
  var C = { paper: "#fbf6ee", fab: "#efe3d1", weave: "#e0cfb7", ink: "#3a302a", soft: "#9a8b7d",
    t1: "#b5523b", t1l: "#d98a73", t2: "#5f7a5a", t2l: "#94ad8d", t3: "#3f6b8a", t3l: "#7ea3c0", t4: "#cf9532", t4l: "#e8c27c", ndl: "#8d949c" };
  var DEFS = '<defs>' +
    '<pattern id="wv" width="6" height="6" patternUnits="userSpaceOnUse"><rect width="6" height="6" fill="' + C.fab + '"/><path d="M0 1.5h6M0 4.5h6" stroke="' + C.weave + '" stroke-width="1"/><path d="M1.5 0v6M4.5 0v6" stroke="' + C.weave + '" stroke-width=".6" opacity=".7"/></pattern>' +
    '<pattern id="aida" width="12" height="12" patternUnits="userSpaceOnUse"><rect width="12" height="12" fill="#f4ecdf"/><rect x="1.5" y="1.5" width="9" height="9" rx="2" fill="#ece0cd"/><circle cx="0" cy="0" r="1.2" fill="#cdb89c"/><circle cx="12" cy="0" r="1.2" fill="#cdb89c"/><circle cx="0" cy="12" r="1.2" fill="#cdb89c"/><circle cx="12" cy="12" r="1.2" fill="#cdb89c"/></pattern>' +
    '<pattern id="grid" width="16" height="16" patternUnits="userSpaceOnUse"><rect width="16" height="16" fill="#fffdf8"/><path d="M16 0V16H0" fill="none" stroke="#e2d6c6" stroke-width="1"/></pattern>' +
    '<linearGradient id="ng" x1="0" y1="0" x2="0" y2="1"><stop offset="0" stop-color="#c9ced3"/><stop offset=".5" stop-color="#8d949c"/><stop offset="1" stop-color="#5f666d"/></linearGradient>' +
    '<marker id="ar" viewBox="0 0 10 10" refX="7" refY="5" markerWidth="7" markerHeight="7" orient="auto-start-reverse"><path d="M1 1 9 5 1 9z" fill="' + C.ink + '"/></marker>' +
    '</defs>';
  var VB = "0 0 320 180";
  function svg(b, vb) { return '<svg xmlns="http://www.w3.org/2000/svg" viewBox="' + (vb || VB) + '" role="img" font-family="system-ui,Roboto,sans-serif">' + DEFS + b + '</svg>'; }
  function paper() { return '<rect width="320" height="180" rx="14" fill="' + C.paper + '"/>'; }
  function cloth(x, y, w, h, r) { return '<rect x="' + x + '" y="' + y + '" width="' + w + '" height="' + h + '" rx="' + (r || 8) + '" fill="url(#wv)"/>'; }
  function aida(x, y, w, h) { return '<rect x="' + x + '" y="' + y + '" width="' + w + '" height="' + h + '" rx="6" fill="url(#aida)"/>'; }
  function grid(x, y, w, h) { return '<rect x="' + x + '" y="' + y + '" width="' + w + '" height="' + h + '" rx="6" fill="url(#grid)" stroke="#d8cab7"/>'; }
  /* Fil : trait épais + reflet clair, pour un rendu « fil » plutôt que trait. */
  function th(d, c, w) {
    c = c || "t1"; w = w || 4;
    return '<path d="' + d + '" fill="none" stroke="' + C[c] + '" stroke-width="' + w + '" stroke-linecap="round" stroke-linejoin="round"/>' +
      '<path d="' + d + '" fill="none" stroke="' + C[c + "l"] + '" stroke-width="' + (w * 0.3) + '" stroke-linecap="round" stroke-linejoin="round" opacity=".8" transform="translate(-.6 -.6)"/>';
  }
  function under(d, c) { return '<path d="' + d + '" fill="none" stroke="' + C[c || "t1"] + '" stroke-width="2.2" stroke-dasharray="4 4" stroke-linecap="round" opacity=".55"/>'; }
  function needle(x, y, ang, len) {
    len = len || 70;
    return '<g transform="translate(' + x + ' ' + y + ') rotate(' + ang + ')"><path d="M0 0 L' + len + ' -2.6 Q' + (len + 5) + ' 0 ' + len + ' 2.6 Z" fill="url(#ng)"/>' +
      '<ellipse cx="' + (len - 7) + '" cy="0" rx="4" ry="1.1" fill="' + C.paper + '"/></g>';
  }
  function n(x, y, k) { return '<circle cx="' + x + '" cy="' + y + '" r="9" fill="' + C.ink + '"/><text x="' + x + '" y="' + (y + 4) + '" text-anchor="middle" font-size="11" font-weight="700" fill="#fff">' + k + '</text>'; }
  function arr(d, dash) { return '<path d="' + d + '" fill="none" stroke="' + C.ink + '" stroke-width="1.6" stroke-linecap="round"' + (dash ? ' stroke-dasharray="3 3"' : '') + ' marker-end="url(#ar)"/>'; }
  function lbl(x, y, t, a, c, s) { return '<text x="' + x + '" y="' + y + '" text-anchor="' + (a || "middle") + '" font-size="' + (s || 11) + '" fill="' + (c || C.ink) + '">' + t + '</text>'; }
  function hole(x, y) { return '<circle cx="' + x + '" cy="' + y + '" r="2.6" fill="' + C.ink + '" opacity=".75"/>'; }
  function line(x1, y1, x2, y2, c, w, dash) { return '<path d="M' + x1 + ' ' + y1 + 'L' + x2 + ' ' + y2 + '" stroke="' + (c || C.ink) + '" stroke-width="' + (w || 1.5) + '"' + (dash ? ' stroke-dasharray="' + dash + '"' : '') + ' fill="none" stroke-linecap="round"/>'; }
  function poly(pts, fill, st, sw) { return '<path d="M' + pts + 'Z" fill="' + fill + '" stroke="' + (st || "none") + '" stroke-width="' + (sw || 1.5) + '" stroke-linejoin="round"/>'; }
  function circ(x, y, r, fill, st, sw) { return '<circle cx="' + x + '" cy="' + y + '" r="' + r + '" fill="' + (fill || "none") + '" stroke="' + (st || "none") + '" stroke-width="' + (sw || 1.5) + '"/>'; }
  function rep(nb, f) { var s = ""; for (var i = 0; i < nb; i++) s += f(i); return s; }
  /* Mailles de tricot : un « V » de deux pétales. */
  function knitV(x, y, c, s) { s = s || 1; c = c || "t1";
    return '<g transform="translate(' + x + ' ' + y + ') scale(' + s + ')"><path d="M0 -8 C-7 -6 -9 4 -1 9 C-2 2 -3 -3 0 -8Z" fill="' + C[c] + '"/><path d="M0 -8 C7 -6 9 4 1 9 C2 2 3 -3 0 -8Z" fill="' + C[c] + '" opacity=".85"/><path d="M-1 -5 C-4 -2 -4 3 -2 6" stroke="' + C[c + "l"] + '" stroke-width="1" fill="none"/></g>'; }
  function purl(x, y, c) { c = c || "t1"; return '<path d="M' + (x - 8) + ' ' + y + ' Q' + x + ' ' + (y - 7) + ' ' + (x + 8) + ' ' + y + '" stroke="' + C[c] + '" stroke-width="4.5" fill="none" stroke-linecap="round"/>'; }
  /* Maille en l'air de crochet : ovale. */
  function ch(x, y, c, a) { c = c || "t1"; return '<ellipse cx="' + x + '" cy="' + y + '" rx="7" ry="4.2" transform="rotate(' + (a || 0) + ' ' + x + ' ' + y + ')" fill="none" stroke="' + C[c] + '" stroke-width="3.4"/>'; }
  function hook(x, y, ang) { return '<g transform="translate(' + x + ' ' + y + ') rotate(' + ang + ')"><rect x="0" y="-3" width="80" height="6" rx="3" fill="' + C.t4 + '"/><rect x="34" y="-5" width="22" height="10" rx="4" fill="' + C.t4l + '"/><path d="M0 -3 Q-7 -3 -7 2 Q-7 5 -3 5 L0 3" fill="none" stroke="' + C.t4 + '" stroke-width="3" stroke-linecap="round"/></g>'; }
  function cord(d, c, w) { c = c || "t4"; w = w || 7; return '<path d="' + d + '" fill="none" stroke="' + C[c] + '" stroke-width="' + w + '" stroke-linecap="round" stroke-linejoin="round"/><path d="' + d + '" fill="none" stroke="' + C[c + "l"] + '" stroke-width="' + (w * .35) + '" stroke-dasharray="3 4" stroke-linecap="round"/>'; }
  function bead(x, y, c, r) { c = c || "t3"; r = r || 6; return '<circle cx="' + x + '" cy="' + y + '" r="' + r + '" fill="' + C[c] + '"/><circle cx="' + (x - r * .35) + '" cy="' + (y - r * .35) + '" r="' + (r * .3) + '" fill="#fff" opacity=".6"/>'; }
  function sq(x, y, s, fill, st) { return '<rect x="' + x + '" y="' + y + '" width="' + s + '" height="' + s + '" fill="' + fill + '" stroke="' + (st || "#fff") + '" stroke-width="1.5"/>'; }
  var P1 = "#e9b6a4", P2 = "#a9c1a3", P3 = "#a7c3d8", P4 = "#efd39a", P5 = "#d9cbb8";

  var I = {};
  /* ================= COUTURE ================= */
  I.c_patron = function () { return svg(paper() + grid(16, 14, 180, 152) +
    poly("40 40 L120 34 L150 70 L140 150 L48 150 L40 120", "#fff6f1", C.t1, 2) +
    line(95, 60, 95, 130, C.ink, 1.6) + '<path d="M95 56l-5 9h10zM95 134l-5-9h10z" fill="' + C.ink + '"/>' +
    line(40, 40, 40, 150, C.t2, 3, "6 4") + poly("140 98 L148 92 L148 104", C.t1) +
    lbl(234, 52, "Droit fil", "start") + line(228, 48, 102, 92, C.soft, 1, "2 3") +
    lbl(234, 90, "Au pli", "start", C.t2) + line(228, 86, 44, 110, C.soft, 1, "2 3") +
    lbl(234, 128, "Cran", "start", C.t1) + line(228, 124, 150, 99, C.soft, 1, "2 3")); };
  I.c_avant = function () { return svg(paper() + cloth(14, 50, 292, 80) +
    rep(6, function (i) { var x = 30 + i * 40; return th("M" + x + " 90 L" + (x + 22) + " 90") + under("M" + (x + 22) + " 90 L" + (x + 40) + " 90"); }) +
    needle(262, 90, 0, 50) + lbl(160, 40, "dessus  —  dessous  —  dessus", "middle", C.soft) + n(41, 112, 1) + n(81, 112, 2) + n(121, 112, 3)); };
  I.c_arriere = function () { return svg(paper() + cloth(14, 50, 292, 80) +
    th("M40 90 L80 90 L120 90 L160 90") + under("M160 90 L200 90") + needle(200, 90, -18, 60) +
    arr("M200 74 Q180 58 162 76") + lbl(182, 52, "repiquer en arrière", "middle") + arr("M162 108 Q190 120 200 102", true) + lbl(184, 140, "ressortir devant", "middle") +
    n(40, 112, 1) + n(80, 112, 2) + n(120, 112, 3)); };
  I.c_machine = function () { return svg(paper() +
    '<rect x="70" y="16" width="180" height="40" rx="10" fill="#e8ddd0"/><rect x="146" y="56" width="12" height="40" fill="#c9bfb3"/><rect x="150" y="96" width="4" height="22" fill="' + C.ndl + '"/>' +
    cloth(30, 110, 260, 60) + '<rect x="30" y="110" width="260" height="10" fill="' + C.t1l + '" opacity=".35"/>' +
    th("M60 140 L152 140", "t1", 3) + '<path d="M152 140 L270 140" stroke="' + C.soft + '" stroke-width="1.2" stroke-dasharray="3 3"/>' +
    '<rect x="132" y="118" width="40" height="8" rx="3" fill="#b8aea2"/>' + arr("M220 158 L270 158") + lbl(245, 175, "guider sans tirer") +
    line(36, 140, 36, 170, C.t2, 2) + lbl(48, 176, "1,5 cm", "start", C.t2, 10) + line(36, 165, 58, 165, C.t2, 1.4)); };
  I.c_finition = function () { return svg(paper() + cloth(20, 20, 130, 140) +
    th("M120 26 l14 10 l-14 10 l14 10 l-14 10 l14 10 l-14 10 l14 10 l-14 10 l14 10 l-14 10 l14 10 l-14 10", "t2", 3) + lbl(85, 176, "Zigzag") +
    cloth(170, 20, 130, 140) + '<path d="M235 24 L235 156" stroke="' + C.t1 + '" stroke-width="3"/>' +
    '<path d="M235 30 q10 0 10 10 v110" fill="none" stroke="#d7c3a8" stroke-width="7"/>' + '<path d="M237 30 q14 0 14 12 v108" fill="none" stroke="' + C.t1 + '" stroke-width="2" stroke-dasharray="5 3"/>' +
    lbl(235, 176, "Couture anglaise")); };
  I.c_ourlet = function () { return svg(paper() +
    '<path d="M20 60 H240" stroke="#d8c4a8" stroke-width="10"/><path d="M240 60 q22 0 22 18 t-22 18 H120" fill="none" stroke="#cdb593" stroke-width="10"/>' +
    '<path d="M120 96 q-14 0 -14 -10 q0 -8 14 -8 h46" fill="none" stroke="#c2a884" stroke-width="10"/>' +
    th("M164 70 L164 104", "t1", 3) + needle(164, 104, 80, 40) + lbl(60, 40, "endroit", "middle", C.soft) + lbl(80, 130, "1er pli : 1 cm", "start") + lbl(200, 130, "2e pli", "start") +
    n(110, 86, 1) + n(270, 78, 2) + n(164, 56, 3)); };
  I.c_bouton = function () { return svg(paper() + cloth(14, 14, 292, 152) +
    circ(110, 90, 38, "#f3c97a", "#d7a548", 3) + rep(4, function (i) { var x = 94 + (i % 2) * 32, y = 74 + Math.floor(i / 2) * 32; return circ(x, y, 6, C.paper, "#c59a45", 2); }) +
    th("M94 74 L126 106 M126 74 L94 106", "t1", 4) + line(150, 90, 196, 90, C.soft, 1.4, "3 3") +
    '<path d="M220 60 v60" stroke="' + C.t1 + '" stroke-width="6"/>' + th("M210 70 q10 6 20 0 M210 80 q10 6 20 0 M210 90 q10 6 20 0 M210 100 q10 6 20 0", "t1", 3) +
    lbl(220, 140, "tige : enrouler 3 fois") + lbl(110, 150, "fil en croix")); };
  I.c_pince = function () { return svg(paper() + cloth(20, 20, 130, 140) + poly("45 20 L85 120 L125 20", "#f6e6da", C.t1, 2) + line(85, 20, 85, 120, C.soft, 1, "3 3") + th("M45 20 L85 120", "t2", 3) + circ(85, 120, 4, C.t1) + lbl(85, 146, "piquer jusqu'à la pointe") +
    arr("M160 90 L184 90") + '<path d="M200 140 Q200 40 250 30 Q300 40 300 140 Z" fill="url(#wv)" stroke="#cdb593" stroke-width="2"/>' + '<path d="M250 32 Q246 80 250 110" stroke="' + C.t2 + '" stroke-width="3" fill="none"/>' + lbl(250, 166, "le tissu prend du volume")); };
  I.c_zip = function () { return svg(paper() + cloth(20, 20, 120, 140) + cloth(180, 20, 120, 140) +
    '<rect x="138" y="20" width="44" height="140" fill="#e4d5c1"/><rect x="150" y="20" width="20" height="140" fill="#3f6b8a"/>' +
    rep(13, function (i) { return '<rect x="' + (153 + (i % 2) * 6) + '" y="' + (26 + i * 10) + '" width="8" height="5" rx="1.5" fill="#d0d6dc"/>'; }) +
    '<rect x="150" y="56" width="20" height="16" rx="4" fill="#9aa3ab"/><rect x="156" y="70" width="8" height="18" rx="3" fill="#9aa3ab"/>' +
    th("M134 24 L134 156", "t1", 3) + th("M186 24 L186 156", "t1", 3) + lbl(80, 176, "pied presseur spécial") + lbl(242, 176, "piquer au ras des dents")); };

  /* ================= BRODERIE ================= */
  function hoop(b) { return paper() + circ(160, 90, 80, "url(#wv)") + circ(160, 90, 80, "none", "#c59a63", 8) + circ(160, 90, 86, "none", "#a77d48", 3) + '<rect x="152" y="2" width="16" height="10" rx="3" fill="#a77d48"/>' + b; }
  I.b_depart = function () { return svg(paper() + cloth(20, 20, 280, 140) + under("M60 100 L110 100") + th("M110 100 L140 70 M140 100 L170 70 M170 100 L200 70") +
    under("M110 100 L140 100 M140 100 L170 100", "t1") + lbl(85, 124, "queue de fil cachée", "middle", C.soft) + arr("M86 112 L100 104") + lbl(160, 50, "les premiers points la recouvrent")); };
  I.b_tige = function () { return svg(hoop(th("M100 120 L130 100 M122 108 L152 86 M144 94 L174 72 M166 80 L196 60") +
    needle(196, 60, 160, 50) + n(100, 140, 1) + n(150, 70, 2) + '<path d="M210 120 q-10 -14 -2 -30" stroke="' + C.t2 + '" stroke-width="3" fill="none"/>' + '<path d="M208 92 q12 -4 16 -16 q-14 0 -16 16" fill="' + C.t2 + '"/>')); };
  I.b_lance = function () { return svg(hoop(rep(8, function (i) { var a = i * Math.PI / 4; return th("M" + (160 + 14 * Math.cos(a)) + " " + (90 + 14 * Math.sin(a)) + " L" + (160 + 46 * Math.cos(a)) + " " + (90 + 46 * Math.sin(a)), i % 2 ? "t4" : "t1", 4); }) + circ(160, 90, 6, C.t1))); };
  I.b_chainette = function () { var s = ""; for (var i = 0; i < 4; i++) { var x = 90 + i * 34; s += '<path d="M' + x + ' 90 C' + (x + 6) + ' 70 ' + (x + 30) + ' 74 ' + (x + 34) + ' 90 C' + (x + 30) + ' 106 ' + (x + 6) + ' 110 ' + x + ' 90" fill="none" stroke="' + C.t2 + '" stroke-width="4"/>'; }
    return svg(hoop(s + needle(226, 90, 200, 46) + n(90, 120, 1) + n(124, 120, 2))); };
  I.b_noeud = function () { return svg(hoop(rep(5, function (i) { var a = i * 1.256, x = 160 + 30 * Math.cos(a), y = 90 + 30 * Math.sin(a); return circ(x, y, 8, C.t1) + '<path d="M' + (x - 5) + ' ' + (y - 2) + ' q5 -5 10 0 M' + (x - 5) + ' ' + (y + 3) + ' q5 -5 10 0" stroke="' + C.t1l + '" stroke-width="1.5" fill="none"/>'; }) +
    circ(160, 90, 10, C.t4) + '<path d="M155 87 q5 -5 10 0 M155 92 q5 -5 10 0" stroke="' + C.t4l + '" stroke-width="1.5" fill="none"/>')); };
  I.b_bourdon = function () { var s = ""; for (var i = 0; i < 15; i++) { var y = 54 + i * 5, w = Math.sqrt(Math.max(0, 1 - Math.pow((y - 90) / 38, 2))) * 46; s += th("M" + (160 - w) + " " + y + " L" + (160 + w) + " " + y, "t1", 4.4); }
    return svg(hoop(s + '<path d="M160 50 C110 60 110 120 160 130 C210 120 210 60 160 50" fill="none" stroke="' + C.soft + '" stroke-width="1" stroke-dasharray="3 3"/>')); };
  I.b_transfert = function () { return svg(paper() + '<rect x="30" y="14" width="260" height="150" rx="6" fill="#d9e8f0"/><path d="M30 89 H290 M160 14 V164" stroke="#fff" stroke-width="6"/>' +
    '<rect x="70" y="34" width="180" height="114" fill="#fff" opacity=".9"/><rect x="88" y="44" width="160" height="114" fill="url(#wv)" opacity=".85"/>' +
    '<path d="M168 130 q-10 -30 0 -60 q10 30 0 60 M168 100 q-30 -6 -36 -26 q26 4 36 26 M168 104 q30 -6 36 -26 q-26 4 -36 26" fill="none" stroke="' + C.t3 + '" stroke-width="2" stroke-dasharray="4 2"/>' +
    '<g transform="translate(226 120) rotate(35)"><rect x="-4" y="-40" width="8" height="40" rx="2" fill="' + C.t3 + '"/><path d="M-4 0 L0 8 L4 0" fill="#e8dcc8"/></g>' + lbl(160, 176, "décalquer contre une vitre")); };
  I.b_feston = function () { var s = ""; for (var i = 0; i < 6; i++) { var x = 70 + i * 32; s += th("M" + x + " 60 L" + x + " 110 L" + (x + 32) + " 110", "t3", 4); }
    return svg(paper() + cloth(20, 30, 280, 80) + '<rect x="20" y="110" width="280" height="40" fill="' + C.paper + '"/>' + s + needle(262, 60, 100, 46) + lbl(160, 140, "le fil passe sous la pointe de l'aiguille")); };
  I.b_passe = function () { var s = "", cols = ["t1", "t1", "t4", "t4"]; for (var r = 0; r < 4; r++) for (var i = 0; i < 12; i++) { var x = 96 + i * 11, y0 = 48 + r * 22 + (i % 2) * 8; s += th("M" + x + " " + y0 + " L" + x + " " + (y0 + 26), cols[r], 5); }
    return svg(hoop(s) + lbl(260, 30, "points longs", "middle") + lbl(260, 160, "et courts mêlés")); };

  /* ================= POINT DE CROIX ================= */
  function xs(x, y, s, c) { c = c || "t1"; return th("M" + x + " " + (y + s) + " L" + (x + s) + " " + y, c, 3.6) + th("M" + (x + s) + " " + (y + s) + " L" + x + " " + y, c, 3.6); }
  I.x_grille = function () { var s = "", m = ["..##...##..", ".####.####.", "###########", "###########", ".#########.", "..#######..", "...#####...", "....###....", ".....#....."];
    m.forEach(function (r, y) { r.split("").forEach(function (v, x) { if (v === "#") s += '<rect x="' + (24 + x * 14) + '" y="' + (20 + y * 14) + '" width="14" height="14" fill="' + C.t1l + '"/><text x="' + (31 + x * 14) + '" y="' + (31 + y * 14) + '" text-anchor="middle" font-size="9" fill="#fff">×</text>'; }); });
    var g = ""; for (var i = 0; i <= 11; i++) g += line(24 + i * 14, 20, 24 + i * 14, 146, i === 5 || i === 6 ? C.ink : "#d8cab7", i === 5 ? 1.6 : .8); for (var j = 0; j <= 9; j++) g += line(24, 20 + j * 14, 178, 20 + j * 14, "#d8cab7", .8);
    return svg(paper() + '<rect x="24" y="20" width="154" height="126" fill="#fffdf8"/>' + s + g + '<path d="M101 152 l-5 8 h10z" fill="' + C.ink + '"/>' + lbl(101, 174, "centre") +
      '<rect x="200" y="40" width="14" height="14" fill="' + C.t1l + '"/>' + lbl(222, 52, "= fil n° 321", "start") + lbl(200, 82, "1 case = 1 croix", "start") + lbl(200, 102, "trait épais = 10 cases", "start")); };
  I.x_croix = function () { return svg(paper() + aida(30, 30, 260, 120) + th("M66 102 L102 66", "t1", 4) + n(60, 112, 1) + n(108, 56, 2) +
    xs(150, 66, 36, "t1") + n(144, 112, 3) + n(192, 56, 4) + lbl(84, 140, "demi-point") + lbl(168, 140, "croix finie") +
    '<path d="M234 66 L270 102" stroke="' + C.soft + '" stroke-dasharray="3 3"/><path d="M234 102 L270 66" stroke="' + C.t1 + '" stroke-width="3"/>' + lbl(252, 140, "dessus toujours /")); };
  I.x_rangees = function () { var s = ""; for (var i = 0; i < 6; i++) { var x = 42 + i * 40; s += th("M" + x + " 70 L" + (x + 24) + " 46", "t2", 3.6); s += th("M" + x + " 134 L" + (x + 24) + " 110", "t2", 3.6) + th("M" + (x + 24) + " 134 L" + x + " 110", "t2", 3.6); }
    return svg(paper() + aida(20, 30, 280, 120) + s + arr("M40 86 L280 86") + arr("M280 150 L40 150") + lbl(160, 26, "aller : demi-points") + lbl(160, 174, "retour : on croise")); };
  I.x_contour = function () { var s = ""; ["..##..", ".####.", "######", ".####.", "..##.."].forEach(function (r, y) { r.split("").forEach(function (v, x) { if (v === "#") s += xs(90 + x * 24, 30 + y * 24, 20, "t4"); }); });
    return svg(paper() + aida(60, 20, 200, 140) + s + th("M88 76 L112 52 L136 28 L184 28 L208 52 L232 76 L208 100 L184 124 L136 124 L112 100 Z", "ink", 2.5)); };
  I.x_quart = function () { return svg(paper() + aida(40, 30, 240, 120) + xs(80, 60, 48, "t3") +
    th("M152 108 L176 84", "t3", 3.6) + '<path d="M176 60 L176 108 L128 108" fill="none"/>' + circ(176, 84, 3, C.ink) + lbl(176, 140, "¼ de croix : vers le centre") +
    '<path d="M224 60 L224 108 L272 108 Z" fill="' + C.t3l + '"/>' + lbl(248, 52, "sur la grille")); };
  I.x_boucle = function () { return svg(paper() + aida(20, 30, 280, 120) + '<path d="M70 90 Q50 60 90 54 Q130 50 120 86" fill="none" stroke="' + C.t1 + '" stroke-width="3.4"/>' +
    th("M100 110 L136 74", "t1", 3.6) + arr("M150 80 Q160 110 124 108") + lbl(90, 40, "1 brin plié en deux") + lbl(200, 130, "l'aiguille passe dans la boucle")); };
  I.x_taille = function () { return svg(paper() + aida(24, 24, 140, 132) + lbl(94, 92, "70 × 56 croix", "middle", C.ink, 13) +
    lbl(240, 64, "70 ÷ 14 = 5", "middle", C.ink, 14) + lbl(240, 84, "× 2,54 = 12,7 cm", "middle", C.t1, 14) + lbl(240, 118, "+ 5 cm de marge", "middle", C.soft, 12) + lbl(240, 138, "de chaque côté", "middle", C.soft, 12)); };

  /* ================= TRICOT ================= */
  function needles() { return '<rect x="10" y="40" width="150" height="6" rx="3" fill="' + C.t4 + '" transform="rotate(8 10 40)"/><rect x="160" y="40" width="150" height="6" rx="3" fill="' + C.t4 + '" transform="rotate(-8 310 46)"/>'; }
  function stitchesOn(x0, nb, c) { return rep(nb, function (i) { var x = x0 + i * 16; return '<path d="M' + x + ' 42 c-6 8 -4 22 4 26 c8 -4 10 -18 4 -26" fill="none" stroke="' + C[c || "t1"] + '" stroke-width="3.6"/>'; }); }
  I.k_monter = function () { return svg(paper() + '<rect x="40" y="70" width="240" height="7" rx="3.5" fill="' + C.t4 + '"/>' +
    rep(7, function (i) { var x = 60 + i * 22; return '<path d="M' + x + ' 73 c-8 10 -4 30 4 34 c8 -4 10 -24 4 -34" fill="none" stroke="' + C.t1 + '" stroke-width="4"/>'; }) +
    '<path d="M218 80 Q240 140 280 150" fill="none" stroke="' + C.t1 + '" stroke-width="4"/>' + '<path d="M250 120 q16 -10 24 4 q-10 14 -24 -4" fill="#f0d2c1" stroke="#c99b82" stroke-width="2"/>' + lbl(150, 140, "boucle sur le pouce") + n(60, 40, 1) + n(196, 40, 7)); };
  function knitStep(back) { return svg(paper() + '<rect x="20" y="60" width="140" height="7" rx="3.5" fill="' + C.t4 + '"/>' + '<rect x="150" y="' + (back ? 70 : 52) + '" width="150" height="7" rx="3.5" fill="' + C.t4 + '" transform="rotate(' + (back ? -14 : 14) + ' 150 60)"/>' +
    rep(5, function (i) { var x = 40 + i * 22; return '<path d="M' + x + ' 63 c-8 10 -4 30 4 34 c8 -4 10 -24 4 -34" fill="none" stroke="' + C.t1 + '" stroke-width="4"/>'; }) +
    '<path d="M150 63 c-8 10 -4 30 4 34 c8 -4 10 -24 4 -34" fill="none" stroke="' + C.t3 + '" stroke-width="4"/>' +
    '<path d="M' + (back ? "176 40 Q196 30 200 60 Q206 100 260 120" : "176 120 Q196 136 200 100 Q204 60 260 40") + '" fill="none" stroke="' + C.t3 + '" stroke-width="4"/>' +
    lbl(240, back ? 160 : 24, back ? "fil devant" : "fil derrière") + n(156, back ? 120 : 30, 1) + arr(back ? "M196 40 Q186 52 176 60" : "M200 90 Q190 80 172 76")); }
  I.k_endroit = function () { return knitStep(false); };
  I.k_envers = function () { return knitStep(true); };
  I.k_points = function () { var s = "";
    for (var r = 0; r < 6; r++) for (var i = 0; i < 4; i++) s += r % 2 ? purl(30 + i * 18, 44 + r * 18, "t2") : '<path d="M' + (22 + i * 18) + " " + (44 + r * 18) + ' q8 -7 16 0" stroke="' + C.t2 + '" stroke-width="4.5" fill="none"/>';
    for (r = 0; r < 6; r++) for (i = 0; i < 4; i++) s += knitV(136 + i * 18, 44 + r * 18, "t1");
    for (r = 0; r < 6; r++) for (i = 0; i < 4; i++) s += i % 2 ? purl(240 + i * 18, 44 + r * 18, "t3") : knitV(240 + i * 18, 44 + r * 18, "t3");
    return svg(paper() + s + lbl(57, 166, "mousse") + lbl(163, 166, "jersey") + lbl(267, 166, "côtes 1/1")); };
  I.k_augdim = function () { var s = "";
    [40, 58, 76, 94, 112].forEach(function (x) { s += knitV(x, 120, "t1"); });
    [40, 67, 94, 112].forEach(function (x) { s += knitV(x, 80, "t1"); });
    s += line(58, 110, 64, 92, C.t3, 2.4) + line(76, 110, 70, 92, C.t3, 2.4) + '<rect x="55" y="66" width="24" height="28" rx="8" fill="none" stroke="' + C.t3 + '" stroke-width="2" stroke-dasharray="3 3"/>';
    [200, 222, 244, 266].forEach(function (x) { s += knitV(x, 120, "t2"); });
    [190, 210, 232, 254, 276].forEach(function (x) { s += knitV(x, 80, "t2"); });
    s += line(222, 110, 212, 92, C.t3, 2.4) + line(222, 110, 232, 92, C.t3, 2.4);
    return svg(paper() + s + lbl(76, 40, "diminuer", "middle", C.ink, 13) + lbl(233, 40, "augmenter", "middle", C.ink, 13) + lbl(76, 160, "2 mailles ensemble") + lbl(233, 160, "2 fois dans 1 maille") + line(160, 30, 160, 166, "#e0d4c4", 1.4, "3 3")); };
  I.k_rabattre = function () { return svg(paper() + '<rect x="200" y="60" width="110" height="7" rx="3.5" fill="' + C.t4 + '"/>' +
    rep(5, function (i) { var x = 40 + i * 30; return '<path d="M' + x + ' 64 c-6 -14 18 -14 26 0" fill="none" stroke="' + C.t1 + '" stroke-width="4"/>'; }) + rep(6, function (i) { return knitV(52 + i * 30, 92, "t1"); }) +
    '<path d="M214 64 c-6 -14 18 -14 26 0" fill="none" stroke="' + C.t3 + '" stroke-width="4"/>' + arr("M214 40 Q236 10 256 50") + lbl(160, 150, "passer la 1re maille par-dessus la 2e")); };
  I.k_lire = function () { var s = "", m = ["....", ".••.", "•..•", "....", ".•.•"];
    m.forEach(function (r, y) { r.split("").forEach(function (v, x) { s += '<rect x="' + (40 + x * 22) + '" y="' + (30 + y * 22) + '" width="22" height="22" fill="#fffdf8" stroke="#cdbca6"/>' + (v === "•" ? circ(51 + x * 22, 41 + y * 22, 4, C.ink) : ""); }); });
    return svg(paper() + s + arr("M140 140 L140 36") + lbl(150, 90, "de bas en haut", "start") + lbl(180, 50, "□ = endroit", "start") + lbl(180, 70, "• = envers", "start") +
      '<rect x="180" y="110" width="100" height="40" fill="none" stroke="' + C.t1 + '" stroke-width="2" stroke-dasharray="4 3"/>' + lbl(230, 135, "échantillon 10 cm", "middle", C.t1)); };
  I.k_rond = function () { return svg(paper() + '<ellipse cx="160" cy="90" rx="90" ry="44" fill="none" stroke="' + C.t4 + '" stroke-width="6"/>' +
    rep(16, function (i) { var a = i / 16 * Math.PI * 2, x = 160 + 90 * Math.cos(a), y = 90 + 44 * Math.sin(a); return knitV(x, y + 10, i === 0 ? "t3" : "t1", .8); }) +
    '<rect x="245" y="92" width="6" height="16" fill="' + C.t3 + '"/>' + lbl(282, 112, "marqueur", "middle", C.t3) + lbl(160, 172, "aiguille circulaire : on tourne sans fin")); };
  I.k_torsade = function () { var s = "";
    for (var r = 0; r < 7; r++) { var y = 24 + r * 20, cross = r === 3; s += purl(70, y, "t2") + purl(250, y, "t2");
      if (!cross) for (var i = 0; i < 4; i++) s += knitV(106 + i * 36, y + 8, "t1"); }
    s += '<path d="M106 80 C140 104 170 104 208 122" stroke="' + C.t1 + '" stroke-width="15" fill="none"/>' + '<path d="M214 78 C180 100 150 104 112 120" stroke="' + C.t1l + '" stroke-width="15" fill="none"/>';
    return svg(paper() + s + lbl(160, 176, "2 mailles en attente sur une aiguille auxiliaire")); };
  I.k_jacquard = function () { var s = "", m = ["....#....", "...###...", "..#####..", ".#######.", "...###...", "...#.#..."];
    m.forEach(function (r, y) { r.split("").forEach(function (v, x) { s += knitV(70 + x * 20, 34 + y * 20, v === "#" ? "t2" : "t4", .95); }); });
    return svg(paper() + s + under("M60 160 L260 160", "t2") + lbl(160, 176, "le fil inutilisé court à l'envers")); };

  /* ================= CROCHET ================= */
  I.h_chainette = function () { return svg(paper() + rep(8, function (i) { return ch(40 + i * 18, 110, "t1"); }) + hook(190, 108, -15) + lbl(110, 140, "1 maille en l'air = 1 maillon") + n(40, 86, 1) + n(166, 86, 8)); };
  function rowCh() { return rep(10, function (i) { return ch(30 + i * 16, 140, "t1"); }); }
  function post(x, h, c) { return th("M" + x + " 132 L" + x + " " + (132 - h), c, 4) + ch(x, 128 - h, c); }
  I.h_ms = function () { return svg(paper() + rowCh() + rep(6, function (i) { return post(46 + i * 16, 18, "t2"); }) + hook(146, 108, -30) +
    lbl(240, 70, "2 boucles", "middle") + lbl(240, 88, "puis 1 jeté", "middle") + lbl(240, 106, "à travers les 2", "middle")); };
  I.h_bride = function () { return svg(paper() + rowCh() + rep(6, function (i) { return post(46 + i * 16, 46, "t3") + line(40 + i * 16, 104, 52 + i * 16, 98, C.t3l, 3); }) +
    lbl(240, 60, "jeté avant", "middle") + lbl(240, 78, "de piquer", "middle") + lbl(240, 110, "2 × « 2 boucles »", "middle", C.t3)); };
  I.h_coulee = function () { return svg(paper() + '<circle cx="120" cy="90" r="46" fill="none" stroke="' + C.t1 + '" stroke-width="3.4" stroke-dasharray="10 5"/>' + circ(160, 74, 5, C.t2) + arr("M196 40 Q176 50 166 70") + lbl(250, 40, "maille coulée", "middle", C.t2) + lbl(250, 58, "ferme le rond", "middle", C.t2) + lbl(120, 160, "sans ajouter de hauteur")); };
  I.h_magique = function () { return svg(paper() + circ(110, 90, 34, "none", C.t1, 4) + rep(6, function (i) { var a = i / 6 * Math.PI * 2; return th("M" + (110 + 34 * Math.cos(a)) + " " + (90 + 34 * Math.sin(a)) + " L" + (110 + 50 * Math.cos(a)) + " " + (90 + 50 * Math.sin(a)), "t2", 4); }) +
    '<path d="M144 90 Q180 100 200 130" stroke="' + C.t1 + '" stroke-width="4" fill="none"/>' + arr("M210 140 L240 160") + circ(260, 80, 22, "none", C.t2, 6) + circ(260, 80, 3, C.t1) + lbl(260, 124, "on tire :") + lbl(260, 140, "le trou disparaît")); };
  I.h_diagramme = function () { var s = circ(160, 90, 10, "none", C.ink, 1.6);
    for (var i = 0; i < 8; i++) { var a = i / 8 * Math.PI * 2, x1 = 160 + 16 * Math.cos(a), y1 = 90 + 16 * Math.sin(a), x2 = 160 + 40 * Math.cos(a), y2 = 90 + 40 * Math.sin(a); s += line(x1, y1, x2, y2, C.t3, 2.4) + line(x2 - 5 * Math.sin(a), y2 + 5 * Math.cos(a), x2 + 5 * Math.sin(a), y2 - 5 * Math.cos(a), C.t3, 2.4); }
    for (i = 0; i < 16; i++) { var b = i / 16 * Math.PI * 2; s += '<ellipse cx="' + (160 + 58 * Math.cos(b)) + '" cy="' + (90 + 58 * Math.sin(b)) + '" rx="5" ry="3" transform="rotate(' + (b * 57.3 + 90) + ' ' + (160 + 58 * Math.cos(b)) + ' ' + (90 + 58 * Math.sin(b)) + ')" fill="none" stroke="' + C.t1 + '" stroke-width="1.8"/>'; }
    return svg(paper() + s + lbl(40, 40, "o  ml", "start", C.t1) + lbl(40, 60, "T  bride", "start", C.t3) + lbl(250, 160, "du centre vers l'extérieur")); };
  I.h_demibride = function () { return svg(paper() + rowCh() + rep(6, function (i) { return post(46 + i * 16, 30, "t4"); }) + lbl(240, 70, "jeté, piquer,", "middle") + lbl(240, 88, "ramener : 3 boucles", "middle") + lbl(240, 106, "1 jeté à travers les 3", "middle", C.t4)); };
  I.h_granny = function () { var s = '<rect x="80" y="10" width="160" height="160" rx="8" fill="#fffaf2"/>', cols = ["t1", "t4", "t2", "t3"];
    function grp(cx, cy, horiz, c) { var g = ""; for (var j = -1; j <= 1; j++) g += horiz ? line(cx + j * 5, cy - 7, cx + j * 5, cy + 7, C[c], 3.4) : line(cx - 7, cy + j * 5, cx + 7, cy + j * 5, C[c], 3.4); return g; }
    s += grp(160, 75, true, "t1") + grp(160, 105, true, "t1") + grp(145, 90, false, "t1") + grp(175, 90, false, "t1");
    for (var r = 1; r < 4; r++) { var o = 15 + r * 18, c = cols[r];
      for (var k = -r; k <= r; k++) { if (Math.abs(k) === r) continue; var t = k * 18 * (o / (15 + r * 18)); s += grp(160 + t, 90 - o, true, c) + grp(160 + t, 90 + o, true, c) + grp(160 - o, 90 + t, false, c) + grp(160 + o, 90 + t, false, c); }
      [[-1, -1], [1, -1], [1, 1], [-1, 1]].forEach(function (q) { s += grp(160 + q[0] * (o - 6), 90 + q[1] * o, true, c) + grp(160 + q[0] * o, 90 + q[1] * (o - 6), false, c); }); }
    return svg(paper() + s + lbl(278, 82, "3 brides", "middle") + lbl(278, 98, "par groupe", "middle") + lbl(42, 82, "coins :", "middle") + lbl(42, 98, "2 groupes", "middle")); };
  I.h_amigurumi = function () { return svg(paper() + circ(100, 96, 56, "#f0c9b8") + rep(5, function (r) { return '<ellipse cx="100" cy="96" rx="' + (12 + r * 11) + '" ry="' + (6 + r * 5) + '" fill="none" stroke="' + C.t1 + '" stroke-width="2" opacity=".6" transform="rotate(-20 100 96)"/>'; }) + circ(84, 86, 4, C.ink) + circ(116, 86, 4, C.ink) +
    lbl(240, 50, "T1 : 6 ms", "middle") + lbl(240, 70, "T2 : 2 ms × 6 = 12", "middle") + lbl(240, 90, "T3 : (1, 2) × 6 = 18", "middle") + lbl(240, 110, "…", "middle") + lbl(240, 140, "+6 mailles par tour", "middle", C.t1)); };

  /* ================= DENTELLE ================= */
  function bobbin(x, y, c) { return '<g transform="translate(' + x + ' ' + y + ')"><rect x="-4" y="0" width="8" height="40" rx="4" fill="#c79a62"/><rect x="-5" y="6" width="10" height="16" rx="3" fill="' + C[c] + '"/><circle cx="0" cy="44" r="5" fill="#a77d48"/></g>'; }
  I.d_materiel = function () { return svg(paper() + '<ellipse cx="130" cy="100" rx="110" ry="60" fill="#d6e3e6"/><ellipse cx="130" cy="92" rx="104" ry="52" fill="#e6eef0"/>' +
    '<rect x="70" y="50" width="120" height="70" fill="#f1e4c9" transform="rotate(-6 130 85)"/>' + rep(8, function (i) { return circ(86 + (i % 4) * 28, 66 + Math.floor(i / 4) * 30, 3, C.ink); }) +
    rep(4, function (i) { return line(100 + i * 18, 110, 230 + i * 14, 120, "#ffffff", 1.6) + bobbin(232 + i * 14, 120, i % 2 ? "t1" : "t2"); }) + lbl(130, 30, "carreau + piquage + épingles")); };
  I.d_gestes = function () { var s = bobbin(50, 110, "t1") + bobbin(70, 110, "t1") + bobbin(90, 110, "t2") + bobbin(110, 110, "t2") + arr("M70 96 Q80 76 92 96") + lbl(80, 60, "croiser") +
    bobbin(200, 110, "t1") + bobbin(220, 110, "t1") + bobbin(250, 110, "t2") + bobbin(270, 110, "t2") + arr("M220 96 Q210 76 200 96") + arr("M270 96 Q260 76 250 96") + lbl(236, 60, "tordre");
    return svg(paper() + line(160, 30, 160, 160, "#e0d4c4", 1.4, "3 3") + s); };
  I.d_toile = function () { var s = ""; for (var i = 0; i < 6; i++) s += line(70 + i * 36, 20, 70 + i * 36, 160, C.t2, 3); var d = "M40 40"; for (var r = 0; r < 4; r++) d += (r % 2 ? " L40 " : " L280 ") + (40 + r * 30) + " L" + (r % 2 ? 40 : 280) + " " + (70 + r * 30);
    return svg(paper() + s + th(d, "t1", 3.4) + rep(4, function (r) { return circ(r % 2 ? 40 : 280, 55 + r * 30, 4, C.ink); }) + lbl(160, 176, "la paire travailleuse traverse")); };
  I.d_frivolite = function () { return svg(paper() + '<g transform="translate(70 90) rotate(-20)"><ellipse rx="44" ry="15" fill="#d9c4a5"/><ellipse rx="30" ry="7" fill="' + C.t3 + '"/></g>' +
    circ(210, 86, 40, "none", C.t1, 2) + rep(14, function (i) { var a = i / 14 * Math.PI * 2; return '<ellipse cx="' + (210 + 40 * Math.cos(a)) + '" cy="' + (86 + 40 * Math.sin(a)) + '" rx="5" ry="3" transform="rotate(' + (a * 57.3) + ' ' + (210 + 40 * Math.cos(a)) + ' ' + (86 + 40 * Math.sin(a)) + ')" fill="' + C.t1 + '"/>'; }) +
    '<path d="M210 126 Q220 150 250 160" stroke="' + C.t1 + '" stroke-width="2" fill="none"/>' + lbl(70, 140, "navette") + lbl(210, 30, "anneau de nœuds doubles")); };
  I.d_grille = function () { var s = ""; for (var i = 0; i < 5; i++) for (var j = 0; j < 3; j++) { var x = 70 + i * 44, y = 26 + j * 40; s += '<path d="M' + (x - 14) + ' ' + y + ' Q' + x + ' ' + (y + 18) + ' ' + (x + 14) + ' ' + (y + 36) + 'M' + (x + 14) + ' ' + y + ' Q' + x + ' ' + (y + 18) + ' ' + (x - 14) + ' ' + (y + 36) + '" stroke="' + C.t2 + '" stroke-width="2.4" fill="none"/>' + circ(x, y + 18, 3, C.ink); }
    return svg(paper() + s + lbl(160, 172, "un filet ajouré")); };

  /* ================= PATCHWORK ================= */
  I.p_couper = function () { return svg(paper() + '<rect x="14" y="20" width="292" height="150" rx="8" fill="#5f8a6a"/>' + rep(17, function (i) { return line(30 + i * 16, 24, 30 + i * 16, 166, "#79a383", 1); }) +
    '<rect x="40" y="40" width="200" height="110" fill="' + P1 + '"/><rect x="140" y="30" width="40" height="130" rx="3" fill="#ffffffaa" stroke="#9fb3c0"/>' + rep(8, function (i) { return line(140, 40 + i * 15, 152, 40 + i * 15, C.t3, 1.4); }) +
    circ(198, 60, 14, "#e3e7ea", C.ndl, 2) + '<rect x="194" y="70" width="8" height="40" rx="4" fill="' + C.t4 + '"/>' + arr("M216 70 L216 140")); };
  I.p_assembler = function () { return svg(paper() + '<rect x="60" y="40" width="80" height="80" fill="' + P3 + '"/><rect x="140" y="40" width="80" height="80" fill="' + P1 + '"/>' + th("M140 40 L140 120", "ink", 2) +
    line(132, 140, 148, 140, C.ink, 1.4) + lbl(140, 156, "0,75 cm") + arr("M230 80 L270 80") + lbl(270, 70, "marge vers", "middle") + lbl(270, 104, "le foncé", "middle")); };
  I.p_neuf = function () { var s = ""; for (var i = 0; i < 9; i++) s += sq(100 + (i % 3) * 40, 30 + Math.floor(i / 3) * 40, 40, i % 2 ? P5 : P1);
    return svg(paper() + s + arr("M240 50 L210 50") + arr("M240 90 L210 90") + arr("M240 130 L210 130") + lbl(276, 94, "3 rangées", "middle")); };
  I.p_hst = function () { return svg(paper() + '<rect x="30" y="40" width="90" height="90" fill="' + P2 + '"/><path d="M30 40 L120 130" stroke="' + C.ink + '" stroke-dasharray="4 3"/>' + th("M38 40 L120 122", "t1", 2) + th("M30 48 L112 130", "t1", 2) +
    arr("M136 86 L166 86") + poly("180 40 L250 40 L180 110", P1, "#fff") + poly("250 40 L250 110 L180 110", P2, "#fff") + poly("204 70 L274 70 L274 140", P2, "#fff") + poly("204 70 L204 140 L274 140", P1, "#fff") + lbl(225, 166, "2 carrés bicolores")); };
  I.p_matelasser = function () { return svg(paper() + '<g transform="skewX(-25) translate(70 0)"><rect x="60" y="110" width="160" height="40" fill="#cfc5b9"/><rect x="60" y="80" width="160" height="30" fill="#fbfaf7" stroke="#e5ded4"/><rect x="60" y="40" width="160" height="40" fill="' + P1 + '"/>' +
    rep(4, function (i) { return sq(60 + i * 40, 40, 40, i % 2 ? P3 : P1); }) + '</g>' + lbl(40, 62, "dessus", "start") + lbl(40, 100, "molleton", "start") + lbl(40, 138, "dos", "start")); };
  I.p_appli = function () { return svg(paper() + '<rect x="40" y="20" width="140" height="140" fill="' + P5 + '"/>' + '<path d="M110 130 C60 100 60 60 86 56 C100 54 108 66 110 74 C112 66 120 54 134 56 C160 60 160 100 110 130Z" fill="' + C.t1 + '"/>' +
    rep(18, function (i) { var a = i / 18; return ""; }) + '<path d="M110 130 C60 100 60 60 86 56 C100 54 108 66 110 74 C112 66 120 54 134 56 C160 60 160 100 110 130Z" fill="none" stroke="' + C.t1l + '" stroke-width="2" stroke-dasharray="2 4"/>' +
    lbl(250, 80, "motif posé", "middle") + lbl(250, 98, "bords rentrés", "middle") + lbl(250, 116, "point invisible", "middle")); };
  I.p_logcabin = function () { var s = '<rect x="150" y="80" width="20" height="20" fill="' + C.t1 + '"/>', cols = [P5, P5, P2, P2, P5, P5, P2, P2], x = 150, y = 80, w = 20, h = 20;
    for (var i = 0; i < 8; i++) { var k = i % 4; if (k === 0) { s += '<rect x="' + (x + w) + '" y="' + y + '" width="12" height="' + h + '" fill="' + cols[i] + '" stroke="#fff"/>'; w += 12; } if (k === 1) { s += '<rect x="' + x + '" y="' + (y + h) + '" width="' + w + '" height="12" fill="' + cols[i] + '" stroke="#fff"/>'; h += 12; } if (k === 2) { x -= 12; s += '<rect x="' + x + '" y="' + y + '" width="12" height="' + h + '" fill="' + cols[i] + '" stroke="#fff"/>'; w += 12; } if (k === 3) { y -= 12; s += '<rect x="' + x + '" y="' + y + '" width="' + w + '" height="12" fill="' + cols[i] + '" stroke="#fff"/>'; h += 12; } }
    return svg(paper() + '<g transform="translate(-260 -150) scale(2.6)">' + s + '</g>' + lbl(256, 90, "bandes en", "start") + lbl(256, 106, "spirale", "start")); };

  /* ================= MACRAMÉ ================= */
  function dowel() { return '<rect x="20" y="22" width="280" height="12" rx="6" fill="#b98a55"/>'; }
  I.m_alouette = function () { return svg(paper() + dowel() + cord("M120 60 L120 170") + cord("M150 60 L150 170") + '<path d="M118 34 C110 10 160 10 152 34" fill="none" stroke="' + C.t4 + '" stroke-width="7"/>' + '<path d="M114 40 Q135 64 156 40" fill="none" stroke="' + C.t4 + '" stroke-width="9"/>' +
    cord("M210 60 L210 170", "t2") + cord("M240 60 L240 170", "t2") + '<path d="M204 40 Q225 64 246 40" fill="none" stroke="' + C.t2 + '" stroke-width="9"/>' + lbl(60, 90, "1 corde", "middle") + lbl(60, 106, "= 2 brins", "middle")); };
  I.m_plat = function () { var s = cord("M150 20 L150 170", "t4", 6) + cord("M170 20 L170 170", "t4", 6);
    for (var i = 0; i < 4; i++) { var y = 40 + i * 32;
      s += '<path d="M128 ' + y + ' C118 ' + y + ' 118 ' + (y + 20) + ' 130 ' + (y + 20) + '" fill="none" stroke="' + C.t1 + '" stroke-width="8" stroke-linecap="round"/>' +
        '<path d="M192 ' + y + ' C202 ' + y + ' 202 ' + (y + 20) + ' 190 ' + (y + 20) + '" fill="none" stroke="' + C.t1 + '" stroke-width="8" stroke-linecap="round"/>' +
        '<rect x="128" y="' + (y - 5) + '" width="64" height="11" rx="5.5" fill="' + C.t1 + '"/><rect x="128" y="' + (y + 15) + '" width="64" height="11" rx="5.5" fill="' + C.t1l + '"/>'; }
    return svg(paper() + cord("M128 10 L128 36", "t1") + cord("M192 10 L192 36", "t1") + s + lbl(62, 84, "gauche dessus,", "middle") + lbl(62, 100, "droite dessous", "middle") + lbl(258, 84, "2 porteurs", "middle", C.t4) + lbl(258, 100, "au centre", "middle", C.t4)); };
  I.m_spirale = function () { var s = cord("M150 20 L150 170", "t4", 6) + cord("M170 20 L170 170", "t4", 6);
    for (var i = 0; i < 9; i++) { var y = 28 + i * 15, dx = Math.sin(i * 0.7) * 20; s += '<ellipse cx="' + (160 + dx) + '" cy="' + y + '" rx="26" ry="7" fill="' + (i % 2 ? C.t2 : C.t2l) + '" transform="rotate(' + (-15 + Math.cos(i * .7) * 10) + ' ' + (160 + dx) + ' ' + y + ')"/>'; }
    return svg(paper() + s + lbl(250, 90, "toujours le", "middle") + lbl(250, 106, "même côté", "middle")); };
  I.m_cles = function () { var s = cord("M40 70 L280 120", "t4", 6); for (var i = 0; i < 6; i++) { var x = 70 + i * 36, y = 75 + i * 8.3; s += cord("M" + x + " 20 L" + x + " " + (y - 6), "t1", 6) + '<ellipse cx="' + x + '" cy="' + y + '" rx="10" ry="8" fill="' + C.t1 + '"/><ellipse cx="' + (x + 6) + '" cy="' + (y + 3) + '" rx="8" ry="7" fill="' + C.t1l + '"/>' + cord("M" + x + " " + (y + 8) + " L" + x + " 170", "t1", 6); }
    return svg(paper() + s); };
  I.m_rassemblement = function () { return svg(paper() + rep(6, function (i) { return cord("M" + (130 + i * 12) + " 10 Q" + (152 + i * 3) + " 70 " + (152 + i * 3) + " 80 L" + (148 + i * 5) + " 170", "t4", 5); }) +
    rep(5, function (i) { return '<rect x="140" y="' + (78 + i * 9) + '" width="40" height="8" rx="4" fill="' + C.t1 + '"/>'; }) + lbl(250, 102, "brin enroulé", "middle", C.t1)); };
  I.m_alterne = function () { var s = ""; for (var r = 0; r < 3; r++) for (var i = 0; i < (r % 2 ? 3 : 4); i++) { var x = 60 + i * 64 + (r % 2 ? 32 : 0), y = 50 + r * 44; s += '<ellipse cx="' + x + '" cy="' + y + '" rx="18" ry="10" fill="' + C.t4 + '"/><ellipse cx="' + x + '" cy="' + (y + 6) + '" rx="12" ry="6" fill="' + C.t4l + '"/>'; }
    for (i = 0; i < 8; i++) s += '<path d="M' + (44 + i * 32) + ' 20 L' + (44 + i * 32) + ' 170" stroke="' + C.t4 + '" stroke-width="3" opacity=".35"/>';
    return svg(paper() + s + lbl(160, 176, "on décale de 2 brins à chaque rang")); };

  /* ================= TISSAGE ================= */
  function loom(nb) { var s = '<rect x="40" y="14" width="240" height="152" rx="6" fill="#d8c0a0"/><rect x="52" y="26" width="216" height="128" fill="#fbf6ee"/>'; for (var i = 0; i < nb; i++) s += line(62 + i * (196 / (nb - 1)), 20, 62 + i * (196 / (nb - 1)), 160, "#9a8b7d", 2); return s; }
  function weft(rows, nb, c, off) { var s = "", step = 196 / (nb - 1); for (var r = 0; r < rows; r++) { var y = 150 - r * 9; for (var i = 0; i < nb; i++) if ((i + r + (off || 0)) % 2 === 0) s += '<rect x="' + (62 + i * step - step / 2) + '" y="' + (y - 4) + '" width="' + step + '" height="8" rx="3" fill="' + C[c] + '"/>'; } return s; }
  I.t_chaine = function () { return svg(paper() + '<rect x="70" y="14" width="180" height="140" fill="#cbb08c"/>' + rep(11, function (i) { return '<path d="M' + (82 + i * 15.6) + ' 14 l-4 -6 h8z" fill="' + C.paper + '"/>' + line(82 + i * 15.6, 14, 82 + i * 15.6, 154, C.t3, 2.4); }) + lbl(160, 176, "carton entaillé tous les 1 cm")); };
  I.t_toile = function () { return svg(paper() + loom(11) + weft(8, 11, "t1") + '<path d="M60 70 Q160 50 260 70" fill="none" stroke="' + C.t1 + '" stroke-width="3" stroke-dasharray="6 4"/>' + lbl(160, 46, "dessus, dessous… en arc")); };
  I.t_tasser = function () { return svg(paper() + loom(11) + weft(6, 11, "t2") + '<g transform="translate(160 70)"><rect x="-80" y="-6" width="160" height="12" rx="4" fill="#b98a55"/>' + rep(10, function (i) { return '<rect x="' + (-76 + i * 16) + '" y="6" width="4" height="22" rx="2" fill="#b98a55"/>'; }) + '</g>' + arr("M290 60 L290 110")); };
  I.t_rya = function () { return svg(paper() + loom(11) + weft(3, 11, "t2") + rep(4, function (i) { var x = 82 + i * 39; return '<path d="M' + (x - 6) + ' 112 v50 M' + x + ' 112 v54 M' + (x + 6) + ' 112 v50 M' + (x + 12) + ' 112 v48" stroke="' + C.t1 + '" stroke-width="3"/>' + '<rect x="' + (x - 10) + '" y="106" width="26" height="10" rx="4" fill="' + C.t1 + '"/>'; }) + lbl(160, 40, "nœuds rya : des franges")); };
  I.t_schema = function () { var s = ""; for (var r = 0; r < 8; r++) for (var c = 0; c < 8; c++) s += '<rect x="' + (30 + c * 16) + '" y="' + (26 + r * 16) + '" width="16" height="16" fill="' + ((c + r) % 4 < 2 ? C.ink : "#fffdf8") + '" stroke="#cdbca6"/>';
    var t = ""; for (r = 0; r < 8; r++) for (c = 0; c < 8; c++) t += '<rect x="' + (180 + c * 15) + '" y="' + (26 + r * 16) + '" width="15" height="16" fill="' + ((c + r) % 4 < 2 ? C.t3 : C.t3l) + '"/>';
    return svg(paper() + s + t + lbl(94, 168, "schéma : noir = levé") + lbl(240, 168, "le sergé tissé")); };
  I.t_soumak = function () { var s = loom(11), step = 19.6; for (var i = 0; i < 10; i++) { var x = 62 + i * step; s += '<path d="M' + (x - 6) + ' 98 Q' + (x + step / 2) + ' 80 ' + (x + step + 4) + ' 92 Q' + (x + step) + ' 104 ' + (x + 4) + ' 104" fill="none" stroke="' + C.t4 + '" stroke-width="5" stroke-linecap="round"/>'; } return svg(paper() + s + weft(5, 11, "t3") + lbl(160, 46, "Soumak : le fil s'enroule, effet tressé")); };
  I.t_arret = function () { return svg(paper() + loom(11) + weft(9, 11, "t1") + rep(5, function (i) { var x = 62 + i * 39.2; return '<path d="M' + x + ' 64 q10 -20 19.6 0" fill="none" stroke="' + C.ink + '" stroke-width="3"/>' + circ(x + 9.8, 56, 4, C.ink); }) + lbl(160, 34, "nouer les fils par deux")); };

  /* ================= ORIGAMI ================= */
  function sheet(x, y, s, a, col) { return '<rect x="' + x + '" y="' + y + '" width="' + s + '" height="' + s + '" fill="' + (col || "#f2b8a2") + '" transform="rotate(' + (a || 0) + ' ' + (x + s / 2) + ' ' + (y + s / 2) + ')"/>'; }
  I.o_plis = function () { return svg(paper() + sheet(30, 40, 100, 0) + line(30, 90, 130, 90, C.ink, 2, "8 5") + lbl(80, 160, "vallée - - -") +
    sheet(190, 40, 100, 0, "#a9c1a3") + line(190, 90, 290, 90, C.ink, 2, "10 4 2 4") + lbl(240, 160, "montagne -·-") + arr("M80 130 Q60 110 80 96") + arr("M240 132 Q270 116 246 100", true)); };
  I.o_prelim = function () { return svg(paper() + sheet(20, 40, 90, 0) + line(20, 40, 110, 130, C.ink, 1.4, "6 4") + line(110, 40, 20, 130, C.ink, 1.4, "6 4") + line(65, 40, 65, 130, C.ink, 1.4, "10 3 2 3") + line(20, 85, 110, 85, C.ink, 1.4, "10 3 2 3") +
    arr("M122 85 L156 85") + poly("200 40 L240 80 L200 120 L160 80", "#f2b8a2", "#d8907a") + line(200, 40, 200, 120, "#d8907a", 1.4) + poly("230 50 L276 50 L276 96 L230 96", "#f2b8a2", "#d8907a") + lbl(160, 160, "les plis s'effondrent en petit carré")); };
  I.o_oiseau = function () { return svg(paper() + poly("80 20 L130 90 L80 160 L30 90", "#f2b8a2", "#d8907a") + line(80, 20, 80, 160, "#d8907a", 1) + line(30, 90, 130, 90, C.ink, 1.4, "6 4") + arr("M60 140 Q80 110 100 140") +
    poly("230 20 L250 90 L230 160 L210 90", "#f2b8a2", "#d8907a") + line(230, 20, 230, 160, "#d8907a", 1) + arr("M150 90 L190 90") + lbl(230, 176, "losange étroit")); };
  I.o_renverse = function () { return svg(paper() + poly("40 140 L120 140 L120 40", "#a9c1a3", "#7f9a79") + line(120, 40, 92, 94, C.ink, 1.6, "6 4") + arr("M110 50 Q86 70 98 84") +
    poly("190 140 L270 140 L270 96 L242 70", "#a9c1a3", "#7f9a79") + poly("242 70 L270 96 L232 60", "#c8d8c4", "#7f9a79") + lbl(160, 168, "la pointe rentre entre les couches")); };
  I.o_ballon = function () { return svg(paper() + sheet(20, 40, 90, 0) + line(20, 40, 110, 130, C.ink, 1.4, "10 3 2 3") + line(110, 40, 20, 130, C.ink, 1.4, "10 3 2 3") + line(65, 40, 65, 130, C.ink, 1.4, "6 4") + line(20, 85, 110, 85, C.ink, 1.4, "6 4") +
    arr("M122 85 L156 85") + poly("170 120 L230 60 L290 120", "#f2b8a2", "#d8907a") + line(230, 60, 230, 120, "#d8907a", 1.4) + lbl(160, 160, "triangle en couches : base du ballon")); };
  I.o_grue = function () { return svg(paper() + '<path d="M60 120 L150 104 L240 120 L160 128 Z" fill="#e7967d"/><path d="M150 104 L190 40 L196 46 L162 112Z" fill="#d97d63"/><path d="M190 40 L206 46 L196 50Z" fill="#d97d63"/><path d="M150 104 L104 50 L98 56 L138 112Z" fill="#d97d63"/>' +
    '<path d="M60 120 L150 104 L140 60 Z" fill="#f2b8a2" opacity=".9"/><path d="M240 120 L150 104 L170 70 Z" fill="#f2b8a2" opacity=".85"/>' + lbl(160, 160, "base de l'oiseau → affiner → ouvrir les ailes")); };

  /* ================= PERLES ================= */
  I.e_materiel = function () { return svg(paper() + '<rect x="20" y="30" width="180" height="120" rx="10" fill="#4a5a6a"/>' + rep(22, function (i) { return bead(40 + (i * 37) % 150, 50 + Math.floor(i * 37 / 150) * 18, ["t1", "t3", "t4", "t2"][i % 4], 5); }) +
    needle(220, 50, 90, 100) + '<path d="M226 60 Q270 90 240 140 Q220 170 280 160" fill="none" stroke="#e8e2d6" stroke-width="2"/>' + lbl(110, 170, "tapis en feutrine") + lbl(270, 40, "aiguille fine", "middle")); };
  I.e_peyote = function () { var s = ""; for (var r = 0; r < 6; r++) for (var i = 0; i < 6; i++) s += '<rect x="' + (70 + i * 30) + '" y="' + (40 + r * 16 + (i % 2) * 8) + '" width="26" height="14" rx="6" fill="' + C[(r + i) % 5 === 0 ? "t1" : "t3"] + '"/><rect x="' + (74 + i * 30) + '" y="' + (42 + r * 16 + (i % 2) * 8) + '" width="12" height="4" rx="2" fill="#fff" opacity=".5"/>';
    return svg(paper() + s + lbl(160, 172, "perles en quinconce, comme des briques")); };
  I.e_brique = function () { var s = ""; for (var r = 0; r < 5; r++) for (var i = 0; i < 5 - r; i++) s += '<rect x="' + (40 + r * 15 + i * 30) + '" y="' + (130 - r * 22) + '" width="14" height="20" rx="6" fill="' + C[r % 2 ? "t4" : "t2"] + '"/><rect x="' + (83 + r * 15 + i * 30) + '" y="' + (133 - r * 22) + '" width="4" height="10" rx="2" fill="#fff" opacity=".5"/>';
    return svg(paper() + s + lbl(250, 80, "un triangle :", "middle") + lbl(250, 96, "parfait pour", "middle") + lbl(250, 112, "des boucles d'oreilles", "middle")); };
  I.e_metier = function () { var s = '<rect x="30" y="40" width="20" height="100" rx="4" fill="#b98a55"/><rect x="270" y="40" width="20" height="100" rx="4" fill="#b98a55"/>';
    for (var i = 0; i < 7; i++) s += line(50, 56 + i * 12, 270, 56 + i * 12, "#c9c2b6", 1);
    for (var c = 0; c < 8; c++) for (var r = 0; r < 6; r++) s += '<rect x="' + (110 + c * 13) + '" y="' + (58 + r * 12) + '" width="12" height="10" rx="4" fill="' + C[(c + r) % 3 === 0 ? "t1" : (c + r) % 3 === 1 ? "t4" : "t3"] + '"/>';
    return svg(paper() + s + lbl(160, 160, "les perles se glissent entre les fils de chaîne")); };
  I.e_fermoir = function () { return svg(paper() + '<path d="M30 90 H220" stroke="#c9c2b6" stroke-width="2"/>' + rep(8, function (i) { return bead(40 + i * 18, 90, ["t1", "t4", "t3", "t2"][i % 4], 7); }) +
    '<rect x="190" y="84" width="12" height="12" rx="3" fill="#c9ced3"/>' + circ(240, 90, 14, "none", "#c9a447", 4) + '<path d="M226 90 h-10" stroke="#c9a447" stroke-width="3"/>' + lbl(196, 120, "perle à écraser") + lbl(250, 60, "fermoir")); };
  I.e_chevron = function () { var s = ""; for (var r = 0; r < 6; r++) for (var i = 0; i < 3; i++) { var x = 96 + i * 50, y = 34 + r * 20;
      s += '<rect x="' + (x - 14) + '" y="' + y + '" width="11" height="20" rx="5" fill="' + C[i % 2 ? "t1" : "t3"] + '" transform="rotate(-28 ' + (x - 8) + ' ' + (y + 10) + ')"/>' + '<rect x="' + (x + 3) + '" y="' + y + '" width="11" height="20" rx="5" fill="' + C[i % 2 ? "t1" : "t3"] + '" transform="rotate(28 ' + (x + 8) + ' ' + (y + 10) + ')"/>'; }
    return svg(paper() + s + lbl(160, 172, "2 perles en V, rang après rang")); };

  /* Icônes des arts (24×24). */
  var ICO = {
    couture: '<path d="M5 19 19 5"/><path d="M15 5h4v4"/><path d="M4 12c3-1 5 1 8 0"/>',
    broderie: '<circle cx="12" cy="12" r="8"/><path d="M12 8v8M8 12h8"/>',
    croix: '<path d="M5 5l5 5M10 5l-5 5M14 14l5 5M19 14l-5 5M14 5l5 5M19 5l-5 5"/>',
    tricot: '<path d="M4 20 14 6M20 20 10 6"/><path d="M8 12c2 3 6 3 8 0"/>',
    crochet: '<path d="M6 20 16 6"/><path d="M16 6c1-2 4-1 3 1l-2 1"/><circle cx="8" cy="9" r="3"/>',
    dentelle: '<circle cx="12" cy="12" r="3"/><circle cx="12" cy="12" r="8" stroke-dasharray="2 2.5"/>',
    patchwork: '<rect x="4" y="4" width="16" height="16"/><path d="M4 12h16M12 4v16M4 4l8 8"/>',
    macrame: '<path d="M4 4h16M8 4v4c0 3 8 3 8 6v6M16 4v4c0 3-8 3-8 6v6"/>',
    tissage: '<path d="M6 4v16M12 4v16M18 4v16"/><path d="M3 8h6M9 12h6M15 16h6"/>',
    origami: '<path d="M3 15 12 4l9 11-9 5z"/><path d="M12 4v16"/>',
    perles: '<circle cx="7" cy="8" r="3"/><circle cx="13" cy="12" r="3"/><circle cx="18" cy="17" r="2.5"/>'
  };
  function icon(id) { return '<svg viewBox="0 0 24 24" aria-hidden="true">' + (ICO[id] || "") + '</svg>'; }
  return { get: function (k) { return I[k] ? I[k]() : ""; }, keys: function () { return Object.keys(I); }, icon: icon };
})();
