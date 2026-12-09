'use strict';
/* LES KOALAKS ANIMES (09/12/2026). La nuit, les quatorze Koalaks a pied avaient ete refaits dans Blender (blender/koalaks-v2.py) ; le matin, Mathieu : « tu as uniformise
   absolument tous les monstres [...] ce que je veux, c'est que les versions qu'on avait de base, juste elles soient ameliorees ». Ce sont donc LES MODELES D'ORIGINE
   (blender/koalaks.py) qui sont animes (blender/koalaks-anciens-anime.py) : barbe et canne du Maitre, paniers de fleurs, petite tete et grandes oreilles de
   l'Immature, couronne et flamme du Dok, pagnes, bandelettes, tout est garde ; le squelette et les gestes sont ceux de blender/koalaks-anime.py (repos, marche,
   course, coup, touche, mort, tir, sort). Seul defaut corrige : la pelle du Fossoyeur, portee en travers du dos, s'enfoncait sous le sol (l'ancien flottait d'autant) : remontee telle quelle, il frappe de la patte.
   Meme rendu que les anciens (habillerAncienSq). Le Koulosse reste l'ancien (le refait de la nuit, juge « affreux », est retire). Le combat ne change pas.
   EN JEU POUR TOUS depuis la nuit du 09/12 (« Ancienne » reste dans l'Arene dev). Le Drakoalak et le Chevaucheur monte aussi depuis le 09/12 au soir (« Animer le Drakoalak,
   le Chevaucheur monte [...] », Mathieu) : blender/koalaks-montures-anime.py, la Dragodinde (vivante ou squelette) sur deux pattes, cou, machoire, queue, et le Koalak
   assis sur la selle avec ses os a lui (renes ou lance couchee). */
let VERSION_KOA3 = 'nouvelle'; /* (09/12/2026 dans la nuit, « Oui, sors-les », Mathieu : POUR TOUS ; « Ancienne » reste dans l'Arene dev pour comparer) */
const VERSION_FKO3 = '20261209i'; /* (la version des fichiers animes) */
/* type du monstre -> [fichier, hauteur en jeu (celle des anciens Koalaks, 09-modeles.js)] */
const KOA_V3 = { koalakImmature: ['koalak-immature', 1.25], koalakForestier: ['koalak-forestier', 1.7], koalakFossoyeur: ['koalak-fossoyeur', 1.47], /* (meme echelle que l'ancien, 1,6 pour 2,039 avec la pelle enterree : 1,47 pour 1,878 pelle remontee) */ guerrierKoalak: ['guerrier-koalak', 2.0],
  koalakFarouche: ['koalak-farouche', 1.6], mamaKoalak: ['mama-koalak', 1.75], maitreKoalak: ['maitre-koalak', 1.7], dokAlako: ['dok-alako', 1.75], momieKoalak: ['momie-koalak', 1.65],
  koalakGriotte: ['koalak-griotte', 1.6], koalakReinette: ['koalak-reinette', 1.6], koalakIndigo: ['koalak-indigo', 1.6], koalakCoco: ['koalak-coco', 1.6], chevaucheurKoalakPied: ['chevaucheur-koalak-pied', 2.0],
  drakoalak: ['drakoalak', 3.1], chevaucheurKoalak: ['chevaucheur-koalak', 3.1] }; /* (les montes : 3,1 comme les anciens, 09-modeles.js) */ /* (le Koulosse refait de la nuit, jugé « affreux », « un cube sans saveur » par Mathieu le 09/12 : retiré ; 4 propositions en cours, maquettes/koulosse/) */
/* la hauteur de chaque modele dans son fichier et la vitesse naturelle de sa marche par unite de hauteur (imprimees par koalaks-anime.py) */
const H_FICHIER_KO3 = { koulosse: 2.163, 'koalak-immature': 1.392, 'koalak-forestier': 2.03, 'koalak-fossoyeur': 1.878, 'guerrier-koalak': 2.074, 'koalak-farouche': 1.681, 'mama-koalak': 1.815, 'maitre-koalak': 1.761, 'dok-alako': 1.73, 'momie-koalak': 1.681, 'koalak-griotte': 1.601, 'koalak-reinette': 1.601, 'koalak-indigo': 1.601, 'koalak-coco': 1.601, 'chevaucheur-koalak-pied': 2.205, drakoalak: 3.126, 'chevaucheur-koalak': 3.16 };
const ALLURE_KO3 = { koulosse: [0.2774, 0.5348], 'koalak-immature': [0.2733, 0.5816], 'koalak-forestier': [0.2286, 0.4864], 'koalak-fossoyeur': [0.2594, 0.5521], 'guerrier-koalak': [0.2864, 0.6094], 'koalak-farouche': [0.29, 0.617], 'mama-koalak': [0.2864, 0.6094], 'maitre-koalak': [0.29, 0.617], 'dok-alako': [0.2682, 0.5708], 'momie-koalak': [0.29, 0.617], 'koalak-griotte': [0.29, 0.617], 'koalak-reinette': [0.29, 0.617], 'koalak-indigo': [0.29, 0.617], 'koalak-coco': [0.29, 0.617], 'chevaucheur-koalak-pied': [0.221, 0.4703] , drakoalak: [0.3883, 0.966], 'chevaucheur-koalak': [0.4979, 1.2387] };
const TIR_GAUCHE_KO3 = new Set(['koalakGriotte', 'koalakReinette', 'koalakIndigo', 'koalakCoco']);   /* (le lance-pierre est dans la main gauche ; la flamme du Dok d'origine, dans sa main droite) */
const NOMS_KO3 = new Set(Object.values(KOA_V3).map(([n]) => n + '-v3'));
/* LE KOULOSSE : 2 PROPOSITIONS A L'ESSAI (09/12/2026, « anime le 3 et le 4 pour tester », Mathieu ; blender/koulosse-propositions.py et koulosse-propositions-anime.py).
   La Montagne (colosse voute sur ses poings, petite pipe a la bouche) et Le Chaman (totem, calumet tenu comme un baton), a la meme echelle que l'ancien
   (4,2 pour 3,107 de fichier). Version dev : « Le Koulosse » dans l'onglet Versions de l'Arene dev. [fichier, hauteur en jeu, hauteur du fichier, allures]
   (09/12/2026, « ok je garde la montagne, mais on garde quand meme de cote le chaman, je l'aime bien », puis « Oui, prepare-la », Mathieu) : LA MONTAGNE EST LE
   NOUVEAU KOULOSSE. KOUL_MONTAGNE_POUR_TOUS la met sur le Koulosse de tous les joueurs (vagues, revanche, Arene, ile des boss : seul MONSTRES.koulosse.modele
   change, le modele anime se charge au debut du combat comme les Wabbits) ; « Ancien » reste dans l'Arene dev jusqu'au rechargement. Ses textes parlent de sa
   pipe au lieu du calumet (pipeKoul). Le Chaman reste de cote, choisissable dans l'Arene dev. */
const KOUL_MONTAGNE_POUR_TOUS = true; /* (09/12/2026 au soir, « C » : sortie pour tous avec l icone C) */
let VERSION_KOUL = KOUL_MONTAGNE_POUR_TOUS ? 'montagne' : 'ancienne';
/* « sa pipe » ou « son calumet » selon le Koulosse en jeu (textes de la fiche, de la rage et de l'ile) */
function pipeKoul(d, calumet) { return d && d.modele === 'koulosse-montagne-v3' ? 'sa pipe' : (calumet || 'son calumet'); }
const KOUL_V3 = { montagne: ['koulosse-montagne', 4.281, 3.167, [0.2139, 0.4969]] /* (09/12 : sans les sapins le fichier fait 3,167 ; meme echelle 1,352 qu'avant) */, chaman: ['koulosse-chaman', 5.766, 4.265, [0.2921, 0.6094]] };
const NOMS_KOUL = new Set(Object.values(KOUL_V3).map(([n]) => n + '-v3'));
for (const [n, h, hf, A] of Object.values(KOUL_V3)) {
  SQUELETTES_A_CHARGER.push([n + '-v3', 'assets/modeles/jeu/' + n + '-anime.glb?f=' + VERSION_FKO3, h]); VITESSE_FAMILLE[n + '-v3'] = 1.0; H_FICHIER_KO3[n] = hf;
  ALLURES[n + '-v3'] = { marche: A[0] * h, course: A[1] * h }; ALLURE_MAX_PAR[n + '-v3'] = 2.0;
}
const estKo3 = (n) => NOMS_KO3.has(n) || NOMS_KOUL.has(n);
for (const [n, h] of Object.values(KOA_V3)) {
  const A = ALLURE_KO3[n] || [0.2805, 0.5969]; SQUELETTES_A_CHARGER.push([n + '-v3', 'assets/modeles/jeu/' + n + '-anime.glb?f=' + VERSION_FKO3, h]); VITESSE_FAMILLE[n + '-v3'] = 1.0;
  ALLURES[n + '-v3'] = { marche: A[0] * h, course: A[1] * h }; ALLURE_MAX_PAR[n + '-v3'] = 2.0;
}
/* les modeles d'origine animes (Koalaks ici, cochons dans 27w) : le meme toon en aplats que leurs versions fixes (versToon), pas le rendu B doux, en double face
   (des pointes d'origine ont leurs faces a l'envers) ; seul le Koulosse refait garde le rendu B doux de habillerDr3 */
function habillerAncienSq(M) {
  M.updateMatrixWorld(true); const v = new T.Vector3();
  M.traverse((o) => { if (!o.isSkinnedMesh || o.name === 'contour') return; const map = o.material.map;
    o.material = new T.MeshToonMaterial({ color: '#ffffff', map, gradientMap: grad, skinning: true, side: T.DoubleSide }); o.receiveShadow = false;
    const k = o.parent && o.parent.children.find((c) => c.name === 'contour' && c.isSkinnedMesh && c.geometry === o.geometry); if (k) k.material = contourDr3(0.01 / o.getWorldScale(v).x); });
}
const chargerSquelette_ko3 = chargerSquelette; chargerSquelette = async function (nom, url, h) { await chargerSquelette_ko3(nom, url, h); const M = MODELES[nom];
  if (estKo3(nom) && M && !M.userData.habilleDr3) { M.scale.setScalar(h / (H_FICHIER_KO3[nom.replace(/-v3$/, '')] || 1.653)); if (nom === 'koulosse-v3') habillerDr3(M); else habillerAncienSq(M); M.userData.habilleDr3 = true; } }; /* (la taille d'abord : le contour se regle sur elle) */
const clonerSquelette_ko3 = clonerSquelette; clonerSquelette = function (nom) { const g = clonerSquelette_ko3(nom);
  if (nom === 'koulosse-v3') g.traverse((o) => { if (o.isSkinnedMesh && o.name !== 'contour') matiereB(o.material, RENDU_DR3); }); return g; };
const majSquelette_ko3 = majSquelette; majSquelette = function (mo, v, dt) { if (mo.d && estKo3(mo.d.modele) && !mo.d.boss) { mo.rugiArrivee = true; mo.rugiRage = true; } majSquelette_ko3(mo, v, dt); };
const attaqueSquelette_ko3 = attaqueSquelette; attaqueSquelette = function (mo, fam, frapper) {
  if (!mo.d || !estKo3(mo.d.modele)) return attaqueSquelette_ko3(mo, fam, frapper);
  const an = mo.m && mo.m.userData.anim; if (an && !mo.geste) { if (!an.F[fam]) fam = an.F.coup ? 'coup' : null;
    if (fam) { const nom = piocher(an, fam), a = jouerAnim(an, nom, 0.06); if (a) { const d0 = a.getClip().duration, t0 = (((mo.m.userData.impacts || {})[nom] || [])[0] || { t: d0 * 0.45 }).t, k = 1.2 * vitAnim(mo);
      a.time = Math.max(0, t0 - 0.12 * k); a.timeScale = k; mo.geste = { t: 0, d: Math.min(0.5, (d0 - a.time) / k), coup: true, ti: 0.12 }; } } }
  frapper(); };
async function preparerKoaV3() { await chargerSquelettes([...NOMS_KO3]); prechaufferSquelettes([...NOMS_KO3]); }
function appliquerKoaV3() {
  const neuf = VERSION_KOA3 === 'nouvelle';
  Object.entries(KOA_V3).forEach(([t, [n]]) => { const d = MONSTRES[t]; if (!d) return; if (!('modeleV1' in d)) { d.modeleV1 = d.modele; d.tirGaucheV1 = d.tirGauche; }
    d.modele = neuf ? n + '-v3' : d.modeleV1; d.tirGauche = neuf && TIR_GAUCHE_KO3.has(t) ? true : d.tirGaucheV1; });
}
async function choisirVersionKoa(v) {
  VERSION_KOA3 = v === 'nouvelle' ? 'nouvelle' : 'ancienne';
  if (VERSION_KOA3 === 'nouvelle') { toast('Chargement de la nouvelle version des Koalaks…'); await preparerKoaV3(); } appliquerKoaV3();
  toast(VERSION_KOA3 === 'nouvelle' ? 'Koalaks : nouvelle version (animée).' : 'Koalaks : ancienne version.', 'or');
}
appliquerKoaV3();
/* LA FUMEE DE LA PIPE DE LA MONTAGNE (09/12/2026, « que la fumee qui sort de la pipe du Koulosse soit un petit peu plus grande et qu'elle soit animee un peu comme
   les cheminees, mais en permanence », Mathieu) : les trois boules figees du modele sont retirees (blender/koulosse-propositions-anime.py), un petit os « pipe »
   est pose sur le fourneau. Tant qu'il vit, des bouffees en sortent sans arret, comme la cheminee de la grange (fumerCheminee, 09-modeles.js) mais plus grosses :
   elles montent droit en grossissant (meme quand il tourne la tete), derivent et s'effacent ; a sa mort, elles s'eteignent doucement. A son echelle (titan compris). */
const N_BOUFFEES_PIPE = 7, GEO_BOUFFEE_PIPE = new T.IcosahedronGeometry(1, 1);
function fumerPipeKoul(mo) {
  const os = mo.m && mo.m.getObjectByName('pipe'); if (!os) return; const c0 = combat, g = new T.Group(); scene.add(g);
  for (let k = 0; k < N_BOUFFEES_PIPE; k++) { const b = new T.Mesh(GEO_BOUFFEE_PIPE, new T.MeshToonMaterial({ color: '#eef0e8', gradientMap: grad, transparent: true, depthWrite: false })); b.userData.k = k; b.castShadow = false; b.raycast = () => {}; g.add(b); }
  const p = new T.Vector3(); let s = Math.random() * 3, fin = 0;
  effets.push((dt) => { s += dt; if (!combat || combat !== c0 || mo.etat === 'mort' || !mo.m.parent) fin += dt;
    if (fin > 1.2 || !combat || combat !== c0) { g.children.forEach((b) => b.material.dispose()); scene.remove(g); return true; }
    os.getWorldPosition(p); const sc = mo.m.scale.x / 1.352; /* (1 : le Koulosse des vagues ; plus grand en titan) */
    g.children.forEach((b) => { const k = b.userData.k, t = (s * 0.34 + k / N_BOUFFEES_PIPE) % 1, e = 1 - Math.pow(1 - t, 1.6), v = (k * 0.618) % 1;
      b.position.set(p.x + (e * (0.5 + 0.3 * v) + Math.sin(s * 1.3 + k * 2.1) * 0.1 * t) * sc, p.y + e * (1.7 + 0.4 * v) * sc, p.z + (-e * 0.2 + Math.cos(s * 1.1 + k) * 0.08 * t) * sc);
      b.scale.setScalar((0.07 + 0.3 * e) * (0.8 + 0.4 * v) * sc); b.rotation.y = k + t * 1.5;
      b.material.opacity = Math.min(1, t / 0.06) * (1 - Math.max(0, (t - 0.45) / 0.55)) * 0.88 * Math.max(0, 1 - fin / 1.2); });
    return false; });
}
const majSquelette_pipe = majSquelette; majSquelette = function (mo, v, dt) {
  if (mo.d && mo.d.modele === 'koulosse-montagne-v3' && !mo.pipeFumee && mo.m && mo.etat === 'actif') { mo.pipeFumee = true; fumerPipeKoul(mo); } majSquelette_pipe(mo, v, dt); };
async function choisirVersionKoul(v) {
  VERSION_KOUL = KOUL_V3[v] ? v : 'ancienne'; const d = MONSTRES.koulosse; if (!d) return; if (!('modeleV1K' in d)) d.modeleV1K = d.modele;
  if (VERSION_KOUL !== 'ancienne') { const n = KOUL_V3[VERSION_KOUL][0] + '-v3'; toast('Chargement du Koulosse à l’essai…'); await chargerSquelettes([n]); prechaufferSquelettes([n]); d.modele = n; }
  else d.modele = d.modeleV1K;
  toast(VERSION_KOUL === 'montagne' ? 'Koulosse : La Montagne' + (KOUL_MONTAGNE_POUR_TOUS ? '.' : ' (à l’essai).') : VERSION_KOUL === 'chaman' ? 'Koulosse : Le Chaman (à l’essai).' : 'Koulosse : l’ancien.', 'or');
}
/* la sortie pour tous : le modele de combat du Koulosse passe sur La Montagne des le chargement */
if (KOUL_MONTAGNE_POUR_TOUS && MONSTRES.koulosse) { const d = MONSTRES.koulosse; d.modeleV1K = d.modele; d.modele = KOUL_V3.montagne[0] + '-v3'; }
/* sa fiche : « il tire sur sa pipe » avec La Montagne (la description peut deja etre un accesseur, 27r-koulosse-titan.js) */
if (MONSTRES.koulosse) { const dK = MONSTRES.koulosse, D = Object.getOwnPropertyDescriptor(dK, 'desc'), lire = D.get ? () => D.get.call(dK) : () => D.value;
  Object.defineProperty(dK, 'desc', { get: () => { const t = lire(); return pipeKoul(dK) === 'sa pipe' ? t.replace(/son calumet/g, 'sa pipe') : t; }, enumerable: true, configurable: true }); }
