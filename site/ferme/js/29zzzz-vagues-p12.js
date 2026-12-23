'use strict';
/* LES VAGUES 111 A 120, LES SOUS-SOLS (23/12/2026, « les vagues, on fait comme le palier d'avant, avec plein de combats et de monstres differents ; la derniere
   vague, c'est les deux boss ensemble », Mathieu) : 5 combats par vague, 4 a gagner, celui du boss obligatoire aux 115 et 120, meme moteur que 101 a 110
   (29zi-vagues-combats.js). Ici : les facons des rats, le plan, la montee, les reglages du bot. A L'ESSAI, compte de Mathieu seulement (P12_LA).
   Chaque facon met en avant deux ou trois rats qui vont ensemble ; chaque vague apporte au moins une facon nouvelle */
if (P12_LA) {
const debut12 = (n, a, b) => (n <= 11 * VAGUES_PALIER + 5 ? a : b);
Object.assign(STYLES_CM, { /* (23/12/2026 au soir : les douze rats elances a la place des premiers, 27zc-rats-elances.js ; « go », Mathieu) */
  ratsNuee: { nom: 'La nuée', desc: 'des Piquedés partout, chacun faible, mais chaque piqûre fait saigner',
    L: () => [['elPiquede', 6], ['elBoutefeu', 1]], P: { horde: 4.63, pv: 0.68, deg: 3.3, vit: 1.15 } },
  ratsRempart: { nom: 'Le rempart', desc: 'les Grillegoûts font bouclier, les Boutefeux crachent derrière : passe sur le côté',
    L: (n) => [['elGrillegout', 2], ['elBoutefeu', 2], ['elPiquede', 2]].concat(n >= 114 ? [['elAreteur', 1]] : []), P: { horde: 2.65, pv: 0.68, deg: 3.4, vit: 1.2 } },
  ratsPoudriere: { nom: 'La poudrière', desc: 'les Kamirats te foncent dessus pour exploser, le Calibrat te pilonne : fais-les sauter au milieu des autres',
    L: (n) => [['elKamirat', 5], ['elCalibrat', 1], ['elPlanerat', 1]].concat(n >= 115 ? [['elAraignee', 1]] : []), P: { horde: 4.41, pv: 1.20, deg: 3.3, vit: 1.2 } },
  ratsTireurs: { nom: 'Les tireurs embusqués', desc: 'des boules de feu de près, des arêtes de très loin, et des rats rapides pour t’empêcher de souffler',
    L: () => [['elBoutefeu', 1], ['elAreteur', 2], ['elPiquede', 3]], P: { horde: 3.35, pv: 0.87, deg: 3.1, vit: 1.2 } },
  ratsLames: { nom: 'L’embuscade', desc: 'les Planerats plongent du plafond, les Kamirats te coincent : ne reste pas à découvert',
    L: (n) => [['elPlanerat', 3], ['elKamirat', 2]].concat(n >= 116 ? [['elAraignee', 1]] : [['elPiquede', 1]]), P: { horde: 3.48, pv: 0.86, deg: 3.5, vit: 1.2 } },
  ratsVapeur: { nom: 'La chaufferie', desc: 'les Vapeurats écrasent tout, le Docteur Pestirat les remet debout : abats le médecin d’abord',
    L: () => [['elVapeurat', 2], ['elPestirat', 1], ['elKamirat', 2], ['elPlanerat', 1]], P: { horde: 4.18, pv: 1.68, deg: 3.6, vit: 1.2 } },
  ratsJoute: { nom: 'La joute', desc: 'les Fourchards chargent en ligne, l’un après l’autre : garde de la place derrière toi',
    L: () => [['elFourchard', 3], ['elPiquede', 2], ['elAreteur', 1]], P: { horde: 2.86, pv: 0.88, deg: 3.7, vit: 1.2 } },
  ratsGlas: { nom: 'Le glas', desc: 'les Sonneglas font trembler le sol en trois ondes pendant que les Fourchards te retiennent : sors, puis reviens',
    L: () => [['elSonneglas', 1], ['elFourchard', 1], ['elPiquede', 3]], P: { horde: 3.15, pv: 0.98, deg: 3.4, vit: 1.15 } },
  ratsToile: { nom: 'La toile', desc: 'les Rat-raignées bondissent d’un bout à l’autre et te clouent sur place, le Docteur t’empoisonne',
    L: () => [['elAraignee', 3], ['elPestirat', 1], ['elKamirat', 2]], P: { horde: 2.45, pv: 0.76, deg: 3.5, vit: 1.2 } },
  ratsBatterie: { nom: 'La batterie', desc: 'les Calibrats tirent en cloche, trois boulets de suite, à l’abri des Vapeurats : bouge tout le temps',
    L: () => [['elCalibrat', 3], ['elVapeurat', 1], ['elKamirat', 2]], P: { horde: 2.73, pv: 0.94, deg: 3.4, vit: 1.2 } },
  ratsAiles: { nom: 'Les ailes', desc: 'des Planerats par dizaines : ils fauchent en passant, montent et te retombent dessus',
    L: () => [['elPlanerat', 5], ['elCalibrat', 1], ['elKamirat', 1]], P: { horde: 2.8, pv: 0.75, deg: 3.3, vit: 1.15 } },
  ratsInfirmerie: { nom: 'L’infirmerie', desc: 'le Docteur soigne les plus costauds du clan noir : va le chercher derrière eux',
    L: () => [['elPestirat', 1], ['elVapeurat', 1], ['elAraignee', 2], ['elPlanerat', 1]], P: { horde: 2.5, pv: 0.85, deg: 3.5, vit: 1.2 } },
  ratsChamps: { nom: 'Les champions', desc: 'peu de rats, mais les plus forts de chaque clan',
    L: (n) => debut12(n, [['elGrillegout', 1], ['elVapeurat', 1], ['elPlanerat', 1], ['elAreteur', 1]], [['elSonneglas', 1], ['elVapeurat', 1], ['elAraignee', 1], ['elFourchard', 1]]), P: { horde: 1.2, pv: 1.0, deg: 4.0, vit: 1.25, sorts: 0.8 } },
  ratsMontee: { brut: true, nom: 'La remontée', desc: 'trois temps, de plus en plus gros : les éclaireurs, la brigade, puis tout l’égout',
    L: () => [['elPiquede', 3], ['elBoutefeu', 1]], P: { horde: 4.48, pv: 1.25, deg: 3.3, vit: 1.2 },
    temps: (n) => debut12(n, [{ nom: 'la brigade', L: [['elGrillegout', 1], ['elKamirat', 2], ['elBoutefeu', 1]], horde: 3.81 }, { nom: 'tout l’égout', L: [['elVapeurat', 1], ['elPlanerat', 1], ['elPiquede', 3], ['elPestirat', 1]], horde: 4.04 }],
      [{ nom: 'la brigade', L: [['elFourchard', 1], ['elAraignee', 1], ['elKamirat', 2]], horde: 3.81 }, { nom: 'tout l’égout', L: [['elVapeurat', 1], ['elSonneglas', 1], ['elPlanerat', 3], ['elAreteur', 1], ['elPiquede', 1]], horde: 3.86 }]) },
  ratsReleve: { nom: 'La relève', desc: 'le clan blanc d’abord, puis le clan noir prend la relève',
    L: () => [['elPiquede', 3], ['elFourchard', 1], ['elBoutefeu', 1], ['elAreteur', 1]], P: { horde: 2.59, pv: 0.65, deg: 3.4, vit: 1.2 },
    temps: () => [{ nom: 'le clan noir', L: [['elAraignee', 1], ['elCalibrat', 1], ['elPlanerat', 2], ['elKamirat', 2], ['elPestirat', 1]], horde: 2.4 }] },
  ratsTout: { nom: 'Les deux clans', desc: 'un peu de chaque rat à la fois, les blancs et les noirs',
    L: () => [['elPiquede', 2], ['elGrillegout', 1], ['elVapeurat', 1], ['elPlanerat', 1], ['elFourchard', 1], ['elKamirat', 1], ['elAreteur', 1], ['elAraignee', 1], ['elPestirat', 1]], P: { horde: 2.19, pv: 0.66, deg: 3.4, vit: 1.2 } } });
Object.assign(PLAN_CM, {
  111: ['ratsNuee', 'ratsRempart', 'ratsTireurs', 'ratsPoudriere', 'ratsMontee'],
  112: ['ratsPoudriere', 'ratsLames', 'ratsNuee', 'ratsRempart', 'ratsChamps'],
  113: ['ratsVapeur', 'ratsLames', 'ratsTireurs', 'ratsMontee', 'ratsPoudriere'],
  114: ['ratsJoute', 'ratsVapeur', 'ratsChamps', 'ratsRempart', 'ratsNuee'],
  115: ['ratsGlas', 'ratsJoute', 'ratsVapeur', 'ratsMontee', 'boss'],
  116: ['ratsToile', 'ratsBatterie', 'ratsGlas', 'ratsLames', 'ratsReleve'],
  117: ['ratsAiles', 'ratsJoute', 'ratsPoudriere', 'ratsToile', 'ratsMontee'],
  118: ['ratsInfirmerie', 'ratsAiles', 'ratsBatterie', 'ratsChamps', 'ratsReleve'],
  119: ['ratsTout', 'ratsInfirmerie', 'ratsGlas', 'ratsToile', 'ratsMontee'],
  120: ['ratsTout', 'ratsReleve', 'ratsBatterie', 'ratsChamps', 'boss'] });
/* la montee : le premier combat 1,25 fois la derniere vague ordinaire du palier 11 (en comptant ce que les rats ont deja de plus dans leur fiche), puis +5 % par vague */
/* (23/12/2026, apres le premier lot du robot : la fiche de chaque rat monte deja de 2,4 % de vie et de coups par vague ; +5 % en plus comptait la hausse deux fois, la 119 sortait trois fois
   trop dure ; +1 % ici suffit pour que chaque vague coute environ 5 % de plus que celle d'avant) */
Object.assign(MONTEE_CM, { 111: 1.5, 112: 1.515, 113: 1.53, 114: 1.545, 115: 1.561, 116: 1.577, 117: 1.592, 118: 1.608, 119: 1.624, 120: 1.641 });
Object.assign(LISSAGE_CM.facons, { ratsNuee: 0.85, ratsChamps: 1.05 });
Object.assign(REGLAGES_CM, { /* (combat par combat, d'apres le robot sur les trois persos ; hordeL = nombre de rats, pvL = leur vie) */
  '120.5': { hordeL: 0.42, pvL: 0.70, chefDeg: 1.4 } /* (les deux boss font le combat, leur troupe l'accompagne) */ });
Object.assign(MAX_CM, { elVapeurat: 4, elSonneglas: 3, elPiquede: 40, elBoutefeu: 18, elCalibrat: 18 }); /* (les deux colosses de 2,9 de haut : au-dela, on ne voit plus le sol ; les autres : pour les petites cartes graphiques) */
}
