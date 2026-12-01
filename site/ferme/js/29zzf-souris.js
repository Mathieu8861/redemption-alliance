'use strict';
/* LA SOURIS SANS A-COUP (01/12/2026, le soir de la mise à jour fluidité : « yannick et dino ont encore des bugs », « 104.3 le fait bug aussi », « la mère crapaud
   fait buger aussi », « quand il clique sur l'angle de son château qui est détruit, ou d'autres trucs, c'est peut-être les clics souris », Mathieu). Le banc ne
   bougeait jamais la souris : on ne l'avait jamais mesuré (traces/chargement/plans-cout-souris.js). Sur la ferme, chaque mouvement de souris (toutes les 70 ms,
   pour le cercle de portée des tours) et chaque clic lançaient un rayon à travers TOUTE la scène : 10 ms au calme sur le PC de Mathieu, **55 ms en vague 104.3**
   (31 ms par mouvement de souris en moyenne, 68 au pire ; 81 ms pour un clic), bien plus sur un PC modeste : le jeu se figeait dès que la souris bougeait.
   1. LES MAILLAGES A SQUELETTE NE REPONDENT PLUS AUX RAYONS. Les 40 ms venaient d'eux : pour un monstre animé, le moteur recalcule la place de chaque sommet
      os par os avant d'essayer ses 16 000 triangles, à chaque rayon. Aucun clic n'en dépend : un monstre se cible par sa boule de clic (21-combat.js, « plus
      facile à toucher », sur les 14 monstres d'une vague 104.3) et par sa silhouette à l'écran (cibleEcran) ; les Bouftous gardent leur corps (seules leurs
      pattes ont un squelette).
   2. LE SURVOL NE REGARDE QUE CE QUI L'INTERESSE : les tours, la grange (l'arbalète) et l'épouvantail, pas l'île entière. Le cercle de portée s'affiche comme
      avant en passant la souris dessus (y compris à travers un objet posé devant). */
T.SkinnedMesh.prototype.raycast = function () { /* rien : voir 1 */ };
{ const survol = { t: 0, L: [], n: -1 };
  const candidats = () => { const t = performance.now(); if (t - survol.t < 800 && survol.n === scene.children.length) return survol.L; survol.t = t; survol.n = scene.children.length;
    const ids = new Set(); S_.cases.forEach((c) => { if (c.type === 'tour' || c.type === 'grange' || c.type === 'epouvantail') ids.add(c.id); });
    survol.L = scene.children.filter((r) => r.userData && ids.has(r.userData.cellule)); return survol.L; };
  const porteeSous0 = porteeSous;
  porteeSous = function (ev) { let L = null; try { L = candidats(); } catch (e) { return porteeSous0(ev); } if (!L.length) return null;
    souris.set((ev.clientX / innerWidth) * 2 - 1, -(ev.clientY / innerHeight) * 2 + 1); ray.setFromCamera(souris, camera);
    for (const h of ray.intersectObjects(L, true)) {
      { let v = true; for (let x = h.object; x; x = x.parent) if (!x.visible) { v = false; break; } if (!v) continue; } /* (un bâtiment en ruine garde ses maillages, cachés) */
      if (h.object.material && h.object.material.transparent && !(h.object.userData && h.object.userData.cellule)) continue;
      let o = h.object, cel = null; while (o) { if (typeof o.userData.cellule === 'string') { cel = o.userData.cellule; break; } o = o.parent; }
      const c = cel && S_.cases.find((x) => x.id === cel); if (!c) return null;
      if (c.type === 'tour') { const q = posCase(c); return { x: q.x, y: q.y, z: q.z, r: porteeTour(c), txt: '' }; }
      if (c.type === 'grange' && arbalete && niv('arbalete')) return { x: arbalete.position.x, y: posCase(c).y, z: arbalete.position.z, r: porteeArbalete(), txt: '' };
      if (c.type === 'epouvantail' && epou && niv('epouvantail') >= 3) { const n = niv('epouvantail'); return { x: epou.g.position.x, y: posCase(c).y, z: epou.g.position.z, r: n >= 4 ? 0 : EPOU[3].portee, txt: '' }; }
      return null; }
    return null; }; }
