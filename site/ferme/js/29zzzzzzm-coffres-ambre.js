'use strict';
/* =====================================================================================================================
   LES QUATRE COFFRES DE L'ARCHIPEL D'AMBRE (30/12/2026, « coffre du donjon ambre à faire / refaire en fonction », Mathieu)
   Un coffre par boss, comme au Repaire des rats, avec le même mécanisme (29zzzzr-donjon-butin.js : RIG_RP) : le même modèle au sol, au sac et à l'ouverture, et chacun ses gestes.
   Modèles : blender/coffres-ambre/<clé>.py ; un groupe « pan.xxx » du modèle = un morceau de « piv » ici, garder les pivots d'accord.
   - amb2, la Reine Piquelance : une ruche royale ; ses ailes battent, le dôme s'envole ;
   - amb3, le Vieux Perce-Sac : son sac de grain ; la vrille d'ambre se dévisse et saute, la carapace s'écarte ;
   - amb5, la Grande Moissonneuse : un panier ; les deux faux se décroisent, le chapeau bascule ;
   - ambRoi, le Roi Lucane : un scarabée ; les mandibules claquent, les élytres se dressent.
   ===================================================================================================================== */
if (typeof AMBRE_LA !== 'undefined' && AMBRE_LA && typeof RIG_RP !== 'undefined' && typeof COFFRE_ILOT !== 'undefined') {
  const POUDRE = { vie: 1.2, taille: [0.05, 0.02], v: 0.5 };
  Object.assign(RIG_RP, {
    amb2: { larg: 1.36, haut: 1.0, duree: 0.9, fin: [0.5, 0.78], piv: { couvercle: [0, 0.62, 0], mielh: [0, 0.62, 0, 'couvercle'], aileg: [-0.1, 0.6, -0.47, 'couvercle'], ailer: [0.1, 0.6, -0.47, 'couvercle'] }, halo: [0, 0.34, 0.6, 0.62],
      bouffees: Object.assign({ x: 0, y: 0.72, z: 0, r: 0.4, coul: ['#ffd766', '#ffb02a', '#fff2d6'] }, POUDRE),
      pose(N, A) { const b = depasse(etapeRp(A.o, 0.1, 1)), vol = 0.1 + 0.55 * A.imp + 0.6 * etapeRp(A.o, 0, 0.2), bat = vol * Math.sin(A.t * (A.imp > 0.05 || A.o > 0 ? 52 : 3.2)); N.aileg.rotation.y = 0.22 * A.o + bat; N.ailer.rotation.y = -0.22 * A.o - bat; /* (il s'envole, porté par ses ailes, et reste en l'air) */
        const C = N.couvercle; C.position.y = C.userData.y0 + 0.05 * A.imp * Math.abs(Math.sin(A.t * 30)) + 0.05 * A.tap + 0.5 * b + (A.o > 0 ? 0.03 * Math.sin(A.t * 4) : 0); C.position.z = -0.3 * b; C.rotation.x = -0.5 * b; C.rotation.z = 0.05 * A.imp * Math.sin(A.t * 41); lueurRp(N, 'miel', 0.9 + 0.14 * Math.sin(A.t * 2.4) + 0.3 * A.o); lueurRp(N, 'mielh', 0.9 + 0.14 * Math.sin(A.t * 2.4 + 1) + 0.3 * A.imp); A.force = 0.08 + 0.7 * A.imp + (A.o > 0.2 ? 0.9 : 0); } },
    amb3: { larg: 1.42, haut: 1.3, duree: 0.8, fin: [0.3, 0.8], piv: { vrille: [0, 0.8, 0], ambre: [0, 0.8, 0, 'vrille'], coqueg: [-0.06, 0.3, -0.62], coquer: [0.06, 0.3, -0.62] }, halo: [0, 1.12, 0, 0.6],
      bouffees: Object.assign({ x: 0, y: 0.9, z: 0, r: 0.24, coul: ['#ffe7a6', '#e6bb5a', '#ffc04a'] }, POUDRE, { v: 0.7 }),
      pose(N, A) { const V = N.vrille, f = 0.8, t = Math.min(A.to, f), k = t / f, b = depasse(etapeRp(A.o, 0.2, 1)); V.rotation.order = 'ZXY'; V.rotation.y = -(4.4 * A.tap + 13 * k) - 0.05 * Math.sin(A.t * 1.6); V.position.y = V.userData.y0 + 0.1 * A.tap + (A.o > 0 ? 3.0 * t - 4.9 * t * t : 0); V.position.x = 0.72 * k; V.position.z = 0.62 * k; V.rotation.z = -(Math.PI * 2 + 1.62) * k; /* (elle saute comme un bouchon et retombe couchée à côté) */
        const s = 0.05 * A.imp * Math.sin(A.t * 38); N.coqueg.rotation.y = -0.55 * b + s; N.coquer.rotation.y = 0.55 * b - s; lueurRp(N, 'ambre', 0.88 + 0.16 * Math.sin(A.t * 2.2) + 0.35 * A.imp); A.force = 0.06 + 0.7 * A.imp + (A.o > 0 ? 1 : 0); } },
    amb5: { larg: 1.7, haut: 1.15, duree: 0.95, fin: [0.34, 0.8], piv: { fauxg: [0, 0.54, 0.7], lameg: [0, 0.54, 0.7, 'fauxg'], fauxr: [0, 0.54, 0.74], lamer: [0, 0.54, 0.74, 'fauxr'], couvercle: [0, 0.83, -0.52], epis: [0, 0.55, -0.42, 'couvercle'] }, halo: [0, 0.6, 0.78, 0.5],
      bouffees: Object.assign({ x: 0, y: 0.95, z: 0, r: 0.42, coul: ['#ffe7a6', '#f2553c', '#ffc04a'] }, POUDRE),
      pose(N, A) { const a = depasse(etapeRp(A.o, 0, 0.42)), b = depasse(etapeRp(A.o, 0.38, 1)), s = 0.09 * A.imp * Math.sin(A.t * 44); /* (les deux faux se décroisent et se redressent de chaque côté) */
        N.fauxg.position.x = -0.72 * a; N.fauxr.position.x = 0.72 * a; N.fauxg.rotation.z = -0.03 * A.tap - 0.62 * a + s; N.fauxr.rotation.z = 0.03 * A.tap + 0.62 * a - s; N.couvercle.rotation.x = -0.05 * A.imp * Math.abs(Math.sin(A.t * 40)) - 1.5 * b; N.epis.rotation.z = 0.02 * Math.sin(A.t * 1.4) + 0.05 * A.imp * Math.sin(A.t * 30);
        lueurRp(N, 'lameg', 0.86 + 0.16 * Math.sin(A.t * 2.3) + 0.4 * A.imp); lueurRp(N, 'lamer', 0.86 + 0.16 * Math.sin(A.t * 2.3 + 1.5) + 0.4 * A.imp); A.force = 0.06 + 0.5 * A.imp + (A.o > 0.4 ? 0.9 : 0); } },
    ambRoi: { larg: 1.75, haut: 1.25, duree: 1.05, fin: [0.3, 0.82], piv: { corneg: [-0.2, 0.7, 0.46], corner: [0.2, 0.7, 0.46], elytreg: [-0.8, 0.57, 0], elytrer: [0.8, 0.57, 0] }, halo: [0, 0.52, 0.86, 0.72],
      bouffees: Object.assign({ x: 0, y: 0.85, z: 0, r: 0.5, coul: ['#ffd070', '#fff2d6', '#f2a531'] }, POUDRE, { v: 0.6 }),
      pose(N, A) { const a = depasse(etapeRp(A.o, 0, 0.36)), b = depasse(etapeRp(A.o, 0.3, 1)), v = 0.02 * Math.sin(A.t * 1.7), c = v - 0.2 * A.imp + 0.32 * a; /* (elles claquent, puis s'ouvrent) */
        N.corneg.rotation.z = c; N.corner.rotation.z = -c; N.elytreg.rotation.z = 0.03 * A.imp * Math.abs(Math.sin(A.t * 36)) + 1.28 * b; N.elytrer.rotation.z = -(0.03 * A.imp * Math.abs(Math.sin(A.t * 36)) + 1.28 * b); lueurRp(N, 'gemme', 0.9 + 0.18 * Math.sin(A.t * 2) + 0.5 * A.imp + 0.3 * A.o); A.force = 0.1 + 0.6 * A.imp + (A.o > 0.3 ? 1 : 0); } } });
  Object.assign(SOUS_TITRES_RP, { amb2: 'La ruche royale se vide', amb3: 'La vrille a lâché prise', amb5: 'La moisson est faite', ambRoi: 'Le vieux roi ouvre ses élytres' });
  /* (un fond par coffre, à sa couleur) */
  Object.assign(OM_COUL, { 'rp-amb2': ['#ffd766', '#4b2049', 'Coffre de la Reine Piquelance'], 'rp-amb3': ['#8fd0df', '#153e4d', 'Coffre du Vieux Perce-Sac'], 'rp-amb5': ['#ff9a6a', '#6a2418', 'Coffre de la Grande Moissonneuse'], 'rp-ambRoi': ['#ffc04a', '#561a1d', 'Le coffre du Roi Lucane'] });
  /* l'or et le métal brillent, comme sur les autres coffres refaits (29zzzzzl) */
  { const f0 = chargerCoffreRp; chargerCoffreRp = function (k) { const p = f0.apply(this, arguments); return COFFRES_AMB[k] && typeof metalCf === 'function' ? p.then((G) => { if (G && !G.userData.metalA) { G.userData.metalA = true; metalCf(G); } return G; }) : p; }; }
  /* en voyage : le coffre d'un îlot se charge quand on y arrive, pas les quatre d'un coup */
  { const f0 = window.durAmb; let vu = null; window.durAmb = function (E) { if (E && vu !== E.i) { vu = E.i; const k = COFFRE_ILOT[E.i]; if (k) chargerCoffreRp(k).catch(() => {}); } return f0 ? f0.apply(this, arguments) : undefined; }; }
}
