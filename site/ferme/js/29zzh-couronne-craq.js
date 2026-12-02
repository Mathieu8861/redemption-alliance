'use strict';
/* LA COURONNE DU CRAQUELEUR LEGENDAIRE, UN SORT PAR CLASSE (02/12/2026, « J'aimerais bien refaire la coiffe du craqueleur pour les 3 classes aussi », Mathieu, puis
   ses choix au formulaire) :
   - Iop, Prison de pierre : « créer une zone autour de lui dans un rayon de 1,8 case qui enferme les monstres, ça fait comme un petit volcan de pierre, et les monstres
     ne peuvent pas s'enfuir pendant 3 secondes. Un sort d'entrave + dégâts, les monstres dans la zone subissent 20 % de dégâts supplémentaires, et au déclenchement
     le sort fait 1,5 fois les dégâts du personnage » ;
   - Cra, Faille (au formulaire) : le sol se fend en ligne droite depuis lui (8 cases, 1 case de large), 2 fois ses degats, monstres enracines 1 s (0,5 s un boss) ;
   - Osamodas, Craqueboule : « augmente la résistance de l'invocateur et de ses invocations de 20 % pendant 6 secondes, recharge 16 secondes, augmente également de 10 %
     la résistance des alliés s'il est accompagné dans un groupe. Le Craqueboule envoie un gros rocher (1 case) à 4 de portée toutes les 2 secondes qui fait 1,5 fois
     les dégâts de l'invocateur (peut toucher plusieurs cibles). Vitesse de déplacement identique au Bouftou. Pas d'auto-attaque, ne prend pas le focus » ;
   - passif, pour les trois : « tu prends 5 % de dégâts en moins ».
   Avant, le meme Seisme pour les trois (2 fois tes degats sur 1,5 case, 22-sorts.js), sans passif.
   A L'ESSAI : tout suit le verrou de la refonte de l'Osamodas (osaRefonte, 22-sorts.js : le mode test, puis tous a la sortie, OSA_REFONTE.tous). Hors verrou, le Seisme
   d'avant. La vie de base de la Couronne (294 a 457 au lieu de 188 a 313) : PV_COURONNE_CRAQ, 03-equipements.js et 04-etat.js, elle sort a part (PV_COURONNE_CRAQ.sorti).
   Les cristaux : les degats par la source du sort (MULT_SRC), les durees et les bonus par mxc(). */
const COURONNE_CRAQ = {
  passif: 0.05,
  iop: { rayon: 3.6, mult: 1.5, duree: 3, boss: 1.5, vuln: 0.20, recharge: 15 }, /* (rayon : 1,8 case ; boss : la moitie, comme les autres entraves ; recharge : 15 s, choix de Mathieu au formulaire du 02/12/2026) */
  cra: { portee: 16, largeur: 2, mult: 2, racine: 1, boss: 0.5, recharge: 12 }, /* (8 cases de long, 1 case de large) */
  osa: { duree: 8, recharge: 16, portee: 8, periode: 2, mult: 1.5, zone: 2, vol: 0.45, res: 0.20, resAllie: 0.10, resDuree: 6, resRecharge: 16, echelle: 0.9, haut: 1.25 } /* (portee : 4 cases ; zone : 1 case autour ; duree : 8 s, choix de Mathieu au formulaire du 02/12/2026 : 4 rochers par lancer, present la moitie du temps) */
};
const craqRefonte = () => osaRefonte(); /* (le meme verrou que la refonte de l'Osamodas : tout sortira ensemble) */
const enRejeuCq = () => typeof REJEU !== 'undefined' && !!REJEU.actif;
const PIERRE_ALLIE = { jusque: 0, r: 0 }; /* (le Craqueboule d'un coequipier : 10 % de degats en moins, jusqu'a cette heure) */

/* ---------- le sort, les textes, la fiche des cristaux : tout suit le verrou ---------- */
{ const C = COURONNE_CRAQ, PC = {
    iop: { nom: 'Prison de pierre', recharge: C.iop.recharge, portee: C.iop.rayon, zone: C.iop.rayon, instant: true },
    cra: { nom: 'Faille', recharge: C.cra.recharge, portee: C.cra.portee, ligne: true, largeur: C.cra.largeur, zone: 0 },
    osa: { nom: 'Craqueboule', recharge: C.osa.recharge, portee: 10, zone: 1.2 } };
  Object.defineProperty(SORTS_LEG.craq, 'parClasse', { get: () => (craqRefonte() ? PC : undefined), enumerable: true, configurable: true }); }
{ const L = LEGENDAIRES.find((l) => l.cle === 'craq'), avant = L.pouvoir, passif = ' Et tu prends 5 % de dégâts en moins.';
  const TEXTES = {
    epee: 'Sort Prison de pierre (touche 3) : sans viser, un cratère de pierre se referme autour de toi (1,8 case) : 1,5 fois tes dégâts aux monstres dedans, qui ne peuvent plus en sortir pendant 3 s (1,5 s pour un boss) et prennent 20 % de dégâts en plus tant qu\'ils sont enfermés. Recharge 15 s.' + passif,
    arc: 'Sort Faille (touche 3) : le sol se fend en ligne droite vers où tu vises (8 cases de long, 1 case de large) : 2 fois tes dégâts, et les monstres touchés restent enracinés 1 s (0,5 s pour un boss). Recharge 12 s.' + passif,
    fouet: 'Sort Craqueboule (touche 3) : un Craqueboule allié apparaît là où tu vises (jusqu\'à 5 cases de toi) et reste 8 s. À son arrivée, toi et tes invocations prenez 20 % de dégâts en moins pendant 6 s (10 % pour tes coéquipiers). Toutes les 2 s, il lance un gros rocher sur le monstre le plus proche (4 cases de portée) : 1,5 fois tes dégâts sur 1 case autour. Il court aussi vite que ton Bouftou, et les monstres ne l\'attaquent pas. Recharge 16 s.' + passif };
  Object.defineProperty(OBJETS['leg-craq'], 'pouvoir', { get: () => (craqRefonte() && typeof S_ !== 'undefined' && S_ && S_.perso && TEXTES[ARMES[classeDe()][0]]) || avant, enumerable: true, configurable: true }); }
if (typeof EFFETS_LEG !== 'undefined' && EFFETS_LEG.craq) { /* (les barres des cristaux, 29zn-cristaux-barres.js) */
  const C = COURONNE_CRAQ, pas = cxE('Dégâts reçus', -C.passif * 100, ' %'), R = {
    iop: [cxDg(C.iop.mult), cxSec('Monstres enfermés', C.iop.duree), cxE('Dégâts reçus par les enfermés', C.iop.vuln * 100, ' %', '+'), pas],
    cra: [cxDg(C.cra.mult), cxSec('Enraciné', C.cra.racine), pas],
    osa: [cxSec('Durée du Craqueboule', C.osa.duree), cxDg(C.osa.mult, 'Rocher du Craqueboule'), cxE('Dégâts reçus, toi et tes invocations', -C.osa.res * 100, ' %'), cxSec('Durée de la résistance', C.osa.resDuree), pas] };
  ['iop', 'cra', 'osa'].forEach((k) => Object.defineProperty(EFFETS_LEG.craq, k, { get: () => (craqRefonte() ? R[k] : undefined), enumerable: true, configurable: true })); }
if (typeof INVOC_LEG !== 'undefined') INVOC_LEG.craq = { osa: 'Craqueboule' }; /* (les rochers du Craqueboule ont leur source : les cristaux de la Couronne les montent) */
if (typeof SOURCES_INVOC !== 'undefined') SOURCES_INVOC.add('Craqueboule'); /* (les Lunettes du Docteur : +15 % aux invocations) */

/* ---------- ce que le porteur encaisse : le passif, la resistance du Craqueboule (blesserPerso, 21-combat.js) ---------- */
function resCouronneCraq() {
  const c = combat; if (!c) return 1; let k = 1;
  if (craqRefonte() && legPorte('craq')) k *= Math.max(0.5, 1 - COURONNE_CRAQ.passif * mxLegPorte('craq'));
  if (c.pierreT > 0) k *= 1 - Math.min(0.5, c.pierreR || 0); else if (PIERRE_ALLIE.jusque > performance.now()) k *= 1 - PIERRE_ALLIE.r;
  return k;
}
/* ses invocations qui ont de la vie (le Tronknyde, la Cawotte geante) : 20 % de degats en moins tant que la resistance dure */
{ const bbCq = blesserBouture; blesserBouture = function (bo, dg) { const c = combat; if (c && c.pierreT > 0 && dg > 0) dg *= 1 - Math.min(0.5, c.pierreR || 0); return bbCq.call(this, bo, dg); }; }
{ const bcCq = blesserCawotteGeante; blesserCawotteGeante = function (ca, dg, mo) { const c = combat; if (c && c.pierreT > 0 && dg > 0) dg *= 1 - Math.min(0.5, c.pierreR || 0); return bcCq.call(this, ca, dg, mo); }; }

/* ---------- les pierres ---------- */
const GEO_PIC_CQ = new T.ConeGeometry(0.42, 1.7, 5), GEO_ROCHER_CQ = new T.DodecahedronGeometry(0.62, 0), GEO_CAILLOU_CQ = new T.DodecahedronGeometry(0.3, 0), GEO_BORD_CQ = new T.RingGeometry(0.93, 1, 56), GEO_FOND_CQ = new T.CircleGeometry(1, 40);
const MAT_PIERRE_CQ = [mat('#7d7468'), mat('#8f8676'), mat('#6a6258')], MAT_ROCHER_CQ = mat('#857c6e');
partager(GEO_PIC_CQ, GEO_ROCHER_CQ, GEO_CAILLOU_CQ, GEO_BORD_CQ, GEO_FOND_CQ, MAT_PIERRE_CQ, MAT_ROCHER_CQ);
function picDePierre(x, y, z, i, h, duree) { /* un eclat de roche qui jaillit du sol, penche, puis rentre */
  const p = new T.Mesh(GEO_PIC_CQ, MAT_PIERRE_CQ[i % 3]), a = i * 2.39, H = h || 1; p.scale.set(H * 0.7, H, H * 0.7); p.rotation.y = a;
  fxVie(p, duree || 0.8, (k) => { const e = k < 0.2 ? k / 0.2 : k < 0.75 ? 1 : 1 - (k - 0.75) / 0.25; p.position.set(x, y - 0.85 * H + 1.25 * H * e, z); p.rotation.x = Math.sin(a) * 0.4; p.rotation.z = Math.cos(a) * 0.4; });
}

/* ---------- LA PRISON DE PIERRE (Iop) ---------- */
/* a l'appui, sans viser : la terre se souleve en couronne autour de lui (un petit cratere de roche, son bord rougeoie au sol : la zone se lit d'en haut), 1,5 fois
   ses degats aux monstres dedans ; ils restent enfermes 3 s (1,5 s un boss ; jamais un monstre ancre) : ramenes au bord s'ils veulent sortir (majCombat, plus bas), et
   ils prennent 20 % de degats en plus tant qu'ils le sont (blesser, plus bas). La prison reste ou elle est nee : lui peut en sortir */
function prisonDePierre(st) {
  const C = COURONNE_CRAQ.iop, M = mxc(), c0 = combat, pp = paysanMesh.position, x = pp.x, z = pp.z, y = pp.y, R = C.rayon, dg = Math.round(st.deg * C.mult); let n = 0, dureeMax = 0.8;
  c0.monstres.slice().forEach((o) => { if (o.etat !== 'actif') return; const d = Math.hypot(o.x - x, o.z - z), r = 0.3 * (o.d.ombre || 1); if (d > R + r || Math.abs((o.m ? o.m.position.y : y) - y) > 3.5) return;
    blesser(o, dg, true); if (o.etat !== 'actif' || o.ancre) return;
    const t = (o.d.boss ? C.boss : C.duree) * M; o.prisonT = Math.max(o.prisonT || 0, t); o.prisonX = x; o.prisonZ = z; o.prisonL = Math.max(R - 0.35, d); o.prisonV = Math.min(0.5, C.vuln * M); n++; dureeMax = Math.max(dureeMax, t);
    etoileImpact(new T.Vector3(o.x, o.m.position.y + (o.haut || 1.4) * 0.5, o.z), 0.9, '#d8c6a0'); });
  /* le cratere : une couronne de pics penches vers l'exterieur, des blocs entre eux, le bord qui rougeoie */
  const g = new T.Group(), pics = [], N = 18; g.position.set(x, y, z);
  for (let i = 0; i < N; i++) { const a = i / N * Math.PI * 2 + (i % 2) * 0.09, h = 1.05 + 0.5 * ((i * 7) % 5) / 4, p = new T.Mesh(GEO_PIC_CQ, MAT_PIERRE_CQ[i % 3]);
    p.scale.set(h * 0.95, h, h * 0.95); p.rotation.order = 'YXZ'; p.rotation.y = a; p.rotation.x = 0.42; p.userData = { a, h }; p.castShadow = false; g.add(p); pics.push(p);
    if (i % 3 === 0) { const b = new T.Mesh(GEO_CAILLOU_CQ, MAT_PIERRE_CQ[(i + 1) % 3]); b.position.set(Math.sin(a + 0.17) * (R + 0.25), 0.18, Math.cos(a + 0.17) * (R + 0.25)); b.rotation.set(i, i * 2, i * 3); b.scale.setScalar(0.8 + 0.5 * ((i * 3) % 4) / 3); g.add(b); } }
  const mB = fxMat('#ff7a2e', 0.9), mF = fxMat('#5a4028', 0.22), bord = new T.Mesh(GEO_BORD_CQ, mB), fond = new T.Mesh(GEO_FOND_CQ, mF);
  [bord, fond].forEach((m, i) => { m.rotation.x = -Math.PI / 2; m.position.y = 0.07 - i * 0.02; m.scale.setScalar(R); m.renderOrder = 3 - i; g.add(m); });
  g.traverse((o) => { o.raycast = () => {}; }); scene.add(g);
  secousse(0.3, 0.45); solFendu(x, y, z, R * 0.9, true); mottes(x, y, z, 14, 1.3); poussiere(x, y, z, 14, R, '#cdb89a'); onde(x, y + 0.05, z, R, '#a08a6a', 0.4, 0.9, true); flashLumiere(x, y + 0.5, z, '#ff7a2e', 2.2, 6, 0.35);
  emettre(FX_LUM, 20, { x, y: y + 0.1, z, r: R * 0.9, plat: true, v: [0, 2, 0], dv: 1.4, vie: [0.4, 0.8], taille: [0.12, 0.02], c: ['#fff1a8', '#ff7a1e'], grav: 4, etire: 0.03 });
  if (n) chiffre('Enfermé' + (n > 1 ? 's' : '') + ' !', new T.Vector3(x, y + 2.4, z), 'gros');
  if (!c0.prisonVu && !enRejeuCq()) { c0.prisonVu = true; toast('Prison de pierre : les monstres pris dans le cratère ne peuvent plus en sortir et prennent 20 % de dégâts en plus tant qu\'ils sont enfermés.', 'or'); }
  let t = 0; const D = dureeMax;
  effets.push((dt) => { t += dt; if (combat !== c0 || c0.fin) { jeter(g); return true; } /* (le gardien : la prison part avec le combat) */
    const e = t < 0.22 ? 1 - Math.pow(1 - t / 0.22, 3) : t < D ? 1 : Math.max(0, 1 - (t - D) / 0.35);
    pics.forEach((p) => { const U = p.userData, r = R + 0.05; p.position.set(Math.sin(U.a) * r, -1.0 * U.h + 1.45 * U.h * e, Math.cos(U.a) * r); });
    mB.opacity = 0.9 * e * (D - t < 0.8 && t < D ? 0.5 + 0.5 * Math.abs(Math.sin(t * 9)) : 0.75 + 0.25 * Math.sin(t * 5)); mF.opacity = 0.22 * e; /* (le bord clignote avant de ceder) */
    if (t < D && Math.random() < dt * 10) { const a = Math.random() * Math.PI * 2; emettre(FX_FUM, 1, { x: x + Math.sin(a) * R, y: y + 0.3, z: z + Math.cos(a) * R, v: [0, 0.7, 0], vie: [0.6, 1.0], taille: [0.4, 1.0], c: ['#cdb89a', '#9a8a78'], a: 0.4, frein: 1.5 }); }
    if (t < D + 0.35) return false; poussiere(x, y, z, 10, R, '#cdb89a'); jeter(g); return true; });
}
/* enfermes : 20 % de degats en plus (les coups des coequipiers arrivent deja comptes, 29zs-multi-combat.js) */
{ const blCq = blesser; blesser = function (mo, n, gros, src) { if (mo && mo.prisonT > 0 && mo.prisonV > 0 && mo.etat === 'actif' && typeof n === 'number' && n > 1 && src !== 'allie') n = Math.round(n * (1 + mo.prisonV)); return blCq.call(this, mo, n, gros, src); }; }

/* ---------- LA FAILLE (Cra) ---------- */
/* le sol se fend en ligne droite depuis ses pieds vers ou il vise : les degats et l'enracinement tombent tout de suite (un effet ne retarde jamais les degats), la
   faille court ensuite sur la bande en une fraction de seconde (la terre eclate en chapelet, comme celle du Craqueleur Legendaire, des eclats de roche sortent) */
/* la fissure : un ruban sombre en zigzag, large au milieu et effile aux deux bouts, son fond rougeoie un instant ; elle court depuis ses pieds en 0,36 s, reste
   une seconde puis se referme. Seulement la ou il y a du sol. Gardien : elle part avec le combat */
function fissureCq(x0, z0, dx, dz, L, y0, c0) {
  const nx = -dz, nz = dx, pas = 0.55, N = Math.ceil(L / pas), P = []; if (N < 2) return;
  for (let i = 0; i <= N; i++) { const d = Math.min(L, i * pas), k = d / L, dec = i === 0 || i === N ? 0 : (((i * 37) % 11) / 10 - 0.5) * 0.75, x = x0 + dx * d + nx * dec, z = z0 + dz * d + nz * dec, ys = solA(x, z);
    P.push({ x, z, y: Math.abs(ys - y0) > 1.2 ? y0 : ys, ok: solSort(x0 + dx * d, z0 + dz * d), w: 0.05 + 0.3 * Math.sin(Math.PI * Math.min(1, k * 0.92 + 0.08)) * (0.7 + 0.3 * ((i * 13) % 5) / 4) }); }
  const ruban = (kw, h) => { const A = []; for (let i = 0; i < N; i++) { const a = P[i], b = P[i + 1]; if (!a.ok || !b.ok) continue; const wa = a.w * kw, wb = b.w * kw;
      A.push(a.x + nx * wa, a.y + h, a.z + nz * wa, a.x - nx * wa, a.y + h, a.z - nz * wa, b.x + nx * wb, b.y + h, b.z + nz * wb, a.x - nx * wa, a.y + h, a.z - nz * wa, b.x - nx * wb, b.y + h, b.z - nz * wb, b.x + nx * wb, b.y + h, b.z + nz * wb); }
    const g = new T.BufferGeometry(); g.setAttribute('position', new T.Float32BufferAttribute(A, 3)); return g; };
  const mN = fxMat('#24170e', 0.92), mB = fxMat('#ff8a3a', 0.85), gN = ruban(1, 0.075), gB = ruban(0.4, 0.085), g = new T.Group(), a = new T.Mesh(gN, mN), b = new T.Mesh(gB, mB); a.renderOrder = 3; b.renderOrder = 4; a.frustumCulled = b.frustumCulled = false; g.add(a, b);
  const n = gN.attributes.position.count; g.traverse((o) => { o.raycast = () => {}; }); scene.add(g); if (!n) { jeter(g); return; } let t = 0;
  effets.push((dt) => { t += dt; if (combat !== c0 || c0.fin) { jeter(g); return true; }
    const vu = Math.ceil(n / 6 * Math.min(1, t / 0.36)) * 6; gN.setDrawRange(0, vu); gB.setDrawRange(0, vu);
    const f = t < 1.1 ? 1 : Math.max(0, 1 - (t - 1.1) / 0.5); mN.opacity = 0.92 * f; mB.opacity = 0.85 * f * Math.max(0, 1 - t / 0.9) * (0.7 + 0.3 * Math.sin(t * 16));
    if (t >= 1.6) { jeter(g); return true; } return false; });
}
function failleCra(pt, st) {
  const C = COURONNE_CRAQ.cra, M = mxc(), c0 = combat, pp = paysanMesh.position, u0 = paysanMesh.userData, a = Math.hypot(pt.x - pp.x, pt.z - pp.z) > 0.05 ? Math.atan2(pt.x - pp.x, pt.z - pp.z) : paysanMesh.rotation.y, dx = Math.sin(a), dz = Math.cos(a);
  const x0 = pp.x, z0 = pp.z, y0 = pp.y, L = C.portee, dg = Math.round(st.deg * C.mult); u0.angle = a; paysanMesh.rotation.y = a; let n = 0;
  c0.monstres.slice().forEach((o) => { if (o.etat !== 'actif') return; const rx = o.x - x0, rz = o.z - z0, le = rx * dx + rz * dz, cote = Math.abs(rx * dz - rz * dx), r = 0.3 * (o.d.ombre || 1);
    if (le < -r || le > L + r || cote > C.largeur / 2 + r || Math.abs((o.m ? o.m.position.y : y0) - y0) > 3.5) return;
    blesser(o, dg, true); if (o.etat !== 'actif') return; o.bloqueT = Math.max(o.bloqueT || 0, (o.d.boss ? C.boss : C.racine) * M); n++;
    const yo = o.m.position.y; for (let i = 0; i < 3; i++) picDePierre(o.x + Math.sin(i * 2.1 + a) * (0.45 + r), yo, o.z + Math.cos(i * 2.1 + a) * (0.45 + r), i, 0.7, 0.9 * Math.max(0.6, M)); });
  let Lv = 0.6; for (let d = 0.6; d <= L + 0.01; d += 0.4) if (solSort(x0 + dx * d, z0 + dz * d)) Lv = d; /* (jusqu'ou il y a du sol : rien ne se dessine au-dessus du vide) */
  secousse(0.22, 0.4); if (Lv > 1) bandeCharge(x0 + dx * 0.6, z0 + dz * 0.6, x0 + dx * Lv, z0 + dz * Lv, C.largeur, '#a08a6a', 0.45); fissureCq(x0, z0, dx, dz, Lv, y0, c0);
  const N = Math.round(L / 1.25);
  for (let i = 1; i <= N; i++) { const k = i / N, x = x0 + dx * L * k, z = z0 + dz * L * k; if (!solSort(x, z)) continue; setTimeout(() => { if (combat !== c0 || c0.fin) return; const ys = solA(x, z), y = Math.abs(ys - y0) > 1.2 ? y0 : ys;
      if (i % 2 === 0) solFendu(x, y, z, 1.0, false); poussiere(x, y, z, 4, 0.8, '#b89a72'); if (i % 2) mottes(x, y, z, 2, 1.0); picDePierre(x + (i % 2 ? 0.35 : -0.35) * dz, y, z - (i % 2 ? 0.35 : -0.35) * dx, i, 0.55 + 0.25 * (i % 3), 0.7);
      emettre(FX_VIF, 4, { x, y: y + 0.1, z, r: 0.4, dv: 3, haut: true, vie: [0.35, 0.55], taille: [0.1, 0.05], c: ['#7a5a3a', '#9a7a52'], grav: 10 }); }, i * 24); }
  if (n) chiffre('Enraciné' + (n > 1 ? 's' : '') + ' !', new T.Vector3(x0 + dx * Math.min(L, 4), y0 + 2.3, z0 + dz * Math.min(L, 4)), 'gros');
}

/* ---------- LE CRAQUEBOULE (Osamodas) ---------- */
/* une invocation de plus, sans vie ni menace (les monstres ne le visent pas) : il va vers le monstre le plus proche a la vitesse du Bouftou, s'arrete a portee
   (4 cases) et lui lance un gros rocher toutes les 2 s : 1,5 fois les degats de son maitre sur 1 case autour. A son arrivee (puis toutes les 16 s s'il vit assez
   longtemps) : 20 % de degats en moins pour son maitre et ses invocations pendant 6 s, 10 % pour les coequipiers. La Galvanisation le prend comme les autres */
function maillageCraqboule() {
  const C = COURONNE_CRAQ.osa, g = new T.Group(), m = cloner('craqueboule'); m.position.set(0, 0, 0); m.rotation.set(0, 0, 0); g.add(m); g.userData = { corps: m, k: C.echelle };
  ombrePieds(g, 1.5); g.traverse((o) => { o.raycast = () => {}; });
  const anneau = new T.Mesh(new T.RingGeometry(0.72, 0.9, 28), new T.MeshBasicMaterial({ color: '#7fe3a1', transparent: true, opacity: 0.9, side: T.DoubleSide, depthWrite: false })); anneau.rotation.x = -Math.PI / 2; anneau.position.y = 0.06; anneau.raycast = () => {}; g.add(anneau);
  return g;
}
function finCraqboule(c, sansBruit) {
  const cq = c && c.craqboule; if (!cq) return; c.craqboule = null; if (cq.barre) cq.barre.remove();
  if (cq.m) { const p = cq.m.position; if (!sansBruit) { pouf(p.x, p.y, p.z, 1.6, '#a08a6a'); mottes(p.x, p.y, p.z, 5, 0.8); } jeter(cq.m); }
}
function craqbouleOsa(pt, st, S, M0) {
  const c0 = combat, M = M0 || mxc(); finCraqboule(c0, false);
  if (!MODELES.craqueboule) { if (typeof chargerFamille === 'function') chargerFamille('craqueleurs').then(() => { if (combat === c0 && !c0.fin && MODELES.craqueboule) craqbouleOsa(pt, st, S, M); }).catch(() => {}); return; } /* (les Craqueleurs se chargent au besoin) */
  const C = COURONNE_CRAQ.osa, pp = paysanMesh.position, q = pointSort(pt, (S && S.portee) || 10), x = q.x, z = q.z, ys = solA(x, z), y = Math.abs(ys - pp.y) > 1.2 ? pp.y : ys; /* (sur la passerelle du laboratoire : a la hauteur du perso) */
  const m = maillageCraqboule(); m.scale.setScalar(C.echelle * 0.2); poser(m, x, y, z, Math.atan2(pp.x - x, pp.z - z));
  const barre = document.createElement('div'); barre.className = 'pv-monstre allie'; barre.innerHTML = '<i></i>'; $('combat-zone').appendChild(barre);
  c0.craqboule = { x, z, y, ry: m.rotation.y, vie: C.duree * M, vie0: C.duree * M, mult: M, m, barre, nait: 0, pas: 0, cd: 0.6, cdRes: 0, lance: 0 };
  pouf(x, y, z, 2.0, '#a08a6a'); mottes(x, y, z, 8, 1.0); onde(x, y + 0.05, z, 1.6, '#cdb89a', 0.4, 0.8); secousse(0.1, 0.2); chiffre('Craqueboule', new T.Vector3(x, y + 2.2, z), 'gros');
  if (!c0.craqbouleVu && !enRejeuCq()) { c0.craqbouleVu = true; toast('Le Craqueboule lance un gros rocher toutes les ' + C.periode + ' s sur le monstre le plus proche, et te protège à son arrivée : 20 % de dégâts en moins pendant ' + C.resDuree + ' s, toi et tes invocations.', 'or'); }
}
/* la resistance se voit tant qu'elle dure : un anneau de pierre aux pieds de l'Osamodas, trois cailloux qui tournent autour de lui. Gardien : elle part avec
   la resistance ou avec le combat */
function auraPierreCq(c) {
  if (c.pierreFx) return; c.pierreFx = true; const g = new T.Group(), mA = fxMat('#cdb89a', 0), an = new T.Mesh(GEO_BORD_CQ, mA), L = []; an.rotation.x = -Math.PI / 2; an.scale.setScalar(0.85); an.position.y = 0.08; an.renderOrder = 3; g.add(an);
  for (let i = 0; i < 3; i++) { const k = new T.Mesh(GEO_CAILLOU_CQ, MAT_PIERRE_CQ[i]); k.scale.setScalar(0.62); g.add(k); L.push(k); }
  g.traverse((o) => { o.raycast = () => {}; }); scene.add(g); let t = 0;
  effets.push((dt) => { t += dt; const fini = combat !== c || c.fin || !(c.pierreT > 0); if (fini) { c.pierreFx = false; jeter(g); return true; }
    const p = paysanMesh.position, e = Math.min(1, t / 0.25) * Math.min(1, c.pierreT / 0.4); g.position.set(p.x, p.y, p.z); mA.opacity = 0.75 * e * (c.pierreT < 1.2 ? 0.5 + 0.5 * Math.abs(Math.sin(t * 8)) : 1); /* (elle clignote avant de finir) */
    L.forEach((k, i) => { const a = t * 2.6 + i * Math.PI * 2 / 3; k.position.set(Math.sin(a) * 0.8, 0.85 + 0.18 * Math.sin(t * 3 + i * 2), Math.cos(a) * 0.8); k.rotation.set(t * 2 + i, t * 1.5, i); k.scale.setScalar(0.62 * e); });
    return false; });
}
function resistanceCraqboule(c, cq) {
  const C = COURONNE_CRAQ.osa, M = cq.mult || 1;
  if (enRejeuCq()) { PIERRE_ALLIE.jusque = performance.now() + C.resDuree * 1000; PIERRE_ALLIE.r = C.resAllie; try { toast('Le Craqueboule de ton coéquipier te protège : ' + Math.round(C.resAllie * 100) + ' % de dégâts en moins pendant ' + C.resDuree + ' s.', 'or'); } catch (e) { /* rien */ } return; }
  c.pierreT = C.resDuree * M; c.pierreR = Math.min(0.5, C.res * M); auraPierreCq(c);
  const pp = paysanMesh.position; onde(pp.x, pp.y + 0.05, pp.z, 1.5, '#cdb89a', 0.4, 0.8); flechesBonus(pp.x, pp.y + 1.4, pp.z, '#b8a888'); chiffre('Résistance +' + Math.round(c.pierreR * 100) + ' %', new T.Vector3(pp.x, pp.y + 2.3, pp.z), 'soin');
  invocsOsa(c).forEach((q) => { onde(q.x, solA(q.x, q.z) + 0.05, q.z, 1.1, '#cdb89a', 0.35, 0.8); emettre(FX_VIF, 8, { x: q.x, y: q.y, z: q.z, r: 0.35, dv: 2.2, haut: true, vie: [0.3, 0.6], taille: [0.14, 0.05], c: ['#e6dcc8', '#a08a6a'], grav: 6 }); });
}
function rocherCraqboule(cq, cib) {
  const c0 = combat, C = COURONNE_CRAQ.osa, st = statsPerso(), de = new T.Vector3(cq.x, cq.y + 1.5, cq.z), X = cib.x, Z = cib.z, ysol = cib.m ? cib.m.position.y - ((cib.d && cib.d.vol) || 0) : cq.y, vers = new T.Vector3(X, ysol + 0.3, Z);
  const r = new T.Mesh(GEO_ROCHER_CQ, MAT_ROCHER_CQ); r.raycast = () => {}; r.position.copy(de); r.scale.setScalar(0.3); scene.add(r);
  const D = de.distanceTo(vers), duree = Math.max(0.28, Math.min(C.vol, D / 14)), H = 1.5 + D * 0.12, dg = Math.round(st.deg * C.mult * galvaDegOsa()); let u = 0;
  effets.push((dt) => { if (combat !== c0) { jeter(r); return true; } u += dt / duree; const k = Math.min(1, u); r.position.lerpVectors(de, vers, k); r.position.y += Math.sin(k * Math.PI) * H; r.scale.setScalar(0.3 + 0.7 * Math.min(1, k * 3)); r.rotation.set(k * 7, k * 4, 0);
    if (k < 1) return false; jeter(r);
    secousse(0.12, 0.2); solFendu(X, ysol, Z, C.zone * 0.85, false); mottes(X, ysol, Z, 6, 1.0); poussiere(X, ysol, Z, 8, C.zone * 0.8, '#cdb89a'); onde(X, ysol + 0.05, Z, C.zone, '#a08a6a', 0.35, 0.8);
    emettre(FX_VIF, 14, { x: X, y: ysol + 0.3, z: Z, r: 0.5, dv: 4.5, haut: true, vie: [0.4, 0.7], taille: [0.16, 0.06], c: ['#8a8070', '#5f5850'], grav: 10, frein: 1 });
    if (!c0.fin) c0.monstres.slice().forEach((o) => { if (o.etat === 'actif' && Math.hypot(o.x - X, o.z - Z) < C.zone + 0.3 * (o.d.ombre || 1)) blesser(o, dg); });
    return true; });
}
const VEC_CQB = new T.Vector3();
function majCraqboule(dt) {
  const c = combat, cq = c && c.craqboule; if (!cq) return;
  cq.vie -= dt; if (cq.vie <= 0) { finCraqboule(c, false); return; }
  const C = COURONNE_CRAQ.osa, m = cq.m, pp = paysanMesh.position; cq.nait = Math.min(1, cq.nait + dt / 0.35); if (cq.lance > 0) cq.lance -= dt;
  const cib = plusProcheMonstre(cq), d = cib ? Math.hypot(cib.x - cq.x, cib.z - cq.z) : Infinity; let v = 0, tx = null, tz = null, but = 0;
  if (cib && d > C.portee * 0.85) { tx = cib.x; tz = cib.z; but = d - C.portee * 0.7; } /* (il s'approche jusqu'a portee de jet) */
  else if (!cib) { const a = paysanMesh.rotation.y, X = pp.x - Math.sin(a) * 1.4 - Math.cos(a) * 1.2, Z = pp.z - Math.cos(a) * 1.4 + Math.sin(a) * 1.2, D = Math.hypot(X - cq.x, Z - cq.z); if (D > 60) { cq.x = X; cq.z = Z; cq.y = pp.y; } else if (D > 0.6) { tx = X; tz = Z; but = D; } } /* (personne a viser : il revient pres de son maitre) */
  if (tx != null && cq.nait >= 1 && !(cq.lance > 0)) { const L = Math.hypot(tx - cq.x, tz - cq.z) || 1, pas = Math.min(but, vitInvocOsa(VITESSE_BOUFTOU) * dt), nx = cq.x + (tx - cq.x) / L * pas, nz = cq.z + (tz - cq.z) / L * pas;
    if (solSort(nx, nz)) { cq.x = nx; cq.z = nz; v = pas / Math.max(dt, 1e-4); } if (!cib) tourner(cq, Math.atan2(tx - cq.x, tz - cq.z), dt); }
  if (cib) tourner(cq, Math.atan2(cib.x - cq.x, cib.z - cq.z), dt);
  { const ys = solA(cq.x, cq.z); cq.y = Math.abs(ys - pp.y) > 1.2 ? cq.y + (pp.y - cq.y) * Math.min(1, dt * 6) : ys; }
  cq.cd -= dt; if (cib && d <= C.portee && cq.cd <= 0 && cq.nait >= 1) { cq.cd = C.periode / galvaCadOsa(); cq.lance = 0.32; rocherCraqboule(cq, cib); }
  cq.cdRes -= dt; if (cq.cdRes <= 0 && cq.nait >= 1) { cq.cdRes = C.resRecharge; resistanceCraqboule(c, cq); }
  cq.pas += dt * (v > 0.3 ? 9 + v * 0.6 : 2.5);
  const bond = v > 0.3 ? Math.abs(Math.sin(cq.pas)) * 0.24 : 0.02 * Math.sin(cq.pas), jet = cq.lance > 0 ? Math.sin((1 - cq.lance / 0.32) * Math.PI) : 0, ecr = v > 0.3 ? Math.max(0, 0.45 - Math.abs(Math.sin(cq.pas))) * 0.22 : 0;
  const e = 1 - Math.pow(1 - cq.nait, 3), fin = Math.min(1, cq.vie / 0.3), K = C.echelle * (0.2 + 0.8 * e) * fin;
  m.scale.set(K * (1 + ecr * 0.5), K * (1 - ecr), K * (1 + ecr * 0.5)); m.position.set(cq.x, cq.y, cq.z); m.rotation.y = cq.ry;
  { const B = m.userData.corps; if (B) { B.position.y = (bond + jet * 0.3) / Math.max(0.2, K); B.rotation.x = (v > 0.3 ? 0.14 * Math.sin(cq.pas * 2) : 0) - jet * 0.45; } } /* (il trottine en sautillant ; pour lancer, il se cabre) */
  if (cq.barre) { cq.barre.firstChild.style.width = Math.max(0, Math.min(100, 100 * cq.vie / cq.vie0)).toFixed(0) + '%'; versEcran(VEC_CQB.set(cq.x, cq.y + C.haut * K + 0.6, cq.z), cq.barre); }
}

/* ---------- le sort part ici (executerLeg, 22-sorts.js) : un par classe ---------- */
function couronneCraq(pt, st, S) { const cl = classeDe(); if (cl === 'cra') return failleCra(pt, st); if (cl === 'osa') return craqbouleOsa(pt, st, S); return prisonDePierre(st); }

/* ---------- les branchements ---------- */
/* chaque image avec les autres invocations (le vrai combat et le rejeu des coequipiers appellent majCawotteGeante) ; ses rochers ont leur source dans le bilan */
{ const mCGq = majCawotteGeante; majCawotteGeante = function (dt) { const r = mCGq.apply(this, arguments); const p0 = SRC_DEG; SRC_DEG = 'Craqueboule'; try { majCraqboule(dt); } catch (e) { console.warn('Craqueboule', e); } finally { SRC_DEG = p0; } return r; }; }
{ const fCGq = finCawotteGeante; finCawotteGeante = function (c, abattue) { const r = fCGq.apply(this, arguments); try { finCraqboule(c, true); } catch (e) { /* rien */ } return r; }; }
{ const nCq = nettoyerCombat; nettoyerCombat = function (c) { try { finCraqboule(c, true); } catch (e) { /* rien */ } return nCq.apply(this, arguments); }; }
/* chaque image du combat : la resistance qui s'ecoule, et les monstres enfermes ramenes au bord de leur prison */
{ const mcCq = majCombat; majCombat = function (dt) { const r = mcCq.apply(this, arguments);
    try { const c = combat; if (c && !c.fin && dt > 0) {
        if (c.pierreT > 0) { c.pierreT -= dt; const p = paysanMesh.position; if (Math.random() < dt * 9) emettre(FX_VIF, 1, { x: p.x + (Math.random() - 0.5) * 0.8, y: p.y + 0.1, z: p.z + (Math.random() - 0.5) * 0.8, r: 0.04, v: [0, 1.1, 0], dv: 0.2, vie: [0.4, 0.7], taille: [0.11, 0.03], c: ['#e6dcc8', '#a08a6a'] }); if (c.pierreT <= 0) { c.pierreT = 0; c.pierreR = 0; } }
        c.monstres.forEach((o) => { if (!(o.prisonT > 0)) return; o.prisonT -= dt; if (o.etat !== 'actif' || o.prisonT <= 0) { o.prisonT = 0; o.prisonV = 0; return; } if (o.refletM || o.ancre) return; /* (le reflet d'un invite : c'est le chef qui le tient) */
          const dx = o.x - o.prisonX, dz = o.z - o.prisonZ, d = Math.hypot(dx, dz), lim = o.prisonL || COURONNE_CRAQ.iop.rayon; if (d > lim) { o.x = o.prisonX + dx / d * lim; o.z = o.prisonZ + dz / d * lim; if (o.m) { o.m.position.x = o.x; o.m.position.z = o.z; } } }); } } catch (e) { console.warn('Couronne du Craqueleur', e); }
    return r; }; }
/* en groupe : la prison posee par un invite sur un reflet part chez le chef, qui tient le vrai monstre (comme les autres entraves, CHAMPS_ALLIE, 29zs-multi-combat.js) */
if (typeof majReflet === 'function' && typeof MULTI_C !== 'undefined') { const mrCq = majReflet; majReflet = function (mo, dt) {
    try { const v = mo.prisonT || 0; if (v > (mo.__prisonEnv || 0) + 0.01 && MULTI_C.stM.length < 60) MULTI_C.stM.push([mo.refletM, 'prisonT', r2(v), [r2(mo.prisonX), r2(mo.prisonZ), r2(mo.prisonL || COURONNE_CRAQ.iop.rayon), r2(mo.prisonV || 0)]]); mo.__prisonEnv = v; } catch (e) { /* rien */ }
    return mrCq.apply(this, arguments); }; }
if (typeof appliquerAllie === 'function') { const aaCq = appliquerAllie; appliquerAllie = function (P) {
    try { ((P && P.st) || []).forEach(([u, f, v, Q]) => { if (f !== 'prisonT' || !Array.isArray(Q)) return; const mo = monstreUid(u); if (!mo || mo.etat !== 'actif' || mo.ancre || !(v > 0)) return;
        mo.prisonT = Math.max(mo.prisonT || 0, Math.min(v, 8)); mo.prisonX = +Q[0] || 0; mo.prisonZ = +Q[1] || 0; mo.prisonL = Math.max(0.5, +Q[2] || COURONNE_CRAQ.iop.rayon); mo.prisonV = Math.max(0, Math.min(0.5, +Q[3] || 0)); }); } catch (e) { /* rien */ }
    return aaCq.apply(this, arguments); }; }
