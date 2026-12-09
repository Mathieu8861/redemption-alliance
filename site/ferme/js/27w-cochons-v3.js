'use strict';
/* LES COCHONS DU REPAIRE ANIMES (09/12/2026 : « ensuite passe au monstre zone cochon », Mathieu par Discord). Six monstres du palier du Dragon Cochon animes
   avec trois squelettes faits main (hommes-cochons, quadrupedes, larve). Le matin, sur les versions refaites : « tu les as rendu effroyablement fade les monstres »
   (Mathieu) : ce sont donc LES MODELES D'ORIGINE (blender/palier8.py) qui sont animes (blender/cochons-anciens-anime.py), le squelette pose sur leurs propres
   articulations, rien de leur aspect ne change. Chacun a la taille de l'ancien, meme rendu toon que l'ancien et contour (habillerAncienSq, 27v). Le combat ne change pas.
   VERSION DEV, PAS EN LIGNE : « Nouvelle » se choisit dans l'Arene dev. Gorgouille et Dragon Cochon : les anciens (leurs sorts sont animes par le code). */
let VERSION_CO3 = 'ancienne'; /* (09/12/2026 : en essai dans l'Arene dev, pas encore pour les joueurs) */
const VERSION_FCO3 = '20261209c'; /* (la version des fichiers animes) */
/* type du monstre -> [fichier, hauteur en jeu (celle des anciens, 09-modeles.js)] */
const CO_V3 = { donDorgan: ['don-dorgan', 2.875], donDussAng: ['don-duss-ang', 2.875], porsalu: ['porsalu', 2.0], sanglier: ['sanglier', 1.7], sanglierFouisseur: ['sanglier-fouisseur', 1.7], cochonFarle: ['cochon-farle', 0.66] }; /* (09/12 : Farle -40 %, les Dons +25 %, comme les anciens) */
/* la hauteur de chaque modele dans son fichier et la vitesse naturelle de sa marche par unite de hauteur (imprimees par cochons-anime.py) */
const H_FICHIER_CO3 = { 'don-dorgan': 2.047, 'don-duss-ang': 2.083, porsalu: 2.174, sanglier: 1.686, 'sanglier-fouisseur': 1.686, 'cochon-farle': 0.79 };
const ALLURE_CO3 = { 'don-dorgan': [0.3232, 0.7293], 'don-duss-ang': [0.3175, 0.7166], porsalu: [0.2868, 0.6472], sanglier: [0.3555, 0.7544], 'sanglier-fouisseur': [0.3555, 0.7544], 'cochon-farle': [0.6332, 1.0131] };
const TIR_GAUCHE_CO3 = new Set(['porsalu']);   /* (l'arbalete est dans la main gauche) */
const NOMS_CO3 = new Set(Object.values(CO_V3).map(([n]) => n + '-v3'));
for (const [n, h] of Object.values(CO_V3)) {
  const A = ALLURE_CO3[n]; SQUELETTES_A_CHARGER.push([n + '-v3', 'assets/modeles/jeu/' + n + '-anime.glb?f=' + VERSION_FCO3, h]); VITESSE_FAMILLE[n + '-v3'] = 1.0;
  ALLURES[n + '-v3'] = { marche: A[0] * h, course: A[1] * h }; ALLURE_MAX_PAR[n + '-v3'] = 2.0;
}
const chargerSquelette_co3 = chargerSquelette; chargerSquelette = async function (nom, url, h) { await chargerSquelette_co3(nom, url, h); const M = MODELES[nom];
  if (NOMS_CO3.has(nom) && M && !M.userData.habilleDr3) { M.scale.setScalar(h / (H_FICHIER_CO3[nom.replace(/-v3$/, '')] || 2.0)); habillerAncienSq(M); M.userData.habilleDr3 = true; } }; /* (la taille d'abord : le contour se regle sur elle) */
const majSquelette_co3 = majSquelette; majSquelette = function (mo, v, dt) { if (mo.d && NOMS_CO3.has(mo.d.modele) && !mo.d.boss) { mo.rugiArrivee = true; mo.rugiRage = true; } majSquelette_co3(mo, v, dt); };
const attaqueSquelette_co3 = attaqueSquelette; attaqueSquelette = function (mo, fam, frapper) {
  if (!mo.d || !NOMS_CO3.has(mo.d.modele)) return attaqueSquelette_co3(mo, fam, frapper);
  const an = mo.m && mo.m.userData.anim; if (an && !mo.geste) { if (!an.F[fam]) fam = an.F.coup ? 'coup' : null;
    if (fam) { const nom = piocher(an, fam), a = jouerAnim(an, nom, 0.06); if (a) { const d0 = a.getClip().duration, t0 = (((mo.m.userData.impacts || {})[nom] || [])[0] || { t: d0 * 0.45 }).t, k = 1.2 * vitAnim(mo);
      a.time = Math.max(0, t0 - 0.12 * k); a.timeScale = k; mo.geste = { t: 0, d: Math.min(0.5, (d0 - a.time) / k), coup: true, ti: 0.12 }; } } }
  frapper(); };
async function preparerCoV3() { await chargerSquelettes([...NOMS_CO3]); prechaufferSquelettes([...NOMS_CO3]); }
function appliquerCoV3() {
  const neuf = VERSION_CO3 === 'nouvelle';
  Object.entries(CO_V3).forEach(([t, [n]]) => { const d = MONSTRES[t]; if (!d) return; if (!('modeleV1' in d)) { d.modeleV1 = d.modele; d.tirGaucheV1 = d.tirGauche; }
    d.modele = neuf ? n + '-v3' : d.modeleV1; d.tirGauche = neuf && TIR_GAUCHE_CO3.has(t) ? true : d.tirGaucheV1; });
}
async function choisirVersionCo(v) {
  VERSION_CO3 = v === 'nouvelle' ? 'nouvelle' : 'ancienne';
  if (VERSION_CO3 === 'nouvelle') { toast('Chargement de la nouvelle version des cochons…'); await preparerCoV3(); } appliquerCoV3();
  toast(VERSION_CO3 === 'nouvelle' ? 'Cochons du Repaire : nouvelle version (animée).' : 'Cochons du Repaire : ancienne version.', 'or');
}
appliquerCoV3();
