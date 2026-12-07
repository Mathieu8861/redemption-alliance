'use strict';
/* LES SORTS DE GLACE DE CHAQUE CLASSE (07/12/2026, « revoir les sorts de glace, communs actuellement, pour qu'ils soient differents pour chaque classe », puis au
   formulaire : « Mur de givre », « Bouftou des neiges », « Mode test d'abord », Mathieu). L'ulti de gel avait la meme forme chez le Cra et l'Osamodas : un cercle de
   pics de 1,5 case sur la cible, 5 s de ralentissement. Le Iop a deja le sien depuis le 02/12/2026 (l'Epee de givre, tout autour de lui, givreIop, 22-sorts.js).
   - Cra, MUR DE GIVRE : la fleche se plante la ou il vise (8 cases au plus) et un mur de pics se dresse en travers, 5 cases de large, pendant 4 s. Chaque monstre
     qui le touche ou le traverse prend une fois les degats du sort (son attaque) et reste ralenti 5 s apres l'avoir quitte.
   - Osamodas, BOUFTOU DES NEIGES : un Bouftou de glace se pose la ou il vise (6 cases au plus) et reste 6 s ; chaque seconde, il souffle une onde de froid a
     2,5 cases (un huitieme de son attaque, ralentit 5 s), puis il eclate en pics (un quart de son attaque). Un monstre reste dans la zone tout du long : les degats
     du sort d'avant, en tout. Il ne se bat pas et on ne peut pas le viser.
   A L'ESSAI : tout ne vaut que dans le mode test (glaceRefonte). A LA SORTIE POUR TOUS : GLACE_REFONTE.tous = true. En groupe, celui qui lance dit a ses
   coequipiers s'il joue la refonte (P.g, comme P.r pour l'Osamodas, 29zs-multi-combat.js). GLACE_REFONTE.essai : pour le banc. */
const GLACE_REFONTE = { tous: false, essai: false };
const glaceRefonte = () => { if (typeof REJEU !== 'undefined' && REJEU.actif) return !!REJEU.actif.glaceRef; return GLACE_REFONTE.tous || GLACE_REFONTE.essai || (typeof MODE_TEST !== 'undefined' && !!MODE_TEST); };
const MUR_GIVRE = { portee: 16, long: 10, epais: 0.45, duree: 4, lent: 5, vitesse: 14 }; /* (S = 2 : 8 cases de portee, 5 cases de large) */
const BOUFTOU_NEIGES = { portee: 12, rayon: 5, duree: 6, pas: 1, partOnde: 0.125, partFin: 0.25, lent: 5, echelle: 0.55 }; /* (6 cases de portee, onde a 2,5 cases) */

/* les textes de l'ulti suivent le verrou : hors mode test, la Fleche glacee et le Fouet de givre d'avant */
{ const G = ULTIS.gel, nom0 = Object.assign({}, G.nom), desc0 = G.desc, ch0 = G.chiffres, cas = (n) => String(n / S).replace('.', ',');
  const NOMS = { cra: 'Mur de givre', osa: 'Bouftou des neiges' };
  const DESC = {
    cra: () => 'Ta flèche se plante là où tu vises (' + cas(MUR_GIVRE.portee) + ' cases au plus) et un mur de pics de glace se dresse en travers, ' + cas(MUR_GIVRE.long) + ' cases de large, pendant ' + MUR_GIVRE.duree + ' s. Chaque monstre qui le touche ou le traverse prend des dégâts une fois et reste ralenti ' + MUR_GIVRE.lent + ' s : il marche bien plus lentement et frappe deux fois moins vite.',
    osa: () => 'Un Bouftou de glace se pose là où tu vises (' + cas(BOUFTOU_NEIGES.portee) + ' cases au plus) et reste ' + BOUFTOU_NEIGES.duree + ' s. Chaque seconde, il souffle une onde de froid à ' + cas(BOUFTOU_NEIGES.rayon) + ' cases : les monstres touchés prennent de petits dégâts et sont ralentis ' + BOUFTOU_NEIGES.lent + ' s (ils marchent bien plus lentement et frappent deux fois moins vite). À la fin, il éclate en pics de glace.'
  };
  ['cra', 'osa'].forEach((cl) => Object.defineProperty(G.nom, cl, { get: () => (glaceRefonte() ? NOMS[cl] : nom0[cl]), enumerable: true, configurable: true }));
  Object.defineProperty(G, 'desc', { get: () => { const cl = classeDe(); return glaceRefonte() && DESC[cl] ? DESC[cl]() : desc0; }, enumerable: true, configurable: true });
  G.chiffres = (d) => { const cl = classeDe(); if (!glaceRefonte() || !DESC[cl]) return ch0(d);
    return cl === 'cra' ? [d + ' dégâts par monstre', 'mur de ' + cas(MUR_GIVRE.long) + ' cases, ' + MUR_GIVRE.duree + ' s', 'ralentit ' + MUR_GIVRE.lent + ' s']
      : [Math.round(d * BOUFTOU_NEIGES.partOnde) + ' par onde', Math.round(d * BOUFTOU_NEIGES.partFin) + ' en éclatant', 'ralentit ' + BOUFTOU_NEIGES.lent + ' s']; }; }

const solGlace = (x, z) => { const c = caseIci(x, z); return c ? posCase(c).y : solA(x, z); };
/* appele par executerUlti (22-sorts.js) : vrai si le sort de glace de la classe est parti */
function glaceDeClasse(c, pt) {
  if (!combat || !glaceRefonte()) return false; const cl = classeDe(), q = c ? { x: c.x, z: c.z } : pt; if (!q || (cl !== 'cra' && cl !== 'osa')) return false;
  if (cl === 'cra') murDeGivre(q); else bouftouNeiges(q); return true;
}
/* le geste, puis la fleche ou le fouet jusqu'au point, comme les autres ultis ; « auPoint » part a l'impact */
function gesteGlace(classe, x, y, z, auPoint) {
  const u = paysanMesh.userData, pp = paysanMesh.position, c0 = combat;
  combat.cdUlti = rechargeUlti(); chemin = []; arrivee = null; combat.ordre = false; u.angle = Math.atan2(x - pp.x, z - pp.z); paysanMesh.rotation.y = u.angle;
  toast(nomUlti('gel') + ' !', 'or');
  u.attaque = { t: 0, classe, base: u.angle, tour: false, surFrappe: () => effetFrappe(classe, new T.Vector3(x, y + 0.45, z), () => { if (combat === c0 && !c0.fin) auPoint(c0); }, 'gel') };
}

/* ---------- le Mur de givre du Cra ---------- */
function murDeGivre(pt) {
  const pp = paysanMesh.position, q = pointLibre(pt, MUR_GIVRE.portee), x = q.x, z = q.z, y = solGlace(x, z), st = statsPerso();
  let dx = x - pp.x, dz = z - pp.z, L0 = Math.hypot(dx, dz); if (L0 < 0.05) { dx = Math.sin(paysanMesh.rotation.y); dz = Math.cos(paysanMesh.rotation.y); L0 = 1; } dx /= L0; dz /= L0;
  gesteGlace('cra', x, y, z, (c0) => murSeDresse(c0, st, x, y, z, dx, dz));
}
function murSeDresse(c0, st, x, y, z, dx, dz) {
  const M = MUR_GIVRE, wx = -dz, wz = dx, demi = M.long / 2, touches = new Set(), aD = Math.atan2(dz, dx);
  /* les pics : deux rangees decalees, plus hauts au milieu, penches un peu vers l'avant ou l'arriere ; ils jaillissent du centre vers les bouts et fondent ensemble */
  const L = []; let j = 0;
  for (let s = -demi; s <= demi + 0.01; s += 0.3, j++) for (const r of [-1, 1]) {
    const f = Math.abs(s) / demi, sx = s + (r > 0 ? 0.15 : 0), px = x + wx * sx + dx * r * 0.17, pz = z + wz * sx + dz * r * 0.17, t0 = Math.abs(sx) / M.vitesse, a = aD + (r > 0 ? 0 : Math.PI);
    const quat = new T.Quaternion().setFromAxisAngle(new T.Vector3(Math.sin(a), 0, -Math.cos(a)), fxEntre(0.08, 0.28)).multiply(new T.Quaternion().setFromAxisAngle(AXE_Y, fxAlea() * 6.28));
    L.push({ x: px, y: solGlace(px, pz) - 0.05, z: pz, h: fxEntre(0.85, 1.15) * (r > 0 ? 1.9 - 0.6 * f : 1.4 - 0.4 * f), s: r > 0 ? 1.7 : 1.4, q: quat, t0, tenue: Math.max(0.3, M.duree - t0) }); }
  picsDeGlace(L);
  /* le sol gele sous le mur, et le temps fort : un eclair froid, la glace qui craque */
  const g = new T.Group(), plaque = new T.Mesh(GEO_TRAIT_SOL, fxMat('#e8f6ff', 0)), bord = new T.Mesh(GEO_TRAIT_SOL, fxMat('#9fd8ff', 0)); plaque.renderOrder = 2; bord.renderOrder = 3; g.add(bord, plaque);
  g.position.set(x, y + 0.05, z); g.rotation.y = Math.atan2(-wz, wx);
  const vie = M.duree + 0.5; fxVie(g, vie, (k) => { const t = k * vie, e = Math.min(1, t * M.vitesse / demi), a = t < vie - 0.5 ? 1 : (vie - t) / 0.5;
    plaque.scale.set(Math.max(0.01, M.long * e), 1, 1.1); plaque.material.opacity = 0.5 * a; bord.scale.set(Math.max(0.01, M.long * e + 0.3), 1, 1.6); bord.material.opacity = 0.35 * a; });
  flashLumiere(x, y + 1, z, '#9fd8ff', 3, 8, 0.45); son('glace'); if (typeof arretImage === 'function') arretImage(0.05);
  emettre(FX_FUM, 14, { x, y: y + 0.15, z, r: 0.3, plat: true, dv: 2.5, vie: [1.0, 1.5], taille: [0.6, 1.6], c: ['#f2fbff', '#cfeaff'], a: 0.5, frein: 2.5, vrot: 0.6, entree: 0.15 });
  for (let i = 0; i < 5; i++) { const s = (i / 4 - 0.5) * M.long; emettre(FX_VIF, 6, { x: x + wx * s, y: y + 0.4, z: z + wz * s, r: 0.2, dv: 2.6, haut: true, vie: [0.35, 0.6], taille: [0.09, 0.03], c: ['#ffffff', '#cfeeff', '#8fc8ee'], grav: 8, frein: 1.2, etire: 0.02 }); }
  /* le mur garde la place : chaque monstre qui le touche (la partie deja sortie) prend les degats une fois et reste ralenti tant qu'il y est, puis 5 s */
  let t = 0, neige = 0;
  const toucher = () => { const ext = Math.min(demi, t * M.vitesse); c0.monstres.slice().forEach((o) => { if (o.etat !== 'actif') return; const rx = o.x - x, rz = o.z - z, s = rx * wx + rz * wz, p = rx * dx + rz * dz;
    const dehors = Math.max(0, Math.abs(s) - ext), d = Math.hypot(p, dehors); if (d > M.epais + 0.3 * ((o.d && o.d.ombre) || 1)) return;
    o.lent = Math.max(o.lent || 0, M.lent); if (touches.has(o)) return; touches.add(o);
    if (typeof monstreGivre === 'function') monstreGivre(o); givre(new T.Vector3(o.x, o.m.position.y + (o.haut || 1.4) * 0.45, o.z)); blesser(o, st.deg); }); };
  toucher(); effets.push((dt) => { t += dt; if (combat !== c0 || c0.fin) return true;
    if (t < M.duree) { toucher(); neige += dt; if (neige > 0.12) { neige = 0; const s = fxEntre(-demi, demi); emettre(FX_VIF, 1, { x: x + wx * s, y: y + fxEntre(1.2, 2.2), z: z + wz * s, v: [0, -0.7, 0], dv: 0.2, vie: [0.8, 1.2], taille: [0.07, 0.05], c: ['#ffffff', '#e2f4ff'], a: 0.95, frein: 0.4 }); } return false; }
    return true; });
}
/* la visee du mur : une bande en travers, la ou il se dressera, et la portee autour du Cra */
const MUR_VUE = (() => { const g = new T.Group(), m = new T.Mesh(GEO_TRAIT_SOL, new T.MeshBasicMaterial({ color: '#9fd8ff', transparent: true, opacity: 0.45, depthWrite: false, depthTest: false, side: T.DoubleSide }));
  m.renderOrder = 3; g.add(m); g.userData.m = m; g.visible = false; scene.add(g); return g; })();
{ const B = BOUTONS_SORT.ulti, v0 = B.visee; B.visee = function () { const v = v0.apply(this, arguments); if (!v || v.id !== 'gel' || !glaceRefonte()) return v; const cl = classeDe();
    if (cl === 'cra') return Object.assign(v, { mur: true, rayon: MUR_GIVRE.long / 4, portee: MUR_GIVRE.portee, libre: true, teinte: '#9fd8ff' });
    if (cl === 'osa') return Object.assign(v, { rayon: BOUFTOU_NEIGES.rayon, portee: BOUFTOU_NEIGES.portee, teinte: '#9fd8ff' });
    return v; }; }
{ const mv0 = majVisee; majVisee = function (s) { if (!visee || !visee.mur || !combat) { MUR_VUE.visible = false; return mv0.apply(this, arguments); }
    const pp = paysanMesh.position, q = pointLibre(visee.point, visee.portee); let dx = q.x - pp.x, dz = q.z - pp.z; const L0 = Math.hypot(dx, dz) || 1; dx /= L0; dz /= L0;
    VISEUR.visible = false; VISEE_LIGNE.visible = false; VISEE_CONE.visible = false; if (typeof marqueMono !== 'undefined' && marqueMono) marqueMono.style.display = 'none';
    PORTEE_VUE.visible = true; PORTEE_VUE.position.set(pp.x, pp.y + 0.08, pp.z); PORTEE_VUE.scale.setScalar(visee.portee);
    MUR_VUE.visible = true; MUR_VUE.position.set(q.x, solGlace(q.x, q.z) + 0.09, q.z); MUR_VUE.rotation.y = Math.atan2(-dx, -dz); /* (le long de -dz, dx : en travers de la visee) */
    MUR_VUE.userData.m.scale.set(MUR_GIVRE.long, 1, MUR_GIVRE.epais * 2); MUR_VUE.userData.m.material.opacity = 0.42 + Math.sin(s * 6) * 0.08; }; }
{ const av0 = annulerVisee; annulerVisee = function () { MUR_VUE.visible = false; return av0.apply(this, arguments); }; }

/* ---------- le Bouftou des neiges de l'Osamodas ---------- */
/* (un Bouftou sculpte dans la glace, de la meme matiere que les pics du givre : facettes, reflets, un peu translucide, et un contour bleu nuit au lieu du noir ;
   blanc creme, il se confondait avec les Bouftous des vagues) */
const modeleBouftouNeiges = () => copieGabarit('bouftouNeiges', () => { const g = fusionnerBouftou(creerBouftou(T, maille, {})); ombrePieds(g, 2.4);
  const glace = new T.MeshPhongMaterial({ color: '#d4ecff', emissive: '#2f74b0', emissiveIntensity: 0.42, specular: '#ffffff', shininess: 90, flatShading: true, transparent: true, opacity: 0.94 }), bord = new T.MeshBasicMaterial({ color: '#1f5a8a', side: T.BackSide });
  g.traverse((o) => { if (!o.isMesh || o.material === OMBRE_PIEDS) return; o.material = o.material.side === T.BackSide ? bord : glace; o.castShadow = false; }); return g; });
function bouftouNeiges(pt) {
  const q = pointSort(pt, BOUFTOU_NEIGES.portee), x = q.x, z = q.z, y = solGlace(x, z), st = statsPerso();
  gesteGlace('osa', x, y, z, (c0) => poserBouftouNeiges(c0, st, x, y, z));
}
function poserBouftouNeiges(c0, st, x, y, z) {
  const B = BOUFTOU_NEIGES, R = B.rayon, pp = paysanMesh.position, ry = Math.atan2(x - pp.x, z - pp.z), m = modeleBouftouNeiges(); m.traverse((o) => { o.raycast = () => {}; });
  m.scale.setScalar(0.001); poser(m, x, y, z, ry);
  /* la zone au sol : un voile de givre et son bord, qui battent a chaque onde */
  const zone = new T.Group(), voile = new T.Mesh(GEO_DISQUE, fxMat('#e8f6ff', 0)), bord = new T.Mesh(new T.RingGeometry(0.95, 1, 48), fxMat('#9fd8ff', 0)); voile.rotation.x = bord.rotation.x = -Math.PI / 2; voile.renderOrder = 2; bord.renderOrder = 3;
  zone.add(voile, bord); zone.position.set(x, y + 0.06, z); zone.scale.setScalar(R); zone.traverse((o) => { o.raycast = () => {}; }); scene.add(zone);
  pouf(x, y, z, 2.6, '#e8f6ff'); flashLumiere(x, y + 1, z, '#9fd8ff', 2.5, 6, 0.35); son('glace');
  emettre(FX_VIF, 24, { x, y: y + 0.4, z, r: 0.3, dv: 3, haut: true, vie: [0.35, 0.6], taille: [0.1, 0.03], c: ['#ffffff', '#cfeeff', '#8fc8ee'], grav: 8, frein: 1.2, etire: 0.02 });
  const frapper = (part, fin) => { c0.monstres.slice().forEach((o) => { if (o.etat !== 'actif' || Math.hypot(o.x - x, o.z - z) > R + 0.3 * ((o.d && o.d.ombre) || 1)) return;
    const neuf = !(o.lent > 0); o.lent = Math.max(o.lent || 0, B.lent); if (neuf && typeof monstreGivre === 'function') monstreGivre(o); if (!fin) givre(new T.Vector3(o.x, o.m.position.y + (o.haut || 1.4) * 0.45, o.z));
    blesser(o, Math.max(1, Math.round(st.deg * part))); }); };
  const onde_ = () => { onde(x, y, z, R, '#bfe6ff', 0.7, 0.75, true); onde(x, y, z, R * 0.7, '#ffffff', 0.5, 0.4);
    emettre(FX_FUM, 8, { x, y: y + 0.2, z, r: 0.4, plat: true, dv: R * 1.4, vie: [0.6, 0.9], taille: [0.4, 1.1], c: ['#f2fbff', '#cfeaff'], a: 0.45, frein: 2.2, vrot: 0.6, entree: 0.08 });
    emettre(FX_VIF, 14, { x, y: y + 0.6, z, r: 0.3, plat: true, dv: R * 1.6, vie: [0.35, 0.55], taille: [0.07, 0.03], c: ['#ffffff', '#cfeeff'], a: 1, frein: 2, etire: 0.02 }); };
  let t = 0, n = 0, souffle = 0, fini = false;
  const ranger = () => { jeter(m); jeter(zone); };
  effets.push((dt) => { t += dt; if (combat !== c0 || c0.fin) { ranger(); return true; }
    /* il apparait (un petit rebond), respire, et se tasse a chaque onde */
    const k0 = Math.min(1, t / 0.18), pop = k0 < 1 ? k0 * 1.15 : 1.15 - 0.15 * Math.min(1, (t - 0.18) / 0.1), ecr = Math.max(0, 1 - souffle / 0.25);
    m.scale.set(B.echelle * pop * (1 + 0.12 * ecr), B.echelle * pop * (1 - 0.16 * ecr + 0.02 * Math.sin(t * 4)), B.echelle * pop * (1 + 0.12 * ecr)); souffle += dt;
    const a = t > B.duree - 0.3 ? Math.max(0, (B.duree - t) / 0.3) : Math.min(1, t / 0.3); voile.material.opacity = (0.16 + 0.1 * ecr) * a; bord.material.opacity = (0.55 + 0.35 * ecr) * a;
    if (fxAlea() < dt * 8) emettre(FX_VIF, 1, { x: x + fxEntre(-0.4, 0.4), y: y + fxEntre(0.4, 0.9), z: z + fxEntre(-0.4, 0.4), v: [0, -0.4, 0], dv: 0.2, vie: [0.6, 1.0], taille: [0.06, 0.04], c: ['#ffffff', '#d6f0ff'], a: 0.95, grav: 0.6, frein: 1 }); /* (des flocons tombent de lui) */
    while (n * B.pas <= t && n * B.pas < B.duree - 1e-6) { n++; souffle = 0; onde_(); frapper(B.partOnde, false); } /* (une onde a 0, 1, 2... 5 s) */
    if (t >= B.duree && !fini) { fini = true; /* il eclate en pics, et ses eclats rebondissent */
      if (typeof explosionGel === 'function') explosionGel(x, y, z, R); frapper(B.partFin, true);
      emettre(FX_VIF, 30, { x, y: y + 0.5, z, r: 0.4, dv: 4, haut: true, vie: [0.4, 0.8], taille: [0.12, 0.04], c: ['#ffffff', '#cfeeff', '#8fc8ee'], grav: 9, frein: 1, etire: 0.02, sol: y + 0.04, rebond: 0.3 });
      ranger(); return true; }
    return false; });
}

/* en groupe : celui qui lance dit s'il joue la refonte ; chez celui qui regarde, son sort est rejoue de meme (29zs-multi-combat.js) */
if (typeof annoncerMulti === 'function') { const am0 = annoncerMulti; annoncerMulti = function (P) { try { if (P && !REJEU.actif && glaceRefonte()) P.g = 1; } catch (e) { /* rien */ } return am0.apply(this, arguments); }; }
if (typeof rejouer === 'function') { const rj0 = rejouer; rejouer = function (A, P) { try { const ctx = ctxAvatar(A); if (ctx) ctx.glaceRef = !!(P && P.g); } catch (e) { /* rien */ } return rj0.apply(this, arguments); }; }
