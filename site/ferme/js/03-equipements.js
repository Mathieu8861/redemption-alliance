'use strict';
/* ===================== EQUIPEMENTS =====================
   Six emplacements, une panoplie par palier : Bouftou, Chafer, Bwork, Craqueleur, Dragoeuf. Les monstres des vagues en lachent parfois
   (plus souvent avec de la Prospection), le boss toujours la premiere fois. Chaque piece donne deux caracteristiques ;
   3 pieces d'une meme panoplie : un bonus de Vitalite, les 6 : en plus de la Puissance et de la Prospection. On equipe depuis la fiche du perso. */
const EMPLACEMENTS = [['coiffe', 'Coiffe'], ['cape', 'Cape'], ['amulette', 'Amulette'], ['anneau', 'Anneau'], ['ceinture', 'Ceinture'], ['bottes', 'Bottes']];
/* les pictos des caracteristiques (12/10/2026, « les emojis on ronfle ») : dessins pleins, de la couleur de la caracteristique */
const PICTOS = {
  vita: ['#d9443a', '<path d="M12 20.5s-7.5-4.6-7.5-10.4A4.3 4.3 0 0 1 12 7.4a4.3 4.3 0 0 1 7.5 2.7c0 5.8-7.5 10.4-7.5 10.4z"/>'],
  puissance: ['#e07c0a', '<path d="M13.5 2 4.5 13.5h6.2L9.5 22l9-11.6h-6.3z"/>'],
  agilite: ['#2f9a8a', '<path d="M20.6 3.4C13.4 3.6 7.6 8 6.2 14.6L3.6 20.4l5.9-2.7c6.6-1.4 10.9-7.2 11.1-14.3z"/><path d="M8.2 15.8 15 9" stroke="#fff" stroke-width="1.4" stroke-linecap="round" opacity=".7"/>'],
  sagesse: ['#7a4fc9', '<path d="M3.5 5.2c3.2-1.6 6.3-1.5 8.5.6 2.2-2.1 5.3-2.2 8.5-.6v14.3c-3.2-1.5-6.3-1.4-8.5.6-2.2-2-5.3-2.1-8.5-.6z"/><path d="M12 5.8v14.3" stroke="#fff" stroke-width="1.4" opacity=".7"/>'],
  prospection: ['#3f8a22', '<circle cx="8.8" cy="8.8" r="3.7"/><circle cx="15.2" cy="8.8" r="3.7"/><circle cx="8.8" cy="15.2" r="3.7"/><circle cx="15.2" cy="15.2" r="3.7"/><path d="M14.6 15.6 20 21.5" fill="none" stroke="currentColor" stroke-width="2.4" stroke-linecap="round"/>'],
  degats: ['#8a5634', '<path d="M20.5 2.5 21.5 3l-.4 1.6L10.3 15.4l-1.7-1.7z"/><path d="M5.6 12.6l5.8 5.8M8 16l-4.5 4.5" fill="none" stroke="currentColor" stroke-width="2.6" stroke-linecap="round"/>'],
  cadence: ['#3a7fc1', '<circle cx="12" cy="13.5" r="7.8" fill="none" stroke="currentColor" stroke-width="2.6"/><path d="M12 9.5v4.4l2.9 1.9M9.4 2.8h5.2" fill="none" stroke="currentColor" stroke-width="2.6" stroke-linecap="round"/>'],
  portee: ['#c0392b', '<circle cx="12" cy="12" r="8.6" fill="none" stroke="currentColor" stroke-width="2.4"/><circle cx="12" cy="12" r="4.6" fill="none" stroke="currentColor" stroke-width="2.4"/><circle cx="12" cy="12" r="1.7"/>'],
  /* (et ceux des ameliorations) */
  bouclier: ['#6b7f99', '<path d="M12 2.3 20.2 5.4v6.1c0 5.1-3.5 8.8-8.2 10.2-4.7-1.4-8.2-5.1-8.2-10.2V5.4z"/>'],
  carreaux: ['#8a5634', '<path d="M5.2 18.8 16.6 7.4" fill="none" stroke="currentColor" stroke-width="2.4" stroke-linecap="round"/><path d="M21 3l-1.6 7-5.4-5.4z"/><path d="M3 15.5l2.2 3.3 3.3 2.2-.6-3.6-3.3-1.9z"/>'],
  eau: ['#3a95d1', '<path d="M12 2.6c3.7 4.7 6.6 8.4 6.6 11.8a6.6 6.6 0 0 1-13.2 0c0-3.4 2.9-7.1 6.6-11.8z"/>'],
  auto: ['#7a6f5c', '<path d="M10.6 2h2.8l.5 2.6 2.2.9 2.2-1.5 2 2-1.5 2.2.9 2.2 2.6.5v2.8l-2.6.5-.9 2.2 1.5 2.2-2 2-2.2-1.5-2.2.9-.5 2.6h-2.8l-.5-2.6-2.2-.9-2.2 1.5-2-2 1.5-2.2-.9-2.2L2 13.4v-2.8l2.6-.5.9-2.2L4 5.7l2-2 2.2 1.5 2.2-.9z"/><circle cx="12" cy="12" r="3" fill="#fffaf0"/>'],
  bouftou: ['#9c8a6a', '<circle cx="8" cy="10.5" r="4"/><circle cx="12.8" cy="8.5" r="4.3"/><circle cx="16.8" cy="11.6" r="3.7"/><circle cx="11.5" cy="13.4" r="4.2"/><rect x="7.3" y="15.5" width="2.4" height="5.5" rx="1.2"/><rect x="13.6" y="15.5" width="2.4" height="5.5" rx="1.2"/>'],
  cases: ['#5aa02c', '<rect x="3.5" y="3.5" width="7.6" height="7.6" rx="1.6"/><rect x="12.9" y="3.5" width="7.6" height="7.6" rx="1.6"/><rect x="3.5" y="12.9" width="7.6" height="7.6" rx="1.6"/><rect x="12.9" y="12.9" width="7.6" height="7.6" rx="1.6"/>'],
  laine: ['#c9a46a', '<circle cx="12" cy="12" r="8.6"/><path d="M5.6 8.6c4.2 0 8.1 2.1 11.2 6.2M4.8 13.2c4 0 7.1 2.1 9.2 6.1M9 4c3.1 2 5.1 5.1 6.1 9.4" fill="none" stroke="#fffaf0" stroke-width="1.5" opacity=".8"/>'],
  repas: ['#b5733c', '<path d="M3 11.5h18c0 4.7-4 8.6-9 8.6s-9-3.9-9-8.6z"/><path d="M8 8.5c0-1.6 1.1-2.4 1.1-4.2M12 8.5c0-1.6 1.1-2.4 1.1-4.2M16 8.5c0-1.6 1.1-2.4 1.1-4.2" fill="none" stroke="currentColor" stroke-width="1.9" stroke-linecap="round"/>'],
  etoile: ['#e0a31e', '<path d="M12 2l2.5 7.5L22 12l-7.5 2.5L12 22l-2.5-7.5L2 12l7.5-2.5z"/>'],
  tofu: ['#d9a21e', '<circle cx="11" cy="12.8" r="7"/><path d="M17.4 10.6 22.2 12l-4.8 1.6z"/><circle cx="13.2" cy="10.6" r="1.3" fill="#fffaf0"/><path d="M5.5 13.5c1.8 1.6 4 1.9 6 .8" fill="none" stroke="#fffaf0" stroke-width="1.4" stroke-linecap="round" opacity=".8"/>'],
  kama: ['#e0a31e', '<circle cx="12" cy="12" r="9.2"/><path d="M10 7.2v9.6M10 12l4.6-4.6M10 12l4.6 4.6M7.8 10.6h8.4M7.8 13.4h8.4" fill="none" stroke="#fffaf0" stroke-width="1.6" stroke-linecap="round"/>'],
  pousse: ['#5aa02c', '<path d="M11.2 21.5V13h1.6v8.5z"/><path d="M12 13.3c-.5-4.2-3.6-6.8-8.3-6.8.3 4.6 3.5 7.2 8.3 6.8z"/><path d="M12 11.2c.4-4.2 3.5-7 8.3-7-.2 4.8-3.4 7.4-8.3 7z"/>'],
  vitesse: ['#8a5634', '<path d="M7 2.8h6.2v8.4l5.6 2.3c1.7.7 2.7 2.3 2.7 4.1v2.6H4.2v-3.1l2.8-1.4z"/><path d="M1.5 9.5h3.5M1 13h3" stroke="currentColor" stroke-width="1.8" stroke-linecap="round"/>'],
  epi: ['#d9a21e', '<path d="M11.3 22V9h1.4v13z"/><ellipse cx="9.5" cy="8.5" rx="1.9" ry="3.1" transform="rotate(-28 9.5 8.5)"/><ellipse cx="14.5" cy="8.5" rx="1.9" ry="3.1" transform="rotate(28 14.5 8.5)"/><ellipse cx="9.3" cy="13.4" rx="1.9" ry="3.1" transform="rotate(-28 9.3 13.4)"/><ellipse cx="14.7" cy="13.4" rx="1.9" ry="3.1" transform="rotate(28 14.7 13.4)"/><ellipse cx="12" cy="4.4" rx="1.7" ry="2.8"/>'],
  cadenas: ['#7a6f5c', '<rect x="4.8" y="10.4" width="14.4" height="10.6" rx="2.6"/><path d="M8 10.4V8a4 4 0 0 1 8 0v2.4" fill="none" stroke="currentColor" stroke-width="2.4"/>'],
  /* (le bestiaire, 15/10/2026 : ce que font les monstres) */
  saut: ['#7b4fc9', '<path d="M3.5 19.5C5.2 11 11.5 6.4 18.6 8.3" fill="none" stroke="currentColor" stroke-width="2.6" stroke-linecap="round" stroke-dasharray="3.2 2.6"/><path d="M21.6 9.2l-6.3 2.6.9-6.4z"/><circle cx="4.6" cy="19" r="2.6"/>'],
  charge: ['#c0392b', '<path d="M12.6 4.4 21.8 12l-9.2 7.6v-4.4H7.2V8.8h5.4z"/><path d="M1.8 9h3.2M1.2 12h3.2M1.8 15h3.2" fill="none" stroke="currentColor" stroke-width="2.2" stroke-linecap="round"/>'],
  pique: ['#5a3fa0', '<path d="M4.2 3.6l12.6 12.6" fill="none" stroke="currentColor" stroke-width="2.8" stroke-linecap="round"/><path d="M21.4 21.4h-9.3l9.3-9.3z"/><path d="M2.6 10.6c3.4-.6 6.2-3 7.4-7.6 1.2 2.6.9 5.2-.6 7.2 1.4.4 2.6 1.4 3.2 2.8-3.5.7-7 .1-10-2.4z"/>'],
  casse: ['#7a6f5c', '<rect x="2.8" y="3.6" width="11.4" height="6.6" rx="1.6" transform="rotate(-38 8.5 6.9)"/><path d="M10.6 10.2 20.6 20.2" fill="none" stroke="currentColor" stroke-width="3.2" stroke-linecap="round"/>'],
  soin: ['#3f8a22', '<path d="M12 20.5s-7.5-4.6-7.5-10.4A4.3 4.3 0 0 1 12 7.4a4.3 4.3 0 0 1 7.5 2.7c0 5.8-7.5 10.4-7.5 10.4z"/><path d="M12 9.6v6.2M8.9 12.7h6.2" fill="none" stroke="#fffaf0" stroke-width="2.2" stroke-linecap="round"/>'],
  protege: ['#2f9ac0', '<path d="M12 2.3 20.2 5.4v6.1c0 5.1-3.5 8.8-8.2 10.2-4.7-1.4-8.2-5.1-8.2-10.2V5.4z"/><path d="M12 7.2l1.5 3.1 3.4.4-2.5 2.3.7 3.4-3.1-1.7-3.1 1.7.7-3.4-2.5-2.3 3.4-.4z" fill="#fffaf0"/>'],
  galvanise: ['#d99a12', '<path d="M13.5 2 4.5 13.5h6.2L9.5 22l9-11.6h-6.3z"/><path d="M19.5 3.5l1 2.1 2.1 1-2.1 1-1 2.1-1-2.1-2.1-1 2.1-1z"/>'],
  revit: ['#8c8478', '<path d="M12 2.6a8.2 8.2 0 0 0-8.2 8.2c0 2.9 1.4 4.5 3 5.5v3.9h10.4v-3.9c1.6-1 3-2.6 3-5.5A8.2 8.2 0 0 0 12 2.6z"/><circle cx="8.9" cy="11.2" r="2.1" fill="#fffaf0"/><circle cx="15.1" cy="11.2" r="2.1" fill="#fffaf0"/><path d="M10.4 17.2v2.4M13.6 17.2v2.4" stroke="#fffaf0" stroke-width="1.3"/>'],
  assomme: ['#d9a21e', '<path d="M12 2.2l1.9 4.6 4.9.4-3.8 3.1 1.2 4.8L12 12.4l-4.2 2.7 1.2-4.8-3.8-3.1 4.9-.4z"/><path d="M3.4 17.6c3.4 3.4 13.8 3.4 17.2 0" fill="none" stroke="currentColor" stroke-width="2.2" stroke-linecap="round"/><circle cx="4.6" cy="14.8" r="1.4"/><circle cx="19.4" cy="14.8" r="1.4"/>'],
  lenteur: ['#3a7fc1', '<path d="M2.4 19.4h15.2c2.4 0 4-1.6 4-3.6l-1.6.2" fill="none" stroke="currentColor" stroke-width="2.2" stroke-linecap="round"/><circle cx="12.2" cy="12.2" r="6.4"/><path d="M12.2 9.6a2.6 2.6 0 1 1-2.6 2.6" fill="none" stroke="#fffaf0" stroke-width="1.5" stroke-linecap="round"/><path d="M19.4 15.4l1.2-4.6M21.6 16l1.6-4" stroke="currentColor" stroke-width="1.5" stroke-linecap="round"/>'],
  poison: ['#5f9e2a', '<path d="M12 2.6c3.7 4.7 6.6 8.4 6.6 11.8a6.6 6.6 0 0 1-13.2 0c0-3.4 2.9-7.1 6.6-11.8z"/><circle cx="9.8" cy="13.6" r="1.4" fill="#fffaf0"/><circle cx="14.2" cy="13.6" r="1.4" fill="#fffaf0"/><path d="M10 17.2h4" stroke="#fffaf0" stroke-width="1.3" stroke-linecap="round"/>'],
  vol: ['#6f8fb8', '<path d="M2 14.6c4.4-.8 7.4-4 9.2-9.4 1.2 4 .4 7.2-1.6 9.4 4.4.2 8.6-1.8 12.4-6-1 6.4-6.2 10.4-12.4 10.4H5.2z"/>'],
  couronne: ['#e0a31e', '<path d="M2.8 7.8l4.8 4.2L12 4.6l4.4 7.4 4.8-4.2-2.2 11.2H5z"/><rect x="5" y="19.6" width="14" height="2" rx="1"/>'],
  rage: ['#d9443a', '<path d="M12.4 2c.6 4.2 6.4 6.4 6.4 12.4a6.8 6.8 0 0 1-13.6 0c0-3.2 1.8-4.8 2.2-7.6 1.8 1.2 2.6 2.8 2.8 4.6.8-3.2 2.8-5.6 2.2-9.4z"/>'],
  renfort: ['#5aa02c', '<circle cx="8" cy="7.2" r="3.2"/><circle cx="16.4" cy="7.2" r="3.2"/><path d="M2.2 20.4c0-4.6 2.6-7.2 5.8-7.2s5.8 2.6 5.8 7.2z"/><path d="M10.6 20.4c0-4.6 2.6-7.2 5.8-7.2s5.8 2.6 5.8 7.2z"/>'],
  grignote: ['#d9a21e', '<path d="M11.3 22V9h1.4v13z"/><ellipse cx="9.5" cy="8.5" rx="1.9" ry="3.1" transform="rotate(-28 9.5 8.5)"/><ellipse cx="14.5" cy="8.5" rx="1.9" ry="3.1" transform="rotate(28 14.5 8.5)"/><ellipse cx="9.3" cy="13.4" rx="1.9" ry="3.1" transform="rotate(-28 9.3 13.4)"/><circle cx="17.4" cy="14.8" r="3.4" fill="#fffaf0"/>'],
  sort: ['#9b5cf0', '<path d="M12 2l2.5 7.5L22 12l-7.5 2.5L12 22l-2.5-7.5L2 12l7.5-2.5z"/><circle cx="19" cy="4.6" r="1.6"/><circle cx="5" cy="19.4" r="1.2"/>'],
  message: ['#6b5a44', '<path d="M4 3.6h16a2.2 2.2 0 0 1 2.2 2.2v9.2a2.2 2.2 0 0 1-2.2 2.2h-7.6l-5.2 4.2v-4.2H4a2.2 2.2 0 0 1-2.2-2.2V5.8A2.2 2.2 0 0 1 4 3.6z"/><path d="M6.6 8.6h10.8M6.6 12.2h7" stroke="#fffaf0" stroke-width="1.6" stroke-linecap="round"/>'],
  livre: ['#8a5634', '<path d="M3 4.6c3.4-.8 6.4-.2 9 1.8v14.4c-2.6-2-5.6-2.6-9-1.8z"/><path d="M21 4.6c-3.4-.8-6.4-.2-9 1.8v14.4c2.6-2 5.6-2.6 9-1.8z" opacity=".75"/>']
};
const picto = (k, couleur) => '<svg class="pc" viewBox="0 0 24 24" style="color:' + (couleur || PICTOS[k][0]) + '" aria-hidden="true">' + PICTOS[k][1] + '</svg>';
const CARACS = { vita: ['Vitalité', ' PV', picto('vita')], puissance: ['Puissance', ' % de Puissance', picto('puissance')], agilite: ['Agilité', ' d\'Agilité', picto('agilite')], sagesse: ['Sagesse', ' % de Sagesse', picto('sagesse')], prospection: ['Prospection', ' % de Prospection', picto('prospection')], /* (14/12/2026, « mets le nom de la carac partout, on est pas tres clair, faut tout uniformiser », Mathieu : avant « % de dégâts », « % d'expérience en combat », « % de butin ») */
  resCac: ['Résistance au corps à corps', ' % de dégâts en moins au corps à corps', picto('bouclier', '#3a9fb5')], resLoin: ['Résistance à distance', ' % de dégâts en moins à distance', picto('bouclier', '#d9762e')],
  entrave: ['Résistance à l\'entrave', ' % de résistance à l\'entrave (enraciné, collé, ralenti, assommé)', /* (10/11/2026, « + 25 % plus courtes, c'est pas tres clair : + 25 % de resistance a l'entrave, et les trucs entre parentheses, ca c'est tres bien », Mathieu) */ picto('bouclier', '#7a9a3a')], venin: ['Venin', ' % de tes dégâts en poison sur 3 s', picto('bouclier', '#6ab04c')], resPoison: ['Résistance aux poisons', ' % de poison en moins', picto('bouclier', '#4f9a6a')],
  /* (les bonus des panoplies du palier 11, 20/11/2026 ; leurs phrases : PHRASES_BONUS) */
  sangFroid: ['Sang-froid', ' % de dégâts en moins sous la moitié de ta vie', picto('bouclier', '#2e7d6b')], ecailles: ['Écailles', ' % des coups au corps à corps renvoyés', picto('bouclier', '#5a8a3a')],
  mue: ['Mue', ' % de vie rendus une fois sous 25 %', picto('soin', '#4caf50')], oeilCrapaud: ['Œil de crapaud', ' % de dégâts à plus de 4 cases', picto('degats', '#c0a020')],
  bond: ['Bond', ' % de vitesse 2 s quand on te frappe au contact', picto('vitesse', '#2f9a8a')], mucus: ['Mucus', ' % de lenteur sur le monstre touché', picto('lenteur', '#6ab04c')],
  sangMele: ['Sang-mêlé', ' % de dégâts', picto('rage', '#b8322a')],
  /* (les stats de combat du palier 11, 25/11/2026 : STATS_COMBAT_P11 plus bas ; ce qu'elles font : blesserPerso et l'attaque de base, 21-combat.js, la Ruee, 29l-panos-p11.js) */
  degFixe: ['Dégâts fixes', ' de dégâts sur chaque coup (attaques et sorts)', picto('degats', '#c0392b')],
  /* (LES DEGATS BONUS, 25/11/2026 au soir, « degats bonus = stats de degats supplementaires qui beneficient de la Puissance : +10 degats avec 300 de Puissance, ca fait
     plus sur tous tes sorts et attaques ; degats bonus n'est pas egal aux degats fixes, qui se rajoutent en plus des stats », Mathieu : ils s'ajoutent aux Degats de base
     du perso, avant la Puissance, statsPerso dans 21-combat.js) */
  degBonus: ['Dégâts bonus', ' de dégâts de base (ta Puissance les augmente)', picto('degats', '#e07c0a')], resFixe: ['Résistance fixe', ' de dégâts en moins sur chaque coup reçu', picto('bouclier', '#8a6a3a')],
  resPct: ['Résistance', ' % de dégâts en moins (au contact et à distance)', picto('bouclier', '#5a6f8a')], ruee: ['Ruée', ' % de vitesse 3 s après un monstre abattu', picto('vitesse', '#d9762e')],
  vitDep: ['Vitesse de déplacement', ' % de vitesse de déplacement', picto('vitesse', '#2f9a8a')],
  /* (les bonus des panoplies du palier 12, 23/12/2026) */
  parade: ['Parade', ' % de dégâts en moins sur un coup, toutes les 8 s', picto('bouclier', '#b87a3a')], riposte: ['Riposte', ' % de dégâts sur le coup qui suit une Parade', picto('degats', '#b87a3a')],
  meche: ['Venin', ' % des dégâts en nuage de venin, une attaque sur huit', picto('rage', '#3f9e33')] }; /* (les bottes du Croquevase, 25/11/2026 ; 24-deplacement.js, vitDepEquip dans 29l-panos-p11.js) */ /* (les panoplies du palier 10, 08/11/2026) */ /* (les resistances, bonus des panoplies Tortue et Kanniboul completes, 06/11/2026) */
const PANOS = [{ id: 'bouftou', nom: 'Bouftou', de: 'du Bouftou', niv: 1 }, { id: 'chafer', nom: 'Chafer', de: 'du Chafer', niv: 11 }, { id: 'bwork', nom: 'Bwork', de: 'du Bwork', niv: 21 }, { id: 'craqueleur', nom: 'Craqueleur', de: 'du Craqueleur', niv: 31 }, { id: 'dragoeuf', nom: 'Dragoeuf', de: 'du Dragoeuf', niv: 41 }, { id: 'wabbit', nom: 'Wabbit', de: 'du Wabbit', niv: 51 }, { id: 'boufcoul', nom: 'Boufcoul', de: 'du Boufcoul', niv: 61 }, { id: 'dragoncochon', nom: 'Dragon Cochon', de: 'du Dragon Cochon', niv: 71 },
  { id: 'kanniboul', nom: 'Kanniboul', de: 'du Kanniboul', niv: 81 }, /* (l'ile de Moon, 04/11/2026 : « j'aime bien la A, qu'on drop sur les Kannibouls, et la C sur les Tortues », Mathieu ; blender/equipements-kanniboul.py) */
  /* LES DEUX PANOPLIES DU PALIER 10 (08/11/2026, par Discord : « si jamais on fait 2 panoplies on pourrait faire quoi ? », puis la proposition validee : l'Ecorce, des
     arbres, pour tanker, l'Arakne, des araignees, pour les degats ; « les entraves durent 25 % moins longtemps, tanker et vie ok ; l'entrave en moins pareil sur la pano
     Arakne », et des bonus propres a chaque palier de pieces pour pouvoir combiner les panoplies, « fais deja pour celles-la »). Leur look : blender/equipements-foret.py,
     choix de Mathieu « pano Ecorce : coiffe B, cape 1 ; pano Arakne : A et A ». (cache, plus utilise : une panoplie sans look, ni butin ni liste du mode test) */
  { id: 'ecorce', nom: 'Écorce', de: 'de l\'Écorce', niv: 91 },
  /* LES DEUX PANOPLIES DU PALIER 11 (20/11/2026, « panoplie Amphibienne et Reptilienne ; des noms comme dans Dofus ; la reptilienne pour tank / cac, l'amphibienne dps dist,
     un peu comme d'hab mais un peu plus de subtilite dans les bonus de pano », Mathieu ; noms et bonus choisis au formulaire) : la Croquevase (reptilienne, sur la tribu
     de la mare, vagues 106 a 110) et la Crachopaud (amphibienne, sur les amphibiens, 101 a 105). dev : le palier 11 n'est que dans le mode test ; sans look pour
     l'instant (icones de leurs monstres, pas d'arme de classe tant que l'arme n'est pas dessinee) ; leurs bonus de combat : 29l-panos-p11.js */
  { id: 'croquevase', nom: 'Croquevase', de: 'du Croquevase', niv: 101, dev: !SORTIE_P11 },
  /* (LES DEUX PANOPLIES DU PALIER 12, 23/12/2026, a l'essai sur le compte de Mathieu, P12_LA, 02-donnees.js : le Couverclard, un tank qui pare et riposte, sur les rats en
     armure ; la Mechecourte (en fin de liste), des degats a distance qui explosent, sur les rats artificiers ; leurs effets : 29zzzzb-panos-p12.js) */
  ...(P12_LA ? [{ id: 'couverclard', nom: 'Scieur' /* (« on refait les items du coup aussi », Mathieu, 23/12/2026 : les pieces des deux nouveaux boss ; l'id reste celui des sacs) */, de: 'du Scieur', niv: 111, dev: !SORTIE_P12 }] : []), /* (ses armes de classe, 22/11/2026 : sur le Mâchefange) */
  /* LES PANOPLIES EN PLUS d'un palier (bis : le palier, et le rang de ses stats) : elles tombent sur leurs monstres (MONSTRES[t].pano), pas d'arme ; toujours EN FIN de liste,
     une panoplie de palier se met avant elles (son indice doit rester celui de son palier) */
  { id: 'tortue', nom: 'Tortue', de: 'de la Tortue', niv: 81, bis: 8 }, { id: 'arakne', nom: 'Arakne', de: 'de l\'Arakne', niv: 91, bis: 9, sansArme: true },
  { id: 'crachopaud', nom: 'Crachopaud', de: 'du Crachopaud', niv: 101, bis: 10, dev: !SORTIE_P11 }, ...(P12_LA ? [{ id: 'mechecourte', nom: 'Assassin', de: 'de l\'Assassin', niv: 111, bis: 11, dev: !SORTIE_P12 }] : [])]; /* (sansArme : aucun boss ne la donne, 08/11/2026 ; le Crachopaud a ses armes depuis le 22/11/2026, sur la Mère Crapustule) */
const rangPano = (k) => (PANOS[k] && PANOS[k].bis != null ? PANOS[k].bis : k); /* le rang des stats d'une panoplie (celui de son palier) */
/* LE PROFIL D'UNE PANOPLIE (06/11/2026, « la Tortue c'est plus pour les cac, plus de vie, de tankiness ; le Kanniboul pour les distance, moins de vie mais plus de
   degats », Mathieu) : un multiplicateur par caracteristique, sur ses pieces et ses bonus. Les pieces deja tombees sont converties une fois (convertirPanos, 04-etat.js) */
const PROFIL_PANO = { tortue: { vita: 1.6, puissance: 0.75, agilite: 0.75 }, kanniboul: { vita: 0.6, puissance: 1.3, agilite: 1.25 }, ecorce: { vita: 1.16, puissance: 1.2, agilite: 1.5 }, arakne: { vita: 1.15, puissance: 1.5 }, croquevase: { vita: 1.16, puissance: 1.2, agilite: 1.5 }, crachopaud: { vita: 1.15, puissance: 1.5 }, couverclard: { vita: 1.25, puissance: 1.2, agilite: 1.5 }, mechecourte: { vita: 1.15, puissance: 1.5 } }; /* (le palier 11, 20/11/2026 : les memes profils que le palier 10) */ /* (Puissance 1,6 puis 1,5 le 15/11/2026, avec la baisse du palier 10 : NERF_P10) */ /* (l'Ecorce et l'Arakne, 08/11/2026 : leur profil est deja dans
   leurs pieces (MOTIF_PANO : 4 Vitalite sur 12 pour l'Ecorce, 4 Puissance et 3 Agilite pour l'Arakne) ; ces multiplicateurs calent la panoplie complete a +15 a 20 %
   de la Tortue et du Kanniboul, le saut normal d'un palier : sans eux, l'Ecorce montait a 7 500 de Vitalite et l'Arakne tombait a 600) */
const multPano = (k, c) => ((PROFIL_PANO[(PANOS[k] || {}).id] || {})[c] || 1);
const SANG_MELE = { deg: 5, entrave: 15 }; /* (le Sang-mele du palier 11 : 3 pieces du Croquevase et 3 du Crachopaud, 20/11/2026) */
const BONUS_COMPLET = { tortue: { resCac: 5 }, kanniboul: { resLoin: 5 } }; /* (en plus du bonus des 6 pieces, 06/11/2026, « 5 % de reduction a distance pour le Kanniboul, 5 % de res au cac pour la Tortue », Mathieu) */
const PANOS_PALIER = PANOS.filter((P) => P.bis == null); /* (une par palier, dans l'ordre des paliers) */
const MOTIF = { coiffe: ['vita', 'sagesse'], cape: ['vita', 'agilite'], amulette: ['puissance', 'sagesse'], anneau: ['puissance', 'prospection'], ceinture: ['vita', 'puissance'], bottes: ['agilite', 'prospection'] };
const VALEURS = { vita: [20, 45, 80, 125, 180, 245, 320, 405, 500, 605, 720], puissance: [4, 7, 10, 14, 18, 23, 29, 36, 44, 53, 63], agilite: [3, 5, 7, 9, 12, 15, 19, 23, 28, 34, 41], sagesse: [5, 8, 11, 15, 20, 25, 31, 38, 46, 55, 65], prospection: [8, 12, 16, 20, 25, 31, 38, 46, 55, 65, 76] };
if (P12_LA) { VALEURS.vita.push(845); VALEURS.puissance.push(74); VALEURS.agilite.push(49); VALEURS.sagesse.push(76); VALEURS.prospection.push(88); } /* (le 12e rang, le palier 12, 23/12/2026 : la suite des ecarts) */ /* (le 11e rang, le palier 11, 20/11/2026 : la suite des ecarts) */ /* (le 10e rang, le palier 10, 08/11/2026 : la suite des ecarts) */ /* (le palier 8, 20/10/2026 : la suite des ecarts ; le 9e rang, 02/11/2026 : les armes de Moon seulement, pas encore de panoplie) */
const DECALAGE = { coiffe: 2, cape: 4, amulette: 6, anneau: 3, ceinture: 5, bottes: 1 }; /* le niveau requis de chaque piece, dans son palier */
/* LES STATS PROPRES A UNE PANOPLIE (08/11/2026, « les anneaux donnent tous a peu pres la meme chose ; il faudrait que ce soit diversifie : des fois l'anneau qui donne
   de la vie, des fois la coiffe qui donne de la puissance ; la ceinture, c'est tout le temps vita puissance, des fois ca pourrait etre prospection sagesse, ou full vita ;
   comme ca tu peux switcher les items, te dire : la je prefere etre full puissance, ou full vita ; faut varier », Mathieu) : a la place de MOTIF, deux caracteristiques par
   piece, propres a la panoplie ; la meme deux fois : le double (full vita). Pour l'instant les deux panoplies du palier 10 (les anciennes : les pieces deja tombees
   garderaient leurs anciens jets, a convertir d'abord) */
const MOTIF_PANO = {
  ecorce: { coiffe: ['vita', 'vita'], cape: ['vita', 'prospection'], amulette: ['puissance', 'puissance'], anneau: ['vita', 'puissance'], ceinture: ['prospection', 'sagesse'], bottes: ['vita', 'sagesse'] }, /* (les bottes : Vitalite a la place de l'Agilite, 25/11/2026, RES_BOTTES_ECORCE plus bas) */
  arakne: { coiffe: ['puissance', 'agilite'], cape: ['agilite', 'prospection'], amulette: ['vita', 'puissance'], anneau: ['puissance', 'agilite'], ceinture: ['vita', 'prospection'], bottes: ['agilite', 'sagesse'] },
  /* (le palier 11, 20/11/2026 : la Croquevase 4 Vitalite, 3 Puissance, 2 Prospection, 2 Sagesse, 1 Agilite ; la Crachopaud 3 Puissance, 4 Agilite, 2 Vitalite, 2 Prospection, 1 Sagesse) */
  croquevase: { coiffe: ['vita', 'puissance'], cape: ['vita', 'vita'], amulette: ['puissance', 'sagesse'], anneau: ['vita', 'prospection'], ceinture: ['puissance', 'agilite'], bottes: ['prospection', 'sagesse'] },
  crachopaud: { coiffe: ['agilite', 'prospection'], cape: ['puissance', 'agilite'], amulette: ['puissance', 'vita'], anneau: ['agilite', 'puissance'], ceinture: ['vita', 'sagesse'], bottes: ['agilite', 'prospection'] },
  /* (le palier 12, 23/12/2026 : le Couverclard 4 Vitalite, 3 Puissance, 2 Prospection, 2 Sagesse, 1 Agilite ; la Mechecourte 3 Puissance, 4 Agilite, 2 Vitalite, 2 Prospection, 1 Sagesse) */
  couverclard: { coiffe: ['vita', 'prospection'], cape: ['puissance', 'vita'], amulette: ['vita', 'sagesse'], anneau: ['puissance', 'agilite'], ceinture: ['vita', 'sagesse'], bottes: ['puissance', 'prospection'] },
  mechecourte: { coiffe: ['puissance', 'agilite'], cape: ['agilite', 'prospection'], amulette: ['agilite', 'vita'], anneau: ['puissance', 'prospection'], ceinture: ['puissance', 'vita'], bottes: ['agilite', 'sagesse'] } }; /* (comme l'Arakne : 3 Puissance, 4 Agilite ; son anneau rehausse comme le sien, BORNES_JET) */ /* (l'anneau de l'Arakne : Puissance et Agilite, et non plus deux fois la Puissance, 15/11/2026, « l'anneau du Kanniboul c'est de 42 a 71 %, la tu as triple, faut doser un peu », Mathieu) */
/* (chaque panoplie garde 12 caracteristiques sur ses 6 pieces, comme MOTIF ; l'Ecorce : 4 Vitalite, 3 Puissance, 2 Prospection, 2 Sagesse, 1 Agilite ; l'Arakne : 4 Puissance,
   3 Agilite, 2 Vitalite, 2 Prospection, 1 Sagesse) */
/* LA BAISSE DU PALIER 10 (15/11/2026, « il faudrait reduire un peu la puissance des items du 90 a 100, surtout l'anneau Arakne », Mathieu) : -10 % de Vitalite, de Puissance et
   d'Agilite sur les pieces de l'Ecorce et de l'Arakne, l'arme de l'Ecorce et les armes legendaires du Chene Mou et de l'Ancestral (pas les bonus de panoplie) ; les pieces deja
   tombees gardent leur jet, recalcule sur ces valeurs (convertirP10, 04-etat.js, ANCIENNES_P10) */
/* LE MELANGE DES PANOPLIES DU NIVEAU 1 A 90 (27/11/2026, « les items du 90 a 100, on les avait mixes pour eviter d'avoir tout le temps les memes ; ce serait bien que
   tous les items du niveau 0 a 90 suivent cette logique, mais que les stats soient pas plus augmentees : pas plus, pas moins de vita, d'agilite, de degats sur
   l'ensemble de la panoplie ; tu swaps ce que donnent les items ; on commence par le Bouftou », Mathieu) : la panoplie garde les 12 caracteristiques de MOTIF
   (3 Vitalite, 3 Puissance, 2 Agilite, 2 Sagesse, 2 Prospection : les memes totaux), reparties autrement. PANOS_MELANGEES : celles qui etaient sur MOTIF ;
   leurs pieces deja tombees passent aux nouvelles stats au meme niveau de jet (convertirMelanges, 04-etat.js)
   EN VERSION DEV (27/11/2026, « personne ne jouait, remets comme avant, on met a la maj palier 11 », Mathieu) : pour les joueurs, MOTIF comme avant ;
   le melange s'applique a l'ouverture du palier 11 (SORTIE_P11, au chargement) ou en entrant dans le mode test (appliquerMelange, entrerModeTest, 27b-arene-dev.js) */
const MOTIF_MELANGE = {
  bouftou: { coiffe: ['sagesse', 'prospection'], cape: ['vita', 'vita'], amulette: ['puissance', 'agilite'], anneau: ['vita', 'sagesse'], ceinture: ['puissance', 'puissance'], bottes: ['agilite', 'prospection'] },
  /* (les 9 autres panoplies du niveau 1 a 90, 27/11/2026, « oui, toutes », puis « juste change pas la cape Tortue », Mathieu : la cape de la Tortue reste Vitalite et Agilite) */
  chafer: { coiffe: ['vita', 'puissance'], cape: ['agilite', 'agilite'], amulette: ['vita', 'prospection'], anneau: ['puissance', 'puissance'], ceinture: ['sagesse', 'sagesse'], bottes: ['vita', 'prospection'] },
  bwork: { coiffe: ['puissance', 'puissance'], cape: ['vita', 'prospection'], amulette: ['vita', 'vita'], anneau: ['agilite', 'sagesse'], ceinture: ['puissance', 'agilite'], bottes: ['sagesse', 'prospection'] },
  craqueleur: { coiffe: ['vita', 'vita'], cape: ['puissance', 'sagesse'], amulette: ['agilite', 'prospection'], anneau: ['vita', 'puissance'], ceinture: ['agilite', 'sagesse'], bottes: ['puissance', 'prospection'] },
  dragoeuf: { coiffe: ['puissance', 'agilite'], cape: ['vita', 'sagesse'], amulette: ['vita', 'prospection'], anneau: ['agilite', 'prospection'], ceinture: ['vita', 'puissance'], bottes: ['puissance', 'sagesse'] }, /* (pas de Prospection doublee : divisee par deux sur la piece, elle perdait un point) */
  wabbit: { coiffe: ['vita', 'prospection'], cape: ['puissance', 'puissance'], amulette: ['vita', 'sagesse'], anneau: ['agilite', 'prospection'], ceinture: ['vita', 'agilite'], bottes: ['puissance', 'sagesse'] },
  boufcoul: { coiffe: ['agilite', 'sagesse'], cape: ['vita', 'puissance'], amulette: ['vita', 'vita'], anneau: ['puissance', 'prospection'], ceinture: ['sagesse', 'prospection'], bottes: ['puissance', 'agilite'] },
  dragoncochon: { coiffe: ['puissance', 'prospection'], cape: ['vita', 'agilite'], amulette: ['puissance', 'puissance'], anneau: ['vita', 'vita'], ceinture: ['agilite', 'prospection'], bottes: ['sagesse', 'sagesse'] },
  kanniboul: { coiffe: ['puissance', 'agilite'], cape: ['puissance', 'prospection'], amulette: ['vita', 'sagesse'], anneau: ['puissance', 'agilite'], ceinture: ['vita', 'vita'], bottes: ['sagesse', 'prospection'] },
  tortue: { coiffe: ['vita', 'vita'], cape: ['vita', 'agilite'], amulette: ['puissance', 'prospection'], anneau: ['puissance', 'sagesse'], ceinture: ['puissance', 'agilite'], bottes: ['sagesse', 'prospection'] } };
const NERF_P10 = 0.9, nerfP10 = (niv, c) => (niv >= 91 && (c === 'vita' || c === 'puissance' || c === 'agilite') ? NERF_P10 : 1);
const statsPiece = (k, e) => { const st = {}; ((MOTIF_PANO[(PANOS[k] || {}).id] || MOTIF)[e]).forEach((c) => { st[c] = (st[c] || 0) + Math.round(VALEURS[c][rangPano(k)] * multPano(k, c) * nerfP10((PANOS[k] || {}).niv, c)); }); return st; };
const PANOS_MELANGEES = Object.keys(MOTIF_MELANGE);
const statsAvecMotif = (k, e, M) => { const st = {}; M[e].forEach((c) => { st[c] = (st[c] || 0) + Math.round(VALEURS[c][rangPano(k)] * multPano(k, c) * nerfP10((PANOS[k] || {}).niv, c)); }); if (st.prospection) st.prospection = Math.max(1, Math.round(st.prospection / 2)); return st; }; /* (les stats d'une piece sur un motif, Prospection divisee par deux comprise (PROS_AVANT, plus bas)) */
const statsMotif = (k, e) => statsAvecMotif(k, e, MOTIF), statsMelange = (k, e) => statsAvecMotif(k, e, MOTIF_MELANGE[PANOS[k].id]); /* (avant et apres le melange : convertirMelanges, 04-etat.js) */
/* le rare d'une piece : x1,5 ; une stat doublee (hors Prospection) vaut deux fois le rare d'une case (2 x 8 d'Agilite, et non 15), comme deux pieces d'avant :
   les memes totaux au point pres (jamais de Prospection doublee dans MOTIF_MELANGE) */
const rareDe = (st, M) => Object.fromEntries(Object.entries(st).map(([c, v]) => [c, M && M[0] === M[1] && M[0] === c && c !== 'prospection' ? 2 * Math.ceil(v / 2 * 1.5) : Math.ceil(v * 1.5)]));
const OBJETS = {};
PANOS.forEach((P, k) => EMPLACEMENTS.forEach(([e, nom]) => { const id = P.id + '-' + e; OBJETS[id] = { id, pano: k, emp: e, nom: nom + ' ' + P.de, niv: P.niv + DECALAGE[e], stats: statsPiece(k, e) }; })); /* (le profil de la panoplie, 06/11/2026) */
/* LES STATS DE COMBAT DU PALIER 11 (25/11/2026, « des items qui pourraient donner des degats d'attaque, de la resistance fixe ou en %, des bonus de vitesse ; faut pas
   mettre des trucs abuses », puis « fais-moi une propale sur la pano 100 a 110, item equilibre, pas trop abuse », et au formulaire : la Croquevase « plus fort », la
   Crachopaud « tel quel », la Ruee a 6 pieces du Crachopaud a la place du Bond, Mathieu) : sur quatre pieces, une stat de confort (Prospection ou Sagesse) laisse sa
   place a une stat de combat, a petite dose (coups recus du palier : 120 a 350 ; coups du perso a panoplie complete : 600 a 870). Les pieces deja tombees se recalent
   au chargement (jetsDansFourchette, 04-etat.js : la nouvelle stat prend la qualite moyenne de la piece) */
const STATS_COMBAT_P11 = { 'croquevase-anneau': ['prospection', { resFixe: 10 }], /* (l'anneau du Croquevase : 8 a 12 de resistance fixe, BORNES_JET, 26/11/2026, « anneau au plus haut a +12 », Mathieu ; 11 a 19 avant) */ 'crachopaud-coiffe': ['prospection', { degFixe: 60 }], 'couverclard-amulette': ['sagesse', { resFixe: 14 }], 'mechecourte-anneau': ['prospection', { degFixe: 80 }] /* (le palier 12) */ }; /* (la coiffe du Crachopaud : 42 a 78 de degats fixes, BORNES_JET, 25/11/2026 au soir, « tu peux mettre de 42 a 78 degats fixes », Mathieu) */ /* (les deux ceintures et les bottes du Croquevase : PIECES_P11, plus bas) */
Object.entries(STATS_COMBAT_P11).forEach(([id, [sans, avec]]) => { const o = OBJETS[id]; if (!o) return; delete o.stats[sans]; Object.assign(o.stats, avec); });
/* LES BOTTES DE L'ECORCE (25/11/2026, « mets les bottes Ecorce avec un bonus en vitalite a la place de l'agilite, et un bonus en resistance », Mathieu) : la Vitalite
   d'une case (632, comme la cape et l'anneau, MOTIF_PANO) et 2 % de Resistance (2 a 3 %, au contact et a distance : le dosage de la ceinture du Croquevase, palier 11) ;
   le rare x1,5 (948 et 3 %). Les bottes deja tombees se recalent au chargement (jetsDansFourchette : l'Agilite part, la Vitalite et la Resistance prennent la qualite de leur Sagesse) */
const RES_BOTTES_ECORCE = 2; if (OBJETS['ecorce-bottes']) OBJETS['ecorce-bottes'].stats.resPct = RES_BOTTES_ECORCE;
OBJETS['arakne-anneau'].stats.puissance = 104; OBJETS['crachopaud-anneau'].stats.puissance = 124; /* (le Crachopaud : 94 a 152, 20/11/2026) */ /* (l'anneau de l'Arakne : 79 a 128 de Puissance, BORNES_JET ; sa valeur de reference, celle d'une piece sans jet, au milieu ; 156 en rare) */
/* les coiffes legendaires (11/10/2026, « une coiffe de chaque boss hyper rare avec des bonus de fou ») : une par boss, 2 % de chance quand il tombe
   (plus avec la Prospection), deux fois les stats de la coiffe de sa panoplie, de la Puissance en plus, et un pouvoir. Elles ne comptent dans aucune panoplie. */
const CHANCE_LEG = 0.02, chanceLeg = (L) => CHANCE_LEG * ((L && L.chance) || 1); /* (chance : un legendaire plus rare que les autres, les Lunettes du Docteur a 0,5 %, 29zh-objets-labo.js, 26/11/2026) */
const LEGENDAIRES = [
  { cle: 'royal', boss: 'royal', nom: 'Couronne du Bouftou Royal', pouvoir: 'Sort Charge (touche 3) : tu fonces tête baissée en ligne droite vers où tu vises (jusqu\'à 5 cases), 2 fois tes dégâts à chaque monstre sur ton passage, bousculé sur le côté et sonné 1 s (0,5 s pour un boss). Recharge 12 s. Et tes Bouftous donnent 25 % de laine en plus.' },
  { cle: 'chafer', boss: 'cuirasse', nom: 'Heaume du Chafer Cuirassé', pouvoir: 'Sort Lance d\'os (touche 3) : tu jettes une lance d\'os en ligne droite (6 cases) qui transperce tous les monstres sur son passage, plus forte à chaque case parcourue (de 1,5 à 3 fois tes dégâts). Recharge 12 s. Et tu prends 10 % de dégâts en moins, et tu renvoies 10 % des coups reçus au corps à corps.' },
  { cle: 'bworker', boss: 'bworker', fichier: 'coiffe-bworker' /* (17/11/2026 : le casque decoupe dans le Bworker du jeu, blender/coiffe-bworker.py ; l'ancien reste dans coiffes-legendaires) */, nom: 'Casque du Bworker', pouvoir: 'Sort Hache lancée (touche 3) : tu lances une grande hache là où tu vises (jusqu\'à 5 cases de toi), elle retombe en tournoyant et fend le sol sur 1 case autour, 2,5 fois tes dégâts. Recharge 12 s. Et sous 30 % de vie, tu entres en rage : tu frappes 30 % plus vite.' },
  { cle: 'craq', boss: 'craqLegendaire', nom: 'Couronne du Craqueleur Légendaire', pouvoir: 'Sort Séisme (touche 3) : la terre s\'ouvre là où tu vises (jusqu\'à 5 cases de toi), sur 1,5 case autour, 2 fois tes dégâts. Recharge 12 s.' },
  { cle: 'wa', boss: 'waWabbit', arme: true, rang: 5, /* (14/10/2026 : « les items legendaires du niveau 60 a 100, des corps a corps », Mathieu ; variantes choisies : epee B, arc A, fouet A) */
    noms: { epee: 'Épée du Wa Wabbit', arc: 'Arc du Wa Wabbit', fouet: 'Fouet du Wa Wabbit' }, icone: 'wawabbit', noeuds: { epee: 'Arme_epee_wawabbitB', arc: 'Arme_arc_wawabbit', fouet: 'Arme_fouet_wawabbit' },
    cales: { epee: { y0: 0.06, L: 1.51 }, arc: { mil: 0.85, L: 1.6 }, fouet: { y0: 0.05, L: 0.57, laniere: 'laniere', retirer: /^(laniere|cawotte|sillon|fane)$/ } }, /* (le modele : pommeau, pointe, corde, laniere) */
    pouvoir: 'Sort Pluie de cawottes (touche 4) : quatre cawottes tombent là où tu vises (jusqu\'à 5 cases de toi, sur environ 1 case autour), 2 fois tes dégâts chacune. Recharge 13 s. Et tes repas de Cawotte et de Fraise valent pour 2 vagues.',
    pouvoirs: { epee: 'Sort Pluie de cawottes (touche 4) : sans viser, six cawottes tombent en cercle autour de toi (sur 2 cases), 2 fois tes dégâts chacune. Recharge 13 s. Et tes repas de Cawotte et de Fraise valent pour 2 vagues.', /* (un sort par classe, 16/11/2026, 22-sorts.js) */
      arc: 'Sort Cawottes chercheuses (touche 4) : sans viser, tu tires en l\'air et deux cawottes retombent chacune sur un monstre différent, jusqu\'à 8 cases de toi (s\'il y en a moins, elles se les partagent), 2 fois tes dégâts chacune. Recharge 13 s. Et tes repas de Cawotte et de Fraise valent pour 2 vagues.',
      fouet: 'Sort Cawotte géante (touche 4) : une Cawotte géante sort de terre là où tu vises (jusqu\'à 5 cases de toi). Pendant 8 s, les 4 monstres les plus proches d\'elle (à moins de 3 cases) la frappent au lieu de toi, tireurs compris ; un boss, 3 s au plus. Chacun se prend 1,35 fois les dégâts de son coup. Elle a 70 % de tes PV. Recharge 15 s. Et tes repas de Cawotte et de Fraise valent pour 2 vagues.' } },
  { cle: 'koulosse', boss: 'koulosse', arme: true, rang: 6, fichier: 'equipements-boufcoul', /* (le palier 7, 14/10/2026 ; variantes choisies par Mathieu : lame A, arc B, fouet B) */
    noms: { epee: 'Lame du Koulosse', arc: 'Arc du Koulosse', fouet: 'Fouet du Koulosse' }, icone: 'koulosse', noeuds: { epee: 'Arme_epee_koulosse', arc: 'Arme_arc_koulosseB', fouet: 'Arme_fouet_koulosseB' },
    cales: { epee: { y0: 0.02, L: 1.62 }, arc: { mil: 0.85, L: 1.6 }, fouet: { y0: 0.03, L: 0.65, laniere: 'fumee', retirer: /^fumee$/ } },
    pouvoir: 'Sort Fumée (touche 4) : un nuage vert là où tu vises (jusqu\'à 5 cases de toi, sur 1,5 case autour) ; chaque monstre qu\'il touche est empoisonné tant qu\'il reste dedans, puis encore 4 s une fois sorti : 3 % de ses PV chaque seconde (jusqu\'à 24 % s\'il reste dedans du début à la fin), au moins 200 et au plus 550 par seconde, boss comme monstres, armure comprise. Recharge 13 s.' },
  { cle: 'moon', boss: 'moon', arme: true, rang: 8, niv: 90 /* (30/11/2026 : « le Marteau de Moon est affiche niveau 80, faudrait marquer 90 pour les 3 classes », Mathieu) */, fichier: 'equipements-moon', /* (le palier 9, 02/11/2026 : « fais l'item legendaire du Moon, c'est son marteau », Mathieu ; une arme par classe, variantes choisies : Iop A, Cra B, Osa A ; blender/equipements-moon.py) */
    noms: { epee: 'Marteau de Moon', arc: 'Arc de Moon', fouet: 'Fouet de Moon' }, icone: 'moon', noeuds: { epee: 'Arme_epee_moon', arc: 'Arme_arc_moonB', fouet: 'Arme_fouet_moon' },
    cales: { epee: { y0: 0, L: 1.41 }, arc: { mil: 0.85, L: 1.6 }, fouet: { y0: 0, L: 0.6, laniere: 'queue', retirer: /^(queue|bande|touffe)$/ } }, /* (le modele : pommeau en y 0, haut de la caisse en 1,41 ; arc de 0,05 a 1,65 ; manche jusqu'a 0,6) */
    pouvoir: 'Sort Bond de Moon (touche 4) : tu bondis très haut là où tu vises (jusqu\'à 5 cases de toi) et tu abats le marteau de Moon en retombant : 3 fois tes dégâts sur 1,3 case autour, et les monstres touchés restent sonnés 1 s (0,5 s pour un boss). Recharge 13 s.' },
  { cle: 'corail', boss: 'tortueCorail', arme: true, rang: 8, niv: 90 /* (30/11/2026 : comme Moon, « oui, 90 aussi », Mathieu) */, force: 0.85, fichier: 'equipements-corail', /* (05/11/2026 : « on peut faire une arme, un peu moins forte que celle de Moon », Mathieu ; 85 % de ses stats ; un sort par classe ; blender/equipements-corail.py, variantes choisies : l'epee tourbillon sur son socle, l'arc et le fouet B) */
    noms: { epee: 'Lame du Tourbillon', arc: 'Arc de Corail', fouet: 'Fouet de la Marée' }, icone: 'corail', noeuds: { epee: 'Arme_epee_corail', arc: 'Arme_arc_corail', fouet: 'Arme_fouet_corail' },
    cales: { epee: { y0: 0.03, L: 1.84 }, arc: { mil: 0.85, L: 1.7 }, fouet: { y0: 0.02, L: 0.6, laniere: 'laniere', retirer: /^(laniere|laniere_coeur|ecume|gerbe|goutte|tourbillon)$/ } }, /* (le modele : pommeau en y 0,03, pointe en 1,87 ; arc de 0,08 a 1,62 ; manche jusqu'a 0,6) */
    pouvoirs: { epee: 'Sort Carapace de corail (touche 4) : pendant 3 s, tu prends 30 % de dégâts en moins et tes coups font 20 % de plus. Recharge 16 s.',
      arc: 'Sort Geyser (touche 4) : tu vises un cercle (jusqu\'à 6 cases de toi) ; 0,6 s plus tard un geyser y jaillit, 2,5 fois tes dégâts sur 1,5 case autour, et les monstres touchés sont projetés et sonnés 1 s (0,5 s pour un boss). Recharge 12 s.',
      fouet: 'Sort Galvanisation (touche 4) : ton Bouftou invoqué frappe 30 % plus fort et 15 % plus vite pendant 8 s, et il reste 30 % plus longtemps. Recharge 15 s.' } },
  { cle: 'dcochon', boss: 'dragonCochon', arme: true, rang: 7, fichier: 'equipements-dcochon', /* (13/11/2026 : « pourquoi le Dragon Cochon c'est une coiffe legendaire et pas des armes comme les autres du
       palier 51 a 100 ? », puis « Remplacer par des armes », Mathieu ; variantes choisies : le Couperet (B) pour le Iop, retravaille (« il est pas tres bien fait »), les Defenses (A) pour le Cra,
       la Queue (A) pour l'Osa ; « Bain de boue pour les 3 », le sort du Heaume ; blender/equipements-dcochon.py) */
    noms: { epee: 'Couperet du Dragon Cochon', arc: 'Arc du Dragon Cochon', fouet: 'Fouet du Dragon Cochon' }, icone: 'dcochon', noeuds: { epee: 'Arme_epee_dcochonB', arc: 'Arme_arc_dcochon', fouet: 'Arme_fouet_dcochon' },
    cales: { epee: { y0: 0.01, L: 1.5 }, arc: { mil: 0.85, L: 1.6 }, fouet: { y0: 0.02, L: 0.6, laniere: 'laniere', retirer: /^(laniere|rayure|pointe_dos|bout)$/ } }, /* (le Couperet refait le 13/11/2026 : sans la tete de cochon, finitions reprises, un fin filet d'or pour virole, « 0 : rose », Mathieu) */ /* (le modele : l'anneau du pommeau centre en y 0, haut de la lame en 1,51 ; arc de 0,05 a 1,65 ; sabot en 0,02, manche jusqu'a 0,62) */
    pouvoir: 'Sort Bain de boue (touche 4) : une flaque de boue là où tu vises (jusqu\'à 5 cases de toi, sur 1,5 case autour), 2 fois tes dégâts, et les monstres dedans restent collés 2 s (1 s pour un boss). Recharge 12 s.' },
  { cle: 'cochon', boss: null, rang: 7, fichier: 'equipements-cochon', nom: 'Heaume du Dragon Cochon', /* (le palier 8, 20/10/2026 ; son modele est dans equipements-cochon) */ /* (13/11/2026 : il ne tombe plus, le Dragon Cochon donne ses armes ; ceux qui l'ont le gardent, son sort marche toujours) */
    pouvoir: 'Sort Bain de boue (touche 3) : une flaque de boue là où tu vises (jusqu\'à 5 cases de toi, sur 1,5 case autour), 2 fois tes dégâts, et les monstres dedans restent collés 2 s (1 s pour un boss). Recharge 12 s.' },
  { cle: 'chene', boss: 'cheneMou', arme: true, rang: 9, niv: 100 /* (30/11/2026 : « l'Arc de Sève est niveau 90, mais c'est le boss du niveau 100 », Mathieu ; 90 avant) */, fichier: 'equipements-chene', /* (le palier 10, 09/11/2026 : « commence a travailler les armes legendaires du Chene Mou » ; deuxieme planche,
       « Epee B, Arc B, fouet A », Mathieu : l'ambre pour l'epee et l'arc, l'automne pour le fouet ; blender/equipements-chene.py ; niv : le niveau maximum, 90) */
    noms: { epee: 'Lame d\'Ambre', arc: 'Arc de Sève', fouet: 'Fouet de l\'Automne' }, icone: 'chene', noeuds: { epee: 'Arme_epee_chene', arc: 'Arme_arc_chene', fouet: 'Arme_fouet_chene' },
    cales: { epee: { y0: -0.03, L: 1.89 }, arc: { mil: 0.85, L: 1.6 }, fouet: { y0: 0, L: 0.6, laniere: 'laniere', retirer: /^(laniere|feuille|feuille_nervure)$/ } }, /* (le modele : bas du pommeau en y -0,04, pointe en 1,86 ; arc de 0,05 a 1,65 ; manche jusqu'a 0,6) */
    pouvoirs: { epee: 'Sort Étreinte du Chêne (touche 4) : des racines jaillissent tout autour de toi (1,5 case), 2,5 fois tes dégâts ; elles ramènent les monstres collés à toi et les enracinent 1,5 s (0,75 s pour un boss, qui ne bouge pas). Recharge 13 s.',
      arc: 'Sort Tempête de feuilles (touche 4) : ta flèche lève une tornade de feuilles sur le monstre que tu vises (sinon ta cible, ou le plus proche), et elle le suit pendant 4 s, sur 1 case autour : toutes les 0,5 s, 0,8 fois tes dégâts aux monstres dedans, qui avancent 30 % moins vite. S\'il tombe, elle passe au plus proche. Recharge 14 s.',
      fouet: 'Sort Bouture (touche 4) : un Tronknyde allié pousse là où tu vises (jusqu\'à 5 cases de toi) ; il se bat 10 s à tes côtés et attire sur lui les coups des monstres autour. Recharge 16 s.' } },
  { cle: 'ancestral', boss: 'ancestralMaudit', arme: true, rang: 9, niv: 100 /* (30/11/2026 : comme le Chêne Mou, la vague 100) */, force: 0.85, fichier: 'equipements-ancestral', /* (l'Ancestral maudit, demi-boss de la vague 100, 09/11/2026 : « comme pour la Tortue
       Corail, celle qu'on drop sur le demi-boss de la vague 100, l'Ancestral mais version maudit », puis « Epee A, Arc A, Fouet B », Mathieu ; 85 % du Chene Mou ; blender/equipements-ancestral.py) */
    noms: { epee: 'Lame Maudite de l\'Ancestral', arc: 'Arc des Têtes Maudites', fouet: 'Fouet de l\'Orbe Maudit' }, icone: 'ancestral', noeuds: { epee: 'Arme_epee_ancestral', arc: 'Arme_arc_ancestral', fouet: 'Arme_fouet_ancestral' },
    cales: { epee: { y0: -0.01, L: 1.83 }, arc: { mil: 0.85, L: 1.56 }, fouet: { y0: 0, L: 0.66, laniere: 'laniere', retirer: /^(laniere|laniere_veine|epine|epine_bout)$/ } }, /* (le modele : bas du pommeau en y -0,01, pointe en 1,82 ; arc de 0,07 a 1,63 ; manche et orbe jusqu'a 0,66) */
    pouvoirs: { epee: 'Sort Enfouissement (touche 4) : tu t\'enfonces sous terre, intouchable 0,8 s, et tu ressurgis là où tu vises (jusqu\'à 5 cases de toi) : 2,5 fois tes dégâts sur 1,5 case autour, et les monstres sont projetés. Recharge 13 s.',
      arc: 'Sort Flèche maudite (touche 4) : elle marque un monstre 9 s : il prend 25 % de dégâts en plus, de tous tes dégâts (coups, sorts, brûlure, poison, invocations) et de ceux de tes alliés ; s\'il meurt marqué, la malédiction saute sur les 2 monstres les plus proches. Recharge 12 s.',
      fouet: 'Sort Têtes de l\'Ancestral (touche 4) : deux têtes de serpent surgissent du sol près de toi et mordent les monstres à portée pendant 6 s. Recharge 15 s.' } },
  { cle: 'croc', boss: 'crocabulia', rang: 4 /* (le palier du Dragoeuf : sans ce rang, elle prenait celui des Wabbits, niveau 60, corrige le 12/10/2026) */, nom: 'Heaume de Crocabulia', pouvoir: 'Sort Souffle de feu (touche 3) : un cône de feu vers où tu vises, 2,4 fois tes dégâts, et les monstres touchés brûlent. Recharge 12 s.',
    /* UN SORT PAR CLASSE (15/11/2026, « faut refaire la coiffe Croca, faire un sort par classe ; elle est trop forte actuellement, faut revoir un peu », puis au formulaire : Iop « souffle de feu court »,
       Cra « garde comme c'est la, juste reduis la largeur et augmente la portee », Osa « Dragonnet », et « des styles de DPS propres a chaque classe ») : avant, pour tous, 5 cases, 3 fois les degats et 3 s de brulure (environ 4,8 fois en tout) */
    pouvoirs: { epee: 'Sort Cercle de feu (touche 3) : dès que tu appuies, un cercle de feu jaillit tout autour de toi (3 cases), 2,4 fois tes dégâts, puis les monstres touchés brûlent 2 s (0,2 fois tes dégâts toutes les demi-secondes). Recharge 12 s.',
      arc: 'Sort Souffle de feu (touche 3) : un jet de feu étroit qui porte loin (7 cases), 2,4 fois tes dégâts, puis les monstres touchés brûlent 2 s (0,2 fois tes dégâts toutes les demi-secondes). Recharge 12 s.',
      fouet: 'Sort Dragonnet (touche 3) : un petit dragon de feu apparaît là où tu vises (jusqu\'à 5 cases de toi) et vole 8 s en crachant des boules de feu sur le monstre le plus proche (4 cases), qui touchent aussi ceux autour. Il tape comme ton Bouftou, mais avec 20 % de ta Puissance et de ton Agilité (35 % pour le Bouftou). Recharge 16 s.' } }
];
LEGENDAIRES.forEach((L, i) => { if (L.arme) return; const k = L.rang != null ? L.rang : i, id = 'leg-' + L.cle; OBJETS[id] = { id, pano: k, leg: L.cle, emp: 'coiffe', nom: L.nom, niv: PANOS[k].niv + 9, pouvoir: L.pouvoir, stats: { vita: 2 * VALEURS.vita[k], sagesse: 2 * VALEURS.sagesse[k], puissance: VALEURS.puissance[k] } }; });
/* (une coiffe avec un sort par classe, le Heaume de Crocabulia, 15/11/2026 : son texte suit la classe du perso) */
LEGENDAIRES.forEach((L) => { if (L.arme || !L.pouvoirs) return; Object.defineProperty(OBJETS['leg-' + L.cle], 'pouvoir', { get: () => (typeof S_ !== 'undefined' && S_ && S_.perso && L.pouvoirs[ARMES[classeDe()][0]]) || L.pouvoir, enumerable: true }); });
/* les armes : l'epee du Iop, l'arc du Cra, le fouet de l'Osamodas, aux couleurs de chaque panoplie (icones arme-<type>-<panoplie>, equipements.glb).
   Elles ne tombent que sur les boss, pour ta classe, et ne comptent dans aucune panoplie */
const ARMES = { iop: ['epee', 'Épée'], cra: ['arc', 'Arc'], osa: ['fouet', 'Fouet'] };
const EMPLACEMENTS_PERSO = EMPLACEMENTS.concat([['arme', 'Arme']]);
/* LES ARMES LEGENDAIRES (Phase 2, niveaux 60 a 100 : « une coiffe et un cac legendaire par la suite », Mathieu) : le boss donne celle de ta classe, avec le pouvoir
   du boss ; plus forte qu'une arme de panoplie (Puissance x3,5 au lieu de x2,5, Agilite x1,5, et de la Vitalite). La premiere : le Wa Wabbit (14/10/2026) */
LEGENDAIRES.filter((L) => L.arme).forEach((L) => { const k = L.rang; Object.entries(ARMES).forEach(([cl, [t]]) => { const id = 'leg-' + L.cle + '-' + t;
  OBJETS[id] = { id, pano: k, leg: L.cle, emp: 'arme', classe: cl, arme: true, type: t, icone: 'arme-' + t + '-' + L.icone, visuel: L.noeuds[t], fichier: L.fichier || 'equipements-wabbit', cale: L.cales[t], nom: L.noms[t], niv: L.niv || Math.min(80, (PANOS[k] ? PANOS[k].niv : 81) + 9) /* (Moon, rang 8 sans panoplie : le niveau maximum, 80 ; L.niv : le Chene Mou, 90) */, pouvoir: (L.pouvoirs && L.pouvoirs[t]) || L.pouvoir, /* (pouvoirs : un sort par classe, la Corail) */
    stats: { puissance: Math.round(VALEURS.puissance[k] * 3.5 * (L.force || 1) * nerfP10(L.rang === 9 ? 91 : 0, 'puissance')), agilite: Math.round(VALEURS.agilite[k] * 1.5 * (L.force || 1) * nerfP10(L.rang === 9 ? 91 : 0, 'agilite')), vita: Math.round(VALEURS.vita[k] * (L.force || 1) * nerfP10(L.rang === 9 ? 91 : 0, 'vita')) } }; }); }); /* (force : la Corail, 85 % de Moon) */
/* LA BAGUE DU JOUEUR PRO (10/11/2026, l'easter egg du million : « si on gagne, on obtient un anneau legendaire, la bague du joueur pro, qui donne des stats
   de fou en prospection », Mathieu) : elle ne tombe sur aucun monstre, Dore III la perd a sa table de poker (js/29b-casino-patron.js). Hors panoplie, comme
   les autres legendaires ; ses stats sont tirees comme toutes les pieces (de 75 a 125 %) : de 113 a 188 de Prospection */
OBJETS['leg-joueur'] = { id: 'leg-joueur', pano: PANOS.findIndex((P) => P.id === 'arakne'), /* (l'Arakne : la derniere panoplie avant celles du palier 11, 20/11/2026) */ leg: 'joueur', emp: 'anneau', nom: 'Bague du joueur pro', niv: 50, icone: 'obj-leg-joueur', stats: { prospection: 150, puissance: 20 } };
const idLeg = (L, classe) => (L.arme ? 'leg-' + L.cle + '-' + ARMES[classe || classeDe()][0] : 'leg-' + L.cle); /* la piece legendaire d'un boss, pour ta classe */
PANOS.forEach((P, k) => Object.entries(ARMES).forEach(([cl, [t, nom]]) => { if (P.sansArme) return; /* (celles d'un palier tombent sur son boss ; L'ARME D'UNE PANOPLIE EN PLUS (07/11/2026, « faut faire la tortue aussi », Mathieu) :
  celle de la Tortue tombe sur la Tortue Corail, et suit le profil de sa panoplie (moins de Puissance et d'Agilite, de la Vitalite en echange) ; les armes des paliers ne changent pas) */
  const id = 'arme-' + t + '-' + P.id, r = rangPano(k), bis = P.bis != null;
  const haut = bis && P.niv >= 91, ref = P.bis; /* (L'ARME DU CRACHOPAUD, 22/11/2026 : a partir du palier 10, une arme « bis » se calcule par rapport a celle du palier (rapport des
     profils des deux panoplies) et prend la baisse du palier 10 ; avec l'ancien calcul, 236 de Puissance et 108 de Vitalite contre 142 au Croquevase. La Tortue, deja en jeu, ne change pas) */
  const stats = haut ? Object.fromEntries(Object.entries({ puissance: VALEURS.puissance[r] * 2.5 * multPano(k, 'puissance') / multPano(ref, 'puissance') * nerfP10(P.niv, 'puissance'), agilite: VALEURS.agilite[r] * multPano(k, 'agilite') / multPano(ref, 'agilite') * nerfP10(P.niv, 'agilite'), vita: VALEURS.vita[r] * Math.max(0, multPano(k, 'vita') - multPano(ref, 'vita')) }).filter(([, v]) => v > 0).map(([c, v]) => [c, Math.round(v)]))
    : bis ? Object.fromEntries(Object.entries({ puissance: VALEURS.puissance[r] * 2.5 * multPano(k, 'puissance'), agilite: VALEURS.agilite[r] * multPano(k, 'agilite'), vita: VALEURS.vita[r] * Math.max(0, multPano(k, 'vita') - 1) }).filter(([, v]) => v > 0).map(([c, v]) => [c, Math.round(v)]))
    : { puissance: Math.round(VALEURS.puissance[k] * 2.5 * nerfP10(P.niv, 'puissance')), agilite: Math.round(VALEURS.agilite[k] * nerfP10(P.niv, 'agilite')) };
  OBJETS[id] = { id, pano: k, emp: 'arme', classe: cl, arme: true, icone: id, nom: nom + ' ' + P.de, niv: P.niv + 9, stats }; }));
/* L'ARME DU CROQUEVASE (25/11/2026, « l'arme du Croquevase, mets-lui de la vita, retire l'agilite et donne des degats bonus », Mathieu) : sa Puissance gardee,
   l'Agilite remplacee par la Vitalite d'une case de la panoplie (celle de l'anneau, 752) et des degats fixes (42 a 78, comme la coiffe du Crachopaud, BORNES_JET) ; avant les rares */
Object.keys(ARMES).forEach((cl) => { const o = OBJETS['arme-' + ARMES[cl][0] + '-croquevase']; if (!o) return; delete o.stats.agilite; o.stats.vita = OBJETS['croquevase-anneau'].stats.vita; o.stats.degBonus = 20; }); /* (des degats bonus et non des degats fixes, 25/11/2026 au soir : 15 a 25, 23 a 38 en rare ; au niveau 105, environ +9 % sur chaque coup, avant la Puissance) */
/* (L'ARME DU CRACHOPAUD aussi, 25/11/2026 au soir, « mets aussi des degats bonus sur la Crachopaud ; attention a ce que ca ne donne pas trop de degats », Mathieu, puis au
   formulaire « a la place de l'Agilite » : 15 a 25 de degats bonus a la place de ses 25 d'Agilite, sa Puissance gardee ; degats presque inchanges, Cra +45 % et Iop +29 % de degats
   par seconde sur l'Arakne du palier 10, contre +43 % et +25 % avant ; traces/chargement/plans-compare-dps.js) */
Object.keys(ARMES).forEach((cl) => { const o = OBJETS['arme-' + ARMES[cl][0] + '-crachopaud']; if (o) { delete o.stats.agilite; o.stats.degBonus = 20; } });
/* (LES ARMES DU PALIER 12, 23/12/2026 : comme au palier 11, des degats bonus a la place de l'Agilite, et de la Vitalite sur celle du Couverclard) */
Object.keys(ARMES).forEach((cl) => { const a = OBJETS['arme-' + ARMES[cl][0] + '-couverclard'], b = OBJETS['arme-' + ARMES[cl][0] + '-mechecourte'];
  if (a) { delete a.stats.agilite; a.stats.vita = OBJETS['couverclard-cape'].stats.vita; a.stats.degBonus = 23; } if (b) { delete b.stats.agilite; b.stats.degBonus = 23; } });
/* LA PUISSANCE DU PALIER 11 (25/11/2026 au soir, « fais en sorte que les nouvelles panos, en Puissance, ne soient pas beaucoup plus fortes que celles du palier d'avant ;
   on compense deja pas mal avec les autres bonus », Mathieu) : la Puissance d'une panoplie complete, arme comprise, a environ +8 % de sa voisine du palier 10 (avant :
   Croquevase 344 contre 290 a l'Ecorce, +19 % ; Crachopaud 471 contre 367 a l'Arakne avec l'arme de l'Ecorce, +28 %). Apres : Croquevase 312 (coiffe et amulette 60,
   arme 126, les bottes gardent les 51 a 80 de Mathieu, PIECES_P11), Crachopaud 395 (cape et amulette 71, anneau 104 de 79 a 128 comme l'Arakne, arme 149). Avant les rares */
const PUIS_P11 = { croquevase: 0.94, crachopaud: 0.92, couverclard: 0.87, mechecourte: 0.93 /* (le palier 12 : +8 % de Puissance sur le palier 11, arme comprise) */ }; /* (30/11/2026, le frein desserre a moitie : « l'amu Crachopaud est quasi similaire a l'Arakne » (Madazezette), « ok » (Mathieu) : amulette et cape du Crachopaud 71 -> 78, son anneau 104 -> 114, coiffe et amulette du Croquevase 60 -> 64 ; 0,888 et 0,84 avant) */
const PUIS_P11_AVANT = { croquevase: 0.888, crachopaud: 0.84 }; /* (pour monter les pieces deja tombees dans la meme proportion, crachopaudP11_3011, 04-etat.js) */
Object.entries(PUIS_P11).forEach(([pa, f]) => EMPLACEMENTS.map(([e]) => pa + '-' + e).concat(Object.values(ARMES).map(([t]) => 'arme-' + t + '-' + pa)).forEach((id) => { const o = OBJETS[id]; if (o && o.stats.puissance) o.stats.puissance = Math.round(o.stats.puissance * f); }));
/* les pieces rares : une piece sur 100 qui tombe (plus avec la Prospection), stats +50 %, liseré doré ; elles comptent dans leur panoplie */
const CHANCE_RARE = 0.01;
/* LA PROSPECTION DES PIECES DIVISEE PAR DEUX (23/11/2026, « est-ce qu'on nerferait pas la prospection que donnent les items plutot ? », puis au formulaire « divisee par
   2 », « la Bague du joueur pro a 120 », « on nerfe tous les items, pas que ceux du palier 10, revoir aussi ceux du palier 11 », Mathieu ; un equipement full
   Prospection montait a 393 % chez Dino, 20 % de chance de legendaire en revanche difficile) : toutes les pieces, du palier 1 au palier 11, armes et legendaires
   compris, avant la creation des rares (qui suivent, x1,5). PROS_AVANT garde l'ancienne valeur, pour convertir les pieces deja tombees en gardant leur jet
   (convertirProspection, plus bas). Les bonus de panoplie (+15) et la Fraise (+30) ne changent pas */
const PROS_AVANT = {};
Object.values(OBJETS).forEach((o) => { if (!o.stats || !o.stats.prospection) return; PROS_AVANT[o.id] = o.stats.prospection; o.stats.prospection = o.id === 'leg-joueur' ? 120 : Math.max(1, Math.round(o.stats.prospection / 2)); });
Object.values(OBJETS).filter((o) => !o.leg).forEach((o) => { const id = o.id + '-rare'; OBJETS[id] = Object.assign({}, o, { id, base: o.id, rare: true, nom: o.nom + ' ★', stats: Object.fromEntries(Object.entries(o.stats).map(([c, v]) => [c, Math.ceil(v * 1.5)])) }); });
/* le melange applique : les 6 pieces de chaque panoplie melangee et leurs rares (au chargement si le palier 11 est sorti, sinon en entrant dans le mode test ;
   quitter le mode test recharge la page, tout revient comme avant) */
let melangeActif = false;
function appliquerMelange() { if (melangeActif) return; melangeActif = true;
  PANOS_MELANGEES.forEach((id) => { const k = PANOS.findIndex((P) => P.id === id); EMPLACEMENTS.forEach(([e]) => { const O = OBJETS[id + '-' + e], Rr = OBJETS[id + '-' + e + '-rare']; if (!O) return;
    O.stats = statsMelange(k, e); if (Rr) Rr.stats = rareDe(O.stats, MOTIF_MELANGE[id][e]); }); }); }
if (SORTIE_P11) appliquerMelange();
/* LA COIFFE ET LA CAPE DE LA TORTUE (30/11/2026, retour de Madazezette : « la coiffe Tortue donne 2 000 PV de base alors que l'Ecorce donne 1 500 » ; Mathieu : « la pano Tortue
   est censee etre moins bien que l'Ecorce », « ok nerf les deux ») : leur Vitalite -25 % (coiffe 1 600 -> 1 200, cape 800 -> 600 ; l'Ecorce : 1 264 et 632), rares compris ;
   les pieces deja tombees baissent pareil en gardant leur jet (nerfTortue3011, 04-etat.js) */
const NERF_TORTUE = { ids: ['tortue-coiffe', 'tortue-cape'], vita: 0.75 };
NERF_TORTUE.ids.forEach((id) => [id, id + '-rare'].forEach((k) => { const o = OBJETS[k]; if (o && o.stats && o.stats.vita) o.stats.vita = Math.round(o.stats.vita * NERF_TORTUE.vita); }));
/* LES CEINTURES ET LES BOTTES DU CROQUEVASE (palier 11, 25/11/2026 ; les bottes : « laisse la prospection, retire la resistance et mets +51 a 80 de puissance + 2 % de vitesse
   de deplacement », Mathieu) ; LES CEINTURES DU PALIER 11 (25/11/2026, Mathieu : « la ceinture Crachopaud, mets-lui 240 a 420 vita, +4 a 8 dommages, 18 a 34 prospection », puis « et les stats actuelles
   de la ceinture Crachopaud, mets-les sur la ceinture du Croquevase ») : apres la creation des rares, la piece et son rare (x1,5) ; la valeur de reference au milieu de la
   fourchette, les fourchettes exactes du Crachopaud dans BORNES_JET ; celle du Croquevase garde la fourchette ordinaire (559 a 931 de Vitalite, 2 a 3 % de Resistance) */
const PIECES_P11 = { 'crachopaud-ceinture': { vita: 330, degFixe: 23, prospection: 26 } /* (degats fixes 18 a 28, 30/11/2026, Mathieu ; 4 a 8 avant) */, 'croquevase-ceinture': { vita: 745, resPct: 2 }, 'croquevase-bottes': { prospection: 38, puissance: 66, vitDep: 2 } };
Object.entries(PIECES_P11).forEach(([id, st]) => { if (!OBJETS[id]) return; OBJETS[id].stats = Object.assign({}, st); if (OBJETS[id + '-rare']) OBJETS[id + '-rare'].stats = Object.fromEntries(Object.entries(st).map(([c, v]) => [c, Math.ceil(v * 1.5)])); });
/* LES PLAFONDS DE LA PROSPECTION (23/11/2026, « mettre une restriction sur le drop des legendes et des items rares, un plafond max », puis au formulaire « x2,5 » et « x3 »,
   Mathieu) : la Prospection (Fraise comprise) multiplie la chance d'un legendaire (et d'une sphere runique) au plus par 2,5, celle d'une piece rare au plus par 3 ;
   le x2 de la revanche difficile s'ajoute ensuite. Les ressources et les pieces normales n'ont pas de plafond */
const PLAFOND_PROS = { leg: 2.5, rare: 3 }, prosLeg = (pros) => Math.min(PLAFOND_PROS.leg, pros || 1), prosRare = (pros) => Math.min(PLAFOND_PROS.rare, pros || 1);
const tirerRare = (id, pros) => (OBJETS[id + '-rare'] && Math.random() < CHANCE_RARE * prosRare(pros) ? id + '-rare' : id);
const iconeObjet = (k) => { const o = obj(k); return o ? o.icone || 'obj-' + (o.base || baseObjet(k)) : 'obj-' + baseObjet(k); };
const icoObjet = (k) => { const h = ico(iconeObjet(k)), o = obj(k); /* (17/11/2026, « quand on veut forger une arme, elles n'ont pas l'encadré violet », Mathieu : ico ne violettait que les coiffes obj-leg-, les armes légendaires aussi) */
  if (o && o.leg) return /class="pic img leg/.test(h) ? h : h.replace('class="pic img', 'class="pic img leg'); return h.replace('class="pic img', 'class="pic img ' + (o && o.rare ? 'rare' : 'eq')); }; /* (eq : une piece ordinaire, le meme fond pour toutes, css/bois-plus.css) */
const nomClasse = (id) => (CLASSES.find((c) => c.id === id) || {}).nom || id;
const duClasse = (c) => { const n = String(nomClasse(c)); return (/^[aeiouyéèê]/i.test(n) ? 'de l\'' : 'du ') + n; }; /* (« de l'Iop », « du Cra », 25/12/2026) */
const legPorte = (cle) => !!(S_ && S_.equip && [S_.equip.coiffe, S_.equip.arme].some((k) => { const o = k && obj(k); return !!o && o.leg === cle; })); /* (la coiffe ou l'arme legendaire) */
const mxLegPorte = (cle) => { if (typeof multEffets !== 'function' || !S_ || !S_.equip) return 1; const k = [S_.equip.coiffe, S_.equip.arme].find((k) => { const o = k && obj(k); return !!o && o.leg === cle; }); return k ? multEffets(k) : 1; }; /* (les cristaux de la piece : +10 % par barre au-dela de 100 %, 29zn-cristaux-barres.js ; 1 sans cristal) */
const statsObjet = (o) => statsTexte(o.stats) + (o.pouvoir ? '<span class="puce leg">✦ ' + o.pouvoir + '</span>' : '');
/* les bonus de panoplie, renforces et par paliers : 2, 4 puis 6 pieces (avant : 3 et 6), chaque palier s'ajoute au precedent */
const PALIERS_PANO = [[2, (k) => ({ vita: VALEURS.vita[k] })], [4, (k) => ({ puissance: VALEURS.puissance[k], agilite: VALEURS.agilite[k] })], [6, (k) => ({ puissance: VALEURS.puissance[k], prospection: 15, sagesse: 10 })]];
const bonusPalier = (f, k, brut, m) => Object.assign(Object.fromEntries(Object.entries(f(rangPano(k))).map(([c, v]) => [c, brut ? v : Math.round(v * multPano(k, c))])), !brut && m === EMPLACEMENTS.length ? BONUS_COMPLET[(PANOS[k] || {}).id] || {} : {}); /* (brut : sans le profil de la panoplie, pour le joueur de reference) */
/* LES BONUS PROPRES A UNE PANOPLIE (08/11/2026, « offrir aux gens la possibilite de combiner des panoplies, un bonus de 2 et un autre de 4, ou 3 de 2 », Mathieu) :
   a la place des bonus communs, ses propres paliers de pieces, chacun avec sa couleur ; l'Ecorce : la vie, les entraves plus courtes, puis la resistance au contact ;
   l'Arakne : l'agilite, les entraves plus courtes, puis le venin et la resistance aux poisons */
const PALIERS_PROPRES = {
  /* (4 et 6 pieces melanges le 15/11/2026, « le bonus 4 pieces pour l'Ecorce et l'Arakne c'est pas top, faudrait apporter d'autres stats, enfin melanger le 4 et le 6 », Mathieu :
     a 4 pieces, de vraies stats (la vie, la resistance au contact et le butin ; le venin et le butin) ; l'entrave passe a 6 ; le total des 6 pieces ne change pas) */
  ecorce: [[2, (k) => ({ vita: VALEURS.vita[k] })], [4, (k) => ({ vita: Math.round(VALEURS.vita[k] / 2), resCac: 4, prospection: 15 })], [6, () => ({ entrave: 25, resCac: 4, sagesse: 10 })]],
  arakne: [[2, (k) => ({ agilite: Math.round(VALEURS.agilite[k] * 1.2) })], [4, () => ({ venin: 10, prospection: 15 })], [6, () => ({ entrave: 25, resPoison: 30, sagesse: 10 })]],
  /* (le palier 11, 20/11/2026, au formulaire : la Croquevase, Sang-froid puis Ecailles et Mue ; la Crachopaud, Oeil de crapaud puis Bond et Mucus ; 3 + 3 : Sang-mele) */
  /* (les stats de combat, 25/11/2026, STATS_COMBAT_P11 : la Croquevase prend 20 de resistance fixe a 6 pieces ; la Crachopaud 30 de degats fixes a 4 pieces (la Prospection passe a 6)
     et la Ruee a la place du Bond a 6 pieces) */
  /* (26/11/2026, par Discord, Mathieu : « Mucus 15 % et uniquement sur les auto-attaques, pas les sorts ; Ruee +7 % ; resistance de la Croquevase a 20 ; Oeil +10 au lieu de 12 ;
     Ecailles 12 % » ; avant : Ecailles 15, Oeil 12, Ruee 15, Mucus 20) */
  croquevase: [[2, (k) => ({ vita: VALEURS.vita[k] })], [4, () => ((typeof AP_ICI !== 'undefined' && AP_ICI) ? { prospection: 15 } : { sangFroid: 12, prospection: 15 })], [6, () => Object.assign((typeof AP_ICI !== 'undefined' && AP_ICI) ? { sangFroid: 12 } : {}, { ecailles: 12, mue: 20, resFixe: 20, sagesse: 10 })]],
  crachopaud: [[2, (k) => ({ agilite: Math.round(VALEURS.agilite[k] * 1.2) })], [4, () => ((typeof AP_ICI !== 'undefined' && AP_ICI) ? { degFixe: 30 } : { oeilCrapaud: 10, degFixe: 30 })], [6, () => Object.assign((typeof AP_ICI !== 'undefined' && AP_ICI) ? { oeilCrapaud: 10 } : {}, { ruee: 7, mucus: 15, prospection: 15, sagesse: 10 })]],
  /* (le palier 12, 23/12/2026 : le Couverclard pare un coup toutes les 8 s puis riposte ; la Mechecourte fait exploser un coup de base sur huit) */
  couverclard: [[2, (k) => ({ vita: VALEURS.vita[k] })], [4, () => ({ parade: 60, prospection: 15 })], [6, () => ({ riposte: 40, resFixe: 25, sagesse: 10 })]],
  mechecourte: [[2, (k) => ({ agilite: Math.round(VALEURS.agilite[k] * 1.2) })], [4, () => ({ degFixe: 40 })], [6, () => ({ meche: 60, prospection: 15, sagesse: 10 })]] }; /* (17/12/2026, « sang froid et oeil du crapaud met le en bonus 6 items pano et non 4 », Mathieu : Sang-froid et Oeil de crapaud passent a 6 pieces ; compte de Mathieu jusqu'a la sortie du 18/12, AP_ICI) */ /* (la prospection et la sagesse des 6 pieces, comme toutes les panoplies) */
const paliersDe = (k) => PALIERS_PROPRES[(PANOS[k] || {}).id] || PALIERS_PANO;
const bonusPano = (k, n, brut) => { const b = {}; paliersDe(k).forEach(([m, f]) => { if (n >= m) Object.entries(bonusPalier(f, k, brut, m)).forEach(([c, v]) => { b[c] = (b[c] || 0) + v; }); }); return b; };
/* L'ARME COMPTE DANS SA PANOPLIE (07/11/2026, « il faut que l'arme compte dans les panoplies aussi, mais au max ca reste toujours 6/6 : l'avantage, c'est que tu peux mettre
   l'epee en panoplie et avoir une coiffe legendaire, ou mettre l'arme legendaire et avoir le 6/6 tout de meme ; pas de 7/7 », Mathieu) : 7 emplacements, 6 pieces au plus */
const comptePanos = () => { const c = {}; Object.values((S_ && S_.equip) || {}).forEach((id) => { const o = obj(id); if (o && !o.leg && o.pano != null) c[o.pano] = Math.min(EMPLACEMENTS.length, (c[o.pano] || 0) + 1); }); if (window.phasmeAmbre) window.phasmeAmbre(c); /* (l'Anneau du Phasme, 29zzzzzw) */ return c; };
/* (15/11/2026, « les bonus de la pano, on comprend pas », Mathieu : un bonus par ligne, en clair, le venin et la resistance aux poisons dits en phrases) */
const PHRASES_BONUS = { resCac: (v) => v + ' % de dégâts en moins au corps à corps', resLoin: (v) => v + ' % de dégâts en moins à distance',
  venin: (v) => 'chaque coup empoisonne le monstre : il perd encore ' + v + ' % des dégâts de ce coup, en 3 s (les poisons s\'additionnent)', resPoison: (v) => 'les poisons te font ' + v + ' % de dégâts en moins',
  sangFroid: (v) => 'Sang-froid : sous la moitié de ta vie, tu prends ' + v + ' % de dégâts en moins', ecailles: (v) => 'Écailles : ' + v + ' % des coups reçus au corps à corps sont renvoyés à l\'attaquant',
  mue: (v) => 'Mue : une fois par combat, sous 25 % de vie, tu récupères ' + v + ' % de ta vie', oeilCrapaud: (v) => 'Œil de crapaud : +' + v + ' % de dégâts sur les monstres à plus de 4 cases',
  bond: (v) => 'Bond : quand on te frappe au corps à corps, +' + v + ' % de vitesse pendant 2 s (toutes les 6 s au plus)', mucus: (v) => 'Mucus : tes attaques de base (pas les sorts) ralentissent le monstre de ' + v + ' % pendant 1,5 s',
  sangMele: (v) => 'Sang-mêlé (3 pièces du Croquevase et 3 du Crachopaud) : +' + v + ' % de dégâts',
  degFixe: (v) => '+' + v + ' de dégâts sur chaque coup de tes attaques et de tes sorts (ajoutés à la fin : la Puissance ne les augmente pas)',
  degBonus: (v) => '+' + v + ' de dégâts de base, que ta Puissance augmente (sur tes attaques et tes sorts)', resFixe: (v) => 'chaque coup reçu te fait ' + v + ' de dégâts en moins (jamais plus de la moitié du coup)',
  resPct: (v) => v + ' % de dégâts en moins, au contact et à distance', ruee: (v) => 'Ruée : quand tu abats un monstre, +' + v + ' % de vitesse pendant 3 s',
  parade: (v) => 'Parade : toutes les 8 s, le premier coup que tu reçois te fait ' + v + ' % de dégâts en moins', riposte: (v) => 'Riposte : après une Parade, ton coup suivant fait ' + v + ' % de dégâts en plus',
  meche: (v) => 'Venin : une attaque de base sur huit éclate en nuage de venin et fait ' + v + ' % de ses dégâts aux monstres à moins de 1,5 case' };
/* LES STATS EN DIXIEMES (26/11/2026, le vol de vie des objets du labo, « 0,6 au max », Mathieu) : la stat reste un entier (jets, fourchettes, runes inchanges),
   l'affichage la divise : DIXIEMES[c] = 10 pour une stat en dixiemes de % (29zh-objets-labo.js) */
const DIXIEMES = {}, vAff = (c, v) => (DIXIEMES[c] ? String(Math.round(v) / DIXIEMES[c]).replace('.', ',') : v);
/* LES EXPLICATIONS EN INFOBULLE (26/11/2026, « a cote de Degats fixes, un petit rond avec un point d'interrogation ; quand on passe la souris sur Degats fixes ou sur le
   point d'interrogation, le texte s'affiche ; c'est tres moche en dessous ; partout comme ca sur les explications des items », Mathieu) : aideQ(texte) donne le rond, aideNom(nom, texte)
   le nom et son rond ; l'infobulle est celle du jeu (data-info, 24-deplacement.js) ; au doigt, toucher le rond l'affiche 4 s (25-interface.js) */
const attrAide = (t) => String(t).replace(/&/g, '&amp;').replace(/"/g, '&quot;').replace(/</g, '&lt;');
const aideQ = (t) => '<i class="aide-q" data-info="' + attrAide(t) + '" tabindex="0" role="button" aria-label="Explication">?</i>';
const aideNom = (nom, t) => (t ? '<span class="aide-nom" data-info="' + attrAide(t) + '">' + nom + '</span>' + aideQ(t) : nom);
const AIDE_PANO = 'Les bonus s\'additionnent : avec 4 pièces, tu as ceux de 2 et ceux de 4 ; avec 6 pièces, ceux de 2, de 4 et de 6. Une 3e ou une 5e pièce n\'ajoute pas de bonus (seulement ses stats). L\'arme compte comme une pièce.';
/* (26/11/2026, « venin, vol de vie, ecailles 10 %... il faut le petit rond avec le point d'interrogation, bien explique, sinon on comprend rien », Mathieu) : dans les
   bonus de panoplie, les stats speciales s'ecrivent court (« Ecailles +12 % ») et leur phrase passe dans l'infobulle du rond « ? » */
const BONUS_EN_BULLE = new Set(['venin', 'resPoison', 'sangFroid', 'ecailles', 'mue', 'oeilCrapaud', 'bond', 'mucus', 'sangMele', 'degFixe', 'degBonus', 'resFixe', 'resPct', 'ruee', 'volVie', 'portee', 'vitDep', 'entrave', 'parade', 'riposte', 'meche']);
const uniteBonus = (c) => (CARACS[c][1].trim().startsWith('%') ? ' %' : '');
const texteBonus = (bo) => Object.entries(bo).map(([c, v]) => '<i class="bp">' + CARACS[c][2] + ' ' + (BONUS_EN_BULLE.has(c) ? CARACS[c][0] + ' +' + vAff(c, v) + uniteBonus(c) + aideQ(PHRASES_BONUS[c] ? PHRASES_BONUS[c](vAff(c, v)) : '+' + vAff(c, v) + CARACS[c][1])
  : PHRASES_BONUS[c] ? PHRASES_BONUS[c](v) : '+' + v + CARACS[c][1]) + '</i>').join('');
/* (10/11/2026, « en bas a droite, le total des bonus cumules d'une pano », Mathieu : sous les paliers, la somme de ceux qui sont actifs ; voir : un bouton vers la fiche de la panoplie, dans la fiche du perso) */
const blocPano = (k, n, voir) => { const tot = bonusPano(k, n); return '<div class="pano-bonus"><b>Panoplie ' + PANOS[k].de + ' : ' + n + '/6 pièces' + aideQ(AIDE_PANO) + '</b><div class="paliers">' + paliersDe(k).map(([m, f]) => '<span class="' + (n >= m ? 'actif' : '') + '"><b>' + (n >= m ? '✓ ' : '') + 'Avec ' + m + ' pièces</b>' + texteBonus(bonusPalier(f, k, false, m)) + '</span>').join('') + '</div>' +
  (Object.keys(tot).length ? '<div class="pano-total"><b>Tes bonus de panoplie en ce moment</b>' + texteBonus(tot) + '</div>' : '') + (voir ? '<button class="btn mini discret pano-voir" data-fp-pano="' + k + '">Voir la panoplie</button>' : '') + '</div>'; };
function caracs() {
  const t = { vita: 0, puissance: 0, agilite: 0, sagesse: 0, prospection: 0, resCac: 0, resLoin: 0, entrave: 0, venin: 0, resPoison: 0, sangFroid: 0, ecailles: 0, mue: 0, oeilCrapaud: 0, bond: 0, mucus: 0, sangMele: 0, degFixe: 0, resFixe: 0, resPct: 0, ruee: 0, vitDep: 0, degBonus: 0, portee: 0, volVie: 0, parade: 0, riposte: 0, meche: 0 }; /* (portee, volVie : les objets du labo, 29zh-objets-labo.js, 26/11/2026) */ /* (les bonus du palier 11, 20/11/2026) */
  Object.values((S_ && S_.equip) || {}).forEach((id) => { const o = obj(id); if (o) Object.entries(o.stats).forEach(([c, v]) => { t[c] = (t[c] || 0) + v; }); });
  Object.entries(comptePanos()).forEach(([k, n]) => Object.entries(bonusPano(+k, n)).forEach(([c, v]) => { t[c] = (t[c] || 0) + v; }));
  { const C = comptePanos(), n = (id) => C[PANOS.findIndex((P) => P.id === id)] || 0; if (n('croquevase') >= 3 && n('crachopaud') >= 3) { t.sangMele += SANG_MELE.deg; t.entrave += SANG_MELE.entrave; } } /* (le Sang-mele : 3 pieces de chaque panoplie du palier 11, 20/11/2026) */
  try { if (combat && combat.boostPros) t.prospection += combat.boostPros; if (combat && combat.rafale) t.agilite += combat.rafale; /* (la Rafale du Cra, 21-combat.js) */ const b = bonusA(); if (b) { /* (les cartes de l'Arene en % du total avec le palier 11, 26/11/2026 : Rage +10 % de degats, Mains rapides +10 % de coups, par carte ; 27-arene.js ; avant : +10 Puissance, +10 Agilite) */
    if (cartesArenePct()) { const kP = 1 + CARTE_PCT.puissance * (b.puissance || 0), kA = 1 + CARTE_PCT.agilite * (b.agilite || 0); t.puissance = (100 + t.puissance) * kP - 100; t.agilite = ((1 + AGI_VITESSE * t.agilite / 100) * kA - 1) * 100 / AGI_VITESSE; if (b.course && typeof CARTES_P11 !== 'undefined') t.vitDep = (t.vitDep || 0) + CARTES_P11.course * b.course; } /* (Pas de course, 28d-cartes-arene.js) */
    else { t.puissance += 10 * (b.puissance || 0); t.agilite += 10 * (b.agilite || 0); } t.prospection += 20 * (b.butin || 0); }
    if (combat && combat.agi) { if (typeof royaleAp === 'function' && royaleAp()) { t.agilite = Math.round(t.agilite * (1 + ROYALE_AP.agi)); t.puissance = Math.round(t.puissance * (1 + ROYALE_AP.puis)); } else t.agilite = Math.round(t.agilite * (1 + ROYALE_AGI)); } /* (la Royale bue, 24/11/2026, « faudrait le passer a +10 % d'agilite : ca prend ton agilite totale, meme celle qu'on gagne avec le Cra en combat », Mathieu : en dernier, sur tout ; avant, +20 a plat ; puis « +20 %, 10 % c'est trop peu », ROYALE_AGI) */ } catch (e) { /* (avant la declaration de combat) */ } /* la Fraise mangee avant la vague, la Royale bue */
  return t;
}
const reventeObjet = (id) => { const o = obj(id), v2 = typeof cc2Actif === 'function' && cc2Actif(); return kamasGagnes(15 * o.niv * (o.leg ? (v2 ? 30 : 1) : o.rare ? 3 : 1) * (v2 ? 2 : 1)); }; /* (16/12/2026, « revalorise le prix de revente des items aussi, multiplie tout par deux » puis « LEGENDAIRE x30 », Mathieu : x2 pour toutes, et une legendaire vaut 30 fois une normale (elle valait comme une normale), avec la 1.6.0, sur son compte d'abord) */ /* « la revente devrait moins rapporter » (Mathieu, 12/10/2026) : 40 par niveau, soit les deux tiers d'une vague du meme niveau ; maintenant environ un quart */
/* les jets : chaque piece qui tombe est un exemplaire a part (cle « id~n »), ses stats tirees entre 75 % et 125 % des valeurs de reference
   (une Coiffe du Bwork : de 60 a 100 PV). Les pieces d'avant gardent les valeurs de reference (un jet moyen). */
const JET_MIN = 0.75, JET_MAX = 1.25;
const baseObjet = (k) => String(k || '').split('~')[0];
/* (id, c : une piece dont la fourchette est fixee a la main pour une caracteristique, BORNES_JET ; sinon de 75 a 125 % de la valeur de reference) */
const BORNES_JET = { 'arakne-anneau': { puissance: [79, 128] }, 'arakne-anneau-rare': { puissance: [119, 192] }, 'crachopaud-anneau': { puissance: [87, 141] }, 'crachopaud-anneau-rare': { puissance: [131, 211] } /* (30/11/2026 : +10 %, le frein de Puissance desserre ; 79 a 128 avant) */ /* (25/11/2026 au soir, PUIS_P11 : comme l'Arakne ; avant 94 a 152) */,
  'crachopaud-ceinture': { vita: [240, 420], degFixe: [18, 28], prospection: [18, 34] }, 'crachopaud-ceinture-rare': { vita: [360, 630], degFixe: [27, 42], prospection: [27, 51] }, /* (degats fixes 18 a 28, 30/11/2026 ; 4 a 8 avant) */
  'crachopaud-coiffe': { degFixe: [42, 78] }, 'crachopaud-coiffe-rare': { degFixe: [63, 117] }, 'croquevase-anneau': { resFixe: [8, 12] }, 'croquevase-anneau-rare': { resFixe: [12, 18] },
  'croquevase-bottes': { puissance: [51, 80], vitDep: [2, 2] }, 'croquevase-bottes-rare': { puissance: [77, 120], vitDep: [3, 3] } }; /* (la ceinture du Crachopaud et les bottes du Croquevase, 25/11/2026, PIECES_P11) */ /* (le Crachopaud, palier 11 : celui de l'Arakne x1,19, 20/11/2026) */ /* (15/11/2026, « l'anneau Arakne, mets-le de 79 a 128 de Puissance, plus l'Agilite », Mathieu ; le rare : une fois et demie) */
/* (02/12/2026, « augmente aussi un peu ses stats de PV de base, fais passer de 188 minimum à 294 et maximum de 313 à 457 », Mathieu, pour la Couronne du Craqueleur
   Légendaire refaite, 29zzh-couronne-craq.js) : les Couronnes deja tombees gardent leur place dans la fourchette (couronneCraqPv0212, 04-etat.js). C'est une conversion
   des sauvegardes de tous les joueurs : elle ne peut pas rester dans le mode test, elle part d'un coup. SORTIE : PV_COURONNE_CRAQ.sorti = true */
const PV_COURONNE_CRAQ = { sorti: true, /* (sortie le 02/12/2026 au soir, avec la refonte de l'Osamodas) */ avant: [188, 313], apres: [294, 457], ref: 376 };
if (PV_COURONNE_CRAQ.sorti) { OBJETS['leg-craq'].stats.vita = PV_COURONNE_CRAQ.ref; BORNES_JET['leg-craq'] = { vita: PV_COURONNE_CRAQ.apres.slice() }; }
const fourchette = (v, id, c) => { const B = id && BORNES_JET[baseObjet(id)] && BORNES_JET[baseObjet(id)][c]; return B ? B.slice() : [Math.max(1, Math.round(v * JET_MIN)), Math.max(1, Math.round(v * JET_MAX))]; };
function objBrut(k) { const o = OBJETS[baseObjet(k)]; if (!o) return null; const j = S_ && S_.jets && S_.jets[k]; return j ? Object.assign({}, o, { id: k, stats: j }) : o; } /* (la piece a son jet, sans l'eveil : pour la forgemagie et la qualite du jet) */
function obj(k) { const o = objBrut(k), e = o && o.leg && S_ && S_.eveils && S_.eveils[k]; return e && typeof eveillerObjet === 'function' ? eveillerObjet(o, e, k) : o; } /* (l'eveil d'un legendaire, 27g-eveil-concasseur.js, 18/11/2026) */
function creerObjet(id, plancher) { /* (plancher : le jet part de cette part de la fourchette ; 0,5 pour les pieces des coffres de l'Arene, jamais sous la moyenne) */
  const o = OBJETS[id]; S_.jets = S_.jets || {}; S_.nInst = (S_.nInst || 0) + 1; const k = id + '~' + S_.nInst.toString(36);
  S_.jets[k] = Object.fromEntries(Object.entries(o.stats).map(([c, v]) => { const [a0, b] = fourchette(v, id, c), a = Math.round(a0 + (plancher || 0) * (b - a0)); return [c, a + Math.floor(Math.random() * (b - a + 1))]; })); return k;
}
function donnerObjet(id, plancher) { const k = creerObjet(id, plancher); S_.sac[k] = 1; marquerNeuf(k); return k; } /* une piece tombee, tiree, rangee dans le sac et signalee */
/* LES RUNES DE FORGEMAGIE (14/10/2026, Mathieu : « kamas et xp c'est bien, mais les gens veulent d'autres recompenses : des runes magiques qui
   permettent d'augmenter les stats d'un item ; si l'item a un jet a 70 %, il prend +20 %, pour que le mec puisse avoir des items jet max »).
   La rune de forgemagie ajoute 20 % de la fourchette a chaque caracteristique d'une piece (au moins 1), sans depasser le maximum ;
   la rune parfaite met la piece au jet maximum. Elles se gagnent dans l'Arene (blender/runes.py pour les icones). */
const RUNES = { forge: { nom: 'Rune de forgemagie', court: 'Runes de forgemagie', gain: 0.2, bref: '+20 % de jet' }, parfaite: { nom: 'Rune parfaite', court: 'Runes parfaites', gain: 1, bref: 'jet maximum' } };
const runes = () => (S_.runes = S_.runes || { forge: 0, parfaite: 0 });
const BATIS_CASE = ['forge', 'atelier', 'eveil', 'concasseur', 'tourFilet']; /* (les batiments d'une case qui se posent tout seuls pres de la grange ; l'eveil et le concasseur, 18/11/2026 ; la tour a filets, 20/11/2026) */
function caseLibreForge(type) { /* une case d'herbe libre, la plus proche de la grange, qui ne coupe aucun acces (type : 'forge' ou 'atelier') */
  const deja = inaccessibles(), G = blocBati('grange'), d = (c) => (G ? Math.hypot(posCase(c).x - G.x, posCase(c).z - G.z) : 0);
  const L = S_.cases.filter((c) => c.type === 'libre' && !(S_.sauvage && S_.sauvage.id === c.id)).sort((a, b) => d(a) - d(b));
  for (const c of L.slice(0, 80)) { c.type = type || 'forge'; const bloque = inaccessibles().some((x) => !deja.includes(x)); c.type = 'libre'; if (!bloque) return c; }
  return null;
}
/* L'ATELIER (09/11/2026, « les carreaux d'acier, il faut les fabriquer avec l'atelier ; commence a travailler le design de l'atelier et ce qu'on met dedans »,
   puis « oui, nouveau batiment pour l'atelier », « A j'aime bien », Mathieu) : on y fabrique avec les ressources de la grange. D'abord les carreaux d'acier
   (10 Plumes de Tofu ou 3 Plumes dorees, 6 Laines de Bouftou ou 3 Laines de Bouftou noir, 1 Soie d'Arakne, 1 Ecorce d'Abraknyde et 2 Ecailles de Dragoeuf : 30 carreaux, depuis le 17/11/2026) ; c'est aussi la qu'on les charge dans la baliste d'acier, ou qu'on repasse aux carreaux normaux
   (S_.acierCharge). Charges, la baliste les tire avant ses carreaux normaux (12-perso.js, tirer) */
const RECETTES_ATELIER = [{ id: 'acier', nom: 'Carreaux d\'acier', donne: 30, il: [['plume', 10, ['plume_doree', 3]], ['laine', 6, ['laine_noire', 3]], ['soie_arakne', 1], ['ecorce_abraknyde', 1], ['ecaille_drag', 2]], ico: 'carreaux-acier', /* (17/11/2026, « rajoute 2 écailles de Dragoeuf et 5 plumes de Tofu (10 en tout) ou 3 plumes de Tofu dorées, et au lieu de 20 carreaux, ça en fait 30 », Mathieu) */ /* (de la laine en plus, 12/11/2026 : « rajoute 5 laines bouf dans le craft », puis « mets 6 laines de bouftou ou 3 laines de bouftou noir, car certains n'ont plus que des boufs noirs », Mathieu) */ /* (5 Plumes de Tofu, « augmente a 5 le nombre de plumes de Tofu qu'il faut », Mathieu, 09/11/2026 ; 2 avant) */ /* (« 2 Plumes de Tofu, une Soie d'Arakne, une Ecorce, et ca fait 20 carreaux », Mathieu, 09/11/2026 ; 1 Plume et 1 Soie avant) */
  desc: 'Pour la baliste d\'acier (l\'arbalète de la grange au niveau 6) : un carreau d\'acier fait deux fois ses dégâts et traverse le premier monstre pour toucher celui derrière.' },
  /* (09/11/2026, « les torches : 10k, et il faut ca en ressources pour fabriquer : 4 ressources Abra, 2 couennes de cochon, 1 soie Arakne, 2 eclats du Craqueleur », Mathieu) */
  { id: 'torche', nom: 'Torche', donne: 1, kamas: 10000, deco: 'torche', il: [['ecorce_abraknyde', 8], ['couenne', 4], ['soie_arakne', 2], ['eclat_craq', 4], ['ecaille_drag', 1]], ico: 'deco-torche', /* (1 Ecaille de Dragoeuf en plus, « rajoute 1 ecaille de dragoeuf », Mathieu, 12/11/2026) */ /* (« mets le double de ressources », Mathieu, 09/11/2026 : 4, 2, 1 et 2 avant) */
    desc: 'Une décoration à poser sur ta ferme : la nuit, elle éclaire deux fois plus loin qu\'un lampadaire (2,2 cases autour). Elle va dans tes décorations.' },
  /* LA LANTERNE UV (11/11/2026, Mathieu : 14i-nuit.js) : la nuit, les champs autour d'elle poussent a plein. Recette : un premier jet, avec les ressources du palier 10 */
  { id: 'lanterne_uv', nom: 'Lanterne UV', donne: 1, kamas: 30000, deco: 'lanterne_uv', il: [['soie_arakne', 8], ['ecorce_abraknyde', 8], ['plume_doree', 10, ['plume', 50]], ['eclat_craq', 6]], ico: 'deco-lanterne_uv', /* (« 10 plumes dorees ou 50 plumes tofus », Mathieu, 11/11/2026 ; 2 Plumes dorees avant) */
    desc: 'Une décoration à poser près de tes champs : la nuit, les champs autour d\'elle poussent à pleine vitesse (12 cases : les 8 qui la touchent, et une de plus dans les quatre directions). Elle éclaire aussi, comme une lanterne sur pied.' },
  /* LE BOUCLIER DE CARAPACE (10/11/2026, « avec les carapaces de tortue et les branches d'eucalyptus, on peut faire un bouclier pour les vagues qui rajoute 20 % de
     tankiness a notre base ; un consommable, comme les carreaux, pour la base ; il faut 10 ecailles de tortue et 5 branches d'eucalyptus », Mathieu) : fabrique ici,
     pose avant une vague (la colonne Defense, avantBataille) ; pendant cette vague, les batiments prennent BOUCLIER_BASE de degats en moins (blesserBat) */
  { id: 'bouclier', nom: 'Bouclier de carapace', donne: 1, stock: 'boucliers', il: [['ecaille_tortue', 6], ['kaliptus', 5]], ico: 'bouclier-ecailles', /* (6 Écailles de Tortue au lieu de 10, « réduis à 6 écailles », Mathieu, 17/11/2026) */ /* (l'icone B, choisie par Mathieu le 10/11/2026) */
    desc: 'Un consommable pour ta base : pose-le avant une vague (fenêtre Vagues, colonne Défense), et une carapace de tortue se referme sur ta grange (ton château au niveau 6) : un bouclier de 20 % de sa vie, que les coups entament avant elle (la part bleue de sa barre). Un bouclier par vague.' },
  /* LE BOUCLIER ANTI-VSA FABRIQUE (15/11/2026, version dev, Mathieu au formulaire : « recette a l'atelier », « 10 brassards + d'autres ressources », l'achat a 50 000 kamas garde) :
     le meme bouclier que celui de la grange (2 h sans simu ni voleur de VSA, 19-raids.js), mis en reserve ; il se leve depuis la grange */
  { id: 'bouclier_vsa', nom: 'Bouclier anti-VSA', minuscule: 'bouclier anti-VSA', donne: 1, stock: 'boucliersVsa', dev: true, il: [['brassard_vsa', 10], ['soie_arakne', 4], ['ecorce_abraknyde', 4]], ico: 'bouclier-vsa',
    apres: '. Lève-le depuis ta grange quand tu veux : 2 h sans simu ni voleur de VSA.',
    desc: 'Le bouclier anti-VSA, sans payer 50 000 kamas : 2 h sans simu ni voleur de VSA. Il va dans ta réserve, et se lève depuis ta grange quand tu veux.' }];
const BOUCLIER_BASE = 0.2, nomQG = () => (niv('qg') >= 5 ? 'ton château' : 'ta grange'), bouclierPret = () => { const r = S_.bouclierPose ? BOUCLIER_BASE : 0; S_.bouclierPose = false; return r; }; /* (pose avant la vague : il part avec elle) */
/* (les tours sans plafond, 29zzzzzo : plus de carreaux d'acier) */
const sansAcier = () => typeof tsIci === 'function' && tsIci() && !!S_.tsp;
const acierPret = () => !sansAcier() && niv('arbalete') >= 6 && !!S_.acierCharge && (S_.acier || 0) > 0;
/* L'INTERRUPTEUR DES CARREAUX D'ACIER (09/11/2026, « c'est nous qui decidons quand on les equipe ; si ca les tire sur un boss niveau 30, t'as le seum ;
   un petit bouton activer, desactiver, dans la grange et dans la vague », Mathieu) : le meme reglage dans la fenetre des vagues (et son onglet des boss),
   la grange et l'atelier. Il reste tel quel d'une vague a l'autre, et se coupe tout seul quand il n'y a plus de carreaux. */
function blocAcier() {
  if (sansAcier()) return '';
  const nA = S_.acier || 0, on = !!S_.acierCharge && nA > 0;
  return '<div class="acier-bloc' + (on ? ' on' : '') + '"><img src="assets/icones/carreaux-acier.png?v=' + VERSION_MODELES + '" alt=""><span class="vg-txt"><b>Carreaux d\'acier</b> (' + fmt(nA) + ')<small>' +
    (!nA ? 'Plus aucun : fabrique-en à l\'atelier.' : on ? 'Activés : deux fois les dégâts, ils traversent' : 'Désactivés : la baliste tire ses carreaux normaux') + '</small></span>' +
    '<button class="inter' + (on ? ' on' : '') + '" role="switch" aria-checked="' + on + '" aria-label="Carreaux d\'acier" data-acier-bascule="' + (on ? '0' : '1') + '"' + (nA ? '' : ' disabled') + '></button></div>';
}
document.addEventListener('click', (e) => {
  const b = e.target.closest('[data-acier-bascule]'); if (!b || b.disabled) return;
  S_.acierCharge = b.dataset.acierBascule === '1' && (S_.acier || 0) > 0;
  toast(S_.acierCharge ? 'Carreaux d\'acier activés : ta baliste les tire, deux fois plus fort, et ils traversent.' : 'Carreaux d\'acier désactivés : ta baliste tire ses carreaux normaux.', 'or');
  sauver(); if (typeof rendreArbaleteBulle === 'function') rendreArbaleteBulle();
  if (modaleOuverte === 'vagues') ouvrirVagues(); else if (modaleOuverte === 'grange') ouvrirGrange(); else if (modaleOuverte === 'atelier') ouvrirAtelier();
});
/* un ingredient peut avoir un remplacant : [id, k, [id2, k2]] = k de l'un OU k2 de l'autre (la lanterne UV : 10 Plumes dorees ou 50 Plumes de Tofu, 11/11/2026).
   On paie avec le premier tant qu'on en a, puis avec le second. faisables : combien de fois la grange peut le fournir ; paieIngredient : ce qu'on retire pour n fois */
const faisables = (G, [id, k, ou]) => (MODE_TEST ? 99 : Math.floor((G[id] || 0) / k) + (ou ? Math.floor((G[ou[0]] || 0) / ou[1]) : 0)); /* (le mode test fabrique sans ressources, 11/11/2026) */
const paieIngredient = (G, [id, k, ou], n) => { if (MODE_TEST) return []; const a = Math.min(n, Math.floor((G[id] || 0) / k)); return ou ? [[id, k * a], [ou[0], ou[1] * (n - a)]] : [[id, k * n]]; };
/* FABRIQUER EN LOT (14/12/2026, « pour les crafts, si on fait x nombre d'un coup, pareil ca coute moins de ressources », Mathieu ; au formulaire : ×5 a -10 %, et un ×10
   a -20 %) : ressources et kamas reduits, arrondis au-dessus. paieFab : ce qu'on retire pour f fois, le remplacant servant quand le premier ne suffit plus ; peutFab : la grange suffit */
const FAB_LOTS = [[5, 0.1], [10, 0.2]], fabLots = () => (lotsMoinsChers() ? FAB_LOTS : [[5, 0]]) /* (avec la refonte des persos, lotsMoinsChers, 04-etat.js ; avant : le seul ×5, sans remise) */, remiseFab = (f) => ((fabLots().slice().reverse().find(([q]) => f >= q) || [0, 0])[1]), qteFab = (k, f) => Math.ceil(k * f * (1 - remiseFab(f)) - 1e-9);
const paieFab = (G, [id, k, ou], f) => { if (MODE_TEST) return []; const r = 1 - remiseFab(f), tout = qteFab(k, f); if (!ou || (G[id] || 0) >= tout) return [[id, tout]];
  const a = Math.floor((G[id] || 0) / (k * r) + 1e-9); return [[id, Math.ceil(a * k * r - 1e-9)], [ou[0], Math.ceil((f - a) * ou[1] * r - 1e-9)]]; };
const peutFab = (G, I, f) => MODE_TEST || paieFab(G, I, f).every(([r, q]) => (G[r] || 0) >= q);
const nomRessources = (id, k) => (k > 1 ? PAR_ID[id].nom.replace(/^(\S+)( (?!de |des |du |d['’]|à )\S+)?/, (m, a, b) => a + (/[sx]$/.test(a) ? '' : 's') + (b ? b + (/^ [A-Z]+$/.test(b) || /[sx]$/.test(b) ? '' : 's') : '')) : PAR_ID[id].nom); /* (Plumes dorees, Soies d'Arakne, Plumes de Tofu ; 30/11/2026 : « Tourbes dess marais » vu par Mathieu dans le coffre du jour, « des » et les mots en s ou x ne prennent plus de s) */
function ouvrirAtelier() {
  if (amelioCachee('atelier')) { toast('L\'atelier arrive bientôt.'); return; } /* (cache aux joueurs pour le moment, 09/11/2026) */
  if (!niv('atelier')) { ouvrirHdv('ameliorer'); return; }
  const G = S_.grange || {}, carte = (R) => { const ck = R.kamas || 0, peut = R.il.every((I) => faisables(G, I) >= 1) && S_.kamas >= ck, max = Math.min(...R.il.map((I) => faisables(G, I)), ck ? Math.floor(S_.kamas / ck) : Infinity), etat = (id, k, seul) => (MODE_TEST || (G[id] || 0) >= k ? '' : seul ? ' manque' : ' terne'), img = (n) => '<img src="assets/icones/' + n + '.png?v=' + VERSION_MODELES + '" alt="" onerror="this.style.visibility=\'hidden\'">',
      ing = (id, k, seul) => '<span class="atl-ing' + etat(id, k, seul) + '">' + img(id) + '<span><b>' + k + '</b> ' + nomRessources(id, k) + '</span><i>' + fmt(G[id] || 0) + ' en stock</i></span>'; /* (seul : sans remplacant, ou aucun des deux ne suffit : en rouge ; sinon celui qui manque est juste terni) */
    /* LA CARTE D'UNE RECETTE (07/12/2026, « y'a d'autres choses comme ça qui date à améliorer ? », puis sur la 1re planche : « bcp d'espace vide à droite des cases »,
       « l'explication de ce que fait l'objet est petite », « le ou doit pas etre collé aux ressources obligatoires », Mathieu) : un cadre par recette, son image,
       son nom et son explication en grand sur toute la largeur ; « Il te faut » : une case par ressource obligatoire (image, nombre, nom, ton stock en vert ou en
       rouge), sur deux colonnes qui remplissent la largeur ; « au choix » : chaque « l'un ou l'autre » sur sa propre ligne, dans un cadre en pointilles ; les boutons
       en bas a droite. Avant : des etiquettes de texte « 10 Plumes de Tofu (tu en as 3 085) » separees par des « + ». */
    const seuls = R.il.filter((I) => !I[2]), choix = R.il.filter((I) => I[2]), reserve = (R.deco && nbDecos(R.deco) ? ' <small>' + nbDecos(R.deco) + ' en réserve</small>' : '') + (R.stock && S_[R.stock] ? ' <small>' + fmt(S_[R.stock]) + ' en réserve</small>' : '');
    const cases = (ck ? ['<span class="atl-ing' + (S_.kamas >= ck ? '' : ' manque') + '"><img src="assets/icones/kama.png" alt=""><span><b>' + fmt(ck) + '</b> kamas</span><i>' + fmt(S_.kamas) + ' en stock</i></span>'] : []).concat(seuls.map((I) => ing(I[0], I[1], true)));
    return '<div class="atl"><div class="atl-tete"><span class="atl-ico">' + img(R.ico) + '</span><div><h3>' + R.nom + (R.donne > 1 ? ' ×' + R.donne : '') + reserve + '</h3><p>' + R.desc + '</p></div></div>' +
      (cases.length ? '<div class="atl-titre">Il te faut</div><div class="atl-ings">' + cases.join('') + '</div>' : '') +
      (choix.length ? '<div class="atl-titre">' + (cases.length ? 'Et, au choix' : 'Au choix') + ' : l\'un ou l\'autre</div>' + choix.map((I) => '<div class="atl-choix">' + ing(I[0], I[1], faisables(G, I) < 1) + '<em>ou</em>' + ing(I[2][0], I[2][1], faisables(G, I) < 1) + '</div>').join('') : '') +
      '<div class="atl-bas">' + (R.unique ? '' : fabLots().filter(([f]) => R.il.every((I) => peutFab(G, I, f)) && S_.kamas >= qteFab(ck, f)).map(([f, r]) => '<button class="btn discret" data-atelier-fab="' + R.id + '|' + f + '">×' + f + (r ? ' (-' + Math.round(r * 100) + ' %)' : '') + '</button>').join('')) /* (les lots, moins chers : fabLots) */ + '<button class="btn kamas" data-atelier-fab="' + R.id + '|1"' + (peut ? '' : ' disabled') + '>' + (R.bouton || 'Fabriquer') + '</button></div></div>'; }; /* (23/11/2026 : un « + » entre les ingredients, « il faut les deux ou c'est l'un ou l'autre ? », Mathieu ; R.unique : une piece qu'on ne fabrique qu'une fois, sans ×5 ; R.fini : faite, elle quitte l'atelier) */
  const n6 = niv('arbalete') >= 6, nA = S_.acier || 0;
  const baliste = n6 ? blocAcier()
    : '<p class="hdv-aide">Il te faut la baliste d\'acier pour tirer ces carreaux : l\'arbalète de la grange au niveau 6 (HDV, Améliorer, niveau 95).</p>';
  ouvrirModale('atelier', entete('L\'atelier') + '<p class="hdv-aide">' + (MODE_TEST ? 'Mode test : tu fabriques tout librement, sans ressources ni kamas.' : 'Tu y fabriques avec les ressources de ta grange (et parfois des kamas).') + '</p><div class="hdv-section">Fabriquer</div>' + RECETTES_ATELIER.filter((x) => (!x.dev || vsaDev()) && !x.fini).map(carte).join('') + (sansAcier() ? '' : '<div class="hdv-section">Ta baliste</div>' + baliste));
}
function fabriquer(id, fois) {
  const R = RECETTES_ATELIER.find((x) => x.id === id), G = S_.grange || {}; if (!R || (R.dev && !vsaDev()) || !niv('atelier') || amelioCachee('atelier')) return; fois = Math.max(1, fois | 0);
  if (!R.il.every((I) => peutFab(G, I, fois))) { toast('Il te manque des ressources dans ta grange.'); return; } const ck = qteFab(R.kamas || 0, fois); /* (en lot, moins cher : FAB_LOTS) */
  if (S_.kamas < ck) { toast('Il te manque ' + fmt(ck - S_.kamas) + ' kamas.'); return; }
  R.il.forEach((I) => paieFab(G, I, fois).forEach(([r, q]) => { if (q) G[r] -= q; })); S_.kamas -= ck; if (id === 'acier') S_.acier = (S_.acier || 0) + R.donne * fois; if (R.stock) S_[R.stock] = (S_[R.stock] || 0) + R.donne * fois;
  if (R.deco) { S_.decos = S_.decos || {}; S_.decos[R.deco] = nbDecos(R.deco) + R.donne * fois; assurerDecos(); }
  son('niveau'); toast(R.deco ? '+' + R.donne * fois + ' ' + R.nom.toLowerCase() + (fois > 1 ? 's' : '') + ' dans tes décorations : pose-' + (fois > 1 ? 'les' : 'la') + ' où tu veux (Aménager, Mes décorations).' : R.stock ? '+' + R.donne * fois + ' ' + (R.minuscule || R.nom.toLowerCase()) + ' : ' + fmt(S_[R.stock]) + ' en stock' + (R.apres || '. Pose-le avant une vague (fenêtre Vagues, colonne Défense).') : '+' + R.donne * fois + ' ' + R.nom.toLowerCase() + ' : ' + fmt(S_.acier || 0) + ' en stock.' + (niv('arbalete') >= 6 && !S_.acierCharge ? ' Charge-les dans ta baliste juste en dessous.' : ''), 'or'); sauver(); rendreGrange(); rendreHaut();
}
document.addEventListener('click', (e) => {
  const b = e.target.closest('[data-atelier-fab]'); if (!b) return;
  { const [id, k] = b.dataset.atelierFab.split('|'); fabriquer(id, +k); }
  ouvrirAtelier();
});
function ouvrirForge() {
  if (!niv('forge')) { ouvrirHdv('ameliorer'); return; }
  const nr = runes(), eq = Object.values(S_.equip).filter(Boolean), cles = [...new Set(eq.concat(Object.keys(S_.sac).filter((k) => S_.sac[k] > 0 && obj(k) && obj(k).emp)))].filter((k) => obj(k) && OBJETS[baseObjet(k)]);
  cles.sort((a, b) => (eq.includes(b) ? 1 : 0) - (eq.includes(a) ? 1 : 0) || obj(b).niv - obj(a).niv || qualiteJet(b) - qualiteJet(a));
  const img = (t) => '<img src="assets/icones/rune-' + t + '.png?v=' + VERSION_MODELES + '" alt="">';
  const ligne = (k) => { const o = obj(k), q = qualiteJet(k), maxi = q >= 0.999;
    return '<div class="art">' + icoObjet(k) + '<div><b>' + (o.leg ? '✦ ' : o.rare ? '★ ' : '') + o.nom + (eq.includes(k) ? ' <span class="puce bonne">portée</span>' : '') + (S_.sac[k] > 1 ? ' <span class="puce">×' + S_.sac[k] + '</span>' : '') + '</b>' +
      '<div class="forge-jet"><span>Jet ' + nomJet(q) + '</span><div class="barre"><i style="width:' + Math.round(q * 100) + '%"></i></div><small>' + Math.round(q * 100) + ' %</small></div></div><div class="act forge-act">' +
      (maxi ? ((typeof ligneCristal === 'function' && ligneCristal(k)) || '<span class="cadenas">✓ jet max</span>') : Object.keys(RUNES).map((t) => '<button class="btn mini ' + (nr[t] ? 'kamas' : 'discret') + '" data-forger="' + t + '|' + k + '"' + (nr[t] ? '' : ' disabled') + ' data-info="' + RUNES[t].nom + ' : ' + RUNES[t].bref + '">' + img(t) + RUNES[t].bref + '</button>').join('')) + '</div></div>'; };
  ouvrirModale('forge', entete('L\'atelier de forgemagie') + '<p class="hdv-aide">Une <b>rune de forgemagie</b> ajoute 20 % de jet à la caractéristique de ton choix, jusqu\'à son maximum. Une <b>rune parfaite</b> la met d\'un coup au jet maximum. Les runes se gagnent dans l\'Arène (la montgolfière).</p>' +
    '<div class="forge-stock">' + Object.keys(RUNES).map((t) => '<span class="puce">' + img(t) + '<b>' + (nr[t] || 0) + '</b> ' + ((nr[t] || 0) > 1 ? RUNES[t].court : RUNES[t].nom).toLowerCase() + '</span>').join('') + '</div>' +
    (typeof eveilDev === 'function' && eveilDev() ? '<div class="act-bas" style="margin:6px 0"><small>Version dev (mode test) : les futurs bâtiments du niveau 100</small><button class="btn discret" data-ouvrir-eveil>L\'éveil des légendaires</button><button class="btn discret" data-ouvrir-concasseur>Le concasseur</button></div>' : '') + /* (18/11/2026, 27g-eveil-concasseur.js) */
    (cles.length ? '<div class="hdv-section">Tes pièces</div>' + cles.map(ligne).join('') : '<p class="hdv-aide">Aucune pièce d\'équipement pour l\'instant : les monstres des vagues en lâchent.</p>'));
}
/* le choix de la caracteristique pour une rune de forgemagie : celles qui peuvent encore monter, avant -> apres */
const gainRune = (R, a, b) => Math.max(1, Math.ceil(R.gain * (b - a) - 1e-9));
/* (28/12/2026, « quand on clique sur forger, que ça nous renvoie pas automatiquement à la page précédente, parfois on doit utiliser 5/10 runes », Mathieu) : apres une rune on reste sur
   la page de l'objet, a la meme hauteur ; le « es-tu sur ? » n'est pose qu'a la premiere rune de l'objet, la page montre deja l'avant et l'apres ; il revient des qu'on quitte la page */
let FORGE_SUITE = null;
function resterForge(k) { const L = [$('modale'), $('carte')], Y = L.map((e) => e.scrollTop); ouvrirChoixForge(k); FORGE_SUITE = k; L.forEach((e, i) => { e.scrollTop = Y[i]; }); }
function ouvrirChoixForge(k) {
  const B = OBJETS[baseObjet(k)], o = objBrut(k), R = RUNES.forge; if (!B || !o) return;
  const L = Object.entries(B.stats).map(([c, v]) => { const [a, b] = fourchette(v, B.id, c), cur = o.stats[c] != null ? o.stats[c] : v, apres = Math.min(b, cur + gainRune(R, a, b)), q = (x) => Math.round(100 * (b > a ? (x - a) / (b - a) : 1));
    const C = CARACS[c] || [c, '', ''], qc = q(cur), qa = q(apres); /* (refaite le 08/11/2026, « on comprend rien, je voulais mettre une rune 20 %, je comprends que dalle », Mathieu : avant, deux pourcentages
       mêlés, la valeur et le jet entre parentheses ; maintenant la valeur avant et apres, le gain, et la fourchette en barre : l'acquis en or, ce que la rune ajoute en vert) */
    return '<div class="art fg-carac"><span class="pic">' + (C[2] || '') + '</span><div><b>' + C[0] + '</b>' + (cur >= b ? '<div class="desc">Déjà au maximum : ' + fmt(b) + C[1] + '.</div>' :
      '<div class="fg-val"><span>' + fmt(cur) + '</span> → <b>' + fmt(apres) + '</b>' + C[1] + '<em>+' + fmt(apres - cur) + '</em></div>' +
      '<div class="fg-barre"><i style="width:' + qc + '%"></i><u style="left:' + qc + '%;width:' + Math.max(0, qa - qc) + '%"></u></div>' +
      '<div class="fg-bornes"><span>min ' + fmt(a) + '</span><span>jet ' + qc + ' % → ' + qa + ' %' + (apres >= b ? ', le maximum' : '') + '</span><span>max ' + fmt(b) + '</span></div>') + '</div><div class="act">' +
      (cur >= b ? '<span class="cadenas">✓ max</span>' : '<button class="btn kamas" data-forger-carac="' + k + '|' + c + '">Forger</button>') + '</div></div>'; }).join('');
  const nb = runes().forge || 0;
  ouvrirModale('forge-choix', entete('Quelle caractéristique ?') + '<p class="hdv-aide"><b>' + o.nom + '</b> : choisis la caractéristique à monter. Chacune a une fourchette, de son minimum à son maximum ; la rune la fait monter de 20 % de cette fourchette, sans dépasser le maximum. Il te reste <b>' + nb + ' rune' + (nb > 1 ? 's' : '') + '</b> de forgemagie.</p>' + L +
    '<div class="act-bas"><button class="btn discret" data-forge-retour>Retour à l\'atelier</button></div>');
}
/* LA CONFIRMATION AVANT UNE RUNE (13/11/2026, « on a un message de ce que fait la rune quelque part ? si tu l'utilises il faudrait que ca te redonne l'info de ce
   qu'elle fait et un " es-tu sur de vouloir l'utiliser ? oui / non " », Mathieu) : la rune parfaite partait au premier clic. Avant de consommer une rune : la piece,
   ce que fait la rune, chaque caracteristique avant et apres, le jet avant et apres, le stock restant, puis Oui ou Non (retour : la fenetre ou revenir) */
function confirmerRune(k, t, carac, retour) {
  const R = RUNES[t], B = OBJETS[baseObjet(k)], o = objBrut(k); if (!R || !B || !o) return;
  const n = runes()[t] || 0; if (!(n > 0)) { toast('Il te faut une ' + R.nom.toLowerCase() + ' : elles se gagnent dans l\'Arène.'); return; }
  let s0 = 0, s1 = 0, nb = 0; const L = Object.entries(B.stats).map(([c, v]) => { const [a, b] = fourchette(v, B.id, c), cur = o.stats[c] != null ? o.stats[c] : v, apres = R.gain >= 1 ? b : c === carac ? Math.min(b, cur + gainRune(R, a, b)) : cur, C = CARACS[c] || [c, '', ''];
    if (b > a) { s0 += Math.max(0, Math.min(1, (cur - a) / (b - a))); s1 += Math.max(0, Math.min(1, (apres - a) / (b - a))); } else { s0 += 0.5; s1 += 0.5; } nb++;
    if (R.gain < 1 && c !== carac) return ''; /* (la rune de forgemagie : la seule caracteristique choisie) */
    return '<div class="fg-val">' + (C[2] || '') + ' ' + C[0] + ' : <span>' + fmt(cur) + '</span>' + (apres > cur ? ' → <b>' + fmt(apres) + '</b>' + C[1] + ' <em>+' + fmt(apres - cur) + '</em>' : C[1] + ' (déjà au maximum)') + '</div>'; }).join('');
  const q0 = Math.round(100 * s0 / Math.max(1, nb)), q1 = Math.round(100 * s1 / Math.max(1, nb)), img = typeof ico === 'function' ? ico('rune-' + t) : '';
  ouvrirModale('forge-confirme', entete('Utiliser une ' + R.nom.toLowerCase() + ' ?') +
    '<div class="art rune-ce-quelle-fait">' + img + '<div><b>' + R.nom + '</b><div class="desc">' + (R.gain >= 1 ? 'Elle met d\'un coup toutes les caractéristiques de la pièce au maximum de leur fourchette : le jet passe à 100 %.' : 'Elle fait monter la caractéristique choisie de 20 % de sa fourchette, sans dépasser son maximum.') + ' La rune est consommée : on ne peut pas revenir en arrière.</div></div></div>' +
    '<div class="art">' + icoObjet(k) + '<div><b>' + (o.leg ? '✦ ' : o.rare ? '★ ' : '') + o.nom + '</b>' + L + '<div class="desc">Jet de la pièce : ' + q0 + ' % → <b>' + q1 + ' %</b>.</div></div></div>' +
    '<p class="hdv-aide">Il te reste <b>' + n + ' ' + (n > 1 ? R.court : R.nom).toLowerCase() + '</b>' + (n > 1 ? '' : ' : c\'est ta dernière') + '. <b>Es-tu sûr de vouloir l\'utiliser ?</b></p>' +
    '<div class="act-bas"><button class="btn kamas" data-rune-oui="' + t + '|' + k + '|' + (carac || '') + '|' + retour + '">Oui, l\'utiliser</button><button class="btn discret" data-rune-non="' + retour + '|' + k + '">Non</button></div>');
}
function forgerObjet(k, t, carac) {
  if (!niv('forge')) { toast('Il te faut l\'atelier de forgemagie (HDV, onglet Construire, niveau ' + NIV_FORGE + ').'); return null; }
  const R = RUNES[t], n = runes(), base = baseObjet(k), B = OBJETS[base]; if (!R || !B || !obj(k)) return null;
  if (!(n[t] > 0)) { toast('Il te faut une ' + R.nom.toLowerCase() + ' : elles se gagnent dans l\'Arène.'); return null; }
  if (qualiteJet(k) >= 0.999) { toast('Cette pièce est déjà au jet maximum.'); return null; }
  if (R.gain < 1) { const v0 = B.stats[carac]; if (v0 == null) { ouvrirChoixForge(k); return null; } const [a0, b0] = fourchette(v0, B.id, carac), cur0 = objBrut(k).stats[carac]; if (cur0 != null && cur0 >= b0) { toast('Cette caractéristique est déjà au maximum.'); return null; } } /* (sans caracteristique choisie : on la demande) */
  S_.jets = S_.jets || {}; let cle = k; const emp = Object.keys(S_.equip).find((e) => S_.equip[e] === k);
  if (!S_.jets[k] || (S_.sac[k] || 0) > 1) { /* une piece d'avant les jets, ou en plusieurs exemplaires : on en sort un exemplaire a part, a son jet actuel */
    S_.nInst = (S_.nInst || 0) + 1; cle = base + '~' + S_.nInst.toString(36); S_.jets[cle] = Object.assign({}, objBrut(k).stats); if (S_.eveils && S_.eveils[k]) S_.eveils[cle] = S_.eveils[k]; /* (l'eveil suit l'exemplaire sorti) */
    if (emp) S_.equip[emp] = cle; else { S_.sac[k]--; if (!S_.sac[k]) delete S_.sac[k]; S_.sac[cle] = 1; }
  }
  const q0 = qualiteJet(cle), J = S_.jets[cle];
  Object.entries(B.stats).forEach(([c, v]) => { const [a, b] = fourchette(v, B.id, c), cur = J[c] != null ? J[c] : v; if (R.gain >= 1) J[c] = b; else if (c === carac) J[c] = Math.min(b, cur + gainRune(R, a, b)); }); /* (la rune de forgemagie : la seule caracteristique choisie, 19/10/2026) */
  n[t]--; compter('runes'); son('niveau'); confettis(25);
  toast('Forgemagie réussie : ' + obj(cle).nom + ', jet ' + Math.round(q0 * 100) + ' % puis ' + Math.round(qualiteJet(cle) * 100) + ' %.', 'or'); rendreHaut(); sauver(); return cle;
}
/* la qualite du jet, de 0 (tout au minimum) a 1 (tout au maximum) */
function qualiteJet(k) {
  const o = objBrut(k), b = OBJETS[baseObjet(k)]; if (!o || !b) return 0.5;
  /* (01/12/2026, « j'ai le jet max partout mais ça me met 83 % du jet », Mathieu, sur des Bottes du Croquevase : une caractéristique à valeur FIXE (la Vitesse
     de déplacement, +2 %, la même sur toutes les pièces) comptait pour un jet à moitié : deux caractéristiques au maximum et une fixe donnaient (1 + 1 + 0,5) / 3,
     soit 83 %, pour toujours. La pièce ne pouvait donc jamais atteindre le jet maximum : la forge proposait encore de la forger, et aucun cristal ne s'y
     posait. Une caractéristique fixe ne compte plus dans le jet ; une pièce qui n'a que du fixe est au maximum) */
  const L = []; Object.entries(b.stats).forEach(([c, v]) => { const [a, m] = fourchette(v, b.id, c); if (m > a) L.push(Math.max(0, Math.min(1, ((o.stats[c] || 0) - a) / (m - a)))); });
  return L.length ? L.reduce((x, y) => x + y, 0) / L.length : 1;
}
const nomJet = (q) => q >= 0.85 ? 'excellent' : q >= 0.6 ? 'bon' : q >= 0.35 ? 'moyen' : 'faible';
const statsFourchette = (o) => Object.entries(o.stats).map(([c, v]) => { const [a, b] = fourchette(v, o.id, c); return '<span class="puce">' + CARACS[c][2] + ' +' + (a === b ? vAff(c, a) : vAff(c, a) + ' à ' + vAff(c, b)) + CARACS[c][1] + '</span>'; }).join('') + (o.pouvoir ? '<span class="puce leg">✦ ' + o.pouvoir + '</span>' : '');
/* UNE PIECE TIREE (refonte du 16/10/2026) : une piece de la panoplie du palier P, de preference une qu'on n'a pas encore, parfois en version rare
   (pros : la Prospection). Le butin des monstres, le coffre du jour et le coffre de l'Arene. */
function tirerPiece(P, pros) { const ids = EMPLACEMENTS.map(([e]) => P.id + '-' + e), neufs = ids.filter((id) => !possede(id)); return tirerRare(hasard(neufs.length ? neufs : ids), pros); }
const palierCourant = () => palierDe(Math.max(1, Math.min(S_.vague.num, VAGUES_TOTAL)));
const panoDe = (p) => PANOS_PALIER[Math.max(0, Math.min(p, PANOS_PALIER.length - 1))], panoExiste = (p) => p < PANOS_PALIER.length && !PANOS_PALIER[p].cache; /* (cache : pas encore de look, 08/11/2026) */
/* la panoplie que lache un monstre : la sienne s'il en a une (les Tortues : celle de la Tortue), sinon celle du palier ; un coffre : l'une des panoplies du palier */
const panoMonstre = (t, p) => { const id = MONSTRES[t] && MONSTRES[t].pano; return (id && PANOS.find((P) => P.id === id)) || panoDe(p); };
const panosDuPalier = (p) => [panoDe(p)].concat(panoExiste(p) ? PANOS.filter((P) => P.bis === p && !P.cache) : []), panoAuHasard = (p) => hasard(panosDuPalier(p)); /* (panoExiste : le palier a deja sa panoplie ; l'ile de Moon pas encore, 04/11/2026) */ /* la panoplie d'un palier, ou la derniere qui existe (un palier sans panoplie a venir) */ /* (le palier ou en est le joueur ; apres le dernier boss, le dernier) */
function marquerNeuf(id) { S_.nouveaux = (S_.nouveaux || 0) + 1; S_.neufs = S_.neufs || {}; S_.neufs[id] = (S_.neufs[id] || 0) + 1; } /* la pastille du bouton Perso, et le « Nouveau » de la fiche */
/* une piece du sac face a celle qui est portee au meme endroit : l'ecart carac par carac, et « mieux » si elle ne perd rien et gagne quelque chose */
function comparer(id) {
  const o = obj(id), porte = S_.equip[o.emp], q = porte ? obj(porte) : null, ok = niveau(S_.xp) >= o.niv && (!o.classe || o.classe === classeDe());
  if (!q) return { html: '<span class="puce bonne">emplacement vide</span>', mieux: ok, ok };
  const cles = [...new Set([...Object.keys(o.stats), ...Object.keys(q.stats)])], ecarts = cles.map((k) => [k, (o.stats[k] || 0) - (q.stats[k] || 0)]).filter(([, d]) => d);
  const mieux = ok && ecarts.length > 0 && ecarts.every(([, d]) => d > 0) && (!q.pouvoir || o.pouvoir), pareil = !ecarts.length;
  return { mieux, ok, html: (pareil ? '<span class="puce">comme ta pièce actuelle</span>' : ecarts.map(([k, d]) => '<span class="puce ' + (d > 0 ? 'bonne' : 'mauvaise') + '">' + CARACS[k][2] + ' ' + (d > 0 ? '+' : '') + vAff(k, d) + CARACS[k][1] + '</span>').join('')) + (q.pouvoir && !o.pouvoir ? '<span class="puce mauvaise">perd : ' + q.pouvoir + '</span>' : '') };
}
const possede = (id) => Object.keys(S_.sac).some((k) => S_.sac[k] > 0 && baseObjet(k) === id) || Object.values(S_.equip).some((k) => baseObjet(k) === id); /* (le modele, quel que soit le jet) */
/* LE BUTIN DE FIN DE COMBAT (03/11/2026, « qu'on voie directement le pourcentage du jet ; un item avec une etoile beaucoup plus visible, qu'on n'ait pas a
   chercher ; trie dans l'ordre de rarete, le premier le plus rare », Mathieu) : les legendaires, puis les rares, puis les autres, chacun du meilleur jet au moins bon ;
   le jet en pourcentage, de la couleur de sa qualite ; une ligne doree pour une piece rare, violette pour une legendaire. voir : le bouton Voir (la fiche du perso) */
const rangButin = (k) => { const o = obj(k); return o ? (o.leg ? 2 : o.rare ? 1 : 0) : -1; };
function lignesButin(cles, voir, vendre) { /* (vendre : un bouton Vendre a cote de Voir, sauf sur les legendaires, 04/11/2026) */
  const L = [...new Set(cles)].filter((k) => obj(k)).sort((a, b) => rangButin(b) - rangButin(a) || qualiteJet(b) - qualiteJet(a));
  return L.map((k) => { const o = obj(k), nb = cles.filter((x) => x === k).length, q = qualiteJet(k), r = rangButin(k);
    return '<div class="art butin' + (r === 2 ? ' leg' : r === 1 ? ' rare' : '') + '">' + icoObjet(k) + '<div><b>' + (r === 2 ? '<span class="badge-butin leg">✦ Légendaire</span>' : r === 1 ? '<span class="badge-butin rare">★ Rare</span>' : '') + o.nom.replace(/ ★$/, '') + (nb > 1 ? ' ×' + nb : '') + '</b>' +
      '<div class="puces"><span class="puce jet ' + nomJet(q) + '">Jet ' + Math.round(q * 100) + ' %</span>' + statsTexte(o.stats) + '</div></div>' + (() => { const v = vendre && r < 2 && (S_.sac[k] || 0) > 0;
      return '<div class="act' + (voir && v ? ' duo' : '') + '">' + (voir ? '<button class="btn kamas" data-perso-sel="' + k + '">Voir</button>' : '') + (v ? '<button class="btn discret" data-vendre-butin="' + k + '">Vendre ' + fmt(reventeObjet(k)) + ' ' + KAMA + '</button>' : '') + '</div>'; })() + '</div>'; }).join('');
}
const statsTexte = (st) => Object.entries(st).map(([c, v]) => '<span class="puce">' + CARACS[c][2] + ' +' + vAff(c, v) + CARACS[c][1] + '</span>').join('');
const CLE = TEST ? 'ferme-amakna-3d-v2-test' : 'ferme-amakna-3d-v2'; /* v2 : le plan a change pour coller a l'ile */

/* La ferme 8 x 5 d'origine : ses cases (i 0 a 7, j 0 a 4) gardent leur place au milieu de l'ile ronde. G grange, V voliere, H HDV, W puits, E epouvantail, B foin,
   e enclos, c champ, . herbe libre (p, l'ancien chemin au pied de l'escalier, est devenu de l'herbe) */
const COLS = 8, ROWS = 5, S = 2;
const PLAN = ['G G V . H H . W', 'G G . . . . . .', 'c c c . . e e e', 'c c c c . e e e', 'E . . . . . . B'].map((l) => l.split(' '));
/* L'ILE RONDE (14/10/2026, plan v3 valide par Mathieu : « ca c'est top yes ») : une seule ile pour les 200 niveaux, toute plate (« le muret il fait chier,
   [...] faudrait un truc plus homogene » : plus de terrasse ni d'escalier). Le depart (92 cases, la ferme 8 x 5 au milieu) est a toi des le niveau 1 ; autour,
   16 terrains en friche s'achetent dans l'ordre, un par palier de niveau : l'anneau 1 (6 terrains de 17 ou 18 cases, niveaux 5 a 50), puis l'anneau 2
   (10 terrains de 25 ou 26 cases, niveaux 60 a 195). L'eau (riviere du fond, etang devant a droite) et la berge sont du decor.
   Le plan vient de blender/ile_plan.py, comme le modele (assets/modeles/jeu/ile-ronde-jeu.glb, blender/ile-ronde-jeu.py) ; recopie ici par blender/plan-vers-jeu.py. */
const ILE_PLAN = { i0: -11, j0: -8, /* une ligne par j, un caractere par i : « . » le depart, a..p les terrains T0..T15 (dans l'ordre d'achat), ~ l'eau, « , » la berge (decor), = un pont, espace hors de l'ile */
  lignes: [
    "          ~~~ppppppp          ",
    "       ~~~oooopppppppnn       ",
    "     ,~~ooooooppppppnnnnn     ",
    "    ,~~oooooooppppppnnnnnn    ",
    "   ,~~ooooffffffffffnnnnnnn   ",
    "  ,~~ooooeeffffffffddnnnnnll  ",
    " ,~~mmmeeeee......dddddnlllll ",
    " ,~mmmmeee..........dddllllll ",
    " ~~mmmeee............dddlllll ",
    ",~mmmmeee............dddllllll",
    "~~mmmmcce............ddbljjjjj",
    "~mmmmmccc............bbbjjjjjj",
    " mmmkkccc............bbbjjjjj ",
    " kkkkkkccc..........bbbjjjjjj ",
    " kkkkkkccccc......bbbbbhhjjjj ",
    "  kkkkkkiccaaaaaaaabbhhh~~~j  ",
    "   kkkkiiiaaaaaaaaaahhh~~~~   ",
    "    kiiiiiiiiggggghhhhh~~~    ",
    "     iiiiiiiggggggghhhhhh     ",
    "       iiiiiggggggghhhh       ",
    "          iigggggggh          ",
  ],
  terrains: [
    {id: 'T0', niv: 5, prix: 500, parcelles: 2, anneau: 1},
    {id: 'T1', niv: 12, prix: 1500, parcelles: 4, anneau: 1},
    {id: 'T2', niv: 20, prix: 3500, parcelles: 4, anneau: 1},
    {id: 'T3', niv: 30, prix: 6000, parcelles: 4, anneau: 1},
    {id: 'T4', niv: 40, prix: 9000, parcelles: 4, anneau: 1},
    {id: 'T5', niv: 50, prix: 14000, parcelles: 4, anneau: 1},
    {id: 'T6', niv: 60, prix: 25000, parcelles: 4, anneau: 2},
    {id: 'T7', niv: 75, prix: 40000, parcelles: 4, anneau: 2},
    {id: 'T8', niv: 90, prix: 60000, parcelles: 4, anneau: 2},
    /* (11/11/2026, « le niveau 105, mets-la a 400k, et les prochaines toujours plus cheres », Mathieu : 85 000, 115 000, 150 000, 190 000, 240 000, 300 000 et 370 000 avant ; la meme pente, partie de 400 000) */
    {id: 'T9', niv: 105, prix: 400000, parcelles: 4, anneau: 2},
    {id: 'T10', niv: 120, prix: 550000, parcelles: 4, anneau: 2},
    {id: 'T11', niv: 135, prix: 700000, parcelles: 4, anneau: 2},
    {id: 'T12', niv: 150, prix: 900000, parcelles: 4, anneau: 2},
    {id: 'T13', niv: 165, prix: 1150000, parcelles: 4, anneau: 2},
    {id: 'T14', niv: 180, prix: 1450000, parcelles: 4, anneau: 2},
    {id: 'T15', niv: 195, prix: 1800000, parcelles: 4, anneau: 2},
  ]
};
const idCase = (i, j) => 'm' + i + '_' + j;
const ILE = (() => { /* le code de chaque case de l'ile, les cases du depart, celles de chaque terrain */
  const code = new Map(), depart = [], parT = ILE_PLAN.terrains.map(() => []);
  ILE_PLAN.lignes.forEach((l, dj) => [...l].forEach((ch, di) => {
    const i = ILE_PLAN.i0 + di, j = ILE_PLAN.j0 + dj; if (ch === ' ') return; code.set(i + '_' + j, ch);
    if (ch === '.') depart.push([i, j]); else { const k = 'abcdefghijklmnop'.indexOf(ch); if (k >= 0) parT[k].push([i, j]); }
  }));
  return { code, depart, parT };
})();
const codeIle = (i, j) => ILE.code.get(i + '_' + j) || null; /* null : le vide autour de l'ile */
const terrainDe = (i, j) => 'abcdefghijklmnop'.indexOf(codeIle(i, j) || '?'); /* -1 : pas un terrain (depart, eau, berge, vide) */
const TERRAINS = ILE_PLAN.terrains.map((t, k) => { const cs = ILE.parT[k], X = (i) => (i - (COLS - 1) / 2) * S, Z = (j) => (j - (ROWS - 1) / 2) * S;
  return Object.assign({}, t, { cases: cs, x: cs.reduce((a, [i]) => a + X(i), 0) / cs.length, z: cs.reduce((a, [, j]) => a + Z(j), 0) / cs.length }); });
const prochainTerrain = () => TERRAINS.find((t) => !S_.terrains[t.id]) || null; /* on les achete dans l'ordre */
const aVendre = (t) => prochainTerrain() === t;
const nivTerrainOk = (t) => (typeof MODE_TEST !== 'undefined' && MODE_TEST) || niveau(S_.xp) >= t.niv; /* (le mode test de l'admin : a tout niveau, pour essayer le terrain du niveau 105 et sa cabane, 11/11/2026) */
const MONTGOLFIERE_CASE = [-2, 0]; /* la case ou la montgolfiere du Casino est amarree, au bord gauche du depart (la ou elle etait deja) */
/* les 8 terrains d'avant l'ile ronde : seulement pour convertir les anciennes sauvegardes (migrerIleRonde) */
const ANCIENS_TERRAINS = { t0: { cols: 4, rows: 4, ox: -14, oz: 3 }, t1: { cols: 5, rows: 3, ox: -1, oz: 10 }, t2: { cols: 4, rows: 4, ox: 14, oz: -5 }, t3: { cols: 5, rows: 3, ox: -11, oz: 10 },
  t4: { cols: 4, rows: 4, ox: 14, oz: 3 }, t5: { cols: 6, rows: 3, ox: 0, oz: -10 }, t6: { cols: 4, rows: 3, ox: -10, oz: -10 }, t7: { cols: 4, rows: 3, ox: -20, oz: 10 } };

