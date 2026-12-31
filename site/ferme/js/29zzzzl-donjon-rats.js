'use strict';
/* LE REPAIRE DU SPLINTERAT, LE DONJON DES RATS (nuit du 26/12/2026, « on pourrait créer un DJ rat aussi, déblocable au niveau 120, avec des nouveaux monstres et
   boss de palier comme l'île du labo, là ce serait une île volante souterraine, et le boss ultime serait le splintercell », Mathieu). Fiche : DONJON-RATS.md.
   Ce fichier : LE LIEU (chargement, sol, murs, chemins, caméra, lumières), le départ en wagonnet, les groupes de rats de l'île, les portes, les grilles, les potions,
   les coffres, la fin et le retour. Les cinq salles : 29zzzzm. Les fiches et les sorts des rats : 29zzzzn.
   Un lieu à part (lieu 'repaire', combat.genre 'repaire') : le laboratoire du Docteur garde ses propres règles, rien n'y change.
   Rien ne se branche sans le palier 12 (P12_LA : le compte de Mathieu) : chez les joueurs, ces fonctions existent mais ne servent à rien. */

const REPAIRE = new T.Vector3(600, 0, 600), DZ_SALLE_RP = 260; /* (l'île, puis la salle où l'on est, 260 plus loin : jamais deux salles à la fois) */
const REPAIRE_NIV = 120, POTIONS_RP = { n: 3, soin: 0.4, recharge: 10 }, MARGE_PERSO_RP = 0.05;
const RP = { mode: 'rats' /* (« ambre » : l'archipel d'ambre, 29zzzzzu, même moteur, autre île) */, ile: null, salle: null, E: null, entite: null, lum: null, vie: 0 };
const repaireOuvert = () => typeof P12_LA !== 'undefined' && P12_LA;
const rpIci = () => typeof lieu !== 'undefined' && lieu === 'repaire';
const zoneRp = (z) => (z - REPAIRE.z > DZ_SALLE_RP / 2 ? RP.salle : RP.ile);
const zonePersoRp = () => (paysanMesh ? zoneRp(paysanMesh.position.z) : null);
const persoEnSalleRp = () => !!RP.salle && paysanMesh.position.z - REPAIRE.z > DZ_SALLE_RP / 2;

/* =====================================================================================================================
   1. LE SOL : une grille de hauteurs au pas de 0,5 (json du décor), et la distance de chaque point au bord le plus proche
   ===================================================================================================================== */
/* la distance exacte de chaque point au plus proche point « vrai », et lequel (Felzenszwalb, deux passes) */
function distanceRp(nx, nz, vrai) {
  const n = nx * nz, INF = 1e9, D = new Float32Array(n), P = new Int32Array(n), L = Math.max(nx, nz), f = new Float32Array(L), src = new Int32Array(L), v = new Int32Array(L), zz = new Float32Array(L + 1);
  for (let i = 0; i < n; i++) { D[i] = vrai[i] ? 0 : INF; P[i] = vrai[i] ? i : -1; }
  const passe = (m, base, pas) => {
    for (let q = 0; q < m; q++) { f[q] = D[base + q * pas]; src[q] = P[base + q * pas]; }
    let k = -1; for (let q = 0; q < m; q++) { if (f[q] >= INF) continue; let s = -INF;
      while (k >= 0) { s = ((f[q] + q * q) - (f[v[k]] + v[k] * v[k])) / (2 * q - 2 * v[k]); if (s <= zz[k]) k--; else break; }
      k++; v[k] = q; zz[k] = k === 0 ? -INF : s; zz[k + 1] = INF; }
    if (k < 0) return; let j = 0; for (let q = 0; q < m; q++) { while (zz[j + 1] < q) j++; const d = q - v[j]; D[base + q * pas] = d * d + f[v[j]]; P[base + q * pas] = src[v[j]]; } };
  for (let i = 0; i < nx; i++) passe(nz, i, nx);
  for (let j = 0; j < nz; j++) passe(nx, j * nx, 1);
  for (let i = 0; i < n; i++) D[i] = D[i] >= INF ? INF : Math.sqrt(D[i]);
  return { D, P };
}
function creerGrilleRp(d) {
  const nx = d.nx, nz = d.nz, n = nx * nz, G = { nx, nz, n, pas: d.pas || 0.5, x0: d.x0, z0: d.z0, H: new Float32Array(n), sol: new Uint8Array(n), barre: new Uint8Array(n), D: null, P: null, comp: new Int32Array(n), hMax: 0, hMin: 0 };
  let file = [];
  for (let j = 0; j < nz; j++) for (let i = 0; i < nx; i++) { const k = j * nx + i, h = d.h[k]; if (h == null || i === 0 || j === 0 || i === nx - 1 || j === nz - 1) { G.H[k] = NaN; continue; } G.sol[k] = 1; G.H[k] = h / 100; G.hMax = Math.max(G.hMax, h / 100); G.hMin = Math.min(G.hMin, h / 100); file.push(k); }
  /* les points hors du sol prennent la hauteur du sol le plus proche (pour lisser les bords, et pour ce qui saute par-dessus) */
  while (file.length) { const suite = []; for (const k of file) { const i = k % nx, j = (k / nx) | 0; for (const [a, b] of [[1, 0], [-1, 0], [0, 1], [0, -1]]) { const x = i + a, z = j + b; if (x < 0 || z < 0 || x >= nx || z >= nz) continue; const q = z * nx + x; if (G.H[q] === G.H[q]) continue; G.H[q] = G.H[k]; suite.push(q); } } file = suite; }
  for (let k = 0; k < n; k++) if (G.H[k] !== G.H[k]) G.H[k] = 0;
  majGrilleRp(G); return G;
}
function majGrilleRp(G) { /* après une grille ouverte ou fermée : les morceaux de sol qui se touchent (les miettes de moins de 15 m2, coincées entre un meuble et un mur, ne comptent pas : on n'y reste pas pris), puis les distances */
  const { n, nx, nz } = G, libre = new Uint8Array(n), mur = new Uint8Array(n), C = G.comp; for (let k = 0; k < n; k++) libre[k] = G.sol[k] && !G.barre[k] ? 1 : 0;
  C.fill(0); let c = 0; for (let k = 0; k < n; k++) { if (!libre[k] || C[k]) continue; c++; C[k] = c; const L = [k]; for (let a = 0; a < L.length; a++) { const q = L[a], i = q % nx; for (const v of [i > 0 ? q - 1 : -1, i < nx - 1 ? q + 1 : -1, q - nx, q + nx]) if (v >= 0 && v < n && libre[v] && !C[v]) { C[v] = c; L.push(v); } } if (L.length < 60) L.forEach((q) => { C[q] = -1; }); }
  for (let k = 0; k < n; k++) { if (C[k] < 0) { C[k] = 0; libre[k] = 0; } mur[k] = 1 - libre[k]; }
  const A = distanceRp(nx, nz, mur), B = distanceRp(nx, nz, libre), D = new Float32Array(n), dm = G.pas * 0.5;
  for (let k = 0; k < n; k++) D[k] = libre[k] ? Math.min(60, A.D[k] * G.pas - dm) : -Math.min(60, B.D[k] * G.pas - dm);
  G.D = D; G.P = B.P; G.libre = libre; G.version = (G.version || 0) + 1;
}
const bilinRp = (G, T0, x, z) => { let u = (x - G.x0) / G.pas, v = (z - G.z0) / G.pas; u = Math.max(0, Math.min(G.nx - 1.001, u)); v = Math.max(0, Math.min(G.nz - 1.001, v)); const i = u | 0, j = v | 0, a = u - i, b = v - j, k = j * G.nx + i;
  return (T0[k] * (1 - a) + T0[k + 1] * a) * (1 - b) + (T0[k + G.nx] * (1 - a) + T0[k + G.nx + 1] * a) * b; };
const hG = (G, x, z) => bilinRp(G, G.H, x, z), dG = (G, x, z) => bilinRp(G, G.D, x, z);
const noeudRp = (G, x, z) => { const i = Math.max(0, Math.min(G.nx - 1, Math.round((x - G.x0) / G.pas))), j = Math.max(0, Math.min(G.nz - 1, Math.round((z - G.z0) / G.pas))); return j * G.nx + i; };
const xN = (G, k) => G.x0 + (k % G.nx) * G.pas, zN = (G, k) => G.z0 + ((k / G.nx) | 0) * G.pas;
function versLibreRp(G, x, z) { const p = G.P[noeudRp(G, x, z)]; return p >= 0 ? [xN(G, p), zN(G, p)] : [x, z]; }
/* ramener un point sur le sol, à « marge » du bord au moins si la place le permet : il glisse le long des murs */
function bornerG(G, x, z, marge) {
  for (let k = 0; k < 5; k++) { const d = dG(G, x, z); if (d >= marge) return [x, z];
    if (d < -0.6) { const q = versLibreRp(G, x, z); x = q[0]; z = q[1]; continue; }
    const e = 0.3, gx = dG(G, x + e, z) - dG(G, x - e, z), gz = dG(G, x, z + e) - dG(G, x, z - e), L = Math.hypot(gx, gz); if (L < 0.02) break;
    const s = Math.min(0.45, marge - d + 0.005); x += gx / L * s; z += gz / L * s; }
  if (dG(G, x, z) < 0) { const q = versLibreRp(G, x, z); return q; }
  return [x, z];
}
function ligneG(G, ax, az, bx, bz, m) { /* rien ne barre-t-il la ligne, à m du bord ? (on avance de la distance connue) */
  const dx = bx - ax, dz = bz - az, L = Math.hypot(dx, dz); if (L < 0.01) return true;
  for (let t = 0; t < L;) { const d = dG(G, ax + dx * t / L, az + dz * t / L); if (d < m) return false; t += Math.max(0.22, (d - m) * 0.9); }
  return dG(G, bx, bz) >= m;
}
/* un chemin (A étoile) d'un point à un autre, tiré au droit ; si le but est hors d'atteinte : au plus près */
const TASRP = { k: new Int32Array(1), f: new Float32Array(1), n: 0 };
function tasMettre(k, f) { const H = TASRP; if (H.n >= H.k.length) { const a = new Int32Array(H.n * 2 + 64), b = new Float32Array(H.n * 2 + 64); a.set(H.k); b.set(H.f); H.k = a; H.f = b; } let i = H.n++; while (i > 0) { const p = (i - 1) >> 1; if (H.f[p] <= f) break; H.k[i] = H.k[p]; H.f[i] = H.f[p]; i = p; } H.k[i] = k; H.f[i] = f; }
function tasPrendre() { const H = TASRP, r = H.k[0], k = H.k[--H.n], f = H.f[H.n]; let i = 0; for (;;) { let c = 2 * i + 1; if (c >= H.n) break; if (c + 1 < H.n && H.f[c + 1] < H.f[c]) c++; if (H.f[c] >= f) break; H.k[i] = H.k[c]; H.f[i] = H.f[c]; i = c; } H.k[i] = k; H.f[i] = f; return r; }
function pieceRp(G, x, z, m) { /* le point de grille libre le plus proche, à m du bord si possible */
  const k0 = noeudRp(G, x, z); if (G.libre[k0] && G.D[k0] >= m) return k0; const i0 = k0 % G.nx, j0 = (k0 / G.nx) | 0; let best = -1, bd = 1e9;
  for (let r = 1; r <= 5; r++) { for (let j = j0 - r; j <= j0 + r; j++) for (let i = i0 - r; i <= i0 + r; i++) { if (i < 1 || j < 1 || i >= G.nx - 1 || j >= G.nz - 1 || Math.max(Math.abs(i - i0), Math.abs(j - j0)) !== r) continue; const k = j * G.nx + i; if (!G.libre[k] || G.D[k] < m) continue; const d = Math.hypot(xN(G, k) - x, zN(G, k) - z); if (d < bd) { bd = d; best = k; } } if (best >= 0) return best; }
  return G.libre[k0] ? k0 : G.P[k0];
}
const lignePropreRp = (G, ax, az, bx, bz) => { if (!G.cher) return true; const L = Math.hypot(bx - ax, bz - az), n = Math.ceil(L / 0.45); for (let i = 1; i <= n; i++) if (G.cher[noeudRp(G, ax + (bx - ax) * i / n, az + (bz - az) * i / n)]) return false; return true; }; /* (un trajet contourne les champignons et les bouches du tuyau, sauf si l'on vise dessus) */
function cheminG(G, ax, az, bx, bz, m) {
  const D0 = pieceRp(G, ax, az, m), F0 = pieceRp(G, bx, bz, m); if (D0 < 0 || F0 < 0) return null;
  if (!G.gs) { G.gs = new Float32Array(G.n); G.de = new Int32Array(G.n); G.vu = new Int32Array(G.n); G.tour = 0; }
  const T0 = ++G.tour, nx = G.nx, gs = G.gs, de = G.de, vu = G.vu, fi = F0 % nx, fj = (F0 / nx) | 0, he = (k) => { const a = Math.abs(k % nx - fi), b = Math.abs(((k / nx) | 0) - fj); return Math.max(a, b) + 0.414 * Math.min(a, b); };
  TASRP.n = 0; gs[D0] = 0; de[D0] = -1; vu[D0] = T0; tasMettre(D0, he(D0)); let best = D0, bh = he(D0), fin = false; const fait = G.fait || (G.fait = new Int32Array(G.n));
  while (TASRP.n) { const k = tasPrendre(); if (fait[k] === T0) continue; fait[k] = T0; const h = he(k); if (h < bh) { bh = h; best = k; } if (k === F0) { fin = true; break; }
    for (let dj = -1; dj <= 1; dj++) for (let di = -1; di <= 1; di++) { if (!di && !dj) continue; const q = k + dj * nx + di; if (q < 0 || q >= G.n || !G.libre[q] || fait[q] === T0) continue; if (di && dj && (!G.libre[k + di] || !G.libre[k + dj * nx])) continue;
      const dq = G.D[q]; if (dq < m * 0.5 && q !== F0) continue; const c = gs[k] + (di && dj ? 1.414 : 1) * (dq < m ? 3 : dq < m + 0.7 ? 1.25 : 1) + (G.cher && G.cher[q] ? 25 : 0); if (vu[q] === T0 && c >= gs[q]) continue; vu[q] = T0; gs[q] = c; de[q] = k; tasMettre(q, c + he(q)); } }
  const L = []; for (let k = fin ? F0 : best; k >= 0; k = de[k]) L.push(k); L.reverse(); if (!L.length) return null;
  const pts = L.map((k) => ({ x: xN(G, k), z: zN(G, k) })); if (fin && dG(G, bx, bz) >= Math.min(m, 0.05)) pts[pts.length - 1] = { x: bx, z: bz };
  const R = [], vise = !G.cher || !!G.cher[F0] || !!G.cher[D0]; let cx = ax, cz = az, i = 0; const ml = Math.max(0.02, m * 0.8);
  while (i < pts.length) { let j = i; for (let s = 32; s >= 1; s >>= 1) while (j + s < pts.length && ligneG(G, cx, cz, pts[j + s].x, pts[j + s].z, ml) && (vise || lignePropreRp(G, cx, cz, pts[j + s].x, pts[j + s].z))) j += s; R.push(pts[j]); cx = pts[j].x; cz = pts[j].z; i = j + 1; }
  return R;
}
/* LE CHAMP DE POURSUITE : la distance à pied de chaque point au perso, pour tous les monstres qui le suivent ; refait quand il a bougé (0,35 s au plus tôt) */
function champRp(Z, m) {
  const G = Z.G, C = Z.champs || (Z.champs = {}), cle = typeof MULTI_C !== 'undefined' && MULTI_C.cible ? m + '|' + MULTI_C.cible : m, F = C[cle] || (C[cle] = { /* (à plusieurs : un champ par joueur poursuivi) */ c: new Int32Array(G.n), t: -9, k: -1, v: -1 }), p = paysanMesh.position, k0 = pieceRp(G, p.x - Z.O.x, p.z - Z.O.z, 0), t = RP.vie;
  if (F.k === k0 && F.v === G.version) return F; if (t - F.t < 0.35 && F.v === G.version) return F;
  F.t = t; F.k = k0; F.v = G.version; const c = F.c, nx = G.nx, MAXC = 1100, B = F.B || (F.B = Array.from({ length: 64 }, () => [])); c.fill(-1); B.forEach((b) => { b.length = 0; }); if (k0 < 0) return F; c[k0] = 0; B[0].push(k0); let reste = 1;
  for (let d = 0; d <= MAXC && reste > 0; d++) { const S0 = B[d & 63]; for (let q = 0; q < S0.length; q++) { const k = S0[q]; reste--; if (c[k] !== d) continue;
      for (let dj = -1; dj <= 1; dj++) for (let di = -1; di <= 1; di++) { if (!di && !dj) continue; const v = k + dj * nx + di; if (v < 0 || v >= G.n || !G.libre[v]) continue; if (di && dj && (!G.libre[k + di] || !G.libre[k + dj * nx])) continue; const serre = G.D[v] < m; const n = d + (di && dj ? 14 : 10) + (serre ? 24 : 0); if (c[v] >= 0 && c[v] <= n) continue; c[v] = n; B[n & 63].push(v); reste++; } } S0.length = 0; }
  return F;
}
function suivreChampRp(Z, ax, az, m) {
  const G = Z.G, F = champRp(Z, m > 0.35 ? 0.6 : 0.25), c = F.c, nx = G.nx; let k = pieceRp(G, ax, az, 0); if (k < 0 || c[k] < 0) return null; const suite = [];
  for (let n = 0; n < 9; n++) { let b = -1, bc = c[k]; for (let dj = -1; dj <= 1; dj++) for (let di = -1; di <= 1; di++) { const v = k + dj * nx + di; if (v < 0 || v >= G.n || c[v] < 0 || c[v] >= bc) continue; if (di && dj && (!G.libre[k + di] || !G.libre[k + dj * nx])) continue; bc = c[v]; b = v; } if (b < 0) break; suite.push(b); k = b; }
  for (const n of [8, 5, 3, 1, 0]) { const v = suite[n]; if (v == null) continue; const x = xN(G, v), z = zN(G, v); if (n < 2 || ligneG(G, ax, az, x, z, Math.min(m, 0.3) * 0.5)) return { x, z }; }
  return null;
}

/* =====================================================================================================================
   2. CHARGER UN LIEU (assets/modeles/jeu/donjon-rats/<lieu>.glb et .json) : le sol, le décor, ce qui bouge, ce qui brille
   ===================================================================================================================== */
const MATIERES_RP = {}, TEMPS_RP = { value: 0 };
function matiereRp(genre) { /* les couleurs sont dans les sommets, telles qu'à l'écran ; l'ombre des rats et du perso assombrit seulement le sol */
  if (MATIERES_RP[genre]) return MATIERES_RP[genre]; let m;
  if (genre === 'lueur') m = new T.MeshBasicMaterial({ vertexColors: true });
  else if (genre === 'verre') m = new T.MeshBasicMaterial({ vertexColors: true, transparent: true, opacity: 0.42, depthWrite: false });
  else if (genre === 'eau') { m = new T.MeshBasicMaterial({ vertexColors: true, transparent: true, opacity: 0.9, depthWrite: false, side: T.DoubleSide }); /* (l'eau des égouts coule : des filets clairs qui descendent le long de la nappe, v compté en mètres par le décor) */
    m.onBeforeCompile = (sh) => { sh.uniforms.uT = TEMPS_RP; sh.vertexShader = 'varying vec2 vEauRp;\n' + sh.vertexShader.replace('#include <begin_vertex>', '#include <begin_vertex>\nvEauRp = uv;'); sh.fragmentShader = 'uniform float uT;\nvarying vec2 vEauRp;\n' + sh.fragmentShader.replace('#include <color_fragment>', '#include <color_fragment>\nfloat fE = fract(vEauRp.y * 0.32 - uT * 0.7 + 0.35 * sin(vEauRp.x * 17.0)); diffuseColor.rgb = mix(diffuseColor.rgb, ' + (RP.mode === 'ambre' ? 'vec3(1.0, 0.86, 0.5)' : 'vec3(0.82, 1.0, 0.74)') + ', 0.34 * smoothstep(0.86, 0.97, fE) + 0.12 * smoothstep(0.35, 0.6, fE) * (1.0 - smoothstep(0.6, 0.85, fE)));'); }; const ce = 'eau-' + RP.mode; m.customProgramCacheKey = () => ce; }
  else { m = matiereB(new T.MeshToonMaterial({ color: '#ffffff', vertexColors: true, gradientMap: grad }), { ombre: { value: RP.mode === 'ambre' ? new T.Vector3(0.9, 0.82, 0.8) : new T.Vector3(0.84, 0.85, 0.93) }, dir: RENDU_B.dir, cle: 'repaire' + (genre === 'sol' ? '-sol' : ''), lisse: [-0.12, 0.32] });
    if (genre === 'sol') { const av = m.onBeforeCompile, amb = RP.mode === 'ambre'; m.onBeforeCompile = (sh, r) => { av(sh, r); sh.fragmentShader = sh.fragmentShader.replace('#include <shadowmap_pars_fragment>', '#include <shadowmap_pars_fragment>\n#include <shadowmask_pars_fragment>').replace('+ totalEmissiveRadiance, diffuseColor.a);', '+ totalEmissiveRadiance, diffuseColor.a);\ngl_FragColor.rgb *= mix(' + (amb ? 'vec3(0.72, 0.6, 0.6)' : 'vec3(0.6, 0.6, 0.72)') + ', vec3(1.0), getShadowMask());'); }; if (amb) { const cs = m.customProgramCacheKey; m.customProgramCacheKey = function () { return (cs ? cs.call(this) : '') + '-ambre'; }; } } }
  return (MATIERES_RP[genre] = m);
}
const genreRp = (m) => { for (let o = m; o; o = o.parent) { const n = (o.name || '').toLowerCase(); if (/^(sol|plaque|decor|haut|fond|lueur|verre|eau|mob|reac)/.test(n) || /_(verre|lueur)$/.test(n)) return /_verre$|^verre/.test(n) ? 'verre' : /_lueur$|^lueur|^reac/.test(n) ? 'lueur' : /^eau/.test(n) ? 'eau' : /^(sol|plaque)/.test(n) ? 'sol' : /^haut/.test(n) ? 'haut' : /^fond/.test(n) ? 'fond' : /^mob/.test(n) ? 'mob' : 'decor'; } return 'decor'; };
async function chargerZoneRp(nom, O) {
  let glb, data; const dos = RP.mode === 'ambre' ? 'donjon-ambre/' : 'donjon-rats/', base = 'assets/modeles/jeu/' + dos + nom, v = (f) => (typeof VERSIONS_FICHIERS !== 'undefined' && VERSIONS_FICHIERS[dos + f]) || VERSION_MODELES;
  if (window.PROVISOIRE_RP && window.PROVISOIRE_RP.veut(nom)) ({ glb, data } = window.PROVISOIRE_RP.faire(nom)); /* (les boîtes grises du banc : traces/repaire/provisoire.js, jamais dans le jeu livré) */
  else [glb, data] = await Promise.all([chargerGlb(base + '.glb?v=' + v(nom + '.glb')), fetch(base + '.json?v=' + v(nom + '.json')).then((r) => { if (!r.ok) throw new Error(nom + '.json ' + r.status); return r.json(); })]);
  const g = new T.Group(); g.name = 'repaire-' + nom; g.position.copy(O); g.add(glb); glb.updateMatrixWorld(true);
  const Z = { nom, mode: RP.mode, g, O: O.clone(), G: creerGrilleRp(data.grille), pts: data.points || {}, data, mobs: {}, eaux: {}, hauts: [], lueurs: [], haut: null, halos: null, gen: [], mobiles: [], signaux: {}, reac: [] }, morts = [];
  glb.traverse((m) => { const n = m.name || ''; if (/^mob_/.test(n)) Z.mobs[n.slice(4).replace(/\.\d+$/, '')] = m; else if (/^eau_/.test(n)) Z.eaux[n.slice(4).replace(/\.\d+$/, '')] = m; else if (/^reac_/.test(n)) { m.visible = false; Z.reac.push({ m, s: n.slice(5).replace(/\.\d+$/, '').replace(/__\w+$/, '') }); } else if (/^haut/.test(n) && !(m.parent && /^haut/.test(m.parent.name || ''))) Z.hauts.push({ o: m, op: 1 }); });
  glb.traverse((m) => { if (!m.isMesh) return; m.raycast = () => {}; const k = genreRp(m); m.userData.genreRp = k; if (m.material && !m.material.vertexColors && !(m.geometry.attributes.color) && !m.userData.garder) morts.push(m.name);
    if (!m.userData.garder) { [].concat(m.material).forEach((q) => { if (q && q.map) q.map.dispose(); if (q && q.dispose) q.dispose(); }); m.material = matiereRp(k === 'haut' || k === 'fond' || k === 'mob' ? 'decor' : k); }
    m.receiveShadow = k === 'sol'; m.castShadow = false; if (k === 'verre' || k === 'eau') m.renderOrder = 2; if (k === 'lueur') Z.lueurs.push(m); });
  if (morts.length && MODE_TEST) console.warn('repaire', nom, ': sans couleur de sommets', morts.slice(0, 6));
  Z.hauts.forEach((H) => { H.b = new T.Box3().setFromObject(H.o); H.m = []; H.o.traverse((m) => { if (m.isMesh) H.m.push(m); }); }); /* (boîtes dans le repère du lieu : glb pas encore posé) */
  /* les murs hauts (« murs » du json) : le mur et tout ce qui y est accroché s'effacent quand la caméra passe derrière (n = là où le mur regarde) ; un ancien json sans « murs » garde le seul rayon vers le perso */
  (data.murs || []).forEach((w) => glb.traverse((o) => { const n = (o.name || '').replace(/\.\d+$/, ''), mur = n === w.nom || n.startsWith(w.nom + '_'); if (!n || (!mur && !(w.avec || []).includes(n))) return; let H = Z.hauts.find((q) => q.o === o); if (!H) { H = { o, op: 1, m: [] }; o.traverse((m) => { if (m.isMesh) H.m.push(m); }); Z.hauts.push(H); } H.n = w.n; H.mur = mur; }));
  Object.values(Z.mobs).forEach((m) => { m.userData.p0 = m.position.clone(); m.userData.r0 = m.rotation.clone(); });
  (data.mobiles || []).forEach((M) => { if (!M.geste) return; const m = Z.mobs[String(M.nom).replace(/^mob_/, '')]; if (m) Z.mobiles.push(Object.assign({ m, ph: Math.random() * 6 }, M)); });
  { const L = Object.keys(Z.pts).filter((n) => /^(champignon_\d+|tuyau_[ab])$/.test(n)); if (L.length) { const G = Z.G; G.cher = new Uint8Array(G.n); L.forEach((n) => { const p = Z.pts[n]; for (let k = 0; k < G.n; k++) if (Math.hypot(xN(G, k) - p[0], zN(G, k) - p[2]) < 1.45) G.cher[k] = 1; }); } }
  Z.relief = hautDecorRp(glb, Z.G); mursQuiCachentRp(Z, glb); habillerLumieresRp(Z); scene.add(g); return Z;
}
/* la plus haute pièce du décor au-dessus de chaque point : pour savoir ce qui cache le perso, de la caméra comme d'un projecteur */
function hautDecorRp(glb, G, liste) { /* (liste : seulement ces pièces-là, sinon tout le décor fixe) */
  const nx = G.nx, nz = G.nz, M = new Float32Array(G.n).fill(-99), a = new T.Vector3(), b = new T.Vector3(), c = new T.Vector3();
  const pose = (m) => { if (!m.isMesh || (!liste && m.userData.genreRp !== 'decor')) return; const P = m.geometry.attributes.position, I = m.geometry.index, n = I ? I.count : P.count;
    for (let t = 0; t + 2 < n; t += 3) { a.fromBufferAttribute(P, I ? I.getX(t) : t).applyMatrix4(m.matrixWorld); b.fromBufferAttribute(P, I ? I.getX(t + 1) : t + 1).applyMatrix4(m.matrixWorld); c.fromBufferAttribute(P, I ? I.getX(t + 2) : t + 2).applyMatrix4(m.matrixWorld);
      const y = Math.max(a.y, b.y, c.y), i0 = Math.max(0, Math.floor((Math.min(a.x, b.x, c.x) - G.x0) / G.pas + 0.5)), i1 = Math.min(nx - 1, Math.ceil((Math.max(a.x, b.x, c.x) - G.x0) / G.pas - 0.5)), j0 = Math.max(0, Math.floor((Math.min(a.z, b.z, c.z) - G.z0) / G.pas + 0.5)), j1 = Math.min(nz - 1, Math.ceil((Math.max(a.z, b.z, c.z) - G.z0) / G.pas - 0.5));
      if ((i1 - i0) * (j1 - j0) > 16) { /* un grand triangle : seulement les points qu'il couvre */
        const d = (b.x - a.x) * (c.z - a.z) - (c.x - a.x) * (b.z - a.z); if (Math.abs(d) < 1e-6) continue;
        for (let j = j0; j <= j1; j++) for (let i = i0; i <= i1; i++) { const x = G.x0 + i * G.pas, z = G.z0 + j * G.pas, u = ((x - a.x) * (c.z - a.z) - (c.x - a.x) * (z - a.z)) / d, v = ((b.x - a.x) * (z - a.z) - (x - a.x) * (b.z - a.z)) / d; if (u < -0.05 || v < -0.05 || u + v > 1.05) continue; const h = a.y + (b.y - a.y) * u + (c.y - a.y) * v, k = j * nx + i; if (h > M[k]) M[k] = h; } }
      else for (let j = j0; j <= j1; j++) for (let i = i0; i <= i1; i++) { const k = j * nx + i; if (y > M[k]) M[k] = y; } } }; if (liste) liste.forEach(pose); else glb.traverse(pose);
  return M;
}
/* CE QUI CACHE LE PERSO SANS ÊTRE DU DÉCOR FIXE (26/12/2026, un rocher du mur 6 le cachait, caméra à 135°) : les murs hauts tant qu'ils sont affichés, les grilles baissées, un quai plus haut ;
   une carte à part, car vueLibreRp (projecteurs, cône du Splinterat) lit Z.relief */
function mursQuiCachentRp(Z, glb) {
  const G = Z.G, sols = [], D = Z.hauts.filter((H) => H.m.length && !/^mob/.test(H.o.name || '')).map((H) => ({ m: H.m, la: () => H.op > 0.5 })); glb.traverse((m) => { if (m.isMesh && m.userData.genreRp === 'sol') sols.push(m); }); if (sols.length) D.push({ m: sols, la: () => true });
  Object.keys(Z.mobs).filter((n) => /^grille_\d+$/.test(n)).forEach((n) => { const o = Z.mobs[n], y0 = o.position.y, L = []; o.traverse((m) => { if (m.isMesh) L.push(m); }); D.push({ m: L, la: () => o.visible && Math.abs(o.position.y - y0) < 0.6 }); });
  const M = new Float32Array(G.n).fill(-99), Q = new Uint8Array(G.n); D.forEach((d, i) => { const h = hautDecorRp(glb, G, d.m); for (let k = 0; k < G.n; k++) if (h[k] > M[k]) { M[k] = h[k]; Q[k] = i; } }); Z.murs = { M, Q, D };
}
function vueLibreRp(Z, ax, ay, az, bx, by, bz, tol, saut) { /* d'un point à un autre (monde), le décor ne passe-t-il jamais au-dessus de la ligne ? (saut : ce qui est à moins de tant du départ ne compte pas, le mur qui porte la lampe) */
  const G = Z.G, L = Math.hypot(bx - ax, bz - az), n = Math.max(1, Math.ceil(L / 0.4)); for (let k = 1; k < n; k++) { const t = k / n; if (t * L < (saut || 0)) continue; const x = ax + (bx - ax) * t - Z.O.x, z = az + (bz - az) * t - Z.O.z; if (x < G.x0 || z < G.z0 || x > G.x0 + (G.nx - 1) * G.pas || z > G.z0 + (G.nz - 1) * G.pas) continue; if (Z.relief[noeudRp(G, x, z)] > ay + (by - ay) * t + (tol || 0)) return false; } return true; }
/* les halos des lampes (tous dans un seul dessin : des points ronds qui luisent, à leur couleur) et ce qui fume, goutte ou crépite */
const COUL_LAMPE_RP = { lampe: '#ffb45c', turquoise: '#54f0dc', verte: '#7dff6a', violette: '#c58cff', turq: '#54f0dc', eau: '#6ff08a', violet: '#c58cff', orange: '#ff9a4a', braise: '#ff7a2a' }, ECH_HALO_RP = { value: 400 }, HALO_K_RP = { value: 0.42 };
function habillerLumieresRp(Z) {
  const L = []; (Z.data.lumieres || []).forEach((l) => { if (l && l.p && (l.r || 5) >= 2) L.push([l.p, COUL_LAMPE_RP[l.couleur] || (/^#/.test(l.couleur || '') ? l.couleur : '#ffb45c'), Math.min(5.2, 1.6 + (l.r || 5) * 0.34)]); });
  Object.entries(Z.pts).forEach(([n, p]) => { const k = /^lampe(?:_(turquoise|verte|violette))?_/.exec(n); if (k) { L.push([p, COUL_LAMPE_RP[k[1] || 'lampe'], 3.6]); return; }
    const f = /^(vapeur|bulles|goutte|etincelles)_/.exec(n); if (f) Z.gen.push({ k: f[1], x: p[0], y: p[1], z: p[2], a: p[3] || 0, t: Math.random() * 2 }); });
  if (!L.length) return; const g = new T.BufferGeometry(), P = [], C = [], S1 = [], c = new T.Color(); L.forEach(([p, h, s]) => { P.push(p[0], p[1], p[2]); c.set(h); C.push(c.r, c.g, c.b); S1.push(s); });
  g.setAttribute('position', new T.Float32BufferAttribute(P, 3)); g.setAttribute('aCoul', new T.Float32BufferAttribute(C, 3)); g.setAttribute('aTaille', new T.Float32BufferAttribute(S1, 1));
  const m = new T.Points(g, new T.ShaderMaterial({ transparent: true, depthWrite: false, blending: T.AdditiveBlending, uniforms: { uEch: ECH_HALO_RP, uK: HALO_K_RP },
    vertexShader: 'attribute vec3 aCoul; attribute float aTaille; uniform float uEch; varying vec3 vC; void main() { vC = aCoul; vec4 q = modelViewMatrix * vec4(position, 1.0); q.z += 0.5; gl_Position = projectionMatrix * q; gl_PointSize = aTaille * projectionMatrix[1][1] * uEch; }',
    fragmentShader: 'uniform float uK; varying vec3 vC; void main() { float d = length(gl_PointCoord - 0.5) * 2.0; float a = pow(max(0.0, 1.0 - d), 2.4); gl_FragColor = vec4(vC * a * uK, a * uK); }' })); m.raycast = () => {}; m.frustumCulled = false; m.renderOrder = 4; Z.g.add(m); Z.halos = m;
}
function videZoneRp(Z) { if (!Z) return; scene.remove(Z.g); if (Z.halos) Z.halos.material.dispose(); Z.g.traverse((o) => { if (o.geometry) o.geometry.dispose(); }); Z.champs = null; Z.G = null; Z.mort = true; }
/* le rocher, les nœuds et les points d'un lieu, dans le monde */
function ptRp(Z, nom) { const p = Z && Z.pts[nom]; return p ? { x: Z.O.x + p[0], y: p[1], z: Z.O.z + p[2], a: p[3] || 0, l: p[4], w: p[5] } : null; }
const listeRp = (Z, re) => Object.keys(Z.pts).filter((n) => re.test(n)).sort((a, b) => a.localeCompare(b, 'fr', { numeric: true })).map((n) => Object.assign(ptRp(Z, n), { nom: n }));
function hauteurRp(x, z, mo) { const Z = zoneRp(z); if (!Z || !Z.G) return 0; const lx = x - Z.O.x, lz = z - Z.O.z; let h = hG(Z.G, lx, lz);
  if (mo && mo.d && !mo.d.vole) { const r = Math.max(0.25, Math.min(0.9, (mo.d.ombre || 1) * 0.3)); for (let k = 0; k < 6; k++) { const a = k * Math.PI / 3; h = Math.max(h, hG(Z.G, lx + Math.cos(a) * r, lz + Math.sin(a) * r) - 0.05); } }
  return h; }
function bornerRp(x, z, marge) { const Z = zoneRp(z); if (!Z || !Z.G) return [x, z]; const q = bornerG(Z.G, x - Z.O.x, z - Z.O.z, marge == null ? MARGE_PERSO_RP : marge); return [q[0] + Z.O.x, q[1] + Z.O.z]; }
const margeRp = (o) => (o && o.d ? (o.d.boss && !o.d.petitCorps ? 0.7 : Math.max(0.1, Math.min(0.5, (o.d.ombre || 1) * 0.16))) : MARGE_PERSO_RP);
function solRp(x, z) { /* un sort, un bond peut-il tomber là ? du sol, et le même morceau que le perso (jamais derrière une grille fermée) */
  const Z = zoneRp(z); if (!Z || !Z.G || !paysanMesh) return false; const lx = x - Z.O.x, lz = z - Z.O.z; if (dG(Z.G, lx, lz) < 0.05) return false;
  const p = paysanMesh.position; if (zoneRp(p.z) !== Z) return true; const a = Z.G.comp[noeudRp(Z.G, lx, lz)], b = Z.G.comp[pieceRp(Z.G, p.x - Z.O.x, p.z - Z.O.z, 0)]; return !a || !b || a === b; }
function cheminRp(x, z) { const Z = zonePersoRp(); if (!Z) return []; const p = paysanMesh.position, G = Z.G, c = paysanMesh.userData.cellule, ax = p.x - Z.O.x, az = p.z - Z.O.z, q = bornerG(G, x - Z.O.x, z - Z.O.z, MARGE_PERSO_RP);
  if (ligneG(G, ax, az, q[0], q[1], 0)) return [{ c, x: q[0] + Z.O.x, z: q[1] + Z.O.z }];
  const L = cheminG(G, ax, az, q[0], q[1], 0.25); return L && L.length ? L.map((s) => ({ c, x: s.x + Z.O.x, z: s.z + Z.O.z })) : []; }
function pasRp(e, tx, tz) { /* le prochain point où marche un monstre (ou une invocation) */
  const Z = zoneRp(e.z); if (!Z || !Z.G || e.traverseT > 0 || (e.d && e.d.vole)) return { x: tx, z: tz }; const G = Z.G, ax = e.x - Z.O.x, az = e.z - Z.O.z, bx = tx - Z.O.x, bz = tz - Z.O.z, m = margeRp(e);
  if (ligneG(G, ax, az, bx, bz, m * 0.5)) { e.routeRp = null; return { x: tx, z: tz }; }
  const p = paysanMesh.position; if (Math.hypot(tx - p.x, tz - p.z) < 1.5) { const q = suivreChampRp(Z, ax, az, m); if (q) return { x: q.x + Z.O.x, z: q.z + Z.O.z }; }
  let R = e.routeRp; if (!R || RP.vie > R.t || Math.hypot(R.bx - bx, R.bz - bz) > 1.2 || R.v !== G.version) { const L = cheminG(G, ax, az, bx, bz, Math.max(0.15, m * 0.7)); R = e.routeRp = { L: L || [], bx, bz, t: RP.vie + 0.9 + Math.random() * 0.4, v: G.version }; }
  while (R.L.length && Math.hypot(R.L[0].x - ax, R.L[0].z - az) < 0.4) R.L.shift(); if (!R.L.length) return { x: tx, z: tz }; return { x: R.L[0].x + Z.O.x, z: R.L[0].z + Z.O.z }; }
function rayonRp() { /* le point du sol sous la souris (ray déjà posé) : on descend le rayon jusqu'au relief */
  const Z = zonePersoRp(); if (!Z || !Z.G) return null; const O = ray.ray.origin, D = ray.ray.direction, G = Z.G; if (D.y > -0.05) return null; const y0 = G.hMax + 0.5, y1 = Math.min(-0.5, G.hMin - 0.5), pas = 0.16 / Math.max(0.2, Math.hypot(D.x, D.z));
  for (let t = (y0 - O.y) / D.y; O.y + D.y * t > y1; t += pas) { const x = O.x + D.x * t - Z.O.x, y = O.y + D.y * t, z = O.z + D.z * t - Z.O.z; if (x < G.x0 || z < G.z0 || x > G.x0 + (G.nx - 1) * G.pas || z > G.z0 + (G.nz - 1) * G.pas) continue; if (dG(G, x, z) > -0.7 && y <= hG(G, x, z)) return new T.Vector3(x + Z.O.x, y, z + Z.O.z); }
  const py = paysanMesh.position.y, t = (py - O.y) / D.y; return new T.Vector3(O.x + D.x * t, py, O.z + D.z * t); }
function clicRp(hits) { /* un clic pendant le donjon : un rat se vise, le sol se rejoint */
  if (!RP.E || RP.E.arrivee || RP.E.passage) return; for (const h of hits) { let o = h.object, mid; while (o) { if (o.userData.monstre !== undefined) { mid = o.userData.monstre; break; } o = o.parent; } if (mid !== undefined) { const M = combat.monstres.find((x) => x.id === mid); if (M && M.etat === 'actif') { cibler(mid); return; } } }
  const q = rayonRp(); if (!q) return; combat.ordre = true; combat.tenir = true; arrivee = null; chemin = cheminRp(q.x, q.z); }

/* =====================================================================================================================
   3. L'ÎLE : la charger, la remettre à neuf, sa vie (lampes, vapeurs, ce qui tourne), le wagonnet
   ===================================================================================================================== */
async function chargerIleRp() { if (RP.ile && RP.ile.mode !== RP.mode) { videZoneRp(RP.ile); RP.ile = null; Object.keys(MATIERES_RP).forEach((k) => { MATIERES_RP[k].dispose(); delete MATIERES_RP[k]; }); } if (!RP.ile) RP.ile = await chargerZoneRp('ile', REPAIRE); if (!effets.includes(vieRp)) effets.push(vieRp); return RP.ile; }
function barreGrilleRp(Z, i, fermee) { /* la bande de sol sous une grille : fermée, on n'y passe plus */
  const p = Z.pts['grille_' + i]; if (!p) return; const G = Z.G, larg = (p[4] || 6) / 2 + 0.6, ep = 0.55, ca = Math.cos(p[3] || 0), sa = Math.sin(p[3] || 0);
  for (let k = 0; k < G.n; k++) { const x = xN(G, k) - p[0], z = zN(G, k) - p[2]; if (Math.abs(x) > larg + 1 || Math.abs(z) > larg + 1) continue; const u = x * ca - z * sa, v = x * sa + z * ca; if (Math.abs(u) < larg && Math.abs(v) < ep) G.barre[k] = fermee ? 1 : 0; } }
function remettreIleRp() { const Z = RP.ile; for (let i = 1; i <= 4; i++) { barreGrilleRp(Z, i, true); const m = Z.mobs['grille_' + i]; if (m) { m.visible = true; m.position.copy(m.userData.p0); } } majGrilleRp(Z.G);
  for (let i = 1; i <= 5; i++) { const m = Z.mobs['porte_' + i]; if (m) { m.visible = true; m.position.copy(m.userData.p0); } } Z.g.visible = true; }
/* LE DÉCOR RÉAGIT À SON BOSS (26/12/2026) : un signal allume les maillages « reac_<signal>... » du glb et presse les mobiles qui portent « signal » dans le json (force : combien de fois plus vite) */
function signalRp(nom, duree) { const Z = zonePersoRp(); if (Z) Z.signaux[nom] = Math.max(Z.signaux[nom] || 0, RP.vie + duree); }
const signalOnRp = (Z, nom) => (Z.signaux[nom] || 0) > RP.vie;
function vieRp(dt) {
  if (!rpIci() || !RP.ile) return false; RP.vie += dt; const t = RP.vie, Z = zonePersoRp(); if (!Z || !Z.G) return false; const Vx = VISEE.x - Z.O.x, Vz = VISEE.z - Z.O.z;
  TEMPS_RP.value = t; HALO_K_RP.value = 0.4 + 0.04 * Math.sin(t * 2.1) + 0.02 * Math.sin(t * 7.3); ECH_HALO_RP.value = rendu.domElement.height / 2;
  Z.reac.forEach((R) => { const on = signalOnRp(Z, R.s), k = on ? 0.55 + 0.45 * Math.sin(t * 9) : 0; R.m.visible = on && k > 0.12; });
  Z.mobiles.forEach((M) => { if (M.signal) { const but = signalOnRp(Z, M.signal) ? M.force || 5 : 1; M.presse = (M.presse || 1) + (but - (M.presse || 1)) * Math.min(1, dt * 3); if (M.geste !== 'tourne') M.ph += dt * (M.vitesse || 1) * (M.presse - 1); } const m = M.m, g = M.geste || 'tourne', ax = M.axe || 'y', v = (M.vitesse || 1) * (M.presse || 1), a = M.amplitude != null ? M.amplitude : 0.15; if (g === 'tourne') m.rotation[ax] += dt * v; else if (g === 'balance') m.rotation[ax] = (m.userData.r0 ? m.userData.r0[ax] : 0) + Math.sin(t * (M.vitesse || 1) + M.ph) * a; else if ((g === 'flotte' || g === 'piston') && m.userData.p0) { const k = Math.sin(t * (M.vitesse || 1) + M.ph); m.position.y = m.userData.p0.y + (g === 'piston' ? -Math.abs(k) : k) * a; } });
  Object.values(Z.eaux).forEach((m) => { if (m.userData.y0 == null) m.userData.y0 = m.position.y; if (!m.userData.menee) m.position.y = m.userData.y0 + Math.sin(t * 1.3) * 0.03; });
  Z.gen.forEach((q) => { if ((q.t -= dt) > 0 || Math.abs(q.x - Vx) + Math.abs(q.z - Vz) > 30) return; const x = Z.O.x + q.x, z = Z.O.z + q.z;
    if (q.k === 'vapeur') { q.t = 0.16; emettre(FX_LUM, 1, { x, y: q.y, z, r: 0.15, v: [Math.sin(q.a) * 0.5, 1.1, Math.cos(q.a) * 0.5], dv: 0.25, vie: [1.2, 2.0], taille: [0.4, 1.2], c: ['#d6dfea', '#aebdd0'], a: 0.26, frein: 0.5 }); }
    else if (q.k === 'bulles') { q.t = 0.22; emettre(FX_LUM, 1, { x, y: q.y, z, r: 0.4, v: [0, 0.8, 0], dv: 0.2, vie: [0.7, 1.2], taille: [0.16, 0.06], c: ['#d8ffb0', '#8dff6a'], a: 0.8, frein: 0.3 }); }
    else if (q.k === 'goutte') { q.t = 0.5 + Math.random() * 1.2; emettre(FX_LUM, 1, { x, y: q.y, z, r: 0.05, v: [0, -0.5, 0], vie: [0.7, 0.9], taille: [0.12, 0.09], c: ['#9fe8ff', '#8dff9a'], a: 0.9, grav: 12 }); }
    else { q.t = 0.25 + Math.random() * 0.9; emettre(FX_VIF, 5, { x, y: q.y, z, r: 0.08, dv: 2.4, haut: true, vie: [0.2, 0.45], taille: [0.09, 0.03], c: ['#ffffff', '#ffd27a'], grav: 9, frein: 1 }); } });
  if ((vieRp.sp = (vieRp.sp || 0) - dt) <= 0) { vieRp.sp = 0.12; const x = VISEE.x + (Math.random() - 0.5) * 30, z = VISEE.z + (Math.random() - 0.5) * 30; if (dG(Z.G, x - Z.O.x, z - Z.O.z) > -2) emettre(FX_LUM, 1, { x, y: hauteurRp(x, z) + 0.4 + Math.random() * 3, z, r: 0.1, v: [0.1, 0.14, 0.05], dv: 0.1, vie: [3, 5], taille: [0.1, 0.04], c: RP.mode === 'ambre' ? ['#ffe9a0', '#ffc65a', '#fff6d8'] : ['#54f0dc', '#ffcf8a', '#9fe8ff'], a: 0.5, frein: 0.2 }); } /* (des spores des champignons qui flottent ; du pollen doré sur l'archipel) */
  cacheRp(Z, dt); return false;
}
/* ce qui cache le perso : une pièce « haut » devient transparente, un mur du décor laisse voir le perso à moitié transparent (fantomePerso, 29c) */
/* la silhouette ne dessinait plus que l'ancien perso, invisible (26/12/2026) : les persos refaits sont des objets à part, il leur faut le même calque */
function calquePersoRp(on) { if (!on && !calquePersoRp.on) return; calquePersoRp.on = on; [window.IOP2, window.CRA2, window.OSA2, window.RATON2, window.ENU2, window.SACRI2].forEach((x) => { if (x && x.traverse) x.traverse((o) => { if (on) o.layers.enable(FANTOME.calque); else o.layers.disable(FANTOME.calque); }); }); }
function cacheRp(Z, dt) {
  const p = paysanMesh.position, d = camera.position.clone().sub(VISEE).normalize(), px = p.x - Z.O.x, pz = p.z - Z.O.z, G = Z.G; cacheRp.t = (cacheRp.t || 0) - dt;
  if (cacheRp.t <= 0) { cacheRp.t = 0.15; let vu = false; const L = Math.hypot(d.x, d.z) || 1; for (let s = 0.7; s < 26 && !vu; s += 0.45) { const x = px + d.x / L * s, z = pz + d.z / L * s, y = p.y + 1.1 + d.y / L * s; if (x < G.x0 || z < G.z0 || x > G.x0 + (G.nx - 1) * G.pas || z > G.z0 + (G.nz - 1) * G.pas) break; const k = noeudRp(G, x, z), W = Z.murs; if (Z.relief[k] > y || (W && W.M[k] > y && W.D[W.Q[k]].la())) vu = true; } cacheRp.vu = vu;
    const r = cacheRp.r || (cacheRp.r = new T.Ray()), v = cacheRp.v || (cacheRp.v = new T.Vector3()); r.origin.set(px, p.y + 0.9, pz); r.direction.copy(d); Z.hauts.forEach((H) => { H.cache = H.n ? (H.n[0] * d.x + H.n[1] * d.z) / L < -0.05 : !!r.intersectBox(H.b, v) || H.b.containsPoint(r.origin); }); }
  const ft = !!cacheRp.vu && !(RP.E && RP.E.arrivee); fantomePerso(ft); if (cacheRp.t === 0.15) calquePersoRp(ft);
  Z.hauts.forEach((H) => { const but = H.cache ? (H.n ? 0 : 0.2) : 1; if (H.op === but) return; H.op += Math.sign(but - H.op) * Math.min(Math.abs(but - H.op), dt * 4); if (Math.abs(H.op - but) < 0.01) H.op = but; const pl = H.op >= 0.99;
    H.m.forEach((m) => { if (pl) { if (m.userData.matP) { m.material.dispose(); m.material = m.userData.matP; m.userData.matP = null; } return; } if (!m.userData.matP) { const av = m.material; m.userData.matP = av; m.material = av.clone(); m.material.onBeforeCompile = av.onBeforeCompile; m.material.customProgramCacheKey = av.customProgramCacheKey; m.material.transparent = true; m.material.depthWrite = false; m.renderOrder = 5; } m.material.opacity = H.op * (m.userData.matP.transparent ? m.userData.matP.opacity : 1); }); if (H.mur) H.m.forEach((m) => { m.visible = H.op > 0.02; }); });
}
/* sans fondu : à l'arrivée dans un lieu, les murs qui gênent sont déjà partis */
function cacheNetRp() { const Z = zonePersoRp(); if (!Z || !Z.G) return; cacheRp.t = 0; cacheRp(Z, 99); }
/* les lumières de la caverne : bleu nuit, l'orangé des lanternes de côté ; tout est rendu comme avant en partant */
const LUM_RP = { ciel: '#b9c8f2', sol: '#6d6a8c', k: 0.46, soleil: '#ffe2bd', ks: 0.72, contre: '#6fe6dc', kc: 0.3 };
function lumieresRp(on) {
  const h = scene.children.find((o) => o.isHemisphereLight); if (!h) return;
  if (on) { if (!RP.lum) RP.lum = { h: h.intensity, hc: h.color.clone(), hg: h.groundColor.clone(), s: soleil.intensity, sc: soleil.color.clone(), c: contre.intensity, cc: contre.color.clone() }; const L = (RP.mode === 'ambre' && window.LUM_AMB) || LUM_RP; h.color.set(L.ciel); h.groundColor.set(L.sol); h.intensity = L.k; soleil.color.set(L.soleil); soleil.intensity = L.ks; contre.color.set(L.contre); contre.intensity = L.kc; }
  else if (RP.lum) { const L = RP.lum; h.color.copy(L.hc); h.groundColor.copy(L.hg); h.intensity = L.h; soleil.color.copy(L.sc); soleil.intensity = L.s; contre.color.copy(L.cc); contre.intensity = L.c; RP.lum = null; }
}
function fondRp() { let d = document.getElementById('fond-repaire'); if (d) return d; d = document.createElement('div'); d.id = 'fond-repaire'; d.style.cssText = 'position:fixed;inset:0;pointer-events:none;display:none;background:radial-gradient(ellipse at 50% 42%,#1c2a45 0%,#121b31 46%,#0a1020 100%)'; const c = document.getElementById('ciel'); if (c) c.insertAdjacentElement('afterend', d); else document.body.prepend(d); return d; }
function voileRp() { let v = document.getElementById('voile-repaire'); if (v) return v; v = document.createElement('div'); v.id = 'voile-repaire'; v.style.cssText = 'position:fixed;inset:0;pointer-events:none;z-index:1;display:none;background:radial-gradient(ellipse at 50% 46%,rgba(8,12,28,0) 46%,rgba(8,12,28,.16) 74%,rgba(6,8,22,.42) 100%)'; canvas.insertAdjacentElement('afterend', v); return v; }
/* le passage d'une porte ou d'un tuyau : un fondu, le chargement s'il y en a un (avec son petit texte), puis l'autre côté */
async function passageRp(faire, texte) {
  const E = RP.E; if (!E || E.passage) return; E.passage = true; chemin = []; arrivee = null; let d = document.getElementById('fondu-repaire'); if (!d) { d = document.createElement('div'); d.id = 'fondu-repaire'; d.innerHTML = '<b></b>'; document.body.appendChild(d); }
  d.firstChild.textContent = ''; d.classList.add('on'); const tt = texte ? setTimeout(() => { d.firstChild.textContent = texte; }, 420) : 0; let ok = true; await attendreMs(300);
  try { await faire(); } catch (e) { ok = false; console.warn('repaire, passage', e); }
  clearTimeout(tt); if (RP.E === E) { E.passage = false; if (combat) { combat.tenir = true; combat.ordre = false; combat.invincible = Math.max(combat.invincible || 0, 0.8); } } setTimeout(() => { d.classList.remove('on'); }, 160); return ok;
}
function placerPersoRp(x, z, a) { const u = paysanMesh.userData; if (RP.E) RP.E.rpC = null; const y = hauteurRp(x, z); paysanMesh.position.set(x, y, z); u.y = y; u.charge = false; u.enVol = false; if (a != null) { u.angle = a; paysanMesh.rotation.y = a; } chemin = []; arrivee = null; if (combat) { combat.tenir = true; combat.ordre = false; combat.poursuite = false; combat.cible = null; } VISEE.set(x, y + 0.6, z); placerCamera(); cacheNetRp(); suivreOmbres(); if (typeof poserInvocationRp === 'function') poserInvocationRp(x, z); }

/* =====================================================================================================================
   4. LE DÉPART : la fenêtre, le voyage, le wagonnet qui descend
   ===================================================================================================================== */
function avantRepaire() { const h = avantBataille(), i = h.indexOf('<div class="vg-col"><h4>Défense</h4>'); return i < 0 ? h : h.slice(0, i).replace('class="vg-trois"', 'class="vg-trois rp-deux"').replace('Avant la bataille', 'Avant de descendre') + '</div>'; } /* (ni grange ni arbalète là-bas : la colonne Défense n'a rien à y faire) */
function ouvrirPrepaRepaire() { if (!repaireOuvert() || donjonBientot()) return;
  if (combat) { toast('Finis ou quitte le combat d\'abord.'); return; } const n = niveau(S_.xp), ok = n >= REPAIRE_NIV || MODE_TEST;
  ouvrirModale('repaire-prepa', entete('Le Repaire du Splinterat') + '<p class="hdv-aide">Un wagonnet t\'attend dans la bouche d\'égout. Tout en bas flotte une île arrachée aux égouts d\'une vieille ville : quatre salles à finir, puis le beffroi du Splinterat.</p>' +
    (ok ? '<p class="hdv-aide">🎁 Un coffre par boss, au sol : marche dessus pour le prendre. Il est <b>à toi tout de suite</b>, même si tu perds. Chacun se prend <b>' + COFFRES_SEMAINE.max + ' fois par semaine</b> au plus.</p>' + lignesCoffresRp() + '<p class="hdv-aide">❤ À terre, tu te relèves devant la dernière porte, <b>' + RELEVES_RP + ' fois par descente</b>. Le chef, lui, reprend toute sa vie.</p>' + avantRepaire() : '<p class="hdv-aide"><b>Il faut être au niveau ' + REPAIRE_NIV + '.</b> Tu es au niveau ' + n + '.</p>') +
    '<div class="act-bas"><button class="btn discret" data-fermer>Pas maintenant</button><button class="btn kamas" data-repaire="partir"' + (ok ? '' : ' disabled') + '>' + (typeof boutonGroupeRp === 'function' && ok && boutonGroupeRp() ? 'Descendre seul' : 'Descendre') + '</button>' + (typeof boutonGroupeRp === 'function' && ok ? boutonGroupeRp() : '') + '</div>');
}
async function partirRepaire() {
  if (!repaireOuvert() || donjonBientot()) return; if (combat) { toast('Finis ou quitte le combat d\'abord.'); return; } if (niveau(S_.xp) < REPAIRE_NIV && !MODE_TEST) { toast('Le Repaire du Splinterat s\'ouvre au niveau ' + REPAIRE_NIV + '.', 'alerte'); return; }
  if (lieu !== 'repaire' && !peutPartir('repaire')) return; fermerModale(); if (partirRepaire.enCours) return; partirRepaire.enCours = true;
  try {
    const N = modelesIleRp(0).filter((m) => !MODELES[m]); if (N.length) { toast('Le wagonnet se prépare…', 'or'); try { await chargerSquelettes(N); prechaufferSquelettes(N); } catch (e) { /* (un rat manquant sortira dès qu'il sera là) */ } }
    try { preparerCoffreLabo('chef').catch(() => {}); preparerCoffreLabo('specimen').catch(() => {}); } catch (e) { /* rien */ }
    if (lieu !== 'repaire' && !(await allerSur('repaire'))) { toast('Le wagonnet est coincé, réessaie.', 'alerte'); return; }
    if (combat) return; if (RP.salle) { videZoneRp(RP.salle); RP.salle = null; } remettreIleRp();
    nouveauCombat('repaire', { n: REPAIRE_NIV, attente: 1e9, total: 1, ...potsDeVague() }); lumieresRp(true);
    { const repas = appliquerRepas(); if (repas.length) setTimeout(() => toast('Repas avant la descente : ' + texteRepas(repas) + '.', 'or'), 2600); }
    const E = RP.E = { t: 0, camps: [], salles: [], salle: null, porteQ: null, porteNon: null, gagne: null, potions: POTIONS_RP.n, potionT: -1e9, coffres: [], caches: [], arrivee: true, passage: false, calme: 0, depart: photoGainsLabo(), gagnes: {}, tuyau: true, releves: RELEVES_RP, tombe: 0 };
    combat.tenir = true; preparerCampsRp(E); preparerCachesRp(E); zoom = VOYAGES.repaire.zoom(); cadrer(); ouvrirHudCombat(); majCombatHud(); majPotionRp();
    effets.push((dt) => (RP.E !== E ? true : tickRp(dt))); descendreRp(E); cacheNetRp(); setTimeout(() => { if (RP.E === E) prechargerSalleRp(1); }, 9000);
    toast(TEL_RP() ? 'Les rats arrivent par vagues !' : 'Le Repaire du Splinterat ! Les rats arrivent par vagues : abats-les tous pour ouvrir la porte du quartier.', 'or'); noterVisiteRp();
  } finally { partirRepaire.enCours = false; }
}
function descendreRp(E) { /* le wagonnet arrive par ses rails, le perso debout dedans, puis il saute sur le quai (environ 4 s) */
  const Z = RP.ile, w = Z.mobs.wagonnet, c0 = combat, u = paysanMesh.userData, Q = ptRp(Z, 'quai'), D = ptRp(Z, 'depart') || Q || { x: Z.O.x, y: 0, z: Z.O.z, a: 0 }; let R = listeRp(Z, /^rails_\d+$/); if (Q) R.push(Q);
  const finir = () => { if (w && Q) { w.position.set(Q.x - Z.O.x, Q.y, Q.z - Z.O.z); w.rotation.set(0, Q.a, 0); } if (combat !== c0) return; placerPersoRp(D.x, D.z, D.a); E.arrivee = false; E.calme = E.t + 6; };
  if (R.length < 2) { finir(); return; } const V3 = R.map((q) => new T.Vector3(q.x, q.y, q.z)), C = new T.CatmullRomCurve3(V3, false, 'centripetal'), T1 = 3.4, T2 = 0.6, pt = new T.Vector3(), tg = new T.Vector3(); let t = 0, son0 = 0;
  const poser = (k) => { C.getPointAt(k, pt); C.getTangentAt(Math.min(0.999, k), tg); const a = Math.atan2(tg.x, tg.z); if (w) { w.position.set(pt.x - Z.O.x, pt.y, pt.z - Z.O.z); w.rotation.order = 'YXZ'; w.rotation.set(-Math.atan2(tg.y, Math.hypot(tg.x, tg.z)), a, Math.sin(t * 9) * 0.02 * (1 - k)); } paysanMesh.position.set(pt.x, pt.y + 0.55, pt.z); u.y = pt.y + 0.55; u.angle = a; paysanMesh.rotation.y = a; };
  poser(0); VISEE.copy(paysanMesh.position); placerCamera(); suivreOmbres();
  effets.push((dt) => { if (combat !== c0 || RP.E !== E) return true; t += dt; chemin = []; arrivee = null; combat.invincible = Math.max(combat.invincible || 0, 0.5);
    if (t < T1) { const k = t / T1; poser(1 - Math.pow(1 - k, 2)); if ((son0 -= dt) <= 0) { son0 = 0.09; emettre(FX_VIF, 3, { x: pt.x, y: pt.y + 0.15, z: pt.z, r: 0.4, dv: 2.2, haut: true, vie: [0.2, 0.4], taille: [0.09, 0.03], c: ['#ffffff', '#ffc766'], grav: 8, frein: 1 }); } return false; }
    const k = Math.min(1, (t - T1) / T2); if (!E.pose) { E.pose = true; poser(1); poussiere(pt.x, pt.y, pt.z, 6, 0.8, '#8f98ab'); secousse(0.12, 0.25); }
    paysanMesh.position.set(pt.x + (D.x - pt.x) * k, pt.y + 0.55 * (1 - k) + (D.y - pt.y) * k + Math.sin(Math.PI * k) * 0.9, pt.z + (D.z - pt.z) * k); u.y = paysanMesh.position.y; if (k < 1) return false; finir(); poussiere(D.x, D.y, D.z, 5, 0.6, '#8f98ab'); return true; });
}

/* =====================================================================================================================
   5. LES GROUPES DE RATS DE L'ÎLE : endormis jusqu'à ce que tu approches, ou que l'un d'eux soit blessé
   ===================================================================================================================== */
/* chaque groupe : ses rats, le premier est son meneur ; « ronde » : il marche sur les points ronde_N_1, ronde_N_2... */
/* LES QUARTIERS (26/12/2026, « des éléments de décor qui varient en fonction des rats qu'on affronte », Mathieu) : chaque quartier a SES rats, jamais de mélange au hasard ;
   le décor suit la même liste (DONJON-RATS.md, « Les troupes par quartier » : la tenir à jour avec celle-ci). z : le numéro de la grille qui l'ouvre (0 : dès l'arrivée) */
const QUARTIERS_RP = [
  { nom: 'La ruelle aux conduits', qui: 'les égoutiers', L: ['djRatoutou', 'djCouinelle', 'djBourrelier'] },
  { nom: 'Le marché de la cire', qui: 'le clan blanc', L: ['elPiquede', 'elBoutefeu', 'elAreteur', 'elFourchard', 'elGrillegout'] },
  { nom: 'Les abords de l\'atelier', qui: 'les rats-machines', L: ['elAraignee', 'elPlanerat', 'elCalibrat', 'elVapeurat'] },
  { nom: 'Le quartier de la suie', qui: 'le clan noir', L: ['elPestirat', 'elKamirat'] },
  { nom: 'Le parvis du beffroi', qui: 'les espions du Splinterat', L: ['djGuetteur', 'djFiloucheur', 'djRatapulte'] }];
const CAMPS_RP = [
  { q: 0, pt: 'camp_1', L: ['djRatoutou', 'djRatoutou', 'djCouinelle'] }, { q: 0, pt: 'camp_2', L: ['djBourrelier', 'djCouinelle', 'djCouinelle'] }, { q: 0, ronde: 1, L: ['djRatoutou', 'djRatoutou'] },
  { q: 1, pt: 'camp_3', L: ['elFourchard', 'elAreteur', 'elPiquede', 'elPiquede'] }, { q: 1, pt: 'camp_4', L: ['elGrillegout', 'elBoutefeu', 'elBoutefeu', 'elPiquede'] }, { q: 1, ronde: 2, L: ['elFourchard', 'elPiquede', 'elPiquede'] },
  { q: 2, pt: 'camp_5', L: ['elVapeurat', 'elCalibrat', 'elAraignee'] }, { q: 2, pt: 'camp_6', L: ['elAraignee', 'elAraignee', 'elPlanerat', 'elCalibrat'] }, { q: 2, ronde: 3, L: ['elPlanerat', 'elPlanerat', 'elPlanerat'] },
  { q: 3, pt: 'camp_7', L: ['elPestirat', 'elKamirat', 'elKamirat', 'elKamirat', 'elPestirat', 'elKamirat', 'elPestirat'] },
  { q: 4, pt: 'camp_8', L: ['djGuetteur', 'djFiloucheur', 'djFiloucheur', 'djRatapulte'] }, { q: 4, pt: 'camp_9', L: ['djGuetteur', 'djRatapulte', 'djRatapulte', 'djFiloucheur', 'djFiloucheur'] }];
const VUE_CAMP_RP = 9.5, SORTIE_CAMP_RP = 46;
const typesIleRp = () => [...new Set(CAMPS_RP.flatMap((C) => C.L))];
const modelesIleRp = (q) => [...new Set(CAMPS_RP.filter((C) => q == null || C.q === q).flatMap((C) => C.L).filter((t) => MONSTRES[t]).map((t) => MONSTRES[t].modele))];
function prechargerSalleRp(i) { const D = SALLES_RP[i], N = D ? [...new Set(D.L.map((t) => MONSTRES[t].modele))].filter((m) => !MODELES[m]) : []; if (N.length) chargerSquelettes(N).then(() => prechaufferSquelettes(N)).catch(() => {}); }
async function prechargerQuartierRp(q) { for (const m of modelesIleRp(q)) { if (!RP.E || !combat) return; if (MODELES[m]) continue; try { await chargerSquelettes([m]); prechaufferSquelettes([m]); } catch (e) { /* (il sortira dès qu'il sera là) */ } await attendreMs(250); } } /* (un quartier à la fois, un rat à la fois : pas d'à-coup, et rien des quartiers qu'on n'atteint pas) */
function preparerCampsRp(E) { const Z = RP.ile; CAMPS_RP.forEach((C, k) => { let chem = null, p = null; if (C.ronde) { chem = listeRp(Z, new RegExp('^ronde_' + C.ronde + '_\\d+$')); if (chem.length < 2) return; p = chem[0]; } else p = ptRp(Z, C.pt); if (!p) return;
    let tot = 0; if (chem) for (let i = 1; i < chem.length; i++) tot += Math.hypot(chem[i].x - chem[i - 1].x, chem[i].z - chem[i - 1].z); const L = C.L.filter((t) => MONSTRES[t]); if (!L.length) return; E.camps.push({ k, x: p.x, z: p.z, chem, tot, s: 0, L, sorti: false, actif: false }); combat.total += L.length; }); }
function transmuterRp(o) { o.aggro = true; o.casseur = false; o.d = Object.assign({}, o.d, { grignote: false, casseur: false, bucheron: false, voleur: false }); }
function durcirRp(o) { if (o.d.boss || o.d.repaire) return; o.pvMax = Math.round(o.pvMax * REGLES_RP.vie.rats); o.pv = o.pvMax; o.deg = Math.max(1, Math.round(o.deg * REGLES_RP.coups.rats)); } /* (les rats des vagues tiennent plus longtemps ici : ils sont trois ou quatre, pas trente ; ceux du Repaire l'ont déjà dans leur fiche) */
/* chacun reste de son côté : poussé fort contre une grille fermée (1,1 de large), on ne ressort jamais derrière ; on revient à la dernière place tenue. Les morceaux de sol qui se touchent sont dans G.comp, refaits quand une grille s'ouvre */
const coteRp = (G, x, z) => { const k = pieceRp(G, x, z, 0); return k < 0 ? 0 : G.comp[k]; };
function tenirCoteRp(Z, qui, q, C) { const G = Z.G, O = Z.O, k = coteRp(G, q[0] - O.x, q[1] - O.z); let M = qui.rpC; if (!M || M.Z !== Z) { const c = C ? coteRp(G, C.x - O.x, C.z - O.z) : k; M = qui.rpC = { Z, v: G.version, c, x: k === c ? q[0] : C.x, z: k === c ? q[1] : C.z }; return [M.x, M.z]; }
  if (M.v !== G.version) { M.v = G.version; M.c = coteRp(G, M.x - O.x, M.z - O.z); } if (k !== M.c) return [M.x, M.z]; M.x = q[0]; M.z = q[1]; return q; }
function placeLibreRp(x, z, marge) { const q = bornerRp(x, z, marge); return { x: q[0], z: q[1] }; }
function sortirCampRp(E, C) { C.sorti = true; const c = combat; C.L.forEach((t, i) => { const a = i / C.L.length * Math.PI * 2 + C.k, r = i === 0 ? 0.3 : 1.7 + (i % 2) * 0.9, q = C.chem ? pointRondeRp(C, -i * 2.2) : placeLibreRp(C.x + Math.cos(a) * r, C.z + Math.sin(a) * r, 0.5);
    apparaitre(t, { x: q.x, z: q.z, apres: (o) => { transmuterRp(o); durcirRp(o); o.rpZone = 'ile'; o.campRp = C; o.rangRp = i; o.maison = { x: q.x, z: q.z }; o.y = hauteurRp(q.x, q.z); o.ry = a; o.dep = { x: q.x, y: o.y, z: q.z, friche: true, haut: 0 }; o.t = 0.99; } }); }); void c; }
function pointRondeRp(C, s) { const T2 = 2 * C.tot; let u = ((s % T2) + T2) % T2; const L = C.chem, retour = u > C.tot; if (retour) u = T2 - u; for (let i = 1; i < L.length; i++) { const d = Math.hypot(L[i].x - L[i - 1].x, L[i].z - L[i - 1].z) || 1; if (u <= d || i === L.length - 1) { const f = Math.min(1, u / d); return { x: L[i - 1].x + (L[i].x - L[i - 1].x) * f, z: L[i - 1].z + (L[i].z - L[i - 1].z) * f }; } u -= d; } return { x: L[0].x, z: L[0].z }; }
/* un rat endormi hors de l'image n'est pas dessiné (les squelettes ne sont jamais triés par la carte graphique : 36 rats, 610 000 triangles, dont les deux tiers hors de l'écran) */
const V_VUE_RP = new T.Vector3();
function horsVueRp(o) { if (!o.m || !o.campRp) return; let vu = true; if (auReposRp(o) && o.etat === 'actif') { V_VUE_RP.set(o.x, o.y || 0, o.z).project(camera); vu = HORS_VUE.on ? !horsEcranM(o) : Math.abs(V_VUE_RP.x) < 1.2 && V_VUE_RP.y > -1.45 && V_VUE_RP.y < 1.25; } cacherHorsVue(o, !vu); } /* (29/12/2026 : ses os ne sont plus recalcules non plus, 29c-ile-wabbits.js) */
const auReposRp = (o) => !!o && !!o.campRp && !o.campRp.actif && !(o.pv < o.pvMax);
function rentrerRp(o, dt, v) { const M = o.maison; if (!M) return; const d = Math.hypot(M.x - o.x, M.z - o.z); if (d < 0.05) return; const q = pasRp(o, M.x, M.z), dx = q.x - o.x, dz = q.z - o.z, e = Math.hypot(dx, dz); if (e < 1e-3) return; const pas = Math.min(d, v * dt); o.x += dx / e * pas; o.z += dz / e * pas; o.ry = Math.atan2(dx, dz); o.vRp = pas / Math.max(dt, 1e-3); if (o.geste && !o.geste.coup) o.geste = null; }
/* un rat poussé hors du morceau de sol de son camp (derrière une grille, sur un toit) ne doit jamais barrer la porte pour toujours : au bout de 4 s il est reposé à sa place */
function ramenerRatsRp(C, L) { const Z = RP.ile; if (!Z || !Z.G) return; const cote = (x, z) => coteRp(Z.G, x - Z.O.x, z - Z.O.z), q = C.L0 || (C.L0 = { x: C.x, z: C.z }), k0 = cote(q.x, q.z); if (!k0) return;
  L.forEach((o) => { if (o.etat !== 'actif' || (o.hop || 0) > 0.3 || cote(o.x, o.z) === k0) { o.horsRp = 0; return; } o.horsRp = (o.horsRp || 0) + 1; if (o.horsRp < 4) return; o.horsRp = 0; const M = o.maison && cote(o.maison.x, o.maison.z) === k0 ? o.maison : placeLibreRp(q.x, q.z, 0.5); pouf(o.x, (o.y || 0) + 0.4, o.z, 1); o.x = M.x; o.z = M.z; o.y = hauteurRp(M.x, M.z); o.m.position.set(o.x, o.y, o.z); pouf(o.x, o.y + 0.4, o.z, 1); }); }
function vieCampsRp(E, dt, p) {
  E.camps.forEach((C) => { const d = Math.hypot(p.x - C.x, p.z - C.z);
    if (!C.sorti) { if (d < SORTIE_CAMP_RP) sortirCampRp(E, C); return; }
    const L = combat.monstres.filter((o) => o.campRp === C && o.etat !== 'mort'); if (!L.length) return;
    if (!((C.sureT = (C.sureT || 0) + dt) < 1)) { C.sureT = 0; ramenerRatsRp(C, L); }
    if (!C.actif) { const tete = L.find((o) => o.etat === 'actif') || L[0], vu = L.some((o) => o.etat === 'actif' && (o.pv < o.pvMax || (Math.hypot(o.x - p.x, o.z - p.z) < VUE_CAMP_RP && !(E.calme > E.t) && ligneG(RP.ile.G, o.x - RP.ile.O.x, o.z - RP.ile.O.z, p.x - RP.ile.O.x, p.z - RP.ile.O.z, -0.3))));
      if (vu) { C.actif = true; chiffre('!', new T.Vector3(tete.x, tete.m.position.y + (tete.haut || 2) + 0.7, tete.z), 'gros'); son('vague', null, 2); return; }
      if (C.chem) { C.s += dt * 1.5; L.forEach((o, i) => { o.maison = pointRondeRp(C, C.s - i * 2.2); }); const t0 = pointRondeRp(C, C.s); C.x = t0.x; C.z = t0.z; }
      L.forEach((o) => { if (o.etat !== 'actif') return; o.bloqueT = Math.max(o.bloqueT || 0, 0.25); if (C.chem || Math.hypot(o.maison.x - o.x, o.maison.z - o.z) > 0.4) rentrerRp(o, dt, C.chem ? 2.4 : 3.2); }); } });
}
function dormirIleRp(on) { /* pendant une salle, les rats de l'île ne sont ni dessinés, ni visés, ni calculés ; ceux qui te poursuivaient rentrent chez eux */
  combat.monstres.forEach((o) => { if (o.rpZone !== 'ile') return; if (on) { if (o.etat === 'mort' || o.etatRp) return; o.etatRp = o.etat === 'grimpe' ? 'actif' : o.etat; o.etat = 'dort'; o.m.visible = false; if (o.barre) o.barre.hidden = true; }
    else if (o.etatRp) { o.etat = 'actif'; o.etatRp = null; cacherHorsVue(o, false); o.m.visible = true; o.pv = o.pvMax; o.geste = null; o.bloqueT = 0.4; if (o.maison) { o.x = o.maison.x; o.z = o.maison.z; o.y = hauteurRp(o.x, o.z); o.m.position.set(o.x, o.y, o.z); } if (o.campRp) o.campRp.actif = false; } });
  if (on) { (combat.dangers || []).length = 0; combat.cible = null; }
}

const titreRp = (c) => { if (RP.E && RP.E.ambre) return titreAmbre(RP.E); const E = RP.E, S = E && E.salle ? SALLES_RP[E.salle.i] : null, court = innerWidth < 600; if (S) return S.court && court ? S.court : S.nom; if (!E || (!E.camps.length && !E.flots)) return 'Le Repaire du Splinterat'; const q = quartierRp(E), n = resteQuartierRp(E, q).n; void c; return (court ? 'Quartier' : QUARTIERS_RP[q].nom) + ' : ' + (n ? n + ' rat' + (n > 1 ? 's' : '') : court ? 'vide' : 'la porte est ouverte'); };

/* =====================================================================================================================
   6. LA BOUCLE : la caméra, les groupes, les portes, les raccourcis, les coffres
   ===================================================================================================================== */
function tickRp(dt) {
  const E = RP.E, c = combat; if (!E || !rpIci()) return true; if (!c || c.genre !== 'repaire' || c.fin) return false; E.t += dt; const p = paysanMesh.position, Z = zonePersoRp(); if (!Z || !Z.G) return false;
  suivreCameraRp(E, Z, dt); suivreOmbres(); if (E.passage) return false;
  if (E.arrivee) return false; const enSalle = Z !== RP.ile;
  if (!enSalle) { vieCampsRp(E, dt, p); portesRp(E, p); raccourcisRp(E, p); } else if (typeof tickSalleRp === 'function') tickSalleRp(E, Z, dt, p);
  c.monstres.forEach((o) => { if (o.etat !== 'actif' || o.d.vole || o.horsSolRp) return; const q = tenirCoteRp(Z, o, bornerRp(o.x, o.z, o.traverseT > 0 ? 0 : margeRp(o)), enSalle ? null : o.campRp); o.x = q[0]; o.z = q[1]; });
  if (typeof kitsRp === 'function') kitsRp(E, dt); coffresRp(E, dt, p); return false;
}
/* LE CHEF DE LA SALLE RESTE SOUS LE BANDEAU DU HAUT (29/12/2026 : a la porte, la tete de Vapozerat etait derriere la barre de vie et Rouagerat presque hors de l'ecran) : tant que sa tete passe derriere le bandeau, la vue
   glisse doucement vers lui, sans jamais pousser ton perso sous les boutons des sorts ; elle revient d'elle-meme quand il s'approche */
const V_CHEF_RP = new T.Vector3();
function chefSousBandeauRp(E, p, dt) { const S = E.salle, c = S && S.chef, o = c ? (c.etat === 'actif' && c.m ? c : null) : S && S.phase === 'arrivee' && S.D && S.D.chef && RP.salle ? ptRp(RP.salle, 'boss') : null; let n = E.hautRp || 0; if (!o) { /* (des le fondu de la porte : la place ou il va se poser) */ E.hautRp = Math.max(0, n - dt * 6); return [0, 0]; }
  const h = innerHeight, b = document.getElementById('boss-barre'), bas = b && b.offsetParent ? b.getBoundingClientRect().bottom : 54, haut = 1 - 2 * (bas + 34) / h, tete = V_CHEF_RP.set(o.x, (o.y || 0) + (o.haut || 3), o.z).project(camera).y, moi = V_CHEF_RP.set(p.x, p.y, p.z).project(camera).y;
  if (tete > haut && moi > -0.46) n += dt * 10; else if (tete < haut - 0.14 || moi < -0.54) n -= dt * 5; n = E.hautRp = Math.max(0, Math.min(10, n)); const dx = o.x - p.x, dz = o.z - p.z, d = Math.hypot(dx, dz) || 1; return [dx / d * n, dz / d * n]; }
function suivreCameraRp(E, Z, dt) { if (typeof dg !== 'undefined' && dg.zoomJeu != null) return; const p = paysanMesh.position, S0 = Z !== RP.ile, CV = E.cameraVers, cx = S0 ? Math.max(-6, Math.min(6, (Z.O.x - p.x) * 0.28)) : 0, cz = S0 ? Math.max(-6, Math.min(6, (Z.O.z - p.z) * 0.28)) : 0, [hx, hz] = S0 ? chefSousBandeauRp(E, p, dt) : [0, 0], vx = CV ? CV.x : p.x + cx + hx, vz = CV ? CV.z : p.z + cz + hz, k = Math.min(1, dt * (E.arrivee ? 9 : 4)); VISEE.x += (vx - VISEE.x) * k; VISEE.z += (vz - VISEE.z) * k; const h = E.arrivee ? p.y : hauteurRp(p.x, p.z); VISEE.y += (0.6 + h - VISEE.y) * Math.min(1, dt * (E.arrivee ? 9 : 3)); placerCamera(); }
function portesRp(E, p) {
  for (let i = 1; i <= 5; i++) { const q = ptRp(RP.ile, 'porte_' + i); if (!q) continue; const S = E.salles[i], d = Math.hypot(p.x - q.x, p.z - q.z); if (E.porteNon === i && d > 3) E.porteNon = null; if (S && S.fini) continue; if (i > 1 && !(E.salles[i - 1] && E.salles[i - 1].fini)) continue; const R = resteQuartierRp(E, i - 1); if (!R.n && !(E.vides || (E.vides = {}))[i]) quartierVideRp(E, i, q, d); if (R.n) { if (d < 2.2 && !(E.barreT > E.t)) { E.barreT = E.t + 5; toast('Porte barrée : encore ' + R.n + ' rat' + (R.n > 1 ? 's' : '') + (TEL_RP() ? '' : ' dans le quartier') + '.', 'alerte'); if (R.p && Math.hypot(R.p.x - p.x, R.p.z - p.z) < 34) regarderRp(E, R.p, 1500); } continue; } if (d < 1.7 && E.porteNon !== i && E.porteQ == null && !modaleOuverte) demanderPorteRp(i); } }
/* chaque porte reste barrée tant que les groupes de son quartier (camps et rondes) tiennent debout ; vide, son battant se lève et la caméra le montre */
function resteQuartierRp(E, q) { let n = 0, d0 = 1e9, P = null; const p = paysanMesh.position; E.camps.forEach((C) => { if (CAMPS_RP[C.k].q !== q) return; let k = 0, x = C.x, z = C.z; if (!C.sorti) k = C.L.length; else combat.monstres.forEach((o) => { if (o.campRp === C && o.etat !== 'mort') { k++; x = o.x; z = o.z; } }); if (!k) return; n += k; const d = Math.hypot(x - p.x, z - p.z); if (d < d0) { d0 = d; P = { x, z }; } }); return { n, p: P }; }
const TEL_RP = () => innerWidth < 600; /* (au téléphone, un message tient sur une ligne de 34 lettres) */
const quartierRp = (E) => { let q = 0; while (q < 4 && E.salles[q + 1] && E.salles[q + 1].fini) q++; return q; };
function regarderRp(E, q, ms) { E.cameraVers = { x: q.x, z: q.z }; setTimeout(() => { if (RP.E === E) E.cameraVers = null; }, ms); }
function quartierVideRp(E, i, q, d) { E.vides[i] = true; leverRp(RP.ile.mobs['porte_' + i], 3.5, 1.2); son('quete'); poussiere(q.x, q.y, q.z, 8, 1.2, '#8f98ab'); emettre(FX_LUM, 16, { x: q.x, y: q.y + 1, z: q.z, r: 0.9, v: [0, 1.6, 0], dv: 0.8, vie: [0.6, 1.1], taille: [0.2, 0.05], c: ['#ffcf8a', '#ffffff'], a: 0.9, frein: 0.5 }); toast('Quartier vide : la porte s\'ouvre !', 'or'); if (d > 6 && d < 34) regarderRp(E, q, 1700); }
function demanderPorteRp(i) { const E = RP.E, S = SALLES_RP[i]; if (!E || !S) return; E.porteQ = i; chemin = []; arrivee = null; mettrePause(true, true);
  ouvrirModale('repaire-porte', entete((i === 5 ? '' : 'Porte ' + i + ' : ') + S.nom) + '<p class="hdv-aide">' + S.porte + '</p><p class="hdv-aide"><b>Tu entres ?</b></p><div class="act-bas"><button class="btn discret" data-repaire="porte-non">Pas encore</button><button class="btn kamas" data-repaire="porte-oui">Entrer</button></div>'); }
function repondrePorteRp(oui) { const E = RP.E, i = E ? E.porteQ : null; if (!E || i == null) { fermerModale(); return; } E.porteQ = null; E.porteNon = i; fermerModale(); mettrePause(false); if (oui) entrerSalleRp(i); }
function leverRp(m, haut, duree) { if (!m) return; const y0 = m.position.y; let t = 0; effets.push((dt) => { t += dt; const k = Math.min(1, t / duree); m.position.y = y0 + haut * (1 - Math.pow(1 - k, 2)); return k >= 1 || !m.parent; }); }
function ouvrirGrilleRp(i) { if (QUARTIERS_RP[i]) prechargerQuartierRp(i).then(() => { if (RP.E) prechargerSalleRp(i + 1); }); const Z = RP.ile, m = Z.mobs['grille_' + i]; if (!Z.pts['grille_' + i] && !m) return; barreGrilleRp(Z, i, false); majGrilleRp(Z.G); if (m) { leverRp(m, 3.4, 1.4); const q = new T.Vector3(); m.getWorldPosition(q); poussiere(q.x, q.y, q.z, 8, 1.4, '#8f98ab'); } son('quete'); }
/* les champignons qui font rebondir et le tuyau : des raccourcis */
function raccourcisRp(E, p) {
  const Z = RP.ile, u = paysanMesh.userData; if (u.charge || u.enVol) return;
  for (const q of (E.champi || (E.champi = listeRp(Z, /^champignon_\d+$/)))) { if (Math.hypot(p.x - q.x, p.z - q.z) > 1.15) continue; const V = ptRp(Z, q.nom + '_vers'); if (!V) continue; rebondRp(q, V, Z.mobs[q.nom]); return; }
  const A = ptRp(Z, 'tuyau_a'), B = ptRp(Z, 'tuyau_b'); if (!A || !B) return; const da = Math.hypot(p.x - A.x, p.z - A.z), db = Math.hypot(p.x - B.x, p.z - B.z); if (!E.tuyau) { if (Math.min(da, db) > 2.6) E.tuyau = true; return; }
  const V = da < 1.1 ? B : db < 1.1 ? A : null; if (!V) return; if (!(E.salles[2] && E.salles[2].fini)) { if (!(E.tuyauT > E.t)) { E.tuyauT = E.t + 12; toast('Ce tuyau est encore bouché plus haut.'); } return; } /* (le raccourci ne saute jamais une grille : il s'ouvre avec la deuxième) */ E.tuyau = false; son('quete'); passageRp(async () => { placerPersoRp(V.x, V.z, V.a); poussiere(V.x, V.y, V.z, 6, 0.8, '#8f98ab'); });
}
function rebondRp(q, V, m) { const u = paysanMesh.userData, c0 = combat, p = paysanMesh.position, D = { x: p.x, y: p.y, z: p.z }, L = Math.hypot(V.x - D.x, V.z - D.z), duree = Math.max(0.65, Math.min(1.15, L / 14)), haut = 2.2 + L * 0.12; let t = 0; if (RP.E) RP.E.rpC = null; u.charge = true; u.enVol = true; chemin = []; arrivee = null; u.angle = Math.atan2(V.x - D.x, V.z - D.z); son('gelee'); emettre(FX_LUM, 14, { x: q.x, y: q.y + 0.8, z: q.z, r: 0.7, v: [0, 1.6, 0], dv: 1.2, vie: [0.5, 1.0], taille: [0.2, 0.05], c: ['#54f0dc', '#c9fff6'], a: 0.9, frein: 0.6 });
  effets.push((dt) => { if (combat !== c0) { u.charge = u.enVol = false; if (m) m.scale.set(1, 1, 1); return true; } t += dt; const k = Math.min(1, t / duree); p.set(D.x + (V.x - D.x) * k, D.y + (V.y - D.y) * k + Math.sin(Math.PI * k) * haut, D.z + (V.z - D.z) * k); u.y = p.y; if (m) { const e = Math.exp(-t * 5) * Math.sin(t * 22) * 0.35; m.scale.set(1 - e * 0.5, 1 + e, 1 - e * 0.5); } if (k < 1) return false; u.y = hauteurRp(V.x, V.z); p.y = u.y; u.charge = false; u.enVol = false; if (combat) { combat.tenir = true; combat.ordre = false; } poussiere(p.x, p.y, p.z, 6, 0.8, '#8f98ab'); if (m) { let t2 = 0; effets.push((d2) => { t2 += d2; m.scale.lerp(new T.Vector3(1, 1, 1), Math.min(1, d2 * 8)); return t2 > 0.6; }); } return true; }); }

/* =====================================================================================================================
   7. LES POTIONS DU REPAIRE
   ===================================================================================================================== */
function boirePotionRp() { const E = RP.E, c = combat; if (!E || !c || c.fin || E.arrivee) return; if (E.potions <= 0) { toast('Plus de potion : chaque boss vaincu en rend une.', 'alerte'); return; } if (E.t - E.potionT < POTIONS_RP.recharge) return; if (c.pv >= c.pvMax) { toast('Ta vie est déjà pleine.'); return; }
  E.potions--; E.potionT = E.t; const n = Math.round(c.pvMax * POTIONS_RP.soin); c.pv = Math.min(c.pvMax, c.pv + n); c.st.soins = (c.st.soins || 0) + n; const p = paysanMesh.position; chiffre('+' + fmt(n), new T.Vector3(p.x, p.y + 2.4, p.z), 'soin'); emettre(FX_LUM, 18, { x: p.x, y: p.y + 0.4, z: p.z, r: 0.6, v: [0, 2.2, 0], dv: 0.6, vie: [0.6, 1.1], taille: [0.2, 0.05], c: ['#ffffff', '#8dffb0'], a: 0.9, frein: 0.4 }); son('quete'); majCombatHud(); majPotionRp(); }
function majPotionRp() { let b = document.getElementById('b-potion-repaire'); const E = RP.E, ici = !!(combat && combat.genre === 'repaire' && E && !combat.fin); if (!ici) { if (b) b.hidden = true; return; }
  if (!b) { const cadre = document.querySelector('#combat .combat-perso'); if (!cadre) return; cadre.insertAdjacentHTML('beforeend', '<button class="b-pots pot-labo" id="b-potion-repaire" data-info="Potion de soin : +' + Math.round(POTIONS_RP.soin * 100) + ' % de vie. Une de plus à chaque boss vaincu."><img src="assets/icones/pot-labo.png?v=' + VERSION_MODELES + '" alt=""><b></b><em></em></button>'); b = document.getElementById('b-potion-repaire'); b.addEventListener('click', (e) => { e.stopPropagation(); boirePotionRp(); }); }
  const reste = Math.ceil(POTIONS_RP.recharge - (E.t - E.potionT)); b.hidden = false; b.classList.toggle('vide', E.potions <= 0); b.classList.toggle('attend', reste > 0); b.querySelector('b').textContent = E.potions; b.querySelector('em').textContent = reste > 0 ? reste : ''; }

/* =====================================================================================================================
   8. LES COFFRES : un par boss, 3 fois par semaine chacun, et deux petits coffres cachés sur l'île ; jamais la Prospection
   ===================================================================================================================== */
const COFFRES_RP = { vidange: { nom: 'Coffre de Mère Vidange', teinte: '#7ddc62', rang: 'boss' }, vapozerat: { nom: 'Coffre de Vapozerat', teinte: '#c58cff', rang: 'boss' }, rouagerat: { nom: 'Coffre de Rouagerat', teinte: '#ffb45c', rang: 'boss' }, ecoute: { nom: 'Coffre de la salle d\'écoute', court: 'Salle d\'écoute', teinte: '#54f0dc', rang: 'petit' }, splinterat: { nom: 'Le coffre du Splinterat', teinte: '#5dff8a', rang: 'fin' }, cache1: { nom: 'Petit coffre des égouts', teinte: '#9fb0c8', rang: 'petit' }, cache2: { nom: 'Petit coffre des égouts', teinte: '#9fb0c8', rang: 'petit' } };
/* (chiffres de départ, à valider par Mathieu : un peu au-dessus des coffres du laboratoire, le Repaire s'ouvre au niveau 120) */
const BUTIN_RP = { petit: { kamas: [12000, 45000], res: [3, 8], types: [1, 3], forge: 0.3, parfaite: 0.02, cristal: [0.08, 1, 1] }, boss: { kamas: [35000, 110000], res: [5, 14], types: [2, 3], forge: 0.75, parfaite: 0.1, cristal: [0.18, 1, 1] }, fin: { kamas: [70000, 240000], res: [8, 24], types: [2, 4], forge: 1, parfaite: 0.16, cristal: [0.35, 1, 2], objet: 0.06, objetRare: 0.02 } };
const idCoffreRp = (k) => 'rp:' + k;
function lignesCoffresRp() { return '<div class="rp-coffres">' + ['vidange', 'vapozerat', 'rouagerat', 'ecoute', 'splinterat'].map((k) => { const n = nbPrisLabo(idCoffreRp(k)), r = Math.max(0, COFFRES_SEMAINE.max - n); return '<span class="rp-coffre' + (r ? '' : ' vide') + '"><img src="assets/icones/coffre-rp-' + k + '.png?v=' + VERSION_MODELES + '" alt="">' + (COFFRES_RP[k].court || COFFRES_RP[k].nom.replace(/^(Le )?[Cc]offre (de la |de |des |du )/, '')) + '<b>' + r + ' sur ' + COFFRES_SEMAINE.max + '</b></span>'; }).join('') + '</div>'; }
function poserCoffreRp(E, k, x, z, calme) { const C = COFFRES_RP[k], id = idCoffreRp(k); if (epuiseLabo(id)) { if (!calme) toast('🎁 ' + C.nom + ' : tu l\'as déjà pris ' + COFFRES_SEMAINE.max + ' fois cette semaine. Il revient samedi.', 'or'); return null; }
  const q = placeLibreRp(x, z, 0.8), y = hauteurRp(q.x, q.z), ech = C.rang === 'fin' ? 1.8 : C.rang === 'boss' ? 1.5 : 1.0; let B = null; try { B = coffreLaboIA(C.rang === 'petit' ? 'specimen' : 'chef', C.teinte, ech); } catch (e) { B = null; } if (!B) { try { B = coffreLaboOuverture(C.teinte, ech); } catch (e) { B = null; } }
  const K = { k, C, id, x: q.x, y, z: q.z, t: 0, pris: false, zone: persoEnSalleRp() ? 'salle' : 'ile', g: B ? B.g : new T.Group(), ch: B && B.ch, anim: B && B.anim, ia: !!(B && B.ia), s0: B ? B.g.scale.x || 1 : 1, calme };
  if (B && B.lum && B.lum.parent) B.lum.parent.remove(B.lum); K.g.traverse((o) => { o.raycast = () => {}; if (o.isMesh) { o.castShadow = false; o.receiveShadow = false; } }); const p = paysanMesh.position; K.g.position.set(K.x, K.y, K.z); K.g.rotation.y = calme ? 0.6 : Math.atan2(p.x - K.x, p.z - K.z); K.g.scale.setScalar(0.01);
  K.an = new T.Mesh(new T.RingGeometry(0.8, 1.05, 28), new T.MeshBasicMaterial({ color: C.teinte, transparent: true, opacity: 0.6, depthWrite: false, side: T.DoubleSide })); K.an.rotation.x = -Math.PI / 2; K.an.position.set(K.x, K.y + 0.07, K.z); K.an.renderOrder = 2; K.an.raycast = () => {}; scene.add(K.g); scene.add(K.an); E.coffres.push(K);
  if (!calme) { son('quete'); toast('🎁 ' + C.nom + ' : marche dessus pour le prendre.', 'or'); } return K; }
function retirerCoffreRp(K) { if (K.g) { if (K.ia) { scene.remove(K.g); K.g.traverse((q) => [].concat(q.material || []).forEach((m) => m && m.dispose && m.dispose())); } else jeter(K.g); } if (K.an) jeter(K.an); K.g = K.an = null; }
function prendreCoffreRp(K, calme) { if (K.pris) return; K.pris = true; K.t = 0; const n = compterPrisLabo(K.id); rangerCoffre(K.C.rang === 'fin' ? 'finRp' : 'bossRp', { k: K.k }, true); const E = RP.E; if (E) E.gagnes[K.C.nom] = (E.gagnes[K.C.nom] || 0) + 1; try { sauver(); } catch (e) { /* rien */ } if (calme) return;
  son('quete'); chiffre('✓ ' + K.C.nom + ' ramassé !', new T.Vector3(K.x, K.y + 2.6, K.z), 'butin'); toast('🎁 ' + K.C.nom + ' : dans ton sac (Perso), ' + n + ' sur ' + COFFRES_SEMAINE.max + ' cette semaine.', 'or'); try { pouf(K.x, K.y, K.z, 2.4, K.C.teinte); } catch (e) { /* rien */ } }
function preparerCachesRp(E) { [1, 2].forEach((i) => { const q = ptRp(RP.ile, 'cache_' + i); if (q) poserCoffreRp(E, 'cache' + i, q.x, q.z, true); }); }
function coffresRp(E, dt, p) { const enSalle = persoEnSalleRp(); for (let i = E.coffres.length - 1; i >= 0; i--) { const K = E.coffres[i]; if (!K.g) { E.coffres.splice(i, 1); continue; } const la = (K.zone === 'salle') === enSalle; K.g.visible = K.an.visible = la; if (!la) continue; K.t += dt; if (K.anim) { try { K.anim(dt); } catch (e) { /* rien */ } }
    if (K.pris) { const D = 0.45, V = 0.5; if (K.ch) K.ch.rotation.x = -1.9 * Math.min(1, K.t / 0.4); K.an.material.opacity = Math.max(0, 0.6 - K.t); if (K.t > D) { const u = Math.min(1, (K.t - D) / V), a = u * u; K.g.position.set(K.x + (p.x - K.x) * a, K.y + 0.35 + (p.y + 0.85 - K.y) * a + Math.sin(u * Math.PI) * 0.9, K.z + (p.z - K.z) * a); K.g.scale.setScalar(K.s0 * Math.max(0.05, 1 - 0.8 * a)); K.g.rotation.y += dt * 10; if (u >= 1) { son('kamas'); retirerCoffreRp(K); E.coffres.splice(i, 1); } } continue; }
    const k = Math.min(1, K.t / 0.45); K.g.scale.setScalar(K.s0 * Math.max(0.01, 1 - Math.pow(1 - k, 3))); K.g.position.y = K.y + (k < 1 ? Math.sin(k * Math.PI) * 0.7 : 0); K.an.material.opacity = 0.4 + 0.25 * Math.sin(K.t * 4); if (K.t > 0.6 && Math.hypot(p.x - K.x, p.z - K.z) < 1.6 && Math.abs(p.y - K.y) < 2.5) prendreCoffreRp(K); } }
function ramasserTousRp(E) { E.coffres.forEach((K) => { if (!K.pris && !/^cache/.test(K.k)) prendreCoffreRp(K, true); retirerCoffreRp(K); }); E.coffres.length = 0; }

/* =====================================================================================================================
   9. LA FIN : le bilan, le retour, la mémoire rendue
   ===================================================================================================================== */
function etatRp() { return S_.repaire || (S_.repaire = { visites: 0, victoires: 0, meilleur: null }); }
function noterVisiteRp() { etatRp().visites++; try { sauver(); } catch (e) { /* rien */ } }
/* À TERRE, MAIS PAS FINI (26/12/2026, proposé, à trancher par Mathieu) : deux fois par descente, on se relève devant la dernière porte ouverte, toute la vie rendue ; le chef et les rats encore debout
   reprennent la leur (sans quoi une seule chute au beffroi ferait refaire dix minutes de route). La troisième chute finit la descente. */
const RELEVES_RP = 2;
function releverRp() { const E = RP.E, c = combat; if (!E || !c || c.fin) return false; if (E.passage || E.arrivee) { c.pv = Math.max(1, c.pv); return true; } const S = E.salle, finie = S && S.phase === 'finie'; if (finie) { c.pv = c.pvMax; c.invincible = 5; sortirSalleRp(); return true; } if (!(E.releves > 0)) return false;
  E.releves--; E.tombe++; c.pv = 1; c.invincible = 30; let i = S ? S.i : 0; if (!S) for (let k = 1; k <= 5; k++) if (E.salles[k] && E.salles[k].fini) i = k; const p0 = paysanMesh.position; chiffre('À terre !', new T.Vector3(p0.x, p0.y + 2.3, p0.z), 'gros'); son('defaite');
  passageRp(async () => { if (S) fermerSalleRp(); else dormirIleRp(true); dormirIleRp(false); (c.dangers || []).length = 0; c.marqueRp = 0; c.vase = 0; const q = (i && ptRp(RP.ile, 'porte_' + i)) || ptRp(RP.ile, 'depart'), b = i ? placeLibreRp(q.x - Math.sin(q.a) * 1.7, q.z - Math.cos(q.a) * 1.7, 0.3) : q; placerPersoRp(b.x, b.z, i ? q.a + Math.PI : q.a); c.pv = c.pvMax; if (E.potions < 1) E.potions = 1; majPotionRp(); majCombatHud(); E.calme = E.t + 6; E.porteNon = i || null; montrerIles(); await attendreMs(500); dormirIleRp(true); dormirIleRp(false); }, 'Tu te relèves…') /* (une deuxième fois : une flèche encore en vol réveillait le groupe) */
    .then(() => { if (RP.E !== E || combat !== c || c.fin) return; c.invincible = 3; toast(E.releves ? (TEL_RP() ? 'Relevé ! Encore ' + E.releves + ' fois.' : 'Te voilà debout devant la porte, toute ta vie rendue. Tu peux encore te relever ' + E.releves + ' fois.') : TEL_RP() ? 'Relevé pour la dernière fois !' : 'Te voilà debout, pour la dernière fois : la prochaine chute finit la descente.', 'or'); }); return true; }
function finRepaire(gagne, fuite) {
  const c = combat, E = RP.E; if (!c || c.fin || c.genre !== 'repaire' || !E) return; ramasserTousRp(E); if (typeof fermerSalleRp === 'function') fermerSalleRp(true); nettoyerCombat(c, true); RP.E = null; if (RP.ile) RP.ile.g.visible = rpIci() && !RP.salle; majPotionRp(); const u = paysanMesh.userData; u.charge = u.enVol = false; calquePersoRp(false); if (typeof fantomePerso === 'function') fantomePerso(false);
  const m = Math.floor(E.t / 60), s = Math.round(E.t % 60), n = E.salles.filter((x) => x && x.fini).length, R = etatRp(); if (gagne) { R.victoires++; if (R.meilleur == null || E.t < R.meilleur) R.meilleur = Math.round(E.t); try { sauver(); } catch (e) { /* rien */ } confettis(60); } son(gagne ? 'victoire' : 'defaite');
  const L = Object.entries(E.gagnes); ouvrirModale('repaire-fin', entete(gagne ? 'Le Splinterat est tombé !' : fuite ? 'Tu quittes le Repaire' : 'À terre !') + '<div class="recap-combat">' + ligneRecap('cadence', 'Temps', (m ? m + ' min ' : '') + s + ' s') + ligneRecap('renfort', 'Salles finies', n + ' sur 5') + ligneRecap('renfort', 'Rats abattus', c.st.tues) + ligneRecap('degats', 'Tes dégâts', fmt(Math.round(c.st.inflige))) + ligneRecap('vita', 'Dégâts reçus', fmt(Math.round(c.st.recus))) + (E.tombe ? ligneRecap('vita', 'Relevé', E.tombe + ' fois') : '') + (gagne && R.meilleur != null ? ligneRecap('couronne', 'Ton meilleur temps', Math.floor(R.meilleur / 60) + ' min ' + (R.meilleur % 60) + ' s') : '') + '</div>' + detailCombat(c) +
    '<p class="hdv-aide">' + (L.length ? '🎁 Dans ton sac (Perso) : ' + L.map(([k, q]) => k + (q > 1 ? ' ×' + q : '')).join(', ') + '.' : 'Aucun coffre cette fois.') + '</p><div class="act-bas"><button class="btn discret" data-repaire="rentrer">Rentrer à la ferme</button><button class="btn kamas" data-repaire="partir">Recommencer</button></div>');
}
/* LA MEMOIRE DU REPAIRE (29/12/2026, « je veux pas que ca bouffe trop de memoire », Mathieu) : un quartier fini et sa salle quittee, leurs rats ne servent plus : rendus, sauf ceux que la suite
   ressort. Au retour, les rats des vagues restent seulement si la prochaine vague les demande. Un rat qui manquerait se recharge tout seul (apparaitre) */
const modelesTypesRp = (L) => [...new Set(L.flat(3).filter((t) => MONSTRES[t]).map((t) => (typeof modeleRp === 'function' && modeleRp(t)) || MONSTRES[t].modele))];
const modelesSalleRp = (i) => { const D = SALLES_RP[i]; return D ? modelesTypesRp([D.L, typeof RENFORTS_RP !== 'undefined' && RENFORTS_RP[i] ? RENFORTS_RP[i].L : [], i === 1 && typeof EPREUVES_RP !== 'undefined' ? EPREUVES_RP.crue.rats : []]) : []; };
function rendreRatsRp(noms) { const vifs = new Set(); if (combat) combat.monstres.forEach((o) => { if (o.d) vifs.add(o.d.modele); if (o.modele) vifs.add(o.modele); }); const N = [...new Set(noms)].filter((n) => MODELES[n] && MODELES[n].userData && MODELES[n].userData.squelette && !SQ_EN_COURS[n] && !vifs.has(n)), M = N.map((n) => MODELES[n]); if (!N.length) return 0;
  N.forEach((n) => { delete MODELES[n]; }); const G = ressourcesGardees([]); M.forEach((x) => jeterTout(x, G)); MEMOIRE.rats = (MEMOIRE.rats || 0) + N.length; return N.length; }
function allegerRp(i) { const E = RP.E; if (!E || !rpIci() || !combat) return 0; const suite = new Set(); for (let k = 1; k <= 5; k++) if (!(E.salles[k] && E.salles[k].fini)) { modelesSalleRp(k).forEach((n) => suite.add(n)); modelesIleRp(k - 1).forEach((n) => suite.add(n)); } return rendreRatsRp(modelesSalleRp(i).concat(modelesIleRp(i - 1)).filter((n) => !suite.has(n))); }
function modelesVagueRp() { try { const n = vagueCourante(), S = new Set(); [].concat(compoTotale(n).map(([t]) => t), (PHASES_BOSS[n] || []).flatMap((p) => p.L.map(([t]) => t))).forEach((t) => { const d = MONSTRES[t]; if (d) [t].concat(d.renforts || [], (d.invoque && d.invoque.types) || []).forEach((x) => { if (MONSTRES[x]) S.add(MONSTRES[x].modele); }); }); return S; } catch (e) { return null; } }
function viderRepaire() { if (rpIci() || (combat && combat.genre === 'repaire') || !(RP.ile || RP.salle)) return false; videZoneRp(RP.salle); videZoneRp(RP.ile); RP.salle = RP.ile = null; RP.E = null; const i = effets.indexOf(vieRp); if (i >= 0) effets.splice(i, 1);
  Object.keys(MATIERES_RP).forEach((k) => { MATIERES_RP[k].dispose(); delete MATIERES_RP[k]; });
  /* les rats du Repaire (les six, les trois chefs, le Splinterat) ne servent qu'ici : leurs squelettes partent aussi */
  try { const N = modelesPropresRp().filter((n) => MODELES[n] && !SQ_EN_COURS[n]), M = N.map((n) => MODELES[n]); N.forEach((n) => { delete MODELES[n]; }); const G = ressourcesGardees([]); M.forEach((x) => jeterTout(x, G)); } catch (e) { console.warn('vider les rats du repaire', e); } try { const V = modelesVagueRp(); if (V) rendreRatsRp([1, 2, 3, 4, 5].flatMap((k) => modelesSalleRp(k).concat(modelesIleRp(k - 1))).filter((n) => !V.has(n))); } catch (e) { console.warn('rats des vagues', e); } MEMOIRE.vides++; return true; }

/* =====================================================================================================================
   10. BRANCHER LE TOUT (seulement avec le palier 12)
   ===================================================================================================================== */
if (repaireOuvert()) {
  VOYAGES.repaire = { centre: REPAIRE, charger: () => chargerIleRp(), zoom: () => 1.0 };
  { const f0 = montrerIles; montrerIles = function () { const r = f0.apply(this, arguments), la = rpIci(); if (typeof groupeRp === 'function' && groupeRp() && RP.E) { const s = persoEnSalleRp(); if (RP.ile) RP.ile.g.visible = la && !s; if (RP.salle) RP.salle.g.visible = la && s; } else { if (RP.ile) RP.ile.g.visible = la && !(RP.E && RP.E.salle) && !(RP.salle && !RP.E); if (RP.salle) RP.salle.g.visible = la; } fondRp().style.display = la ? 'block' : 'none'; voileRp().style.display = la ? 'block' : 'none'; if (!la) lumieresRp(false); return r; }; }
  { const f0 = partirRepaire; partirRepaire = async function () { const r = await f0.apply(this, arguments); if (rpIci()) setTimeout(() => { try { endormirFerme(); } catch (e) { console.warn('la ferme dort', e); } }, 4500); return r; }; } /* (la descente du wagonnet finie) */
  { const f0 = cadrer; cadrer = function () { if (rpIci() && zoom < 0.6) zoom = 0.6; return f0.apply(this, arguments); }; }
  { const f0 = hauteurSol; hauteurSol = function (x, z) { return rpIci() ? hauteurRp(x, z, RP.entite) : f0.apply(this, arguments); }; }
  { const f0 = pointSol; pointSol = function (ev) { if (!rpIci()) return f0.apply(this, arguments); souris.set((ev.clientX / innerWidth) * 2 - 1, -(ev.clientY / innerHeight) * 2 + 1); ray.setFromCamera(souris, camera); return rayonRp(); }; }
  { const f0 = ligneLibre; ligneLibre = function (a, b) { if (!rpIci()) return f0.apply(this, arguments); const Z = zoneRp(a.z); return !Z || !Z.G || ligneG(Z.G, a.x - Z.O.x, a.z - Z.O.z, b.x - Z.O.x, b.z - Z.O.z, 0); }; }
  { const f0 = prochainPas; prochainPas = function (e, x, z) { return rpIci() ? pasRp(e, x, z) : f0.apply(this, arguments); }; }
  { const f0 = dgLibre; dgLibre = function (x0, z0, x, z) { if (!rpIci()) return f0.apply(this, arguments); const q = bornerRp(x, z); return { x: q[0], z: q[1] }; }; }
  { const f0 = marcher; marcher = function (dt) { if (!rpIci()) return f0.apply(this, arguments); if (RP.E && RP.E.passage) { chemin = []; return; } const p = paysanMesh.position, u = paysanMesh.userData, x0 = p.x, z0 = p.z, but = chemin[0], r = f0.apply(this, arguments); if (u.charge || u.enVol || (RP.E && RP.E.arrivee)) return r;
      { const Er = RP.E, Zr = zonePersoRp(); let q = bornerRp(p.x, p.z); if (Er && Zr && Zr.G && !Er.arrivee && !Er.passage) q = tenirCoteRp(Zr, Er, q); if (Math.abs(q[0] - p.x) + Math.abs(q[1] - p.z) > 1e-4) { p.x = q[0]; p.z = q[1]; u.y = hauteurRp(p.x, p.z); } } /* (même immobile : poussé, attiré ou réapparu hors du sol, il y revient) */
      if (p.x !== x0 || p.z !== z0) { if (but && chemin[0] === but && Math.hypot(p.x - x0, p.z - z0) < 0.01) { u.buteRp = (u.buteRp || 0) + dt; if (u.buteRp > 0.3) { chemin.shift(); u.buteRp = 0; } } else u.buteRp = 0; } return r; }; }
  /* un rat à la fois : la hauteur du sol sous ses pieds, son ombre couchée sur la pente, ses jambes à la vraie vitesse, sa vraie taille */
  { const f0 = majMonstre; majMonstre = function (mo) { if (!rpIci() || !combat || combat.genre !== 'repaire') return f0.apply(this, arguments); if (mo.etat === 'dort') return; RP.entite = mo; try { return f0.apply(this, arguments); } finally { RP.entite = null; try { ombrePenteRp(mo); horsVueRp(mo); } catch (e) { /* rien */ } } }; }
  { const f0 = majSquelette; majSquelette = function (mo, v, dt) { if (!rpIci()) return f0.apply(this, arguments); const now = performance.now(), q = mo.precV; if (q) { const e = (now - q.t) / 1000; if (e > 0.004 && e < 0.35) { const d = Math.hypot(mo.x - q.x, mo.z - q.z) / e; mo.vReel = mo.vReel == null ? d : mo.vReel * 0.55 + d * 0.45; } } mo.precV = { x: mo.x, z: mo.z, t: now }; if (mo.vRp > 0) { v = Math.max(v || 0, mo.vRp); mo.vRp = 0; } if (mo.vReel > 0.45 && mo.vReel < 16 && !((mo.hop || 0) > 0.3) && !mo.geste) v = Math.max(v || 0, mo.vReel);
      if (mo.campRp && !mo.campRp.actif && Math.abs(mo.x - VISEE.x) + Math.abs(mo.z - VISEE.z) > 28) { mo.sqAcc = (mo.sqAcc || 0) + dt; mo.sqN = (mo.sqN || 0) + 1; if (mo.sqN % 4) return; const a = mo.sqAcc; mo.sqAcc = 0; return f0.call(this, mo, v, a); }
      if (mo.sqAcc) { dt += mo.sqAcc; mo.sqAcc = 0; } const r = f0.call(this, mo, v, dt); try { if (mo.m && mo.etat === 'actif' && !mo.d.boss && mo.m.userData.anim && mo.ecraseT == null && mo.hautEch == null && (mo.nSqH = (mo.nSqH || 0) + 1) >= 3) mesurerHautMutant(mo); } catch (e) { /* rien */ } return r; }; }
  { const f0 = majCombat; majCombat = function () { const r = f0.apply(this, arguments); if (rpIci()) try { anneauPenteRp(); } catch (e) { /* rien */ } return r; }; }
  { const f0 = plusProcheMonstre; plusProcheMonstre = function (p) { if (!rpIci() || !combat || !paysanMesh || p === paysanMesh.position) return f0.apply(this, arguments); const M = combat.monstres, T0 = M.filter((o) => !auReposRp(o)); if (T0.length === M.length) return f0.apply(this, arguments); combat.monstres = T0; try { return f0.apply(this, arguments); } finally { combat.monstres = M; } }; } /* (les invocations laissent tranquilles les groupes endormis) */
  { const f0 = persoATerre; persoATerre = function () { const c = combat; if (!c || c.genre !== 'repaire') return f0.apply(this, arguments); if (c.resuT > 0) return; if (typeof resurrectionIop === 'function' && resurrectionIop()) return; if (typeof groupeRp === 'function' && groupeRp() && multiCombat()) { if (RP.E && (RP.E.passage || RP.E.arrivee)) { c.pv = Math.max(1, c.pv); return; } if (RP.E) RP.E.aTerreM = true; return f0.apply(this, arguments); } if (releverRp()) return; finRepaire(false); }; }
  { const f0 = finVague; finVague = function (gagne, fuite) { if (fuite && combat && !combat.fin && combat.genre === 'repaire') { finRepaire(false, true); return; } return f0.apply(this, arguments); }; }
  { const f0 = butin; butin = function (mo) { if (combat && combat.genre === 'repaire' && mo && mo.d && (mo.d.boss || mo.sansButin)) return; const c = combat; if (!c || c.genre !== 'repaire') return f0.apply(this, arguments); const s0 = c.sansObjets; if (Math.random() < 0.5) c.sansObjets = true; try { return f0.apply(this, arguments); } finally { c.sansObjets = s0; } }; } /* (les chefs : tout est dans leur coffre ; les autres : deux fois moins de pièces d'équipement qu'en vague, comme au labo) */
  { const f0 = viderLieux; viderLieux = function () { const R = f0.apply(this, arguments); if (!VOYAGE.depart) try { R.repaire = viderRepaire(); } catch (e) { console.warn('vider repaire', e); } return R; }; }
  { const f0 = rafraichirAvantCombat; rafraichirAvantCombat = function () { if (modaleOuverte === 'repaire-prepa') { ouvrirPrepaRepaire(); return; } return f0.apply(this, arguments); }; }
  { const f0 = fermerModale; fermerModale = function () { const m = modaleOuverte, E = RP.E, r = f0.apply(this, arguments); if (m === 'repaire-porte' && E && E.porteQ != null) { E.porteNon = E.porteQ; E.porteQ = null; mettrePause(false); } if (m === 'repaire-fin' && rpIci() && !combat && !partirRepaire.clic && !VOYAGE.retour) setTimeout(() => { if (rpIci() && !combat && !partirRepaire.enCours) rentrerFerme(); }, 60); return r; }; }
  { const f0 = ouvrirMontgolfiere; ouvrirMontgolfiere = function () { const r = f0.apply(this, arguments), L = document.querySelector('.cv-iles'); if (L && S_.montgolfiere && !L.querySelector('[data-repaire]')) { const n = niveau(S_.xp), b = L.querySelector('.cv-ile.brume'), h = '<div class="cv-ile"><span class="cv-img"><img src="assets/icones/ile-repaire.png?v=' + VERSION_MODELES + '" alt="" onerror="this.remove()"></span><div class="cv-txt"><b>Le Repaire du Splinterat</b><p>Une île d\'égouts qui flotte sous terre, cinq salles, et le rat qui a trahi les deux clans. On y descend en wagonnet.</p><div class="cv-puces"><span class="puce ' + (n >= REPAIRE_NIV ? 'bonne' : 'mauvaise') + '">niveau ' + REPAIRE_NIV + '</span><span class="puce">seul ou à plusieurs</span></div></div><div class="cv-act"><button class="btn kamas" data-repaire="prepa"' + (donjonsNeufsIci() ? '>Y aller' : ' disabled>Arrive bientôt') + '</button></div></div>'; if (b) b.insertAdjacentHTML('beforebegin', h); else L.insertAdjacentHTML('beforeend', h); } return r; }; }
  document.addEventListener('click', (e) => { const b = e.target.closest && e.target.closest('[data-repaire]'); if (!b || b.disabled) return; const a = b.dataset.repaire; if (a === 'prepa') ouvrirPrepaRepaire(); else if (a === 'partir') { partirRepaire.clic = true; try { partirRepaire(); } finally { partirRepaire.clic = false; } } else if (a === 'porte-oui') repondrePorteRp(true); else if (a === 'porte-non') repondrePorteRp(false); else if (a === 'rentrer') rentrerFerme(); });
  /* la bouche d'égout de la ferme : sur la case libre la plus proche de la montgolfière, elle ne bloque rien ; on la touche pour descendre */
  setInterval(() => { try { majTrappeRp(); } catch (e) { /* rien */ } }, 1500);
  { const f0 = bandeauTest; bandeauTest = function () { const r = f0.apply(this, arguments), b = document.getElementById('bandeau-test'); if (b && !b.querySelector('[data-repaire]')) b.insertAdjacentHTML('beforeend', '<button class="btn mini" data-repaire="prepa">Repaire du Splinterat</button>'); return r; }; }
  /* toucher une silhouette de la fumée : on y court (les tirs automatiques ne la voient pas) */
  { const f0 = cibler; cibler = function (id) { const S = RP.E && RP.E.salle; if (S && S.v && S.v.fumee && combat) { const o = combat.monstres.find((x) => x.id === id && x.etat === 'actif' && x.fume > 0); if (o) { combat.ordre = false; chemin = cheminRp(o.x, o.z); return; } } return f0.apply(this, arguments); }; }
  setInterval(() => { try { if (combat && combat.genre === 'repaire') majPotionRp(); else { const b = document.getElementById('b-potion-repaire'); if (b && !b.hidden) b.hidden = true; } } catch (e) { /* rien */ } }, 400);
  COFFRES_SAC.bossRp = { titre: (d) => (COFFRES_RP[d && d.k] || COFFRES_RP.cache1).nom, rar: (d) => ((COFFRES_RP[d && d.k] || {}).rang === 'boss' ? 'epique' : 'rare'), image: () => 'coffre-labo-chef', ouvrir: (d, fin) => { const C = COFFRES_RP[d && d.k] || COFFRES_RP.cache1, cartes = tirerButinCoffre(BUTIN_RP[C.rang === 'boss' ? 'boss' : 'petit'], {}); sauver(); rendreHaut(); rendreGrange(); montrerCoffreLabo(C.teinte, C.rang === 'boss' ? 1.15 : 1, C.nom, 'Le Repaire du Splinterat', cartes, fin); } };
  COFFRES_SAC.finRp = { titre: () => COFFRES_RP.splinterat.nom, rar: () => 'legendaire', image: () => 'coffre-labo-fin', ouvrir: (d, fin) => { const cartes = tirerButinCoffre(BUTIN_RP.fin, {}); sauver(); rendreHaut(); rendreGrange(); montrerCoffreLabo(COFFRES_RP.splinterat.teinte, 1.3, COFFRES_RP.splinterat.nom, 'Ses lunettes se sont éteintes', cartes, fin); } };
  { const st = document.createElement('style'); st.textContent = '#fondu-repaire{position:fixed;inset:0;background:#070b16;opacity:0;pointer-events:none;transition:opacity .28s;z-index:60;display:grid;place-items:center}#fondu-repaire.on{opacity:1}#fondu-repaire b{font:400 1.15rem var(--f-titre);color:#ffe7a6;text-align:center;padding:0 24px}'
    + '.vg-trois.rp-deux{grid-template-columns:1fr 1fr}@media (max-width:420px){.vg-trois.rp-deux{grid-template-columns:1fr}}.rp-coffres{display:flex;flex-wrap:wrap;gap:6px;margin:8px 0 10px}.rp-coffre{display:inline-flex;align-items:center;gap:6px;padding:5px 9px;border-radius:9px;border:2px solid var(--bord);background:rgba(0,0,0,.22);font-size:.86rem}.rp-coffre i{width:11px;height:11px;border-radius:50%;box-shadow:0 0 6px currentColor}.rp-coffre img{width:40px;height:40px;object-fit:contain;margin:-5px 0 -5px -4px}.rp-coffre b{color:var(--or);white-space:nowrap}.rp-coffre.vide{opacity:.55}'; document.head.appendChild(st); }
}
const TRAPPE_RP = { m: null, id: null, enCours: false, vap: 0 };
/* la case libre la plus proche de la montgolfière qu'aucun bâtiment ne cache : chaque case occupée entre elle et la caméra (vue de départ, en diagonale) la fait reculer dans la liste */
function caseTrappeRp() { const plein = new Set(), cle = (x, z) => Math.round(x / S) + '_' + Math.round(z / S); const L = []; S_.cases.forEach((c) => { const q = posCase(c); if (!PASSABLE[c.type]) plein.add(cle(q.x, q.z)); if (c.type === 'libre') L.push({ c, q }); });
  const cache = (q) => { let n = 0; for (let k = 1; k <= 4; k++) for (const [i, j] of [[k, k], [k, k - 1], [k - 1, k]]) if (plein.has(cle(q.x + i * S, q.z + j * S))) n += i === j ? 1.4 : 0.8; return n; };
  if (L.length < 4) return null; /* (une ferme pleine : pas de bouche d'égout, on descend par la carte des vents) */
  L.forEach((o) => { o.n = Math.hypot(o.q.x - POS_MONTGOLFIERE.x, o.q.z - POS_MONTGOLFIERE.z) / S + cache(o.q) * 1.6; }); return L.sort((a, b) => a.n - b.n)[0]; }
function majTrappeRp() { const la = donjonsNeufsIci() && lieu === 'ferme' && !VOYAGE.depart && (niveau(S_.xp) >= REPAIRE_NIV || MODE_TEST) && !!(S_ && S_.cases) && !!S_.montgolfiere; if (!la || (combat && !TRAPPE_RP.m)) { if (TRAPPE_RP.m && lieu !== 'ferme') TRAPPE_RP.m.visible = false; return; }
  if (!TRAPPE_RP.m) { if (TRAPPE_RP.enCours) return; TRAPPE_RP.enCours = true; const v = '.glb?v=' + VERSION_MODELES; Promise.all(['trappeRats', 'trappeGrille'].map((n, i) => MODELES[n] || chargerGlb('assets/modeles/jeu/' + ['trappe-rats', 'trappe-grille'][i] + v).then((g) => (MODELES[n] = MODELES[n] || habillerSalle(g, 'meubles'))))).then(([a, b]) => { const g = new T.Group(), c = a.clone(true), d = b.clone(true); c.position.set(0, 0, 0); d.position.set(0, 0.02, 0); d.rotation.set(0, 0.35, 0); g.add(c, d); const h = new T.Mesh(new T.CircleGeometry(1.0, 28), new T.MeshBasicMaterial({ color: '#7dff8a', transparent: true, opacity: 0.16, depthWrite: false, blending: T.AdditiveBlending })); h.rotation.x = -Math.PI / 2; h.position.y = 0.05; h.renderOrder = 2; g.add(h); g.userData.lueur = h; g.traverse((o) => { o.userData.repaireRp = true; }); TRAPPE_RP.m = g; TRAPPE_RP.id = null; g.visible = false; scene.add(g); majTrappeRp(); }).catch(() => { TRAPPE_RP.enCours = false; }); return; }
  const g = TRAPPE_RP.m, c0 = S_.cases.find((c) => c.id === TRAPPE_RP.id); if (!c0 || c0.type !== 'libre') { const L = caseTrappeRp(); if (!L) { g.visible = false; TRAPPE_RP.id = null; return; } TRAPPE_RP.id = L.c.id; g.position.set(L.q.x, L.q.y || 0, L.q.z); g.rotation.y = 0.5; } g.visible = true;
  if (!combat && Math.abs(g.position.x - VISEE.x) + Math.abs(g.position.z - VISEE.z) < 40) emettre(FX_FUM, 2, { x: g.position.x, y: g.position.y + 0.3, z: g.position.z, r: 0.25, v: [0, 0.7, 0], dv: 0.15, vie: [1.4, 2.2], taille: [0.25, 0.8], c: ['#b8e8b0', '#dfeee0'], a: 0.3, frein: 0.4 }); }
const trappeTouchee = (o) => !!(TRAPPE_RP.m && TRAPPE_RP.m.visible && (o.userData.repaireRp || (TRAPPE_RP.id && o.userData.cellule === TRAPPE_RP.id))); /* (le cadre de la case passe au-dessus de la grille : la case compte aussi) */
{ const construire0 = ouvrirConstruire; ouvrirConstruire = function (p) { if (p && TRAPPE_RP.id && p.id === TRAPPE_RP.id && TRAPPE_RP.m && TRAPPE_RP.m.visible) { ouvrirPrepaRepaire(); return; } return construire0.apply(this, arguments); }; } /* (clic droit, touche F, manette : la même porte) */
const RPV = { n: new T.Vector3(), q: new T.Quaternion(), p: new T.Quaternion(), base: new T.Quaternion().setFromAxisAngle(new T.Vector3(1, 0, 0), -Math.PI / 2), haut: new T.Vector3(0, 1, 0) };
function planRp(x, z, R) { const h = [hauteurRp(x + R, z), hauteurRp(x - R, z), hauteurRp(x, z + R), hauteurRp(x, z - R)], c = hauteurRp(x, z), a = (h[0] - h[1]) / (2 * R), b = (h[2] - h[3]) / (2 * R); return { a, b, c, haut: Math.max(0, h[0] - c - a * R, h[1] - c + a * R, h[2] - c - b * R, h[3] - c + b * R) }; }
function ombrePenteRp(mo) { if (!mo.ombreM || !mo.m || mo.etat !== 'actif' || mo.d.vol || mo.d.vole) return; const p = mo.m.position, R = Math.max(0.3, 0.5 * Math.abs(mo.ombreM.scale.x) * Math.abs(mo.m.scale.x || 1)); let q = mo.planO; if (!q || Math.abs(q.x - p.x) + Math.abs(q.z - p.z) > 0.03) { const P = planRp(p.x, p.z, R); q = mo.planO = { x: p.x, z: p.z, a: P.a, b: P.b, h: P.c + P.haut }; }
  RPV.n.set(-q.a, 1, -q.b).normalize(); RPV.q.setFromUnitVectors(RPV.haut, RPV.n); RPV.p.copy(mo.m.quaternion).invert(); mo.ombreM.quaternion.copy(RPV.p).multiply(RPV.q).multiply(RPV.base); mo.ombreM.position.y = (q.h + 0.05 - p.y) / (mo.m.scale.y || 1); }
function anneauPenteRp() { const A = ANNEAU, cb = combat && combat.cible; if (!A.visible || !cb) return; const P = planRp(A.position.x, A.position.z, Math.max(0.4, A.scale.x)); A.quaternion.setFromUnitVectors(RPV.haut, RPV.n.set(-P.a, 1, -P.b).normalize()); A.position.y = P.c + P.haut + 0.06; A.userData.penche = true; }
