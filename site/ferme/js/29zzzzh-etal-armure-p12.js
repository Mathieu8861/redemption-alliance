'use strict';
/* L'ETAL DE L'HDV NIVEAU 6 ET L'ARMURE DU GARDIEN NIVEAU 4 (24/12/2026, le palier 12 ; proposes a Mathieu, « et le reste aussi »). Derriere SORTIE_P12.
   - le comptoir aux bougies (niveau 110, 400 000 kamas) : ventes +25 %, graines 25 % moins cheres ; blender/etal6.py ;
   - l'armure de ratier (le chien ou le chat qui chasse les rats) : degats doubles, il court 20 % plus vite, son pouvoir revient 3 s plus tot ; blender/gardiens-r4.py. */
if (SORTIE_P12) {
  const ETAL6 = { cout: 600000 /* (400 000 avant le 31/12/2026) */, niv: 110 };
  { const a = AMELIOS.find((x) => x.id === 'nivEtal'); a.couts.push(ETAL6.cout); a.nivs.push(ETAL6.niv); a.desc += ' Niveau 6 : le comptoir aux bougies, ventes +25 % et graines 25 % moins chères.';
    PALIERS_BAT.nivEtal.push('Le comptoir aux bougies : ventes +25 %, graines 25 % moins chères.'); const G = GAINS.nivEtal; G.looks.push('le comptoir aux bougies'); G.stats[0][2].push(25); G.stats[1][2].push(25); }
  let charge6 = null;
  const charger6 = () => charge6 || (charge6 = (async () => {
    for (let k = 0; k < 900 && !(MODELES.hdv5 && window.ETAL_V2); k++) await new Promise((r) => setTimeout(r, 200)); /* (apres l'etal refait, 29zzzf : il repose hdv1 a hdv5) */
    const sc = await chargerGlb('assets/modeles/jeu/etal6.glb?v=' + VERSION_MODELES); versToon(sc, { normales: 0.01, sansContour: SC_BATI });
    const o = sc.getObjectByName('Etal1').clone(true); o.position.set(0, 0, 0); o.rotation.set(0, 0, 0); o.scale.set(1, 1, 1); o.updateMatrixWorld(true);
    const b = new T.Box3().setFromObject(o), d = b.getSize(new T.Vector3()), k = 3.0 / Math.max(d.x, d.z); MODELES.hdv6 = gabaritEchelle(sc, 'Etal6', k, b.getCenter(new T.Vector3()));
    if (S_ && nivBat('nivEtal') >= 6) construireBatiments(); })().catch((e) => { console.error('etal niveau 6 :', e); charge6 = null; }));
  /* le modele ne se charge que pour qui l'a construit ; en attendant, le niveau 5 est a sa place */
  { const c0 = construireBatiments; construireBatiments = function () { if (S_ && nivBat('nivEtal') >= 6 && !MODELES.hdv6) { MODELES.hdv6 = null; charger6(); } return c0.apply(this, arguments); }; }
  { const am = ACTIONS.amelio; ACTIONS.amelio = function (id) { const avant = id === 'nivEtal' ? nivBat('nivEtal') : 0, r = am.apply(this, arguments);
    if (avant === 5 && nivBat('nivEtal') === 6) setTimeout(() => toast('Le comptoir aux bougies est ouvert : tu vends 25 % plus cher et tes graines coûtent 25 % de moins.', 'or'), 1600); return r; }; }
  /* l'armure : un niveau de plus dans la meme recette de l'atelier */
  ARMURES_GARDIEN.push({ nom: 'Armure de ratier', court: 'de ratier', bonus: 1, vitesse: 0.2, recharge: 3, runes: 5, fichier: '-r4', noeud: '_R4', kamas: 3500000, il: [['suie_grasse', 30], ['cire_cave', 30]],
    look: 'l\'acier noirci à rivets de laiton des chasseurs de rats, des lames sur l\'échine et une lanterne sur chaque flanc' }); NIV_ARMURE_MAX = 4;
  window.ESSAI_ETAL6 = { charger6 };
}
