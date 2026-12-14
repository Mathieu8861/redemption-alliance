/* LE BOUFTOU INVOQUE PAR L'OSAMODAS REFAIT, A SES COULEURS (14/12/2026, « le bouftou que nous on invoque en tant qu'osa, on peut faire en sorte que la couleur
   de ses cornes et sabots soit aux couleurs de notre osa ? », Mathieu). Le modele est le Bouftou de base (bouftou.js, nuage) ; ici, avec l'Osamodas refait
   (avant-premiere, charge par essai-osa.js) : ses cornes prennent la couleur des cornes de l'Osa (partie 4 de sa fiche de couleurs), la bande de ses sabots
   celle de son tissu (partie 5), les couleurs choisies a la creation (S_.perso.couleurs) ou celles d'origine. Le gabarit 'bouftouInvoque' est refait quand
   elles changent (toutes les invocations du Bouftou le copient : l'invocation, la chute du portail, la Ruee du troupeau). */
(function () {
  'use strict';
  const ORIGINE = { osa: { 4: '#7f6142', 5: '#60978c' }, osaF: { 4: '#6d4d36', 5: '#557a7a' } };   /* (les couleurs d'origine des parties, assets/modeles/essais/persos/<nom>-zones.json) */
  window.couleursBouftouOsa = function () {
    const f = typeof sexeDe === 'function' && sexeDe() === 'f', O = ORIGINE[f ? 'osaF' : 'osa'], C = (typeof S_ !== 'undefined' && S_ && S_.perso && S_.perso.couleurs) || {};
    return { cornes: C[4] || C['4'] || O[4], bande: C[5] || C['5'] || O[5] };
  };
  let cle = null;
  window.installerBouftouOsa = function () {
    try { if (typeof GABARITS === 'undefined' || typeof fusionnerBouftou !== 'function' || typeof classeDe !== 'function' || classeDe() !== 'osa') return false;
      const c = window.couleursBouftouOsa(), k = c.cornes + c.bande; if (k === cle && GABARITS.bouftouInvoque) return true;
      const g = fusionnerBouftou(creerBouftou(T, maille, c)); ombrePieds(g, 2.4); GABARITS.bouftouInvoque = partagerGabarit(g); cle = k; return true; } catch (e) { console.warn('bouftou osa', e); return false; }
  };
  if (!window.__SANS_INSTALL_BOUFTOU_OSA) { window.installerBouftouOsa(); setInterval(window.installerBouftouOsa, 1500); }
})();
