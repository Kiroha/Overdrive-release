// Cluster Studio in the car: an OverDrive page (same editor logic as the website, shared demo state in S).
// Written for the car WebView (Chrome 74): ES2017 only in this file (no optional chaining, no nullish coalescing, no object spread, no flat or fromEntries).
"use strict";
const CAR_MODEL = "BYD Seal";
S.car = Object.assign({ adv: false, exp: false, inst: null, linked: [] }, S.car || {}); // inst = theme on the car {pos, icons}
S.creq = null;                                                              // pending request from the website (not saved)
const CT = { ap: { st: "idle", prog: 0, src: "local" }, dlg: null, sel: "lowBeam", step: 8, msg: null, toast: null, t0: Date.now(), lib: "all", dest: "usb", exp: null, imp: null };

const inP = () => S.demo.gear === "P", fwOk = () => S.demo.fw === "ok";
const gatesOk = () => inP() && fwOk() && !problems().length; // what Apply needs, wherever it is started from
const msgText = () => CT.msg ? say(CT.msg.p) + (CT.msg.back ? " " + _("The light went back to its place.", "Le voyant est revenu à sa place.") : "") : "";
const go = (r) => { const t = "#/" + r; if (location.hash === t) render(); else location.hash = t; };
const stateKey = (s) => JSON.stringify([LIGHTS.map(l => s.pos[l.id]), LIGHTS.map(l => s.icons[l.id] || null)]);
const countOf = (s) => ({ moved: LIGHTS.filter(l => s.pos[l.id][0] !== l.p[0] || s.pos[l.id][1] !== l.p[1]).length, icons: Object.keys(s.icons).length });
const nLights = (n) => _(`${n} ${n === 1 ? "light" : "lights"} moved`, `${n} voyant${n > 1 ? "s" : ""} déplacé${n > 1 ? "s" : ""}`);
const nIcons = (n) => _(`${n} ${n === 1 ? "icon" : "icons"} changed`, `${n} icône${n > 1 ? "s" : ""} changée${n > 1 ? "s" : ""}`);
const nowTheme = () => ({ pos: clone(S.pos), icons: clone(S.icons) });

// shared with the website part
function carCommit() { S.car.inst = nowTheme(); S.creq = null; if (S.inst && S.inst.st === "confirm") S.inst.st = "done"; save(); }
function carRollback() { S.car.inst = null; if (S.inst && S.inst.st === "done") S.inst = { st: "rolled", tab: S.inst.tab }; save(); }
function carLinkAdd() {
  if (!S.car.linked.length) S.car.linked.push({ n: ["Phone or computer (browser)", "Téléphone ou ordinateur (navigateur)"], at: ["linked just now", "lié à l'instant"] });
  save();
}
const carPrompt = () => h("div", { class: "panel" }, _("Prefer the car screen? ", "Vous préférez l'écran de la voiture ? "), h("a", { href: "#/car/menu" }, _("Open Cluster Studio in OverDrive", "Ouvrir Cluster Studio dans OverDrive")));

// ---- small generic pictograms for the chrome of the page (own shapes, 24x24 strokes) ----
const CI = {
  menu: "M4 6h16M4 12h16M4 18h16", dash: "M4 4h7v7H4zM13 4h7v7h-7zM4 13h7v7H4zM13 13h7v7h-7z", cam: "M4 7h11v10H4zM15 10l5-3v10l-5-3", shield: "M12 3l8 3v6c0 5-4 8-8 9-4-1-8-4-8-9V6z",
  bolt: "M13 3L5 14h6l-1 7 8-11h-6z", map: "M9 4l6 2 5-2v14l-5 2-6-2-5 2V6zM9 4v14M15 6v14", gear: "M12 15a3 3 0 1 0 0-6 3 3 0 0 0 0 6zM12 3v3M12 18v3M3 12h3M18 12h3M5.6 5.6l2.1 2.1M16.3 16.3l2.1 2.1M5.6 18.4l2.1-2.1M16.3 7.7l2.1-2.1",
  gauge: "M4 17a9 9 0 1 1 16 0M12 17l4-6", edit: "M4 20h4L19 9l-4-4L4 16zM13 7l4 4", themes: "M4 4h7v7H4zM13 4h7v7h-7zM4 13h7v7H4zM13 13h7v7h-7z",
  undo: "M9 7L4 12l5 5M4 12h10a6 6 0 0 1 0 8", link: "M10 13a5 5 0 0 0 7 0l3-3a5 5 0 0 0-7-7l-1 1M14 11a5 5 0 0 0-7 0l-3 3a5 5 0 0 0 7 7l1-1",
  files: "M6 3h9l4 4v14H6zM14 3v5h5", car: "M5 16l1.5-5h11L19 16M4 16h16v3H4zM7 19v2M17 19v2", up: "M12 19V5M6 11l6-6 6 6", down: "M12 5v14M6 13l6 6 6-6", left: "M19 12H5M11 6l-6 6 6 6", right: "M5 12h14M13 6l6 6-6 6",
  home: "M4 12l8-8 8 8M6 10v10h12V10",
};
const cico = (k) => hs("svg", { viewBox: "0 0 24 24", "aria-hidden": "true" }, hs("path", { d: CI[k] }));

// ---- shell: rail, header, overlays, frame, demo strip ----
const CPAGE = {
  "car/menu": { t: ["OverDrive", "OverDrive"] },
  "car/home": { t: ["Cluster Studio", "Cluster Studio"], back: "car/menu" },
  "car/edit": { t: ["Edit my cluster", "Modifier mon combiné"], back: "car/home" },
  "car/icon": { t: ["Change icon", "Changer l'icône"], back: "car/edit" },
  "car/themes": { t: ["Ready-made themes", "Thèmes prêts à l'emploi"], back: "car/home" },
  "car/apply": { t: ["Apply to the cluster", "Appliquer au combiné"], back: "car/edit" },
  "car/link": { t: ["Link my phone or computer", "Lier mon téléphone ou ordinateur"], back: "car/home" },
  "car/files": { t: ["Kit and recipe files", "Fichiers kit et recette"], back: "car/home" },
};
const busy = (r) => r === "car/apply" && CT.ap.st === "run"; // leaving mid-write would freeze the progress
function rail(r) {
  const it = (label, k, on, to, extra) => h(to && !busy(r) ? "a" : "button", { class: "c-ri" + (on ? " on" : "") + (to && !busy(r) ? "" : " dim"), href: to && !busy(r) ? "#/" + to : null, disabled: to && !busy(r) ? null : true, "aria-label": label, "aria-current": on ? "page" : null }, cico(k), extra || null);
  return h("nav", { class: "c-rail", "aria-label": _("OverDrive pages", "Pages OverDrive") },
    it(_("Menu", "Menu"), "menu", r === "car/menu", "car/menu"), it("Dashboard", "dash"), it(_("Recordings", "Enregistrements"), "cam"), it("Surveillance", "shield"), it(_("Charging", "Recharge"), "bolt"), it(_("Trips", "Trajets"), "map"), it(_("Settings", "Réglages"), "gear"),
    it(_("Cluster Studio (beta)", "Cluster Studio (bêta)"), "gauge", r !== "car/menu", "car/home", h("i")));
}
function head(r, meta) {
  const o = S.car.inst;
  return h("header", { class: "c-head" },
    meta.back ? h("a", { class: "c-back" + (busy(r) ? " off" : ""), href: "#/" + meta.back, "aria-label": _("Back", "Retour"), "aria-disabled": busy(r) ? "true" : null }, cico("left")) : null,
    h("h1", {}, L(meta.t)), r === "car/menu" ? null : h("span", { class: "c-badge warn" }, "BETA"), h("span", { class: "c-sp" }),
    r === "car/menu" ? null : [
      h("button", { class: "c-sw", role: "switch", "aria-checked": S.car.adv, onclick: () => { S.car.adv = !S.car.adv; save(); render(); } }, h("i"), _("Advanced", "Avancé")),
      h("button", { class: "c-btn sm dng", disabled: !o || busy(r), onclick: () => { CT.dlg = "rollback"; render(); } }, cico("undo"), _("Back to the original", "Retour à l'original"))]);
}
function overlay() {
  const dlg = (title, body, ...btns) => h("div", { class: "c-scrim" }, h("div", { class: "c-dlg", role: "dialog", "aria-modal": "true", "aria-label": title, onkeydown: (e) => { if (e.key === "Escape") { CT.dlg = null; render(); } } },
    h("h2", {}, title), body, h("div", { class: "c-actions" }, btns)));
  const c = changes();
  const safe = _("Only with the car parked. Use at your own risk.", "Seulement voiture à l'arrêt. À vos risques et périls.");
  if (S.creq) {
    const pair = S.creq.kind === "pair";
    const allow = () => {
      if (pair) { CT.toast = _("Linked. This device can now ask to change your cluster theme.", "Lié. Cet appareil peut maintenant demander à modifier le thème de votre combiné."); S.creq = null; if (S.tun.step === "approve") finishPair(); else { carLinkAdd(); render(); } }
      else { S.creq = null; CT.ap = { st: "idle", prog: 0, src: "website" }; CT.dlg = "apply"; go("car/apply"); }
    };
    const deny = () => { S.creq = null; if (pair && S.tun.step === "approve") S.tun = { step: "refused" }; if (!pair && S.inst.st === "confirm") S.inst = { st: "idle", tab: S.inst.tab }; CT.toast = _("Denied. Nothing was changed.", "Refusé. Rien n'a été modifié."); render(); };
    return dlg(_("A website wants to change your cluster theme", "Un site web veut modifier le thème de votre combiné"),
      h("p", {}, pair ? _("It entered the pairing code from your phone or computer. If this was not you, choose Deny. Valid for 2 minutes.", "Il a saisi le code d'appairage depuis votre téléphone ou ordinateur. Si ce n'était pas vous, choisissez Refuser. Valable 2 minutes.")
        : _(`It asks to apply: ${nLights(c.moved)}, ${nIcons(c.icons)}. Nothing changes until you confirm on the next screen, with the car in P.`, `Il demande d'appliquer : ${nLights(c.moved)}, ${nIcons(c.icons)}. Rien ne change avant votre confirmation à l'écran suivant, voiture en P.`)),
      h("button", { class: "c-btn xl", onclick: deny }, _("Deny", "Refuser")), h("button", { class: "c-btn xl pri", onclick: allow }, _("Allow", "Autoriser")));
  }
  if (CT.dlg === "apply") {
    const can = gatesOk() && S.car.exp;
    const why = !inP() ? _("Shift to P to apply", "Passez en P pour appliquer") : !fwOk() ? _("Car software unknown: applying is off", "Logiciel de la voiture inconnu : application désactivée") : problems().length ? _("The layout is not valid", "La disposition n'est pas valide") : !S.car.exp ? _("Installing is off by default (expert switch)", "Installation désactivée par défaut (mode expert)") : null;
    return dlg(_("Apply this theme to the cluster?", "Appliquer ce thème au combiné ?"), [h("p", {}, _("The cluster restarts its display. Keep the car in P until it is back.", "Le combiné redémarre son affichage. Gardez la voiture en P jusqu'à son retour.")),
      can ? h("p", {}, _(`${nLights(c.moved)}, ${nIcons(c.icons)}. Designed to go back to the original; not proven on a real car yet.`, `${nLights(c.moved)}, ${nIcons(c.icons)}. Conçu pour revenir à l'original ; pas encore prouvé sur une vraie voiture.`), " ", safe) : h("div", { class: "c-note warn" }, h("b", {}, why))],
      h("button", { class: "c-btn xl", onclick: () => { CT.dlg = null; render(); } }, _("Cancel", "Annuler")), h("button", { class: "c-btn xl pri", disabled: !can, onclick: () => { CT.dlg = null; CT.ap = { st: "run", prog: 0, src: CT.ap.src }; render(); } }, _("Apply", "Appliquer")));
  }
  if (CT.dlg === "rollback") {
    return dlg(_("Go back to the original cluster?", "Revenir au combiné d'origine ?"), h("p", {}, _("Your theme is removed from the car and the cluster restarts its display. Your design stays saved in the editor.", "Votre thème est retiré de la voiture et le combiné redémarre son affichage. Votre création reste enregistrée dans l'éditeur.")),
      h("button", { class: "c-btn xl", onclick: () => { CT.dlg = null; render(); } }, _("Cancel", "Annuler")),
      h("button", { class: "c-btn xl dng", disabled: !inP(), onclick: () => { CT.dlg = null; carRollback(); CT.ap = { st: "idle", prog: 0, src: "local" }; CT.toast = _("Back to the original. Your design is still in the editor.", "Retour à l'original. Votre création est toujours dans l'éditeur."); render(); } }, inP() ? _("Back to the original", "Retour à l'original") : _("Shift to P first", "Passez en P d'abord")));
  }
  return null;
}
function carView(r) {
  const meta = CPAGE[r], body = PAGES[r](), toast = CT.toast; CT.toast = null;
  const screen = h("div", { class: "odcar", id: "main", tabindex: "-1" }, rail(r), h("div", { class: "c-main" }, head(r, meta), h("div", { class: "c-body" }, body)),
    toast ? h("div", { class: "c-toast", role: "status" }, toast) : null, overlay());
  if (S.creq || CT.dlg) later(() => { const b = document.querySelector(".c-dlg .c-actions button"); if (b) b.focus(); }, 0); // first button = the safe one (Deny, Cancel)
  if (toast) later(() => { const e = document.querySelector(".c-toast"); if (e) e.remove(); }, 4000);
  return h("div", { class: "carpage" }, h("div", { class: "carfit" }, h("div", { class: "bezel" }, screen, h("div", { class: "bezel-tag" }, _("MOCKUP · planned page, not in OverDrive today", "MAQUETTE · page prévue, pas dans OverDrive aujourd'hui")))),
    h("p", { class: "carcap" }, _("Car screen, actual size 1200x548", "Écran de la voiture, taille réelle 1200x548"), h("span", { id: "carscale" })), strip());
}
function fitCar() {
  const f = document.querySelector(".carfit"); if (!f) return;
  const k = Math.min(1, (window.innerWidth - 40) / 1240), b = f.firstChild;
  b.style.transform = "scale(" + k + ")"; f.style.width = Math.round(1240 * k) + "px"; f.style.height = Math.round(610 * k) + "px";
  const s = document.getElementById("carscale"); if (s) s.textContent = k < 1 ? _(` (shown at ${Math.round(k * 100)}% to fit this window)`, ` (affiché à ${Math.round(k * 100)} % pour tenir dans la fenêtre)`) : "";
}
window.addEventListener("resize", fitCar);
function strip() {
  const seg = (label, opts, cur, set) => h("div", {}, h("b", {}, label), h("div", { class: "cs-seg" }, opts.map(o => h("button", { "aria-pressed": cur === o[0], onclick: () => set(o[0]) }, o[1]))));
  const dm = (k) => (v) => { S.demo[k] = v; save(); render(); };
  return h("div", { class: "cstrip", role: "group", "aria-label": _("Demo controls, mockup only", "Commandes de démo, maquette seulement") },
    seg(_("Car software (demo)", "Logiciel de la voiture (démo)"), [["ok", _("Supported", "Pris en charge")], ["bad", _("Unknown", "Inconnu")]], S.demo.fw, dm("fw")),
    seg(_("Gear (demo)", "Rapport (démo)"), [["P", "P"], ["D", "D"]], S.demo.gear, dm("gear")),
    seg(_("Language", "Langue"), [["en", "EN"], ["fr", "FR"]], S.lang, (v) => { S.lang = v; save(); render(); }),
    h("div", {}, h("b", {}, _("Website side (demo)", "Côté site (démo)")), h("div", { class: "cs-seg" },
      h("button", { onclick: () => { S.creq = { kind: "pair" }; render(); } }, _("Website enters the code", "Le site saisit le code")), h("button", { onclick: () => { S.creq = { kind: "apply" }; render(); } }, _("Website asks to apply", "Le site demande d'appliquer")))),
    h("button", { class: "btn", onclick: () => { localStorage.removeItem(KEY); location.hash = "#/car/menu"; location.reload(); } }, _("Reset mockup data", "Effacer les données de la maquette")));
}
const tile = (...k) => h("section", { class: "c-tile" }, ...k);
const tick = (ok, title, detail) => h("li", { class: ok ? "" : "ko" }, h("span", { class: "c-tick", "aria-hidden": "true" }, ok ? "✓" : "✗"), h("div", {}, title, detail ? h("span", { class: "c-sub" }, detail) : null));

// ================= 0. OverDrive menu: where Cluster Studio is entered =================
PAGES["car/menu"] = function () {
  refresh = render;
  const dim = (k, t) => h("button", { class: "c-link dim", disabled: true }, h("span", { class: "c-ico" }, cico(k)), t);
  return [h("div", { class: "c-menu" }, dim("dash", "Dashboard"), dim("cam", _("Recordings", "Enregistrements")), dim("shield", "Surveillance"), dim("bolt", _("Charging", "Recharge")), dim("map", _("Trips", "Trajets")), dim("gear", _("Settings", "Réglages")),
    h("a", { class: "c-link on", href: "#/car/home" }, h("span", { class: "c-ico" }, cico("gauge")), h("span", {}, "Cluster Studio ", h("span", { class: "c-badge warn" }, "BETA")))),
  h("p", { class: "c-sub" }, _("Mockup of a planned OverDrive page. It is not in OverDrive today.", "Maquette d'une page prévue dans OverDrive. Elle n'existe pas dans OverDrive aujourd'hui."))];
};

// ================= 1. Home =================
PAGES["car/home"] = function () {
  refresh = render;
  const ok = fwOk(), inst = S.car.inst, ci = inst && countOf(inst), dirty = inst ? stateKey(inst) !== stateKey(nowTheme()) : changes().moved + changes().icons > 0;
  const act = (cls, k, title, sub, onclick, dis) => h("button", { class: "c-act " + cls, onclick, disabled: dis }, h("span", { class: "c-ico" }, cico(k)), h("span", {}, h("b", {}, title), h("span", { class: "c-sub" }, sub)));
  return [h("div", { class: "c-grid2" },
    tile(h("div", { class: "c-row" }, h("span", { class: "c-ico" }, cico("car")), h("div", { class: "c-col t2" }, h("h2", {}, _("Car detected", "Voiture détectée")), h("span", { class: "c-sub" }, CAR_MODEL + " · " + _("read on this car by OverDrive", "lu sur cette voiture par OverDrive")))),
      h("div", { class: "c-wrap", css: { marginTop: "10px" } },
        ok ? h("span", { class: "c-badge ok" }, "✓ " + _("Car software supported", "Logiciel de la voiture pris en charge")) : h("span", { class: "c-badge warn" }, "! " + _("Car software unknown: preview only", "Logiciel de la voiture inconnu : aperçu seulement")),
        h("span", { class: "c-badge " + (inP() ? "ok" : "warn") }, inP() ? "✓ " + _("In P", "En P") : "! " + _("Not in P", "Pas en P"))),
      S.car.adv ? h("p", { class: "c-sub", css: { marginTop: "8px" } }, _("Theme file: found on the car, read here, never sent. Software fingerprint 9f2c41ab.", "Fichier de thème : trouvé sur la voiture, lu ici, jamais envoyé. Empreinte logicielle 9f2c41ab.")) : null),
    tile(h("div", { class: "c-row" }, h("span", { class: "c-ico" }, cico("gauge")), h("div", { class: "c-col t2" }, h("h2", {}, inst ? _("Custom theme on the car", "Thème personnalisé sur la voiture") : _("Original cluster", "Combiné d'origine")),
      h("span", { class: "c-sub" }, inst ? `${nLights(ci.moved)}, ${nIcons(ci.icons)}` : _("Nothing installed", "Rien d'installé")))),
      h("div", { class: "c-wrap", css: { marginTop: "10px" } }, h("span", { class: "c-badge " + (inst ? "info" : "") }, inst ? _("Custom", "Personnalisé") : _("Original", "Original")),
        dirty ? h("span", { class: "c-badge warn" }, _("Unapplied changes in the editor", "Modifications non appliquées dans l'éditeur")) : null))),
  h("div", { class: "c-grid3" },
    act("hero", "edit", _("Edit my cluster", "Modifier mon combiné"), _("Move the lights, change an icon", "Déplacer les voyants, changer une icône"), () => go("car/edit")),
    act("", "themes", _("Choose a ready-made theme", "Choisir un thème prêt à l'emploi"), _("Start from a complete icon set", "Partir d'une série d'icônes complète"), () => go("car/themes")),
    act("dng", "undo", _("Back to the original", "Retour à l'original"), inst ? _("Designed to restore the original (not proven yet)", "Conçu pour rétablir l'origine (pas encore prouvé)") : _("Nothing installed, nothing to restore", "Rien d'installé, rien à rétablir"), () => { CT.dlg = "rollback"; render(); }, !inst),
    act("", "link", _("Link my phone or computer", "Lier mon téléphone ou ordinateur"), _("Use the website from your own tunnel", "Utiliser le site depuis votre tunnel"), () => { CT.t0 = Date.now(); go("car/link"); }),
    act("", "files", _("Kit and recipe files", "Fichiers kit et recette"), _("Export a kit, import a recipe", "Exporter un kit, importer une recette"), () => go("car/files")),
    h("div", { class: "c-note warn" }, h("div", {}, h("b", {}, _("Beta, not tested on a real car.", "Bêta, pas testée sur une vraie voiture.")), " ", _("Open source and not affiliated with BYD. Every warning light always stays visible. Installing is off by default (expert switch).", "Open source, non affilié à BYD. Chaque voyant reste toujours visible. Installation désactivée par défaut (mode expert)."))))];
};

// ================= 2. Edit =================
PAGES["car/edit"] = function () {
  const stage = h("div", { class: "c-stage" }), side = h("div", { class: "c-side" }), under = h("div", {});
  let svg;
  const lightG = (id) => svg.querySelector('.light[data-id="' + id + '"]');
  const stepNow = () => (S.car.adv ? CT.step : 16); // Simple: a bigger step, the lights are small on the car screen
  function paintLights() {
    const bad = new Set(); problems().forEach(p => { bad.add(p.a); if (p.b) bad.add(p.b); });
    LIGHTS.forEach(l => { const g = lightG(l.id); g.setAttribute("transform", "translate(" + S.pos[l.id][0] + " " + S.pos[l.id][1] + ")"); g.classList.toggle("sel", CT.sel === l.id); g.classList.toggle("bad", bad.has(l.id)); });
  }
  function setPos(id, x, y) {
    const old = S.pos[id].slice(), pid = LIGHT[id].pair, oldP = pid && S.pos[pid].slice();
    S.pos[id] = [x, y]; if (pid) S.pos[pid] = [x, y];
    const bad = problems().filter(p => p.a === id || p.b === id || (pid && (p.a === pid || p.b === pid)));
    if (bad.length) { S.pos[id] = old; if (pid) S.pos[pid] = oldP; CT.msg = { p: bad[0] }; announce(msgText()); return false; }
    CT.msg = null; save(); return true;
  }
  function nudge(dx, dy) {
    const id = CT.sel, k = stepNow(), before = snapNow(), now = Date.now();
    if (setPos(id, S.pos[id][0] + dx * k, S.pos[id][1] + dy * k)) { if (now - hist.last > 800) pushHist(before); hist.last = now; }
    paintAll();
  }
  function paintSide() {
    const l = LIGHT[CT.sel], i = LIGHTS.indexOf(l), ic = iconOf(l.id), lib = ic && ic.split(":")[0], pad = (k, dx, dy) => h("button", { class: "c-btn", "aria-label": { up: _("Up", "Haut"), down: _("Down", "Bas"), left: _("Left", "Gauche"), right: _("Right", "Droite") }[k], onclick: () => nudge(dx, dy) }, cico(k));
    const sel = (d) => () => { CT.sel = LIGHTS[(i + d + LIGHTS.length) % LIGHTS.length].id; CT.msg = null; paintAll(); };
    setKids(side, ...[
      tile(h("div", { class: "c-row" }, h("span", { class: "c-thumb" }, miniSvg(lib, l.id, "normal", COLORS[l.c], 38)), h("div", { class: "c-col t2" }, h("h2", {}, nm(l.id)),
        h("span", { class: "c-sub" }, l.pair ? _("Shares its place with ", "Partage sa place avec ") + nm(l.pair) : (S.car.adv ? "x " + S.pos[l.id][0] + ", y " + S.pos[l.id][1] : _("Always shown", "Toujours affiché"))))),
        h("div", { class: "c-stepper", css: { marginTop: "8px" } }, h("button", { class: "c-btn", "aria-label": _("Previous light", "Voyant précédent"), onclick: sel(-1) }, cico("left")), h("span", { class: "c-sub" }, (i + 1) + " / " + LIGHTS.length), h("button", { class: "c-btn", "aria-label": _("Next light", "Voyant suivant"), onclick: sel(1) }, cico("right")))),
      h("div", { class: "c-pad" }, h("span"), pad("up", 0, -1), h("span"), pad("left", -1, 0),
        h("button", { class: "c-btn", "aria-label": _("Back to its place", "Remettre en place"), onclick: () => { const b = snapNow(); groupOf(l.id).forEach(k => { S.pos[k] = LIGHT[k].p.slice(); }); pushHist(b); CT.msg = null; save(); paintAll(); } }, cico("undo")),
        pad("right", 1, 0), h("span"), pad("down", 0, 1), h("span")),
      S.car.adv ? h("div", { class: "c-seg" }, [1, 8, 32].map(k => h("button", { "aria-pressed": CT.step === k, onclick: () => { CT.step = k; paintSide(); } }, k + " px"))) : null,
      h("button", { class: "c-btn pri blk", onclick: () => { S.pick.light = l.id; S.pick.sel = null; S.pick.pending = {}; S.pick.fn = "own"; CT.lib = "all"; go("car/icon"); } }, _("Change icon…", "Changer l'icône…"))].filter(Boolean));
  }
  function paintUnder() {
    const ps = problems(), by = (k) => ps.filter(p => p.k === k).length === 0;
    setKids(under, h("div", { class: "c-tool" },
      h("button", { class: "c-btn sm", disabled: !hist.u.length, onclick: undo }, cico("undo"), _("Undo", "Annuler")), h("button", { class: "c-btn sm", disabled: !hist.r.length, onclick: redo }, _("Redo", "Rétablir")),
      h("button", { class: "c-btn sm", onclick: () => { pushHist(snapNow()); S.pos = defPos(); CT.msg = null; save(); paintAll(); } }, _("Original places", "Places d'origine")),
      S.car.adv ? h("button", { class: "c-btn sm", "aria-pressed": S.night, onclick: () => { S.night = !S.night; save(); render(); } }, _("Night view", "Vue de nuit")) : null, h("span", { class: "c-sp" }),
      h("button", { class: "c-btn pri", onclick: () => { CT.ap = { st: "idle", prog: 0, src: "local" }; go("car/apply"); } }, _("Apply…", "Appliquer…"))),
      CT.msg ? h("div", { class: "c-note ko c-under-msg", role: "alert" }, h("div", {}, h("b", {}, _("Not possible. ", "Impossible. ")), msgText())) : h("ul", { class: "c-checks c-chk2" }, tick(true, _(`All ${LIGHTS.length} lights kept`, `Les ${LIGHTS.length} voyants conservés`)), tick(by("bounds"), _("Everything on screen", "Tout est à l'écran")),
        tick(by("centre"), _("Speed and gear area clear", "Zone vitesse et rapport libre")), tick(by("close"), _("No light too close", "Aucun voyant trop près"))));
  }
  function paintAll() { paintLights(); paintSide(); paintUnder(); }
  refresh = paintAll;
  svg = clusterSvg({ night: S.night, zones: S.car.adv, interactive: false });
  stage.append(svg);
  svg.addEventListener("pointerdown", (ev) => { // a finger drag; an impossible drop goes back to where the light was
    const g = ev.target.closest && ev.target.closest(".light"); if (!g) return;
    const id = g.dataset.id, pid = LIGHT[id].pair, ctm = svg.getScreenCTM().inverse(), pt = svg.createSVGPoint();
    const inv = (q) => q.a === id || q.b === id || (pid && (q.a === pid || q.b === pid));
    pt.x = ev.clientX; pt.y = ev.clientY; const p0 = pt.matrixTransform(ctm), start = S.pos[id].slice(), before = snapNow();
    CT.sel = id; CT.msg = null; g.setPointerCapture(ev.pointerId); paintAll();
    let moved = false;
    const move = (e) => {
      pt.x = e.clientX; pt.y = e.clientY; const p = pt.matrixTransform(ctm);
      const x = Math.round(start[0] + p.x - p0.x), y = Math.round(start[1] + p.y - p0.y);
      if (x !== S.pos[id][0] || y !== S.pos[id][1]) moved = true;
      S.pos[id] = [x, y]; if (pid) S.pos[pid] = [x, y];
      const bad = problems().filter(inv); CT.msg = bad.length ? { p: bad[0] } : null;
      g.setAttribute("transform", "translate(" + x + " " + y + ")"); if (pid) lightG(pid).setAttribute("transform", "translate(" + x + " " + y + ")"); g.classList.toggle("bad", !!bad.length);
    };
    const up = () => {
      g.removeEventListener("pointermove", move); g.removeEventListener("pointerup", up); g.removeEventListener("pointercancel", up);
      const bad = problems().filter(inv);
      if (bad.length) { CT.msg = { p: bad[0], back: 1 }; S.pos[id] = start; if (pid) S.pos[pid] = start.slice(); announce(msgText()); }
      else if (moved) { pushHist(before); CT.msg = null; save(); }
      paintAll();
    };
    g.addEventListener("pointermove", move); g.addEventListener("pointerup", up); g.addEventListener("pointercancel", up);
  });
  paintAll();
  return h("div", { class: "c-edit" }, h("div", {}, stage, under), side);
};

// ================= 3. Change icon (all-states check) =================
const CLIB = { plain: ["Plain", "Simple"], mdi: ["Material", "Material"], road: ["Roadside", "Roadside"], soft: ["Soft", "Soft"] };
PAGES["car/icon"] = function () {
  refresh = render;
  const P = S.pick, light = LIGHT[P.light], col = COLORS[light.c], sel = P.sel && ICON[P.sel];
  const list = ICONS.filter(i => i.fn === light.id && (CT.lib === "all" || i.lib === CT.lib));
  const stLabel = (s) => L(STATE_LABEL[s]);
  const grp = groupOf(P.light), partner = light.pair && LIGHT[light.pair];
  const pending = (id) => (id === P.light ? sel : P.pending[id] && ICON[P.pending[id]]);
  const okFor = (id) => { const ic = pending(id); return ic ? iconDone(ic) : (S.icons[id] != null); };
  const allOk = grp.every(okFor) && !!sel && iconDone(sel);
  const total = grp.reduce((n, id) => n + LIGHT[id].st.length, 0);
  const got = grp.reduce((n, id) => { const ic = pending(id); return n + (ic ? LIGHT[id].st.filter(s => ic.have.includes(s)).length : (S.icons[id] ? LIGHT[id].st.length : 0)); }, 0);
  const rows = (id, ic) => LIGHT[id].st.map(s => { const ok = ic && ic.have.includes(s);
    return h("div", { class: "c-st" + (ok ? "" : " ko") }, h("span", {}, stLabel(s)), h("span", { class: "c-box" }, marker(40)), h("span", { "aria-hidden": "true" }, "→"),
      h("span", { class: "c-box" }, ok ? miniSvg(ic.lib, ic.fn, s, COLORS[LIGHT[id].c], 40) : h("span", { class: "c-miss" }, _("Missing", "Manquant"))), h("span", { class: "t" }, ok ? "✓ " + _("Ready", "Prêt") : "✗ " + _("Missing", "Manquant"))); });
  const safetyNote = SAFETY.indexOf(light.id) >= 0 ? h("div", { class: "c-note warn" }, h("div", {}, h("b", {}, _("Safety symbol. ", "Symbole de sécurité. ")), _("A real build would lock or flag any change to it. Community icons are declared ISO-style by their author, not checked.", "Une vraie version verrouillerait ou signalerait tout changement. Les icônes de la communauté sont déclarées de style ISO par leur auteur, non vérifiées."))) : null;
  const head = h("div", { class: "c-rowh" }, h("span"), h("span", {}, _("Original", "Original")), h("span"), h("span", {}, _("Your icon on the car", "Votre icône sur la voiture")));
  const use = () => { const b = snapNow(); grp.forEach(id => { const ic = pending(id); if (ic && iconDone(ic)) S.icons[id] = ic.id; }); pushHist(b); P.pending = {}; P.sel = null; save(); CT.toast = _("Icon applied to the design. Undo is available.", "Icône ajoutée à la création. Annuler est disponible."); go("car/edit"); };
  const original = () => { const b = snapNow(); grp.forEach(id => { delete S.icons[id]; }); pushHist(b); P.pending = {}; P.sel = null; save(); CT.toast = _("The original icon is kept.", "L'icône d'origine est conservée."); go("car/edit"); };
  const icTile = (ic) => h("button", { class: "c-ic", "aria-pressed": P.sel === ic.id, onclick: () => { P.sel = ic.id; render(); } }, h("span", { class: "c-thumb lg" }, miniSvg(ic.lib, ic.fn, "normal", col, 44)),
    h("span", {}, h("b", {}, L(LIBS[ic.lib].n)), h("span", { class: "c-sub" }, iconDone(ic) ? "✓ " + _("Complete", "Complet") : LIGHT[ic.fn].st.filter(s => ic.have.includes(s)).length + " " + _("of", "sur") + " " + LIGHT[ic.fn].st.length + " " + _("pictures", "images")),
      LIBS[ic.lib].off ? null : h("span", { class: "c-sub" }, _("Community, not checked", "Communauté, non vérifié"))));
  const left = h("div", { class: "c-lib" }, h("div", { class: "c-chips" }, h("button", { class: "c-chip", "aria-pressed": CT.lib === "all", onclick: () => { CT.lib = "all"; render(); } }, _("All", "Toutes")),
    Object.keys(LIBS).map(k => h("button", { class: "c-chip", "aria-pressed": CT.lib === k, onclick: () => { CT.lib = k; render(); } }, L(CLIB[k])))),
    h("div", { class: "c-tiles" }, h("button", { class: "c-ic", onclick: original }, h("span", { class: "c-thumb lg" }, marker(44)), h("span", {}, h("b", {}, _("Keep the original", "Garder l'original")), h("span", { class: "c-sub" }, _("The icon your car has", "L'icône de votre voiture")))), list.map(icTile)));
  const pane = h("div", { class: "c-pane" }, safetyNote, tile(h("h2", {}, _(`Check “${L(light.n)}”`, `Contrôle « ${L(light.n)} »`)),
    sel ? [h("p", { class: "c-sub" }, L(LIBS[sel.lib].n) + " · " + _("by", "par") + " " + LIBS[sel.lib].by + " · " + LIBS[sel.lib].lic), head, rows(light.id, sel)] : h("p", { class: "c-sub", css: { marginTop: "8px" } }, _("Pick an icon to check it against every picture the car can show.", "Choisissez une icône pour la comparer à chaque image que la voiture peut afficher.")),
    partner ? h("div", { class: "c-partner" }, h("h3", {}, _(`${L(partner.n)}: same place on the cluster, needs an icon too`, `${L(partner.n)} : même place sur le combiné, il faut aussi une icône`)),
      pending(partner.id) ? [head, rows(partner.id, pending(partner.id))] : h("p", { class: "c-sub" }, S.icons[partner.id] ? _("Already has a custom icon.", "A déjà une icône personnalisée.") : _("No icon chosen yet.", "Aucune icône choisie pour l'instant.")),
      h("button", { class: "c-btn sm", css: { marginTop: "6px" }, onclick: () => { if (sel) P.pending[light.id] = sel.id; P.light = partner.id; P.sel = P.pending[partner.id] || null; P.fn = "own"; render(); } }, _(`Choose icon for ${L(partner.n)}…`, `Choisir l'icône de ${L(partner.n)}…`))) : null),
    h("div", { class: "c-row" }, h("div", { class: "c-col t2", css: { flex: 1 } }, h("b", {}, !sel ? _("No icon picked yet", "Aucune icône choisie") : allOk ? _("All pictures ready", "Toutes les images sont prêtes") : _(`${got} of ${total} pictures ready`, `${got} image(s) prête(s) sur ${total}`)),
      h("span", { class: "c-sub" }, allOk ? _("Colours still come from the car.", "Les couleurs viennent toujours de la voiture.") : _("An icon is used only when it has every picture.", "Une icône n'est utilisée que si elle a toutes les images."))),
      h("button", { class: "c-btn pri xl", disabled: !allOk, onclick: use }, partner ? _("Use these icons", "Utiliser ces icônes") : _("Use this icon", "Utiliser cette icône"))));
  return h("div", { class: "c-pick" }, left, pane);
};

// ================= 3b. Ready-made themes =================
function presetOf(lib) { // icons of one library, only where every state is there (and both lights of a shared place)
  const out = {};
  LIGHTS.forEach(l => { const ic = ICON[lib + ":" + l.id], pr = l.pair && ICON[lib + ":" + l.pair]; if (ic && iconDone(ic) && (!l.pair || (pr && iconDone(pr)))) out[l.id] = lib + ":" + l.id; });
  return out;
}
PAGES["car/themes"] = function () {
  refresh = render;
  const take = (icons, name) => { const b = snapNow(); S.icons = icons; pushHist(b); save(); CT.toast = _(`“${name}” is loaded in the editor. Check it, then apply. Undo is available.`, `« ${name} » est chargé dans l'éditeur. Vérifiez, puis appliquez. Annuler est disponible.`); go("car/edit"); };
  const card = (title, by, icons, note) => { const ids = Object.keys(icons), n = ids.length;
    return h("button", { class: "c-act col", onclick: () => take(icons, title) },
      h("span", { class: "c-wrap tight" }, ids.slice(0, 6).map(id => h("span", { class: "c-thumb sm" }, miniSvg(icons[id].split(":")[0], id, "normal", COLORS[LIGHT[id].c], 22)))),
      h("span", {}, h("b", {}, title), h("span", { class: "c-sub" }, by), h("span", { class: "c-sub" }, n ? _(`${n} of ${LIGHTS.length} lights get a new icon`, `${n} voyants sur ${LIGHTS.length} reçoivent une nouvelle icône`) : _("Every light keeps its original icon", "Chaque voyant garde son icône d'origine")), note ? h("span", { class: "c-sub" }, note) : null)); };
  return [h("p", { class: "c-sub" }, _("A theme only changes icons that cover every state. Everything else keeps the original. You review it before it goes anywhere near the cluster.", "Un thème ne change que les icônes qui couvrent tous les états. Tout le reste garde l'original. Vous le vérifiez avant qu'il n'approche le combiné.")),
    h("div", { class: "c-grid3" }, card(_("Original look", "Aspect d'origine"), _("No change", "Aucun changement"), {}, null), card(L(LIBS.plain.n), LIBS.plain.by + " · " + LIBS.plain.lic, presetOf("plain"), null),
      card(L(LIBS.road.n), LIBS.road.by + " · " + LIBS.road.lic, presetOf("road"), _("Community, declared by its author, not checked", "Communauté, déclaré par son auteur, non vérifié")),
      card(L(LIBS.soft.n), LIBS.soft.by + " · " + LIBS.soft.lic, presetOf("soft"), _("Community, declared by its author, not checked", "Communauté, déclaré par son auteur, non vérifié")))];
};

// ================= 4. Apply =================
PAGES["car/apply"] = function () {
  refresh = render;
  const A = CT.ap, c = changes(), cur = nowTheme(), ok = fwOk(), exp = S.car.exp, valid = !problems().length, fresh = S.car.inst ? stateKey(S.car.inst) !== stateKey(cur) : c.moved + c.icons > 0;
  const steps = [_("Checking the theme", "Vérification du thème"), _("Building the theme file", "Construction du fichier de thème"), _("Writing it on the car", "Écriture sur la voiture"), _("Restarting the cluster display", "Redémarrage de l'affichage du combiné")];
  if (A.st === "run") {
    const t = () => { if (CT.ap.st !== "run") return; if (!inP() || !fwOk()) { CT.ap = { st: "stopped", prog: CT.ap.prog, src: A.src, why: inP() ? "fw" : "P" }; return render(); }
      CT.ap.prog += 5; if (CT.ap.prog >= 100) { carCommit(); CT.ap = { st: "done", prog: 100, src: A.src }; return render(); }
      const b = document.getElementById("cpb"), s = document.getElementById("cps"); if (b) b.style.width = CT.ap.prog + "%"; if (s) s.textContent = steps[Math.min(3, Math.floor(CT.ap.prog / 26))]; later(t, 130); };
    later(t, 130);
    return tile(h("h2", {}, _("Applying…", "Application…")), h("p", { class: "c-sub", id: "cps", role: "status", css: { margin: "8px 0" } }, steps[0]), h("div", { class: "c-prog" }, h("i", { id: "cpb", css: { width: A.prog + "%" } })), h("p", { class: "c-sub", css: { marginTop: "10px" } }, _("Keep the car in P. If it leaves P, this stops and nothing is changed.", "Gardez la voiture en P. Si elle quitte P, tout s'arrête sans rien modifier.")));
  }
  if (A.st === "done") return [h("div", { class: "c-note ok", role: "status" }, h("div", {}, h("h2", { css: { fontSize: "22px" } }, "✓ " + _("Done (simulated). On a real car the cluster restarts its display.", "Terminé (simulé). Sur une vraie voiture, le combiné redémarre son affichage.")),
      h("p", {}, A.src === "website" ? _("Applied for the website you allowed. ", "Appliqué pour le site que vous avez autorisé. ") : "", _("If anything looks wrong, use Back to the original. It is designed to work and is not proven on a real car yet.", "Si quelque chose semble anormal, utilisez Retour à l'original. Il est conçu pour fonctionner, pas encore prouvé sur une vraie voiture.")))),
    h("div", { class: "c-row" }, h("button", { class: "c-btn xl dng", onclick: () => { CT.dlg = "rollback"; render(); } }, cico("undo"), _("Back to the original", "Retour à l'original")), h("button", { class: "c-btn xl", onclick: () => go("car/home") }, _("Back to Cluster Studio", "Retour à Cluster Studio")))];
  const gates = h("ul", { class: "c-checks" }, tick(exp, _("Expert switch on", "Mode expert activé"), exp ? null : _("Off by default until going back is proven.", "Désactivé par défaut tant que le retour n'est pas prouvé.")), tick(ok, _("Car software supported", "Logiciel de la voiture pris en charge"), ok ? null : _("Unknown version: preview only, applying is off.", "Version inconnue : aperçu seulement, l'application est désactivée.")),
    tick(inP(), _("Car in P", "Voiture en P"), inP() ? null : _("Shift to P to apply.", "Passez en P pour appliquer.")), tick(valid, _("Layout is valid", "La disposition est valide")), tick(fresh, _("Something new to apply", "Quelque chose de nouveau à appliquer"), fresh ? null : _("Nothing differs from what is on the car.", "Rien ne diffère de ce qui est sur la voiture.")));
  const expSw = h("button", { class: "c-sw", role: "switch", "aria-checked": exp, onclick: () => { S.car.exp = !S.car.exp; save(); render(); } }, h("i"), _("Expert: allow installing on this car", "Expert : autoriser l'installation sur cette voiture"));
  const go_ = exp && ok && inP() && valid && fresh;
  return h("div", { class: "c-grid2", css: { flex: 1, alignItems: "start" } },
    tile(h("h2", {}, _("What will change", "Ce qui va changer")), h("ul", { class: "c-steps", css: { margin: "8px 0 10px", fontWeight: 600 } }, h("li", {}, nLights(c.moved)), h("li", {}, nIcons(c.icons)), h("li", {}, _(`All ${LIGHTS.length} lights kept`, `Les ${LIGHTS.length} voyants conservés`))),
      h("div", { class: "c-stage" }, clusterSvg({ night: true }))),
    h("div", { class: "c-col" }, tile(h("h2", { css: { marginBottom: "8px" } }, _("Before we start", "Avant de commencer")), gates, h("div", { css: { marginTop: "6px" } }, expSw)),
            A.st === "stopped" ? h("div", { class: "c-note ko", role: "alert" }, h("div", {}, h("b", {}, A.why === "fw" ? _("Stopped: car software unknown. ", "Arrêté : logiciel de la voiture inconnu. ") : _("Stopped: the car left P. ", "Arrêté : la voiture a quitté P. ")), _("Nothing was changed.", "Rien n'a été modifié."))) : null,
      h("button", { class: "c-btn pri xl blk", disabled: !go_, onclick: () => { CT.dlg = "apply"; render(); } }, _("Apply", "Appliquer"))));
};

// ================= 5. Link my phone or computer =================
PAGES["car/link"] = function () {
  refresh = render;
  const left = () => Math.max(0, 120 - Math.floor((Date.now() - CT.t0) / 1000)), s0 = left(), exp = s0 <= 0;
  const t = () => { const e = document.getElementById("ccd"); if (!e) return; const s = left(); if (s <= 0) return render(); e.textContent = cdText(s); const b = document.getElementById("ccb"); if (b) b.style.width = (s / 1.2) + "%"; later(t, 1000); };
  if (!exp) later(t, 1000);
  return h("div", { class: "c-grid2", css: { flex: 1, alignItems: "start" } },
    h("div", { class: "c-col" }, tile(h("h2", {}, _("Pairing code", "Code d'appairage")), h("div", { class: "c-big", "aria-label": CAR_CODE.split("").join(" "), css: { opacity: exp ? 0.35 : 1 } }, fmtCode(CAR_CODE)),
      exp ? h("p", { class: "c-sub lg" }, _("This code has expired.", "Ce code a expiré.")) : [h("div", { class: "c-prog", css: { height: "8px" } }, h("i", { id: "ccb", css: { width: (s0 / 1.2) + "%" } })), h("p", { class: "c-sub lg", css: { marginTop: "6px" } }, _("Valid for ", "Valable encore "), h("b", { id: "ccd" }, cdText(s0)), _(", works once.", ", ne sert qu'une fois."))],
      h("button", { class: "c-btn sm", css: { marginTop: "8px" }, onclick: () => { CT.t0 = Date.now(); CAR_CODE = CAR_CODE === "K7M2QX4P" ? "R4T9W6HN" : "K7M2QX4P"; render(); } }, _("New code", "Nouveau code"))),
      tile(h("h2", { css: { marginBottom: "6px" } }, _("Linked devices", "Appareils liés")),
        S.car.linked.length ? S.car.linked.map((d, i) => h("div", { class: "c-row", css: { minHeight: "56px" } }, h("div", { class: "c-col t0", css: { flex: 1 } }, h("b", {}, L(d.n)), h("span", { class: "c-sub" }, L(d.at))),
          h("button", { class: "c-btn sm dng", onclick: () => { S.car.linked.splice(i, 1); if (!S.car.linked.length && S.conn && S.conn.via === "tunnel") { S.conn = null; S.tun = { step: "idle" }; } save(); CT.toast = _("Access revoked. That device can no longer ask for changes.", "Accès retiré. Cet appareil ne peut plus demander de changements."); render(); } }, _("Revoke", "Révoquer"))))
          : h("p", { class: "c-sub" }, _("No device linked yet.", "Aucun appareil lié pour l'instant.")))),
    tile(h("h2", { css: { marginBottom: "8px" } }, _("How to link", "Comment lier")), h("ol", { class: "c-steps" },
      h("li", {}, _("On your phone or computer, join your own private tunnel.", "Sur votre téléphone ou ordinateur, rejoignez votre propre tunnel privé.")),
      h("li", {}, _("Open the Cluster Theme Studio website.", "Ouvrez le site Cluster Theme Studio.")),
      h("li", {}, _("Choose “Connected through my tunnel” and enter this code.", "Choisissez « Connecté par mon tunnel » et saisissez ce code.")),
      h("li", {}, _("Allow it on this screen when the car asks.", "Autorisez-le sur cet écran quand la voiture le demande."))),
      h("p", { class: "c-sub", css: { marginTop: "10px" } }, _("Your car's files are never sent anywhere. The website never gets them.", "Les fichiers de votre voiture ne sont jamais envoyés. Le site ne les reçoit jamais."))));
};

// ================= 6. Kit and recipe files =================
const RMETA = { format: "cluster-recipe", version: 1, target: { model: CAR_MODEL } };
const RFILES = [
  { f: "recipe-from-website.json", kb: 2, r: Object.assign({ layout: { turnL: { dx: -60, dy: 0 } }, icons: { abs: { library: "plain", icon: "abs" }, esc: { library: "road", icon: "esc" }, seatBelt: { library: "road", icon: "seatBelt" } } }, RMETA) },
  { f: "recipe-material-abs.json", kb: 2, r: Object.assign({ layout: {}, icons: { abs: { library: "mdi", icon: "abs" } } }, RMETA) },
  { f: "recipe-too-close.json", kb: 2, r: Object.assign({ layout: { laneAssist: { dx: 60, dy: 0 } }, icons: {} }, RMETA) },
  { f: "notes.txt", kb: 1, r: null },
];
function checkRecipe(f) { // each step stops at the first problem, in plain words
  const out = [], r = f.r, step = (ok, t, d) => { out.push({ ok, t, d }); return ok; };
  if (!step(!!r && typeof r === "object", _("Readable recipe", "Recette lisible"), _(`“${f.f}” is not a cluster recipe. Nothing was read.`, `« ${f.f} » n'est pas une recette de combiné. Rien n'a été lu.`))) return { out };
  if (!step(r.format === "cluster-recipe" && r.version === 1, _("Known recipe version", "Version de recette connue"), _("This recipe was made by a newer or different tool.", "Cette recette vient d'un outil plus récent ou différent."))) return { out };
  if (!step(r.target.model === CAR_MODEL, _(`Made for this car (${CAR_MODEL})`, `Faite pour cette voiture (${CAR_MODEL})`), _("It was made for another model.", "Elle a été faite pour un autre modèle."))) return { out };
  const pos = defPos(), ids = Object.keys(r.layout);
  ids.forEach(id => { if (LIGHT[id]) pos[id] = [LIGHT[id].p[0] + r.layout[id].dx, LIGHT[id].p[1] + r.layout[id].dy]; });
  const ps = problems(pos);
  if (!step(ids.every(id => LIGHT[id]) && !ps.length, _("Layout is valid, every light kept", "Disposition valide, tous les voyants conservés"), ps.length ? say(ps[0]) : _("It names a light this car does not have.", "Elle cite un voyant que cette voiture n'a pas."))) return { out };
  const icons = {}; let bad = null;
  Object.keys(r.icons).forEach(id => { const q = r.icons[id], ic = ICON[q.library + ":" + q.icon];
    if (!bad) { if (!ic || !LIGHT[id] || q.icon !== id) bad = _("An icon does not match the light it replaces.", "Une icône ne correspond pas au voyant qu'elle remplace.");
      else if (!iconDone(ic)) bad = _(`${nm(id)}: this icon is missing a picture (${LIGHT[id].st.filter(s => !ic.have.includes(s)).map(s => L(STATE_LABEL[s])).join(", ")}). All states or nothing.`, `${nm(id)} : il manque une image à cette icône (${LIGHT[id].st.filter(s => !ic.have.includes(s)).map(s => L(STATE_LABEL[s])).join(", ")}). Tous les états ou rien.`);
      else if (LIGHT[id].pair && !r.icons[LIGHT[id].pair]) bad = _(`${nm(id)} and ${nm(LIGHT[id].pair)} share one place: give both an icon.`, `${nm(id)} et ${nm(LIGHT[id].pair)} partagent une place : donnez une icône aux deux.`);
      else icons[id] = ic.id; } });
  if (!step(!bad, _("Every icon covers every state", "Chaque icône couvre tous les états"), bad)) return { out };
  return { out, pos, icons };
}
PAGES["car/files"] = function () {
  refresh = render;
  const E = CT.exp, res = CT.imp != null ? checkRecipe(RFILES[CT.imp]) : null, valid = res && res.pos;
  const load = () => { const b = snapNow(); S.pos = res.pos; S.icons = res.icons; pushHist(b); save(); CT.toast = _("Recipe loaded in the editor. Check it, then apply.", "Recette chargée dans l'éditeur. Vérifiez, puis appliquez."); go("car/edit"); };
  return h("div", { css: { display: "grid", gridTemplateColumns: "440px 1fr", gap: "12px", flex: 1, minHeight: 0 } },
    tile(h("h2", {}, _("Export my theme kit", "Exporter mon kit de thème")), h("p", { class: "c-sub", css: { margin: "6px 0 10px" } }, _("A small file made on this car: model, software class, and the index of your own theme file. Open it on the website when you cannot link by tunnel.", "Un petit fichier fait sur cette voiture : modèle, classe de logiciel et index de votre propre fichier de thème. Ouvrez-le sur le site si vous ne pouvez pas lier par tunnel.")),
      h("div", { class: "c-seg" }, [["usb", _("USB drive", "Clé USB")], ["phone", _("Phone", "Téléphone")]].map(o => h("button", { "aria-pressed": CT.dest === o[0], onclick: () => { CT.dest = o[0]; CT.exp = null; render(); } }, o[1]))),
      h("button", { class: "c-btn pri blk", css: { marginTop: "10px" }, onclick: () => { CT.exp = { dest: CT.dest }; render(); } }, cico("files"), _("Export my theme kit", "Exporter mon kit de thème")),
      E ? h("div", { class: "c-note ok", role: "status", css: { marginTop: "10px" } }, h("div", {}, h("b", {}, "✓ cluster-kit-seal.zip"), " ", E.dest === "usb" ? _("saved to the USB drive (3 KB).", "enregistré sur la clé USB (3 Ko).") : _("ready to share with your phone (3 KB).", "prêt à partager avec votre téléphone (3 Ko)."), " ", _("Nothing was sent to the internet.", "Rien n'a été envoyé sur internet."))) : null),
    tile(h("h2", {}, _("Import a recipe", "Importer une recette")), h("p", { class: "c-sub", css: { margin: "4px 0 8px" } }, _("Made on the website. The car checks it again before it touches anything.", "Faite sur le site. La voiture la revérifie avant de toucher à quoi que ce soit.")),
      h("div", { css: { display: "grid", gridTemplateColumns: "300px 1fr", gap: "12px", alignItems: "start" } },
        h("div", { class: "c-list" }, RFILES.map((f, i) => h("button", { class: "c-file", "aria-pressed": CT.imp === i, onclick: () => { CT.imp = i; render(); } }, h("span", { class: "c-ico", css: { width: "36px", height: "36px", borderRadius: "10px" } }, cico("files")), h("span", {}, f.f, h("span", { class: "c-sub", css: { display: "block" } }, f.kb + " " + _("KB · USB drive", "Ko · clé USB")))))),
        res ? h("div", { class: "c-col", role: "status" }, h("ul", { class: "c-checks" }, res.out.map(x => tick(x.ok, x.t, x.ok ? null : x.d))),
          valid ? h("button", { class: "c-btn pri blk", onclick: load }, _("Load into the editor", "Charger dans l'éditeur")) : h("p", { class: "c-sub" }, _("Nothing was changed.", "Rien n'a été modifié.")))
          : h("p", { class: "c-sub" }, _("Pick a file to see its check.", "Choisissez un fichier pour voir son contrôle.")))));
};
