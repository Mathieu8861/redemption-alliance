'use strict';
/* L'EQUILIBRE DU 1er JANVIER 2027, LES VENTES ET LES SUCCES (voir EQUI, 02-donnees.js) : les prix de base des recoltes, laines et plumes, avant la baisse generale de 10 %, le cours et l'etal
   (prix(), 04-etat.js) ; ni les graines ni l'XP d'une recolte ne changent. Un champ plein gagne 2 a 2,4 fois plus jusqu'au niveau 40, puis 1,7 au 50 et de moins en moins jusqu'a 1,1 au niveau 110 (« retire 0,2 partout sauf sur les 40 premiers niveaux », Mathieu) ; laine et plume x 2,4 ;
   par parcelle et par heure, aucune culture du debut ne depasse celles de la fin. Charge apres toutes les cultures et toutes les listes de succes. */
EQUI.prix = { ble: 6.7, avoine: 50, houblon: 106, seigle: 169, mais: 301, millet: 350, frostiz: 380, quisnoa: 492, sorgho: 543, noctiflore: 663, lotus: 767, bolet_lanterne: 920, laine: 192, plume: 72, laine_fine: 190, laine_noire: 360, plume_doree: 360 };
if (EQUI.tous || EQUI.ici) {
  Object.keys(EQUI.prix).forEach((id) => { if (PAR_ID[id]) PAR_ID[id].prix = EQUI.prix[id]; });
  SUCCES_LISTES.forEach((l) => { l.xp = Math.round(l.xp * EQUI.xp * 2) / 2; }); /* (au demi-point : 5 % d'un niveau devient 4, 2 devient 1,5) */
}
