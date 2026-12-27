'use strict';
/* LA SAISON DES PLUIES DANS NOTRE STYLE (27/12/2026, « si le monstre ressemble a ca refait le dans notre pate graphique a nous qu'on a mis en place », puis « grave bien la DA
   je kiff », Mathieu). Onze monstres des vagues 101 a 110 refaits a la main dans Blender (blender/tribu-mare/, un fichier par monstre) : Tetaclaque, Crachopaud, Claquelangue,
   Tritonnerre, Axolutin, Croquevase, Piranhargne, Brocheroce, Silurmage, Machefange et Libeclair. La Mere Crapustule etait deja bonne, elle ne change pas.
   Sur le compte de Mathieu seulement (P12_LA). RIEN NE CHANGE AU COMBAT : chaque nouveau corps est pose sur le meme squelette, avec les memes gestes, sous le meme nom de modele ;
   vies, degats, sorts, delais, allures et tailles restent ceux d'avant. Seuls le corps et ses couleurs sont remplaces (le rendu de nos monstres, 27zb-style-dessin.js).
   Si un fichier manque, l'ancien modele est charge a la place. */
if (P12_LA && window.ELANCES12) {
const VERSION_TR = '20261227h', matiereTr = window.ELANCES12.matiereEl;
const TRIBU_EL = { 'tetard-v2': 'tetard', 'crapaud-v2': 'crapaud', 'fouette-v2': 'fouette', 'triton-v2': 'triton', 'axolotl-v2': 'axolotl', 'croco-vase': 'crocovase', piranha: 'piranha', brochet: 'brochet', silure: 'silure', 'croco-boss': 'crocoboss' };
const peauTr = (map) => { if (map) { map.encoding = T.LinearEncoding; map.magFilter = map.minFilter = T.NearestFilter; map.generateMipmaps = false; map.needsUpdate = true; } return map || null; };
/* LE MACHEFANGE (27/12/2026, Mathieu). « Remets-le » : son coup de queue a 360 degres ne partait jamais, il se bat a 4,6 cases et n'attendait qu'a 3,5 ; il part maintenant
   quand tu es a moins de 4,7 cases, et sa queue tendue atteint le cercle. « Courir a 4 pattes comme un guepard, 2 par 2, comme une bete acharnee qui te fonce dessus » : son
   galop (blender/tribu-mare/galop.py, a relancer apres chaque export du corps), a sa vraie vitesse, en poursuite, a l'assaut de sa ronde et en frenesie. */
const GALOP_TR = 7.143; MONSTRES.crocoBoss.queue360 = Object.assign({}, KIT_CROCO.queue, { R: 5, avance: true }); MONSTRES.crocoBoss.galop = GALOP_TR; ALLURES['tr-crocoboss'] = Object.assign({}, ALLURES['croco-boss'], { course: GALOP_TR });
/* charge sous un nom a part, pour que les anciennes peintures (peindreV2, habillerB) ne le recouvrent pas, puis range sous son vrai nom */
const chTr = chargerSquelette; chargerSquelette = async function (nom, url, h) { const f = TRIBU_EL[nom]; if (!f) return chTr(nom, url, h); const q = 'tr-' + f; if (ALLURES[nom] && !ALLURES[q]) ALLURES[q] = ALLURES[nom];
  await chTr(q, 'assets/modeles/jeu/' + f + '-elance.glb?f=' + VERSION_TR, h); const M = MODELES[q]; delete MODELES[q]; if (!M) return chTr(nom, url, h);
  M.traverse((o) => { if (o.isSkinnedMesh && o.name !== 'contour') o.material = matiereTr(new T.MeshToonMaterial({ color: '#ffffff', map: peauTr(o.material.map), gradientMap: grad, skinning: true, side: T.DoubleSide })); });
  M.userData.tribuEl = true; MODELES[nom] = M; };
const clTr = clonerSquelette; clonerSquelette = function (nom) { const g = clTr(nom), M = MODELES[nom]; if (M && M.userData.tribuEl) g.traverse((o) => { if (o.isSkinnedMesh && o.name !== 'contour') matiereTr(o.material); }); return g; }; /* (la copie d'une matiere perd son rendu) */

/* LIBECLAIR : son corps seulement ; ses quatre ailes battent toujours par le code (27m), rattachees au nouveau thorax */
let corpsLib = null; chargerGlb('assets/modeles/jeu/libeclair-elance.glb?f=' + VERSION_TR + '&v=' + VERSION_MODELES).then((g) => { corpsLib = g; }).catch(() => {});
const fabLib = fabriquerLibeclair; fabriquerLibeclair = function () { if (corpsLib) LIBECLAIR.modele = corpsLib; const g = fabLib(), u = g.userData, L = LIBECLAIR.long; if (!corpsLib || LIBECLAIR.modele !== corpsLib) return g; const trop = [];
  u.corps.children[0].traverse((o) => { if (!o.isMesh) return; if (/^contour/.test(o.name)) { trop.push(o); return; } o.material = matiereTr(new T.MeshToonMaterial({ color: '#ffffff', map: peauTr(o.material.map), gradientMap: grad, side: T.DoubleSide })); o.castShadow = true; });
  trop.forEach((o) => { if (o.parent) o.parent.remove(o); }); u.ailes.forEach((A) => { A.piv.position.y = 0.115 * L; A.piv.position.z = (A.paire ? 0.095 : 0.205) * L; }); return g; };
}
