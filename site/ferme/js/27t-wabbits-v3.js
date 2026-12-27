'use strict';
/* LES WABBITS ANIMES (08/12/2026, « fais le squelette des wabbits si il est pas deja fait », Mathieu, apres les Dragoeufs). Les sept Wabbits refaits dans
   Blender (wabbits.glb, 09-modeles.js) etaient des modeles fixes : meme modele, avec un squelette fait main (blender/wabbits-anime.py) : pieds sans genou
   sous le ventre, bras qui tiennent leur cawotte, massue ou baton, grandes oreilles en deux os, pompon ; la Sorciere et le Wa dans leur robe, le Wa avec sa
   couronne-coussin et sa queue rayee. Mouvements : repos, marche (dandinement, oreilles et queue lentes), course, coup, touche, mort ; bond (le Wabbit
   fonceur, le Noir), sort (massue du Gwand, malefice de la Sorciere, bouclier du Wo, pluie de cawottes du Wa), tir (la Sorciere), rugir (l'appel du Wa).
   Rendu B doux et contour comme les Dragoeufs (27s-dragoeufs-v3.js, dont il reprend habillerDr3). Le combat ne change pas.
   EN JEU POUR TOUS depuis le 08/12/2026 au soir (« Oui, pour tous », Mathieu) ; « Ancienne » dans l'Arene dev jusqu'au rechargement. Les autres usages des Wabbits
   (cages du labo, decor) gardent le modele fixe : seul le modele de combat (MONSTRES[type].modele) change. */
let VERSION_WAB3 = 'nouvelle'; /* (08/12/2026 au soir : pour tous ; « Ancienne » reste dans l'Arene dev pour comparer, jusqu'au rechargement) */
const VERSION_FW3 = '20261208a'; /* (la version des fichiers animes, comme VERSION_DR3) */
/* type du monstre -> [fichier, hauteur en jeu (celle des Wabbits fixes, 09-modeles.js)] */
const WAB_V3 = { wabbit: ['wabbit', 1.35], wabbitFonceur: ['wabbit', 1.35], wabbitNoir: ['wabbit-noir', 1.45], wabbitSquelette: ['wabbit-squelette', 1.45], woWabbit: ['wo-wabbit', 1.8],
  wabbitSorciere: ['wabbit-sorciere', 1.75], gwandWabbit: ['gwand-wabbit', 2.3], waWabbit: ['wa-wabbit', 2.7] };
/* (la vitesse naturelle de leur dandinement par unite de hauteur, imprimee par wabbits-anime.py ; le jeu la multiplie par la hauteur en jeu) */
const ALLURE_W3 = { wabbit: [0.2258, 0.4457], 'wabbit-noir': [0.2258, 0.4457], 'wabbit-squelette': [0.2092, 0.4131], 'wo-wabbit': [0.2211, 0.4366], 'wabbit-sorciere': [0.1924, 0.3799], 'gwand-wabbit': [0.2258, 0.4457], 'wa-wabbit': [0.2103, 0.4152] };
/* (27/12/2026, « le chapeau du Wa Wabbit, il faut lui mettre sur la tete », Mathieu : la couronne-coussin tenait sur la pointe du crane ; elle descend jusqu'aux sourcils, blender/chapeau-wa.py. Sur son compte d'abord ; true pour tous) */
const CHAPEAU_WA = P12_ICI;
const NOMS_WB3 = new Set(Object.values(WAB_V3).map(([n]) => n + '-v3'));
for (const [n, h] of new Map(Object.values(WAB_V3).map((x) => [x[0], x]))) {
  SQUELETTES_A_CHARGER.push([n + '-v3', 'assets/modeles/jeu/' + n + (n === 'wa-wabbit' && CHAPEAU_WA ? '-anime-b.glb?f=' : '-anime.glb?f=') + VERSION_FW3, h[1]]); VITESSE_FAMILLE[n + '-v3'] = 1.0;
  ALLURES[n + '-v3'] = { marche: ALLURE_W3[n][0] * h[1], course: ALLURE_W3[n][1] * h[1] }; ALLURE_MAX_PAR[n + '-v3'] = 2.0;
}
const chargerSquelette_wb3 = chargerSquelette; chargerSquelette = async function (nom, url, h) { await chargerSquelette_wb3(nom, url, h); const M = MODELES[nom];
  if (NOMS_WB3.has(nom) && M && !M.userData.habilleDr3) { habillerDr3(M); M.userData.habilleDr3 = true; } };
const clonerSquelette_wb3 = clonerSquelette; clonerSquelette = function (nom) { const g = clonerSquelette_wb3(nom);
  if (NOMS_WB3.has(nom)) g.traverse((o) => { if (o.isSkinnedMesh && o.name !== 'contour') matiereB(o.material, RENDU_DR3); }); return g; };
const majSquelette_wb3 = majSquelette; majSquelette = function (mo, v, dt) { if (mo.d && NOMS_WB3.has(mo.d.modele) && !mo.d.boss) { mo.rugiArrivee = true; mo.rugiRage = true; } majSquelette_wb3(mo, v, dt); };
const attaqueSquelette_wb3 = attaqueSquelette; attaqueSquelette = function (mo, fam, frapper) {
  if (!mo.d || !NOMS_WB3.has(mo.d.modele)) return attaqueSquelette_wb3(mo, fam, frapper);
  const an = mo.m && mo.m.userData.anim; if (an && !mo.geste) { if (!an.F[fam]) fam = an.F.coup ? 'coup' : null;
    if (fam) { const nom = piocher(an, fam), a = jouerAnim(an, nom, 0.06); if (a) { const d0 = a.getClip().duration, t0 = (((mo.m.userData.impacts || {})[nom] || [])[0] || { t: d0 * 0.45 }).t, k = 1.2 * vitAnim(mo);
      a.time = Math.max(0, t0 - 0.12 * k); a.timeScale = k; mo.geste = { t: 0, d: Math.min(0.5, (d0 - a.time) / k), coup: true, ti: 0.12 }; } } }
  frapper(); };
async function preparerWabV3() { await chargerSquelettes([...NOMS_WB3]); prechaufferSquelettes([...NOMS_WB3]); }
function appliquerWabV3() {
  const neuf = VERSION_WAB3 === 'nouvelle';
  Object.entries(WAB_V3).forEach(([t, [n]]) => { const d = MONSTRES[t]; if (!d) return; if (!('modeleV1' in d)) d.modeleV1 = d.modele; d.modele = neuf ? n + '-v3' : d.modeleV1;
    if (t === 'wabbitSorciere') d.tirGauche = neuf; }); /* (la Sorciere tire de la patte gauche, celle qui tient le baton : l'os mainG) */
}
async function choisirVersionWab(v) {
  VERSION_WAB3 = v === 'nouvelle' ? 'nouvelle' : 'ancienne';
  if (VERSION_WAB3 === 'nouvelle') { toast('Chargement de la nouvelle version des Wabbits…'); await preparerWabV3(); } appliquerWabV3();
  toast(VERSION_WAB3 === 'nouvelle' ? 'Wabbits : nouvelle version (animée).' : 'Wabbits : ancienne version.', 'or');
}
appliquerWabV3();
