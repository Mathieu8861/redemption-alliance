'use strict';
/* LA FORET DES ABRAKNYDES DANS NOTRE STYLE (28/12/2026, « il y'aura les monstres zone chene mou a refaire, ils sont dans une 3D qui ne colle plus a notre identite, il faudra les
   reproduire comme ils sont mais dans notre DA, sans casser tout le travail d'animation que l'on a fait », Mathieu). Les douze monstres des vagues 91 a 100 refaits a la main dans
   Blender (blender/foret/, un fichier par monstre). Sur le compte de Mathieu seulement (P12_LA). RIEN NE CHANGE AU COMBAT : chaque corps est pose sur le meme squelette, avec les memes
   gestes, sous le meme nom de modele (la methode de 27zl-tribu-elancee.js). Si un fichier manque, l'ancien modele est charge a la place. */
if (P12_LA && window.ELANCES12) {
const VERSION_FO = '20261228h';
/* L'ECORCE (28/12/2026, « manque de detail, faut qu'on ressente un peu le cote bois », Mathieu) : une seule image dessinee pour toute la foret (blender/foret/ecorce.py), posee dans le sens de chaque
   branche par la seconde carte de coordonnees des modeles (uv2, blender/foret/fil.py). R = les sillons, G = l'arete claire (1) ou une planche plus sombre (.25), B = le fil du bois nu.
   x < -50 ou uv2 absente : pas d'ecorce ; x > 32, et le visage (la deuxieme teinte du corps) : le bois nu. Une lecture d'image de plus, aucun triangle */
let TEX_ECO = null; const texEco = () => { if (!TEX_ECO) { TEX_ECO = new T.TextureLoader().load('assets/modeles/jeu/ecorce-foret.png?f=' + VERSION_FO); TEX_ECO.wrapS = TEX_ECO.wrapT = T.RepeatWrapping; TEX_ECO.flipY = false; TEX_ECO.anisotropy = 4; } return TEX_ECO; };
function matiereFo(m) { texEco(); window.ELANCES12.matiereEl(m); const av = m.onBeforeCompile; m.onBeforeCompile = (sh) => { av(sh); sh.uniforms.uEco = { value: texEco() };
  sh.vertexShader = 'attribute vec2 uv2; varying vec2 vBois;\n' + sh.vertexShader.replace('#include <uv_vertex>', '#include <uv_vertex>\n  vBois = uv2;');
  sh.fragmentShader = 'uniform sampler2D uEco; varying vec2 vBois;\n' + sh.fragmentShader.replace('if (vUv.y > 0.25 && vUv.y < 0.5) tE', `if (vBois.x > -50.0 && abs(vBois.x) + abs(vBois.y) > 0.00001) { vec3 eB = texture2D(uEco, vBois).rgb; float nu = max(step(32.0, vBois.x), step(0.975, vUv.x) * step(0.5, vUv.y) * step(vUv.y, 0.874));
      cE = mix(cE, cE * 0.92, (1.0 - nu) * (1.0 - smoothstep(0.34, 0.42, eB.g))); cE = mix(cE, cE * 1.11 + 0.01, (1.0 - nu) * smoothstep(0.72, 0.80, eB.g));
      cE = mix(cE, cE * vec3(0.60, 0.57, 0.60), (1.0 - nu) * smoothstep(0.42, 0.58, eB.r)); cE = mix(cE, cE * vec3(0.67, 0.64, 0.66), nu * smoothstep(0.42, 0.58, eB.b)); }
    if (vUv.y > 0.25 && vUv.y < 0.5) tE`); };
  m.customProgramCacheKey = () => 'rat-bois'; m.clone = function () { return matiereFo(Object.getPrototypeOf(this).clone.call(this)); }; return m; }
/* les yeux qui percent la nuit : [x, y, z, le regard x, y, z, rayon, j(aune) ou r(ouge)] ; imprimes par blender/foret/base.py (ligne YEUX) */
const YEUX_FO = {
  'abraknyde': [[0.216, 1.415, 0.504, 0.16, -0.04, 0.99, 0.118, 'j'], [-0.216, 1.415, 0.504, -0.16, -0.04, 0.99, 0.118, 'j']],
  'semeur': [[0.126, 2.533, 0.888, 0.21, -0.05, 0.98, 0.066, 'j'], [-0.127, 2.533, 0.889, -0.21, -0.05, 0.98, 0.066, 'j']],
  'ancestral': [[-0.625, 3.150, -0.023, 0.10, -0.17, 0.98, 0.074, 'j'], [-0.435, 3.150, -0.043, 0.10, -0.17, 0.98, 0.074, 'j'], [0.713, 3.269, 0.056, -0.14, -0.07, 0.99, 0.064, 'j'], [0.891, 3.269, 0.081, -0.14, -0.07, 0.99, 0.064, 'j'], [-1.542, 2.460, 0.517, 0.24, -0.10, 0.96, 0.064, 'j'], [-1.361, 2.460, 0.471, 0.24, -0.10, 0.96, 0.064, 'j'], [1.364, 2.480, 0.467, -0.24, -0.10, 0.96, 0.065, 'j'], [1.542, 2.480, 0.511, -0.24, -0.10, 0.96, 0.065, 'j']],
  'tronknyde': [[0.120, 0.648, 0.259, 0.18, -0.02, 0.98, 0.066, 'j'], [-0.120, 0.648, 0.260, -0.18, -0.02, 0.98, 0.066, 'j']],
  'venerable': [[0.141, 1.600, 0.300, 0.18, -0.02, 0.98, 0.074, 'j'], [-0.143, 1.600, 0.311, -0.18, -0.02, 0.98, 0.074, 'j']],
  'sombre': [[0.200, 1.816, 0.471, 0.17, -0.03, 0.99, 0.098, 'j'], [-0.203, 1.815, 0.490, -0.17, -0.03, 0.99, 0.098, 'j']],
  'abrakne': [[0.120, 0.672, 0.369, 0.20, -0.03, 0.98, 0.054, 'r'], [-0.080, 0.672, 0.370, -0.20, -0.03, 0.98, 0.054, 'r']],
  'abrakne-sombre': [[0.090, 0.705, 0.625, 0.21, -0.02, 0.98, 0.058, 'r'], [-0.130, 0.705, 0.625, -0.21, -0.02, 0.98, 0.058, 'r']],
  'araknotron': [[0.126, 0.654, 0.328, 0.20, -0.05, 0.98, 0.070, 'r'], [-0.145, 0.654, 0.327, -0.20, -0.05, 0.98, 0.070, 'r'], [0.084, 1.694, -0.400, 0.20, -0.05, 0.98, 0.056, 'j'], [-0.105, 1.694, -0.393, -0.20, -0.05, 0.98, 0.056, 'j']],
  'abrakleur': [[0.103, 2.895, 0.173, 0.81, 0.02, 0.59, 0.042, 'j'], [-0.103, 2.895, 0.173, -0.81, 0.02, 0.59, 0.042, 'j']],
  'chene-mou': [[0.000, 2.740, 1.145, 0.00, 0.00, 1.00, 0.360, 'r']],
};
const peauFo = (map) => { if (map) { map.encoding = T.LinearEncoding; map.magFilter = map.minFilter = T.NearestFilter; map.generateMipmaps = false; map.needsUpdate = true; } return map || null; };
/* ce qui luit (les yeux, la braise du Semeur, la seve) tient dans une seule bande de la palette : l'image d'emission la garde et eteint le reste ; la nuit fait luire les yeux par elle */
function lueurFo(map) { const im = map && map.image; if (!im) return null; const c = document.createElement('canvas'), W = c.width = im.width, H = c.height = im.height, x = c.getContext('2d'); x.fillStyle = '#000'; x.fillRect(0, 0, W, H);
  x.globalAlpha = 0.2; x.drawImage(im, 0, H / 4, W, H / 4, 0, H / 4, W, H / 4); const t = new T.CanvasTexture(c); t.flipY = false; return peauFo(t); }
const habilleFo = (map, emi, plus) => matiereFo(new T.MeshToonMaterial(Object.assign({ color: '#ffffff', map, gradientMap: grad, side: T.DoubleSide }, emi ? { emissiveMap: emi, emissive: new T.Color('#ffffff') } : {}, plus || {})));
const chFo = chargerSquelette; chargerSquelette = async function (nom, url, h) { if (!VERSIONS_P10.has(nom)) return chFo(nom, url, h); const q = 'fo-' + nom; if (ALLURES[nom] && !ALLURES[q]) ALLURES[q] = ALLURES[nom];
  if (YEUX_FO[nom]) YEUX_P10[q] = YEUX_FO[nom].map((e) => { e = e.slice(); e[6] *= 0.55; return e; }); await chFo(q, 'assets/modeles/jeu/' + nom + '-elance.glb?f=' + VERSION_FO, h); const M = MODELES[q]; delete MODELES[q]; if (!M) return chFo(nom, url, h);
  M.traverse((o) => { if (!o.isSkinnedMesh || o.name === 'contour') return; const map = peauFo(o.material.map); o.material = habilleFo(map, lueurFo(map), { skinning: true }); }); if (nom === 'araknotron') armerAraknotron(M);
  M.userData.foretEl = true; MODELES[nom] = M; if (nom === 'ancestral') TETES_ANC = null; };
const clFo = clonerSquelette; clonerSquelette = function (nom) { const g = clFo(nom), M = MODELES[nom]; if (M && M.userData.foretEl) g.traverse((o) => { if (o.isSkinnedMesh && o.name !== 'contour') matiereFo(o.material); }); return g; }; /* (la copie d'une matiere perd son rendu) */
const habFo = habillerP10; habillerP10 = function (nom, mats) { const M = MODELES[nom]; if (!(M && M.userData.foretEl)) habFo(nom, mats); }; /* (les deux anciennes peintures, A et B, ne les recouvrent pas) */
/* LES QUATRE TETES DE L'ANCESTRAL, sorties de terre : chacune est tout ce que porte son os, a pans (l'ancienne decoupe prenait une boule autour des yeux) */
const teFo = tetesAncestral; tetesAncestral = function () { const M = MODELES.ancestral; if (!M || !M.userData.foretEl) return teFo(); if (TETES_ANC) return TETES_ANC; let sk = null; M.traverse((o) => { if (!sk && o.isSkinnedMesh && o.name !== 'contour') sk = o; }); if (!sk) return null;
  const G = sk.geometry, P = G.attributes.position, UV = G.attributes.uv, U2 = G.attributes.uv2, SI = G.attributes.skinIndex, SW = G.attributes.skinWeight, I = G.index, v = new T.Vector3(), Y = YEUX_FO.ancestral;
  const os = (k) => { let m = 0, w = -1; for (let c = 0; c < 4; c++) { const x = SW.array[k * 4 + c]; if (x > w) { w = x; m = SI.array[k * 4 + c]; } } return m; };
  return TETES_ANC = ['tete2', 'tete1', 'tete3', 'tete0'].map((n, e) => { const b = sk.skeleton.bones.findIndex((x) => x.name === n), A = Y[e * 2], B = Y[e * 2 + 1], C = new T.Vector3((A[0] + B[0]) / 2, (A[1] + B[1]) / 2 - 0.02, (A[2] + B[2]) / 2 - 0.24), pa = [], ua = [], ub = [];
    for (let k = 0; k < I.count; k += 3) { if (os(I.getX(k)) !== b) continue; for (let j = 0; j < 3; j++) { const i = I.getX(k + j); v.fromBufferAttribute(P, i).applyMatrix4(sk.bindMatrix).sub(C); pa.push(v.x, v.y, v.z); ua.push(UV.getX(i), UV.getY(i)); if (U2) ub.push(U2.getX(i), U2.getY(i)); } }
    const g = new T.BufferGeometry(); g.setAttribute('position', new T.Float32BufferAttribute(pa, 3)); g.setAttribute('uv', new T.Float32BufferAttribute(ua, 2)); if (U2) g.setAttribute('uv2', new T.Float32BufferAttribute(ub, 2)); g.computeVertexNormals(); return { geo: g, tri: pa.length / 9 }; }); };
const fabFo = fabriquerTeteAncestral; fabriquerTeteAncestral = function () { const g = fabFo(), h = g.userData.tete, M = MODELES.ancestral; if (h && M && M.userData.foretEl) matiereFo(h.material); return g; };
/* L'ANCESTRAL MAUDIT : ses yeux brulent en violet (la bande qui luit de sa palette est repeinte ; ses tetes sorties de terre la reprennent) */
let MAP_MAUDIT = null; const mapMaudite = (map) => { if (MAP_MAUDIT || !(map && map.image)) return MAP_MAUDIT || map; const im = map.image, c = document.createElement('canvas'), W = c.width = im.width, H = c.height = im.height, x = c.getContext('2d'); x.drawImage(im, 0, 0);
  const D = x.getImageData(0, H / 4, W, H / 4), a = D.data; for (let i = 0; i < a.length; i += 4) { const l = Math.min(1, (a[i] * 0.4 + a[i + 1] * 0.5 + a[i + 2] * 0.1) / 235); a[i] = 255 * (0.45 + 0.55 * l) * Math.min(1, l * 1.6); a[i + 1] = 190 * l * l; a[i + 2] = 255 * Math.min(1, l * 1.6); } x.putImageData(D, 0, H / 4);
  const t = new T.CanvasTexture(c); t.flipY = false; return MAP_MAUDIT = peauFo(t); };
const teiFo = teinterMonstre; teinterMonstre = function (m, d) { teiFo(m, d); const M = MODELES[d.modele]; if (d.lueur && M && M.userData.foretEl) m.traverse((o) => { if (o.isSkinnedMesh && o.name !== 'contour') { o.material.map = mapMaudite(o.material.map); o.material.needsUpdate = true; } }); };
/* LE COU DES TETES : la branche rousse de son dos, a grands pans, au lieu de l'ecorce peinte a petits traits */
let TEX_COU_FO = null; const texCouFo = () => { if (TEX_COU_FO) return TEX_COU_FO; const c = document.createElement('canvas'); c.width = 10; c.height = 64; const x = c.getContext('2d'); for (let i = 0; i < 10; i++) for (let j = 0; j < 16; j++) { x.fillStyle = ['#9c4a34', '#87402d', '#ad573d', '#87402d', '#944732'][(i + (j > 7 ? 2 : 0)) % 5]; if ((j === 5 || j === 12) && (i + j) % 4 === 1) x.fillStyle = '#5f2a1e'; x.fillRect(i, j, 1, 1); }
  const t = new T.CanvasTexture(c); t.flipY = false; return TEX_COU_FO = peauFo(t); };
const couFo = couAncestral; couAncestral = function (f) { const c = couFo(f), M = MODELES.ancestral; if (!M || !M.userData.foretEl) return c; const A = TETE_A_FAIRE, uv = c.m.geometry.attributes.uv; for (let k = 0; k < uv.count; k++) uv.setXY(k, Math.min(0.999, uv.getX(k)), 0.004 + uv.getY(k) / 2.5 * 0.24); /* (le quart de la palette que le rendu taille a pans) */
  { const n = uv.count, a = new Float32Array(n * 2); for (let k = 0; k < n; k++) { a[k * 2] = uv.getX(k) + 0.13; a[k * 2 + 1] = (uv.getY(k) - 0.004) / 0.24 * 1.7; } c.m.geometry.setAttribute('uv2', new T.BufferAttribute(a, 2)); } /* (l'ecorce, dans le sens du cou) */
  c.m.material.dispose(); c.m.material = habilleFo(texCouFo(), null, { color: A ? A.mo.d.teinte || '#ffffff' : '#d9c2ff' }); return c; };
/* LES NOEUDS DE RACINE DU CHENE MOU, tailles dans le meme bois que lui : la souche au bord eclate, ses racines pointues, sa fente de braise */
const COUL_NOEUD = ['#5b4632', '#5e4835', '#2e211c', '#dcab6b', '#c4935c', '#54402f', '#6a533d', '#6fae35', '#8fcf45', '#2c1c1a', '#ff5a24', '#ffc04a', '#2e211c', '#54402f', '#64503c', '#463428']; let TEX_NOEUD = null;
const texNoeudFo = () => { if (TEX_NOEUD) return TEX_NOEUD; const c = document.createElement('canvas'); c.width = COUL_NOEUD.length; c.height = 4; const x = c.getContext('2d'); COUL_NOEUD.forEach((q, i) => { x.fillStyle = q; x.fillRect(i, 0, 1, 4); }); const t = new T.CanvasTexture(c); t.flipY = false; return TEX_NOEUD = peauFo(t); };
const boisFo = (g, t, l, d) => { g.userData.bois = [t, l, d || 0]; return g; }; /* (le tour, la longueur, le decalage dans l'image d'ecorce) */
const platFo = (g) => { const n = g.index ? g.toNonIndexed() : g; n.computeVertexNormals(); return n; };
function racineFo(P, r0, r1) { const n = 5, m = 5, c = new T.CatmullRomCurve3(P.map((q) => new T.Vector3(q[0], q[1], q[2]))), g = new T.TubeGeometry(c, n, 1, m, false), A = g.attributes.position, v = new T.Vector3(); for (let i = 0; i <= n; i++) { const o = c.getPointAt(i / n), r = r0 + (r1 - r0) * i / n; for (let j = 0; j <= m; j++) { const k = i * (m + 1) + j; v.fromBufferAttribute(A, k).sub(o).multiplyScalar(r).add(o); A.setXYZ(k, v.x, v.y, v.z); } } return platFo(g); }
/* une piece batie en un seul maillage : a(forme, n° de couleur, position, rotation, taille) */
function batirFo(f) { const P = [], U = [], U2 = [], v = new T.Vector3(), O = new T.Object3D(), met = (c) => { P.push(v.x, v.y, v.z); U.push((c + 0.5) / COUL_NOEUD.length, c === 10 || c === 11 ? 0.375 : 0.125); };
  f((g, c, p, r, e) => { O.position.set(...(p || [0, 0, 0])); O.rotation.set(...(r || [0, 0, 0])); O.scale.set(...(e || [1, 1, 1])); O.updateMatrix(); const n = g.index ? g.toNonIndexed() : g, A = n.attributes.position, B = g.userData.bois, W = n.attributes.uv; for (let i = 0; i < A.count; i++) { if (B) U2.push(W.getX(i) * B[0] + B[2], W.getY(i) * B[1] + B[2]); else U2.push(-100, 0); v.fromBufferAttribute(A, i).applyMatrix4(O.matrix); met(typeof c === 'function' ? c(Math.floor(i / 6)) : c); } });
  const g = new T.BufferGeometry(); g.setAttribute('position', new T.Float32BufferAttribute(P, 3)); g.setAttribute('uv', new T.Float32BufferAttribute(U, 2)); g.setAttribute('uv2', new T.Float32BufferAttribute(U2, 2)); return partagerGabarit(platFo(g)); }
let GEO_NOEUD = null; const geoNoeudFo = () => batirFo((a) => { const S = [1, 0.72, 1.2, 0.86, 1.1, 0.7, 1.25, 0.9];
  a(new T.CylinderGeometry(0.8, 1.02, 0.16, 9), 0, [0, 0.07, 0]); a(boisFo(new T.CylinderGeometry(0.44, 0.7, 1.0, 8, 1), 2, 0.75, 0.2), 1, [0, 0.55, 0]); a(new T.CylinderGeometry(0.36, 0.36, 0.04, 8), 2, [0, 1.06, 0]);
  for (let i = 0; i < 8; i++) { const b = (i + 0.5) / 8 * Math.PI * 2, h = 0.26 * S[i]; a(new T.CylinderGeometry(0.03, 0.17, h, 4), 3 + i % 2, [Math.sin(b) * 0.4, 1.02 + h / 2, Math.cos(b) * 0.4], [0, b, 0], [1, 1, 0.45]); } /* (le bord eclate, bois clair) */
  for (let i = 0; i < 7; i++) { const b = (i + 0.5) / 7 * Math.PI * 2, L = 1.15 + (i % 3) * 0.16, h = 0.5 - (i % 2) * 0.14, x = Math.sin(b), z = Math.cos(b); a(racineFo([[x * 0.4, h, z * 0.4], [x * 0.72, h * 0.95, z * 0.72], [x * L, 0.2, z * L], [x * (L + 0.22), -0.12, z * (L + 0.22)]], 0.19, 0.05), 5 + i % 2); }
  for (let i = 0; i < 3; i++) { const b = i * 2.1 + 1; a(new T.ConeGeometry(0.1, 0.5, 4), 3, [Math.cos(b) * 0.95, 0.24, Math.sin(b) * 0.95], [Math.sin(b) * 0.45, 0, -Math.cos(b) * 0.45]); } /* (des echardes percent le sol) */
  for (let i = 0; i < 4; i++) { const b = i * 1.6 + 2.2; a(new T.DodecahedronGeometry(0.17, 0), 7 + i % 2, [Math.sin(b) * 0.5, 0.86 - (i % 2) * 0.42, Math.cos(b) * 0.5], [0, 0, 0], [1.3, 0.5, 1.1]); } /* (la mousse) */
  [[0.27, 0.46, 9, 0.53], [0.2, 0.37, 10, 0.57], [0.1, 0.22, 11, 0.61]].forEach(([r, h, c, z]) => a(new T.OctahedronGeometry(1, 0), c, [0, 0.6, z], [-0.24, 0, 0], [r, h, 0.09])); /* (la fente de braise : l'oeil du Chene Mou) */
});
fabriquerNoeud = function () { const env = new T.Group(), m = new T.Mesh(GEO_NOEUD || (GEO_NOEUD = geoNoeudFo()), habilleFo(texNoeudFo(), null)); m.castShadow = m.receiveShadow = true; env.add(m); env.userData.hauteur = 1.5; return env; };
/* LES HUIT PATTES DU CHENE MOU, dans son bois : la marche reste celle de 21-combat.js (majPattes8), seules les pieces changent ; une seule piece par segment, les petites racines avec */
let GEO_P8 = null; function geosPattes8() { if (GEO_P8) return GEO_P8; const P = PATTES8, seg = (L, r0, r1, courbe, gr) => { const N = 7, R = 4, g = new T.CylinderGeometry(r1, r0, L, N, R, true); g.translate(0, L / 2, 0); const p = g.attributes.position;
    for (let i = 0; i < p.count; i++) { const j = i % (N + 1) % N, h = Math.floor(i / (N + 1)), k = p.getY(i) / L, f = 1 + 0.16 * Math.sin(j * 2.4 + gr) + 0.09 * Math.sin(h * 2.6 + j * 1.3 + gr * 2); p.setX(i, p.getX(i) * f + Math.sin(Math.PI * k) * courbe * L); p.setZ(i, p.getZ(i) * f); } g.userData.bois = [1, L / 1.7, 0.31 * gr]; return g; };
  const ec = (gr) => (q) => { const j = q % 7, h = Math.floor(q / 7); return (j + gr) % 7 === 3 && h % 4 !== 1 ? 12 : [13, 14, 15][(j * 2 + Math.floor((h + j) / 2) + gr) % 3]; };
  const mousse = (a, x, y, z, t, c) => a(new T.DodecahedronGeometry(t, 0), c, [x, y, z], [0.3, x * 3, 0.2], [1.15, 0.75, 0.5]), echarde = (a, x, y, z, rz, ry, h) => a(new T.ConeGeometry(0.085, h, 4), 4, [x, y, z], [0, ry, rz]);
  return GEO_P8 = [0, 1, 2, 3].map((v) => ({
    haut: batirFo((a) => { a(seg(P.L1, 0.43, 0.33, 0.06, v * 1.7), ec(v)); mousse(a, 0.32, P.L1 * (0.4 + 0.1 * v), 0.16 * (v % 2 ? 1 : -1), 0.2, 7 + v % 2); if (v % 2) { a(new T.ConeGeometry(0.09, 0.46, 5), 14, [0.42, P.L1 * 0.72, 0.12], [0, 0, -0.95]); echarde(a, 0.6, P.L1 * 0.72 + 0.17, 0.12, -0.95, 0, 0.12); } }),
    bas: batirFo((a) => { a(seg(P.L2, 0.33, 0.16, -0.06, v * 2.3 + 1), ec(v + 2)); mousse(a, -0.22, P.L2 * (0.22 + 0.08 * v), 0.14, 0.17, 8 - v % 2);
      for (let r = 0; r < 3; r++) { const b = r / 3 * Math.PI * 2 + v, x = Math.cos(b), z = Math.sin(b), y = P.L2 - 0.18; a(racineFo([[0, y - 0.12, 0], [x * 0.22, y, z * 0.22], [x * 0.46, y + 0.12, z * 0.46], [x * 0.66, y + 0.24, z * 0.66]], 0.12, 0.025), 13 + r % 2); } }),
    genou: batirFo((a) => { a(new T.IcosahedronGeometry(0.42, 0), 14, [0, 0, 0], [v, v * 2, 0], [1, 0.92, 1]); a(new T.IcosahedronGeometry(0.2, 0), 15, [0.26, 0.16, 0.18]); [0, 1, 2].forEach((i) => { const b = i * 2.1 + v; echarde(a, Math.cos(b) * 0.2, 0.42, Math.sin(b) * 0.2, -Math.cos(b) * 0.5, 0, 0.3); }); }),
    base: batirFo((a) => { a(new T.IcosahedronGeometry(0.52, 0), 13, [0, 0, 0], [v * 2, v, 0]); }) })); }
const p8Fo = creerPattes8; creerPattes8 = function (mo) { const M = MODELES[mo.d.modele]; if (!M || !M.userData.foretEl) return p8Fo(mo); const P = PATTES8, G = geosPattes8(), mt = habilleFo(texNoeudFo(), null), g = new T.Group(); g.name = 'pattes8'; mo.m.add(g);
  const L = P.angles.map((a, i) => { const q = G[(i * 3 + (i >> 2)) % 4], N = {}; ['haut', 'bas', 'genou', 'base'].forEach((n) => { const o = N[n] = new T.Mesh(q[n], mt); o.castShadow = true; sansClic(o); g.add(o); }); const H = new T.Vector3(Math.sin(a) * P.hanche, P.hy, Math.cos(a) * P.hanche); N.base.position.copy(H); N.base.scale.set(1, 0.8, 1);
    return { a, grp: P.groupes[i], H, out: new T.Vector3(Math.sin(a), 0, Math.cos(a)), haut: N.haut, bas: N.bas, genou: N.genou, pos: null, de: new T.Vector3(), vers: new T.Vector3(), t: -1 }; });
  return { g, L, os: ['cuisseD', 'cuisseG'].map((n) => mo.m.getObjectByName(n)).filter(Boolean), prev: null, mode: null }; };
}
