/* LES NORMALES LISSEES (06/12/2026, le Iop Tripo : « ça va pas fréro, je veux un truc propre », Mathieu). La forme du modele ne change pas d'un
   millimetre ; seule l'orientation de la surface, qui sert a l'eclairage en aplats et au contour (la copie gonflee le long de ces normales), est
   moyennee sur un petit voisinage : les petits creux et plis du modele genere ne font plus de plaques d'ombre ni de traits parasites, le contour
   reste net sur la silhouette. Rayon en fraction de la hauteur du modele. */
/* (var, 14/12/2026 : ce fichier se recharge quand plusieurs persos refaits arrivent dans le mode test du compte de Mathieu ; un const relu leve une erreur) */
var lisserNormalesBrut = (P, N, bb, r0, r1, coupe) => {
  const r = Math.max(r0, r1), y0 = bb.min.y, hy = bb.max.y - bb.min.y, n = P.count, cle = (x, y, z) => x + ',' + y + ',' + z, grille = new Map();
  const cx = new Int32Array(n), cy = new Int32Array(n), cz = new Int32Array(n);
  for (let i = 0; i < n; i++) {
    cx[i] = Math.floor(P.getX(i) / r); cy[i] = Math.floor(P.getY(i) / r); cz[i] = Math.floor(P.getZ(i) / r);
    const k = cle(cx[i], cy[i], cz[i]); let L = grille.get(k); if (!L) grille.set(k, (L = [])); L.push(i);
  }
  const out = new Float32Array(n * 3);
  for (let i = 0; i < n; i++) {
    const x = P.getX(i), y = P.getY(i), z = P.getZ(i); let sx = 0, sy = 0, sz = 0;
    const yr = (y - y0) / hy, tt = coupe ? Math.min(1, Math.max(0, (yr - coupe + 0.03) / 0.06)) : 1, ri = r1 + (r0 - r1) * tt;  /* (le rayon de ce sommet : tenue en bas, tete en haut, fondu au cou) */
    for (let a = -1; a <= 1; a++) for (let b = -1; b <= 1; b++) for (let c = -1; c <= 1; c++) {
      const L = grille.get(cle(cx[i] + a, cy[i] + b, cz[i] + c)); if (!L) continue;
      for (let t = 0; t < L.length; t++) { const j = L[t], dx = P.getX(j) - x, dy = P.getY(j) - y, dz = P.getZ(j) - z, d = Math.sqrt(dx * dx + dy * dy + dz * dz); if (d > ri) continue;
        const w = 1 - d / ri, nx = N.getX(j), ny = N.getY(j), nz = N.getZ(j);
        if (nx * N.getX(i) + ny * N.getY(i) + nz * N.getZ(i) < -0.2) continue; /* (pas l'autre face d'une piece fine : la meche, l'oreille) */
        sx += nx * w; sy += ny * w; sz += nz * w; }
    }
    const l = Math.hypot(sx, sy, sz) || 1; out[i * 3] = sx / l; out[i * 3 + 1] = sy / l; out[i * 3 + 2] = sz / l;
  }
  return out;
};
var hauteurGeo = (g) => { g.computeBoundingBox(); const bb = g.boundingBox; return [bb, Math.max(bb.max.x - bb.min.x, bb.max.y - bb.min.y, bb.max.z - bb.min.z)]; };
window.lisserNormales = function (g, rayonRel, rayonTenue, coupe) {  /* (rayonTenue : plus large sous la coupe (hauteur relative du menton) : les plis de la tenue, 06/12/2026) */
  if (!g || g.userData.normalesLissees) return;
  const P = g.attributes.position, N = g.attributes.normal; if (!P || !N) return;
  const [bb, H] = hauteurGeo(g), t0 = performance.now();
  if (!g.userData.normalesBrutes) g.userData.normalesBrutes = N;  /* (gardees pour refaire le lissage a un autre rayon) */
  g.setAttribute('normal', new T.BufferAttribute(lisserNormalesBrut(P, N, bb, H * (rayonRel || 0.016), H * (rayonTenue || rayonRel || 0.016), coupe), 3)); g.userData.normalesLissees = true;
  window.__tLisse = (window.__tLisse || 0) + performance.now() - t0;
};
/* LE CONTOUR REPOUSSE EN PROFONDEUR (06/12/2026, « c'est mieux mais pas clean partout », Mathieu : des traits noirs sur les bras, le col, les coudes).
   Le contour est la copie du corps gonflee le long des normales, vue de dos. La ou deux surfaces du modele se chevauchent de pres (le bord fin d'une
   epauliere sur le bras, une bande sur la manche, une fente), la copie gonflee de la surface de dessous traverse celle de dessus : un trait noir au
   milieu du bras. Ici chaque point du contour recule de D le long du rayon de vue : sa place a l'ecran ne change pas (la silhouette reste la meme),
   mais une surface a moins de D devant lui le cache. Le bord contre le ciel et un bras devant le torse (plus de D d'ecart) gardent leur trait.
   (Lisser les normales du contour, essaye avant, ne changeait rien : ce n'etait pas les plis.) */
window.contourProfond = function (e, D, couleur) {
  const cle = e.toFixed(5) + '-' + D.toFixed(4) + '-' + couleur, C = (window.__contoursProfonds = window.__contoursProfonds || {}); if (C[cle]) return C[cle];
  const m = new T.MeshBasicMaterial({ color: couleur, side: T.BackSide, skinning: true });
  m.onBeforeCompile = (sh) => { sh.vertexShader = sh.vertexShader.replace('#include <begin_vertex>', '#include <begin_vertex>\ntransformed += normalize(normal) * ' + e.toFixed(5) + ';')
    .replace('#include <project_vertex>', '#include <project_vertex>\nmvPosition.xyz += normalize(mvPosition.xyz) * ' + D.toFixed(4) + ';\ngl_Position = projectionMatrix * mvPosition;'); };
  m.customProgramCacheKey = () => 'contour-profond-' + cle; return (C[cle] = m);
};
