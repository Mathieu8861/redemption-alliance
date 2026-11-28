'use strict';
/* LES COFFRES DU LABO A PLUSIEURS (28/11/2026, Mathieu : « on voit pas quand quelqu'un prend un coffre, il faudrait que ca l'ouvre pour tout le monde » ;
   regles decidees par lui le 26/11/2026, ILE-DONJON.md, « Les coffres a plusieurs ») :
   - un PETIT COFFRE de l'ile ouvert par un joueur s'ouvre chez tous ceux du groupe qui sont au labo, et donne LE MEME CONTENU a toute l'equipe : un seul tirage,
     chez celui qui l'ouvre (le rang, et une graine qui fixe ce qu'il y a dedans) ; chacun le recoit dans son sac (29zg-coffres-sac.js) et l'ouvre quand il veut ;
   - les GROS COFFRES : celui d'un chef de camp (mini-boss) arrive dans le sac de chaque participant, chacun son tirage (avant, seul le chef du groupe l'avait,
     les monstres tournant chez lui) ; celui de la fin du labo etait deja a chacun ;
   - la Prospection ne joue jamais sur un coffre (deja le cas : COFFRES_SAC.labo, rangCoffreLabo).
   Messages « coffre » et « coffre-chef » sur le canal du groupe (29zr). Seulement dans un labo lance a plusieurs (MULTI.role). */
const COFFRES_M = { recu: false, graine: null };
/* un tirage seme : la meme graine donne le meme contenu chez tout le monde */
const aleaSeme = (g) => () => { g = (g + 0x6D2B79F5) | 0; let t = Math.imul(g ^ (g >>> 15), 1 | g); t = (t + Math.imul(t ^ (t >>> 7), 61 | t)) ^ t; return ((t ^ (t >>> 14)) >>> 0) / 4294967296; };
{ const oS = COFFRES_SAC.labo.ouvrir; COFFRES_SAC.labo.ouvrir = function (d) { if (!d || d.graine == null) return oS.apply(this, arguments); const r0 = Math.random; Math.random = aleaSeme(d.graine); try { return oS.apply(this, arguments); } finally { Math.random = r0; } }; }
{ const rc0 = rangerCoffre; rangerCoffre = function (type, d) { if (type === 'labo' && COFFRES_M.graine != null && d) d.graine = COFFRES_M.graine; return rc0.apply(this, arguments); }; }
{ const oc0 = ouvrirCoffreLabo; ouvrirCoffreLabo = function (C) {
    const multi = !!C && !C.ouvert && !!MULTI.role && !!MULTI.canal && lieu === 'donjon' && !COFFRES_M.recu;
    if (multi) COFFRES_M.graine = Math.floor(Math.random() * 2147483647);
    let r, g = null; try { r = oc0.apply(this, arguments); } finally { if (multi) { g = COFFRES_M.graine; COFFRES_M.graine = null; } }
    try { if (multi && C.ouvert) { const i = butinLabo.coffres.indexOf(C); if (i >= 0) MULTI.canal.send({ type: 'broadcast', event: 'coffre', payload: { i, j: MULTI.moi, n: pseudoMulti(), rang: C.rang, g } }).catch(() => {}); } } catch (e) { /* rien */ }
    return r; }; }
function recevoirCoffre(P) {
  if (!P || P.j === MULTI.moi || !MULTI.role || lieu !== 'donjon' || !donjonEtat) return; const C = butinLabo.coffres[P.i]; if (!C || C.ouvert) return;
  toast(echapper(P.n || 'Un coéquipier') + ' a trouvé un coffre : le même pour tout le groupe !', 'or');
  const rg0 = rangCoffreLabo; COFFRES_M.recu = true; COFFRES_M.graine = P.g != null ? P.g : null; rangCoffreLabo = () => (COFFRES_ILE_LABO[P.rang] ? P.rang : rg0());
  try { ouvrirCoffreLabo(C); } finally { rangCoffreLabo = rg0; COFFRES_M.recu = false; COFFRES_M.graine = null; }
}
/* le coffre d'un chef de camp : le chef du groupe (les monstres tournent chez lui) le dit aux autres, chacun en recoit un, avec son propre tirage */
{ const gl0 = gagnerLabo; gagnerLabo = function (mo, R, titre) {
    const r = gl0.apply(this, arguments);
    try { if (R === LOOT_LABO.chef && typeof chefMulti === 'function' && chefMulti()) MULTI.canal.send({ type: 'broadcast', event: 'coffre-chef', payload: { nom: (mo && mo.d && mo.d.nom) || titre || 'Chef de camp', n: pseudoMulti() } }).catch(() => {}); } catch (e) { /* rien */ }
    return r; }; }
function recevoirCoffreChef(P) { if (!P || !MULTI.role || lieu !== 'donjon' || !donjonEtat) return; rangerCoffre('chefLabo', { nom: P.nom }); }
{ const bC = brancherCombatMulti; brancherCombatMulti = function (ch) { bC.apply(this, arguments);
  ch.on('broadcast', { event: 'coffre' }, ({ payload }) => { try { recevoirCoffre(payload); } catch (e) { /* rien */ } });
  ch.on('broadcast', { event: 'coffre-chef' }, ({ payload }) => { try { recevoirCoffreChef(payload); } catch (e) { /* rien */ } }); }; }
