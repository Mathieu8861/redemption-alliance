'use strict';
/* LE BESTIAIRE ADMIN (05/12/2026, Mathieu : « une interface admin du jeu ou je peux cliquer sur un monstre, savoir ce qu'il fait, les degats qu'il fait,
   les sorts en combien de temps, la vie, les cooldowns etc., et pouvoir les modifier moi-meme et appuyer sur un bouton pour apporter la modification ;
   commence par les monstres 1 a 50 » ; « comme le bestiaire, mais version admin en gros » ; au formulaire : la base de l'alliance, « ton mode test,
   puis Publier », « les admins du site »).
   - Les reglages vivent dans la base (DAMOCLES/sql/097) : { type : { reglage : nombre } }, deux jeux : l'ESSAI (lu par le mode test, par-dessus le publie)
     et le PUBLIE (lu par tous les joueurs). Le jeu les lit au demarrage puis toutes les 5 min, et ne les pose jamais pendant un combat (au suivant).
   - Un reglage est un nombre de la fiche du monstre (MONSTRES[type]), a plat (« cadence ») ou dans un sort (« jet.periode ») ; la vie et le coup sont des
     multiplicateurs (pvX, degX) de ses fonctions pv / deg : la progression d'une vague a l'autre reste la meme. Les valeurs d'origine sont gardees
     (RM_ORIG) : un reglage retire ou annule les remet telles quelles. Un sort partage entre deux monstres est copie avant d'etre change.
   - La fenetre (ouvrirBestiaireAdmin) : la liste des monstres des vagues 1 a 50 par palier, les reglages du monstre choisi en clair (recharge, temps
     pour esquiver, rayon, degats...), et a cote sa vraie fiche du bestiaire des joueurs, recalculee a chaque chiffre tape. */

const RM = { publie: {}, essai: {}, lu: 0, admin: null, journal: [], brouillon: null, sel: null, n: null, t: 0, mode: 'normal' };
const RM_ORIG = {};

/* ---------- les champs : nom, unite, aide ---------- */
const RM_FORMATS = { s: ['s', 1], cases: ['cases', 1 / S], pct: ['%', 100], x: ['×', 1], n: ['', 1] };
const RM_CHAMPS = {
  cadence: ['Coup au contact : toutes les', 's'], vitesse: ['Vitesse de marche', 'n', '2,8 = lent, 4 = rapide'], portee: ['Portée de son coup', 'cases'], armure: ['Armure', 'pct', 'part de tes dégâts bloquée'],
  autoX: ['Coup de boss : force en plus', 'x'], casse: ['Chance de viser tes bâtiments', 'pct'], degSort: ['Force de ses sorts', 'x', 'un sort fait son Coup × ce nombre (× les dégâts du sort, s’il en a) ; ses coups simples ne changent pas'], aggroR: ['Distance où il te repère', 'cases'],
  charge: ['Charge : toutes les', 's'], pique: ['Vol en piqué : toutes les', 's'], chargeMax: ['Charge : distance', 'cases'], chargePrepa: ['Charge : temps pour esquiver', 's'], chargeVitesse: ['Charge : vitesse de la ruée', 'n'],
  brassard: ['Coup de brassard : toutes les', 's'], brassardR: ['Coup de brassard : rayon', 'cases'], 'sortsX.brassard': ['Coup de brassard : dégâts', 'x', 'son Coup × Force de ses sorts × ce nombre ; 1 = rien en plus'], 'sortsX.charge': ['Charge : dégâts', 'x', 'son Coup × Force de ses sorts × ce nombre ; 1 = rien en plus'], 'sortsX.bond': ['Bond : dégâts', 'x', 'son Coup × Force de ses sorts × ce nombre ; 1 = rien en plus'],
  'sortsX.seisme': ['Séisme : dégâts', 'x', 'son Coup × Force de ses sorts × ce nombre ; 1 = rien en plus'], 'sortsX.geyser': ['Geyser : dégâts', 'x', 'son Coup × Force de ses sorts × ce nombre ; 1 = rien en plus'], 'sortsX.bourrasque': ['Bourrasque : dégâts', 'x', 'son Coup × Force de ses sorts × ce nombre ; 1 = rien en plus'], repousse: ['Recul infligé', 'cases'],
  protege: ['Bouclier de cristal : toutes les', 's'], soigne: ['Soin : toutes les', 's'], galvanise: ['Galvanise : toutes les', 's'],
  carapace: ['Carapace : toutes les', 's'], epinesRenvoi: ['Carapace : coups renvoyés', 'pct'], lance: ['Lance d’os : toutes les', 's'], lanceVolee: ['Lance d’os : écart de l’éventail', 'n'], lancePrepa: ['Lance d’os : temps pour esquiver', 's'],
  bondit: ['Bond : toutes les', 's'], bondPrepa: ['Bond : temps pour esquiver', 's'],
  seisme: ['Séisme : toutes les', 's'], seismeR: ['Séisme : rayon', 'cases'], seismeProche: ['Séisme : il attend que tu sois à', 'cases', 'en plus du rayon'], seismeDuree: ['Séisme : temps pour esquiver', 's'],
  appel: ['Attraction : toutes les', 's'], appelStun: ['Attraction : étourdi pendant', 's'], appelX: ['Attraction : dégâts', 'x'], assomme: ['T’assomme pendant', 's'], ralentit: ['Te ralentit pendant', 's'], menotte: ['Menottes : pendant', 's'],
  vivacite: ['Vivacité de ses gestes', 'x', 'plus haut = sorts au contact plus rapides'], bondVif: ['Bond : vivacité en plus', 'x'], bonditR: ['Bond : rayon', 'cases'], bonditPortee: ['Bond : portée (en cases)', 'n'], bonditMin: ['Bond : seulement à plus de', 'cases'], bonditMax: ['Bond : portée max', 'cases'], bonditH: ['Bond : hauteur du saut', 'n'],
  boue: ['Crachat : toutes les', 's'], boueR: ['Crachat : rayon', 'cases'], boueColle: ['Crachat : collé pendant', 's'], boueEsq: ['Crachat : temps pour esquiver', 's'], boueN: ['Crachat : boules d’un coup', 'n'], boueEcart: ['Crachat : écart entre les boules', 'cases'],
  bourrasque: ['Bourrasque : toutes les', 's'], bourrasqueR: ['Bourrasque : portée', 'cases'], brassardEsquive: ['Coup de brassard : temps pour esquiver', 's'], bucheron: ['Coups sur les tours', 'x'],
  cawotteRoyale: ['Cawotte royale : toutes les', 's'], fumee: ['Nuages de fumée : toutes les', 's'], fumeeN: ['Nuages de fumée : nombre', 'n'], fumeeR: ['Nuages de fumée : rayon', 'cases'], garde: ['Recule si tu es à moins de', 'cases'],
  geyser: ['Geyser : toutes les', 's'], moulinetR: ['Moulinet : rayon', 'cases'], pluie: ['Pluie : toutes les', 's'], rappel: ['Renforts : toutes les', 's'], revitRage: ['Se relève enragé : force', 'x'],
  rageSeuil: ['Rage : se déclenche sous', 'pct', 'part de sa vie ; 0 = jamais de rage'], rageCoups: ['Rage : coups plus rapides', 'x'], rageSorts: ['Rage : sorts plus souvent', 'x'],
  rappelDif: ['Renforts : toutes les', 's'], renfortsN: ['Renforts : monstres par appel', 'n'], troupeMax: ['Renforts : troupe debout au plus', 'n'], renfortsPremier: ['Renforts : premier appel après', 's'], troupeProtege: ['Renforts : chaque monstre près de lui retire', 'pct', 'de tes dégâts au boss (60 % au plus)'],
  roulade: ['Roulade : toutes les', 's'], soinBoss: ['Soin sur un boss', 'pct', 'part de la vie du boss'], chargeLarg: ['Charge : largeur de la bande', 'n'],
  'scorpKit.carapace': ['Carapace : part de tes coups encaissée', 'pct'], 'scorpKit.ouverture': ['Carapace : dard planté, tes coups', 'x', '×2,5 = deux fois et demie plus forts'],
  degIle: ['Coups : force en plus sur l’île', 'x'], souffleSolX: ['Souffle : brûlure du sol', 'x'], protegeN: ['Bouclier de cristal : monstres protégés', 'n'], protegeT: ['Bouclier de cristal : dure', 's'], chargeRepousse: ['Charge : recul', 'cases'],
  coupDuree: ['Durée d’un coup', 's'], elanCoup: ['Élan avant un coup', 's'], corps: ['Largeur du corps', 'n'], coinceDelai: ['Coincé contre le décor : s’enfouit après', 's'], engage: ['Engage le combat à', 'n'], volVie: ['Vol de vie', 'pct'], vole: ['Vole', 'n'], sentLeSang: ['Sent le sang', 'n'], eauSoin: ['Soin dans l’eau', 'n'], delaiPlus: ['Marteau : temps en plus pour esquiver', 's'], vitesseIle: ['Vitesse de marche sur l’île', 'n', 'sa vitesse en jeu, rage de l’île à part'], rappelIle: ['Renforts : toutes les', 's'],
  ralentitX: ['Te ralentit : vitesse en moins', 'pct'], soinPct: ['Soin : vie rendue', 'pct', 'part de la vie du monstre soigné'], soinR: ['Soin : rayon', 'cases'],
  galvaVit: ['Galvanise : vitesse de marche', 'x', '1,3 = 30 % plus vite'], galvaCoups: ['Galvanise : vitesse des coups', 'x', '1,5 = coups 50 % plus rapides'], galvaR: ['Galvanise : rayon', 'cases'], galvaDuree: ['Galvanise : dure', 's'],
  protegeX: ['Bouclier de cristal : dégâts en moins', 'pct'], pierre: ['Peau de pierre : toutes les', 's'], pierreX: ['Peau de pierre : dégâts en moins', 'pct'], pierreT: ['Peau de pierre : dure', 's'],
  carapaceX: ['Carapace : dégâts en moins', 'pct'], carapaceT: ['Carapace : dure', 's'], revitPv: ['Se relève : avec', 'pct', 'part de sa vie'],
  'poison.0': ['T’empoisonne : part de ta vie par seconde', 'pct'], 'poison.1': ['T’empoisonne : dure', 's'], 'poisonFixe.0': ['Morsure empoisonnée : dégâts par seconde', 'n'], 'poisonFixe.1': ['Morsure empoisonnée : dure', 's'],
  /* (30/12/2026, « partVie, c'est quoi ? », Mathieu : tout réglage montré ici a un nom en clair ; à vérifier avec traces/chargement/plans-gg-noms-reglages.js quand un monstre reçoit un nouveau chiffre) */
  partVie: ['Sort au sol pas esquivé : coûte au moins', 'pct', 'part de la vie du joueur, même avec un gros équipement ; 0 = jamais de minimum'], appelLoin: ['Attraction : te pose à', 'cases', 'devant lui'],
  'mesureTk.vit': ['Mesure de guerre : vitesse de marche', 'x', '1,3 = 30 % plus vite'], 'mesureTk.coups': ['Mesure de guerre : vitesse des coups', 'x', '1,3 = coups 30 % plus rapides'], 'saigne.max': ['Saignement : plaies à la fois au plus', 'n'], 'saigne.pct': ['Saignement : part de ta vie par seconde', 'pct', 'pour chaque plaie'],
  'ponte.n': ['Ponte : œufs', 'n'], 'ponte.max': ['Ponte : œufs et petits au plus', 'n'], 'totems.n': ['Totems : nombre', 'n'], 'crachat.n': ['Crachat : boules d’un coup', 'n'], 'crachat.ecart': ['Crachat : écart entre les boules', 'cases'], 'bombardement.ecart': ['Bombardement : écart entre les bombes', 'cases'], 'bombardement.n': ['Bombardement : bombes', 'n'],
  'salve.n': ['Salve : tirs d’affilée', 'n'], 'salve.ecart': ['Salve : temps entre deux tirs', 's'], 'salve.x': ['Salve : dégâts d’un tir', 'x'], 'ultime.n': ['Nuit et météorites : météorites', 'n'], 'grappin.min': ['Grappin : seulement à plus de', 'cases'], 'grappin.max': ['Grappin : portée', 'cases'],
  'meche.pres': ['Explosion : il s’allume à moins de', 'cases'], 'meche.allies': ['Explosion : blesse aussi les monstres autour', 'pct', 'part de leur vie'], 'dosGM.x2': ['Second coup : dégâts', 'x'], 'dosGM.portee': ['Second coup : si tu es à moins de', 'cases'], 'dosGM.repli': ['Second coup : puis il bondit à', 'cases'],
  'bulleGM.part': ['Bulle : dégâts en moins', 'pct'], 'wabKit.phase.vague': ['Phases : une vague de renforts toutes les', 's'], 'goulKit.pause': ['Kit : pause entre deux sorts', 's'], 'goulKit.carapace': ['Carapace : dégâts en moins sur ses écailles', 'pct'],
  souffle: ['Souffle : toutes les', 's'], souffleR: ['Souffle : longueur', 'cases'], souffleOuv: ['Souffle : ouverture du cône', 'n', 'demi-angle en radians'], souffleSol: ['Souffle : sol en feu pendant', 's'], soufflePrepa: ['Souffle : temps pour esquiver', 's']
};
const RM_GROUPES = { boomerang: 'Boomerang', ultime: 'Nuit et météorites', crachat: 'Crachat', ponte: 'Ponte', totems: 'Totems', saigne: 'Saignement', obus: 'Obus', salve: 'Salve', grappin: 'Grappin', bombardement: 'Bombardement', meche: 'Explosion', mesureTk: 'Mesure de guerre', goulKit: 'Kit', bulleGM: 'Bulle', dosGM: 'Second coup', jet: 'Jet', tourbillon: 'Tourbillon', faille: 'Faille', malefice: 'Maléfice', epinesVolee: 'Volée d’épines', reincarnation: 'Réincarnation', lanceLoin: 'Lance d’os de loin', seismeCentre: 'Séisme', normal: 'Mode normal', sortsX: 'Dégâts des sorts',
  bain: 'Bain de boue', marteauMoon: 'Marteau de Moon', affaibli: 'À genoux', lanceVent: 'Lance de vent', tornades: 'Tornades', geyserRage: 'Geysers de rage', invoque: 'Invocation', racines: 'Racines', lianes: 'Lianes', pluieGlands: 'Pluie de glands',
  enfouit: 'Enfouissement', enracine: 'Enracinement', regard: 'Regard', tempete: 'Tempête', avale: 'Avale', lancer: 'Lancer de Tronknyde', tirLoin: 'Tir de loin', titan: 'Titan',
  dard: 'Dard', pinces: 'Pinces', balayage: 'Balayage', venin: 'Pluie de venin', tambour: 'Tambour de guerre', noix: 'Pluie de noix de coco', geysers: 'Geysers de fange', boufcouls: 'Ruée des Boufcouls', anneaux: 'Anneaux de fumée', bondFumee: 'Nuage du bond', scorpKit: 'Kit', wabKit: 'Kit du Docteur',
  frenesie: 'Frénésie', soinZone: 'Soin de pluie', hypnose: 'Hypnose', bondLoin: 'Bond de loin', machoire: 'Mâchoire', plongeeVase: 'Plongée dans la vase', crue: 'Crue', odeurSang: 'Odeur du sang', ruee: 'Ruée', queue360: 'Coup de queue', rode: 'Rôde autour de toi',
  flaqueMort: 'Flaque à sa mort', crachatMut: 'Crachat mutagène', pince: 'Pince', pique: 'Vol en piqué', danse: 'Danse', malediction: 'Malédiction', rafale: 'Rafale des tourelles', autos: 'Coups normaux', calme: 'Calme', vie: 'Vie', phase: 'Phases', saisie: 'Main mécanique', harpon: 'Harpon' };
const RM_SOUS = { periode: ['toutes les', 's'], R: ['rayon', 'cases'], breche: ['largeur de la brèche', 'n', 'en radians : 1 = 57 degrés'], prepa: ['temps pour esquiver', 's'], x: ['dégâts', 'x'], n: ['nombre', 'n'], max: ['au plus', 'n'], duree: ['dure', 's'], min: ['distance mini', 'cases'],
  loin: ['il lance quand tu es à plus de', 'cases'], monte: ['temps pour sortir de terre', 's'], parCase: ['dégâts en plus par case', 'x'], centre: ['dégâts au centre', 'x'], bord: ['dégâts au bord', 'x'],
  lance: ['lance d’os : toutes les', 's'], lancePrepa: ['lance d’os : temps pour esquiver', 's'], epinesRenvoi: ['carapace : coups renvoyés', 'pct'], charge: ['charge', 'x'], seisme: ['séisme', 'x'], boue: ['crachat', 'x'],
  R2: ['grand rayon', 'cases'], Rr: ['rayon des racines', 'cases'], Rz: ['rayon', 'cases'], avant: ['avant', 's'], balaye: ['balayage', 'x'], bond: ['bond', 'x'], bourrasque: ['bourrasque', 'x'], geyser: ['geyser', 'x'], marteau: ['marteau', 'x'], moulinet: ['moulinet', 'x'], brassard: ['coup de brassard', 'x'],
  bat: ['part de la vie d’un bâtiment touché', 'pct'], cadence: ['toutes les', 's'], portee: ['portée', 'cases'], casse: ['part qui casse les bâtiments', 'pct'], coupPrepa: ['coup : temps pour esquiver', 's'], ecorce: ['écorce', 'n'], ecrase: ['écrasement', 'x'],
  larg: ['largeur', 'cases'], noeuds: ['nœuds', 'n'], renoeuds: ['nœuds en plus', 'n'], pas: ['pas', 's'], plante: ['planté pendant', 's'], pousse: ['pousse en', 's'], pv: ['vie', 'n'], r: ['rayon', 'cases'], reSeuil: ['seuil', 'pct'], regen: ['soin', 'pct'],
  repos: ['de nouveau après la fin', 's'], repousse: ['recul', 'cases'], seuil: ['sous', 'pct'], soin: ['soin', 'pct'], souches: ['souches', 'n'], tour: ['durée d’un tour', 's'], tours: ['tours', 'n'], v: ['sa vitesse dedans', 'x'], xBond: ['dégâts du bond', 'x'], larg2: ['largeur', 'cases'],
  paralysie: ['paralysé pendant', 's'], impact: ['moment du coup', 's'], ouv: ['ouverture du cône', 'n'], tenu: ['te tient pendant', 's'], leve: ['levée en', 's'], vol: ['retombe en', 's'], ecart: ['écart', 'n'],
  pct: ['part de ta vie', 'pct'], flaque: ['flaque : ralentit pendant', 's'], largeur: ['largeur', 'cases'], sur: ['sur', 'n'], rayon: ['rayon de la pluie', 'cases'],
  t: ['dure', 's'], deg: ['dégâts', 'x'], de: ['de', 'n'], a: ['à', 'n'], morsures: ['morsures', 'n'], saut: ['saut', 'n'], tell: ['annonce', 's'], desc: ['s’enfonce en', 's'], suit: ['la bosse te suit pendant', 's'], vBosse: ['vitesse de la bosse', 'n'],
  assomme: ['assommé pendant', 's'], vit: ['vitesse en plus', 'x'], cad: ['coups plus rapides', 'x'], soinPvMax: ['soin à chaque coup', 'pct'], seuilVol: ['sous', 'pct'], sorts: ['recharges des sorts', 'x'], vitesse: ['vitesse', 'n'], decolle: ['décolle en', 's'], atterrit: ['retombe en', 's'],
  haut: ['hauteur', 'n'], suite: ['ruées d’affilée', 'n'], suiteFrenesie: ['ruées d’affilée en frénésie', 'n'], suitePrepa: ['ruée suivante : temps pour esquiver', 's'], apres: ['après', 's'], pause: ['pause', 's'], recul: ['recul', 'cases'], tRecul: ['durée du recul', 's'],
  vTour: ['vitesse en tournant', 'x'], vAssaut: ['vitesse d’assaut', 'n'], avance: ['avance', 'n'], tourne: ['tourne', 'n'], arret: ['arrêt', 's'], toucher: ['touche', 'n'], cac: ['au contact', 'n'], tir: ['de loin', 'n'], puissance: ['puissance', 'x'], base: ['de base', 'n'],
  parJoueur: ['par joueur', 'n'], parDeuxJoueurs: ['par deux joueurs', 'n'], maxParJoueur: ['au plus par joueur', 'n'], taille: ['taille', 'x'], cadenceTir: ['tirs plus rapides', 'x'], degats: ['dégâts', 'n'], lent: ['ralenti pendant', 's'], jet: ['jet', 'n'], retour: ['retour', 's'],
  tire: ['tire', 'n'], poing: ['coup de poing', 'n'], prepaPoing: ['poing : temps pour esquiver', 's'], rPoing: ['poing : rayon', 'cases'], ouvPoing: ['poing : ouverture', 'n'], maudit: ['maudit', 'x'], plusRebond: ['rebond en plus', 'n'], decale: ['décalage entre deux bandes', 's'] };
/* LES SORTS RANGÉS EN LISTE (30/12/2026, « dans le bestiaire admin j'ai pas le droit d'avoir les sorts des monstres ? les nouveaux monstres ? », Mathieu) : depuis les rats du palier 12, les
   sorts d'un monstre sont une liste de fiches (sortsR, 27z-rats-p12.js) ; l'admin ne lisait que les réglages posés un par un. Chaque sort a son bloc, à son nom. Dans un réglage, un sort porte
   son nom et pas son rang (« sortsR.bond.x ») : en ajouter un ne déplace pas les réglages des autres.
   LES MÉCANIQUES (RM_MECAS) : ce qu'un boss fait en plus de ses sorts, et dont les chiffres vivent dans les règles de son lieu. { type : { cle : { nom, pic, o : ces règles, L : { chemin : [nom, unité, aide] } } } } */
const RM_SORTS_R = { periode: ['toutes les', 's'], prepa: ['temps pour esquiver', 's'], x: ['dégâts', 'x'], R: ['rayon', 'cases'], R0: ['centre sans danger : rayon', 'cases'], L: ['longueur', 'cases'], larg: ['largeur', 'cases'], ouv: ['ouverture', 'n', 'de chaque côté, en radians : 1 = 57 degrés'], n: ['nombre', 'n'], ecart: ['écart', 'n'],
  max: ['seulement à moins de', 'cases'], min: ['seulement à plus de', 'cases'], repousse: ['te repousse de', 'cases'], ralentit: ['te ralentit pendant', 's'], assomme: ['t’étourdit pendant', 's'], colle: ['te retient pendant', 's'], duree: ['sa flaque reste', 's'], pas: ['distance entre deux impacts', 'cases'], suite: ['temps entre deux impacts', 's'],
  rr: ['distance autour de toi', 'cases'], double: ['passage suivant après', 's'], vise: ['vise là où tu cours', 'pct', '0 = à tes pieds, 100 = pile là où tu vas'], sous: ['seulement sous', 'pct', 'part de sa vie'], decale: ['temps entre deux tirs', 's'], dans: ['part après', 's'], pause: ['pause avant', 's'] };
const rmSlug = (n) => String(n || '').normalize('NFD').replace(/[\u0300-\u036f]/g, '').toLowerCase().replace(/[^a-z0-9]+/g, '-').replace(/^-|-$/g, '');
const rmCleSort = (L, i) => { const c = rmSlug(L[i] && L[i].nom) || 's' + i; return L.findIndex((S) => rmSlug(S && S.nom) === c) === i ? c : c + '-' + (i + 1); }, rmRangSort = (L, c) => Array.isArray(L) ? L.findIndex((S, i) => rmCleSort(L, i) === c) : -1;
const RM_MECAS = {}, rmMeca = (t, p) => { const k = p.split('.'), M = k[0] === 'meca' && RM_MECAS[t] && RM_MECAS[t][k[1]]; return M ? { M, c: k.slice(2) } : null; };
const rmMecaLire = (t, p) => { const Q = rmMeca(t, p); if (!Q) return undefined; let o = Q.M.o; Q.c.forEach((k) => { o = o == null ? undefined : o[k]; }); return o; };
const rmMecaPoser = (t, p, v) => { const Q = rmMeca(t, p); if (!Q) return; let o = Q.M.o; Q.c.slice(0, -1).forEach((k) => { o = o == null ? undefined : o[k]; }); if (o && typeof o === 'object') o[Q.c[Q.c.length - 1]] = v; }; /* (ces règles sont lues en direct par le combat : écrites sur place) */
const RM_KITS = new Set(['scorpKit', 'titan', 'wabKit']); /* (des sorts ranges dans un kit : Scorpal, le titan de Moon et du Dragon Cochon, le Docteur Wabbenstein ; leurs chiffres jusqu'a quatre niveaux) */
const RM_CACHES = new Set(['porteeV1', 'galop', 'joueursSimu', 'vagueIle', 'ombre', 'vol', 'battements', 'feuTaille', 'haut', 'taille', 'basCorps', 'titan', 'iconeIle']); /* (l'allure, pas le jeu) */
/* les reglages que le combat lit pour chaque monstre meme quand sa fiche ne les donne pas (leur valeur par defaut entre parentheses dans le code) */
const RM_FACULTATIFS = (d) => [(d.charge || d.pique) && ['chargePrepa', d.boss ? ESQUIVE.grandeCharge : ESQUIVE.charge], d.bondit && ['bondPrepa', ESQUIVE.bond], d.seisme && ['seismeDuree', 1.3], d.souffle && ['soufflePrepa', 1.0],
  /* (10/12/2026, « rajoute le fait qu'on puisse aussi modifier les degats des sorts, la pour la charge j'ai pas », Mathieu, sur le Drakoalak : les degats propres
     d'un sort, sortsX, que le combat lit a 1 quand la fiche n'en donne pas) */
  (d.charge || d.pique) && ['sortsX.charge', 1], d.bondit && ['sortsX.bond', 1], d.seisme && ['sortsX.seisme', 1], d.geyser && ['sortsX.geyser', 1], d.bourrasque && ['sortsX.bourrasque', 1], d.brassard && ['sortsX.brassard', 1],
  d.ralentit && ['ralentitX', SOUTIEN_MONSTRE.lenteur], d.soigne && !d.soinZone && ['soinPct', SOUTIEN_MONSTRE.soin], d.soigne && !d.soinZone && ['soinBoss', SOUTIEN_MONSTRE.soinBoss], d.soigne && !d.soinZone && ['soinR', SOUTIEN_MONSTRE.soinR],
  d.galvanise && ['galvaVit', SOUTIEN_MONSTRE.galvaVit], d.galvanise && ['galvaCoups', SOUTIEN_MONSTRE.galvaCoups], d.galvanise && ['galvaR', SOUTIEN_MONSTRE.galvaR], d.galvanise && ['galvaDuree', SOUTIEN_MONSTRE.galvaT],
  d.protege && ['protegeX', SOUTIEN_MONSTRE.protege], d.pierre && ['pierreX', SOUTIEN_MONSTRE.pierre], d.pierre && ['pierreT', SOUTIEN_MONSTRE.pierreT],
  d.carapace && ['carapaceX', SOUTIEN_MONSTRE.carapace], d.carapace && ['carapaceT', SOUTIEN_MONSTRE.carapaceT], d.revit && !d.zombie && ['revitPv', SOUTIEN_MONSTRE.revitPv],
  Array.isArray(d.poison) && ['poison.0', d.poison[0]], Array.isArray(d.poison) && ['poison.1', d.poison[1]], Array.isArray(d.poisonFixe) && ['poisonFixe.0', d.poisonFixe[0]], Array.isArray(d.poisonFixe) && ['poisonFixe.1', d.poisonFixe[1]],
  rmSimple(d.frenesie) && d.frenesie.R && ['frenesie.vit', SOUTIEN_MONSTRE.galvaVit], rmSimple(d.frenesie) && d.frenesie.R && ['frenesie.cad', SOUTIEN_MONSTRE.galvaCoups], /* (les chiffres des sorts de soutien, 21-combat.js SOUTIEN_MONSTRE, 10/12/2026) */
  d.rage && ['rageSeuil', RAGE_BOSS.seuil], d.rage && ['rageCoups', RAGE_BOSS.coups], d.rage && ['rageSorts', RAGE_BOSS.sorts], /* (la rage et les renforts, 05/12/2026 : 20-monstres.js, RAGE_BOSS, nbRenforts) */
  d.boss && d.renforts && ['rappel', RAPPEL_TROUPE], d.boss && d.renforts && ['rappelDif', DUR.rappel], d.boss && d.renforts && ['renfortsN', 2], d.boss && d.renforts && ['troupeMax', TROUPE_MAX], d.boss && d.renforts && ['renfortsPremier', 12], d.boss && d.renforts && ['troupeProtege', PROTEGE_TROUPE]].filter(Boolean);

/* ---------- lire et poser les reglages ---------- */
const rmSimple = (o) => !!o && typeof o === 'object' && Object.getPrototypeOf(o) === Object.prototype;
function rmBase(t) { const d = MONSTRES[t], O = RM_ORIG[t] || {}, base = {}; Object.keys(d).forEach((k) => { base[k] = (('@' + k) in O) ? O['@' + k].v : (k in O ? O[k].v : d[k]); }); Object.keys(O).forEach((k) => { if (k[0] !== '@' && !k.startsWith('meca.') && !(k in base)) base[k] = O[k].v; }); return base; } /* (sa fiche d'origine, sans les reglages poses) */
const rmFeuilles = (o, pre, prof, f) => Object.keys(o).forEach((s) => { const w = o[s], p = pre + '.' + s; if (typeof w === 'number') f(p, w); else if (prof > 1 && rmSimple(w)) rmFeuilles(w, p, prof - 1, f); });
const rmCopie = (o) => Array.isArray(o) ? o.map(rmCopie) : rmSimple(o) ? Object.keys(o).reduce((a, k) => { a[k] = rmCopie(o[k]); return a; }, {}) : o; /* (un sort et ses sous-parties, avant d'en changer un chiffre) */
function rmChamps(t) { /* les reglages modifiables d'un monstre, dans leur ordre, avec leur valeur d'origine */
  const d = MONSTRES[t]; if (!d) return []; const L = [], vu = new Set(), voir = (p, v0) => { if (vu.has(p) || typeof v0 !== 'number' || !isFinite(v0)) return; vu.add(p); L.push({ p, v0 }); };
  const base = rmBase(t);
  Object.keys(base).forEach((k) => { const v = base[k]; if (RM_CACHES.has(k) || k === 'pv' || k === 'deg') return;
    if (k === 'sortsR' && Array.isArray(v)) { v.forEach((S, i) => { const pre = 'sortsR.' + rmCleSort(v, i) + '.', va = (o, q) => Object.keys(o).forEach((c) => { const w = o[c]; if (typeof w === 'number') { if (c in RM_SORTS_R) voir(q + c, w); } else if (w && typeof w === 'object') va(w, q + c + '.'); }); va(S, pre); }); return; } /* (les sorts rangés en liste, chacun à son nom) */
    if (typeof v === 'number') voir(k, v); else if (v && typeof v === 'object' && !Array.isArray(v)) rmFeuilles(v, k, k === 'normal' ? 2 : RM_KITS.has(k) ? 3 : 1, voir); }); /* (le mode normal d'un boss : ses sorts entiers aussi, la Volee d'epines et la Reincarnation du Chafer Cuirasse ; un kit, jusqu'a quatre niveaux) */
  RM_FACULTATIFS(base).forEach(([p, def]) => { if (!vu.has(p) && (p !== 'rappelDif' || rmDeuxModes(t))) { vu.add(p); L.push({ p, v0: def, defaut: true }); } });
  { const M = RM_MECAS[t], O = RM_ORIG[t] || {}; if (M) Object.keys(M).forEach((g) => Object.keys(M[g].L).forEach((c) => { const p = 'meca.' + g + '.' + c; voir(p, p in O ? O[p].v : rmMecaLire(t, p)); })); } /* (les mécaniques d'un boss) */
  const fin = (c) => /^(rage|renforts|troupe|rappel)/.test(c.p) ? 1 : 0; L.sort((a, b) => fin(a) - fin(b)); /* (la rage et les renforts en dernier, ensemble) */
  return L;
}
function rmEtiquette(t, p) { /* le nom d'un reglage, en clair (un reglage du mode normal porte le nom du meme reglage : les onglets Normal / Difficile les separent) */
  if (p.startsWith('normal.')) return rmEtiquette(t, p.slice(7)); if (p.startsWith('ile.')) return rmEtiquette(t, p.slice(4));
  const d = MONSTRES[t], k = p.split('.');
  if (k[0] === 'meca') { const Q = rmMeca(t, p), E = Q && Q.M.L[Q.c.join('.')]; return E ? [Q.M.nom + ' : ' + E[0], E[1], E[2] || ''] : [p, 'n', 'réglage avancé']; }
  if (k[0] === 'sortsR') { const L = d.sortsR || [], S = L[rmRangSort(L, k[1])] || {}, c = k[k.length - 1]; let E = RM_SORTS_R[c] || [c, 'n']; if (c === 'ecart' && S.forme === 'pluie') E = ['écart entre les impacts', 'cases']; if (c === 'ecart' && S.forme === 'eventail') E = ['écart entre deux bandes', 'n', 'en radians : 1 = 57 degrés']; if (c === 'n') E = [S.forme === 'eventail' ? 'bandes' : S.forme === 'croix' ? 'branches' : 'impacts', 'n'];
    const rang = k.length > 3 ? (k[2] === 'etapes' ? 'coup ' + (+k[3] + 1) : k[2] === 'enchaine' ? 'coup ' + (+k[3] + 2) : 'onde ' + ((/^\d+$/.test(k[3]) ? +k[3] : 0) + 2)) + ' : ' : ''; return [(S.nom || k[1]) + ' : ' + rang + E[0], E[1], E[2] || '']; }
  if (RM_KITS.has(k[0]) && k.length >= 3 && !RM_CHAMPS[p]) { const s = RM_SOUS[k[k.length - 1]] || [k[k.length - 1], 'n']; return [(RM_GROUPES[k[1]] || k[1]) + ' : ' + (k.length === 4 ? k[2] + ' : ' : '') + s[0], s[1], '']; }
  if (RM_CHAMPS[p]) { const c = RM_CHAMPS[p]; let nom = c[0]; if (p === 'seisme' || p.startsWith('seisme')) nom = nom.replace('Séisme', d.seismeNom || 'Séisme'); return [nom, c[1], c[2] || '']; }
  if (k.length === 2) { const g = d[k[0]] || {}, G = g.nom || RM_GROUPES[k[0]] || k[0], s = (k[0] === 'pluieGlands' && k[1] === 'lance') ? ['temps du lancer', 's'] : (k[0] === 'pluieGlands' && k[1] === 'pousse') ? ['un gland germe en', 's'] : (k[0] === 'enracine' && k[1] === 'pousse') ? ['un nœud repousse en', 's'] : RM_SOUS[k[1]] || [k[1], 'n'];
    return [G + ' : ' + s[0], s[1], '']; }
  return [p, 'n', 'réglage avancé'];
}
/* LES DEUX MODES D'UN BOSS (05/12/2026, « le Chafer Cuirasse, on peut le faire en mode facile et en mode difficile : il faudrait une case qui differencie les deux,
   je vois les sorts en mode facile et les sorts en mode difficile, pour eviter de melanger et de faire des betises », Mathieu). Un boss de palier se joue en normal
   (vagues et revanche normale) et en revanche difficile. Par defaut ses reglages sont les memes dans les deux ; un reglage n'est propre a un mode que si le combat le
   lit a part : la fiche « normal » d'un boss (d.normal, lue par reglageBoss : le Chafer Cuirasse), et ses renforts (rappel en normal, rappelDif en difficile, 21-combat.js) */
const rmNormalOrig = (t) => { const O = RM_ORIG[t]; return O && ('@normal' in O) ? O['@normal'].v : MONSTRES[t] && MONSTRES[t].normal; };
const rmDeuxModes = (t) => { const d = MONSTRES[t]; return !!d && !!d.boss && !d.demi && (!!rmNormalOrig(t) || PALIERS_TOUS.some((P) => P.boss === t)); };
function rmModeDe(t, p) { /* 'normal', 'difficile' ou 'deux' (le meme reglage dans les deux modes) */
  if (!rmDeuxModes(t)) return 'deux'; if (p.startsWith('normal.') || p === 'rappel') return 'normal'; if (p === 'rappelDif') return 'difficile';
  const N = rmNormalOrig(t); return N && N[p.split('.')[0]] !== undefined ? 'difficile' : 'deux';
}
/* LE MODE COLOSSAL (05/12/2026, « rajoute en plus de facile / difficile le mode colossal, qui equivaut au boss dans sa version colossale », Mathieu) : le boss de
   l'ile des boss. Sur l'ile, le jeu part de sa fiche d'origine (les reglages des onglets Normal et Difficile n'y vont pas : RM.ile) et lui ajoute ses renforts de
   l'ile (RENFORT_ILE, 27-arene.js, renforcerIle). Les reglages de l'onglet Colossal sont ranges a part, avec « ile. » devant (« ile.cadence », « ile.titan.geysers.n »),
   et ne jouent que la : le temps de renforcerIle, ils remplacent ceux de RENFORT_ILE pour ce boss. Trois a lui : degIle (ses coups, R.deg), vitesseIle (sa vitesse
   de marche sur l'ile, rage de l'ile a part), rappelIle (ses renforts, R.rappel). Un boss qui ne vit que sur l'ile (Scorpal) n'a que cet onglet */
const rmColossal = (t) => { const d = MONSTRES[t]; return !!d && !!d.boss && !d.demi && (ROTATION_ILE_BOSS.includes(t) || t in RENFORT_ILE || t in RENFORT_ILE_ESSAI || !!d.vagueIle); };
const rmModes = (t) => (rmDeuxModes(t) ? ['normal', 'difficile'] : []).concat(rmColossal(t) ? ['colossal'] : []);
const RM_ILE_SANS = /^(sortsR\.|meca\.|normal\.|rappel$|rappelDif$|rage(Seuil|Coups|Sorts)$|vitesse$)/; /* (sur l'ile : pas de fiche « normal », la rage de l'ile remplace la sienne, sa vitesse et ses renforts ont leur case) */
function rmChampsIle(t) { /* les reglages du boss colossal : sa fiche d'origine, et ses renforts de l'ile par-dessus */
  const d = MONSTRES[t]; if (!d || !rmColossal(t)) return []; const base = rmBase(t), R = renfortIle(t) || {}, Rd = R.d || {}, L = [], vu = new Set();
  const dans = (o, k) => { for (let i = 0; i < k.length && o != null; i++) o = o[k[i]]; return o; }, lire = (p) => { const k = p.split('.'), a = dans(Rd, k); return typeof a === 'number' ? a : dans(base, k); };
  const voir = (p, v0, defaut) => { if (vu.has(p) || typeof v0 !== 'number' || !isFinite(v0)) return; vu.add(p); L.push({ p: 'ile.' + p, v0, defaut: !!defaut }); };
  voir('degIle', R.deg || 1); voir('vitesseIle', vitesseBossIle(t, base) || Math.round(vitesseMonstre(base) * vitesseIle(t) * (R.vit || 1) * 100) / 100); /* (09/12/2026 : 5,2 pour tous sur l'ile, vitesseBossIle, 27-arene.js) */
  rmChamps(t).forEach((c) => { if (RM_ILE_SANS.test(c.p)) return; const v = lire(c.p); voir(c.p, typeof v === 'number' ? v : c.v0, c.defaut && typeof v !== 'number'); });
  Object.keys(Rd).forEach((k) => { const v = Rd[k]; if (RM_CACHES.has(k) || /Feu$/.test(k)) return; if (typeof v === 'number') voir(k, v); else if (rmSimple(v)) rmFeuilles(v, k, RM_KITS.has(k) ? 3 : 1, (p) => voir(p, lire(p))); }); /* (ce que ses renforts ajoutent : le souffle du Dragon Cochon titan...) */
  if (rmSimple(base.titan)) rmFeuilles(base.titan, 'titan', 3, (p) => { if (!/^titan\.souffle\./.test(p)) voir(p, lire(p)); }); /* (ses sorts de titan ; le souffle du Dragon Cochon se regle avec ses chiffres de souffle, celui du titan n'est que le texte de la fiche) */
  if (base.renforts) voir('rappelIle', R.rappel || base.rappel || RAPPEL_TROUPE);
  return L;
}
const rmChampsTous = (t) => rmChamps(t).concat(rmChampsIle(t));
const rmIleDe = (R) => { const A = {}; Object.keys(R || {}).forEach((p) => { const v = R[p]; if (p.startsWith('ile.') && typeof v === 'number' && isFinite(v) && v >= 0 && v <= 1e7) A[p.slice(4)] = v; }); return A; };
function rmRenfortIle(t, A) { /* ses renforts de l'ile, avec les reglages de l'onglet Colossal par-dessus (sur des copies : RENFORT_ILE ne change pas) */
  const R0 = renfortIle(t) || {}, R = Object.assign({}, R0, { d: Object.assign({}, R0.d || {}) }), d0 = MONSTRES[t], ok = new Set(rmChampsIle(t).map((c) => c.p.slice(4)));
  Object.keys(A || {}).forEach((p) => { const v = A[p]; if (!ok.has(p)) return;
    if (p === 'degIle') { R.deg = v; return; } if (p === 'rappelIle') { R.rappel = v; return; } if (p === 'vitesseIle') return;
    const k = p.split('.'); if (k.length === 1) { R.d[p] = v; return; }
    const a = R.d[k[0]], b = d0[k[0]], src = a !== undefined ? (rmSimple(a) && rmSimple(b) ? Object.assign(rmCopie(b), rmCopie(a)) : rmCopie(a)) : rmCopie(b);
    if (!rmSimple(src)) return; let o = src; for (let i = 1; i < k.length - 1; i++) { if (!rmSimple(o[k[i]])) return; o = o[k[i]]; } o[k[k.length - 1]] = v; R.d[k[0]] = src; });
  return R;
}
/* sur l'ile, le boss colossal recoit les reglages de l'onglet Colossal (publies, et l'essai par-dessus dans le mode test) */
{ const ri = typeof renforcerIle === 'function' ? renforcerIle : null; if (ri) renforcerIle = function (o) {
    const A = o && o.type && rmIleDe((rmJeu() || {})[o.type]); if (!A || !Object.keys(A).length) return ri.apply(this, arguments);
    const t = o.type, a = Object.prototype.hasOwnProperty.call(RENFORT_ILE, t), sv = RENFORT_ILE[t], R = rmRenfortIle(t, A);
    try { RENFORT_ILE[t] = R; ri.apply(this, arguments); } finally { if (a) RENFORT_ILE[t] = sv; else delete RENFORT_ILE[t]; }
    if (A.vitesseIle > 0) o.vitM = A.vitesseIle / Math.max(0.1, vitesseMonstre(MONSTRES[t])); }; }
function rmAvecIle(t, A, fn) { /* sa fiche avec ses renforts de l'ile, poses le temps de la dessiner */
  const d = MONSTRES[t], Rd = rmRenfortIle(t, A).d || {}, sv = {};
  Object.keys(Rd).forEach((k) => { sv[k] = [Object.prototype.hasOwnProperty.call(d, k), d[k]]; d[k] = ['jet', 'faille', 'tourbillon', 'sortsX'].includes(k) ? Object.assign({}, d[k] || {}, Rd[k]) : Rd[k]; });
  try { return fn(); } finally { Object.keys(sv).forEach((k) => { if (sv[k][0]) d[k] = sv[k][1]; else delete d[k]; }); }
}
/* LE RANGEMENT EN BLOCS (05/12/2026, « range chaque sort dans des blocs : la partie caracteristiques d'un cote, un sort par un sort, la c'est un peu le bazar », Mathieu) */
const RM_CARAC = new Set(['degIle', 'vitesseIle', 'coupDuree', 'elanCoup', 'corps', 'coinceDelai', 'engage', 'volVie', 'vole', 'sentLeSang', 'eauSoin', 'cadence', 'vitesse', 'portee', 'armure', 'autoX', 'casse', 'degSort', 'aggroR', 'vivacite', 'repousse', 'garde', 'bucheron', 'partVie']); /* (« ralentit » a son bloc, avec son ralentissement, 10/12/2026) */
const RM_SORT_DE = [[/^(charge|chargeMax|chargePrepa|chargeVitesse|chargeLarg|chargeRepousse|menotte)$/, 'charge'], [/^(brassard|brassardR|brassardEsquive)$/, 'brassard'], [/^(lance|lanceVolee|lancePrepa|lanceLoin)$/, 'lance'],
  [/^(carapace|epinesRenvoi)$/, 'carapace'], [/^(bondit|bondPrepa|bondVif|bonditR|bonditPortee|bonditMax|bonditH|bonditMin|bondFumee)$/, 'bond'], [/^(seisme|seismeR|seismeProche|seismeDuree|seismeCentre)$/, 'seisme'], [/^(appel|appelStun|appelX)$/, 'appel'],
  [/^boue(R|Colle|Esq|N|Ecart)?$/, 'boue'], [/^bourrasqueR?$/, 'bourrasque'], [/^fumee(N|R)?$/, 'fumee'], [/^souffle(R|Ouv|Sol|SolX|Prepa)?$/, 'souffle'], [/^protege(N|T|X)?$/, 'protege'], [/^delaiPlus$/, 'marteauMoon'], [/^rage(Seuil|Coups|Sorts)$/, 'rage'],
  [/^(rappel|rappelDif|rappelIle|renfortsN|troupeMax|renfortsPremier|troupeProtege)$/, 'renforts'], [/^(soigne|soinBoss|soinPct|soinR)$/, 'soin'], [/^ralentitX?$/, 'ralentit'], [/^galva(nise|Vit|Coups|R|Duree)$/, 'galvanise'], [/^pierre(X|T)?$/, 'pierre'], [/^carapace(X|T)$/, 'carapace'], [/^revit(Pv|Rage)$/, 'revit'], [/^assomme$/, 'assomme'], [/^moulinetR$/, 'moulinet']];
const RM_BLOCS = { carac: ['Caractéristiques', 'vita', 'or'], charge: ['Charge', 'charge'], pique: ['Vol en piqué', 'pique'], brassard: ['Coup de brassard', 'degats', 'rouge'], lance: ['Lance d’os', 'carreaux'],
  carapace: ['Carapace', 'bouclier', 'bleu'], epinesVolee: ['Volée d’épines', 'sort'], reincarnation: ['Réincarnation des morts', 'renfort'], bond: ['Bond', 'saut'], seisme: ['Séisme', 'sort'], appel: ['Attraction', 'sort'],
  boue: ['Crachat', 'poison', 'vert'], bourrasque: ['Bourrasque', 'sort'], fumee: ['Nuages de fumée', 'sort'], souffle: ['Souffle', 'rage', 'rouge'], rage: ['Rage', 'rage', 'rouge'], renforts: ['Renforts', 'renfort'],
  soin: ['Soin', 'soin', 'vert'], ralentit: ['Te ralentit', 'lenteur', 'bleu'], pierre: ['Peau de pierre', 'bouclier'], revit: ['Se relève', 'revit'], assomme: ['T’assomme', 'assomme', 'or'], poison: ['T’empoisonne', 'poison', 'vert'], poisonFixe: ['Morsure empoisonnée', 'poison', 'vert'], frenesie: ['Frénésie', 'galvanise', 'rouge'], protege: ['Bouclier de cristal', 'protege', 'bleu'], galvanise: ['Galvanise', 'galvanise', 'or'], moulinet: ['Moulinet', 'sort'], geyser: ['Geyser', 'eau', 'bleu'], balaye: ['Balayage', 'sort'], marteau: ['Marteau', 'degats', 'rouge'],
  dard: ['Dard', 'poison', 'vert'], pinces: ['Pinces', 'sort'], balayage: ['Balayage', 'sort'], venin: ['Pluie de venin', 'poison', 'vert'], tambour: ['Tambour de guerre', 'sort'], noix: ['Pluie de noix de coco', 'sort'], geysers: ['Geysers de fange', 'eau', 'bleu'], boufcouls: ['Ruée des Boufcouls', 'charge'], anneaux: ['Anneaux de fumée', 'poison', 'vert'] };
function rmBlocDe(t, p) { /* le bloc d'un reglage : 'carac', ou le sort auquel il appartient */
  const k = p.replace(/^(normal|ile)\./, '').split('.'), d = MONSTRES[t];
  if (k[0] === 'sortsR' || k[0] === 'meca') return k[0] + '.' + k[1]; /* (un sort rangé en liste, une mécanique : un bloc chacun) */
  if (RM_KITS.has(k[0]) && k.length >= 3) return k[1]; if (RM_KITS.has(k[0]) && k.length === 2) return /^(carapace|ouverture)$/.test(k[1]) ? 'carapace' : k[0]; /* (un kit : un bloc par sort du kit) */
  if (k[0] === 'sortsX' && k[1]) return k[1] === 'marteau' && d.marteauMoon ? 'marteauMoon' : k[1] === 'charge' && d.pique && !d.charge ? 'pique' : k[1] === 'bond' ? 'bond' : k[1]; /* (les degats d'un sort, avec ce sort) */
  if (k.length === 1 && RM_CARAC.has(k[0])) return 'carac';
  if (k[0] === 'chargePrepa' && d.pique && !d.charge) return 'pique';
  for (const [re, b] of RM_SORT_DE) if (re.test(k[0])) return b;
  return k[0];
}
function rmTitreBloc(t, b, p) { const d = MONSTRES[t], g = d[b];
  if (/^(sortsR|meca)\./.test(b)) { const nom = rmEtiquette(t, p)[0]; return nom.slice(0, nom.indexOf(' : ')); }
  if (b === 'seisme') return d.seismeNom || 'Séisme'; if (RM_BLOCS[b]) return RM_BLOCS[b][0]; if (rmSimple(g) && g.nom) return g.nom; if (RM_GROUPES[b]) return RM_GROUPES[b];
  const nom = rmEtiquette(t, p)[0], i = nom.indexOf(' : '); return i > 0 ? nom.slice(0, i) : nom; }
function rmCourt(t, p, b, titre) { /* le nom d'un reglage dans son bloc : « Volee d'epines : nombre » devient « Nombre » */
  const nom = rmEtiquette(t, p)[0], maj = (x) => x.charAt(0).toUpperCase() + x.slice(1); if (b === 'carac') return nom;
  if (p.replace(/^(normal|ile)\./, '').startsWith('sortsX.')) return 'Dégâts';
  const i = nom.indexOf(' : '); if (i < 0) return nom; const g = nom.slice(0, i), s = nom.slice(i + 3);
  if (g === titre || titre.startsWith(g + ' ')) return maj(s); if (g.startsWith(titre + ' ')) return maj(g.slice(titre.length + 1) + ' : ' + s); return nom; /* (« Reincarnation : nombre » dans « Reincarnation des morts » : « Nombre ») */
}
function rmPermis(t, p) { return rmChamps(t).some((c) => c.p === p); }
function rmRestaurer(t) {
  const O = RM_ORIG[t], d = MONSTRES[t]; if (!O || !d) { delete RM_ORIG[t]; return; }
  Object.keys(O).forEach((p) => { if (p.startsWith('meca.')) { rmMecaPoser(t, p, O[p].v); return; } const e = O[p], k = p[0] === '@' ? p.slice(1) : p; if (e.had) d[k] = e.v; else delete d[k]; }); delete RM_ORIG[t];
}
function rmPoser(t, R) {
  const d = MONSTRES[t]; if (!d || !R || typeof R !== 'object') return; const O = RM_ORIG[t] || (RM_ORIG[t] = {});
  Object.keys(R).forEach((p) => { const v = R[p]; if (typeof v !== 'number' || !isFinite(v) || v < 0 || v > 1e7 || p.startsWith('ile.')) return; /* (« ile. » : le mode colossal, pose sur l'ile seulement, renforcerIle) */
    if (p === 'pvX' || p === 'degX') { const c = p === 'pvX' ? 'pv' : 'deg'; if (!(c in O)) { if (typeof d[c] !== 'function') return; O[c] = { v: d[c], had: true }; } const f = O[c].v; d[c] = (n) => f(n) * v; return; }
    if (p === 'batX') { if (!(p in O)) O[p] = { v: d[p], had: Object.prototype.hasOwnProperty.call(d, p) }; d[p] = v; return; } /* (les coups sur les batiments, un multiplicateur, 13-batiments-pv.js) */
    if (!rmPermis(t, p)) return; const k = p.split('.');
    if (k[0] === 'meca') { if (!(p in O)) O[p] = { v: rmMecaLire(t, p), had: true }; rmMecaPoser(t, p, v); return; }
    if (k[0] === 'sortsR') { const i = rmRangSort(d.sortsR, k[1]); if (i < 0) return; k[1] = i; }
    if (k.length === 1) { if (!(p in O)) O[p] = { v: d[p], had: Object.prototype.hasOwnProperty.call(d, p) }; d[p] = v; return; }
    if (k[0] === 'sortsX' && !d.sortsX) { if (!('@sortsX' in O)) O['@sortsX'] = { v: undefined, had: false }; d.sortsX = {}; } /* (les degats d'un sort sur une fiche qui n'en donnait pas) */
    if (!d[k[0]] || typeof d[k[0]] !== 'object') return; if (!(('@' + k[0]) in O)) { O['@' + k[0]] = { v: d[k[0]], had: true }; d[k[0]] = rmCopie(d[k[0]]); }
    let o = d[k[0]]; for (let i = 1; i < k.length - 1; i++) { o = o[k[i]]; if (!o || typeof o !== 'object') return; } o[k[k.length - 1]] = v; }); /* (« normal.epinesVolee.n » : trois niveaux ; la copie entiere garde l'original intact) */
  /* (09/12/2026, le Chafer Cuirasse refait, « il tape avec une range un peu plus grande, de 2 cases grace a sa lance », Mathieu, demande plus recente que le
     reglage publie du 05/12, portee 2,4 pour l'ancien) : avec la version Nouvelle (27u-chafers-v3.js), sa lance porte au moins a 2 cases (4 unites) */
  if (t === 'cuirasse' && typeof VERSION_CHF3 !== 'undefined' && VERSION_CHF3 === 'nouvelle' && d.portee < 4.0) d.portee = 4.0;
}
const rmJeu = () => (typeof MODE_TEST !== 'undefined' && MODE_TEST) ? Object.assign({}, RM.publie, RM.essai) : RM.publie; /* (le mode test : l'essai par-dessus le publie, monstre par monstre) */
function rmToutPoser() { Object.keys(RM_ORIG).forEach(rmRestaurer); if (RM.ile) return; const J = rmJeu(); Object.keys(J || {}).forEach((t) => { try { rmPoser(t, J[t]); } catch (e) { console.warn('reglage', t, e); } }); }
function rmPoserQuandLibre() { clearTimeout(RM.t); if (typeof combat !== 'undefined' && combat) { RM.t = setTimeout(rmPoserQuandLibre, 2000); return; } rmToutPoser(); } /* (jamais pendant un combat : au suivant) */
function rmAvec(t, R, fn) { /* calculer quelque chose avec d'autres reglages pour un monstre, puis remettre ceux du jeu */
  rmRestaurer(t); try { rmPoser(t, R); return fn(); } finally { rmRestaurer(t); const J = rmJeu(); if (J[t]) rmPoser(t, J[t]); }
}
/* LES POINTS DE COULEUR (11/12/2026, « point orange : en cours ; point vert : ca a ete fait, ca reste 30 minutes, et puis apres ca bouge », Mathieu) : orange = a l'essai
   (ou pas encore enregistre), vert = publie pour tous il y a moins de 30 min, puis plus rien. L'heure d'une publication : ce navigateur garde une photo de ce qui est
   publie (localStorage) et note l'heure ou une case change ; la premiere fois, la photo est prise sans heure (pas de vert partout) */
const RM_VU_CLE = 'ferme-admin-publie-vu', RM_VERT = 30 * 60000;
function rmPhotoPublie() { const P = RM.publie || {}, cur = {}; Object.keys(P).forEach((k) => { if (k[0] !== '_') cur['m:' + k] = JSON.stringify(P[k]); }); const V = P._vagues || {}; Object.keys(V).forEach((n) => { cur['v:' + n] = JSON.stringify(V[n]); }); return cur; }
function rmNoterPublie() { try { const cur = rmPhotoPublie(), now = horlogeJeu.reel(); let S = null; try { S = JSON.parse(localStorage.getItem(RM_VU_CLE) || 'null'); } catch (e) { S = null; }
    if (!S || !S.photo) S = { photo: cur, t: {} }; else { new Set(Object.keys(cur).concat(Object.keys(S.photo))).forEach((k) => { if (S.photo[k] !== cur[k]) S.t[k] = now; }); S.photo = cur; }
    Object.keys(S.t).forEach((k) => { if (now - S.t[k] > RM_VERT) delete S.t[k]; }); localStorage.setItem(RM_VU_CLE, JSON.stringify(S)); RM.recents = S.t; } catch (e) { RM.recents = RM.recents || {}; } }
const rmRecent = (cle) => { const x = (RM.recents || {})[cle]; return !!x && horlogeJeu.reel() - x < RM_VERT; };
const rmPoint = (t) => (RM.essai[t] ? 'essai' : rmRecent('m:' + t) ? 'publie' : ''); /* (le point d'un monstre dans la liste) */
async function rmCharger() {
  try { const r = await fetch(SB_URL + '/rest/v1/rpc/ferme_reglages_monstres', { method: 'POST', headers: { apikey: SB_CLE, 'Content-Type': 'application/json' }, body: '{}' });
    if (!r.ok) return; const j = await r.json(); if (!j || !j.ok) return;
    const avant = JSON.stringify([RM.publie, RM.essai]); RM.publie = j.publie || {}; RM.essai = j.essai || {}; RM.lu = horlogeJeu.reel(); rmNoterPublie();
    if (JSON.stringify([RM.publie, RM.essai]) !== avant || !RM.pose) { RM.pose = true; rmPoserQuandLibre(); }
  } catch (e) { /* hors ligne : les reglages d'avant restent */ }
}
rmCharger(); setInterval(rmCharger, 5 * 60000);
/* L'ILE DES BOSS A PART : ses boss (titans compris) et leur troupe gardent les reglages du jeu ; ceux du bestiaire admin reviennent au retour a la ferme */
{ const pib = typeof partirIleBoss === 'function' ? partirIleBoss : null; if (pib) partirIleBoss = function () { RM.ile = true; clearTimeout(RM.t); Object.keys(RM_ORIG).forEach(rmRestaurer); return pib.apply(this, arguments); }; }
{ const rf = typeof rentrerFerme === 'function' ? rentrerFerme : null; if (rf) rentrerFerme = async function () { const r = await rf.apply(this, arguments); if (RM.ile && (typeof lieu === 'undefined' || lieu !== 'ile')) { RM.ile = false; rmPoserQuandLibre(); } return r; }; }
{ const emt = typeof entrerModeTest === 'function' ? entrerModeTest : null; if (emt) entrerModeTest = function () { const r = emt.apply(this, arguments); rmPoserQuandLibre(); return r; }; } /* (le mode test lit l'essai ; on en sort en rechargeant la page) */

/* ---------- les droits : les admins du site (profiles.is_admin), ou le compte de Mathieu et le jeu lance sur son PC ---------- */
async function rmAppelAdmin(nom, args) {
  const jwt = typeof jetonSite === 'function' ? await jetonSite() : null; if (!jwt || /^membre/.test(jwt)) return { ok: false, erreur: 'connexion' };
  const r = await fetch(SB_URL + '/rest/v1/rpc/' + nom, { method: 'POST', headers: { apikey: SB_CLE, Authorization: 'Bearer ' + jwt, 'Content-Type': 'application/json' }, body: JSON.stringify(args || {}) });
  if (!r.ok) return { ok: false, erreur: 'HTTP ' + r.status }; return r.json();
}
async function rmVerifierAdmin() { try { const r = await rmAppelAdmin('ferme_admin_reglages'); RM.admin = !!(r && r.ok); if (RM.admin) { RM.publie = r.publie || {}; RM.essai = r.essai || {}; RM.journal = r.journal || []; } } catch (e) { RM.admin = false; } return RM.admin; }
const rmPeutOuvrir = () => RM.admin === true || (typeof estAdmin === 'function' && estAdmin());
setTimeout(() => { if (typeof ENLIGNE !== 'undefined' && ENLIGNE) rmVerifierAdmin(); }, 6000);
async function rmEcrire(cle, valeur, note) {
  if (!RM.admin) { await rmVerifierAdmin(); }
  if (!RM.admin) { toast('Pas enregistré : il faut être connecté avec un compte admin du site (Discord).', 'alerte'); return false; }
  const r = await rmAppelAdmin('ferme_admin_reglages_ecrire', { p_cle: cle, p_valeur: valeur, p_note: note || null });
  if (!r || !r.ok) { toast('Pas enregistré (' + ((r && r.erreur) || 'erreur') + ').', 'alerte'); return false; }
  if (cle === 'monstres_essai') RM.essai = valeur; else { RM.publie = valeur; rmNoterPublie(); } rmPoserQuandLibre(); rmVerifierAdmin().then(() => { if (modaleOuverte === 'bestiaire-admin') rmRendre(); }); return true;
}

/* ---------- la fenetre ---------- */
const RM_HORS = new Set(['poutch', 'wabbenstein3', 'wabbenstein5', 'splinteratLeurre']), RM_VSA = new Set(['voleurRaid', 'monture', 'parachutiste', 'fumigene', 'saboteur', 'demenageur']); /* (le Poutch et les Docteurs a plusieurs joueurs simules : des outils d'essai) */
function rmTypes() { /* tous les monstres : par palier (les boss en dernier), puis l'ile des boss, le laboratoire, la simu VSA, les invocations et demi-boss (05/12/2026, « il manque le palier 11 et les autres monstres comme le Scorpal », Mathieu) */
  const P = [], vus = new Set(); for (let k = 0; k < PALIERS_TOUS.length; k++) { const L = []; for (let n = k * VAGUES_PALIER + 1; n <= (k + 1) * VAGUES_PALIER; n++) { try { compoTotale(n).forEach(([t]) => { if (MONSTRES[t] && !L.includes(t)) L.push(t); }); } catch (e) { /* rien */ } }
    const b = PALIERS_TOUS[k].boss; if (MONSTRES[b] && !L.includes(b)) L.push(b); L.sort((a, b2) => (MONSTRES[a].boss ? 1 : 0) - (MONSTRES[b2].boss ? 1 : 0)); P.push({ nom: PALIERS_TOUS[k].nom, base: k * VAGUES_PALIER, types: L }); L.forEach((t) => vus.add(t)); }
  const ile = Object.keys(MONSTRES).filter(rmColossal).sort((a, b) => (ROTATION_ILE_BOSS.indexOf(a) + 1 || 99) - (ROTATION_ILE_BOSS.indexOf(b) + 1 || 99)); ile.forEach((t) => vus.add(t));
  if (ile.length) P.push({ nom: 'l’île des boss', sous: 'leur version colossale', types: ile, ile: true });
  const reste = Object.keys(MONSTRES).filter((t) => !vus.has(t) && !RM_HORS.has(t) && typeof MONSTRES[t].pv === 'function');
  const groupe = (nom, sous, f) => { const L = reste.filter((t) => !vus.has(t) && f(t)); L.forEach((t) => vus.add(t)); L.sort((a, b) => (MONSTRES[a].boss ? 1 : 0) - (MONSTRES[b].boss ? 1 : 0)); if (L.length) P.push({ nom, sous, types: L }); };
  groupe('le laboratoire de la Cawotte', 'Docteur Wabbenstein', (t) => t === 'wabbenstein' || /^wab[A-Z]/.test(t)); groupe('l’archipel d’ambre', 'le donjon volant, niveau 110', (t) => !!MONSTRES[t].ambre); groupe('le Repaire du Splinterat', 'le donjon des rats, niveau 120', (t) => !!MONSTRES[t].repaire && !MONSTRES[t].cacheRp); groupe('la simu VSA', 'les voleurs', (t) => RM_VSA.has(t)); groupe('invocations et demi-boss', 'sortis par un boss', () => true);
  return P;
}
const rmFmt = (v, f) => { const x = v * RM_FORMATS[f][1]; return String(Math.round(x * 1000) / 1000).replace('.', ','); };
const rmLireNombre = (s) => { const x = parseFloat(String(s).replace(/\s/g, '').replace(',', '.')); return isFinite(x) ? x : null; };
const rmVagues = (t) => { const H = PALIERS_TOUS.length * VAGUES_PALIER, d = MONSTRES[t], seul = [d.vagueIle || Math.max(1, Math.min(S_.vague.num || 1, H))]; try { const V = vaguesFiche(t).filter((n) => n <= H); return V.length ? V : seul; } catch (e) { return seul; } }; /* (un monstre sans vague a lui : la vague de l'ile, sinon la tienne, comme sa fiche des joueurs) */
const rmEtat = (t) => (RM.essai[t] ? 'essai' : RM.publie[t] && Object.keys(RM.publie[t]).length ? 'publie' : '');
const rmModeVu = (t) => { const M = rmModes(t); return !M.length ? '' : M.includes(RM.mode) ? RM.mode : M[0]; }; /* (l'onglet ouvert : Normal, Difficile, Colossal) */
function rmFicheJoueur(t, n) { /* sa fiche des joueurs ; l'onglet Difficile la montre avec les sorts du difficile (sans sa fiche « normal ») */
  const v0 = S_.vague.num, vu = rmModeVu(t), dif = vu === 'difficile', col = vu === 'colossal';
  try { S_.vague.num = n; return rmAvec(t, col ? {} : RM.brouillon || {}, () => { if (col) { const nB = vagueDuBoss(t), A = rmIleDe(RM.brouillon); S_.vague.num = nB; return rmAvecIle(t, A, () => rmFicheIle(t, nB, A)); } /* (l'onglet Colossal : sa fiche d'origine et ses sorts de l'ile, a la force de l'ile) */
      const d = MONSTRES[t], N = d.normal; if (dif && N) d.normal = undefined; try { return ficheMonstre(t); } finally { if (dif && N) d.normal = N; } }); }
  catch (e) { return '<p class="bx-verrou">Fiche indisponible : ' + String(e.message || e).slice(0, 80) + '</p>'; } finally { S_.vague.num = v0; }
}
/* LES CHIFFRES DE L'ILE DANS LA FICHE COLOSSALE (20/12/2026, « les stats pour le colossal que je modifie, je vois pas ses vrais degats en arene quand je lis les sorts,
   et meme ses coups », Mathieu) : la fiche les calculait comme en vague. Sur l'ile (regleIleBoss, renforcerIle), ses coups sont ceux de sa vague mis au niveau
   de l'ile (forceRefIle), fois « Coups : force en plus sur l'ile » (degIle), sans le bonus des coups directs de boss (autoBoss ne joue qu'en vague) ; ses sorts
   suivent ses coups. La fiche est dessinee avec ce multiplicateur (PLUS_VAGUE de sa vague, le temps de la dessiner) et sans le bonus des coups directs */
const rmForceIle = (t, nB, A) => forceRefIle(niveauIle()).pv / forceRefIle(niveauRequis(nB)).pv * (rmRenfortIle(t, A).deg || 1);
function rmFicheIle(t, nB, A) {
  const d = MONSTRES[t], k = rmForceIle(t, nB, A), P = AUTO_BOSS[palierDe(nB)] || 1, aP = Object.prototype.hasOwnProperty.call(PLUS_VAGUE, nB), vP = PLUS_VAGUE[nB], aX = Object.prototype.hasOwnProperty.call(d, 'autoX'), vX = d.autoX;
  PLUS_VAGUE[nB] = k / multHautes(nB); d.autoX = 1 / P; /* (multHautes : la fiche la compte, l'ile non) */
  const vI = A.vitesseIle > 0 ? A.vitesseIle : vitesseBossIle(t, d) || Math.round(vitesseMonstre(d) * vitesseIle(t) * ((renfortIle(t) || {}).vit || 1) * 100) / 100; /* (sa vitesse de marche sur l'ile : la case de l'onglet, sinon celle du jeu) */
  const ileStats = (h) => h.replace(/(<div class="bx-stat"><small>(?:(?!<\/small>).)*Vie<\/small><b>)[^<]*<\/b>(?: <em>[^<]*<\/em>)?/, '$1∞</b> <em>sans fin sur l’île</em>')
    .replace(/(<div class="bx-stat"><small>(?:(?!<\/small>).)*Vitesse<\/small><b>)[^<]*<\/b>/, (m, x) => vI > 0 ? x + String(Math.round(vI * 100) / 100).replace('.', ',') + '</b>' : m);
  try { return '<p class="ba-fiche-titre" style="margin-top:-4px">Ses coups et ses sorts à la force de l’île, au début de l’essai (niveau ' + niveauIle() + ', ×' + String(Math.round(k * 100) / 100).replace('.', ',') + ' sur sa vague) ; il enrage ensuite : +' + Math.round(ENRAGE_ILE.pas * 100) + ' % toutes les ' + ENRAGE_ILE.periode + ' s.</p>' + ileStats(ficheMonstre(t)); }
  finally { if (aP) PLUS_VAGUE[nB] = vP; else delete PLUS_VAGUE[nB]; if (aX) d.autoX = vX; else delete d.autoX; }
}
const rmFicheVue = (t, n) => { const vu = rmModeVu(t); return '<p class="ba-fiche-titre"><b>Sa fiche dans le bestiaire</b>' + (vu === 'colossal' ? ' · avec ses sorts de l’île des boss (sa vie y est sans fin)' : vu === 'difficile' ? ' · avec les sorts du mode difficile (sa vie et son coup en difficile sont à gauche)' : vu ? ' · mode normal, à la vague ' + n : ' · à la vague ' + n) + '</p>' + rmFicheJoueur(t, n); };
/* (05/12/2026, « je dois changer quel numero pour que ca change les autres ? pas tres clair », Mathieu : n'importe lequel ; la vie et le coup se tapent a la vague vue,
   et toutes ses vagues suivent dans la meme proportion : on le dit sous le champ, avec le pourcentage une fois change) */
const rmSuit = (k, n) => { const x = (RM.brouillon || {})[k], p = x != null ? Math.round((x - 1) * 100) : 0;
  return 'à la vague ' + n + ' ; ' + (p ? '<b class="ba-pct">' + (p > 0 ? '+' : '') + p + ' % à toutes ses vagues</b>' : 'tape un chiffre : toutes ses vagues suivent'); };
const rmAideVie = (t, n, k) => rmSuit(k, n) + (k === 'batX' ? ' ; ses coups, ses charges et ses sorts sur tes bâtiments' : '') + (k === 'pvX' && rmModeVu(t) && PALIERS_TOUS.some((P) => P.boss === t) ? ' ; c’est aussi la vie du difficile des joueurs de son niveau' : '');
const rmChiffres = (t, n, R) => rmAvec(t, R, () => chiffresMonstre(t, n));
/* LES DEGATS DE SES SORTS EN CLAIR (11/12/2026, « du coup il tape combien sur ces sorts ? » puis « incompréhensible ça », Mathieu, sur la Force de ses sorts d'Ebil) :
   sous la Force de ses sorts, ce que fait un sort de base a la vague vue ; sous les dégâts de chaque sort, ce qu'il fait vraiment. Le meme calcul que sa fiche (21-combat.js) */
const rmSortBase = (t, n, R) => { try { return rmAvec(t, R, () => { const d = MONSTRES[t], pV = PLUS_VAGUE[n] || 1;
  return d.boss ? Math.round(Math.round(degMonstre(t, n) * pV * (chefDe(t, n).deg || 1)) / BOSS_DEG[palierDe(n)] * (d.degSort || 0) * multHautes(n)) : Math.round(chiffresMonstre(t, n).coup * (d.degSort || 1.5)); }); } catch (e) { return 0; } };
const rmNb = (x) => String(Math.round(x)).replace(/\B(?=(\d{3})+(?!\d))/g, ' ');
function rmAideSort(t, p, v, vu) { /* le texte sous Force de ses sorts et sous les dégâts d'un sort, en chiffres ; '' si ca ne s'applique pas */
  const n = RM.n, k = p.split('.'); if (!(n >= 1) || vu === 'difficile' || vu === 'colossal') return '';
  const sort = p !== 'degSort' && (k[0] === 'sortsX' || (k.length >= 2 && k[k.length - 1] === 'x' && k[0] !== 'autoX')); if (p !== 'degSort' && !sort) return '';
  const b = rmSortBase(t, n, RM.brouillon || {}); if (!(b > 0)) return '';
  if (p === 'degSort') return 'ses sorts partent de <b>' + rmNb(b) + '</b> de dégâts à la vague ' + n + ' ; chaque sort le multiplie par son propre réglage « dégâts » (plus bas) ; ses coups simples ne changent pas';
  return '<b>' + rmNb(b * v) + '</b> de dégâts à la vague ' + n + ' (' + rmNb(b) + ' × ' + String(v).replace('.', ',') + ')';
}
const rmBat = (t, n, R) => rmAvec(t, R, () => Math.max(1, Math.round(dpsBatiments(n) * batMonstre(MONSTRES[t], t)))); /* (ses degats par seconde sur un batiment a la vague n) */
function rmRefDifficile(t, n) { /* la revanche difficile, au niveau de l'admin : la vie et les coups du boss de son niveau (facteurRejoue, autoBoss, 21-combat.js) */
  try { const L = niveau(S_.xp), nr = vagueRefBoss(L, n), ref = PALIERS_TOUS[palierDe(nr)].boss, pV = PLUS_VAGUE[n] || 1, ch = chefDe(t);
    return rmAvec(t, RM.brouillon || {}, () => ({ L, nr, ref, pv: Math.round(pvMonstre(ref, nr) * pV * (ch.pv || 1) * DUR.pv),
      coup: Math.max(1, Math.round(degMonstre(ref, nr) * pV * (ch.deg || 1) * multDegats(nr) * multHautes(nr) * (AUTO_BOSS[palierDe(nr)] || 1) * (MONSTRES[t].autoX || 1) * AUTO_DIFFICILE)) })); }
  catch (e) { return null; }
}

function rmLigne(t, c, court, vu, sansEtiquette) {
  const B = RM.brouillon || {}, [, f, aide0] = rmEtiquette(t, c.p), v = B[c.p] != null ? B[c.p] : c.v0, change = B[c.p] != null && Math.abs(B[c.p] - c.v0) > 1e-9, m = vu ? rmModeDe(t, c.p) : 'deux';
  let aide = aide0; if (c.p === 'vitesse') { try { aide = 'en jeu : ' + String(Math.round(rmAvec(t, B, () => vitesseMonstre(MONSTRES[t])) * 100) / 100).replace('.', ',') + ' (tous les monstres ont un bonus et un plancher)'; } catch (e) { /* rien */ } } /* (la fiche montre la vitesse en jeu, pas celle de base) */
  { const as = rmAideSort(t, c.p, v, vu); if (as) aide = as; } /* (les degats de ses sorts en chiffres, 11/12/2026) */
  if (c.p === 'rageSeuil' && vu === 'difficile') aide += (aide ? ' ; ' : '') + 'en difficile, 5 points de plus';
  const seul = sansEtiquette ? '' : m === 'normal' ? '<i class="ba-seul normal">normal seulement</i>' : m === 'difficile' ? '<i class="ba-seul difficile">difficile seulement</i>' : '';
  return '<label class="ba-ligne' + (change ? ' change' : '') + '"><span class="ba-nom">' + court + seul + (aide ? '<small>' + aide + '</small>' : '') + '</span><span class="ba-val"><input inputmode="decimal" data-ba-champ="' + c.p + '" data-ba-f="' + f + '" value="' + rmFmt(v, f) + '"><em>' + RM_FORMATS[f][0] + '</em></span>' +
    '<span class="ba-orig">' + (change ? 'avant ' + rmFmt(c.v0, f) + ' ' + RM_FORMATS[f][0] + ' <button type="button" class="ba-reset" data-ba-reset="' + c.p + '" aria-label="Remettre">↺</button>' : c.defaut ? 'par défaut' : '') + '</span></label>';
}
const rmPicBloc = (t, b) => { const k = b.split('.'), S = k[0] === 'sortsR' ? (MONSTRES[t].sortsR || [])[rmRangSort(MONSTRES[t].sortsR, k[1])] : k[0] === 'meca' ? (RM_MECAS[t] || {})[k[1]] : null; return S ? ['', S.pic || 'sort', k[0] === 'meca' ? 'or' : 'rouge'] : null; };
const rmBloc = (b, titre, lignes, cl, nb, pic) => { const R = pic || RM_BLOCS[b] || [titre, 'sort', 'violet'];
  return '<section class="ba-bloc' + (b === 'carac' ? ' carac' : '') + (cl ? ' ' + cl : '') + '"><h4><span class="bx-ic ' + (R[2] || 'violet') + '">' + picto(R[1] || 'sort') + '</span>' + titre + (nb ? '<small>' + nb + '</small>' : '') + '</h4>' + lignes + '</section>'; };
function rmOnglets(t, vu, legende) { /* Normal, Difficile, Colossal : ceux du monstre */
  const M = rmModes(t); if (!M.length) return ''; const N = { normal: ['Normal', 'vagues et revanche normale', ''], difficile: ['Difficile', 'revanche difficile', ' dif'], colossal: ['Colossal', 'île des boss', ' col'] };
  return '<div class="ba-modes" style="grid-template-columns:repeat(' + M.length + ',minmax(0,1fr))">' + M.map((m) => '<button type="button" class="ba-mode' + N[m][2] + (m === vu ? ' on' : '') + '" data-ba-mode="' + m + '">' + N[m][0] + '<small>' + N[m][1] + '</small></button>').join('') + '</div>' + (legende ? '<p class="ba-legende">' + legende + '</p>' : '');
}
function rmBlocsHtml(t, C, vu, avantCarac) { /* les reglages ranges par bloc : les caracteristiques, puis un bloc par sort, la rage et les renforts a la fin */
  const blocs = new Map([['carac', []]]); C.forEach((c) => { const b = rmBlocDe(t, c.p); if (!blocs.has(b)) blocs.set(b, []); blocs.get(b).push(c); });
  const ordre = [...blocs.keys()].filter((b) => b !== 'rage' && b !== 'renforts' && b !== 'carac').concat(['rage', 'renforts'].filter((b) => blocs.has(b)));
  return rmBloc('carac', 'Caractéristiques', (avantCarac || '') + blocs.get('carac').map((c) => rmLigne(t, c, rmCourt(t, c.p, 'carac', ''), vu)).join('')) +
    ordre.map((b) => { const L = blocs.get(b), titre = rmTitreBloc(t, b, L[0].p), K = L.map((c) => [c, rmCourt(t, c.p, b, titre)]); K.sort((x, y) => (/^Toutes les/.test(x[1]) ? 0 : 1) - (/^Toutes les/.test(y[1]) ? 0 : 1)); /* (« Toutes les » en tete de chaque sort) */
      const M = vu && vu !== 'colossal' ? new Set(K.map(([c]) => rmModeDe(t, c.p))) : null, tout = M && M.size === 1 && !M.has('deux') ? [...M][0] : ''; /* (tout le sort propre a ce mode : l'etiquette une fois, dans son titre) */
      return rmBloc(b, titre, K.map(([c, court]) => rmLigne(t, c, court, vu, !!tout)).join(''), '', tout ? '<i class="ba-seul ' + tout + '">' + tout + ' seulement</i>' : '', rmPicBloc(t, b)); }).join('');
}
const rmLecture = (nom, aide, val, u) => '<div class="ba-ligne lecture"><span class="ba-nom">' + nom + '<small>' + aide + '</small></span><span class="ba-val"><b>' + val + '</b><em>' + u + '</em></span><span class="ba-orig"></span></div>';
/* LA VIE ET LE COUP EN COMBAT (05/12/2026, devant le Libeclair a 117 a la vague 107 : « en realite elle me tape environ du 500/600, y'a quoi comme coefficient ? », Mathieu) :
   aux vagues 101 a 110, chaque combat (107.1...) multiplie la vie et les coups de sa troupe (P.pv, P.deg : combatCM, 29zi-vagues-combats.js) ; les champs au-dessus restent la base.
   Le coup montre est celui que le joueur recoit, avant ses resistances (chiffresCM : la reduction des hautes vagues comprise) */
function rmEnCombat(t, n) {
  if (typeof enCombatFiche !== 'function' || typeof PLAN_CM === 'undefined' || !PLAN_CM[n] || MONSTRES[t].boss) return '';
  let E = null; try { E = rmAvec(t, RM.brouillon || {}, () => enCombatFiche(t, n)); } catch (e) { E = null; }
  const h = !E ? rmLecture('En combat', 'aucun combat de la vague ' + n + ' n’a ce monstre dans sa troupe', '-', '')
    : rmLecture('Vie en combat', 'la vie ci-dessus ' + E.kPv + ' (combat' + (E.nums.length > 1 ? 's ' : ' ') + E.nums.join(', ') + ')', E.pvTxt, 'PV') +
      rmLecture('Coup en combat', 'le coup ci-dessus ' + E.kDeg + ', ses sorts aussi ; c’est ce que le joueur reçoit, avant ses résistances', E.coupTxt, 'dégâts');
  return '<div class="ba-encombat" style="display:contents">' + h + '</div>';
}
function rmFormIle(t) { /* l'onglet Colossal */
  const regles = '<div class="ba-regles ile"><b>Sur l’île des boss, le jeu ajoute (pour tous les boss) :</b><ul><li>une vie sans fin : les dégâts de chacun comptent pour les paliers de l’alliance ;</li>' +
    '<li>une fois et demie plus grand, et il enrage toutes les ' + ENRAGE_ILE.periode + ' s (+' + Math.round(ENRAGE_ILE.pas * 100) + ' % de tout à chaque fois) ;</li><li>ses coups et sa troupe au niveau de l’île.</li></ul>' +
    'Ces réglages ne jouent que sur l’île ; ceux de la ferme n’y vont pas. Pour l’essayer : « Essayer », puis le mode test, île des boss, ce boss.</div>';
  return rmOnglets(t, 'colossal', '') + regles + '<div class="ba-blocs">' + rmBlocsHtml(t, rmChampsIle(t), 'colossal', rmLecture('Vie', 'sans fin sur l’île : les paliers de l’alliance', '∞', 'PV')) + '</div>';
}
function rmFormulaire(t, n) {
  if (rmModeVu(t) === 'colossal') return rmFormIle(t);
  const B = RM.brouillon || {}, vu = rmModeVu(t), base = rmChiffres(t, n, {}), cur = rmChiffres(t, n, B), chg = (k) => B[k] != null && Math.abs(B[k] - 1) > 1e-9, d = MONSTRES[t];
  const palier = PALIERS_TOUS.some((P) => P.boss === t), Rd = vu === 'difficile' ? rmRefDifficile(t, n) : null;
  const lecture = rmLecture;
  const vieCoup = vu === 'difficile' ? (Rd ? lecture('Vie', 'celle de ' + (Rd.ref === t ? 'sa propre vague ' + Rd.nr : leNom(MONSTRES[Rd.ref]) + ' (vague ' + Rd.nr + ')') + ' + ' + Math.round((DUR.pv - 1) * 100) + ' %, pour un joueur de ton niveau (' + Rd.L + ')', '≈ ' + fmt(Rd.pv), 'PV') +
      lecture('Coup', 'celui de ' + (Rd.ref === t ? 'sa propre vague ' + Rd.nr : leNom(MONSTRES[Rd.ref])) + ' × ' + String(AUTO_DIFFICILE).replace('.', ','), '≈ ' + fmt(Rd.coup), 'dégâts') : '')
    : '<label class="ba-ligne' + (chg('pvX') ? ' change' : '') + '"><span class="ba-nom">Vie<small>' + rmAideVie(t, n, 'pvX') + '</small></span><span class="ba-val"><input inputmode="decimal" data-ba-vie value="' + cur.pv + '"><em>PV</em></span><span class="ba-orig">' + (chg('pvX') ? 'avant ' + fmt(base.pv) + ' <button type="button" class="ba-reset" data-ba-reset="pvX">↺</button>' : '') + '</span></label>' +
    '<label class="ba-ligne' + (chg('degX') ? ' change' : '') + '"><span class="ba-nom">Coup<small>' + rmAideVie(t, n, 'degX') + '</small></span><span class="ba-val"><input inputmode="decimal" data-ba-coup value="' + cur.coup + '"><em>dégâts</em></span><span class="ba-orig">' + (chg('degX') ? 'avant ' + fmt(base.coup) + ' <button type="button" class="ba-reset" data-ba-reset="degX">↺</button>' : '') + '</span></label>' +
    rmEnCombat(t, n) + /* (les vagues 101 a 110 : la vie et le coup dans les combats de la vague) */
    '<label class="ba-ligne' + (chg('batX') ? ' change' : '') + '"><span class="ba-nom">Coups sur les bâtiments<small>' + rmAideVie(t, n, 'batX') + '</small></span><span class="ba-val"><input inputmode="decimal" data-ba-bat value="' + rmBat(t, n, B) + '"><em>par s</em></span><span class="ba-orig">' + (chg('batX') ? 'avant ' + fmt(rmBat(t, n, {})) + ' <button type="button" class="ba-reset" data-ba-reset="batX">↺</button>' : '') + '</span></label>'; /* (05/12/2026, « y'a pas la case pour les coups sur les batiments aussi », Mathieu) */
  /* les reglages du mode vu, ranges par bloc : les caracteristiques, puis un bloc par sort, la rage et les renforts a la fin */
  const T = rmChamps(t), pos = new Map(T.map((c, i) => [c.p, i])), rang = (p) => p.startsWith('normal.') && pos.has(p.slice(7)) ? pos.get(p.slice(7)) + 0.5 : p === 'rappelDif' && pos.has('rappel') ? pos.get('rappel') + 0.5 : pos.get(p); /* (le meme ordre dans les deux onglets : un reglage du mode normal a la place du meme reglage) */
  const C = T.filter((c) => !vu || rmModeDe(t, c.p) === 'deux' || rmModeDe(t, c.p) === vu).sort((a, b) => rang(a.p) - rang(b.p)), html = rmBlocsHtml(t, C, vu, vieCoup);
  /* les onglets, et en difficile les regles que le jeu ajoute pour tous les boss */
  const seuls = vu && C.some((c) => rmModeDe(t, c.p) !== 'deux');
  const onglets = rmOnglets(t, vu, rmDeuxModes(t) ? (seuls ? 'Sans étiquette, un réglage est le même en normal et en difficile : le changer change les deux.' : 'Ses réglages sont les mêmes en normal et en difficile : les changer change les deux.') + (rmColossal(t) ? ' L’île des boss a les siens (Colossal).' : '') : '');
  const regles = vu === 'difficile' ? '<div class="ba-regles"><b>En revanche difficile, le jeu ajoute (pour tous les boss) :</b><ul><li>la vie et le coup du boss du niveau du joueur, avec ' + Math.round((DUR.pv - 1) * 100) + ' % de vie en plus (ci-dessous, à ton niveau) ;</li>' +
    '<li>ses sorts à la force de la revanche normale (jusqu’à ×1,5 selon l’avance du joueur), jamais moins de 80 % de ceux du boss de son niveau, lancés ' + Math.round((DUR.sorts - 1) * 100) + ' % plus souvent ;</li>' +
    '<li>la rage 5 points plus tôt, sa troupe remise au niveau du joueur, et ' + DUR.leg + ' fois plus de chances pour sa pièce légendaire.</li></ul></div>' : '';
  return onglets + regles + '<div class="ba-blocs">' + html + '</div>';
}
/* la barre du haut, commune aux onglets Monstres et Vagues (29zzm-vagues-admin.js) : les monstres et les vagues retouches, en essai et publies */
const rmMonstresDe = (o) => Object.keys(o || {}).filter((k) => k !== '_vagues');
const rmNbEssai = () => rmMonstresDe(RM.essai).length + Object.keys((RM.essai && RM.essai._vagues) || {}).length;
function rmBarre() {
  const nEssai = rmNbEssai(), nPub = rmMonstresDe(RM.publie).filter((k) => Object.keys(RM.publie[k] || {}).length).length, V = (RM.publie && RM.publie._vagues) || {}, vPub = Object.keys(V).filter((k) => Object.keys(V[k] || {}).length).length;
  return '<div class="ba-barre"><span>' + (RM.admin ? 'Connecté en admin' : estAdmin() ? 'Ton PC : rien ne part en ligne sans connexion admin' : '') + ' · <b>' + nPub + '</b> monstre' + (nPub > 1 ? 's' : '') + ' et <b>' + vPub + '</b> vague' + (vPub > 1 ? 's' : '') + ' modifié' + (nPub + vPub > 1 ? 's' : '') + ' pour tous · <b>' + nEssai + '</b> en essai</span>' +
    '<span class="ba-boutons"><button class="btn mini" data-ba-journal>Historique</button><button class="btn mini" data-ba-annuler' + (nEssai ? '' : ' disabled') + '>Annuler l’essai</button><button class="btn mini kamas" data-ba-publier' + (nEssai ? '' : ' disabled') + '>Publier pour tous (' + nEssai + ')</button></span></div>';
}
const rmVuesHtml = () => '<div class="ba-vues">' + [['monstres', 'Monstres', 'leur vie, leurs coups, leurs sorts'], ['vagues', 'Vagues', 'ajouter ou retirer des monstres']].map(([k, t, d]) => '<button type="button" class="ba-vue' + ((RM.vue || 'monstres') === k ? ' on' : '') + '" data-ba-vue="' + k + '">' + t + '<small>' + d + '</small></button>').join('') + '</div>';
function rmRendre() {
  if (RM.vue === 'vagues' && typeof rvRendre === 'function') { rvRendre(); return; }
  const P = rmTypes(), tous = P.flatMap((x) => x.types); if (!RM.sel || !tous.includes(RM.sel)) RM.sel = tous[0]; const t = RM.sel, d = MONSTRES[t], V = rmVagues(t); if (!V.includes(RM.n)) RM.n = V[0]; const n = RM.n, v = '?v=' + VERSION_MODELES;
  if (!RM.brouillon || RM.brouillonDe !== t) { RM.brouillon = Object.assign({}, RM.essai[t] || RM.publie[t] || {}); RM.brouillonDe = t; }
  const B = RM.brouillon, sale = JSON.stringify(B) !== JSON.stringify(RM.essai[t] || RM.publie[t] || {});
  const liste = P.map((x) => '<h3 class="bx-titre">' + x.nom.replace(/^./, (c) => c.toUpperCase()) + '<small>' + (x.sous || 'vagues ' + (x.base + 1) + ' à ' + (x.base + VAGUES_PALIER)) + '</small></h3><div class="bx-grille">' + x.types.map((k) => { const e = rmPoint(k), ic = x.ile && MONSTRES[k].iconeIle ? MONSTRES[k].iconeIle : MONSTRES[k].icone;
    return '<button class="bx-case' + (MONSTRES[k].boss ? ' boss' : '') + (k === t && !!x.ile === (rmModeVu(t) === 'colossal') ? ' choisie' : '') + '" data-ba-monstre="' + k + '"' + (x.ile ? ' data-ba-colossal' : '') + ' data-info="' + MONSTRES[k].nom + (x.ile ? ' colossal' + (MONSTRES[k].fem ? 'e' : '') : '') + '"><img src="assets/icones/' + ic + '.png' + v + '" alt="">' + (e ? '<i class="ba-pastille ' + e + '"></i>' : '') + '</button>'; }).join('') + '</div>').join('');
  const etat = rmEtat(t), statut = etat === 'essai' ? '<span class="ba-tag essai">en essai</span>' : etat === 'publie' ? '<span class="ba-tag publie">modifié, publié</span>' : '<span class="ba-tag">d’origine</span>';
  const vagues = '<div class="ba-vagues"><span class="ba-vagues-t">' + (V.length > 1 ? 'Voir ses chiffres à la vague' : 'Ses chiffres à la vague') + '</span>' + V.slice(0, 12).map((k) => '<button class="btn mini' + (k === n ? ' kamas' : ' discret') + '" data-ba-vague="' + k + '">' + k + '</button>').join('') + (V.length > 12 ? '<small>…</small>' : '') + (typeof renfortTexte === 'function' && !MONSTRES[t].boss ? '<small class="ba-renfort">Renforcement de la vague ' + n + ' : <b>' + renfortTexte(n) + '</b>, compris dans sa vie et ses coups</small>' : '') + '</div>'; /* (le renfort de la vague, 11/12/2026, renfortTexte, 29zzm) */
  const edit = '<div class="ba-tete"><img src="assets/icones/' + d.icone + '.png' + v + '" alt=""><div><b>' + d.nom + '</b> ' + statut + '<small>Vagues ' + V[0] + (V.length > 1 ? ' à ' + V[V.length - 1] : '') + ' · un réglage vaut pour toutes ses vagues</small></div></div>' + vagues +
    '<div class="ba-form">' + rmFormulaire(t, n) + '</div>' +
    '<div class="ba-actions"><button class="btn" data-ba-origine>Valeurs d’origine</button><button class="btn" data-ba-essayer' + (sale ? '' : ' disabled') + '>Essayer dans mon mode test</button><button class="btn kamas" data-ba-direct' + (JSON.stringify(B) !== JSON.stringify(RM.publie[t] || {}) || etat === 'essai' ? '' : ' disabled') + '>Enregistrer pour tous</button></div>' + /* (« mets-moi un bouton pour enregistrer direct, sans passer par le test », Mathieu, 05/12/2026) */
    (sale ? '<p class="ba-note">Pas encore enregistré : « Essayer » l’envoie dans ton mode test.</p>' : etat === 'essai' ? '<p class="ba-note">Dans ton mode test. Lance une vague en mode test pour le voir, puis « Publier pour tous » en haut.</p>' : '');
  const barre = rmBarre() + rmVuesHtml();
  const html = '<h2>Bestiaire admin<span class="bx-compte">tous les monstres du jeu : vagues 1 à ' + PALIERS_TOUS.length * VAGUES_PALIER + ', île des boss, laboratoire, simu VSA</span><button data-fermer aria-label="Fermer">✕</button></h2>' + barre +
    '<div class="ba-corps"><div class="ba-liste">' + liste + '</div><div class="ba-edit">' + edit + '</div><div class="ba-fiche">' + rmFicheVue(t, n) + '</div></div>';
  const z = document.querySelector('#modale .carte.bestiaire-admin .ba-form input:focus'); const focus = z && (z.dataset.baChamp || (z.hasAttribute('data-ba-vie') ? 'vie' : z.hasAttribute('data-ba-bat') ? 'bat' : 'coup'));
  const defile = {}; if (modaleOuverte === 'bestiaire-admin') (RM.vuDe === t ? ['.ba-liste', '.ba-edit', '.ba-fiche'] : ['.ba-liste']).forEach((k) => { const e = document.querySelector('#modale ' + k); if (e) defile[k] = e.scrollTop; }); RM.vuDe = t; /* (un champ quitte : on reste ou l'on etait dans la liste) */
  ouvrirModale('bestiaire-admin', html); Object.keys(defile).forEach((k) => { const e = document.querySelector('#modale ' + k); if (e) e.scrollTop = defile[k]; });
  if (focus) { const e = focus === 'vie' || focus === 'coup' || focus === 'bat' ? document.querySelector('#modale [data-ba-' + focus + ']') : document.querySelector('#modale [data-ba-champ="' + focus + '"]'); /* (un champ de l'autre onglet n'est plus la : rien a reprendre) */ if (e) { e.focus(); const L = e.value.length; try { e.setSelectionRange(L, L); } catch (er) { /* rien */ } } }
}
function ouvrirBestiaireAdmin(t) { if (!rmPeutOuvrir()) return; if (t) { RM.sel = t; RM.brouillon = null; RM.vue = 'monstres'; } rmRendre(); if (RM.admin == null && typeof ENLIGNE !== 'undefined' && ENLIGNE) rmVerifierAdmin().then(() => { if (modaleOuverte === 'bestiaire-admin') rmRendre(); }); }
function rmMajFiche() { /* une saisie : la fiche et les chiffres se recalculent sans redessiner les champs (le curseur reste ou il est) */
  const t = RM.sel, n = RM.n, F = document.querySelector('#modale .ba-fiche'); if (F) F.innerHTML = rmFicheVue(t, n);
  [['data-ba-vie', 'pvX'], ['data-ba-coup', 'degX'], ['data-ba-bat', 'batX']].forEach(([a, k]) => { const i = document.querySelector('#modale [' + a + ']'), sm = i && i.closest('.ba-ligne').querySelector('.ba-nom small'); if (sm) sm.innerHTML = rmAideVie(t, n, k); }); /* (le pourcentage, en tapant) */
  { const ec = document.querySelector('#modale .ba-encombat'); if (ec) ec.outerHTML = rmEnCombat(t, n); } /* (la vie et le coup en combat suivent la saisie) */
  document.querySelectorAll('#modale .ba-ligne input[data-ba-champ]').forEach((i) => { const p = i.dataset.baChamp, sm = i.closest('.ba-ligne').querySelector('.ba-nom small'), B = RM.brouillon || {}, c = B[p] != null ? null : rmChampsTous(t).find((x) => x.p === p); /* (les degats des sorts suivent la saisie, 11/12/2026) */
    if (!sm || !(p === 'degSort' || /^sortsX\.|\.x$/.test(p))) return; const as = rmAideSort(t, p, B[p] != null ? B[p] : c ? c.v0 : 1, rmModeVu(t)); if (as) sm.innerHTML = as; });
  document.querySelectorAll('#modale .ba-ligne').forEach((l) => { const i = l.querySelector('input'); if (!i) return; const p = i.dataset.baChamp; if (p) { const c = rmChampsTous(t).find((x) => x.p === p), B = RM.brouillon || {}; l.classList.toggle('change', !!c && B[p] != null && Math.abs(B[p] - c.v0) > 1e-9); } });
  const sale = JSON.stringify(RM.brouillon || {}) !== JSON.stringify(RM.essai[t] || RM.publie[t] || {}), b = document.querySelector('#modale [data-ba-essayer]'); if (b) b.disabled = !sale;
}
document.addEventListener('input', (e) => {
  const i = e.target.closest && e.target.closest('#modale .ba-form input'); if (!i || modaleOuverte !== 'bestiaire-admin') return; const t = RM.sel, B = RM.brouillon || (RM.brouillon = {}), x = rmLireNombre(i.value); if (x == null || x < 0) return;
  if (i.hasAttribute('data-ba-vie') || i.hasAttribute('data-ba-coup') || i.hasAttribute('data-ba-bat')) { const k = i.hasAttribute('data-ba-vie') ? 'pvX' : i.hasAttribute('data-ba-bat') ? 'batX' : 'degX', base = k === 'batX' ? rmAvec(t, {}, () => dpsBatiments(RM.n) * batMonstre(MONSTRES[t], t)) /* (sans l'arrondi : 130 tape donne 130) */ : rmChiffres(t, RM.n, {})[k === 'pvX' ? 'pv' : 'coup']; if (!(base > 0) || !(x > 0)) return; const m = x / base; if (Math.abs(m - 1) < 1e-4) delete B[k]; else B[k] = Math.round(m * 10000) / 10000; }
  else { const p = i.dataset.baChamp, f = i.dataset.baF, c = rmChampsTous(t).find((y) => y.p === p); if (!c) return; const v = Math.round(x / RM_FORMATS[f][1] * 100000) / 100000; if (Math.abs(v - c.v0) < 1e-9) delete B[p]; else B[p] = v; }
  rmMajFiche();
});
document.addEventListener('change', (e) => { if (e.target.closest && e.target.closest('#modale .ba-form input') && modaleOuverte === 'bestiaire-admin') rmRendre(); }); /* (en quittant un champ : tout se redessine, les « avant » compris) */
document.addEventListener('click', async (e) => {
  if (modaleOuverte !== 'bestiaire-admin') { const o = e.target.closest && e.target.closest('[data-ba-ouvrir]'); if (o) { e.preventDefault(); ouvrirBestiaireAdmin(o.dataset.baOuvrir || ouvrirBestiaire.sel); } return; }
  const b = e.target.closest('[data-ba-monstre],[data-ba-mode],[data-ba-vague],[data-ba-reset],[data-ba-origine],[data-ba-essayer],[data-ba-direct],[data-ba-publier],[data-ba-annuler],[data-ba-journal],[data-ba-version],[data-ba-retour]'); if (!b) return; e.preventDefault();
  const t = RM.sel, B = RM.brouillon || {};
  if (b.dataset.baMonstre) { const k = b.dataset.baMonstre; if (b.hasAttribute('data-ba-colossal')) RM.mode = 'colossal'; else if (RM.mode === 'colossal' && rmModes(k).length > 1) RM.mode = 'normal'; if (k !== RM.sel) { RM.sel = k; RM.brouillon = null; RM.n = null; } rmRendre(); return; } /* (depuis l'ile des boss : l'onglet Colossal ; depuis son palier : Normal) */
  if (b.dataset.baMode) { RM.mode = b.dataset.baMode === 'difficile' ? 'difficile' : 'normal'; rmRendre(); const E = document.querySelector('#modale .ba-edit'); if (E) E.scrollTop = 0; return; }
  if (b.dataset.baVague) { RM.n = +b.dataset.baVague; rmRendre(); return; }
  if (b.dataset.baReset) { delete B[b.dataset.baReset]; rmRendre(); return; }
  if (b.hasAttribute('data-ba-origine')) { RM.brouillon = {}; rmRendre(); return; }
  if (b.hasAttribute('data-ba-essayer')) { b.disabled = true; const E = Object.assign({}, RM.essai); E[t] = Object.assign({}, B); if (await rmEcrire('monstres_essai', E, 'essai : ' + MONSTRES[t].nom)) toast('« ' + MONSTRES[t].nom + ' » est dans ton mode test : lance une vague en mode test pour essayer.', 'or'); RM.brouillon = null; rmRendre(); return; }
  if (b.hasAttribute('data-ba-direct')) { const R = Object.assign({}, B), nom = MONSTRES[t].nom; if (!confirm('Enregistrer « ' + nom + ' » pour tous les joueurs, sans passer par le mode test ?\n\nIls l’auront à leur prochain combat (5 min au plus).')) return; b.disabled = true; /* (tout de suite chez tous ; son essai est retire) */
    const Pu = Object.assign({}, RM.publie); if (Object.keys(R).length) Pu[t] = R; else delete Pu[t];
    if (await rmEcrire('monstres_publie', Pu, 'enregistré pour tous : ' + nom)) { if (t in RM.essai) { const E = Object.assign({}, RM.essai); delete E[t]; await rmEcrire('monstres_essai', E, 'essai retiré : ' + nom + ' enregistré pour tous'); } toast('Enregistré pour tous : ' + nom + '.', 'or'); } RM.brouillon = null; rmRendre(); return; }
  if (b.hasAttribute('data-ba-annuler')) { if (!confirm('Annuler l’essai ? Ton mode test reprend les réglages publiés.')) return; if (await rmEcrire('monstres_essai', {}, 'essai annulé')) toast('Essai annulé.', 'or'); RM.brouillon = null; rmRendre(); return; }
  if (b.hasAttribute('data-ba-publier')) { const VE = RM.essai._vagues || {}, noms = rmMonstresDe(RM.essai).map((k) => MONSTRES[k] ? MONSTRES[k].nom : k).concat(Object.keys(VE).map((n) => 'vague ' + n));
    if (!confirm('Publier pour tous les joueurs les réglages de : ' + noms.join(', ') + ' ?\n\nIls les auront à leur prochain combat (5 min au plus).')) return;
    const Pu = Object.assign({}, RM.publie); rmMonstresDe(RM.essai).forEach((k) => { const R = RM.essai[k] || {}; if (Object.keys(R).length) Pu[k] = R; else delete Pu[k]; });
    { const V = Object.assign({}, RM.publie._vagues || {}); Object.keys(VE).forEach((n) => { const D = VE[n] || {}; if (Object.keys(D).length) V[n] = D; else delete V[n]; }); if (Object.keys(V).length) Pu._vagues = V; else delete Pu._vagues; } /* (les vagues, une par une, 29zzm) */
    if (await rmEcrire('monstres_publie', Pu, 'publié : ' + noms.join(', ')) && await rmEcrire('monstres_essai', {}, 'essai vidé après publication')) toast('Publié pour tous : ' + noms.join(', ') + '.', 'or'); RM.brouillon = null; rmRendre(); return; }
  if (b.hasAttribute('data-ba-journal')) { if (!RM.admin) await rmVerifierAdmin(); const J = RM.journal || [];
    ouvrirModale('bestiaire-admin', '<h2>Historique des réglages<button data-fermer aria-label="Fermer">✕</button></h2><p class="hdv-aide">Chaque enregistrement. « Charger dans l’essai » remet une version dans ton mode test : tu essaies, puis tu publies.</p><div class="ba-journal">' +
      (J.length ? J.map((j) => '<div class="ba-jl"><span><b>' + (j.cle === 'monstres_publie' ? 'Publié' : 'Essai') + '</b> · ' + new Date(j.maj).toLocaleString('fr-FR', { day: 'numeric', month: 'short', hour: '2-digit', minute: '2-digit' }) + ' · ' + (j.qui || '?') + ' · ' + j.monstres + ' monstre' + (j.monstres > 1 ? 's' : '') + '<small>' + (j.note || '') + '</small></span><button class="btn mini" data-ba-version="' + j.id + '">Charger dans l’essai</button></div>').join('') : '<p class="bx-verrou">Rien pour l’instant' + (RM.admin ? '' : ' (connexion admin nécessaire)') + '.</p>') +
      '</div><div class="vg-pied"><button class="btn discret" data-ba-retour>Retour</button></div>'); return; }
  if (b.hasAttribute('data-ba-retour')) { rmRendre(); return; }
  if (b.dataset.baVersion) { const r = await rmAppelAdmin('ferme_admin_reglages_version', { p_id: +b.dataset.baVersion }); if (!r || !r.ok) { toast('Version introuvable.', 'alerte'); return; }
    const E = {}; const pub = RM.publie, val = r.valeur || {}; new Set(rmMonstresDe(pub).concat(rmMonstresDe(val))).forEach((k) => { E[k] = val[k] || {}; });
    { const V0 = pub._vagues || {}, V1 = val._vagues || {}, V = {}; new Set(Object.keys(V0).concat(Object.keys(V1))).forEach((n) => { V[n] = V1[n] || {}; }); if (Object.keys(V).length) E._vagues = V; } /* (les vagues de cette version, celles d'origine comprises) */ /* (l'essai remet chaque monstre comme dans cette version, y compris ceux qui y etaient d'origine) */
    if (await rmEcrire('monstres_essai', E, 'version ' + b.dataset.baVersion + ' chargée')) toast('Version chargée dans ton mode test : essaie-la, puis publie.', 'or'); RM.brouillon = null; rmRendre(); }
});
/* le bouton dans le bestiaire des joueurs, pour les admins */
{ const ob = typeof ouvrirBestiaire === 'function' ? ouvrirBestiaire : null; if (ob) ouvrirBestiaire = function () { const r = ob.apply(this, arguments); try { if (rmPeutOuvrir() && modaleOuverte === 'bestiaire') { const h = document.querySelector('#modale .hdv-tete'); if (h && !h.querySelector('[data-ba-ouvrir]')) h.insertAdjacentHTML('beforeend', '<button class="btn kamas" data-ba-ouvrir="">Bestiaire admin</button>'); } } catch (e) { /* rien */ } return r; }; }
{ const om = ouvrirModale; ouvrirModale = function (nom) { const r = om.apply(this, arguments); $('carte').classList.toggle('bestiaire-admin', nom === 'bestiaire-admin'); return r; }; } /* (la grande fenetre du bestiaire admin) */
/* LE LIEN DIRECT (05/12/2026, « communique-moi le lien », Mathieu) : https://ferme-incarnam.vercel.app/?admin=bestiaire ouvre le bestiaire admin des que la partie
   est lancee (apres « Jouer » sur l'accueil), pour un admin du site connecte avec Discord, ou sur le PC de Mathieu */
if (/[?&]admin=bestiaire/.test(location.search)) { let essais = 0; const t = setInterval(() => { essais++; if (essais > 600) { clearInterval(t); return; }
  if (typeof S_ === 'undefined' || !S_ || !S_.perso || (typeof enAccueil !== 'undefined' && enAccueil) || (typeof combat !== 'undefined' && combat) || modaleOuverte) return;
  if (RM.admin == null && typeof ENLIGNE !== 'undefined' && ENLIGNE) { if (!t.verif) { t.verif = true; rmVerifierAdmin(); } return; }
  clearInterval(t); if (rmPeutOuvrir()) ouvrirBestiaireAdmin(); else toast('Le bestiaire admin est réservé aux admins du site : connecte-toi avec ton compte Discord.', 'alerte'); }, 1000); }
