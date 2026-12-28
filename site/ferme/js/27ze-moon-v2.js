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
const { matiereEl, sillageEl } = window.ELANCES12, VERSION_ML = '20261225c', CLE_ML = 'moon-singe', QUATRE_ML = true;
const moonV2 = (mo) => !!(mo && mo.d && mo.d.modele === CLE_ML);
/* SA TAILLE (28/12/2026, « reduis la taille du Moon et de ses 4 gardiens de 25 % », Mathieu) : 3,45 au lieu de 4,6. Ses instants ne bougent pas ; ses distances (le marteau, le balayage,
   le grand cercle du moulinet, sa portee) suivent par echelleSq, comme pour le colosse de l'ile. Sur l'ile des boss il garde sa taille de colosse. */
const TAILLE_ML = 0.75, aTailleML = (g) => { if (combat && combat.genre === 'ile') return g; const U = g.userData, k = TAILLE_ML; g.scale.multiplyScalar(k); U.hauteur *= k; if (U.portee) U.portee *= k; U.vit = Object.fromEntries(Object.entries(U.vit).map(([n, v]) => [n, v * k])); return g; };
SQUELETTES_A_CHARGER.push([CLE_ML, 'assets/modeles/jeu/moon-singe.glb?f=' + VERSION_ML, 4.6]); FAMILLES_BOUCLE.add('quatre');
/* ou et quand son marteau arrive, son envol, son bras tendu, sa portee : ceux de l'ancien Moon (blender/moon-v3/ancien-moon.json), coup pour coup. Une seule place change :
   le bond a une main (bond_1), ou il se tient 0,75 plus loin de son marteau ; le cercle, lui, tombe toujours sur toi, au meme instant */
const S_ = (t, x, z, chute) => ({ t, sol: true, x, z, d: Math.hypot(x, z), chute }), A_ = (t) => ({ t, sol: false });
const IMPACTS_ML = { coup_1: [S_(0.9667, 1.7977, 2.1134, 4.18)], coup_2: [S_(0.6, -0.04, 3.84, 3)], coup_3: [A_(1.1)], coup_4: [A_(3.0667)], coup_5: [S_(1.0167, -1.9563, 2.032, 2.57), S_(2.7333, -0.4425, 3.2836, 4.43), S_(3.0667, -0.3557, 2.8863, 3.31)], coup_6: [A_(1.0333)], tourbillon_1: [A_(1.1)],
  bond_1: [S_(0.3333, -1.9368, 0.6287, 2.07), S_(1.75, 0.4447, 2.5652, 3.72)], bond_2: [{ t: 0.5, sol: false, d: 1.1334, x: -0.4677, z: 1.0324, chute: 1.73 }, S_(1.8333, -0.2, 5.04, 2.81)] };
const VOLS_ML = { bond_1: [0.6167, 1.5167], bond_2: [0.9667, 1.6167] }, BRAS_ML = { tourbillon_1: { t: 1.1167, d: 2.8143, x: -1.1843, z: 2.553, y: 0.801 } }, PORTEE_ML = 2.9081;
/* ses jambes : le jeu joue une allure 2,25 fois plus vite que sa vitesse (vitAnim), les pieds de l'ancien glissaient ; ses trois allures sont ralenties d'autant au chargement :
   ses pieds et ses mains restent ou ils se posent. [clip, etirement, vitesse naturelle] ; le galop avance de 2,70 par foulee de 0,8 s */
const ALLURES_ML = [['marche_1', 2.25, 2.2858], ['course_1', 2.25, 4.0932], ['quatre_1', 2.6, 2.25 * 3.375 / 2.6]]; ALLURE_MAX_PAR[CLE_ML] = 2.4;

/* ---------------- SES GESTES A LUI ----------------
   (25/12/2026, « faudrait revoir un peu les animations, elles sont pas tres adaptees entre ses actions et les effets », Mathieu). Un geste par sort, dessine pour lui
   (blender/moon-v3/) ; les degats, les zones et les instants ne bougent pas. Un clip absent du modele : l'ancien geste reste joue.
   - lance_1 : il projette son marteau a deux mains, lache a 0,60 s ; ramasse_1 : il atterrit sur le marteau plante et l'arrache du sol (a lui a 1,00 s) ;
   - tourne_1 : elan jusqu'a 0,50 s, un tour par boucle de 0,40 s, puis il freine ; balaye_1 et 2 : face a toi, d'un cote puis de l'autre ; triple_1 : trois ecrasements ;
   - tambour_1 : un coup au sol par onde ; noix_1 : la poitrine, puis les deux poings au sol quand la premiere noix se decroche ; poitrine_1 : son arrivee et sa rage ;
   - appel_1 : il tombe un genou a terre et hurle, ses Gorilles arrivent ; coup_2 : refait, une taille en diagonale qui touche le sol (l'ancien s'arretait en l'air au-dessus de son cratere). */
const NEUFS = { impacts: { lance_1: [A_(0.6)], balaye_1: [Object.assign(A_(0.5), { arc: 4.7 })], balaye_2: [Object.assign(A_(0.5), { arc: 4.7 })], triple_1: [S_(0.5, -0.09, 4.87, 4), S_(0.95, -0.09, 4.87, 4), S_(1.4, -0.09, 4.87, 4)] },
  prise: { x: -0.4, z: 3.65 }, tourne: { x: -0.84, z: 3.9, y: 1.41, de: 0.5, a: 0.9 }, faibleT: { tombe: 1.1, a: 1.1, b: 1.5, souffle: 1.7, releve: 2.2 }, tambour: [1, 0.55], noix: 0.75, repart: { noix_1: 0.9, poitrine_1: 1.34 },
  dos: { noix_1: [0.13, 1.02], poitrine_1: [0.13, 1.5] }, poings: { noix_1: [0.13, 0.88], poitrine_1: [0.13, 1.0] }, deuxMains: { lance_1: [0.12, 0.6], ramasse_1: [1, 1.12], tourne_1: [0.12, 1.28], balaye_1: [0.1, 0.97], balaye_2: [0.1, 0.97], bond_2: [1.02, 2.48], triple_1: [0.12, 1.74], tambour_1: [0.7, 2.73], coup_2: [0.12, 1.2] } }; /* (deuxMains : sa main gauche se ferme sur le manche, de tel a tel instant) */
/* la trainee de la pierre, seulement quand elle file : [debut, fin] dans le geste */
const SILLAGE_ML = { coup_1: [[0.74, 1.0]], coup_2: [[0.44, 0.62]], bond_1: [[1.42, 1.78]], bond_2: [[1.5, 1.86]], balaye_1: [[0.36, 0.66]], balaye_2: [[0.36, 0.66]], triple_1: [[0.34, 0.52], [0.8, 0.97], [1.22, 1.42]], lance_1: [[0.44, 0.6]] };
const TENIR = { coup_1: 0.97, bond_1: 1.75, bond_2: 1.834 }; /* (la pierre reste au sol un instant : elle pese) */
const gesteNeuf = (mo, nom) => { const an = moonV2(mo) && mo.m && mo.m.userData.anim; return an && an.A[nom] ? an : null; };
function sillageMoon(mo) { const an = moonV2(mo) && mo.m && mo.m.userData.anim, F = an && SILLAGE_ML[an.cour]; if (!F || !mo.m.userData.lames) return; const teinte = mo.enrage ? '#2f8fdc' : '#58b4e6'; /* (bleu de lune : une trainee creme ne se voyait pas sur le sable de l'arene) */ F.forEach((f) => sillageEl(mo, an.cour, { teinte, sillage: { [an.cour]: f } })); }
/* ce que son balayage souleve : la poussiere part dans le sens du coup, dans l'eventail */
function souffleBalaye(mo, x, y, z, ry, r, sens) { for (let k = 0; k < 14; k++) { const a = ry + sens * (0.95 - k / 13 * 1.9), d = r * (0.55 + 0.4 * Math.random()); emettre(FX_FUM, 1, { x: x + Math.sin(a) * d, y: y + 0.15, z: z + Math.cos(a) * d, v: [-Math.cos(a) * sens * 4.2, 0.7, Math.sin(a) * sens * 4.2], dv: 0.5, vie: [0.35, 0.6], taille: [0.5, 1.3], c: ['#e6d6b4', '#d2bf98'], a: 0.5, frein: 3 }); } }
{ const cm = coupMarteau; coupMarteau = function (mo) { libererPasse(mo); const r = cm(mo); if (moonV2(mo)) sillageMoon(mo); return r; };
  const bm = bondMarteau; bondMarteau = function (mo, ...q) { libererPasse(mo); const r = bm(mo, ...q); if (moonV2(mo)) sillageMoon(mo); return r; };
  const ba = balayage; balayage = function (mo, x, y, z, ry, r) { const an = moonV2(mo) && mo.m && mo.m.userData.anim; if (!an || !/^balaye_/.test(an.cour)) return ba(mo, x, y, z, ry, r); souffleBalaye(mo, x, y, z, ry, r, an.cour === 'balaye_1' ? -1 : 1); };
  const im = CAPACITES.indexOf(capMarteauMoon), cl = capMarteauMoon; capMarteauMoon = function (mo, ctx) { const g0 = mo.geste; if (g0 && g0.passe && moonV2(mo)) mo.geste = null; const r = cl(mo, ctx); if (!mo.geste && g0) mo.geste = g0; if (moonV2(mo) && mo.geste !== g0) sillageMoon(mo); return r; }; if (im >= 0) CAPACITES[im] = capMarteauMoon; }
/* le tambour : il pilonne, chaque contact tombe sur son onde */
function tambourMoon(mo, K) { const an = gesteNeuf(mo, 'tambour_1'); if (!an) return false; mo.geste = null; const a = jouerAnim(an, 'tambour_1', 0.1), D = K.prepa + (K.n - 1) * K.ecart + 0.42; a.timeScale = NEUFS.tambour[0] / K.prepa; mo.geste = { t: 0, d: D }; const c0 = combat, C = mo.d.couleurSorts || ['#e2413a', '#ffd0c0', '#8a1a12']; let t = 0, n = 0;
  effets.push((dt) => { t += dt; if (combat !== c0 || c0.fin || mo.etat !== 'actif' || mo.faible || an.cour !== 'tambour_1') return true; a.timeScale = t < K.prepa ? NEUFS.tambour[0] / K.prepa : NEUFS.tambour[1] / K.ecart;
    if (n < K.n && t >= K.prepa + n * K.ecart) { n++; const p = an.frappe().p, y = mo.m.position.y; poussiere(p.x, y, p.z, 12, 1.2, '#d8c6a0'); mottes(p.x, y, p.z, 6, 0.8); onde(p.x, y, p.z, 2.4, C[1], 0.3, 0.8); } return n >= K.n && t > D; }); return true; }
/* les noix : la poitrine, puis les poings au sol a l'instant ou la premiere noix se decroche */
function noixMoon(mo, dans) { const an = gesteNeuf(mo, 'noix_1'); if (!an) return false; mo.geste = null; const a = jouerAnim(an, 'noix_1', 0.1), k = NEUFS.noix / Math.max(0.2, dans), D = a.getClip().duration / k, c0 = combat; a.timeScale = k; mo.geste = { t: 0, d: D }; mo.bloqueT = Math.max(mo.bloqueT || 0, D - 0.05); let t = 0;
  effets.push((dt) => { t += dt; if (combat !== c0 || c0.fin || mo.etat !== 'actif' || mo.faible || an.cour !== 'noix_1') return true; if (t < dans) return false; const e = echelleSq(mo), y = mo.m.position.y; [-0.7, 0.7].forEach((x) => { const q = versMonde(mo.x, mo.z, mo.ry, x * e, 1.5 * e); poussiere(q.x, y, q.z, 9, 0.9, '#d8c6a0'); mottes(q.x, y, q.z, 4, 0.6); }); const q = versMonde(mo.x, mo.z, mo.ry, 0, 1.5 * e); onde(q.x, y, q.z, 5, '#ffe9c4', 0.45, 0.8); secousse(0.22, 0.35); return true; }); return true; }
/* a chaque image, avant le lecteur commun : les tours du moulinet, sa fin, et la pierre qui reste au sol */
function gestesSinge(mo, an, dt) { const a = an.A[an.cour]; if (!a) return; const G = mo.geste;
  /* le marteau deja dans son dos et toi loin : il repart tout de suite a quatre pattes (avant : le marteau revenait dans sa main puis au dos en un tiers de seconde) */
  const R = G && NEUFS.repart[an.cour]; if (R && a.time >= R && QUATRE_ML && mo.rugiArrivee && !mo.faible) { const pp = paysanMesh.position; if (Math.hypot(pp.x - mo.x, pp.z - mo.z) > mo.d.portee * (mo.allonge || 1) + 2.7) { mo.geste = null; mo.bloqueT = 0; mo.quatre = true; mo.postT = 0; posture(an, true); jouerAnim(an, 'quatre_1', 0.2); return; } }
  if (an.cour === 'tourne_1' && G) { const Q = NEUFS.tourne; if (a.timeScale === 0) { const viv = mo.d.vivacite || 1; mo.tourneT = (mo.tourneT || 0) + dt * VITESSE_MOULINET * viv; a.time = Q.de + (mo.tourneT % 1) * (Q.a - Q.de); }
    if (mo.tourneT && G.t + dt >= G.d) { mo.tourneT = 0; a.time = Q.a; a.timeScale = 1.5; mo.geste = { t: 0, d: 0.32 }; mo.bloqueT = Math.max(mo.bloqueT || 0, 0.3); const p = an.frappe().p; poussiere(p.x, mo.m.position.y, p.z, 10, 1.1, '#d8c6a0'); } }
  else if (mo.tourneT) mo.tourneT = 0;
  const H = TENIR[an.cour]; if (an.tenir > 0) { an.tenir -= dt; if (an.tenir <= 0 && an.tenirN === an.cour) a.timeScale = an.tenirV; } else if (H && G && !G.tenu && a.time >= H && a.timeScale > 0) { G.tenu = true; G.d += 0.09; an.tenir = 0.1; an.tenirN = an.cour; an.tenirV = a.timeScale; a.timeScale = 0.05; } }
/* au chargement : les instants, les places, la trainee ; a la pose : quel geste pour quel sort */
function equiperModele(U, M) { const a = new Set(U.clips.map((c) => c.name)); Object.keys(NEUFS.impacts).forEach((n) => { if (a.has(n)) U.impacts[n] = NEUFS.impacts[n]; }); U.bondDeux = 'bond_2'; U.tsGeste = { poitrine_1: 1 }; if (a.has('ramasse_1')) U.prise = NEUFS.prise; if (a.has('appel_1')) U.faibleT = NEUFS.faibleT;
  if (a.has('tourne_1')) U.bras = Object.assign({}, U.bras, { tourne_1: { t: NEUFS.tourne.de, d: BRAS_ML.tourbillon_1.d, x: NEUFS.tourne.x, z: NEUFS.tourne.z, y: NEUFS.tourne.y } }); /* (d : le cercle garde la taille de l'ancien) */
  if (M.getObjectByName('marteau')) U.lames = [['marteau', new T.Vector3(0, -0.7, 0), new T.Vector3(0, 0.8, 0)]]; }
function equiperGestes(an) { const F = an.F, la = (n) => !!an.A[n]; if (la('balaye_1') && la('balaye_2')) F.coup = ['coup_1', 'balaye_1', 'coup_2', 'balaye_2', la('triple_1') ? 'triple_1' : 'coup_5', 'balaye_1']; if (la('balaye_1') && la('balaye_2') && la('triple_1')) F.direct = ['balaye_1', 'coup_2', 'balaye_2']; /* (autant de coups au sol que de balayages, et un seul triple, comme avant : les memes degats) */
  if (la('tourne_1')) F.tourbillon = ['tourne_1']; if (la('poitrine_1')) F.rugir = ['poitrine_1']; if (la('appel_1')) F.faible = ['appel_1']; }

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
  [mart, dos].forEach((g) => { if (!g) return; const L = g.children.filter((m) => m.isMesh); L.forEach((m) => { m.children.slice().forEach((k) => m.remove(k)); m.material = C.masse; m.castShadow = true; m.receiveShadow = false; if (sansTraitMonstre(CLE_ML)) return; const t = new T.Mesh(m.geometry, encre); t.name = 'trait-lune'; t.raycast = m.raycast = () => {}; m.add(t); }); });
  const pierre = mart && mart.children.find((m) => /^caisse/.test(m.name)); if (pierre) { pierre.geometry.computeBoundingBox(); pierre.geometry.boundingBox.getCenter(coeur); mart.position.add(coeur.clone().applyQuaternion(mart.quaternion)); mart.children.forEach((m) => m.position.sub(coeur)); } /* (son pivot : le coeur de la pierre ; lance, il tournoie autour et tombe au centre du cercle) */
  try { partager(C.masse, C.masseRage, encre, C.base, C.rage); } catch (e) { /* rien */ }
}
{ const ch = chargerSquelette; chargerSquelette = async function (nom, url, h) { await ch(nom, url, h); const M = MODELES[nom]; if (nom !== CLE_ML || !M || M.userData.cartesMoon) return; const U = M.userData; U.mesures = { impacts: U.impacts, vols: U.vols, bras: U.bras, portee: U.portee }; habillerSinge(M);
    ALLURES_ML.forEach(([n, k, v]) => { const c = U.clips.find((q) => q.name === n); if (!c) return; new Set(c.tracks.map((t) => t.times)).forEach((L) => { for (let i = 0; i < L.length; i++) L[i] *= k; }); c.duration *= k; U.vit[n] = v; });
    Object.assign(U, { impacts: Object.assign({}, IMPACTS_ML), vols: VOLS_ML, bras: BRAS_ML, portee: PORTEE_ML }); equiperModele(U, M); }; }
/* le marteau lance (capMarteauMoon en fait une copie et la fait tournoyer) : il fait ses tours, mais arrive toujours la pierre en bas et le manche en l'air, penche vers lui */
function lancerDroit() { const m = scene.children[scene.children.length - 1]; if (!m || m.name !== 'marteau' || m.userData.droit) return; m.userData = { droit: true }; const de = m.quaternion.clone(), q = new T.Quaternion(), tour = 0.55 * 16; let vers = null, s = 0;
  m.rotateOnWorldAxis = function (axe, a) { if (!vers) { const h = new T.Vector3().crossVectors(axe, new T.Vector3(0, 1, 0)); h.multiplyScalar(0.45); h.y = -0.89; vers = new T.Quaternion().setFromUnitVectors(new T.Vector3(0, 1, 0), h.normalize()).premultiply(q.setFromAxisAngle(axe, -tour)); }
    s = Math.min(tour, s + a); const k = s / tour; m.quaternion.copy(de).slerp(vers, k * k * (3 - 2 * k)).premultiply(q.setFromAxisAngle(axe, s)); return m; }; }
{ const cl = clonerSquelette; clonerSquelette = function (nom) { const g = cl(nom); if (nom !== CLE_ML) return g; aTailleML(g); g.traverse((o) => { if (o.isSkinnedMesh && o.name !== 'contour') matiereEl(o.material); }); const an = g.userData.anim, mart = g.getObjectByName('marteau'), dos = g.getObjectByName('marteau-dos'); if (!an || !mart || !dos) return g;
    const E = g.userData.masse = { dos: false, la: true, os: {} }; ['harnais', 'mainG_libre', 'mainG_sol', 'mainG_prise', 'mainG_poing', 'mainD_libre', 'mainD_sol', 'mainD_prise', 'mainD_poing'].forEach((n) => { E.os[n] = g.getObjectByName(n); });
    [[mart, () => E.la && !E.dos], [dos, () => E.dos && E.la]].forEach(([o, v]) => Object.defineProperty(o, 'visible', { get: v, set: (x) => { if (o !== mart) return; if (E.la && !x) lancerDroit(); E.la = !!x; }, configurable: true })); /* (E.la : faux pendant que son marteau vole ou reste plante, capMarteauMoon) */
    const VI = MODELES[nom] && MODELES[nom].userData.visagesMoon; if (VI) { const G = new Set(Object.values(VI.G)); E.vis = { VI, L: [], port: g.getObjectByName('port-tete'), v: '4', t: 9, garde: {}, triT: 0, coupT: 0, rageT: 0 }; g.traverse((o) => { if (o.isSkinnedMesh && G.has(o.geometry)) { E.vis.L.push(o); o.geometry = VI.G['4']; } }); }
    equiperGestes(an); an.F0 = Object.assign({}, an.F); posture(an, false); montrerMasse(g, an, 0); return g; }; }

/* ---------------- DEBOUT OU A QUATRE PATTES ---------------- */
const T_PASSE = 0.32, T_PRISE = 0.345, T_REPOSE = 0.375; /* (degaine_1 : a 0,345 s le marteau quitte son dos pour sa main ; range_1 : le meme a l'envers) */
function posture(an, quatre) { const F = an.F; if (quatre) { F.repos = []; F.course = ['quatre_1']; delete F.marche; } else { F.repos = an.F0.repos; F.marche = an.F0.marche; F.course = an.F0.course; } an.quatre = quatre; }
function choisirPosture(mo, an, v, dt) { mo.postT = (mo.postT || 0) + dt; if (!QUATRE_ML) return;
  if (mo.etat !== 'actif' || mo.faible || mo.bloqueT > 0 || (mo.geste && !mo.geste.passe) || !mo.rugiArrivee || mo.postT < 0.45) return; const pp = paysanMesh.position, d = Math.hypot(pp.x - mo.x, pp.z - mo.z), P = mo.d.portee * (mo.allonge || 1);
  const veut = v > 0.05 && d > P + (mo.quatre ? 1.6 : 2.7); if (veut === !!mo.quatre) return; mo.quatre = veut; mo.postT = 0; posture(an, veut);
  const a = jouerAnim(an, veut ? 'range_1' : 'degaine_1', 0.07); if (a) { a.timeScale = a.getClip().duration / T_PASSE; mo.geste = { t: 0, d: T_PASSE, passe: true }; } }
/* ou est son marteau, et quelles mains montrer */
function montrerMasse(g, an, dt) { const E = g.userData.masse, a = an.A[an.cour]; if (!E || !a) return; if (an.vuM !== an.cour) { an.vuM = an.cour; an.tM = 0; } else an.tM += dt;
  const n = an.cour, t = a.time, q = n === 'quatre_1', d = n === 'degaine_1', r = n === 'range_1', DS = NEUFS.dos[n], dos = q || (d && t <= T_PRISE) || (r && t >= T_REPOSE) || (!!DS && t >= DS[0] && t <= DS[1]); if (!(E.dos && !dos && !d && !r && !DS && an.tM < 0.09)) E.dos = dos; /* (un coup parti de ses quatre pattes : le marteau passe dans sa main pendant le fondu) */
  const accroupi = (n === 'lance_1' && t > 0.92) || (n === 'ramasse_1' && t < 0.1), PO = NEUFS.poings[n], poing = !!(PO && E.os.mainG_poing && E.os.mainD_poing && t >= PO[0] && t <= PO[1]), solD = q || accroupi || (d && t < 0.1) || (r && t > 0.62), solG = q || accroupi || (d && t < 0.16) || (r && t > 0.56), prise = !E.dos && E.la && !solD && !poing, DM = NEUFS.deuxMains[n], priseG = prise && !!E.os.mainG_prise && !!DM && t >= DM[0] && t <= DM[1], voir = (nom, oui) => { const o = E.os[nom]; if (o) o.scale.setScalar(oui ? 1 : 1e-4); };
  voir('harnais', E.dos); voir('mainG_sol', solG); voir('mainG_libre', !solG && !poing && !priseG); voir('mainG_poing', poing); voir('mainG_prise', priseG); voir('mainD_sol', solD); voir('mainD_prise', prise); voir('mainD_poing', poing); voir('mainD_libre', !solD && !prise && !poing); }
/* ---------------- QUEL VISAGE ---------------- */
const dansGueule = (E, an) => { const a = an.A[an.cour], L = a && !/^tourbillon/.test(an.cour) && E.VI.gueule[an.cour]; return !!L && L.some((f) => a.time >= f[0] && a.time <= f[1]); }; /* (les instants viennent du modele : blender/moon-v3/reglages.py, GUEULE) */
const CAS_VISAGE = {
  mort: (mo) => mo.etat === 'mort' || !!mo.chute, aGenoux: (mo) => !!mo.faible, rage: (mo) => !!mo.enrage, calme: () => true,
  crie: (mo, an, E) => E.rageT > 0 || !mo.m.userData.masse.la || dansGueule(E, an),
  triomphe: (mo, an, E) => E.triT > 0, grosCoup: (mo, an, E) => E.coupT > 0,
  menace: (mo, an, E) => { const n = an.cour, a = an.A[n], L = E.VI.gueule[n]; if (/^(quatre|course|range|tourbillon|tourne|touche)_/.test(n)) return true; if (/^(coup|bond|saut|lance|ramasse|balaye|triple|tambour)_/.test(n) && a && (!L || a.time < L[L.length - 1][1])) return true; if (/^rugir_/.test(n) && a && L && a.time > L[0][0] && a.time < L[L.length - 1][1]) return true; /* (entre deux cris, les dents serrees) */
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
/* son coup direct (une attaque sur deux, sans zone) : un coup court, un balayage ou la diagonale, et le petit pas qu'il faut pour que la pierre passe sur toi (elle tombait 2 cases
   derriere toi) ; de la poussiere ou elle arrive, jamais de cratere : le cratere, c'est pour les coups annonces (25/12/2026) */
function coupDirectMoon(mo, frapper, at) { const an = mo.m.userData.anim, c0 = combat, cd = mo.d.coupDuree; let I = null; mo.d.coupDuree = 0.75; /* (le geste joue en entier : 0,3 s d'elan au lieu de 0,19, on voit le marteau partir et revenir) */
  try { at(mo, 'direct', () => { frapper(); if (combat !== c0 || !mo.m || !I) return; const e = echelleSq(mo), y = mo.m.position.y; if (I.arc) { souffleBalaye(mo, mo.x, y, mo.z, mo.ry, I.arc * e, an.cour === 'balaye_1' ? -1 : 1); return; }
    const p = versMonde(mo.x, mo.z, mo.ry, I.x * e, I.z * e); poussiere(p.x, y, p.z, 14, 1.6, '#d8c6a0'); onde(p.x, y + 0.05, p.z, 2.4, '#fff3d8', 0.3, 0.5); secousse(0.16, 0.25); }); } finally { if (cd === undefined) delete mo.d.coupDuree; else mo.d.coupDuree = cd; }
  sillageMoon(mo); I = ((mo.m.userData.impacts || {})[an.cour] || [])[0]; const g = mo.geste; if (!I || !g || !g.coup) return; const e = echelleSq(mo), pp = paysanMesh.position, d = Math.hypot(pp.x - mo.x, pp.z - mo.z), a = Math.atan2(pp.x - mo.x, pp.z - mo.z); if (d > mo.d.portee + 2 || d < 0.05) return; /* (il cogne un batiment : il ne bouge pas) */
  const k = Math.max(-1.6, Math.min(1.6, d - (I.arc || I.z) * e)), f = pointValide(mo.x, mo.z, mo.x + Math.sin(a) * k, mo.z + Math.cos(a) * k); recaler(mo, f.x, f.z, a, g.ti * 0.7); }
{ const at = attaqueSquelette; attaqueSquelette = function (mo, fam, frapper) { libererPasse(mo); if (fam === 'coup' && moonV2(mo) && !mo.geste && mo.m && mo.m.userData.anim && mo.m.userData.anim.F.direct) { coupDirectMoon(mo, frapper, at); return; } return at(mo, fam, frapper); };
  const gs = gesteSort; gesteSort = function (mo, fam, dans) { libererPasse(mo); return gs(mo, fam, dans); };
  const rs = reactionSquelette; reactionSquelette = function (mo) { if (!moonV2(mo) || !mo.quatre) return rs(mo); if (!mo.d.boss || mo.geste || mo.reactT > 0 || mo.etat !== 'actif') return; mo.reactT = 6; mo.bloqueT = Math.max(mo.bloqueT || 0, 0.35); }; } /* (a quatre pattes, il encaisse sans se relever : le meme sursaut de 0,35 s que l'ancien) */

/* ---------------- CHAQUE IMAGE ---------------- */
{ const ar = auraRage; auraRage = function (mo, an, dt) { if (!moonV2(mo)) return ar(mo, an, dt);
    if (!an.rageVu) { an.rageVu = true; const y = mo.m.position.y, C = MODELES[CLE_ML] && MODELES[CLE_ML].userData.cartesMoon; if (C) { an.peau.forEach((m) => { m.map = C.rage; }); mo.m.traverse((o) => { if (o.isMesh && o.material === C.masse) o.material = C.masseRage; }); }
      onde(mo.x, y, mo.z, 6, BLEU[1], 0.6, 0.8); flashLumiere(mo.x, y + 2, mo.z, BLEU[1], 3, 9, 0.35); emettre(FX_LUM, 26, { x: mo.x, y: y + 2, z: mo.z, r: 1.2, dv: 4.5, vie: [0.4, 0.8], taille: [0.12, 0.03], c: BLEU, frein: 1.5 }); }
    if ((an.rageT = (an.rageT || 0) - dt) > 0) return; an.rageT = 0.14; const E = mo.m.userData.masse, g = E && E.la && mo.m.getObjectByName(E.dos ? 'marteau-dos' : 'marteau'); if (!g) return; const p = g.getWorldPosition(new T.Vector3());
    emettre(FX_LUM, 1, { x: p.x, y: p.y, z: p.z, r: 1.0, v: [0, 1.0, 0], dv: 0.4, vie: [0.4, 0.8], taille: [0.16, 0.03], c: BLEU, a: 0.8 }); }; } /* (sobre : la pierre laisse monter quelques eclats de lune) */
{ const mj = majSquelette; majSquelette = function (mo, v, dt) { const an = moonV2(mo) && mo.m && mo.m.userData.anim; if (!an) return mj(mo, v, dt); choisirPosture(mo, an, v, dt); gestesSinge(mo, an, dt); if (an.cour === 'quatre_1' && !(v > 0.05)) an.A.quatre_1.timeScale = 0.3;
    const r = mj(mo, v, dt); if (mo.quatre && !/^(quatre|range|degaine)_1$/.test(an.cour)) { mo.quatre = false; mo.postT = 0; posture(an, false); } montrerMasse(mo.m, an, dt); visageMoon(mo, an, dt);
    if (mo.enrage && mo.d.auraRage && mo.etat === 'actif' && !mo.faible) { const k = (an.eclat || 0) / 0.16, g = 0.5 + 0.5 * Math.sin(performance.now() / 260); an.peau.forEach((m) => m.emissive.setRGB(0.32 * k, 0.06 * k + 0.02 * g, 0.03 * k + 0.07 * g)); } return r; };
  const ms = mortSquelette; mortSquelette = function (mo, dt) { const r = ms(mo, dt), an = moonV2(mo) && mo.m && mo.m.userData.anim; if (an) { montrerMasse(mo.m, an, dt); visageMoon(mo, an, dt); } return r; }; }

/* ---------------- LE CHOIX DE VERSION (Arene dev) ---------------- */
let VERSION_MOON = 'singe'; /* (allume le 24/12/2026 au soir, sur le compte de Mathieu seulement ; 'ancienne' : l'ancien Moon partout) */
async function choisirVersionMoon(v) { VERSION_MOON = v === 'singe' || v === 'elancee' ? 'singe' : 'ancienne'; MONSTRES.moon.modele = VERSION_MOON === 'singe' ? CLE_ML : 'moon'; await chargerSquelettes([MONSTRES.moon.modele]); toast(VERSION_MOON === 'singe' ? 'Moon : le singe, dieu protecteur.' : 'Moon : l\'ancien.', 'or'); }
if (VERSION_MOON === 'singe') MONSTRES.moon.modele = CLE_ML;
{ const li = lancerIleBoss; lancerIleBoss = function () { let manque = false; try { manque = bossDuJour(semaineIleBoss()) === 'moon' && !MODELES[MONSTRES.moon.modele]; } catch (e) { manque = false; } if (!manque) return li(); if (lancerIleBoss.charge) return; lancerIleBoss.charge = true; const N = [MONSTRES.moon.modele]; chargerSquelettes(N).then(() => prechaufferSquelettes(N)).catch(() => {}).finally(() => { lancerIleBoss.charge = false; li(); }); }; }
window.MOON_V2 = { moonV2, tambour: tambourMoon, noix: noixMoon, neufs: NEUFS, choisirVersionMoon, version: () => VERSION_MOON, choix: true, cle: CLE_ML, visages: VISAGES_MOON, visageDe: (mo) => { const E = mo && mo.m && mo.m.userData.masse && mo.m.userData.masse.vis; return E ? { v: E.v, cas: E.cas } : null; }, pelage: (p) => { PELAGE_ML = p === 'brun' ? 'brun' : 'roux'; } }; /* (choix : montre les boutons de version dans l'Arene dev) */
}
