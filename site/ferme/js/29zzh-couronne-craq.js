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
   - pour les trois : 5 % de Résistance (02/12/2026, « la coiffe donne 5 % de résistance et pas -5 % dégâts reçus », Mathieu : la caractéristique resPct, celle de la
     fiche du perso, sous le même plafond de 50 % que les autres ; d'abord un « 5 % de dégâts en moins » à part, que la fiche ne montrait pas).
   Avant, le meme Seisme pour les trois (2 fois tes degats sur 1,5 case, 22-sorts.js), sans passif.
   A L'ESSAI : tout suit le verrou de la refonte de l'Osamodas (osaRefonte, 22-sorts.js : le mode test, puis tous a la sortie, OSA_REFONTE.tous). Hors verrou, le Seisme
   d'avant. La vie de base de la Couronne (294 a 457 au lieu de 188 a 313) : PV_COURONNE_CRAQ, 03-equipements.js et 04-etat.js, elle sort a part (PV_COURONNE_CRAQ.sorti).
   Les cristaux : les degats par la source du sort (MULT_SRC), les durees et les bonus par mxc(). */
const COURONNE_CRAQ = {
  res: 5, /* (5 % de Resistance, la caracteristique resPct : fixe, les cristaux n'y touchent pas) */
  iop: { rayon: 3.6, mult: 1.5, duree: 3, boss: 1.5, vuln: 0.20, recharge: 15 }, /* (rayon : 1,8 case ; boss : la moitie, comme les autres entraves ; recharge : 15 s, choix de Mathieu au formulaire du 02/12/2026) */
  cra: { portee: 16, largeur: 2, mult: 2, racine: 1, boss: 0.5, recharge: 12 }, /* (8 cases de long, 1 case de large) */
  osa: { duree: 8, recharge: 16, portee: 8, periode: 2, mult: 1.5, zone: 2, vol: 0.45, res: 0.20, resAllie: 0.10, resDuree: 6, resRecharge: 16, echelle: 0.9, haut: 1.55 } /* (portee : 4 cases ; zone : 1 case autour ; duree : 8 s, choix de Mathieu au formulaire du 02/12/2026 : 4 rochers par lancer, present la moitie du temps) */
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
{ const L = LEGENDAIRES.find((l) => l.cle === 'craq'), avant = L.pouvoir, passif = '';
  const TEXTES = {
    epee: 'Sort Prison de pierre (touche 3) : sans viser, un rempart de pierre se referme autour de toi (1,8 case) : 1,5 fois tes dégâts aux monstres dedans, qui ne peuvent plus en sortir pendant 3 s (1,5 s pour un boss) et prennent 20 % de dégâts en plus tant qu\'ils sont enfermés. Toi aussi tu es enfermé : pour sortir, saute par-dessus (Bond, Marteau de Moon). Recharge 15 s.' + passif,
    arc: 'Sort Faille (touche 3) : le sol se fend en ligne droite vers où tu vises (8 cases de long, 1 case de large) : 2 fois tes dégâts, et les monstres touchés restent enracinés 1 s (0,5 s pour un boss). Recharge 12 s.' + passif,
    fouet: 'Sort Craqueboule (touche 3) : un Craqueboule allié apparaît là où tu vises (jusqu\'à 5 cases de toi) et reste 8 s. À son arrivée, toi et tes invocations prenez 20 % de dégâts en moins pendant 6 s (10 % pour tes coéquipiers). Toutes les 2 s, il lance un gros rocher sur le monstre le plus proche (4 cases de portée) : 1,5 fois tes dégâts sur 1 case autour. Il court aussi vite que ton Bouftou, et les monstres ne l\'attaquent pas. Recharge 16 s.' + passif };
  Object.defineProperty(OBJETS['leg-craq'], 'pouvoir', { get: () => (craqRefonte() && typeof S_ !== 'undefined' && S_ && S_.perso && TEXTES[ARMES[classeDe()][0]]) || avant, enumerable: true, configurable: true }); }
if (typeof EFFETS_LEG !== 'undefined' && EFFETS_LEG.craq) { /* (les barres des cristaux, 29zn-cristaux-barres.js) */
  const C = COURONNE_CRAQ, R = {
    iop: [cxDg(C.iop.mult), cxSec('Monstres enfermés', C.iop.duree), cxE('Dégâts reçus par les enfermés', C.iop.vuln * 100, ' %', '+')],
    cra: [cxDg(C.cra.mult), cxSec('Enraciné', C.cra.racine)],
    osa: [cxSec('Durée du Craqueboule', C.osa.duree), cxDg(C.osa.mult, 'Rocher du Craqueboule'), cxE('Dégâts reçus, toi et tes invocations', -C.osa.res * 100, ' %'), cxSec('Durée de la résistance', C.osa.resDuree)] };
  ['iop', 'cra', 'osa'].forEach((k) => Object.defineProperty(EFFETS_LEG.craq, k, { get: () => (craqRefonte() ? R[k] : undefined), enumerable: true, configurable: true })); }
if (typeof INVOC_LEG !== 'undefined') INVOC_LEG.craq = { osa: 'Craqueboule' }; /* (les rochers du Craqueboule ont leur source : les cristaux de la Couronne les montent) */
if (typeof SOURCES_INVOC !== 'undefined') SOURCES_INVOC.add('Craqueboule'); /* (les Lunettes du Docteur : +15 % aux invocations) */

/* ---------- la Resistance de la Couronne : une ligne de plus sur la piece (sa fiche, la fiche du perso, caracs), sous le verrou ---------- */
{ const objCq = obj; obj = function (k) { const o = objCq.apply(this, arguments); if (!o || baseObjet(k) !== 'leg-craq' || !craqRefonte()) return o;
    return Object.assign({}, o, { stats: Object.assign({}, o.stats, { resPct: (o.stats.resPct || 0) + COURONNE_CRAQ.res }) }); }; }
/* ---------- ce que le porteur encaisse en plus : la resistance du Craqueboule (blesserPerso, 21-combat.js) ---------- */
function resCouronneCraq() {
  const c = combat; if (!c) return 1; let k = 1;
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
/* a l'appui, sans viser : un rempart de roche se referme autour de lui (il part de devant lui et se rejoint dans son dos en 0,12 s), 1,5 fois ses degats aux
   monstres dedans ; ils restent enfermes 3 s (1,5 s un boss ; jamais un monstre ancre) : ramenes au pied du mur s'ils veulent sortir (majCombat, plus bas), et ils
   prennent 20 % de degats en plus tant qu'ils le sont (blesser, plus bas).
   (02/12/2026, « pour le Iop le cratère pareil on peut faire mieux, ça m'enferme aussi, pour sortir je dois passer par-dessus avec un sort comme Bond, Marteau de
   Moon », Mathieu) : LUI AUSSI est enferme tant que le mur tient (combat.prisonJ) : a pied, il bute dessus et glisse le long, d'un cote comme de l'autre ; en l'air
   (enVol : le Bond, le Marteau de Moon, tout sort qui saute) il passe par-dessus. Le dessin : un rempart continu de gros blocs, des pics penches vers l'interieur
   au-dessus (la machoire d'un piege), le sol qui se fend en etoile depuis ses pieds (les memes fentes que la Faille du Cra), une braise au pied du mur qui clignote
   avant qu'il cede */
function prisonDePierre(st) {
  const C = COURONNE_CRAQ.iop, M = mxc(), c0 = combat, pp = paysanMesh.position, x = pp.x, z = pp.z, y = pp.y, R = C.rayon, dg = Math.round(st.deg * C.mult), DP = typeof legDessine === 'function' && legDessine('prison') ? LEG_DESSIN.prison : null; /* (27/12/2026 : son dessin refait, 29zzzzze-leg-dessine.js) */ let n = 0, dureeMax = 0.8;
  c0.monstres.slice().forEach((o) => { if (o.etat !== 'actif') return; const d = Math.hypot(o.x - x, o.z - z), r = 0.3 * (o.d.ombre || 1); if (d > R + r || Math.abs((o.m ? o.m.position.y : y) - y) > 3.5) return;
    blesser(o, dg, true); if (o.etat !== 'actif' || o.ancre) return;
    const t = (o.d.boss ? C.boss : C.duree) * M; o.prisonT = Math.max(o.prisonT || 0, t); o.prisonX = x; o.prisonZ = z; o.prisonL = Math.max(R - PRISON_MUR, d); o.prisonV = Math.min(0.5, C.vuln * M); n++; dureeMax = Math.max(dureeMax, t);
    if (DP) DP.toucher(o); else etoileImpact(new T.Vector3(o.x, o.m.position.y + (o.haut || 1.4) * 0.5, o.z), 0.9, '#d8c6a0'); });
  const D = dureeMax, J = c0.prisonJ = { x, z, R, dedans: true, vol: false, bute: 0 }; /* (lui aussi : majCombat, plus bas) */
  if (n) chiffre('Enfermé' + (n > 1 ? 's' : '') + ' !', new T.Vector3(x, y + 2.4, z), 'gros');
  if (!c0.prisonVu && !enRejeuCq()) { c0.prisonVu = true; toast('Prison de pierre : les monstres pris dedans ne peuvent plus en sortir et prennent 20 % de dégâts en plus. Toi aussi tu es enfermé : pour sortir, saute par-dessus (Bond, Marteau de Moon).', 'or'); }
  if (DP) { secousse(0.3, 0.45); DP.fermer(x, y, z, R, D, paysanMesh.rotation.y, c0); let td = 0;
    effets.push((dt) => { td += dt; if (combat !== c0 || c0.fin) return true; if (c0.prisonJ === J) { if (td < D) majPrisonJoueur(J); else c0.prisonJ = null; } return td >= D; }); return; } /* (seul le dessin change : le mur du joueur, le meme) */
  /* le rempart : des blocs qui se chevauchent, un pic penche vers l'interieur un bloc sur deux, des cailloux au pied dehors */
  const g = new T.Group(), P = [], N = 22, a0 = paysanMesh.rotation.y, al = (i, k) => { const v = Math.sin(i * 12.9898 + k * 78.233) * 43758.5453; return v - Math.floor(v); }; g.position.set(x, y, z);
  for (let i = 0; i < N; i++) { const a = i / N * Math.PI * 2 + (al(i, 1) - 0.5) * 0.07, h = 1.05 + 0.55 * al(i, 2), ecart = Math.abs(Math.atan2(Math.sin(a - a0), Math.cos(a - a0))) / Math.PI, t0 = 0.12 * ecart;
    const b = new T.Mesh(GEO_ROCHER_CQ, MAT_PIERRE_CQ[i % 3]); b.scale.set(0.98 + 0.28 * al(i, 3), h * 1.2, 0.66 + 0.22 * al(i, 4)); b.rotation.order = 'YXZ'; b.rotation.set((al(i, 6) - 0.5) * 0.32, a + (al(i, 5) - 0.5) * 0.45, (al(i, 7) - 0.5) * 0.4);
    b.castShadow = false; g.add(b); P.push({ m: b, a, r: R + 0.08 + (al(i, 8) - 0.5) * 0.16, bas: -0.8 * h, haut: 0.26 * h, t0 });
    if (i % 2 === 0) { const hp = 0.95 + 0.5 * al(i, 9), p = new T.Mesh(GEO_PIC_CQ, MAT_PIERRE_CQ[(i + 1) % 3]); p.scale.set(hp * 0.8, hp, hp * 0.8); p.rotation.order = 'YXZ'; p.rotation.y = a + 0.12; p.rotation.x = -0.42 - 0.12 * al(i, 10); p.castShadow = false; g.add(p);
      P.push({ m: p, a: a + 0.12, r: R - 0.02, bas: -1.0 * hp, haut: 0.55 * h + 0.55 * hp, t0: t0 + 0.04 }); }
    if (i % 3 === 0) { const k = new T.Mesh(GEO_CAILLOU_CQ, MAT_PIERRE_CQ[(i + 2) % 3]); k.position.set(Math.sin(a + 0.17) * (R + 0.75), 0.16, Math.cos(a + 0.17) * (R + 0.75)); k.rotation.set(i, i * 2, i * 3); k.scale.setScalar(0.75 + 0.5 * al(i, 11)); g.add(k); } }
  const mB = fxMat('#ff7a2e', 0.9), mF = fxMat('#2a1a10', 0.3), bord = new T.Mesh(GEO_BORD_CQ, mB), fond = new T.Mesh(GEO_FOND_CQ, mF);
  [bord, fond].forEach((m, i) => { m.rotation.x = -Math.PI / 2; m.position.y = 0.07 - i * 0.02; m.scale.setScalar(R * (i ? 1 : 0.93)); m.renderOrder = 3 - i; g.add(m); }); /* (la braise au pied du mur, cote interieur : elle se lit d'en haut) */
  g.traverse((o) => { o.raycast = () => {}; }); scene.add(g);
  for (let k = 0; k < 5; k++) fissureCq(x, z, a0 + 0.5 + k * Math.PI * 2 / 5, R - 0.7, y, c0, D, true); /* (le sol se fend en etoile depuis ses pieds, jusqu'au mur) */
  secousse(0.3, 0.45); mottes(x, y, z, 14, 1.3); poussiere(x, y, z, 10, R, '#9a8a78'); onde(x, y + 0.05, z, R, '#a08a6a', 0.4, 0.9, true); flashLumiere(x, y + 0.5, z, '#ff7a2e', 2.2, 6, 0.35);
  emettre(FX_LUM, 20, { x, y: y + 0.1, z, r: R * 0.9, plat: true, v: [0, 2, 0], dv: 1.4, vie: [0.4, 0.8], taille: [0.12, 0.02], c: ['#fff1a8', '#ff7a1e'], grav: 4, etire: 0.03 });
  let t = 0;
  effets.push((dt) => { t += dt; if (combat !== c0 || c0.fin) { jeter(g); return true; } /* (le gardien : la prison part avec le combat) */
    if (c0.prisonJ === J) { if (t < D) majPrisonJoueur(J); else c0.prisonJ = null; } /* (ici et pas dans majCombat : l'horloge du combat se fige pendant un Bond, celle des effets non) */
    const tombe = t < D ? 0 : Math.min(1, (t - D) / 0.35);
    P.forEach((q) => { const u = Math.max(0, Math.min(1, (t - q.t0) / 0.2)), e = (1 + 2.0 * Math.pow(u - 1, 3) + 1.0 * Math.pow(u - 1, 2)) * (1 - tombe * tombe); /* (il jaillit, depasse un peu, tient, rentre) */
      q.m.visible = t >= q.t0; q.m.position.set(Math.sin(q.a) * q.r, q.bas + (q.haut - q.bas) * e, Math.cos(q.a) * q.r); });
    const e = Math.min(1, t / 0.25) * (1 - tombe);
    mB.opacity = 0.9 * e * (D - t < 0.8 && t < D ? 0.45 + 0.55 * Math.abs(Math.sin(t * 9)) : 0.78 + 0.22 * Math.sin(t * 5)); mF.opacity = 0.3 * e; /* (la braise clignote avant que le mur cede) */
    if (t < D && Math.random() < dt * 8) { const a = Math.random() * Math.PI * 2; emettre(FX_FUM, 1, { x: x + Math.sin(a) * R, y: y + 0.9, z: z + Math.cos(a) * R, v: [0, 0.7, 0], vie: [0.6, 1.0], taille: [0.4, 1.0], c: ['#b8a890', '#8a7c6c'], a: 0.35, frein: 1.5 }); }
    if (t < D + 0.35) return false; poussiere(x, y, z, 10, R, '#9a8a78'); jeter(g); return true; });
}
const PRISON_MUR = 0.7; /* (l'epaisseur du rempart cote interieur : personne ne s'approche plus pres du rayon) */
/* lui aussi : tant que le mur tient, a pied il ne le traverse pas (il glisse le long) ; en l'air il passe, et on regarde de quel cote il retombe */
function majPrisonJoueur(J) {
  if (!paysanMesh) return; const u = paysanMesh.userData, p = paysanMesh.position, dx = p.x - J.x, dz = p.z - J.z, d = Math.hypot(dx, dz);
  if (u.enVol) { J.vol = true; return; } if (J.vol) { J.vol = false; J.dedans = d < J.R; }
  const lim = J.dedans ? J.R - PRISON_MUR : J.R + PRISON_MUR; if (J.dedans ? d <= lim : d >= lim) { J.bute = 0; return; }
  const k = d > 0.001 ? lim / d : 1, nx = J.x + (d > 0.001 ? dx * k : lim), nz = J.z + dz * k; p.x = nx; p.z = nz;
  J.bute++; if (J.bute > 18 && typeof chemin !== 'undefined' && chemin.length) { chemin = []; arrivee = null; J.bute = 0; } /* (bloque net contre le mur : il s'arrete, comme au bord de l'ile) */
}
/* enfermes : 20 % de degats en plus (les coups des coequipiers arrivent deja comptes, 29zs-multi-combat.js) */
{ const blCq = blesser; blesser = function (mo, n, gros, src) { if (mo && mo.prisonT > 0 && mo.prisonV > 0 && mo.etat === 'actif' && typeof n === 'number' && n > 1 && src !== 'allie') n = Math.round(n * (1 + mo.prisonV)); return blCq.call(this, mo, n, gros, src); }; }

/* ---------- LA FAILLE (Cra) ---------- */
/* le sol se fend en ligne droite depuis ses pieds vers ou il vise : les degats et l'enracinement tombent tout de suite (un effet ne retarde jamais les degats), la
   faille court ensuite sur la bande en une fraction de seconde (fissureCq) ; des eclats de roche serrent les pieds des monstres enracines */
/* la fissure (refaite le 02/12/2026, « niveau design la flèche du Cra pour le sort du Craqueleur c'est bof », Mathieu : plus de bande terminee en pointe) : le sol
   se dechire depuis ses pieds, dans la meme pierre que la Prison du Iop. Un trou noir au trace irregulier (il divague, ses deux bords ont chacun leur dessin), un
   fond de braise qui reste allume tant qu'il est ouvert, des fentes en biais jusqu'au bord de la zone touchee (1 case de large), et sur ses deux levres une crete
   d'eclats de roche qui jaillissent au passage de la dechirure, penches vers l'exterieur et vers l'avant. Elle court en 0,3 s, reste ouverte tant que les monstres
   sont enracines (tenue), puis les eclats rentrent et le trou se referme. Dessinee dans le repere du tir (z : vers l'avant, x : en travers), seulement la ou il y
   a du sol. Le hasard est fixe par maillon : la meme faille chez les coequipiers. Gardien : elle part avec le combat */
function fissureCq(x0, z0, a, L, y0, c0, tenue, nue) { /* (nue : sans la crete d'eclats ni la poussiere, les fentes de la Prison du Iop) */
  const pas = 0.4, N = Math.ceil(L / pas), kL = nue ? 0.5 : 1; if (N < 3) return; /* (kL : les fentes de la Prison, deux fois plus fines) */ const dx = Math.sin(a), dz = Math.cos(a), cs = Math.cos(a), sn = Math.sin(a);
  const al = (i, s) => { const v = Math.sin(i * 12.9898 + s * 78.233) * 43758.5453; return v - Math.floor(v); };
  const monde = (x, z) => [x0 + x * cs + z * sn, z0 - x * sn + z * cs]; /* (du repere du tir au monde) */
  const P = []; let cc = 0; for (let i = 0; i <= N; i++) { const d = Math.min(L, i * pas), k = d / L, env = Math.pow(Math.sin(Math.PI * Math.pow(k, 0.6)), 0.6), bout = i === 0 || i === N;
    cc = Math.max(-0.3, Math.min(0.3, cc * 0.55 + (al(i, 1) - 0.5) * 0.62)); if (bout) cc = 0;
    P.push({ z: d, env, ok: solSort(x0 + dx * d, z0 + dz * d), c: cc, wl: bout ? 0.01 : (0.06 + 0.3 * env * (0.35 + 0.9 * al(i, 2))) * kL, wr: bout ? 0.01 : (0.06 + 0.3 * env * (0.35 + 0.9 * al(i, 3))) * kL }); }
  const couche = (kw, plus, y, fentes) => { const A = [], cum = [0]; for (let i = 0; i < N; i++) { const p = P[i], q = P[i + 1];
      if (p.ok && q.ok) { const pl = p.c - p.wl * kw - plus, pr = p.c + p.wr * kw + plus, ql = q.c - q.wl * kw - plus, qr = q.c + q.wr * kw + plus;
        A.push(pl, y, p.z, pr, y, p.z, ql, y, q.z, pr, y, p.z, qr, y, q.z, ql, y, q.z);
        if (fentes && i % 4 === 2 && p.env > 0.3) { const s = al(i, 9) > 0.5 ? 1 : -1, e = p.c + s * (s > 0 ? p.wr : p.wl), lg = (0.35 + 0.3 * al(i, 4)) * (0.6 + 0.4 * p.env), tx = e + s * lg, tz = p.z + (al(i, 5) - 0.2) * 0.8; /* (une fente en biais, jusqu'au bord de la zone) */
          A.push(e, y, p.z - 0.1, e, y, p.z + 0.1, tx, y, tz); const mx = (e + tx) / 2 + s * 0.02, mz = (p.z + tz) / 2; A.push(mx, y, mz - 0.045, mx, y, mz + 0.045, mx + s * lg * 0.4, y, mz + (al(i, 6) > 0.5 ? 0.34 : -0.34)); } }
      cum.push(A.length / 3); }
    const g = new T.BufferGeometry(); g.setAttribute('position', new T.Float32BufferAttribute(A, 3)); g.userData.cum = cum; return g; };
  const g = new T.Group(), trou = new T.Group(); g.position.set(x0, y0, z0); g.rotation.y = a; g.add(trou);
  const mS = fxMat('#2a1a10', 0.5), mN = fxMat('#0d0705', 0.97), mB = fxMat('#ff5a14', 0.95), mC = fxMat('#ffd27a', 0.95), C = [[couche(1, nue ? 0.04 : 0.09, 0.05, false), mS], [couche(1, 0, 0.06, true), mN], [couche(0.5, 0, 0.07, false), mB], [couche(0.18, 0, 0.078, false), mC]];
  C.forEach(([geo, m], i) => { const me = new T.Mesh(geo, m); me.renderOrder = 3 + i; me.frustumCulled = false; trou.add(me); });
  /* la crete : un eclat de roche tous les 0,8 de chaque cote (decales d'une levre a l'autre), plus hauts au milieu de la faille */
  const D = []; for (let i = 1; i < N && !nue; i++) { const p = P[i]; if (!p.ok || p.env < 0.15) continue; const s = i % 2 ? 1 : -1, H = (0.42 + 0.55 * al(i, 7)) * (0.45 + 0.55 * p.env) * (i % 5 === 0 ? 1.35 : 1), bord = p.c + s * ((s > 0 ? p.wr : p.wl) + 0.1 + 0.16 * al(i, 8));
    const pic = new T.Mesh(GEO_PIC_CQ, MAT_PIERRE_CQ[i % 3]); pic.scale.set(H * 0.72, H, H * 0.72); pic.rotation.order = 'YXZ'; pic.rotation.y = al(i, 10) * 6.28; pic.castShadow = false;
    const piv = new T.Group(); piv.position.set(bord, 0, p.z + (al(i, 11) - 0.5) * 0.2); piv.rotation.z = -s * (0.32 + 0.3 * al(i, 12)); piv.rotation.x = 0.12 + 0.3 * al(i, 13); piv.add(pic); piv.visible = false; g.add(piv);
    D.push({ piv, pic, H, t0: p.z / L * 0.3 }); }
  g.traverse((o) => { o.raycast = () => {}; }); scene.add(g);
  const T1 = Math.max(0.7, tenue || 1); let t = 0, vu = 0;
  effets.push((dt) => { t += dt; if (combat !== c0 || c0.fin) { jeter(g); return true; }
    const front = Math.min(N, Math.floor(N * t / 0.3)); C.forEach(([geo]) => geo.setDrawRange(0, geo.userData.cum[front]));
    while (vu < front) { vu++; const p = P[vu]; if (nue || !p.ok || vu % 3) continue; const [x, z] = monde(p.c, p.z); /* (la tete de la dechirure : des eclats, des braises, un peu de poussiere) */
      if (vu % 6 === 0) { poussiere(x, y0, z, 2, 0.6, '#8d7f6c'); mottes(x, y0, z, 2, 1.1); }
      emettre(FX_VIF, 3, { x, y: y0 + 0.12, z, r: 0.3, dv: 2.8, haut: true, vie: [0.3, 0.6], taille: [0.1, 0.04], c: ['#ffb24a', '#ff5a14'], grav: 7 }); }
    const ferme = Math.max(0, Math.min(1, (t - T1) / 0.45)), ch = (t < 0.35 ? 1 : Math.max(0.55, 1 - (t - 0.35) * 0.6)) * (1 - ferme); /* (le fond reste allume tant que le trou est ouvert) */
    trou.scale.x = Math.max(0.001, 1 - ferme * ferme * (3 - 2 * ferme)); mS.opacity = 0.5 * (1 - ferme); mN.opacity = 0.97 * (1 - ferme * ferme);
    mB.opacity = 0.95 * ch * (0.85 + 0.15 * Math.sin(t * 19)); mC.opacity = 0.95 * ch * (0.75 + 0.25 * Math.sin(t * 27 + 1));
    D.forEach((d, i) => { const u = t - d.t0; if (u < 0) return; d.piv.visible = true; const m = Math.min(1, u / 0.14), e = 1 + 2.2 * Math.pow(m - 1, 3) + 1.2 * Math.pow(m - 1, 2), r = Math.max(0, Math.min(1, (t - T1 - (i % 5) * 0.03) / 0.3)); /* (il jaillit, depasse un peu, tient, rentre) */
      d.pic.position.y = -0.85 * d.H + 1.2 * d.H * e * (1 - r * r); });
    if (t >= T1 + 0.6) { jeter(g); return true; } return false; });
}

function failleCra(pt, st) {
  const C = COURONNE_CRAQ.cra, M = mxc(), c0 = combat, pp = paysanMesh.position, u0 = paysanMesh.userData, a = Math.hypot(pt.x - pp.x, pt.z - pp.z) > 0.05 ? Math.atan2(pt.x - pp.x, pt.z - pp.z) : paysanMesh.rotation.y, dx = Math.sin(a), dz = Math.cos(a);
  const x0 = pp.x, z0 = pp.z, y0 = pp.y, L = C.portee, dg = Math.round(st.deg * C.mult), DF = typeof legDessine === 'function' && legDessine('faille') ? LEG_DESSIN.faille : null; /* (27/12/2026 : son dessin refait, 29zzzzze-leg-dessine.js) */ u0.angle = a; paysanMesh.rotation.y = a; let n = 0;
  c0.monstres.slice().forEach((o) => { if (o.etat !== 'actif') return; const rx = o.x - x0, rz = o.z - z0, le = rx * dx + rz * dz, cote = Math.abs(rx * dz - rz * dx), r = 0.3 * (o.d.ombre || 1);
    if (le < -r || le > L + r || cote > C.largeur / 2 + r || Math.abs((o.m ? o.m.position.y : y0) - y0) > 3.5) return;
    blesser(o, dg, true); if (o.etat !== 'actif') return; o.bloqueT = Math.max(o.bloqueT || 0, (o.d.boss ? C.boss : C.racine) * M); n++;
    if (DF) { DF.serrer(o, o.bloqueT); return; } const yo = o.m.position.y; for (let i = 0; i < 3; i++) picDePierre(o.x + Math.sin(i * 2.1 + a) * (0.45 + r), yo, o.z + Math.cos(i * 2.1 + a) * (0.45 + r), i, 0.7, 0.9 * Math.max(0.6, M)); });
  let Lv = 0.6; for (let d = 0.6; d <= L + 0.01; d += 0.4) if (solSort(x0 + dx * d, z0 + dz * d)) Lv = d; /* (jusqu'ou il y a du sol : rien ne se dessine au-dessus du vide) */
  secousse(DF ? 0.16 : 0.22, 0.4); if (DF) DF.ouvrir(x0, z0, a, Lv, y0, C.racine * M); else { fissureCq(x0, z0, a, Lv, y0, c0, C.racine * M);
  flashLumiere(x0 + dx * Math.min(Lv, 3), y0 + 0.6, z0 + dz * Math.min(Lv, 3), '#ff7a2e', 2, 7, 0.3); }
  if (n) chiffre('Enraciné' + (n > 1 ? 's' : '') + ' !', new T.Vector3(x0 + dx * Math.min(L, 4), y0 + 2.3, z0 + dz * Math.min(L, 4)), 'gros');
}

/* ---------- LE CRAQUEBOULE (Osamodas) ---------- */
/* une invocation de plus, sans vie ni menace (les monstres ne le visent pas) : il va vers le monstre le plus proche a la vitesse du Bouftou, s'arrete a portee
   (4 cases) et lui lance un gros rocher toutes les 2 s : 1,5 fois les degats de son maitre sur 1 case autour. A son arrivee (puis toutes les 16 s s'il vit assez
   longtemps) : 20 % de degats en moins pour son maitre et ses invocations pendant 6 s, 10 % pour les coequipiers. La Galvanisation le prend comme les autres */
/* (02/12/2026, « t'as mis l'ancien Craqueboule aussi (fin l'ancien design) », Mathieu) : le Craqueboule refait le 17/11, a quatre pattes, avec son squelette et
   ses mouvements (27f-craqueleurs-v2.js). Il se charge au debut du combat de l'Osamodas qui porte la Couronne ; s'il n'est pas encore la au lancer, le sort part
   quand meme (anneau, rochers, resistance) et son corps arrive des qu'il est charge : rien n'attend un chargement */
const CQB_V2 = 'craqueboule-v2';
function chargerCraqbouleV2() { if (MODELES[CQB_V2]) return Promise.resolve(); return chargerCraqbouleV2.p || (chargerCraqbouleV2.p = chargerSquelettes([CQB_V2]).then(() => { try { prechaufferSquelettes([CQB_V2]); } catch (e) { /* rien */ } }).catch(() => {}).finally(() => { chargerCraqbouleV2.p = null; })); }
function corpsCraqboule() { if (!MODELES[CQB_V2]) return null; const m = clonerSquelette(CQB_V2); m.position.set(0, 0, 0); m.rotation.set(0, 0, 0); m.traverse((o) => { o.raycast = () => {}; }); return m; }
function maillageCraqboule() {
  const C = COURONNE_CRAQ.osa, g = new T.Group(), m = corpsCraqboule(); if (m) g.add(m); g.userData = { corps: m, k: C.echelle };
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
  if (!MODELES[CQB_V2]) chargerCraqbouleV2();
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
  { const U = m.userData; if (!U.corps && MODELES[CQB_V2]) { const k = corpsCraqboule(); if (k) { m.add(k); U.corps = k; cq.faux = null; } } /* (son corps vient d'arriver) */
    if (U.corps && !cq.faux) cq.faux = { m: U.corps, d: Object.assign({}, MONSTRES.craqueboule, { modele: CQB_V2, boss: false }), rugiArrivee: true, rugiRage: true, etat: 'allie', x: cq.x, z: cq.z }; }
  cq.cd -= dt; if (cib && d <= C.portee && cq.cd <= 0 && cq.nait >= 1) { cq.cd = C.periode / galvaCadOsa(); cq.lance = 0.32;
    rocherCraqboule(cq, cib); if (cq.faux) { try { cq.faux.geste = null; attaqueSquelette(cq.faux, 'coup', () => {}); } catch (e) { /* rien */ } } } /* (le rocher part a l'instant, comme avant : son geste se joue avec, il ne retarde rien) */
  cq.cdRes -= dt; if (cq.cdRes <= 0 && cq.nait >= 1) { cq.cdRes = C.resRecharge; resistanceCraqboule(c, cq); }
  const e = 1 - Math.pow(1 - cq.nait, 3), fin = Math.min(1, cq.vie / 0.3), K = C.echelle * (0.2 + 0.8 * e) * fin;
  m.scale.setScalar(K); m.position.set(cq.x, cq.y, cq.z); m.rotation.y = cq.ry;
  if (cq.faux) { cq.faux.x = cq.x; cq.faux.z = cq.z; cq.faux.vReel = v; try { majSquelette(cq.faux, v, dt); } catch (err) { /* rien */ } } /* (son trot, son repos, son coup : son squelette) */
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
        if (!c.cqbVu) { c.cqbVu = true; if (classeDe() === 'osa' && craqRefonte() && legPorte('craq')) chargerCraqbouleV2(); } /* (le Craqueboule pret avant le premier lancer) */
        if (c.pierreT > 0) { c.pierreT -= dt; const p = paysanMesh.position; if (!c.pierreDes && Math.random() < dt * 9) emettre(FX_VIF, 1, { x: p.x + (Math.random() - 0.5) * 0.8, y: p.y + 0.1, z: p.z + (Math.random() - 0.5) * 0.8, r: 0.04, v: [0, 1.1, 0], dv: 0.2, vie: [0.4, 0.7], taille: [0.11, 0.03], c: ['#e6dcc8', '#a08a6a'] }); if (c.pierreT <= 0) { c.pierreT = 0; c.pierreR = 0; } }
        c.monstres.forEach((o) => { if (!(o.prisonT > 0)) return; o.prisonT -= dt; if (o.prisonL > COURONNE_CRAQ.iop.rayon - PRISON_MUR) o.prisonL = Math.max(COURONNE_CRAQ.iop.rayon - PRISON_MUR, o.prisonL - dt * 3); /* (pris sur le bord : pousse doucement au pied du mur) */ if (o.etat !== 'actif' || o.prisonT <= 0) { o.prisonT = 0; o.prisonV = 0; return; } if (o.refletM || o.ancre) return; /* (le reflet d'un invite : c'est le chef qui le tient) */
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
