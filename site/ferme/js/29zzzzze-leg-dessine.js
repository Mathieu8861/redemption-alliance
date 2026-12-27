'use strict';
/* LES SORTS DES ARMES LEGENDAIRES, DESSINES UN PAR UN (27/12/2026, « Oui, les légendaires », puis « fait moi valider sort après sort avant stp via discord », Mathieu) : chaque sort est montre avant / apres,
   et n'entre dans LEG_DESSINES.valides qu'apres SON oui ; tant qu'il n'y est pas, meme sur son compte, c'est l'ancien dessin (essai : true seulement dans les films et les controles).
   Memes degats, memes instants, memes sons. Sur le seul compte de Mathieu (feuDessineIci). */
const LEG_DESSINES = { valides: ['tempete'], essai: false };
const legDessine = (nom) => typeof feuDessineIci === 'function' && feuDessineIci() && (LEG_DESSINES.essai || LEG_DESSINES.valides.includes(nom));
const LEG_DESSIN = {};

/* ================= LA TEMPETE DE FEUILLES (Arc de Seve, Cra) : LA TORNADE DE FEUILLES ================= : son corps est fait de vraies feuilles, VERTES du debut a la fin (« j'aime ta proposition, juste
   laisse la de couleur verte du début à la fin et c'est good », Mathieu, 27/12/2026 ; le premier essai passait du vert a l'or puis au roux) ; a la fin tout tombe. Une guirlande de feuilles posee au sol marque le bord de la zone, elle saute a chaque coup de vent
   (toutes les 0,5 s, l'instant des degats). Trois appels de dessin a la place d'une trentaine */
{
  const VERTS = `vec3 vert(float j){ return j < 0.34 ? vec3(0.62, 0.84, 0.26) : j < 0.7 ? vec3(0.42, 0.72, 0.21) : vec3(0.25, 0.58, 0.19); }`; /* (trois verts melanges, une feuille = un vert) */
  const OND = `vec2 ond(float h){ return vec2(sin(uT * 4.0 + h * 4.5), cos(uT * 3.3 + h * 3.8)) * 0.2 * h; }`;
  /* une feuille : deux moities de tons differents, une nervure claire, une queue ; aQ = place dans la feuille, ton (0 clair, 1 fonce, 2 nervure), hasard */
  const demi = [[0, 1], [0.2, 0.66], [0.17, 0.52], [0.44, 0.34], [0.33, 0.16], [0.46, -0.12], [0.2, -0.36], [0, -0.52]];
  function feuilles(n, f) { const L = [], Q = [], I = []; for (let i = 0; i < n; i++) { const l = f(i), j = edAlea(), pt = (x, y, t) => { L.push(...l); Q.push(x, y, t, j); return Q.length / 4 - 1; };
    [1, -1].forEach((c, t) => { const o = pt(0, 0, t), P = demi.map(([x, y]) => pt(x * c, y, t)); for (let k = 0; k < P.length - 1; k++) I.push(o, P[k], P[k + 1]); });
    const a = pt(-0.035, 0.8, 2), b = pt(0.035, 0.8, 2), c = pt(0.05, -0.95, 2), d = pt(-0.05, -0.95, 2); I.push(a, b, c, a, c, d); } return edGeo({ position: [3, new Array(L.length / 4 * 3).fill(0)], aL: [4, L], aQ: [4, Q] }, I); }
  const GEO = () => edForme('legTempete', () => { const P = [], U = [], I = [], n = 48, m = 16; for (let y = 0; y <= m; y++) for (let x = 0; x <= n; x++) { P.push(0, 0, 0); U.push(x / n, y / m); if (x < n && y < m) { const b = y * (n + 1) + x; I.push(b, b + 1, b + n + 2, b, b + n + 2, b + n + 1); } }
    return { corps: edGeo({ position: [3, P], aU: [2, U] }, I), vol: feuilles(54, (i) => [edAlea() * 6.283, i / 54, edEntre(4.6, 7.2), edEntre(0.3, 0.54)]), bord: feuilles(30, (i) => [i / 30 * 6.283 + edEntre(-0.06, 0.06), edEntre(-0.09, 0.05), edEntre(-0.5, 0.5), edEntre(0.27, 0.38)]) }; });
  const TETE = `uniform float uT, uF, uK, uR, uH, uFin, uTic; `, PEINT = `vC = aQ.z > 1.5 ? mix(sa, vec3(1.0, 0.95, 0.62), 0.6) : sa * ((aQ.z > 0.5) == (fl > 0.0) ? 0.72 : 1.0);`;
  const VS_CORPS = TETE + `attribute vec2 aU; varying vec2 vU; ` + OND + ` void main(){ vU = aU; float h = aU.y, a = aU.x * 6.28318, r = uR * (0.13 + 0.66 * pow(h, 1.2)) * (1.0 + 0.05 * sin(a * 3.0 + uT * 9.0 + h * 8.0)) * (0.7 + 0.3 * uF); vec3 p = vec3(cos(a) * r, 0.04 + uH * h * uK, sin(a) * r); p.xz += ond(h); gl_Position = projectionMatrix * modelViewMatrix * vec4(p, 1.0); }`;
  const FS_CORPS = TETE + `varying vec2 vU; ` + VERTS + ` void main(){ float a = vU.x * 6.28318, h = vU.y, b = fract(vU.x - pow(h, 0.8) * 3.6 + uT * 1.9), w = (0.50 + 0.09 * sin(a * 2.0 + h * 9.0 + uT * 5.0) + 0.14 * uTic) * smoothstep(0.0, 0.1, h) * (1.0 - 0.9 * smoothstep(0.72, 1.0, h)) * uF * (1.0 - uFin); if (b > w || w < 0.03) discard; float q = b / w; vec3 c = vec3(0.42, 0.72, 0.21);
    c = q < 0.16 ? mix(c, vec3(1.0, 0.98, 0.72), 0.72) : q < 0.66 ? c : c * 0.66; gl_FragColor = vec4(gl_FrontFacing ? c : c * 0.62, 1.0); }`;
  const VS_VOL = TETE + `attribute vec4 aL, aQ; varying vec3 vC; ` + VERTS + OND + ` void main(){ float j = aQ.w, h = fract(aL.y + uT * (0.26 + 0.12 * j)), a = aL.x - uT * aL.z * (1.25 - 0.5 * h), r = uR * (0.18 + 0.92 * pow(h, 1.25)) * (1.0 + 0.1 * sin(uT * 3.0 + j * 40.0)) + uFin * (0.5 + 1.2 * j); float y = mix(0.12 + uH * h * uK, 0.06, uFin * uFin); vec3 c = vec3(cos(a) * r, y, sin(a) * r); c.xz += ond(h);
    vec4 m = modelViewMatrix * vec4(c, 1.0); vec2 d = normalize((modelViewMatrix * vec4(sin(a), 0.45, -cos(a), 0.0)).xy + vec2(0.0001, 0.0)); float g = 0.7 * sin(uT * 5.0 + j * 30.0); d = vec2(d.x * cos(g) - d.y * sin(g), d.x * sin(g) + d.y * cos(g)); float fl = cos(uT * (6.0 + 5.0 * j) + j * 50.0); fl = sign(fl) * max(0.28, abs(fl));
    float s = aL.w * smoothstep(0.0, 0.1, h) * (1.0 - smoothstep(0.88, 1.0, h)) * uF * (1.0 - smoothstep(0.55, 1.0, uFin)); m.xy += (d * aQ.y + vec2(-d.y, d.x) * aQ.x * fl) * s; m.z += aQ.z > 1.5 ? 0.02 : 0.0; vec3 sa = vert(j); ` + PEINT + ` gl_Position = projectionMatrix * m; }`;
  const VS_BORD = TETE + `attribute vec4 aL, aQ; varying vec3 vC; ` + VERTS + ` void main(){ float j = aQ.w, o = 1.0 - pow(1.0 - min(1.0, uT / 0.3), 3.0), a = aL.x - uT * 1.7, r = (uR + aL.y) * o + uFin * 0.5 * j, s = aL.w * uF * (1.0 - smoothstep(0.5, 1.0, uFin)), fl = 1.0, t = aL.z + 0.35 * sin(uT * 4.0 + j * 20.0); vec2 u = vec2(cos(a), sin(a)), d = vec2(u.y, -u.x); d = vec2(d.x * cos(t) - d.y * sin(t), d.x * sin(t) + d.y * cos(t));
    vec2 q = d * aQ.y + vec2(-d.y, d.x) * aQ.x; vec3 p = vec3(u.x * r + q.x * s, 0.06 + uTic * (0.15 + 0.4 * j) + (aQ.z > 1.5 ? 0.012 : 0.0) + aQ.x * aQ.x * s * 0.5, u.y * r + q.y * s); vec3 sa = vert(j); ` + PEINT + ` gl_Position = projectionMatrix * modelViewMatrix * vec4(p, 1.0); }`;
  const uni = (R) => ({ uF: { value: 0 }, uK: { value: 0 }, uR: { value: R }, uH: { value: 3.3 }, uFin: { value: 0 }, uTic: { value: 0 } });
  const pieces = (R) => { const G = GEO(); return [[G.corps, VS_CORPS, FS_CORPS, uni(R)], [G.vol, VS_VOL, ED_FS_UNI, uni(R)], [G.bord, VS_BORD, ED_FS_UNI, uni(R)]]; };
  LEG_DESSIN.tempete = (x, y, z, R, D) => { const g = new T.Group(), M = pieces(R).map((q) => { const m = edMesh(q[0], edMat(q[1], q[2], q[3])); g.add(m); return m; }); g.position.set(x, y, z); scene.add(g); let tic = 0;
    return { tic() { tic = 1; }, fin() { jeter(g); }, maj(px, py, pz, dt, t) { g.position.set(px, py, pz); tic = Math.max(0, tic - dt / 0.3); const e = Math.min(1, t / 0.32), fin = Math.max(0, 1 - (D - t) / 0.5), k = 1 - Math.pow(1 - e, 3) + 0.12 * Math.sin(e * Math.PI);
      M.forEach((m, i) => { const u = m.material.uniforms; u.uT.value = t; u.uF.value = Math.min(1, t / 0.2); u.uK.value = k; u.uFin.value = fin; u.uTic.value = tic * tic; if (i === 1) u.uR.value = R * 0.8; else if (i === 0) u.uR.value = R; }); } }; };
  { const e0 = window.ED_PRETS_EN_PLUS; window.ED_PRETS_EN_PLUS = () => (classeDe() === 'cra' && legDessine('tempete') ? e0().concat(pieces(2.2)) : e0()); }
}
/* ce qui arrive au monstre touche (29zb-juice-leg.js : blanc, recul, etincelles, son) reste ; seuls l'anneau et l'etoile pales, communs a tous les sorts, laissent la place au dessin du sort */
{ const SANS_ANNEAU = { 'Tempête de feuilles': 'tempete' }, c0 = coupLegJuicy; coupLegJuicy = function () { const L = LEG_LANCERS[SRC_DEG], n = SANS_ANNEAU[String(SRC_DEG).split(' : ')[1]]; if (!L || !n || !legDessine(n)) return c0.apply(this, arguments); const a = arguments; return edMasque({ onde: edRien, etoileImpact: edRien }, () => c0.apply(this, a)); }; }
