'use strict';
/* LE LAPINO (02/12/2026, « Légende wabbit : on retire la cawotte on change, on met une invocation : Lapino (qui normalement dans dofus est une invocation eniripsa)
   qui permet de soin les allié », puis au formulaire, Mathieu : « 2 sorts, le lapino pose une flaque au sol qui soigne les alliés de 2% de leur hp max par seconde
   passé dedans, la flaque reste 8 secondes au sol. temps de recharge de la flaque toutes les 30 secondes. La flaque fait un rayon de 2,5 cases. temps pour pouvoir
   réinvoquer le lapino, toute les 42 secondes. et après son sort de base, il soin la personne avec le moins d'hp dans l'équipe ou son porteur de 2% des hp max de son
   invocateur (si l'osa à 10000 hp de base il soin 200 hp par seconde) tant que le lapino est en vie. le lapino reste en vie /sur le terrain 24 secondes. »).
   L'arme legendaire du Wa Wabbit, pour l'Osamodas (la Cawotte geante n'est plus lancee ; son code reste dans 22-sorts.js, sans appel) :
   - le Lapino apparait la ou tu vises (5 cases au plus) et reste 24 s ; recharge 42 s. Il suit son porteur, a sa vitesse (vitInvocOsa). Rien ne peut le frapper ;
   - LA FLAQUE : a son arrivee, la ou tu as vise, puis toutes les 30 s s'il vit assez longtemps (cristaux, Galvanisation). 2,5 cases de rayon, 8 s. Chaque joueur
     qui se tient dedans reprend 2 % de SA vie max par seconde passee dedans ;
   - LE SOIN : chaque seconde, il soigne le joueur le plus blesse (en part de sa vie) a 10 cases de lui, toi compris, de 2 % de TA vie max ; seul, c'est toi ;
   - les cristaux de l'arme (mxc) et la Galvanisation augmentent les soins, pas les durees de la flaque.
   EN GROUPE (le laboratoire a plusieurs, 29zs-multi-combat.js) : le sort est rejoue chez les coequipiers comme les autres (REJEU) : ils voient le Lapino et sa
   flaque. Chacun se soigne lui-meme dans une flaque, la sienne ou celle d'un autre (FLAQUES_LAPINO, hors rejeu). Le soin de chaque seconde est decide chez le
   porteur : pour un coequipier, il part dans un message « soin » (a qui, combien) ; celui qui le recoit se soigne et l'affiche.
   Le modele est provisoire (le Wabbit du jeu, blanc et rose, a 70 %) : les propositions sont a faire valider par Mathieu avant d'installer un vrai modele.
   A L'ESSAI : tout ceci ne vaut que dans le mode test (osaRefonte, 22-sorts.js) ; ce fichier porte aussi les textes de la refonte des autres sorts de l'Osamodas. */
const LAPINO = { duree: 24, soin: 0.02, periode: 1, portee: 20, vitesse: 3.5, echelle: 0.7, hauteur: 1.2, tenue: 'A', flaque: { rayon: 5, duree: 8, soin: 0.02, recharge: 30 } }; /* (hauteur : oreilles comprises ; tenue : A le fidele, B le soigneur a la sacoche, C l'herboriste, blender/lapino.py ; « le 1, il est vraiment mignon celui que tu as fait », Mathieu, 02/12/2026 : A, le premier de la planche) */
const FLAQUES_LAPINO = []; /* les flaques visibles ici : les miennes et celles des Lapinos de mes coequipiers */
const enRejeuLapino = () => typeof REJEU !== 'undefined' && !!REJEU.actif;
/* le sort et les textes suivent le verrou (osaRefonte, 22-sorts.js) : hors mode test, la Cawotte geante et les textes d'avant */
{ const avant = SORTS_LEG.wa.parClasse.osa, lapin = { nom: 'Lapino', teinte: '#ff86b6', recharge: 42, portee: 10, zone: LAPINO.flaque.rayon };
  Object.defineProperty(SORTS_LEG.wa.parClasse, 'osa', { get: () => (osaRefonte() ? lapin : avant), enumerable: true, configurable: true }); }
const TEXTES_OSA_REFONTE = {
  wa: 'Sort Lapino (touche 4) : un Lapino apparaît là où tu vises (jusqu\'à 5 cases de toi) et te suit pendant 24 s. Il pose une flaque de soin de 2,5 cases pendant 8 s : chaque allié dedans reprend 2 % de sa vie max par seconde. Chaque seconde, il soigne aussi le joueur le plus blessé près de lui, toi compris, de 2 % de ta vie max. Recharge 42 s. Et tes repas de Cawotte et de Fraise valent pour 2 vagues.',
  corail: 'Sort Galvanisation (touche 4) : toutes tes invocations (Bouftou, Dragonnet, Tourelle...) frappent 30 % plus fort et 15 % plus vite pendant 8 s, et celles qui sont là restent 30 % plus longtemps. Recharge 15 s.',
  chene: 'Sort Bouture (touche 4) : un Tronknyde allié pousse là où tu vises (jusqu\'à 5 cases de toi) ; il se bat 10 s à tes côtés et attire sur lui les coups des monstres autour (pas les boss, ni les tireurs). Quand il tombe ou disparaît, ses racines retiennent 1,5 s les monstres à 2 cases de lui (0,75 s un boss). Recharge 16 s.',
  ancestral: 'Sort Têtes de l\'Ancestral (touche 4) : deux têtes de serpent surgissent du sol près de toi pendant 8 s. Elles frappent jusqu\'à 5 cases, une fois par seconde, 0,8 fois tes dégâts : le monstre le plus proche de toi, sinon le plus faible à leur portée. Recharge 15 s.',
  royal: 'Sort Bouftou Royal (touche 3) : sans viser, ton Bouftou invoqué devient un Bouftou Royal pendant ' + COURONNE_OSA_REF.duree + ' s : il frappe ' + Math.round(COURONNE_OSA_REF.deg * 100) + ' % plus fort, court 20 % plus vite et charge un monstre en arrivant, puis toutes les ' + COURONNE_OSA_REF.recharge + ' s (2 fois son coup, sonné 1 s, 0,5 s pour un boss). Recharge 15 s. Et tes Bouftous donnent 25 % de laine en plus.',
  croc: 'Sort Dragonnet (touche 3) : un petit dragon de feu apparaît là où tu vises (jusqu\'à 5 cases de toi) et vole 8 s en crachant des boules de feu sur le monstre le plus proche (4 cases), qui touchent aussi ceux autour. Il tape comme ton Bouftou : 35 % de ta Puissance et de ton Agilité. Recharge 16 s.' };
Object.keys(OBJETS).forEach((id) => { const o = OBJETS[id], neuf = o && o.arme && o.type === 'fouet' && TEXTES_OSA_REFONTE[o.leg]; if (!neuf) return; const avant = o.pouvoir; Object.defineProperty(o, 'pouvoir', { get: () => (osaRefonte() ? neuf : avant), enumerable: true, configurable: true }); }); /* (les fouets legendaires) */
{ const L = LEGENDAIRES.find((x) => x.cle === 'croc'); if (L && L.pouvoirs && L.pouvoirs.fouet) { const avant = L.pouvoirs.fouet; Object.defineProperty(L.pouvoirs, 'fouet', { get: () => (osaRefonte() ? TEXTES_OSA_REFONTE.croc : avant), enumerable: true, configurable: true }); } } /* (le Heaume de Crocabulia : son texte se lit par classe) */
{ const L = LEGENDAIRES.find((x) => x.cle === 'royal'); if (L && L.pouvoirs && L.pouvoirs.fouet) { const avant = L.pouvoirs.fouet; Object.defineProperty(L.pouvoirs, 'fouet', { get: () => (osaRefonte() ? TEXTES_OSA_REFONTE.royal : avant), enumerable: true, configurable: true }); } } /* (la Couronne du Bouftou Royal, de meme) */
if (typeof EFFETS_LEG !== 'undefined') { /* (les barres des cristaux, 29zn-cristaux-barres.js) */
  const R = { wa: [cxE('Soin du Lapino, par seconde', 2, ' % de ta vie max'), cxE('Soin de la flaque, par seconde', 2, ' % de la vie max')],
    corail: [cxSec('Durée', 8), cxE('Dégâts des invocations', 30, ' %', '+'), cxE('Cadence des invocations', 15, ' %', '+'), cxSec('Vie du Bouftou en plus', 3)],
    chene: [cxE('Vie de la Bouture', 100, ' % de tes PV'), cxDg(0.8, 'Coups de la Bouture'), cxSec('Durée', 10), cxSec('Monstres enracinés à la fin', 1.5)],
    ancestral: [cxDg(0.8, 'Coups des têtes'), cxSec('Durée', 8)],
    royal: [cxSec('Durée', COURONNE_OSA_REF.duree), cxE('Dégâts du Bouftou', COURONNE_OSA_REF.deg * 100, ' %', '+'), cxE('Vitesse du Bouftou', COURONNE.osa.vit * 100, ' %', '+'), cxDg(COURONNE.osa.mult, 'Charge du Bouftou'), cxSec('Sonné', COURONNE.osa.sonne), cxE('Laine des Bouftous', 25, ' %', '+')] };
  Object.keys(R).forEach((k) => { const E = EFFETS_LEG[k]; if (!E || typeof E === 'function' || !E.osa) return; const avant = E.osa; Object.defineProperty(E, 'osa', { get: () => (osaRefonte() ? R[k] : avant), enumerable: true, configurable: true }); }); }
/* ---------- le modele (provisoire) ---------- */
/* LE MODELE (blender/lapino.py, d'apres le Lapino de Dofus, dans la patte des Wabbits du jeu) : charge au premier besoin (assets/modeles/jeu/lapino.glb). Ses oreilles,
   ses pieds et son pompon sont des pivots, animes par majLapino. Tant qu'il n'est pas arrive : le Wabbit du jeu en blanc et rose, remplace des qu'il est la. */
VERSIONS_FICHIERS['lapino.glb'] = '20261202a'; /* (le fichier porte les trois tenues : changer de tenue ne change pas le fichier) */
const SC_LAPINO = new Set([...SC_MONSTRES, 'masque', 'lisere', 'oreille_in', 'oreille_pli', 'narine', 'bouche', 'dent', 'reflet', 'pupille', 'sourcil', 'griffe', 'bouton', 'piqure', 'nervure', 'potion', 'ficelle', 'liege', 'goulot', 'noeud', 'brin']);
let lapinoCharge = null;
function chargerLapino() {
  if (MODELES.lapino) return Promise.resolve();
  return lapinoCharge || (lapinoCharge = chargerGlb('assets/modeles/jeu/lapino.glb?v=' + VERSIONS_FICHIERS['lapino.glb']).then((sc) => {
    sc.traverse((o) => { if (/^(oreille_[GD]|pied_[GD]|queue_pivot)/.test(o.name)) o.userData.articule = true; }); versToon(sc, { normales: 0.01, sansContour: SC_LAPINO });
    const m = gabarit(sc, 'Lapino' + LAPINO.tenue, LAPINO.hauteur, 'y'); fusionnerPivots(m); partager(m); MODELES.lapino = m; }).catch(() => { lapinoCharge = null; }));
}
function maillageLapino() {
  if (!MODELES.lapino) { chargerLapino(); const p = maillageLapinoProvisoire(); p.userData.k = LAPINO.echelle; p.userData.provisoire = true; return p; }
  const g = MODELES.lapino.clone(true), nom = (re) => { let r = null; g.traverse((o) => { if (!r && re.test(o.name)) r = o; }); return r; }; /* (Blender numerote les pivots de chaque tenue : oreille_G001...) */
  g.userData = { k: 1, oreilles: [nom(/^oreille_G/), nom(/^oreille_D/)], pieds: [nom(/^pied_G/), nom(/^pied_D/)], queue: nom(/^queue_pivot/) };
  /* (02/12/2026, « au niveau de son ombrage, ça fait comme des micros, comme s'il surbrillait à des moments, surtout de dos, quand on tourne proche de lui », Mathieu :
     il etait le seul personnage a projeter et a recevoir de vraies ombres (versToon les pose), or la carte des ombres n'est redessinee qu'une image sur deux
     (08-scene.js) : des qu'il bougeait, son dos etait compare a son ombre de l'image d'avant et scintillait. Comme les monstres et les autres invocations : une ombre
     ronde sous les pieds, rien de projete ni de recu) */
  ombrePieds(g, 1.1); g.traverse((o) => { o.raycast = () => {}; });
  const anneau = new T.Mesh(new T.RingGeometry(0.62, 0.78, 28), new T.MeshBasicMaterial({ color: '#7fe3a1', transparent: true, opacity: 0.9, side: T.DoubleSide, depthWrite: false })); anneau.rotation.x = -Math.PI / 2; anneau.position.y = 0.06; g.add(anneau);
  return g;
}
function maillageLapinoProvisoire() {
  const g = copieGabarit('lapino', () => { const w = MODELES.wabbit.clone(true); w.userData = {}; const c = new T.Color(), h = {};
    w.traverse((o) => { if (!o.isMesh || !o.geometry || !o.geometry.attributes.color) return; const geo = o.geometry.clone(), C = geo.attributes.color;
      for (let i = 0; i < C.count; i++) { c.setRGB(C.getX(i), C.getY(i), C.getZ(i)); c.getHSL(h);
        if (h.l < 0.16) { /* les yeux, les sourcils : gardes */ } else if (h.s > 0.45 && h.h > 0.02 && h.h < 0.13) { /* la cawotte : gardee */ }
        else if (h.s > 0.15 && h.h > 0.18 && h.h < 0.48) c.setHSL(0.94, 0.62, Math.max(0.5, Math.min(0.78, h.l * 1.5))); /* le pagne : rose */
        else c.setHSL(0.08, 0.3, Math.min(0.97, 0.66 + 0.34 * h.l)); /* le poil : blanc creme */
        C.setXYZ(i, c.r, c.g, c.b); }
      C.needsUpdate = true; o.geometry = geo; });
    return w; });
  ombrePieds(g, 1.5); g.traverse((o) => { o.raycast = () => {}; });
  const anneau = new T.Mesh(new T.RingGeometry(0.62, 0.78, 28), new T.MeshBasicMaterial({ color: '#7fe3a1', transparent: true, opacity: 0.9, side: T.DoubleSide, depthWrite: false })); anneau.rotation.x = -Math.PI / 2; anneau.position.y = 0.06; g.add(anneau);
  return g;
}
/* ---------- un soin recu (le mien) ---------- */
function soinRecuLapino(n) {
  const c = combat; if (!c || c.fin || c.deroute != null || !(c.pv > 0) || !(n > 0) || enRejeuLapino()) return 0;
  if (typeof multiCombat === 'function' && multiCombat() && MULTI_C.terre[MULTI.moi]) return 0; /* (a terre : pas de soin) */
  const a0 = c.pv; c.pv = Math.min(c.pvMax, c.pv + n); const g = Math.round(c.pv - a0); if (c.st) c.st.soins = (c.st.soins || 0) + (c.pv - a0);
  if (g > 0) { const p = paysanMesh.position; chiffre('+' + fmt(g), new T.Vector3(p.x, p.y + 1.9, p.z), 'soin'); emettre(FX_LUM, 5, { x: p.x, y: p.y + 0.9, z: p.z, r: 0.45, v: [0, 1.3, 0], dv: 0.4, vie: [0.5, 0.8], taille: [0.2, 0.04], c: ['#eaffef', '#7fe3a1'], a: 0.8 }); }
  return g;
}
/* ---------- la flaque ---------- */
const GEO_FLAQUE = new T.CircleGeometry(1, 48), GEO_FLAQUE_BORD = new T.RingGeometry(0.935, 1, 64), GEO_FLAQUE_RIDE = new T.RingGeometry(0.9, 1, 48); partager(GEO_FLAQUE, GEO_FLAQUE_BORD, GEO_FLAQUE_RIDE);
function flaqueLapino(x, y, z, mult) {
  const c0 = combat, R = LAPINO.flaque.rayon, g = new T.Group(), mk = (geo, coul, op, ordre) => { const m = new T.Mesh(geo, new T.MeshBasicMaterial({ color: coul, transparent: true, opacity: op, side: T.DoubleSide, depthWrite: false })); m.rotation.x = -Math.PI / 2; m.renderOrder = ordre; m.raycast = () => {}; g.add(m); return m; };
  /* (02/12/2026, « la flaque que pose au sol le lapino ca doit etre une flaque rose, et le rose (le cercle doit etre vu en entier, pas juste un anneau) mais tu peux faire
     un contour plus foncé si tu veux », Mathieu : un disque rose plein, bien visible, cerne d'un rose plus fonce ; avant, un vert pale presque transparent et un bord clair) */
  const eau = mk(GEO_FLAQUE, '#ff86b6', 0.52, 2), bord = mk(GEO_FLAQUE_BORD, '#c8306e', 0.95, 3), rides = [mk(GEO_FLAQUE_RIDE, '#ffe1ee', 0, 3), mk(GEO_FLAQUE_RIDE, '#ffe1ee', 0, 3)];
  g.position.set(x, y + 0.07, z); g.scale.setScalar(0.1); scene.add(g);
  const F = { x, y, z, r: R, t: LAPINO.flaque.duree, mult: mult || 1, g }; FLAQUES_LAPINO.push(F);
  onde(x, y + 0.05, z, R, '#ff86b6', 0.5, 0.8); let age = 0;
  effets.push((dt) => { age += dt; F.t -= dt; const fin = combat !== c0 || c0.fin || F.t <= -0.4;
    if (fin) { const k = FLAQUES_LAPINO.indexOf(F); if (k >= 0) FLAQUES_LAPINO.splice(k, 1); F.t = 0; jeter(g); return true; }
    const e = Math.min(1, age / 0.35), sortie = F.t < 0 ? Math.max(0, 1 + F.t / 0.4) : 1; g.scale.setScalar(R * (0.1 + 0.9 * (1 - Math.pow(1 - e, 3))));
    eau.material.opacity = (0.5 + 0.04 * Math.sin(age * 3)) * sortie; bord.material.opacity = 0.95 * sortie * (F.t < 2 && F.t > 0 ? 0.55 + 0.45 * Math.abs(Math.sin(age * 7)) : 1); /* (le bord clignote les 2 dernieres secondes) */
    rides.forEach((m, i) => { const u = ((age * 0.55 + i * 0.5) % 1); m.scale.setScalar(0.15 + 0.85 * u); m.material.opacity = 0.5 * (1 - u) * sortie; });
    if (F.t > 0 && Math.random() < dt * 14) { const a = Math.random() * Math.PI * 2, d = Math.sqrt(Math.random()) * R * 0.92; emettre(FX_LUM, 1, { x: x + Math.cos(a) * d, y: y + 0.15, z: z + Math.sin(a) * d, v: [0, 0.9, 0], dv: 0.15, vie: [0.7, 1.2], taille: [0.16, 0.03], c: ['#fff0f6', Math.random() < 0.3 ? '#ffffff' : '#ff86b6'], a: 0.7 }); }
    return false; });
  return F;
}
function soinFlaques(dt) { /* (chez chaque joueur, pour lui-meme) dans une flaque : 2 % de sa vie max par seconde passee dedans */
  const c = combat; if (!c || c.fin || c.deroute != null || !FLAQUES_LAPINO.length || !paysanMesh) return; const p = paysanMesh.position; let m = 0;
  FLAQUES_LAPINO.forEach((F) => { if (F.t > 0 && Math.hypot(p.x - F.x, p.z - F.z) <= F.r && Math.abs(p.y - F.y) < 3) m = Math.max(m, F.mult || 1); }); if (!m) return;
  c.flaqueT = (c.flaqueT || 0) + dt; if (c.flaqueT < 1) return; c.flaqueT -= 1; soinRecuLapino(Math.max(1, Math.round(c.pvMax * LAPINO.flaque.soin * m)));
}
/* ---------- le Lapino ---------- */
function finLapino(c, sansBruit) {
  const la = c && c.lapino; if (!la) return; c.lapino = null; if (la.barre) la.barre.remove();
  if (la.m) { const p = la.m.position; if (!sansBruit) { pouf(p.x, p.y, p.z, 1.6, '#7fe3a1'); emettre(FX_LUM, 10, { x: p.x, y: p.y + 0.5, z: p.z, r: 0.4, v: [0, 1.2, 0], dv: 0.8, vie: [0.5, 0.9], taille: [0.2, 0.04], c: ['#eaffef', '#f7a8c4'], a: 0.8 }); } jeter(la.m); }
}
function lapinoOsa(pt, st, S) {
  const c0 = combat; finLapino(c0, false);
  const pp = paysanMesh.position, q = pointSort(pt, (S && S.portee) || 10), x = q.x, z = q.z, ys = solA(x, z), y = Math.abs(ys - pp.y) > 1.2 ? pp.y : ys; /* (sur la passerelle ou dans une salle du laboratoire : a la hauteur du perso) */
  const m = maillageLapino(); m.scale.setScalar((m.userData.k || 1) * 0.2); poser(m, x, y, z, Math.atan2(pp.x - x, pp.z - z));
  const barre = document.createElement('div'); barre.className = 'pv-monstre allie'; barre.innerHTML = '<i></i>'; $('combat-zone').appendChild(barre);
  const M = mxc(); c0.lapino = { x, z, y, ry: m.rotation.y, vie: LAPINO.duree, vie0: LAPINO.duree, mult: M, m, barre, nait: 0, pas: 0, cdSoin: LAPINO.periode, cdFlaque: 0, fx: x, fy: y, fz: z, saut: 0, deg: (st || statsPerso()).pvMax };
  pouf(x, y, z, 2.2, '#7fe3a1'); onde(x, y + 0.05, z, 1.6, '#f7a8c4', 0.4, 0.8); chiffre('Lapino', new T.Vector3(x, y + 2.2, z), 'gros');
  if (!c0.lapinoVu) { c0.lapinoVu = true; toast('Le Lapino pose une flaque de soin (2 % de la vie max par seconde, ' + LAPINO.flaque.duree + ' s) et soigne chaque seconde le plus blessé pendant ' + LAPINO.duree + ' s.', 'or'); }
}
function cibleSoinLapino(la) { /* le joueur le plus blesse a portee du Lapino, son porteur compris ; null : tout le monde a toute sa vie */
  const c = combat, L = [], moiATerre = typeof multiCombat === 'function' && multiCombat() && MULTI_C.terre[MULTI.moi];
  if (c.deroute == null && c.pv > 0 && !moiATerre) L.push({ moi: true, part: c.pv / c.pvMax });
  if (typeof multiCombat === 'function' && multiCombat()) MULTI.avatars.forEach((A, id) => { const P = MULTI.presents[id]; if (!P || P.etat !== 'donjon' || MULTI_C.terre[id] || A.tr || A.v == null) return; const w = A.W && A.W.position; if (!w || Math.hypot(w.x - la.x, w.z - la.z) > LAPINO.portee || Math.abs(w.y - la.y) > 4) return; L.push({ id, A, part: A.v / 100 }); });
  L.sort((a, b) => a.part - b.part || (a.moi ? -1 : 1)); const t = L[0]; return t && t.part < 0.999 ? t : null;
}
function majLapino(dt) {
  const c = combat; if (!c) return; if (!enRejeuLapino()) soinFlaques(dt);
  const la = c.lapino; if (!la) return;
  la.vie -= dt; if (la.vie <= 0) { finLapino(c, false); return; }
  if (la.m.userData.provisoire && MODELES.lapino) { const anc = la.m, neuf = maillageLapino(); neuf.position.copy(anc.position); neuf.rotation.y = anc.rotation.y; scene.add(neuf); jeter(anc); la.m = neuf; } /* (le vrai modele vient d'arriver) */
  const m = la.m, pp = paysanMesh.position, a = paysanMesh.rotation.y; la.nait = Math.min(1, la.nait + dt / 0.35);
  /* il suit son porteur : un pas derriere lui, sur le cote */
  const tx = pp.x - Math.sin(a) * 1.3 + Math.cos(a) * 1.0, tz = pp.z - Math.cos(a) * 1.3 - Math.sin(a) * 1.0, dx = tx - la.x, dz = tz - la.z, D = Math.hypot(dx, dz); let v = 0;
  if (D > 30) { la.x = tx; la.z = tz; la.y = pp.y; } /* (le porteur a change d'endroit, une porte du laboratoire : il le rejoint) */
  else if (la.nait >= 1 && D > 0.5) { v = vitInvocOsa(LAPINO.vitesse) * Math.min(1, D / 0.9); const pas = Math.min(D, v * dt); la.x += dx / D * pas; la.z += dz / D * pas; tourner(la, Math.atan2(dx, dz), dt); }
  else if (la.nait >= 1) tourner(la, Math.atan2(pp.x - la.x, pp.z - la.z), dt);
  la.y += (pp.y - la.y) * Math.min(1, dt * (la.nait >= 1 ? 6 : 0)); la.pas += dt * (v > 0.3 ? 11 : 3); if (la.saut > 0) la.saut -= dt;
  /* la flaque : a l'arrivee la ou l'on a vise, puis toutes les 30 s la ou il se tient */
  la.cdFlaque -= dt; if (la.cdFlaque <= 0 && la.nait >= 1) { la.cdFlaque = LAPINO.flaque.recharge; const prem = !la.flaques; la.flaques = (la.flaques || 0) + 1; flaqueLapino(prem ? la.fx : la.x, prem ? la.fy : la.y, prem ? la.fz : la.z, la.mult * galvaDegOsa()); la.saut = 0.35; }
  /* le soin de chaque seconde (decide chez le porteur) */
  la.cdSoin -= dt; if (la.cdSoin <= 0 && la.nait >= 1) { la.cdSoin = LAPINO.periode / galvaCadOsa();
    if (!enRejeuLapino()) { const t = cibleSoinLapino(la), n = Math.max(1, Math.round(la.deg * LAPINO.soin * la.mult * galvaDegOsa()));
      if (t) { la.saut = 0.3; const vers = t.moi ? pp : t.A.W.position; for (let i = 1; i <= 4; i++) { const k = i / 5; emettre(FX_LUM, 1, { x: la.x + (vers.x - la.x) * k, y: la.y + 0.7 + Math.sin(k * Math.PI) * 0.6, z: la.z + (vers.z - la.z) * k, v: [0, 0.4, 0], vie: [0.25, 0.4], taille: [0.22, 0.04], c: ['#eaffef', '#f7a8c4'], a: 0.85 }); }
        if (t.moi) soinRecuLapino(n); else { try { envoyerMulti('soin', { a: t.id, n, d: MULTI.moi }); } catch (e) { /* rien */ } const w = t.A.W.position; chiffre('+' + fmt(n), new T.Vector3(w.x, w.y + 2.1, w.z), 'soin'); } } } }
  const saut = la.saut > 0 ? Math.sin((1 - la.saut / 0.35) * Math.PI) * 0.35 : 0, bond = v > 0.3 ? Math.abs(Math.sin(la.pas)) * 0.28 : 0.03 * Math.sin(la.pas);
  const e = 1 - Math.pow(1 - la.nait, 3), fin = Math.min(1, la.vie / 0.3), K = (m.userData.k || 1) * (0.2 + 0.8 * e) * fin, haut = Math.max(0, bond) + saut, ecrase = v > 0.3 ? Math.max(0, 0.5 - Math.abs(Math.sin(la.pas))) * 0.2 : 0; /* (il s'ecrase un peu en touchant le sol) */
  m.scale.set(K * (1 + ecrase * 0.5), K * (1 - ecrase), K * (1 + ecrase * 0.5)); m.position.set(la.x, la.y + haut, la.z); m.rotation.y = la.ry;
  { const U = m.userData, s = la.pas, t = (la.t = (la.t || 0) + dt); /* les oreilles suivent ses bonds avec un temps de retard (celle qui retombe, davantage), les pieds se tendent, le pompon fretille */
    if (U.oreilles) U.oreilles.forEach((o, i) => { if (!o) return; const souple = i ? 1.5 : 1; o.rotation.x = (v > 0.3 ? -0.3 * Math.sin(s - 0.9) * souple - 0.12 : 0.05 * Math.sin(t * 1.7 + i)) - (la.saut > 0 ? 0.25 * souple * Math.sin((1 - la.saut / 0.35) * Math.PI) : 0); o.rotation.z = (i ? -1 : 1) * 0.04 * Math.sin(t * 1.3 + i * 2); });
    if (U.pieds) U.pieds.forEach((o) => { if (o) o.rotation.x = v > 0.3 ? 0.55 * Math.max(0, Math.sin(s)) : 0; });
    if (U.queue) U.queue.rotation.y = 0.35 * Math.sin(t * (v > 0.3 ? 14 : 5)); }
  if (la.barre) { la.barre.firstChild.style.width = Math.max(0, Math.min(100, 100 * la.vie / la.vie0)).toFixed(0) + '%'; versEcran(VEC_LAPINO.set(la.x, m.position.y + 1.25, la.z), la.barre); }
}
const VEC_LAPINO = new T.Vector3();
/* ---------- l'allure du Bouftou invoque ---------- */
/* (02/12/2026, « faut améliorer aussi les déplacements du bouftou, il est trop rigide », Mathieu, pendant ses essais de la refonte : a la vitesse du porteur (5,3 a 7
   au lieu de 3,5), le Bouftou glissait d'un bloc, pattes soudees, a peine balance. Pour l'oeil seulement (ou il est, ou il va et quand il frappe ne changent pas) :
   il galope sur ses pattes, bondit a chaque foulee, se cabre en decollant et pique du nez en retombant, s'ecrase un peu au sol, se couche dans ses virages, part et
   s'arrete en douceur, baisse la tete pour son coup de boule et pour la charge du Bouftou Royal, respire a l'arret. Le Royal de la Couronne galope de meme.
   Seul son corps bouge (les morceaux qui ne sont pas a plat) : l'anneau vert et l'ombre restent au sol. Suit le verrou de la refonte, comme le reste) */
const ALLURE_BOUFTOU = { bond: 0.2, tangage: 0.17, ecrase: 0.3, roulis: 0.055, roulisMax: 0.24, pleine: 3, cadence: [5, 1.35], boule: 0.5, charge: 0.22, souffle: 0.025 }; /* (bond : en case, a pleine allure ; pleine : la vitesse du plein galop ; cadence : la foulee, a l'arret puis par point de vitesse) */
function allureBouftou(iv, v, w, dt) {
  const A = ALLURE_BOUFTOU, m = iv.m; if (!m || !(dt > 0)) return;
  if (!iv.pivotA) { const p = new T.Group(); p.name = 'allure'; m.children.slice().forEach((o) => { if (o !== iv.aura && o !== iv.royalM3 && !platRoyal(o)) p.add(o); }); m.add(p); iv.pivotA = p; } /* (son corps, sa tete et ses pattes dans un seul pivot, pose a ses pieds : ils basculent ensemble ; l'anneau et l'ombre restent dehors, au sol) */
  iv.av = (iv.av || 0) + (Math.min(v, 10) - (iv.av || 0)) * Math.min(1, dt * 9); /* (il part et s'arrete en douceur) */
  const f = Math.min(1, iv.av / A.pleine), enCharge = v > 12 ? 1 : 0; iv.gal = (iv.gal || 0) + dt * (A.cadence[0] + iv.av * A.cadence[1]) * (f > 0.04 ? 1 : 0); iv.tAl = (iv.tAl || 0) + dt;
  const g = iv.gal % Math.PI, haut = Math.sin(g), coup = iv.frappe > 0 ? Math.sin((1 - Math.max(0, iv.frappe) / 0.25) * Math.PI) : 0;
  iv.rou = (iv.rou || 0) + (Math.max(-A.roulisMax, Math.min(A.roulisMax, -w * A.roulis)) * f - (iv.rou || 0)) * Math.min(1, dt * 7);
  const bond = haut * A.bond * f + coup * 0.1, tang = -Math.cos(g) * A.tangage * f + coup * A.boule + enCharge * A.charge, ecr = Math.max(0, 0.4 - haut) * A.ecrase * f - (1 - f) * A.souffle * Math.sin(iv.tAl * 3.2);
  const ky = (m.scale.y || 1) || 1;
  const P = iv.pivotA, R3 = iv.royalM3; P.position.y = bond / ky; P.rotation.x = tang; P.rotation.z = iv.rou; P.scale.set(1 + ecr * 0.5, 1 - ecr, 1 + ecr * 0.5);
  if (R3) { const s = R3.scale.x; R3.position.y = bond / ky; R3.rotation.x = tang; R3.rotation.z = iv.rou; R3.scale.set(s * (1 + ecr * 0.5), s * (1 - ecr), s * (1 + ecr * 0.5)); } /* (le Royal de la Couronne, pose a cote du pivot : sa taille est reposee a chaque image, 29zo-couronne-royal.js) */
  const pas = iv.gal * 2, fp = Math.min(1, f * 1.15); if (m.userData.pattes) animerPattes(m, pas, fp); if (R3 && (R3.userData.pattes || R3.userData.membres)) animerPattes(R3, pas, fp);
}
{ const majInvocA = majInvoc; majInvoc = function (dt) { const c = combat, iv0 = c && c.invoc, x0 = iv0 ? iv0.x : 0, z0 = iv0 ? iv0.z : 0, a0 = iv0 ? iv0.ry : 0; const r = majInvocA.apply(this, arguments);
    try { const iv = combat && combat.invoc; if (iv && iv === iv0 && dt > 0 && osaRefonte()) { let da = iv.ry - a0; da = Math.atan2(Math.sin(da), Math.cos(da)); allureBouftou(iv, Math.hypot(iv.x - x0, iv.z - z0) / dt, da / dt, dt); } } catch (e) { console.warn('allure du Bouftou', e); }
    return r; }; }
/* ---------- les branchements ---------- */
/* chaque image, avec les autres invocations : le vrai combat (23-fin-combat.js) et le rejeu des coequipiers (29zs-multi-combat.js) appellent majCawotteGeante */
{ const mCG = majCawotteGeante; majCawotteGeante = function (dt) { const r = mCG.apply(this, arguments); majLapino(dt); return r; }; }
/* la fin : celle du combat, et celle du rejeu d'un coequipier (finRejeuAvatar range la Cawotte geante de son combat fantome) */
{ const fCG = finCawotteGeante; finCawotteGeante = function (c, abattue) { const r = fCG.apply(this, arguments); try { finLapino(c, true); } catch (e) { /* rien */ } return r; }; }
{ const nC = nettoyerCombat; nettoyerCombat = function (c) { try { finLapino(c, true); } catch (e) { /* rien */ } return nC.apply(this, arguments); }; } /* (les flaques se rangent seules : leur gardien voit la fin du combat) */
/* le soin d'un coequipier : le message « soin » */
function recevoirSoinLapino(P) { if (!P || P.a !== MULTI.moi || !(P.n > 0) || !multiCombat()) return; soinRecuLapino(Math.min(P.n, combat ? combat.pvMax : P.n)); }
if (typeof brancherCombatMulti === 'function') { const bL = brancherCombatMulti; brancherCombatMulti = function (ch) { bL.apply(this, arguments); ch.on('broadcast', { event: 'soin' }, ({ payload }) => { try { recevoirSoinLapino(payload); } catch (e) { /* rien */ } }); }; }
