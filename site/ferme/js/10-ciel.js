'use strict';
/* ---------- le ciel peint : degrade, lueur du soleil, iles lointaines dans la brume, mer de nuages, oiseaux ---------- */
const cielCanvas = document.getElementById('ciel'), cx2 = cielCanvas.getContext('2d');
let gC = 11; const aC = () => { gC = (gC * 16807) % 2147483647; return (gC - 1) / 2147483646; };
const banc = (y, n, rmin, rmax) => Array.from({ length: n }, (_, k) => ({ x: -0.1 + 1.2 * (k + aC() * 0.8) / n, y: y + (aC() - 0.5) * 0.05, r: rmin + aC() * (rmax - rmin), p: aC() * 6.28 }));
const BANCS = [banc(0.6, 22, 0.025, 0.05), banc(0.83, 18, 0.05, 0.1), banc(0.94, 16, 0.07, 0.12)];
/* LES VRAIES ILES AU LOIN (05/12/2026, « voir les autres iles dans le fond de la ferme au lieu de faux blocs bizarres ; fais ce qui coute le moins cher », Mathieu) :
   l'Arene, l'ile des boss et le Casino a la place des iles peintes (le laboratoire du Docteur Wabbenstein n'y est pas : « elle est au sol, pas dans les airs »).
   D'abord des photos posees sur le ciel peint ; puis le soir meme, « il faudrait que les iles dans le fond, lorsqu'on fait pivoter la camera, ce soit aussi
   fluide que la ferme, et neglige pas de deplacer les iles aussi en fonction de si on place la cam vers le haut / le bas » : de VRAIES iles 3D, allegees.
   Chaque ile du jeu fondue en un seul maillage a ses couleurs et simplifiee a 20 000 triangles (au lieu de 210 000 a 800 000 ; outils/iles_loin.py fabrique
   assets/modeles/jeu/iles-loin.glb), dessinee en toon comme le jeu, dans un voile de brume, le dessous qui s'efface. Version 1 choisie sur planche et video :
   elles sont posees en cercle autour de la ferme (ILES_LOIN.theta, en degres) ; la camera tourne et s'incline, elles suivent exactement, comme la ferme.
   A chaque image, chacune est placee loin derriere tout (LOIN.profondeur), a une taille fixe a l'ecran (w, part de la largeur, quel que soit le zoom) : le
   cercle est vu comme la ferme (une ellipse qui s'ouvre quand la camera monte), celles de devant ne se montrent que vue du dessus, l'ile ou l'on est jamais.
   Cout mesure au banc : 3 dessins et 60 000 triangles de plus par image (+2,6 %), aucun ecart d'images par seconde, 4,6 Mo de memoire (7 avec les photos).
   Chargees une fois la ferme prete ; ni ombre, ni lot, ni clic. */
const ILES_LOIN = { arene: { theta: 165, brume: 0.22, w: 0.15 }, ile: { theta: 285, brume: 0.3, w: 0.12 }, casino: { theta: 45, brume: 0.4, w: 0.1 } };
const LOIN = { charge: null, iles: [], debris: [], A: 0.84, yH: -0.05, Bmax: 0.8, profondeur: 330, flou: 0.55, R: new T.Vector3(), U: new T.Vector3(), F: new T.Vector3(), P: new T.Vector3() };
const LIEUX_CIEL = new Set(['ferme', 'arene', 'ile', 'casino']); /* (les lieux ou le ciel peint se voit derriere) */
/* LE ZOOM DES ILES AU LOIN (09/12/2026, ciel peint seulement : « quand on zoome sur l'ile, ca ne fait pas zoomer les iles qui sont autour », Mathieu) : elles gardaient
   leur taille a l'ecran quel que soit le zoom. Elles suivent maintenant le zoom, mais moins que la ferme (zoom puissance 0,45 : au zoom le plus fort, x 1,4 quand la ferme
   fait x 2,2), et s'ecartent du centre d'autant : on s'approche de la ferme, les iles lointaines grandissent moins vite, comme au loin */
const zoomLoin = () => (CIEL_PEINT.actif ? Math.pow(zoom, 0.45) : 1);
function placerLoin(nom, r, larg, cam, M) { /* une ile au loin (ou ses rochers), placee pour la camera qui dessine ; renvoie sa visibilite (0 : rien) */
  const L = LOIN; let vis = 0;
  if (cam === camera && LIEUX_CIEL.has(lieu) && lieu !== nom && !(lieu === 'casino' && typeof casinoDedans !== 'undefined' && casinoDedans)) {
    const th = r.theta * Math.PI / 180, dx = Math.cos(th), dz = Math.sin(th), R = L.R, U = L.U, F = L.F;
    cam.matrixWorld.extractBasis(R, U, F); F.negate(); /* (F : la ou regarde la camera) */
    const halfW = (cam.right - cam.left) / 2, halfH = (cam.top - cam.bottom) / 2, e = elevActuelle(), fh = Math.hypot(F.x, F.z) || 1, dF = (dx * F.x + dz * F.z) / fh; /* (dF : 1 = juste derriere la ferme, -1 = devant) */
    const haut = Math.min(1, Math.max(0, (e - 0.95) / 0.55)); vis = Math.min(1, Math.max(0, (dF + 0.12 + 1.15 * haut) / 0.3)); /* (celles de devant : seulement vues du dessus) */
    if (vis > 0) { const zf = zoomLoin(), zp = Math.max(1, zf), sx = zp * LOIN.A * (dx * R.x + dz * R.z), sy = zp * (LOIN.yH * Math.cos(e) + Math.min(LOIN.Bmax, LOIN.A * (halfW / halfH) * Math.sin(e)) * dF), k = zf * r.w * 2 * halfW / larg; /* (en dezoomant elles rapetissent sur place, sans venir se cacher derriere la ferme) */
      L.P.copy(cam.position).addScaledVector(F, LOIN.profondeur).addScaledVector(R, sx * halfW).addScaledVector(U, sy * halfH); M.makeScale(k, k, k); M.setPosition(L.P); }
  }
  if (vis <= 0) M.makeScale(1e-6, 1e-6, 1e-6); return vis;
}
function brumeLoin(m, uni, cle) { /* la brume du lointain, et le dessous qui s'efface dans les nuages (les rochers instancies lisent leur propre hauteur) */
  m.onBeforeCompile = (sh) => { Object.assign(sh.uniforms, uni);
    sh.vertexShader = 'varying float vLocY;\n' + sh.vertexShader.replace('#include <begin_vertex>', '#include <begin_vertex>\n#ifdef USE_INSTANCING\nvLocY = (instanceMatrix * vec4(transformed, 1.0)).y;\n#else\nvLocY = position.y;\n#endif');
    sh.fragmentShader = 'uniform float uBrume; uniform vec3 uCiel; uniform float uBas; varying float vLocY;\n' + sh.fragmentShader.replace('#include <dithering_fragment>', '#include <dithering_fragment>\ngl_FragColor.rgb = mix(gl_FragColor.rgb, uCiel, uBrume);\ngl_FragColor.a *= smoothstep(uBas, uBas + 9.0, vLocY);'); };
  m.customProgramCacheKey = () => cle;
}
function chargerIlesLoin() {
  if (LOIN.charge) return; LOIN.charge = chargerGlb('assets/modeles/jeu/iles-loin.glb?v=' + (VERSIONS_FICHIERS['iles-loin.glb'] || VERSION_MODELES)).then((sc) => {
    const P = CIEL_PEINT.pal(), ciel = new T.Color(P ? P.brume : '#cfe9f3'); LOIN.ciel = ciel; /* (la brume des iles prend la couleur du ciel choisi) */
    sc.traverse((o) => {
      const r = ILES_LOIN[o.name]; if (!o.isMesh || !r) return;
      const src = o.geometry, ix = src.index.array, pa = src.attributes.position.array, ca = src.attributes.color.array, n = ix.length;
      const pos = new Float32Array(n * 3), col = new Uint8Array(n * 3); /* (sommets separes : une normale par face, le rendu plat des iles du jeu) */
      for (let k = 0; k < n; k++) { const v = ix[k]; pos[k * 3] = pa[v * 3]; pos[k * 3 + 1] = pa[v * 3 + 1]; pos[k * 3 + 2] = pa[v * 3 + 2]; col[k * 3] = ca[v * 4]; col[k * 3 + 1] = ca[v * 4 + 1]; col[k * 3 + 2] = ca[v * 4 + 2]; }
      const g = new T.BufferGeometry(); g.setAttribute('position', new T.BufferAttribute(pos, 3)); g.setAttribute('color', new T.BufferAttribute(col, 3, true)); g.computeVertexNormals(); g.computeBoundingBox(); src.dispose();
      const bb = g.boundingBox, uni = { uBrume: { value: r.brume * (P ? P.brumeK : 1) }, uCiel: { value: ciel }, uBas: { value: bb.min.y } }; (LOIN.brumes = LOIN.brumes || []).push([uni.uBrume, r.brume]);
      const m = new T.MeshToonMaterial({ vertexColors: true, gradientMap: grad, transparent: true }); brumeLoin(m, uni, 'ile-loin');
      const mesh = new T.Mesh(g, m), larg = bb.max.x - bb.min.x;
      mesh.name = 'ile-loin-' + o.name; mesh.matrixAutoUpdate = false; mesh.frustumCulled = false; mesh.raycast = () => {}; mesh.userData.sansLot = true; mesh.castShadow = mesh.receiveShadow = false;
      mesh.onBeforeRender = (ren, scn, cam) => { m.opacity = placerLoin(o.name, r, larg, cam, mesh.matrixWorld); }; /* (placee a chaque image, pour la camera qui dessine : rien dans les autres rendus, portraits, ombres) */
      scene.add(mesh); LOIN.iles.push(mesh); debrisLoin(o.name, r, larg, bb, pos, col, uni);
    });
    rangerLoin();
  }).catch(() => { LOIN.essais = (LOIN.essais || 0) + 1; LOIN.charge = null; }); /* (rate : le ciel reste vide, on reessaie a l'image suivante, trois fois au plus) */
}
/* LES ROCHERS QUI FLOTTENT (09/12/2026, ciel peint, « il faudrait qu'ils soient autour des differentes iles, adaptes a l'echelle : autour de notre ile a peu pres la
   taille des blocs, en dessous de l'ile, et pour les iles autour, des petites pierres ; les pierres sont un peu statiques ; evite de leur mettre un contour noir », Mathieu) :
     - autour de la ferme : des morceaux de l'ile (les pierres du pourtour, de la mousse sur certains, le dessous plus gris), de 1,3 a 3 m, autour du bord et sous l'ile ;
     - autour des iles au loin : de petites pierres a la couleur de leur roche, dans leur brume ;
   tous montent et descendent doucement et tournent sur eux-memes ; aucun contour. Peu de dessins : un par forme de morceau (5) et un par ile au loin. */
function rocheFacettes(graine) { /* une petite pierre taillee (1 m environ), faces plates */
  const g = new T.IcosahedronGeometry(1, 0), p = g.attributes.position, a = aleaCiel(graine), decal = new Map();
  for (let i = 0; i < p.count; i++) { const k = p.getX(i).toFixed(3) + ',' + p.getY(i).toFixed(3) + ',' + p.getZ(i).toFixed(3); if (!decal.has(k)) decal.set(k, 0.7 + a() * 0.5); const f = decal.get(k); p.setXYZ(i, p.getX(i) * f * 1.1, p.getY(i) * f * 0.78, p.getZ(i) * f); }
  g.computeVertexNormals(); return g;
}
function debrisLoin(nom, r, larg, bb, pos, col, uni) {
  const hgt = bb.max.y - bb.min.y, cxI = (bb.min.x + bb.max.x) / 2, czI = (bb.min.z + bb.max.z) / 2, y0 = bb.min.y + hgt * 0.35, y1 = bb.min.y + hgt * 0.75, c = [0, 0, 0]; let nb = 0;
  for (let i = 0; i < pos.length / 3; i += 3) { const y = pos[i * 3 + 1]; if (y < y0 || y > y1) continue; c[0] += col[i * 3]; c[1] += col[i * 3 + 1]; c[2] += col[i * 3 + 2]; nb++; } /* (la couleur de sa roche, a mi-hauteur) */
  const teinte = (nb ? new T.Color(c[0] / nb / 255, c[1] / nb / 255, c[2] / nb / 255) : new T.Color('#b9ae96')).multiplyScalar(0.85); /* (un peu plus sombre que la roche : elles se detachent) */
  const N = 13, m = new T.MeshToonMaterial({ color: teinte, gradientMap: grad, transparent: true }); brumeLoin(m, uni, 'ile-loin-roc');
  const im = new T.InstancedMesh(rocheFacettes(7 + nom.length), m, N), a = aleaCiel(11 + nom.length * 7), base = [];
  for (let i = 0; i < N; i++) { const dessous = i >= N - 3, th = (i + a() * 0.7) / N * Math.PI * 2, rho = larg / 2 * (dessous ? a() * 0.45 : 1.0 + a() * 0.35);
    base.push({ x: cxI + Math.cos(th) * rho, y: dessous ? bb.min.y + hgt * (0.18 + a() * 0.15) : bb.min.y + hgt * (0.4 + a() * 0.32), z: czI + Math.sin(th) * rho, s: larg * (0.024 + a() * 0.03), q: new T.Quaternion().setFromEuler(new T.Euler(a() * 6, a() * 6, a() * 6)),
      ax: new T.Vector3(a() - 0.5, 1, a() - 0.5).normalize(), w: (a() < 0.5 ? -1 : 1) * (0.12 + a() * 0.2), amp: 0.5 + a() * 0.5, f: 0.5 + a() * 0.5, p: a() * 6.28 }); }
  im.name = 'ile-loin-rocs-' + nom; im.matrixAutoUpdate = false; im.frustumCulled = false; im.raycast = () => {}; im.castShadow = im.receiveShadow = false; im.visible = false;
  im.onBeforeRender = (ren, scn, cam) => { m.opacity = placerLoin(nom, r, larg, cam, im.matrixWorld); };
  scene.add(im); LOIN.debris.push({ im, base });
}
const DEBRIS_ILE = { groupe: null, liste: [] };
function construireDebrisIle() { /* les morceaux de l'ile qui flottent autour de la ferme */
  const RC = MODELES.rocsChute; if (!RC || !RC.rebord || !RC.rebord.length || !RC.rocher || !RC.mousse) return null;
  const v = new T.Vector3(), part = (src, sx, sy, sz, x, y, z, rx, ry, teinte) => { /* une pierre du pourtour, centree, mise a la taille (sx, sy, sz), posee en (x, y, z) */
    const g = (src.geometry.index ? src.geometry.toNonIndexed() : src.geometry.clone()); g.deleteAttribute('uv'); g.applyMatrix4(new T.Matrix4().makeScale(src.scale.x, src.scale.y, src.scale.z)); g.computeBoundingBox();
    const t = g.boundingBox.getSize(v); g.applyMatrix4(new T.Matrix4().makeTranslation(...g.boundingBox.getCenter(new T.Vector3()).negate().toArray()));
    g.applyMatrix4(new T.Matrix4().makeScale(sx / t.x, sy / t.y, sz / t.z)); g.applyMatrix4(new T.Matrix4().makeRotationFromEuler(new T.Euler(rx || 0, ry || 0, 0))); g.applyMatrix4(new T.Matrix4().makeTranslation(x, y, z)); g.computeVertexNormals();
    const cc = (teinte || src.material.color).clone(), n = g.attributes.position.count, ca = new Float32Array(n * 3); for (let i = 0; i < n; i++) { ca[i * 3] = cc.r; ca[i * 3 + 1] = cc.g; ca[i * 3 + 2] = cc.b; }
    g.setAttribute('color', new T.BufferAttribute(ca, 3)); return g; };
  const fondre = (L) => { const n = L.reduce((s, g) => s + g.attributes.position.count, 0), out = new T.BufferGeometry(); ['position', 'normal', 'color'].forEach((k) => { const arr = new Float32Array(n * 3); let o = 0; L.forEach((g) => { arr.set(g.attributes[k].array, o); o += g.attributes[k].array.length; }); out.setAttribute(k, new T.BufferAttribute(arr, 3)); }); L.forEach((g) => g.dispose()); return out; };
  const gris = new T.Color('#948e80'), grisF = new T.Color('#7d786c'), R = (k, L) => L[k % L.length];
  const formes = [0, 1, 2, 3, 4].map((k) => { const L = [part(R(k, RC.rebord), 1, 0.62, 0.95, 0, 0, 0, 0, k * 0.7), part(R(k + 3, RC.rocher), 0.78, 0.55, 0.7, 0.06, -0.42, 0.04, Math.PI, k), part(R(k + 5, RC.rocher), 0.42, 0.38, 0.45, -0.1, -0.76, -0.05, Math.PI, k * 2, grisF)];
    if (k % 2 === 0) L.push(part(R(k, RC.mousse), 0.86, 0.16, 0.8, 0.02, 0.33, 0, 0, k)); /* (de la mousse sur le dessus d'un morceau sur deux) */
    if (k === 1 || k === 4) L.push(part(R(k + 7, RC.rocher), 0.4, 0.32, 0.38, 0.42, -0.12, 0.3, 0, k, gris)); /* (un eclat colle sur le cote) */
    L[1].attributes.color.array.forEach((x, i, A) => { A[i] = x * 0.88; }); return fondre(L); });
  const mat = new T.MeshToonMaterial({ color: '#ffffff', vertexColors: true, gradientMap: grad }), grp = new T.Group(), a = aleaCiel(71); grp.name = 'debrisIle';
  const W1 = Math.atan2((12 + 2.5) / 24.5, 24 / 31), W2 = Math.atan2((2 + 2.5) / 24.5, -30 / 31), loinChute = (ph) => [W1, W2].every((w) => Math.abs(Math.atan2(Math.sin(ph - w), Math.cos(ph - w))) > 0.24); /* (pas devant les deux chutes) */
  const places = []; for (let i = 0; i < 17; i++) { let ph = (i + a() * 0.6) / 17 * Math.PI * 2; if (!loinChute(ph)) ph += 0.5; const f = 1.08 + a() * 0.17;
    places.push([31 * f * Math.cos(ph), -6 - a() * 12, -2.5 + 24.5 * f * Math.sin(ph), 1.3 + a() * 1.7]); } /* (assez bas : vus de derriere l'ile, ils ne semblent jamais poses sur le bord) */
  for (let i = 0; i < 5; i++) { const ph = a() * Math.PI * 2, f = 0.2 + a() * 0.45; places.push([31 * f * Math.cos(ph), -26 - a() * 10, -2.5 + 24.5 * f * Math.sin(ph), 1.8 + a() * 1.4]); } /* (sous la pointe de l'ile) */
  const parForme = formes.map(() => []); places.forEach((p, i) => parForme[i % formes.length].push(p));
  formes.forEach((geo, k) => { const L = parForme[k], im = new T.InstancedMesh(geo, mat, L.length); im.raycast = () => {}; im.castShadow = im.receiveShadow = false; im.frustumCulled = false; grp.add(im);
    L.forEach(([x, y, z, s]) => DEBRIS_ILE.liste.push({ im, i: DEBRIS_ILE.liste.filter((d) => d.im === im).length, x, y, z, s, q: new T.Quaternion().setFromEuler(new T.Euler((a() - 0.5) * 0.5, a() * 6.28, (a() - 0.5) * 0.5)),
      ax: new T.Vector3(a() - 0.5, 1.4, a() - 0.5).normalize(), w: (a() < 0.5 ? -1 : 1) * (0.06 + a() * 0.12), amp: 0.25 + a() * 0.35, f: 0.55 + a() * 0.45, p: a() * 6.28 })); });
  scene.add(grp); DEBRIS_ILE.groupe = grp; return grp;
}
const DEB_M = new T.Matrix4(), DEB_Q = new T.Quaternion(), DEB_Q2 = new T.Quaternion(), DEB_P = new T.Vector3(), DEB_S = new T.Vector3();
function poserDebris(im, i, d, s, echelle) { /* un rocher qui monte et descend et tourne doucement sur lui-meme */
  DEB_Q2.setFromAxisAngle(d.ax, d.w * s); DEB_Q.copy(DEB_Q2).multiply(d.q); DEB_P.set(d.x + Math.sin(s * d.f * 0.37 + d.p) * d.amp * 0.4 * echelle, d.y + Math.sin(s * d.f + d.p) * d.amp * echelle, d.z + Math.cos(s * d.f * 0.31 + d.p) * d.amp * 0.4 * echelle);
  DEB_S.setScalar(d.s); DEB_M.compose(DEB_P, DEB_Q, DEB_S); im.setMatrixAt(i, DEB_M);
}
function animerDebris(s) {
  const voir = CIEL_PEINT.actif && lieu === 'ferme';
  if (voir && !DEBRIS_ILE.groupe) construireDebrisIle();
  if (DEBRIS_ILE.groupe) { DEBRIS_ILE.groupe.visible = voir; if (voir) { DEBRIS_ILE.liste.forEach((d) => poserDebris(d.im, d.i, d, s, 1)); DEBRIS_ILE.groupe.children.forEach((im) => { im.instanceMatrix.needsUpdate = true; }); } }
  if (CIEL_PEINT.actif) LOIN.debris.forEach((D) => { D.base.forEach((d, i) => poserDebris(D.im, i, d, s, d.s * 0.6)); D.im.instanceMatrix.needsUpdate = true; });
}
/* LE FLOU DU LOINTAIN (09/12/2026, ciel peint : « plus une ile est loin, ou un caillou, plus il est flou ; et si on zoome, pareil », Mathieu) : les iles au loin et
   leurs rochers sont dessines a part, a la moitie de la resolution, floutes (un flou gaussien en deux passes), puis poses derriere la ferme comme une image.
   Le flou grandit avec le zoom (on fait la mise au point sur la ferme). Les rochers autour de la ferme restent nets. Seulement en qualite Elevee et Moyenne ;
   sinon les iles restent dessinees avec la ferme, nettes (cout : un dessin de 60 000 triangles et deux passes a demi-resolution par image). */
const FLOU_VS = 'varying vec2 vUv; void main() { vUv = uv; gl_Position = vec4(position.xy, 0.0, 1.0); }';
const FLOU_FS = 'uniform sampler2D tex; uniform vec2 dir; varying vec2 vUv; void main() { vec4 c = texture2D(tex, vUv) * 0.2270270270; c += (texture2D(tex, vUv + dir * 1.3846153846) + texture2D(tex, vUv - dir * 1.3846153846)) * 0.3162162162;'
  + ' c += (texture2D(tex, vUv + dir * 3.2307692308) + texture2D(tex, vUv - dir * 3.2307692308)) * 0.0702702703; gl_FragColor = c; }';
function rangerLoin() { /* les iles au loin dans la scene de la ferme (nettes) ou dans leur scene a part (floutees) */
  const L = LOIN, flou = CIEL_PEINT.actif && (typeof GRAPH === 'undefined' || GRAPH.resolution >= 0.85);
  if (flou && !L.sc) {
    L.sc = new T.Scene(); L.hemi = new T.HemisphereLight('#fff6e0', '#8aa6c0', 0.5); L.sol = new T.DirectionalLight('#ffe9c4', 0.75); L.ctr = new T.DirectionalLight('#bfe2ff', 0.22); L.sc.add(L.hemi, L.sol, L.ctr);
    L.matFlou = new T.ShaderMaterial({ uniforms: { tex: { value: null }, dir: { value: new T.Vector2() } }, vertexShader: FLOU_VS, fragmentShader: FLOU_FS, depthTest: false, depthWrite: false, blending: T.NoBlending });
    L.scFlou = new T.Scene(); const q = new T.Mesh(new T.PlaneGeometry(2, 2), L.matFlou); q.frustumCulled = false; L.scFlou.add(q); L.camFlou = new T.OrthographicCamera(-1, 1, 1, -1, 0, 1);
    L.quad = new T.Mesh(new T.PlaneGeometry(2, 2), new T.ShaderMaterial({ uniforms: { tex: { value: null }, uK: { value: 1 } }, vertexShader: FLOU_VS, fragmentShader: 'uniform sampler2D tex; uniform float uK; varying vec2 vUv; void main() { gl_FragColor = texture2D(tex, vUv) * uK; }',
      depthTest: false, depthWrite: false, transparent: false, blending: T.CustomBlending, blendSrc: T.OneFactor, blendDst: T.OneMinusSrcAlphaFactor })); /* (l'image floutee est deja « premultipliee » : elle se pose telle quelle, sous tout le reste) */
    L.quad.name = 'iles-loin-floues'; L.quad.renderOrder = -1e6; L.quad.frustumCulled = false; L.quad.raycast = () => {}; L.quad.visible = false; L.quad.userData.sansLot = true;
    L.quad.onBeforeRender = (ren, scn, cam) => { L.quad.material.uniforms.uK.value = cam === camera ? 1 : 0; }; scene.add(L.quad);
  }
  const cible = flou ? L.sc : scene; L.iles.concat(L.debris.map((d) => d.im)).forEach((o) => { if (o.parent !== cible) cible.add(o); });
  L.debris.forEach((d) => { d.im.visible = CIEL_PEINT.actif; }); L.dansSc = flou; if (L.quad && !flou) L.quad.visible = false;
}
function flouterLoin() {
  const L = LOIN; if (!L.dansSc || !L.iles.length || !LIEUX_CIEL.has(lieu)) return;
  const ds = rendu.getDrawingBufferSize(L.taille || (L.taille = new T.Vector2())), w = Math.max(2, Math.round(ds.x / 2)), h = Math.max(2, Math.round(ds.y / 2));
  if (!L.rt || L.rt.width !== w || L.rt.height !== h) { if (L.rt) { L.rt.dispose(); L.rt2.dispose(); } const o = { minFilter: T.LinearFilter, magFilter: T.LinearFilter, format: T.RGBAFormat };
    L.rt = new T.WebGLRenderTarget(w, h, o); L.rt2 = new T.WebGLRenderTarget(w, h, Object.assign({ depthBuffer: false }, o)); L.quad.material.uniforms.tex.value = L.rt.texture; }
  const hemi = L.hemiSrc || (L.hemiSrc = scene.children.find((o) => o.isHemisphereLight)); /* (les lumieres de la ferme, la nuit comprise) */
  if (hemi) { L.hemi.color.copy(hemi.color); L.hemi.groundColor.copy(hemi.groundColor); L.hemi.intensity = hemi.intensity; }
  L.sol.color.copy(soleil.color); L.sol.intensity = soleil.intensity; L.sol.position.copy(soleil.position); L.ctr.color.copy(contre.color); L.ctr.intensity = contre.intensity; L.ctr.position.copy(contre.position);
  const avant = rendu.getRenderTarget(), zf = zoomLoin(), rayon = L.flou * zf * zf;
  rendu.setRenderTarget(L.rt); rendu.render(L.sc, camera);
  L.matFlou.uniforms.tex.value = L.rt.texture; L.matFlou.uniforms.dir.value.set(rayon / w, 0); rendu.setRenderTarget(L.rt2); rendu.render(L.scFlou, L.camFlou);
  L.matFlou.uniforms.tex.value = L.rt2.texture; L.matFlou.uniforms.dir.value.set(0, rayon / h); rendu.setRenderTarget(L.rt); rendu.render(L.scFlou, L.camFlou);
  rendu.setRenderTarget(avant); L.quad.visible = true;
}
/* LE CIEL PEINT, A L'ESSAI (09/12/2026, une capture d'un temple dans les nuages, « essaie de faire un test pour rendre notre ciel un peu plus comme ca autour de
   l'ile pour voir », Mathieu ; d'abord de nuit, puis « on a plutot l'impression d'etre de nuit, il faudrait faire cette meme version un peu de jour ; les nuages,
   qu'ils se fondent un peu plus dans le fond, un peu moins structures », Mathieu). Toujours sur la toile du fond :
     - le fond : un degrade (bleu de jour, ou bleu nuit), la lueur de la source de lumiere en haut a gauche, une brume claire sous l'ile ;
     - des nuages peints au bruit, eclaires depuis le haut a gauche, doux et fondus dans le fond (voiles en haut, grands nuages au milieu, mer de nuages en bas) ;
     - des rayons de lumiere en biais depuis le haut a gauche, qui respirent lentement ; la nuit, des etoiles qui scintillent ;
     - autour, de vrais rochers 3D qui flottent (plus haut), les iles au loin floutees et qui suivent le zoom.
   Le ciel tourne avec la camera, a la vitesse des iles au loin (un tour de camera = 2,6 largeurs d'ecran), et monte quand la camera se penche : vu du dessus,
   on voit la mer de nuages. Les nuages derivent doucement. Nuages et rayons sont peints une fois (a la taille de l'ecran), le reste est pose a chaque image.
   Seulement par l'adresse : ?ciel=peint (de jour) ou ?ciel=etoile (de nuit), garde ensuite ; ?ciel=jour pour revenir au ciel de toujours. */
const CIEL_PAL = {
  jour: { fond: ['#3b93de', '#5eabe5', '#8fc6ea', '#c3e1ef'], lueur: 'rgba(255,249,228,', lueurK: 0.75, ombre: [148, 182, 206], corps: [196, 222, 238], bord: [240, 247, 251], eclat: [255, 252, 242],
    rayon: [255, 250, 232], rayonK: 1.15, etoiles: 0, brumeBas: 'rgba(236,246,251,', brumeBasK: 0.5, brume: '#cfe6f2', brumeK: 1.2, nuage3d: '#ffffff', alpha: 0.8 },
  nuit: { fond: ['#4f93d6', '#2c6f9c', '#1d5470', '#143a4c'], lueur: 'rgba(185,228,255,', lueurK: 0.55, ombre: [20, 56, 72], corps: [36, 96, 110], bord: [84, 156, 166], eclat: [168, 220, 214],
    rayon: [205, 238, 255], rayonK: 1, etoiles: 260, brumeBas: 'rgba(110,190,205,', brumeBasK: 0.3, brume: '#3f7fa3', brumeK: 1.6, nuage3d: '#8fbfce', alpha: 0.88 } };
const CIEL_PEINT = { mode: (() => { let q = null; try { q = new URLSearchParams(location.search).get('ciel'); if (q) localStorage.setItem('ferme-ciel', q); else q = localStorage.getItem('ferme-ciel'); } catch (e) { /* rien */ } return q === 'peint' ? 'jour' : q === 'etoile' || q === 'nuit' ? 'nuit' : null; })(),
  get actif() { return !!this.mode; }, pal() { return this.mode ? CIEL_PAL[this.mode] : null; }, tour: 2.6, haut: 1.38, ech: 0.3, w: 0, h: 0 };
function aleaCiel(g) { let x = g; return () => { x = (x * 16807) % 2147483647; return (x - 1) / 2147483646; }; }
function preparerCielPeint(w, h) {
  const C = CIEL_PEINT, P = C.pal(), W = Math.round(w * C.tour), H = Math.round(h * C.haut), k = C.ech; C.w = w; C.h = h; C.W = W; C.H = H; C.modePrep = C.mode;
  /* 1. les nuages, sur une bande qui fait le tour (ses bords se raccordent), a 30 % de la taille de l'ecran. Un bruit de nuages (des octaves de bruit
     qui se raccordent en largeur, un peu tordues), decoupe en douceur selon la hauteur (voiles fins et etires en haut, grands nuages au milieu, mer de nuages en
     bas), puis eclaire depuis le haut a gauche : la ou la lumiere arrive sans traverser de nuage, le bord s'eclaire ; au coeur et en bas a droite, il fonce.
     Bords larges, peu de details fins et un flou leger : ils se fondent dans le fond */
  const neb = C.neb || document.createElement('canvas'); neb.width = Math.round(W * k); neb.height = Math.round(H * k); C.neb = neb;
  const n = neb.getContext('2d'), a = aleaCiel(97), bw = neb.width, bh = neb.height, P0 = 7, val = new Float32Array(256), perm = new Uint8Array(256);
  for (let i = 0; i < 256; i++) { val[i] = a(); perm[i] = i; } for (let i = 255; i > 0; i--) { const j = Math.floor(a() * (i + 1)), t = perm[i]; perm[i] = perm[j]; perm[j] = t; }
  const hs = (ix, iy) => val[perm[(perm[ix & 255] + iy) & 255]];
  const bruit = (x, y, per) => { const ix = Math.floor(x), iy = Math.floor(y), fx = x - ix, fy = y - iy, u = fx * fx * (3 - 2 * fx), v = fy * fy * (3 - 2 * fy), x0 = ((ix % per) + per) % per, x1 = (x0 + 1) % per;
    const a0 = hs(x0, iy), b0 = hs(x1, iy), a1 = hs(x0, iy + 1), b1 = hs(x1, iy + 1); return a0 + (b0 - a0) * u + (a1 - a0) * v + (a0 - b0 - a1 + b1) * u * v; };
  const fbm = (x, y, oct) => { let s = 0, am = 0.5, f = 1, t = 0; for (let o = 0; o < oct; o++) { s += am * bruit(x * f, y * f + o * 7.3, P0 * f); t += am; am *= 0.5; f *= 2; } return s / t; };
  const D = new Float32Array(bw * bh), sl = (e0, e1, x) => { const t = Math.min(1, Math.max(0, (x - e0) / (e1 - e0))); return t * t * (3 - 2 * t); };
  for (let j = 0; j < bh; j++) { const v = j / bh, etire = 1 + 1.6 * (1 - sl(0.2, 0.45, v)), seuil = 0.57 - 0.14 * sl(0.22, 0.42, v) + 0.04 * sl(0.6, 0.7, v) - 0.24 * sl(0.72, 0.95, v);
    for (let i = 0; i < bw; i++) { const x = i / bw * P0, y = j / bw * P0 * etire, qx = fbm(x + 3.1, y + 1.7, 3), qy = fbm(x + 8.4, y + 5.2, 3);
      D[j * bw + i] = sl(seuil, seuil + 0.22, fbm(x + 0.9 * (qx - 0.5), y + 0.7 * (qy - 0.5), 4)); } }
  const img = n.createImageData(bw, bh), px = img.data, L = Math.max(3, Math.round(bh * 0.02)), c0 = P.ombre, c1 = P.corps, c2 = P.bord, c3 = P.eclat;
  const lu = (i, j) => (j < 0 ? 0 : D[j * bw + ((i % bw) + bw) % bw]);
  for (let j = 0; j < bh; j++) for (let i = 0; i < bw; i++) { const d = D[j * bw + i]; if (d < 0.004) continue;
    const occ = (lu(i - L, j - L) + lu(i - 2 * L, j - 2 * L) * 0.8 + lu(i - 3 * L, j - 3 * L) * 0.6) / 2.4, li = 1 - occ, so = (lu(i + 2 * L, j + 2 * L) + lu(i + 3 * L, j + 3 * L)) / 2; /* (li : la lumiere qui arrive ; so : du nuage en bas a droite, le dessous) */
    const t = li * 0.8 + (1 - so) * 0.2, e = sl(0.75, 1, li) * sl(0.55, 0.95, d) * 0.6, o = (1 - t) * (1 - t), q = (j * bw + i) * 4;
    for (let c = 0; c < 3; c++) { const x = (c0[c] * o + c1[c] * (1 - o)) * (1 - t * 0.8) + c2[c] * t * 0.8 + (c3[c] - c2[c]) * e; px[q + c] = x * 0.8 + c1[c] * 0.2; } /* (un peu de la couleur du corps partout : moins de contraste) */
    px[q + 3] = 255 * d * P.alpha * (0.85 + 0.15 * t); }
  n.putImageData(img, 0, 0);
  if ('filter' in n) { const tmp = document.createElement('canvas'); tmp.width = bw; tmp.height = bh; const tc = tmp.getContext('2d'); tc.drawImage(neb, 0, 0); n.clearRect(0, 0, bw, bh); n.filter = 'blur(2px)'; n.drawImage(tmp, 0, 0); n.filter = 'none'; } /* (un flou leger : la touche peinte, fondue) */
  /* 2. les etoiles, la nuit (posees a chaque image, nettes) */
  const nb = Math.round(W * H / (1920 * 1080) * P.etoiles); C.etoiles = [];
  for (let i = 0; i < nb; i++) { const v = Math.pow(a(), 1.7) * 0.8, gros = a() < 0.05; C.etoiles.push({ u: a(), v, r: gros ? 1.5 + a() * 0.8 : 0.6 + a() * 0.9, al: 0.45 + a() * 0.55, f: 0.6 + a() * 2.2, p: a() * 6.28, croix: gros && a() < 0.6 }); }
  /* 3. les rayons de lumiere, en deux jeux qui se relaient, a 35 % de la taille de l'ecran */
  const kr = 0.35; C.rayons = [0, 1].map((j) => { const c = document.createElement('canvas'); c.width = Math.round(w * kr); c.height = Math.round(h * kr); const r = c.getContext('2d'), b = aleaCiel(31 + j * 17), cw = c.width, ch = c.height;
    if ('filter' in r) r.filter = 'blur(' + Math.max(2, Math.round(ch * 0.012)) + 'px)'; r.globalCompositeOperation = 'lighter';
    const ox = -cw * 0.08, oy = -ch * 0.35, Lr = Math.hypot(cw, ch) * 1.25;
    for (let i = 0; i < 7; i++) { const an = (0.4 + (i + b() * 0.8) / 7 * 0.66), lg = 0.014 + b() * 0.034, al = (0.05 + b() * 0.09) * P.rayonK;
      const g = r.createLinearGradient(ox, oy, ox + Math.cos(an) * Lr, oy + Math.sin(an) * Lr); const c3r = P.rayon.join(',');
      g.addColorStop(0, 'rgba(' + c3r + ',' + al.toFixed(3) + ')'); g.addColorStop(0.45, 'rgba(' + c3r + ',' + (al * 0.7).toFixed(3) + ')'); g.addColorStop(1, 'rgba(' + c3r + ',0)'); r.fillStyle = g;
      r.beginPath(); r.moveTo(ox, oy); r.lineTo(ox + Math.cos(an - lg) * Lr, oy + Math.sin(an - lg) * Lr); r.lineTo(ox + Math.cos(an + lg) * Lr, oy + Math.sin(an + lg) * Lr); r.closePath(); r.fill(); }
    return c; });
}
function poserBande(img, k, ox, oy, w, h, W) { /* une bande qui fait le tour, posee de ox a ox + w (elle se raccorde a elle-meme) */
  let x = ((ox % W) + W) % W, dx = 0; while (dx < w - 0.5) { const part = Math.min(W - x, w - dx); cx2.drawImage(img, x * k, oy * k, part * k, h * k, dx, 0, part, h); dx += part; x = 0; } }
function dessinerCielPeint(s, w, h) {
  const C = CIEL_PEINT, P = C.pal();
  if (!C.neb || C.modePrep !== C.mode) preparerCielPeint(w, h); /* (une fenetre qu'on redimensionne : le ciel n'est repeint (0,1 s) qu'une fois sa taille arretee depuis un quart de seconde) */
  else if (C.w !== w || C.h !== h) { const cle = w + 'x' + h, t = performance.now(); if (C.voulu !== cle) { C.voulu = cle; C.vouluT = t; } else if (t - C.vouluT > 250) preparerCielPeint(w, h); }
  const W = C.W, e = elevActuelle(), monte = Math.min(1, Math.max(0, (e - ELEV_MIN) / (ELEV_MAX - ELEV_MIN))), oy = monte * (C.H - h), ox = angleCam / (Math.PI * 2) * W;
  const g = cx2.createLinearGradient(0, 0, w * 0.55, h * 1.15); P.fond.forEach((x, i) => g.addColorStop(i / (P.fond.length - 1), x)); cx2.fillStyle = g; cx2.fillRect(0, 0, w, h);
  const gl = cx2.createRadialGradient(w * 0.08, -h * 0.1, 0, w * 0.08, -h * 0.1, h * 0.95); gl.addColorStop(0, P.lueur + P.lueurK + ')'); gl.addColorStop(0.4, P.lueur + (P.lueurK * 0.33).toFixed(3) + ')'); gl.addColorStop(1, P.lueur + '0)'); cx2.fillStyle = gl; cx2.fillRect(0, 0, w, h);
  const gb = cx2.createRadialGradient(w * 0.5, h * 1.1, 0, w * 0.5, h * 1.1, h * 0.85); gb.addColorStop(0, P.brumeBas + P.brumeBasK + ')'); gb.addColorStop(1, P.brumeBas + '0)'); cx2.fillStyle = gb; cx2.fillRect(0, 0, w, h); /* (une brume claire sous l'ile, la profondeur) */
  cx2.fillStyle = '#ffffff'; /* les etoiles, sous les nuages */
  C.etoiles.forEach((t) => { const X = ((t.u * W - ox) % W + W) % W, Y = t.v * C.H - oy; if (X > w + 4 || Y < -4 || Y > h + 4) return;
    const al = t.al * (0.6 + 0.4 * Math.sin(s * t.f + t.p)); cx2.globalAlpha = al; cx2.beginPath(); cx2.arc(X, Y, t.r, 0, Math.PI * 2); cx2.fill();
    if (t.croix) { const Lc = t.r * 4.5 * (0.8 + 0.2 * Math.sin(s * t.f * 0.7 + t.p)); cx2.globalAlpha = al * 0.7; cx2.fillRect(X - Lc, Y - 0.5, 2 * Lc, 1); cx2.fillRect(X - 0.5, Y - Lc, 1, 2 * Lc); } });
  cx2.globalAlpha = 1; poserBande(C.neb, C.ech, ox + s * 1.5, oy, w, h, W); /* (les nuages derivent d'un pixel et demi par seconde) */
  const rs = 0.5 + 0.5 * Math.sin(s * 0.22); cx2.globalCompositeOperation = 'lighter'; /* les rayons, qui se relaient */
  cx2.globalAlpha = 0.55 + 0.45 * rs; cx2.drawImage(C.rayons[0], 0, 0, w, h); cx2.globalAlpha = 0.55 + 0.45 * (1 - rs); cx2.drawImage(C.rayons[1], 0, 0, w, h);
  cx2.globalCompositeOperation = 'source-over'; cx2.globalAlpha = 1;
  animerDebris(s); flouterLoin();
}
function teindreNuagesCiel() { /* les nuages 3D du bord de l'ile et la brume des iles au loin, a la teinte du ciel choisi */
  const C = CIEL_PEINT, P = C.pal(), cle = C.mode || 'toujours'; if (typeof nuages === 'undefined' || (teindreNuagesCiel.n === nuages && teindreNuagesCiel.cle === cle)) return;
  teindreNuagesCiel.n = nuages; teindreNuagesCiel.cle = cle;
  nuages.forEach((g) => g.traverse((o) => { if (o.isMesh && o.material && o.material.color) o.material.color.set(P ? P.nuage3d : '#ffffff'); }));
  if (LOIN.ciel) LOIN.ciel.set(P ? P.brume : '#cfe9f3'); (LOIN.brumes || []).forEach(([u, b]) => { u.value = b * (P ? P.brumeK : 1); });
  if (LOIN.iles.length) rangerLoin(); if (DEBRIS_ILE.groupe && !C.actif) DEBRIS_ILE.groupe.visible = false;
}
/* LE DESSOUS DE L'ILE, TROIS ESSAIS (09/12/2026, capture du dessous de la ferme, « pour la partie sous l'ile, je veux bien que tu me fasses 3 rendus differents
   aussi pour tester », Mathieu). Le dessous (des blocs gris empiles) est repeint sur ses sommets, du bord jusqu'a la pointe, et recoit un decor qui pend :
     1. Terre et racines : la terre brune sous l'herbe, puis la roche chaude ; des racines tordues qui pendent ;
     2. Roche claire et cristaux : une pierre creme qui bleuit et se perd dans le ciel vers la pointe ; des grappes de cristaux bleu-vert qui luisent ;
     3. Strates et lianes : des couches de gres (beige, terre cuite, ocre, gris) ; des lianes vertes qui pendent du haut.
   Le bord, l'herbe et l'eau ne changent pas ; les contours du dessous prennent une teinte sombre de la roche au lieu du noir. Seulement par l'adresse :
   ?dessous=1, 2 ou 3 (garde ensuite), ?dessous=0 pour revenir. */
const DESSOUS = { variante: (() => { let q = null; try { q = new URLSearchParams(location.search).get('dessous'); if (q) localStorage.setItem('ferme-dessous', q); else q = localStorage.getItem('ferme-dessous'); } catch (e) { /* rien */ } return +q || 0; })(),
  pose: 0, decor: null, points: null };
const DESSOUS_PAL = {
  1: { stops: [[0, '#6a472d'], [0.07, '#7b583a'], [0.2, '#937a62'], [0.55, '#958877'], [1, '#867d70']], contour: '#3f3226' },
  2: { stops: [[0, '#e8dcc2'], [0.25, '#d9d2c0'], [0.55, '#bcc4c6'], [0.82, '#a9c3d6'], [1, '#b9d6ea']], contour: '#6f7f8e' },
  3: { stops: [[0, '#cdb48a'], [1, '#8d8578']], bandes: ['#d4b98e', '#bb855f', '#d8aa68', '#a89c88', '#c79168', '#b8a582'], brume: '#a9c5d8', contour: '#4e4234' } };
function couleurDessous(V, t, x, y, z, out) { /* la couleur de la roche du dessous a la profondeur t (0 sous le bord, 1 a la pointe) */
  const P = DESSOUS_PAL[V], S = P.stops; let k = 0; while (k < S.length - 2 && t > S[k + 1][0]) k++;
  const u = Math.min(1, Math.max(0, (t - S[k][0]) / (S[k + 1][0] - S[k][0]))); out.set(S[k][1]).lerp(couleurDessous.c.set(S[k + 1][1]), u);
  if (P.bandes) { const ondule = Math.sin(x * 0.21) * 0.9 + Math.sin(z * 0.17 + 1.3) * 0.7, b = Math.floor((-y + ondule) / 2.4), c = couleurDessous.c.set(P.bandes[((b % P.bandes.length) + P.bandes.length) % P.bandes.length]);
    out.lerp(c, 0.75 * (1 - Math.max(0, t - 0.55) / 0.45)); if (t > 0.6) out.lerp(couleurDessous.c.set(P.brume), (t - 0.6) / 0.4 * 0.55); }
  return out;
}
couleurDessous.c = new T.Color();
function majDessous() {
  const V = DESSOUS.variante; if (DESSOUS.pose === V || !MODELES.ileMorceaux || !MODELES.ileMorceaux.length || !MODELES.ileMorceaux[0].parent) return;
  const c = new T.Color(), c0 = new T.Color(), sl = (e0, e1, x) => { const t = Math.min(1, Math.max(0, (x - e0) / (e1 - e0))); return t * t * (3 - 2 * t); }, pts = [], v = new T.Vector3(), nm = new T.Vector3(), N3 = new T.Matrix3();
  MODELES.ileMorceaux.forEach((m) => { m.updateMatrixWorld(true); m.traverse((o) => {
    if (!o.isMesh) return;
    if (o.material.side === T.BackSide) { if (!o.userData.contour0) o.userData.contour0 = o.material; o.material = V ? (o.userData['contour' + V] || (o.userData['contour' + V] = new T.MeshBasicMaterial({ color: DESSOUS_PAL[V].contour, side: T.BackSide }))) : o.userData.contour0; return; }
    const ca = o.geometry.attributes.color; if (!ca) return; if (!o.userData.couleurs0) o.userData.couleurs0 = ca.array.slice(); const A0 = o.userData.couleurs0, A = ca.array, f = ca.normalized ? (A instanceof Uint8Array ? 255 : A instanceof Uint16Array ? 65535 : 1) : 1, p = o.geometry.attributes.position, no = o.geometry.attributes.normal, M = o.matrixWorld; N3.getNormalMatrix(M);
    for (let i = 0; i < p.count; i++) { v.fromBufferAttribute(p, i).applyMatrix4(M); const w = V ? sl(-0.8, -2.6, v.y) : 0;
      if (w <= 0) { A[i * 3] = A0[i * 3]; A[i * 3 + 1] = A0[i * 3 + 1]; A[i * 3 + 2] = A0[i * 3 + 2]; continue; }
      c0.setRGB(A0[i * 3] / f, A0[i * 3 + 1] / f, A0[i * 3 + 2] / f); const l = (c0.r * 0.3 + c0.g * 0.59 + c0.b * 0.11) / 0.5, t = Math.min(1, Math.max(0, (-v.y - 1.5) / 29));
      couleurDessous(V, t, v.x, v.y, v.z, c).multiplyScalar(0.88 + 0.24 * Math.min(1.5, l)); c0.lerp(c, w); A[i * 3] = Math.min(f, c0.r * f); A[i * 3 + 1] = Math.min(f, c0.g * f); A[i * 3 + 2] = Math.min(f, c0.b * f); /* (couleurs en octets : de 0 a 255) */
      if (no && !DESSOUS.points && i % 3 === 0) { nm.fromBufferAttribute(no, i).applyMatrix3(N3).normalize(); if (nm.y < -0.75 && v.y < -1.6) pts.push([v.x, v.y, v.z]); } } /* (les dessous des blocs : la ou pendre quelque chose) */
    ca.needsUpdate = true; }); });
  if (!DESSOUS.points) { const a = aleaCiel(41), garde = []; pts.sort(() => a() - 0.5); pts.forEach((q) => { if (garde.length < 160 && garde.every((g) => Math.hypot(g[0] - q[0], g[1] - q[1], g[2] - q[2]) > 1.6)) garde.push(q); }); DESSOUS.points = garde; }
  if (DESSOUS.decor) { DESSOUS.decor.parent && DESSOUS.decor.parent.remove(DESSOUS.decor); DESSOUS.decor.traverse((o) => { if (o.geometry) o.geometry.dispose(); }); DESSOUS.decor = null; }
  if (V) { DESSOUS.decor = decorDessous(V, DESSOUS.points); scene.add(DESSOUS.decor); }
  DESSOUS.pose = V; if (typeof viderLots === 'function') viderLots(); /* (les lots gardaient les couleurs d'avant : ils se refont avec les nouvelles, 29zzd-lots.js) */
}
function voirDessous() { if (DESSOUS.decor) DESSOUS.decor.visible = lieu === 'ferme'; majDessous(); } /* (le decor ne se voit que sur la ferme) */
function decorDessous(V, P) { /* ce qui pend sous l'ile : racines, cristaux ou lianes (un seul dessin chacun) */
  const g = new T.Group(), a = aleaCiel(17 + V), D = new T.Object3D(); g.name = 'decorDessous';
  const instances = (geo, mat, L, poser) => { const im = new T.InstancedMesh(geo, mat, L.length); L.forEach((q, i) => { poser(D, q, i); D.updateMatrix(); im.setMatrixAt(i, D.matrix); }); im.raycast = () => {}; im.castShadow = im.receiveShadow = false; im.frustumCulled = false; g.add(im); return im; };
  const choisir = (n, ymin, ymax) => P.filter((q) => q[1] <= ymax && q[1] >= ymin).slice(0, n);
  if (V === 1) { /* des racines tordues, plus fines vers le bout */
    const courbe = new T.CatmullRomCurve3([new T.Vector3(0, 0.05, 0), new T.Vector3(0.08, -0.3, 0.04), new T.Vector3(-0.06, -0.65, -0.03), new T.Vector3(0.05, -1, 0.02)]), geo = new T.TubeGeometry(courbe, 10, 0.1, 5, false), p = geo.attributes.position;
    for (let i = 0; i < p.count; i++) { const y = p.getY(i), k = 0.25 + 0.75 * (1 + Math.min(0, y)), cx = courbe.getPoint(Math.min(1, Math.max(0, -y))); p.setX(i, cx.x + (p.getX(i) - cx.x) * k); p.setZ(i, cx.z + (p.getZ(i) - cx.z) * k); }
    geo.computeVertexNormals();
    instances(geo, new T.MeshToonMaterial({ color: '#4a3020', gradientMap: grad }), choisir(95, -16, -1.6), (o, q) => { o.position.set(q[0], q[1] + 0.05, q[2]); o.rotation.set((a() - 0.5) * 0.35, a() * 6.28, (a() - 0.5) * 0.35); const l = 1.8 + a() * 4.5, e = 0.8 + a() * 0.9; o.scale.set(e, l, e); });
  } else if (V === 2) { /* des grappes de cristaux qui pointent vers le bas, un peu vers l'exterieur */
    const morceaux = [], prisme = (r, h, x, z, rx, rz) => { const c = new T.CylinderGeometry(r, r, h, 6, 1, false).toNonIndexed(), b = new T.ConeGeometry(r, r * 1.6, 6).toNonIndexed(); b.rotateX(Math.PI); b.translate(0, -h / 2 - r * 0.8, 0);
      [c, b].forEach((x2) => { x2.deleteAttribute('uv'); x2.translate(0, -h / 2, 0); x2.rotateX(rx); x2.rotateZ(rz); x2.translate(x, 0, z); morceaux.push(x2); }); };
    prisme(0.16, 0.9, 0, 0, 0, 0); prisme(0.11, 0.6, 0.14, 0.05, 0.35, -0.45); prisme(0.1, 0.5, -0.12, -0.08, -0.4, 0.5); prisme(0.07, 0.35, 0.02, 0.15, 0.6, 0.1);
    const n = morceaux.reduce((s, x) => s + x.attributes.position.count, 0), geo = new T.BufferGeometry(), pa = new Float32Array(n * 3); let o2 = 0; morceaux.forEach((x) => { pa.set(x.attributes.position.array, o2); o2 += x.attributes.position.array.length; x.dispose(); });
    geo.setAttribute('position', new T.BufferAttribute(pa, 3)); geo.computeVertexNormals();
    instances(geo, new T.MeshToonMaterial({ color: '#86e4ee', emissive: '#1d8fa2', emissiveIntensity: 0.55, gradientMap: grad }), choisir(44, -24, -2), (o, q) => { o.position.set(q[0], q[1] + 0.05, q[2]); const out = Math.atan2(q[2], q[0]); o.rotation.set(0, -out, 0); o.rotateZ(-(0.25 + a() * 0.4)); o.rotateY(a() * 6.28); o.scale.setScalar(1.6 + a() * 1.8); });
  } else { /* des lianes de trois longueurs : une tige et des feuilles en quinconce tous les 13 cm */
    const liane = (L) => { const morceaux = [], tige = new T.CylinderGeometry(0.035, 0.022, L, 4).toNonIndexed(); tige.translate(0, -L / 2, 0); morceaux.push([tige, '#4a7a2c']);
      for (let k = 0; k * 0.13 < L - 0.1; k++) { const f = new T.BoxGeometry(0.28, 0.05, 0.16).toNonIndexed(); f.translate(0.13, 0, 0); f.rotateZ(-0.5); f.rotateY(k * 2.2); f.translate(0, -0.1 - k * 0.13, 0); morceaux.push([f, k % 2 ? '#6fae43' : '#5c9a3a']); }
      const n = morceaux.reduce((s2, [x]) => s2 + x.attributes.position.count, 0), geo = new T.BufferGeometry(), pa = new Float32Array(n * 3), cc = new Float32Array(n * 3), cl = new T.Color(); let o2 = 0;
      morceaux.forEach(([x, col]) => { cl.set(col); pa.set(x.attributes.position.array, o2); for (let i = 0; i < x.attributes.position.count; i++) cl.toArray(cc, o2 + i * 3); o2 += x.attributes.position.array.length; x.dispose(); });
      geo.setAttribute('position', new T.BufferAttribute(pa, 3)); geo.setAttribute('color', new T.BufferAttribute(cc, 3)); geo.computeVertexNormals(); return geo; };
    const mat = new T.MeshToonMaterial({ color: '#ffffff', vertexColors: true, gradientMap: grad }), L = choisir(90, -10, -1.6);
    [2.5, 4, 6].forEach((lg, j) => instances(liane(lg), mat, L.filter((q, i) => i % 3 === j), (o, q) => { o.position.set(q[0], q[1] + 0.03, q[2]); o.rotation.set((a() - 0.5) * 0.15, a() * 6.28, (a() - 0.5) * 0.15); }));
  }
  return g;
}
const OISEAUX = [[0.25, 0.18, 0.0], [0.29, 0.2, 1.3], [0.27, 0.23, 2.1], [0.62, 0.12, 3.4]];
const TEINTE = { haut: ['#3f9fe0', '#86c9ef', '#cfe9f3', '#fbe6c4', '#f6cfa6'], soleil: 'rgba(255,248,220,', nuage: '#fffaf2', ombre: '#e9d6c8', ile: 'rgba(120,165,190,', oiseau: 'rgba(40,60,80,0.45)' };
function dessinerCiel(s) {
  const w = innerWidth, h = innerHeight, d = TEINTE;
  if (cielCanvas.width !== w || cielCanvas.height !== h) { cielCanvas.width = w; cielCanvas.height = h; }
  if (!LOIN.charge && !(LOIN.essais >= 3) && LIEUX_CIEL.has(lieu)) chargerIlesLoin(); /* (les iles au loin, chargees une fois la ferme prete) */
  if (typeof GRAPH !== 'undefined' && GRAPH.decor === false) { /* (01/12/2026, reglages graphiques : sans les animations du decor, ce grand dessin plein ecran n'est refait que si quelque chose change, la taille, le lieu, les couleurs du ciel) */
    const sig = [w, h, lieu, typeof casinoDedans !== 'undefined' && casinoDedans, d.haut.join(), d.soleil, d.nuage, d.ombre, CIEL_PEINT.actif ? [CIEL_PEINT.mode, Math.round(angleCam * 40), Math.round(elevActuelle() * 40), Math.round(zoom * 40), LOIN.iles.length].join() : ''].join('|'); if (dessinerCiel.sig === sig) return; dessinerCiel.sig = sig; s = 0; }
  else dessinerCiel.sig = null;
  teindreNuagesCiel(); voirDessous(); if (LOIN.quad) LOIN.quad.visible = false; /* (les iles floutees ne se montrent que si on vient de les dessiner, flouterLoin) */
  if ((lieu === 'casino' && typeof casinoDedans !== 'undefined' && casinoDedans) || lieu === 'cabane') { /* (la cabane du pecheur aussi, 11/11/2026 : « mets pas le ciel en fond, mais fond noir comme au casino », Mathieu) */ /* (08/11/2026, « l'interieur, mets pas le ciel en arriere-plan, c'est pas une piece qui vole, on est dans le batiment », Mathieu) : l'ombre chaude du palais */
    const gp = cx2.createRadialGradient(w * 0.5, h * 0.45, 0, w * 0.5, h * 0.45, Math.max(w, h) * 0.75); gp.addColorStop(0, '#3a1a1c'); gp.addColorStop(0.6, '#1e0c0f'); gp.addColorStop(1, '#0c0507'); cx2.fillStyle = gp; cx2.fillRect(0, 0, w, h); return; }
  if (CIEL_PEINT.actif) { dessinerCielPeint(s, w, h); return; }
  const g = cx2.createLinearGradient(0, 0, 0, h); d.haut.forEach((c, k) => g.addColorStop(k / (d.haut.length - 1), c)); cx2.fillStyle = g; cx2.fillRect(0, 0, w, h);
  const sx = 0.2 * w, sy = 0.13 * h, sr = 0.5 * h; const gs = cx2.createRadialGradient(sx, sy, 0, sx, sy, sr);
  gs.addColorStop(0, d.soleil + '0.9)'); gs.addColorStop(0.25, d.soleil + '0.35)'); gs.addColorStop(1, d.soleil + '0)'); cx2.fillStyle = gs; cx2.fillRect(0, 0, w, h);
  const dec = Math.sin(s * 2 * Math.PI / 6) * 0.004 * w;
  BANCS.forEach((b, k) => {
    cx2.globalAlpha = k === 0 ? 0.7 : 1; cx2.fillStyle = d.ombre;
    b.forEach((c) => { cx2.beginPath(); cx2.arc(c.x * w + dec * (k + 1), c.y * h + c.r * w * 0.28, c.r * w, 0, Math.PI * 2); cx2.fill(); });
    cx2.fillStyle = d.nuage;
    b.forEach((c) => { cx2.beginPath(); cx2.arc(c.x * w + dec * (k + 1), c.y * h + Math.sin(s * 2 * Math.PI / 6 + c.p) * 2, c.r * w * 0.94, 0, Math.PI * 2); cx2.fill(); });
    cx2.globalAlpha = 1;
  });
  cx2.strokeStyle = d.oiseau; cx2.lineWidth = 2; cx2.lineCap = 'round';
  OISEAUX.forEach(([x, y, p]) => {
    const X = (x + 0.03 * Math.sin(s * 2 * Math.PI / 6 + p)) * w, Y = (y + 0.01 * Math.cos(s * 2 * Math.PI / 3 + p)) * h, e = 7 + 3 * Math.sin(s * 2 * Math.PI * 4 / 3 + p);
    cx2.beginPath(); cx2.moveTo(X - 9, Y - e * 0.6); cx2.quadraticCurveTo(X - 4, Y - 2, X, Y); cx2.quadraticCurveTo(X + 4, Y - 2, X + 9, Y - e * 0.6); cx2.stroke();
  });
}
let graine = 11; const alea = () => { graine = (graine * 16807) % 2147483647; return (graine - 1) / 2147483646; };
const cx = (i) => (i - (COLS - 1) / 2) * S, cz = (j) => (j - (ROWS - 1) / 2) * S;
const TERRE = { libre: '#8fd45c', labour: '#6e4226', sec: '#b0844f', mouille: '#4b2f1b', enclos: '#7ccb52' };
function vider(g) { while (g.children.length) g.remove(g.children[0]); }

/* position monde d'une case : l'ile ronde est une seule grille, toute plate */
function posCase(p) { return { x: cx(p.i), y: 0, z: cz(p.j) }; }
/* les cases rangees par (i, j) : les recherches par position (sous le perso, sous chaque monstre, a chaque image) ne parcourent plus toutes les cases.
   L'index se refait tout seul quand la liste change (achat d'un terrain, partie rechargee) */
let idxCases = null, idxListe = null, idxN = -1;
function invaliderIndex() { idxCases = null; }
function caseAt(i, j) {
  if (!S_) return undefined;
  if (!idxCases || idxListe !== S_.cases || idxN !== S_.cases.length) { idxCases = new Map(); S_.cases.forEach((c) => idxCases.set(c.i + '_' + c.j, c)); idxListe = S_.cases; idxN = S_.cases.length; }
  return idxCases.get(i + '_' + j);
}
function socle(ox, oz, cols, rows, fantome, marge) {
  const g = new T.Group(); const w = cols * S + 2 * (marge || 0), d = rows * S + 2 * (marge || 0);
  const terre = fantome ? mat('#b9c8d6', { transparent: true, opacity: 0.32 }) : mat('#8a5634');
  const roche = fantome ? mat('#c6d3de', { transparent: true, opacity: 0.25 }) : mat('#8e8a85');
  const corps = maille(new T.BoxGeometry(w + 0.12, 1.3, d + 0.12), terre); corps.position.y = -0.95; g.add(corps);
  const bande = maille(new T.BoxGeometry(w + 0.2, 0.18, d + 0.2), fantome ? mat('#d5e0ea', { transparent: true, opacity: 0.35 }) : mat('#5f9b3a')); bande.position.y = -0.36; g.add(bande);
  for (let k = 0; k < Math.round(cols * rows / (fantome ? 5 : 3)); k++) {
    const r = 0.8 + alea() * 1.3; const b = maille(new T.DodecahedronGeometry(r, 0), roche);
    const fx = (alea() - 0.5) * (w - 1.5), fz = (alea() - 0.5) * (d - 1.5); const prof = 1 - Math.max(Math.abs(fx) / (w / 2), Math.abs(fz) / (d / 2));
    b.position.set(fx, -1.7 - prof * 2.6 - alea() * 0.6, fz); b.rotation.set(alea() * 3, alea() * 3, alea() * 3); g.add(b);
  }
  g.position.set(ox, 0, oz); scene.add(g); return g;
}
/* un modele pose sur une ou plusieurs cases, cliquable comme ces cases */
function batiment(nom, x, y, z, cellule, ry) { const g = marquer(cloner(nom), cellule); poser(g, x, y, z, ry); return g; }
