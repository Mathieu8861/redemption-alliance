'use strict';
/* LE ROI DES TEMPETES : SON DASH DE FOUDRE ET SES BOUFTOUS DE FOUDRE (30/12/2026). « son dash il faut que ce soit un dash de foudre ultra rapide, et les bouftou pareil, des petits bouftou de foudre qu'il invoque » (Mathieu).
   - Sa charge : la foudre tombe sur lui, il n'est plus qu'un eclair d'un bout a l'autre de la bande, et il reapparait au bout dans trois eclairs. La bande rouge, le temps pour en sortir, les degats et la largeur ne changent
     pas : seule la ruee, une fois la bande tombee, est instantanee (0,18 s au lieu de 0,2 a 0,5 s).
   - Les Bouftous qu'il appelle : la laine du dessous couleur d'orage comme lui, deux eclairs a la place des cornes, de petits arcs qui montent le long de leur laine. Leur vie, leurs coups et leur allure sont ceux du Bouftou.
   SEULEMENT le Bouftou Royal geant de l'ile des boss (27zs-colosse-royal.js), donc seulement sur les comptes d'essai. */
if (window.COLO_ROYAL && window.COLOSSES && window.COLOSSES.sorts3 && window.COLOSSES.sorts3.foudre && typeof LEG_DESSIN !== 'undefined' && LEG_DESSIN.chargeBoss) {
const { est, RT } = window.COLO_ROYAL, F2 = window.COLOSSES.sorts3.formes, { geoFoudre, VS_FOUDRE, FS_FOUDRE, uFou } = window.COLOSSES.sorts3.foudre, B = LEG_DESSIN.chargeBoss, RUEE = 0.18; /* (RUEE : le plancher du jeu, capCharge) */

/* ---------------- LE DASH ---------------- */
/* l'eclair de sa course, d'un seul tenant : un gros tronc a hauteur de son corps, deux plus fins, des fourches qui touchent le sol ; z va de 0 a 1, etire a la longueur de la bande */
const geoDash = () => geoFoudre('dash', () => { const L = [[[0, 1.45, 0], [0, 1.25, 1], [0, 0.44, 0.40, 0.3]], [[0.25, 2.3, 0], [-0.2, 1.3, 1], [0.02, 0.36, 0.13, 5.6]], [[-0.3, 0.5, 0], [0.25, 0.9, 1], [0.03, 0.40, 0.15, 9.1]]];
  for (let i = 0; i < 6; i++) { const z = 0.10 + i * 0.155, s = i % 2 ? 1 : -1; L.push([[0, 1.35, z], [s * edEntre(0.8, 1.25), 0.04, z + 0.05], [0.02 + 0.022 * i, 0.30, 0.10, i + 2.4]]); } return L; });
/* sa peau disparait le temps de la course ; une garde la rend dans tous les cas (il meurt, le combat finit) */
const peaux = (mo) => { if (!mo.peauxFoudre) { mo.peauxFoudre = []; mo.m.traverse((o) => { if (o.isSkinnedMesh) mo.peauxFoudre.push(o); }); } return mo.peauxFoudre; }, montrer = (mo, v) => peaux(mo).forEach((o) => { o.visible = v; });
function partir(mo, x0, z0, a, L) { const c0 = combat; montrer(mo, false); let t = 0; effets.push((dt) => { t += dt; if (mo.eclair && t < 0.5 && combat === c0 && !c0.fin && mo.etat === 'actif') return false; mo.eclair = false; montrer(mo, true); return true; }); mo.eclair = true;
  F2.foudre(x0, z0, 1.7, 1); const g = edJouer(x0, solA(x0, z0), z0, 1, [[geoDash(), VS_FOUDRE, FS_FOUDRE, uFou()]], 0.5); if (g) { g.rotation.y = a; g.scale.z = L; } }
{ const r0 = B.ruer, f0 = B.finir;
  B.ruer = function (mo, a, dt) { if (est(mo) && !mo.labour) { const p = mo.labourDe || { x: mo.x, z: mo.z }, d = Math.hypot(mo.x - p.x, mo.z - p.z); partir(mo, p.x, p.z, a, dt >= RUEE || !(dt > 0) ? Math.max(d, 1) : d * RUEE / dt); } return r0.apply(B, arguments); };
  B.finir = function (mo) { const r = f0.apply(B, arguments); if (est(mo) && mo.eclair) { mo.eclair = false; montrer(mo, true); F2.statique(mo, (mo.haut || 6) * 0.62, 0.7); } return r; }; }

/* ---------------- LES BOUFTOUS DE FOUDRE ---------------- */
const TON = { laine: '#f1e8d4', orage: '#a49bc6', orage2: '#6d659c', eclair: '#ffc93c', coeur: '#fff3c0', corne: '#ff00ff' };
/* une corne en eclair : trois troncons a quatre pans qui se cassent, le coeur creme dessus */
function corneFoudre(s) { const g = new T.Group(), P = [[0, 0, 0], [0.40, 0.34, 0.02], [0.22, 0.46, 0.02], [0.66, 0.92, 0], [0.46, 1.00, 0], [0.92, 1.66, -0.06]].map((q) => new T.Vector3(...q)), R = [0.20, 0.19, 0.17, 0.15, 0.13, 0.012], or = new T.MeshBasicMaterial({ color: TON.eclair }), cr = new T.MeshBasicMaterial({ color: TON.coeur }), H = new T.Vector3(0, 1, 0);
  for (let i = 0; i < 5; i++) { const A = P[i], C = P[i + 1], d = C.clone().sub(A), l = d.length() + (i < 4 ? 0.10 : 0), m = new T.Mesh(new T.CylinderGeometry(R[i + 1], R[i], l, 4), or); d.normalize(); m.quaternion.setFromUnitVectors(H, d); m.position.copy(A).addScaledVector(d, l / 2); g.add(m);
    if (i % 2 === 0) for (const z of [-1, 1]) { const k = new T.Mesh(new T.CylinderGeometry(R[i + 1] * 0.42, R[i] * 0.5, l * 0.8, 4), cr); k.quaternion.copy(m.quaternion); k.position.copy(m.position); k.position.z += z * R[i] * 0.78; g.add(k); } }
  g.position.set(s * 1.02, 1.62, 0.22); g.rotation.y = s > 0 ? -0.35 : Math.PI + 0.35; g.rotation.order = 'YXZ'; return g; }
function construireFoudre() { const b = creerBouftou(T, mailleVive, { laine: TON.laine, cornes: TON.corne, bande: TON.eclair, patte: '#4d4a5e' }), v = new T.Vector3(), M = {}, mat = (m, c) => M[c] || (M[c] = Object.assign(m.clone(), { color: new T.Color(c) })); b.updateMatrixWorld(true);
  const H0 = '#' + new T.Color(TON.corne).getHexString(), L0 = new T.Color(TON.laine).getHexString();
  b.children.filter((k) => { let c = false; k.traverse((o) => { if (o.material && o.material.color && '#' + o.material.color.getHexString() === H0) c = true; }); return c; }).forEach((k) => b.remove(k)); /* (ses cornes bleues) */
  b.traverse((o) => { if (!o.isMesh || !o.material || !o.material.color || o.material.side === T.BackSide || o.material.color.getHexString() !== L0) return; o.getWorldPosition(v); if (o.geometry.parameters && o.geometry.parameters.radius > 1) return; const y = v.y; if (y < 1.12) o.material = mat(o.material, TON.orage2); else if (y < 1.62) o.material = mat(o.material, TON.orage); }); /* (le dessous couleur d'orage, le dessus creme : comme le Roi) */
  b.add(corneFoudre(1), corneFoudre(-1)); if (sansTraitVivant() && typeof bouftouSansCaches === 'function') { sansFaceArriere(b); bouftouSansCaches(b); } return emballerBouftou(fusionnerBouftou(b)); } /* (sans ses triangles caches, comme les Bouftous de l'enclos, 29zzzzzy : deux fois plus leger que celui des vagues, la meme image) */
const fabriquerFoudre = () => copieGabarit('bouftouFoudre', construireFoudre);
/* les arcs de leur laine : un seul dessin pour tous, qui tourne en boucle ; une seule horloge */
const geoArcs = () => geoFoudre('arcs', () => { const L = []; for (let i = 0; i < 8; i++) { const a = i * 2.39996, r = edEntre(0.74, 0.86), c = a + edEntre(0.5, 0.95), y = edEntre(0.15, 0.7); L.push([[Math.cos(a) * r, y, Math.sin(a) * r], [Math.cos(c) * r * 0.9, y + edEntre(0.45, 0.7), Math.sin(c) * r * 0.9], [i * 0.17, 0.20, 0.052, i + 0.9]]); } return L; }), BOUCLE = 1.5;
let MA = null; const matArcs = () => MA || (partager(MA = edMat(VS_FOUDRE, FS_FOUDRE, uFou())), MA);
let horloge = false; const lancer = () => { if (horloge) return; horloge = true; let t = 0; effets.push((dt) => { t = (t + dt) % BOUCLE; matArcs().uniforms.uT.value = t; if (combat && !combat.fin && combat.monstres.some((o) => o.foudre && o.etat !== 'mort')) return false; matArcs().uniforms.uT.value = -1; horloge = false; return true; }); };
{ const ap = apparaitre; apparaitre = function (type) { const roi = combat && combat.genre === 'ile' && (type === 'royal' || type === 'bouftou'); if (!roi) return ap.apply(this, arguments); const n = combat.monstres.length, c0 = combat;
    if (type === 'royal') { const r = ap.apply(this, arguments), mo = c0.monstres[n]; if (mo && est(mo) && mo.d !== MONSTRES.royal) mo.d.chargeVitesse = 1000; return r; } /* (aussi vite que le jeu le permet : RUEE) */
    if (!c0.monstres.some(est)) return ap.apply(this, arguments); const d = MONSTRES.bouftou, f = d.fabrique; d.fabrique = fabriquerFoudre;
    try { return ap.apply(this, arguments); } finally { d.fabrique = f; const mo = c0.monstres[n]; if (mo && mo.type === 'bouftou') { if (mo.d === d) mo.d = Object.assign({}, d); mo.d.nom = 'Bouftou de foudre'; mo.foudre = true; const k = edMesh(geoArcs(), matArcs()); k.userData.monstre = mo.id; mo.m.add(k); lancer(); } } }; }

/* ---------------- PRETS D'AVANCE ---------------- */
{ const e0 = window.ED_PRETS_EN_PLUS; if (e0) window.ED_PRETS_EN_PLUS = () => { const L = e0(); if (!combat || combat.genre !== 'ile' || !((combat.monstres || []).some(est) || (combat.file || []).some((q) => (q.type || q) === 'royal'))) return L; fabriquerFoudre(); /* (son gabarit aussi, sinon le premier appel ferait un a-coup) */ return L.concat([[geoDash(), VS_FOUDRE, FS_FOUDRE, uFou()], [geoArcs(), VS_FOUDRE, FS_FOUDRE, uFou()]]); }; }
/* sa fiche du bestiaire (21-combat.js, ficheMonstre) */
window.COLO_ROYAL.fiche = (d, met, num, dSort) => { met('kDash', 'charge', 'Dash de foudre (île des boss)', 'Sur l’île, quand la bande rouge tombe, il se change en éclair et la traverse d’un seul coup. Sors-en avant : une fois parti, il est trop tard.', num(fmt(Math.round(dSort * ((d.sortsX || {}).charge || 1))) + ' dégâts', 'rouge') + num(secondes(d.chargePrepa || ESQUIVE.grandeCharge) + ' pour esquiver') + num('toutes les ' + secFiche(d.charge) + ' s'), 'violet');
  met('kBoufFoudre', 'renfort', 'Bouftous de foudre (île des boss)', 'Sur l’île, ses renforts tombent du ciel, chacun dans un éclair. Ils ont la vie et les coups d’un Bouftou.', num(nbRenforts(d) + ' Bouftous de foudre') + num('toutes les ' + (d.rappel || RAPPEL_TROUPE) + ' s'), 'violet'); };
window.COLO_ROYAL.foudre = { fabriquer: fabriquerFoudre, partir, montrer };
}
