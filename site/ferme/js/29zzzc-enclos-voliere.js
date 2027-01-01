/* L'ENCLOS A BOUFTOUS ET LA VOLIERE (16/12/2026, Mathieu, sur son compte d'abord, AP_ICI) :
   - « enclos a bouftou augmenter les couts de 50 % pour lvl up et niveau 5 14000 kamas et niveau 6 30000 » : niveaux 2 a 4 a 600, 1 800 et 4 500 (400, 1 200
     et 3 000 avant), niveau 5 a 14 000 (5 000), niveau 6 a 30 000 (300 000 avant, ENCLOS6.cout, 29v-enclos6.js) ;
   - « augmente aussi le prix pour augmenter les niveaux de la voliere » : +50 % aussi, 750, 2 250, 5 250 et 10 500 (500, 1 500, 3 500 et 7 000) ;
   - « quand on ameliore les enclos a bouftou et la voliere on augmente aussi la revente des ressources, de +10 % environ par niveau » : chaque niveau de
     l'enclos au-dessus du 1er, +10 % sur toutes les laines ; chaque niveau de la voliere, +10 % sur les plumes (prix, 04-etat.js) ;
   - « et la geliere » : ses niveaux +50 % (6 750, 13 500, 22 500, 37 500 et 375 000 au lieu de 4 500, 9 000, 15 000, 25 000 et 250 000), +10 % par niveau sur la revente des Gelees ;
   - « et les tours egalement » : +50 % sur la construction (900, 1 800, 3 000 et 4 500) et sur leurs niveaux 2 a 5 (900, 2 250, 4 500 et 7 500) ;
   - 31/12/2026, POUR TOUS : « faut encore augmenter le cout de tous a bas niveau, etape par etape, on commence par les enclos et leurs ameliorations », puis « augmente encore les niveau 4/5/6 »
     et « Ok Good » sur le tableau : les prix d'elevage ci-dessous (avant : enclos 600, 1 800, 4 500, 14 000 et 30 000 ; voliere 750, 2 250, 5 250 et 10 500 ; geliere 6 750 a construire, 13 500,
     22 500, 37 500 et 375 000). Reperes : les vraies fermes gagnent environ 105 000 kamas par heure de jeu vers le niveau 35 a 55, 130 000 a 240 000 au niveau 100 et plus. */
const ENCLOS_VOLIERE_AP = { enclos: [1500, 5000, 25000, 75000], enclos6: 400000, voliere: [1500, 5000, 20000, 60000], geliere: [12000, 24000, 40000, 100000, 600000], tours: [900, 1800, 3000, 4500], toursNiv: [900, 2250, 9000, 18000], terrains: { T0: 1000, T1: 3000, T2: 10000, T3: 20000, T4: 35000, T5: 60000, T6: 100000, T7: 160000, T8: 240000 } /* (01/01/2027, « Ok », Mathieu : 7 000, 15 000, 25 000, 45 000, 70 000, 110 000 et 160 000 avant ; les deux premiers ne bougent pas) */, revente: 0.10 };
const LAINES_REVENTE = ['laine', 'laine_noire', 'laine_fine', 'laine_soyeuse', 'laine_doree', 'laine_ebene'], PLUMES_REVENTE = ['plume', 'plume_doree'];
const bonusReventeElevage = (id) => {
  try { if (typeof AP_ICI === 'undefined' || !AP_ICI || !S_ || !S_.amelio) return 1; } catch (e) { return 1; }
  if (LAINES_REVENTE.includes(id)) return 1 + ENCLOS_VOLIERE_AP.revente * Math.max(0, nivBat('enclos') - 1);
  if (PLUMES_REVENTE.includes(id)) return 1 + ENCLOS_VOLIERE_AP.revente * Math.max(0, nivBat('voliere') - 1);
  return 1;
};
const bonusReventeGeliere = () => { try { if (typeof AP_ICI === 'undefined' || !AP_ICI || !S_ || !S_.amelio) return 1; } catch (e) { return 1; } return 1 + ENCLOS_VOLIERE_AP.revente * Math.max(0, niv('geliere') - 1); };
if (typeof AP_ICI !== 'undefined' && AP_ICI) {
  const E = AMELIOS.find((x) => x.id === 'enclos'), V = AMELIOS.find((x) => x.id === 'voliere');
  if (E) { ENCLOS_VOLIERE_AP.enclos.forEach((c, i) => { E.couts[i] = c; }); if (E.couts.length >= 5) E.couts[4] = ENCLOS_VOLIERE_AP.enclos6; E.desc += ' Chaque niveau : +10 % sur la revente de tes laines.'; }
  ENCLOS6.cout = ENCLOS_VOLIERE_AP.enclos6; /* (le niveau 6, ajoute plus tard par activerEnclos6) */
  { const Gl = AMELIOS.find((x) => x.id === 'geliere'); if (Gl) { ENCLOS_VOLIERE_AP.geliere.forEach((c, i) => { Gl.couts[i] = c; }); Gl.desc += ' Chaque niveau : +10 % sur la revente de tes Gelées.'; } }
  ENCLOS_VOLIERE_AP.tours.forEach((c, i) => { PRIX_TOUR[i] = c; }); ENCLOS_VOLIERE_AP.toursNiv.forEach((c, i) => { NIV_TOURS.prix[i] = c; });
  TERRAINS.forEach((t) => { if (ENCLOS_VOLIERE_AP.terrains[t.id]) t.prix = ENCLOS_VOLIERE_AP.terrains[t.id]; });
  if (V) { ENCLOS_VOLIERE_AP.voliere.forEach((c, i) => { V.couts[i] = c; }); V.desc += ' Chaque niveau : +10 % sur la revente de tes plumes.'; }
  const prixAvantElevage = prix;
  prix = function (id) { const p = prixAvantElevage.apply(this, arguments), b = bonusReventeElevage(id); return b === 1 ? p : Math.max(1, Math.round(p * b)); };
}
