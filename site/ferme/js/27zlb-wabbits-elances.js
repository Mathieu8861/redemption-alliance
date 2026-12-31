'use strict';
/* LES WABBITS DANS NOTRE STYLE (31/12/2026, « on peut refaire les Wabbits : les deux premiers se ressemblent a mort et celui tout a gauche il est difforme, le gros surtout », Mathieu).
   Sept Wabbits refaits a la main dans Blender (blender/wabbits-v4/, un fichier par Wabbit) : le Wabbit (creme dore, sa hotte de Cawottes volees), le Fonceur (brun, sa Cawotte sanglee sur le crane
   comme une corne) qui a enfin son propre modele, le Noir, le Squelette, la Sorciere, le Wo et le Gwand. Le Wa Wabbit, leur roi, ne change pas.
   Pour tous depuis la grande sortie du 31/12/2026 (« Ok j'aime bien go comme ça », Mathieu). RIEN NE CHANGE AU COMBAT : memes gestes, memes durees, memes instants de frappe ; vies, degats, sorts, delais et vitesses de marche restent ceux d'avant.
   Les hauteurs tiennent compte des oreilles : le corps garde sa taille. Si un fichier manque, l'ancien Wabbit est charge a la place. */
if (P12_LA && window.ELANCES12 && typeof WAB_V3 !== 'undefined' && !window.WABBITS_ANCIENS) { /* (WABBITS_ANCIENS : les anciens, pour comparer au banc) */
const VERSION_WE = '20261231a', matiereWe = window.ELANCES12.matiereEl;
/* type du monstre -> [nom de l'ancien modele, fichier, hauteur en jeu, [marche, course] par unite de hauteur (imprimees par blender/wabbits-v4/gestes.py)] */
const WAB_EL = { wabbit: ['wabbit', 'wabbit', 1.42, [0.1736, 0.3427]], wabbitFonceur: ['wabbit-fonceur', 'wabbit-fonceur', 1.3, [0.2153, 0.425]], wabbitNoir: ['wabbit-noir', 'wabbit-noir', 1.52, [0.1843, 0.364]],
  wabbitSquelette: ['wabbit-squelette', 'wabbit-squelette', 1.5, [0.1789, 0.3533]], wabbitSorciere: ['wabbit-sorciere', 'wabbit-sorciere', 1.75, [0.1768, 0.349]], woWabbit: ['wo-wabbit', 'wo-wabbit', 1.8, [0.2004, 0.3956]],
  gwandWabbit: ['gwand-wabbit', 'gwand-wabbit', 2.25, [0.1844, 0.3641]] };
const PAR_NOM = {}; Object.entries(WAB_EL).forEach(([t, [n, f, h, a]]) => { const nom = n + '-v3', S = SQUELETTES_A_CHARGER.find(([x]) => x === nom); PAR_NOM[nom] = f; WAB_V3[t] = [n, h]; NOMS_WB3.add(nom);
  if (S) S[2] = h; else SQUELETTES_A_CHARGER.push([nom, 'assets/modeles/jeu/wabbit-anime.glb?f=' + VERSION_FW3, h]);
  VITESSE_FAMILLE[nom] = 1.0; ALLURES[nom] = { marche: a[0] * h, course: a[1] * h }; ALLURE_MAX_PAR[nom] = 2.0; });
/* (l'instant ou part le sort : celui des anciens fichiers, au centieme pres, pour que rien ne bouge au combat) */
const INSTANTS = { 'wabbit-sorciere-v3': { sort_1: 0.517, tir_1: 0.317 }, 'wo-wabbit-v3': { sort_1: 0.55 } };
const peauWe = (map) => { if (map) { map.encoding = T.LinearEncoding; map.magFilter = map.minFilter = T.NearestFilter; map.generateMipmaps = false; map.needsUpdate = true; } return map || null; };
const habitWe = (map, peau) => matiereWe(new T.MeshToonMaterial({ color: '#ffffff', map: peauWe(map), gradientMap: grad, skinning: peau, side: T.DoubleSide }));
/* charge sous un nom a part, pour que l'habit des anciens (27t) ne le recouvre pas, puis range sous son vrai nom */
const chWe = chargerSquelette; chargerSquelette = async function (nom, url, h) { const f = PAR_NOM[nom]; if (!f) return chWe(nom, url, h); const q = 'we-' + f; ALLURES[q] = ALLURES[nom];
  await chWe(q, 'assets/modeles/jeu/' + f + '-elance.glb?f=' + VERSION_WE, h); const M = MODELES[q]; delete MODELES[q]; if (!M) return chWe(nom, url, h);
  M.traverse((o) => { if (o.isSkinnedMesh && o.name !== 'contour') o.material = habitWe(o.material.map, true); }); const I = M.userData.impacts || {}; Object.entries(INSTANTS[nom] || {}).forEach(([c, t]) => { if (I[c] && I[c][0]) I[c][0].t = t; }); M.userData.wabEl = true; MODELES[nom] = M; };
const clWe = clonerSquelette; clonerSquelette = function (nom) { const g = clWe(nom), M = MODELES[nom]; if (M && M.userData.wabEl) g.traverse((o) => { if (o.isSkinnedMesh && o.name !== 'contour') matiereWe(o.material); }); return g; }; /* (la copie d'une matiere perd son rendu) */
appliquerWabV3();
/* (le gros, le Wo : son geste de bouclier, les deux bras leves puis abaisses, etait dans l'ancien fichier mais ne partait jamais. Pour l'oeil seulement : le bouclier, lui, tombe au meme moment qu'avant) */
const capPro = capProtege, capWo = function (mo, ctx) { const t = mo.protT || 0, r = capPro(mo, ctx); if (mo.type === 'woWabbit' && t > 1 && mo.protT === 0 && (!mo.geste || mo.geste.coup)) { mo.geste = null; gesteSort(mo, 'sort'); } return r; }; { const i = CAPACITES_AVANT.indexOf(capPro); if (i >= 0) CAPACITES_AVANT[i] = capWo; } /* (la boucle du combat lit cette liste, pas le nom de la fonction) */

/* LE WABBIT DES CHAMPS ET DU LEURRE : le meme, sans squelette (il pique du nez par le code). Charge la premiere fois qu'un Wabbit sort sur la ferme ; les prisonniers du laboratoire gardent l'ancien. */
let champEnCours = null; const chargerChamp = () => champEnCours || (champEnCours = chargerGlb('assets/modeles/jeu/wabbit-elance.glb?f=' + VERSION_WE + '&v=' + VERSION_MODELES).then((s) => { let o = null; s.updateMatrixWorld(true); s.traverse((x) => { if (x.isMesh && !o) o = x; }); if (!o) return;
  const g = o.geometry.clone(); g.deleteAttribute('skinIndex'); g.deleteAttribute('skinWeight'); g.computeBoundingBox(); const b = g.boundingBox, k = WAB_EL.wabbit[2] / (b.max.y - b.min.y); g.translate(0, -b.min.y, 0); g.scale(k, k, k);
  const m = new T.Mesh(g, habitWe(o.material.map, false)), G = new T.Group(); m.castShadow = true; partager(g); G.add(m); G.userData = { hauteur: WAB_EL.wabbit[2] }; MODELES.wabbitChamp = G;
  S_.cases.forEach((p) => { if (p.tofu && p.nuisible === 'wabbit') rendreCase(p.id); }); if (S_.leurreWabbit) majLeurre(); }).catch(() => {}));
window.modeleWabbitChamp = () => { if (MODELES.wabbitChamp) return 'wabbitChamp'; chargerChamp(); return 'wabbit'; };
}
