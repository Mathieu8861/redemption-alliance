/* LE PUBLIC DES GRADINS, REFAIT (28/12/2026, « j'aimerais aussi que l'arene de base, les mecs dans les gradins, ce soit du decor, mais que ce soit bien fait, au gout du jour », Mathieu).
   Sur son compte seulement (PUBLIC_NEUF). Avant : des photos des anciens persos sur des rectangles, dans une image de 2 048 (21 Mo). Maintenant : nos vrais persos et monstres recents,
   alleges en petits decors 3D (blender/gradins/public.py -> public-arene.glb, 16 personnages, chacun en deux poses : calme, et en train de crier les bras leves ; l'avant de leur dessin
   dans public-arene.png). Tout le public est UN seul dessin et la carte graphique melange les deux poses : chacun a son rythme, une ola fait le tour des gradins toutes les 24 s, et
   tout le monde se leve quand une vague est finie ou qu'un boss arrive (joiePublic). */
const PUBLIC_NEUF = P12_ICI; /* (son compte ; mettre true pour l'ouvrir a tous) */
const PUBLIC_A = { joie: { value: -9 }, persos: ['iop', 'iopF', 'cra', 'craF', 'osa', 'osaF', 'raton', 'ratonF'], monstres: ['ouistitueur', 'bwork', 'bworkette', 'filoucheur', 'guetteur', 'tetard', 'crapaud', 'wawabbit'] };
const joiePublic = (s) => { if (typeof DV !== 'undefined') PUBLIC_A.joie.value = DV.uT.value + s; };
function matierePublic(tex) {
  const m = new T.MeshToonMaterial({ vertexColors: true, map: tex, gradientMap: grad, side: T.DoubleSide });
  m.onBeforeCompile = (sh) => { sh.uniforms.uT = DV.uT; sh.uniforms.uJ = PUBLIC_A.joie;
    sh.vertexShader = 'uniform float uT, uJ; attribute vec4 aB, aN; varying float vVar, vMapUv2;\n' + sh.vertexShader
      .replace('#include <beginnormal_vertex>', `float ph = aN.w, t = uT * (0.85 + ph * 0.45) + ph * 60.0, s = fract(t * 0.13); /* (aN.w : sa phase ; aB.w : sa place dans les gradins, de 0 a 1, plus dix fois sa couleur) */
  vVar = floor(aB.w / 1000.0); vMapUv2 = step(0.985, uv.y) * step(0.8, uv.x); float ou = fract(aB.w / 1000.0), ola = fract(uT / 24.0) * 8.0 - 0.3;
  float leve = smoothstep(0.0, 0.05, s) * (1.0 - smoothstep(0.30, 0.36, s)) * step(0.35, fract(ph * 7.3 + floor(t * 0.13) * 0.37));
  leve = max(leve, 1.0 - smoothstep(0.10, 0.22, abs(ou - ola))); leve = max(leve, clamp((uJ - uT) * 1.6 - ph * 0.5, 0.0, 1.0));
  float k = leve * (0.90 + 0.10 * sin(t * 11.0)); vec3 objectNormal = normalize(mix(normal, aN.xyz, k) + vec3(0.0, 0.001, 0.0));`)
      .replace('#include <begin_vertex>', `vec3 transformed = mix(position, aB.xyz, k);
  transformed.y += 512.0 * (abs(sin(t * 5.5)) * 0.13 * leve + sin(t * 2.1) * 0.006);`);
    /* les habits : le rouge, le vert et le bleu changent d'un aventurier a l'autre, jamais la peau ni les cheveux */
    sh.fragmentShader = 'varying float vVar, vMapUv2;\n' + sh.fragmentShader.replace('#include <color_fragment>', `#include <color_fragment>
  { vec3 c = diffuseColor.rgb; float hab = max(smoothstep(0.98, 1.08, max(c.g, c.b * 0.97) / max(c.r, 0.01)), smoothstep(2.5, 3.0, c.r / max(c.g, 0.01))) * smoothstep(0.05, 0.12, max(max(c.r, c.g), c.b) - min(min(c.r, c.g), c.b));
    float va = mod(vVar + 0.5, 4.0), ch = floor((vVar + 0.5) / 4.0), li = dot(c, vec3(0.3, 0.55, 0.15)); vec3 d = va < 1.0 ? c : va < 2.0 ? mix(vec3(li), c.bgr, 0.62) * 1.12 : va < 3.0 ? mix(vec3(li), c.gbr, 0.6) * vec3(1.05, 0.9, 1.0) : vec3(li) * vec3(1.15, 1.0, 0.82);
    if (vMapUv2 > 0.5) hab = 0.0; vec3 e = mix(c, d, hab); float orange = (1.0 - hab) * smoothstep(0.55, 0.68, (c.r - c.b) / max(c.r, 0.01)) * smoothstep(0.38, 0.46, c.g / max(c.r, 0.01)) * step(c.g, c.r * 0.9) * (1.0 - vMapUv2) * smoothstep(0.42, 0.55, c.r); /* (les cheveux orange : bruns, blonds, noirs) */
    diffuseColor.rgb = mix(e, ch < 1.0 ? e : ch < 2.0 ? c * vec3(0.52, 0.5, 0.75) : ch < 3.0 ? vec3(0.96, 0.62, 0.2) * (0.45 + li * 1.1) + vec3(0.0, 0.16, 0.12) : vec3(0.36, 0.31, 0.36) * (0.45 + li), orange * step(0.5, vVar)); }`); };
  m.customProgramCacheKey = () => 'public-neuf'; return m;
}
async function publicNeuf(places) {
  if (!places.length) return null;
  const v = '?v=' + (VERSIONS_FICHIERS['public-arene.glb'] || VERSION_MODELES), [sc, tex] = await Promise.all([chargerGlb('assets/modeles/jeu/public-arene.glb' + v), new Promise((ok, non) => new T.TextureLoader().load('assets/modeles/jeu/public-arene.png' + v, ok, undefined, non))]);
  tex.anisotropy = 4; const G = {}; sc.traverse((o) => { if (o.isMesh) G[(o.name || '').replace(/^Pu_/, '')] = o.geometry; });
  /* qui s'assoit ou : deux aventuriers pour un monstre, jamais deux fois le meme cote a cote */
  let pile = [], avant = []; const tirer = () => { if (!pile.length) { const mel = (L) => L.slice().sort(() => Math.random() - 0.5); pile = mel(PUBLIC_A.persos.concat(PUBLIC_A.persos, PUBLIC_A.monstres)); } let i = pile.findIndex((x) => !avant.includes(x)); if (i < 0) i = 0; const x = pile.splice(i, 1)[0]; avant = [x].concat(avant).slice(0, 3); return x; };
  const L = places.map((p) => ({ p, nom: tirer() })).filter((q) => G[q.nom]); let nv = 0, ni = 0; L.forEach((q) => { nv += G[q.nom].attributes.position.count; ni += G[q.nom].index.count; });
  const P = new Int16Array(nv * 4), B = new Int16Array(nv * 4), N = new Int8Array(nv * 4), N2 = new Int8Array(nv * 4), C = new Uint8Array(nv * 4), U = new Uint16Array(nv * 2), I = nv > 65535 ? new Uint32Array(ni) : new Uint16Array(ni); let o = 0, j = 0;
  const brut = (a) => (a.data ? [a.data.array, a.data.stride, a.offset] : [a.array, a.itemSize, 0]), angles = L.map((q) => { let a = Math.atan2(q.p.z, q.p.x); if (a < 0) a += Math.PI * 2; return a; }), a0 = Math.min(...angles), a1 = Math.max(...angles);
  L.forEach((q, k) => { const g = G[q.nom], n = g.attributes.position.count, [p, sp, op] = brut(g.attributes.position), [b, sb, ob] = brut(g.attributes._posb), [m, sm, om] = brut(g.attributes.normal), [m2, s2, o2] = brut(g.attributes._norb), [c, st, oc] = brut(g.attributes.color), [u, su, ou] = brut(g.attributes.uv);
    const e = 0.95 + Math.random() * 0.12, cs = Math.cos(q.p.ry) * e, sn = Math.sin(q.p.ry) * e, X = q.p.x * 512, Y = q.p.y * 512, Z = q.p.z * 512, ph = Math.floor(Math.random() * 127), habit = PUBLIC_A.persos.includes(q.nom) ? Math.floor(Math.random() * 16) : 0, ou0 = habit * 1000 + Math.round((angles[k] - a0) / (a1 - a0 || 1) * 990) + 4;
    for (let i = 0; i < n; i++) { const w = (o + i) * 4, z = i * sp + op, y = i * sb + ob, r = i * sm + om, r2 = i * s2 + o2;
      P[w] = X + p[z] * cs + p[z + 2] * sn; P[w + 1] = Y + p[z + 1] * e; P[w + 2] = Z - p[z] * sn + p[z + 2] * cs; B[w] = X + b[y] * cs + b[y + 2] * sn; B[w + 1] = Y + b[y + 1] * e; B[w + 2] = Z - b[y] * sn + b[y + 2] * cs; B[w + 3] = ou0;
      N[w] = (m[r] * cs + m[r + 2] * sn) / e; N[w + 1] = m[r + 1]; N[w + 2] = (-m[r] * sn + m[r + 2] * cs) / e; N2[w] = (m2[r2] * cs + m2[r2 + 2] * sn) / e; N2[w + 1] = m2[r2 + 1]; N2[w + 2] = (-m2[r2] * sn + m2[r2 + 2] * cs) / e; N2[w + 3] = ph;
      for (let d = 0; d < 3; d++) C[w + d] = c[i * st + oc + d]; U[(o + i) * 2] = u[i * su + ou]; U[(o + i) * 2 + 1] = u[i * su + ou + 1]; }
    const ix = g.index.array; for (let i = 0; i < ix.length; i++) I[j + i] = ix[i] + o; o += n; j += ix.length; });
  const geo = new T.BufferGeometry(), at = (A, n, norm) => new T.InterleavedBufferAttribute(new T.InterleavedBuffer(A, 4), n, 0, norm);
  geo.setAttribute('position', at(P, 3, false)); geo.setAttribute('normal', at(N, 3, true)); geo.setAttribute('color', at(C, 3, true)); geo.setAttribute('aB', at(B, 4, false)); geo.setAttribute('aN', at(N2, 4, true)); geo.setAttribute('uv', new T.BufferAttribute(U, 2, true)); geo.setIndex(new T.BufferAttribute(I, 1));
  const pub = new T.Mesh(geo, matierePublic(tex)); pub.scale.setScalar(1 / 512); pub.name = 'public'; pub.raycast = () => {}; geo.boundingSphere = new T.Sphere(new T.Vector3(0, 1200, 0), 512 * 19);
  /* une ombre douce sous chacun */
  const op = [], oi = []; L.forEach((q) => { const b = op.length / 3, R = 0.46; op.push(q.p.x, q.p.y - 0.012, q.p.z); for (let k = 0; k < 9; k++) { const a = k / 9 * Math.PI * 2; op.push(q.p.x + Math.cos(a) * R, q.p.y - 0.012, q.p.z + Math.sin(a) * R); oi.push(b, b + 1 + (k + 1) % 9, b + 1 + k); } });
  const go = new T.BufferGeometry(); go.setAttribute('position', new T.Float32BufferAttribute(op, 3)); go.setIndex(oi); const ombre = new T.Mesh(go, new T.MeshBasicMaterial({ color: '#4a3a2a', transparent: true, opacity: 0.3, depthWrite: false })); ombre.raycast = () => {};
  const g = new T.Group(); g.name = 'gradins'; g.add(pub, ombre); return g;
}
if (PUBLIC_NEUF) { const tenue0 = vagueAreneTenue; vagueAreneTenue = function () { joiePublic(4.5); return tenue0.apply(this, arguments); };
  const vague0 = appliquerVagueArene; appliquerVagueArene = function (c, p) { try { if (p.f.some((t) => MONSTRES[t].boss)) joiePublic(3); } catch (e) { /* rien */ } return vague0.apply(this, arguments); }; }
