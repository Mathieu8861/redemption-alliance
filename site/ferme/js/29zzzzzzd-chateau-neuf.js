'use strict';
/* LE CHATEAU REFAIT (29/12/2026, « le chateau il fait tache maintenant, il est pas beau », Mathieu, une fois l'ile et le ciel refaits) : la pierre creme du bord de l'ile, les tuiles orange et les colombages de nos maisons, des
   bannieres bleues a l'epi d'or. Meme place, meme porte, memes hauteurs d'armes que l'ancien (Y_DONJON, COIN_CHATEAU, Y_TOURS_CHATEAU, js/11) ; les tours d'angle n'ont plus de tourelle : les grandes arbaletes y tournent librement.
   Modele : blender/skins-chateau/classique.py (couleurs par sommet, aucune image), assets/modeles/jeu/chateau-<cle>.glb. Les chateaux de la boutique suivront le meme chemin : il suffira de changer la cle (chateauVoulu).
   Sur le compte de Mathieu seulement ; ?chateau2=0 : l'ancien. */
const CHATEAU2 = P12_ICI && !/[?&]chateau2=0/.test(location.search), CHATEAUX = { v: '20261229a', charge: {} };
if (CHATEAU2) {
  const chateauVoulu = () => 'classique';
  CHATEAUX.charger = (cle) => (CHATEAUX.charge[cle] = CHATEAUX.charge[cle] || chargerGlb('assets/modeles/jeu/chateau-' + cle + '.glb?v=' + CHATEAUX.v).then((G) => {
    const g = new T.Group(); G.updateMatrixWorld(true);
    G.traverse((m) => { if (!m.isMesh) return; const luit = /^feu|^eau/.test(m.name), n = m.geometry.attributes.normal;
      if (n && n.isInterleavedBufferAttribute) { const q = n.normalized ? 127 : 1, A = new Float32Array(n.count * 3); for (let i = 0; i < n.count; i++) { A[3 * i] = n.getX(i) / q; A[3 * i + 1] = n.getY(i) / q; A[3 * i + 2] = n.getZ(i) / q; } m.geometry.setAttribute('normal', new T.BufferAttribute(A, 3)); }
      const co = m.geometry.attributes.color, P = co.itemSize, k = co.array instanceof Uint8Array ? 1 : co.array instanceof Uint16Array ? 1 / 257 : 255, C = new Uint8Array(co.count * 3); /* (trois octets par sommet : les lots de la ferme lisent les couleurs ainsi) */
      for (let i = 0; i < co.count; i++) for (let j = 0; j < 3; j++) C[3 * i + j] = Math.round(co.array[P * i + j] * k); m.geometry.setAttribute('color', new T.BufferAttribute(C, 3, true));
      const x = new T.Mesh(m.geometry, luit ? new T.MeshBasicMaterial({ color: '#ffffff', vertexColors: true }) : new T.MeshToonMaterial({ color: '#ffffff', gradientMap: grad, vertexColors: true })); x.name = m.name; x.castShadow = !luit; x.receiveShadow = true; g.add(x); });
    const b = new T.Box3().setFromObject(g); g.userData.hauteur = b.max.y; g.userData.solY = 0; return g; }));
  assurerChateau = function () {
    if (MODELES.grange6) return Promise.resolve(); if (chateauCharge) return chateauCharge;
    chateauCharge = CHATEAUX.charger(chateauVoulu()).then((g) => { MODELES.grange6 = g; if (S_ && S_.perso) construireBatiments(); }).catch((e) => { console.warn('Château', e); chateauCharge = null; });
    return chateauCharge; };
}
/* LA GROSSE ARBALETE DU TOIT (29/12/2026, « et l'arbalete liee a la grange / au chateau on la change pas aussi ? », Mathieu) : ses six niveaux redessines, un petit fichier par niveau (blender/arbaletes-chateau/n1.py a n6.py,
   assets/modeles/jeu/arbalete-toit-<n>.glb). construireArbalete (js/12) demande arbaleteToit(n) : le groupe pret a viser, ou null tant que le modele arrive (l'ancienne tient la place, puis on repose). Sans munition, le carreau disparait. */
const ARB_TOIT = { v: '20261229a', src: {}, charge: {}, rate: {}, ech: [0.56, 0.58, 0.6, 0.62, 0.66, 0.68] };
function arbaleteToit(n) {
  if (!CHATEAU2 || !n) return null; n = Math.max(1, Math.min(6, n)); const s = ARB_TOIT.src[n];
  if (!s) { if (!ARB_TOIT.rate[n] && !ARB_TOIT.charge[n]) ARB_TOIT.charge[n] = chargerGlb('assets/modeles/jeu/arbalete-toit-' + n + '.glb?v=' + ARB_TOIT.v).then((G) => {
      habillerButin(G); const b = new T.Box3().setFromObject(G); ARB_TOIT.src[n] = { G, z: b.max.z };
      Object.keys(ARB_TOIT.src).forEach((k) => { if (+k === n) return; ARB_TOIT.src[k].G.traverse((m) => { if (!m.isMesh) return; m.geometry.dispose(); if (m.material.map) m.material.map.dispose(); m.material.dispose(); }); delete ARB_TOIT.src[k]; delete ARB_TOIT.charge[k]; }); /* (apres une amelioration, l'ancien niveau ne sert plus) */
      if (S_ && niv('arbalete')) { if (arbalete) { scene.remove(arbalete); arbalete = null; } construireArbalete(); }
    }).catch((e) => { ARB_TOIT.rate[n] = true; console.warn('Arbalète du toit', e); }); return null; }
  const k = aChateau() ? 0.7 : ARB_TOIT.ech[n - 1], g = new T.Group(), t = new T.Group(), c = s.G.clone(true), pt = new T.Object3D(); c.scale.setScalar(k); /* (en grand sur la terrasse du chateau, sans toucher les toits voisins ; plus petite sur le toit de la grange) */ t.add(c); g.add(t); pt.position.set(0, k * (n === 6 ? 1.15 : 0.95), k * s.z); t.add(pt);
  let fl = null; c.traverse((o) => { if (!fl && /^pan/i.test(o.name || '') && nomPan(o.name) === 'carreau') fl = o; });
  g.userData.tete = t; g.userData.pointe = pt; g.userData.fleche = fl || new T.Group(); return g;
}
if (CHATEAU2 && typeof CN_IMAGES !== 'undefined') CN_IMAGES.add('arbalete'); /* (son image partout : assets/icones/cn/arbalete.png, 29zzzzzl-coffres-neufs.js) */
