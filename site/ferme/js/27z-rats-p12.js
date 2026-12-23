'use strict';
/* LES RATS DES SOUS-SOLS, LE PALIER 12 (23/12/2026, vagues 111 a 120 ; « tu peux commencer a me creer les vagues du 111 au 120, les boss seront un rat blanc et un
   rat noir, comme le palier d'avant avec plein de combats et de monstres differents », puis « fais plusieurs versions de boss et 20 monstres, on choisira ce qu'on
   prend », Mathieu). Des creations a nous : noms, silhouettes, tenues et armes propres (PALIER12.md) ; modeles et mouvements faits a la main dans Blender
   (blender/rats-p12.py, rats-p12-b.py, rats-p12-c.py, puis rats-p12-anime.py).
   A L'ESSAI : charge seulement sur le compte de Mathieu (P12_LA, 02-donnees.js), joue seulement dans le mode test et l'Arene dev. Rien n'existe pour les joueurs.
   Les sorts sont decrits par des donnees (sortsR de chaque fiche) et joues par une seule capacite (capSortsRats) : la fiche du bestiaire se remplit avec les memes
   chiffres, elle ne peut donc pas mentir. Un sort :
   { nom, pic, texte, periode, forme, prepa, min, max, x, ... } ; forme : 'cercle' (sous toi), 'autour' (autour de lui), 'cone', 'ligne', 'eventail' (n lignes),
   'croix' (n lignes qui passent par lui), 'pluie' (n cercles), 'anneau' (un cercle dont le centre est sur) ; ce que le coup fait en plus : repousse, attire, assomme, ralentit,
   colle, saigne, flaque ('cire', 'feu', 'poison') ; saut : il y va lui-meme ; terrier : il y va sous terre ; lance : ce qu'il jette */
if (P12_LA) {
const VERSION_RATS = '20261223e';
/* type -> [fichier, hauteur en jeu, hauteur du modele dans son fichier, longueur de pas par seconde (marche, course) pour une hauteur de 1] */
const RATS_P12 = { rongemiette: ['rongemiette', 1.55], couverclard: ['couverclard', 1.95], crachenoyau: ['crachenoyau', 2.0], mechecourte: ['mechecourte', 1.75], fiolard: ['fiolard', 1.95], siffleronge: ['siffleronge', 2.05],
  gratteFond: ['gratte-fond', 3.5], grappinard: ['grappinard', 2.1], taillegouttiere: ['taillegouttiere', 1.95], lanterneux: ['lanterneux', 2.0], bouillotard: ['bouillotard', 2.6], boulonneur: ['boulonneur', 2.0],
  rouillard: ['rouillard', 2.45], colporat: ['colporat', 2.2], tambourrat: ['tambourrat', 2.15], fouillard: ['fouillard', 1.75], vieilleMoustache: ['vieille-moustache', 1.9], empilerat: ['empilerat', 2.75],
  chauveSuif: ['chauve-suif', 2.5], blattarde: ['blattarde', 1.35],
  ratasuie: ['ratasuie', 3.9], ratasuieB: ['ratasuie-b', 4.0], ratasuieC: ['ratasuie-c', 3.9], ratacire: ['ratacire', 4.9], ratacireB: ['ratacire-b', 5.0], ratacireC: ['ratacire-c', 4.7] };
const NOMS_RATS = new Set(Object.values(RATS_P12).map(([n]) => 'rats-' + n));
Object.values(RATS_P12).forEach(([n, h]) => { SQUELETTES_A_CHARGER.push(['rats-' + n, 'assets/modeles/jeu/' + n + '-anime.glb?f=' + VERSION_RATS, h]); VITESSE_FAMILLE['rats-' + n] = 1.0;
  ALLURES['rats-' + n] = { marche: 0.55 * h, course: 1.05 * h }; ALLURE_MAX_PAR['rats-' + n] = 2.2; });
{ const ch = chargerSquelette; chargerSquelette = async function (nom, url, h) { await ch(nom, url, h); const M = MODELES[nom]; if (NOMS_RATS.has(nom) && M && !M.userData.habilleDr3) { habillerDr3(M); M.userData.habilleDr3 = true; } };
  const cl = clonerSquelette; clonerSquelette = function (nom) { const g = cl(nom); if (NOMS_RATS.has(nom)) g.traverse((o) => { if (o.isSkinnedMesh && o.name !== 'contour') matiereB(o.material, RENDU_DR3); }); return g; };
  const mj = majSquelette; majSquelette = function (mo, v, dt) { if (mo.d && NOMS_RATS.has(mo.d.modele) && !mo.d.boss) { mo.rugiArrivee = true; mo.rugiRage = true; } mj(mo, v, dt); };
  /* (le coup d'un rat part vite : son geste est pris juste avant l'impact, comme les Wabbits et les Dragoeufs) */
  const at = attaqueSquelette; attaqueSquelette = function (mo, fam, frapper) { if (!mo.d || !NOMS_RATS.has(mo.d.modele)) return at(mo, fam, frapper);
    const an = mo.m && mo.m.userData.anim; if (an && !mo.geste) { if (!an.F[fam]) fam = an.F.coup ? 'coup' : null;
      if (fam) { const nom = piocher(an, fam), a = jouerAnim(an, nom, 0.06); if (a) { const d0 = a.getClip().duration, t0 = (((mo.m.userData.impacts || {})[nom] || [])[0] || { t: d0 * 0.45 }).t, k = 1.2 * vitAnim(mo), el = mo.d.boss ? 0.24 : 0.16;
        a.time = Math.max(0, t0 - el * k); a.timeScale = k; mo.geste = { t: 0, d: Math.min(0.6, (d0 - a.time) / k), coup: true, ti: el }; } } }
    frapper(); }; }

/* ---------------- LES FICHES ----------------
   Vie et coups : a la vague 111, 12 a 20 % de plus que le meme role au palier 11 (la regle de PALIER11.md) ; la montee de 111 a 120 vient du combat (MONTEE_CM) */
const a12 = (n) => Math.max(0, n - 111), rat12 = (pv, dpv, deg, ddeg) => ({ pv: (n) => pv + dpv * a12(n), deg: (n) => deg + Math.round(ddeg * a12(n)) });
const FEU12 = '#ff7a2a', CIRE12 = '#f2c14e', SUIE12 = '#5a5468', POIS12 = '#7ad04a', VAP12 = '#cfe3ea', FER12 = '#9aa7b8';
Object.assign(MONSTRES, {
  /* la nuee */
  rongemiette: Object.assign(rat12(2280, 55, 80, 2), { element: 'terre', nom: 'Rongemiette', modele: 'rats-rongemiette', icone: 'rat-rongemiette', cadence: 1.0, vitesse: 3.7, portee: 1.5, ombre: 1.4, saigne: { pct: 0.004, duree: 4, max: 4 },
    desc: 'le plus petit et le plus nombreux, sa bougie à la main : il arrive en bande, court vite et chaque piqûre te fait saigner' }),
  /* le mur */
  couverclard: Object.assign(rat12(5700, 140, 116, 3), { element: 'terre', nom: 'Couverclard', modele: 'rats-couverclard', icone: 'rat-couverclard', cadence: 1.7, vitesse: 2.8, portee: 1.9, ombre: 2.0, armure: 0.3, protege: 7, protegeN: 2, protegeT: 4, protegeX: 0.35, protegeCouleur: FER12,
    desc: 'bardé de tôle, un couvercle de marmite couronné de bougies en guise de bouclier, armure (-30 %) : il couvre les deux rats les plus blessés autour de lui et t\'envoie valser d\'un coup de couvercle (sors de l\'éventail)',
    sortsR: [{ nom: 'Coup de couvercle', pic: 'bouclier', texte: 'Il frappe devant lui avec son couvercle. Pris dans l’éventail, tu es repoussé.', forme: 'cone', R: 3.2, ouv: 0.85, periode: 6, prepa: 0.75, max: 3.4, x: 1.0, repousse: 2.2, geste: 'coup', fx: 'fer' }] }),
  /* les tireurs */
  crachenoyau: Object.assign(rat12(3000, 74, 72, 1.8), { element: 'terre', nom: 'Crachenoyau', modele: 'rats-crachenoyau', icone: 'rat-crachenoyau', cadence: 2.7, vitesse: 2.7, portee: 6, ombre: 1.7, distance: true, projectile: 'fruit', fruit: '#2c313b',
    desc: 'une sarbacane plus longue que lui : il te crache des noyaux bourrés de poudre, et trois d\'un coup en éventail (passe entre les bandes)',
    sortsR: [{ nom: 'Trois noyaux explosifs', pic: 'carreaux', texte: 'Il gonfle les joues et crache trois petites bombes en éventail. Passe entre les bandes.', forme: 'eventail', n: 3, ecart: 0.34, L: 13, larg: 1.0, periode: 8, prepa: 0.8, min: 2.5, max: 13, x: 0.85, geste: 'tir', fx: 'boum', lance: 'bombe' }] }),
  boulonneur: Object.assign(rat12(3100, 76, 88, 2.2), { element: 'terre', nom: 'Boulonneur', modele: 'rats-boulonneur', icone: 'rat-boulonneur', cadence: 3.4, vitesse: 2.5, portee: 7.5, ombre: 1.8, distance: true, projectile: 'carreau',
    desc: 'le tireur d\'élite des égouts, une arbalète bricolée et des carreaux à la dynamite : il tire de plus loin que toi, et son grand carreau traverse tout le terrain (sors de la bande, elle est longue)',
    sortsR: [{ nom: 'Carreau à la dynamite', pic: 'carreaux', texte: 'Il vise longtemps, puis son carreau traverse tout le terrain en explosant sur son passage.', forme: 'ligne', L: 22, larg: 1.2, periode: 9, prepa: 1.0, min: 3, max: 20, x: 1.5, geste: 'tir', fx: 'boum', lance: 'carreau' }] }),
  colporat: Object.assign(rat12(4100, 100, 98, 2.4), { element: 'terre', nom: 'Colporat', modele: 'rats-colporat', icone: 'rat-colporat', cadence: 2.1, vitesse: 2.6, portee: 5, ombre: 2.1, distance: true, projectile: 'poele', butinDouble: true,
    desc: 'le marchand de bougies ambulant, sa hotte allumée sur le dos : il te jette ses casseroles une par une, puis vide sa hotte d\'un coup (sors des cercles) ; il transporte de quoi remplir deux poches, son butin compte double',
    sortsR: [{ nom: 'Vide sa hotte', pic: 'casse', texte: 'Il jette quatre bougies allumées d’un coup, sur toi et autour de toi.', forme: 'pluie', n: 4, ecart: 2.6, R: 1.35, periode: 7, prepa: 0.95, max: 13, x: 0.95, geste: 'tir', fx: 'cirefeu', lance: 'bougie' }] }),
  /* les explosifs */
  mechecourte: Object.assign(rat12(2500, 62, 92, 2.2), { element: 'feu', nom: 'Mèchecourte', modele: 'rats-mechecourte', icone: 'rat-mechecourte', cadence: 1.2, vitesse: 4.0, portee: 1.4, ombre: 1.6, sansSaut: true, meche: { pres: 2.6, prepa: 0.95, R: 2.7, x: 2.0, allies: 0.18 },
    desc: 'un baril de poudre sur pattes : il court sur toi, allume sa mèche et saute avec tout ce qui l\'entoure (sors du grand cercle) ; fais-le exploser au milieu des siens, ils y laissent des plumes eux aussi' }),
  fouillard: Object.assign(rat12(3700, 90, 112, 2.6), { element: 'terre', nom: 'Fouillard', modele: 'rats-fouillard', icone: 'rat-fouillard', cadence: 1.5, vitesse: 3.0, portee: 1.6, ombre: 1.8, sansSaut: true,
    desc: 'le sapeur, casque à lampe et dynamite plein le dos : il plonge sous terre et ressort sous tes pieds (sors du cercle), et il laisse des bâtons de dynamite derrière lui',
    sortsR: [{ nom: 'Galerie', pic: 'saut', texte: 'Il s’enfonce dans le sol et ressort là où tu es, dans une gerbe de terre.', forme: 'cercle', R: 2.0, periode: 6, prepa: 1.0, min: 2.5, max: 13, x: 1.3, terrier: true, geste: 'bond', fx: 'terre' },
      { nom: 'Dynamite', pic: 'casse', texte: 'Deux bâtons de dynamite roulent près de toi.', forme: 'pluie', n: 2, ecart: 2.2, R: 1.7, periode: 9, prepa: 1.15, max: 9, x: 1.2, geste: 'sort', fx: 'feu', lance: 'dynamite' }] }),
  /* le soutien */
  fiolard: Object.assign(rat12(3800, 92, 86, 2), { element: 'poison', nom: 'Fiolard', modele: 'rats-fiolard', icone: 'rat-fiolard', cadence: 2.0, vitesse: 2.5, portee: 5, ombre: 1.8, distance: true, magie: true, couleurMagie: POIS12, soigne: 4.5, soinPct: 0.06, unique: true,
    desc: 'l\'apothicaire : une mèche dans chaque flacon, ses fioles soignent les siens et t\'empoisonnent, la flaque reste au sol ; abats-le en premier',
    sortsR: [{ nom: 'Fiole verte', pic: 'poison', texte: 'Une fiole éclate sous toi. La flaque reste et t’empoisonne tant que tu es dedans.', forme: 'cercle', R: 1.7, periode: 5.5, prepa: 0.9, max: 12, x: 0.9, flaque: 'poison', duree: 5, geste: 'tir', fx: 'poison', lance: 'fiole' }] }),
  siffleronge: Object.assign(rat12(3500, 86, 88, 2), { element: 'vent', nom: 'Siffleronge', modele: 'rats-siffleronge', icone: 'rat-siffleronge', cadence: 1.9, vitesse: 2.7, portee: 5, ombre: 1.7, distance: true, magie: true, couleurMagie: '#8fd8e8', unique: true,
    galvanise: 6, galvaR: 8, galvaDuree: 3.5, galvaVit: 1.35, galvaCoups: 1.15, galvaCouleurs: ['#8fd8e8', '#ffffff'], musique: true, gestes: { galvanise: 'sort' },
    desc: 'le joueur de flûte, des bougies plein sa flûte : sa musique fait courir toute la bande plus vite ; chaque coup que tu lui portes le fait dérailler et retarde son air',
    sortsR: [{ nom: 'Fausse note', pic: 'assomme', texte: 'Trois notes éclatent l’une après l’autre dans ta direction.', forme: 'pas', n: 3, pas: 2.3, R: 1.4, periode: 7, prepa: 0.8, suite: 0.22, max: 11, x: 0.85, geste: 'sort', fx: 'vent' }] }),
  tambourrat: Object.assign(rat12(4500, 110, 108, 2.6), { element: 'terre', nom: 'Tambourrat', modele: 'rats-tambourrat', icone: 'rat-tambourrat', cadence: 1.7, vitesse: 2.7, portee: 1.8, ombre: 2.1, armure: 0.15, unique: true,
    galvanise: 7, galvaR: 7, galvaDuree: 4, galvaVit: 1.1, galvaCoups: 1.3, galvaCouleurs: ['#ff8a3a', '#ffd27a'], gestes: { galvanise: 'rugir' },
    desc: 'le tambour de guerre, une bombe au bout de chaque baguette : son roulement fait frapper les siens plus fort, et quand il cogne le sol, tout saute (sors du cercle)',
    sortsR: [{ nom: 'Roulement', pic: 'galvanise', texte: 'Il abat ses deux bombes : une explosion tout autour de lui, qui te ralentit.', forme: 'autour', R: 3.4, periode: 6.5, prepa: 0.85, max: 4, x: 1.0, ralentit: 1.4, geste: 'sort', fx: 'feu' }] }),
  lanterneux: Object.assign(rat12(3700, 90, 92, 2.2), { element: 'feu', nom: 'Lanterneux', modele: 'rats-lanterneux', icone: 'rat-lanterneux', cadence: 1.8, vitesse: 2.8, portee: 5, ombre: 1.7, distance: true, magie: true, couleurMagie: '#ffd27a', protege: 6, protegeN: 1, protegeT: 4.5, protegeX: 0.5, protegeCouleur: '#ffd27a', unique: true,
    desc: 'le veilleur de nuit : sa lanterne couvre un des siens d\'une bulle de lumière, et son éclair t\'éblouit si tu restes près de lui',
    sortsR: [{ nom: 'Éclair de lanterne', pic: 'assomme', texte: 'Il lève sa lanterne et l’ouvre d’un coup : ébloui, tu titubes un instant.', forme: 'autour', R: 4.2, periode: 7.5, prepa: 0.95, max: 5, x: 0.8, assomme: 0.6, eblouit: true, geste: 'sort', fx: 'lumiere' }] }),
  vieilleMoustache: Object.assign(rat12(3900, 95, 94, 2.2), { element: 'poison', nom: 'Vieille-Moustache', modele: 'rats-vieille-moustache', icone: 'rat-vieille-moustache', cadence: 2.0, vitesse: 2.3, portee: 5.5, ombre: 1.8, distance: true, magie: true, couleurMagie: '#c08af0', soigne: 6, soinPct: 0.05, soinZone: false, unique: true,
    desc: 'l\'ancien des sous-sols, la moitié des bougies de la cave sur le dos : il fait pousser des champignons qui éclatent autour de toi, et ses racines t\'attrapent les pieds',
    sortsR: [{ nom: 'Ronde de champignons', pic: 'poison', texte: 'Cinq champignons sortent de terre en rond autour de toi, puis éclatent. Reste au milieu, ou file entre deux.', forme: 'ronde', n: 5, rr: 2.7, R: 1.35, periode: 7, prepa: 1.0, max: 12, x: 0.95, geste: 'sort', fx: 'poison' },
      { nom: 'Filaments', pic: 'lenteur', texte: 'Des filaments courent au ras du sol jusqu’à toi et te retiennent.', forme: 'ligne', L: 11, larg: 1.1, periode: 9, prepa: 0.9, min: 2, max: 10, x: 0.6, colle: 0.9, geste: 'tir', fx: 'poison' }] }),
  /* ceux qui te cherchent */
  grappinard: Object.assign(rat12(4700, 115, 110, 2.7), { element: 'terre', nom: 'Grappinard', modele: 'rats-grappinard', icone: 'rat-grappinard', cadence: 1.6, vitesse: 2.8, portee: 1.9, ombre: 1.9, sansSaut: true, unique: true,
    desc: 'le pêcheur d\'épaves, une bombe entre les griffes de son grappin : il te ferre de loin et te ramène dans la mêlée (sors de la ligne)',
    sortsR: [{ nom: 'Crochet de chaîne', pic: 'pique', texte: 'Une ligne jusqu’à toi. Pris, tu es traîné jusqu’à lui et étourdi un instant.', forme: 'ligne', L: 12, larg: 1.3, periode: 6.5, prepa: 0.85, min: 3.2, max: 11.5, x: 0.7, attire: true, geste: 'tir', fx: 'fer', lance: 'crochet' }] }),
  taillegouttiere: Object.assign(rat12(3200, 78, 104, 2.5), { element: 'fumee', nom: 'Taillegouttière', modele: 'rats-taillegouttiere', icone: 'rat-taillegouttiere', cadence: 1.45, vitesse: 4.1, portee: 1.6, ombre: 1.6, sansSaut: true, saigne: { pct: 0.005, duree: 4, max: 4 },
    desc: 'la capuche baissée, deux lames aux poignets et une rangée de bombes en travers du torse : il saute des toits jusque derrière toi (sors du cercle) et ses coups te font saigner',
    sortsR: [{ nom: 'Saut des toits', pic: 'saut', texte: 'Il bondit et retombe lames en avant là où tu es.', forme: 'cercle', R: 1.7, periode: 4.5, prepa: 0.75, min: 2.2, max: 11, x: 1.2, saut: 2.6, geste: 'bond', fx: 'feu' }] }),
  rouillard: Object.assign(rat12(5300, 130, 128, 3.2), { element: 'terre', nom: 'Rouillard', modele: 'rats-rouillard', icone: 'rat-rouillard', cadence: 1.95, vitesse: 3.0, portee: 2.5, ombre: 2.1, armure: 0.25, charge: 6, chargeMax: 9, chargePrepa: 0.8, chargeRepousse: 1.8, sortsX: { charge: 1.3 }, gestes: { charge: 'rugir' },
    chargeNom: 'Charge du chevalier', chargeTexte: 'Il abaisse sa pertuisane, une bande rouge s’étend jusqu’à toi, puis il fonce et te repousse. Sors de la bande !',
    desc: 'le chevalier rouillé, des cierges pour cimier, armure (-25 %) : pertuisane en avant, il charge en ligne droite et te repousse (sors de la bande)' }),
  bouillotard: Object.assign(rat12(7000, 170, 126, 3.2), { element: 'eau', nom: 'Bouillotard', modele: 'rats-bouillotard', icone: 'rat-bouillotard', cadence: 1.9, vitesse: 2.5, portee: 2.2, ombre: 2.6, armure: 0.3, sansSaut: true,
    desc: 'une chaudière avec une bombe à chaque poing, armure (-30 %) : il te souffle sa vapeur brûlante (sors du cône) et purge ses soupapes quand tu le colles (sors du cercle)',
    sortsR: [{ nom: 'Jet de vapeur', pic: 'rage', texte: 'Un cône de vapeur brûlante devant lui, qui te repousse.', forme: 'cone', R: 5.0, ouv: 0.5, periode: 5.5, prepa: 0.85, max: 5, x: 1.1, repousse: 1.8, geste: 'sort', fx: 'vapeur' },
      { nom: 'Purge', pic: 'casse', texte: 'Ses soupapes s’ouvrent toutes ensemble : la vapeur jaillit autour de lui.', forme: 'autour', R: 3.3, periode: 8, prepa: 0.8, max: 3, x: 1.3, geste: 'rugir', fx: 'vapeur' }] }),
  empilerat: Object.assign(rat12(4900, 120, 118, 3), { element: 'terre', nom: 'Empilerat', modele: 'rats-empilerat', icone: 'rat-empilerat', cadence: 1.4, vitesse: 3.2, portee: 2.0, ombre: 1.9, sansSaut: true, seSepare: ['rongemiette', 2],
    desc: 'deux rats dans le même manteau, le grand parapluie en avant : il s\'abat sur toi de tout son long (sors du cercle) ; quand il tombe, le manteau s\'ouvre et deux Rongemiettes en sortent',
    sortsR: [{ nom: 'Tour qui s’écroule', pic: 'saut', texte: 'La pile bascule et s’écrase là où tu es.', forme: 'cercle', R: 2.2, periode: 5.5, prepa: 0.9, min: 1.8, max: 8, x: 1.25, saut: 1.6, geste: 'bond', fx: 'terre' }] }),
  chauveSuif: Object.assign(rat12(2350, 57, 62, 1.5), { element: 'feu', nom: 'Chauve-suif', modele: 'rats-chauve-suif', icone: 'rat-chauve-suif', cadence: 1.9, vitesse: 3.8, portee: 1.6, ombre: 1.4, vol: 0.12, sansSaut: true, garde: 3.0, unSeulSaut: true,
    desc: 'une bougie avec des ailes : elle tourne au-dessus de toi, pique d\'un coup (sors du cercle) et laisse goutter sa cire, qui te ralentit',
    sortsR: [{ nom: 'Piqué', pic: 'pique', texte: 'Elle prend de la hauteur et fond sur toi.', forme: 'cercle', R: 1.5, periode: 6.5, prepa: 0.75, max: 11, x: 1.0, saut: 1.8, geste: 'bond', fx: 'feu' },
      { nom: 'Gouttes de cire', pic: 'lenteur', texte: 'Trois gouttes de cire tombent près de toi. La flaque te ralentit.', forme: 'pluie', n: 3, ecart: 2.2, R: 1.2, periode: 8, prepa: 0.9, max: 9, x: 0.6, flaque: 'cire', duree: 4, geste: 'sort', fx: 'cire', lance: 'cire' }] }),
  blattarde: Object.assign(rat12(4400, 108, 94, 2.3), { element: 'poison', fem: true, nom: 'Blattarde', modele: 'rats-blattarde', icone: 'rat-blattarde', cadence: 1.4, vitesse: 3.2, portee: 1.6, ombre: 2.0, armure: 0.35, casse: 0.65, charge: 6, chargeMax: 7, chargePrepa: 0.7, sortsX: { charge: 1.1 },
    chargeNom: 'Roulé dans le tas', chargeTexte: 'Elle rentre la tête et fonce droit devant elle, carapace en avant.',
    desc: 'deux barils de poudre sur des pattes de cafard, armure (-35 %) : elle préfère ronger tes bâtiments, frappe-la et elle te prend pour cible' }),
  /* Dame Gratte-Fond, demi-boss des vagues 115 et 120 */
  gratteFond: { element: 'feu', boss: true, demi: true, fem: true, nom: 'Dame Gratte-Fond', modele: 'rats-gratte-fond', icone: 'rat-gratte-fond', pv: () => pvBoss(12) * 0.62 / 1, deg: () => 74, degSort: 9, cadence: 1.5, vitesse: 3.2, portee: 3.0, ombre: 3.6, corps: 1.7, armure: 0.2, rage: true,
    renforts: ['rongemiette', 'Rongemiettes'], galvanise: 9, galvaR: 9, galvaDuree: 4, galvaVit: 1.2, galvaCoups: 1.2, galvaCouleurs: ['#ffb02e', '#fff1c8'], gestes: { galvanise: 'rugir', renforts: 'rugir' }, couleurSorts: ['#ff8a2a', '#ffd9a0', '#b04a12'],
    desc: 'la cuisinière des égouts, armure (-20 %) : sa louche balaie tout devant elle (sors de l\'éventail), elle renverse sa marmite sur tout le terrain (la soupe colle et ralentit), sert à manger à sa brigade, qui frappe plus fort, et appelle des Rongemiettes ; enragée sous 30 % de vie',
    sortsR: [{ nom: 'Grand coup de louche', pic: 'casse', texte: 'La louche balaie un large éventail devant elle et te repousse.', forme: 'cone', R: 4.6, ouv: 1.0, periode: 4.5, prepa: 0.75, max: 5.2, x: 1.0, repousse: 2.4, geste: 'coup', fx: 'fer' },
      { nom: 'La marmite renversée', pic: 'rage', texte: 'Six louchées de soupe brûlante tombent sur le terrain. Les flaques restent et te ralentissent.', forme: 'pluie', n: 6, ecart: 4.2, R: 1.7, periode: 8, prepa: 1.0, max: 16, x: 0.85, flaque: 'soupe', duree: 6, geste: 'tir', fx: 'feu', lance: 'soupe' },
      { nom: 'À table !', pic: 'saut', texte: 'Elle frappe le sol de sa louche : une onde tout autour d’elle.', forme: 'autour', R: 4.0, periode: 7, prepa: 0.85, max: 4.5, x: 1.15, assomme: 0.4, geste: 'sort', fx: 'terre' }] },
});

/* ---------------- LES DEUX BOSS, TROIS VERSIONS CHACUN (Mathieu choisira) ----------------
   Le sombre est rapide et vient de partout ; le pale est un colosse lent qui tient le terrain. Ensemble a la 120 : tant qu'ils sont a moins de 7 l'un de l'autre, ils se
   couvrent (DUO_RATS) ; quand l'un tombe, l'autre entre en fureur. Vie : a deux, 24 % de plus que le Machefange du combat 110.5 (209 827) */
const DUO_RATS = { ecart: 7, couvre: 0.3, fureurVit: 1.18, fureurCoups: 1.2 };
AUTO_DEMI.gratteFond = 6.5; /* (23/12/2026 : ses coups de louche a environ 500, et degSort 9 au lieu de 4,6 pour sa soupe, sans quoi un petit rat frappait trois fois plus fort qu'elle) */
const base12S = { element: 'feu', boss: true, rage: true, deg: () => 104, autoX: 1.9, degSort: 1.7, cadence: 0.95, vitesse: 5.2, portee: 3.0, ombre: 3.2, corps: 1.6, armure: 0.15, stable: true, renforts: ['taillegouttiere', 'Taillegouttières'], troupeMax: 5, rappel: 18, gestes: { renforts: 'rugir' }, couleurSorts: ['#ff6a2a', '#ffb27a', '#8a2a0c'], frere: 'pale' };
const base12C = { element: 'feu', boss: true, rage: true, deg: () => 138, autoX: 2.0, degSort: 1.7, cadence: 1.5, vitesse: 3.4, portee: 4.0, ombre: 4.4, corps: 2.3, armure: 0.25, stable: true, renforts: ['chauveSuif', 'Chauves-suifs'], troupeMax: 5, rappel: 20, gestes: { renforts: 'rugir' }, couleurSorts: ['#ffc23a', '#fff0b8', '#a86a0c'], frere: 'sombre' };
const S12 = {
  bond: { nom: 'Bond de suie', pic: 'saut', texte: 'Il disparaît dans un nuage de suie et retombe sur toi.', forme: 'cercle', R: 2.4, periode: 4.6, prepa: 0.7, min: 2.5, max: 16, x: 1.2, saut: 4.2, geste: 'bond', fx: 'suie' },
  cierges: { nom: 'Pluie de cire', pic: 'lenteur', texte: 'Six coulées de cire brûlante tombent du plafond. Les flaques te ralentissent.', forme: 'pluie', n: 6, ecart: 4.8, R: 1.55, periode: 8, prepa: 1.0, max: 18, x: 0.95, flaque: 'cire', duree: 4.5, geste: 'rugir', fx: 'cire', lance: 'cire' } };
Object.assign(MONSTRES, {
  ratasuie: Object.assign({}, base12S, { nom: 'Ratasuie', modele: 'rats-ratasuie', icone: 'rat-ratasuie', pv: () => Math.round(pvBoss(12) * 0.85),
    desc: 'l\'aîné noir de suie, en armure de forge, un crochet dans chaque main et de la dynamite partout : rapide, il croise ses crochets sur toi (sors du X), lance ses bâtons en éventail, bondit dans la suie et réapparaît dans ton dos ; il couvre son frère quand ils sont côte à côte, sépare-les ; enragé sous 30 % de vie',
    sortsR: [{ nom: 'Crochets croisés', pic: 'degats', texte: 'Deux entailles en X là où tu es. Glisse entre les branches.', forme: 'croix', ici: false, n: 2, L: 7, larg: 1.3, periode: 3.6, prepa: 0.65, max: 7, x: 1.0, saigneN: 1, geste: 'coup', fx: 'feu' }, S12.bond,
      { nom: 'Volée de dynamite', pic: 'carreaux', texte: 'Cinq bâtons de dynamite partent en éventail et explosent en chemin.', forme: 'eventail', n: 5, ecart: 0.3, L: 15, larg: 1.05, periode: 6, prepa: 0.75, min: 4, max: 16, x: 0.95, geste: 'tir', fx: 'feu', lance: 'dynamite' },
      { nom: 'Dans ton dos', pic: 'pique', texte: 'Il s’efface et surgit derrière toi, crochets tournants. Éloigne-toi tout de suite.', forme: 'dos', R: 3.0, periode: 9, prepa: 0.7, max: 18, x: 1.3, geste: 'sort', fx: 'suie' }] }),
  ratasuieB: Object.assign({}, base12S, { nom: 'Ratasuie, le faucheur', modele: 'rats-ratasuie-b', icone: 'rat-ratasuie-b', pv: () => Math.round(pvBoss(12) * 0.85), portee: 3.6,
    desc: 'la version au manteau : une faux plus haute que lui, une bombe allumée pour contrepoids ; il fauche presque tout autour de lui (passe derrière), sème des bombes qui laissent le sol en feu et tire des traits de braise',
    sortsR: [{ nom: 'Fauchaison', pic: 'degats', texte: 'La faux balaie presque tout le tour : le seul endroit sûr est dans son dos.', forme: 'cone', R: 5.2, ouv: 2.2, periode: 4.6, prepa: 0.8, max: 5.4, x: 1.15, repousse: 1.6, geste: 'coup', fx: 'feu' }, S12.bond,
      { nom: 'Semis de bombes', pic: 'rage', texte: 'Cinq bombes tombent autour de toi, explosent et laissent le sol en feu.', forme: 'pluie', n: 5, ecart: 3.4, R: 1.6, periode: 7, prepa: 0.85, max: 16, x: 0.9, flaque: 'feu', duree: 5, geste: 'sort', fx: 'feu', lance: 'bombe' },
      { nom: 'Traits de braise', pic: 'carreaux', texte: 'Quatre traits partent en croix autour de lui.', forme: 'croix', n: 2, L: 20, larg: 1.3, ici: true, periode: 8.5, prepa: 0.85, max: 11, x: 1.1, geste: 'rugir', fx: 'feu' }] }),
  ratasuieC: Object.assign({}, base12S, { nom: 'Ratasuie, le maître des poudres', modele: 'rats-ratasuie-c', icone: 'rat-ratasuie-c', pv: () => Math.round(pvBoss(12) * 0.95), vitesse: 4.7, armure: 0.25, portee: 3.4,
    desc: 'la version artificier : un baril de poudre allumé en guise de marteau ; il fend le sol en ligne droite, cogne tout autour de lui et fait pleuvoir des barils',
    sortsR: [{ nom: 'Sol fendu', pic: 'casse', texte: 'Le baril fend le sol jusqu’à toi et plus loin.', forme: 'eventail', n: 3, ecart: 0.42, L: 12, larg: 1.5, periode: 4.6, prepa: 0.8, max: 12, x: 1.15, geste: 'coup', fx: 'feu' }, S12.bond,
      { nom: 'Coup d’enclume', pic: 'saut', texte: 'Deux ondes de suite autour de lui, la seconde plus large.', forme: 'autour', R: 3.2, puis: { R: 5.4, dans: 0.55 }, periode: 6.5, prepa: 0.75, max: 5.5, x: 1.15, geste: 'sort', fx: 'terre' },
      { nom: 'Pluie de barils', pic: 'rage', texte: 'Six barils de poudre tombent, explosent et laissent le sol en feu.', forme: 'pluie', n: 6, ecart: 3.8, R: 1.5, periode: 8, prepa: 0.95, max: 16, x: 0.9, flaque: 'feu', duree: 4.5, geste: 'rugir', fx: 'feu', lance: 'baril' }] }),
  ratacire: Object.assign({}, base12C, { nom: 'Ratacire', modele: 'rats-ratacire', icone: 'rat-ratacire', pv: () => Math.round(pvBoss(12) * 1.35),
    desc: 'le cadet pâle, un colosse couvert de cire, un candélabre de fonte pour massue, armure (-25 %) : lent mais immense, son candélabre balaie en brûlant (sors de l\'éventail), la cire coule du plafond et te ralentit, et quand il s\'embrase, reste loin ou colle-toi à lui ; il couvre son frère quand ils sont côte à côte, sépare-les ; enragé sous 30 % de vie',
    sortsR: [{ nom: 'Coup de candélabre', pic: 'degats', texte: 'Le candélabre balaie un large éventail de feu devant lui.', forme: 'cone', R: 6.0, ouv: 0.95, periode: 4.6, prepa: 0.95, max: 6.4, x: 1.2, repousse: 2.6, geste: 'coup', fx: 'feu' }, S12.cierges,
      { nom: 'Embrasement', pic: 'rage', texte: 'Un grand anneau de feu autour de lui. Le cœur est sûr : colle-toi à lui, ou file très loin.', forme: 'anneau', R0: 3.4, R: 8.0, periode: 10, prepa: 1.15, max: 11, x: 1.35, geste: 'sort', fx: 'feu' },
      { nom: 'Rangée de cierges', pic: 'carreaux', texte: 'Trois rangées de flammes jaillissent du sol, droit devant lui.', forme: 'eventail', n: 3, ecart: 0.5, L: 15, larg: 1.6, periode: 7.5, prepa: 0.95, min: 3, max: 15, x: 1.05, geste: 'tir', fx: 'feu' }] }),
  ratacireB: Object.assign({}, base12C, { nom: 'Ratacire, le sonneur', modele: 'rats-ratacire-b', icone: 'rat-ratacire-b', pv: () => Math.round(pvBoss(12) * 1.35),
    desc: 'la version au clocher : une énorme bougie plantée dans une cloche, au bout d\'une masse ; il sonne en anneaux (dedans, puis dehors), son grand cierge t\'assomme et chaque coup fait tomber la cire du plafond',
    sortsR: [{ nom: 'Le grand cierge', pic: 'degats', texte: 'L’énorme bougie s’abat là où tu es, dans une gerbe de cire.', forme: 'cercle', R: 2.8, periode: 4.4, prepa: 0.9, max: 6.8, x: 1.25, assomme: 0.5, geste: 'coup', fx: 'cirefeu' }, S12.cierges,
      { nom: 'Glas', pic: 'assomme', texte: 'D’abord tout autour de lui, puis tout le reste : sors, puis reviens.', forme: 'autour', R: 4.6, puis: { R0: 4.6, R: 9.0, dans: 0.75 }, periode: 9, prepa: 1.0, max: 9, x: 1.2, geste: 'sort', fx: 'vent' },
      { nom: 'Trois coups', pic: 'carreaux', texte: 'Trois ondes partent l’une après l’autre dans ta direction.', forme: 'pas', n: 5, pas: 2.6, R: 1.9, periode: 7, prepa: 0.85, suite: 0.18, max: 14, x: 1.0, geste: 'tir', fx: 'vent' }] }),
  ratacireC: Object.assign({}, base12C, { nom: 'Ratacire, le roi des cierges', modele: 'rats-ratacire-c', icone: 'rat-ratacire-c', pv: () => Math.round(pvBoss(12) * 1.45), armure: 0.3, vitesse: 3.6, cadence: 1.35,
    desc: 'la version couronnée : épée longue et bouclier de cire, armure (-30 %) ; il pourfend en longue ligne, charge derrière son bouclier et plante une ronde de cierges autour de toi',
    sortsR: [{ nom: 'Pourfend', pic: 'degats', texte: 'L’épée s’abat en une longue ligne de feu.', forme: 'ligne', L: 10, larg: 2.2, periode: 3.8, prepa: 0.8, max: 9, x: 1.2, geste: 'coup', fx: 'feu' }, S12.cierges,
      { nom: 'Ronde de cierges', pic: 'rage', texte: 'Huit cierges s’allument en rond autour de toi, puis explosent. Reste au milieu, ou passe entre deux.', forme: 'ronde', n: 8, rr: 3.6, R: 1.5, periode: 8.5, prepa: 1.05, max: 14, x: 1.1, geste: 'sort', fx: 'feu' },
      { nom: 'Le mur du roi', pic: 'charge', texte: 'Bouclier en avant, il traverse le terrain et te repousse.', forme: 'ligne', L: 11, larg: 2.6, periode: 9, prepa: 0.95, min: 4, max: 13, x: 1.2, saut: 0.2, repousse: 3, geste: 'rugir', fx: 'terre' }] }),
});
const RATS_ORDI = ['rongemiette', 'couverclard', 'crachenoyau', 'mechecourte', 'fiolard', 'siffleronge', 'grappinard', 'taillegouttiere', 'lanterneux', 'bouillotard', 'boulonneur', 'rouillard', 'colporat', 'tambourrat', 'fouillard', 'vieilleMoustache', 'empilerat', 'chauveSuif', 'blattarde'];
const RATS_BOSS = ['gratteFond', 'ratasuie', 'ratasuieB', 'ratasuieC', 'ratacire', 'ratacireB', 'ratacireC'];
RATS_ORDI.concat(RATS_BOSS).forEach((t) => { const d = MONSTRES[t]; d.stable = true; if (!d.coupDuree) d.coupDuree = d.cadence; if (!d.boss) { d.degSort = d.degSort || 1.5; if (!d.distance) d.engage = 1.3; } });
RATS_BOSS.forEach((t) => { KITS_BOSS[t] = { ultime: MONSTRES[t].sortsR.length > 3 ? 'r3' : 'r1', sort: 'r0' }; if (!MONSTRES[t].demi) MONSTRES[t].versionDe = /B$|C$/.test(t) ? t.slice(0, -1) : t; });

/* ---------------- LES SORTS ---------------- */
/* ce qu'ils jettent : de petits objets simples, aux couleurs du jeu */
const LANCES12 = {
  noyau: () => new T.Mesh(new T.SphereGeometry(0.2, 8, 6), mat('#8a4a2a')),
  carreau: () => { const g = new T.Group(), f = boite(0.09, 0.09, 1.3, '#7a5330'), p = new T.Mesh(new T.ConeGeometry(0.15, 0.4, 5), mat('#c9ced6')); p.rotation.x = Math.PI / 2; p.position.z = 0.8; g.add(f, p); return g; },
  poele: () => { const g = new T.Group(), c = new T.Mesh(new T.CylinderGeometry(0.34, 0.27, 0.16, 12), mat('#4a4e58')), m = boite(0.09, 0.07, 0.6, '#7a5330'); m.position.z = 0.6; g.add(c, m); return g; },
  dynamite: () => { const g = new T.Group(); [-0.1, 0.1].forEach((x) => { const c = new T.Mesh(new T.CylinderGeometry(0.09, 0.09, 0.55, 8), mat('#c8362a')); c.position.x = x; g.add(c); }); const e = new T.Mesh(new T.SphereGeometry(0.08, 6, 5), new T.MeshBasicMaterial({ color: '#ffe27a' })); e.position.y = 0.36; g.add(e); return g; },
  fiole: () => { const g = new T.Group(), c = new T.Mesh(new T.SphereGeometry(0.22, 10, 8), new T.MeshBasicMaterial({ color: '#7ad04a' })), k = new T.Mesh(new T.CylinderGeometry(0.07, 0.07, 0.2, 7), mat('#c9a06a')); k.position.y = 0.26; g.add(c, k); return g; },
  crochet: () => { const g = new T.Group(), a = new T.Mesh(new T.TorusGeometry(0.28, 0.075, 6, 14, Math.PI * 1.35), new T.MeshBasicMaterial({ color: '#ff8a3a' })), m = boite(0.08, 0.5, 0.08, '#4a4e58'); m.position.set(0.28, 0.25, 0); g.add(a, m); return g; },
  cire: () => { const m = new T.Mesh(new T.SphereGeometry(0.26, 10, 8), new T.MeshBasicMaterial({ color: '#ffe08a' })); m.scale.y = 1.45; return m; },
  soupe: () => new T.Mesh(new T.SphereGeometry(0.34, 10, 8), new T.MeshBasicMaterial({ color: '#e88a2a' })),
  bombe: () => { const g = new T.Group(), b = new T.Mesh(new T.SphereGeometry(0.24, 12, 9), mat('#2c313b')), c = new T.Mesh(new T.CylinderGeometry(0.08, 0.09, 0.1, 8), mat('#c0733a')), e = new T.Mesh(new T.OctahedronGeometry(0.11, 0), new T.MeshBasicMaterial({ color: '#ffe27a' })); c.position.y = 0.25; e.position.y = 0.4; g.add(b, c, e); return g; },
  baril: () => { const g = new T.Group(), b = new T.Mesh(new T.CylinderGeometry(0.27, 0.27, 0.7, 12), mat('#8a5a36')); g.add(b); [-0.24, 0.24].forEach((y) => { const c = new T.Mesh(new T.CylinderGeometry(0.29, 0.29, 0.08, 12), mat('#4a525b')); c.position.y = y; g.add(c); }); const e = new T.Mesh(new T.OctahedronGeometry(0.14, 0), new T.MeshBasicMaterial({ color: '#ffe27a' })); e.position.set(0, 0.48, 0); g.add(e); return g; },
  bougie: () => { const g = new T.Group(), b = new T.Mesh(new T.CylinderGeometry(0.13, 0.15, 0.5, 10), mat('#fff0c4')), f = new T.Mesh(new T.ConeGeometry(0.11, 0.32, 8), new T.MeshBasicMaterial({ color: '#ff9d2a' })); f.position.y = 0.43; g.add(b, f); return g; },
  braise: () => new T.Mesh(new T.DodecahedronGeometry(0.28, 0), new T.MeshBasicMaterial({ color: '#ff7a1e' })) };
/* leurs tirs ordinaires : la casserole du Colporat, le carreau du Boulonneur (memes objets que leurs sorts, en plus petit) */
Object.assign(TIRS, { poele: { v: 10, arc: 0.8, parD: 0.1 }, carreau: { v: 19, arc: 0.1, parD: 0.01, long: true } });
{ const pj = projectileMonstre; projectileMonstre = function (type, mo) { if (type !== 'poele' && type !== 'carreau') return pj(type, mo); const g = LANCES12[type](); g.scale.setScalar(type === 'poele' ? 0.85 : 0.7); return g; };
  const im = impactTir; impactTir = function (type, p, mo, perso) { if (type === 'poele') { emettre(FX_VIF, 10, { x: p.x, y: p.y, z: p.z, r: 0.1, dv: 4, haut: true, vie: [0.2, 0.4], taille: [0.13, 0.03], c: ['#ffffff', '#ffd27a', FER12], grav: 9, frein: 1 }); etoileImpact(p, 0.8, '#ffe2a0'); return; } return im(type, p, mo, perso); }; }
const LANCE_TRAINEE = { cire: ['#fff1c0', '#ffd05a'], soupe: ['#ffc07a', '#e8761e'], braise: ['#ffe27a', '#ff5a1e'], dynamite: ['#ffe27a', '#ff9a2e'], bombe: ['#ffe27a', '#ff9a2e'], baril: ['#ffe27a', '#ff7a1e'], bougie: ['#ffe27a', '#ff9d2a'], crochet: ['#ffd27a', '#ff7a2a'], fiole: ['#d8ffb0', '#7ad04a'] };
/* en cloche jusqu'au point (haut : du ciel), ou tout droit le long d'une ligne (droit), pour arriver a la fin du cercle */
function lanceRat(quoi, de, x, y, z, t0, dt0, o) { const M = LANCES12[quoi]; if (!M) return; o = o || {}; const g = M(), c0 = combat, L = Math.hypot(x - de.x, z - de.z); let t = 0; g.visible = false; g.traverse((q) => { q.raycast = () => {}; }); if (o.k) g.scale.setScalar(o.k); scene.add(g);
  const C = LANCE_TRAINEE[quoi];
  effets.push((dt) => { t += dt; if (combat !== c0 || c0.fin) { jeter(g); return true; } if (t < t0) return false; g.visible = true; const u = Math.min(1, (t - t0) / dt0);
    if (o.ciel) g.position.set(x, y + 9 * (1 - u * u) + 0.2, z); else g.position.set(de.x + (x - de.x) * u, de.y + (y + (o.droit ? 0.9 : 0.2) - de.y) * u + (o.droit ? 0 : Math.sin(u * Math.PI) * (1.4 + L * 0.16)), de.z + (z - de.z) * u);
    if (o.droit) { g.lookAt(x, g.position.y, z); if (quoi === 'crochet') g.rotateX(t * 22); } else { g.rotation.x += dt * 8; g.rotation.y += dt * 5; }
    if (C && Math.random() < 0.55) emettre(FX_LUM, 1, { x: g.position.x, y: g.position.y, z: g.position.z, r: 0.06, vie: [0.2, 0.35], taille: [0.28, 0.05], c: C, a: 0.75 });
    if (u >= 1) { jeter(g); return true; } return false; }); }
/* l'impact d'une zone, selon ce qui frappe ; r : son rayon */
function impactRat(fx, x, z, r) { const y = solA(x, z), k = Math.min(1.6, r / 2);
  if (fx === 'feu') { impactFeu(x, z, r * 0.62); return; }
  if (fx === 'boum') { emettre(FX_VIF, 9, { x, y: y + 0.4, z, r: r * 0.3, dv: 4, haut: true, vie: [0.2, 0.4], taille: [0.2, 0.04], c: ['#fff1a6', '#ff9d2a', '#e8541e'], grav: 7, frein: 1 }); emettre(FX_FUM, 2, { x, y: y + 0.4, z, r: r * 0.3, v: [0, 1.2, 0], dv: 0.6, vie: [0.4, 0.7], taille: [0.5, 1.1], c: ['#8a8078'], a: 0.4 }); return; }
  if (fx === 'cirefeu') { impactFeu(x, z, r * 0.45); fx = 'cire'; }
  if (fx === 'suie') { impactFumee(x, z, r * 0.8); pouf(x, y, z, r * 0.9, SUIE12); return; }
  if (fx === 'poison') { pouf(x, y, z, r * 1.1, POIS12); emettre(FX_VIF, 12, { x, y: y + 0.2, z, r: r * 0.4, v: [0, 3.2, 0], dv: 2.2, vie: [0.35, 0.6], taille: [0.17, 0.05], c: ['#d8ffb0', '#7ad04a', '#4a8a2a'], grav: 10 }); return; }
  if (fx === 'vapeur') { emettre(FX_FUM, 14, { x, y: y + 0.4, z, r: r * 0.55, v: [0, 2.4, 0], dv: 1.6, vie: [0.5, 0.9], taille: [0.7, 1.7], c: ['#ffffff', VAP12], a: 0.6 }); return; }
  if (fx === 'cire') { pouf(x, y, z, r, CIRE12); emettre(FX_VIF, 9, { x, y: y + 0.2, z, r: r * 0.35, v: [0, 2.8, 0], dv: 2, vie: [0.3, 0.55], taille: [0.18, 0.06], c: ['#fff1c0', '#ffd05a'], grav: 11 }); return; }
  if (fx === 'vent' || fx === 'lumiere') { onde(x, y + 0.08, z, r, fx === 'vent' ? '#8fd8e8' : '#ffe9a8', 0.4, 0.85); emettre(FX_LUM, 12, { x, y: y + 0.5, z, r: r * 0.5, v: [0, 1.4, 0], dv: 1.5, vie: [0.3, 0.6], taille: [0.24, 0.04], c: fx === 'vent' ? ['#ffffff', '#8fd8e8'] : ['#ffffff', '#ffd27a'], a: 0.85 }); return; }
  if (fx === 'fer') { emettre(FX_VIF, 12, { x, y: y + 0.6, z, r: r * 0.3, dv: 4.5, haut: true, vie: [0.2, 0.42], taille: [0.13, 0.03], c: ['#ffffff', '#ffd27a', FER12], grav: 9, frein: 1 }); poussiere(x, y, z, 5, r * 0.4); return; }
  poussiere(x, y, z, 9, r * 0.5, '#b89a72'); mottes(x, y, z, 5, 0.6 + 0.3 * k); onde(x, y + 0.06, z, r, '#c9a06a', 0.35, 0.6); }
/* les flaques qui restent : la cire et la soupe ralentissent, les cendres brulent (0,9 % de vie par seconde), le poison comme les mutants du labo */
function flaqueRat(quoi, x, z, r, duree, c0) { if (combat !== c0 || !c0 || c0.fin) return;
  if (quoi === 'poison') { flaqueMut(x, z, solA(x, z), r, duree, 0.009); return; }
  const C = { cire: ['#ffe9a8', '#e8b84a'], soupe: ['#f2b06a', '#c8641e'], feu: ['#ff9a3a', '#3a2420'] }[quoi] || ['#ffe9a8', '#e8b84a'], f = flaqueBoue(x, z, r); f.mB.color.set(C[0]); f.mF.color.set(C[1]); let t = 0, tic = 0;
  effets.push((dt) => { t += dt; if (combat !== c0 || c0.fin) { jeter(f.g); return true; }
    const k = Math.min(1, t / 0.3), fin = Math.max(0, Math.min(1, (duree - t) / 0.6)); f.g.scale.setScalar(Math.max(0.01, 1 - Math.pow(1 - k, 3))); f.mF.opacity = (quoi === 'feu' ? 0.66 : 0.5) * fin; f.mB.opacity = 0.6 * fin;
    if (quoi === 'feu' && (tic += dt) > 0.09) { tic = 0; const a = Math.random() * 6.28, q = Math.sqrt(Math.random()) * r * 0.8; emettre(FX_LUM, 1, { x: x + Math.cos(a) * q, y: f.y + 0.15, z: z + Math.sin(a) * q, r: 0.05, v: [0, 1.7, 0], dv: 0.3, vie: [0.35, 0.6], taille: [0.34, 0.05], c: ['#ffe27a', '#ff7a1e'], a: 0.8 }); }
    const p = paysanMesh.position; if (fin > 0.3 && Math.hypot(p.x - x, p.z - z) < r * 0.92) { if (quoi === 'feu') poisonPerso(0.009, dt); else { if (!(c0.vase > 0) && !c0.vaseVu) { c0.vaseVu = true; const q = p.clone(); q.y += 2.1; chiffre('Ralenti !', q, 'vol'); } c0.vase = Math.max(c0.vase || 0, 0.15); } }
    if (t >= duree) { jeter(f.g); return true; } return false; }); }
/* l'eclair de la lanterne : un voile clair qui s'efface en douceur (jamais un clignotement) */
function eblouir12() { let v = document.getElementById('voile-lanterne'); if (!v) { v = document.createElement('div'); v.id = 'voile-lanterne'; v.style.cssText = 'position:fixed;inset:0;pointer-events:none;z-index:4;opacity:0;background:radial-gradient(circle at 50% 50%,rgba(255,250,230,.95),rgba(255,226,150,.75) 55%,rgba(255,210,110,.55))'; document.body.appendChild(v); }
  v.style.transition = 'none'; v.style.opacity = '0.8'; void v.offsetWidth; v.style.transition = 'opacity 1.1s ease-out'; v.style.opacity = '0'; }
/* l'anneau : le cercle entier est dangereux, sauf le coeur (R0) */
function zoneAnneau12(mo, x, z, R0, R, duree, effet) { const c0 = combat; if (!c0 || c0.fin) return; const col = (mo.d.couleurSorts && mo.d.couleurSorts[0]) || '#e2413a', g = new T.Group(), M = (o) => new T.MeshBasicMaterial({ color: col, transparent: true, opacity: o, depthWrite: false, side: T.DoubleSide }), fond = new T.Mesh(new T.RingGeometry(R0, R, 56), M(0.3)), plein = new T.Mesh(new T.RingGeometry(R0, R, 56), M(0)), b1 = new T.Mesh(new T.RingGeometry(R - 0.16, R, 56), M(0.95)), b0 = new T.Mesh(new T.RingGeometry(R0, R0 + 0.16, 56), M(0.95));
  [fond, plein, b1, b0].forEach((m) => { m.rotation.x = -Math.PI / 2; m.renderOrder = 3; m.raycast = () => {}; g.add(m); }); g.position.set(x, solA(x, z) + 0.07, z); scene.add(g); let t = 0; const D = { x, z, r: R, R0 }; (c0.dangers = c0.dangers || []).push(D);
  effets.push((dt) => { t += dt; const k = Math.min(1, t / duree); fond.material.opacity = 0.22 + 0.2 * Math.abs(Math.sin(t * 9)); plein.material.opacity = 0.4 * k; const fin = () => { jeter(g); const i = c0.dangers.indexOf(D); if (i >= 0) c0.dangers.splice(i, 1); return true; };
    if (combat !== c0 || c0.fin || mo.etat === 'mort') return fin(); if (t >= duree) { fin(); const p = paysanMesh.position, q = Math.hypot(p.x - x, p.z - z); effet(q <= R && q >= R0); return true; } return false; }); }
/* ou il vise : la ou tu vas, a moitie seulement (en courant tout droit tu es pris de justesse, en changeant de direction tu passes) */
function viseRat(prepa) { const v = visePerso(prepa), p = paysanMesh.position; return { x: p.x + (v.x - p.x) * 0.55, z: p.z + (v.z - p.z) * 0.55 }; }
/* ce que recoit le perso */
function toucheRat(mo, S) { const c0 = combat; if (!c0 || c0.fin) return; blesserPerso(Math.max(1, Math.round(degSort(mo) * S.x)), mo); if (combat !== c0 || c0.fin) return; const c = c0;
  if (S.repousse) repousserPerso(mo, S.repousse); if (S.attire) attirerPerso(mo); if (S.assomme) etourdir(S.assomme); if (S.colle) coller(S.colle, 'Retenu !'); if (S.eblouit) eblouir12();
  if (S.ralentit) { c.lenteur = Math.max(c.lenteur || 0, S.ralentit); c.lenteurK = SOUTIEN_MONSTRE.lenteur; } }
const premierGeste = (mo, L) => { const an = mo.m && mo.m.userData.anim; return an ? L.find((f) => f && an.F[f]) || 'coup' : 'coup'; };
function capSortsRats(mo, ctx) { const L = mo.d.sortsR; if (!L || mo.etat !== 'actif' || !combat || combat.fin || combat.deroute != null || mo.sousTerre) return; const { pp, sortPret } = ctx, dP = Math.hypot(pp.x - mo.x, pp.z - mo.z);
  for (let i = 0; i < L.length; i++) { const S = L[i], cle = 'ratS' + i; if (mo[cle] == null) mo[cle] = S.periode * (mo.d.boss ? 0.35 + 0.3 * i : 0.2 + 0.6 * Math.random()); /* (pas tous en meme temps, ni tous les sorts d'un boss d'un coup) */
    if (!sortPret(cle, S.periode)) continue; if (dP > (S.max || 12) || dP < (S.min || 0)) { mo[cle] = Math.min(mo[cle], S.periode); continue; }
    if ((S.saut || S.terrier) && combat.colle > 0) continue; /* (jamais un bond sur un perso retenu sur place) */
    mo[cle] = 0; jouerSortRat(mo, S, dP); return; } }
function jouerSortRat(mo, S, dP) {
  const c0 = combat, pp = paysanMesh.position, col = (mo.d.couleurSorts && mo.d.couleurSorts[0]) || null, prepa = S.prepa * (mo.fureur12 ? 0.9 : 1), v = S.saut || S.terrier || S.forme === 'cercle' || S.forme === 'pluie' ? viseRat(prepa) : { x: pp.x, z: pp.z }, a = Math.atan2(v.x - mo.x, v.z - mo.z), y0 = mo.m.position.y;
  mo.ry = a; mo.bloqueT = prepa + (S.puis ? S.puis.dans : 0) + (S.suite ? S.suite * (S.n - 1) * 0.5 : 0) + 0.28; mo.cd = Math.max(mo.cd || 0, prepa + 0.25); mo.frappe = 0.3; mo.geste = null; gesteSort(mo, premierGeste(mo, [S.geste, 'sort', 'tir', 'rugir']), prepa);
  const vu = 'ratVu_' + mo.type + '_' + S.nom; if (!c0[vu]) { c0[vu] = true; toast(leNom(mo.d) + ' : ' + S.nom + '. ' + S.texte, 'alerte'); }
  const main = mainSquelette(mo) || new T.Vector3(mo.x, y0 + (mo.haut || 2) * 0.7, mo.z), dans = (d) => { const p = paysanMesh.position; return dansDanger(d, p.x, p.z); };
  const cercle = (x, z, R, duree, sur) => zoneDanger({ mo, x, z, r: R, duree, couleur: col || undefined, effet: (d) => { impactRat(S.fx, x, z, R); if (sur) sur(); if (S.flaque) flaqueRat(S.flaque, x, z, R * 1.05, S.duree || 4, c0); if (dans(d)) toucheRat(mo, S); } });
  const ligne = (an, L, x0, z0) => { const x = x0 == null ? mo.x : x0, z = z0 == null ? mo.z : z0, x2 = x + Math.sin(an) * L, z2 = z + Math.cos(an) * L;
    zoneDanger({ mo, x, z, x2, z2, larg: S.larg, duree: prepa, couleur: col || undefined, bord: true, effet: (d) => { const n = Math.max(2, Math.round(L / 3.2)); for (let i = 1; i <= n; i++) { const u = (i - 0.4) / n; if (S.fx === 'feu') { const xx = x + (x2 - x) * u, zz = z + (z2 - z) * u; boule(xx, solA(xx, zz) + 0.35, zz, 0.5, ['#ffb02e', '#e8541e']); } else impactRat(S.fx, x + (x2 - x) * u, z + (z2 - z) * u, S.larg * 0.8); }
      if (S.lance) lanceRat(S.lance, main, x2, solA(x2, z2), z2, 0, Math.min(0.35, L / 45), { droit: true, k: mo.d.boss ? 1.6 : 1.15 }); if (dans(d) && !(S.dejaT === c0.t0)) toucheRat(mo, S); } }); };
  if (S.forme === 'cercle') { const f = S.saut || S.terrier ? pointValide(mo.x, mo.z, v.x, v.z) : v, x = f.x, z = f.z; cercle(x, z, S.R, prepa, mo.d.boss ? () => secousse(0.16, 0.25) : null);
    if (S.lance) lanceRat(S.lance, main, x, solA(x, z), z, prepa * 0.35, prepa * 0.65); if (S.saut) sauterRat(mo, S, x, z, prepa); if (S.terrier) terrierRat(mo, x, z, prepa); }
  else if (S.forme === 'autour') { const x = mo.x, z = mo.z; cercle(x, z, S.R, prepa, () => { secousse(mo.d.boss ? 0.2 : 0.08, 0.25); const P = S.puis; if (!P || combat !== c0 || c0.fin) return; if (P.R0) zoneAnneau12(mo, x, z, P.R0, P.R, P.dans, (t) => { onde(x, y0 + 0.1, z, P.R, col || '#e2413a', 0.45, 0.8); if (t) toucheRat(mo, S); }); else cercle2(x, z, P); });
    const cercle2 = (x1, z1, P) => zoneDanger({ mo, x: x1, z: z1, r: P.R, duree: P.dans, couleur: col || undefined, effet: (d) => { impactRat(S.fx, x1, z1, P.R); secousse(0.22, 0.3); if (dans(d)) toucheRat(mo, S); } }); }
  else if (S.forme === 'cone') { zoneDanger({ mo, x: mo.x, z: mo.z, r: S.R, a, ouv: S.ouv, duree: prepa, couleur: col || undefined, effet: (d) => { const n = mo.d.boss ? 5 : 3; for (let i = 0; i < n; i++) { const b = a + S.ouv * 0.8 * (n > 1 ? (i / (n - 1) * 2 - 1) : 0), q = S.R * 0.65; impactRat(S.fx, mo.x + Math.sin(b) * q, mo.z + Math.cos(b) * q, S.R * 0.3); } if (mo.d.boss) secousse(0.15, 0.22); if (dans(d)) toucheRat(mo, S); } }); }
  else if (S.forme === 'ligne') { ligne(a, Math.min(S.L, S.attire || S.saut ? dP + 2 : S.L)); if (S.saut) { const L = Math.min(S.L, dP + 2), f = pointValide(mo.x, mo.z, mo.x + Math.sin(a) * L * 0.9, mo.z + Math.cos(a) * L * 0.9); sauterRat(mo, S, f.x, f.z, prepa); } }
  else if (S.forme === 'eventail') { S.dejaT = null; for (let i = 0; i < S.n; i++) ligne(a + (i - (S.n - 1) / 2) * S.ecart, S.L); }
  else if (S.forme === 'croix') { if (S.ici) for (let i = 0; i < S.n * 2; i++) ligne(a + i * Math.PI / S.n, S.L / 2); else for (const s of [-1, 1]) { const b = a + s * Math.PI / 4; ligne(b, S.L, pp.x - Math.sin(b) * S.L / 2, pp.z - Math.cos(b) * S.L / 2); } }
  else if (S.forme === 'pluie') { const P = [[v.x, v.z]]; for (let i = 1; i < S.n; i++) { const b = i / (S.n - 1) * Math.PI * 2 + Math.random() * 0.8, r = S.ecart * (0.7 + Math.random() * 0.6); P.push([pp.x + Math.cos(b) * r, pp.z + Math.sin(b) * r]); }
    P.forEach(([x, z], i) => { const dd = i * 0.09; cercle(x, z, S.R, prepa + dd); if (S.lance) lanceRat(S.lance, main, x, solA(x, z), z, prepa * 0.3 + dd * 0.5, prepa * 0.7 + dd * 0.5, { ciel: S.lance === 'cire' && mo.d.boss, k: mo.d.boss ? 1.4 : 1 }); }); }
  else if (S.forme === 'ronde') { const b0 = Math.random() * 6.28; for (let i = 0; i < S.n; i++) { const b = b0 + i / S.n * Math.PI * 2; pousseRonde12(pp.x + Math.cos(b) * S.rr, pp.z + Math.sin(b) * S.rr, prepa, S.fx); cercle(pp.x + Math.cos(b) * S.rr, pp.z + Math.sin(b) * S.rr, S.R, prepa); } }
  else if (S.forme === 'pas') { for (let i = 0; i < S.n; i++) { const q = S.pas * (i + 0.8); cercle(mo.x + Math.sin(a) * q, mo.z + Math.cos(a) * q, S.R, prepa + i * S.suite); } }
  else if (S.forme === 'anneau') { const x = mo.x, z = mo.z; zoneAnneau12(mo, x, z, S.R0, S.R, prepa, (t) => { secousse(0.2, 0.3); onde(x, y0 + 0.1, z, S.R, col || '#ff7a2a', 0.45, 0.9); for (let i = 0; i < 9; i++) { const b = i / 9 * 6.28, q = (S.R0 + S.R) / 2, xx = x + Math.cos(b) * q, zz = z + Math.sin(b) * q; boule(xx, solA(xx, zz) + 0.5, zz, 0.9, ['#ffb02e', '#e8541e']); } if (t) toucheRat(mo, S); }); }
  else if (S.forme === 'dos') { const b = Math.atan2(pp.x - mo.x, pp.z - mo.z), f = pointValide(pp.x, pp.z, pp.x + Math.sin(b) * 1.9, pp.z + Math.cos(b) * 1.9); pouf(mo.x, y0, mo.z, 3, SUIE12); impactFumee(mo.x, mo.z, 1.6); mo.x = f.x; mo.z = f.z; mo.ry = Math.atan2(pp.x - f.x, pp.z - f.z); mo.vel = null; pouf(f.x, solA(f.x, f.z), f.z, 3, SUIE12); cercle(f.x, f.z, S.R, prepa); }
}
/* il y va lui-meme : le bond, cale sur la fin du cercle */
function sauterRat(mo, S, x, z, prepa) { const c0 = combat, x0 = mo.x, z0 = mo.z, vol = Math.min(0.42, prepa * 0.55); let t = 0; mo.vel = null;
  effets.push((dt) => { t += dt; if (combat !== c0 || c0.fin || mo.etat !== 'actif') { mo.hop = 0; return true; } if (t < prepa - vol) return false; const k = Math.min(1, (t - prepa + vol) / vol); mo.x = x0 + (x - x0) * k; mo.z = z0 + (z - z0) * k; mo.hop = Math.sin(k * Math.PI) * S.saut; if (k >= 1) { mo.hop = 0; return true; } return false; }); }
/* sous terre : il s'enfonce, une bosse de terre file jusqu'a toi, il ressort au milieu du cercle */
function terrierRat(mo, x, z, prepa) { const c0 = combat, x0 = mo.x, z0 = mo.z, H = (mo.haut || 1.8) + 0.4; let t = 0, tic = 0, fait = false; mo.sousTerre = true; mottes(x0, solA(x0, z0), z0, 5, 0.6);
  effets.push((dt) => { t += dt; const fin = () => { mo.hop = 0; mo.sousTerre = false; return true; }; if (combat !== c0 || c0.fin || mo.etat !== 'actif') return fin();
    if (t < 0.28) { mo.hop = -H * (t / 0.28); return false; } if (t < prepa) { const k = Math.min(1, (t - 0.28) / Math.max(0.1, prepa - 0.38)); mo.x = x0 + (x - x0) * k; mo.z = z0 + (z - z0) * k; mo.hop = -H; if ((tic += dt) > 0.06) { tic = 0; poussiere(mo.x, solA(mo.x, mo.z), mo.z, 2, 0.35, '#8a6a46'); mottes(mo.x, solA(mo.x, mo.z), mo.z, 1, 0.35); } return false; }
    if (!fait) { fait = true; mottes(x, solA(x, z), z, 9, 1.1); } const k = Math.min(1, (t - prepa) / 0.22); mo.hop = -H * (1 - k) + Math.sin(k * Math.PI) * 0.7; return k >= 1 ? fin() : false; }); }
/* un champignon ou un cierge qui sort de terre le temps de la preparation */
function pousseRonde12(x, z, duree, fx) { const c0 = combat, g = new T.Group(), y = solA(x, z), feu = fx === 'feu', pied = new T.Mesh(new T.CylinderGeometry(0.16, 0.2, 0.7, 8), mat(feu ? '#f2e2b8' : '#efe6cf')), tete = feu ? new T.Mesh(new T.ConeGeometry(0.15, 0.42, 7), new T.MeshBasicMaterial({ color: '#ffb02e' })) : new T.Mesh(new T.SphereGeometry(0.42, 12, 7, 0, 6.29, 0, 1.6), mat('#a86ae0')); pied.position.y = 0.35; tete.position.y = feu ? 0.92 : 0.62; g.add(pied, tete); g.traverse((q) => { q.raycast = () => {}; }); g.position.set(x, y, z); scene.add(g); let t = 0;
  effets.push((dt) => { t += dt; if (combat !== c0 || c0.fin || t >= duree) { jeter(g); return true; } const k = Math.min(1, t / 0.25), b = t > duree * 0.6 ? 1 + 0.14 * Math.sin(t * 30) : 1; g.scale.set(k * b, k, k * b); return false; }); }
/* la meche : arrive pres de toi, il s'arrete, siffle et saute ; ceux d'a cote en prennent aussi. Abattu avant, rien n'explose */
function capMeche(mo, ctx) { const M = mo.d.meche; if (!M || mo.etat !== 'actif' || mo.mecheT || !combat || combat.deroute != null || mo.bloqueT > 0) return; const { pp } = ctx; if (Math.hypot(pp.x - mo.x, pp.z - mo.z) > M.pres) return;
  const c0 = combat, x = mo.x, z = mo.z; mo.mecheT = true; mo.bloqueT = M.prepa + 1; mo.cd = 9; mo.geste = null; gesteSort(mo, premierGeste(mo, ['sort', 'bond']), M.prepa); if (!c0.mecheVu) { c0.mecheVu = true; toast(leNom(mo.d) + ' allume sa mèche : sors du grand cercle, il va sauter !', 'alerte'); }
  let t = 0; effets.push((dt) => { t += dt; if (combat !== c0 || c0.fin || mo.etat !== 'actif') return true; if (Math.random() < 0.6) emettre(FX_LUM, 1, { x: mo.x, y: mo.m.position.y + (mo.haut || 1.8), z: mo.z, r: 0.08, v: [0, 1.5, 0], dv: 1.5, vie: [0.15, 0.3], taille: [0.3, 0.05], c: ['#ffffff', '#ffe27a', '#ff7a1e'], a: 0.95 }); return t > M.prepa; });
  zoneDanger({ mo, x, z, r: M.R, duree: M.prepa, couleur: '#ff7a2a', effet: (d) => { const y = solA(x, z); boule(x, y + 0.7, z, 1.7, ['#ffb02e', '#e8541e'], true); impactFeu(x, z, M.R * 0.55); secousse(0.16, 0.25); const p = paysanMesh.position; if (dansDanger(d, p.x, p.z)) { blesserPerso(Math.max(1, Math.round(degSort(mo) / 1.5 * M.x)), mo); if (combat === c0 && !c0.fin) repousserPerso(mo, 1.4); }
    if (combat !== c0 || c0.fin) return; c0.monstres.filter((o) => o !== mo && o.etat === 'actif' && Math.hypot(o.x - x, o.z - z) < M.R + 0.4).forEach((o) => blesser(o, Math.round(o.pvMax * (o.d.boss ? 0.01 : M.allies)), false, 'allie')); if (mo.etat === 'actif') blesser(mo, mo.pv + 1, false, 'allie'); } }); }
/* la musique du Siffleronge : chaque coup recu retarde son air de 1,5 s */
function capMusique(mo) { if (!mo.d.musique) return; if (mo.pvMus != null && mo.pv < mo.pvMus - 1 && (mo.galvT || 0) > 0) { mo.galvT = Math.max(0, mo.galvT - 1.5); if (!(mo.musT > performance.now())) { mo.musT = performance.now() + 1500; chiffre('Couac !', new T.Vector3(mo.x, mo.m.position.y + (mo.haut || 2) + 0.2, mo.z), 'butin'); } } mo.pvMus = mo.pv; }
/* chacun sa barre de vie : le sombre garde celle du boss, le pale a la sienne juste en dessous (un seul boss : la barre ordinaire) */
let BARRE_2 = null; const barreDeux = () => { if (BARRE_2) return BARRE_2; const el = document.getElementById('boss-barre'); if (!el) return null; BARRE_2 = el.cloneNode(true); BARRE_2.id = 'boss-barre-2'; BARRE_2.className = 'boss-barre'; BARRE_2.hidden = true;
  BARRE_2.q = {}; BARRE_2.querySelectorAll('[id]').forEach((x) => { BARRE_2.q[x.id] = x; x.removeAttribute('id'); }); el.after(BARRE_2); return BARRE_2; };
{ const mb = majBarreBoss; majBarreBoss = function (mo) {
    if (!mo.d.frere || mo.d.frere !== 'sombre' || !combat || !combat.monstres.some((o) => o.d.frere === 'pale')) return mb.apply(this, arguments);
    const p = document.getElementById('boss-barre'), el = barreDeux(); if (!el) return; if (p && p._mo === mo) p.hidden = true;
    if (mo.etat === 'mort') { el.hidden = true; return; }
    const pv = Math.max(0, Math.ceil(mo.pv)), e = mo.enrage ? 'en rage' : ''; el._mo = mo; el.hidden = false; if (el._pv === pv && el._e === e && el._m === mo.pvMax) return; el._pv = pv; el._e = e; el._m = mo.pvMax;
    el.q['boss-nom'].textContent = mo.d.nom; el.q['boss-pv'].style.width = (100 * pv / mo.pvMax).toFixed(1) + '%'; el.q['boss-pv-txt'].textContent = fmt(pv) + ' / ' + fmt(mo.pvMax) + ' PV'; el.q['boss-etat'].textContent = e; el.classList.toggle('rage', !!mo.enrage); }; 
  effets.push(() => { if (BARRE_2 && !BARRE_2.hidden && !(combat && combat.monstres.includes(BARRE_2._mo))) BARRE_2.hidden = true; return false; }); }
/* les deux freres : cote a cote ils se couvrent ; l'un tombe, l'autre s'emporte */
const freresRats = (mo) => combat ? combat.monstres.filter((o) => o !== mo && o.etat === 'actif' && o.d.frere && o.d.frere !== mo.d.frere) : [];
function capFreres(mo) { if (!mo.d.frere || mo.etat !== 'actif' || !combat) return; const F = freresRats(mo)[0], c = combat; if (F) { mo.eutFrere = true; mo.couvert12 = Math.hypot(F.x - mo.x, F.z - mo.z) < DUO_RATS.ecart; if (mo.couvert12 && !c.duoVu) { c.duoVu = true; toast('Les deux frères côte à côte se couvrent l’un l’autre (-30 % de dégâts). Éloigne-les !', 'alerte'); } return; }
  mo.couvert12 = false; if (mo.eutFrere && !mo.fureur12) { mo.fureur12 = true; mo.vitM = (mo.vitM || 1) * DUO_RATS.fureurVit; mo.deg = Math.round(mo.deg * DUO_RATS.fureurCoups); if (mo.d.rage && !mo.enrage) { mo.enrage = true; auraRageCorps(mo); } pouf(mo.x, mo.m.position.y, mo.z, 3.4, '#e2413a'); secousse(0.2, 0.35); gesteSort(mo, 'rugir', 0.6); toast(leNom(mo.d) + ' voit son frère tomber : il entre en fureur, plus rapide et plus fort !', 'alerte'); } }
{ const bl = blesser; blesser = function (mo, n, gros, src) { if (mo && mo.couvert12 && mo.etat === 'actif' && typeof n === 'number' && n > 1) n = Math.max(1, Math.round(n * (1 - DUO_RATS.couvre)));
    if (mo && mo.sousTerre && mo.etat === 'actif' && src !== 'allie') { if (!(mo.terreT > performance.now())) { mo.terreT = performance.now() + 500; chiffre('Sous terre', new T.Vector3(mo.x, solA(mo.x, mo.z) + 1.2, mo.z), 'butin'); } return; }
    const vif = mo && mo.etat === 'actif', c0 = combat, r = bl.call(this, mo, n, gros, src);
    if (vif && mo.pv <= 0 && mo.d.seSepare && !mo.separe && c0 && !c0.fin) { mo.separe = true; const [t, k] = mo.d.seSepare, x = mo.x, z = mo.z; c0.total += k; setTimeout(() => { if (combat !== c0 || c0.fin) return; pouf(x, solA(x, z), z, 1.8, '#8a6a46'); if (!c0.separeVu) { c0.separeVu = true; toast('Le manteau s’ouvre : ils étaient deux !', 'alerte'); }
      for (let i = 0; i < k; i++) apparaitre(t, { x: x + (i ? 0.7 : -0.7), z: z + 0.3, apres: (o) => { o.aggro = true; o.renfort = true; } }); }, 350); }
    return r; }; }
/* le sac du Colporat : son butin tombe deux fois */
{ const bu = butin; butin = function (mo) { const r = bu.apply(this, arguments); if (mo && mo.d && mo.d.butinDouble && !mo.butin2) { mo.butin2 = true; bu.apply(this, arguments); } return r; }; }
CAPACITES_AVANT.push(capMusique, capFreres); CAPACITES.push(capMeche, capSortsRats);

/* ---------------- LES FICHES DU BESTIAIRE : les sorts avec leurs vrais chiffres ---------------- */
const FORMES12 = { cercle: 'un cercle sous toi', autour: 'autour de lui', cone: 'un éventail devant lui', ligne: 'une bande', eventail: 'des bandes en éventail', croix: 'des bandes croisées', pluie: 'des cercles', ronde: 'une ronde de cercles', pas: 'des cercles à la suite', anneau: 'un anneau', dos: 'un cercle autour de lui' };
function sortsFicheRats(d, dSort, num, met) { const s = (x) => String(Math.round(x * 100) / 100).replace('.', ',') + ' s';
  if (d.meche) met('meche', 'casse', 'La mèche', 'À moins d’une case et demie de toi, il s’arrête et explose. Les rats dans le cercle y laissent ' + Math.round(d.meche.allies * 100) + ' % de leur vie. Abattu avant, il n’explose pas.', num(fmt(Math.round(dSort / 1.5 * d.meche.x)) + ' dégâts', 'rouge') + num(s(d.meche.prepa) + ' pour esquiver'), 'rouge');
  if (d.saigne) met('saigne12', 'degats', 'Fait saigner', 'Chacun de ses coups te retire un peu de vie pendant ' + d.saigne.duree + ' s, cumulable ' + d.saigne.max + ' fois.', num(String(d.saigne.pct * 100).replace('.', ',') + ' % de ta vie par seconde', 'rouge'), 'rouge');
  if (d.seSepare) met('separe', 'revit', 'Ils étaient deux', 'Quand il tombe, deux Rongemiettes sortent du manteau.', '');
  if (d.butinDouble) met('sac12', 'couronne', 'Le sac plein', 'Son butin tombe deux fois.', '', 'or');
  if (d.musique) met('couac', 'assomme', 'Couac', 'Chaque coup que tu lui portes retarde sa musique de 1,5 s.', '', 'vert');
  if (d.frere) met('freres', 'protege', 'Les deux frères', 'À moins de 3 cases et demie l’un de l’autre, ils se couvrent. Quand l’un tombe, l’autre court plus vite et frappe plus fort.', num('-' + Math.round(DUO_RATS.couvre * 100) + ' % de dégâts côte à côte', 'bleu') + num('+' + Math.round((DUO_RATS.fureurCoups - 1) * 100) + ' % de dégâts en fureur', 'rouge'));
  (d.sortsR || []).forEach((S, i) => met('r' + i, S.pic, S.nom, S.texte, num(FORMES12[S.forme].replace('lui', d.fem ? 'elle' : 'lui')) + num(fmt(Math.round(dSort * S.x)) + ' dégâts', 'rouge') + num(s(S.prepa) + ' pour esquiver') + (S.repousse ? num('te repousse', 'bleu') : '') + (S.attire ? num('te ramène à lui', 'rouge') : '') + (S.assomme ? num('étourdit ' + s(S.assomme), 'rouge') : '') + (S.colle ? num('te retient ' + s(S.colle), 'rouge') : '') + (S.ralentit ? num('ralentit ' + s(S.ralentit), 'bleu') : '') +
    (S.flaque ? num((S.flaque === 'feu' ? 'brûle au sol ' : S.flaque === 'poison' ? 'flaque de poison ' : 'flaque qui ralentit ') + s(S.duree || 4), S.flaque === 'cire' || S.flaque === 'soupe' ? 'bleu' : 'rouge') : '') + num('toutes les ' + s(S.periode)), S.fx === 'poison' ? 'vert' : 'violet')); }

/* ---------------- L'ARENE DEV : les essayer un par un, en groupe, et les trois versions de chaque boss ---------------- */
AVANT_PREMIERE.unshift(...RATS_BOSS, ...RATS_ORDI);
Object.assign(GROUPES_DEV, { ratsNuee: { nom: 'Rats : la nuée', liste: { rongemiette: 5, couverclard: 1, crachenoyau: 2 } }, ratsAtelier: { nom: 'Rats : poudre et vapeur', liste: { mechecourte: 3, fouillard: 1, bouillotard: 1, boulonneur: 1 } }, ratsNuit: { nom: 'Rats : la nuit', liste: { taillegouttiere: 2, lanterneux: 1, chauveSuif: 2, grappinard: 1 } },
  ratsCour: { nom: 'Rats : la cour', liste: { rouillard: 2, tambourrat: 1, siffleronge: 1, empilerat: 1 } }, ratsMarche: { nom: 'Rats : le marché', liste: { colporat: 1, fiolard: 1, vieilleMoustache: 1, blattarde: 2 } }, ratsDame: { nom: 'Dame Gratte-Fond (115)', liste: { gratteFond: 1, rongemiette: 3 } },
  ratsDuoA: { nom: 'Les deux rats, version A', liste: { ratasuie: 1, ratacire: 1 } }, ratsDuoB: { nom: 'Les deux rats, version B', liste: { ratasuieB: 1, ratacireB: 1 } }, ratsDuoC: { nom: 'Les deux rats, version C', liste: { ratasuieC: 1, ratacireC: 1 } } });
AUTO_DEMI.gratteFond = 3.5; /* (ses coups de louche : 280 sans armure a la 115, comme les autres demi-boss ; 80 sans cette ligne) */
window.RATS12 = { RATS_P12, RATS_ORDI, RATS_BOSS, sortsFicheRats, impactRat, lanceRat, jouerSortRat, DUO_RATS };
}
