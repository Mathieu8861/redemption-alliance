'use strict';
/* ===================== LES COMBATS DU PALIER 11 DANS LE MODE TEST =====================
   29/11/2026, Mathieu : « je veux bien que tu me mettes les vagues / combats du palier 11 en mode test ». Jusque-la, « Lancer la vague 105 » partait sur le combat
   choisi par la vague (le premier pas encore gagne) : impossible de lancer directement le 105.3. Dans l'onglet Combat du mode test, sous « La vague », une grille
   des 10 vagues de la Saison des pluies et de leurs 5 combats : un clic lance ce combat-la (comme « Lancer la vague », vie au max, boosts du mode test).
   « Relancer » (le bandeau) relance ensuite le meme combat. Rien n'est enregistre, comme tout le mode test. */
function grilleCombatsP11() {
  if (typeof PLAN_CM === 'undefined' || !cmActif()) return '';
  const lignes = [];
  for (let n = 10 * VAGUES_PALIER + 1; n <= 11 * VAGUES_PALIER; n++) { if (!PLAN_CM[n]) continue;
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
