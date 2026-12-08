'use strict';
/* LES DRAGOEUFS, NOUVELLE VERSION (08/12/2026). Repartis d'une base neuve dans Blender (« il ressemble a rien la, faudrait limite repartir d'une base
   neuve », Mathieu, puis son image de reference : la tete enfoncee dans une grosse coquille qui la couvre jusqu'aux yeux, un petit corps accroupi) :
   blender/dragoeufs-v3.py (coquille creuse au bord casse, corps peint, pattes sous le bassin, pieds a plat), puis anime a la main comme la Craqueboule
   (« oui, squelette d'abord » ; « on fait des pattes sans genoux ») : blender/dragoeufs-anime.py, 18 os, pattes raides qui se dandinent, queue qui
   ondule, ailes qui battent ; l'Ardoise et le Dore ont leurs mouvements en vol. Une seule image (corps, coquille et palette des couleurs unies).
   Rendu B doux des monstres peints (comme les Wabbits refaits) et contour. Le combat ne change pas : memes coups, meme cadence.
   VERSION DEV : « Nouvelle » dans l'Arene dev (onglet Versions des monstres) ; les joueurs gardent l'ancienne tant que Mathieu n'a pas valide.
   Crocabulia (le boss) n'est pas refaite. Suivi : maquettes/dragoeufs/DRAGOEUFS.md. */
let VERSION_DRAG = 'ancienne';
/* type du monstre -> [fichier, hauteur en jeu (celle des anciens, 09-modeles.js), vitesse de ses animations] */
const DRAG_V3 = { dragBlanc: ['drag-blanc', 1.6, 1.0], dragNoir: ['drag-noir', 2.0, 1.0], dragArdoise: ['drag-ardoise', 1.8, 1.0], dragDore: ['drag-dore', 1.9, 1.0] };
const NOMS_DR3 = new Set(Object.values(DRAG_V3).map(([n]) => n + '-v3'));
const H_MODELE_DR3 = 1.86; /* (la hauteur du modele dans son fichier : le haut de la coquille) */
for (const [n, h, v] of Object.values(DRAG_V3)) {
  SQUELETTES_A_CHARGER.push([n + '-v3', 'assets/modeles/jeu/' + n + '-anime.glb', h]); VITESSE_FAMILLE[n + '-v3'] = v;
  /* (pas d'os des hanches Mixamo : la vitesse naturelle de leur dandinement, imprimee par dragoeufs-anime.py a la taille du modele, ramenee a la taille du jeu) */
  ALLURES[n + '-v3'] = { marche: 0.487 * h / H_MODELE_DR3, course: 0.975 * h / H_MODELE_DR3 };
  ALLURE_MAX_PAR[n + '-v3'] = 3.2; /* (des pattes courtes : le Blanc file a 3 de vitesse, ses petites pattes moulinent plutot que de glisser) */
}
const RENDU_DR3 = { ombre: { value: new T.Vector3(0.8, 0.79, 0.82) }, dir: RENDU_B.dir, cle: 'peint-doux-sq', lisse: [-0.12, 0.32] }; /* (le rendu B doux de peintsRenduB, 09-modeles.js) */
const CONTOURS_DR3 = {};
function contourDr3(e) { const cle = e.toFixed(5); if (CONTOURS_DR3[cle]) return CONTOURS_DR3[cle];
  const m = new T.MeshBasicMaterial({ color: '#1f1a1c', side: T.BackSide, skinning: true });
  m.onBeforeCompile = (sh) => { sh.vertexShader = sh.vertexShader.replace('#include <begin_vertex>', '#include <begin_vertex>\ntransformed += normalize(normal) * ' + e.toFixed(5) + ';'); };
  m.customProgramCacheKey = () => 'contour-dr3-' + cle; return (CONTOURS_DR3[cle] = m); }
function habillerDr3(M) {
  M.updateMatrixWorld(true); const v = new T.Vector3();
  M.traverse((o) => { if (!o.isSkinnedMesh || o.name === 'contour') return; const map = o.material.map;
    o.material = matiereB(new T.MeshToonMaterial({ color: '#ffffff', map, gradientMap: grad, skinning: true, side: T.DoubleSide }), RENDU_DR3); o.receiveShadow = false;
    const k = o.parent && o.parent.children.find((c) => c.name === 'contour' && c.isSkinnedMesh && c.geometry === o.geometry); if (k) k.material = contourDr3(0.01 / o.getWorldScale(v).x); });
}
const chargerSquelette_dr3 = chargerSquelette; chargerSquelette = async function (nom, url, h) { await chargerSquelette_dr3(nom, url, h); const M = MODELES[nom];
  if (NOMS_DR3.has(nom) && M && !M.userData.habilleDr3) { habillerDr3(M); M.userData.habilleDr3 = true; } };
const clonerSquelette_dr3 = clonerSquelette; clonerSquelette = function (nom) { const g = clonerSquelette_dr3(nom); /* (la copie d'une matiere perd son onBeforeCompile) */
  if (NOMS_DR3.has(nom)) g.traverse((o) => { if (o.isSkinnedMesh && o.name !== 'contour') matiereB(o.material, RENDU_DR3); }); return g; };
/* le combat comme avant : pas de rugissement d'arrivee ni de rage, coups portes tout de suite, geste joue depuis l'instant du coup */
const majSquelette_dr3 = majSquelette; majSquelette = function (mo, v, dt) { if (mo.d && NOMS_DR3.has(mo.d.modele)) { mo.rugiArrivee = true; mo.rugiRage = true; } majSquelette_dr3(mo, v, dt); };
const attaqueSquelette_dr3 = attaqueSquelette; attaqueSquelette = function (mo, fam, frapper) {
  if (!mo.d || !NOMS_DR3.has(mo.d.modele)) return attaqueSquelette_dr3(mo, fam, frapper);
  const an = mo.m && mo.m.userData.anim; if (an && !mo.geste) { if (!an.F[fam]) fam = an.F.coup ? 'coup' : null;
    if (fam) { const nom = piocher(an, fam), a = jouerAnim(an, nom, 0.06); if (a) { const d0 = a.getClip().duration, t0 = (((mo.m.userData.impacts || {})[nom] || [])[0] || { t: d0 * 0.45 }).t, k = 1.2 * vitAnim(mo);
      a.time = Math.max(0, t0 - 0.12 * k); a.timeScale = k; mo.geste = { t: 0, d: Math.min(0.5, (d0 - a.time) / k), coup: true, ti: 0.12 }; } } }
  frapper(); };
/* le choix de version */
async function preparerDragV3() { await chargerSquelettes([...NOMS_DR3]); prechaufferSquelettes([...NOMS_DR3]); }
function appliquerDragV3() {
  const neuf = VERSION_DRAG === 'nouvelle';
  Object.entries(DRAG_V3).forEach(([t, [n]]) => { const d = MONSTRES[t]; if (!d) return; if (!('modeleV1' in d)) d.modeleV1 = d.modele; d.modele = neuf ? n + '-v3' : d.modeleV1;
    if (t === 'dragArdoise') d.tirBouche = neuf; }); /* (l'Ardoise crache son feu de sa gueule : l'os machoire) */
}
async function choisirVersionDrag(v) {
  VERSION_DRAG = v === 'nouvelle' ? 'nouvelle' : 'ancienne';
  if (VERSION_DRAG === 'nouvelle') { toast('Chargement de la nouvelle version des Dragoeufs…'); await preparerDragV3(); } appliquerDragV3();
  toast(VERSION_DRAG === 'nouvelle' ? 'Dragoeufs : nouvelle version (animée).' : 'Dragoeufs : ancienne version.', 'or');
}
appliquerDragV3();
