'use strict';
/* LES EFFETS DESSINES (26/12/2026, « tu penses qu'on arriverai a refaire un peu certains sorts avec ce genre d'animations / design ? sans que ca crame trop de ressource », puis
   « ca pour la colere du iop ce serai abuse », Mathieu, avec des planches d'effets de dessin anime) : des formes franches en aplats de deux ou trois tons, qui jaillissent d'un
   coup puis se font ronger, au lieu de centaines de particules floues. Tout est en vraies formes 3D (lisibles aussi en vue de dessus) et anime par la carte graphique :
   une famille de formes = un seul appel de dessin, aucun calcul par image dans le jeu, rien de transparent (sauf une lueur).
   Les briques servent a tous les sorts : edPics (pointes), edRuban (ruban de feu en spirale), edColonne (jet), edBoules (fumee), edGouttes (eclaboussures), edSol (souffle au sol),
   edLangues (petites flammes). Rien ne change au jeu : memes degats, au meme instant.
   (26/12/2026, « Oui, sur mon compte », Mathieu) : SUR LE SEUL COMPTE DE MATHIEU (P12_ICI, 02-donnees.js ; jamais AP_ICI, vrai pour tous depuis la 1.6.0).
   Pour tout le monde : EFFETS_DESSINES.tous = true. En local, ?effets=avant remet les anciens effets. */
const EFFETS_DESSINES = { la: !(/^(localhost|127\.0\.0\.1)$/.test(location.hostname) && /[?&]effets=avant/.test((window.ESSAI_Q || '') + location.search)), tous: false };
const ED_BRUIT = `float edH(vec2 p){ return fract(sin(dot(p, vec2(127.1, 311.7))) * 43758.5453); }
  float edN(vec2 p){ vec2 i = floor(p), f = fract(p); f = f * f * (3.0 - 2.0 * f); return mix(mix(edH(i), edH(i + vec2(1.0, 0.0)), f.x), mix(edH(i + vec2(0.0, 1.0)), edH(i + vec2(1.0, 1.0)), f.x), f.y); }`;
let edGraine = 11; const edAlea = () => (edGraine = (edGraine * 16807) % 2147483647) / 2147483647, edEntre = (a, b) => a + (b - a) * edAlea();
const edRgb = (c) => { const k = new T.Color(c); return [k.r, k.g, k.b]; };
function edMat(vs, fs, u) { return new T.ShaderMaterial({ uniforms: Object.assign({ uT: { value: 0 }, uFixe: { value: 0 }, uTon: { value: new T.Vector3(1, 1, 1) }, uS1: { value: new T.Color(0.93, 0.28, 0.08) }, uS2: { value: new T.Color(1, 0.6, 0.14) }, uS3: { value: new T.Color(1, 0.92, 0.62) } }, u), vertexShader: vs, fragmentShader: ED_BRUIT + fs, side: T.DoubleSide }); }
function edGeo(attributs, index) { const g = new T.BufferGeometry(); Object.keys(attributs).forEach((n) => g.setAttribute(n, new T.Float32BufferAttribute(attributs[n][1], attributs[n][0]))); if (index) g.setIndex(index); partager(g); return g; }
const ED_CACHE = {}; const edForme = (nom, f) => ED_CACHE[nom] || (ED_CACHE[nom] = f());
function edMesh(geo, mat, ordre) { const m = new T.Mesh(geo, mat); m.frustumCulled = false; m.raycast = () => {}; if (ordre) m.renderOrder = ordre; return m; }

/* ---------- les pointes : elles jaillissent, puis leur pied s'efface et elles filent vers leur pointe ---------- */
const ED_VS_PICS = `attribute vec3 aD, aO, aC; attribute vec4 aV; uniform float uT; varying vec3 vC;
  void main(){ vC = aC; float a = uT - aV.x, te = clamp(a / 0.06, 0.0, 1.0); te = 1.0 - (1.0 - te) * (1.0 - te); float q = clamp((a - 0.09) / aV.w, 0.0, 1.0); float qe = q * q * (3.0 - 2.0 * q);
    float h = mix(qe, 1.0, aV.y) * te; vec3 p = aD * aV.z * h * (1.0 + 0.14 * q) + aO * te * (1.0 - qe); if (a <= 0.0 || q >= 1.0) p = vec3(0.0); gl_Position = projectionMatrix * modelViewMatrix * vec4(p, 1.0); }`;
const ED_FS_UNI = `varying vec3 vC; void main(){ gl_FragColor = vec4(vC, 1.0); }`;
/* L : [{ n, el: [bas, haut] (angle au-dessus du sol), l: [min, max], w: largeur, d: [retards], v: duree, c: [clair, moyen, fonce] }] */
function edGeoPics(L) { const D = [], O = [], C = [], V = [];
  L.forEach((q) => { for (let i = 0; i < q.n; i++) { const a = (i + edEntre(-0.32, 0.32)) / q.n * Math.PI * 2, e = edEntre(q.el[0], q.el[1]), d = new T.Vector3(Math.cos(a) * Math.cos(e), Math.sin(e), Math.sin(a) * Math.cos(e)), l = edEntre(q.l[0], q.l[1]) * (i % 2 ? 0.68 : 1), re = edEntre(q.d[0], q.d[1]), w = q.w * edEntre(0.75, 1.2);
    const u = new T.Vector3(0, 1, 0).cross(d).normalize(), v = d.clone().cross(u), P = [0, 1, 2].map((s) => { const b = s / 3 * Math.PI * 2 + 0.5; return u.clone().multiplyScalar(Math.cos(b)).addScaledVector(v, Math.sin(b)); });
    const cou = edAlea() < 0.35 && q.c2 ? q.c2 : q.c, som = (dir, h, w2, c) => { D.push(d.x, d.y, d.z); O.push(dir.x * w2, dir.y * w2, dir.z * w2); V.push(re, h, l, q.v * edEntre(0.8, 1.2)); C.push(c[0], c[1], c[2]); };
    for (let s = 0; s < 3; s++) { const A = P[s], B = P[(s + 1) % 3], c = edRgb(cou[s]), Z = new T.Vector3(); som(A, 0, w * 0.55, c); som(B, 0, w * 0.55, c); som(B, 0.32, w, c); som(A, 0, w * 0.55, c); som(B, 0.32, w, c); som(A, 0.32, w, c); som(A, 0.32, w, c); som(B, 0.32, w, c); som(Z, 1, 0, c); } } });
  return edGeo({ position: [3, D], aD: [3, D], aO: [3, O], aC: [3, C], aV: [4, V] }); }

/* ---------- le ruban de feu en spirale autour d'un axe : sa tete file, ses bords sont dechires, puis il se ronge ---------- */
const ED_VS_RUBAN = `attribute vec4 aR; uniform float uT, uGonfle; varying vec2 vR; varying float vS; void main(){ vR = aR.xy; vS = aR.z; vec3 p = position; p.xz *= 1.0 + uGonfle * uT * (1.0 - 0.5 * aR.x); gl_Position = projectionMatrix * modelViewMatrix * vec4(p, 1.0); }`;
const ED_FS_RUBAN = `uniform float uT, uTete, uRonge; uniform vec3 uC1, uC2, uC3, uC4; varying vec2 vR; varying float vS;
  void main(){ float u = vR.x, v = vR.y; if (u > uTete) discard; float t = floor(uT * 16.0) / 16.0, h = v * 0.5 + 0.5;
    float g = edN(vec2(u * 13.0 - t * 6.0 + vS, vS)), q = u * 8.0 - t * 3.0 + vS - h * h * 1.1 + 0.35 * sin(u * 23.0 + vS), dq = fract(q), taille = edH(vec2(floor(q), vS)), langue = pow(1.0 - dq, 1.7) * smoothstep(0.0, 0.14, dq), haut = 0.50 + (0.18 + 0.42 * taille) * langue - 0.10 * g, bas = 0.10 + 0.14 * edN(vec2(u * 6.0 + t * 2.0, vS + 5.0));
    float bout = smoothstep(0.0, 0.2, u) * smoothstep(-0.02, 0.2, uTete - u), mi = 0.34; haut = mix(mi, haut, bout); bas = mix(mi, bas, bout);
    float n = edN(vec2(u * 9.0 + vS, h * 3.0 - t * 2.0)), f = min(h - bas, haut - h) - uRonge * (0.15 + 0.75 * n); if (f <= 0.0) discard;
    vec3 c = f > 0.2 ? uC1 : f > 0.115 ? uC2 : f > 0.045 ? uC3 : uC4; if (!gl_FrontFacing) c = f > 0.16 ? uC2 : f > 0.06 ? uC3 : uC4; gl_FragColor = vec4(c, 1.0); }`;
/* L : [{ r: [bas, haut], y: [bas, haut], tours, phase, w }] */
function edGeoRuban(L) { const P = [], R = [], I = []; let b = 0; const N = 64, M = 4;
  L.forEach((q, s) => { for (let i = 0; i <= N; i++) { const u = i / N, a = q.phase + q.tours * u * Math.PI * 2, r = q.r[0] + (q.r[1] - q.r[0]) * Math.pow(u, 0.8), y = q.y[0] + (q.y[1] - q.y[0]) * u, w = q.w * (1 - 0.45 * u);
      for (let j = 0; j <= M; j++) { const v = j / M * 2 - 1, rr = r - v * w * 0.42 + (1 - v * v) * w * 0.16; P.push(Math.cos(a) * rr, y + v * w * 0.8, Math.sin(a) * rr); R.push(u, v, s * 7.3 + 1, 0); if (i < N && j < M) { const k = b + i * (M + 1) + j; I.push(k, k + M + 1, k + 1, k + 1, k + M + 1, k + M + 2); } } }
    b += (N + 1) * (M + 1); });
  return edGeo({ position: [3, P], aR: [4, R] }, I); }

/* ---------- la colonne : un jet franc, le coeur clair, des filets qui montent ; elle s'amincit puis disparait ---------- */
const ED_VS_COL = `uniform float uT, uMince; varying vec2 vU; varying float vF; void main(){ vU = uv; vec3 p = position; p.xz *= uMince; vec3 n = normalize(normalMatrix * normal); vF = abs(n.z); gl_Position = projectionMatrix * modelViewMatrix * vec4(p, 1.0); }`;
const ED_FS_COL = `uniform float uT, uHaut; uniform vec3 uC1, uC2, uC3; varying vec2 vU; varying float vF;
  void main(){ float t = floor(uT * 20.0) / 20.0, a = vU.x * 18.0, s = edN(vec2(floor(a) + 3.0, vU.y * 2.2 - t * 9.0)), bout = vU.y + (edH(vec2(floor(a), 4.0)) - 0.5) * 0.5; if (bout > uHaut) discard; if (vU.y > 0.35 && s < (vU.y - 0.35) * 0.95) discard;
    vec3 c = vF > 0.72 ? uC1 : vF > 0.38 ? uC2 : uC3; if (s > 0.74) c = uC2; gl_FragColor = vec4(c, 1.0); }`;
const edGeoCol = () => edForme('col', () => { const g = new T.CylinderGeometry(0.5, 1, 1, 18, 1, true); g.translate(0, 0.5, 0); partager(g); return g; });

/* ---------- les boules : le feu qui gonfle puis devient fumee, deux tons, rongees par trous ---------- */
const ED_VS_BOULES = `attribute vec3 aP, aN; attribute vec4 aB; uniform float uT, uFixe; varying vec3 vN, vP; varying float vK, vH;
  void main(){ float k = clamp((uT - aB.y) / aB.w, 0.0, 1.0), e = 1.0 - pow(1.0 - k, 3.0); vK = k; vH = aB.z; vP = aN * 1.6 + aP * 3.0; vN = normalize(normalMatrix * aN);
    float s = aB.x * min(1.0, k * 9.0) * (0.72 + 0.42 * e) * (1.0 - 0.35 * smoothstep(0.6, 1.0, k)); vec3 n = aN * (1.0 + 0.16 * sin(aN.x * 5.0 + aP.x * 9.0) * sin(aN.y * 4.0 + aP.z * 7.0) * sin(aN.z * 5.0));
    vec3 p = aP * mix(0.25 + 0.85 * e, 1.0, uFixe) + vec3(0.0, 0.55 * k * k + aB.x * 0.35, 0.0) + n * s; if (k <= 0.0 || k >= 1.0) p = vec3(0.0); gl_Position = projectionMatrix * modelViewMatrix * vec4(p, 1.0); }`;
const ED_FS_BOULES = `uniform float uT; uniform vec3 uTon; varying vec3 vN, vP; varying float vK, vH;
  void main(){ float n = edN(vP.xy * 1.5 + vP.z * 1.3), q = smoothstep(0.42, 1.0, vK); if (n < q * 1.05) discard; float l = dot(normalize(vN), normalize(vec3(-0.45, 0.75, 0.5))) + (n - 0.5) * 0.3; vec3 a, b, c;
    float k = vK * mix(3.2, 1.0, vH); if (vH < 0.5 || k > 0.62) { a = vec3(0.99, 0.97, 0.95); b = vec3(0.86, 0.81, 0.85); c = vec3(0.66, 0.60, 0.70); } else if (k > 0.26) { a = vec3(1.0, 0.74, 0.24); b = vec3(1.0, 0.47, 0.10); c = vec3(0.80, 0.20, 0.07); } else { a = vec3(1.0, 0.96, 0.76); b = vec3(1.0, 0.80, 0.28); c = vec3(0.98, 0.50, 0.10); }
    gl_FragColor = vec4((l > 0.42 ? a : l > -0.05 ? b : c) * uTon, 1.0); }`; /* (uTon : la teinte ; uFixe : les boules restent ou elles naissent, pour une rangee) */
/* L : [{ n, r: [distance], s: [taille], chaud, d: [retards], v }] */
function edGeoBoules(L) { const brut = new T.IcosahedronGeometry(1, 3).attributes.position.array, vu = {}, base = [], tri = [], P = [], N = [], B = [], I = []; for (let j = 0; j < brut.length; j += 3) { const q = [0, 1, 2].map((e) => brut[j + e].toFixed(3)).join(); if (vu[q] == null) { vu[q] = base.length / 3; base.push(brut[j], brut[j + 1], brut[j + 2]); } tri.push(vu[q]); } /* (chaque point une seule fois : 162 par boule au lieu de 960) */
  L.forEach((q) => { for (let i = 0; i < q.n; i++) { const qp = q.pts && q.pts[i], a = (i + edEntre(-0.3, 0.3)) / q.n * Math.PI * 2, r = q.r ? edEntre(q.r[0], q.r[1]) : 0, s = edEntre(q.s[0], q.s[1]), d = (qp ? qp[2] : 0) + edEntre(q.d[0], q.d[1]), v = q.v * edEntre(0.8, 1.2), y = edEntre(0, q.y || 0), b = P.length / 3; tri.forEach((x) => I.push(b + x)); const li = q.ligne ? (i + edEntre(0.1, 0.9)) / q.n : 0, px = qp ? qp[0] : q.ligne ? (i % 2 ? 1 : -1) * r : Math.cos(a) * r, pz = qp ? qp[1] : q.ligne ? li * q.ligne : Math.sin(a) * r, dl = d + li * (q.retard || 0); /* (ligne : une rangee des deux cotes d'un trait, qui se leve a son passage) */ for (let j = 0; j < base.length; j += 3) { P.push(px, y, pz); N.push(base[j], base[j + 1], base[j + 2]); B.push(s, dl, q.chaud ? 1 : 0, v); } } });
  return edGeo({ position: [3, N], aN: [3, N], aP: [3, P], aB: [4, B] }, I); }

/* ---------- les eclaboussures : des virgules de feu et d'encre qui volent, tournees vers la camera ---------- */
const ED_VS_GOUTTES = `attribute vec3 aV, aC; attribute vec4 aG; attribute vec2 aS; uniform float uT, uSol; varying vec3 vC;
  void main(){ vC = aC; float a = max(0.0, uT - aG.x), k = clamp(a / aG.w, 0.0, 1.0), f = 1.0 - exp(-4.2 * a); vec3 c = aV * f / 4.2 + vec3(0.0, 0.3 - 5.5 * a * a, 0.0), d = aV * (1.0 - f) + vec3(0.0, -11.0 * a, 0.0);
    vec4 m = modelViewMatrix * vec4(c, 1.0); vec2 e = (modelViewMatrix * vec4(d, 0.0)).xy; e = length(e) > 0.001 ? normalize(e) : vec2(0.0, 1.0); vec2 cote = vec2(-e.y, e.x); float h = aS.x, larg = pow(1.0 - h, 0.7) * min(1.0, h * 7.0 + 0.05) * aG.y * 0.2;
    float vie = min(1.0, k * 8.0) * (1.0 - smoothstep(0.55, 1.0, k)); m.xy += (e * (0.5 - h) * aG.y + cote * (aS.y * larg * vie + aG.z * h * h * aG.y)) * vie; if (k <= 0.0 || k >= 1.0) m.xyz = vec3(0.0); gl_Position = projectionMatrix * m; }`;
function edGeoGouttes(n, v0, haut, cou, taille) { const V = [], C = [], G = [], S = [], I = []; const M = 7; for (let i = 0; i < n; i++) { const a = (i + edEntre(-0.35, 0.35)) / n * Math.PI * 2, v = edEntre(v0[0], v0[1]), y = edEntre(haut[0], haut[1]), c = edRgb(cou[i % cou.length]), g = [edEntre(0, 0.05), edEntre(taille[0], taille[1]), edEntre(-0.6, 0.6), edEntre(0.38, 0.62)], b = S.length / 2;
    for (let j = 0; j <= M; j++) for (const s of [-1, 1]) { V.push(Math.cos(a) * v, y, Math.sin(a) * v); C.push(c[0], c[1], c[2]); G.push(g[0], g[1], g[2], g[3]); S.push(j / M, s); if (j < M && s < 0) { const k = b + j * 2; I.push(k, k + 1, k + 2, k + 1, k + 3, k + 2); } } }
  return edGeo({ position: [3, V], aV: [3, V], aC: [3, C], aG: [4, G], aS: [2, S] }, I); }

/* ---------- le souffle au sol : une etoile dechiree qui s'ouvre et se vide par le milieu, et la trace brulee dessous ---------- */
const ED_VS_SOL = `attribute vec3 aL; uniform float uT; varying float vR, vL; varying vec2 vP; void main(){ vR = aL.x; vL = aL.y; vP = position.xz; float t = uT - aL.z, g = 1.0 - pow(1.0 - clamp(t / (vL > 0.5 ? 0.2 : 0.1), 0.0, 1.0), 3.0); vec3 p = position; p.xz *= max(0.001, g); gl_Position = projectionMatrix * modelViewMatrix * vec4(p, 1.0); gl_Position.z -= 0.0006 * gl_Position.w * (1.0 + vL); }`;
const ED_FS_SOL = `uniform float uT, uVie; uniform vec3 uS1, uS2, uS3; varying float vR, vL; varying vec2 vP; void main(){ float n = edN(vP * 3.1) * 0.6 + edN(vP * 8.0) * 0.4;
    if (vL > 0.5) { float q = clamp((uT - 0.06) / 0.34, 0.0, 1.0); if (vR < q * 1.12 - (n - 0.5) * 0.3 || q >= 1.0) discard; gl_FragColor = vec4(vR > 0.86 ? uS1 : vR > 0.68 ? uS2 : uS3, 1.0); return; }
    float q = smoothstep(uVie - 0.6, uVie, uT); if (vR > 1.0 - q * 1.2 + (n - 0.5) * 0.25) discard; float chaud = 1.0 - smoothstep(0.3, 1.5, uT + vR * 0.7); vec3 c = n > 0.5 ? vec3(0.45, 0.30, 0.20) : vec3(0.54, 0.37, 0.25); if (n > 0.44 && n < 0.44 + 0.13 * chaud) c = vec3(1.0, 0.5, 0.12); gl_FragColor = vec4(c, 1.0); }`;
function edGeoSol(r0, r1) { const P = [], A = []; [[r0, 0, 26, 0.03], [r1, 1, 34, 0.05]].forEach(([R, c, n, y]) => { const Q = []; for (let i = 0; i < n; i++) { const a = (i + edEntre(-0.2, 0.2)) / n * Math.PI * 2, r = R * (c ? (i % 2 ? edEntre(0.56, 0.7) : edEntre(0.78, 1)) : edEntre(0.88, 1)); Q.push([Math.cos(a) * r, Math.sin(a) * r]); }
    for (let i = 0; i < n; i++) { const a = Q[i], b = Q[(i + 1) % n]; P.push(0, y, 0, b[0], y, b[1], a[0], y, a[1]); A.push(0, c, 0, 1, c, 0, 1, c, 0); } }); return edGeo({ position: [3, P], aL: [3, A] }); }

/* ---------- les langues de feu qui restent un moment : la flamme en aplats, tournee vers la camera ---------- */
const ED_VS_LANGUES = `attribute vec3 aP; attribute vec4 aF; attribute vec2 aS; uniform float uT; varying vec2 vS; varying float vG, vK; void main(){ vS = aS; vG = aF.x; float a = uT - aF.y; vK = clamp(a / aF.w, 0.0, 1.0); float g = min(1.0, a / 0.12) * (1.0 - smoothstep(0.65, 1.0, vK)); if (a <= 0.0) g = 0.0;
    vec4 m = modelViewMatrix * vec4(aP, 1.0); vec3 h = (viewMatrix * vec4(0.0, 1.0, 0.0, 0.0)).xyz * 0.62 + vec3(0.0, 0.5, 0.0); m.xyz += vec3(aS.x * aF.z * 0.36 * (0.5 + 0.5 * g), 0.0, 0.0) + h * aS.y * aF.z * g; gl_Position = projectionMatrix * m; }`;
const ED_FS_LANGUES = `uniform float uT; varying vec2 vS; varying float vG, vK; void main(){ float t = floor(uT * 14.0) / 14.0, y = vS.y; float x = vS.x + (edN(vec2(y * 2.4 - t * 4.2, vG)) - 0.5) * 1.1 * y; float w = 0.92 * pow(1.0 - y, 0.75) * smoothstep(-0.12, 0.2, y); float f = w - abs(x) + (edN(vec2(x * 2.5 + vG, y * 4.5 - t * 6.0)) - 0.5) * 0.5 * (0.3 + y); if (f <= 0.0) discard;
    vec3 c = f > 0.5 ? vec3(1.0, 0.96, 0.74) : f > 0.27 ? vec3(1.0, 0.76, 0.22) : f > 0.09 ? vec3(0.98, 0.46, 0.09) : vec3(0.78, 0.17, 0.06); gl_FragColor = vec4(c, 1.0); }`;
function edGeoLangues(n, R, h) { const P = [], F = [], S = [], I = []; for (let i = 0; i < n; i++) { const a = (i + edEntre(-0.3, 0.3)) / n * Math.PI * 2, r = R * edEntre(0.35, 1), f = [edAlea() * 30, edEntre(0.1, 0.28), edEntre(h[0], h[1]), edEntre(0.9, 1.7)], b = S.length / 2; [[-1, 0], [1, 0], [1, 1], [-1, 1]].forEach((s) => { P.push(Math.cos(a) * r, 0.02, Math.sin(a) * r); F.push(f[0], f[1], f[2], f[3]); S.push(s[0], s[1]); }); I.push(b, b + 1, b + 2, b, b + 2, b + 3); } return edGeo({ position: [3, P], aP: [3, P], aF: [4, F], aS: [2, S] }, I); }

/* ---------- L'IMAGE D'IMPACT (« il faut bien reflechir au "impact frame" », Mathieu, 26/12/2026) : deux dessins qui claquent pendant l'arret sur image, derriere la cible qui blanchit ----------
   1. une etoile d'encre noire au coeur blanc (0 a 0,05 s) ; 2. la meme en negatif, plus grande : blanche, bordee de rouge (0,05 a 0,11 s) ; puis seulement la couleur et les formes.
   Seulement dans la zone du sort, jamais tout l'ecran (« un poil too much, limite on voit plus l'ecran », Fleche fatale, 26/11). Le temps est compte en vrai : il passe pendant l'arret */
const ED_VS_IMPACT = `attribute vec4 aI; uniform float uPhase; varying vec3 vC; void main(){ vC = aI.xyz; vec4 m = modelViewMatrix * vec4(0.0, 0.0, 0.0, 1.0); float e = length(modelMatrix[0].xyz); m.xyz += vec3(position.xy * e, position.z * e); if (abs(aI.w - uPhase) > 0.5) m.xyz = vec3(0.0); gl_Position = projectionMatrix * m; }`;
function edGeoImpact(R, bord, coeur) { const P = [], A = [], tri = (a, b, c, z, cou, ph) => { [a, b, c].forEach((q) => { P.push(q[0], q[1], z); A.push(cou[0], cou[1], cou[2], ph); }); };
  const etoile = (n, r0, r1, z, cou, ph, dec) => { const Q = []; for (let i = 0; i < n * 2; i++) { const a = (i + edEntre(-0.28, 0.28)) / (n * 2) * Math.PI * 2 + dec, r = i % 2 ? r0 * edEntre(0.85, 1.12) : r1 * (i % 4 ? edEntre(0.62, 0.8) : edEntre(0.86, 1)); Q.push([Math.cos(a) * r * 1.12, Math.sin(a) * r * 0.86]); } Q.forEach((q, i) => tri([0, 0], q, Q[(i + 1) % Q.length], z, cou, ph)); };
  const traits = (n, r0, r1, l, z, cou, ph, dec) => { for (let i = 0; i < n; i++) { const a = (i + edEntre(-0.3, 0.3)) / n * Math.PI * 2 + dec, b = edEntre(r0, r1), L = l * edEntre(0.6, 1), u = [Math.cos(a) * 1.12, Math.sin(a) * 0.86], v = [-Math.sin(a) * 0.045, Math.cos(a) * 0.045], m = b + L * 0.3; tri([u[0] * b, u[1] * b], [u[0] * m + v[0], u[1] * m + v[1]], [u[0] * m - v[0], u[1] * m - v[1]], z, cou, ph); tri([u[0] * m + v[0], u[1] * m + v[1]], [u[0] * (b + L), u[1] * (b + L)], [u[0] * m - v[0], u[1] * m - v[1]], z, cou, ph); } };
  const N = edRgb('#15100f'), B = edRgb('#fffdf4'), Ro = edRgb(bord || '#e0301a'), J = edRgb(coeur || '#ffd23e');
  etoile(13, R * 0.5, R, 0, N, 0, 0.2); etoile(11, R * 0.24, R * 0.62, 0.02, B, 0, 0.5); traits(9, R * 0.86, R * 0.98, R * 0.34, 0, N, 0, 0.1);
  etoile(14, R * 0.56, R * 1.08, 0, Ro, 1, 0.9); etoile(14, R * 0.47, R * 0.94, 0.02, B, 1, 0.93); etoile(9, R * 0.16, R * 0.4, 0.04, J, 1, 0.3); traits(11, R * 0.95, R * 1.05, R * 0.3, 0, B, 1, 0.4);
  return edGeo({ position: [3, P], aI: [4, A] }); }

/* ================= LA COLERE DE IOP DESSINEE =================
   L'epee (la meme) tombe du ciel en biais, dans une trainee de feu en aplats ; plantee : une colonne claire jaillit le long de la lame, deux rubans de feu s'enroulent autour, une
   couronne de pointes rouges et orange, la terre qui gicle en pointes grises, le feu qui gonfle et tourne en fumee, un souffle dechire au sol. Tout reste dans la zone (1,8 case).
   Reprend tel quel de epeeDuCiel (29z) : le moment des degats, le son, la secousse, le saut des monstres autour, la lame rougie qui refroidit */
const ED_COLERE = () => edForme('colere', () => ({
  pics: edGeoPics([{ n: 15, el: [0.75, 1.3], l: [1.7, 2.7], w: 0.15, d: [0, 0.03], v: 0.3, c: ['#ff9a2a', '#e8531a', '#a81f12'], c2: ['#d8301a', '#a81a14', '#6a0f10'] }, { n: 17, el: [0.28, 0.8], l: [1.25, 1.95], w: 0.17, d: [0.02, 0.06], v: 0.4, c: ['#e9e2d2', '#b9b09f', '#7d756a'], c2: ['#8d8478', '#5d564e', '#3d3833'] }]),
  ruban: edGeoRuban([{ r: [1.5, 0.5], y: [0.35, 3.4], tours: 1.3, phase: 0.4, w: 0.95 }, { r: [1.2, 0.55], y: [0.6, 3.9], tours: 1.15, phase: 3.5, w: 0.78 }]),
  boules: edGeoBoules([{ n: 8, r: [0.85, 1.25], s: [0.5, 0.74], y: 0.2, chaud: 1, d: [0, 0.06], v: 0.78 }, { n: 5, r: [0.25, 0.5], s: [0.42, 0.6], y: 1.5, chaud: 1, d: [0.05, 0.14], v: 0.72 }, { n: 10, r: [1.3, 1.65], s: [0.24, 0.42], d: [0.05, 0.14], v: 0.8 }]),
  gouttes: edGeoGouttes(20, [3.2, 6.6], [2.2, 6.4], ['#c21f16', '#ffb02e', '#3a3430', '#ff7a1e', '#8a1512'], [0.42, 0.85]),
  sol: edGeoSol(1.45, 1.95), impact: edGeoImpact(1.95), langues: edGeoLangues(9, 1.35, [0.8, 1.35]) }));
function colereDessinee(suivre, direct) {
  const G = ED_COLERE(), k = Math.min(2.2, Math.max(1, suivre.haut / 1.6)), kE = 1.4 * k, T_APPEL = direct ? 0 : 0.06, T_CHUTE = direct ? 0.05 : 0.12, T_TENUE = 2.2, T_FIN = 0.55, T_IMP = T_APPEL + T_CHUTE, HC = 22, pp = paysanMesh.position;
  emettre(FX_LUM, 10, { x: pp.x, y: pp.y + 1.2, z: pp.z, r: 0.12, v: [0, 16, 0], dv: 1, vie: [0.2, 0.32], taille: [0.22, 0.05], c: ['#ffffff', '#ffd36a'], a: 0.9, etire: 0.02 }); son('colereIop', T_IMP); /* (l'appel, plus court qu'avant) */
  const epee = modeleEpeeCiel(), chauffe = chaufferEpee(epee), g = new T.Group(), axe = new T.Group(), q = new T.Quaternion(), pench = new T.Quaternion().setFromEuler(new T.Euler(0.08, 0, -0.4)), vib = new T.Quaternion(), retourne = new T.Quaternion().setFromAxisAngle(new T.Vector3(0, 0, 1), Math.PI), AZ = new T.Vector3(0, 0, 1), haut = new T.Vector3();
  const C = (c) => ({ value: new T.Color(c) }), plat = [];
  const pose = (geo, vs, fs, u, dans, ordre) => { const m = edMesh(geo, edMat(vs, fs, u), ordre); m.visible = false; dans.add(m); plat.push(m); return m; };
  const trainee = pose(edGeoCol(), ED_VS_COL, ED_FS_COL, { uMince: { value: 1 }, uHaut: { value: 1.3 }, uC1: C('#fff3c2'), uC2: C('#ffb52e'), uC3: C('#ee5a14') }, axe);
  const col = pose(edGeoCol(), ED_VS_COL, ED_FS_COL, { uMince: { value: 1 }, uHaut: { value: 1.3 }, uC1: C('#fffbea'), uC2: C('#ffe08a'), uC3: C('#ffb02e') }, axe);
  const rub = pose(G.ruban, ED_VS_RUBAN, ED_FS_RUBAN, { uTete: { value: 0 }, uRonge: { value: 0 }, uGonfle: { value: 0.14 }, uC1: C('#fff4cc'), uC2: C('#ffcf52'), uC3: C('#ff8a1c'), uC4: C('#e03a12') }, axe);
  const pics = pose(G.pics, ED_VS_PICS, ED_FS_UNI, {}, g), boules = pose(G.boules, ED_VS_BOULES, ED_FS_BOULES, {}, g), gouttes = pose(G.gouttes, ED_VS_GOUTTES, ED_FS_UNI, {}, g), sol = pose(G.sol, ED_VS_SOL, ED_FS_SOL, { uVie: { value: 1.7 } }, g), langues = pose(G.langues, ED_VS_LANGUES, ED_FS_LANGUES, {}, g);
  const lueur = edMesh(GEO_PLAN, new T.MeshBasicMaterial({ map: LUEUR_TEX, color: '#ff9a3a', transparent: true, depthWrite: false, blending: T.AdditiveBlending, opacity: 0 }), 5); g.add(lueur); epee.visible = false; scene.add(g, epee); g.add(axe);
  let t = 0, frappe = false, force = false, P = suivre().clone(), y0 = solSous(P), fond = false;
  effets.push((dt) => { t += dt; if (force && !frappe) t = Math.max(t, T_IMP); if (!frappe) { P.copy(suivre()); y0 = solSous(P); }
    const u = Math.max(0, Math.min(1, (t - T_APPEL) / T_CHUTE)), ap = t - T_IMP; q.setFromAxisAngle(AXE_Y, frappe ? g.userData.yaw : (g.userData.yaw = versCameraY(P))); g.position.set(P.x, y0, P.z); axe.quaternion.copy(q).multiply(pench); axe.scale.setScalar(k); haut.set(0, 1, 0).applyQuaternion(axe.quaternion); [pics, boules, gouttes, sol, langues].forEach((m) => m.scale.setScalar(k));
    /* l'epee, le long de l'axe penche */
    let d = 2.2 * kE + HC * (1 - u * u), sy = kE * (u < 1 ? 1 + 0.35 * u : 1), a = 0; if (ap > 0) { d = 2.2 * kE - 0.18 * kE * Math.exp(-ap * 18); sy = kE * (1 - 0.12 * Math.exp(-ap * 14) * Math.cos(ap * 40)); a = 0.07 * Math.exp(-ap * 7) * Math.sin(ap * 46); }
    epee.visible = t >= T_APPEL; epee.scale.set(kE, sy, kE); epee.position.set(P.x + haut.x * d, y0 + haut.y * d, P.z + haut.z * d); epee.quaternion.copy(axe.quaternion).multiply(vib.setFromAxisAngle(AZ, a)).multiply(retourne);
    trainee.visible = t >= T_APPEL && ap < 0.05; trainee.position.y = (d - 2.6 * kE) / k; trainee.scale.set(0.62, 7.5, 0.62); trainee.material.uniforms.uT.value = t;
    if (ap <= 0) chauffe(0.55 + 0.45 * u); else { const fr = Math.max(0, Math.min(1, (ap - 0.35) / (T_TENUE - 0.45))); chauffe(1 - Math.pow(fr, 0.8)); }
    if (u >= 1 && !frappe) { frappe = true; plat.forEach((m) => { if (m !== trainee) m.visible = true; }); { const vic = combat && combat.monstres.filter((o) => o.m && o.etat === 'actif').map((o) => [Math.hypot(o.x - P.x, o.z - P.z), o]).sort((x, y) => x[0] - y[0])[0], o = vic && vic[0] < 1 ? vic[1] : null; let ph = null; try { ph = o && edPhoto(o.m, Math.max(1.6, (o.haut || 1.6) * 0.85), (o.haut || 1.6) * 0.5); } catch (e) { /* (le choc passe sans l'ombre) */ } edChoc(P.x, y0 + k, P.z, G.impact, k, ph); } secousse(0.45, 0.55); flashLumiere(P.x, y0 + 1.2, P.z, '#ff7a1e', 2.4, 11, 0.7); if (typeof eclatsRoche === 'function') eclatsRoche(P.x, y0, P.z, 6, 1.4);
      emettre(FX_VIF, 22, { x: P.x, y: y0 + 0.2, z: P.z, r: 0.3, v: [0, 2, 0], dv: 7, haut: true, vie: [0.3, 0.6], taille: [0.1, 0.02], c: ['#ffffff', '#ffd36a', '#e8a21e'], grav: 9, frein: 1.4, etire: 0.04, sol: y0 + 0.04, rebond: 0.3 }); soulevementIop(P.x, P.z, 1.8 * k); }
    if (frappe) { const s = Math.max(0.0001, ap); plat.forEach((m) => { if (m !== trainee) m.material.uniforms.uT.value = s; });
      const cu = col.material.uniforms, m = s < 0.05 ? 0.6 + 0.8 * s / 0.05 : 1.4 * Math.pow(Math.max(0, 1 - (s - 0.05) / 0.4), 1.4); cu.uMince.value = m; col.visible = m > 0.02; col.scale.set(0.42, 4.6 * Math.min(1, s / 0.05), 0.42);
      const ru = rub.material.uniforms; ru.uTete.value = 1.05 * (1 - Math.pow(1 - Math.min(1, s / 0.17), 2)); ru.uRonge.value = Math.max(0, (s - 0.3) / 0.75); rub.rotation.y = -s * 3.4 * Math.exp(-s * 0.7); rub.visible = s < 1.1;
      pics.visible = s < 0.65; boules.visible = s < 1.1; gouttes.visible = s < 0.75; langues.visible = s < 2; sol.visible = s < 1.7;
      lueur.position.y = 1.3 * k; versCamera(lueur); lueur.scale.setScalar(5.2 * k); lueur.material.opacity = 0.5 * Math.max(0, 1 - s / 0.9); }
    if (ap > T_TENUE) { const f = Math.min(1, (ap - T_TENUE) / T_FIN); if (!fond) { fond = true; epee.traverse((o) => { if (!o.material) return; o.material = o.material.clone(); o.material.userData.o0 = o.material.opacity; o.material.transparent = true; o.material.depthWrite = false; });
        for (let i = 0; i < 14; i++) { const h = (0.2 + 2.6 * fxAlea()) * kE; emettre(FX_LUM, 1, { x: P.x + haut.x * h, y: y0 + haut.y * h, z: P.z + haut.z * h, r: 0.18 * k, v: [0, 1.2, 0], dv: 1, vie: [0.4, 0.7], taille: [0.16, 0.02], c: ['#ffffff', '#ffd36a'], a: 1, frein: 1 }); } }
      epee.traverse((o) => { if (o.material) o.material.opacity = o.material.userData.o0 * (1 - f); }); }
    if (ap >= T_TENUE + Math.max(T_FIN, 0.6)) { jeter(epee, g); return true; } return false; });
  return { declencher(fn) { force = true; fn(); } };
}
/* ================= LE FEU DESSINE (« le feu des torches, bougies, batiments en feu etc. aussi, on peut faire mieux », Mathieu, 26/12/2026) =================
   Une goutte de feu : le coeur creme en bas, puis jaune, orange, rouge ; des langues qui s'enroulent et des bouts qui se detachent et montent ; 14 dessins par seconde.
   Un foyer entier (toutes ses flammes et ses braises) = un seul appel de dessin, plus un pour sa lueur et un pour sa fumee, au lieu d'une piece par braise et par bouffee (jusqu'a 41). */
const ED_FLAMME = `float edMx(float a, float b, float k){ float h = clamp(0.5 + 0.5 * (a - b) / k, 0.0, 1.0); return mix(b, a, h) + k * h * (1.0 - h); }
  float edGoutte(vec2 p, float s){ p /= max(s, 0.001); p.x *= 1.0 + 0.55 * max(0.0, p.y); p.y *= p.y > 0.0 ? 0.52 : 0.95; return (1.0 - length(p)) * s; }
  vec4 edFlamme(vec2 uv, float temps, float gr, vec3 c1, vec3 c2, vec3 c3, vec3 c4){ float T = floor(temps * 14.0) / 14.0 + gr * 13.0, y = uv.y, x = (uv.x - 0.5) * 2.0, vent = y * y * (0.42 * sin(y * 4.6 - T * 5.6) + 0.16 * sin(y * 10.0 - T * 9.0 + gr)); vec2 p = vec2(x - vent, y);
    float s = clamp(p.y / (0.80 + 0.09 * sin(T * 3.7)), 0.0, 1.0), w = 0.88 * sqrt(s) * pow(1.0 - s, 1.15) * (1.0 + 0.15 * sin(p.y * 17.0 - T * 9.0) * smoothstep(0.15, 0.5, p.y)), d = (s <= 0.0 || s >= 1.0) ? -0.3 : w * 1.5 - abs(p.x);
    for (int i = 0; i < 4; i++) { float f = float(i), k = fract(T * 0.62 + f * 0.27 + gr), c = mod(f, 2.0) * 2.0 - 1.0; vec2 o = vec2(c * (0.44 - 0.42 * k) + 0.10 * sin(k * 7.0 + f), 0.18 + 0.74 * k); d = edMx(d, edGoutte(vec2(x - o.x - vent * 0.55, y - o.y), 0.24 * smoothstep(0.0, 0.18, k) * (1.0 - 0.82 * k)), 0.045); }
    if (d <= 0.0) return vec4(0.0); float k = d * 1.4 + (0.40 - y) * 0.62 + 0.06 * sin(p.x * 15.0 + p.y * 9.0 - T * 4.0) * smoothstep(0.05, 0.3, d); return vec4(k > 0.62 ? c1 : k > 0.44 ? c2 : k > 0.15 ? c3 : c4, smoothstep(0.0, 0.018, d)); }`;
/* (les deux shaders de flamme du jeu, memes uniforms : tout ce qui les emploie, forge, atelier, cheminees, boutiques, gardiens, change d'un coup) */
const ED_FEU_FS = 'varying vec2 vUv; uniform float uT; uniform float uS;\n' + ED_FLAMME + 'void main(){ gl_FragColor = edFlamme(vUv, uT, uS, vec3(1.0, 0.98, 0.86), vec3(1.0, 0.83, 0.29), vec3(1.0, 0.57, 0.11), vec3(0.95, 0.30, 0.06)); if (gl_FragColor.a <= 0.0) discard; }';
const ED_FLAMME_FS = 'varying vec2 vUv; uniform float uT; uniform float uS; uniform vec3 uC1; uniform vec3 uC2; uniform vec3 uC3; uniform vec3 uC4; uniform vec3 uC5;\n' + ED_FLAMME + 'void main(){ gl_FragColor = edFlamme(vUv, uT, uS, uC1, uC2, uC3, uC4); if (gl_FragColor.a <= 0.0) discard; }';
/* les flammes et leurs braises en une seule piece, tournees vers la camera par la carte graphique ; aQ : hauteur, graine, genre (0 flamme, 1 braise), phase */
const ED_VS_FEU = `attribute vec3 aP; attribute vec4 aQ; attribute vec2 aS; uniform float uT, uMonte; varying vec2 vU; varying float vG, vB, vK; void main(){ vU = aS + vec2(0.5, 0.0); vG = aQ.y; vB = aQ.z; float e = length(modelMatrix[1].xyz), h = aQ.x; vec3 p = aP; vec2 o;
    if (aQ.z < 0.5) { p.y += h * 0.42; o = vec2(aS.x * h * 0.85, (aS.y - 0.5) * h); vK = 0.0; }
    else { float k = fract(uT * 0.6 + aQ.w), a = aQ.y * 6.28 + floor(uT * 0.6 + aQ.w) * 2.4; vK = k; p += vec3(cos(a) * h * 0.4 + sin(k * 8.0 + a) * h * 0.12, h * 0.55 + k * uMonte, sin(a) * h * 0.4); float s = (1.0 - k * k) * smoothstep(0.0, 0.08, k); o = vec2(aS.x * 0.055 + (aS.y - 0.5) * cos(k * 8.0 + a) * 0.05, (aS.y - 0.5) * 0.14) * s * min(1.0, h * 1.4); }
    vec4 m = modelViewMatrix * vec4(p, 1.0); m.xy += o * e; gl_Position = projectionMatrix * m; }`;
const ED_FS_FEU = `uniform float uT; uniform vec3 uC1, uC2, uC3, uC4; varying vec2 vU; varying float vG, vB, vK;\n` + ED_FLAMME + `void main(){ if (vB > 0.5) { if (abs(vU.x - 0.5) * 2.0 + abs(vU.y - 0.5) * 2.0 > 1.0) discard; gl_FragColor = vec4(vK < 0.3 ? uC2 : vK < 0.65 ? uC3 : uC4, 1.0); return; } gl_FragColor = edFlamme(vU, uT, vG, uC1, uC2, uC3, uC4); if (gl_FragColor.a <= 0.0) discard; }`;
const ED_VS_LUEUR = `attribute vec3 aP; attribute vec4 aQ; attribute vec2 aS; uniform float uT; varying vec2 vU; varying float vF; void main(){ vU = aS + vec2(0.5, 0.0); float e = length(modelMatrix[1].xyz), t = floor(uT * 14.0) / 14.0; vF = 0.6 + 0.12 * sin(t * 9.0 + aQ.y * 9.0) + 0.08 * sin(t * 23.0 + aQ.y * 5.0); vec4 m = modelViewMatrix * vec4(aP + vec3(0.0, aQ.x * 0.35, 0.0), 1.0); m.xy += (aS - vec2(0.0, 0.5)) * aQ.w * e; gl_Position = projectionMatrix * m; }`;
/* la fumee : une seule colonne d'un seul ton par foyer (le bord en bouffees), rougie en bas par le feu */
const ED_VS_FUMEE = `attribute vec3 aP; attribute vec4 aQ; attribute vec2 aS; varying vec2 vU; varying float vG; void main(){ vU = aS + vec2(0.5, 0.0); vG = aQ.y; vec4 m = modelViewMatrix * vec4(aP, 1.0); vec3 h = (viewMatrix * vec4(0.0, 1.0, 0.0, 0.0)).xyz * 0.75 + vec3(0.0, 0.3, 0.0); m.xyz += vec3(aS.x * aQ.w, 0.0, 0.0) + h * aS.y * aQ.x; gl_Position = projectionMatrix * m; }`;
const ED_FS_FUMEE = `uniform float uT, uA; uniform vec3 uC1, uC2; varying vec2 vU; varying float vG; void main(){ float t = floor(uT * 14.0) / 14.0, d = -1.0; for (int i = 0; i < 12; i++) { float f = float(i), k = fract(t * 0.16 + f / 12.0 + vG), r = (0.13 + 0.17 * k) * (0.85 + 0.3 * fract(f * 0.37)) * smoothstep(0.0, 0.1, k) * (1.0 - smoothstep(0.72, 1.0, k)); vec2 o = vec2(0.5 + 0.17 * k * sin(k * 5.5 + vG * 6.0 - t * 0.5) + 0.05 * sin(f * 2.4), 0.03 + 0.88 * k); d = max(d, r - length((vU - o) * vec2(1.0, 1.9))); }
    if (d <= 0.0) discard; gl_FragColor = vec4(mix(uC2, uC1, smoothstep(0.05, 0.3, vU.y)), uA * smoothstep(0.0, 0.012, d) * (1.0 - 0.5 * smoothstep(0.5, 1.0, vU.y))); }`;
function edQuads(L) { const P = [], Q = [], S = [], I = []; L.forEach((q) => { const b = S.length / 2; [[-0.5, 0], [0.5, 0], [0.5, 1], [-0.5, 1]].forEach((s) => { P.push(q[0], q[1], q[2]); Q.push(q[3], q[4], q[5], q[6]); S.push(s[0], s[1]); }); I.push(b, b + 1, b + 2, b, b + 2, b + 3); });
  const g = new T.BufferGeometry(); g.setAttribute('position', new T.Float32BufferAttribute(P, 3)); g.setAttribute('aP', new T.Float32BufferAttribute(P, 3)); g.setAttribute('aQ', new T.Float32BufferAttribute(Q, 4)); g.setAttribute('aS', new T.Float32BufferAttribute(S, 2)); g.setIndex(I); return g; }
/* pts : [[x, y, z, hauteur]] ; o : { pal, braises, halo (x hauteur), monte (hauteur des braises), fumee : null ou { n, h, l, a, c } } */
function edFeu(pts, o) { const grp = new T.Group(), P = PALETTES_FEU[o.pal || 'orange'], U = { uT: { value: 0 }, uMonte: { value: o.monte || 1.6 } }; P.c.slice(0, 4).forEach((c, k) => { U['uC' + (k + 1)] = { value: new T.Color(c) }; });
  const met = (geo, mat, ordre) => { const m = new T.Mesh(geo, mat); m.renderOrder = ordre; geo.computeBoundingSphere(); geo.boundingSphere.radius += o.marge || 0; m.castShadow = m.receiveShadow = false; m.raycast = () => {}; grp.add(m); return m; }, M = (vs, fs, u, plus) => new T.ShaderMaterial(Object.assign({ uniforms: u, vertexShader: vs, fragmentShader: fs, transparent: true, depthWrite: false }, plus));
  const L = pts.map((p) => [p[0], p[1], p[2], p[3], Math.random() * 3, 0, 0]); for (let i = 0; i < (o.braises || 0); i++) { const p = pts[i % pts.length]; L.push([p[0], p[1], p[2], p[3], Math.random(), 1, Math.random()]); }
  o = Object.assign({ marge: Math.max(...pts.map((p) => p[3])) * 2 + (o.monte || 1.6) + (o.fumee ? o.fumee.h : 0) }, o); met(edQuads(L), M(ED_VS_FEU, ED_FS_FEU, U), 6);
  const UL = { uT: U.uT, uTex: { value: lueurDe(o.pal || 'orange') } }; met(edQuads(pts.map((p) => [p[0], p[1], p[2], p[3], Math.random() * 6, 0, p[3] * (o.halo || 2)])), M(ED_VS_LUEUR, 'uniform sampler2D uTex; varying vec2 vU; varying float vF; void main(){ gl_FragColor = texture2D(uTex, vU); gl_FragColor.a *= vF; }', UL, { blending: T.AdditiveBlending }), 5);
  const F = o.fumee; if (F) met(edQuads(pts.slice(0, F.n).map((p) => [p[0], p[1] + p[3] * 0.7, p[2], F.h, Math.random(), 0, F.l])), M(ED_VS_FUMEE, ED_FS_FUMEE, { uT: U.uT, uA: { value: F.a }, uC1: { value: new T.Color(F.c) }, uC2: { value: new T.Color(F.c).lerp(new T.Color('#ff7a2a'), 0.5) } }), 4);
  grp.userData.maj = (dt) => { U.uT.value += dt; }; return grp; }
const feuDessineIci = () => EFFETS_DESSINES.la && (EFFETS_DESSINES.tous || (typeof P12_ICI !== 'undefined' && P12_ICI));
/* toutes les autres flammes (bougies, forge, atelier, cheminees, cabane, boutiques, gardiens, rats) prennent le dessin de ces deux textes au moment ou elles se fabriquent :
   les changer les change toutes ; la goutte etant plus fine que l'ancienne flamme, leur plan grandit d'un tiers a partir de sa base */
if (feuDessineIci()) { FEU_FS = ED_FEU_FS; FLAMME_FS = ED_FLAMME_FS; FEU_VS = 'varying vec2 vUv; void main(){ vUv = uv; vec2 p = (position.xy + vec2(0.0, 0.42)) * 1.35 - vec2(0.0, 0.42); gl_Position = projectionMatrix * modelViewMatrix * vec4(p, position.z, 1.0); }'; }
{ const fo = foyer; foyer = function (pts, fort) { if (!feuDessineIci()) return fo(pts, fort); const g = edFeu(pts.map((p) => [p[0], p[1], p[2], p[3] * 1.3]), { braises: fort ? 18 : 7, halo: fort ? 2.6 : 2, monte: fort ? 2.6 : 1.6, fumee: fort ? { n: 2, h: 4.2, l: 2.3, a: 0.72, c: '#3a3231' } : { n: 1, h: 2.7, l: 1.5, a: 0.5, c: '#b9b2aa' } }); scene.add(g); return g; };
  const fv = flammeVivante; flammeVivante = function (parent, p, o) { if (!feuDessineIci()) return fv(parent, p, o); o = Object.assign({ h: 0.6, pal: 'orange', braises: 3, halo: 1.9, vit: 1 }, o || {}); const g = edFeu([[0, 0, 0, o.h * 1.35]], { pal: o.pal, braises: o.braises, halo: o.halo / 1.35, monte: o.h * 2.2 }); /* (la goutte est plus fine que l'ancienne flamme : un tiers plus grande) */ g.position.copy(p); parent.add(g); return { g, maj: (dt) => g.userData.maj(dt * o.vit) }; }; }

{ const epeeDuCielED = epeeDuCiel; epeeDuCiel = function (suivre, direct) { return feuDessineIci() ? colereDessinee(suivre, direct) : epeeDuCielED(suivre, direct); }; }
/* prets d'avance : au debut d'un combat, chaque dessin de la Colere est prepare une fois (sinon la premiere Colere faisait un a-coup) ; les matieres sont gardees expres, leur programme avec */
const ED_PRET = { g: null };
function edPrechauffer() { if (ED_PRET.g || !feuDessineIci()) return 0; const t0 = performance.now(), G = ED_COLERE(), g = ED_PRET.g = new T.Group(), n = (v) => ({ value: v }), C = () => ({ value: new T.Color('#ffffff') });
  [[G.pics, ED_VS_PICS, ED_FS_UNI, {}], [G.gouttes, ED_VS_GOUTTES, ED_FS_UNI, {}], [G.impact, ED_VS_IMPACT, ED_FS_UNI, { uPhase: n(0) }], [G.boules, ED_VS_BOULES, ED_FS_BOULES, {}], [G.sol, ED_VS_SOL, ED_FS_SOL, { uVie: n(1.7) }], [G.langues, ED_VS_LANGUES, ED_FS_LANGUES, {}],
    [G.ruban, ED_VS_RUBAN, ED_FS_RUBAN, { uTete: n(1), uRonge: n(0), uGonfle: n(0), uC1: C(), uC2: C(), uC3: C(), uC4: C() }], [edGeoCol(), ED_VS_COL, ED_FS_COL, { uMince: n(1), uHaut: n(1.3), uC1: C(), uC2: C(), uC3: C() }]].concat(window.ED_PRETS_EN_PLUS ? ED_PRETS_EN_PLUS() : []).forEach(([geo, vs, fs, u]) => { const m = edMesh(geo, edMat(vs, fs, u)); m.material.uniforms.uT.value = 0.2; g.add(m); });
  const d = new T.Vector3(); camera.getWorldDirection(d); g.position.copy(camera.position).addScaledVector(d, 10); scene.add(g); const rt = new T.WebGLRenderTarget(64, 64), av = rendu.getRenderTarget(); try { rendu.setRenderTarget(rt); rendu.render(scene, camera); } catch (e) { /* (le jeu continue sans) */ } finally { rendu.setRenderTarget(av); scene.remove(g); rt.dispose(); } return Math.round(performance.now() - t0); }
{ const nc = nouveauCombat; nouveauCombat = function () { const r = nc.apply(this, arguments); try { edPrechauffer(); } catch (e) { /* rien */ } return r; }; }
