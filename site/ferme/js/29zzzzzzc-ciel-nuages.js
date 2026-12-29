'use strict';
/* LE CIEL DE LA FERME, UNE MER DE NUAGES (29/12/2026, Mathieu, a la question « tu veux que je refasse aussi le ciel, dans l'esprit de celui de l'archipel ? » : « Ouais dans le delire de l'archipel »).
   Son compte seulement (CIEL2 ; ?ciel2=0 : le ciel d'avant). Le ciel etait peint sur une toile (des voiles flous, des rayons) ; c'est maintenant une mer de nuages en aplats francs, dessinee
   par la carte graphique sur un seul plan derriere tout le reste, comme celle du Donjon de l'Ambre, avec de la profondeur : les nuages ont une epaisseur (trois tranches decalees), ils se
   resserrent et palissent au loin, et l'horizon se decouvre quand la camera se couche. Elle ne bouge presque pas avec la camera (voir CN2.suit), derive avec le vent ; le soir elle passe par le
   rose, la nuit par le bleu profond avec des etoiles entre les nuages et, parfois, les aurores vertes et violettes ; sous la pluie elle se ferme et grisonne. Les iles au loin restent posees
   dessus (10-ciel.js). Les nuages du bord de l'ile sont tailles dans le meme style (un maillage chacun au lieu de cinq). */
const CIEL2 = ILE2 && !/[?&]ciel2=0/.test(location.search);
/* CE QUE LE CIEL SUIT DE LA CAMERA (29/12/2026, « quand on bouge la cam, ca donne mal a la tete direct le ciel ca bouge dans tous les sens », Mathieu) : il etait calcule comme un vrai decor en
   perspective derriere une ile qui, elle, n'en a pas ; il pivotait, basculait, grossissait et defilait a la fois. C'est maintenant un fond tres loin : un quart de tour ne le fait glisser que d'un
   dixieme de l'ecran, incliner la camera le monte a peine, et zoomer ne le change plus du tout. */
const CN2 = { q: null, s: 0, pas: 0, aur: 0, suit: { tour: 0.07, pente: 0.10, va: 0.003 }, a: null, a0: 0, x: 0, z: 0, vx: 0, vz: 0 };
const CN2_VS = 'varying vec2 vE; void main() { vE = position.xy; gl_Position = vec4(position.xy, 0.0, 1.0); }';
const CN2_FS = () => { const H = hexLD; return `precision highp float; varying vec2 vE; uniform sampler2D uG; uniform vec3 uR, uU, uF; uniform vec2 uE, uO; uniform float uT, uN, uP, uA, uK;
float net(float b, float x) { float a = fwidth(x) * 0.8 + 0.0012; return smoothstep(b - a, b + a, x); }
#define OMB pal(${H('#a3c4df')}, ${H('#ae8cbe')}, ${H('#356c90')})
#define COR pal(${H('#d5e6f1')}, ${H('#ecbdba')}, ${H('#5b97b2')})
#define SOM pal(${H('#fbfdfe')}, ${H('#ffe3c4')}, ${H('#9accd6')})
#define BRU pal(${H('#cfe5f2')}, ${H('#f3c3b0')}, ${H('#4c86a8')})
vec3 pal(vec3 j, vec3 s, vec3 n);
float ha(vec2 q) { return fract(sin(dot(q, vec2(12.9898, 78.233))) * 43758.5453); }
float nu(vec2 q) { return texture2D(uG, q).r * 0.60 + texture2D(uG, q * 2.63 + 0.31).r * 0.27 + texture2D(uG, q * 7.3 + vec2(uT * 0.0011, 0.17)).r * 0.13; }
/* un banc de nuages debout, au loin : des bosses rondes qui se chevauchent, eclairees d'en haut a gauche ; b0 sa hauteur a l'ecran, N le nombre de bosses sur le tour, g sa graine */
void banc(inout vec3 c, float az, float b, float b0, float N, float g, float vit, float bru) { float r1 = 6.2832 / N, y = (b0 - b) / r1; if (y > 2.6 || y < -0.8) return; float x = (az / 6.2832 + 0.5) * N + uT * vit, k0 = floor(x), z = -1.0, m = 0.0, am = 0.0; vec2 n = vec2(0.0);
  for (int j = -1; j <= 1; j++) { float k = k0 + float(j), kk = mod(k, N), e = smoothstep(0.42, 0.68, texture2D(uG, vec2(kk / N * 4.0 + g, g * 0.71)).r + 0.10 * uP); if (e < 0.22) continue;
    for (int i = 0; i < 3; i++) { float f = float(i), h1 = ha(vec2(kk, g + f * 1.7)), h2 = ha(vec2(kk, g + 3.0 + f)), r = (0.54 + 0.40 * h1) * (0.35 + 0.65 * e) * (1.0 - 0.14 * f); vec2 q = vec2(x - k - 0.15 - 0.7 * h2, y - r * 0.35 - f * 0.62 * e * e * (0.6 + 0.7 * h1)) / r; float d = length(q); am = max(am, 1.0 - smoothstep(1.0 - fwidth(d) * 1.5, 1.0, d)); float zz = sqrt(max(0.0, 1.0 - d * d)) * r + h2 * 0.18 - f * 0.10; if (d < 1.0 && zz > z) { z = zz; n = q; } } }
  if (am < 0.01) return; float l = dot(vec3(n, sqrt(max(0.0, 1.0 - dot(n, n)))), vec3(-0.46, 0.76, 0.46)); float v = l * smoothstep(0.05, 0.75, y), bs = texture2D(uG, vec2(x * 0.021 + g, 0.3)).r - 0.5; vec3 q = mix(OMB, COR, net(0.20, v * 0.26 + y * 0.42 + bs * 0.5)); q = mix(q, SOM, net(0.52, v * 0.60 + y * 0.34 + bs * 0.3)); q = mix(q, BRU, bru); c = mix(c, q, am * smoothstep(-0.10, 0.42, y + bs * 1.1)); }
vec3 pal(vec3 j, vec3 s, vec3 n) { return uN < 0.5 ? mix(j, s, uN * 2.0) : mix(s, n, uN * 2.0 - 1.0); }
void main() { if (uK < 0.5) discard; vec3 d = normalize(uF + uR * vE.x * uE.x + uU * vE.y * uE.y); float b = -d.y;
  vec3 bru = BRU, c;
  /* au-dessus de l'horizon : le ciel */
  vec3 ci = mix(bru, pal(${H('#7dbbe6')}, ${H('#b48fc4')}, ${H('#24557c')}), smoothstep(0.0, 0.22, -b)); ci = mix(ci, pal(${H('#4f9fdb')}, ${H('#6f74b8')}, ${H('#173a5c')}), smoothstep(0.18, 0.6, -b));
  if (b < 0.012) c = ci; else {
    vec2 p = d.xz / (b + 0.10) + uO, w = vec2(uT * 0.0021, uT * 0.0010), l = vec2(-0.020, 0.026); float S = 0.190, cou = 0.055 * uP;
    float a0 = nu((p + w) * S);
    c = mix(pal(${H('#4f9fd8')}, ${H('#7d78bd')}, ${H('#1c4a6e')}), pal(${H('#6db1e2')}, ${H('#9b87c4')}, ${H('#235880')}), net(0.35, a0 + cou)); c = mix(c, pal(${H('#93c8ec')}, ${H('#c49cc6')}, ${H('#2d6890')}), net(0.43, a0 + cou));
    if (uN > 0.5) { vec2 g = p * 8.0, k = floor(g), o = vec2(ha(k), ha(k + 5.3)) * 0.7 + 0.15; float e = ha(k + 9.1), r = length(fract(g) - o), ech = 0.55 + 0.45 * sin(uT * (0.7 + e * 2.0) + e * 40.0); c += vec3(0.75, 0.90, 0.95) * (1.0 - smoothstep(0.02, 0.09 + 0.05 * e, r)) * step(0.72, e) * ech * (uN * 2.0 - 1.0) * (1.0 - net(0.44, a0 + cou)) * smoothstep(0.10, 0.30, b); }
    /* les nuages : le pied dans l'ombre, le corps, le sommet au soleil ; chaque tranche un peu plus haut que la precedente (elle se decale vers nous : l'epaisseur) */
    float a1 = nu((p * 0.985 + w) * S), a2 = nu((p * 0.955 + w) * S), a2l = nu((p * 0.955 + w + l * 4.0) * S), so = a2 - a2l;
    c = mix(c, pal(${H('#a9c9e2')}, ${H('#b792c0')}, ${H('#3a7396')}), net(0.505, a1 + cou)); c = mix(c, pal(${H('#cfe2ef')}, ${H('#e3b3bd')}, ${H('#5590ae')}), net(0.525, a2 + cou));
    c = mix(c, pal(${H('#e8f2f8')}, ${H('#f7cfb9')}, ${H('#73aec4')}), net(0.525, a2 + cou) * net(0.004, so)); c = mix(c, pal(${H('#fbfdfe')}, ${H('#ffe6c6')}, ${H('#9accd6')}), net(0.60, a2 + cou) * net(0.016, so));
    c = mix(c, bru, (1.0 - smoothstep(0.03, 0.40, b)) * 0.85); }
  float az0 = atan(d.z, d.x); banc(c, az0, b, 0.030, 320.0, 1.0, 0.004, 0.60); banc(c, az0, b, 0.115, 230.0, 2.0, 0.006, 0.34); banc(c, az0, b, 0.235, 170.0, 3.0, 0.009, 0.10);
  c = mix(c, vec3(dot(c, vec3(0.3, 0.55, 0.15))) * vec3(0.86, 0.93, 1.02), uP * 0.38);
  if (uA > 0.01) { float az = atan(d.z, d.x); for (int i = 0; i < 2; i++) { float f = float(i), y0 = 0.30 + 0.12 * f + 0.07 * sin(az * 2.0 + uT * 0.05 + f * 2.1) + 0.025 * sin(az * 7.0 - uT * 0.11 + f), h = y0 - b, st = texture2D(uG, vec2(az * 0.9 + f * 0.3 + uT * 0.002, 0.5 + uT * 0.001)).r;
      float al = smoothstep(-0.012, 0.012, h) * (1.0 - smoothstep(0.0, 0.10 + 0.14 * st, h)) * smoothstep(-0.9, 0.3, sin(az * 1.0 + f * 2.6 + uT * 0.013)); c += mix(vec3(0.16, 0.62, 0.36), vec3(0.46, 0.28, 0.72), smoothstep(0.35, 0.65, st + 0.12 * sin(uT * 0.09 + f * 3.0))) * al * uA * 0.55; } }
  gl_FragColor = vec4(c, 1.0); }`; };
const cn2Ici = () => CIEL_PEINT.actif && LIEUX_CIEL.has(lieu) && !(lieu === 'casino' && typeof casinoDedans !== 'undefined' && casinoDedans);
function cn2Poser() { const u = { uG: { value: grainLD() }, uR: { value: new T.Vector3() }, uU: { value: new T.Vector3() }, uF: { value: new T.Vector3() }, uE: { value: new T.Vector2() }, uO: { value: new T.Vector2() }, uT: { value: 0 }, uN: { value: 0 }, uP: { value: 0 }, uA: { value: 0 }, uK: { value: 0 } };
  const m = new T.ShaderMaterial({ uniforms: u, vertexShader: CN2_VS, fragmentShader: CN2_FS(), depthTest: false, depthWrite: false, extensions: { derivatives: true } }), q = CN2.q = new T.Mesh(new T.PlaneGeometry(2, 2), m); q.name = 'ciel-nuages'; q.renderOrder = -2e6; q.frustumCulled = false; q.raycast = () => {}; q.userData.sansLot = true;
  q.onBeforeRender = (ren, scn, cam) => { if (cam !== camera || !cn2Ici()) { u.uK.value = 0; return; } u.uK.value = 1; const K = CN2.suit, e = ELEV_DEPART + (elevActuelle() - ELEV_DEPART) * K.pente;
    if (CN2.a == null) { CN2.a = angleCam; CN2.a0 = angleCam; CN2.vx = VISEE.x; CN2.vz = VISEE.z; } const da = angleCam - CN2.a0; CN2.a0 = angleCam; CN2.a += Math.atan2(Math.sin(da), Math.cos(da)) * K.tour; /* (l'ecart depuis la derniere image, par le plus court : un angle remis d'un tour ne se voit pas) */
    const ca = Math.cos(CN2.a), sa = Math.sin(CN2.a), ce = Math.cos(e), se = Math.sin(e); u.uR.value.set(sa, 0, -ca); u.uU.value.set(-ca * se, ce, -sa * se); u.uF.value.set(-ca * ce, -se, -sa * ce);
    const dx = VISEE.x - CN2.vx, dz = VISEE.z - CN2.vz; CN2.vx = VISEE.x; CN2.vz = VISEE.z; if (Math.hypot(dx, dz) < 6) { const c0 = Math.cos(angleCam), s0 = Math.sin(angleCam), dr = (dx * s0 - dz * c0) * K.va, df = (-dx * c0 - dz * s0) * K.va; CN2.x += sa * dr - ca * df; CN2.z += -ca * dr - sa * df; } /* (on se deplace : le ciel file a peine dans le meme sens ; un voyage ne compte pas) */
    const r = 0.62 / Math.tan(ELEV_DEPART); u.uE.value.set(0.33 * (cam.right - cam.left) / (cam.top - cam.bottom), 0.33); u.uO.value.set(ca * r + CN2.x, sa * r + CN2.z); };
  scene.add(q); }
if (CIEL2) {
  LOIN.flou = 0.35; /* (les iles au loin : presque nettes, comme le reste du dessin) */
  dessinerCielPeint = function (s, w, h) { if (!CN2.q) cn2Poser(); if (CN2.q.parent !== scene) scene.add(CN2.q); CN2.q.visible = true; const u = CN2.q.material.uniforms, k = CIEL_PEINT.nuitK(), t = performance.now(); LOIN.t = s; CN2.s = s;
    if (!CN2.fond) { CN2.fond = true; CIEL_PEINT.couches = {}; } cx2.fillStyle = k > 0.5 ? '#235880' : '#93c8ec'; cx2.fillRect(0, 0, w, h); /* (la toile derriere : une couleur, au cas ou) */
    u.uT.value = s; u.uN.value = k; const P = typeof PLUIE_J !== 'undefined' ? PLUIE_J : null; u.uP.value = P && P.k > 0 && (typeof GRAPH === 'undefined' || GRAPH.meteo !== 'masquee') ? P.k * (P.mode === 'soleil' ? 0.25 : P.mode === 'petite' ? 0.6 : 1) : 0;
    u.uA.value = k > 0.6 ? (AURORE.force ? 1 : Math.max(0, Math.min(1, (Math.sin(t / 1000 * 6.283 / 240) - 0.2) / 0.5))) * (k - 0.6) / 0.4 : 0; /* (elles vont et viennent, un peu moins de la moitie du temps) */
    animerDebris(s); flouterLoin(); };
  const dessinerCiel0 = dessinerCiel; dessinerCiel = function () { if (CN2.q) CN2.q.visible = cn2Ici(); return dessinerCiel0.apply(this, arguments); };
  /* les nuages du bord de l'ile, tailles : des bosses en ligne, un dessous plat et bleute */
  nuage = function (x, y, z, t) { const gr = nuage.n = (nuage.n || 0) + 1, r = (() => { let g = 31 + gr * 977; return (a, b) => { g = (g * 16807) % 2147483647; return a + (b - a) * g / 2147483647; }; })(), V = [], C = [], n = 6 + gr % 3, H = ['#ffffff', '#e8f1f8', '#c6dbec', '#a4c2dc'].map((h) => new T.Color(h)), v = new T.Vector3();
    for (let k = 0; k < n; k++) { const u = (k / (n - 1)) * 2 - 1, R = t * (0.62 + 0.85 * (1 - u * u)) * r(0.85, 1.1), g = new T.IcosahedronGeometry(1, 1).toNonIndexed(), P = g.attributes.position, px = u * t * n * 0.378, pz = r(-0.35, 0.35) * t, sol = -0.34 * t;
      for (let i = 0; i < P.count; i += 3) { const T3 = [0, 1, 2].map((q) => { v.fromBufferAttribute(P, i + q); return [px + v.x * R * 1.12, Math.max(sol, v.y * R * 0.80), pz + v.z * R * 0.92]; }), h = (T3[0][1] + T3[1][1] + T3[2][1]) / 3; if (T3.every((q) => q[1] <= sol + 1e-6) && v.y < -0.92) continue;
        const A = T3[1].map((q, a) => q - T3[0][a]), B = T3[2].map((q, a) => q - T3[0][a]), nn = [A[1] * B[2] - A[2] * B[1], A[2] * B[0] - A[0] * B[2], A[0] * B[1] - A[1] * B[0]], ln = Math.hypot(...nn) || 1, l = (nn[1] * 0.80 - nn[0] * 0.38 + nn[2] * 0.30) / ln + h / t * 0.22, c = H[l > 0.72 ? 0 : l > 0.40 ? 1 : l > 0.02 ? 2 : 3]; T3.forEach((q) => { V.push(...q); C.push(c.r, c.g, c.b); }); } }
    const g = new T.BufferGeometry(); g.setAttribute('position', new T.Float32BufferAttribute(V, 3)); g.setAttribute('color', new T.Float32BufferAttribute(C, 3)); const m = new T.Mesh(g, new T.MeshBasicMaterial({ vertexColors: true, color: '#ffffff' })), G = new T.Group(); m.rotation.y = Math.PI / 4 * (gr % 2 ? 1 : 0.8); m.raycast = () => {}; G.add(m); poser(G, x, y, z); return G; };
}
