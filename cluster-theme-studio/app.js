// Core: state, helpers, header/footer/demo menu, cluster drawing, editor and icon picker. Pages 1,2,5-8 are in pages.js.
"use strict";
const SVGNS = "http://www.w3.org/2000/svg";
const PAGES = {};
const $app = document.getElementById("app");

// ---- tiny DOM helpers (no innerHTML: the CSP forbids inline styles and it keeps text safe) ----
function add(e, kids) { for (const k of kids.flat(Infinity)) if (k != null && k !== false) e.append(k.nodeType ? k : document.createTextNode(k)); return e; }
function mk(ns) {
  return (tag, a, ...kids) => {
    const e = ns ? document.createElementNS(SVGNS, tag) : document.createElement(tag);
    for (const [k, v] of Object.entries(a || {})) {
      if (k.startsWith("aria-") && v != null) { e.setAttribute(k, String(v)); continue; }
      if (v == null || v === false) continue;
      if (k === "class") e.setAttribute("class", v);
      else if (k === "css") Object.assign(e.style, v);
      else if (k.startsWith("on")) e.addEventListener(k.slice(2), v);
      else if (k === "text") e.textContent = v;
      else e.setAttribute(k, v === true ? "" : v);
    }
    return add(e, kids);
  };
}
const h = mk(false), hs = mk(true);
function setKids(n, ...kids) { while (n.firstChild) n.removeChild(n.firstChild); return add(n, kids); } // replaceChildren needs Chrome 86; the car has 74
const _ = (en, fr) => (S.lang === "fr" ? fr : en);
const L = (pair) => pair[S.lang === "fr" ? 1 : 0];
const clone = (o) => JSON.parse(JSON.stringify(o));

// ---- state (a small part is kept in localStorage; transient flows restart on reload) ----
const KEY = "cts-mockup-v1";
const defPos = () => Object.fromEntries(LIGHTS.map(l => [l.id, l.p.slice()]));
const PERSIST = ["lang", "pos", "icons", "adv", "snap8", "night", "path", "conn", "kit", "demo", "sub", "review", "car"];
let S = {
  lang: "en", pos: defPos(), icons: {}, adv: false, snap8: false, night: false, path: null, conn: null, kit: null,
  demo: { fw: "ok", gear: "P", net: "ok", lowmem: false }, sub: "good", review: 1, checked: false,
  tun: { step: "idle" }, pv: { st: "idle", prog: 0 }, inst: { st: "idle", tab: "tunnel" }, sel: null, msg: null,
  pick: { light: "cruise", lib: "all", fn: "own", sel: null, pending: {} },
};
try { Object.assign(S, JSON.parse(localStorage.getItem(KEY) || "{}")); } catch (e) { /* private mode: keep defaults */ }
function save() { try { localStorage.setItem(KEY, JSON.stringify(Object.fromEntries(PERSIST.map(k => [k, S[k]])))); } catch (e) { /* ignore */ } }
const hist = { u: [], r: [], last: 0 };
const snapNow = () => clone({ pos: S.pos, icons: S.icons });
function pushHist(before) { hist.u.push(before); hist.r = []; if (hist.u.length > 100) hist.u.shift(); }
function restore(s) { S.pos = clone(s.pos); S.icons = clone(s.icons); save(); }
function undo() { if (!hist.u.length) return; hist.r.push(snapNow()); restore(hist.u.pop()); S.msg = null; refresh(); }
function redo() { if (!hist.r.length) return; hist.u.push(snapNow()); restore(hist.r.pop()); S.msg = null; refresh(); }

// focus survives a rebuild: remember the focused element (tag + id/name) and refocus its twin
const fkey = (a) => a && a !== document.body ? a.tagName + "|" + (a.id || (a.dataset && a.dataset.id) || a.getAttribute("aria-label") || a.textContent.trim().slice(0, 50)) : null;
const refocus = (root, k) => { if (!k) return; const t = [...root.querySelectorAll("a,button,input,select,textarea,[tabindex]")].find(e => fkey(e) === k); if (t) t.focus({ preventScroll: true }); };
let timers = [];
const later = (fn, ms) => { const t = setTimeout(fn, ms); timers.push(t); return t; };
const clearTimers = () => { timers.forEach(clearTimeout); timers = []; };

// ---- rules shown in plain words ----
function problems(pos = S.pos) {
  const out = [];
  for (const l of LIGHTS) {
    const [x, y] = pos[l.id];
    if (x < 0 || y < 0 || x + W > 1920 || y + W > 720) out.push({ k: "bounds", a: l.id });
    else if (x < CENTRE[2] && x + W > CENTRE[0] && y < CENTRE[3] && y + W > CENTRE[1]) out.push({ k: "centre", a: l.id });
  }
  for (let i = 0; i < LIGHTS.length; i++) for (let j = i + 1; j < LIGHTS.length; j++) {
    const a = LIGHTS[i], b = LIGHTS[j];
    if (a.pair === b.id) continue; // factory shares one place: allowed
    const [x1, y1] = pos[a.id], [x2, y2] = pos[b.id];
    if (x1 < x2 + W + GAP && x2 < x1 + W + GAP && y1 < y2 + W + GAP && y2 < y1 + W + GAP) out.push({ k: "close", a: a.id, b: b.id });
  }
  return out;
}
const nm = (id) => L(LIGHT[id].n);
function say(p) {
  if (p.k === "bounds") return _(`${nm(p.a)} would go off the screen. Keep it inside the cluster.`, `${nm(p.a)} sortirait de l'écran. Gardez-le dans le combiné.`);
  if (p.k === "centre") return _(`${nm(p.a)} would cover the speed and gear area. Keep that area clear.`, `${nm(p.a)} cacherait la vitesse et le rapport. Gardez cette zone libre.`);
  return _(`${nm(p.a)} is too close to ${nm(p.b)}. Leave at least ${GAP} px between warning lights.`, `${nm(p.a)} est trop près de ${nm(p.b)}. Laissez au moins ${GAP} px entre deux voyants.`);
}

// ---- pictograms ----
function glyph(parent, lib, fn, state, col, style) {
  // lib: library id or null for the neutral "original"; returns false when this picture does not exist
  if (lib && !ICON[lib + ":" + fn].have.includes(state)) return false;
  if (lib === "mdi") { parent.append(hs("path", { d: MDI[fn], fill: col })); return true; }
  const g = G[fn][state] || G[fn].normal;
  const st = style || (lib ? LIBS[lib].style : "orig");
  const sw = { orig: 1.8, plain: 2, bold: 3, thin: 1.1 }[st];
  const p = { fill: st === "plain" ? col : "none", "fill-opacity": st === "plain" ? 0.18 : null, stroke: col, "stroke-width": sw, "stroke-linecap": "round", "stroke-linejoin": "round" };
  if (g.d) parent.append(hs("path", Object.assign({ d: g.d }, p)));
  if (g.s) parent.append(hs("path", { d: "M4 4 L20 20", stroke: col, "stroke-width": sw + 0.4, "stroke-linecap": "round" }));
  if (g.t) parent.append(hs("text", { x: 12, y: g.big ? 14.3 : 14.6, "text-anchor": "middle", "font-size": g.big ? (g.t.length > 3 ? 6.2 : 8) : (g.t.length > 1 ? 5 : 9), "font-weight": 700, fill: col, "font-family": "sans-serif" }, g.t));
  return true;
}
const iconOf = (id) => S.icons[id] || null;
function miniSvg(lib, fn, state, col, px) {
  const s = hs("svg", { viewBox: "0 0 24 24", width: px, height: px, "aria-hidden": "true" });
  if (!glyph(s, lib, fn, state, col)) s.append(hs("rect", { x: 2, y: 2, width: 20, height: 20, rx: 3, fill: "none", stroke: "#8a96a8", "stroke-dasharray": "2 2", "stroke-width": 1 }), hs("path", { d: "M4 18 L18 4 M4 12 L12 4 M10 20 L20 10", stroke: "#8a96a8", "stroke-width": 0.6 }));
  return s;
}
function marker(px) { // neutral stand-in for the real original, which stays on the car
  return hs("svg", { viewBox: "0 0 24 24", width: px, height: px, "aria-hidden": "true" },
    hs("rect", { x: 3, y: 3, width: 18, height: 18, rx: 4, fill: "none", stroke: "#8a96a8", "stroke-dasharray": "2.5 2", "stroke-width": 1.2 }),
    hs("circle", { cx: 12, cy: 12, r: 3, fill: "#8a96a8" }));
}

// ---- generic cluster (1920x720), our own simple shapes ----
function clusterSvg(o) {
  const night = o.night, bg = night ? "#0a0e13" : "#1a2230", ring = night ? "#223044" : "#33465e", ink = "#e9eff8";
  const svg = hs("svg", { viewBox: "0 0 1920 720", class: "cluster", role: "img", "aria-label": _("Generic instrument cluster, 1920 by 720", "Combiné générique, 1920 par 720") },
    hs("rect", { x: 0, y: 0, width: 1920, height: 720, rx: 40, fill: bg }),
    hs("circle", { cx: 340, cy: 420, r: 190, fill: "none", stroke: ring, "stroke-width": 22 }),
    hs("path", { d: "M206 554 A190 190 0 0 1 340 230", fill: "none", stroke: "#3aa6ff", "stroke-width": 22, "stroke-linecap": "round", opacity: 0.7 }),
    hs("circle", { cx: 1580, cy: 420, r: 190, fill: "none", stroke: ring, "stroke-width": 22 }),
    hs("path", { d: "M1580 230 A190 190 0 0 1 1714 554", fill: "none", stroke: "#38d27a", "stroke-width": 22, "stroke-linecap": "round", opacity: 0.7 }),
    hs("text", { x: 960, y: 400, "text-anchor": "middle", "font-size": 210, "font-weight": 700, fill: ink, "font-family": "sans-serif" }, "0"),
    hs("text", { x: 960, y: 450, "text-anchor": "middle", "font-size": 40, fill: "#8fa0b8", "font-family": "sans-serif" }, "km/h"),
    hs("rect", { x: 920, y: 490, width: 80, height: 56, rx: 14, fill: "none", stroke: ink, "stroke-width": 4 }),
    hs("text", { x: 960, y: 532, "text-anchor": "middle", "font-size": 40, "font-weight": 700, fill: ink, "font-family": "sans-serif" }, "P"),
    hs("text", { x: 960, y: 92, "text-anchor": "middle", "font-size": 44, fill: "#8fa0b8", "font-family": "sans-serif" }, "12:30"),
    hs("text", { x: 340, y: 440, "text-anchor": "middle", "font-size": 64, fill: ink, "font-family": "sans-serif" }, "78%"),
    hs("text", { x: 1580, y: 440, "text-anchor": "middle", "font-size": 64, fill: ink, "font-family": "sans-serif" }, "412 km"));
  if (o.zones) svg.append(hs("rect", { x: CENTRE[0], y: CENTRE[1], width: CENTRE[2] - CENTRE[0], height: CENTRE[3] - CENTRE[1], rx: 24, class: "keepout" }),
    hs("text", { x: 960, y: 172, "text-anchor": "middle", "font-size": 28, fill: "#ffb020", opacity: 0.85, "font-family": "sans-serif" }, _("Keep clear", "Zone à laisser libre")));
  const layer = hs("g", { class: "lights" });
  for (const l of LIGHTS) {
    const g = hs("g", { class: "light", "data-id": l.id, transform: `translate(${S.pos[l.id][0]} ${S.pos[l.id][1]})` });
    g.append(hs("rect", { class: "hit", width: W, height: W, rx: 12 }));
    const ic = hs("g", { transform: "translate(6 6) scale(2.17)" });
    glyph(ic, iconOf(l.id) ? iconOf(l.id).split(":")[0] : null, l.id, "normal", COLORS[l.c]);
    g.append(ic);
    if (l.pair) g.append(hs("circle", { cx: 58, cy: 6, r: 10, fill: "#ffb020" }), hs("text", { x: 58, y: 11, "text-anchor": "middle", "font-size": 14, "font-weight": 700, fill: "#10151c", "font-family": "sans-serif" }, "2"));
    if (o.interactive) { g.setAttribute("tabindex", "0"); g.setAttribute("role", "button"); g.setAttribute("aria-label", nm(l.id) + (l.pair ? _(", shares its place with ", ", partage sa place avec ") + nm(l.pair) : "") + _(". Arrow keys move it. Enter changes its icon.", ". Les flèches le déplacent. Entrée change son icône.")); }
    layer.append(g);
  }
  svg.append(layer);
  return svg;
}

// ---- chrome ----
const NAV = [["home", ["Start", "Accueil"]], ["connect", ["Connect", "Connexion"]], ["editor", ["Design", "Disposition"]], ["icon", ["Icons", "Icônes"]], ["preview", ["Preview", "Aperçu"]], ["install", ["Install", "Installer"]], ["creators", ["Creators", "Créateurs"]], ["credits", ["Credits & legal", "Crédits"]]];
function chip() {
  const c = S.conn;
  if (!c) return _("No car yet", "Pas encore de voiture");
  if (c.via === "preview") return _("Preview only", "Aperçu seulement");
  return `${c.model} · ${c.fw === "supported" ? _("supported", "pris en charge") : _("not supported yet", "pas encore pris en charge")}`;
}
function header(route) {
  return h("header", { class: "top" },
    h("a", { class: "brand", href: "#/home" }, h("span", { class: "dot" }), "Cluster Theme Studio ", h("em", {}, "beta")),
    h("nav", { "aria-label": _("Main", "Principal") }, NAV.map(([r, n]) => h("a", { href: "#/" + r, "aria-current": r === route ? "page" : null }, L(n)))),
    h("span", { class: "chip", id: "chip" }, chip()),
    h("div", { class: "lang", role: "group", "aria-label": _("Language", "Langue") }, ["en", "fr"].map(c => h("button", { "aria-pressed": S.lang === c, onclick: () => { S.lang = c; S.msg = null; save(); render(); } }, c.toUpperCase()))));
}
const banner = () => h("div", { class: "beta", role: "note" }, h("b", {}, _("Early beta.", "Version bêta.")), " ",
  _("Nothing here has been tested on a real car yet. This site is not affiliated with BYD.", "Rien n'a encore été testé sur une vraie voiture. Ce site n'est pas affilié à BYD."));
function footer() {
  return h("footer", {}, h("span", {}, _("Your car's files never leave your device.", "Les fichiers de votre voiture ne quittent jamais votre appareil.")), " · ",
    h("span", {}, _("Open source, no account, no tracking scripts.", "Open source, sans compte, sans script de traçage.")), " · ", h("a", { href: "#/credits" }, _("Credits & legal", "Crédits et mentions")));
}
function demoMenu() {
  const set = (k, v) => () => { S.demo[k] = v; save(); render(); };
  const row = (label, k, opts) => h("div", { class: "drow" }, h("span", {}, label), h("div", { class: "seg" }, opts.map(([v, t]) => h("button", { "aria-pressed": S.demo[k] === v, onclick: set(k, v) }, t))));
  const box = h("div", { class: "demo", id: "demo" },
    h("button", { class: "demo-btn", "aria-expanded": S.demoOpen ? "true" : "false", onclick: () => { S.demoOpen = !S.demoOpen; render(); } }, _("Demo menu", "Menu démo")));
  if (S.demoOpen) box.append(h("div", { class: "demo-panel" },
    h("p", { class: "muted" }, _("Mockup only: switch what the car would answer.", "Maquette seulement : changez ce que répondrait la voiture.")),
    row(_("Car software version", "Version logicielle de la voiture"), "fw", [["ok", _("Supported", "Pris en charge")], ["bad", _("Not supported", "Non pris en charge")]]),
    row(_("Gear", "Rapport"), "gear", [["P", "P"], ["D", "D"]]),
    row(_("Connection", "Connexion"), "net", [["ok", _("Works", "OK")], ["tunnel", _("Tunnel off", "Tunnel coupé")], ["lna", _("Browser refused", "Navigateur refuse")], ["dns", _("Name not found", "Nom introuvable")]]),
    row(_("Device memory", "Mémoire de l'appareil"), "lowmem", [[false, _("Enough", "Suffisante")], [true, _("Low", "Faible")]]),
    h("button", { class: "btn small", onclick: () => { localStorage.removeItem(KEY); location.hash = "#/home"; location.reload(); } }, _("Reset all mockup data", "Effacer les données de la maquette"))));
  return box;
}

// ---- router ----
function route() { return (location.hash.replace(/^#\//, "").split("?")[0]) || "home"; }
let lastWeb = "home", lastCar = "car/menu";
function modeBar(r, car) {
  return h("div", { class: "modebar" }, h("span", {}, _("Two ways to the same editor:", "Deux voies vers le même éditeur :")),
    h("div", { class: "mb-seg", role: "group", "aria-label": _("Where to design", "Où créer") },
      h("a", { href: "#/" + lastWeb, "aria-current": car ? null : "page" }, _("Website", "Site web")),
      h("a", { href: "#/" + lastCar, "aria-current": car ? "page" : null }, _("In the car: OverDrive Cluster Studio", "Dans la voiture : OverDrive Cluster Studio"))));
}
function render(skipFocus) {
  const fk = skipFocus === true ? null : fkey(document.activeElement);
  clearTimers();
  const r = PAGES[route()] ? route() : "home", car = r.indexOf("car/") === 0;
  if (car) lastCar = r; else lastWeb = r;
  if (CT.ap.st === "run" && r !== "car/apply") CT.ap = { st: "idle", prog: 0, src: CT.ap.src }; // leaving the page cancels an apply that has not written yet
  setKids($app, h("a", { class: "skip", href: "#main" }, _("Skip to content", "Aller au contenu")), modeBar(r, car),
    ...(car ? [banner(), carView(r)] : [header(r), banner(), h("main", { id: "main", tabindex: "-1" }, PAGES[r]()), footer(), demoMenu()]),
    h("div", { id: "live", class: "sr", role: "status", "aria-live": "polite" }));
  document.documentElement.lang = S.lang;
  document.title = car ? _("Cluster Studio in the car (beta mockup)", "Cluster Studio dans la voiture (maquette bêta)") : _("Cluster Theme Studio (beta mockup)", "Cluster Theme Studio (maquette bêta)");
  if (car) fitCar();
  refocus($app, fk);
}
let refresh = render; // pages with partial refresh replace this
window.addEventListener("hashchange", () => { refresh = render; S.msg = null; render(true); window.scrollTo(0, 0); document.getElementById("main").focus({ preventScroll: true }); });
const announce = (t) => { const l = document.getElementById("live"); if (l) l.textContent = t; };

// ================= Editor (page 3) =================
PAGES.editor = function () {
  refresh = () => { paintLights(); paintPanel(); paintBar(); };
  const wrap = h("div", { class: "editor" });
  const bar = h("div", { class: "bar", id: "bar" });
  const stage = h("div", { class: "stage" });
  const svg = clusterSvg({ night: S.night, zones: true, interactive: true });
  stage.append(svg, h("p", { class: "hint" }, _("Drag a light, or select it and use the arrow keys (Shift = 8 px). Every light stays on screen: none can be hidden or deleted.", "Faites glisser un voyant, ou sélectionnez-le et utilisez les flèches (Maj = 8 px). Chaque voyant reste affiché : aucun ne peut être masqué ni supprimé.")),
    h("p", { class: "hint phonehint" }, _("On a phone the lights are very small. Use a larger screen to place them precisely.", "Sur un téléphone, les voyants sont très petits. Utilisez un écran plus grand pour les placer précisément.")));
  const side = h("aside", { class: "side", id: "side", "aria-label": _("Selected light and checks", "Voyant sélectionné et contrôles") });
  wrap.append(h("h1", {}, _("Place your warning lights", "Placez vos voyants")), bar, h("div", { class: "cols" }, stage, side));

  const lightG = (id) => svg.querySelector(`.light[data-id="${id}"]`);
  function paintLights() {
    const bad = new Set(problems().flatMap(p => [p.a, p.b]));
    for (const l of LIGHTS) {
      const g = lightG(l.id); if (!g) continue;
      g.setAttribute("transform", `translate(${S.pos[l.id][0]} ${S.pos[l.id][1]})`);
      g.classList.toggle("sel", S.sel === l.id);
      g.classList.toggle("bad", bad.has(l.id));
    }
  }
  function paintBar() {
    const fk = fkey(document.activeElement);
    setKids(bar, 
      h("button", { class: "btn", onclick: undo, disabled: !hist.u.length }, _("Undo", "Annuler")),
      h("button", { class: "btn", onclick: redo, disabled: !hist.r.length }, _("Redo", "Rétablir")),
      h("button", { class: "btn", "aria-pressed": S.night, onclick: () => { S.night = !S.night; save(); render(); } }, S.night ? _("Night", "Nuit") : _("Day", "Jour")),
      h("button", { class: "btn", onclick: () => { pushHist(snapNow()); S.pos = defPos(); S.msg = null; save(); refresh(); } }, _("Put every light back in its original place", "Remettre chaque voyant à sa place d'origine")),
      h("button", { class: "btn", onclick: demoRefusal }, _("Demo: try an impossible move", "Démo : tenter un déplacement impossible")),
      h("label", { class: "switch" }, h("input", { type: "checkbox", checked: S.adv, onchange: (e) => { S.adv = e.target.checked; save(); render(); } }), h("span", {}, _("Advanced", "Avancé"))));
    refocus(bar, fk);
  }
  function paintPanel() {
    const ps = problems();
    const chk = (ok, title, detail) => h("li", { class: ok ? "ok" : "ko" }, h("span", { class: "tick", "aria-hidden": "true" }, ok ? "✓" : "✗"), h("div", {}, h("b", {}, title), detail ? h("div", { class: "muted" }, detail) : null));
    const by = (k) => ps.filter(p => p.k === k);
    const sel = S.sel && LIGHT[S.sel], fk = fkey(document.activeElement);
    setKids(side, ...[
      S.msg ? h("section", { class: "card warn", role: "alert" }, h("b", {}, _("Not possible", "Impossible")), h("p", {}, S.msg)) : null,
      h("section", { class: "card" },
        sel ? [h("h2", {}, L(sel.n)),
          h("p", { class: "muted" }, _("Always shown. The colour always comes from the car.", "Toujours affiché. La couleur vient toujours de la voiture.")),
          SAFETY.includes(sel.id) ? h("p", { class: "muted" }, _("Safety symbol: a real build would lock or flag any change to it.", "Symbole de sécurité : une vraie version verrouillerait ou signalerait tout changement.")) : null,
          h("div", { class: "selrow" }, h("span", { class: "thumb" }, miniSvg(iconOf(sel.id) && iconOf(sel.id).split(":")[0], sel.id, "normal", COLORS[sel.c], 40)),
            h("span", {}, iconOf(sel.id) ? `${L(LIBS[iconOf(sel.id).split(":")[0]].n)}` : _("Original", "Original"))),
          h("div", { class: "btnrow" }, h("button", { class: "btn primary", onclick: () => { S.pick.light = sel.id; S.pick.sel = null; S.pick.fn = "own"; location.hash = "#/icon"; } }, _("Change icon…", "Changer l'icône…")),
            h("button", { class: "btn", onclick: () => { pushHist(snapNow()); for (const k of groupOf(sel.id)) S.pos[k] = LIGHT[k].p.slice(); save(); refresh(); } }, _("Back to its place", "Remettre en place"))),
          S.adv ? h("div", { class: "adv" },
            ["x", "y"].map((ax, i) => h("label", {}, ax.toUpperCase(), h("input", { type: "number", value: S.pos[sel.id][i], "aria-label": ax, onchange: (e) => { const b = snapNow(); if (setPos(sel.id, i === 0 ? +e.target.value : S.pos[sel.id][0], i === 1 ? +e.target.value : S.pos[sel.id][1], true)) { pushHist(b); refresh(); } } }))),
            h("label", { class: "switch" }, h("input", { type: "checkbox", checked: S.snap8, onchange: (e) => { S.snap8 = e.target.checked; save(); } }), h("span", {}, _("Snap to 8 px grid", "Aimanter sur une grille de 8 px")))) : null]
        : [h("h2", {}, _("Select a light", "Sélectionnez un voyant")), h("p", { class: "muted" }, _("Click a light on the cluster, or pick it in the list below.", "Cliquez sur un voyant du combiné, ou choisissez-le dans la liste ci-dessous."))]),
      h("section", { class: "card" }, h("h2", {}, _("Checks", "Contrôles")),
        h("ul", { class: "checks" },
          chk(true, _(`All ${LIGHTS.length} lights kept`, `Les ${LIGHTS.length} voyants sont conservés`), _("Lights can be moved, never hidden or deleted. Front fog lights and Game mode share one place, as on the car, and move together (marked “2”).", "On peut déplacer les voyants, jamais les masquer ni les supprimer. Antibrouillard avant et Mode jeu partagent une place, comme sur la voiture, et se déplacent ensemble (repère « 2 »).")),
          chk(!by("bounds").length, _("Everything inside the screen", "Tout est dans l'écran"), by("bounds").map(say).join(" ")),
          chk(!by("centre").length, _("Speed and gear area is clear", "La zone vitesse et rapport est libre"), by("centre").map(say).join(" ")),
          chk(!by("close").length, _("No light too close to another", "Aucun voyant trop près d'un autre"), by("close").map(say).join(" ")))),
      S.adv ? h("section", { class: "card" }, h("h2", {}, _("Layout (JSON)", "Disposition (JSON)")), h("pre", { class: "json" }, JSON.stringify(layoutOut(), null, 1))) : null,
      h("section", { class: "card" }, h("h2", {}, _("All lights", "Tous les voyants")),
        h("div", { class: "chips" }, LIGHTS.map(l => h("button", { class: "lchip", "aria-pressed": S.sel === l.id, onclick: () => { S.sel = l.id; S.msg = null; refresh(); } },
          h("span", { class: "thumb sm" }, miniSvg(iconOf(l.id) && iconOf(l.id).split(":")[0], l.id, "normal", COLORS[l.c], 22)), L(l.n)))))].filter(Boolean));
    refocus(side, fk);
  }
  function setPos(id, x, y, fromField) {
    const old = S.pos[id].slice(), pid = LIGHT[id].pair, oldP = pid && S.pos[pid].slice();
    if (S.snap8 && !fromField) { x = Math.round(x / 8) * 8; y = Math.round(y / 8) * 8; }
    S.pos[id] = [x, y]; if (pid) S.pos[pid] = [x, y];
    const bad = problems().filter(p => p.a === id || p.b === id || (pid && (p.a === pid || p.b === pid)));
    if (bad.length) { S.pos[id] = old; if (pid) S.pos[pid] = oldP; S.msg = say(bad[0]); announce(S.msg); paintLights(); paintPanel(); return false; }
    S.msg = null; save(); return true;
  }
  function demoRefusal() { // slide Lane keeping onto Cruise control, show the refusal, put it back
    S.sel = "laneAssist"; const from = S.pos.laneAssist.slice(), t = S.pos.cruise;
    S.pos.laneAssist = [t[0] - 20, t[1]]; const p = problems().find(q => q.a === "laneAssist" || q.b === "laneAssist");
    S.msg = p ? say(p) : null; announce(S.msg || ""); paintLights(); paintPanel();
    later(() => { S.pos.laneAssist = from; paintLights(); }, 1400);
  }
  // real drag with pointer events; an invalid drop goes back to where the light was
  svg.addEventListener("pointerdown", (ev) => {
    const g = ev.target.closest(".light"); if (!g) return;
    const id = g.dataset.id, pid = LIGHT[id].pair, ctm = svg.getScreenCTM().inverse(), pt = svg.createSVGPoint(), inv = (q) => q.a === id || q.b === id || (pid && (q.a === pid || q.b === pid));
    pt.x = ev.clientX; pt.y = ev.clientY; const p0 = pt.matrixTransform(ctm), start = S.pos[id].slice(), before = snapNow();
    S.sel = id; S.msg = null; g.setPointerCapture(ev.pointerId); g.focus({ preventScroll: true }); paintPanel(); paintLights();
    let moved = false;
    const move = (e) => {
      pt.x = e.clientX; pt.y = e.clientY; const p = pt.matrixTransform(ctm);
      let x = Math.round(start[0] + p.x - p0.x), y = Math.round(start[1] + p.y - p0.y);
      if (S.snap8) { x = Math.round(x / 8) * 8; y = Math.round(y / 8) * 8; }
      if (x !== S.pos[id][0] || y !== S.pos[id][1]) moved = true;
      S.pos[id] = [x, y]; if (pid) S.pos[pid] = [x, y];
      const bad = problems().filter(inv);
      S.msg = bad.length ? say(bad[0]) : null;
      g.setAttribute("transform", `translate(${x} ${y})`); if (pid) lightG(pid).setAttribute("transform", `translate(${x} ${y})`); g.classList.toggle("bad", !!bad.length);
    };
    const up = () => {
      g.removeEventListener("pointermove", move); g.removeEventListener("pointerup", up); g.removeEventListener("pointercancel", up);
      const bad = problems().filter(inv);
      if (bad.length) { S.msg = say(bad[0]) + " " + _("The light went back to its place.", "Le voyant est revenu à sa place."); S.pos[id] = start; if (pid) S.pos[pid] = start.slice(); announce(S.msg); }
      else if (moved) { pushHist(before); S.msg = null; save(); }
      paintLights(); paintPanel(); paintBar();
    };
    g.addEventListener("pointermove", move); g.addEventListener("pointerup", up); g.addEventListener("pointercancel", up);
  });
  svg.addEventListener("focusin", (ev) => { const g = ev.target.closest && ev.target.closest(".light"); if (g && S.sel !== g.dataset.id) { S.sel = g.dataset.id; S.msg = null; paintLights(); paintPanel(); } });
  svg.addEventListener("keydown", (ev) => {
    const g = ev.target.closest && ev.target.closest(".light"); if (!g) return;
    if (ev.key === "Enter" || ev.key === " ") { ev.preventDefault(); S.pick.light = g.dataset.id; S.pick.sel = null; S.pick.fn = "own"; location.hash = "#/icon"; return; }
    const d = { ArrowLeft: [-1, 0], ArrowRight: [1, 0], ArrowUp: [0, -1], ArrowDown: [0, 1] }[ev.key]; if (!d) return;
    ev.preventDefault(); const id = g.dataset.id, k = ev.shiftKey ? 8 : 1; S.sel = id;
    const before = snapNow(), now = Date.now();
    if (setPos(id, S.pos[id][0] + d[0] * k, S.pos[id][1] + d[1] * k, true)) {
      if (now - hist.last > 800) pushHist(before); hist.last = now; paintLights(); paintPanel(); paintBar();
      svg.querySelector(`.light[data-id="${id}"]`).focus({ preventScroll: true });
    }
  });
  svg.addEventListener("click", (ev) => { if (!ev.target.closest(".light") && S.sel) { S.sel = null; refresh(); } });
  paintBar(); paintPanel(); paintLights();
  return wrap;
};
function layoutOut() { // only lights that moved; this is what goes into the recipe
  return Object.fromEntries(LIGHTS.filter(l => S.pos[l.id][0] !== l.p[0] || S.pos[l.id][1] !== l.p[1]).map(l => [l.id, { dx: S.pos[l.id][0] - l.p[0], dy: S.pos[l.id][1] - l.p[1] }]));
}

// ================= Change icon (page 4) =================
const groupOf = (id) => [id].concat(LIGHT[id].pair ? [LIGHT[id].pair] : []);
PAGES.icon = function () {
  refresh = render;
  const P = S.pick, light = LIGHT[P.light], col = COLORS[light.c], flash = S.msg; S.msg = null;
  const meaningFn = P.fn === "own" ? light.id : P.fn;
  const list = ICONS.filter(i => (P.lib === "all" || i.lib === P.lib) && (P.fn === "all" || i.fn === meaningFn));
  const sel = P.sel && ICON[P.sel];
  const stLabel = (s) => L(STATE_LABEL[s]);
  const badge = (ic) => iconDone(ic) ? h("span", { class: "badge ok" }, "✓ " + _("Complete", "Complet")) : h("span", { class: "badge part" }, `${LIGHT[ic.fn].st.filter(s => ic.have.includes(s)).length} ${_("of", "sur")} ${LIGHT[ic.fn].st.length} ${_("pictures", "images")}`);
  const community = (ic) => LIBS[ic.lib].off ? null : h("span", { class: "badge warn" }, SAFETY.includes(ic.fn) && LIBS[ic.lib].iso ? _("Declared ISO by the library author, not checked", "Déclaré ISO par l'auteur de la bibliothèque, non vérifié") : _("Declared by the library author, not checked", "Déclaré par l'auteur de la bibliothèque, non vérifié"));
  const tile = (ic) => h("button", { class: "tile", "aria-pressed": P.sel === ic.id, onclick: () => { P.sel = ic.id; render(); } },
    h("span", { class: "thumb lg" }, miniSvg(ic.lib, ic.fn, "normal", col, 44)),
    h("span", { class: "tn" }, L(LIBS[ic.lib].n)), h("span", { class: "muted" }, `${L(LIGHT[ic.fn].n)} · ${LIBS[ic.lib].lic}`), badge(ic), community(ic));
  // check pane: one row per picture the car can show
  const rows = (id, ic) => LIGHT[id].st.map(s => {
    const ok = ic && ic.have.includes(s);
    return h("div", { class: "row " + (ok ? "ok" : "ko") }, h("span", { class: "sl" }, stLabel(s)),
      h("span", { class: "box" }, marker(40)), h("span", { class: "arrow", "aria-hidden": "true" }, "→"),
      h("span", { class: "box car" }, ok ? miniSvg(ic.lib, ic.fn, s, COLORS[LIGHT[id].c], 40) : h("span", { class: "miss" }, _("Missing", "Manquant"))),
      h("span", { class: "st" }, ok ? "✓ " + _("Ready", "Prêt") : "✗ " + _("Missing", "Manquant")));
  });
  const head = h("div", { class: "rowhead" }, h("span", {}, ""), h("span", {}, _("Original", "Original")), h("span", {}), h("span", {}, _("Your icon on the car", "Votre icône sur la voiture")));
  const pending = (id) => (id === P.light ? sel : P.pending[id] && ICON[P.pending[id]]);
  const ready = (id) => { const ic = pending(id); return ic ? LIGHT[id].st.filter(s => ic.have.includes(s)).length : 0; };
  const need = (id) => LIGHT[id].st.length;
  const okFor = (id) => { const ic = pending(id); return ic ? iconDone(ic) : (S.icons[id] != null); };
  const grp = groupOf(P.light), allOk = grp.every(okFor) && !!sel && iconDone(sel);
  const total = grp.reduce((n, id) => n + need(id), 0), got = grp.reduce((n, id) => n + (pending(id) ? ready(id) : (S.icons[id] ? need(id) : 0)), 0);
  const partner = light.pair && LIGHT[light.pair];
  const use = () => {
    const before = snapNow();
    for (const id of grp) { const ic = pending(id); if (ic && iconDone(ic)) S.icons[id] = ic.id; }
    pushHist(before); P.pending = {}; P.sel = null; save(); S.msg = _("Icon applied. It is part of Undo.", "Icône appliquée. Elle fait partie de l'historique (Annuler)."); render();
  };
  const original = () => {
    const before = snapNow(); for (const id of grp) delete S.icons[id]; pushHist(before); P.pending = {}; P.sel = null; S.msg = _("The original icon is kept.", "L'icône d'origine est conservée."); save(); render();
  };
  const left = h("section", { class: "picker" },
    h("div", { class: "filters" },
      h("label", {}, _("Light", "Voyant"), h("select", { onchange: (e) => { P.light = e.target.value; P.sel = null; P.fn = "own"; render(); } }, LIGHTS.map(l => h("option", { value: l.id, selected: l.id === P.light }, L(l.n))))),
      h("label", {}, _("Library", "Bibliothèque"), h("select", { onchange: (e) => { P.lib = e.target.value; render(); } }, h("option", { value: "all" }, _("All libraries", "Toutes")), Object.keys(LIBS).map(k => h("option", { value: k, selected: P.lib === k }, L(LIBS[k].n) + (LIBS[k].off ? "" : _(" · community", " · communauté")))))),
      h("label", {}, _("Meaning", "Sens"), h("select", { onchange: (e) => { P.fn = e.target.value; render(); } }, h("option", { value: "own", selected: P.fn === "own" }, _("Same as this light", "Celui de ce voyant")), h("option", { value: "all", selected: P.fn === "all" }, _("All meanings", "Tous")), LIGHTS.filter(l => l.id !== light.id).map(l => h("option", { value: l.id, selected: P.fn === l.id }, L(l.n)))))),
    P.fn !== "own" ? h("p", { class: "muted" }, _("An icon can only replace a light with the same meaning: other meanings are shown for browsing and greyed out in the check.", "Une icône ne peut remplacer qu'un voyant de même sens : les autres sens sont visibles pour parcourir, mais refusés au contrôle.")) : null,
    h("div", { class: "grid" },
      h("button", { class: "tile", onclick: original }, h("span", { class: "thumb lg" }, marker(44)), h("span", { class: "tn" }, _("Keep the original", "Garder l'original")), h("span", { class: "muted" }, _("The icon your car already has", "L'icône que votre voiture a déjà"))),
      list.map(tile), !list.length ? h("p", { class: "muted" }, _("No icon in this library for this meaning yet.", "Aucune icône de cette bibliothèque pour ce sens pour l'instant.")) : null));
  const wrongMeaning = sel && sel.fn !== light.id;
  const pane = h("section", { class: "check card", "aria-live": "polite" },
    h("h2", {}, _(`Check “${L(light.n)}”`, `Contrôle « ${L(light.n)} »`)),
    sel ? [h("p", { class: "muted" }, `${L(LIBS[sel.lib].n)} · ${_("by", "par")} ${LIBS[sel.lib].by} · ${_("Licence", "Licence")} ${LIBS[sel.lib].lic}`), community(sel),
        wrongMeaning ? h("p", { class: "warnline" }, _(`This icon means “${L(LIGHT[sel.fn].n)}”, not “${L(light.n)}”, so it cannot replace it.`, `Cette icône signifie « ${L(LIGHT[sel.fn].n)} », pas « ${L(light.n)} » : elle ne peut pas le remplacer.`)) : [head, rows(light.id, sel)]]
      : h("p", { class: "muted" }, _("Pick an icon on the left to check it against every picture the car can show.", "Choisissez une icône à gauche pour la comparer à chaque image que la voiture peut afficher.")),
    partner ? h("div", { class: "partner" }, h("h3", {}, _(`${L(partner.n)}: same place on the cluster, needs an icon too`, `${L(partner.n)} : même place sur le combiné, il faut aussi une icône`)),
      pending(partner.id) ? [head, rows(partner.id, pending(partner.id))] : h("p", { class: "muted" }, S.icons[partner.id] ? _("Already has a custom icon.", "A déjà une icône personnalisée.") : _("No icon chosen yet.", "Aucune icône choisie pour l'instant.")),
      h("button", { class: "btn", onclick: () => { if (sel && !wrongMeaning) P.pending[light.id] = sel.id; P.light = partner.id; P.sel = P.pending[partner.id] || null; P.fn = "own"; render(); } }, _(`Choose icon for ${L(partner.n)}…`, `Choisir l'icône de ${L(partner.n)}…`)),
      h("p", { class: "hint" }, _("The two lights share one place: both get an icon, or both stay as the original.", "Les deux voyants partagent une place : les deux reçoivent une icône, ou les deux gardent l'original."))) : null,
    h("div", { class: "foot" }, h("b", {}, !sel ? _("No icon picked yet", "Aucune icône choisie") : got === total && allOk ? _("All pictures ready", "Toutes les images sont prêtes") : _(`${got} of ${total} ${total === 1 ? "picture" : "pictures"} ready`, `${got} image(s) prête(s) sur ${total}`)),
      h("span", { class: "muted" }, allOk ? _("This icon is complete. Colours still come from the car.", "Cette icône est complète. Les couleurs viennent toujours de la voiture.") : _("An icon is used only when it has every picture, so no state ever goes blank.", "Une icône n'est utilisée que si elle a toutes les images : aucun état ne reste vide.")),
      h("button", { class: "btn primary", disabled: !allOk || wrongMeaning, onclick: use }, partner ? _("Use these icons", "Utiliser ces icônes") : _("Use this icon", "Utiliser cette icône"))));
  return h("div", { class: "iconpage" }, h("h1", {}, _("Change an icon", "Changer une icône")),
    h("p", { class: "lead" }, _("Pick a picture for the same warning light. It must cover every state, so the light never shows an empty frame.", "Choisissez une image pour le même voyant. Elle doit couvrir tous les états : le voyant n'affiche jamais un cadre vide.")),
    flash ? h("p", { class: "ok-msg", role: "status" }, flash) : null, h("div", { class: "cols2" }, left, pane),
    h("p", { class: "btnrow" }, h("a", { class: "btn", href: "#/editor" }, _("Back to the layout", "Retour à la disposition"))));
};
