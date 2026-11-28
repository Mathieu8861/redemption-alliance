'use strict';
/* LA POTION D'ECAILLES (28/11/2026, Mathieu par Discord, en parlant des poissons rares : « il faut 2 poissons rares pour faire une potion », puis, parmi les
   effets proposes, « on prend 10 % de degats en moins, j'aime bien l'idee ») :
   - a l'atelier du pecheur (l'etabli de la cabane), 2 poissons rares (Bar, Raie bleue ou Lotte, melangeables : ceux du tonneau) donnent 1 Potion d'ecailles ;
   - elle se boit comme les pots de gelee, dans « Avant la bataille » (vague, revanche, Arene, ile des boss, labo ; pas une simu VSA, qui part toute seule) ;
   - pendant le combat suivant, le perso prend 10 % de degats en moins ; une seule a la fois, elle ne se cumule pas.
   Version dev : elle vient de la peche, qui n'existe que dans le mode test pour l'instant. */
const ECAILLES = { reduc: 0.10, poissons: 2, rares: ['bar', 'raie', 'lotte'] };
POTS.ecailles = { nom: 'Potion d\'écailles', court: 'Potions d\'écailles', soin: 0, ecailles: true, effet: '10 % de dégâts reçus en moins pendant le combat', desc: 'Faite à l\'atelier du pêcheur avec 2 poissons rares (Bar, Raie bleue ou Lotte).' };
BREF_POT.ecailles = '10 % de dégâts reçus en moins pendant le combat';

/* la boire : avant le combat, une seule a la fois */
{ const bpE = boirePot; boirePot = function (t) {
    const P = POTS[t]; if (!P || !P.ecailles) return bpE.apply(this, arguments);
    S_.pots = S_.pots || {}; if (!(S_.pots[t] > 0) || combat) return;
    if (S_.ecailles) { toast('Tu as déjà bu une Potion d\'écailles pour le prochain combat : elle ne se cumule pas.'); return; }
    S_.pots[t]--; S_.ecailles = true; son('boire'); compter('pots');
    toast('Potion d\'écailles : pendant le prochain combat, tu prends ' + Math.round(ECAILLES.reduc * 100) + ' % de dégâts en moins.', 'or');
    rendreGrange(); rendreHaut(); sauver(); rafraichirAvantCombat(); }; }
/* sa ligne dans « Avant la bataille », colonne Boire : « Boire » tant qu'il en reste, « ✓ Bue » une fois prise */
{ const abE = avantBataille; avantBataille = function () {
    S_.pots = S_.pots || {}; const n = S_.pots.ecailles || 0; if (!n && !S_.ecailles) return abE.apply(this, arguments);
    S_.pots.ecailles = 0; let h; try { h = abE.apply(this, arguments); } finally { S_.pots.ecailles = n; }
    const act = S_.ecailles ? '<b class="vg-ok">✓ Bue</b>' : '<button class="btn mini" data-boire="ecailles">Boire (' + fmt(n) + ')</button>';
    const ligne = '<div class="vg-ligne' + (S_.ecailles ? ' pris' : '') + '"><img src="assets/icones/pot-ecailles.png?v=' + VERSION_MODELES + '" alt=""><span class="vg-txt">' + POTS.ecailles.court + '<small>' + BREF_POT.ecailles + '</small></span>' + act + '</div>';
    return h.replace('<h4>Boire</h4>', '<h4>Boire</h4>' + ligne); }; }
/* le combat qui commence la prend (la simu VSA non : elle ne se prepare pas) */
{ const ncE = nouveauCombat; nouveauCombat = function (genre) {
    const r = ncE.apply(this, arguments);
    try { if (S_ && S_.ecailles && combat && genre !== 'raid') { combat.ecailles = ECAILLES.reduc; S_.ecailles = false; setTimeout(() => toast('Potion d\'écailles : ' + Math.round(ECAILLES.reduc * 100) + ' % de dégâts reçus en moins pendant ce combat.', 'or'), 1200); } } catch (e) { /* rien */ }
    return r; }; }
/* les coups recus : 10 % de moins */
{ const blE = blesserPerso; blesserPerso = function (n, mo) {
    if (combat && combat.ecailles && n > 0) { const a = Array.prototype.slice.call(arguments); a[0] = Math.max(1, Math.round(n * (1 - combat.ecailles))); return blE.apply(this, a); }
    return blE.apply(this, arguments); }; }

/* la fabriquer : l'atelier du pecheur, sous les cannes */
const rarsPeche = () => { const P = etatPeche(); return ECAILLES.rares.reduce((a, id) => a + (P.prises[id] || 0), 0); };
{ const oeE = ouvrirEtabliPecheur; ouvrirEtabliPecheur = function () {
    const r = oeE.apply(this, arguments);
    try { const carte = document.getElementById('carte'); if (carte && modaleOuverte === 'pecheur') { const P = etatPeche(), nR = rarsPeche(), ok = nR >= ECAILLES.poissons;
        const detail = ECAILLES.rares.map((id) => { const p = POISSONS.find((q) => q.id === id); return (p ? p.nom : id) + ' ' + fmt(P.prises[id] || 0); }).join(', ');
        carte.insertAdjacentHTML('beforeend', '<div class="hdv-section">Les potions</div><div class="vg-ligne"><img src="assets/icones/pot-ecailles.png?v=' + VERSION_MODELES + '" alt=""><span class="vg-txt">Potion d\'écailles<small>' + BREF_POT.ecailles + '. ' + ECAILLES.poissons + ' poissons rares (dans ton tonneau : ' + detail + ').</small></span>'
          + '<button class="btn mini kamas" data-potion-ecailles' + (ok ? '' : ' disabled') + '>' + (ok ? 'Fabriquer' : 'Il te faut ' + ECAILLES.poissons + ' poissons rares') + '</button></div>'
          + '<p class="hdv-aide">Tu en as ' + fmt((S_.pots && S_.pots.ecailles) || 0) + '. Elle se boit avant un combat, dans « Avant la bataille », comme les pots de gelée.</p>'); } } catch (e) { /* rien */ }
    return r; }; }
function fabriquerPotionEcailles() {
  const P = etatPeche(); if (rarsPeche() < ECAILLES.poissons) { toast('Il te faut ' + ECAILLES.poissons + ' poissons rares : Bar, Raie bleue ou Lotte.', 'alerte'); return; }
  let reste = ECAILLES.poissons; ECAILLES.rares.slice().sort((a, b) => (P.prises[b] || 0) - (P.prises[a] || 0)).forEach((id) => { const k = Math.min(reste, P.prises[id] || 0); if (k > 0) { P.prises[id] -= k; reste -= k; } }); /* (les plus nombreux d'abord) */
  S_.pots = S_.pots || {}; S_.pots.ecailles = (S_.pots.ecailles || 0) + 1; son('quete'); sauver(); rendreGrange();
  toast('Une Potion d\'écailles ! Tu en as ' + S_.pots.ecailles + '.', 'or'); ouvrirEtabliPecheur();
}
document.addEventListener('click', (ev) => { const b = ev.target && ev.target.closest ? ev.target.closest('[data-potion-ecailles]') : null; if (b) { ev.stopPropagation(); fabriquerPotionEcailles(); } }, true);
