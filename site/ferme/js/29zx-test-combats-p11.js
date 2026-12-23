'use strict';
/* ===================== LES COMBATS DU PALIER 11 DANS LE MODE TEST =====================
   29/11/2026, Mathieu : « je veux bien que tu me mettes les vagues / combats du palier 11 en mode test ». Jusque-la, « Lancer la vague 105 » partait sur le combat
   choisi par la vague (le premier pas encore gagne) : impossible de lancer directement le 105.3. Dans l'onglet Combat du mode test, sous « La vague », une grille
   des 10 vagues de la Saison des pluies et de leurs 5 combats : un clic lance ce combat-la (comme « Lancer la vague », vie au max, boosts du mode test).
   « Relancer » (le bandeau) relance ensuite le meme combat. Rien n'est enregistre, comme tout le mode test. */
function grilleCombatsP11() {
  if (typeof PLAN_CM === 'undefined' || !cmActif()) return '';
  const lignes = [];
  for (let n = 10 * VAGUES_PALIER + 1; n <= Math.max(11 * VAGUES_PALIER, VAGUES_MAX); n++) { if (!PLAN_CM[n]) continue;
    const ici = ETAT_TEST.n === n ? choixCM(n) : -1;
    lignes.push('<div class="tcm-l"><b>' + n + '</b>' + PLAN_CM[n].map((id, k) => { const C = combatCM(n, k), on = k === ici;
      return '<button class="btn ' + (on ? 'kamas' : 'discret') + (C.boss ? ' tcm-boss' : '') + '" data-test-cm="' + n + '.' + k + '" title="' + echapper(C.desc || '') + '">' + n + '.' + (k + 1) + ' ' + echapper(C.nom) + '</button>'; }).join('') + '</div>'); }
  return '<div class="tcm"><div class="hdv-aide"><b>Les 50 combats du palier 11</b> : un clic lance ce combat-là, vie au max. « Relancer » rejoue le même.</div>' + lignes.join('') + '</div>';
}
{ const ouvrirModeTestCM = ouvrirModeTest; ouvrirModeTest = function () { const r = ouvrirModeTestCM.apply(this, arguments);
    try { if (!MODE_TEST) return r; const b = document.querySelector('[data-test="vague"]'), bloc = b && b.closest('.puces');
      if (bloc && !document.querySelector('.tcm')) { const h = grilleCombatsP11(); if (h) bloc.insertAdjacentHTML('afterend', h); } } catch (e) { /* rien */ }
    return r; }; }
document.addEventListener('click', (e) => { const b = e.target.closest('[data-test-cm]'); if (!b || !MODE_TEST || !estAdmin()) return;
  const [n, k] = b.dataset.testCm.split('.').map(Number); if (!PLAN_CM[n]) return;
  ETAT_TEST.n = n; etatCM().vue = n; etatVagueCM(n).choix = k; relancerTest('vague'); });
document.head.insertAdjacentHTML('beforeend', '<style>.tcm { display: grid; gap: 5px; margin: 8px 0 4px; } .tcm-l { display: flex; flex-wrap: wrap; gap: 4px; align-items: center; }'
  + ' .tcm-l > b { min-width: 34px; font: 400 .95rem var(--f-titre); color: var(--or); } .tcm-l .btn { padding: 4px 8px; font-size: .72rem; }'
  + ' .tcm-l .btn.tcm-boss:not(.kamas) { border-color: #8a6414; color: #f2d27a; }</style>');

/* ===================== LES PROVISIONS ILLIMITEES DU MODE TEST =====================
   29/11/2026, Mathieu (capture de « Avant la bataille ») : « en mode test mets-moi tous ces trucs-la en illimite ». Dans le mode test (compte admin seulement,
   pas l'essai du labo a plusieurs qui passe aussi par MODE_TEST), les repas, tous les pots, les carreaux d'acier, le bouclier de carapace et les fleches de
   l'arbalete sont remis a 99 (999 carreaux d'acier, 9 999 fleches) a l'entree du mode test et a chaque affichage de « Avant la bataille » : manger ou boire
   en retire un, la fenetre le remet aussitot. Rien n'est enregistre (sauver() ne fait rien en mode test, « Quitter » recharge la vraie partie). */
const PROVISIONS_TEST = 99;
function remplirProvisionsTest() {
  if (typeof MODE_TEST === 'undefined' || !MODE_TEST || !S_ || !estAdmin()) return;
  S_.grange = S_.grange || {}; S_.pots = S_.pots || {};
  CULTURES.forEach((c) => { if (c.mange && (S_.grange[c.id] || 0) < PROVISIONS_TEST) S_.grange[c.id] = PROVISIONS_TEST; });
  Object.keys(POTS).forEach((t) => { if ((S_.pots[t] || 0) < PROVISIONS_TEST) S_.pots[t] = PROVISIONS_TEST; });
  if ((S_.boucliers || 0) < PROVISIONS_TEST) S_.boucliers = PROVISIONS_TEST;
  if ((S_.acier || 0) < 10 * PROVISIONS_TEST) S_.acier = 999;
  if (niv('arbalete')) { if ((S_.fleches || 0) < 9999) S_.fleches = 9999; const cap = capaciteArbalete(); if ((S_.carreaux || 0) < cap) S_.carreaux = cap; }
}
{ const avantBatailleP = avantBataille; avantBataille = function () { try { remplirProvisionsTest(); } catch (e) { /* rien */ } return avantBatailleP.apply(this, arguments); }; }
{ const entrerModeTestP = entrerModeTest; entrerModeTest = function () { const r = entrerModeTestP.apply(this, arguments); try { remplirProvisionsTest(); } catch (e) { /* rien */ } return r; }; }
