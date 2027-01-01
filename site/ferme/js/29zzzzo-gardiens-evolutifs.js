'use strict';
/* LES GARDIENS QUI GRANDISSENT (26/12/2026, « commence à créer de nouveaux gardiens aussi en plus de Newton et de Masdog, certains seront en boutique », « fais des créatures mignonnes
   qui évoluent », « en rapport avec le jeu et l'univers de monstres qu'on a déjà », Mathieu). Cinq lignées, trois stades chacune. Sur son compte seulement (P12_ICI, puis gevIci).
   - un gardien qui grandit s'installe dans la maison de Newton ou de Masdog, un seul garde la ferme à la fois, on garde tous les siens ;
   - NEWTON ET MASDOG AUSSI (26/12/2026, « on a 3 formes actuellement sur les nôtres ? », dessins validés « très bien », Mathieu) : chaton, chat, panthère ; chiot, jeune loup, Meulou (MAISON, plus bas).
     Leur état reste dans S_.gardien (type, rassasie), avec s et xp en plus ; ceux qui en ont déjà un l'ont adulte, avec les mêmes chiffres et les mêmes pouvoirs qu'avant ;
   - l'expérience vient des repas, d'une caresse par jour et des voleurs chassés ; deux seuils, et une vraie scène d'évolution que le joueur lance ;
   - la sauvegarde : S_.gardienEvo, à part, créée seulement quand le premier arrive ; S_.gardien (Newton ou Masdog) reste valable si tout cela est refermé ;
   - rien de lourd n'est chargé avant d'en avoir un (un fichier par stade : blender/gardiens-v2, assets/modeles/jeu/gardiens). Chiffres et choix à valider : GARDIENS.md. */
if (P12_ICI) {
const SORTIE_GARDEVO = false; /* (pour tous, sur le oui de Mathieu : retirer aussi le P12_ICI du dessus) */
const gevIci = () => { try { return !!S_ && !!S_.perso && (SORTIE_GARDEVO || compteTest()); } catch (e) { return false; } };
const VERSION_GEV = '20261226d', VERSION_GEV_CORPS = '20261226e', /* (les corps : le trot, le demi-tour et le bond de Masdog, 26/12/2026 au soir) */ GEV_DOSSIER = 'assets/modeles/jeu/gardiens/';

/* ---------- les données ---------- */
const GEV = {
  seuils: [0, 400, 1600], xpRepas: 40, xpCaresse: 10, xpVoleur: 5, maxVoleurs: 25, heures: 24, reserve: 3, nomMax: 14, ech: 0.5, vsa: [1.55, 1.3, 1.15],
  ecart: [0.5, 0.35, 0], /* (en promenade, combien il s’éloigne du milieu des cases : un adulte passe au milieu, ses bois et ses ailes ne touchent pas les clôtures) */
  stades: ['Petit', 'Jeune', 'Adulte'], force: [0.9, 1, 1.1], /* (la morsure de chaque stade, autour de celle de Newton et de Masdog) */
};
/* deg : la part de tes dégâts par morsure, au stade du milieu ; cadence : le temps par morsure ; pas : la vitesse des pattes à la marche, au galop et au trot (unités du modèle par seconde, blender/gardiens-v2/export.py) ;
   feu : la palette de ses flammes ; mange : [ressource, nombre] ; ou : 'jeu' ou 'boutique' */
const LIGNEES = {
  loup: { lignee: 'La lignée du crâne', famille: 'les Chafers', noms: ['Osselet', 'Croquetombe', 'Loup-Tombal'], deg: 0.455, cadence: 0.65, vitesse: 6.2, pas: [[0.98, 7.875, 2.603], [1.33, 9.744, 3.455], [1.622, 8.75, 4.242]], teinte: '#4ff0cf', feu: ['#f4fffb', '#b8fff0', '#4ff0cf', '#12b3a6', '#0b6f78'],
    mange: [['os_chafer', 5], ['couenne', 1]], ou: 'jeu', pouvoir: 'Le Hurlement', recharge: 8, combien: [2, 2, 3],
    pouvoirTxt: (n) => 'son cri cloue sur place les ' + n + ' voleurs les plus proches', cible: 'celui qui repart avec ton butin',
    texte: 'Un louveteau coiffé d’un crâne trop grand pour lui. Il ne sait pas à qui il est, mais il refuse de le rendre.',
    trouver: 'Un os qui remue, parfois, après une vague gagnée.', indice: (E) => 'Au plus tard à la ' + GEV_CHANCES.loup.sur + 'e vague gagnée : ' + Math.min(GEV_CHANCES.loup.sur, E.trouve.loup || 0) + ' pour l’instant.',
    caresses: ['pousse son crâne dans ta main. Ça cogne un peu.', 'ferme les yeux. La flamme de sa queue ronronne.', 'te lèche les doigts. C’est froid.', 'se roule par terre et perd son crâne. Il le remet très dignement.'],
    evolue: ['Le crâne se fend, les pattes s’allongent : il court plus vite que ses propres os.', 'Les cornes ont percé, la crinière brûle. Plus personne ne le prend pour un chien.'] },
  oeuf: { lignee: 'La lignée de la coquille', famille: 'les Dragoeufs', noms: ['Coquillon', 'Brisecoque', 'Dragombre'], deg: 0.49, cadence: 0.7, vitesse: 5.8, pas: [[1.003, 8.062, 2.665], [1.278, 8.974, 3.409], [1.564, 8.438, 4.332]], teinte: '#ff9d3c', feu: ['#fff8d2', '#ffd64d', '#ff8f1f', '#eb4212', '#99210d'],
    mange: [['eclat_craq', 2], ['fraise', 3]], ou: 'boutique', prix: 450, retire: true, pouvoir: 'Le Souffle', recharge: 8, combien: [2, 3, 3], pouvoirTxt: (n) => 'il crache le feu sur ' + n + ' voleurs au plus, devant lui', cible: 'le voleur le plus près de ta grange',
    texte: 'Un bébé Dragoeuf sorti à moitié. L’autre moitié de la coquille, il la garde, on ne sait jamais.', trouver: 'Avec un succès de gardien.', indice: () => '',
    caresses: ['rentre dans sa coquille, puis ressort pour en redemander.', 'fait une bulle de fumée. C’est bon signe.', 'appuie son museau tout chaud contre toi.'],
    evolue: ['La coquille a craqué. Il en garde un casque, par sentiment.', 'Les ailes se sont ouvertes. La coquille, elle, tient toujours.'] },
  gelee: { elle: [0, 0, 1], lignee: 'La lignée des parfums', famille: 'les Gelées', noms: ['Tremblotin', 'Gelaquin', 'Gelée Impériale'], deg: 0.455, cadence: 0.65, vitesse: 5.6, pas: [[0.986, 6.333, 2.118], [0.971, 6.243, 2.07], [1.045, 6.6, 2.2]], ech: 0.62, teinte: '#8fe05a', feu: null,
    mange: [['fraise', 3], ['houblon', CULT_DIX ? 3 : 4]], ou: 'jeu', pouvoir: 'La Flaque', recharge: 8, combien: [2, 2, 3], pouvoirTxt: (n, il) => il + ' englue les ' + n + ' voleurs les plus proches, ralentis de 60 % pendant 2 s', cible: 'le voleur le plus proche',
    texte: 'Un petit cube de Gelée qui a trouvé une couronne et a pris l’affaire très au sérieux.', trouver: 'Une petite Gelée couronnée, parfois, en croisant ou en fusionnant tes Gelées.', indice: (E) => 'Au plus tard à la ' + GEV_CHANCES.gelee.sur + 'e fois : ' + Math.min(GEV_CHANCES.gelee.sur, E.trouve.gelee || 0) + ' pour l’instant.',
    caresses: ['tremble de partout. C’est un oui.', 'garde l’empreinte de ta main cinq bonnes minutes.', 'fait un petit bruit de bouchon.'],
    evolue: ['Il a doublé de volume, et sa couronne aussi.', 'Couronne d’or et parfums mêlés : on s’incline, ou on colle.'] },
  bois: { lignee: 'La lignée du gland', famille: 'les Abraknydes', noms: ['Glandouille', 'Brindacerf', 'Cerf-Sylvestre'], deg: 0.525, cadence: 0.75, vitesse: 6.4, pas: [[0.889, 7.5, 2.455], [1.411, 10, 3.818], [1.785, 10, 4.636]], teinte: '#9bd35a', feu: null,
    mange: CULT_DIX ? [['avoine', 6], ['ble', 50]] : [['avoine', 8], ['orge', 12]], ou: 'jeu', pouvoir: 'Les Racines', recharge: 8, combien: [1, 2, 2], pouvoirTxt: (n) => (n > 1 ? 'des racines clouent les ' + n + ' voleurs les plus chargés' : 'des racines clouent le voleur le plus chargé'), cible: 'celui qui repart avec ton butin',
    texte: 'Un gland qui a décidé de se promener au lieu de pousser. Il a l’air content de son choix.', trouver: 'Un drôle de gland, parfois, en moissonnant un champ.', indice: (E) => 'Au plus tard au ' + GEV_CHANCES.bois.sur + 'e champ moissonné : ' + Math.min(GEV_CHANCES.bois.sur, E.trouve.bois || 0) + ' pour l’instant.',
    caresses: ['laisse tomber une feuille. Elle est pour toi.', 'se gratte contre toi comme un faon contre un tronc.', 'fait bourgeonner une branche.'],
    evolue: ['Deux brindilles sur la tête, quatre longues pattes : le voilà faon.', 'Ses bois ont fleuri. La forêt lui a prêté sa plus belle ramure.'] },
  taupe: { elle: [0, 0, 1], lignee: 'La lignée de la mine', famille: 'les Sous-sols', noms: ['Taupinet', 'Grattefond', 'Taupe-Modèle'], deg: 0.56, cadence: 0.8, vitesse: 5.6, pas: [[0.98, 7.875, 2.603], [1.222, 8.889, 3.357], [1.53, 8.5, 4.091]], teinte: '#ffd45e', feu: null,
    mange: CULT_DIX ? [['seigle', 2], ['avoine', 6]] : [['seigle', 2], ['orge', 12]], ou: 'boutique', prix: 450, retire: true, pouvoir: 'Le Tunnel', recharge: 8, combien: [1, 1, 2], pouvoirTxt: (n, il) => il + (n > 1 ? ' creuse et ressort sous les ' + n + ' voleurs les plus loin, sonnés' : ' creuse et ressort sous le voleur le plus loin, sonné'), cible: 'le voleur le plus près de ta grange',
    texte: 'Un bébé taupe à la lampe toujours allumée. Officiellement, c’est pour travailler. En vrai, c’est la peur du noir.', trouver: 'Avec un succès de gardien.', indice: () => '',
    caresses: ['allume sa lampe en plein jour. C’est l’émotion.', 'te tend une patte pleine de terre. C’est un cadeau.', 'retrousse le nez et éternue.'],
    evolue: ['Les griffes ont poussé, la lampe aussi. Ta pelouse est prévenue.', 'Casque de chef, griffes d’acier : chaque galerie porte désormais sa signature.'] }
};
/* LES GARDIENS DE BOUTIQUE (01/01/2027, « bah rajoute des nouveaux gardiens de boutique alors du coup », planche validée « mdr ok », Mathieu) : on ne les trouve que chez Pépito. Même force que les autres, rien de plus fort contre des pépites.
   À l'essai (AVANT_ICI) : chez les joueurs, ces lignées n'existent pas. Prix repris de Coquillon et Taupinet, en attente de son oui. */
if (AVANT_ICI) Object.assign(LIGNEES, {
  robot: { lignee: 'La lignée de Pépito', famille: 'l’atelier de Pépito', noms: ['Ferraillon', 'Ferrailleur', 'Ferrabras'], deg: 0.49, cadence: 0.7, vitesse: 5.8, pas: [[1.05, 8, 2.5], [1.1, 8.2, 3], [1.25, 8.4, 3.5]], teinte: '#8ff2ff', feu: null, debout: true, pince: 'mainG',
    mange: [['eclat_craq', 2], ['dent_bwork', 3]], ou: 'boutique', prix: 450, pouvoir: 'L’Aimant', recharge: 8, combien: [2, 2, 3], pouvoirTxt: (n) => 'il attire à ses pieds les ' + n + ' voleurs les plus proches et les colle au sol', cible: 'celui qui repart avec ton butin',
    texte: 'Pépito l’a bâti pour retrouver ses pépites. Il en a trouvé une. Il refuse de la rendre.', trouver: 'Seulement chez Pépito.', indice: () => '', mot: 'Je l’ai construit de mes mains. Depuis, il me réclame un salaire.',
    caresses: ['ferme son hublot et ronronne comme un vieux moteur.', 'rajuste son chapeau. Il l’avait déjà rajusté.', 'te montre sa pépite. Tu peux regarder, pas toucher.'],
    evolue: ['Deux roues, deux bras, une pépite à la place du cœur : il se prend déjà pour un tracteur.', 'Pépito a vu grand. La petite boule du début lui sert maintenant de tête.'] },
  chouette: { elle: [1, 1, 0], lignee: 'La lignée de la nuit', famille: 'la noblesse de la nuit', noms: ['Chouquette', 'Hulotte', 'Grand-Duc'], deg: 0.56, cadence: 0.8, vitesse: 5.7, pas: [[0.95, 7.6, 2.3], [1.05, 8, 2.6], [1.15, 8.4, 2.9]], teinte: '#c9b8ff', feu: null, debout: true, dessus: [0.49, 0.53, 0.75],
    mange: [['poil_wabbit', 1], ['os_chafer', 5]], ou: 'boutique', prix: 450, pouvoir: 'Le Piqué', recharge: 8, combien: [1, 1, 2], pouvoirTxt: (n, il) => il + (n > 1 ? ' s’envole et fond sur les ' + n + ' voleurs les plus chargés, sonnés' : ' s’envole et fond sur le voleur le plus chargé, sonné'), cible: 'celui qui repart avec ton butin',
    texte: 'Elle veille toute la nuit, au cas où. Le jour, elle dort debout et jure que non.', trouver: 'Seulement chez Pépito.', indice: () => '', mot: 'Un noble, un vrai. Il paie en politesses, alors je préfère te le vendre.',
    caresses: ['ferme les yeux et gonfle toutes ses plumes.', 'fait un tour de tête complet. C’est bon signe.', 'te juge longuement. Tu as l’air d’avoir réussi.'],
    evolue: ['Un monocle, une petite cape : elle a décidé d’être quelqu’un.', 'Une cape, de l’hermine, une médaille. Il ne dit toujours pas pour quelle bataille.'] }
});
/* les deux de la maison (S_.gardien) : hors des listes (la boutique, « les cinq gardiens »), mais du même bois. Mêmes repas, mêmes chiffres et mêmes pouvoirs qu'avant à l'âge adulte (14c-gardien.js).
   Adulte, il garde son allure de tous les jours sur la ferme (F.vue, au choix) et ne prend sa dernière forme que devant les voleurs. */
const GEV_M = (l) => { const G = GARDIENS[l]; return { maison: true, nom: G.nom, deg: G.deg, cadence: G.cadence, vitesse: G.vitesse, heures: G.heures, force: [0.9, 0.95, 1], recharge: RECHARGE_POUVOIR, combien: [1, 1, 1], ou: 'maison', feu: null, mange: [[G.proie === 'Tofu' ? 'tofu' : 'bouftou', 1]],
  pouvoir: G.pouvoirNom, pouvoirTxt: () => G.pouvoirTxt, cible: G.cible, texte: G.texte, caresses: G.caresses.map((t) => t.replace(/^(Newton|Masdog) /, '')), trouver: '', indice: () => '' }; };
[['chat', { lignee: 'Newton, le chat', famille: 'ta maison', noms: ['Chaton', 'Chat', 'Panthère'], pas: [[0.98, 7.875, 2.603], [1.223, 9.306, 3.263], [1.651, 7.837, 4.318]], teinte: '#c8ff6e', seTransforme: 'en panthère',
    evolue: ['Il a pris du ventre et de l’assurance. Le canapé est à lui.', 'Les crocs ont poussé. Il réclame toujours ses caresses à la même heure.'] }],
  ['chien', { lignee: 'Masdog, le chien', famille: 'ta maison', noms: ['Chiot', 'Jeune loup', 'Meulou'], pas: [[1.003, 8.062, 2.665], [1.344, 10.256, 3.636], [1.68, 8.388, 4.45]], teinte: '#b9a2ff', seTransforme: 'en Meulou',
    evolue: ['Les pattes ont poussé avant le reste. Il fait semblant que c’était prévu.', 'Les cornes ont tourné, la crinière a suivi. Les voleurs, eux, ont changé de trottoir.'] }]
].forEach(([l, L]) => Object.defineProperty(LIGNEES, l, { value: Object.assign(GEV_M(l), L), enumerable: false }));
const GEV_CHANCES = { loup: { p: 0.02, sur: 40 }, gelee: { p: 0.08, sur: 12 }, bois: { p: 0.005, sur: 120 } }; /* (la chance à chaque fois, et le nombre de fois où il vient à coup sûr) */
const GEV_PRETS = { loup: [1, 2, 3], oeuf: [1, 2, 3], gelee: [1, 2, 3], bois: [1, 2, 3], taupe: [1, 2, 3], chat: [1, 2, 3], chien: [1, 2, 3] }; /* les stades dont le fichier du jeu existe (les lignées arrivent une par une ; les autres se voient dans la collection, pas encore à prendre) */
if (AVANT_ICI) { const VB = { robot: '20270101b', chouette: '20270101a' }; Object.keys(VB).forEach((l) => { GEV_PRETS[l] = [1, 2, 3]; [1, 2, 3].forEach((s) => { VERSIONS_FICHIERS[l + s + '.glb'] = VB[l]; }); }); } /* (après une retouche d'un corps : changer sa ligne) */
['loup1', 'loup2', 'loup3', 'oeuf1', 'oeuf2', 'oeuf3', 'gelee1', 'gelee2', 'gelee3', 'bois1', 'bois2', 'bois3', 'taupe1', 'taupe2', 'taupe3', 'chat1', 'chat2', 'chat3', 'chien1', 'chien2', 'chien3'].forEach((n) => { VERSIONS_FICHIERS[n + '.glb'] = VERSION_GEV_CORPS; });

/* ---------- l'état ---------- */
const gevEtat = () => { const E = S_.gardienEvo || (S_.gardienEvo = { actif: null, L: {}, trouve: {} }); if (!E.L) E.L = {}; if (!E.trouve) E.trouve = {}; return E; };
const gevLu = () => (S_ && S_.gardienEvo) || { actif: null, L: {}, trouve: {} }; /* (lire sans rien créer) */
const gevMaison = () => (S_ && S_.gardien && LIGNEES[S_.gardien.type] && gevIci() ? S_.gardien.type : null); /* (Newton ou Masdog, celui de la maison) */
const gevActif = () => { if (!S_ || !S_.gardien || !gevIci()) return null; const l = gevLu().actif; return l && LIGNEES[l] && gevLu().L[l] && gevPret(l, gevLu().L[l].s) ? l : gevMaison(); };
const gevPret = (l, s) => !!(GEV_PRETS[l] && GEV_PRETS[l].includes(s));
const gevFiche = (l) => { if (!LIGNEES[l] || !LIGNEES[l].maison) return gevLu().L[l] || null; const F = S_ && S_.gardien; if (!F || F.type !== l) return null; if (F.s === undefined) { F.s = 3; F.xp = GEV.seuils[2]; } return F; }; /* (adopté avant tout cela : il est déjà adulte) */
const gevDouble = (l) => { const F = LIGNEES[l].maison && gevFiche(l); return !!F && F.s >= 3; }; /* (adulte, il a deux allures : celle de tous les jours et celle de la VSA) */
const gevVue = (l) => { const F = gevFiche(l); return gevDouble(l) ? Math.max(1, Math.min(3, F.vue || 2)) : gevStade(l); }; /* (ce qu'on voit de lui au calme) */
const gevForme = (l) => (gevDouble(l) && gev && gev.l === l && gev.eveil ? 3 : gevVue(l)); /* (ce qu'on voit de lui maintenant) */
const gevGarder = (l) => (l ? (gevDouble(l) ? [l + gevVue(l), l + 3] : [l + gevStade(l)]) : []); /* (les fichiers à garder en mémoire) */
const gevStade = (l) => { const F = gevFiche(l); return F ? Math.max(1, Math.min(3, F.s || 1)) : 1; };
const gevNom = (l) => { if (LIGNEES[l].maison) return LIGNEES[l].nom; const F = gevFiche(l); return (F && F.nom) || LIGNEES[l].noms[gevStade(l) - 1]; }; /* (sans nom à lui, il porte celui de son stade) */
const gevIco = (l, s) => 'assets/icones/gardien-' + l + s + '.webp?v=' + VERSION_GEV;
const gevE = (l, m, f, s) => ((LIGNEES[l].elle || [])[(s || gevStade(l)) - 1] ? f : m); /* (il ou elle, selon le nom affiché : Tremblotin et Gelaquin, puis la Gelée Impériale ; Taupinet et Grattefond, puis la Taupe-Modèle) */
const gevHeures = (l) => LIGNEES[l].heures || GEV.heures, gevRepasMs = (l) => gevHeures(l) * 60 * MIN, gevRepas = (F, l) => Math.max(0, Math.ceil((F.rassasie - Date.now()) / gevRepasMs(l) - 1e-6)), gevFaim = (F) => Date.now() >= F.rassasie;
const gevPeutGrandir = (l) => { const F = gevFiche(l); return !!F && F.s < 3 && F.xp >= GEV.seuils[F.s] && gevPret(l, F.s + 1); };
const gevForce = (l) => LIGNEES[l].force || GEV.force;
const gevDeg = (l) => Math.max(1, Math.round(statsPerso().deg * LIGNEES[l].deg * gevForce(l)[gevStade(l) - 1] * (1 + (typeof bonusArmureGardien === 'function' ? bonusArmureGardien() : 0))));
const gevPct = (l, s) => Math.round(LIGNEES[l].deg * gevForce(l)[s - 1] * 100);
const gevVitesse = (l) => LIGNEES[l].vitesse * (1 + (typeof statArmureGardien === 'function' ? statArmureGardien('vitesse') : 0));
const gevRecharge = (l) => LIGNEES[l].recharge - (typeof statArmureGardien === 'function' ? statArmureGardien('recharge') : 0);
const gevEch = (l) => LIGNEES[l].ech || GEV.ech;
const nbs = (t) => String(t).replace(/ (?=[:;!?»])/g, '\u00a0').replace(/« /g, '«\u00a0').replace(/ (?=\S+$)/, '\u00a0'); /* (les deux derniers mots restent ensemble : jamais un mot seul sur sa ligne) */

/* ---------- le corps : le fichier d'un stade, ses gestes, ses flammes ---------- */
const GEV_GLB = {};
/* (Blender écrit sa première image à 1/30 s : la piste repart de zéro, sinon chaque boucle tient une image de trop et les pieds patinent) */
function gevCaler(a) { let t0 = 9; a.tracks.forEach((p) => { t0 = Math.min(t0, p.times[0]); }); if (t0 > 0 && t0 < 9) { const vus = new Map(); a.tracks.forEach((p) => { if (!vus.has(p.times)) vus.set(p.times, p.times.map((x) => x - t0)); p.times = vus.get(p.times); }); a.duration -= t0; } return a; }
function gevCharger(l, s) {
  const cle = l + s; if (GEV_GLB[cle]) return GEV_GLB[cle];
  return (GEV_GLB[cle] = new Promise((ok, ko) => chargeur.load(GEV_DOSSIER + cle + '.glb?v=' + VERSION_MODELES, ok, undefined, ko)).then((gl) => {
    const M = gl.scene; M.updateMatrixWorld(true); const b = new T.Box3(), clips = {}, feux = []; gl.animations.forEach((a) => { clips[a.name.replace(/_\d+$/, '')] = gevCaler(a); });
    M.traverse((o) => { if (o.isMesh) { const ail = o.isSkinnedMesh ? o.skeleton.bones.map((x) => /^(ouv|cou|poi)[GD]$/.test(x.name)) : []; if (ail.includes(true)) { /* (le hibou : ses ailes ouvertes, rangées dans l'épaule, ne comptent pas dans sa place au sol) */ const P = o.geometry.attributes.position, J = o.geometry.attributes.skinIndex; for (let n = 0; n < P.count; n++) if (!ail[J.getX(n)]) b.expandByPoint(new T.Vector3().fromBufferAttribute(P, n).applyMatrix4(o.matrixWorld)); } else { o.geometry.computeBoundingBox(); b.union(o.geometry.boundingBox.clone().applyMatrix4(o.matrixWorld)); } const map = o.material.map; if (map) { map.magFilter = map.minFilter = T.NearestFilter; map.generateMipmaps = false; map.encoding = T.LinearEncoding; map.needsUpdate = true; } }
      const r = /^feu_\d+_(\d+)_(\d+)_(-?\d+)_(-?\d+)_(-?\d+)/.exec(o.name || ''); if (r) { const q = o.getWorldQuaternion(new T.Quaternion()).invert(); feux.push({ os: o.name, L: r[1] / 100, r: r[2] / 100, d: new T.Vector3(r[3] / 100, r[4] / 100, r[5] / 100).normalize().applyQuaternion(q) }); } });
    return { M, clips, feux, h: b.max.y, b };
  }).catch((e) => { delete GEV_GLB[cle]; throw e; }));
}
/* (un stade qu'on ne montre plus rend sa mémoire à la carte graphique) */
function gevOublier(sauf) { Object.keys(GEV_ARM).forEach((k) => { const [q, n] = k.split('-'); if (sauf.includes(q) && +n === gevArmureDe(q.replace(/\d$/, ''))) return; const P = GEV_ARM[k]; delete GEV_ARM[k]; P.then((m) => { m.geometry.dispose(); m.material.map.dispose(); m.material.dispose(); }).catch(() => {}); });
  Object.keys(GEV_GLB).forEach((k) => { if (sauf.includes(k)) return; const P = GEV_GLB[k]; delete GEV_GLB[k]; P.then((K) => K.M.traverse((o) => { if (o.isMesh) { o.geometry.dispose(); if (o.material.map) o.material.map.dispose(); o.material.dispose(); } })).catch(() => {}); }); }
/* L'ARMURE DE NEWTON ET DE MASDOG (26/12/2026) : quatre niveaux coulés sur chacun de leurs six corps (blender/gardiens-v2/armure.py), un petit fichier chacun, chargé seulement quand il la porte. Ses pièces sont pesées sur
   le même squelette : on les branche sur les os du corps, et elles suivent tous les gestes. Il la garde au calme comme en VSA (« la même, en petit », Mathieu, 23/11) */
const GEV_ARM = {}, gevArmureDe = (l) => (LIGNEES[l].maison && typeof niveauArmureGardien === 'function' ? Math.min(4, niveauArmureGardien()) : 0);
[1, 2, 3, 4].forEach((n) => ['chat', 'chien'].forEach((l) => [1, 2, 3].forEach((s) => { VERSIONS_FICHIERS['armure-' + l + s + '-' + n + '.glb'] = VERSION_GEV; })));
function gevChargerArmure(cle) { return GEV_ARM[cle] || (GEV_ARM[cle] = new Promise((ok, ko) => chargeur.load(GEV_DOSSIER + 'armure-' + cle + '.glb?v=' + VERSION_MODELES, ok, undefined, ko)).then((gl) => { let m = null; gl.scene.traverse((o) => { if (o.isSkinnedMesh) m = o; }); const map = m.material.map; map.magFilter = map.minFilter = T.NearestFilter; map.generateMipmaps = false; map.encoding = T.LinearEncoding; map.needsUpdate = true; return m; }).catch((e) => { delete GEV_ARM[cle]; throw e; })); }
function gevArmer(C, n) { /* C : un corps de gevCorps ; n : 0 à 4 */
  if (C.armN === n) return; C.armN = n; if (C.arm) { C.arm.parent.remove(C.arm); C.arm.material.dispose(); C.arm = null; } if (!n) return;
  gevChargerArmure(C.l + C.s + '-' + n).then((a) => { if (C.armN !== n || C.mort) return; let b = null; C.c.traverse((o) => { if (o.isSkinnedMesh) b = o; }); const os = a.skeleton.bones.map((x) => C.c.getObjectByName(x.name)); if (!b || os.some((x) => !x)) return;
    const m = new T.SkinnedMesh(a.geometry, gevMatiere(a.material.map, C.U)); m.frustumCulled = false; m.castShadow = m.receiveShadow = false; m.raycast = () => {}; m.position.copy(b.position); m.quaternion.copy(b.quaternion); m.scale.copy(b.scale); b.parent.add(m); m.bind(new T.Skeleton(os, a.skeleton.boneInverses), a.bindMatrix); C.arm = m; }).catch(() => { setTimeout(() => { if (C.armN === n) C.armN = -1; }, 5000); });
}
/* la matière des bêtes dessinées (matiereEl : aplats, ombre franche), plus deux choses : la nuit de la ferme, et la silhouette de lumière d'une évolution */
function gevMatiere(map, U) {
  const m = new T.MeshToonMaterial({ color: '#ffffff', map, gradientMap: grad, skinning: true, side: T.DoubleSide }); if (window.ELANCES12) window.ELANCES12.matiereEl(m); const f0 = m.onBeforeCompile;
  m.onBeforeCompile = (sh, r) => { if (f0) f0.call(m, sh, r); sh.uniforms.uGNuit = U.nuit; sh.uniforms.uGBlanc = U.blanc; sh.uniforms.uGCoul = U.coul;
    sh.fragmentShader = 'uniform float uGNuit; uniform float uGBlanc; uniform vec3 uGCoul;\n' + sh.fragmentShader.replace('#include <encodings_fragment>', '#include <encodings_fragment>\n  { bool luit = vUv.y > 0.25 && vUv.y < 0.5; gl_FragColor.rgb *= mix(vec3(1.0), vec3(0.90, 0.86, 0.80), luit ? uGNuit * 0.2 : uGNuit); gl_FragColor.rgb = mix(gl_FragColor.rgb, uGCoul, uGBlanc); }'); };
  m.customProgramCacheKey = () => 'gardien-evolutif'; return m;
}
/* toutes les flammes d'un gardien en UN dessin : une carte par foyer, tournée vers l'œil, dans le sens de la flamme (le dessin de FLAMME_FS, 27e-decor-vivant.js) */
const GEV_FEU_VS = `attribute vec3 iP; attribute vec3 iD; attribute vec3 iQ; varying vec2 vUv; varying float uS;
  void main(){ vUv = uv; uS = iQ.z; vec4 c = viewMatrix * vec4(iP, 1.0); vec3 d = (viewMatrix * vec4(iD, 0.0)).xyz; float l = length(d.xy); vec2 u = l > 0.001 ? d.xy / l : vec2(0.0, 1.0); l = max(l, 0.5);
    c.xy += u * (position.y + 0.42) * iQ.x * l + vec2(u.y, -u.x) * position.x * iQ.y; c.z += 0.02; gl_Position = projectionMatrix * c; }`;
function gevFeux(pal, n) {
  const g = new T.InstancedBufferGeometry(); g.index = GEO_PLAN.index; g.setAttribute('position', GEO_PLAN.attributes.position); g.setAttribute('uv', GEO_PLAN.attributes.uv); const A = {};
  ['iP', 'iD', 'iQ'].forEach((k) => { A[k] = new T.InstancedBufferAttribute(new Float32Array(n * 3), 3); A[k].setUsage(T.DynamicDrawUsage); g.setAttribute(k, A[k]); }); g.instanceCount = n;
  const U = { uT: { value: 0 } }; pal.forEach((c, k) => { U['uC' + (k + 1)] = { value: new T.Color(c) }; });
  const m = new T.Mesh(g, new T.ShaderMaterial({ uniforms: U, vertexShader: GEV_FEU_VS, fragmentShader: FLAMME_FS.replace('uniform float uS;', 'varying float uS;'), transparent: true, depthWrite: false, side: T.DoubleSide })); m.frustumCulled = false; m.renderOrder = 6; m.raycast = () => {}; m.castShadow = m.receiveShadow = false;
  return { m, A, U, n, jeter: () => { m.parent && m.parent.remove(m); m.geometry.dispose(); m.material.dispose(); } };
}
const gevV1 = new T.Vector3(), gevV2 = new T.Vector3(), gevQ1 = new T.Quaternion(), gevHaut = new T.Vector3(0, 1, 0);
/* CE QUI ROULE (le robot de Pépito, 01/01/2027) : une roue tourne du chemin que son axe a vraiment fait sur le sol, une chenille défile d'autant ; donc jamais de patinage, et sur place les deux côtés tournent à l'envers l'un de l'autre.
   Le nom de l'os dit sa mesure, en millièmes : roueG_340 (le rayon), chenHG_155 (le pas d'un patin ; H le brin du haut, B celui du bas, A et R les deux bouts) */
function gevRouler(c) {
  const L = []; c.traverse((o) => { const r = /^(roue|chen[HBAR])[GDC]_(\d+)$/.exec(o.name || ''); if (r && o.isBone) L.push({ o, k: r[1], n: r[2] / 1000, u: 0, p: o.position.clone(), m: null }); }); if (!L.length) return null;
  const q = new T.Vector3(), d = new T.Vector3(), X = new T.Vector3(1, 0, 0), P = L[0].o.parent;
  return () => { P.updateWorldMatrix(true, false); const e = P.matrixWorld.getMaxScaleOnAxis() || 1; d.setFromMatrixColumn(P.matrixWorld, 2); d.y = 0; d.normalize();
    L.forEach((x) => { q.copy(x.p).applyMatrix4(P.matrixWorld); if (x.m) { const a = ((q.x - x.m.x) * d.x + (q.z - x.m.z) * d.z) / e; if (Math.abs(a) < 2) x.u += a; x.m.copy(q); } else x.m = q.clone();
      if (x.k === 'roue') { x.o.quaternion.setFromAxisAngle(X, (x.u / x.n) % 6.283185); return; } const f = ((x.u % x.n) + x.n) % x.n; if (x.k === 'chenH' || x.k === 'chenB') { x.o.position.copy(x.p); x.o.position.z += x.k === 'chenH' ? f : -f; } else x.o.quaternion.setFromAxisAngle(X, f / x.n * 0.628319); }); };
}
function gevCorps(K, l, s) { /* un corps vivant : { g, jouer, maj, tete, U, jeter } ; g porte l'échelle du jeu */
  const L = LIGNEES[l], g = new T.Group(), c = cloneNu(K.M), U = { nuit: { value: 0 }, blanc: { value: 0 }, coul: { value: new T.Color('#ffffff') } }; g.add(c); g.scale.setScalar(gevEch(l)); const mats = [];
  c.traverse((o) => { if (o.isMesh) { o.material = gevMatiere(o.material.map, U); mats.push(o.material); o.frustumCulled = false; o.castShadow = o.receiveShadow = false; o.raycast = () => {}; } });
  const mx = new T.AnimationMixer(c), A = {}; Object.keys(K.clips).forEach((k) => { A[k] = mx.clipAction(K.clips[k]); });
  const os = (n) => c.getObjectByName(n), tete = os('tete'), F = K.feux.length && L.feu ? gevFeux(L.feu, K.feux.length) : null, FO = K.feux.map((f, i) => ({ o: os(f.os), f, g: (i * 7.31) % 10, d: new T.Vector3() })); if (F) g.add(F.m);
  const roule = gevRouler(c); const qNet = tete && tete.quaternion.clone(); let enCours = null, nom = '', lacet = 0, t = Math.random() * 20, tArm = 0;
  const C = { g, c, U, h: K.h, s, l, tete, regard: 0, clips: K.clips, get geste() { return nom; },
    jouer(n, o) { o = o || {}; const a = A[n] || A.repos; if (!a) return 0; if (n === nom && !o.repart) { a.timeScale = o.vit || 1; return a.getClip().duration / (o.vit || 1); }
      const av = enCours; a.reset(); a.setLoop(o.une ? T.LoopOnce : T.LoopRepeat, Infinity); a.clampWhenFinished = true; a.timeScale = o.vit || 1; a.enabled = true; a.setEffectiveWeight(1); if (o.de) a.time = o.de; if (GEV_PATTES[n] && GEV_PATTES[nom] && av) a.time = av.time / av.getClip().duration * a.getClip().duration; /* (d'une allure à l'autre, les pattes gardent le pas) */ a.play(); if (av && av !== a) a.crossFadeFrom(av, o.fondu == null ? 0.18 : o.fondu, false); enCours = a; nom = n; return a.getClip().duration / (o.vit || 1); },
    vit(v) { if (enCours) enCours.timeScale = v; },
    maj(dt) { t += dt; if (t > tArm) { tArm = t + 0.5; gevArmer(C, gevArmureDe(l)); } if (qNet) tete.quaternion.copy(qNet); mx.update(dt); if (qNet) qNet.copy(tete.quaternion); /* (sa tête telle que le geste la pose, sans le regard : une tête immobile dans un geste n'est pas réécrite, le regard s'y ajoutait à chaque image, 01/01/2027) */ if (roule) roule(); if (tete) { lacet += (C.regard - lacet) * Math.min(1, dt * 5); if (Math.abs(lacet) > 0.002) tete.quaternion.premultiply(gevQ1.setFromAxisAngle(gevHaut, lacet)); }
      if (!F) return; F.m.visible = g.visible && U.blanc.value < 0.5; if (!F.m.visible) return; g.updateMatrixWorld(true); const e = g.getWorldScale(gevV2).x, P = F.A.iP.array, D = F.A.iD.array, Q = F.A.iQ.array; F.U.uT.value = t * 0.85;
      FO.forEach((x, i) => { if (!x.o) return; x.o.getWorldPosition(gevV1); P[i * 3] = gevV1.x; P[i * 3 + 1] = gevV1.y; P[i * 3 + 2] = gevV1.z; const d = gevV1.copy(x.f.d).applyQuaternion(x.o.getWorldQuaternion(gevQ1)); d.y += 0.5; d.normalize(); if (!x.d.lengthSq()) x.d.copy(d); x.d.lerp(d, Math.min(1, dt * 9));
        D[i * 3] = x.d.x; D[i * 3 + 1] = x.d.y; D[i * 3 + 2] = x.d.z; const v = 1 + 0.07 * Math.sin(t * 7 + i * 2.1); Q[i * 3] = x.f.L * 1.25 * e * v; Q[i * 3 + 1] = x.f.r * 2.5 * e; Q[i * 3 + 2] = x.g; }); Object.values(F.A).forEach((a) => { a.needsUpdate = true; }); },
    jeter() { C.mort = true; mx.stopAllAction(); mats.forEach((m) => m.dispose()); if (C.arm) C.arm.material.dispose(); if (F) F.jeter(); if (g.parent) g.parent.remove(g); } };
  gevArmer(C, gevArmureDe(l)); C.jouer('repos', { fondu: 0 }); return C;
}

/* ---------- sur la ferme ---------- */
let gev = null, gevAttend = ''; /* gev : { l, s, C (le corps), boite, bulle, x, y, z, ry, etat, t, chemin, ... } ; `gard` (14c) en est une copie lisible, pour le clic et la manette */
function gevRetirer() { if (!gev) return; if (window.VIE_GARDIEN) window.VIE_GARDIEN.perdu(); gev.C.jeter(); if (gev.ombre) scene.remove(gev.ombre); if (gev.boite) { scene.remove(gev.boite); gev.boite.geometry.dispose(); gev.boite.material.dispose(); } if (gev.bulle) gev.bulle.remove(); if (gev.aura) gev.aura.jeter(); if (gard && gard.evo) gard = null; gev = null; }
function gevCreer(l, s, K) {
  gevRetirer(); if (gard && !gard.evo) retirerGardien(); const o = blocBati('niche'); if (!o) return; const C = gevCorps(K, l, s), p = gevPorche(); scene.add(C.g);
  const ombre = new T.Mesh(new T.CircleGeometry(1, 24), new T.MeshBasicMaterial({ color: '#14301a', transparent: true, opacity: 0.26, depthWrite: false })); ombre.rotation.x = -Math.PI / 2; ombre.raycast = () => {}; scene.add(ombre);
  const e = gevEch(l), boite = new T.Mesh(new T.BoxGeometry(Math.max(0.7, (K.b.max.x - K.b.min.x) * e), Math.max(0.8, K.h * e), Math.max(0.9, (K.b.max.z - K.b.min.z) * e * 0.8)), new T.MeshBasicMaterial({ colorWrite: false, depthWrite: false })); boite.userData.gardien = true; scene.add(boite); /* (pour le doigt : une peau animée se touche mal) */
  const bulle = document.createElement('div'); bulle.className = 'bulle ico rouge'; bulle.dataset.ancre = 'niche'; bulle.style.display = 'none'; bulle.innerHTML = icoB(LIGNEES[l].mange[0][0]); bulle.dataset.info = gevNom(l) + ' a faim : touche-' + gevE(l, 'le', 'la') + ' pour ' + gevE(l, 'le', 'la') + ' nourrir'; bulle.dataset.cible = 'case:' + o.c0.id; zoneBulles.appendChild(bulle);
  gev = { l, s, C, ombre, boite, bulle, av: K.b.max.z * e,  rx: Math.max(0.3, (K.b.max.x - K.b.min.x) * e * 0.42), rz: Math.max(0.36, (K.b.max.z - K.b.min.z) * e * 0.34), x: p.x, y: p.y || 0, z: p.z, ry: p.ry || 0, etat: 'pause', t: 2 + Math.random() * 3, recharge: 0, mord: 0, geste: 0, bond: 0, k: 1, faimVue: false, horsVsa: 0, coups: [], evo: true };
  gard = { evo: true, x: gev.x, y: gev.y, z: gev.z, ry: gev.ry }; C.jouer('assis', { fondu: 0 }); if (gevDouble(l)) gevCharger(l, 3).catch(() => {}); /* (sa forme de combat attend, prête : aucun retard quand un voleur arrive) */
}
function gevHabiller(l, s, K) { /* il change d'allure sur place (Newton en panthère, Masdog en Meulou, et retour) */
  const G = gev, e = gevEch(l), v = G.C.g.visible, C = gevCorps(K, l, s); G.C.jeter(); G.C = C; G.s = s; scene.add(C.g); C.g.visible = v; C.g.position.set(G.x, G.y, G.z); C.g.rotation.y = G.ry; G.boite.geometry.dispose(); G.boite.geometry = new T.BoxGeometry(Math.max(0.7, (K.b.max.x - K.b.min.x) * e), Math.max(0.8, K.h * e), Math.max(0.9, (K.b.max.z - K.b.min.z) * e * 0.8));
  G.av = K.b.max.z * e; G.rx = Math.max(0.3, (K.b.max.x - K.b.min.x) * e * 0.42); G.rz = Math.max(0.36, (K.b.max.z - K.b.min.z) * e * 0.34); G.geste = 0; G.k = s === 3 ? 0.72 : 1.25; C.jouer('repos', { fondu: 0 });
}
function gevAssurer() { /* le bon corps, au bon stade ; false tant qu'il charge */
  const l = gevActif(), s = gevForme(l), cle = l + s; if (gev && gev.l === l && gev.s === s) { gevAttend = ''; return true; } if (!MODELES.maisonGardien) { chargerGardien(); return false; } if (gevAttend === cle) return !!gev && gev.l === l;
  gevAttend = cle; gevCharger(l, s).then((K) => { if (gevAttend === cle) gevAttend = ''; if (gevActif() !== l || gevForme(l) !== s) return; if (gev && gev.l === l && gevDouble(l)) gevHabiller(l, s, K); else gevCreer(l, s, K); if (!GEVP.can) gevOublier(gevGarder(l)); }).catch(() => { setTimeout(() => { if (gevAttend === cle) gevAttend = ''; }, 4000); });
  return !!gev && gev.l === l && gevDouble(l); /* (il garde l'allure d'avant le temps de changer) */
}
const gevLoin = (a, b) => Math.hypot(a.x - b.x, a.z - b.z);
/* SA DÉMARCHE (26/12/2026, « il fait des tout petits pas, il est très lent et les déplacements pas très fluides, ça fait un peu vibrant », Mathieu) : son pas était fait pour 0,45 case par seconde et le jeu lui en demandait 1,1, les pattes
   tournaient donc deux fois et demie trop vite ; et il freinait à chaque case pour viser le milieu de la suivante. Maintenant : il se promène au trot (de vraies foulées), il va droit au but quand la voie est libre, il prend ses virages en
   courbe, il part et s'arrête en douceur, et ses pattes vont toujours à la vitesse du sol. */
const GEV_PATTES = { marche: 1, trot: 1, course: 1, pivote: 1 }, gevPromenade = () => [1.25, 1.55, 1.8][gev.s - 1] * (gev.l === 'gelee' ? 0.75 : gev.l === 'chouette' ? 0.8 : 1), gevGalop = () => 3.3 + 0.3 * gev.s;
function gevFoulee(v) { /* la bonne allure pour cette vitesse, et les pattes au rythme du sol */
  const G = gev, C = G.C, P = LIGNEES[G.l].pas[G.s - 1], e = gevEch(G.l), n0 = C.geste, t = P[2] * e; let n = v > t * (n0 === 'course' ? 1.12 : 1.32) ? 'course' : v > t * (n0 === 'marche' ? 0.62 : 0.48) ? 'trot' : 'marche'; if (!C.clips[n]) n = 'marche';
  C.jouer(n, { vit: borne(v / (P[n === 'course' ? 1 : n === 'trot' ? 2 : 0] * e), 0.45, 2.2), fondu: n0 === 'pivote' ? 0.12 : 0.22 }); }
/* un pas vers p ; vrai quand il y est. suite : un autre point vient après (il le passe sans ralentir) ; sansPattes : le geste est à quelqu'un d'autre */
function gevPas(p, dt, v, suite, sansPattes) {
  const G = gev, dx = p.x - G.x, dz = p.z - G.z, d = Math.hypot(dx, dz), presse = v > 2.4; let a = Math.atan2(dx, dz) - G.ry; a = Math.atan2(Math.sin(a), Math.cos(a)); const aa = Math.abs(a);
  if (G.arret > 0.12) G.vit = 0; G.arret = 0; if (d < (suite ? 0.4 : Math.max(0.04, (G.vit || 0) * dt))) { if (!suite) { G.x = p.x; G.z = p.z; } return true; }
  const w = presse ? 9 : 5.5, veut = v * borne(1.3 - aa * 0.8, 0.16, 1) * (suite ? 1 : borne((0.25 + d * 2.8) / v, 0.2, 1)); G.vit = G.vit || 0; G.vit += borne(veut - G.vit, -Math.max(9, v * 5) * dt, Math.max(4.5, v * 2.6) * dt); /* (29/12/2026 : au tout premier pas il n'a pas encore de vitesse ; affamé dès l'arrivée sur la ferme, sa position se perdait et il disparaissait) */
  const da = borne(a * 7, -w, w) * dt; G.ry += Math.abs(da) > aa ? a : da; const m = suite ? 0 : borne(1 - d / 0.45, 0, 1), h = G.ry + (a - (Math.abs(da) > aa ? a : da)) * m, pas = Math.min(d, G.vit * dt); G.x += Math.sin(h) * pas; G.z += Math.cos(h) * pas; if (!sansPattes) gevFoulee(G.vit); return false;
}
/* il se retourne sur place : il lève les pattes ; vrai tant qu'il tourne */
function gevPivote(vers, dt, seuil) { const G = gev; let a = vers - G.ry; a = Math.atan2(Math.sin(a), Math.cos(a)); const aa = Math.abs(a); if (aa < (G.pivote ? 0.10 : seuil || 0.10)) { G.pivote = false; return false; } G.pivote = true; const w = borne(a * 6, -4.6, 4.6) * Math.min(1, 0.35 + aa); G.ry += Math.abs(w * dt) > aa ? a : w * dt; G.C.jouer(G.C.clips.pivote ? 'pivote' : 'marche', { vit: 0.75 + Math.abs(w) * 0.14, fondu: 0.14 }); return true; }
/* la voie est libre, tout droit, avec sa largeur ? (jamais dans un champ, jamais à travers un muret ou une clôture) */
function gevDroit(a, b) { const dx = b.x - a.x, dz = b.z - a.z, L = Math.hypot(dx, dz); if (L < 0.01) return true; const nx = -dz / L, nz = dx / L, l = 0.24 + 0.06 * gev.s, fin = caseIci(b.x, b.z); let prec = caseIci(a.x, a.z);
  for (let t = 0; t <= L + 0.001; t += 0.25) for (const o of [0, -l, l]) { const u = Math.min(t, L) / L, c = caseIci(a.x + dx * u + nx * o, a.z + dz * u + nz * o); if (c === prec || c === fin) { if (o === 0) prec = c; continue; } if (!c || !PASSABLE[c.type] || c.type === 'champ') return false; if (o === 0) { if (prec && !voisins(prec).includes(c) && !coinLibre(prec, c)) return false; prec = c; } } return true; }
function gevLisse(P, de) { const L = []; let c = de || { x: gev.x, z: gev.z }, k = 0; while (k < P.length) { let j = P.length - 1; while (j > k && !gevDroit(c, P[j])) j--; L.push(P[j]); c = P[j]; k = j + 1; } return L; }
function gevTourner(a, v) { let d = a - gev.ry; d = Math.atan2(Math.sin(d), Math.cos(d)); gev.ry += d * Math.min(1, v); }
function gevChemin(c, fin) { const de = caseIci(gev.x, gev.z) || c, ch = c && de ? trajet(de, c) : null; if (!ch) return [fin]; const P = ch.slice(1).map((x) => { const q = posCase(x); return { x: q.x + (Math.random() - 0.5) * GEV.ecart[gev.s - 1], y: q.y, z: q.z + (Math.random() - 0.5) * GEV.ecart[gev.s - 1] }; }); if (fin) { if (P.length) P.pop(); P.push(fin); } return gevLisse(P); }
const gevNuit = () => { try { return Math.max(0, Math.min(1, typeof NUIT_J !== 'undefined' && NUIT_J ? NUIT_J.k || 0 : 0)); } catch (e) { return 0; } };
function gevVoleurs() { return combat && combat.raid && !combat.fin ? combat.monstres.filter((mo) => mo.etat === 'actif' && mo.d.vole) : []; }
function gevCible() {
  if (gev && gev.l === 'chien') return cibleGardien(); /* (Masdog garde la grange : le voleur le plus près d'elle, 14c) */
  const V = gevVoleurs(); if (combat && combat.raid && !combat.fin) { if (!V.length) return null; const P = V.filter((mo) => mo.porte), Q = P.length ? P : V; return { mo: Q.reduce((a, b) => (gevLoin(b, gev) < gevLoin(a, gev) ? b : a)) }; }
  if (combat) return null; return voleur && voleurCiblable() ? { voleur: true } : null;
}
const gevPos = (c) => (c.mo ? c.mo : voleur.m.position);
function majGardienEvo(dt, s) {
  const l = gevActif(), F = gevFiche(l), L = LIGNEES[l]; if (!gevAssurer() || !gev) return; gev.arret = (gev.arret || 0) + dt; const G = gev, C = G.C, ici = lieu === 'ferme', V = window.VIE_GARDIEN, faim = gevFaim(F);
  if ((ici || lieu === 'dedans') && faim !== G.faimVue) { G.faimVue = faim; if (faim) toast(gevNom(l) + ' a faim et ne défend plus ta ferme. Touche-' + gevE(l, 'le', 'la') + ' pour ' + gevE(l, 'le', 'la') + ' nourrir.', 'alerte'); }
  if (V && V.avant(dt, l, F)) { if (lieu !== 'dedans') gevCopie(); return; } /* (dans la grange, ou caché : 29zzzzw-vie-gardiens.js s'en occupe) */
  if (!ici) { C.g.visible = G.ombre.visible = G.boite.visible = false; G.bulle.style.display = 'none'; return; }
  if (!V) G.bulle.style.display = faim && !combat ? '' : 'none';
  G.recharge = Math.max(0, G.recharge - dt); G.mord = Math.max(0, G.mord - dt); C.U.nuit.value = gevNuit(); C.regard = 0;
  const coups = G.coups; G.coups = []; coups.forEach((c) => { c.t -= dt; if (c.t > 0) G.coups.push(c); else c.f(); }); /* (un coup peut en annoncer d'autres) */
  if (faim && !V) { if (G.etat !== 'niche') { G.etat = 'niche'; G.k = 1; gevEveil(false); const p = gevPorche(); Object.assign(G, { x: p.x, y: p.y || 0, z: p.z, ry: p.ry || 0, chemin: null, bond: 0 }); } C.g.visible = G.ombre.visible = G.boite.visible = false; gevCopie(); return; }
  if (G.etat === 'niche') { G.etat = 'pause'; G.t = 2; pouf(G.x, G.y, G.z, 1.2); }
  const cible = faim ? null : gevCible(); gevTunnel(dt); gevPique(dt);
  if (cible) { G.horsVsa = 0; if (!G.eveil) gevEveil(true); gevVsa(dt, s, cible, l); }
  else if (G.eveil) { G.horsVsa += dt; if (!(G.geste > 0)) C.jouer('repos'); G.geste -= dt; if (G.horsVsa > 1.2) gevEveil(false); }
  else gevCalme(dt, s, l);
  gevBond(dt); const veut = G.eveil && !gevDouble(l) ? GEV.vsa[G.s - 1] : 1; /* (la panthère et le Meulou ont déjà leur taille) */ G.k += (veut - G.k) * Math.min(1, dt * 6); C.g.scale.setScalar(gevEch(l) * G.k); C.g.visible = G.boite.visible = true; G.ombre.visible = !(G.sous > 0.4);
  C.g.position.set(G.x, G.y + G.bond - (G.sous || 0) * C.h * gevEch(l) * G.k * 1.08, G.z); C.g.rotation.y = G.ry; C.maj(dt);
  G.ombre.position.set(G.x, G.y + 0.035, G.z); G.ombre.rotation.z = G.ry; const kb = G.k * (1 - Math.min(0.5, G.bond * 0.3)); G.ombre.scale.set(G.rx * kb, G.rz * kb * 1.25, 1); G.boite.position.set(G.x, G.y + 0.4 * G.k * C.h * gevEch(l), G.z); G.boite.rotation.y = G.ry; gevCopie();
}
function gevCopie() { if (!gard || !gard.evo) gard = { evo: true }; gard.x = gev.x; gard.y = gev.y; gard.z = gev.z; gard.ry = gev.ry; }
function gevEveil(oui) { /* VSA arrive : il grandit d'un coup, sa lumière monte autour de lui */
  const G = gev, L = LIGNEES[G.l]; if (!!G.eveil === oui) return; if (oui && window.VIE_GARDIEN) window.VIE_GARDIEN.eveil(); G.eveil = oui; G.chemin = null; G.geste = 0; G.coups = []; G.tun = null; G.pique = null; G.saut = null; G.bond = 0; if (gevDouble(G.l) && G.s !== gevForme(G.l)) gevAssurer(); /* (il change de corps) */
  if (oui) { pouf(G.x, G.y, G.z, 3.2, L.teinte); setTimeout(() => { if (gev === G) pouf(G.x, G.y, G.z, 2.2, '#ffffff'); }, 120); const t = Date.now(); if (!G.annonce || t - G.annonce > 20000) { G.annonce = t; toast(gevNom(G.l) + (gevDouble(G.l) ? ' se transforme ' + L.seTransforme : ' s’éveille') + ' et file sur les voleurs !', 'or'); } }
  else { pouf(G.x, G.y, G.z, 1.6, '#fffaf0'); G.etat = 'retour'; G.t = 0; }
}
function gevVsa(dt, s, c, l) {
  const G = gev, C = G.C, L = LIGNEES[l], q = gevPos(c), d = gevLoin(q, G), pt = L.maison ? 0.3 + 0.85 * G.av * G.k : 0.55 + 0.45 * G.k * gevEch(l) * 1.2; G.geste -= dt; if (G.saut) return; /* (en l'air : gevBond) */
  if (G.geste > 0 && G.fige) { const v = G.vise || q; gevTourner(Math.atan2(v.x - G.x, v.z - G.z), dt * (G.vise ? 16 : 8)); return; } /* (il pousse son cri) */
  G.fige = false;
  if (!G.recharge && gevPouvoirPret(l, d, pt)) { G.recharge = gevRecharge(l); GEV_POUVOIRS[l](l, L.combien[G.s - 1], c); return; }
  if (d > pt) { const v = gevVitesse(l), w = prochainPas(G, q.x, q.z, dt), dx = w.x - G.x, dz = w.z - G.z, D = Math.hypot(dx, dz) || 1, pas = Math.min(D, v * dt); G.x += dx / D * pas; G.z += dz / D * pas; gevTourner(Math.atan2(dx, dz), dt * 11); G.y += (gevSolDe(G) - G.y) * Math.min(1, dt * 14);
    if (G.geste <= 0) C.jouer('course', { vit: v / (L.pas[G.s - 1][1] * gevEch(l) * G.k), fondu: 0.12 }); }
  else { gevTourner(Math.atan2(q.x - G.x, q.z - G.z), dt * 13);
    if (!G.mord) { G.mord = L.cadence; const gr = (G.nCoups = (G.nCoups || 0) + 1) % 3 === 0 && C.clips.griffe, n = gevDeg(l); G.geste = C.jouer(gr ? 'griffe' : 'mord', { une: true, repart: true, fondu: 0.06, vit: 1.1 });
      if (gr) { G.coups.push({ t: 0.11, f: () => gevFrappe(c, Math.floor(n / 2), l) }, { t: 0.28, f: () => gevFrappe(c, Math.ceil(n / 2), l) }); } else G.coups.push({ t: 0.16, f: () => gevFrappe(c, n, l) }); }
    else if (G.geste <= 0) C.jouer('repos'); }
}
const gevAMordu = (v) => { if (window.GARDEVO.mordu) window.GARDEVO.mordu(v); }; /* (les succès des gardiens, 29zzzzs) */
const gevFrappe = avecSourceGev(function (c, n, l, sonne) {
  if (c.mo) { if (c.mo.etat !== 'actif') return; son('touche'); if (sonne) c.mo.coince = Math.max(c.mo.coince || 0, sonne); gevAMordu(c.mo); blesser(c.mo, n, false, 'def'); return; }
  if (!voleur || !voleurCiblable()) return; const v0 = voleur; son('touche'); gevAMordu(v0); blesserVoleur(n, gevNom(l) + ' a fait fuir le voleur de VSA !', sonne || 0.4); if (!(v0.pv > 0)) gevGagner(l, 'voleur', 1);
});
function avecSourceGev(f) { return function () { const s0 = typeof SRC_DEG !== 'undefined' ? SRC_DEG : null; try { if (typeof SRC_DEG !== 'undefined') SRC_DEG = 'Gardien'; return f.apply(this, arguments); } finally { if (typeof SRC_DEG !== 'undefined') SRC_DEG = s0; } }; } /* (le bilan du combat compte ses morsures à son nom, 23-fin-combat.js) */
/* les pouvoirs : un par lignée, de même force ; les dégâts et l'effet tombent avec le geste */
const gevPouvoirPret = (l, d, pt) => (l === 'chien' ? d < pt + 0.15 : l === 'chat' ? !!gevLePlusLoin() : l === 'taupe' ? !combat || gevVoleurs().some((mo) => gevLoin(mo, gev) > 3) : l === 'chouette' ? (combat ? gevVoleurs().some((mo) => gevLoin(mo, gev) < 10) : d < 10) : d < (l === 'bois' ? 9 : l === 'robot' ? 5 : l === 'gelee' ? 3 : 4));
const gevLePlusLoin = () => { const V = gevVoleurs().filter((mo) => gevLoin(mo, gev) > 4); return V.length ? V.reduce((a, b) => (gevLoin(b, gev) > gevLoin(a, gev) ? b : a)) : null; };
const gevProches = (n) => { const V = gevVoleurs().sort((a, b) => gevLoin(a, gev) - gevLoin(b, gev)).filter((mo) => gevLoin(mo, gev) < 6).slice(0, n).map((mo) => ({ mo })); return V.length ? V : voleur && voleurCiblable() && !combat ? [{ voleur: true }] : []; };
function gevBond(dt) { /* le Bond de Newton : ramassé jusqu'à 0,15 s, en l'air jusqu'à 0,55 s, le coup tombe avec lui */
  const G = gev, B = G.saut; if (!B) return; B.t += dt; const q = B.mo, T0 = 0.15, T1 = 0.55, u = Math.max(0, Math.min(1, (B.t - T0) / (T1 - T0))); if (combat && q.etat === 'actif') { B.qx = q.x; B.qz = q.z; } if (B.qx === undefined) { G.saut = null; G.bond = 0; return; }
  const D = Math.hypot(B.qx - B.x, B.qz - B.z) || 1, k = Math.max(0, 1 - (0.3 + 0.55 * G.av) / D), a = Math.atan2(B.qx - B.x, B.qz - B.z); if (u < 1) gevTourner(a, dt * 18); G.x = B.x + (B.qx - B.x) * k * u; G.z = B.z + (B.qz - B.z) * k * u; G.y = B.y + (gevSolDe(G) - B.y) * u; G.bond = 1.6 * Math.sin(Math.PI * u);
  if (u >= 1 && !B.fait) { B.fait = true; G.mord = 0.25; pouf(G.x, G.y, G.z, 1.5, '#fffaf0'); if (combat && q.etat === 'actif') { if (q.porte) lacherButin(q.porte, q.m, q.x, q.z, () => { q.porte = null; }); gevFrappe({ mo: q }, gevDeg(G.l), G.l); } }
  if (B.t > 0.7) { G.saut = null; G.bond = 0; }
}
function gevCri(l, quand, f, vit) { const G = gev; G.fige = true; G.vise = null; G.geste = G.C.jouer('pouvoir', { une: true, repart: true, fondu: 0.08, vit: vit || 1.35 }) * 0.86; G.mord = 0.2; G.coups.push({ t: quand, f }); chiffre(LIGNEES[l].pouvoir + ' !', new T.Vector3(G.x, G.y + 1.4 * G.k + 0.6, G.z), 'butin'); }
function gevOnde(x, y, z, R, coul, dur) { /* une onde au sol, qui s'arrête au bord de la zone du pouvoir */
  const m = new T.Mesh(new T.RingGeometry(0.80, 1, 48), new T.MeshBasicMaterial({ color: coul, transparent: true, opacity: 0.9, side: T.DoubleSide, depthWrite: false })); m.rotation.x = -Math.PI / 2; m.position.set(x, y + 0.07, z); m.scale.setScalar(0.1); m.raycast = () => {}; scene.add(m); let t = 0;
  effets.push((dt) => { t += dt / (dur || 0.4); const k = Math.min(1, t); m.scale.setScalar(Math.max(0.1, R * (1 - (1 - k) * (1 - k)))); m.material.opacity = 0.9 * (1 - k * k); if (t >= 1) { jeter(m); return true; } }); }
function gevFeuSur(c, dur, pal) { /* des feux follets tournent autour du voleur cloué */
  const F = gevFeux(pal, 4), P = F.A.iP.array, D = F.A.iD.array, Q = F.A.iQ.array; scene.add(F.m); let t = 0;
  effets.push((dt) => { t += dt; const vit = c.mo ? c.mo.etat === 'actif' : voleur && voleurCiblable(); if (t > dur || !vit) { F.jeter(); return true; } const p = gevPos(c), y = (c.mo ? c.mo.m.position.y : voleur.m.position.y) || 0, e = Math.min(1, t * 8, (dur - t) * 5);
    for (let i = 0; i < 4; i++) { const a = i * Math.PI / 2 + t * 3; P[i * 3] = p.x + Math.cos(a) * 0.55; P[i * 3 + 1] = y + 0.05; P[i * 3 + 2] = p.z + Math.sin(a) * 0.55; D[i * 3] = 0; D[i * 3 + 1] = 1; D[i * 3 + 2] = 0; Q[i * 3] = 0.62 * e; Q[i * 3 + 1] = 0.34 * e; Q[i * 3 + 2] = i * 2.3; } Object.values(F.A).forEach((a) => { a.needsUpdate = true; }); F.U.uT.value = t; }); }
/* --- le Souffle : une gerbe de vraies flammes, qui part de la gueule et meurt au bout de son cône --- */
const GEV_CONE = { R: 4.2, a: 0.62 };
function gevSouffle(l) {
  const G = gev, N = 36, F = gevFeux(LIGNEES[l].feu, N), P = F.A.iP.array, D = F.A.iD.array, Q = F.A.iQ.array, k = G.k * gevEch(l), T0 = [0.62, 0.8, 0.98][G.s - 1], o = new T.Vector3(); let t = 0; scene.add(F.m);
  const X = Array.from({ length: N }, (_, i) => ({ t0: i * 0.012, a: (((i * 0.618) % 1) - 0.5) * 2 * GEV_CONE.a * 0.8, L: GEV_CONE.R * (0.72 + 0.28 * ((i * 0.37) % 1)), g: i * 1.7 }));
  effets.push((dt) => { t += dt; if (t > 0.86 || gev !== G) { F.jeter(); return true; } (G.C.tete || G.C.g).getWorldPosition(o); const sx = Math.sin(G.ry), sz = Math.cos(G.ry), ox = o.x + sx * 0.52 * k, oz = o.z + sz * 0.52 * k, oy = o.y - 0.04 * k, sol = G.y + 0.18;
    X.forEach((x, i) => { const u = (t - x.t0) / 0.40, vu = u > 0 && u < 1; if (!x.o && u > 0) { x.o = [ox, oy, oz]; x.d = [Math.sin(G.ry + x.a), Math.cos(G.ry + x.a)]; } if (!vu) { Q[i * 3] = Q[i * 3 + 1] = 0; return; }
      const e = 1 - (1 - u) * (1 - u) * 0.9 - 0.1 * (1 - u), d = (x.L - 0.5) * e, w = Math.min(1, u * 5) * (1 - Math.pow(u, 3)); P[i * 3] = x.o[0] + x.d[0] * d; P[i * 3 + 1] = x.o[1] + (sol - x.o[1]) * Math.min(1, e * 1.05); P[i * 3 + 2] = x.o[2] + x.d[1] * d;
      const h = 0.15 + 1.1 * u, n = Math.hypot(1, h); D[i * 3] = x.d[0] / n; D[i * 3 + 1] = h / n; D[i * 3 + 2] = x.d[1] / n; Q[i * 3] = (0.62 + 1.35 * u) * w * T0; Q[i * 3 + 1] = (0.42 + 0.98 * u) * w * T0; Q[i * 3 + 2] = x.g; });
    Object.values(F.A).forEach((a) => { a.needsUpdate = true; }); F.U.uT.value = t * 1.3; });
}
function gevCrache(l, n, c) { const G = gev; if (!G) return; if (G.vise) { G.vise = { x: G.vise.x, z: G.vise.z }; G.ry = Math.atan2(G.vise.x - G.x, G.vise.z - G.z); } gevSouffle(l); const d = gevDeg(l), A = Math.sin(G.ry), B = Math.cos(G.ry); let V = gevVoleurs().filter((mo) => { const x = mo.x - G.x, z = mo.z - G.z, L = Math.hypot(x, z) || 1; return L < GEV_CONE.R + 0.3 && (L < 1.2 || (x * A + z * B) / L > Math.cos(GEV_CONE.a)); }).sort((a, b) => gevLoin(a, G) - gevLoin(b, G)).slice(0, n).map((mo) => ({ mo })); if (!V.length) V = c.mo ? (c.mo.etat === 'actif' && gevLoin(c.mo, G) < GEV_CONE.R + 0.5 ? [c] : []) : [c];
  V.forEach((v) => { G.coups.push({ t: Math.min(0.2, gevLoin(gevPos(v), G) / 22), f: () => { gevFrappe(v, Math.max(1, Math.round(d * 0.7)), l); gevFeuSur(v, 0.7, LIGNEES[l].feu); } }); }); }
/* --- la Flaque : de la gelée étalée au sol, au bord irrégulier, qui sèche --- */
const gevRond = (n, r, g) => { const F = new T.Shape(); for (let i = 0; i <= n; i++) { const a = i / n * Math.PI * 2, q = r * (0.86 + 0.14 * Math.sin(a * 3 + g) + 0.08 * Math.sin(a * 7 + g * 2)); i ? F.lineTo(Math.cos(a) * q, Math.sin(a) * q) : F.moveTo(Math.cos(a) * q, Math.sin(a) * q); } return new T.ShapeGeometry(F); };
function gevFlaque(x, y, z, R, C, dur) {
  const g = new T.Group(), M = []; [[1, C[0], 0.050, 0.62], [0.91, C[1], 0.056, 0.55], [0.13, C[2], 0.062, 0.75], [0.09, C[2], 0.062, 0.7], [0.06, C[2], 0.062, 0.7]].forEach((c, i) => { const m = new T.Mesh(gevRond(36, R * c[0] * 0.92, 1.3 + (i < 2 ? 0 : i)), new T.MeshBasicMaterial({ color: c[1], transparent: true, opacity: c[3], depthWrite: false, polygonOffset: true, polygonOffsetFactor: -2 - i })); m.rotation.x = -Math.PI / 2; m.position.y = c[2]; m.renderOrder = 2 + i; m.raycast = () => {}; if (i > 1) m.scale.set(1.7, 0.75, 1); if (i === 2) m.position.set(-R * 0.42, c[2], -R * 0.4); if (i === 3) m.position.set(R * 0.52, c[2], R * 0.26); if (i === 4) m.position.set(-R * 0.62, c[2], R * 0.12); g.add(m); M.push([m, c[3]]); });
  /* des morceaux de gelée, des cubes, giclent à l’impact et fondent là où ils retombent */
  const cube = new T.BoxGeometry(1, 1, 1), mc = [C[0], C[1], C[2]].map((c) => new T.MeshBasicMaterial({ color: c })), faces = [mc[1], mc[0], mc[2], mc[0], mc[1], mc[0]] /* (trois tons francs : le dessus clair, un côté moyen, un côté sombre) */, Q = []; for (let i = 0; i < 11; i++) { const m = new T.Mesh(cube, faces), a = i / 11 * 6.283 + 0.3 * (i % 3), d = R * (0.42 + 0.48 * ((i * 0.618) % 1)); m.raycast = () => {}; g.add(m); Q.push({ m, a, d, k: 0.13 + 0.09 * ((i * 0.37) % 1), h: 0.7 + 0.7 * ((i * 0.53) % 1), v: 0.34 + 0.1 * (i % 3) }); }
  g.position.set(x, y, z); scene.add(g); let t = 0; effets.push((dt) => { t += dt; Q.forEach((q, i) => { const u = Math.min(1, t / q.v), f = u < 1 ? 1 : Math.max(0, 1 - (t - q.v) / 0.7), k = q.k * f; q.m.visible = k > 0.004; q.m.position.set(Math.cos(q.a) * q.d * u, 0.1 + q.h * 4 * u * (1 - u) + k * 0.4, Math.sin(q.a) * q.d * u); q.m.scale.set(k * (u < 1 ? 1 : 1.4), k * (u < 1 ? 1.1 : 0.7), k * (u < 1 ? 1 : 1.4)); q.m.rotation.set(u * 5 + i, i, u * 4); if (u === 1) q.m.rotation.set(0, i, 0); }); const e = Math.min(1, t / 0.18), b = 1 - (1 - e) * (1 - e), f = Math.min(1, Math.max(0, (dur - t) / 0.35)); g.scale.set(b * (1 + 0.025 * Math.sin(t * 9)), 1, b * (1 + 0.025 * Math.cos(t * 9))); M.forEach((m) => { m[0].material.opacity = m[1] * f; }); if (t >= dur) { jeter(g); return true; } });
}
/* --- les Racines et le Tunnel : du bois et de la terre, à pans, qui sortent du sol et y retournent --- */
let GEV_RAC = null; const GEV_BRUN = ['#5b3d26', '#7a5533', '#9bd35a'], GEV_TERRE = ['#5a3b24', '#7d5533', '#a17447'];
const gevMat = (c) => new T.MeshLambertMaterial({ color: c, flatShading: true });
function gevRacines(c, dur) {
  if (!GEV_RAC) { const K = new T.CatmullRomCurve3([[0.95, -0.25, 0], [0.92, 0.35, 0.04], [0.66, 0.86, 0.10], [0.24, 1.06, 0.12], [-0.02, 0.92, 0.06]].map((p) => new T.Vector3(...p))), n = 10, m = 6, V = [], I = [], fr = K.computeFrenetFrames(n, false); for (let i = 0; i <= n; i++) { const u = i / n, p = K.getPointAt(u), w = 0.155 * Math.pow(1 - u, 0.75) + 0.012; for (let j = 0; j < m; j++) { const a = j / m * Math.PI * 2; V.push(p.x + (fr.normals[i].x * Math.cos(a) + fr.binormals[i].x * Math.sin(a)) * w, p.y + (fr.normals[i].y * Math.cos(a) + fr.binormals[i].y * Math.sin(a)) * w, p.z + (fr.normals[i].z * Math.cos(a) + fr.binormals[i].z * Math.sin(a)) * w); if (i < n) { const q = i * m + j, q2 = i * m + (j + 1) % m; I.push(q, q2, q + m, q2, q2 + m, q + m); } } }
    GEV_RAC = new T.BufferGeometry(); GEV_RAC.setAttribute('position', new T.Float32BufferAttribute(V, 3)); GEV_RAC.setIndex(I); GEV_RAC.computeVertexNormals(); GEV_RAC.garde = true; }
  const g = new T.Group(), M = [gevMat(GEV_BRUN[0]), gevMat(GEV_BRUN[1])]; M.forEach((m) => { m.side = T.DoubleSide; }); const f = gevMat(GEV_BRUN[2]), B = []; for (let i = 0; i < 6; i++) { const b = new T.Group(), r = new T.Mesh(GEV_RAC, M[i % 2]); b.rotation.y = i / 6 * 6.283 + 0.2 * (i % 3); b.add(r); r.raycast = () => {}; if (i % 2) { const q = new T.Mesh(new T.OctahedronGeometry(0.11, 0), f); q.scale.set(1.5, 0.35, 0.8); q.position.set(0.52, 1.02, 0.12); q.rotation.z = 0.5; q.raycast = () => {}; b.add(q); } b.userData.h = 0.86 + 0.24 * ((i * 0.618) % 1); g.add(b); B.push(b); }
  scene.add(g); let t = 0; const k = c.mo ? Math.min(1.35, Math.max(1, c.mo.echelle || 1)) : 1; const fin = () => { scene.remove(g); M.concat(f).forEach((m) => m.dispose()); B.forEach((b) => { if (b.children[1]) b.children[1].geometry.dispose(); }); };
  effets.push((dt) => { t += dt; const vit = c.mo ? c.mo.etat === 'actif' : voleur && voleurCiblable(); if (!vit && t < dur - 0.2) t = dur - 0.2; if (t >= dur) { fin(); return true; } if (vit) { const p = gevPos(c); g.position.set(p.x, (c.mo ? c.mo.m.position.y : voleur.m.position.y) || 0, p.z); } B.forEach((b, i) => { const u = Math.min(1, Math.max(0, (t - i * 0.014) / 0.13)), e = u < 1 ? u * u * (3 - 2 * u) * 1.12 : 1 + 0.12 * Math.max(0, 1 - (t - 0.15) * 9), s = Math.min(1, (dur - t) / 0.2); b.scale.set(k, k * b.userData.h * e * s, k); b.position.y = -0.25 * (1 - s); }); });
}
function gevMotte(x, y, z, r, dur, quand) { /* une motte de terre soulevée */
  const g = new T.Group(), M = GEV_TERRE.map(gevMat), G0 = new T.DodecahedronGeometry(1, 0); [[0, 0, 0, 1, 1], [0.72, -0.05, 0.25, 0.44, 0], [-0.62, -0.05, 0.42, 0.38, 2], [-0.30, -0.05, -0.72, 0.42, 0], [0.42, -0.05, -0.62, 0.34, 2], [0.1, 0.32, 0.1, 0.42, 2]].forEach((p, i) => { const m = new T.Mesh(G0, M[p[4]]); m.position.set(p[0] * r, p[1] * r, p[2] * r); m.scale.set(p[3] * r, p[3] * r * (i ? 0.8 : 0.45), p[3] * r); m.rotation.y = i * 1.3; m.raycast = () => {}; g.add(m); });
  g.position.set(x, y, z); g.visible = false; scene.add(g); let t = -(quand || 0); effets.push((dt) => { t += dt; if (t < 0) return; g.visible = true; const e = Math.min(1, t / 0.10), s = Math.min(1, Math.max(0, (dur - t) / 0.3)); g.scale.set(0.6 + 0.4 * e, Math.max(0.01, e * s * (1 + 0.25 * Math.max(0, 1 - t * 6))), 0.6 + 0.4 * e); if (t >= dur) { scene.remove(g); G0.dispose(); M.forEach((m) => m.dispose()); return true; } });
}
const gevSolDe = (q) => { const c = caseIci(q.x, q.z); return c ? hauteurSol(q.x, q.z, c) : gev ? gev.y : 0; }; /* (la terrasse du pêcheur, les dalles et les ponts compris) */
/* --- l'Aimant : des anneaux courent du voleur à l'aimant, il glisse jusqu'aux pieds du robot, et il y reste collé, des éclairs plein les jambes --- */
const GEV_AIM = { tire: 0.26, colle: 0.8, pres: 1.05 };
function gevAnneaux(v, dur) { /* quatre anneaux, du voleur vers le bout de l'aimant, de plus en plus petits */
  const g = gevAnneaux.g || (gevAnneaux.g = new T.TorusGeometry(0.5, 0.075, 5, 18)), M = ['#ffffff', '#8ff2ff'].map((c) => new T.MeshBasicMaterial({ color: c, transparent: true, depthWrite: false })), G = gev, cib = v.mo || voleur, vit = () => (v.mo ? cib.etat === 'actif' : voleur === cib && voleurCiblable()), os = G.C.c.getObjectByName('mainD') || G.C.g, A = new T.Vector3(), B = new T.Vector3(), R = [0, 1, 2, 3].map((i) => { const m = new T.Mesh(g, M[i % 2]); m.raycast = () => {}; m.renderOrder = 7; m.visible = false; scene.add(m); return m; }); let t = 0;
  effets.push((dt) => { t += dt; if (!vit()) dur = Math.min(dur, t + 0.1); if (t >= dur || gev !== G) { R.forEach((m) => scene.remove(m)); M.forEach((m) => m.dispose()); return true; } os.getWorldPosition(A); B.copy(cib.m.position); B.y += 0.6;
    R.forEach((m, i) => { const u = (t - i * 0.075) / (dur - 0.24); m.visible = u > 0 && u < 1; if (!m.visible) return; m.position.lerpVectors(B, A, u * u * 0.6 + u * 0.4); m.lookAt(A); m.scale.setScalar(1 - 0.72 * u); }); M.forEach((m) => { m.opacity = Math.min(1, (dur - t) / 0.12); }); });
}
function gevEclairs(c, dur) { /* trois éclairs jaunes qui sautent autour de ses pieds tant qu'il est collé */
  const g = gevEclairs.g || (gevEclairs.g = (() => { const F = new T.Shape(); [[0.10, 0.5], [-0.17, 0.02], [-0.02, 0.02], [-0.12, -0.5], [0.19, 0.10], [0.03, 0.10], [0.20, 0.5]].forEach((p, i) => (i ? F.lineTo(...p) : F.moveTo(...p))); return new T.ShapeGeometry(F); })()), M = new T.MeshBasicMaterial({ color: '#ffe14d', side: T.DoubleSide }), B = [0, 1, 2].map(() => { const m = new T.Mesh(g, M); m.raycast = () => {}; m.renderOrder = 7; scene.add(m); return m; }); let t = 0;
  effets.push((dt) => { t += dt; const vit = c.mo ? c.mo.etat === 'actif' : voleur && voleurCiblable(); if (t > dur || !vit) { B.forEach((m) => scene.remove(m)); M.dispose(); return true; } const p = gevPos(c), y = (c.mo ? c.mo.m.position.y : voleur.m.position.y) || 0, k = Math.floor(t * 11);
    B.forEach((m, i) => { const a = i * 2.094 + k * 1.3; m.visible = (k + i) % 3 !== 0; m.position.set(p.x + Math.cos(a) * 0.5, y + 0.34 + 0.16 * ((k + i) % 2), p.z + Math.sin(a) * 0.5); m.quaternion.copy(camera.quaternion); m.scale.set((k + i) % 2 ? 0.62 : -0.62, 0.7, 1); }); }); }
const gevVoieLibre = (a, b) => { const n = Math.max(1, Math.ceil(gevLoin(a, b) / 0.3)); for (let i = 1; i < n; i++) { const c = caseIci(a.x + (b.x - a.x) * i / n, a.z + (b.z - a.z) * i / n); if (!praticable(c)) return false; } return true; }; /* (rien entre eux deux : ni mur ni bâtiment ; un champ ou une lanterne ne gênent pas) */
function gevTire(v, i, n) { /* il glisse jusqu'à ses pieds, devant lui, sans traverser un bâtiment (sinon il est seulement cloué sur place) */
  const v0 = v.mo ? null : voleur, mo = v.mo || (v0 && v0.m.position), G = gev; /* (le voleur seul, hors simu, vient aussi) */ if (!mo || gevLoin(mo, G) < GEV_AIM.pres + 0.15 || !gevVoieLibre(mo, G)) return; const a = G.ry + (i - (n - 1) / 2) * 0.75, D = GEV_AIM.pres, x1 = G.x + Math.sin(a) * D, z1 = G.z + Math.cos(a) * D, c = caseIci(x1, z1), ok = praticable(c) && gevVoieLibre(mo, { x: x1, z: z1 }), b = ok ? { x: x1, z: z1 } : (() => { const L = gevLoin(mo, G), k = D / L; return { x: G.x + (mo.x - G.x) * k, z: G.z + (mo.z - G.z) * k }; })(), x0 = mo.x, z0 = mo.z, c0 = combat; let t = 0;
  effets.push((dt) => { if (combat !== c0 || (v0 ? voleur !== v0 || !voleurCiblable() : mo.etat !== 'actif')) return true; t += dt; const u = Math.min(1, t / GEV_AIM.tire), e = u * u * (3 - 2 * u); mo.x = x0 + (b.x - x0) * e; mo.z = z0 + (b.z - z0) * e; if (u >= 1) { if (!v0) mo.cg = null; pouf(mo.x, (v0 || mo).m.position.y, mo.z, 0.9, '#8ff2ff'); return true; } }); }
/* --- le Piqué : elle se ramasse, monte en deux coups d'aile, choisit le plus chargé et fond dessus, les serres les premières ; le coup tombe à 0,50 s, comme le Tunnel. Le Grand-Duc reprend son élan sur le deuxième --- */
function gevPlumes(x, y, z, n) { /* des plumes qui retombent en se balançant */
  const g = gevPlumes.g || (gevPlumes.g = (() => { const F = new T.Shape(); [[0, -0.16], [0.055, -0.05], [0.062, 0.06], [0, 0.17], [-0.062, 0.06], [-0.055, -0.05]].forEach((p, i) => (i ? F.lineTo(...p) : F.moveTo(...p))); return new T.ShapeGeometry(F); })()), M = ['#a8663a', '#cf9257', '#fbe9c8'].map((c) => new T.MeshBasicMaterial({ color: c, side: T.DoubleSide, transparent: true })), L = []; for (let i = 0; i < n; i++) { const m = new T.Mesh(g, M[i % 3]), a = i / n * 6.283 + 0.7 * (i % 2); m.raycast = () => {}; scene.add(m); L.push({ m, a, d: 0.45 + 0.5 * ((i * 0.618) % 1), h: 0.8 + 0.6 * ((i * 0.37) % 1), g: i * 1.9, k: 0.9 + 0.5 * ((i * 0.53) % 1) }); }
  let t = 0; effets.push((dt) => { t += dt; if (t > 1.5) { L.forEach((q) => scene.remove(q.m)); M.forEach((m) => m.dispose()); return true; } const s = 1 - Math.pow(1 - Math.min(1, t / 0.45), 2); M.forEach((m) => { m.opacity = Math.min(1, (1.5 - t) / 0.35); });
    L.forEach((q) => { const b = Math.sin(t * 5 + q.g), haut = q.h * 1.9 * Math.min(1, t / 0.3) * (2 - Math.min(1, t / 0.3)) * 0.5, y1 = y + 0.5 + haut - Math.max(0, t - 0.3) * (0.95 + 0.2 * b * b); q.m.position.set(x + Math.cos(q.a) * q.d * s + 0.14 * b, Math.max(y + 0.05, y1), z + Math.sin(q.a) * q.d * s + 0.10 * b); q.m.rotation.set(-1.1 + 0.5 * b, q.a + t, 0.9 * b); q.m.scale.setScalar(q.k); }); }); }
const GEV_PIQ = { part: 0.12, haut: 0.33, coup: 0.50, suite: 0.27 };
function gevPique(dt) {
  const G = gev, X = G.pique; if (!X) return; X.t += dt; const t = X.t, sm = (a, b) => { const u = Math.max(0, Math.min(1, (t - a) / (b - a))); return u * u * (3 - 2 * u); }, vit = (v) => (v.mo ? v.mo.etat === 'actif' : voleur && voleurCiblable());
  if (t > GEV_PIQ.part && !X.V) { const V = combat ? gevVoleurs().filter((mo) => gevLoin(mo, G) < 11).sort((a, b) => (b.porte ? 1 : 0) - (a.porte ? 1 : 0) || gevLoin(a, G) - gevLoin(b, G)).slice(0, X.n).map((mo) => ({ mo })) : [X.c]; if (!V.length) { G.pique = null; G.bond = 0; return; } X.V = V; X.i = 0; X.d = { x: G.x, z: G.z, y: G.y, h: 0, t: GEV_PIQ.part, a: GEV_PIQ.coup }; pouf(G.x, G.y, G.z, 1.3, '#fffaf0'); }
  if (!X.V) return; const v = X.V[X.i], D = X.d;
  if (v) { if (vit(v)) { const q = gevPos(v); D.q = { x: q.x, z: q.z }; } const q = D.q || D, L = Math.hypot(q.x - D.x, q.z - D.z), k = Math.max(0, 1 - (0.30 + 0.35 * G.av) / (L || 1)), u = Math.max(0, Math.min(1, (t - D.t) / (D.a - D.t))), e = u * u * (3 - 2 * u), H = X.i ? 1.0 : Math.min(3, 1.7 + 0.12 * L); G.x = D.x + (q.x - D.x) * k * e; G.z = D.z + (q.z - D.z) * k * e; G.y = D.y + (gevSolDe(G) - D.y) * e; if (L > 0.2) gevTourner(Math.atan2(q.x - G.x, q.z - G.z), dt * 20);
    const m = X.i ? 0.45 : (GEV_PIQ.haut - D.t) / (D.a - D.t), bas = 0.22 * G.k; G.bond = u < m ? D.h + (H - D.h) * Math.sin(u / m * Math.PI / 2) : bas + (H - bas) * (1 - Math.pow((u - m) / (1 - m), 1.7)); /* (elle monte vite, tient un instant, et tombe de plus en plus vite) */
    if (u >= 1) { const p = gevPos(v); if (vit(v)) { gevFrappe(v, gevDeg(X.l), X.l, 1); gevPlumes(p.x, G.y, p.z, 6); gevOnde(p.x, gevSolDe(p), p.z, 1.15, '#fff3d6', 0.26); pouf(p.x, G.y + 0.1, p.z, 1.5, '#fffaf0'); } X.i++; if (X.V[X.i]) { X.d = { x: G.x, z: G.z, y: G.y, h: G.bond, t, a: t + GEV_PIQ.suite }; G.geste = G.C.jouer('pouvoir', { une: true, repart: true, de: GEV_PIQ.coup - GEV_PIQ.suite, fondu: 0.06 }) * 0.7; G.fige = true; } else { X.fin = t; X.h = G.bond; } }
    return; }
  G.bond = X.h * (1 - sm(X.fin + 0.10, X.fin + 0.36)); if (t > X.fin + 0.4) { G.pique = null; G.bond = 0; G.mord = 0.25; }
}
const GEV_POUVOIRS = {
  chouette(l, n, c) { gevCri(l, 9, () => {}, 1); const G = gev; G.coups.pop(); G.pique = { t: 0, l, n, c }; },
  robot(l, n) { gevCri(l, 0.31, () => { const G = gev; if (!G) return; const V = gevProches(n), d = gevDeg(l); gevOnde(G.x, G.y, G.z, 1.5, '#8ff2ff', 0.3); V.forEach((v, i) => { gevFrappe(v, Math.max(1, Math.round(d / 3)), l, GEV_AIM.tire + GEV_AIM.colle); gevAnneaux(v, 0.5); gevTire(v, i, V.length); gevEclairs(v, GEV_AIM.tire + GEV_AIM.colle); }); }); }, /* (un tiers de morsure : moins que le Hurlement, parce qu'il attire en plus) */
  loup(l, n) { gevCri(l, 0.31, () => { const G = gev; if (!G) return; const V = gevProches(n), d = gevDeg(l); gevOnde(G.x, G.y, G.z, 5, LIGNEES.loup.teinte, 0.45); gevOnde(G.x, G.y, G.z, 3.4, '#e2fff4', 0.38); V.forEach((c) => { gevFrappe(c, Math.max(1, Math.round(d * 0.5)), l, 0.8); gevFeuSur(c, 0.8, LIGNEES.loup.feu); }); }); },
  oeuf(l, n, c) { gevCri(l, 0.20, () => gevCrache(l, n, c)); /* (il vise le côté où il y en a le plus, et ne le lâche plus) */
    const G = gev, P = gevVoleurs().filter((mo) => gevLoin(mo, G) < GEV_CONE.R), D = (mo) => Math.atan2(mo.x - G.x, mo.z - G.z), ec = (a, b) => Math.abs(Math.atan2(Math.sin(a - b), Math.cos(a - b))); let mieux = null, k = 0; P.forEach((mo) => { const a = D(mo), m = P.filter((x) => ec(D(x), a) < GEV_CONE.a * 0.9).length + (c.mo === mo ? 0.5 : 0); if (m > k) { k = m; mieux = mo; } }); G.vise = mieux || gevPos(c); /* (le voleur lui-même : il le suit des yeux jusqu'au souffle, puis ne bouge plus) */ },
  gelee(l, n) { gevCri(l, 0.31, () => { const G = gev; if (!G) return; const V = gevProches(n), d = gevDeg(l), C = GEV_GELEES[G.s - 1]; gevFlaque(G.x, G.y, G.z, 2.7, C, 2.2); pouf(G.x, G.y, G.z, 1.6, C[1]); V.forEach((v) => { gevFrappe(v, Math.max(1, Math.round(d * 0.5)), l, v.mo ? 0 : 1); if (v.mo) { v.mo.lent = Math.max(v.mo.lent || 0, 2); gevColle(v.mo, C); } }); }); },
  bois(l, n, c) { gevCri(l, 0.31, () => { const G = gev; if (!G) return; const d = gevDeg(l), V = combat ? gevVoleurs().filter((mo) => gevLoin(mo, G) < 10).sort((a, b) => (b.porte ? 1 : 0) - (a.porte ? 1 : 0) || gevLoin(a, G) - gevLoin(b, G)).slice(0, n).map((mo) => ({ mo })) : [c]; gevOnde(G.x, G.y, G.z, 1.8, '#9bd35a', 0.3); V.forEach((v) => { gevFrappe(v, Math.max(1, Math.round(d * 0.6)), l, 1.4); gevRacines(v, 1.4); }); }); },
  chat(l) { const mo = gevLePlusLoin(), G = gev; if (!mo) return; gevCri(l, 9, () => {}, 1.1); G.coups.pop(); G.fige = false; G.saut = { t: 0, mo, x: G.x, z: G.z, y: G.y }; }, /* (il se ramasse, il vole, il retombe dessus : gevBond) */
  chien(l, n, c) { gevCri(l, 0.17, () => { if (gev) gevFrappe(c, gevDeg(l), l, 1.5); }, 1.1); const G = gev; G.vise = c.mo || null; G.coups.push({ t: 0.82, f: () => { if (gev) gevFrappe(c, gevDeg(l), l); } }); }, /* (les mâchoires se ferment, il secoue, il mord encore : les deux morsures qu'il donnait avant dans le même temps) */
  taupe(l, n, c) { gevCri(l, 0.5, () => {}); const G = gev; G.coups.pop(); G.tun = { t: 0, l, n, c, x: G.x, z: G.z }; }
};
const GEV_GELEES = [['#2b7fd6', '#4fb0ff', '#c9ecff'], ['#2f9f6d', '#52e0a0', '#d8ffe9'], ['#d9445c', '#ff6f83', '#ffd9de']]; /* (sa flaque a la couleur de son dernier étage) */
function gevColle(mo, C) { /* un peu de gelée reste sous ses pieds tant qu'il est englué */
  const m = new T.Mesh(gevRond(20, 0.62, mo.x), new T.MeshBasicMaterial({ color: C[1], transparent: true, opacity: 0.9, depthWrite: false, polygonOffset: true, polygonOffsetFactor: -6 })); m.rotation.x = -Math.PI / 2; m.renderOrder = 8; m.raycast = () => {}; scene.add(m); let t = 0; effets.push((dt) => { t += dt; if (t > 3 || !combat || mo.etat !== 'actif' || !(mo.lent > 0)) { jeter(m); return true; } m.position.set(mo.x, mo.m.position.y + 0.075, mo.z); m.scale.setScalar(Math.min(1, 0.3 + mo.lent * 2)); }); }
function gevTunnel(dt) { /* il creuse (0,26 s), il s'enfonce, la terre se soulève jusqu'au voleur, il en jaillit (0,50 s) : le coup tombe quand il sort */
  const G = gev, X = G.tun; if (!X) { G.sous = 0; return; } X.t += dt; const t = X.t;
  if (t > 0.10 && !X.a) { X.a = 1; gevMotte(X.x + Math.sin(G.ry) * 0.5, G.y, X.z + Math.cos(G.ry) * 0.5, 0.42 * G.k, 1.5); pouf(X.x + Math.sin(G.ry) * 0.4, G.y, X.z + Math.cos(G.ry) * 0.4, 0.9, GEV_TERRE[2]); }
  if (t > 0.42 && !X.b) { X.b = 1; const V = combat ? gevVoleurs().sort((a, b) => gevLoin(b, G) - gevLoin(a, G)).filter((mo) => gevLoin(mo, G) < 14).slice(0, X.n).map((mo) => ({ mo })) : [X.c]; if (!V.length) { G.tun = null; G.sous = 0; return; } X.V = V; const q = gevPos(V[0]), D = gevLoin(q, G) || 1, k = Math.max(0, 1 - 0.75 / D), nx = G.x + (q.x - G.x) * k, nz = G.z + (q.z - G.z) * k, m = Math.min(7, Math.floor(D / 0.9));
    for (let i = 1; i <= m; i++) { const u = i / (m + 1), x = X.x + (nx - X.x) * u, z = X.z + (nz - X.z) * u; gevMotte(x, gevSolDe({ x, z }), z, 0.26 + 0.05 * (i % 2), 1.1, u * 0.08); }
    G.ry = Math.atan2(q.x - G.x, q.z - G.z); G.x = nx; G.z = nz; G.y = gevSolDe(G); }
  if (t > 0.50 && !X.d) { X.d = 1; const l = X.l, d = gevDeg(l); G.geste = G.C.jouer('griffe', { une: true, repart: true, fondu: 0, vit: 1.1 }); G.mord = 0.35; G.fige = true; gevMotte(G.x, G.y, G.z, 0.55 * G.k, 1.4); pouf(G.x, G.y, G.z, 1.7, GEV_TERRE[2]);
    X.V.forEach((v, i) => { gevFrappe(v, d, l, 1); if (i) { const p = gevPos(v), y = gevSolDe(p); gevMotte(p.x, y, p.z, 0.6, 1.2); pouf(p.x, y, p.z, 1.3, GEV_TERRE[2]); } }); }
  const e = (a, b) => { const u = Math.max(0, Math.min(1, (t - a) / (b - a))); return u * u * (3 - 2 * u); }; G.sous = e(0.24, 0.42) * (1 - e(0.47, 0.58)); G.bond = t > 0.5 && t < 0.86 ? 0.55 * G.k * Math.sin(Math.PI * (t - 0.5) / 0.36) : 0; if (t > 0.9) { G.tun = null; G.sous = 0; G.bond = 0; }
}
/* au calme : un tour, une pause, une sieste ; il vient te voir quand il n'a pas eu sa caresse */
/* devant sa maison, un peu plus loin quand il est grand : sa queue et ses ailes ne rentrent pas dans le tonneau */
const GEV_DOS = { loup: [0, 0, 0.42], oeuf: [0, 0.15, 0.65], taupe: [0, 0.1, 0.2], chat: [0, 0.1, 0.55], chien: [0, 0.15, 0.6], bois: [0, 0.1, 0.4], gelee: [0.1, 0.2, 0.38], robot: [0, 0.1, 0.35], chouette: [0, 0.1, 0.45] };
/* un jeune ou un adulte ne reste pas planté entre le perso et la caméra : ses bois ou ses ailes le cacheraient */
function gevCouvre(x, z) { const p = paysanMesh && paysanMesh.position; if (!p || !gev || gev.s < 2) return false; let ux = camera.position.x - p.x, uz = camera.position.z - p.z; const n = Math.hypot(ux, uz) || 1; ux /= n; uz /= n; const dx = x - p.x, dz = z - p.z, av = dx * ux + dz * uz; return av > 0.35 && av < 3.4 && Math.abs(dx * uz - dz * ux) < 1.1; }
function gevPorche() { const p = porcheGardien(), a = gevActif(), d = a ? (GEV_DOS[a] || [0, 0, 0])[gevForme(a) - 1] : 0; if (!d) return p; const x = p.x + Math.sin(p.ry) * d, z = p.z + Math.cos(p.ry) * d, c = caseIci(x, z); return c && c === p.c ? { x, y: p.y, z, ry: p.ry, c } : p; }
function gevCalme(dt, s, l) {
  if (window.VIE_GARDIEN && window.VIE_GARDIEN.calme(dt, l, gevFiche(l))) return; /* (sa vie : jeux, pluie, faim, scènes avec toi) */
  const G = gev, C = G.C, L = LIGNEES[l], F = gevFiche(l), pp = paysanMesh && paysanMesh.position, dp = pp ? gevLoin(pp, G) : 99; G.t -= dt;
  if (G.etat === 'scene') { if (G.t > 0) { if (G.vers) gevTourner(Math.atan2(G.vers.x - G.x, G.vers.z - G.z), dt * 7); return; } G.etat = 'pause'; G.t = 3; G.vers = null; }
  if (G.etat === 'retour') { const p = gevPorche(); G.chemin = gevChemin(p.c, p); G.etat = 'marche'; G.fin = 'dort'; }
  if (G.etat === 'pause' || G.etat === 'dort') {
    if (G.etat === 'dort') { C.jouer('dort', { fondu: 0.5 }); if (dp < 1.6) { G.etat = 'pause'; G.t = 3; } } else { if (!G.pivote) C.jouer(dp < 3 ? 'repos' : 'assis', { fondu: 0.35 }); if (dp < 4 && pp) { let a = Math.atan2(pp.x - G.x, pp.z - G.z) - G.ry; a = Math.atan2(Math.sin(a), Math.cos(a)); C.regard = Math.max(-0.75, Math.min(0.75, a)); gevPivote(G.ry + a, dt, 1.3); } else G.pivote = false; }
    if (G.t > 0 && !(G.etat === 'pause' && G.t < 60 && gevCouvre(G.x, G.z))) return; const c = paysanMesh && paysanMesh.userData.cellule;
    if (F.caresse !== cleJour() && c && dp < 9 && dp > 2 && PASSABLE[c.type] && c.type !== 'champ' && Math.random() < 0.45) { const cm = Math.atan2(camera.position.z - pp.z, camera.position.x - pp.x), a = cm + (Math.random() < 0.5 ? 1 : -1) * (1.5 + Math.random() * 0.6), D = 0.8 + 0.35 * G.s; /* (à côté de lui, jamais entre lui et la caméra) */ G.chemin = gevChemin(c, { x: pp.x + Math.cos(a) * D, y: posCase(c).y, z: pp.z + Math.sin(a) * D }); G.etat = 'marche'; G.presse = true; G.fin = ''; return; }
    if (Math.random() < (gevNuit() > 0.5 ? 0.65 : 0.3)) { G.etat = 'retour'; return; }
    const o = blocBati('niche'); if (!o) return; const P = S_.cases.filter((x) => PASSABLE[x.type] && x.type !== 'champ' && gevLoin(posCase(x), o) <= 3.4 * S && !gevCouvre(posCase(x).x, posCase(x).z) && !(S_.sauvage && S_.sauvage.id === x.id)), x = P.length ? hasard(P) : null; if (!x) { G.t = 4; return; }
    const q = posCase(x); G.chemin = gevChemin(x, { x: q.x + (Math.random() - 0.5) * GEV.ecart[G.s - 1] * 1.6, y: q.y, z: q.z + (Math.random() - 0.5) * GEV.ecart[G.s - 1] * 1.6 }); G.etat = 'marche'; G.fin = ''; G.presse = Math.random() < 0.18; return;
  }
  const p = G.chemin && G.chemin[0]; if (!p) { if (G.fin === 'dort' && Math.random() < 0.7) { G.etat = 'dort'; G.t = 12 + Math.random() * 14; const h = gevPorche(); G.ryFin = h.ry; } else { G.etat = 'pause'; G.t = 4 + Math.random() * 7; } G.presse = false; return; }
  if (gevPas(p, dt, G.presse ? gevGalop() : gevPromenade(), G.chemin.length > 1)) { G.chemin.shift(); if (!G.chemin.length && p.y !== undefined) G.y = p.y; } G.y += (gevSolDe(G) - G.y) * Math.min(1, dt * 14);
}
/* un petit moment à lui sur la ferme : il mange, il se laisse caresser ; quand c'est possible, la scène se joue avec ton perso (29zzzzw-vie-gardiens.js) */
const gevVie = (quoi) => { try { return !!window.VIE_GARDIEN && window.VIE_GARDIEN.scene(quoi); } catch (e) { console.warn('scène du gardien', e); return false; } };
function gevScene(nom, duree, vers) { const G = gev; if (!G || !G.C.g.visible || G.eveil || lieu !== 'ferme') return false; G.etat = 'scene'; G.chemin = null; G.vers = vers || null; const d = G.C.jouer(nom, { une: !duree, repart: true, fondu: 0.2 }); G.t = duree || d; return true; }
function gevGamelle(id, duree) { /* ce qu'il mange, posé devant lui, qui diminue */
  const G = gev, sp = new T.Sprite(new T.SpriteMaterial({ map: new T.TextureLoader().load('assets/icones/' + id + '.png?v=' + VERSION_MODELES), transparent: true })); sp.raycast = () => {}; scene.add(sp); let t = 0; const L0 = G.C.h * gevEch(G.l) * (0.62 + 0.05 * G.s);
  effets.push((dt) => { t += dt; if (t > duree || !gev || gev !== G) { scene.remove(sp); sp.material.map.dispose(); sp.material.dispose(); return true; } const k = 0.42 * (1 - 0.75 * Math.floor(t / duree * 4) / 4); sp.scale.set(k, k, 1); sp.position.set(G.x + Math.sin(G.ry) * L0, G.y + k * 0.42, G.z + Math.cos(G.ry) * L0); }); }

/* ---------- l'expérience, les repas, la caresse ---------- */
function gevGagner(l, quoi, n) {
  const F = gevFiche(l); if (!F || F.s >= 3) return 0; let x = quoi === 'repas' ? GEV.xpRepas * gevHeures(l) / 24 : /* (un Bouftou tient 48 h : il compte double) */ quoi === 'caresse' ? GEV.xpCaresse : GEV.xpVoleur * n;
  if (quoi === 'voleur') { const j = cleJour(); if (F.jv !== j) { F.jv = j; F.nv = 0; } x = Math.min(x, GEV.maxVoleurs - (F.nv || 0)); if (x <= 0) return 0; F.nv = (F.nv || 0) + x; }
  const av = gevPeutGrandir(l); if (F.s < 3) F.xp += x; if (F.s < 3 && !av && gevPeutGrandir(l)) { toast(gevNom(l) + ' peut grandir ! Touche son coin de jeu.', 'or'); son('niveau'); }
  if (F.s < 3 && gev && gev.l === l && gev.C.g.visible) setTimeout(() => { if (gev) gainFlottant('+' + x + ' pour ' + gevNom(l), gev.x, gev.y + 1.3, gev.z, null, 'gain-xp'); }, quoi === 'repas' ? 700 : 300);
  sauver(); return x;
}
function gevNourrir(l, i) {
  const F = gevFiche(l), M = LIGNEES[l].mange[i || 0], R = M && PAR_ID[M[0]]; if (!F || !R) return; const G = S_.grange || {};
  if (gevRepas(F, l) >= GEV.reserve) { toast(gevNom(l) + ' a assez mangé pour l’instant.'); return; } if ((G[M[0]] || 0) < M[1]) { toast('Il te faut ' + M[1] + ' ' + gevPluriel(R, M[1]) + ' dans ta grange.', 'alerte'); return; }
  const t = Date.now(), d = gevRepasMs(l), affame = gevFaim(F); G[M[0]] -= M[1]; F.rassasie = Math.min(Math.max(t, F.rassasie) + d, t + GEV.reserve * d); son('nourri'); compter('repasGardien');
  if (affame && gev && gev.l === l) { gev.etat = 'pause'; gev.t = 1; gev.C.g.visible = true; } if (gevActif() === l && !gevVie('repas') && gevScene('mange', 3.4)) gevGamelle(M[0], 3.2);
  gevGagner(l, 'repas'); toast(gevNom(l) + ' a mangé : de quoi tenir ' + GEV.heures + ' h de plus.', 'or'); rendreGrange(); rendreHaut(); sauver(); if (GEVP.C && modaleOuverte === 'gardien') gevGesteScene('mange', 3.2); if (modaleOuverte === 'gardien') gevOuvrir(l, true);
}
const gevPluriel = (R, n) => (n > 1 ? R.nom.replace(/^(\S+)/, (m) => (/[sxz]$/i.test(m) ? m : m + 's')) : R.nom);
function gevCaresser(l) {
  const F = gevFiche(l); if (!F) return; if (gevFaim(F)) { if (modaleOuverte !== 'gardien') gevOuvrir(l); return; } /* (il a faim : le toucher ouvre ses repas) */ if (gev && gev.eveil) return; /* (en pleine VSA, il a mieux à faire) */
  const pp = paysanMesh && paysanMesh.position, neuf = F.caresse !== cleJour(); if (!gevVie('caresse') && gevScene('caresse', 0, pp)) for (let k = 0; k < 3; k++) setTimeout(() => { if (gev) chiffre('♥', new T.Vector3(gev.x, gev.y + 0.9 + k * 0.12, gev.z), 'butin'); }, 250 + k * 220);
  if (GEVP.C && modaleOuverte === 'gardien') gevGesteScene('caresse'); toast(gevNom(l) + ' ' + hasard(LIGNEES[l].caresses)); compter('caresses'); son('clic'); if (neuf) { F.caresse = cleJour(); gevGagner(l, 'caresse'); } sauver(); if (modaleOuverte === 'gardien') gevOuvrir(l, true);
}

/* ---------- en avoir un, en changer ---------- */
function gevRecevoir(l, d_ou) { /* il arrive au premier stade, un repas dans le ventre */
  const E = gevEtat(); if (E.L[l] || !LIGNEES[l] || LIGNEES[l].maison) return false; E.L[l] = { s: 1, xp: 0, nom: '', depuis: secReel(), rassasie: Date.now() + gevRepasMs(l), repos: Date.now(), ou: d_ou }; sauver(); return true; }
function gevChoisir(l) { /* l : une lignée, ou null pour rendre la maison à Newton (ou Masdog) ; au repos, un gardien n'a pas faim */
  if (combat) { toast('Finis ton combat d’abord.', 'alerte'); return false; } const E = gevEtat(), t = Date.now(); if (l && (!E.L[l] || !S_.gardien)) return false; if ((E.actif || null) === (l || null)) return true;
  if (E.actif && E.L[E.actif]) E.L[E.actif].repos = t; else E.reposMaison = t;
  if (l) { const F = E.L[l]; if (F.repos) { F.rassasie += t - F.repos; delete F.repos; } } else if (E.reposMaison) { S_.gardien.rassasie = Math.min(S_.gardien.rassasie + (t - E.reposMaison), t + RESERVE_GARDIEN * dureeRepasGardien(gardienDe())); delete E.reposMaison; }
  E.actif = l || null; gevRetirer(); if (l) { retirerGardien(); } pancartesT = 0; sauver(); rendreHaut(); return true;
}
function gevHasard(l) { const E = gevEtat(), X = GEV_CHANCES[l]; if (E.L[l] || !gevPret(l, 1)) return; E.trouve[l] = (E.trouve[l] || 0) + 1; if (Math.random() < X.p || E.trouve[l] >= X.sur) { gevRecevoir(l, 'jeu'); GEVP.aVoir = l; } }
const gevPeutTrouver = () => gevIci() && !MODE_TEST && !!S_.gardien && niveau(S_.xp) >= NIV_GARDIEN;
{ const fv = finVague; finVague = function (gagne, fuite) { const c = combat, bon = c && !c.fin && !c.arene, raid = bon && c.raid, n0 = raid ? c.tues || 0 : 0, r = fv.apply(this, arguments);
    try { if (bon && gevIci()) { const l = gevActif(); if (raid && l && n0) gevGagner(l, 'voleur', n0); if (!raid && gagne && !fuite && gevPeutTrouver()) { gevHasard('loup'); } } } catch (e) { console.warn('gardiens', e); } return r; }; }
{ const cp = compter; compter = function (cle) { const r = cp.apply(this, arguments); try { if ((cle === 'croisements' || cle === 'fusions') && gevPeutTrouver()) gevHasard('gelee'); } catch (e) { console.warn('gardiens', e); } return r; }; }
{ const rc = ACTIONS.recolter; ACTIONS.recolter = function (p) { const r = rc.apply(this, arguments); try { if (gevPeutTrouver()) gevHasard('bois'); } catch (e) { console.warn('gardiens', e); } return r; }; }

/* ---------- les prises dans le gardien d'origine (14c) ---------- */
{ const m0 = majGardien; majGardien = function (dt, s) { if (GEVP.aVoir && !modaleOuverte && !combat && lieu === 'ferme') { const l = GEVP.aVoir; GEVP.aVoir = null; gevArrivee(l); } if (!gevActif()) { if (gev) gevRetirer(); return m0(dt, s); } return majGardienEvo(dt, s); }; }
{ const f0 = creerGardien; creerGardien = function () { if (gevActif()) return; return f0.apply(this, arguments); }; }
{ const f0 = retirerGardien; retirerGardien = function () { if (gard && gard.evo) { gard = null; return; } return f0.apply(this, arguments); }; }
{ const f0 = caresserGardien; caresserGardien = function () { const l = gevActif(); return l ? gevCaresser(l) : f0.apply(this, arguments); }; }
{ const f0 = ouvrirGardien; ouvrirGardien = function () { const l = gevActif(); if (l) { gevOuvrir(l); return; } return f0.apply(this, arguments); }; }
{ const f0 = chargerGardien; let maison = null; chargerGardien = function () { /* (avec leurs trois formes, l'ancien modèle ne sert plus : seule la maison se charge) */
    const l = gevMaison(), G = l && GARDIENS[l]; if (!l) return f0.apply(this, arguments); if (MODELES.maisonGardien) return Promise.resolve();
    return maison || (maison = chargerGlb('assets/modeles/jeu/niches.glb?v=' + VERSION_MODELES).then((sn) => { maison = null; versToon(sn, { normales: 0.012, sansContour: SC_BATI }); MODELES.maisonGardien = gabaritEchelle(sn, G.maison, 2 * ECHELLE_GARDIEN, new T.Vector3(0, 0, 0)); if (S_.cases.some((c) => c.type === 'niche')) construireBatiments(); }).catch(() => { maison = null; })); }; }
if (typeof chargerArmureGardien === 'function') { const f0 = chargerArmureGardien; chargerArmureGardien = function () { if (gevMaison()) return; /* (gevArmer s'en charge) */ return f0.apply(this, arguments); }; }
{ const f0 = adopterGardien; adopterGardien = function () { const avant = S_.gardien, r = f0.apply(this, arguments); if (!avant && S_.gardien && gevIci()) { S_.gardien.s = 1; S_.gardien.xp = 0; sauver(); gevArrivee(S_.gardien.type); } return r; }; } /* (un nouveau venu arrive petit) */
{ const f0 = nourrirGardien; nourrirGardien = function () { const l = gevMaison(), F = l && gevFiche(l); if (!F) return f0.apply(this, arguments); const t0 = F.rassasie, affame = gevFaim(F), noir = l === 'chien' && (S_.bouftous[+arguments[0]] || {}).noir, t1 = toast; if (l === 'chien') toast = (m, c) => t1(String(m).replace(/^Masdog emporte (.+) dans [^.]+\. /, 'Tu lances une côtelette à Masdog : adieu $1. '), c); /* (la scène : 29zzzzw) */ try { f0.apply(this, arguments); } finally { toast = t1; } if (F.rassasie === t0) return;
    if (gevActif() === l) { if (affame && gev && gev.l === l) { gev.etat = 'pause'; gev.t = 1; gev.C.g.visible = true; } if (!gevVie('repas') && gevScene('mange', 3.4)) gevGamelle(l === 'chat' ? 'tofu' : noir ? 'bouftou-noir' : 'bouftou', 3.2); }
    gevGagner(l, 'repas'); if (GEVP.C && modaleOuverte === 'gardien') gevGesteScene('mange', 3.2); if (modaleOuverte === 'gardien') gevOuvrir(l, true); }; }
['chat', 'chien'].forEach((l) => { const G = GARDIENS[l], a = G.ico, b = G.icoVsa; Object.defineProperty(G, 'ico', { get: () => (gevIci() ? 'gardien-' + l + '2' : a) }); Object.defineProperty(G, 'icoVsa', { get: () => (gevIci() ? 'gardien-' + l + '3' : b) }); }); /* (ses nouvelles images partout où l'ancienne se montrait) */
{ const f0 = artGardien; artGardien = function () { const l = gevActif(); if (!l) return f0.apply(this, arguments); const F = gevFiche(l);
    return '<div class="amel"><img class="a-ico" src="' + gevIco(l, gevVue(l)) + '" alt=""><h3>Gardien de la ferme</h3>' + crans(0, 0, LIGNEES[l].noms[gevVue(l) - 1]) + '<p class="a-desc">' + echapper(gevNom(l)) + ' garde ta ferme. ' + (gevFaim(F) ? gevE(l, 'Il a faim : il', 'Elle a faim : elle') + ' attend devant son écuelle.' : gevE(l, 'Rassasié, ', 'Rassasiée, ') + gevRepas(F, l) + ' repas d’avance.') + '</p><div class="a-achat"><button class="btn" data-gardien="voir">Voir ' + echapper(gevNom(l)) + '</button></div></div>'; }; }
{ const P = PANCARTES.find((x) => x[0] === 'niche'); if (P) { const f0 = P[1]; P[1] = () => { const r = f0(), l = gevActif(); if (r && l) r[1] = gevNom(l); return r; }; } }

/* ---------- le portrait en 3D (un seul rendu, rendu à la carte graphique dès que la fenêtre se ferme) ---------- */
const GEVP = { r: null, sc: null, cam: null, can: null, C: null, cle: '', a: -0.5, t: 0, w: 0, h: 0, aVoir: null, evo: null };
function gevpPret() {
  if (GEVP.r) return; const can = GEVP.can = document.createElement('canvas'); can.className = 'gev-canvas'; GEVP.r = new T.WebGLRenderer({ canvas: can, alpha: true, antialias: true }); GEVP.r.setClearColor(0x000000, 0); GEVP.r.outputEncoding = rendu.outputEncoding; GEVP.r.toneMapping = rendu.toneMapping; GEVP.r.toneMappingExposure = rendu.toneMappingExposure;
  GEVP.sc = new T.Scene(); GEVP.sc.add(new T.HemisphereLight('#fff6e0', '#8aa6c0', 0.5)); const d = new T.DirectionalLight('#ffe9c4', 0.75); d.position.set(-6, 9, 9); GEVP.sc.add(d); GEVP.cam = new T.PerspectiveCamera(22, 1, 0.05, 100);
  const So = GEVP.socle = new T.Group(), rond = (r1, r2, h, y, c) => { const m = new T.Mesh(new T.CylinderGeometry(r1, r2, h, 44), new T.MeshToonMaterial({ color: c, gradientMap: grad })); m.position.y = y; So.add(m); }; rond(1, 1.03, 0.1, -0.05, '#6fae45'); rond(1.03, 1.10, 0.09, -0.145, '#8a5a30'); rond(1.10, 1.02, 0.16, -0.27, '#6b4222');
  const om = new T.Mesh(new T.CircleGeometry(1, 40), new T.MeshBasicMaterial({ color: '#2a4a1a', transparent: true, opacity: 0.45, depthWrite: false })); om.rotation.x = -Math.PI / 2; om.position.y = 0.004; So.add(om); GEVP.om = om; GEVP.sc.add(So);
  can.addEventListener('pointerdown', (e) => { if (GEVP.evo) return; e.preventDefault(); try { can.setPointerCapture(e.pointerId); } catch (er) { /* rien */ } let x0 = e.clientX; GEVP.libre = true; const b = (ev) => { GEVP.a += (ev.clientX - x0) * 0.013; x0 = ev.clientX; }, f = () => { can.removeEventListener('pointermove', b); can.removeEventListener('pointerup', f); can.removeEventListener('pointercancel', f); }; can.addEventListener('pointermove', b); can.addEventListener('pointerup', f); can.addEventListener('pointercancel', f); });
}
function gevpFermer() { if (!GEVP.r) return; if (GEVP.C) GEVP.C.jeter(); if (GEVP.D) GEVP.D.jeter(); GEVP.socle.traverse((o) => { if (o.isMesh) { o.geometry.dispose(); o.material.dispose(); } }); GEVP.r.dispose(); GEVP.r.forceContextLoss(); GEVP.can.remove(); Object.assign(GEVP, { r: null, sc: null, cam: null, can: null, C: null, D: null, socle: null, cle: '', evo: null, vit: false, libre: false, w: 0, h: 0, cad: null });
  gevOublier(gevGarder(gevActif())); }
function gevpMontrer(l, s) { const cle = l + s; if (GEVP.cle === cle) return; GEVP.cle = cle; GEVP.libre = false; GEVP.a = -0.5; if (GEVP.C) { GEVP.C.jeter(); GEVP.C = null; } gevCharger(l, s).then((K) => { if (GEVP.cle !== cle || !GEVP.sc) return; const C = GEVP.C = gevCorps(K, l, s); C.g.scale.setScalar(1); GEVP.sc.add(C.g); GEVP.cad = gevCadre(K); C.jouer('repos', { fondu: 0 }); }).catch(() => { if (GEVP.cle === cle) GEVP.cle = ''; }); }
const gevCadre = (K) => ({ h: K.b.max.y, r: Math.max(Math.hypot(Math.max(-K.b.min.x, K.b.max.x), Math.max(-K.b.min.z, K.b.max.z)) * 0.88, K.b.max.y * 0.5) });
let gevGesteFin = 0; function gevGesteScene(n, duree) { if (!GEVP.C) return; const d = GEVP.C.jouer(n, { une: !duree, repart: true }); gevGesteFin = GEVP.t + (duree || d); }
function gevpImage(dt) {
  const can = GEVP.can, W = can.clientWidth, H = can.clientHeight; if (!W || !H) return; if (GEVP.w !== W || GEVP.h !== H) { GEVP.w = W; GEVP.h = H; GEVP.r.setPixelRatio(Math.min(2, window.devicePixelRatio || 1)); GEVP.r.setSize(W, H, false); GEVP.cam.aspect = W / H; GEVP.cam.updateProjectionMatrix(); }
  GEVP.t += dt; const C = GEVP.C, K = GEVP.cad; if (GEVP.evo) GEVP.evo(dt); if (gevGesteFin && GEVP.t > gevGesteFin && C) { gevGesteFin = 0; C.jouer('repos', { fondu: 0.3 }); }
  if (!C || !GEVP.cad) { GEVP.socle.visible = false; GEVP.r.render(GEVP.sc, GEVP.cam); return; } GEVP.socle.visible = true;
  if (!GEVP.libre && !GEVP.evo) GEVP.a += (-0.55 + Math.sin(GEVP.t * 0.5) * 0.28 - GEVP.a) * Math.min(1, dt * 3); /* (toujours de trois quarts : de face, un dragon ou un cerf n’est qu’un trait) */ const vue = GEVP.vue || K, r = vue.r; C.g.rotation.y = GEVP.a; C.maj(dt); if (GEVP.D) { GEVP.D.g.rotation.y = GEVP.a; GEVP.D.maj(dt); }
  GEVP.socle.scale.set(r, Math.max(0.5, r * 0.7), r); GEVP.om.scale.set(0.62, 0.62, 1); const bas = -0.32 * GEVP.socle.scale.y, haut = vue.h * 1.06, inc = 0.19, t11 = Math.tan(11 * Math.PI / 180), hv = (haut - bas) * Math.cos(inc) + 2.1 * r * Math.sin(inc), d = Math.max(hv * 1.06 / (2 * t11), 2.3 * r / (2 * t11 * GEVP.cam.aspect)) + r * 0.3, cy = (haut + bas) / 2;
  GEVP.cam.position.set(0, cy + Math.sin(inc) * d, Math.cos(inc) * d); GEVP.cam.lookAt(0, cy, 0); GEVP.r.render(GEVP.sc, GEVP.cam);
}
const GEVP_FENETRES = ['gardien', 'gardien-evolution', 'gardien-arrivee'];
function gevpTourner() { if (GEVP.vit) return; GEVP.vit = true; let t0 = performance.now(); const tic = (t) => { if (!GEVP.r) { GEVP.vit = false; return; } if (!GEVP_FENETRES.includes(modaleOuverte) || !GEVP.can.isConnected) { GEVP.vit = false; if (!GEVP.can.isConnected || !GEVP_FENETRES.includes(modaleOuverte)) gevpFermer(); return; } requestAnimationFrame(tic); if (t - t0 < 28) return; const dt = Math.min(0.08, (t - t0) / 1000); t0 = t; try { gevpImage(dt); } catch (e) { if (!GEVP.dit) { GEVP.dit = 1; console.warn('gardiens', e); } } }; requestAnimationFrame(tic); }
function gevpPoser(boite, l, s) { gevpPret(); boite.insertBefore(GEVP.can, boite.firstChild); GEVP.w = 0; if (l) gevpMontrer(l, s); gevpTourner(); }

/* ---------- la fenêtre ---------- */
const GEVF = { onglet: 'lui', nomme: false };
/* ce que l'âge adulte change, en une ligne visible sans rien ouvrir (31/12/2026, « faudrait mieux l'expliquer », Mathieu) : Newton et Masdog se transforment, les autres mordent plus fort et prennent plus de voleurs */
const gevAdulte = (l) => { const L = LIGNEES[l], F = gevFiche(l), s = F ? F.s : 1, n = L.combien[2], il = gevE(l, 'il', 'elle', 3); return '<p class="gev-adulte">' + nbs(L.maison ? (s >= 3 ? 'Adulte : ' : 'Adulte, ') + 'il se transforme ' + L.seTransforme + ' dès qu’un voleur de VSA arrive.' : s >= 3 ? 'Adulte : sa morsure est au plus fort et son pouvoir touche ' + n + ' voleurs.' : 'Adulte, ' + il + ' mordra plus fort' + (n > L.combien[s - 1] ? ' et son pouvoir touchera ' + n + ' voleurs.' : '.')) + '</p>'; };
const gevBarre = (l) => { const F = gevFiche(l), s = F.s, a = GEV.seuils[s - 1], b = GEV.seuils[Math.min(2, s)], x = s >= 3 ? 1 : Math.max(0, Math.min(1, (F.xp - a) / (b - a))), L = LIGNEES[l];
  const reste = Math.max(0, b - F.xp), phrase = s >= 3 ? (L.maison ? 'Touche l’allure qu’il garde sur la ferme.' : gevE(l, 'Il', 'Elle') + ' a fini de grandir.') : gevPeutGrandir(l) ? gevE(l, 'Il est prêt', 'Elle est prête') + ' à grandir !' : F.xp >= b ? 'Le stade suivant arrive bientôt.' : 'Encore ' + fmt(reste) + ' points pour grandir.';
  const vue = gevDouble(l) ? gevVue(l) : s, bal = gevDouble(l) ? ['button type="button" data-gev="allure-' + l + '-', 'button'] : ['span', 'span']; /* (adulte : on touche l'allure qu'il garde sur la ferme) */
  return '<div class="gev-stades' + (gevDouble(l) ? ' choix' : '') + '">' + [1, 2, 3].map((k) => '<' + (gevDouble(l) ? bal[0] + k + '"' : 'span') + ' class="' + (k === vue ? 'ici' : k <= s ? 'passe' : 'cache') + '"><img src="' + gevIco(l, k) + '" alt=""><b>' + (k <= s ? L.noms[k - 1] : '?') + '</b><small>' + GEV.stades[k - 1] + '</small></' + bal[1] + '>').join('<i></i>') + '</div><div class="gev-xp"><u style="width:' + Math.round(x * 100) + '%"></u><em>' + (s >= 3 ? 'Stade adulte' : fmt(F.xp) + ' / ' + fmt(b)) + '</em></div><p class="gev-phrase">' + nbs(phrase) + '</p>' + gevAdulte(l); };
const gevCas = (t, v, e, c) => '<div class="arn-etat' + (c ? ' ' + c : '') + '"><small>' + t + '</small><b>' + v + '</b>' + (e ? '<em>' + e + '</em>' : '') + '</div>';
const gevVirgule = (x) => String(x).replace('.', ',');
const gevSucces = (l) => (window.GARDEVO.succesDe ? window.GARDEVO.succesDe(l) : null); /* (le succès qui le donne, 29zzzzs) */
function gevCollection(vue) { const A = gevActif(), M = gevMaison(), ch = (c, img, nom, sous, cls) => '<button type="button" class="gev-col ' + cls + '" data-gev="' + c + '"><img src="' + img + '" alt="" loading="lazy"><b>' + nom + '</b><small>' + sous + '</small></button>';
  return '<div class="gev-cols">' + (M ? ch('voir-' + M, gevIco(M, gevVue(M)), gevNom(M), A === M ? 'de garde' : 'au repos', (A === M ? 'garde ' : '') + (vue === M ? 'choisi' : '')) : '') +
    Object.keys(LIGNEES).map((l) => { const F = gevFiche(l), s = F ? F.s : 1; return ch('voir-' + l, gevIco(l, s), F ? echapper(gevNom(l)) : '?', F ? (A === l ? 'de garde' : 'au repos') : LIGNEES[l].ou === 'boutique' ? (gevSucces(l) ? 'succès' : 'boutique') : 'à trouver', (F ? (A === l ? 'garde ' : '') : 'cache ') + (vue === l ? 'choisi' : '')); }).join('') + '</div>'; }
const gevBlocSucces = (l) => { const X = gevSucces(l); return X ? '<p><b>Le succès « ' + X.I.nom + ' ».</b> ' + nbs(X.I.quoi + '.') + '</p><div class="gev-xp"><u style="width:' + Math.round(100 * X.a / X.b) + '%"></u><em>' + (X.fait ? 'Gagné !' : fmt(X.a) + ' / ' + fmt(X.b)) + '</em></div>' : ''; };
function gevOuvrir(l, garde) { /* sa page : son portrait, son âge, ses repas, ce qu'il fait contre les voleurs, la collection */
  if (!gevIci()) return; if (!garde) GEVF.nomme = false; const c0 = $('carte'), y = garde && c0.querySelector('.gev-droite') ? c0.querySelector('.gev-droite').scrollTop : 0; if (GEVP.can) GEVP.can.remove(); const L = LIGNEES[l], maison = !!L.maison, F = gevFiche(l), A = gevActif(); if (maison && !F) return;
  let titre, scene_, boutons, blocs = '';
  if (!F) { titre = L.lignee; scene_ = '<img class="gev-image cache" src="' + gevIco(l, 1) + '" alt=""><span class="gev-puce">' + nbs('Pas encore à toi') + '</span>';
    boutons = !gevPret(l, 1) ? '<p class="gev-note">' + nbs('Sa lignée arrive bientôt.') + '</p>' : L.ou === 'boutique' ? (gevSucces(l) ? '<button type="button" class="btn ' + (gevSucces(l).fait ? 'kamas' : 'eau') + '" data-gev="succes-' + l + '">' + (gevSucces(l).fait ? 'Réclamer mon gardien' : 'Voir le succès') + '</button>' : '') + (gevVente(l) ? '<button type="button" class="btn ' + (gevSucces(l) ? 'discret' : 'kamas') + '" data-gev="boutique-' + l + '">' + gevE(l, 'Le', 'La') + ' voir en boutique</button>' : '') : '';
    blocs = '<section class="gev-bloc"><h3 class="gev-titre">' + L.lignee + '</h3><p>' + nbs('Sa famille : ' + L.famille + '.') + '</p><p><b>Où le trouver.</b> ' + nbs(L.trouver) + '</p>' + (L.indice(gevLu()) && gevPret(l, 1) ? '<p>' + nbs(L.indice(gevLu())) + '</p>' : '') + gevBlocSucces(l) + '</section>' + gevBlocVsa(l, 1); }
  else { const s = F.s, faim = gevFaim(F), n = gevRepas(F, l), G = S_.grange || {}, vue = gevVue(l), neuf = F.caresse !== cleJour(), grandit = gevPeutGrandir(l);
    titre = '<span class="gev-nom">' + echapper(gevNom(l)) + '</span>' + (maison ? '' : '<button type="button" class="gev-crayon" data-gev="nommer" aria-label="Changer son nom">✎</button>'); scene_ = '<span class="gev-puce">' + nbs(L.noms[vue - 1]) + '</span><span class="gev-tourne">↔ glisse pour tourner</span>';
    const repas = maison ? gevProies(l, n) : L.mange.map(([id, q], i) => { const R = PAR_ID[id], a = Math.floor(G[id] || 0); return '<button type="button" class="gev-plat" data-gev="nourrir-' + l + '-' + i + '"' + (n >= GEV.reserve || a < q ? ' disabled' : '') + '><img src="assets/icones/' + id + '.png?v=' + VERSION_MODELES + '" alt=""><span><b>' + q + ' ' + nbs(gevPluriel(R, q)) + '</b><small>' + fmt(a) + ' en stock</small></span></button>'; }).join('');
    boutons = (grandit ? '<button type="button" class="btn gev-grandir" data-gev="grandir-' + l + '">' + gevE(l, 'Le', 'La') + ' faire grandir</button>' : '') + (A === l ? '<button type="button" class="btn eau" data-gev="caresser-' + l + '"' + (faim ? ' disabled' : '') + '>Caresser' + (neuf && !faim && s < 3 ? ' <small>+' + GEV.xpCaresse + '</small>' : '') + '</button><button type="button" class="btn discret" data-gev="jouer-' + l + '"' + (faim ? ' disabled' : '') + '>Jouer à la balle</button>' : '<button type="button" class="btn kamas" data-gev="choisir-' + (maison ? 'maison' : l) + '">En faire mon gardien</button>');
    const dodo = maison ? (A === l ? 0 : gevLu().reposMaison) : F.repos, points = GEV.xpRepas * gevHeures(l) / 24;
    blocs = (GEVF.nomme ? '<section class="gev-bloc gev-nommer"><h3 class="gev-titre">Son nom</h3><div><input id="gev-nom" class="gev-champ" maxlength="' + GEV.nomMax + '" value="' + echapper(gevNom(l)) + '" autocomplete="off" spellcheck="false" aria-label="Son nom"><button type="button" class="btn kamas" data-gev="nom-' + l + '">Garder</button></div></section>' : '') +
      '<section class="gev-bloc"><h3 class="gev-titre">' + (gevDouble(l) ? 'Son allure' : gevE(l, 'Il', 'Elle') + ' grandit') + '</h3>' + gevBarre(l) + (s < 3 ? '<ul class="gev-sources"><li>Un repas <b>+' + points + '</b></li><li>Une caresse par jour <b>+' + GEV.xpCaresse + '</b></li><li>Un voleur chassé <b>+' + GEV.xpVoleur + '</b></li></ul>' : '') + '</section>' +
      '<section class="gev-bloc"><h3 class="gev-titre">Ses repas<small>' + (faim ? gevE(l, 'il', 'elle') + ' a faim' : gevE(l, 'rassasié', 'rassasiée') + ' encore ' + dureeLisible(F.rassasie - (dodo || Date.now()))) + '</small></h3>' + (faim ? '<p class="gev-alerte">' + nbs(gevE(l, 'Il', 'Elle') + ' ne défend plus ta ferme tant que son écuelle est vide.') + '</p>' : '') + '<div class="gev-plats">' + repas + '</div><p class="gev-note">' + nbs('Un repas dure ' + gevHeures(l) + ' h, ' + GEV.reserve + ' d’avance au plus' + (n ? ' : ' + gevE(l, 'il', 'elle') + ' en a ' + n + '.' : '.')) + '</p></section>' + gevBlocVsa(l, s); }
  blocs += '<section class="gev-bloc"><h3 class="gev-titre">Mes gardiens<small>un seul de garde à la fois</small></h3>' + gevCollection(l) + '</section>'; if (MODE_TEST) blocs += gevBlocTest(l);
  ouvrirModale('gardien', entete(titre) + '<div class="gev-corps"><div class="gev-gauche"><div class="gev-scene">' + scene_ + '</div><div class="gev-boutons">' + boutons + '</div><p class="gev-mot">' + nbs(F && gevActif() === l && window.VIE_GARDIEN && window.VIE_GARDIEN.dit(l, F) ? 'En ce moment : ' + window.VIE_GARDIEN.dit(l, F) : F ? (F.s > 1 ? L.evolue[F.s - 2] : L.texte) : L.ou === 'boutique' && !gevSucces(l) ? 'Pépito l’a en réserve.' : 'Il paraît que ça existe.') + '</p></div><div class="gev-droite">' + blocs + '</div></div>'); const c = $('carte'); c.classList.add('gev'); c.dataset.ton = 'vert'; c.querySelector('.gev-droite').scrollTop = y; GEVF.vue = l; const q = !maison && c.querySelector('[data-aide-lecon]'); if (q && LECONS.some((x) => x.id === 'gardienEvo')) q.dataset.aideLecon = 'gardienEvo';
  if (F && gevPret(l, F.s)) gevpPoser(c.querySelector('.gev-scene'), l, gevVue(l)); else if (GEVP.r) gevpFermer(); if (GEVF.nomme) { const i = $('gev-nom'); if (i) { i.focus(); i.select(); } }
}
/* ce que mangent les deux de la maison : la même liste que toujours (proiesGardien, 14c), au choix du joueur */
function gevProies(l, n) {
  const P = proiesGardien(), tofu = l === 'chat'; if (!P.length) return '<p class="gev-alerte">' + nbs(proieGardien().txt) + '</p>';
  return P.map((x) => { const dore = x.type === 'dore', noir = !tofu && x.b.noir; return '<button type="button" class="gev-plat' + (x.rare ? ' rare' : '') + (dore ? ' dore' : '') + '" data-gardien="nourrir" data-type="' + x.type + '"' + (n >= GEV.reserve ? ' disabled' : '') + '><img src="assets/icones/' + (tofu ? 'tofu' : noir ? 'bouftou-noir' : 'bouftou') + '.png?v=' + VERSION_MODELES + '" alt=""><span><b>' + (x.rare ? '★ ' : '') + (tofu ? (dore ? 'Un\u00a0Tofu\u00a0doré' : 'Un\u00a0Tofu') : echapper(x.nom)) + '</b><small>' + (tofu ? x.n + ' dans ta volière' : noir ? 'Bouftou noir, rare' : (x.b.laine || 0) + ' laine sur lui') + '</small></span></button>'; }).join('');
}
function gevBlocVsa(l, s) { const L = LIGNEES[l], d = gevDeg(l), eu = gevFiche(l); return '<section class="gev-bloc"><h3 class="gev-titre">Contre les voleurs de VSA</h3><div class="arn-etats gd-cases">' + gevCas('Sa morsure', eu ? fmt(d) : gevPct(l, s) + ' %', eu ? gevPct(l, s) + ' % de tes dégâts' : 'de tes dégâts') + gevCas('Cadence', gevVirgule(L.cadence) + ' s', 'par morsure') + gevCas(L.pouvoir, gevVirgule(gevRecharge(l)) + ' s', 'de recharge') + '</div>' + gevArmureTxt(l) + '<p><b>' + L.pouvoir + '</b> : ' + nbs(L.pouvoirTxt(L.combien[s - 1], gevE(l, 'il', 'elle', s)) + '.') + '</p>' +
  (eu && s < 3 ? '<p class="gev-note">' + nbs('Au stade suivant : morsure à ' + gevPct(l, s + 1) + ' %' + (L.combien[s] > L.combien[s - 1] ? ', et ' + L.combien[s] + ' voleurs pris par son pouvoir.' : '.')) + '</p>' : '') + '</section>'; }
const gevArmureTxt = (l) => { const n = LIGNEES[l].maison && typeof niveauArmureGardien === 'function' ? niveauArmureGardien() : 0; return n ? '<p><b>' + ARMURES_GARDIEN[n].nom + '</b> : ' + nbs(effetsArmure(ARMURES_GARDIEN[n]) + '.') + '</p>' : ''; };
const gevBlocTest = (l) => '<section class="gev-bloc gev-test"><h3 class="gev-titre">Mode test</h3><div class="gev-boutons">' + (!gevFiche(l) ? (gevPret(l, 1) ? '<button type="button" class="btn discret" data-gev="testavoir-' + l + '">Me le donner</button>' : '') : '<button type="button" class="btn discret" data-gev="testxp-' + l + '">+200 points</button><button type="button" class="btn discret" data-gev="testfaim-' + l + '">Affamer</button><button type="button" class="btn discret" data-gev="testjour-' + l + '">Nouvelle journée</button>' + (LIGNEES[l].maison ? '<button type="button" class="btn discret" data-gev="testpetit-' + l + '">Redevenir petit</button><button type="button" class="btn discret" data-gev="testautre-' + l + '">Essayer ' + (l === 'chat' ? 'Masdog' : 'Newton') + '</button>' : '')) + '</div></section>';
/* il arrive : on le découvre, on le nomme, on choisit qui garde la ferme */
function gevArrivee(l) { const L = LIGNEES[l]; if (GEVP.can) GEVP.can.remove(); ouvrirModale('gardien-arrivee', entete(L.maison ? nbs(L.nom + ' s’installe chez toi !') : L.ou === 'boutique' ? nbs(gevE(l, 'Il', 'Elle', 1) + ' est à toi !') : l === 'loup' ? nbs('Un os qui remue…') : nbs('Un nouveau gardien !')) + '<div class="gev-arrivee"><div class="gev-scene"><i class="gev-rayons"></i></div><h3>' + gevNom(l) + '</h3><p>' + nbs(L.maison ? 'Il arrive tout petit : nourris-le, caresse-le, il grandira deux fois. Touche son coin de jeu pour le retrouver.' : L.texte) + '</p>' + (L.maison ? gevAdulte(l) : '') + (L.maison ? '<div class="gev-boutons"><button type="button" class="btn kamas" data-gev="voir-' + l + '">Faire connaissance</button></div></div>' : '<input id="gev-nom" class="gev-champ" maxlength="' + GEV.nomMax + '" value="' + L.noms[0] + '" autocomplete="off" spellcheck="false" aria-label="Son nom"><div class="gev-boutons"><button type="button" class="btn discret" data-gev="plustard-' + l + '">Plus tard</button><button type="button" class="btn kamas" data-gev="adopter-' + l + '">En faire mon gardien</button></div></div>'));
  const c = $('carte'); c.classList.add('gev'); c.dataset.ton = 'vert'; gevpPoser(c.querySelector('.gev-scene'), l, 1); GEVP.vue = null; son('niveau'); confettis(40); setTimeout(() => gevGesteScene('fier'), 500); }
const gevNomPropre = (t) => String(t || '').replace(/[^\p{L}\p{N} '’-]/gu, '').replace(/\s+/g, ' ').trim().slice(0, GEV.nomMax);
function gevNommer(l) { const i = $('gev-nom'), n = i ? gevNomPropre(i.value) : '', F = gevFiche(l); if (!F) return; F.nom = n.length >= 2 && !LIGNEES[l].noms.includes(n) ? n : ''; pancartesT = 0; sauver(); }

/* ---------- LA SCÈNE D'ÉVOLUTION ----------
   0 à 2,2 s : quelque chose monte en lui, des lueurs montent du sol vers lui ; il devient lumière ; 2,2 à 3,6 s : la silhouette grandit par à-coups et change de forme ; l'éclair ; le nouveau
   stade retombe, fier, et le nom s'écrit. Rien n'est enregistré avant le changement de forme. */
function gevEvoluer(l) {
  const F = gevFiche(l); if (!gevPeutGrandir(l) || combat) return; const s = F.s, L = LIGNEES[l]; if (GEVP.can) GEVP.can.remove();
  ouvrirModale('gardien-evolution', '<div class="gev-evolution"><div class="gev-scene"><i class="gev-rayons"></i><i class="gev-eclair"></i></div><div class="gev-annonce" aria-live="polite"></div></div>'); const c = $('carte'), boite = c.querySelector('.gev-scene'), dit = c.querySelector('.gev-annonce'); c.classList.add('gev', 'gev-nuit'); $('modale').dataset.aLire = '1'; gevpPoser(boite, l, s); GEVP.libre = false;
  let t = -0.7, passe = false, fini = false, C1 = null, C2 = null, K1 = null, K2 = null, lueurs = null; const lisse = (x) => { x = Math.max(0, Math.min(1, x)); return x * x * (3 - 2 * x); };
  dit.innerHTML = '<b>' + echapper(gevNom(l)) + '</b><span>' + nbs('sent quelque chose monter en ' + gevE(l, 'lui', 'elle') + '…') + '</span>';
  Promise.all([gevCharger(l, s), gevCharger(l, s + 1)]).then(([a, b]) => { K1 = a; K2 = b; if (!GEVP.sc) return; C2 = GEVP.D = gevCorps(b, l, s + 1); C2.g.scale.setScalar(1); C2.U.blanc.value = 1; C2.U.coul.value.set('#ffffff'); C2.g.visible = false; GEVP.sc.add(C2.g);
    const n = 46, g = new T.BufferGeometry(), P = new Float32Array(n * 3), q = []; for (let i = 0; i < n; i++) q.push([Math.random() * 6.28, 0.7 + Math.random() * 1.3, Math.random(), 0.6 + Math.random() * 0.8]); g.setAttribute('position', new T.BufferAttribute(P, 3)); lueurs = new T.Points(g, new T.PointsMaterial({ color: L.teinte, size: 0.09, transparent: true, opacity: 0, depthWrite: false, map: texDouce([[0, 'rgba(255,255,255,1)'], [0.45, 'rgba(255,255,255,.9)'], [1, 'rgba(255,255,255,0)']]), blending: T.AdditiveBlending })); lueurs.frustumCulled = false; lueurs.userData.q = q; GEVP.sc.add(lueurs); }).catch(() => { toast('Pas de connexion : réessaie dans un instant.', 'alerte'); fermerModale(); });
  GEVP.evo = (dt) => {
    C1 = GEVP.C; if (!C1 || !C2 || !K1) return; const t0 = t; t += dt; GEVP.te = t; const c1 = gevCadre(K1), c2 = gevCadre(K2), vu = lisse((t - 1.7) / 1.8); GEVP.vue = { h: c1.h + (c2.h - c1.h) * vu, r: c1.r + (c2.r - c1.r) * vu }; GEVP.a = -0.55 + 0.2 * Math.sin(t * 0.7);
    if (t0 < 0 && t >= 0) { C1.jouer('evolue', { une: true, repart: true, fondu: 0.25 }); boite.classList.add('monte'); }
    if (lueurs) { const Q = lueurs.userData.q, P = lueurs.geometry.attributes.position; lueurs.material.opacity = lisse(t / 0.6) * (1 - lisse((t - 3.4) / 0.5)); Q.forEach((q, i) => { const u = (q[2] + Math.max(0, t) * q[3] * 0.7) % 1, r = q[1] * GEVP.vue.r * (1 - 0.78 * u), a = q[0] + u * 3.4; P.setXYZ(i, Math.cos(a) * r, GEVP.vue.h * (0.05 + 0.75 * u), Math.sin(a) * r); }); P.needsUpdate = true; lueurs.material.size = 0.10 * GEVP.vue.h; }
    const bl = lisse((t - 0.9) / 1.1); C1.U.blanc.value = bl; C1.U.coul.value.set('#ffffff').lerp(gevC1.set(L.teinte), 0.35 * (1 - bl));
    if (t > 2.1 && t < 3.5) { const u = (t - 2.1) / 1.4, bat = Math.sin(u * u * 34) > 0.15 - u * 1.1, k = c2.h / c1.h, e1 = 1 + (k - 1) * (0.25 + 0.75 * u), e2 = 0.72 + 0.28 * u; C1.g.visible = !bat; C2.g.visible = bat; C1.g.scale.setScalar(e1); C2.g.scale.setScalar(e2); }
    if (t >= 3.5 && !passe) { passe = true; dit.innerHTML = ''; C1.g.visible = false; C2.g.visible = true; C2.jouer('fier', { une: true, repart: true, fondu: 0 }); boite.classList.add('eclate'); F.s = s + 1; if (L.maison && s === 2) F.grandi = 1; sauver(); son('niveau'); GEVP.C.jeter(); GEVP.C = C2; GEVP.D = null; GEVP.cle = l + (s + 1); GEVP.cad = c2; C1 = null; confettis(50); compter('evolutionsGardien'); if (gev && gev.l === l) gevAttend = ''; }
    if (passe) { const u = t - 3.5; C2.U.blanc.value = 1 - lisse((u - 0.12) / 0.75); C2.g.scale.setScalar(1 + 0.13 * Math.exp(-u * 5) * Math.cos(u * 15)); if (u > 2.0 && !fini) { fini = true; C2.jouer('repos', { fondu: 0.3 }); if (lueurs) { GEVP.sc.remove(lueurs); lueurs.geometry.dispose(); lueurs.material.dispose(); lueurs = null; }
          const p1 = gevPct(l, s), p2 = gevPct(l, s + 1), n1 = L.combien[s - 1], n2 = L.combien[s]; dit.innerHTML = '<b>' + echapper(L.maison ? L.nom : F.nom || L.noms[s - 1]) + '\u00a0a grandi\u00a0!</b><strong>' + L.noms[s] + '</strong><span>' + nbs(L.evolue[s - 1]) + '</span><div class="gev-plus"><em>Morsure <b>' + p1 + ' % → ' + p2 + ' %</b></em>' + (n2 > n1 ? '<em>' + L.pouvoir + ' <b>' + n1 + ' → ' + n2 + ' voleurs</b></em>' : '') + '</div>' + (L.maison && s === 2 ? gevAdulte(l) : '') + '<button type="button" class="btn kamas" data-gev="continuer-' + l + '">Continuer</button>'; dit.classList.add('fin'); delete $('modale').dataset.aLire; } if (u > 2.6) { GEVP.evo = null; GEVP.vue = null; } }
  };
}
const gevC1 = new T.Color();

/* ---------- la boutique : un rayon de plus ---------- */
if (typeof ECH_PLUS !== 'undefined' && typeof ONGLETS_BOUT !== 'undefined') {
  const VENTE = () => Object.keys(LIGNEES).filter((l) => gevVente(l) && gevPret(l, 1));
  ECH_PLUS.gardiens = { get defaut() { return VENTE()[0] || 'oeuf'; }, art: (l) => { const L = LIGNEES[l]; return { k: l, nom: L.noms[0], ico: gevIco(l, 1), pep: L.prix, a: gevFiche(l) ? 1 : 0, paye: gevPaye(l), quoi: 'Un gardien qui grandit' }; }, mot: (l) => LIGNEES[l].mot || (l === 'oeuf' ? 'Il est déjà à moitié sorti, je n’ai pas pu le remettre dedans.' : 'Il creuse, il creuse… Je le vends avant qu’il trouve ma réserve.'),
    etageres: () => echRayon('gardiens', 'Les gardiens qui grandissent', VENTE(), VENTE().filter((l) => gevFiche(l)).length + ' sur ' + VENTE().length + ' à toi') + '<ul class="pp-liste pp-regles"><li>Il arrive petit et grandit deux fois, en mangeant et en gardant ta ferme.</li><li>Il mord aussi fort que ceux qu’on trouve en jouant, ni plus, ni moins.</li><li>Payé une fois : chacun de tes persos peut prendre le sien.</li><li>Tu gardes tous tes gardiens : un seul est de garde, tu en changes quand tu veux.</li></ul>',
    action: (l) => { const L = LIGNEES[l], a = !!gevFiche(l); return '<b class="ec-nom">' + L.noms[0] + '</b><small>' + (a ? gevE(l, 'Il', 'Elle', 1) + ' est à toi' : L.lignee) + '</small>' + (a ? '<button type="button" class="ec-acheter porter" data-gev="voir-' + l + '">' + gevE(l, 'Le', 'La', 1) + ' voir</button>' : !S_.gardien ? '<div class="ec-manque"><span>' + nbs('Il te faut d’abord Newton ou Masdog, au niveau ' + NIV_GARDIEN + '.') + '</span></div>' : gevPaye(l) ? '<button type="button" class="ec-acheter porter" data-gev="acheter-' + l + '">' + gevE(l, 'Le', 'La', 1) + ' prendre, déjà payé</button>' : ogr().n >= L.prix ? '<button type="button" class="ec-acheter" data-gev="acheter-' + l + '">Acheter<span>' + L.prix + ' ' + PEPITE + '</span></button>' : ppManque(L.prix)); } };
  ECH_ICO.gardiens = gevIco('oeuf', 1).replace(/\?.*/, '');
  const poser = () => { const i = ONGLETS_BOUT.findIndex((o) => o[0] === 'gardiens'), veut = gevIci() && VENTE().length > 0; if (veut && i < 0) ONGLETS_BOUT.splice(2, 0, ['gardiens', 'Gardiens']); else if (!veut && i >= 0) ONGLETS_BOUT.splice(i, 1); if (!veut && BOUT.onglet === 'gardiens') BOUT.onglet = ONGLETS_BOUT[0][0]; if (veut && !VENTE().includes(ECH.sel.gardiens)) ECH.sel.gardiens = VENTE()[0]; };
  { const ob = ouvrirBoutique; ouvrirBoutique = function () { poser(); return ob.apply(this, arguments); }; }
  { const em = ec3Montrer; ec3Montrer = function (quoi) { if (!/^obj:gardiens/.test(quoi) && BOUT.onglet !== 'gardiens') return em.apply(this, arguments); const l = ECH.sel.gardiens, q = 'gardien:' + l; if (EC3.quoi === q) return; if (EC3.g) EC3.sc.remove(EC3.g); Object.assign(EC3, { quoi: q, g: null, cadre: null, marchand: null, feu: null, libre: false, t: 0, genre: 'sol' });
      gevCharger(l, 1).then((K) => { if (EC3.quoi !== q || !EC3.sc) return; const C = gevCorps(K, l, 1); C.g.scale.setScalar(1); const g = new T.Group(); g.add(C.g); g.userData.gev = C; EC3.g = g; EC3.sc.add(g); const c = gevCadre(K); EC3.cadre = { y0: 0, y1: c.h, rx: c.r, pied: c.r * 0.95 }; }).catch(() => {}); }; }
  { const ei = ec3Image; ec3Image = function (dt) { if (EC3.g && EC3.g.userData.gev) EC3.g.userData.gev.maj(dt); return ei.apply(this, arguments); }; }
}
const gevPaye = (l) => { try { return !!achatsCompte().gardiens[l]; } catch (e) { return false; } }; /* (29/12/2026 : paye une fois, chaque perso du compte prend le sien, 29zzzj) */
/* (01/01/2027, « pourquoi mettre en boutique un gardien qu'on peut avoir autrement ? », Mathieu : Coquillon et Taupinet sont retirés de la vente (retire), ils se gagnent par les succès ; un compte qui a déjà payé les y retrouve, pour ses autres persos) */
const gevVente = (l) => !!LIGNEES[l] && LIGNEES[l].ou === 'boutique' && (!LIGNEES[l].retire || gevPaye(l));
function gevAcheter(l) { const L = LIGNEES[l]; if (!L || !gevIci() || !L.prix || !gevVente(l) || gevFiche(l) || !S_.gardien || !(gevPaye(l) || payerPepito(0, L.prix, L.noms[0].toLowerCase() + ', gardien'))) return; noterAchat('gardiens', l); if (gevRecevoir(l, 'boutique')) { son('kamas'); gevArrivee(l); } }

/* le carnet de Pépito : sa page d'aide (le « ? » de la fenêtre) */
if (typeof LECONS_AIDE !== 'undefined') LECONS_AIDE.push({ id: 'gardienEvo', titre: 'Les gardiens qui grandissent', ico: 'gardiens', resume: 'Le nourrir, le voir grandir, en changer.',
  pages: [() => `Ils arrivent petits et grandissent <em>deux fois</em>. Un repas donne <em>${GEV.xpRepas}</em> points, ta caresse du jour <em>${GEV.xpCaresse}</em>, un voleur de VSA chassé <em>${GEV.xpVoleur}</em> (${GEV.maxVoleurs} par jour au plus). Quand la barre est pleine, un bouton doré apparaît dans sa fenêtre.`,
    () => `Chacun a son plat : un repas tient <em>${GEV.heures} h</em>, ${GEV.reserve} d'avance au plus. Affamé, il attend devant son écuelle et ne défend plus rien, mais il ne perd jamais ses points.`,
    () => `Contre les voleurs, ils sont tous <em>aussi forts</em>, trouvés en jouant, gagnés avec un succès ou achetés à Pépito. Ce qui change, c'est leur pouvoir : clouer sur place, cracher du feu, engluer... Plus ils grandissent, plus il touche de voleurs. <em>Adultes</em>, Newton et Masdog se transforment.`,
    () => `Tu gardes tous tes gardiens, mais <em>un seul</em> est de garde. Touche son coin de jeu pour en changer quand tu veux : au repos, ils n'ont pas faim.`,
    () => `Ils ont leur vie : ils jouent dans leur <em>coin de jeu</em>, rentrent dormir dans la grange, se mettent au sec quand il pleut. Nourris ton gardien, caresse-le, lance-lui sa balle : il accourt.`] });

/* ---------- les boutons ---------- */
function gevClic(a) {
  const [q, l, i] = a.split('-'); if (q === 'voir') { gevOuvrir(l); return; }
  if (q === 'allure') { const F = gevFiche(l); if (!F || !gevDouble(l)) return; F.vue = +i; sauver(); if (gev && gev.l === l && !gev.eveil && gev.C.g.visible) pouf(gev.x, gev.y, gev.z, 1.6, '#fffaf0'); gevOuvrir(l, true); return; }
  if (q === 'nommer') { GEVF.nomme = !GEVF.nomme; gevOuvrir(GEVF.vue, true); return; } if (q === 'nom') { gevNommer(l); GEVF.nomme = false; gevOuvrir(l, true); return; }
  if (q === 'nourrir') { gevNourrir(l, +i); return; } if (q === 'caresser') { gevCaresser(l); return; } if (q === 'jouer') { if (!gevVie('balle')) toast('Pas maintenant : ' + gevNom(l) + ' est occupé' + gevE(l, '', 'e') + '.'); return; } if (q === 'grandir') { gevEvoluer(l); return; } if (q === 'continuer') { gevOuvrir(l); return; } if (q === 'acheter') { gevAcheter(l); return; }
  if (q === 'boutique') { BOUT.onglet = 'gardiens'; ECH.sel.gardiens = l; ouvrirBoutique(); return; }
  if (q === 'succes') { if (window.GARDEVO.voirSucces) window.GARDEVO.voirSucces(); return; }
  if (q === 'choisir') { if (gevChoisir(l === 'maison' ? null : l)) { son('niveau'); const m = l === 'maison' ? gevMaison() : l; toast(gevNom(m) + ' garde maintenant ta ferme.', 'or'); gevOuvrir(m); } return; }
  if (q === 'adopter' || q === 'plustard') { gevNommer(l); if (q === 'adopter' && gevChoisir(l)) toast(gevNom(l) + ' s’installe chez toi.', 'or'); fermerModale(); return; }
  if (!MODE_TEST) return; if (q === 'testavoir') { if (gevRecevoir(l, 'test')) gevArrivee(l); return; } const F = gevFiche(l); if (!F) return; if (q === 'testpetit') { F.s = 1; F.xp = 0; delete F.vue; } if (q === 'testautre') { const o = l === 'chat' ? 'chien' : 'chat'; gevRetirer(); S_.gardien.type = o; MODELES.maisonGardien = null; chargerGardien(); gevOuvrir(o); return; }
  if (q === 'testxp') F.xp += 200; if (q === 'testfaim') F.rassasie = Date.now(); if (q === 'testjour') { F.caresse = ''; F.jv = ''; } gevOuvrir(l, true);
}
document.addEventListener('click', (e) => { const b = e.target && e.target.closest ? e.target.closest('[data-gev]') : null; if (!b || b.disabled || !gevIci()) return; e.stopPropagation(); son('clic'); gevClic(b.dataset.gev); });
document.addEventListener('keydown', (e) => { if (e.target && e.target.id === 'gev-nom') { e.stopPropagation(); if (e.key === 'Enter') { const b = $('carte').querySelector('[data-gev^="nom-"],[data-gev^="adopter-"]'); if (b) b.click(); } } }, true);
{ const om = ouvrirModale; ouvrirModale = function (nom) { const c = $('carte'); if (c.classList.contains('gev')) { c.classList.remove('gev', 'gev-nuit'); if (c.dataset.ton === 'vert') delete c.dataset.ton; } return om.apply(this, arguments); }; }
{ const fm = fermerModale; fermerModale = function () { const c = $('carte'); if (c.classList.contains('gev')) { c.classList.remove('gev', 'gev-nuit'); if (c.dataset.ton === 'vert') delete c.dataset.ton; } return fm.apply(this, arguments); }; }
window.GARDEVO = { outils: { gevPas, gevPivote, gevLisse, gevDroit, gevPromenade, gevGalop, gevTourner, gevChemin, gevSolDe, gevCopie, gevNuit, gevFaim, gevRepas, gevE, gevNom, gevCible, gevEch, gevFiche, gevActif, gevIci, gevStade, LIGNEES }, gevMaison, gevVue, gevIco, gevForme, gevPorche, gevCouvre, GEV, LIGNEES, GEV_PRETS, GEVP, gevEtat, gevLu, gevActif, gevFiche, gevStade, gevRecevoir, gevChoisir, gevOuvrir, gevEvoluer, gevArrivee, gevGagner, gevNourrir, gevCaresser, gevCharger, gevCorps, gevDeg, gevHasard, gevIci, gevEveil, gevRetirer, get gev() { return gev; } }; /* (les essais du banc) */
}
