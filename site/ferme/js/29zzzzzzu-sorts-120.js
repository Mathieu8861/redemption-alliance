/* LES SORTS DU NIVEAU 120 (01/01/2027, Mathieu : « pense à faire les sorts niveaux 120 de toutes les classes », et le 15/12/2026 : « Sanglier de guerre, ce sera notre
   sort au niveau 120, on s'en servira comme monture »). Le socle commun : un cinquieme choix dans « Les sorts » de la fiche, a cote de ceux des niveaux 30, 60 et 90
   (SORTS_BASE, 29zzz-sorts-base.js). A L'ESSAI : seulement sur les comptes d'essai (AVANT_ICI, 02-donnees.js) ; sur celui de Mathieu il s'equipe a tout niveau, sauf
   sur l'ile des boss et dans l'Arene (nivSortOk, 22-sorts.js). Le sort est donc annonce aux allies, compte dans le bilan et recharge comme les autres, sans rien ajouter.
   POUR AJOUTER CELUI D'UNE CLASSE, un fichier par classe (29zzzzzzv-sort120-<classe>.js), charge apres celui-ci :
     poserSort120('osa', { nom, recharge, teinte, desc, visee: () => ({ rayon, portee, libre: true }) (rien : il part sur place), refus: () => '' ou la raison,
       lancer: (pt, v) => { ... ; false : refuse, la recharge ne part pas ; v.rejeu : le sort d'un allie, pour l'oeil seulement } })
   Icone : assets/icones/sortbase-<classe>-120.png (Blender ou rendu du jeu, jamais d'IA). Sortie pour tous : avec les vagues 112 a 120. */
function poserSort120(classe, S) {
  if (typeof AVANT_ICI === 'undefined' || !AVANT_ICI || typeof SORTS_BASE === 'undefined' || !SORTS_BASE[classe] || !S || !S.lancer) return false;
  S.niv = 120; if (!S.icone) S.icone = 'sortbase-' + classe + '-120'; if (!S.teinte) S.teinte = '#ffd26a';
  Object.defineProperty(SORTS_BASE[classe], 120, { value: S, enumerable: true, configurable: true }); return true;
}
