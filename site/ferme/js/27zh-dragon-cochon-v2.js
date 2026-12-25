'use strict';
/* LE DRAGON COCHON REFAIT (25/12/2026, « y'a rien a refaire en dehors du boss Dragon Cochon », Mathieu). Modele et gestes faits a la main dans Blender (blender/dragon-cochon-v4/), avec
   le rendu de notre style (27zb). Choisi pas a pas avec lui : le Maitre de la fange, la boue sechee en fines ecailles sur l'echine et les pattes, le corps rose, de toutes petites
   ailes de dragon en peau de cochon (les ailes blanches et l'aureole, essayees le meme soir, ont ete retirees : « on arrive pas a avoir un rendu propre »). Charge seulement sur le compte de Mathieu (P12_LA) ; dans l'Arene dev, on peut revenir a l'ancien.
   Rien ne change au combat : memes degats, memes portees, memes zones, memes delais, meme vitesse, meme hauteur. Le Dragon Cochon TITAN de l'ile garde l'ancien modele (27q, 27w).
   Ce qui change a l'oeil : ses gros coups, son envol et son bain sont joues par tout son corps, les sabots au sol (avant, le code penchait et enfoncait le modele). */
if (P12_LA && window.ELANCES12 && typeof choisirVersionCo === 'function' && MONSTRES.dragonCochon) {
const { EL_MODELE } = window.ELANCES12, VERSION_DK = '20261225b', CLE_DK = 'dragon-cochon-v4', DKO = MONSTRES.dragonCochon, K_DK = 4.0 / 2.664, RECUL_DK = 0.15; /* (4,0 : la hauteur de l'ancien ; RECUL_DK : son groin depasse autant devant lui que celui de l'ancien) */
const DK = { type: 'dragonCochonV2', modele: CLE_DK, n: 'dragon-cochon', h: 4.0, h0: 2.664, teinte: '#d8a070', lames: [], depart: ['tete', [0, 0.86, 2.55]],
  impacts: { coup_1: 0.36, coup_2: 0.5, coup_3: 0.34, envol_1: 1.3, sort_1: 0.5, seisme_1: 1.5, charge_1: 1.45, bain_1: 1.0, rugir_1: 0.34 } };
const dcV2 = (mo) => !!(mo && mo.d && mo.d.modele === CLE_DK), COUP_DK = { groin: 'coup_1', pietine: 'coup_2', queue: 'coup_3' };
EL_MODELE[CLE_DK] = DK; SQUELETTES_A_CHARGER.push([CLE_DK, 'assets/modeles/jeu/dragon-cochon-v4.glb?f=' + VERSION_DK, DK.h]); VITESSE_FAMILLE[CLE_DK] = 1.0; ALLURE_MAX_PAR[CLE_DK] = 2.0;
ALLURES[CLE_DK] = { marche: 0.739 * K_DK, course: 2.237 * K_DK }; /* (la vitesse de ses appuis, blender/dragon-cochon-v4/gestes.py : ils ne glissent pas) */
{ const ch = chargerSquelette; chargerSquelette = async function (nom, url, h) { await ch(nom, url, h); const M = MODELES[nom]; if (nom !== CLE_DK || !M || M.userData.reculDk) return; M.children.forEach((c) => { c.position.z -= RECUL_DK; }); M.userData.reculDk = true; }; }

/* ---------------- SES GESTES ----------------
   Un geste cale sur l'instant ou le sort tombe (dans), puis la fin du geste a sa vraie vitesse. Il ne retient jamais le boss : s'il repart, sa marche reprend */
function jouerDk(mo, nom, dans, fondu) { const an = mo.m && mo.m.userData.anim, a = an && jouerAnim(an, nom, fondu || 0.12); if (!a) return null; const D = a.getClip().duration, t1 = DK.impacts[nom], ts = Math.max(0.45, Math.min(2.4, t1 / Math.max(0.05, dans))), c0 = combat; a.time = 0; a.timeScale = ts;
  const g = mo.geste = { t: 0, d: dans + Math.max(0.1, (D - t1) / 1.1 - 0.1), ts, sortDk: true }; let t = 0; effets.push((dt) => { t += dt; if (combat !== c0 || mo.geste !== g || an.cour !== nom) return true; if (t < dans) return false; a.timeScale = 1.1; return true; }); return a; }
const CLIP_SORT_DK = { sort: 'sort_1', charge: 'charge_1', bond: 'charge_1', seisme: 'seisme_1', rugir: 'rugir_1' };
{ const gs = gesteSort; gesteSort = function (mo, fam, dans) { if (!dcV2(mo)) return gs(mo, fam, dans); if (!mo.m || !mo.m.userData.anim || (mo.geste && !mo.geste.coup && !mo.geste.sortDk)) return; jouerDk(mo, CLIP_SORT_DK[fam] || 'sort_1', dans || 0.5); }; }
/* contre un batiment : un de ses trois coups, pris juste avant l'impact ; les degats tombent tout de suite, comme avant */
{ const at = attaqueSquelette; attaqueSquelette = function (mo, fam, frapper) { if (!dcV2(mo)) return at(mo, fam, frapper); const an = mo.m && mo.m.userData.anim;
    if (an && !mo.geste) { const nom = piocher(an, 'coup'), a = jouerAnim(an, nom, 0.07); if (a) { const D = a.getClip().duration, k = 1.25; a.time = Math.max(0, DK.impacts[nom] - 0.16 * k); a.timeScale = k; mo.geste = { t: 0, d: (D - a.time) / k - 0.08, coup: true, ti: 0.16 }; } } frapper(); }; }

/* ---------------- SES TROIS GROS COUPS ----------------
   Memes durees, memes instants, memes portees que coupLourd (21-combat.js). Le groin : un petit bond en avant derriere ses defenses ; le pietinement : il se cabre et retombe ; la queue :
   il saute et tourne sur lui-meme, la queue rase tout autour */
{ const cl = coupLourd; coupLourd = function (mo, portee, frapper) { if (!dcV2(mo) || !mo.m.userData.anim) return cl(mo, portee, frapper);
    const c0 = combat, L = mo.d.coups, g = L[(mo.coupN = (mo.coupN || 0) + 1) % L.length], G = GESTES_LOURDS[g], k = Math.max(1, (mo.haut || 3) / 3.2), av = (mo.d.ombre || 2) * 0.5, an = mo.m.userData.anim, nom = COUP_DK[g], a = jouerAnim(an, nom, 0.08);
    let t = 0, tape = false; mo.frappe = 0; if (a) { a.time = 0; a.timeScale = 1; mo.geste = { t: 0, d: a.getClip().duration - 0.06, coup: true, ti: G.imp, lourdDk: true }; }
    const devant = (r) => ({ x: mo.x + Math.sin(mo.ry) * r, z: mo.z + Math.cos(mo.ry) * r }), fin = () => { mo.elanB = 0; mo.hop = 0; mo.tourne = 0; };
    effets.push((dt) => { t += dt; if (combat !== c0 || c0.fin || mo.etat !== 'actif') { fin(); return true; } const u = Math.min(1, t / G.d);
      if (g === 'groin') { const a1 = Math.min(1, Math.max(0, (t - 0.24) / 0.12)), a2 = Math.min(1, Math.max(0, (t - 0.4) / 0.2)), e = a1 * a1 * (1 - a2 * a2 * (3 - 2 * a2)); mo.elanB = 1.15 * k * e; mo.hop = 0.16 * k * Math.sin(Math.min(1, Math.max(0, (t - 0.24) / 0.14)) * Math.PI) + 0.09 * k * Math.sin(a2 * Math.PI); }
      else if (g === 'queue') { const e = u * u * (3 - 2 * u); mo.tourne = e * Math.PI * 2; mo.hop = 0.22 * k * Math.sin(u * Math.PI);
        if (u > 0.2 && u < 0.8 && Math.random() < dt * 20) { const b = mo.ry + mo.tourne + Math.PI, q = { x: mo.x + Math.sin(b) * av * 1.3, z: mo.z + Math.cos(b) * av * 1.3 }; poussiere(q.x, solA(q.x, q.z), q.z, 2, 0.5, '#d8c6a0'); } }
      if (!tape && t >= G.imp) { tape = true; const q = devant(g === 'queue' ? 0 : av * 1.2), y = solA(q.x, q.z);
        if (g === 'groin') { secousse(0.07, 0.14); poussiere(q.x, y, q.z, 8, 0.9, '#d8c6a0'); emettre(FX_LUM, 1, { x: q.x, y: y + 1.6 * k, z: q.z, vie: [0.1, 0.14], taille: [1.4, 2.2], c: ['#ffffff', '#ffe2a0'], a: 0.7, entree: 0.01 }); }
        else if (g === 'pietine') { secousse(0.16, 0.3); onde(q.x, y, q.z, 3.2, '#c9b28a', 0.45, 0.85); poussiere(q.x, y, q.z, 12, 1.4, '#d8c6a0'); mottes(q.x, y, q.z, 8, 1); }
        else { secousse(0.06, 0.12); onde(mo.x, solA(mo.x, mo.z), mo.z, av * 2.4, '#d8c6a0', 0.35, 0.6); }
        const p = paysanMesh.position; if (Math.hypot(p.x - mo.x, p.z - mo.z) <= portee + 1.0) frapper(); }
      if (t >= G.d) { fin(); return true; } return false; }); }; }

/* ---------------- SON ENVOL ----------------
   Meme trajet et memes temps que volDragon : il se tasse, saute, plane au-dessus de toi, bascule et pique. Le corps bascule dans son geste, il ne s'enfonce plus dans le sol en retombant */
function croutesDk(x, y, z, n) { emettre(FX_VIF, n, { x, y, z, r: 1.0, v: [0, 1.6, 0], dv: 2.2, vie: [0.5, 0.9], taille: [0.2, 0.09], c: ['#a87a4a', '#8c6038', '#bd8e58'], a: 1, grav: 9 }); } /* (des croutes de boue seche sautent de son dos) */
{ const vd = volDragon; volDragon = function (mo, x0, z0, cx, cz, EB, R, ombre) { const an = mo.m && mo.m.userData.anim, a = dcV2(mo) && an && jouerAnim(an, 'envol_1', 0.1); if (!a) return vd(mo, x0, z0, cx, cz, EB, R, ombre);
    const c0 = combat, tE = EB * 0.32, tM = EB * 0.34, tP = EB * 0.2, tC = EB - tE - tM - tP, H = 6; let t = 0, parti = false; a.time = 0; a.timeScale = DK.impacts.envol_1 / EB; mo.geste = { t: 0, d: EB + 0.45, sortDk: true };
    effets.push((dt) => { t += dt; if (combat !== c0 || c0.fin || mo.etat !== 'actif') { mo.hop = 0; jeter(ombre); return true; }
      if (t < tE) { mo.hop = 0; mo.ry = Math.atan2(cx - mo.x, cz - mo.z); if (Math.random() < dt * 8) poussiere(mo.x, solA(mo.x, mo.z), mo.z, 3, 1, '#d8c6a0'); }
      else if (t < tE + tM) { const k = (t - tE) / tM, e = 1 - (1 - k) * (1 - k); if (!parti) { parti = true; secousse(0.08, 0.2); poussiere(x0, solA(x0, z0), z0, 16, 1.6, '#d8c6a0'); mottes(x0, solA(x0, z0), z0, 8, 1.1); croutesDk(x0, solA(x0, z0) + 2.4, z0, 9); } mo.x = x0 + (cx - x0) * e; mo.z = z0 + (cz - z0) * e; mo.hop = H * e; }
      else if (t < tE + tM + tP) { const k = (t - tE - tM) / tP; mo.x = cx; mo.z = cz; mo.hop = H + Math.sin(k * Math.PI) * 0.35; }
      else { const k = Math.min(1, (t - tE - tM - tP) / tC); mo.hop = H * (1 - k * k); }
      const o = Math.min(1, t / EB); ombre.scale.setScalar(Math.max(0.01, R * (0.2 + 0.8 * o))); ombre.material.opacity = 0.15 + 0.45 * o;
      if (t < EB) return false; mo.hop = 0; if (mo.geste) a.timeScale = 1.05; croutesDk(mo.x, solA(mo.x, mo.z) + 2.0, mo.z, 7); jeter(ombre); return true; }); }; }

/* ---------------- SON BAIN DE BOUE ----------------
   Il se couche, se roule et s'ebroue comme un chien mouille : la boue gicle de son dos quand le bain jaillit (avant, le code le dressait et l'enfoncait, sans geste) */
{ const ps = prepaSeisme; prepaSeisme = function (mo, x0, z0, R, duree) { if (!dcV2(mo) || !mo.m.userData.anim) return ps(mo, x0, z0, R, duree); const a = jouerDk(mo, 'bain_1', duree, 0.14), g = mo.geste, c0 = combat, y = solA(x0, z0), BOUE = ['#5a3a1e', '#7a5230', '#9a7650']; let t = 0, tic = 0, gicle = 0;
    effets.push((dt) => { t += dt; if (combat !== c0 || c0.fin || mo.etat !== 'actif') return true; const k = Math.min(1, t / duree);
      if (k < 1 && (tic -= dt) <= 0) { tic = 0.12 - 0.07 * k; secousse(0.03 + 0.1 * k, 0.15); const b = Math.random() * 6.283, r = Math.sqrt(Math.random()) * R * 0.95; emettre(FX_VIF, 2, { x: x0 + Math.cos(b) * r, y: y + 0.1, z: z0 + Math.sin(b) * r, r: 0.2, v: [0, 2.5 + 2 * k, 0], dv: 1, vie: [0.4, 0.7], taille: [0.12, 0.06], c: ['#8e7a5e', '#6a5a44'], a: 1, grav: 9 }); }
      if (t > duree * 0.62 && a && mo.geste === g && (gicle -= dt) <= 0) { gicle = 0.05; emettre(FX_VIF, 3, { x: mo.x, y: y + 2.1, z: mo.z, r: 1.0, v: [0, 2.2, 0], dv: 4.2, haut: true, vie: [0.4, 0.8], taille: [0.24, 0.1], c: BOUE, a: 1, grav: 10 }); } /* (il s'ebroue) */
      return t > duree + 0.45; }); }; }

/* ---------------- SA RAGE ----------------
   Le halo d'un boss en rage gonfle chaque piece du corps : ici, chaque ecaille etait cernee d'or, des griffures partout. Le corps marque sa place dans le pochoir de l'image, le halo ne
   se dessine qu'autour : une seule ligne de lumiere le long de la silhouette. Le meme soin pour tous ceux de notre style (Bworks, rats, Koulosse), faits eux aussi de nombreuses pieces */
const POCHOIR_DK = 7;
{ const ac = auraRageCorps; auraRageCorps = function (mo) { const avant = mo.aura; ac(mo); if (!mo.d || !EL_MODELE[mo.d.modele] || !mo.aura || mo.aura === avant) return; const an = mo.m.userData.anim; if (!an) return;
    an.peau.forEach((m) => { m.stencilWrite = true; m.stencilRef = POCHOIR_DK; m.stencilFunc = T.AlwaysStencilFunc; m.stencilZPass = T.ReplaceStencilOp; });
    mo.aura.forEach((k) => { k.material.stencilWrite = true; k.material.stencilRef = POCHOIR_DK; k.material.stencilFunc = T.NotEqualStencilFunc; }); }; }
{ const ep = eclatPeau; eclatPeau = function (mo, an, dt, rage) { if (!dcV2(mo) || !mo.enrage || mo.etat !== 'actif') return ep(mo, an, dt, rage); an.eclat = Math.max(0, (an.eclat || 0) - dt); const k = an.eclat / 0.16, g = 0.5 + 0.5 * Math.sin(performance.now() / 170); an.peau.forEach((m) => m.emissive.setRGB(0.10 + 0.07 * g + 0.16 * k, 0.015 + 0.012 * g + 0.03 * k, 0.01 * g + 0.02 * k)); }; } /* (sa peau rougeoie en battant, sans virer au blanc sous les coups) */

/* ---------------- CHAQUE IMAGE ---------------- */
{ const mj = majSquelette; majSquelette = function (mo, v, dt) { if (dcV2(mo) && mo.geste && mo.geste.sortDk && !(mo.bloqueT > 0) && (mo.vReel || 0) > 0.6) mo.geste = null; return mj(mo, v, dt); }; } /* (des qu'il repart, sa marche reprend : jamais de glissade) */

/* ---------------- LE CHOIX DE VERSION (Arene dev) ET SON PORTRAIT ---------------- */
let neuf = true; const poserDk = () => { if (!neuf) return; DKO.modele = CLE_DK; DKO.coupsSq = true; DKO.pencheSq = false; DKO.bondVolSq = true; DKO.gestes = Object.assign({}, DKO.gestes || {}, { charge: 'charge', seisme: 'seisme' }); };
const gestesV3 = DKO.gestes; poserDk();
{ const ap = appliquerCoV3; appliquerCoV3 = function () { ap(); if (!neuf) DKO.gestes = gestesV3; poserDk(); }; } /* (« Les cochons du Repaire » ne touche plus au Dragon Cochon tant que le nouveau est choisi) */
const ICONE_DK = DKO.icone; { const vue = () => (neuf ? 'dragon-cochon-v4' : ICONE_DK), poser = (o) => Object.defineProperty(o, 'icone', { get: vue, set: () => {}, enumerable: true, configurable: true }); poser(DKO); PALIERS.filter((P) => P.icone === ICONE_DK).forEach(poser); } /* (les fichiers des joueurs ne bougent pas) */
async function choisirVersionDk(v) { neuf = v === 'ecailles'; if (neuf) { toast('Chargement du nouveau Dragon Cochon…'); await chargerSquelettes([CLE_DK]); prechaufferSquelettes([CLE_DK]); } appliquerCoV3(); toast(neuf ? 'Dragon Cochon : notre style, les écailles de boue.' : 'Dragon Cochon : l’ancien.', 'or'); }
window.DCO_V2 = { DK, dcV2, choisirVersionDk, version: () => (neuf ? 'ecailles' : 'ancienne') };
}
