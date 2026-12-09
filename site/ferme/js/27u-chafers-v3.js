'use strict';
/* LES CHAFERS ANIMES (09/12/2026). Les cinq Chafers refaits dans Blender (blender/chafers-v2.py : un sac d'os sous un gros crane, sans cornes ; le
   Chafer valide « Il est top celui la », les quatre autres « le reste c'est bien », le Cuirasse « plus effrayant » avec ses cornes, Mathieu) avec un
   squelette fait main (blender/chafers-anime.py) : de vraies jambes a genoux, bras qui tiennent le cimeterre, l'espadon, le sceptre-torche ou l'arc,
   tenue peinte (casque, cape, jupe, carquois, armure) qui suit la tete, le dos et le bassin. Mouvements : repos, marche, course, coup (l'arme levee puis
   abattue), touche, mort (les genoux lachent, il tombe en avant) ; tir (l'Archer bande son arc, le Cuirasse jette sa lance d'os de sort du bras droit, la sienne lui sert a frapper, a 2 cases), sort (le
   Cuirasse leve l'espadon et l'abat : reincarnation), rugir (son appel des renforts).
   Rendu B doux et contour comme les Dragoeufs et les Wabbits (habillerDr3, RENDU_DR3 de 27s-dragoeufs-v3.js). Le combat ne change pas.
   EN JEU POUR TOUS depuis le 09/12/2026 au soir (« tu peux aussi ajouter les chafer, boss compris », Mathieu, avec la sortie du Koulosse La Montagne) ;
   « Ancienne » dans l'Arene dev (onglet Versions des monstres) jusqu'au rechargement. Seul le modele de combat (MONSTRES[type].modele) change, et la portee
   du Cuirasse (sa lance, 2 cases). */
let VERSION_CHF3 = 'nouvelle'; /* (09/12/2026 au soir : pour tous ; « Ancienne » reste dans l'Arene dev pour comparer, jusqu'au rechargement) */
const VERSION_FCH3 = '20261209d'; /* (la version des fichiers animes, comme VERSION_FW3) */
/* type du monstre -> [fichier, hauteur en jeu (celle des anciens Chafers, 09-modeles.js)] */
const CHF_V3 = { chafer: ['chafer', 1.5], fantassin: ['chafer-fantassin', 1.75], gardien: ['chafer-gardien', 2.1], archer: ['chafer-archer', 1.75], cuirasse: ['chafer-cuirasse', 3.0] };
/* (la vitesse naturelle de leur marche par unite de hauteur, imprimee par chafers-anime.py ; le jeu la multiplie par la hauteur en jeu) */
const ALLURE_CH3 = { chafer: [0.2865, 0.6632], 'chafer-fantassin': [0.2667, 0.6174], 'chafer-gardien': [0.2418, 0.5598], 'chafer-archer': [0.2767, 0.6405], 'chafer-cuirasse': [0.2628, 0.6084] };
const NOMS_CH3 = new Set(Object.values(CHF_V3).map(([n]) => n + '-v3'));
/* (09/12/2026, « met le a la meme taille que l'autre », Mathieu, sur le Cuirasse) la hauteur de chaque modele dans son fichier (chafers-anime.py, du sol au haut du
   casque ou des cornes) : le jeu n'agrandit pas un squelette tout seul, ils sortaient a leur taille de fichier (le Cuirasse a 2,15 au lieu de 3, le Chafer a 1,97 au
   lieu de 1,5) ; chacun est mis a la taille de l'ancien, et ses pas suivent sa vitesse (ALLURE_CH3 est par unite de hauteur) */
const H_FICHIER_CH3 = { chafer: 1.971, 'chafer-fantassin': 2.117, 'chafer-gardien': 2.335, 'chafer-archer': 2.041, 'chafer-cuirasse': 2.14 };
for (const [n, h] of Object.values(CHF_V3)) {
  SQUELETTES_A_CHARGER.push([n + '-v3', 'assets/modeles/jeu/' + n + '-anime.glb?f=' + VERSION_FCH3, h]); VITESSE_FAMILLE[n + '-v3'] = 1.0;
  ALLURES[n + '-v3'] = { marche: ALLURE_CH3[n][0] * h, course: ALLURE_CH3[n][1] * h }; ALLURE_MAX_PAR[n + '-v3'] = 2.0;
}
const chargerSquelette_ch3 = chargerSquelette; chargerSquelette = async function (nom, url, h) { await chargerSquelette_ch3(nom, url, h); const M = MODELES[nom];
  if (NOMS_CH3.has(nom) && M && !M.userData.habilleDr3) { M.scale.setScalar(h / H_FICHIER_CH3[nom.replace(/-v3$/, '')]); habillerDr3(M); M.userData.habilleDr3 = true; } }; /* (la taille d'abord : le contour se regle sur elle) */
const clonerSquelette_ch3 = clonerSquelette; clonerSquelette = function (nom) { const g = clonerSquelette_ch3(nom);
  if (NOMS_CH3.has(nom)) g.traverse((o) => { if (o.isSkinnedMesh && o.name !== 'contour') matiereB(o.material, RENDU_DR3); }); return g; };
const majSquelette_ch3 = majSquelette; majSquelette = function (mo, v, dt) { if (mo.d && NOMS_CH3.has(mo.d.modele) && !mo.d.boss) { mo.rugiArrivee = true; mo.rugiRage = true; } majSquelette_ch3(mo, v, dt); };
const attaqueSquelette_ch3 = attaqueSquelette; attaqueSquelette = function (mo, fam, frapper) {
  if (!mo.d || !NOMS_CH3.has(mo.d.modele)) return attaqueSquelette_ch3(mo, fam, frapper);
  const an = mo.m && mo.m.userData.anim; if (an && !mo.geste) { if (!an.F[fam]) fam = an.F.coup ? 'coup' : null;
    if (fam) { const nom = piocher(an, fam), a = jouerAnim(an, nom, 0.06); if (a) { const d0 = a.getClip().duration, t0 = (((mo.m.userData.impacts || {})[nom] || [])[0] || { t: d0 * 0.45 }).t, k = 1.2 * vitAnim(mo);
      a.time = Math.max(0, t0 - 0.12 * k); a.timeScale = k; mo.geste = { t: 0, d: Math.min(0.5, (d0 - a.time) / k), coup: true, ti: 0.12 }; } } }
  frapper(); };
async function preparerChfV3() { await chargerSquelettes([...NOMS_CH3]); prechaufferSquelettes([...NOMS_CH3]); }
function appliquerChfV3() {
  const neuf = VERSION_CHF3 === 'nouvelle';
  Object.entries(CHF_V3).forEach(([t, [n]]) => { const d = MONSTRES[t]; if (!d) return; if (!('modeleV1' in d)) d.modeleV1 = d.modele; d.modele = neuf ? n + '-v3' : d.modeleV1;
    if (t === 'cuirasse') { /* (09/12/2026, « la lance dans sa main il s'en sert pour taper avec, il tape avec une range un peu plus grande, de 2 cases grace a sa lance », Mathieu :
       portee 4 unites, 2 cases (une case : 2 unites ; 2 avant, 1 case) : il s'arrete a 2 cases et pique ; ses sorts restent comme ils etaient, la lance de sort part toujours de son epaule) */
      if (!('porteeV1' in d)) { d.porteeV1 = d.portee; d.descV1 = d.desc; } d.portee = neuf ? 4.0 : d.porteeV1;
      d.desc = neuf ? d.descV1.replace('armure (-25 %), ', "armure (-25 %), frappe de sa lance d’os jusqu’à 2 cases, ") : d.descV1; } });
}
async function choisirVersionChf(v) {
  VERSION_CHF3 = v === 'nouvelle' ? 'nouvelle' : 'ancienne';
  if (VERSION_CHF3 === 'nouvelle') { toast('Chargement de la nouvelle version des Chafers…'); await preparerChfV3(); } appliquerChfV3();
  toast(VERSION_CHF3 === 'nouvelle' ? 'Chafers : nouvelle version (animée).' : 'Chafers : ancienne version.', 'or');
}
appliquerChfV3();
