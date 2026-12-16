'use strict';
/* ================= LE GANTELET DE LA GORGOUILLE (26/11/2026, « faire un item sur la Gorgouille, on n'en a pas sur ce demi-boss ; un anneau qui ressemble a un de
   ses gants, qui donne de la vitesse d'attaque, beaucoup, ou de l'Agilite ; vitesse de deplacement +2 a +4 ; un petit peu de prospection », Mathieu, puis au
   formulaire : l'Agilite, « oui comme ca », 3 % et niveau 75). Un anneau hors panoplie (o.labo : le monstre qui le lache), niveau 75 (le palier 8 : la
   Gorgouille sort aux vagues 75 et 80), rare x1,5 comme les autres pieces. Modele : blender/objets-labo.py (anneau_gorgouille : anneau de pierre fendillee,
   brassard d'or a la croix, poing de pierre griffu), icone obj-gorgouille-anneau. Butin : 3 % sur la Gorgouille, Prospection comprise (un monstre, pas un
   coffre), dans les vagues et les revanches (ni l'Arene, ni l'ile des boss, ni le labo). Il sort avec la mise a jour du palier 11 (p11Ouvert, SORTIE_P11 :
   « on le sortira en meme temps que la mise a jour du palier 11, comme ca on fait une grosse maj de fou pour les joueurs », Mathieu) ; avant, mode test seulement.
   (Le meme jour, les pieces du corps portees sur le perso, amulette, ceinture, bottes, anneau, ont ete faites puis retirees : « je t'ai jamais demande de faire
   les items portes ; fais que coiffe et cape comme avant », Mathieu) ================= */
const GANT_GORGOUILLE = { id: 'gorgouille-anneau', nom: 'Gantelet de la Gorgouille', niv: 75, chance: 0.03, joueurs: false, bornes: { agilite: [30, 45], vitDep: [2, 4], prospection: [10, 20] } };
{ const A = GANT_GORGOUILLE, ref = (a, b) => Math.round((a + b) / 2), rid = A.id + '-rare', moy = (B) => Object.fromEntries(Object.entries(B).map(([c, [a, b]]) => [c, ref(a, b)]));
  const bR = Object.fromEntries(Object.entries(A.bornes).map(([c, [a, b]]) => [c, [Math.ceil(a * 1.5), Math.ceil(b * 1.5)]]));
  OBJETS[A.id] = { id: A.id, emp: 'anneau', nom: A.nom, niv: A.niv, labo: 'gorgouille', stats: moy(A.bornes) };
  OBJETS[rid] = Object.assign({}, OBJETS[A.id], { id: rid, base: A.id, rare: true, nom: A.nom + ' ★', stats: moy(bR) });
  BORNES_JET[A.id] = A.bornes; BORNES_JET[rid] = bR; }
const gantGorgouilleOuvert = () => GANT_GORGOUILLE.joueurs || p11Ouvert(); /* (le palier 11 sorti, ou le mode test) */
const prosGant = () => Math.min(PLAFOND_PROS.rare, 1 + (caracs().prospection || 0) / 100);
{ const butinGant = butin; butin = function (mo) { const r = butinGant.apply(this, arguments);
    try { const c = combat;
      if (mo && mo.type === 'gorgouille' && !mo.invoque && !mo.renfort && c && !c.arene && !c.sansObjets && c.genre !== 'ile' && c.genre !== 'donjon' && gantGorgouilleOuvert() && Math.random() < GANT_GORGOUILLE.chance * prosGant()) {
        const id = gantLeg() ? GANT_GORGOUILLE.id : tirerRare(GANT_GORGOUILLE.id, prosGant()), k = donnerObjet(id), o = OBJETS[id], L = c.loot || (c.loot = { res: {}, objets: [] }); (L.objets = L.objets || []).push(k);
        if (typeof chiffre === 'function') chiffre('✦ ' + o.nom, new T.Vector3(mo.x, (mo.m ? mo.m.position.y : 0) + (mo.haut || 2) + 0.8, mo.z), 'butin');
        toast('✦ ' + o.nom + (o.rare ? ' (rare !)' : '') + ' : la Gorgouille l\'a lâché, il est dans ton sac.', 'or'); son('quete'); if (typeof rendreHaut === 'function') rendreHaut(); }
    } catch (e) { /* rien */ } return r; }; }
/* sa ligne dans la fiche de la Gorgouille (bestiaire) */
{ const fmGant = ficheMonstre; ficheMonstre = function (t) { let h = fmGant.apply(this, arguments);
    try { if (t === 'gorgouille' && gantGorgouilleOuvert()) { const p = (Math.round(Math.min(1, GANT_GORGOUILLE.chance * prosGant()) * 1000) / 10).toString().replace('.', ',') + ' %';
      const d = '<div class="bx-drop"><img src="assets/icones/obj-gorgouille-anneau.png?v=' + VERSION_MODELES + '" alt=""><span>' + GANT_GORGOUILLE.nom + ' · ' + p + '</span></div>', i = h.indexOf('<div class="bx-drop">');
      if (i >= 0) h = h.slice(0, i) + d + h.slice(i); } } catch (e) { /* rien */ } return h; }; }

/* le mode test : le Gantelet de la Gorgouille au jet moyen (a cote du bouton des objets du labo) */
{ const omtGant = ouvrirModeTest; ouvrirModeTest = function () { const r = omtGant.apply(this, arguments);
    try { const b = document.querySelector('[data-test-labo-sac]'); if (b && !document.querySelector('[data-test-gant-sac]')) b.insertAdjacentHTML('afterend', '<button class="btn discret" data-test-gant-sac>Me donner le Gantelet de la Gorgouille</button>'); } catch (e) { /* rien */ }
    return r; }; }
document.addEventListener('click', (e) => { if (!e.target.closest('[data-test-gant-sac]') || !estAdmin() || !MODE_TEST || combat) return;
  const id = GANT_GORGOUILLE.id, k = creerObjet(id); S_.jets[k] = Object.assign({}, OBJETS[id].stats); S_.sac[k] = 1; marquerNeuf(k);
  const monte = niveau(S_.xp) < GANT_GORGOUILLE.niv; if (monte) S_.xp = seuil(GANT_GORGOUILLE.niv); vieAuMax(); rendreHaut();
  toast('Le Gantelet de la Gorgouille dans ton sac, au jet moyen' + (monte ? ' ; te voilà niveau ' + GANT_GORGOUILLE.niv + ' pour le porter' : '') + '. Bouton Perso pour le voir.', 'or');
  if (modaleOuverte === 'mode-test') ouvrirModeTest();
});

/* LE GANTELET LEGENDAIRE ET SON PIQUE (16/12/2026, « fais en sorte que ce soit considere comme un item rare ou legendaire en soit, c'est pas un item
   classique », puis « on lui rajoute un petit boost / sort dessus ? », Mathieu ; au formulaire : legendaire aux memes stats, le passif Pique, sur sa partie
   d'abord puis pour tous avec la 1.6.0 : cc2Actif, SORTIE-1-6-0.md). Le Gantelet devient un legendaire comme la Bague du joueur pro (leg sans sort : cadre
   violet, filtre Legendaires, « Es-tu sur ? » avant de le revendre, garde sur une vague perdue, ni concasse ni fusionne) ; sa version ★ ne tombe plus (celles
   deja dans un sac restent des rares). Pique : toutes les 12 s, le prochain coup du perso fait +50 % et repousse sa cible d'une case (ni les boss ni les
   demi-boss, comme les autres reculs : glisserMonstre). */
const PIQUE_GANT = { recharge: 12, mult: 1.5, recul: S };
const gantLeg = () => typeof cc2Actif === 'function' && cc2Actif();
{ const o = OBJETS[GANT_GORGOUILLE.id];
  Object.defineProperty(o, 'leg', { get: () => (gantLeg() ? 'gorgouille' : undefined), enumerable: true, configurable: true });
  Object.defineProperty(o, 'pouvoir', { get: () => (gantLeg() ? 'Piqué : toutes les ' + PIQUE_GANT.recharge + ' s, ton prochain coup fait +' + Math.round((PIQUE_GANT.mult - 1) * 100) + ' % de dégâts et repousse sa cible d\'une case (pas les boss).' : undefined), enumerable: true, configurable: true }); }
const gantPorte = () => { const k = S_ && S_.equip && S_.equip.anneau; return !!k && baseObjet(k) === GANT_GORGOUILLE.id; };
{ const blesserGant = blesser; blesser = function (mo, n, gros, src) {
    try { const c = combat;
      if (src == null && n > 1 && c && !c.fin && mo && mo.etat === 'actif' && mo.d && !mo.d.parCoups && !(mo.esquive > 0) && !mo.faible && !mo.ancre && !(c.piqueCd > 0) && gantLeg() && gantPorte()) {
        c.piqueCd = PIQUE_GANT.recharge; n = Math.round(n * PIQUE_GANT.mult); gros = true;
        if (typeof minuteurBase === 'function') minuteurBase((dt) => { c.piqueCd -= dt; return !(c.piqueCd > 0); });
        const pp = paysanMesh.position, dx = mo.x - pp.x, dz = mo.z - pp.z, L = Math.hypot(dx, dz) || 1, y = mo.m ? mo.m.position.y : 0;
        if (typeof glisserMonstre === 'function') glisserMonstre(mo, mo.x + dx / L * PIQUE_GANT.recul, mo.z + dz / L * PIQUE_GANT.recul, 0.22);
        if (typeof chiffre === 'function') chiffre('Piqué !', new T.Vector3(mo.x, y + (mo.haut || 1.4) + 0.5, mo.z), 'butin');
        if (typeof onde === 'function') { const ys = solA(mo.x, mo.z); onde(mo.x, ys + 0.05, mo.z, 1.6, '#c9a5ff', 0.3, 0.8); onde(mo.x, ys + 0.05, mo.z, 1.0, '#e8d9b0', 0.25, 0.9); }
        if (typeof emettre === 'function' && typeof FX_VIF !== 'undefined') emettre(FX_VIF, 14, { x: mo.x, y: y + (mo.haut || 1.4) * 0.5, z: mo.z, r: 0.2, v: [dx / L * 5, 1.4, dz / L * 5], dv: 2.5, vie: [0.2, 0.4], taille: [0.12, 0.02], c: ['#ffffff', '#c9a5ff', '#9a8f7a'], grav: 8, frein: 2 }); }
    } catch (e) { /* rien */ }
    return blesserGant.call(this, mo, n, gros, src); }; }
