/* LES SEPT COIFFES BASSES : LEURS ICONES (27/12/2026, « oui c'est bien avec les nouvelles », Mathieu).
   Tortue, Kanniboul, Arakne, Ecorce, Couronne du Royal, casque du Chafer, Viseur du drone : le sac, la fiche, la forge et les sorts montrent la coiffe que le perso porte vraiment.
   Les modeles et leur interrupteur sont dans traces/perso-v2/coiffes-squelette.js (COIFFES_BASSES) ; les images : traces/chargement/plans-gg-basses-icones.js, puis traces/basses/icones.py.
   Sur la partie de Mathieu seulement (compteTest) : chez les joueurs, rien ne change. */
{ const ICI = () => { try { return compteTest(); } catch (e) { return false; } };
  const F = { 'tortue-coiffe': 'tortue', 'kanniboul-coiffe': 'kanniboul', 'arakne-coiffe': 'arakne', 'ecorce-coiffe': 'ecorce', 'leg-royal': 'leg-royal-2' /* (la toison, 27/12/2026 : un nouveau nom, le navigateur ne garde pas l'ancienne image) */, 'leg-chafer': 'leg-chafer', 'labo-viseur': 'labo-viseur' };
  Object.keys(OBJETS).forEach((id) => { const O = OBJETS[id], f = F[O && O.base] || F[id]; if (!f || O.emp !== 'coiffe') return; const I0 = O.icone;   /* (base : la meme piece en version rare) */
    Object.defineProperty(O, 'icone', { get: () => (ICI() ? '../modeles/essais/persos/coiffes-basses/ico-' + f : I0), set: () => {}, enumerable: true, configurable: true }); }); }
