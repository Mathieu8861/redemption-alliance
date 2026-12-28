'use strict';
/* LES MONSTRES EN ENTIER DANS LA FENETRE DES VAGUES (28/12/2026, par Discord : « l'affichage des monstres dans le panneau des vagues, je prefere avant quand il etait en entier fond transparent,
   pas dans une case ou on voit juste la tete, je trouve ca bof la », Mathieu). La vague, ses combats, les boss a refaire et la preparation d'une revanche : le monstre entier, pose sur la tuile, sans fond.
   Le bestiaire garde ses cartes (la tete a la meme taille partout, 29zzzzzf-vignettes-bestiaire.js). Images : assets/icones/be/<nom>.png, tirees des memes photos par outils/bestiaire/entiers.py.
   Une nouvelle carte dans bx/ : relancer entiers.py avec le meme nom. Sur le compte de Mathieu, comme les cartes (VIGNETTES_BX.ici) */
if (window.VIGNETTES_BX && VIGNETTES_BX.ici) {
  let entier = false; const enEntier = (x) => (entier && typeof x === 'string' && x.startsWith('bx/') ? 'be/' + x.slice(3) : x);
  VIGNETTES_BX.types.forEach((t) => { const M = MONSTRES[t], d = M && Object.getOwnPropertyDescriptor(M, 'icone'); if (d && d.get) Object.defineProperty(M, 'icone', { get: () => enEntier(d.get.call(M)), set: () => {}, enumerable: true, configurable: true }); });
  const ov = ouvrirVagues; ouvrirVagues = function () { entier = true; try { return ov.apply(this, arguments); } finally { entier = false; } };
  for (const k of Object.keys(ov)) ouvrirVagues[k] = ov[k]; /* (l'onglet ouvert et la preparation sont ranges sur la fonction) */
  const I = ' img[src*="icones/be/"]', st = document.createElement('style'); st.dataset.da = '1';
  st.textContent = '.vg-mon' + I + ' { width: min(86px, 100%); height: auto; aspect-ratio: 1; margin: 2px 0 1px; filter: drop-shadow(0 2px 2px rgba(20,9,2,.45)); }' +
    ' .vg-bcarte > ' + I.trim() + ' { width: 84px; height: 84px; filter: drop-shadow(0 2px 2px rgba(20,9,2,.45)); } .vg-revanche > ' + I.trim() + ' { width: 104px; height: 104px; filter: drop-shadow(0 2px 2px rgba(20,9,2,.45)); }' +
    ' @media (max-width: 720px) { .vg-mon' + I + ' { width: min(76px, 100%); } .vg-bcarte > ' + I.trim() + ' { width: 70px; height: 70px; } .vg-revanche > ' + I.trim() + ' { width: 82px; height: 82px; } }';
  document.head.appendChild(st);
}
