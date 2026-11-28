'use strict';
/* LES COFFRES DU LABO A PLUSIEURS (28/11/2026, Mathieu : « on voit pas quand quelqu'un prend un coffre, il faudrait que ca l'ouvre pour tout le monde ») :
   un coffre de l'ile ouvert par un joueur s'ouvre chez tous ceux du groupe qui sont au labo ; chacun recoit son propre butin, tire chez lui (rang et contenu,
   COFFRES_ILE_LABO, 29u-labo-ile.js), avec un message qui dit qui l'a ouvert. Personne n'est puni de ne pas etre arrive le premier.
   Le message « coffre » passe sur le canal du groupe (29zr) : l'indice du coffre, qui l'a ouvert. Seulement dans un labo lance a plusieurs (MULTI.role). */
const COFFRES_M = { recu: false };
{ const oc0 = ouvrirCoffreLabo; ouvrirCoffreLabo = function (C) {
    const neuf = !!C && !C.ouvert, r = oc0.apply(this, arguments);
    try { if (neuf && C.ouvert && !COFFRES_M.recu && MULTI.role && MULTI.canal && lieu === 'donjon') { const i = butinLabo.coffres.indexOf(C); if (i >= 0) MULTI.canal.send({ type: 'broadcast', event: 'coffre', payload: { i, j: MULTI.moi, n: pseudoMulti() } }).catch(() => {}); } } catch (e) { /* rien */ }
    return r; }; }
function recevoirCoffre(P) {
  if (!P || P.j === MULTI.moi || !MULTI.role || lieu !== 'donjon' || !donjonEtat) return; const C = butinLabo.coffres[P.i]; if (!C || C.ouvert) return;
  toast(echapper(P.n || 'Un coéquipier') + ' a ouvert un coffre pour le groupe !', 'or');
  COFFRES_M.recu = true; try { ouvrirCoffreLabo(C); } finally { COFFRES_M.recu = false; }
}
{ const bC = brancherCombatMulti; brancherCombatMulti = function (ch) { bC.apply(this, arguments); ch.on('broadcast', { event: 'coffre' }, ({ payload }) => { try { recevoirCoffre(payload); } catch (e) { /* rien */ } }); }; }
