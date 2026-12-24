'use strict';
/* MOON, LE SINGE (24/12/2026, « le moon est un singe de base », « on est plus sur un chimpanze », « il est le dieu protecteur » des Kannibouls, Mathieu). Il remplace le
   « Brise-lune » (l'essai du matin, moon-elance.glb). Modele et gestes : blender/moon-v3/ ; ses gestes sont ceux du Moon d'origine, recopies un par un sur ses proportions
   (« tu peux reprendre exactement celles qu'on avait sur le moon de base »). Tout son combat est donc celui de l'ancien (22c-squelettes.js, 21-combat.js, 27p-moon-titan.js) :
   memes coups, memes instants, memes zones, memes degats, meme vitesse. Ici, seulement ce qu'il a en plus :
   - QUATRE_ML : loin de toi il court a quatre pattes, son marteau dans le dos ; en approchant il se redresse et le prend en main (0,32 s, sans s'arreter). A false : la marche
     et la course d'origine, le marteau toujours en main ;
   - ses mains (ouverte, au sol, fermee sur le manche), le harnais de corde, le rendu en aplats ;
   - en rage, ses peintures et la pierre de son marteau luisent en bleu lune (a la place des braises) ;
   - ses expressions : une seule tete, cinq visages (la table juste en dessous). Purement visuel : aucun chiffre, delai ni comportement ne change.
   Charge seulement la ou on le choisit, sur le compte de Mathieu (P12_LA). Allume le 24/12/2026 au soir (VERSION_MOON = 'singe') ; les joueurs gardent l'ancien Moon. */
if (P12_LA && window.ELANCES12) {
/* ---------------- SES VISAGES SUIVENT LE COMBAT ----------------
   (24/12/2026, « c'est bien d'avoir des expressions qui changent en fonction de ce qui se passe dans le combat », Mathieu). Du plus fort au plus faible : la premiere ligne vraie l'emporte.
   quand : le cas (les mesures sont dans CAS_VISAGE, plus bas) ; visage : 4 calme, bouche fermee ; 1 dents serrees ; 2 gueule ouverte ; faible, la 4 abattue ; mort, la 4 yeux fermes ;
   garde : combien de secondes il garde ce visage une fois le cas passe. Pour un autre boss : sa table, ses cas, et un modele a plusieurs visages (blender/moon-v3/expressions.py). */
const VISAGES_MOON = [
  { quand: 'mort',      visage: 'mort',   garde: 0 },    /* il est tombe */
  { quand: 'aGenoux',   visage: 'faible', garde: 0 },    /* affaibli, ses Gorilles le soignent */
  { quand: 'crie',      visage: '2',      garde: 0 },    /* il rugit, appelle les siens, bondit, lance son marteau, entre en rage, ou son coup part (de 0,12 s avant l'impact a 0,6 s apres) */
  { quand: 'triomphe',  visage: '2',      garde: 0 },    /* le joueur vient de tomber : 1,5 s */
  { quand: 'grosCoup',  visage: '1',      garde: 0 },    /* il perd au moins 3 % de sa vie d'un coup : 0,5 s */
  { quand: 'menace',    visage: '1',      garde: 0.5 },  /* il court vers sa cible, prepare un coup, tourne avec son marteau, encaisse, ou le joueur est sous 30 % de sa vie */
  { quand: 'rage',      visage: '1',      garde: 0 },    /* en rage, son visage de tous les instants */
  { quand: 'calme',     visage: '4',      garde: 0 } ];
const VISAGE_MIN = 0.25, TRIOMPHE = 1.5, GROS_COUP = { part: 0.03, duree: 0.5 }, CRI_RAGE = 1.0, JOUEUR_BAS = 0.3; /* (VISAGE_MIN : un visage reste au moins 0,25 s, jamais de clignotement) */
const { matiereEl } = window.ELANCES12, VERSION_ML = '20261224w', CLE_ML = 'moon-singe', QUATRE_ML = true;
const moonV2 = (mo) => !!(mo && mo.d && mo.d.modele === CLE_ML);
SQUELETTES_A_CHARGER.push([CLE_ML, 'assets/modeles/jeu/moon-singe.glb?f=' + VERSION_ML, 4.6]); FAMILLES_BOUCLE.add('quatre');
/* ou et quand son marteau arrive, son envol, son bras tendu, sa portee : ceux de l'ancien Moon (blender/moon-v3/ancien-moon.json), coup pour coup. Une seule place change :
   le bond a une main (bond_1), ou il se tient 0,75 plus loin de son marteau ; le cercle, lui, tombe toujours sur toi, au meme instant */
const S_ = (t, x, z, chute) => ({ t, sol: true, x, z, d: Math.hypot(x, z), chute }), A_ = (t) => ({ t, sol: false });
const IMPACTS_ML = { coup_1: [S_(0.9667, 1.7977, 2.1134, 4.18)], coup_2: [S_(0.9167, -3.1072, 1.1653, 2.56)], coup_3: [A_(1.1)], coup_4: [A_(3.0667)], coup_5: [S_(1.0167, -1.9563, 2.032, 2.57), S_(2.7333, -0.4425, 3.2836, 4.43), S_(3.0667, -0.3557, 2.8863, 3.31)], coup_6: [A_(1.0333)], tourbillon_1: [A_(1.1)],
  bond_1: [S_(0.3333, -1.9368, 0.6287, 2.07), S_(1.75, 0.4447, 2.5652, 3.72)], bond_2: [{ t: 0.5, sol: false, d: 1.1334, x: -0.4677, z: 1.0324, chute: 1.73 }, S_(1.8333, -0.8537, 3.6595, 2.81)] };
const VOLS_ML = { bond_1: [0.6167, 1.5167], bond_2: [0.9667, 1.6167] }, BRAS_ML = { tourbillon_1: { t: 1.1167, d: 2.8143, x: -1.1843, z: 2.553, y: 0.801 } }, PORTEE_ML = 2.9081;
/* ses jambes : le jeu joue une allure 2,25 fois plus vite que sa vitesse (vitAnim), les pieds de l'ancien glissaient ; ses trois allures sont ralenties d'autant au chargement :
   ses pieds et ses mains restent ou ils se posent. [clip, etirement, vitesse naturelle] ; le galop avance de 2,70 par foulee de 0,8 s */
const ALLURES_ML = [['marche_1', 2.25, 2.2858], ['course_1', 2.25, 4.0932], ['quatre_1', 2.6, 2.25 * 3.375 / 2.6]]; ALLURE_MAX_PAR[CLE_ML] = 2.4;

/* ---------------- LE RENDU ---------------- */
const BRUN = { '#b9562a': '#7a4526', '#944421': '#573018', '#f3cf9c': '#e6b782', '#e0ae7c': '#cf9c6c', '#c98d55': '#b98050' }; let PELAGE_ML = 'brun'; /* (le pelage : brun, « je prefere le brun », Mathieu, 24/12/2026 ; 'roux' : le premier) */
/* ses visages : un seul maillage, dont les triangles sont ranges par visage (userData.visages) ; une geometrie par visage, avec les memes sommets, et on ne dessine que celle qui se montre : ni couture, ni appel de dessin en plus */
function visagesDe(M, o) { const L = o.userData.visages; if (!L) return null; const G0 = o.geometry, I0 = G0.index.array, G = {}; Object.keys(L).forEach((n) => { const g = new T.BufferGeometry(); Object.keys(G0.attributes).forEach((a) => g.setAttribute(a, G0.attributes[a])); const I = new I0.constructor(L[n].reduce((t, s) => t + s[1], 0)); let t = 0; L[n].forEach((s) => { I.set(I0.subarray(s[0], s[0] + s[1]), t); t += s[1]; });
    g.setIndex(new T.BufferAttribute(I, 1)); g.boundingBox = G0.boundingBox; g.boundingSphere = G0.boundingSphere; G[n] = g; partager(g); });
  M.traverse((q) => { if (q.isSkinnedMesh && q.geometry === G0) q.geometry = G['4']; }); return M.userData.visagesMoon = { G, gueule: o.userData.gueule || {}, port: (o.userData.port || 0) * Math.PI / 180 }; }
const LUNE = { '#2f6fc0': '#8fe0ff', '#fbf6e8': '#bfeaff', '#8b8f96': '#8099bd', '#b4b7ba': '#bfdcf2' }, BLEU = ['#e8f8ff', '#8fd8ff', '#3f8fe0']; /* (en rage : l'indigo et le blanc de ses peintures, les deux gris de la pierre) */
function paletteMoon(map, change) { const im = map.image, c = document.createElement('canvas'); c.width = im.width; c.height = im.height; const x = c.getContext('2d'); x.drawImage(im, 0, 0); const D = x.getImageData(0, 0, c.width, c.height), P = D.data, L = Object.entries(change).map(([a, b]) => [parseInt(a.slice(1), 16), parseInt(b.slice(1), 16)]);
  for (let i = 0; i < P.length; i += 4) for (const [a, b] of L) if (Math.abs(P[i] - (a >> 16)) + Math.abs(P[i + 1] - (a >> 8 & 255)) + Math.abs(P[i + 2] - (a & 255)) < 5) { P[i] = b >> 16; P[i + 1] = b >> 8 & 255; P[i + 2] = b & 255; break; }
  x.putImageData(D, 0, 0); const t = new T.CanvasTexture(c); t.flipY = map.flipY; t.encoding = map.encoding; t.wrapS = map.wrapS; t.wrapT = map.wrapT; t.magFilter = t.minFilter = T.NearestFilter; t.generateMipmaps = false; return t; }
function encreMoon(e) { const m = new T.MeshBasicMaterial({ color: '#1f1a1c', side: T.BackSide }); m.onBeforeCompile = (sh) => { sh.vertexShader = sh.vertexShader.replace('#include <begin_vertex>', '#include <begin_vertex>\ntransformed += normalize(normal) * ' + e.toFixed(5) + ';'); }; m.customProgramCacheKey = () => 'encre-moon-' + e.toFixed(5); return m; }
function habillerSinge(M) {
  let o = null; M.traverse((q) => { if (q.isSkinnedMesh && q.name !== 'contour') o = q; }); if (!o) return; visagesDe(M, o); let map = o.material.map; if (PELAGE_ML === 'brun') map = paletteMoon(map, BRUN); map.magFilter = map.minFilter = T.NearestFilter; map.generateMipmaps = false; map.needsUpdate = true;
  o.material = matiereEl(new T.MeshToonMaterial({ color: '#ffffff', map, gradientMap: grad, skinning: true, side: T.DoubleSide })); const c = o.parent.children.find((q) => q.name === 'contour'); if (c) c.material = contourDr3(0.013);
  const C = M.userData.cartesMoon = { base: map, rage: paletteMoon(map, LUNE) }, masse = (t) => matiereEl(new T.MeshToonMaterial({ color: '#ffffff', map: t, gradientMap: grad, side: T.DoubleSide })), encre = encreMoon(0.013); C.masse = masse(C.base); C.masseRage = masse(C.rage);
  const mart = M.getObjectByName('marteau'), dos = M.getObjectByName('marteau-dos'), coeur = new T.Vector3();
  [mart, dos].forEach((g) => { if (!g) return; const L = g.children.filter((m) => m.isMesh); L.forEach((m) => { m.children.slice().forEach((k) => m.remove(k)); m.material = C.masse; m.castShadow = true; m.receiveShadow = false; const t = new T.Mesh(m.geometry, encre); t.name = 'trait-lune'; t.raycast = m.raycast = () => {}; m.add(t); }); });
  const pierre = mart && mart.children.find((m) => /^caisse/.test(m.name)); if (pierre) { pierre.geometry.computeBoundingBox(); pierre.geometry.boundingBox.getCenter(coeur); mart.position.add(coeur.clone().applyQuaternion(mart.quaternion)); mart.children.forEach((m) => m.position.sub(coeur)); } /* (son pivot : le coeur de la pierre ; lance, il tournoie autour et tombe au centre du cercle) */
  try { partager(C.masse, C.masseRage, encre, C.base, C.rage); } catch (e) { /* rien */ }
}
{ const ch = chargerSquelette; chargerSquelette = async function (nom, url, h) { await ch(nom, url, h); const M = MODELES[nom]; if (nom !== CLE_ML || !M || M.userData.cartesMoon) return; const U = M.userData; U.mesures = { impacts: U.impacts, vols: U.vols, bras: U.bras, portee: U.portee }; habillerSinge(M);
    ALLURES_ML.forEach(([n, k, v]) => { const c = U.clips.find((q) => q.name === n); if (!c) return; new Set(c.tracks.map((t) => t.times)).forEach((L) => { for (let i = 0; i < L.length; i++) L[i] *= k; }); c.duration *= k; U.vit[n] = v; });
    Object.assign(U, { impacts: IMPACTS_ML, vols: VOLS_ML, bras: BRAS_ML, portee: PORTEE_ML }); }; }
/* le marteau lance (capMarteauMoon en fait une copie et la fait tournoyer) : il fait ses tours, mais arrive toujours la pierre en bas et le manche en l'air, penche vers lui */
function lancerDroit() { const m = scene.children[scene.children.length - 1]; if (!m || m.name !== 'marteau' || m.userData.droit) return; m.userData = { droit: true }; const de = m.quaternion.clone(), q = new T.Quaternion(), tour = 0.55 * 16; let vers = null, s = 0;
  m.rotateOnWorldAxis = function (axe, a) { if (!vers) { const h = new T.Vector3().crossVectors(axe, new T.Vector3(0, 1, 0)); h.multiplyScalar(0.45); h.y = -0.89; vers = new T.Quaternion().setFromUnitVectors(new T.Vector3(0, 1, 0), h.normalize()).premultiply(q.setFromAxisAngle(axe, -tour)); }
    s = Math.min(tour, s + a); const k = s / tour; m.quaternion.copy(de).slerp(vers, k * k * (3 - 2 * k)).premultiply(q.setFromAxisAngle(axe, s)); return m; }; }
{ const cl = clonerSquelette; clonerSquelette = function (nom) { const g = cl(nom); if (nom !== CLE_ML) return g; g.traverse((o) => { if (o.isSkinnedMesh && o.name !== 'contour') matiereEl(o.material); }); const an = g.userData.anim, mart = g.getObjectByName('marteau'), dos = g.getObjectByName('marteau-dos'); if (!an || !mart || !dos) return g;
    const E = g.userData.masse = { dos: false, la: true, os: {} }; ['harnais', 'mainG_libre', 'mainG_sol', 'mainD_libre', 'mainD_sol', 'mainD_prise'].forEach((n) => { E.os[n] = g.getObjectByName(n); });
    [[mart, () => E.la && !E.dos], [dos, () => E.dos && E.la]].forEach(([o, v]) => Object.defineProperty(o, 'visible', { get: v, set: (x) => { if (o !== mart) return; if (E.la && !x) lancerDroit(); E.la = !!x; }, configurable: true })); /* (E.la : faux pendant que son marteau vole ou reste plante, capMarteauMoon) */
    const VI = MODELES[nom] && MODELES[nom].userData.visagesMoon; if (VI) { const G = new Set(Object.values(VI.G)); E.vis = { VI, L: [], port: g.getObjectByName('port-tete'), v: '4', t: 9, garde: {}, triT: 0, coupT: 0, rageT: 0 }; g.traverse((o) => { if (o.isSkinnedMesh && G.has(o.geometry)) { E.vis.L.push(o); o.geometry = VI.G['4']; } }); }
    an.F0 = Object.assign({}, an.F); posture(an, false); montrerMasse(g, an, 0); return g; }; }

/* ---------------- DEBOUT OU A QUATRE PATTES ---------------- */
const T_PASSE = 0.32, T_PRISE = 0.345, T_REPOSE = 0.375; /* (degaine_1 : a 0,345 s le marteau quitte son dos pour sa main ; range_1 : le meme a l'envers) */
function posture(an, quatre) { const F = an.F; if (quatre) { F.repos = []; F.course = ['quatre_1']; delete F.marche; } else { F.repos = an.F0.repos; F.marche = an.F0.marche; F.course = an.F0.course; } an.quatre = quatre; }
function choisirPosture(mo, an, v, dt) { mo.postT = (mo.postT || 0) + dt; if (!QUATRE_ML) return;
  if (mo.etat !== 'actif' || mo.faible || mo.bloqueT > 0 || (mo.geste && !mo.geste.passe) || !mo.rugiArrivee || mo.postT < 0.45) return; const pp = paysanMesh.position, d = Math.hypot(pp.x - mo.x, pp.z - mo.z), P = mo.d.portee * (mo.allonge || 1);
  const veut = v > 0.05 && d > P + (mo.quatre ? 1.6 : 2.7); if (veut === !!mo.quatre) return; mo.quatre = veut; mo.postT = 0; posture(an, veut);
  const a = jouerAnim(an, veut ? 'range_1' : 'degaine_1', 0.07); if (a) { a.timeScale = a.getClip().duration / T_PASSE; mo.geste = { t: 0, d: T_PASSE, passe: true }; } }
/* ou est son marteau, et quelles mains montrer */
function montrerMasse(g, an, dt) { const E = g.userData.masse, a = an.A[an.cour]; if (!E || !a) return; if (an.vuM !== an.cour) { an.vuM = an.cour; an.tM = 0; } else an.tM += dt;
  const n = an.cour, t = a.time, q = n === 'quatre_1', d = n === 'degaine_1', r = n === 'range_1', dos = q || (d && t <= T_PRISE) || (r && t >= T_REPOSE); if (!(E.dos && !dos && !d && !r && an.tM < 0.09)) E.dos = dos; /* (un coup parti de ses quatre pattes : le marteau passe dans sa main pendant le fondu) */
  const solD = q || (d && t < 0.1) || (r && t > 0.62), solG = q || (d && t < 0.16) || (r && t > 0.56), prise = !E.dos && E.la && !solD, voir = (nom, oui) => { const o = E.os[nom]; if (o) o.scale.setScalar(oui ? 1 : 1e-4); };
  voir('harnais', E.dos); voir('mainG_sol', solG); voir('mainG_libre', !solG); voir('mainD_sol', solD); voir('mainD_prise', prise); voir('mainD_libre', !solD && !prise); }
/* ---------------- QUEL VISAGE ---------------- */
const dansGueule = (E, an) => { const a = an.A[an.cour], L = a && !/^tourbillon/.test(an.cour) && E.VI.gueule[an.cour]; return !!L && L.some((f) => a.time >= f[0] && a.time <= f[1]); }; /* (les instants viennent du modele : blender/moon-v3/reglages.py, GUEULE) */
const CAS_VISAGE = {
  mort: (mo) => mo.etat === 'mort' || !!mo.chute, aGenoux: (mo) => !!mo.faible, rage: (mo) => !!mo.enrage, calme: () => true,
  crie: (mo, an, E) => E.rageT > 0 || !mo.m.userData.masse.la || dansGueule(E, an),
  triomphe: (mo, an, E) => E.triT > 0, grosCoup: (mo, an, E) => E.coupT > 0,
  menace: (mo, an, E) => { const n = an.cour, a = an.A[n], L = E.VI.gueule[n]; if (/^(quatre|course|range|tourbillon|touche)_/.test(n)) return true; if (/^(coup|bond|saut)_/.test(n) && a && (!L || a.time < L[L.length - 1][1])) return true; if (/^rugir_/.test(n) && a && L && a.time > L[0][0] && a.time < L[L.length - 1][1]) return true; /* (entre deux cris, les dents serrees) */
    const c = combat; return !!c && !c.fin && c.deroute == null && c.pvMax > 0 && c.pv > 0 && c.pv < c.pvMax * JOUEUR_BAS; } };
function visageMoon(mo, an, dt) { const E = mo.m.userData.masse && mo.m.userData.masse.vis; if (!E) return; const c = combat, aTerre = !!c && (c.deroute != null || c.resuT > 0 || c.pv <= 0);
  if (aTerre && !E.aTerre) E.triT = TRIOMPHE; else E.triT -= dt; E.aTerre = aTerre;
  if (E.pv != null && E.pv - mo.pv >= mo.pvMax * GROS_COUP.part) E.coupT = GROS_COUP.duree; else E.coupT -= dt; E.pv = mo.pv;
  if (mo.enrage && !E.enrage) E.rageT = CRI_RAGE; else E.rageT -= dt; E.enrage = !!mo.enrage;
  let l = null; for (const x of VISAGES_MOON) { let g = E.garde[x.quand] || 0; if (CAS_VISAGE[x.quand](mo, an, E)) g = x.garde + 1e-3; else g -= dt; E.garde[x.quand] = g; if (!l && g > 0) l = x; }
  E.t += dt; if (l && l.visage !== E.v && E.t >= VISAGE_MIN) { E.v = l.visage; E.cas = l.quand; E.t = 0; const G = E.VI.G[E.v]; E.L.forEach((o) => { o.geometry = G; }); } else if (l && l.visage === E.v) E.cas = l.quand;
  if (E.port) { const but = E.v === '2' ? -E.VI.port : 0, x = E.port.rotation.x, pas = E.VI.port * dt / 0.12; E.port.rotation.x = Math.abs(but - x) <= pas ? but : x + Math.sign(but - x) * pas; } } /* (gueule ouverte, il leve un peu la tete : sa machoire ne touche pas son collier) */
/* un coup ou un sort qui part pendant qu'il change de posture : il part tout de suite, comme chez l'ancien */
const libererPasse = (mo) => { if (moonV2(mo) && mo.geste && mo.geste.passe) mo.geste = null; };
{ const at = attaqueSquelette; attaqueSquelette = function (mo, fam, frapper) { libererPasse(mo); return at(mo, fam, frapper); };
  const gs = gesteSort; gesteSort = function (mo, fam, dans) { libererPasse(mo); return gs(mo, fam, dans); };
  const rs = reactionSquelette; reactionSquelette = function (mo) { if (!moonV2(mo) || !mo.quatre) return rs(mo); if (!mo.d.boss || mo.geste || mo.reactT > 0 || mo.etat !== 'actif') return; mo.reactT = 6; mo.bloqueT = Math.max(mo.bloqueT || 0, 0.35); }; } /* (a quatre pattes, il encaisse sans se relever : le meme sursaut de 0,35 s que l'ancien) */

/* ---------------- CHAQUE IMAGE ---------------- */
{ const ar = auraRage; auraRage = function (mo, an, dt) { if (!moonV2(mo)) return ar(mo, an, dt);
    if (!an.rageVu) { an.rageVu = true; const y = mo.m.position.y, C = MODELES[CLE_ML] && MODELES[CLE_ML].userData.cartesMoon; if (C) { an.peau.forEach((m) => { m.map = C.rage; }); mo.m.traverse((o) => { if (o.isMesh && o.material === C.masse) o.material = C.masseRage; }); }
      onde(mo.x, y, mo.z, 6, BLEU[1], 0.6, 0.8); flashLumiere(mo.x, y + 2, mo.z, BLEU[1], 3, 9, 0.35); emettre(FX_LUM, 26, { x: mo.x, y: y + 2, z: mo.z, r: 1.2, dv: 4.5, vie: [0.4, 0.8], taille: [0.12, 0.03], c: BLEU, frein: 1.5 }); }
    if ((an.rageT = (an.rageT || 0) - dt) > 0) return; an.rageT = 0.14; const E = mo.m.userData.masse, g = E && E.la && mo.m.getObjectByName(E.dos ? 'marteau-dos' : 'marteau'); if (!g) return; const p = g.getWorldPosition(new T.Vector3());
    emettre(FX_LUM, 1, { x: p.x, y: p.y, z: p.z, r: 1.0, v: [0, 1.0, 0], dv: 0.4, vie: [0.4, 0.8], taille: [0.16, 0.03], c: BLEU, a: 0.8 }); }; } /* (sobre : la pierre laisse monter quelques eclats de lune) */
{ const mj = majSquelette; majSquelette = function (mo, v, dt) { const an = moonV2(mo) && mo.m && mo.m.userData.anim; if (!an) return mj(mo, v, dt); choisirPosture(mo, an, v, dt); if (an.cour === 'quatre_1' && !(v > 0.05)) an.A.quatre_1.timeScale = 0.3;
    const r = mj(mo, v, dt); if (mo.quatre && !/^(quatre|range|degaine)_1$/.test(an.cour)) { mo.quatre = false; mo.postT = 0; posture(an, false); } montrerMasse(mo.m, an, dt); visageMoon(mo, an, dt);
    if (mo.enrage && mo.d.auraRage && mo.etat === 'actif' && !mo.faible) { const k = (an.eclat || 0) / 0.16, g = 0.5 + 0.5 * Math.sin(performance.now() / 260); an.peau.forEach((m) => m.emissive.setRGB(0.32 * k, 0.06 * k + 0.02 * g, 0.03 * k + 0.07 * g)); } return r; };
  const ms = mortSquelette; mortSquelette = function (mo, dt) { const r = ms(mo, dt), an = moonV2(mo) && mo.m && mo.m.userData.anim; if (an) { montrerMasse(mo.m, an, dt); visageMoon(mo, an, dt); } return r; }; }

/* ---------------- LE CHOIX DE VERSION (Arene dev) ---------------- */
let VERSION_MOON = 'singe'; /* (allume le 24/12/2026 au soir, sur le compte de Mathieu seulement ; 'ancienne' : l'ancien Moon partout) */
async function choisirVersionMoon(v) { VERSION_MOON = v === 'singe' || v === 'elancee' ? 'singe' : 'ancienne'; MONSTRES.moon.modele = VERSION_MOON === 'singe' ? CLE_ML : 'moon'; await chargerSquelettes([MONSTRES.moon.modele]); toast(VERSION_MOON === 'singe' ? 'Moon : le singe, dieu protecteur.' : 'Moon : l\'ancien.', 'or'); }
if (VERSION_MOON === 'singe') MONSTRES.moon.modele = CLE_ML;
{ const li = lancerIleBoss; lancerIleBoss = function () { let manque = false; try { manque = bossDuJour(semaineIleBoss()) === 'moon' && !MODELES[MONSTRES.moon.modele]; } catch (e) { manque = false; } if (!manque) return li(); if (lancerIleBoss.charge) return; lancerIleBoss.charge = true; const N = [MONSTRES.moon.modele]; chargerSquelettes(N).then(() => prechaufferSquelettes(N)).catch(() => {}).finally(() => { lancerIleBoss.charge = false; li(); }); }; }
window.MOON_V2 = { moonV2, choisirVersionMoon, version: () => VERSION_MOON, choix: true, cle: CLE_ML, visages: VISAGES_MOON, visageDe: (mo) => { const E = mo && mo.m && mo.m.userData.masse && mo.m.userData.masse.vis; return E ? { v: E.v, cas: E.cas } : null; }, pelage: (p) => { PELAGE_ML = p === 'brun' ? 'brun' : 'roux'; } }; /* (choix : montre les boutons de version dans l'Arene dev) */
}
