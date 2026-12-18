'use strict';
/* L'ENUTROF (18/12/2026, Mathieu par Discord : « Tape avec sa pelle à 1,5 cases et fait 1.25 fois ses dégâts et sinon c'est une classe qui utilise des kamas pour
   attaquer à plus grande distance, elle jette des pièces en gros et aussi des sorts magiques à base de pelle. Elle est lente mais elle ralentit aussi les
   déplacements des ennemis quand elle les touche », puis « fais tout sans attendre de validation ») : la 5e classe, la vieille Enutrof de l'HDV, une femme.
   A L'ESSAI : en local et dans le mode test du compte admin seulement (comme le Roublard a ses debuts) ; les joueurs n'y ont jamais acces. Detail : ENUTROF-CLASSE.md.
   - attaque : de pres (1,5 case), un coup de pelle a 1,25 fois ses degats ; de plus loin (4 cases), une poignee de kamas lancee d'un revers de pelle ;
   - passif « Vieux os » : elle marche moins vite ; passif « Poids de l'or » : tout monstre qu'elle touche est ralenti (30 % pendant 2 s, sans cumul) ;
   - sort, la PELLE TELLURIQUE : un moulinet au ras du sol, et une grande pelle d'or spectrale jaillit de terre la ou l'on vise (2 fois ses degats, ralentit
     de moitie pendant 3 s) ;
   - ultis : zone, PLUIE DE KAMAS (trois averses de pieces d'or) ; gel, FIEVRE DE L'OR (les monstres autour d'elle se figent dans l'or) ; mono, COUP DE
     GRISOU (une enorme pelle d'or s'abat sur la cible).
   Les effets reprennent la boite a outils du jeu (22b-effets.js) ; les pieces d'or sont des formes simples, partagees. Le modele : traces/perso-v2/essai-enutrof.js. */
const ENU = { actif: (typeof TEST !== 'undefined' && !!TEST) || /^(localhost|127\.0\.0\.1)$/.test(location.hostname),
  vitesse: 4.8 / 5.6,                                    /* (« elle est lente » : 4,8 de base, contre 5,6 au Iop et 5,3 a l'Osamodas) */
  portee: 4 * S, melee: 1.5 * S, kMelee: 1.25,
  or: { k: 0.7, t: 2 },                                  /* (le Poids de l'or : -30 % de vitesse pendant 2 s) */
  sort: { recharge: 10, portee: 5 * S, rayon: 1.6 * S, part: 2, k: 0.5, t: 3 },
  ulti: { zone: { rayon: 3, part: 1, averses: 3, k: 0.6, t: 3 }, gel: { rayon: 3, part: 1, lent: 5 }, mono: { part: 5 } } };
window.ENU = ENU;
const ENU_OR = '#ffd03a', ENU_OR2 = '#ffb21e', ENU_OR3 = '#fff3b0';

function brancherEnutrof() {
/* ---------- la classe : ses chiffres, ses textes (STATS_CLASSE.enu non enumerable : la force de reference de l'ile ne la compte pas) ---------- */
Object.defineProperty(STATS_CLASSE, 'enu', { value: { pv: (l) => 75 + 15 * l, deg: (l) => Math.round(8 + 2.2 * l), cadence: 0.95, portee: ENU.portee }, enumerable: false, configurable: true });
Object.defineProperty(ARMES, 'enu', { value: ['pelle', 'Pelle'], enumerable: false, configurable: true });
CLASSES.push({ id: 'enu', nom: 'Enutrof', ico: '🪙', desc: 'Une vieille chercheuse d\'or. De près, un coup de pelle qui fait mal ; de loin (4 cases), elle lance des kamas. Tout ce qu\'elle touche est ralenti. Sa Pelle tellurique fait jaillir une pelle d\'or de terre.', sort: 'Pelle tellurique', tunique: '#d9a23a',
  role: 'Contrôle, à mi-distance', niveau: ['Moyen', 'moyen'], rang: 2, lignes: ['Ralentit tout ce qu\'elle touche.', 'De près, un coup de pelle 1,25 fois plus fort.'], sortTxt: 'une pelle d\'or jaillit de terre là où tu vises.', essai: true, femme: true });
setTimeout(() => { if (typeof COUL_CLASSE !== 'undefined') COUL_CLASSE.enu = ['#b8862a', '#ffe08a']; }, 0);   /* (apres coup : COUL_CLASSE n'existe qu'une fois 30-boucle.js charge) */
SORTS.enu = [['Pelle et kamas', 'De près (' + String(ENU.melee / S).replace('.', ',') + ' case), un coup de pelle à ' + String(ENU.kMelee).replace('.', ',') + ' fois ses dégâts ; de plus loin (' + Math.round(ENU.portee / S) + ' cases), elle lance une poignée de kamas. Tout monstre touché est ralenti.'],
  ['Pelle tellurique', 'Tu vises un point (' + Math.round(ENU.sort.portee / S) + ' cases au plus) : une grande pelle d\'or jaillit de terre et frappe tous les monstres autour (' + String(ENU.sort.rayon / S).replace('.', ',') + ' case), ' + ENU.sort.part + ' fois ses dégâts, et les ralentit de moitié pendant ' + ENU.sort.t + ' s.']];
const pc = (x) => Math.round(x * 100);
window.enBrefEnu = () => ({ passif: ['Vieux os : elle marche ' + pc(1 - ENU.vitesse) + ' % moins vite que le Iop', 'Poids de l\'or : tout monstre qu\'elle touche est ralenti de ' + pc(1 - ENU.or.k) + ' % pendant ' + ENU.or.t + ' s (sans cumul)', 'Pelle de près : à ' + String(ENU.melee / S).replace('.', ',') + ' case, son coup de pelle fait ' + String(ENU.kMelee).replace('.', ',') + ' fois ses dégâts'],
  sort: 'Pelle tellurique : une pelle d\'or jaillit de terre là où tu vises, ' + ENU.sort.part + ' fois ses dégâts autour, et ralentit de ' + pc(1 - ENU.sort.k) + ' % pendant ' + ENU.sort.t + ' s', passifSort: '' });
window.passifsEnu = () => [['Vieux os', 'elle marche ' + pc(1 - ENU.vitesse) + ' % moins vite'], ['Poids de l\'or', 'tout monstre touché ralenti de ' + pc(1 - ENU.or.k) + ' % (' + ENU.or.t + ' s)'], ['Pelle', 'de près, ' + String(ENU.kMelee).replace('.', ',') + ' fois ses dégâts']];
ULTIS.zone.nom.enu = 'Pluie de kamas'; ULTIS.gel.nom.enu = 'Fièvre de l\'or'; ULTIS.mono.nom.enu = 'Coup de grisou';
setTimeout(() => { try { if (ULTIS.cri) ULTIS.cri.nom.enu = 'Cri de l\'ours'; } catch (e) { /* rien */ } }, 0);
window.DESC_ULTIS_ENU = { zone: 'Trois averses de pièces d\'or tombent là où tu vises : chacune frappe tous les monstres de la zone (en tout, trois fois ton attaque) et les ralentit.',
  gel: 'L\'or se met à briller autour d\'elle : les monstres tout proches prennent ton attaque et restent figés dans l\'or, très ralentis pendant ' + ENU.ulti.gel.lent + ' s.',
  mono: 'Une énorme pelle d\'or s\'abat sur un seul monstre : cinq fois ton attaque.' };
/* LES PELLES (« adapte les items au perso ») : une pelle par panoplie, aux chiffres de l'arc du Cra de la meme panoplie (meme profil a distance), rares
   comprises ; les legendaires aussi, au pouvoir de l'arc tant que l'Enutrof n'a pas les siens. Leur icone : assets/icones/arme-pelle-<theme>.png
   (blender/pelles-enutrof.py) ; dans sa main, la lame prend la couleur de la panoplie (essai-enutrof.js). */
const LEG_PELLE = { wa: 'wawabbit', koulosse: 'koulosse', moon: 'moon', corail: 'corail', dcochon: 'dcochon', chene: 'chene', ancestral: 'ancestral' };
const iconePelle = (id) => { const b = id.replace(/-rare$/, ''); let m = /^arme-pelle-(.+)$/.exec(b); if (m) return 'arme-pelle-' + m[1]; m = /^leg-(.+)-pelle$/.exec(b); return m && LEG_PELLE[m[1]] ? 'arme-pelle-' + LEG_PELLE[m[1]] : 'arme-pelle'; };
Object.keys(OBJETS).filter((k) => /^arme-arc-/.test(k) || /^leg-.+-arc$/.test(k)).forEach((k) => { const o = OBJETS[k], id = k.replace(/^arme-arc-/, 'arme-pelle-').replace(/-arc$/, '-pelle');
  if (OBJETS[id]) return; OBJETS[id] = Object.assign({}, o, { id, classe: 'enu', type: o.type ? 'pelle' : o.type, icone: iconePelle(id), visuel: undefined, cale: undefined, stats: Object.assign({}, o.stats),
    nom: o.nom.replace(/^Arc\b/, 'Pelle').replace(/\bArc\b/, 'Pelle'), base: o.base ? o.base.replace(/^arme-arc-/, 'arme-pelle-').replace(/-arc$/, '-pelle') : o.base }); });
setTimeout(() => { try { if (typeof CLASSES_CONTACT !== 'undefined') CLASSES_CONTACT.enu = 'Enutrof'; if (typeof BUGS_CLASSES !== 'undefined') BUGS_CLASSES.enu = 'Enutrof'; if (typeof COUL_MULTI !== 'undefined') COUL_MULTI.enu = '#ffc23a'; } catch (e) { /* rien */ } }, 0);
/* son portrait sur l'ecran des parties : la photo faite en jeu (essai-commun.js), sinon son portrait fixe */
window.portraitEnu = (e) => { const eq = e.equip || {}; try { const L = JSON.parse(localStorage.getItem('ferme-portraits-refaits') || '{}'), k = 'enuF|' + (eq.coiffe || '') + '|' + (eq.cape || '') + '|'; if (L[k]) return L[k]; } catch (er) { /* rien */ } return 'assets/icones/heros-feminin-enu.png'; };

/* ---------- la boite a outils ---------- */
const enuI = () => { const P = typeof paysanMesh !== 'undefined' ? paysanMesh : null, I = P && P.userData.raton; return I && I.pointe ? I : null; };
const autourEnu = (x, z, r) => (combat ? combat.monstres.filter((o) => o.etat === 'actif' && Math.hypot(o.x - x, o.z - z) <= r + 0.3 * ((o.d && o.d.ombre) || 1)) : []);
/* LE POIDS DE L'OR : un monstre touche est ralenti (mo.orT, mo.orV : lus par la marche des monstres, 21-combat.js) ; sans cumul, le plus fort gagne */
function ralentirOr(mo, k, t) { if (!mo || mo.etat !== 'actif') return; if (!(mo.orT > 0) || k <= (mo.orV || 1)) mo.orV = k; mo.orT = Math.max(mo.orT || 0, t); }
let ENU_TOUCHE = null;   /* ({ mult, k, t } : pendant un coup de l'Enutrof, blesser multiplie et ralentit) */
{ const blesserE = blesser; blesser = function (mo, n, gros) { const E = ENU_TOUCHE; if (E && mo && classeDe() === 'enu') { if (E.mult && E.mult !== 1) arguments[1] = Math.max(1, Math.round(n * E.mult)); const r = blesserE.apply(this, arguments); ralentirOr(mo, E.k, E.t); return r; } return blesserE.apply(this, arguments); }; }
const avecTouche = (E, f) => { const E0 = ENU_TOUCHE; ENU_TOUCHE = E; try { return f(); } finally { ENU_TOUCHE = E0; } };
/* une piece d'or : un disque epais, une tranche plus sombre et le « K » des kamas, partagees */
const GEO_PIECE = new T.CylinderGeometry(0.15, 0.15, 0.045, 18), GEO_PIECE_K = new T.BoxGeometry(0.035, 0.052, 0.13), MAT_PIECE = new T.MeshToonMaterial({ color: '#ffcf3a', emissive: '#7a4a00', emissiveIntensity: 0.35, gradientMap: grad }), MAT_PIECE_K = new T.MeshToonMaterial({ color: '#c98a12', gradientMap: grad });
partager(GEO_PIECE, GEO_PIECE_K, MAT_PIECE, MAT_PIECE_K);
function pieceOr(k) { const g = new T.Group(), d = new T.Mesh(GEO_PIECE, MAT_PIECE), b = new T.Mesh(GEO_PIECE_K, MAT_PIECE_K); b.position.y = 0.012; g.add(d, b); g.scale.setScalar(k || 1); g.traverse((x) => { x.raycast = () => {}; }); return g; }
/* des pieces qui jaillissent d'un point, tournoient, rebondissent une fois et s'effacent (pour l'oeil) */
function giclePieces(p, n, force, taille) {
  for (let i = 0; i < n; i++) { const m = pieceOr((taille || 1) * fxEntre(0.8, 1.15)), a = fxAlea() * Math.PI * 2, v = fxEntre(0.8, 2) * (force || 1); let vx = Math.sin(a) * v, vz = Math.cos(a) * v, vy = fxEntre(3, 5.5) * (force || 1), pose = false, t = 0;
    const y0 = (typeof solA === 'function' ? solA(p.x, p.z) : p.y - 0.5) + 0.03; m.position.copy(p); m.rotation.set(fxAlea() * 6, fxAlea() * 6, 0); scene.add(m); const w = fxEntre(8, 16);
    effets.push((dt) => { t += dt; if (!pose) { vy -= 15 * dt; m.position.x += vx * dt; m.position.y += vy * dt; m.position.z += vz * dt; m.rotation.x += w * dt; m.rotation.z += w * 0.6 * dt;
        if (m.position.y <= y0 && vy < 0) { if (vy < -2.5) { vy = -vy * 0.35; vx *= 0.5; vz *= 0.5; } else { pose = true; m.position.y = y0; m.rotation.set(0, m.rotation.y, 0); } } }
      if (t > 0.9) m.scale.setScalar(Math.max(0.001, (taille || 1) * (1 - (t - 0.9) / 0.35))); if (t >= 1.25) { jeter(m); return true; } }); }
}
/* l'eclat d'or sur un monstre touche */
function eclatOr(p, gros) { etoileImpact(p, gros ? 1.2 : 0.8, ENU_OR); emettre(FX_LUM, gros ? 10 : 6, { x: p.x, y: p.y, z: p.z, r: 0.15, dv: 2.5, vie: [0.25, 0.5], taille: [0.25, 0.04], c: [ENU_OR3, ENU_OR, ENU_OR2], a: 0.9, grav: -1, frein: 3 }); }

/* ---------- l'attaque : effetFrappe('enu') ; de pres la pelle, de loin les kamas ---------- */
function coupPelle(pv, auImpact) {
  const pp = paysanMesh.position, st = { mult: ENU.kMelee, k: ENU.or.k, t: ENU.or.t };
  avecTouche(st, () => { let C = null; if (typeof JUICE_CRA !== 'undefined') C = JUICE_CRA.coup = { style: '' }; try { auImpact(); } finally { if (C) JUICE_CRA.coup = null; }
    const mo = C && C.mo; if (mo) { if (typeof reactionJuicy === 'function') reactionJuicy(mo, true); if (typeof flashSansSquelette === 'function') flashSansSquelette(mo); } });
  const y = typeof solA === 'function' ? solA(pv.x, pv.z) : pp.y; eclatOr(pv, true); mottes(pv.x, y, pv.z, 5, 0.7); onde(pv.x, y, pv.z, 1.4, ENU_OR, 0.32, 0.75); giclePieces(new T.Vector3(pv.x, y + 0.3, pv.z), 3, 0.7, 0.8);
  secousse(0.12, 0.14); if (typeof arretImage === 'function') arretImage(0.035);
}
function lancerKamas(pv, auImpact) {
  const I = enuI(), de = (I && I.pointe()) || paysanMesh.position.clone().add(new T.Vector3(0, 1, 0)), N = fxLeger() ? 3 : 5, c0 = combat; let touche = false;
  son('kamas');
  for (let i = 0; i < N; i++) { const m = pieceOr(1.15), fin = pv.clone().add(new T.Vector3((fxAlea() - 0.5) * 0.5, (fxAlea() - 0.3) * 0.3, (fxAlea() - 0.5) * 0.5)), L = de.distanceTo(fin), vol = Math.min(0.42, 0.16 + L * 0.03) * fxEntre(0.9, 1.1) + i * 0.025, haut = L * fxEntre(0.12, 0.22), w = fxEntre(14, 22);
    m.position.copy(de); scene.add(m); let t = 0, prec = de.clone();
    effets.push((dt) => { t += dt / vol; const k = Math.min(1, t); prec.copy(m.position); m.position.lerpVectors(de, fin, k); m.position.y += Math.sin(k * Math.PI) * haut; m.rotation.x += w * dt; m.rotation.y += w * 0.4 * dt;
      emettre(FX_LUM, 1, { x: m.position.x, y: m.position.y, z: m.position.z, vie: [0.12, 0.2], taille: [0.22, 0.03], c: [ENU_OR3, ENU_OR], a: 0.8 });
      if (k < 1) return; jeter(m);
      if (!touche) { touche = true; if (combat === c0 && c0 && !c0.fin) avecTouche({ mult: 1, k: ENU.or.k, t: ENU.or.t }, () => { let C = null; if (typeof JUICE_CRA !== 'undefined') C = JUICE_CRA.coup = { style: '' }; try { auImpact(); } finally { if (C) JUICE_CRA.coup = null; }
          const mo = C && C.mo; if (mo) { if (typeof reactionJuicy === 'function') reactionJuicy(mo, false); if (typeof flashSansSquelette === 'function') flashSansSquelette(mo); } });
        eclatOr(fin, false); }
      else emettre(FX_VIF, 3, { x: fin.x, y: fin.y, z: fin.z, r: 0.05, dv: 3, vie: [0.15, 0.3], taille: [0.07, 0.02], c: ['#ffffff', ENU_OR], grav: 9, frein: 2, etire: 0.04 });
      if (i === N - 1) giclePieces(fin, 2, 0.6, 0.85); return true; }); }
}
{ const effetFrappeE = effetFrappe; effetFrappe = function (classe, pv, auImpact) {
  if (classe !== 'enu') return effetFrappeE.apply(this, arguments);
  const pp = paysanMesh.position, d = Math.hypot(pv.x - pp.x, pv.z - pp.z);
  if (d <= ENU.melee + 0.6) coupPelle(pv, auImpact); else lancerKamas(pv, auImpact);
}; }
/* le son du geste : la pelle siffle de pres, les kamas tintent de loin (lancerKamas) ; jamais le bruit de l'epee du Iop pour les kamas */
{ const sonE = son; son = function (nom) { if (nom === 'epee' && combat && classeDe() === 'enu') { const c = combat.cible, pp = paysanMesh.position; if (c && Math.hypot(c.x - pp.x, c.z - pp.z) > ENU.melee + 0.6) return; } return sonE.apply(this, arguments); }; }

/* ---------- les ralentis se voient : des paillettes d'or tombent des monstres alourdis ---------- */
{ let tP = 0, t0 = performance.now(); const paillettes = () => { requestAnimationFrame(paillettes); const now = performance.now(), dt = Math.min(0.1, (now - t0) / 1000); t0 = now; if (typeof combat === 'undefined' || !combat || classeDe() !== 'enu') return; tP += dt; if (tP < 0.12) return; tP = 0;
  combat.monstres.forEach((o) => { if (o.etat !== 'actif' || !(o.orT > 0) || !o.m) return; const h = (o.haut || 1), y = o.m.position.y;
    emettre(FX_LUM, 1, { x: o.x + (fxAlea() - 0.5) * 0.6, y: y + h * fxEntre(0.4, 1), z: o.z + (fxAlea() - 0.5) * 0.6, v: [0, -0.8, 0], vie: [0.4, 0.7], taille: [0.16, 0.03], c: [ENU_OR3, ENU_OR], a: 0.85 }); }); };
  requestAnimationFrame(paillettes); }

/* ---------- la grande pelle d'or spectrale (le sort et l'ulti mono) : la pelle de l'Enutrof, agrandie, en lumiere d'or ---------- */
function pelleSpectrale(taille, haut) {   /* (haut : la lame en l'air, le manche en bas ; sinon la pelle tombe lame en avant) */
  const I = enuI(), src = I && I.pelleSrc && I.pelleSrc(), g = new T.Group(), matC = new T.MeshToonMaterial({ color: '#ffd84a', emissive: '#ffb000', emissiveIntensity: 0.55, gradientMap: grad, transparent: true, opacity: 0.92 }), matB = new T.MeshBasicMaterial({ color: '#7a4300', transparent: true, opacity: 0.9, side: T.BackSide }); const matH = new T.MeshBasicMaterial({ color: '#ffc83a', transparent: true, opacity: 0.35, depthWrite: false, blending: T.AdditiveBlending, side: T.BackSide });   /* (le halo : une aura d'or autour de la pelle, visible sur les sols sombres) */   /* (de l'or plein cerne de brun, comme le reste du jeu : une lumiere additive disparaissait sur les sols clairs de l'Arene) */
  if (src) { const s = src.clone(true); s.position.set(0, 0, 0); s.quaternion.identity(); s.scale.setScalar(1); s.updateMatrixWorld(true);
    const b0 = new T.Box3().setFromObject(s), t0 = b0.getSize(new T.Vector3()), k = taille / Math.max(t0.x, t0.y, t0.z);
    const L = []; s.traverse((x) => { if (x.isMesh) L.push(x); }); L.forEach((x) => { partager(x.geometry); x.material = matC; const e = new T.Mesh(x.geometry, matB); e.scale.setScalar(1.06); x.add(e); const h = new T.Mesh(x.geometry, matH); h.scale.setScalar(1.3); x.add(h); });   /* (la liste d'abord : un halo ajoute pendant le parcours serait parcouru a son tour ; partager : la forme est celle de sa vraie pelle, jeter ne doit pas la detruire) */
    const L2 = 1.9; s.scale.set(k * L2, k, k * L2); s.position.set(-(b0.min.x + b0.max.x) / 2 * k * L2, -b0.min.y * k, -(b0.min.z + b0.max.z) / 2 * k * L2); if (haut) { s.rotation.x = Math.PI; s.position.y = b0.max.y * k; s.position.z = -s.position.z; } g.add(s); }   /* (L2 : une pelle trapue, deux fois plus large que la vraie : de loin, une fine pelle se perdait dans la melee) */
  else { const manche = new T.Mesh(new T.CylinderGeometry(0.05, 0.05, 1, 8), matC), lame = new T.Mesh(new T.BoxGeometry(0.4, 0.5, 0.05), matC); manche.position.y = 0.75; lame.position.y = 0.25; g.add(manche, lame); g.scale.setScalar(taille); }
  g.userData.mats = [matC, matB, matH]; g.traverse((x) => { x.raycast = () => {}; x.renderOrder = 6; }); return g;
}
/* ---------- le sort : la Pelle tellurique ---------- */
function pelleTellurique(pt) {
  const E = ENU.sort, pp = paysanMesh.position, u = paysanMesh.userData, c0 = combat, a0 = Math.atan2(pt.x - pp.x, pt.z - pp.z);
  let x = pt.x, z = pt.z; { const d = Math.hypot(x - pp.x, z - pp.z); if (d > E.portee) { x = pp.x + (x - pp.x) / d * E.portee; z = pp.z + (z - pp.z) / d * E.portee; } }
  combat.cdSort = E.recharge; chemin = []; arrivee = null; combat.ordre = false; u.angle = a0; paysanMesh.rotation.y = a0;
  toast('Pelle tellurique !', 'or'); { const I = enuI(); if (I) I.sort(); } son('sort');
  const y = typeof solA === 'function' ? solA(x, z) : pp.y;
  /* le cercle d'or au sol, tout de suite ; la pelle jaillit 0,12 s apres (le coup part dans le geste, pas apres lui) */
  onde(x, y, z, E.rayon, ENU_OR, 0.25, 0.7); emettre(FX_LUM, 14, { x, y: y + 0.1, z, r: E.rayon * 0.8, plat: true, v: [0, 2, 0], dv: 0.6, vie: [0.3, 0.5], taille: [0.3, 0.05], c: [ENU_OR3, ENU_OR], a: 0.8 });
  setTimeout(() => {
    if (combat !== c0 || !c0 || c0.fin) return;
    const st = statsPerso(); avecTouche({ mult: 1, k: E.k, t: E.t }, () => autourEnu(x, z, E.rayon).forEach((o) => { blesser(o, Math.round(st.deg * E.part), true); if (typeof reactionJuicy === 'function') reactionJuicy(o, true); }));
    const g = pelleSpectrale(3.2, true); g.position.set(x, y - 3.2, z); g.rotation.set(0, a0, 0.12); scene.add(g);   /* (la lame vers le haut : elle sort de terre comme un fer de lance, le manche reste enfoui) */
    secousse(0.3, 0.3); solFendu(x, y, z, E.rayon * 0.9, false); mottes(x, y, z, 10, 1.2); poussiere(x, y, z, 10, 1.2, '#e9c98a'); giclePieces(new T.Vector3(x, y + 0.4, z), 9, 1.2, 1); onde(x, y, z, E.rayon * 1.5, ENU_OR, 0.45, 0.9);
    flashLumiere(x, y + 1.5, z, ENU_OR, 3, 8, 0.4); if (typeof arretImage === 'function') arretImage(0.05);
    let t = 0; effets.push((dt) => { t += dt; const k = t / 1.1, mo = g.userData.mats;
      const mont = t < 0.14 ? t / 0.14 : 1, e = 1 - Math.pow(1 - mont, 3); g.position.y = y - 3.2 + 2.9 * e + (t > 0.14 ? Math.sin((t - 0.14) * 3) * 0.08 : 0); g.rotation.y = a0 + t * 0.6;
      mo[0].opacity = 0.92 * (k < 0.6 ? 1 : Math.max(0, 1 - (k - 0.6) / 0.4)); mo[1].opacity = 0.9 * (k < 0.6 ? 1 : Math.max(0, 1 - (k - 0.6) / 0.4)); mo[2].opacity = (0.3 + 0.15 * Math.sin(t * 18)) * (k < 0.6 ? 1 : Math.max(0, 1 - (k - 0.6) / 0.4));
      if (t < 0.6 && fxAlea() < 0.6) emettre(FX_LUM, 2, { x: x + (fxAlea() - 0.5), y: g.position.y + fxEntre(0.5, 2.5), z: z + (fxAlea() - 0.5), v: [0, 1.2, 0], vie: [0.3, 0.5], taille: [0.24, 0.03], c: [ENU_OR3, ENU_OR], a: 0.85 });
      if (k >= 1) { jeter(g); return true; } return false; });
  }, 120);
  if (typeof annoncerMulti === 'function') try { annoncerMulti({ k: 'sort', x: q2M(pt.x), z: q2M(pt.z) }); } catch (e) { /* rien */ }
}
{ const sortT = BOUTONS_SORT.sort.tirer; BOUTONS_SORT.sort.tirer = function (v, pt) { if (classeDe() !== 'enu') return sortT.apply(this, arguments); annulerVisee(); if (combat.st) combat.st.sorts++; pelleTellurique(pt); }; }
{ const viseeE = BOUTONS_SORT.sort.visee; BOUTONS_SORT.sort.visee = function () { if (classeDe() !== 'enu') return viseeE.apply(this, arguments); return { quoi: 'sort', id: 'pelle', rayon: ENU.sort.rayon, portee: ENU.sort.portee, teinte: ENU_OR, texte: 'Vise : la pelle d\'or jaillit là où tu cliques.' }; }; }

/* ---------- les ultis ---------- */
const ULTIS_ENU = {
  zone: (q) => { const U = ENU.ulti.zone, c0 = combat, y = typeof solA === 'function' ? solA(q.x, q.z) : 0;
    onde(q.x, y, q.z, U.rayon, ENU_OR, 0.35, 0.8);
    for (let a = 0; a < U.averses; a++) setTimeout(() => { if (combat !== c0 || !c0 || c0.fin) return;
      const n = fxLeger() ? 10 : 22; for (let i = 0; i < n; i++) { const r = U.rayon * Math.sqrt(fxAlea()), an = fxAlea() * Math.PI * 2, px = q.x + Math.sin(an) * r, pz = q.z + Math.cos(an) * r, m = pieceOr(1.5), h = fxEntre(5, 8), w = fxEntre(10, 20), dl = fxAlea() * 0.12; let t = -dl;
        m.position.set(px, y + h, pz); m.visible = false; scene.add(m);
        effets.push((dt) => { t += dt; if (t < 0) return false; m.visible = true; const k = Math.min(1, t / 0.2); m.position.y = y + h * (1 - k * k) + 0.05; m.rotation.x += w * dt; m.rotation.z += w * 0.5 * dt;
          if (k < 1) return false; jeter(m); emettre(FX_VIF, 2, { x: px, y: y + 0.1, z: pz, r: 0.05, dv: 2.5, haut: true, vie: [0.15, 0.3], taille: [0.07, 0.02], c: ['#ffffff', ENU_OR], grav: 9, frein: 2, etire: 0.04 }); return true; }); }
      setTimeout(() => { if (combat !== c0 || !c0 || c0.fin) return; const st = statsPerso(); avecTouche({ mult: 1, k: U.k, t: U.t }, () => autourEnu(q.x, q.z, U.rayon).forEach((o) => blesser(o, Math.round(st.deg * U.part), a === U.averses - 1)));
        onde(q.x, y, q.z, U.rayon * 1.1, ENU_OR, 0.3, 0.7); giclePieces(new T.Vector3(q.x, y + 0.3, q.z), 6, 1, 1); secousse(0.15 + 0.08 * a, 0.2); son('kamas'); }, 200);
    }, a * 380); },
  gel: () => { const U = ENU.ulti.gel, pp = paysanMesh.position, y = pp.y, st = statsPerso();
    flashLumiere(pp.x, y + 1.2, pp.z, ENU_OR, 3, 10, 0.5); onde(pp.x, y, pp.z, U.rayon, ENU_OR, 0.5, 0.95); onde(pp.x, y, pp.z, U.rayon * 0.6, '#ffffff', 0.35, 0.8); giclePieces(new T.Vector3(pp.x, y + 0.6, pp.z), 12, 1.3, 1); secousse(0.2, 0.3);
    avecTouche({ mult: 1, k: 0.4, t: U.lent }, () => autourEnu(pp.x, pp.z, U.rayon).forEach((o) => { o.lent = Math.max(o.lent || 0, U.lent); blesser(o, Math.round(st.deg * U.part)); eclatOr(new T.Vector3(o.x, (o.m ? o.m.position.y : y) + (o.haut || 1) * 0.5, o.z), true); }));
    emettre(FX_LUM, 30, { x: pp.x, y: y + 0.3, z: pp.z, r: U.rayon, plat: true, v: [0, 2.5, 0], dv: 1, vie: [0.5, 0.9], taille: [0.3, 0.05], c: [ENU_OR3, ENU_OR, ENU_OR2], a: 0.85 }); },
  mono: (q, c) => { const U = ENU.ulti.mono, c0 = combat; if (!c) return; const y = c.m ? c.m.position.y : 0, a0 = paysanMesh.rotation.y, g = pelleSpectrale(4.2);
    g.position.set(c.x, y + 7, c.z); g.rotation.set(0, a0, 0); scene.add(g); let t = 0, frappe = false;
    effets.push((dt) => { t += dt; const mo = g.userData.mats;
      if (!frappe) { const k = Math.min(1, t / 0.22); g.position.set(c.x, y + 7 - 7 * k * k, c.z); g.rotation.x = -0.4 * (1 - k);
        if (k >= 1) { frappe = true; if (combat === c0 && c0 && !c0.fin && c.etat === 'actif') { const st = statsPerso(); avecTouche({ mult: 1, k: 0.4, t: 3 }, () => blesser(c, Math.round(st.deg * U.part), true)); }
          const p = new T.Vector3(c.x, y + 0.2, c.z); secousse(0.45, 0.4); solFendu(c.x, y, c.z, 2.2, false); mottes(c.x, y, c.z, 14, 1.5); onde(c.x, y, c.z, 3.2, ENU_OR, 0.5, 1); onde(c.x, y, c.z, 1.6, '#ffffff', 0.3, 0.9);
          giclePieces(p, 16, 1.5, 1.1); flashLumiere(c.x, y + 1, c.z, ENU_OR, 5, 10, 0.5); eclatOr(new T.Vector3(c.x, y + (c.haut || 1) * 0.5, c.z), true); if (typeof arretImage === 'function') arretImage(0.08); son('boum'); } return false; }
      const k = (t - 0.22) / 0.7; mo[0].opacity = 0.92 * Math.min(1, 1.6 * (1 - k)); mo[1].opacity = 0.9 * Math.min(1, 1.6 * (1 - k)); mo[2].opacity = 0.35 * Math.min(1, 1.6 * (1 - k)); g.position.y = y - 0.6 * Math.max(0, k - 0.4); if (k >= 1) { jeter(g); return true; } return false; }); } };
{ const exE = executerUlti; executerUlti = function (id, c, pt) {
  if (classeDe() !== 'enu' || !combat || !ULTIS_ENU[id]) return exE.apply(this, arguments);
  const pp = paysanMesh.position, u = paysanMesh.userData, q = c ? { x: c.x, z: c.z } : pt || { x: pp.x, z: pp.z };
  combat.cdUlti = rechargeUlti(); chemin = []; arrivee = null; combat.ordre = false; if (Math.hypot(q.x - pp.x, q.z - pp.z) > 0.1) { u.angle = Math.atan2(q.x - pp.x, q.z - pp.z); paysanMesh.rotation.y = u.angle; }
  toast(nomUlti(id) + ' !', 'or'); { const I = enuI(); if (I) I.ulti(); }
  if (typeof annoncerMulti === 'function') try { annoncerMulti({ k: 'ulti', id, u: c ? uidDeM(c) : 0, x: q2M(q.x), z: q2M(q.z) }); } catch (e) { /* rien */ }
  setTimeout(() => { if (combat) ULTIS_ENU[id](q, c); }, 150); }; }
{ const viseeU = BOUTONS_SORT.ulti.visee; BOUTONS_SORT.ulti.visee = function () { if (classeDe() === 'enu' && S_.ulti === 'gel') return { quoi: 'ulti', id: 'gel', instant: true }; return viseeU.apply(this, arguments); }; }   /* (la Fievre de l'or part autour d'elle, sans visee) */

/* ---------- le modele : l'Enutrof (traces/perso-v2/essai-enutrof.js) se charge des que le perso est une Enutrof ---------- */
let ESSAI_ENU = null;
const chargerEssaiEnu = () => ESSAI_ENU || (ESSAI_ENU = new Promise((ok) => { const s = document.createElement('script'); s.src = 'traces/perso-v2/essai-enutrof.js?v=' + Date.now(); s.onload = ok; s.onerror = ok; document.head.appendChild(s); }));
setInterval(() => { if (typeof classeDe !== 'function' || classeDe() !== 'enu' || window.ENU2 || window.__enuCharge) return; window.__enuCharge = true; chargerEssaiEnu();
  if (!window.__essaiCommun) { window.__essaiCommun = true; const s2 = document.createElement('script'); s2.src = 'traces/perso-v2/essai-commun.js?v=' + Date.now(); document.head.appendChild(s2); } }, 200);
{ const cacher = () => { requestAnimationFrame(cacher); if (window.ENU2 || typeof paysanMesh === 'undefined' || !paysanMesh || typeof classeDe !== 'function') return; try { if (classeDe() === 'enu') { if (paysanMesh.visible) { paysanMesh.visible = false; cacher.fait = true; } } else if (cacher.fait) { paysanMesh.visible = true; cacher.fait = false; } } catch (e) { /* rien */ } }; requestAnimationFrame(cacher); }
/* une Enutrof est toujours une femme (le modele n'existe qu'en femme) */
{ const chgT = typeof changerClasseTest === 'function' ? changerClasseTest : null; if (chgT) changerClasseTest = function (cl) { if (cl === 'enu' && S_ && S_.perso) S_.perso.sexe = 'f'; return chgT.apply(this, arguments); }; }
window.ENU_FX = { coupPelle, lancerKamas, pelleTellurique, ULTIS_ENU, pelleSpectrale, giclePieces, ralentirOr, pieceOr };
}
if (ENU.actif) brancherEnutrof();
/* ?enu=1 : la page d'essai ouvre le mode test et passe la ferme en Enutrof */
if (/[?&]enu=1/i.test(location.search)) (async () => { const att = (ms) => new Promise((r) => setTimeout(r, ms));
  for (let k = 0; k < 400 && !(typeof paysanMesh !== 'undefined' && paysanMesh && typeof entrerModeTest === 'function' && typeof S_ !== 'undefined' && S_.perso); k++) await att(250);
  await att(1500); try { if (!MODE_TEST) entrerModeTest(); await att(400); changerClasseTest('enu'); try { fermerModale(); } catch (e) {} toast('Enutrof en mode test : rien n\'est enregistré.', 'or'); } catch (e) { console.warn('enutrof', e); } })();
/* EN LIGNE, DANS LE MODE TEST DE MATHIEU SEULEMENT : rien de l'Enutrof n'existe au chargement ; elle se branche quand le compte admin entre dans le mode test */
if (!ENU.actif && typeof entrerModeTest === 'function') { const emtEnu = entrerModeTest; entrerModeTest = function () { const r = emtEnu.apply(this, arguments);
  try { if (MODE_TEST && !ENU.actif && typeof estAdmin === 'function' && estAdmin()) { ENU.actif = true; brancherEnutrof(); if (modaleOuverte === 'mode-test' && typeof ouvrirModeTest === 'function') ouvrirModeTest(); } } catch (e) { console.warn('enutrof', e); }
  return r; }; }
