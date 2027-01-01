'use strict';
/* L'ENUTROF (18/12/2026, Mathieu par Discord : « Tape avec sa pelle à 1,5 cases et fait 1.25 fois ses dégâts et sinon c'est une classe qui utilise des kamas pour
   attaquer à plus grande distance, elle jette des pièces en gros et aussi des sorts magiques à base de pelle. Elle est lente mais elle ralentit aussi les
   déplacements des ennemis quand elle les touche », puis « fais tout sans attendre de validation ») : la 5e classe, la vieille Enutrof de l'HDV, une femme.
   A L'ESSAI : en local et dans le mode test du compte admin seulement (comme le Roublard a ses debuts) ; les joueurs n'y ont jamais acces. Detail : ENUTROF-CLASSE.md.
   - attaque : de pres (2 cases depuis le 26/12/2026), un coup de pioche a 1,25 fois ses degats ; de plus loin (4 cases), une poignee de kamas lancee d'un revers de pelle ;
   - passif « Vieux os » : elle marche moins vite ; passif « Poids de l'or » : tout monstre qu'elle touche est ralenti (30 % pendant 2 s, sans cumul) ;
   - sort, la PELLE TELLURIQUE : un moulinet au ras du sol, et une grande pelle d'or spectrale jaillit de terre la ou l'on vise (2 fois ses degats, ralentit
     de moitie pendant 3 s) ;
   - ultis : zone, PLUIE DE KAMAS (trois averses de pieces d'or) ; gel, FIEVRE DE L'OR (les monstres autour d'elle se figent dans l'or) ; mono, COUP DE
     GRISOU (une enorme pelle d'or s'abat sur la cible).
   LE KIT DU CHERCHEUR D'OR (24/12/2026, « les choses liées aux kamas on garde, mais la pioche, le côté on creuse, chercheur d'or, mine », puis « Oui, code-le », Mathieu) :
   la pelle devient une pioche ; la Pelle tellurique devient la VEINE D'OR (memes chiffres) ; passif FILON ; trois sorts de plus (Wagonnet, Galerie, Ruee vers l'or) ;
   la Fievre de l'or couvre les monstres d'or, le Coup de grisou explose. Les effets et les nouveaux sorts sont dans 29zzza-mineur.js.
   Les effets reprennent la boite a outils du jeu (22b-effets.js) ; les pieces d'or sont des formes simples, partagees. Le modele : traces/perso-v2/essai-enutrof.js. */
const ENU = { actif: (typeof TEST !== 'undefined' && !!TEST) || /^(localhost|127\.0\.0\.1)$/.test(location.hostname) || CLASSES_DESSIN_ICI,   /* (CLASSES_DESSIN_ICI, 02-donnees.js : en vrai perso sur le compte de Mathieu) */
  vitesse: 4.8 / 5.6,                                    /* (« elle est lente » : 4,8 de base, contre 5,6 au Iop et 5,3 a l'Osamodas) */
  portee: 4 * S, melee: 2 * S, kMelee: 1.25,             /* (2 cases, 1,5 avant le 26/12/2026 : « augmenter la portee des auto-attaques avec l'arme au cac », Mathieu) */
  or: { k: 0.7, t: 2 },                                  /* (le Poids de l'or : -30 % de vitesse pendant 2 s) */
  filon: { n: 4, mult: 2, duree: 6 },                    /* (Filon : le 4e coup de pioche sur un meme monstre fait double degats ; les eclats plantes tiennent 6 s) */
  sort: { recharge: 9, portee: 5 * S, rayon: 1.6 * S, part: 2.4, k: 0.5, t: 3 },
  wagon: { recharge: 9, portee: 6 * S, demiLarge: 1.3, mult: 2.8, vitesse: 24, k: 0.6, t: 2.5, sonne: 0.35 },
  galerie: { recharge: 10, portee: 4 * S, rayon: 1.6 * S, mult: 2.8, k: 0.5, t: 2 },
  ruee: { recharge: 14, duree: 8, vitesse: 0.3, ricochets: 3, part: 0.8, saut: 2.5 * S },
  ulti: { zone: { rayon: 3, part: 1, averses: 3, k: 0.6, t: 3 }, gel: { rayon: 3, part: 1, lent: 5 }, mono: { part: 5 } } };
window.ENU = ENU;
const ENU_OR = '#ffd03a', ENU_OR2 = '#ffb21e', ENU_OR3 = '#fff3b0';

function brancherEnutrof() {
/* ---------- la classe : ses chiffres, ses textes (STATS_CLASSE.enu non enumerable : la force de reference de l'ile ne la compte pas) ---------- */
Object.defineProperty(STATS_CLASSE, 'enu', { value: { pv: (l) => 75 + 15 * l, deg: (l) => Math.round(8 + 2.2 * l), cadence: 0.95, portee: ENU.portee }, enumerable: false, configurable: true });
Object.defineProperty(ARMES, 'enu', { value: ['pelle', 'Pioche'], enumerable: false, configurable: true });
CLASSES.push({ id: 'enu', nom: 'Enutrof', ico: '🪙', desc: 'Vieux chercheur ou vieille chercheuse d\'or. De près, un coup de pioche qui fait mal ; de loin (4 cases), un kama lancé droit comme une balle. Tout monstre touché est ralenti. Sa Veine d\'or file sous terre et jaillit en cristaux.', sort: 'Veine d\'or', tunique: '#d9a23a',
  role: 'À mi-distance', /* (26/12/2026 : « Contrôle, à mi-distance » passait à la ligne et laissait « distance » tout seul ; le contrôle est dit juste dessous, « Ralentit tout monstre touché ») */ niveau: ['Moyen', 'moyen'], rang: 2, lignes: ['Ralentit tout monstre touché.', 'Le 4e coup de pioche sur un même monstre fait double dégâts.'], sortTxt: 'l\'or file sous terre et jaillit en cristaux là où tu vises.', essai: true });
setTimeout(() => { if (typeof COUL_CLASSE !== 'undefined') COUL_CLASSE.enu = ['#b8862a', '#ffe08a']; }, 0);   /* (apres coup : COUL_CLASSE n'existe qu'une fois 30-boucle.js charge) */
SORTS.enu = [['Pioche et kamas', 'De près (' + String(ENU.melee / S).replace('.', ',') + ' cases), un coup de pioche à ' + String(ENU.kMelee).replace('.', ',') + ' fois ses dégâts, et le ' + ENU.filon.n + 'e coup sur un même monstre ouvre un filon : dégâts doublés ; de plus loin (' + Math.round(ENU.portee / S) + ' cases), un kama lancé droit comme une balle. Tout monstre touché est ralenti.'],
  ['Veine d\'or', 'Tu vises un point (' + Math.round(ENU.sort.portee / S) + ' cases au plus) : il plante sa pioche, l\'or file sous terre, jaillit en cristaux et frappe tous les monstres autour (' + String(ENU.sort.rayon / S).replace('.', ',') + ' case), ' + ENU.sort.part + ' fois ses dégâts, et les ralentit de moitié pendant ' + ENU.sort.t + ' s.']];
const pc = (x) => Math.round(x * 100);
window.enBrefEnu = () => ({ passif: ['Vieux os : marche ' + pc(1 - ENU.vitesse) + ' % moins vite que le Iop', 'Poids de l\'or : tout monstre touché est ralenti de ' + pc(1 - ENU.or.k) + ' % pendant ' + ENU.or.t + ' s (sans cumul)', 'Pioche de près : jusqu\'à ' + String(ENU.melee / S).replace('.', ',') + ' cases, le coup de pioche fait ' + String(ENU.kMelee).replace('.', ',') + ' fois ses dégâts', 'Filon : le ' + ENU.filon.n + 'e coup de pioche sur un même monstre fait double dégâts'],
  sort: 'Veine d\'or : l\'or file sous terre et jaillit en cristaux là où tu vises, ' + String(ENU.sort.part).replace('.', ',') + ' fois ses dégâts autour, et ralentit de ' + pc(1 - ENU.sort.k) + ' % pendant ' + ENU.sort.t + ' s', passifSort: '' });
window.passifsEnu = () => [['Vieux os', 'marche ' + pc(1 - ENU.vitesse) + ' % moins vite'], ['Poids de l\'or', 'tout monstre touché ralenti de ' + pc(1 - ENU.or.k) + ' % (' + ENU.or.t + ' s)'], ['Pioche', 'de près, ' + String(ENU.kMelee).replace('.', ',') + ' fois ses dégâts'], ['Filon', 'le ' + ENU.filon.n + 'e coup de pioche sur un même monstre : dégâts doublés']];
ULTIS.zone.nom.enu = 'Pluie de kamas'; ULTIS.gel.nom.enu = 'Fièvre de l\'or'; ULTIS.mono.nom.enu = 'Coup de grisou';
setTimeout(() => { try { if (ULTIS.cri) ULTIS.cri.nom.enu = 'Cri de l\'ours'; } catch (e) { /* rien */ } }, 0);
window.DESC_ULTIS_ENU = { zone: 'Trois averses de pièces d\'or tombent là où tu vises : chacune frappe tous les monstres de la zone (en tout, trois fois ton attaque) et les ralentit.',
  gel: 'L\'or jaillit autour de toi : les monstres tout proches prennent ton attaque et se couvrent d\'or, très ralentis pendant ' + ENU.ulti.gel.lent + ' s.',
  mono: 'Une énorme pioche d\'or s\'abat sur un seul monstre et le gaz de la mine explose : cinq fois ton attaque.' };
/* LES PIOCHES (« adapte les items au perso » ; des pelles jusqu'au 24/12/2026, leur identifiant garde « pelle » pour ne rien perdre des sacs) : une par panoplie, aux chiffres de l'arc du Cra de la meme panoplie (meme profil a distance), rares
   comprises ; les legendaires aussi, au pouvoir de l'arc tant que l'Enutrof n'a pas les siens. Leur icone : assets/icones/arme-pelle-<theme>.png
   (blender/pelles-enutrof.py) ; dans sa main, la lame prend la couleur de la panoplie (essai-enutrof.js). */
const LEG_PELLE = { wa: 'wawabbit', koulosse: 'koulosse', moon: 'moon', corail: 'corail', dcochon: 'dcochon', chene: 'chene', ancestral: 'ancestral' };
const iconePelle = (id) => { const b = id.replace(/-rare$/, ''); let m = /^arme-pelle-(.+)$/.exec(b); if (m) return 'arme-pelle-' + m[1]; m = /^leg-(.+)-pelle$/.exec(b); return m && LEG_PELLE[m[1]] ? 'arme-pelle-' + LEG_PELLE[m[1]] : 'arme-pelle'; };
Object.keys(OBJETS).filter((k) => /^arme-arc-/.test(k) || /^leg-.+-arc$/.test(k)).forEach((k) => { const o = OBJETS[k], id = k.replace(/^arme-arc-/, 'arme-pelle-').replace(/-arc$/, '-pelle');
  if (OBJETS[id]) return; OBJETS[id] = Object.assign({}, o, { id, classe: 'enu', type: o.type ? 'pelle' : o.type, icone: iconePelle(id), visuel: undefined, cale: undefined, stats: Object.assign({}, o.stats),
    nom: o.nom.replace(/^Arc\b/, 'Pioche').replace(/\bArc\b/, 'Pioche'), base: o.base ? o.base.replace(/^arme-arc-/, 'arme-pelle-').replace(/-arc$/, '-pelle') : o.base }); });
setTimeout(() => { try { if (typeof CLASSES_CONTACT !== 'undefined') CLASSES_CONTACT.enu = 'Enutrof'; if (typeof BUGS_CLASSES !== 'undefined') BUGS_CLASSES.enu = 'Enutrof'; if (typeof COUL_MULTI !== 'undefined') COUL_MULTI.enu = '#ffc23a'; } catch (e) { /* rien */ } }, 0);
/* (son portrait sur l'ecran des parties : portraitDessin, 05b-lanceur.js) */

/* ---------- la boite a outils ---------- */
const enuI = () => { const P = typeof paysanMesh !== 'undefined' ? paysanMesh : null, I = P && P.userData.raton; return I && I.pointe ? I : null; };
const autourEnu = (x, z, r) => (combat ? combat.monstres.filter((o) => o.etat === 'actif' && Math.hypot(o.x - x, o.z - z) <= r + 0.3 * ((o.d && o.d.ombre) || 1)) : []);
/* LE POIDS DE L'OR : un monstre touche est ralenti (mo.orT, mo.orV : lus par la marche des monstres, 21-combat.js) ; sans cumul, le plus fort gagne */
function ralentirOr(mo, k, t) { if (!mo || mo.etat !== 'actif') return; if (!(mo.orT > 0) || k <= (mo.orV || 1)) mo.orV = k; mo.orT = Math.max(mo.orT || 0, t); }
let ENU_TOUCHE = null;   /* ({ mult, k, t } : pendant un coup de l'Enutrof, blesser multiplie et ralentit) */
{ const blesserE = blesser; blesser = function (mo, n, gros) { const E = ENU_TOUCHE; if (E && mo && classeDe() === 'enu') { if (E.mult && E.mult !== 1) arguments[1] = Math.max(1, Math.round(n * E.mult)); 
    if (E.filon) { E.filon = false; E.mo = mo; mo.filonN = (mo.filonN || 0) + 1; E.n = mo.filonN; if (mo.filonN >= ENU.filon.n) { mo.filonN = 0; E.ouvert = true; arguments[1] = Math.round(arguments[1] * ENU.filon.mult); arguments[2] = true; } } /* (Filon : une fois par coup de pioche) */
    const r = blesserE.apply(this, arguments); ralentirOr(mo, E.k, E.t); return r; } return blesserE.apply(this, arguments); }; }
const avecTouche = (E, f) => { const E0 = ENU_TOUCHE; ENU_TOUCHE = E; try { return f(); } finally { ENU_TOUCHE = E0; } };
/* une piece d'or : un disque epais, une tranche plus sombre et le « K » des kamas, partagees */
const GEO_PIECE = new T.CylinderGeometry(0.15, 0.15, 0.045, 18), GEO_PIECE_K = new T.BoxGeometry(0.035, 0.052, 0.13), MAT_PIECE = new T.MeshToonMaterial({ color: '#ffcf3a', emissive: '#7a4a00', emissiveIntensity: 0.35, gradientMap: grad }), MAT_PIECE_K = new T.MeshToonMaterial({ color: '#c98a12', gradientMap: grad });
partager(GEO_PIECE, GEO_PIECE_K, MAT_PIECE, MAT_PIECE_K);
const dessinE = () => window.ENU_TRAITS || null;   /* (le rendu dessine, 29zzzzza-enu-dessine.js : null si on n'y a pas droit) */
function pieceOr(k) { const D = dessinE(); if (D) return D.pieceOr(k); const g = new T.Group(), d = new T.Mesh(GEO_PIECE, MAT_PIECE), b = new T.Mesh(GEO_PIECE_K, MAT_PIECE_K); b.position.y = 0.012; g.add(d, b); g.scale.setScalar(k || 1); g.traverse((x) => { x.raycast = () => {}; }); return g; }
/* des pieces qui jaillissent d'un point, tournoient, rebondissent une fois et s'effacent (pour l'oeil) */
function giclePieces(p, n, force, taille) { const D = dessinE(); if (D) return D.pieces(p, n, force, taille);
  for (let i = 0; i < n; i++) { const m = pieceOr((taille || 1) * fxEntre(0.8, 1.15)), a = fxAlea() * Math.PI * 2, v = fxEntre(0.8, 2) * (force || 1); let vx = Math.sin(a) * v, vz = Math.cos(a) * v, vy = fxEntre(3, 5.5) * (force || 1), pose = false, t = 0;
    const y0 = (typeof solA === 'function' ? solA(p.x, p.z) : p.y - 0.5) + 0.03; m.position.copy(p); m.rotation.set(fxAlea() * 6, fxAlea() * 6, 0); scene.add(m); const w = fxEntre(8, 16);
    effets.push((dt) => { t += dt; if (!pose) { vy -= 15 * dt; m.position.x += vx * dt; m.position.y += vy * dt; m.position.z += vz * dt; m.rotation.x += w * dt; m.rotation.z += w * 0.6 * dt;
        if (m.position.y <= y0 && vy < 0) { if (vy < -2.5) { vy = -vy * 0.35; vx *= 0.5; vz *= 0.5; } else { pose = true; m.position.y = y0; m.rotation.set(0, m.rotation.y, 0); } } }
      if (t > 0.9) m.scale.setScalar(Math.max(0.001, (taille || 1) * (1 - (t - 0.9) / 0.35))); if (t >= 1.25) { jeter(m); return true; } }); }
}
/* l'eclat d'or sur un monstre touche */
function eclatOr(p, gros) { const D = dessinE(); if (D) return D.eclat(p, gros); etoileImpact(p, gros ? 1.2 : 0.8, ENU_OR); emettre(FX_LUM, gros ? 10 : 6, { x: p.x, y: p.y, z: p.z, r: 0.15, dv: 2.5, vie: [0.25, 0.5], taille: [0.25, 0.04], c: [ENU_OR3, ENU_OR, ENU_OR2], a: 0.9, grav: -1, frein: 3 }); }

/* ---------- l'attaque : effetFrappe('enu') ; de pres la pioche, de loin les kamas ---------- */
function coupPioche(pv, auImpact) {
  const pp = paysanMesh.position, st = { mult: ENU.kMelee, k: ENU.or.k, t: ENU.or.t, filon: true };
  avecTouche(st, () => { let C = null; if (typeof JUICE_CRA !== 'undefined') C = JUICE_CRA.coup = { style: '' }; try { auImpact(); } finally { if (C) JUICE_CRA.coup = null; }
    const mo = C && C.mo; if (mo) { if (typeof reactionJuicy === 'function') reactionJuicy(mo, true); if (typeof flashSansSquelette === 'function') flashSansSquelette(mo); } });
  if (st.mo) { if (st.ouvert) MINEUR.filonOuvert(st.mo); else MINEUR.eclatPlante(st.mo, st.n); if (combat && combat.rueeOr > 0) MINEUR.ricochet(pv.clone(), st.mo); } /* (Ruee vers l'or : le coup de pioche aussi fait partir un kama, 24/12/2026) */
  const y = typeof solA === 'function' ? solA(pv.x, pv.z) : pp.y, L = Math.hypot(pv.x - pp.x, pv.z - pp.z); eclatOr(pv, true);
  if (L > 2.8 && MINEUR.filet) { /* (au bout de sa portee : la pioche mord le sol devant lui et une fente d'or court jusqu'au monstre, en meme temps que le coup) */
    const dx = (pv.x - pp.x) / L, dz = (pv.z - pp.z) / L, x0 = pp.x + dx * 1.7, z0 = pp.z + dz * 1.7, xm = pp.x + dx * (1.7 + L) / 2 + dz * 0.16, zm = pp.z + dz * (1.7 + L) / 2 - dx * 0.16;
    MINEUR.filet(x0, z0, xm, zm, 0, 0.34, 0.9); MINEUR.filet(xm, zm, pv.x, pv.z, 0, 0.34, 0.7); mottes(x0, y, z0, 3, 0.55); mottes(xm, y, zm, 2, 0.45); } mottes(pv.x, y, pv.z, 5, 0.7); onde(pv.x, y, pv.z, 1.4, ENU_OR, 0.32, 0.75); giclePieces(new T.Vector3(pv.x, y + 0.3, pv.z), 3, 0.7, 0.8);
  secousse(0.12, 0.14); if (typeof arretImage === 'function') arretImage(0.035);
}
/* UNE piece, droite comme une balle (24/12/2026, « le lancer de piece aussi, je veux une animation de piece qu'on fait partir en ligne droite ultra rapidement », Mathieu ; avant : trois a cinq
   pieces en cloche, 0,16 a 0,42 s de vol). Une pichenette : elle claque a sa main, file sur sa tranche en laissant un trait d'or, frappe (45 unites par seconde : 0,06 a 0,2 s de vol) et rebondit */
const KAMA_V = 45, GEO_TRAIT = (() => { const g = new T.CylinderGeometry(0.02, 0.085, 1, 6, 1, true); g.translate(0, 0.5, 0); g.rotateX(-Math.PI / 2); return g; })(); if (typeof partager === 'function') partager(GEO_TRAIT); /* (le trait : de la piece, z = 0, vers l'arriere) */
/* la main libre (la gauche) : la piece part de ses doigts, d'une pichenette, pas du bout de la pioche */
let mainLibreOs = null; const mainLibre = () => { let a = mainLibreOs; for (let p = a; p && p !== paysanMesh; p = p.parent) if (!p.parent) a = null; if (!a) paysanMesh.traverse((o) => { if (!a && o.isBone && /LeftHand$/.test(o.name)) a = o; }); mainLibreOs = a; if (!a) return null; a.updateWorldMatrix(true, false); return a.getWorldPosition(new T.Vector3()); };
function lancerKamas(pv, auImpact) {
  const I = enuI(), de = (I && (mainLibre() || I.pointe())) || paysanMesh.position.clone().add(new T.Vector3(0, 1, 0)), fin = pv.clone(), c0 = combat, L = Math.max(0.1, de.distanceTo(fin)), vol = Math.max(0.055, L / KAMA_V), dir = fin.clone().sub(de).normalize();
  son('kamas'); const m = pieceOr(1.7), g = new T.Group(); m.rotation.z = Math.PI / 2; g.add(m); g.position.copy(de); g.lookAt(fin); scene.add(g);
  const trait = new T.Group(), t1 = new T.Mesh(GEO_TRAIT, fxMat(ENU_OR, 0.75)), t2 = new T.Mesh(GEO_TRAIT, fxMat('#ffffff', 0.95)); t2.scale.set(0.45, 0.45, 1); t1.renderOrder = 4; t2.renderOrder = 5; trait.add(t1, t2); trait.position.copy(de); trait.lookAt(fin); trait.scale.z = 0.001; scene.add(trait); { const D = dessinE(); if (D) { trait.visible = false; D.trait(de, fin, vol); } }
  flashLumiere(de.x, de.y, de.z, ENU_OR, 1.4, 3, 0.09); emettre(FX_VIF, fxLeger() ? 3 : 6, { x: de.x, y: de.y, z: de.z, r: 0.04, v: [dir.x * 3, 0.6, dir.z * 3], dv: 2, vie: [0.1, 0.2], taille: [0.09, 0.02], c: ['#ffffff', ENU_OR3], etire: 0.05 }); if (typeof anneauChoc === 'function') anneauChoc(de.clone().addScaledVector(dir, 0.25), dir, 0.08, 0.42, 0.13, ENU_OR3);
  let t = 0; effets.push((dt) => { t += dt / vol; const k = Math.min(1, t); g.position.lerpVectors(de, fin, k); g.rotation.z += dt * 40; trait.position.copy(g.position); trait.scale.z = Math.max(0.001, Math.min(3.2, L * k)); if (k < 1) return false; jeter(g);
    if (!c0) auImpact(); /* (hors combat : le Tofu ou le Wabbit d'un champ, le voleur de VSA ; 26/12/2026, « on tire un kamas mais ca les tue pas », Mathieu : le coup n'arrivait que pendant un combat) */
    else if (combat === c0 && !c0.fin) avecTouche({ mult: 1, k: ENU.or.k, t: ENU.or.t }, () => { let C = null; if (typeof JUICE_CRA !== 'undefined') C = JUICE_CRA.coup = { style: '' }; try { auImpact(); } finally { if (C) JUICE_CRA.coup = null; }
      const mo = C && C.mo; if (mo) { if (typeof reactionJuicy === 'function') reactionJuicy(mo, false); if (typeof flashSansSquelette === 'function') flashSansSquelette(mo); } });
    eclatOr(fin, false); giclePieces(fin, 1, 0.8, 1.35); /* (elle rebondit et retombe) */
    if (c0 && c0.rueeOr > 0) { let m2 = null, bd = 2.2; c0.monstres.forEach((o) => { const q = Math.hypot(o.x - pv.x, o.z - pv.z); if (q < bd) { bd = q; m2 = o; } }); MINEUR.ricochet(fin, m2); } /* (Ruee vers l'or : la piece repart vers un autre monstre) */
    let f = 0; effets.push((d2) => { f += d2 / 0.09; const r = Math.max(0, 1 - f); trait.scale.set(r, r, trait.scale.z * (0.6 + 0.4 * r)); t1.material.opacity = 0.75 * r; t2.material.opacity = 0.95 * r; if (f < 1) return false; jeter(trait); return true; }); return true; });
}
{ const effetFrappeE = effetFrappe; effetFrappe = function (classe, pv, auImpact) {
  if (classe !== 'enu') return effetFrappeE.apply(this, arguments);
  const pp = paysanMesh.position, d = Math.hypot(pv.x - pp.x, pv.z - pp.z);
  const D = dessinE(), coup = (f) => { if (d <= ENU.melee + 0.6) coupPioche(pv, f); else lancerKamas(pv, f); }; if (D) D.frappe(() => coup(() => edSans(auImpact))); else coup(auImpact);
}; }
/* le son du geste : la pelle siffle de pres, les kamas tintent de loin (lancerKamas) ; jamais le bruit de l'epee du Iop pour les kamas */
{ const sonE = son; son = function (nom) { if (nom === 'epee' && combat && classeDe() === 'enu') { const c = combat.cible, pp = paysanMesh.position; if (c && Math.hypot(c.x - pp.x, c.z - pp.z) > ENU.melee + 0.6) return; } return sonE.apply(this, arguments); }; }

/* ---------- les ralentis se voient : des paillettes d'or tombent des monstres alourdis ---------- */
{ let tP = 0, t0 = performance.now(); const paillettes = () => { requestAnimationFrame(paillettes); const now = performance.now(), dt = Math.min(0.1, (now - t0) / 1000); t0 = now; if (typeof combat === 'undefined' || !combat || classeDe() !== 'enu') return; tP += dt; if (tP < 0.12) return; tP = 0;
  combat.monstres.forEach((o) => { if (o.etat !== 'actif' || !(o.orT > 0) || !o.m) return; const h = (o.haut || 1), y = o.m.position.y;
    const D = dessinE(); emettre(D ? FX_VIF : FX_LUM, 1, { x: o.x + (fxAlea() - 0.5) * 0.6, y: y + h * fxEntre(0.4, 1), z: o.z + (fxAlea() - 0.5) * 0.6, v: [0, -0.8, 0], vie: [0.4, 0.7], taille: D ? [0.12, 0.04] : [0.16, 0.03], c: D ? ['#fff0a6', ENU_OR2, '#c9780f'] : [ENU_OR3, ENU_OR], a: D ? 1 : 0.85 }); }); };
  requestAnimationFrame(paillettes); }

/* ---------- le sort : la Veine d'or (29zzza-mineur.js) ---------- */
{ const sortT = BOUTONS_SORT.sort.tirer; const veineS = window.sourceSortClasse ? sourceSortClasse((q) => MINEUR.veine(q)) : (q) => MINEUR.veine(q); BOUTONS_SORT.sort.tirer = function (v, pt) { if (classeDe() !== 'enu' || (typeof sortChoisi === 'function' && sortChoisi())) return sortT.apply(this, arguments); /* (24/12/2026 : un sort 30, 60 ou 90 pris a sa place ; branche a l'entree du mode test, ce bouton passait par-dessus et lancait toujours Veine d'or, sans recharge) */ annulerVisee(); if (combat.st) combat.st.sorts++; veineS(pt); if (typeof annoncerMulti === 'function') try { annoncerMulti({ k: 'sort', x: q2M(pt.x), z: q2M(pt.z) }); } catch (e) { /* rien */ } }; }
{ const viseeE = BOUTONS_SORT.sort.visee; BOUTONS_SORT.sort.visee = function () { if (classeDe() !== 'enu' || (typeof sortChoisi === 'function' && sortChoisi())) return viseeE.apply(this, arguments); return { quoi: 'sort', id: 'veine', rayon: ENU.sort.rayon, portee: ENU.sort.portee, teinte: ENU_OR, texte: 'Vise : l\'or jaillit là où tu cliques.' }; }; }

/* ---------- les ultis ---------- */
const ULTIS_ENU = {
  zone: (q) => { const U = ENU.ulti.zone, c0 = combat, y = typeof solA === 'function' ? solA(q.x, q.z) : 0;
    const dz = dessinE(); if (dz) dz.averseTombe(q, y, U.rayon, -1); else onde(q.x, y, q.z, U.rayon, ENU_OR, 0.35, 0.8);
    for (let a = 0; a < U.averses; a++) setTimeout(() => { if (combat !== c0 || !c0 || c0.fin) return;
      if (dz) dz.averse(q, y, a); const n = dz ? 0 : fxLeger() ? 10 : 22; for (let i = 0; i < n; i++) { const r = U.rayon * Math.sqrt(fxAlea()), an = fxAlea() * Math.PI * 2, px = q.x + Math.sin(an) * r, pz = q.z + Math.cos(an) * r, m = pieceOr(1.5), h = fxEntre(5, 8), w = fxEntre(10, 20), dl = fxAlea() * 0.12; let t = -dl;
        m.position.set(px, y + h, pz); m.visible = false; scene.add(m);
        effets.push((dt) => { t += dt; if (t < 0) return false; m.visible = true; const k = Math.min(1, t / 0.2); m.position.y = y + h * (1 - k * k) + 0.05; m.rotation.x += w * dt; m.rotation.z += w * 0.5 * dt;
          if (k < 1) return false; jeter(m); emettre(FX_VIF, 2, { x: px, y: y + 0.1, z: pz, r: 0.05, dv: 2.5, haut: true, vie: [0.15, 0.3], taille: [0.07, 0.02], c: ['#ffffff', ENU_OR], grav: 9, frein: 2, etire: 0.04 }); return true; }); }
      setTimeout(() => { if (combat !== c0 || !c0 || c0.fin) return; const st = statsPerso(); avecTouche({ mult: 1, k: U.k, t: U.t }, () => autourEnu(q.x, q.z, U.rayon).forEach((o) => blesser(o, Math.round(st.deg * U.part), a === U.averses - 1)));
        if (dz) dz.averseTombe(q, y, U.rayon, a); else { onde(q.x, y, q.z, U.rayon * 1.1, ENU_OR, 0.3, 0.7); giclePieces(new T.Vector3(q.x, y + 0.3, q.z), 6, 1, 1); } secousse(0.15 + 0.08 * a, 0.2); son('kamas'); }, 200);
    }, a * 380); },
  gel: () => MINEUR.fievre(), mono: (q, c) => MINEUR.grisou(q, c) };
{ const exE = executerUlti; executerUlti = function (id, c, pt) {
  if (classeDe() !== 'enu' || !combat || !ULTIS_ENU[id]) return exE.apply(this, arguments);
  const pp = paysanMesh.position, u = paysanMesh.userData, q = c ? { x: c.x, z: c.z } : pt || { x: pp.x, z: pp.z };
  combat.cdUlti = rechargeUlti(); chemin = []; arrivee = null; combat.ordre = false; if (Math.hypot(q.x - pp.x, q.z - pp.z) > 0.1) { u.angle = Math.atan2(q.x - pp.x, q.z - pp.z); paysanMesh.rotation.y = u.angle; }
  toast(nomUlti(id) + ' !', 'or'); { const I = enuI(); if (I) I.ulti(); }
  if (typeof annoncerMulti === 'function') try { annoncerMulti({ k: 'ulti', id, u: c ? uidDeM(c) : 0, x: q2M(q.x), z: q2M(q.z) }); } catch (e) { /* rien */ }
  setTimeout(() => { if (combat) sourceUlti(id, () => ULTIS_ENU[id](q, c)); }, 150); }; }
{ const viseeU = BOUTONS_SORT.ulti.visee; BOUTONS_SORT.ulti.visee = function () { if (classeDe() === 'enu' && S_.ulti === 'gel') return { quoi: 'ulti', id: 'gel', instant: true }; return viseeU.apply(this, arguments); }; }   /* (la Fievre de l'or part autour d'elle, sans visee) */

/* ---------- le modele : l'Enutrof (traces/perso-v2/essai-enutrof.js) se charge des que le perso est une Enutrof ---------- */
let ESSAI_ENU = null;
/* (24/12/2026) l'Enutrof a la pioche du dessin de la copine de Mathieu, homme et femme animes : la classe n'existe que dans le mode test de son compte ; false remet l'ancien */
if (window.ENU_DESSIN == null) window.ENU_DESSIN = true;
const chargerEssaiEnu = () => ESSAI_ENU || (ESSAI_ENU = new Promise((ok) => { const s = document.createElement('script'); s.src = 'traces/perso-v2/essai-enutrof.js?v=' + Date.now(); s.onload = ok; s.onerror = ok; document.head.appendChild(s); }));
/* ses couleurs (24/12/2026, js/29zzx-couleurs-perso.js ; refait le 26/12/2026, « certaines choses ne changeaient pas de couleur », Mathieu ; le contrat : COULEURS-PERSOS.md) : la pioche garde celles de l'arme portee ;
   l'apercu charge son atelier (enutrof-dessin.js) pour l'habiller, le coffre au dos. Ses fichiers n'ont pas le nom de leurs colonnes : il est donne ici, d'apres la couleur du ton clair. */
/* les pieces qui partageaient la colonne d'une autre : la pupille avec les cils, le pantalon avec la tunique, sa ceinture a elle et l'epauliere avec le tablier ; tri : leur nombre de triangles (enuDF et enuDH) ; libre : une colonne du coffre
   ou de la pioche, dont le fichier du corps ne se sert pas */
window.ENU_DETACHE = [{ de: '#17100d', tri: 54, nom: 'yeux', libre: '#8c4427' }, { de: '#584a3b', tri: 1004, nom: 'pantalon', libre: '#26957f' }, { de: '#c4522b', tri: 220, nom: 'ceinture', libre: '#0f4744' }, { de: '#c4522b', tri: 462, nom: 'epauliere', libre: '#94a3b0' }];
{ const NOMS_ENU = { '#cfa46c': 'peau', '#a8784b': 'peau-oreille', '#bd9160': 'peau-paupiere', '#c09563': 'peau-poche', '#9c7049': 'peau-pli', '#c09361': 'peau-cerne', '#d39a68': 'peau-nez', '#a9654a': 'peau-levre', '#f0d2a8': 'peau-ongle', '#fbf5e8': 'cheveux', '#b9a27e': 'cheveux-pli', '#d9c8a8': 'cheveux-coeur', '#7d6848': 'cheveux-creux',
    '#584a3b': 'tunique', '#c4522b': 'tablier', '#8a230d': 'tablier-pli', '#f5bb2e': 'or', '#cb8a1d': 'or-ombre', '#b8720f': 'or-rivet', '#3a302a': 'chaussures', '#2f251c': 'semelle', '#8a5c33': 'bretelles', '#574735': 'coussin', '#26957f': 'etoffe', '#0f4744': 'etoffe-pli', '#7c4a26': 'ceinture', '#17100d': 'fixe-encre', '#fffaf0': 'fixe-blanc', '#653b22': 'fixe-bouche', '#36130a': 'fixe-trou',
    '#e4b17c': 'peau', '#c58a58': 'peau-oreille', '#daa470': 'peau-poche', '#b17746': 'peau-pli', '#db986a': 'peau-nez', '#cd9460': 'peau-ombre', '#8a4a26': 'peau-trait', '#58a7bf': 'yeux', '#1b4152': 'yeux-ombre', '#d9d8d6': 'fixe-paupiere', '#e0a06c': 'peau-nez', '#d29a68': 'peau-paupiere', '#dc8f70': 'peau-joue',   /* (01/01/2027 : son visage plus proche des autres classes, blender/enutrof-dessin/visage-enu.py ; les anciennes teintes restent pour la marchande et les capes) */
    '#e9d8b4': 'tunique-lin', '#6d3f8a': 'tunique-manteau', '#4b2a63': 'tunique-revers', '#a8693a': 'tablier-cuir', '#6b3f22': 'fixe-cuir', '#f6ead2': 'fixe-fourrure', '#ffe79a': 'fixe-verre', '#d9b878': 'fixe-corde', '#c9b184': 'fixe-toron',   /* (ses tenues au choix, blender/enutrof-dessin/tenues-enu2.py) */
    '#8c4427': 'fixe-manche', '#94a3b0': 'fixe-lame', '#4c5661': 'fixe-boitier', '#c3ced8': 'fixe-lame-2' };
  const NOMS_SEXE = { enuDF: { '#b5483a': 'levres', '#d68e67': 'levres-joue' }, enuDH: { '#b5483a': 'fixe-langue' } }, C = 'Corps', V = 'Tenue', A = 'Accessoires';
  const zonesEnu = (n) => { const f = n === 'enuDF'; return [[31, 'Peau', ['peau'], C], [39, 'Joues et lèvres', ['levres'], C], [32, f ? 'Cheveux' : 'Cheveux et barbe', ['cheveux'], C], [40, 'Yeux', ['yeux'], C],
    [34, 'Tunique', ['tunique'], V], [41, 'Pantalon', ['pantalon'], V], [33, 'Tablier et col', ['tablier'], V], [35, 'Dorures', ['or'], V], [37, 'Chaussures', ['chaussures', 'semelle'], V],
    [42, 'Ceinture', ['ceinture'], A], [36, 'Bretelles', ['bretelles', 'bretelles/semelle', 'aplat/semelle'], A], [45, 'Épaulière', ['epauliere', 'coussin'], A], [46, 'Ruban', f ? ['cheveux/tablier', 'aplat/tablier'] : [], A], [38, 'Coffre : étoffe', ['coffre/etoffe'], A], [43, 'Coffre : cerclage', ['coffre/or'], A], [44, 'Coffre : serrure', ['coffre/tablier', 'coffre/coussin', 'coffre/semelle'], A]]; };
  const inscrire = () => { if (typeof CP_MODELES !== 'undefined' && window.ENU_DESSIN) [['enuDF', 0.0454], ['enuDH', 0.0469]].forEach(([n, recul]) => { const dos = 'assets/modeles/essais/persos/', lire = (f) => new Promise((ok, ko) => chargeur.load(dos + f + '.glb?v=' + VERSION_MODELES, (gl) => { sansTrait(gl).scene.updateMatrixWorld(true); ok(gl); }, undefined, ko)); let gl0 = null;
  COULEURS_PERSO.fiches.push(n);
  CP_MODELES[n] = { charger: () => gl0 || (gl0 = lire(n + '-anime').then((gl) => { cpDetacher(gl.scene, ENU_DETACHE); return gl; }).catch((e) => { gl0 = null; throw e; })), clip: 'reposH_1', vue: [0.74, 4.8], noms: Object.assign({}, NOMS_ENU, NOMS_SEXE[n]), zones: zonesEnu(n), ensembles: [[31, 'Peau', [39], C], [32, n === 'enuDF' ? 'Cheveux' : 'Cheveux et barbe', [], C], [40, 'Yeux', [], C], [34, 'Tunique et pantalon', [41], V], [33, 'Tablier et ceinture', [42, 45, 46], V], [36, 'Bretelles et chaussures', [37], V], [35, 'Dorures', [43], V], [38, 'Coffre', [44], V]],
    matieres: { peau: null, habit: null, bretelles: null, barbe: null, cheveux: null, coffre: null, aplat: [32, 35, 36, 46] },   /* (aplat : les coiffes et les capes, ou ses cheveux, sa barbe, son ruban et ses bretelles sont tailles avec elles) */
    suite: Object.assign({ 41: 34, 43: 35, 44: 33, 45: 33 }, n === 'enuDF' ? { 39: 31, 42: 33, 46: 33 } : {}),
    apercu: async (gl) => { if (!window.enuDessin) await new Promise((ok) => { const s = document.createElement('script'); s.src = 'traces/perso-v2/enutrof-dessin.js?v=' + Date.now(); s.onload = s.onerror = ok; document.head.appendChild(s); });
      const g = T.SkeletonUtils.clone(gl.scene), P = {}; g.traverse((x) => { if (x.isMesh) x.userData.matOrig = x.material.name; }); g.updateMatrixWorld(true); const peau = enuDessin.corps(g); enuDessin.pieces(g, peau, await lire(n + '-pieces'), recul, P); if (P.pelle) P.pelle.visible = false; return g; } }; }); }; if (document.readyState === 'loading') document.addEventListener('DOMContentLoaded', inscrire); else inscrire(); }   /* (29zzx se charge apres ce fichier) */
setInterval(() => { if (typeof classeDe !== 'function' || classeDe() !== 'enu' || window.ENU2 || window.__enuCharge) return; window.__enuCharge = true; chargerEssaiEnu();
  if (!window.__essaiCommun) { window.__essaiCommun = true; const s2 = document.createElement('script'); s2.src = 'traces/perso-v2/essai-commun.js?v=' + Date.now(); document.head.appendChild(s2); } }, 200);
{ const cacher = () => { requestAnimationFrame(cacher); if (window.ENU2 || typeof paysanMesh === 'undefined' || !paysanMesh || typeof classeDe !== 'function') return; try { if (classeDe() === 'enu') { if (paysanMesh.visible) { paysanMesh.visible = false; cacher.fait = true; } } else if (cacher.fait) { paysanMesh.visible = true; cacher.fait = false; } } catch (e) { /* rien */ } }; requestAnimationFrame(cacher); }
/* (22/12/2026 : homme ou femme, comme les autres classes ; le sexe du perso du moment, bouton Masculin / Feminin des Options) */
window.ENU_FX = { coupPioche, lancerKamas, ULTIS_ENU, giclePieces, ralentirOr, pieceOr, avecTouche, autourEnu, eclatOr, enuI };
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
