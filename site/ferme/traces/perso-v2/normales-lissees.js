/* LES NORMALES LISSEES (06/12/2026, le Iop Tripo : « ça va pas fréro, je veux un truc propre », Mathieu). La forme du modele ne change pas d'un
   millimetre ; seule l'orientation de la surface, qui sert a l'eclairage en aplats et au contour (la copie gonflee le long de ces normales), est
   moyennee sur un petit voisinage : les petits creux et plis du modele genere ne font plus de plaques d'ombre ni de traits parasites, le contour
   reste net sur la silhouette. Rayon en fraction de la hauteur du modele. */
/* (var, 14/12/2026 : ce fichier se recharge quand plusieurs persos refaits arrivent dans le mode test du compte de Mathieu ; un const relu leve une erreur) */
/* (16/12/2026, le temps de chargement sur un petit appareil : ce lissage prenait la moitie de l'ecran « On habille ton heros », 9 s sur 18 au processeur
   d'un telephone. Meme calcul, meme rayon pour chaque sommet ; seulement plus rapide : positions et normales lues une fois dans des tableaux au lieu de getX
   a chaque voisin, une grille fine (le plus petit des deux rayons) ou chaque sommet ne parcourt que les cases a sa portee, cases numerotees au lieu de cles en
   texte. Seul l'ordre des additions change : les normales different au millionieme pres, invisible.) */
var lisserNormalesBrut = (P, N, bb, r0, r1, coupe) => {
  const y0 = bb.min.y, hy = bb.max.y - bb.min.y, n = P.count;
  const px = new Float64Array(n), py = new Float64Array(n), pz = new Float64Array(n), qx = new Float64Array(n), qy = new Float64Array(n), qz = new Float64Array(n);
  for (let i = 0; i < n; i++) { px[i] = P.getX(i); py[i] = P.getY(i); pz[i] = P.getZ(i); qx[i] = N.getX(i); qy[i] = N.getY(i); qz[i] = N.getZ(i); }
  let r = Math.min(r0, r1); const rM = Math.max(r0, r1);
  { const ex = bb.max.x - bb.min.x, ey = hy, ez = bb.max.z - bb.min.z; while ((ex / r + 2) * (ey / r + 2) * (ez / r + 2) > 2e6) r *= 1.5; }  /* (pas de grille demesuree) */
  const cx = new Int32Array(n), cy = new Int32Array(n), cz = new Int32Array(n);
  let mx = Infinity, my = Infinity, mz = Infinity, Mx = -Infinity, My = -Infinity, Mz = -Infinity;
  for (let i = 0; i < n; i++) { cx[i] = Math.floor(px[i] / r); cy[i] = Math.floor(py[i] / r); cz[i] = Math.floor(pz[i] / r);
    if (cx[i] < mx) mx = cx[i]; if (cy[i] < my) my = cy[i]; if (cz[i] < mz) mz = cz[i]; if (cx[i] > Mx) Mx = cx[i]; if (cy[i] > My) My = cy[i]; if (cz[i] > Mz) Mz = cz[i]; }
  const LX = Mx - mx + 1, LY = My - my + 1, LZ = Mz - mz + 1, tete = new Int32Array(LX * LY * LZ).fill(-1), queue = new Int32Array(LX * LY * LZ).fill(-1), suite = new Int32Array(n).fill(-1);
  for (let i = 0; i < n; i++) { const k = ((cx[i] - mx) * LY + (cy[i] - my)) * LZ + (cz[i] - mz); if (tete[k] < 0) tete[k] = i; else suite[queue[k]] = i; queue[k] = i; }
  const out = new Float32Array(n * 3), S = Math.ceil(rM / r);
  for (let i = 0; i < n; i++) {
    const x = px[i], y = py[i], z = pz[i], ax = qx[i], ay = qy[i], az = qz[i]; let sx = 0, sy = 0, sz = 0;
    const yr = (y - y0) / hy, tt = coupe ? Math.min(1, Math.max(0, (yr - coupe + 0.03) / 0.06)) : 1, ri = r1 + (r0 - r1) * tt;  /* (le rayon de ce sommet : tenue en bas, tete en haut, fondu au cou) */
    const s = Math.min(S, Math.ceil(ri / r)), ri2 = ri * ri;
    const a0 = Math.max(mx, cx[i] - s), a1 = Math.min(Mx, cx[i] + s), b0 = Math.max(my, cy[i] - s), b1 = Math.min(My, cy[i] + s), c0 = Math.max(mz, cz[i] - s), c1 = Math.min(Mz, cz[i] + s);
    for (let a = a0; a <= a1; a++) { const da = Math.max(0, Math.abs(a - cx[i]) - 1) * r;
      for (let b = b0; b <= b1; b++) { const db = Math.max(0, Math.abs(b - cy[i]) - 1) * r; if (da * da + db * db > ri2) continue; const kab = ((a - mx) * LY + (b - my)) * LZ - mz;
        for (let c = c0; c <= c1; c++) { const dc = Math.max(0, Math.abs(c - cz[i]) - 1) * r; if (da * da + db * db + dc * dc > ri2) continue;
          for (let j = tete[kab + c]; j >= 0; j = suite[j]) { const dx = px[j] - x, dy = py[j] - y, dz = pz[j] - z, d = Math.sqrt(dx * dx + dy * dy + dz * dz); if (d > ri) continue;
            const w = 1 - d / ri, nx = qx[j], ny = qy[j], nz = qz[j];
            if (nx * ax + ny * ay + nz * az < -0.2) continue; /* (pas l'autre face d'une piece fine : la meche, l'oreille) */
            sx += nx * w; sy += ny * w; sz += nz * w; } } } }
    const l = Math.hypot(sx, sy, sz) || 1; out[i * 3] = sx / l; out[i * 3 + 1] = sy / l; out[i * 3 + 2] = sz / l;
  }
  return out;
};
/* LE LISSAGE GARDE D'UNE FOIS SUR L'AUTRE (16/12/2026, le temps de chargement sur un petit appareil) : le resultat est range dans le navigateur
   (IndexedDB « ferme-normales ») sous une empreinte de la forme (ses positions, ses normales, les rayons) ; la page le relit a l'accueil
   (29zzw-avant-premiere.js, lireNormalesGardees) et l'entree en partie suivante n'a plus rien a calculer. Une forme changee donne une autre empreinte. */
var empreinteNormales = (P, N, a0, a1, coupe) => { let h = 0x811c9dc5 | 0; const n = P.count, pas = Math.max(1, Math.floor(n / 4096));
  const m = (v) => { h = Math.imul(h ^ (Math.round(v * 1e5) | 0), 16777619); };
  for (let i = 0; i < n; i += pas) { m(P.getX(i)); m(P.getY(i)); m(P.getZ(i)); m(N.getX(i)); m(N.getY(i)); m(N.getZ(i)); }
  m(P.getX(n - 1)); m(P.getY(n - 1)); m(P.getZ(n - 1)); return n + ':' + (h >>> 0).toString(36) + ':' + a0.toFixed(5) + ':' + a1.toFixed(5) + ':' + (coupe || 0); };
var garderNormales = (cle, out) => { try { const rq = indexedDB.open('ferme-normales', 1); rq.onupgradeneeded = () => rq.result.createObjectStore('n');
  rq.onsuccess = () => { try { const db = rq.result, tx = db.transaction('n', 'readwrite'), st = tx.objectStore('n'), c = st.count();
    c.onsuccess = () => { if (c.result > 80) st.clear(); st.put(out, cle); }; tx.oncomplete = () => db.close(); } catch (e) { /* rien */ } }; } catch (e) { /* rien : sans IndexedDB, on recalcule */ } };
var hauteurGeo = (g) => { g.computeBoundingBox(); const bb = g.boundingBox; return [bb, Math.max(bb.max.x - bb.min.x, bb.max.y - bb.min.y, bb.max.z - bb.min.z)]; };
window.lisserNormales = function (g, rayonRel, rayonTenue, coupe) { if (g.userData.csDessin) return; /* (les persos au style des nouveaux ont deja leurs facettes, 29zzzzq, 26/12/2026) */  /* (rayonTenue : plus large sous la coupe (hauteur relative du menton) : les plis de la tenue, 06/12/2026) */
  if (!g || g.userData.normalesLissees) return;
  const P = g.attributes.position, N = g.attributes.normal; if (!P || !N) return;
  const [bb, H] = hauteurGeo(g), t0 = performance.now();
  if (!g.userData.normalesBrutes) g.userData.normalesBrutes = N;  /* (gardees pour refaire le lissage a un autre rayon) */
  const a0 = H * (rayonRel || 0.016), a1 = H * (rayonTenue || rayonRel || 0.016), cle = empreinteNormales(P, N, a0, a1, coupe), C = (window.__normalesCache = window.__normalesCache || new Map());
  let out = C.get(cle); if (!out || out.length !== N.count * 3) { out = lisserNormalesBrut(P, N, bb, a0, a1, coupe); C.set(cle, out); garderNormales(cle, out); }
  g.setAttribute('normal', new T.BufferAttribute(out.slice(), 3)); g.userData.normalesLissees = true;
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
