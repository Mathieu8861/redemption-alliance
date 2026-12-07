'use strict';
/* LES SORTS DE GLACE DE CHAQUE CLASSE (07/12/2026, « revoir les sorts de glace, communs actuellement, pour qu'ils soient differents pour chaque classe », puis au
   formulaire : « Mur de givre », « Bouftou des neiges », « Mode test d'abord », Mathieu). L'ulti de gel avait la meme forme chez le Cra et l'Osamodas : un cercle de
   pics de 1,5 case sur la cible, 5 s de ralentissement. Le Iop a deja le sien depuis le 02/12/2026 (l'Epee de givre, tout autour de lui, givreIop, 22-sorts.js) ; en mode test, depuis le 07/12/2026 au soir, elle devient une aura qui le suit 6 s (auraGivreIop).
   - Cra, MUR DE GIVRE (refait le 07/12/2026 apres l'essai de Mathieu : « un mur c'est un mur ») : un mur de pics se dresse en travers, 5 cases de large,
     DEVANT le monstre vise (entre lui et le Cra), 4 s (3 avant le 07/12/2026 au soir). Les monstres ne le traversent pas : ils le contournent par le bout le plus proche (murBloque). Ceux qui le
     touchent sont ralentis de 30 % tant qu'ils y sont colles, puis 1,5 s apres ; tant qu'ils sont ralentis, ils prennent 0,4 fois l'attaque du Cra par seconde.
   - Osamodas, BOUFTOU DES NEIGES (revu le 07/12/2026 au soir apres l'essai de Mathieu) : un Bouftou de glace se pose la ou il vise (6 cases au plus) et fonce sur
     les monstres pendant 6 s, comme le Bouftou invoque ; autour de lui, a 1,8 case, -20 % de vitesse tant qu'on y est ; chaque seconde un quart de l'attaque, puis
     la moitie en eclatant (2 fois l'attaque en tout, moins que les 3 fois de l'ulti de zone). Il ne frappe pas et on ne peut pas le viser.
   A L'ESSAI : tout ne vaut que dans le mode test (glaceRefonte). A LA SORTIE POUR TOUS : GLACE_REFONTE.tous = true. En groupe, celui qui lance dit a ses
   coequipiers s'il joue la refonte (P.g, comme P.r pour l'Osamodas, 29zs-multi-combat.js). GLACE_REFONTE.essai : pour le banc. */
const GLACE_REFONTE = { tous: true /* (SORTIE POUR TOUS le 07/12/2026 au soir : « ok push les sorts de glace pour tous », Mathieu) */, essai: false };
const glaceRefonte = () => { if (typeof REJEU !== 'undefined' && REJEU.actif) return !!REJEU.actif.glaceRef; return GLACE_REFONTE.tous || GLACE_REFONTE.essai || (typeof MODE_TEST !== 'undefined' && !!MODE_TEST); };
const MUR_GIVRE = { portee: 16, long: 10, epais: 0.45, duree: 4 /* (4 s depuis le 07/12/2026 au soir : « celui du cra c'est bon, juste passe de 3 secondes a 4 secondes le temps que reste le mur », Mathieu ; 3 avant) */, vitesse: 14, ralenti: 0.3, apres: 1.5, dot: 0.4, devant: 0.7, contact: 0.3 }; /* (S = 2 : 8 cases de portee, 5 cases de large ; ralenti : -30 %, le meme champ que la Tempete de feuilles, ventT ; devant : l'ecart entre le corps du monstre vise et le mur) */
/* L'EPEE DE GIVRE DU IOP EN AURA (07/12/2026 au soir, Mathieu : « pour le iop, augmente la zone de gel de 0,4. et faudrait que le sort fasse un peu comme celui
   du bouftou en vrai, sauf que la le bouftou c'est le iop, il se deplace la zone se deplace avec lui et reste enclenchee ») : a l'appui, sans visee comme avant,
   le sol gele autour de lui sur 1,9 case (1,5 avant), et la plaque de givre le suit pendant 6 s ; dedans, les monstres marchent 20 % moins vite tant qu'ils y
   sont et prennent un souffle glace chaque seconde (le premier a l'appui) ; a la fin, le givre eclate. Les memes parts que le Bouftou des neiges (auraGivreIop) */
const GIVRE_IOP = { rayon: 3.8, duree: 6, pas: 1, partOnde: 0.25, partFin: 0.5, ralenti: 0.2 };
const BOUFTOU_NEIGES = { portee: 12, rayon: 3.6, duree: 6, pas: 1, partOnde: 0.25, partFin: 0.5, ralenti: 0.2, vitesse: 3.5, echelle: 0.55 }; /* (07/12/2026 au soir, apres l'essai de Mathieu : il se deplace comme le Bouftou invoque, zone de 1,8 case, -20 % de vitesse tant qu'on y est ; un quart de l'attaque par seconde et la moitie en eclatant : 2 fois l'attaque en tout pour un monstre qui y reste, moins que les 3 fois de l'ulti de zone) */

/* les textes de l'ulti suivent le verrou : hors mode test, la Fleche glacee et le Fouet de givre d'avant */
{ const G = ULTIS.gel, nom0 = Object.assign({}, G.nom), desc0 = G.desc, ch0 = G.chiffres, cas = (n) => String(n / S).replace('.', ',');
  const NOMS = { cra: 'Mur de givre', osa: 'Bouftou des neiges' };
  /* les vrais degats (« il faut que tu affiches les degats reels », Mathieu) : l'attaque du perso, avec le Sang-mele (+ % sur tous ses coups directs) ; l'Oeil de
     crapaud est dit a part, il ne compte qu'au-dela de 4 cases */
  const mele = () => 1 + ((typeof caracs === 'function' && caracs().sangMele) || 0) / 100, oeil = () => (typeof caracs === 'function' && caracs().oeilCrapaud) || 0, f = (n) => (typeof fmt === 'function' ? fmt(n) : String(n));
  const degGI = (d) => ({ onde: Math.max(1, Math.round(d * GIVRE_IOP.partOnde * mele())), fin: Math.max(1, Math.round(d * GIVRE_IOP.partFin * mele())) }); /* (l'Epee de givre du Iop en aura) */
  const degBN = (d) => ({ onde: Math.max(1, Math.round(d * BOUFTOU_NEIGES.partOnde * mele())), fin: Math.max(1, Math.round(d * BOUFTOU_NEIGES.partFin * mele())) }), degMur = (d) => Math.max(1, Math.round(d * MUR_GIVRE.dot));
  const DESC = {
    cra: () => { const d = statsPerso().deg; return 'Un mur de glace se dresse devant le monstre visé (' + cas(MUR_GIVRE.portee) + ' cases au plus), ' + cas(MUR_GIVRE.long) + ' cases de large, pendant ' + MUR_GIVRE.duree + ' s. Les monstres ne passent pas : ils doivent en faire le tour. Ceux qui le touchent marchent ' + Math.round(MUR_GIVRE.ralenti * 100) + ' % moins vite, et encore ' + String(MUR_GIVRE.apres).replace('.', ',') + ' s après s\'en être éloignés ; tant qu\'ils sont ralentis, ils prennent ' + f(degMur(d)) + ' dégâts par seconde.'; },
    osa: () => { const d = statsPerso().deg, D = degBN(d), o = oeil(); return 'Un Bouftou de glace se pose là où tu vises (' + cas(BOUFTOU_NEIGES.portee) + ' cases au plus) et fonce sur les monstres pendant ' + BOUFTOU_NEIGES.duree + ' s. Autour de lui, à ' + cas(BOUFTOU_NEIGES.rayon) + ' case, ils marchent ' + Math.round(BOUFTOU_NEIGES.ralenti * 100) + ' % moins vite tant qu\'ils y sont, et son souffle glacé leur fait ' + f(D.onde) + ' dégâts chaque seconde ; à la fin, il éclate en pics pour ' + f(D.fin) + '. Jusqu\'à ' + f(D.onde * BOUFTOU_NEIGES.duree + D.fin) + ' dégâts en tout sur un monstre qui reste près de lui' + (o ? ' (+' + o + ' % au-delà de 4 cases de toi, Œil de crapaud).' : '.'); }
  };
  /* l'Epee de givre du Iop : son texte passe par descUlti (22-sorts.js), qui demande celui-ci d'abord */
  window.descGivreIopRef = () => { if (!glaceRefonte()) return null; const D = degGI(statsPerso().deg); return 'Le sol gèle tout autour de lui dès que tu appuies, sans visée, et le givre le suit pendant ' + GIVRE_IOP.duree + ' s : à ' + cas(GIVRE_IOP.rayon) + ' case de lui, les monstres marchent ' + Math.round(GIVRE_IOP.ralenti * 100) + ' % moins vite tant qu\'ils y sont, et prennent ' + f(D.onde) + ' dégâts chaque seconde ; à la fin, le givre éclate pour ' + f(D.fin) + '. Jusqu\'à ' + f(D.onde * GIVRE_IOP.duree + D.fin) + ' dégâts en tout sur un monstre qui reste près de lui.'; };
  ['cra', 'osa'].forEach((cl) => Object.defineProperty(G.nom, cl, { get: () => (glaceRefonte() ? NOMS[cl] : nom0[cl]), enumerable: true, configurable: true }));
  Object.defineProperty(G, 'desc', { get: () => { const cl = classeDe(); return glaceRefonte() && DESC[cl] ? DESC[cl]() : desc0; }, enumerable: true, configurable: true });
  G.chiffres = (d) => { const cl = classeDe(); if (cl === 'iop' && glaceRefonte()) { const D = degGI(d); return [f(D.onde) + ' par seconde', f(D.fin) + ' en éclatant', '-' + Math.round(GIVRE_IOP.ralenti * 100) + ' % de vitesse']; }
    if (!glaceRefonte() || !DESC[cl]) return ch0(d);
    if (cl === 'cra') return [f(degMur(d)) + ' par seconde', 'mur de ' + cas(MUR_GIVRE.long) + ' cases, ' + MUR_GIVRE.duree + ' s', '-' + Math.round(MUR_GIVRE.ralenti * 100) + ' % de vitesse'];
    const D = degBN(d); return [f(D.onde) + ' par seconde', f(D.fin) + ' en éclatant', '-' + Math.round(BOUFTOU_NEIGES.ralenti * 100) + ' % de vitesse']; }; }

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
/* ou se dresse le mur : devant le monstre vise (le plus proche du point vise, a 2,2 de lui au plus), entre lui et le Cra ; sans monstre, au point vise. La visee
   et le sort passent par ici : le mur tombe la ou on l'a vu */
function murPlace(pt) {
  const M = MUR_GIVRE, pp = paysanMesh.position, q = pointLibre(pt, M.portee), cib = monstreVise(q, 2.2);
  let dx = (cib ? cib.x : q.x) - pp.x, dz = (cib ? cib.z : q.z) - pp.z, L = Math.hypot(dx, dz);
  if (L < 0.05) { dx = Math.sin(paysanMesh.rotation.y); dz = Math.cos(paysanMesh.rotation.y); L = 1; } dx /= L; dz /= L;
  const D = Math.max(1.2, Math.min(M.portee, cib ? L - (0.3 * ((cib.d && cib.d.ombre) || 1) + M.epais + M.devant) : L));
  return { x: pp.x + dx * D, z: pp.z + dz * D, dx, dz };
}
function murDeGivre(pt) {
  const P = murPlace(pt), y = solGlace(P.x, P.z), st = statsPerso();
  gesteGlace('cra', P.x, y, P.z, (c0) => murSeDresse(c0, st, P.x, y, P.z, P.dx, P.dz));
}
/* les murs debout : murBloque les lit apres chaque pas de monstre (c0 : le combat ou il a ete leve ; un mur rejoue chez un coequipier ne bloque rien) */
const MURS = [];
const volantMur = (mo) => !!(mo.d && ((mo.d.vol || 0) > 0.2 || mo.d.battements || mo.d.vole)); /* (ce qui vole passe au-dessus ; il est quand meme ralenti s'il le touche) */
const corpsMur = (mo) => 0.3 * ((mo.d && mo.d.ombre) || 1);
function murSeDresse(c0, st, x, y, z, dx, dz) {
  const M = MUR_GIVRE, wx = -dz, wz = dx, demi = M.long / 2, aD = Math.atan2(dz, dx);
  const reel = typeof REJEU !== 'undefined' && REJEU.actif && REJEU.actif.combatReel ? REJEU.actif.combatReel : null; /* (en groupe, chez le chef : le mur d'un invite, rejoue, bloque aussi ses vrais monstres) */
  const W = { c0, bloque: reel || c0, x, z, dx, dz, wx, wz, h: demi, e: M.epais, ext: 0, deg: st.deg, ignore: new Set() }; MURS.push(W);
  /* les pics : deux rangees decalees, plus hauts au milieu, penches un peu vers l'avant ou l'arriere ; ils jaillissent du centre vers les bouts et fondent ensemble */
  const L = [];
  for (let s = -demi; s <= demi + 0.01; s += 0.3) for (const r of [-1, 1]) {
    const f = Math.abs(s) / demi, sx = s + (r > 0 ? 0.15 : 0), px = x + wx * sx + dx * r * 0.17, pz = z + wz * sx + dz * r * 0.17, t0 = Math.abs(sx) / M.vitesse, a = aD + (r > 0 ? 0 : Math.PI);
    const quat = new T.Quaternion().setFromAxisAngle(new T.Vector3(Math.sin(a), 0, -Math.cos(a)), fxEntre(0.08, 0.28)).multiply(new T.Quaternion().setFromAxisAngle(AXE_Y, fxAlea() * 6.28));
    L.push({ x: px, y: solGlace(px, pz) - 0.05, z: pz, h: fxEntre(0.85, 1.15) * (r > 0 ? 1.9 - 0.6 * f : 1.4 - 0.4 * f), s: r > 0 ? 1.7 : 1.4, q: quat, t0, tenue: Math.max(0.3, M.duree - t0) }); }
  picsDeGlace(L);
  /* le sol gele sous le mur, et le temps fort : un eclair froid, la glace qui craque */
  const g = new T.Group(), plaque = new T.Mesh(GEO_TRAIT_SOL, fxMat('#e8f6ff', 0)), bord = new T.Mesh(GEO_TRAIT_SOL, fxMat('#9fd8ff', 0)); plaque.renderOrder = 2; bord.renderOrder = 3; g.add(bord, plaque);
  g.position.set(x, y + 0.05, z); g.rotation.y = Math.atan2(-wz, wx);
  const vie = M.duree + 0.4; fxVie(g, vie, (k) => { const t = k * vie, e = Math.min(1, t * M.vitesse / demi), a = t < vie - 0.5 ? 1 : (vie - t) / 0.5;
    plaque.scale.set(Math.max(0.01, M.long * e), 1, 1.1); plaque.material.opacity = 0.5 * a; bord.scale.set(Math.max(0.01, M.long * e + 0.3), 1, 1.6); bord.material.opacity = 0.35 * a; });
  flashLumiere(x, y + 1, z, '#9fd8ff', 3, 8, 0.45); son('glace'); if (typeof arretImage === 'function') arretImage(0.05);
  emettre(FX_FUM, 14, { x, y: y + 0.15, z, r: 0.3, plat: true, dv: 2.5, vie: [1.0, 1.5], taille: [0.6, 1.6], c: ['#f2fbff', '#cfeaff'], a: 0.5, frein: 2.5, vrot: 0.6, entree: 0.15 });
  for (let i = 0; i < 5; i++) { const s = (i / 4 - 0.5) * M.long; emettre(FX_VIF, 6, { x: x + wx * s, y: y + 0.4, z: z + wz * s, r: 0.2, dv: 2.6, haut: true, vie: [0.35, 0.6], taille: [0.09, 0.03], c: ['#ffffff', '#cfeeff', '#8fc8ee'], grav: 8, frein: 1.2, etire: 0.02 }); }
  /* ceux qui sont deja la ou il se dresse : repousses de l'autre cote (loin du Cra) ; un boss, un demi-boss ou un monstre enracine reste dedans, le mur l'ignore
     jusqu'a ce qu'il en sorte */
  const pousser = (C) => C.monstres.forEach((o) => { if (o.etat !== 'actif' || o.refletM || volantMur(o)) return; const r = corpsMur(o), rx = o.x - x, rz = o.z - z, s = rx * wx + rz * wz, p = rx * dx + rz * dz;
    if (Math.abs(s) >= demi + r || Math.abs(p) >= M.epais + r) return;
    if (o.d.boss || o.d.demi || o.ancre) { W.ignore.add(o); return; }
    const sens = p < -0.05 ? -1 : 1, horsSol = !solSort(o.x, o.z), place = (k) => [x + wx * s + dx * k * (M.epais + r + 0.02), z + wz * s + dz * k * (M.epais + r + 0.02)];
    for (const k of [sens, -sens]) { const [nx, nz] = place(k); if (horsSol || solSort(nx, nz)) { poserMonstreMur(o, nx, nz); return; } }
    W.ignore.add(o); }); /* (07/12/2026, essai a deux au labo : dans une salle, deux Wabbits enrages en pleine charge ou se dressait le mur n'etaient pas repousses (leur cote donnait
       dans un meuble) et le traversaient ; meme regle que murBloque : un monstre deja hors du sol du lieu est repousse quand meme, et sinon on essaie l'autre cote) */
  if (c0 === combat) pousser(reel || c0); /* (chez le chef, pour le mur d'un invite : ses vrais monstres, pas les copies du rejeu) */
  let t = 0, neige = 0;
  effets.push((dt) => { t += dt; W.ext = Math.min(demi, t * M.vitesse);
    if (combat !== c0 || c0.fin || t >= M.duree) { const i = MURS.indexOf(W); if (i >= 0) MURS.splice(i, 1); return true; }
    neige += dt; if (neige > 0.12) { neige = 0; const s = fxEntre(-demi, demi); emettre(FX_VIF, 1, { x: x + wx * s, y: y + fxEntre(1.2, 2.2), z: z + wz * s, v: [0, -0.7, 0], dv: 0.2, vie: [0.8, 1.2], taille: [0.07, 0.05], c: ['#ffffff', '#e2f4ff'], a: 0.95, frein: 0.4 }); }
    return false; });
}
function poserMonstreMur(o, nx, nz) { const ddx = nx - o.x, ddz = nz - o.z; o.x = nx; o.z = nz; if (o.m) { o.m.position.x += ddx; o.m.position.z += ddz; } o.murPrev = { c: combat, x: nx, z: nz }; } /* (murPrev : la place d'ou il repart, meme repousse en pleine charge) */
/* LE MUR BLOQUE : apres le pas d'un monstre (tous les lieux : chacun a son propre chemin, ferme, Arene, ile, labo), s'il est entre dans le mur ou l'a traverse
   d'un coup, il est remis contre le mur, du cote d'ou il venait, et glisse le long vers le bout le plus proche de la longueur de son pas : il en fait le tour.
   Une place hors du sol du lieu (solSort) n'est jamais prise : il reste ou il etait. */
function murBloque(mo, W, x0, z0) {
  if (W.bloque !== combat || mo.refletM || volantMur(mo)) return; /* (W.bloque : le combat ou il bloque ; le ralenti et le froid restent a celui qui l'a lance, murContact) */
  const r = corpsMur(mo), sx = (a, b) => (a - W.x) * W.wx + (b - W.z) * W.wz, px = (a, b) => (a - W.x) * W.dx + (b - W.z) * W.dz, ext = W.ext;
  const s1 = sx(mo.x, mo.z), p1 = px(mo.x, mo.z), s0 = sx(x0, z0), p0 = px(x0, z0), dedans = Math.abs(s1) < ext + r && Math.abs(p1) < W.e + r;
  if (W.ignore.has(mo)) { if (Math.abs(s1) >= W.h + r || Math.abs(p1) >= W.e + r) W.ignore.delete(mo); return; }
  let traverse = false; if (!dedans && p0 * p1 < 0) { const k = p0 / (p0 - p1), sk = s0 + (s1 - s0) * k; traverse = Math.abs(sk) < ext + r; }
  if (!dedans && !traverse) return;
  const sens = Math.abs(p0) > 1e-3 ? Math.sign(p0) : 1, saut = Math.hypot(mo.x - x0, mo.z - z0), pas = Math.min(saut, 0.25), bout = Math.abs(s1) > 1e-3 ? Math.sign(s1) : (mo.id % 2 ? 1 : -1);
  if (saut > 0.6) mo.bloqueT = Math.max(mo.bloqueT || 0, 0.9); /* (une ruee, un bond, une roulade le jettent dans le mur : il s'y ecrase, comme sur un batiment ; ces effets reposent sa place a chaque image depuis leur depart,
     ils l'emportaient de l'autre cote (Wabbits enrages en charge au labo, essai a deux du 07/12/2026). Un monstre normal arrete sa ruee quand il est entrave ; un boss la garde mais ne glisse le long du mur qu'au pas d'un marcheur) */
  const pose = (s, p) => [W.x + W.wx * s + W.dx * p, W.z + W.wz * s + W.dz * p], pc = sens * (W.e + r + 0.01), horsSol = !solSort(mo.x, mo.z), ok = (a, b) => horsSol || solSort(a, b); /* (un monstre que le jeu laisse marcher hors du sol du lieu, au bord d'une arene, en pleine charge : on ne lui demande pas d'y revenir) */
  for (const s of [s1 + bout * pas, s1]) { const [nx, nz] = pose(s, pc); if (ok(nx, nz)) { poserMonstreMur(mo, nx, nz); mo.murColle = true; return; } }
  if (Math.abs(p0) >= W.e + r - 0.01 || Math.sign(p1) !== sens || Math.abs(p1) < Math.abs(p0)) poserMonstreMur(mo, x0, z0); /* (rien de libre contre le mur : il reste ou il etait ;
     deja dans l'epaisseur du mur, il ne peut que revenir de son cote : dans une salle du labo, un Wabbit enrage en pleine charge dont le cote donnait dans un meuble
     ou le bord de la salle passait au travers, essai a deux du 07/12/2026) */
}
/* LA RUEE COUPEE PAR LE MUR (07/12/2026) : une charge qui part vers un mur s'arrete devant (sa bande rouge aussi), comme devant un batiment (21-combat.js) ;
   f : le point d'arrivee, change sur place. Ce qui vole passe au-dessus */
function murCoupe(mo, f) {
  if (!MURS.length || !combat || !mo || !f || volantMur(mo)) return; const r = corpsMur(mo);
  for (const W of MURS) { if (W.bloque !== combat || W.ignore.has(mo)) continue; const px = (a, b) => (a - W.x) * W.dx + (b - W.z) * W.dz, sx = (a, b) => (a - W.x) * W.wx + (b - W.z) * W.wz;
    const p0 = px(mo.x, mo.z), p1 = px(f.x, f.z), L = Math.hypot(f.x - mo.x, f.z - mo.z); if (L < 0.05 || Math.abs(p0) < W.e + r || p0 * p1 > 0 && Math.abs(p1) >= W.e + r) continue;
    const k = Math.max(0, (Math.abs(p0) - (W.e + r + 0.05)) / Math.max(1e-3, Math.abs(p0 - p1))), sk = sx(mo.x + (f.x - mo.x) * k, mo.z + (f.z - mo.z) * k); if (Math.abs(sk) > W.h + r) continue;
    let kk = k; while (kk > 0 && !solSort(mo.x + (f.x - mo.x) * kk, mo.z + (f.z - mo.z) * kk)) kk = Math.max(0, kk - 0.2 / L); /* (toujours sur le sol du lieu : on recule le long de la ruee) */
    f.x = mo.x + (f.x - mo.x) * kk; f.z = mo.z + (f.z - mo.z) * kk; }
}
/* le ralenti et le froid : colle au mur (son corps a moins de 0,3 du mur), -30 % de vitesse, et encore 1,5 s apres ; tant qu'il est ralenti, 0,4 fois l'attaque
   du Cra par seconde, en deux coups par seconde. ventT est le champ de la Tempete de feuilles : en groupe, il passe deja au chef de la partie */
function murContact(mo, W) {
  if (W.c0 !== combat) return; const r = corpsMur(mo), s = (mo.x - W.x) * W.wx + (mo.z - W.z) * W.wz, p = (mo.x - W.x) * W.dx + (mo.z - W.z) * W.dz;
  const d = Math.hypot(Math.max(0, Math.abs(s) - W.ext), Math.max(0, Math.abs(p) - W.e)) - r; if (d > MUR_GIVRE.contact) return;
  const neuf = !(mo.murT > 0); mo.murT = MUR_GIVRE.apres; mo.murDeg = W.deg; mo.ventM = mo.ventT > 0 ? Math.max(mo.ventM || 0, 1) : 1; mo.ventT = Math.max(mo.ventT || 0, MUR_GIVRE.apres); /* (ventM 1 : -30 % ; plus faible, le Bouftou des neiges, ne l'emporte jamais sur lui) */
  if (neuf) { mo.murTic = 0; givre(new T.Vector3(mo.x, mo.m.position.y + (mo.haut || 1.4) * 0.45, mo.z)); teinteMur(mo); }
}
function murFroid(mo, dt) {
  if (!(mo.murT > 0)) return; mo.murT -= dt; mo.murTic = (mo.murTic || 0) + dt;
  if (mo.murTic >= 0.5) { mo.murTic -= 0.5; if (mo.etat === 'actif' && combat && !combat.fin) blesser(mo, Math.max(1, Math.round((mo.murDeg || 0) * MUR_GIVRE.dot * 0.5)), false, 'givre'); }
}
/* un monstre ralenti par le mur : bleu de givre, des flocons qui tombent de lui, tant que dure le ralenti */
function teinteMur(mo) {
  if (!mo || !mo.m) return; const an = mo.m.userData.anim, h = mo.haut || 1.5, R = Math.max(0.3, Math.min(1.2, h * 0.32)); let t = 0, teinte = false;
  effets.push((dt) => { t += dt; if (!mo.m || mo.etat !== 'actif' || !(mo.murT > 0)) { if (teinte && an) an.eclat = Math.max(an.eclat || 0, 1e-4); return true; } const f = Math.min(1, mo.murT / 0.5);
    if (an && an.peau && t > 0.1 && !(an.eclat > 0) && !(mo.flashB > 0)) { teinte = true; an.peau.forEach((m) => { if (!m.emissive) return; const b0 = m.emissiveMap ? 1 : 0; m.emissive.setRGB(b0 + 0.1 * f, b0 + 0.3 * f, b0 + 0.55 * f); }); }
    if (fxAlea() < dt * 7) emettre(FX_VIF, 1, { x: mo.x + (fxAlea() - 0.5) * R * 2, y: mo.m.position.y + h * fxEntre(0.3, 0.9), z: mo.z + (fxAlea() - 0.5) * R * 2, v: [0, -0.5, 0], dv: 0.2, vie: [0.6, 1.0], taille: [0.06, 0.04], c: ['#ffffff', '#d6f0ff'], a: 0.95, grav: 0.6, frein: 1 });
    return false; });
}
/* (x0, z0 : sa place a la fin de l'image d'avant, pas au debut de celle-ci : une charge, une roulade, un bond avancent par leurs propres effets, entre deux
   mises a jour du monstre ; ils traversaient le mur sans qu'on le voie, sangliers, Wabbits fonceurs, Tortue Corail, essai du 07/12/2026) */
{ const mmMur = majMonstre; majMonstre = function (mo, dt) { const P = mo && mo.murPrev, x0 = P && P.c === combat ? P.x : mo && mo.x, z0 = P && P.c === combat ? P.z : mo && mo.z; const r = mmMur.apply(this, arguments);
    try { if (mo && combat && !combat.fin && mo.etat === 'actif') { if (MURS.length) { mo.murColle = false; for (const W of MURS) { murBloque(mo, W, x0, z0); murContact(mo, W); } mo.murPrev = { c: combat, x: mo.x, z: mo.z }; } else mo.murPrev = null; murFroid(mo, dt || 0); } } catch (e) { /* rien */ }
    return r; }; }
/* et apres les effets de l'image (une charge, une roulade, un bond avancent par leurs effets, apres la mise a jour des monstres) : jamais une image dans le mur */
if (typeof majEffets === 'function') { const meMur = majEffets; majEffets = function () { const r = meMur.apply(this, arguments);
    try { if (MURS.length && combat && !combat.fin) combat.monstres.forEach((mo) => { if (mo.etat !== 'actif' || !mo.murPrev || mo.murPrev.c !== combat) return; const x0 = mo.murPrev.x, z0 = mo.murPrev.z; if (mo.x === x0 && mo.z === z0) return;
      for (const W of MURS) murBloque(mo, W, x0, z0); mo.murPrev = { c: combat, x: mo.x, z: mo.z }; }); } catch (e) { /* rien */ }
    return r; }; }
/* la visee du mur : une bande en travers, la ou il se dressera, et la portee autour du Cra */
const MUR_VUE = (() => { const g = new T.Group(), m = new T.Mesh(GEO_TRAIT_SOL, new T.MeshBasicMaterial({ color: '#9fd8ff', transparent: true, opacity: 0.45, depthWrite: false, depthTest: false, side: T.DoubleSide }));
  m.renderOrder = 3; g.add(m); g.userData.m = m; g.visible = false; scene.add(g); return g; })();
{ const B = BOUTONS_SORT.ulti, v0 = B.visee; B.visee = function () { const v = v0.apply(this, arguments); if (!v || v.id !== 'gel' || !glaceRefonte()) return v; const cl = classeDe();
    if (cl === 'cra') return Object.assign(v, { mur: true, rayon: MUR_GIVRE.long / 4, portee: MUR_GIVRE.portee, libre: true, teinte: '#9fd8ff' });
    if (cl === 'osa') return Object.assign(v, { rayon: BOUFTOU_NEIGES.rayon, portee: BOUFTOU_NEIGES.portee, teinte: '#9fd8ff' });
    return v; }; }
{ const mv0 = majVisee; majVisee = function (s) { if (!visee || !visee.mur || !combat) { MUR_VUE.visible = false; return mv0.apply(this, arguments); }
    const pp = paysanMesh.position, q = murPlace(visee.point), dx = q.dx, dz = q.dz; /* (devant le monstre vise, comme le sort) */
    VISEUR.visible = false; VISEE_LIGNE.visible = false; VISEE_CONE.visible = false; if (typeof marqueMono !== 'undefined' && marqueMono) marqueMono.style.display = 'none';
    PORTEE_VUE.visible = true; PORTEE_VUE.position.set(pp.x, pp.y + 0.08, pp.z); PORTEE_VUE.scale.setScalar(visee.portee);
    MUR_VUE.visible = true; MUR_VUE.position.set(q.x, solGlace(q.x, q.z) + 0.09, q.z); MUR_VUE.rotation.y = Math.atan2(-dx, -dz); /* (le long de -dz, dx : en travers de la visee) */
    MUR_VUE.userData.m.scale.set(MUR_GIVRE.long, 1, MUR_GIVRE.epais * 2); MUR_VUE.userData.m.material.opacity = 0.42 + Math.sin(s * 6) * 0.08; }; }
{ const av0 = annulerVisee; annulerVisee = function () { MUR_VUE.visible = false; return av0.apply(this, arguments); }; }

/* ---------- le Bouftou des neiges de l'Osamodas ---------- */
/* LE BOUFTOU DE GLACE, FAIT DE ZERO (07/12/2026, « refais en partant de 0 un Bouftou de glace, en mode vraiment glace et pas de la laine juste en version bleu
   transparent », Mathieu) : la silhouette du Bouftou du jeu (bouftou.js, l'adulte retouche : memes mesures, tete, cornes, oreilles, pattes), mais tout en glace.
   Le corps est un bloc a facettes, translucide, eclaire de l'interieur ; la laine devient une crete de cristaux plantes dans le bloc (sur le dos, le front et la
   queue) ; cornes, oreilles et museau en eclats de glace ; deux petits yeux en gemme bleu nuit ; pattes en prismes, sabots de glace plus sombre. Pas de contour. */
const MAT_BG = {};
function matsBouftouGlace() {
  if (MAT_BG.corps) return MAT_BG; const ph = (c, e, ei, o) => new T.MeshPhongMaterial({ color: c, emissive: e, emissiveIntensity: ei, specular: '#ffffff', shininess: 120, flatShading: true, transparent: o < 1, opacity: o });
  MAT_BG.corps = ph('#a9dcff', '#1d5f9e', 0.38, 0.8); MAT_BG.cristal = ph('#e6f6ff', '#4f9ee0', 0.45, 0.88); MAT_BG.fonce = ph('#4f8fd0', '#123f70', 0.35, 0.92);
  MAT_BG.oeil = ph('#0e2a52', '#0b2a5a', 0.6, 1); MAT_BG.coeur = new T.MeshBasicMaterial({ color: '#8fdcff', transparent: true, opacity: 0.45, blending: T.AdditiveBlending, depthWrite: false });
  Object.values(MAT_BG).forEach((m) => partager(m)); return MAT_BG;
}
function creerBouftouGlace() {
  const M = matsBouftouGlace(), g = new T.Group(), R = 1.2, CY = 1.55;
  const piece = (geo, mat, x, y, z, sx, sy, sz, parent) => { const m = new T.Mesh(geo, mat); m.position.set(x, y, z); m.scale.set(sx, sy == null ? sx : sy, sz == null ? sx : sz); m.castShadow = false; m.receiveShadow = false; (parent || g).add(m); return m; };
  const ico = (r, d) => new T.IcosahedronGeometry(r, d == null ? 1 : d);
  /* un cristal : un prisme a six pans et sa pointe, plante le long de la direction (nx, ny, nz) depuis le point (x, y, z), la base enfoncee */
  const cristal = (x, y, z, nx, ny, nz, h, r, parent) => { const c = new T.Group(), pr = new T.CylinderGeometry(r, r * 1.08, h, 6), po = new T.ConeGeometry(r, r * 1.7, 6);
    pr.translate(0, h / 2, 0); po.translate(0, h + r * 0.85, 0); piece(pr, M.cristal, 0, 0, 0, 1, 1, 1, c); piece(po, M.cristal, 0, 0, 0, 1, 1, 1, c);
    const n = new T.Vector3(nx, ny, nz).normalize(); c.quaternion.setFromUnitVectors(new T.Vector3(0, 1, 0), n); c.rotateY(x * 7.3 + z * 3.1 + y);
    c.position.set(x - n.x * h * 0.3, y - n.y * h * 0.3, z - n.z * h * 0.3); (parent || g).add(c); return c; };
  /* le corps : un bloc de glace a facettes, plus large que haut, une lueur au coeur */
  const ex = 1.08 * R, ey = 0.92 * R, ez = 1.08 * R, cz = -0.1;
  piece(ico(R, 1), M.corps, 0, CY, cz, 1.08, 0.92, 1.08);
  piece(new T.SphereGeometry(R * 0.72, 14, 10), M.coeur, 0, CY, cz, 1.05, 0.9, 1.05).renderOrder = -1;
  [[0.95, 0.05, 0.62, 0.5], [-0.95, 0.05, 0.62, 0.5], [0.6, -0.35, -0.55, 0.45], [-0.6, -0.35, -0.55, 0.45]].forEach(([x, y, z, r]) => piece(ico(r, 0), M.corps, x * ex * 0.8, CY + y * ey, cz + z * ez * 0.8, 1, 0.85, 1)); /* (des blocs qui cassent la boule) */
  /* la crete de cristaux, a la place de la laine : posee sur la surface du bloc, plus grands sur le dos */
  const surf = (th, ph) => { const d = new T.Vector3(Math.cos(ph) * Math.sin(th) / ex, Math.sin(ph) / ey, Math.cos(ph) * Math.cos(th) / ez), k = 1 / d.length(); return [Math.cos(ph) * Math.sin(th) * k, CY + Math.sin(ph) * k, cz + Math.cos(ph) * Math.cos(th) * k]; };
  [[0, 1.45, 0.95, 0.2], [0.6, 1.05, 0.8, 0.17], [-0.6, 1.05, 0.8, 0.17], [2.4, 1.1, 0.75, 0.16], [-2.4, 1.1, 0.75, 0.16], [Math.PI, 1.0, 0.85, 0.18], [1.5, 0.75, 0.6, 0.15], [-1.5, 0.75, 0.6, 0.15], [1.9, 0.35, 0.5, 0.13], [-1.9, 0.35, 0.5, 0.13], [2.8, 0.45, 0.55, 0.14], [-2.8, 0.45, 0.55, 0.14], [1.0, 0.45, 0.45, 0.12], [-1.0, 0.45, 0.45, 0.12]].forEach(([th, ph, h, r]) => {
    const [x, y, z] = surf(th, ph), nx = x / ex, ny = (y - CY) / ey, nz = (z - cz) / ez; cristal(x, y, z, nx, ny * 1.25, nz, h * 0.72, r); }); /* (moins hauts : la boule du Bouftou doit rester lisible, 07/12/2026) */
  [[0.25, 0.3], [-0.25, 0.3], [0, 0.55]].forEach(([dx, dy]) => cristal(dx * 0.6, CY + 0.12 + dy * 0.3, cz - ez - 0.02, dx, 0.35 + dy, -1, 0.32, 0.1)); /* (la queue : trois petits cristaux vers l'arriere) */
  /* la tete : un bloc a facettes, museau en eclat, yeux en gemme, oreilles et cornes de glace */
  const tete = new T.Group();
  piece(ico(0.58, 1), M.cristal, 0, 0, 0, 1.0, 0.95, 0.9, tete); /* (la tete plus claire que le corps : le visage ressort) */ piece(new T.SphereGeometry(0.34, 10, 8), M.coeur, 0, 0, 0, 1, 1, 1, tete).renderOrder = -1;
  piece(ico(0.34, 1), M.cristal, 0, -0.2, 0.42, 0.9, 0.65, 0.75, tete);
  [-1, 1].forEach((s) => piece(new T.OctahedronGeometry(0.035, 0), M.oeil, s * 0.09, -0.16, 0.66, 1, 0.7, 1, tete)); /* (les narines) */
  [-1, 1].forEach((s) => { const oe = piece(new T.OctahedronGeometry(0.12, 0), M.oeil, s * 0.36, 0.1, 0.42, 0.8, 1.15, 0.5, tete); oe.rotation.y = s * 0.55; }); /* (les yeux : petits, sombres, sans reflet de dessin anime) */
  [-1, 1].forEach((s) => { const or = new T.Group(); piece(new T.OctahedronGeometry(0.17, 0), M.cristal, 0.17, 0, 0, 1.45, 0.48, 0.85, or); or.position.set(s * 0.5, 0.12, -0.12); or.rotation.z = -0.7; or.rotation.y = -0.3; if (s < 0) { or.scale.x = -1; or.rotation.y = 0.3; } tete.add(or); });
  [-1, 1].forEach((s) => { const k = new T.Group(); piece(ico(0.24, 0), M.fonce, 0, 0, 0, 1.1, 1.0, 0.8, k);
    const cg = new T.ConeGeometry(0.2, 0.62, 6); cg.translate(0, 0.31, 0); const c = piece(cg, M.fonce, 0, 0, 0, 1, 1, 1, k); c.rotation.z = -0.95; /* (des cornes sombres, comme le Bouftou du jeu) */
    k.position.set(s * 0.6, 0.55, 0); k.rotation.y = s * 0.3; if (s < 0) k.scale.x = -1; tete.add(k); });
  tete.position.set(0, 1.12, 0.98); tete.rotation.x = 0.15; g.add(tete);
  [[-0.32, 2.0, 0.78, -0.4, 1, 0.3], [0.32, 2.0, 0.78, 0.4, 1, 0.3], [0, 2.08, 0.92, 0, 1, 0.5]].forEach(([x, y, z, nx, ny, nz]) => cristal(x, y, z, nx, ny, nz, 0.26, 0.11)); /* (le front : trois cristaux a la place de la capuche de laine) */
  /* les pattes : memes articulations que le Bouftou du jeu, en prismes ; sabots de glace sombre */
  g.userData.pattes = [];
  [[1, 1], [-1, 1], [1, -1], [-1, -1]].forEach(([a, b]) => {
    const hanche = new T.Group(); hanche.name = 'hanche'; hanche.userData.articule = true; hanche.position.set(a * 0.55, 0.62, b * 0.48); g.add(hanche);
    piece(new T.CylinderGeometry(0.18, 0.15, 0.42, 6), M.corps, 0, -0.08, 0, 1, 1, 1, hanche);
    const genou = new T.Group(); genou.name = 'genou'; genou.userData.articule = true; genou.position.set(0, -0.27, 0); hanche.add(genou);
    piece(ico(0.16, 0), M.cristal, 0, 0, 0.01, 1, 0.95, 1.05, genou); piece(new T.CylinderGeometry(0.14, 0.155, 0.13, 6), M.corps, 0, -0.075, 0, 1, 1, 1, genou);
    piece(new T.CylinderGeometry(0.18, 0.22, 0.2, 6), M.fonce, 0, -0.25, 0.015, 1, 1, 1.05, genou); piece(ico(0.18, 0), M.fonce, 0, -0.16, 0.015, 1, 0.45, 1.05, genou);
    g.userData.pattes.push({ hanche, genou }); });
  g.userData.tete = tete; return g;
}
const modeleBouftouNeiges = () => copieGabarit('bouftouGlace', () => { const g = creerBouftouGlace(); ombrePieds(g, 2.4); return g; });
/* LE GIVRE AU SOL (07/12/2026, « dans le cercle bleu autour de lui, place un effet de givre au sol », Mathieu) : une plaque de givre dessinee une fois (des
   fougeres de glace qui partent du centre, des fentes, du grain), posee dans le cercle ; elle s'etend depuis le Bouftou a son arrivee et fond a la fin */
let TEX_GIVRE_SOL = null;
function texGivreSol() {
  if (TEX_GIVRE_SOL) return TEX_GIVRE_SOL; const N = 512, h = N / 2, cv = document.createElement('canvas'); cv.width = cv.height = N; const x = cv.getContext('2d');
  let gr = 7; const al = () => (gr = (gr * 16807) % 2147483647) / 2147483647; /* (son propre hasard : le dessin est toujours le meme) */
  const fond = x.createRadialGradient(h, h, 0, h, h, h); fond.addColorStop(0, 'rgba(225,244,255,0.62)'); fond.addColorStop(0.7, 'rgba(190,228,255,0.42)'); fond.addColorStop(0.93, 'rgba(170,215,250,0.3)'); fond.addColorStop(1, 'rgba(170,215,250,0)');
  x.fillStyle = fond; x.fillRect(0, 0, N, N); x.lineCap = 'round';
  const branche = (px, py, a, L, w, prof) => { let X = px, Y = py; const pas = 6, n = Math.max(1, Math.round(L / pas)); x.lineWidth = w; x.beginPath(); x.moveTo(X, Y);
    for (let i = 0; i < n; i++) { a += (al() - 0.5) * 0.18; X += Math.cos(a) * pas; Y += Math.sin(a) * pas; x.lineTo(X, Y);
      if (prof > 0 && i % 3 === 2 && al() < 0.85) { const rest = L * (1 - i / n), s = al() < 0.5 ? 1 : -1; x.stroke(); branche(X, Y, a + s * (0.9 + al() * 0.3), rest * 0.45, w * 0.6, prof - 1); x.lineWidth = w; x.beginPath(); x.moveTo(X, Y); } }
    x.stroke(); };
  x.strokeStyle = 'rgba(255,255,255,0.9)';
  for (let k = 0; k < 26; k++) { const a = k / 26 * 6.283 + al() * 0.2, r0 = h * (0.05 + al() * 0.25); branche(h + Math.cos(a) * r0, h + Math.sin(a) * r0, a, h * (0.45 + al() * 0.45), 3.2, 2); }
  x.strokeStyle = 'rgba(70,140,210,0.45)'; for (let k = 0; k < 9; k++) { const a = al() * 6.283; branche(h + Math.cos(a) * h * 0.15, h + Math.sin(a) * h * 0.15, a, h * (0.5 + al() * 0.35), 1.6, 0); } /* (des fentes plus sombres) */
  for (let k = 0; k < 900; k++) { const a = al() * 6.283, r = Math.sqrt(al()) * h * 0.95, s = 0.6 + al() * 1.8; x.fillStyle = al() < 0.75 ? 'rgba(255,255,255,0.85)' : 'rgba(120,190,245,0.6)'; x.fillRect(h + Math.cos(a) * r, h + Math.sin(a) * r, s, s); }
  x.strokeStyle = 'rgba(255,255,255,0.75)'; x.lineWidth = 5; x.beginPath(); x.arc(h, h, h * 0.94, 0, 6.283); x.stroke(); /* (le bord, gele plus fort) */
  TEX_GIVRE_SOL = new T.CanvasTexture(cv); partager(TEX_GIVRE_SOL); return TEX_GIVRE_SOL;
}
const GEO_GIVRE_SOL = (() => { const g = new T.CircleGeometry(1, 48); g.rotateX(-Math.PI / 2); partager(g); return g; })();
function bouftouNeiges(pt) {
  const q = pointSort(pt, BOUFTOU_NEIGES.portee), x = q.x, z = q.z, y = solGlace(x, z), st = statsPerso();
  gesteGlace('osa', x, y, z, (c0) => poserBouftouNeiges(c0, st, x, y, z));
}
function poserBouftouNeiges(c0, st, x0, y0, z0) {
  const B = BOUFTOU_NEIGES, R = B.rayon, pp = paysanMesh.position, m = modeleBouftouNeiges(); m.traverse((o) => { o.raycast = () => {}; });
  const Bf = { x: x0, z: z0, y: y0, ry: Math.atan2(x0 - pp.x, z0 - pp.z) }; window.__dernierBN = Bf; /* (pour les essais du banc) */ m.scale.setScalar(0.001); poser(m, x0, y0, z0, Bf.ry);
  /* la zone au sol : la plaque de givre (texGivreSol) et le bord bleu, qui bat a chaque souffle ; elle suit le Bouftou */
  const zone = new T.Group(), voile = new T.Mesh(GEO_GIVRE_SOL, new T.MeshBasicMaterial({ map: texGivreSol(), transparent: true, opacity: 0, depthWrite: false })), bord = new T.Mesh(new T.RingGeometry(0.95, 1, 48), fxMat('#9fd8ff', 0)); bord.rotation.x = -Math.PI / 2; voile.renderOrder = 2; bord.renderOrder = 3; voile.rotation.y = fxAlea() * 6.283;
  zone.add(voile, bord); zone.position.set(x0, y0 + 0.06, z0); zone.scale.setScalar(R); zone.traverse((o) => { o.raycast = () => {}; }); scene.add(zone);
  pouf(x0, y0, z0, 2.6, '#e8f6ff'); flashLumiere(x0, y0 + 1, z0, '#9fd8ff', 2.5, 6, 0.35); son('glace');
  emettre(FX_VIF, 24, { x: x0, y: y0 + 0.4, z: z0, r: 0.3, dv: 3, haut: true, vie: [0.35, 0.6], taille: [0.1, 0.03], c: ['#ffffff', '#cfeeff', '#8fc8ee'], grav: 8, frein: 1.2, etire: 0.02 });
  const dans = (o) => o.etat === 'actif' && Math.hypot(o.x - Bf.x, o.z - Bf.z) <= R + 0.3 * ((o.d && o.d.ombre) || 1);
  /* le ralenti, seulement dans la zone : -20 % (ventT, le champ de la Tempete de feuilles, qui passe au chef en groupe ; ventM 0,67 donne -20 %), il s'efface
     un quart de seconde apres en etre sorti. Un ralenti plus fort deja la (le Mur de givre, -30 %) reste le plus fort */
  const refroidir = () => { if (c0 !== combat) return; c0.monstres.forEach((o) => { if (!dans(o)) return; const k = B.ralenti / 0.3; o.ventM = o.ventT > 0 ? Math.max(o.ventM || 0, k) : k; o.ventT = Math.max(o.ventT || 0, 0.25); }); };
  const frapper = (part, fin) => { c0.monstres.slice().forEach((o) => { if (!dans(o)) return; if (!fin) givre(new T.Vector3(o.x, o.m.position.y + (o.haut || 1.4) * 0.45, o.z)); blesser(o, Math.max(1, Math.round(st.deg * part))); }); };
  const souffle_ = () => { onde(Bf.x, Bf.y, Bf.z, R, '#bfe6ff', 0.7, 0.75, true); onde(Bf.x, Bf.y, Bf.z, R * 0.7, '#ffffff', 0.5, 0.4);
    emettre(FX_FUM, 8, { x: Bf.x, y: Bf.y + 0.2, z: Bf.z, r: 0.4, plat: true, dv: R * 1.4, vie: [0.6, 0.9], taille: [0.4, 1.1], c: ['#f2fbff', '#cfeaff'], a: 0.45, frein: 2.2, vrot: 0.6, entree: 0.08 });
    emettre(FX_VIF, 14, { x: Bf.x, y: Bf.y + 0.6, z: Bf.z, r: 0.3, plat: true, dv: R * 1.6, vie: [0.35, 0.55], taille: [0.07, 0.03], c: ['#ffffff', '#cfeeff'], a: 1, frein: 2, etire: 0.02 }); };
  /* il se deplace comme le Bouftou invoque, a la vitesse de l'Osamodas, mais vers le plus gros groupe (« il ralentit les gens qui sont dans sa zone ») : toutes
     les 0,4 s, le monstre qui a le plus de voisins dans un rayon de sa zone (un peu plus s'il approche de l'Osamodas), et il va au milieu de ce groupe. Au
     plus pres d'un monstre seul, il s'arrete au contact. Il reste sur le sol du lieu (pointValide). (Le plus proche, comme le Bouftou invoque : il restait
     colle a un lanceur de javelots pendant que la troupe filait, essai du 07/12/2026) */
  const vit = typeof vitInvocOsa === 'function' ? vitInvocOsa(B.vitesse) : B.vitesse; let but = null, choix = 0;
  const choisir = () => { const L = c0.monstres.filter((o) => o.etat === 'actif' && Math.hypot(o.x - Bf.x, o.z - Bf.z) < 14); if (!L.length) return null; const P0 = paysanMesh.position; let best = null, bs = -1e9;
    for (const o of L) { const V = L.filter((q) => Math.hypot(q.x - o.x, q.z - o.z) <= R), sc = V.length - 0.06 * Math.hypot(o.x - Bf.x, o.z - Bf.z) - 0.03 * Math.hypot(o.x - P0.x, o.z - P0.z);
      if (sc > bs) { bs = sc; best = { x: V.reduce((a, q) => a + q.x, 0) / V.length, z: V.reduce((a, q) => a + q.z, 0) / V.length, seul: V.length === 1 ? o : null }; } } return best; };
  const marcher = (dt) => { choix -= dt; if (choix <= 0) { choix = 0.4; but = choisir(); } if (!but) return 0;
    const dx = but.x - Bf.x, dz = but.z - Bf.z, L = Math.hypot(dx, dz), arret = but.seul ? 0.9 + 0.3 * ((but.seul.d && but.seul.d.ombre) || 1) : 0.4; if (L > 0.05) Bf.ry = Math.atan2(dx, dz); if (L <= arret) return 0;
    const pas = Math.min(L - arret, vit * dt), q = solSort(Bf.x, Bf.z) ? pointValide(Bf.x, Bf.z, Bf.x + dx / L * pas, Bf.z + dz / L * pas) : { x: Bf.x + dx / L * pas, z: Bf.z + dz / L * pas }, fait = Math.hypot(q.x - Bf.x, q.z - Bf.z); /* (sur un point que le sol refuse, il ne se fige pas : au labo, pres des rochers des camps, un point accepte peut etre refuse l'image suivante, essai du 07/12/2026) */ Bf.x = q.x; Bf.z = q.z; Bf.y = solGlace(Bf.x, Bf.z); return fait; };
  let t = 0, n = 0, souffle = 0, fini = false, pas = 0;
  const ranger = () => { jeter(m); jeter(zone); };
  effets.push((dt) => { t += dt; if (combat !== c0 || c0.fin) { ranger(); return true; }
    const fait = t > 0.25 && t < B.duree ? marcher(dt) : 0; pas += fait * 9; /* (il ne part qu'apres son apparition) */
    m.position.set(Bf.x, Bf.y + Math.abs(Math.sin(pas)) * 0.12 * Math.min(1, fait * 40), Bf.z); { let da = Bf.ry - m.rotation.y; da = Math.atan2(Math.sin(da), Math.cos(da)); m.rotation.y += da * Math.min(1, dt * 10); }
    if (m.userData.pattes && typeof animerPattes === 'function') animerPattes(m, pas, fait > 0 ? 1 : 0);
    zone.position.set(Bf.x, Bf.y + 0.06, Bf.z);
    /* il apparait (un petit rebond), respire, et se tasse a chaque souffle */
    const k0 = Math.min(1, t / 0.18), pop = k0 < 1 ? k0 * 1.15 : 1.15 - 0.15 * Math.min(1, (t - 0.18) / 0.1), ecr = Math.max(0, 1 - souffle / 0.25);
    m.scale.set(B.echelle * pop * (1 + 0.12 * ecr), B.echelle * pop * (1 - 0.16 * ecr + 0.02 * Math.sin(t * 4)), B.echelle * pop * (1 + 0.12 * ecr)); souffle += dt;
    const a = t > B.duree - 0.3 ? Math.max(0, (B.duree - t) / 0.3) : Math.min(1, t / 0.3); voile.material.opacity = (0.85 + 0.15 * ecr) * a; voile.scale.setScalar(Math.max(0.05, 1 - Math.pow(1 - Math.min(1, t / 0.45), 3))); bord.material.opacity = (0.55 + 0.35 * ecr) * a; /* (le givre s'etend depuis lui en 0,45 s) */
    if (fxAlea() < dt * 8) emettre(FX_VIF, 1, { x: Bf.x + fxEntre(-0.4, 0.4), y: Bf.y + fxEntre(0.4, 0.9), z: Bf.z + fxEntre(-0.4, 0.4), v: [0, -0.4, 0], dv: 0.2, vie: [0.6, 1.0], taille: [0.06, 0.04], c: ['#ffffff', '#d6f0ff'], a: 0.95, grav: 0.6, frein: 1 }); /* (des flocons tombent de lui) */
    if (t < B.duree) refroidir();
    while (n * B.pas <= t && n * B.pas < B.duree - 1e-6) { n++; souffle = 0; souffle_(); frapper(B.partOnde, false); } /* (un souffle a 0, 1, 2... 5 s) */
    if (t >= B.duree && !fini) { fini = true; /* il eclate en pics, et ses eclats rebondissent */
      if (typeof explosionGel === 'function') explosionGel(Bf.x, Bf.y, Bf.z, R); frapper(B.partFin, true);
      emettre(FX_VIF, 30, { x: Bf.x, y: Bf.y + 0.5, z: Bf.z, r: 0.4, dv: 4, haut: true, vie: [0.4, 0.8], taille: [0.12, 0.04], c: ['#ffffff', '#cfeeff', '#8fc8ee'], grav: 9, frein: 1, etire: 0.02, sol: Bf.y + 0.04, rebond: 0.3 });
      ranger(); return true; }
    return false; });
}

/* ---------- l'Epee de givre du Iop, en aura qui le suit (GIVRE_IOP) ---------- */
{ const gi0 = givreIop; givreIop = function () { return glaceRefonte() ? auraGivreIop() : gi0.apply(this, arguments); }; }
function auraGivreIop() {
  const G = GIVRE_IOP, R = G.rayon, st = statsPerso(), corps = paysanMesh, u = corps.userData, c0 = combat; /* (corps : le Iop qui l'a lance ; en groupe, chez les autres, son avatar) */
  c0.cdUlti = rechargeUlti(); toast(nomUlti('gel') + ' !', 'or');
  if (!u.charge) u.attaque = { t: 0, classe: 'iop', base: u.angle, tour: true, surFrappe: () => {} }; /* (le geste seul, un tour sur lui-meme) */
  const P = { x: corps.position.x, z: corps.position.z, y: solGlace(corps.position.x, corps.position.z) }; window.__derniereAuraGI = P; /* (pour les essais du banc) */
  const suivre = () => { const p = (paysanMesh || corps).position; P.x = p.x; P.z = p.z; P.y = solGlace(p.x, p.z); }; /* (le perso du moment : en groupe, chez les autres, l'avatar peut etre rhabille pendant le sort, et paysanMesh est alors le nouveau modele) */
  /* la plaque de givre et le bord bleu du Bouftou des neiges, autour de lui */
  const zone = new T.Group(), voile = new T.Mesh(GEO_GIVRE_SOL, new T.MeshBasicMaterial({ map: texGivreSol(), transparent: true, opacity: 0, depthWrite: false })), bord = new T.Mesh(new T.RingGeometry(0.95, 1, 48), fxMat('#9fd8ff', 0)); bord.rotation.x = -Math.PI / 2; voile.renderOrder = 2; bord.renderOrder = 3; voile.rotation.y = fxAlea() * 6.283;
  zone.add(voile, bord); zone.position.set(P.x, P.y + 0.06, P.z); zone.scale.setScalar(R); zone.traverse((o) => { o.raycast = () => {}; }); scene.add(zone);
  if (typeof explosionGel === 'function') explosionGel(P.x, P.y, P.z, R, true); flashLumiere(P.x, P.y + 1, P.z, '#9fd8ff', 2.5, 6, 0.35);
  const dans = (o) => o.etat === 'actif' && Math.hypot(o.x - P.x, o.z - P.z) <= R + 0.3 * ((o.d && o.d.ombre) || 1); /* (le corps des monstres compte, comme avant) */
  const refroidir = () => { if (c0 !== combat) return; c0.monstres.forEach((o) => { if (!dans(o)) return; const k = G.ralenti / 0.3; o.ventM = o.ventT > 0 ? Math.max(o.ventM || 0, k) : k; o.ventT = Math.max(o.ventT || 0, 0.25); }); }; /* (-20 % dans la zone seulement, comme le Bouftou des neiges) */
  const frapper = (part, fin) => { c0.monstres.slice().forEach((o) => { if (!dans(o)) return; if (!fin) givre(new T.Vector3(o.x, o.m.position.y + (o.haut || 1.4) * 0.45, o.z)); blesser(o, Math.max(1, Math.round(st.deg * part))); }); };
  const souffle_ = () => { onde(P.x, P.y, P.z, R, '#bfe6ff', 0.7, 0.75, true); onde(P.x, P.y, P.z, R * 0.7, '#ffffff', 0.5, 0.4);
    emettre(FX_FUM, 8, { x: P.x, y: P.y + 0.2, z: P.z, r: 0.4, plat: true, dv: R * 1.4, vie: [0.6, 0.9], taille: [0.4, 1.1], c: ['#f2fbff', '#cfeaff'], a: 0.45, frein: 2.2, vrot: 0.6, entree: 0.08 });
    emettre(FX_VIF, 14, { x: P.x, y: P.y + 0.6, z: P.z, r: 0.3, plat: true, dv: R * 1.6, vie: [0.35, 0.55], taille: [0.07, 0.03], c: ['#ffffff', '#cfeeff'], a: 1, frein: 2, etire: 0.02 }); };
  let t = 0, n = 1, souffle = 0;
  refroidir(); frapper(G.partOnde, false); /* (le premier souffle a l'appui : les degats ne tardent pas) */
  const ranger = () => { jeter(zone); };
  effets.push((dt) => { t += dt; if (combat !== c0 || c0.fin) { ranger(); return true; }
    suivre(); zone.position.set(P.x, P.y + 0.06, P.z); souffle += dt;
    const ecr = Math.max(0, 1 - souffle / 0.25), a = t > G.duree - 0.3 ? Math.max(0, (G.duree - t) / 0.3) : Math.min(1, t / 0.3);
    voile.material.opacity = (0.85 + 0.15 * ecr) * a; voile.scale.setScalar(Math.max(0.05, 1 - Math.pow(1 - Math.min(1, t / 0.45), 3))); bord.material.opacity = (0.55 + 0.35 * ecr) * a; voile.rotation.y += dt * 0.15;
    if (fxAlea() < dt * 10) { const an = fxAlea() * 6.283, rr = R * (0.3 + 0.65 * fxAlea()); emettre(FX_VIF, 1, { x: P.x + Math.cos(an) * rr, y: P.y + 0.1, z: P.z + Math.sin(an) * rr, v: [0, 0.9, 0], dv: 0.25, vie: [0.5, 0.9], taille: [0.07, 0.03], c: ['#ffffff', '#d6f0ff'], a: 0.95, frein: 1.2 }); } /* (des cristaux montent du givre) */
    if (t < G.duree) refroidir();
    while (n * G.pas <= t && n * G.pas < G.duree - 1e-6) { n++; souffle = 0; souffle_(); frapper(G.partOnde, false); } /* (un souffle a 1, 2... 5 s) */
    if (t >= G.duree) { if (typeof explosionGel === 'function') explosionGel(P.x, P.y, P.z, R, true); frapper(G.partFin, true); ranger(); return true; } /* (le givre eclate) */
    return false; });
  return true;
}

/* en groupe : celui qui lance dit s'il joue la refonte ; chez celui qui regarde, son sort est rejoue de meme (29zs-multi-combat.js) */
if (typeof annoncerMulti === 'function') { const am0 = annoncerMulti; annoncerMulti = function (P) { try { if (P && !REJEU.actif && glaceRefonte()) P.g = 1; } catch (e) { /* rien */ } return am0.apply(this, arguments); }; }
if (typeof rejouer === 'function') { const rj0 = rejouer; rejouer = function (A, P) { try { const ctx = ctxAvatar(A); if (ctx) { ctx.glaceRef = !!(P && P.g); ctx.combatReel = typeof chefMulti === 'function' && chefMulti() && combat && !combat.fin ? combat : null; } } catch (e) { /* rien */ } return rj0.apply(this, arguments); }; } /* (combatReel : le vrai combat du chef, ou le mur d'un invite bloque ses monstres, murSeDresse) */
