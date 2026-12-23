'use strict';
/* LES VAGUES 111 A 120, LES SOUS-SOLS (23/12/2026, « les vagues, on fait comme le palier d'avant, avec plein de combats et de monstres differents ; la derniere
   vague, c'est les deux boss ensemble », Mathieu) : 5 combats par vague, 4 a gagner, celui du boss obligatoire aux 115 et 120, meme moteur que 101 a 110
   (29zi-vagues-combats.js). Ici : les facons des rats, le plan, la montee, les reglages du bot. A L'ESSAI, compte de Mathieu seulement (P12_LA).
   Chaque facon met en avant deux ou trois rats qui vont ensemble ; chaque vague apporte au moins une facon nouvelle */
if (P12_LA) {
const debut12 = (n, a, b) => (n <= 11 * VAGUES_PALIER + 5 ? a : b);
Object.assign(STYLES_CM, {
  ratsNuee: { nom: 'La nuée', desc: 'des Rongemiettes partout, chacune faible, mais chaque piqûre fait saigner',
    L: () => [['rongemiette', 6], ['crachenoyau', 1]], P: { horde: 4.87, pv: 0.71, deg: 3.3, vit: 1.15 } },
  ratsRempart: { nom: 'Le rempart', desc: 'les Couverclards font bouclier, les Crachenoyaux tirent derrière : passe sur le côté',
    L: (n) => [['couverclard', 2], ['crachenoyau', 2], ['rongemiette', 2]].concat(n >= 114 ? [['boulonneur', 1]] : []), P: { horde: 2.65, pv: 0.68, deg: 3.4, vit: 1.2 } },
  ratsPoudriere: { nom: 'La poudrière', desc: 'les Kamirats te foncent dessus pour exploser, le Mèchecourte suit avec son baril : fais-les sauter au milieu des autres',
    L: (n) => [['kamirat', 4], ['mechecourte', 1], ['rongemiette', 1], ['couverclard', 1]].concat(n >= 115 ? [['fouillard', 1]] : []), P: { horde: 4.95, pv: 1.33, deg: 3.3, vit: 1.2 } },
  ratsTireurs: { nom: 'Les tireurs embusqués', desc: 'des cerises et des boules de feu de près, des carreaux de très loin, et des rats rapides pour t’empêcher de souffler',
    L: () => [['crachenoyau', 1], ['boutefeu', 1], ['boulonneur', 1], ['rongemiette', 3]], P: { horde: 3.35, pv: 0.87, deg: 3.1, vit: 1.2 } },
  ratsLames: { nom: 'L’embuscade', desc: 'les Taillegouttières tombent des toits, les Rongemiettes te coincent',
    L: (n) => [['taillegouttiere', 3], ['rongemiette', 2]].concat(n >= 116 ? [['lanterneux', 1]] : [['crachenoyau', 1]]), P: { horde: 2.67, pv: 0.70, deg: 3.5, vit: 1.2 } },
  ratsVapeur: { nom: 'La chaufferie', desc: 'les Bouillotards soufflent leur vapeur, les Boutefeux crachent leurs flammes, les Fiolards les soignent : casse les fioles d’abord',
    L: () => [['bouillotard', 2], ['fiolard', 1], ['boutefeu', 1], ['rongemiette', 2]], P: { horde: 3.81, pv: 1.61, deg: 3.6, vit: 1.2 } },
  ratsFanfare: { nom: 'La fanfare', desc: 'tambour et flûte : la troupe court plus vite et frappe plus fort tant que les musiciens jouent',
    L: (n) => [['tambourrat', 1], ['siffleronge', 1], ['rongemiette', 3], ['couverclard', 1]].concat(n >= 116 ? [['rouillard', 1]] : []), P: { horde: 3.64, pv: 1.02, deg: 3.2, vit: 1.15 } },
  ratsGaleries: { nom: 'Les galeries', desc: 'les Fouillards sortent sous tes pieds et laissent leur dynamite : ne reste jamais sur place',
    L: () => [['fouillard', 3], ['crachenoyau', 1], ['rongemiette', 2]], P: { horde: 2.62, pv: 0.80, deg: 3.5, vit: 1.2 } },
  ratsJoute: { nom: 'La joute', desc: 'les Rouillards chargent en ligne, l’un après l’autre : garde de la place derrière toi',
    L: () => [['rouillard', 3], ['rongemiette', 2], ['boulonneur', 1]], P: { horde: 2.29, pv: 0.70, deg: 3.7, vit: 1.2 } },
  ratsNuit: { nom: 'La veillée', desc: 'les Chauves-suifs piquent du plafond, les Lanterneux éblouissent, les Boutefeux crachent dans le noir',
    L: () => [['chauveSuif', 2], ['rongemiette', 2], ['boutefeu', 1], ['lanterneux', 1], ['taillegouttiere', 1]], P: { horde: 2.80, pv: 0.68, deg: 3.3, vit: 1.15 } },
  ratsCarapaces: { nom: 'Les carapaces', desc: 'des Blattardes qui foncent sur tes bâtiments, menées par un Grappinard',
    L: () => [['blattarde', 4], ['grappinard', 1], ['rongemiette', 2]], P: { horde: 2.74, pv: 0.83, deg: 3.5, vit: 1.2 } },
  ratsMarche: { nom: 'Le marché aux rats', desc: 'le Colporat jette tout son sac, le vieux fait pousser ses champignons, et deux rats se cachent dans chaque manteau',
    L: () => [['colporat', 1], ['vieilleMoustache', 1], ['empilerat', 2], ['rongemiette', 1]], P: { horde: 2.53, pv: 0.71, deg: 3.5, vit: 1.2 } },
  ratsChamps: { nom: 'Les champions', desc: 'peu de rats, mais les plus forts de chaque métier',
    L: (n) => debut12(n, [['couverclard', 1], ['bouillotard', 1], ['taillegouttiere', 1], ['boulonneur', 1]], [['rouillard', 1], ['bouillotard', 1], ['taillegouttiere', 1], ['empilerat', 1]]), P: { horde: 1.2, pv: 1.0, deg: 4.0, vit: 1.25, sorts: 0.8 } },
  ratsMontee: { brut: true, nom: 'La remontée', desc: 'trois temps, de plus en plus gros : les éclaireurs, la brigade, puis tout l’égout',
    L: () => [['rongemiette', 3], ['crachenoyau', 1]], P: { horde: 3.83, pv: 0.92, deg: 3.3, vit: 1.2 },
    temps: (n) => debut12(n, [{ nom: 'la brigade', L: [['couverclard', 1], ['kamirat', 2], ['crachenoyau', 1]], horde: 3.26 }, { nom: 'tout l’égout', L: [['bouillotard', 1], ['taillegouttiere', 1], ['rongemiette', 3], ['fiolard', 1]], horde: 3.45 }],
      [{ nom: 'la brigade', L: [['rouillard', 1], ['blattarde', 1], ['kamirat', 2]], horde: 3.26 }, { nom: 'tout l’égout', L: [['bouillotard', 1], ['taillegouttiere', 2], ['chauveSuif', 2], ['tambourrat', 1], ['rongemiette', 1]], horde: 3.45 }]) },
  ratsReleve: { nom: 'La relève', desc: 'la nuée d’abord, puis la garde d’en bas prend la relève',
    L: () => [['rongemiette', 4], ['chauveSuif', 1], ['boutefeu', 1]], P: { horde: 2.59, pv: 0.65, deg: 3.4, vit: 1.2 },
    temps: () => [{ nom: 'la garde d’en bas', L: [['rouillard', 2], ['couverclard', 1], ['taillegouttiere', 1], ['siffleronge', 1]], horde: 2.26 }] },
  ratsTout: { nom: 'Tout le monde en bas', desc: 'un peu de chaque rat à la fois',
    L: () => [['rongemiette', 2], ['couverclard', 1], ['bouillotard', 1], ['taillegouttiere', 1], ['rouillard', 1], ['chauveSuif', 1], ['boulonneur', 1], ['tambourrat', 1], ['fiolard', 1]], P: { horde: 2.19, pv: 0.66, deg: 3.4, vit: 1.2 } } });
Object.assign(PLAN_CM, {
  111: ['ratsNuee', 'ratsRempart', 'ratsTireurs', 'ratsPoudriere', 'ratsMontee'],
  112: ['ratsPoudriere', 'ratsVapeur', 'ratsNuee', 'ratsRempart', 'ratsChamps'],
  113: ['ratsVapeur', 'ratsLames', 'ratsTireurs', 'ratsMontee', 'ratsPoudriere'],
  114: ['ratsLames', 'ratsFanfare', 'ratsChamps', 'ratsRempart', 'ratsNuee'],
  115: ['ratsGaleries', 'ratsFanfare', 'ratsVapeur', 'ratsMontee', 'boss'],
  116: ['ratsJoute', 'ratsCarapaces', 'ratsGaleries', 'ratsLames', 'ratsReleve'],
  117: ['ratsNuit', 'ratsJoute', 'ratsPoudriere', 'ratsFanfare', 'ratsMontee'],
  118: ['ratsMarche', 'ratsNuit', 'ratsCarapaces', 'ratsChamps', 'ratsReleve'],
  119: ['ratsTout', 'ratsMarche', 'ratsJoute', 'ratsGaleries', 'ratsMontee'],
  120: ['ratsTout', 'ratsReleve', 'ratsMarche', 'ratsChamps', 'boss'] });
/* la montee : le premier combat 1,25 fois la derniere vague ordinaire du palier 11 (en comptant ce que les rats ont deja de plus dans leur fiche), puis +5 % par vague */
/* (23/12/2026, apres le premier lot du robot : la fiche de chaque rat monte deja de 2,4 % de vie et de coups par vague ; +5 % en plus comptait la hausse deux fois, la 119 sortait trois fois
   trop dure ; +1 % ici suffit pour que chaque vague coute environ 5 % de plus que celle d'avant) */
Object.assign(MONTEE_CM, { 111: 1.5, 112: 1.515, 113: 1.53, 114: 1.545, 115: 1.561, 116: 1.577, 117: 1.592, 118: 1.608, 119: 1.624, 120: 1.641 });
Object.assign(LISSAGE_CM.facons, { ratsNuee: 0.85, ratsChamps: 1.05 });
Object.assign(REGLAGES_CM, { /* (23/12/2026 : combat par combat, d'apres le robot sur les trois persos, lots p12h a p12j ; hordeL = nombre de rats, pvL = leur vie) */
  '111.1': { hordeL: 1.06, pvL: 1.13 }, '111.3': { hordeL: 0.78, pvL: 0.67 }, '111.4': { hordeL: 1.08, pvL: 1.15 }, '111.5': { hordeL: 1.13, pvL: 1.27 }, '112.1': { hordeL: 1.08, pvL: 1.17 }, '112.2': { hordeL: 0.76, pvL: 0.65 }, '112.5': { hordeL: 1.07, pvL: 1.14 },
  '113.2': { hordeL: 0.98, pvL: 0.95 }, '113.3': { hordeL: 0.77, pvL: 0.65 }, '113.4': { hordeL: 1.07, pvL: 1.15 }, '113.5': { hordeL: 1.06, pvL: 1.11 }, '115.1': { hordeL: 0.74, pvL: 0.61 }, '115.4': { hordeL: 1.06, pvL: 1.12 },
  '115.5': { hordeL: 1.12, pvL: 1.22 }, '116.3': { hordeL: 0.99, pvL: 0.97 }, '116.4': { hordeL: 0.95, pvL: 0.91 }, '116.5': { hordeL: 1.11, pvL: 1.22 },
  '117.3': { hordeL: 1.2, pvL: 1.35 }, '117.4': { hordeL: 0.91, pvL: 0.83 }, '117.5': { hordeL: 0.96, pvL: 0.92 }, '118.2': { hordeL: 1.04, pvL: 1.08 }, '118.3': { hordeL: 1.07, pvL: 1.14 }, '118.4': { hordeL: 0.93, pvL: 0.86 }, '118.5': { hordeL: 1.07, pvL: 1.15 },
  '119.2': { hordeL: 1.25, pvL: 1.50 }, '119.3': { hordeL: 1.14, pvL: 1.28 }, '119.4': { hordeL: 1.14, pvL: 1.30 }, '119.5': { hordeL: 0.95, pvL: 0.90 },
  '120.2': { hordeL: 1.25, pvL: 1.55 }, '120.3': { hordeL: 1.28, pvL: 1.52 }, '120.4': { hordeL: 1.33, pvL: 1.72 },
  '120.5': { hordeL: 0.42, pvL: 0.70, chefDeg: 1.4 } /* (les deux boss font le combat, leur troupe l'accompagne) */ });
Object.assign(MAX_CM, { bouillotard: 5, colporat: 3, lanterneux: 2, vieilleMoustache: 1 });
}
