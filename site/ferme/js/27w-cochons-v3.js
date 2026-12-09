'use strict';
/* LES COCHONS DU REPAIRE ANIMES (09/12/2026 : « ensuite passe au monstre zone cochon », Mathieu par Discord). Six monstres du palier du Dragon Cochon animes
   avec trois squelettes faits main (hommes-cochons, quadrupedes, larve). Le matin, sur les versions refaites : « tu les as rendu effroyablement fade les monstres »
   (Mathieu) : ce sont donc LES MODELES D'ORIGINE (blender/palier8.py) qui sont animes (blender/cochons-anciens-anime.py), le squelette pose sur leurs propres
   articulations, rien de leur aspect ne change. Chacun a la taille de l'ancien, meme rendu toon que l'ancien et contour (habillerAncienSq, 27v). Le combat ne change pas.
   EN JEU POUR TOUS depuis le 09/12/2026 au soir (« Ancienne » reste dans l'Arene dev). La Gorgouille aussi depuis le 09/12 au soir (« Animer [...] la Gorgouille », Mathieu) : ses
   gestes a elle (poing assene, pique, coup de brassard en arc, rugissement). Le Dragon Cochon aussi : un geste pour chacun de ses trois gros coups (coupLourd :
   coup_1 le groin, coup_2 le pietinement, coup_3 la queue), son envol (volDragon : vol_1 en boucle), son crachat (sort) et son rugissement ; le code garde l'elan,
   le saut, son vrai envol, la toupie et le penche du corps (coupsSq, pencheSq, bondVolSq, 21-combat.js). */
let VERSION_CO3 = 'nouvelle'; /* (09/12/2026, « push les monstres lies au dragon cochon », Mathieu : POUR TOUS ; « Ancienne » reste dans l'Arene dev pour comparer) */
const VERSION_FCO3 = '20261209e'; /* (la version des fichiers animes) */
/* type du monstre -> [fichier, hauteur en jeu (celle des anciens, 09-modeles.js)] */
const CO_V3 = { donDorgan: ['don-dorgan', 2.875], donDussAng: ['don-duss-ang', 2.875], porsalu: ['porsalu', 2.0], sanglier: ['sanglier', 1.7], sanglierFouisseur: ['sanglier-fouisseur', 1.7], cochonFarle: ['cochon-farle', 0.66], gorgouille: ['gorgouille', 2.8], dragonCochon: ['dragon-cochon', 4.0] }; /* (09/12 : Farle -40 %, les Dons +25 %, comme les anciens) */
/* la hauteur de chaque modele dans son fichier et la vitesse naturelle de sa marche par unite de hauteur (imprimees par cochons-anime.py) */
const H_FICHIER_CO3 = { 'don-dorgan': 2.047, 'don-duss-ang': 2.083, porsalu: 2.174, sanglier: 1.686, 'sanglier-fouisseur': 1.686, 'cochon-farle': 0.79, gorgouille: 1.719, 'dragon-cochon': 2.449 };
const ALLURE_CO3 = { 'don-dorgan': [0.3232, 0.7293], 'don-duss-ang': [0.3175, 0.7166], porsalu: [0.2868, 0.6472], sanglier: [0.3555, 0.7544], 'sanglier-fouisseur': [0.3555, 0.7544], 'cochon-farle': [0.6332, 1.0131], gorgouille: [0.1813, 0.4091], 'dragon-cochon': [0.3916, 0.831] };
const GESTES_CO3 = { gorgouille: { brassard: 'brassard' } };   /* (le geste propre a un sort, lu par gesteDe : le revers de la Gorgouille pour son coup de brassard) */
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
/* le Dragon Cochon anime : chacun de ses trois gros coups du code joue son geste, cale sur la duree du coup (GESTES_LOURDS) ; son envol joue vol_1 en boucle */
const CLIP_LOURD_CO3 = { groin: 'coup_1', pietine: 'coup_2', queue: 'coup_3' };
const coupLourd_co3 = coupLourd; coupLourd = function (mo, portee, frapper) {
  const an = mo.m && mo.m.userData.anim, L = mo.d && mo.d.coups;
  if (an && L && NOMS_CO3.has(mo.d.modele)) { const g = L[((mo.coupN || 0) + 1) % L.length], G = GESTES_LOURDS[g], a = G && jouerAnim(an, CLIP_LOURD_CO3[g], 0.08);
    if (a) { a.time = 0; a.timeScale = a.getClip().duration / G.d; mo.geste = { t: 0, d: G.d }; } }
  return coupLourd_co3(mo, portee, frapper); };
const volDragon_co3 = volDragon; volDragon = function (mo, x0, z0, cx, cz, EB, R, ombre) {
  const an = mo.m && mo.m.userData.anim;
  if (an && NOMS_CO3.has(mo.d.modele)) { const a = jouerAnim(an, 'vol_1', 0.12); if (a) { a.setLoop(T.LoopRepeat, Infinity); a.timeScale = 1; mo.geste = { t: 0, d: EB }; } }
  return volDragon_co3(mo, x0, z0, cx, cz, EB, R, ombre); };
/* le Dragon Cochon TITAN de l'ile garde l'ancien modele (09/12/2026) : sa teinte Indigo validee et ses ailes en flammes (teinterDC, flammesAilesDC, 27q) sont
   faites pour les pieces de l'ancien. Le temps du combat de l'ile, son modele et ses reglages repassent a l'ancien, puis reviennent a la fin du combat. */
if (typeof lancerIleBoss === 'function') { const lancerIleBoss_co3 = lancerIleBoss; lancerIleBoss = function () {
  const d = MONSTRES.dragonCochon, titan = d && VERSION_CO3 === 'nouvelle' && 'modeleV1' in d && typeof renfortIle === 'function' && renfortIle('dragonCochon') && bossDuJour(semaineIleBoss()) === 'dragonCochon';
  if (!titan) return lancerIleBoss_co3.apply(this, arguments);
  const garde = { modele: d.modele, coupsSq: d.coupsSq, pencheSq: d.pencheSq, bondVolSq: d.bondVolSq }; d.modele = d.modeleV1; d.coupsSq = d.pencheSq = d.bondVolSq = false;
  const r = lancerIleBoss_co3.apply(this, arguments), c0 = combat;
  const id = setInterval(() => { if (!combat || combat !== c0 || c0.fin) { clearInterval(id); if (VERSION_CO3 === 'nouvelle') Object.assign(d, garde); } }, 500); return r; }; }
async function preparerCoV3() { await chargerSquelettes([...NOMS_CO3]); prechaufferSquelettes([...NOMS_CO3]); }
function appliquerCoV3() {
  const neuf = VERSION_CO3 === 'nouvelle';
  Object.entries(CO_V3).forEach(([t, [n]]) => { const d = MONSTRES[t]; if (!d) return; if (!('modeleV1' in d)) { d.modeleV1 = d.modele; d.tirGaucheV1 = d.tirGauche; }
    d.modele = neuf ? n + '-v3' : d.modeleV1; d.tirGauche = neuf && TIR_GAUCHE_CO3.has(t) ? true : d.tirGaucheV1;
    if (GESTES_CO3[t]) { if (!('gestesV1' in d)) d.gestesV1 = d.gestes; d.gestes = neuf ? Object.assign({}, d.gestesV1 || {}, GESTES_CO3[t]) : d.gestesV1; }
    if (t === 'dragonCochon') { d.coupsSq = neuf; d.pencheSq = neuf; d.bondVolSq = neuf; } });
}
async function choisirVersionCo(v) {
  VERSION_CO3 = v === 'nouvelle' ? 'nouvelle' : 'ancienne';
  if (VERSION_CO3 === 'nouvelle') { toast('Chargement de la nouvelle version des cochons…'); await preparerCoV3(); } appliquerCoV3();
  toast(VERSION_CO3 === 'nouvelle' ? 'Cochons du Repaire : nouvelle version (animée).' : 'Cochons du Repaire : ancienne version.', 'or');
}
appliquerCoV3();
