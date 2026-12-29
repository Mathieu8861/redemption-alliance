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
const LOIN = { E: new T.Euler(), Q: new T.Quaternion(), S: new T.Vector3(), t: 0, charge: null, iles: [], debris: [], A: 0.84, yH: -0.05, Bmax: 0.8, profondeur: 330, flou: 1.0, R: new T.Vector3(), U: new T.Vector3(), F: new T.Vector3(), P: new T.Vector3() };
const LIEUX_CIEL = new Set(['ferme', 'arene', 'ile', 'casino']); /* (les lieux ou le ciel peint se voit derriere) */
/* LE ZOOM DES ILES AU LOIN (09/12/2026, ciel peint seulement : « quand on zoome sur l'ile, ca ne fait pas zoomer les iles qui sont autour », Mathieu) : elles gardaient
   leur taille a l'ecran quel que soit le zoom. Elles suivent maintenant le zoom, mais moins que la ferme (zoom puissance 0,45 : au zoom le plus fort, x 1,4 quand la ferme
   fait x 2,2) ; en zoomant elles s'ecartent du centre d'autant, en dezoomant elles rapetissent sur place (sans venir se cacher derriere la ferme).
   LA PROFONDEUR QUAND LA CAMERA TOURNE (meme soir, « la logique est inversee : plus je m'en rapproche en tournant, plus elle devient petite et disparait ; plus je
   m'en eloigne, plus elle devrait devenir petite, floue, et finir par disparaitre ; plus on est proche, plus elle est grosse et bien visible », Mathieu) : avec le
   ciel peint, chaque ile est vue comme en perspective. Juste derriere la ferme elle est au plus loin (petite, floue, dans la brume, cachee par la ferme) ; quand la
   camera tourne et qu'elle passe sur le cote, elle se rapproche : elle grossit, se nettoie, sort de la brume ; quand elle passerait devant la ferme, elle sort de
   l'ecran par le cote, grosse et nette, puis s'efface. (LOIN.prof[nom] : sa profondeur, 1,6 au plus loin, 1 sur le cote, 0,45 au plus pres ; le flou et la brume
   en dependent, flouterLoin) */
const zoomLoin = () => (CIEL_PEINT.actif ? Math.pow(zoom, 0.45) : 1);
const PERSP_LOIN = { rho: 0.6, K: 1.4, taille: 1.3, devant: -0.5 };
/* LA FLOTTAISON (09/12/2026, « j'aimerais bien que les iles aient des petits mouvements, meme si c'est leger, de flottaison », Mathieu, puis « Oui, fais-le ») :
   avec le ciel peint, chaque ile au loin monte et descend doucement (periode d'environ 8 s, chacune a son rythme) et se balance a peine (roulis et lacet de
   1 a 2 degres) ; leurs petites pierres suivent. Notre ile ne bouge pas (les clics, le perso, les combats) : c'est le ciel peint qui glisse de quelques pixels
   derriere elle, au meme rythme lent, et elle parait flotter. Rien ne bouge en reglage « sans animations du decor ». */
const FLOTTE_LOIN = { monte: 0.016, periode: 8, roulis: 0.022, lacet: 0.04, ciel: 0.006, cielPeriode: 9.5 };
function placerLoin(nom, r, larg, cam, M) { /* une ile au loin (ou ses rochers), placee pour la camera qui dessine ; renvoie sa visibilite (0 : rien) */
  const L = LOIN; let vis = 0;
  if (cam === camera && LIEUX_CIEL.has(lieu) && lieu !== nom && !(lieu === 'casino' && typeof casinoDedans !== 'undefined' && casinoDedans)) {
    const th = r.theta * Math.PI / 180, dx = Math.cos(th), dz = Math.sin(th), R = L.R, U = L.U, F = L.F;
    cam.matrixWorld.extractBasis(R, U, F); F.negate(); /* (F : la ou regarde la camera) */
    const halfW = (cam.right - cam.left) / 2, halfH = (cam.top - cam.bottom) / 2, e = elevActuelle(), fh = Math.hypot(F.x, F.z) || 1, dF = (dx * F.x + dz * F.z) / fh; /* (dF : 1 = juste derriere la ferme, -1 = devant) */
    const haut = Math.min(1, Math.max(0, (e - 0.95) / 0.55)), dS = dx * R.x + dz * R.z;
    if (!CIEL_PEINT.actif) { vis = Math.min(1, Math.max(0, (dF + 0.12 + 1.15 * haut) / 0.3)); /* (celles de devant : seulement vues du dessus) */
      if (vis > 0) { const sx = LOIN.A * dS, sy = LOIN.yH * Math.cos(e) + Math.min(LOIN.Bmax, LOIN.A * (halfW / halfH) * Math.sin(e)) * dF, k = r.w * 2 * halfW / larg;
        L.P.copy(cam.position).addScaledVector(F, LOIN.profondeur).addScaledVector(R, sx * halfW).addScaledVector(U, sy * halfH); M.makeScale(k, k, k); M.setPosition(L.P); } }
    else { const Q = PERSP_LOIN, z = 1 + Q.rho * dF; (L.prof || (L.prof = {}))[nom] = z; vis = Math.min(1, Math.max(0, (dF - Q.devant + 1.15 * haut) / 0.25));
      if (vis > 0) { const zf = zoomLoin(), zp = Math.max(1, zf), s = L.t || 0, fl = FLOTTE_LOIN, ph = r.theta * 0.0174 * 1.7, sx = zp * Q.K * Q.rho * dS / z,
          sy = zp * (LOIN.yH * Math.cos(e) + Math.min(LOIN.Bmax, LOIN.A * (halfW / halfH) * Math.sin(e)) * dF) + fl.monte * Math.sin(s * 6.283 / fl.periode + ph) * zf / z, k = zf * (Q.taille / z) * r.w * 2 * halfW / larg;
        L.P.copy(cam.position).addScaledVector(F, LOIN.profondeur).addScaledVector(R, sx * halfW).addScaledVector(U, sy * halfH);
        L.E.set(fl.roulis * Math.sin(s * 6.283 / (fl.periode * 1.13) + ph * 0.7), fl.lacet * Math.sin(s * 6.283 / (fl.periode * 1.41) + ph), fl.roulis * Math.cos(s * 6.283 / (fl.periode * 1.27) + ph * 1.3)); L.Q.setFromEuler(L.E); L.S.setScalar(k); M.compose(L.P, L.Q, L.S); } /* (elle flotte : monte, descend, se balance) */
      const u = L.unis && L.unis[nom], P = CIEL_PEINT.pal(); if (u && P) u.uBrume.value = Math.min(0.75, r.brume * P.brumeK * Math.max(0.3, (z - 0.35) / 0.95)); } /* (plus loin, plus dans la brume) */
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
    const P = CIEL_PEINT.pal(), ciel = P ? P.brume.clone() : new T.Color('#cfe9f3'); LOIN.ciel = ciel; /* (la brume des iles prend la couleur du ciel choisi) */
    sc.traverse((o) => {
      const r = ILES_LOIN[o.name]; if (!o.isMesh || !r) return;
      const src = o.geometry, ix = src.index.array, pa = src.attributes.position.array, ca = src.attributes.color.array, n = ix.length;
      const pos = new Float32Array(n * 3), col = new Uint8Array(n * 3); /* (sommets separes : une normale par face, le rendu plat des iles du jeu) */
      for (let k = 0; k < n; k++) { const v = ix[k]; pos[k * 3] = pa[v * 3]; pos[k * 3 + 1] = pa[v * 3 + 1]; pos[k * 3 + 2] = pa[v * 3 + 2]; col[k * 3] = ca[v * 4]; col[k * 3 + 1] = ca[v * 4 + 1]; col[k * 3 + 2] = ca[v * 4 + 2]; }
      const g = new T.BufferGeometry(); g.setAttribute('position', new T.BufferAttribute(pos, 3)); g.setAttribute('color', new T.BufferAttribute(col, 3, true)); g.computeVertexNormals(); g.computeBoundingBox(); src.dispose();
      const bb = g.boundingBox, uni = { uBrume: { value: r.brume * (P ? P.brumeK : 1) }, uCiel: { value: ciel }, uBas: { value: bb.min.y } }; (LOIN.brumes = LOIN.brumes || []).push([uni.uBrume, r.brume]); (LOIN.unis = LOIN.unis || {})[o.name] = uni;
      const m = new T.MeshToonMaterial({ vertexColors: true, gradientMap: grad, transparent: true }); brumeLoin(m, uni, 'ile-loin');
      const mesh = new T.Mesh(g, m), larg = bb.max.x - bb.min.x;
      mesh.name = 'ile-loin-' + o.name; mesh.matrixAutoUpdate = false; mesh.frustumCulled = false; mesh.raycast = () => {}; mesh.userData.sansLot = true; mesh.castShadow = mesh.receiveShadow = false;
      mesh.onBeforeRender = (ren, scn, cam) => { m.opacity = placerLoin(o.name, r, larg, cam, mesh.matrixWorld); }; /* (placee a chaque image, pour la camera qui dessine : rien dans les autres rendus, portraits, ombres) */
      mesh.userData.loin = { nom: o.name, r, larg }; scene.add(mesh); LOIN.iles.push(mesh); debrisLoin(o.name, r, larg, bb, pos, col, uni);
    });
    rangerLoin();
  }).catch(() => { LOIN.essais = (LOIN.essais || 0) + 1; LOIN.charge = null; }); /* (rate : le ciel reste vide, on reessaie a l'image suivante, trois fois au plus) */
}
/* LES ROCHERS QUI FLOTTENT (09/12/2026, ciel peint, « il faudrait qu'ils soient autour des differentes iles, adaptes a l'echelle : autour de notre ile a peu pres la
   taille des blocs, en dessous de l'ile, et pour les iles autour, des petites pierres ; les pierres sont un peu statiques ; evite de leur mettre un contour noir », Mathieu) :
     - autour des iles au loin : de petites pierres a la couleur de leur roche, dans leur brume ; elles montent et descendent doucement et tournent sur elles-memes ;
       aucun contour ; un dessin par ile au loin ;
     - autour de la ferme : d'abord 22 morceaux eparpilles, puis (meme soir, « trop de petits blocs ») de vrais morceaux detaches du socle (plus bas, detacherSocle). */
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
  scene.add(im); LOIN.debris.push({ im, base, nom });
}
const DEB_M = new T.Matrix4(), DEB_Q = new T.Quaternion(), DEB_Q2 = new T.Quaternion(), DEB_P = new T.Vector3(), DEB_S = new T.Vector3();
function poserDebris(im, i, d, s, echelle) { /* un rocher qui monte et descend et tourne doucement sur lui-meme */
  DEB_Q2.setFromAxisAngle(d.ax, d.w * s); DEB_Q.copy(DEB_Q2).multiply(d.q); DEB_P.set(d.x + Math.sin(s * d.f * 0.37 + d.p) * d.amp * 0.4 * echelle, d.y + Math.sin(s * d.f + d.p) * d.amp * echelle, d.z + Math.cos(s * d.f * 0.31 + d.p) * d.amp * 0.4 * echelle);
  DEB_S.setScalar(d.s); DEB_M.compose(DEB_P, DEB_Q, DEB_S); im.setMatrixAt(i, DEB_M);
}
function animerDebris(s) {
  animerSocle(s); /* (autour de la ferme : les morceaux detaches du socle) */
  if (CIEL_PEINT.actif) LOIN.debris.forEach((D) => { D.base.forEach((d, i) => poserDebris(D.im, i, d, s, d.s * 0.6)); D.im.instanceMatrix.needsUpdate = true; });
}
/* LE FLOU DU LOINTAIN (09/12/2026, ciel peint : « plus une ile est loin, ou un caillou, plus il est flou », Mathieu) : les iles au loin et leurs rochers sont
   dessines a part, chacune a son tour, a la moitie de la resolution, floutees selon leur profondeur (flou gaussien en deux passes : nette sur le cote, tout pres,
   tres floue derriere la ferme), puis empilees de la plus lointaine a la plus proche et posees derriere la ferme comme une image. Les rochers autour de la ferme
   restent nets. Seulement en qualite Elevee et Moyenne ; sinon les iles restent dessinees avec la ferme, nettes (cout : un dessin de 20 000 triangles et trois
   passes a demi-resolution par ile visible). */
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
  if (!L.rt || L.rt.width !== w || L.rt.height !== h) { if (L.rt) { L.rt.dispose(); L.rt2.dispose(); L.rtA.dispose(); } const o = { minFilter: T.LinearFilter, magFilter: T.LinearFilter, format: T.RGBAFormat };
    L.rt = new T.WebGLRenderTarget(w, h, o); L.rt2 = new T.WebGLRenderTarget(w, h, Object.assign({ depthBuffer: false }, o)); L.rtA = new T.WebGLRenderTarget(w, h, Object.assign({ depthBuffer: false }, o)); L.quad.material.uniforms.tex.value = L.rtA.texture; }
  if (!L.scPose) { L.matPose = new T.ShaderMaterial({ uniforms: { tex: { value: null }, uK: { value: 1 } }, vertexShader: FLOU_VS, fragmentShader: 'uniform sampler2D tex; uniform float uK; varying vec2 vUv; void main() { gl_FragColor = texture2D(tex, vUv) * uK; }',
      depthTest: false, depthWrite: false, transparent: true, blending: T.CustomBlending, blendSrc: T.OneFactor, blendDst: T.OneMinusSrcAlphaFactor });
    L.scPose = new T.Scene(); const q = new T.Mesh(new T.PlaneGeometry(2, 2), L.matPose); q.frustumCulled = false; L.scPose.add(q); }
  const hemi = L.hemiSrc || (L.hemiSrc = scene.children.find((o) => o.isHemisphereLight)); /* (les lumieres de la ferme, la nuit comprise) */
  if (hemi) { L.hemi.color.copy(hemi.color); L.hemi.groundColor.copy(hemi.groundColor); L.hemi.intensity = hemi.intensity; }
  L.sol.color.copy(soleil.color); L.sol.intensity = soleil.intensity; L.sol.position.copy(soleil.position); L.ctr.color.copy(contre.color); L.ctr.intensity = contre.intensity; L.ctr.position.copy(contre.position);
  const avant = rendu.getRenderTarget(), auto = rendu.autoClear, M = L.mTmp || (L.mTmp = new T.Matrix4());
  const vues = L.iles.map((m) => { const d = m.userData.loin; return { m, d, vis: placerLoin(d.nom, d.r, d.larg, camera, M), z: (L.prof && L.prof[d.nom]) || 1.6 }; }).filter((x) => x.vis > 0).sort((a, b) => b.z - a.z);
  rendu.setRenderTarget(L.rtA); rendu.clear();
  vues.forEach((x) => { /* chacune a son tour : elle seule (et ses rochers) dans la scene des iles, floutee selon sa profondeur, posee par-dessus les plus lointaines */
    L.iles.forEach((m) => { m.visible = m === x.m; }); L.debris.forEach((dd) => { dd.im.visible = CIEL_PEINT.actif && dd.nom === x.d.nom; });
    const rayon = L.flou * Math.min(1.25, Math.max(0.06, (x.z - 0.8) / 0.75));
    rendu.autoClear = true; rendu.setRenderTarget(L.rt); rendu.render(L.sc, camera);
    L.matFlou.uniforms.tex.value = L.rt.texture; L.matFlou.uniforms.dir.value.set(rayon / w, 0); rendu.setRenderTarget(L.rt2); rendu.render(L.scFlou, L.camFlou);
    L.matFlou.uniforms.tex.value = L.rt2.texture; L.matFlou.uniforms.dir.value.set(0, rayon / h); rendu.setRenderTarget(L.rt); rendu.render(L.scFlou, L.camFlou);
    L.matPose.uniforms.tex.value = L.rt.texture; rendu.autoClear = false; rendu.setRenderTarget(L.rtA); rendu.render(L.scPose, L.camFlou); });
  L.iles.forEach((m) => { m.visible = true; }); L.debris.forEach((dd) => { dd.im.visible = CIEL_PEINT.actif; });
  rendu.autoClear = auto; rendu.setRenderTarget(avant); L.quad.visible = true;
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
    rayon: [205, 238, 255], rayonK: 0.4, etoiles: 260, aurores: true, /* (rayons a 40 % la nuit : « mets-les moins prononces, apres on aura les lumieres », Mathieu, 09/12/2026) */ brumeBas: 'rgba(110,190,205,', brumeBasK: 0.3, brume: '#3f7fa3', brumeK: 1.6, nuage3d: '#8fbfce', alpha: 0.88 } };
/* POUR TOUS (09/12/2026 au soir, « ok sors le ciel pour tous », Mathieu) : le ciel peint est le ciel du jeu ; ?ciel=etoile force la nuit, ?ciel=ancien remet le ciel
   d'avant (garde ensuite, nouvelle cle pour que les essais d'avant ne comptent plus), ?ciel=peint revient au ciel peint */
const CIEL_PEINT = { mode: (() => { let q = null; try { q = new URLSearchParams(location.search).get('ciel'); if (q) localStorage.setItem('ferme-ciel2', q); else q = localStorage.getItem('ferme-ciel2'); } catch (e) { /* rien */ } return q === 'ancien' ? null : q === 'etoile' || q === 'nuit' ? 'nuit' : 'jour'; })(),
  get actif() { return !!this.mode; }, tour: 2.6, haut: 1.38, ech: 0.3, w: 0, h: 0, couches: {}, melange: { brume: new T.Color(), nuage3d: new T.Color(), brumeK: 1 },
  /* (la nuit du jeu : avec ?ciel=peint, le ciel passe tout seul a sa version de nuit quand la nuit tombe sur la ferme, au rythme de son voile (NUIT_J.k, 14i-nuit.js) ;
     ?ciel=etoile la force, pour la regarder a toute heure) */
  nuitK() { if (this.mode === 'nuit') return 1; if (this.mode !== 'jour') return 0; const op = (N) => (N && N.actif && N.v ? parseFloat(N.v.style.opacity) || 0 : 0); /* (la nuit de la ferme, et celles des combats : la foret, la nuit lunaire) */
    return Math.min(1, Math.max(0, typeof NUIT_J !== 'undefined' && NUIT_J ? NUIT_J.k || 0 : 0, typeof NUIT_F !== 'undefined' ? op(NUIT_F) : 0, typeof NUIT !== 'undefined' ? op(NUIT) : 0)); },
  pal() { if (!this.mode) return null; const k = this.nuitK(), J = CIEL_PAL.jour, N = CIEL_PAL.nuit, M = this.melange; M.brume.set(J.brume).lerp(couleurDessous.c.set(N.brume), k); M.nuage3d.set(J.nuage3d).lerp(couleurDessous.c.set(N.nuage3d), k); M.brumeK = J.brumeK + (N.brumeK - J.brumeK) * k; return M; } };
function aleaCiel(g) { let x = g; return () => { x = (x * 16807) % 2147483647; return (x - 1) / 2147483646; }; }
function preparerCouche(nom, w, h) { /* une couche du ciel peint (le jour ou la nuit), peinte a la taille de l'ecran */
  const C = { nom, ech: CIEL_PEINT.ech }, P = CIEL_PAL[nom], W = Math.round(w * CIEL_PEINT.tour), H = Math.round(h * CIEL_PEINT.haut), k = C.ech; C.w = w; C.h = h; C.W = W; C.H = H; CIEL_PEINT.couches[nom] = C;
  /* 1. les nuages, sur une bande qui fait le tour (ses bords se raccordent), a 30 % de la taille de l'ecran. Un bruit de nuages (des octaves de bruit
     qui se raccordent en largeur, un peu tordues), decoupe en douceur selon la hauteur (voiles fins et etires en haut, grands nuages au milieu, mer de nuages en
     bas), puis eclaire depuis le haut a gauche : la ou la lumiere arrive sans traverser de nuage, le bord s'eclaire ; au coeur et en bas a droite, il fonce.
     Bords larges, peu de details fins et un flou leger : ils se fondent dans le fond */
  const neb = document.createElement('canvas'); neb.width = Math.round(W * k); neb.height = Math.round(H * k); C.neb = neb;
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
  if (P.aurores) preparerAurores(C);
  return C;
}
/* LES AURORES BOREALES (09/12/2026, « fais des petites aurores boreales vertes ou violettes qui peuvent apparaitre parfois de nuit, vers le bas de l'ile, a l'image
   des taches (capture des voiles de nuages), mais qui bougent et qui peuvent etre colorees a certains endroits ou moments », Mathieu). La nuit, sous l'ile, trois
   rideaux de lumiere : une bande peinte une fois (des raies verticales fines, un bord du bas net et lumineux qui s'efface vers le haut), posee en 44 tranches qui
   ondulent ; chaque tranche melange le vert et le violet selon l'endroit et le moment. Ils vont et viennent chacun a son rythme (quelques minutes visibles, quelques
   minutes eteints), derriere les nuages peints, et tournent avec le ciel. ?aurore=1 dans l'adresse les laisse allumes, pour les regarder. */
const AURORE = { force: /[?&]aurore=1/.test(location.search), ech: 0.25, vert: [70, 255, 150], violet: [196, 108, 255] };
/* (« ca fait pas tres naturel », Mathieu, capture des rideaux en tranches : chaque tranche avait sa hauteur, d'ou un escalier de colonnes. Ils sont maintenant
   dessines d'un seul tenant, dans une petite toile au quart de l'ecran agrandie ensuite (bords doux) : un ruban qui suit une courbe lisse, plus lumineux en bas,
   qui s'efface vers le haut, des stries douces qui derivent, et le vert et le violet qui se melangent le long du ruban) */
function preparerAurores(C) {
  const a = aleaCiel(83), stries = document.createElement('canvas'); stries.width = 512; stries.height = 4; const q = stries.getContext('2d'), img = q.createImageData(512, 4);
  for (let x = 0; x < 512; x++) { const v = 0.5 + 0.26 * Math.sin(x * 0.245 + 1.3) + 0.16 * Math.sin(x * 0.61 + 0.4) + 0.08 * Math.sin(x * 1.37 + 2.1), k = Math.round(255 * (0.22 + 0.78 * Math.pow(Math.min(1, Math.max(0, v)), 1.3)));
    for (let y = 0; y < 4; y++) { const i = (y * 512 + x) * 4; img.data[i] = img.data[i + 1] = img.data[i + 2] = 255; img.data[i + 3] = k; } } /* (des stries verticales douces, qui se raccordent) */
  q.putImageData(img, 0, 0);
  C.aurore = { stries, rideaux: [0, 1, 2].map((i) => ({ u: (i + 0.15 + a() * 0.5) / 3, l: 0.2 + a() * 0.12, v: 0.52 + a() * 0.1, h: 0.24 + a() * 0.1, p: a() * 6.28, per: 150 + a() * 120 })) };
}
function dessinerAurores(C, s, w, h, ox, oy, al) {
  const A = C.aurore; if (!A) return; const W = C.W, q = AURORE.ech, cw = Math.max(2, Math.ceil(w * q)), ch = Math.max(2, Math.ceil(h * q));
  if (!A.cv || A.cv.width !== cw || A.cv.height !== ch) { A.cv = document.createElement('canvas'); A.cv.width = cw; A.cv.height = ch; A.c = A.cv.getContext('2d'); A.t = document.createElement('canvas'); A.t.width = cw; A.t.height = ch; A.tc = A.t.getContext('2d'); }
  const c = A.c, tc = A.tc; let rien = true; c.clearRect(0, 0, cw, ch);
  const coul = (m, al2) => 'rgba(' + [0, 1, 2].map((j) => Math.round(AURORE.vert[j] + (AURORE.violet[j] - AURORE.vert[j]) * m)).join(',') + ',' + al2.toFixed(3) + ')';
  A.rideaux.forEach((R) => {
    const vie = AURORE.force ? 1 : Math.max(0, Math.min(1, (Math.sin(s * 6.283 / R.per + R.p) - 0.35) / 0.4)) * Math.max(0, Math.min(1, (Math.sin(s * 6.283 / (R.per * 2.3) + R.p * 1.7) + 0.6) / 0.6)); /* (il va et vient : parfois) */
    if (vie <= 0.01) return; const lw = R.l * W, xm = ((R.u * W - ox) % W + W) % W, X0 = xm > w ? xm - W : xm, Y = R.v * C.H - oy, H2 = R.h * h;
    if (X0 > w || X0 + lw < 0 || Y - H2 * 1.2 > h || Y < -h * 0.05) return; rien = false;
    const dy = (x) => Math.sin(x * 0.005 + s * 0.45 + R.p) * h * 0.03 + Math.sin(x * 0.013 - s * 0.7 + R.p * 2) * h * 0.012, hh = (x) => H2 * (0.68 + 0.22 * Math.sin(x * 0.008 + s * 0.5 + R.p) + 0.1 * Math.sin(x * 0.045 - s * 1.1 + R.p * 3)); /* (un haut qui ondule, inegal comme des rayons) */
    tc.globalCompositeOperation = 'source-over'; tc.clearRect(0, 0, cw, ch); tc.beginPath(); const pas = Math.max(4, lw / 60);
    for (let x = X0; x <= X0 + lw + 0.1; x += pas) { const y = (Y + dy(x)) * q; if (x === X0) tc.moveTo(x * q, y); else tc.lineTo(x * q, y); }
    for (let x = X0 + lw; x >= X0 - 0.1; x -= pas) tc.lineTo(x * q, (Y + dy(x) - hh(x)) * q); tc.closePath();
    const hg = tc.createLinearGradient(X0 * q, 0, (X0 + lw) * q, 0); /* (le long du ruban : vert ou violet selon l'endroit et le moment, les bouts qui s'effacent) */
    for (let k = 0; k <= 12; k++) { const t2 = k / 12, x = X0 + lw * t2, m0 = 0.5 + 0.5 * Math.sin(x * 0.0021 + s * 0.12 + R.p * 3), m = m0 * m0 * (3 - 2 * m0) > 0.5 ? Math.min(1, 0.5 + (m0 - 0.5) * 2.2) : Math.max(0, 0.5 - (0.5 - m0) * 2.2); hg.addColorStop(t2, coul(m, Math.pow(Math.sin(Math.PI * t2), 0.8) * 0.95)); } /* (vert ou violet, des passages courts entre les deux) */
    tc.fillStyle = hg; tc.fill();
    tc.globalCompositeOperation = 'destination-in'; const vg = tc.createLinearGradient(0, (Y + h * 0.05) * q, 0, (Y - H2 * 1.1) * q); /* (lumineux en bas, s'efface vers le haut) */
    vg.addColorStop(0, 'rgba(255,255,255,0)'); vg.addColorStop(0.12, 'rgba(255,255,255,0.95)'); vg.addColorStop(0.3, 'rgba(255,255,255,0.6)'); vg.addColorStop(0.65, 'rgba(255,255,255,0.25)'); vg.addColorStop(1, 'rgba(255,255,255,0)'); tc.fillStyle = vg; tc.fillRect(0, 0, cw, ch);
    const sx = ((s * 5 + R.p * 80) % 256 + 256) % 256; tc.drawImage(A.stries, sx, 0, 256, 4, X0 * q, 0, lw * q, ch); /* (les stries, qui derivent lentement) */
    c.globalCompositeOperation = 'lighter'; c.globalAlpha = Math.min(1, al * vie * (0.85 + 0.15 * Math.sin(s * 0.9 + R.p))); if ('filter' in c) c.filter = 'blur(1.5px)'; c.drawImage(A.t, 0, 0); if ('filter' in c) c.filter = 'none'; c.globalAlpha = 1; c.globalCompositeOperation = 'source-over'; /* (un flou leger : bords et stries doux) */
  });
  if (rien) return; cx2.globalCompositeOperation = 'lighter'; cx2.globalAlpha = 1; cx2.drawImage(A.cv, 0, 0, cw, ch, 0, 0, w, h); cx2.globalCompositeOperation = 'source-over';
}
function poserBande(img, k, ox, oy, w, h, W) { /* une bande qui fait le tour, posee de ox a ox + w (elle se raccorde a elle-meme) */
  let x = ((ox % W) + W) % W, dx = 0; while (dx < w - 0.5) { const part = Math.min(W - x, w - dx); cx2.drawImage(img, x * k, oy * k, part * k, h * k, dx, 0, part, h); dx += part; x = 0; } }
function dessinerCouche(C, P, s, w, h, ox0, oy0, al) { /* une couche posee avec l'opacite al (la nuit par-dessus le jour, quand elle tombe) */
  const W = C.W, ox = ox0 * W, oy = Math.max(0, Math.min(C.H - h, oy0 * (C.H - h) + Math.sin(s * 6.283 / FLOTTE_LOIN.cielPeriode) * h * FLOTTE_LOIN.ciel)); /* (le ciel glisse a peine : notre ile parait flotter) */
  cx2.globalAlpha = al;
  const g = cx2.createLinearGradient(0, 0, w * 0.55, h * 1.15); P.fond.forEach((x, i) => g.addColorStop(i / (P.fond.length - 1), x)); cx2.fillStyle = g; cx2.fillRect(0, 0, w, h);
  const gl = cx2.createRadialGradient(w * 0.08, -h * 0.1, 0, w * 0.08, -h * 0.1, h * 0.95); gl.addColorStop(0, P.lueur + P.lueurK + ')'); gl.addColorStop(0.4, P.lueur + (P.lueurK * 0.33).toFixed(3) + ')'); gl.addColorStop(1, P.lueur + '0)'); cx2.fillStyle = gl; cx2.fillRect(0, 0, w, h);
  const gb = cx2.createRadialGradient(w * 0.5, h * 1.1, 0, w * 0.5, h * 1.1, h * 0.85); gb.addColorStop(0, P.brumeBas + P.brumeBasK + ')'); gb.addColorStop(1, P.brumeBas + '0)'); cx2.fillStyle = gb; cx2.fillRect(0, 0, w, h); /* (une brume claire sous l'ile, la profondeur) */
  cx2.fillStyle = '#ffffff'; /* les etoiles, sous les nuages */
  C.etoiles.forEach((t) => { const X = ((t.u * W - ox) % W + W) % W, Y = t.v * C.H - oy; if (X > w + 4 || Y < -4 || Y > h + 4) return;
    const a2 = t.al * (0.6 + 0.4 * Math.sin(s * t.f + t.p)) * al; cx2.globalAlpha = a2; cx2.beginPath(); cx2.arc(X, Y, t.r, 0, Math.PI * 2); cx2.fill();
    if (t.croix) { const Lc = t.r * 4.5 * (0.8 + 0.2 * Math.sin(s * t.f * 0.7 + t.p)); cx2.globalAlpha = a2 * 0.7; cx2.fillRect(X - Lc, Y - 0.5, 2 * Lc, 1); cx2.fillRect(X - 0.5, Y - Lc, 1, 2 * Lc); } });
  dessinerAurores(C, s, w, h, ox, oy, al); /* (la nuit : sous les nuages peints) */
  cx2.globalAlpha = al; poserBande(C.neb, C.ech, ox + s * 1.5, oy, w, h, W); /* (les nuages derivent d'un pixel et demi par seconde) */
  const rs = 0.5 + 0.5 * Math.sin(s * 0.22); cx2.globalCompositeOperation = 'lighter'; /* les rayons, qui se relaient */
  cx2.globalAlpha = (0.55 + 0.45 * rs) * al; cx2.drawImage(C.rayons[0], 0, 0, w, h); cx2.globalAlpha = (0.55 + 0.45 * (1 - rs)) * al; cx2.drawImage(C.rayons[1], 0, 0, w, h);
  cx2.globalCompositeOperation = 'source-over'; cx2.globalAlpha = 1;
}
function dessinerCielPeint(s, w, h) {
  const C = CIEL_PEINT, k = C.nuitK(), voulu = k < 1 ? (k > 0 ? ['jour', 'nuit'] : ['jour']) : ['nuit'];
  /* (une fenetre qu'on redimensionne : le ciel n'est repeint (0,1 s par couche) qu'une fois sa taille arretee depuis un quart de seconde ; la couche de nuit n'est peinte qu'au premier crepuscule) */
  if (C.w !== w || C.h !== h) { const cle = w + 'x' + h, t = performance.now(); if (!Object.keys(C.couches).length || (C.voulu === cle && t - C.vouluT > 250)) { C.couches = {}; C.w = w; C.h = h; } else if (C.voulu !== cle) { C.voulu = cle; C.vouluT = t; } }
  voulu.forEach((nom) => { if (!C.couches[nom]) preparerCouche(nom, C.w || w, C.h || h); });
  LOIN.t = s; /* (l'heure de la flottaison des iles au loin) */
  const e = elevActuelle(), monte = Math.min(1, Math.max(0, (e - ELEV_MIN) / (ELEV_MAX - ELEV_MIN))), ox = angleCam / (Math.PI * 2);
  if (k < 1) dessinerCouche(C.couches.jour, CIEL_PAL.jour, s, w, h, ox, monte, 1);
  if (k > 0) dessinerCouche(C.couches.nuit, CIEL_PAL.nuit, s, w, h, ox, monte, k);
  animerDebris(s); flouterLoin();
}
function teindreNuagesCiel() { /* les nuages 3D du bord de l'ile et la brume des iles au loin, a la teinte du ciel choisi */
  const C = CIEL_PEINT, P = C.pal(), cle = (C.mode || 'toujours') + Math.round(C.nuitK() * 40); if (typeof nuages === 'undefined' || (teindreNuagesCiel.n === nuages && teindreNuagesCiel.cle === cle)) return; /* (refait a chaque pas du crepuscule) */
  teindreNuagesCiel.n = nuages; teindreNuagesCiel.cle = cle;
  nuages.forEach((g) => g.traverse((o) => { if (o.isMesh && o.material && o.material.color) { if (P) o.material.color.copy(P.nuage3d); else o.material.color.set('#ffffff'); } }));
  if (LOIN.ciel) { if (P) LOIN.ciel.copy(P.brume); else LOIN.ciel.set('#cfe9f3'); } (LOIN.brumes || []).forEach(([u, b]) => { u.value = b * (P ? P.brumeK : 1); });
  if (LOIN.iles.length) rangerLoin();
}
/* LE DESSOUS DE L'ILE, TROIS ESSAIS (09/12/2026, capture du dessous de la ferme, « pour la partie sous l'ile, je veux bien que tu me fasses 3 rendus differents
   aussi pour tester », Mathieu). Le dessous (des blocs gris empiles) est repeint sur ses sommets, du bord jusqu'a la pointe, et recoit un decor qui pend :
     1. Terre et racines : la terre brune sous l'herbe, puis la roche chaude ; des racines tordues qui pendent ;
     2. Roche claire et cristaux : une pierre creme qui bleuit et se perd dans le ciel vers la pointe ; des grappes de cristaux bleu-vert qui luisent ;
     3. Strates et lianes : des couches de gres (beige, terre cuite, ocre, gris) ; des lianes vertes qui pendent du haut ;
     4. le melange (« un melange ? meme si je prefere terre et racines », Mathieu) : la terre et les racines, des strates de terre discretes, la pointe qui bleuit
        dans le ciel, quelques lianes pres du bord et quelques cristaux plus bas.
   Le bord, l'herbe et l'eau ne changent pas ; les contours du dessous prennent une teinte sombre de la roche au lieu du noir. Seulement par l'adresse :
   ?dessous=1, 2, 3 ou 4 (garde ensuite), ?dessous=0 pour revenir. */
const DESSOUS = { variante: (() => { let q = null; try { q = new URLSearchParams(location.search).get('dessous'); if (q) localStorage.setItem('ferme-dessous2', q); else q = localStorage.getItem('ferme-dessous2'); } catch (e) { /* rien */ } return q == null ? 4 : +q || 0; })(), /* (pour tous : le melange, 4, depuis le 09/12/2026 ; ?dessous=0 a 4 pour comparer) */
  pose: '0|0', decor: null, points: null };
/* LES MORCEAUX DETACHES DU SOCLE (09/12/2026, ciel peint, a la place des rochers eparpilles : « il y a trop de petits blocs qui volent un peu partout ; j'aimerais
   que les blocs qui volent, ce soit des blocs qui se detachent du socle de l'ile ; on pourrait retirer un morceau de l'ile a un endroit et le decaler un petit peu,
   il reste dans les airs ; faut pas qu'il y ait des blocs pour qu'il y ait des blocs, faut que ca ait une certaine coherence », Mathieu). Les vraies pierres du dessous
   (le modele de l'ile, ses 960 blocs) : a quatre endroits du bord et a la pointe, une poignee de blocs voisins est retiree de l'ile (le creux reste) et flotte un peu
   plus loin, d'un bloc, avec parfois un bloc isole qui s'en est decroche. Ils montent et descendent doucement et se balancent. Apres « moche ca » (capture de Mathieu :
   des cubes clairs a dalle verte, facon jouet) : plus de mousse plate dessus, ils recoivent l'ombre de l'ile, partent toujours en blocs entiers, sans trait, et sont plus gros. */
const DETACHE = { blocs: null, charge: null, flottants: [], groupe: null, boites: [] };
const ZONES_DETACHE = [{ th: 72, y: -9, r: 5.6, ecart: 4.2, chute: 1.8, pente: 0.16 }, { th: 205, y: -10.5, r: 5.2, ecart: 4.0, chute: 1.6, pente: 0.14 }, { pointe: true, r: 4.2, chute: 4.5, pente: 0.1 },
  /* (puis « retire des petits blocs a d'autres endroits, de taille differente », Mathieu : de un a quelques blocs) */
  { th: 150, y: -7, r: 2.3, ecart: 2.2, chute: 0.9, pente: 0.24, min: 1 }, { th: 250, y: -13, r: 1.4, ecart: 1.8, chute: 0.8, pente: 0.32, min: 1 }, { th: 300, y: -8.5, r: 2.7, ecart: 2.6, chute: 1.1, pente: 0.2, min: 1 },
  { th: 5, y: -15, r: 1.3, ecart: 1.6, chute: 0.7, pente: 0.35, min: 1 }, { th: 118, y: -17, r: 1.9, ecart: 2.0, chute: 1.0, pente: 0.28, min: 1 }, { th: 330, y: -5.5, r: 1.2, ecart: 1.5, chute: 0.6, pente: 0.3, min: 1 }];
/* (29/12/2026, « ameliorer les chargements », Mathieu) ses blocs se lisent au passage, quand l'ile se charge : le meme fichier de 8,4 Mo etait relu et decompresse une deuxieme fois au demarrage */
{ const charge0 = chargeur.load; chargeur.load = function (url, ok, ...r) { return charge0.call(this, url, /ile-ronde-jeu\.glb/.test(String(url)) && ok ? (gl) => { try { if (CIEL_PEINT.actif && !DETACHE.blocs) DETACHE.blocs = lireBlocsIle(gl.scene); } catch (e) { console.warn('blocs de l\'ile', e); } return ok(gl); } : ok, ...r); }; }
function chargerBlocsIle() { /* (le ciel peint allume en cours de partie : l'ile est deja montee, il faut relire son fichier) */
  if (DETACHE.charge) return; DETACHE.charge = chargerGlb('assets/modeles/jeu/ile-ronde-jeu.glb?v=' + (VERSIONS_FICHIERS['ile-ronde-jeu.glb'] || VERSION_MODELES)).then((sc) => {
    if (!DETACHE.blocs) DETACHE.blocs = lireBlocsIle(sc); sc.traverse((o) => { if (o.geometry) o.geometry.dispose(); });
  }).catch(() => { DETACHE.charge = null; });
}
function lireBlocsIle(sc) { /* les blocs du dessous, un par un, dans le repere de la ferme (le meme que les morceaux fusionnes de l'ile) */
    sc.updateMatrixWorld(true); const g = sc.getObjectByName('dessous'); const L = [];
    if (g) g.children.forEach((o) => { if (!o.isMesh) return; const b = new T.Box3().setFromObject(o); if (b.isEmpty()) return; const P = o.geometry.attributes.position, v = new Float32Array(P.count * 3), q = new T.Vector3();
      for (let i = 0; i < P.count; i++) { q.fromBufferAttribute(P, i).applyMatrix4(o.matrixWorld); v[i * 3] = q.x; v[i * 3 + 1] = q.y; v[i * 3 + 2] = q.z; } /* (ses sommets dans la ferme : on retrouve ses faces dans l'ile, une a une) */
      L.push({ b, c: b.getCenter(new T.Vector3()), h: b.getSize(new T.Vector3()).multiplyScalar(0.5), v }); });
    return L;
}
function restaurerSocle() { /* l'ile reprend tous ses blocs */
  (MODELES.ileMorceaux || []).forEach((m) => m.traverse((o) => { const g = o.geometry; if (o.isMesh && g && g.userData.index0) { g.setIndex(new T.BufferAttribute(g.userData.index0, 1)); delete g.userData.index0; } }));
  if (DETACHE.groupe) { scene.remove(DETACHE.groupe); DETACHE.groupe.traverse((o) => { if (o.geometry) o.geometry.dispose(); }); DETACHE.groupe = null; } DETACHE.flottants = []; DETACHE.boites = [];
}
function detacherSocle() {
  const B = DETACHE.blocs; if (!B || !B.length) return;
  let ox = 0, oz = 0; B.forEach((b) => { ox += b.c.x; oz += b.c.z; }); ox /= B.length; oz /= B.length; const yMin = Math.min(...B.map((b) => b.c.y)), a = aleaCiel(29);
  B.forEach((b) => { b.sel = -1; b.seul = false; });
  const groupes = []; ZONES_DETACHE.forEach((Z, gI) => {
    let graine = null, dir = null;
    if (Z.pointe) { graine = B.reduce((m, b) => (b.c.y < m.c.y ? b : m), B[0]); dir = new T.Vector3(0, -1, 0); }
    else { const th = Z.th * Math.PI / 180; dir = new T.Vector3(Math.cos(th), 0, Math.sin(th)); let best = -1e9;
      B.forEach((b) => { if (Math.abs(b.c.y - Z.y) > 1.6 || b.c.y > -3.5) return; const d = (b.c.x - ox) * dir.x + (b.c.z - oz) * dir.z; if (d > best) { best = d; graine = b; } }); }
    if (!graine) return; const dG = Z.pointe ? -graine.c.y : (graine.c.x - ox) * dir.x + (graine.c.z - oz) * dir.z, L = [];
    B.forEach((b) => { if (b.sel >= 0 || b.c.y > -3.5 || b.c.distanceTo(graine.c) > Z.r) return; const d = Z.pointe ? -b.c.y : (b.c.x - ox) * dir.x + (b.c.z - oz) * dir.z; if (d < dG - Z.r * 1.25) return; b.sel = gI; L.push(b); });
    if (L.length < (Z.min || 3)) { L.forEach((b) => { b.sel = -1; }); return; }
    const ext = L.slice().sort((p, q) => (Z.pointe ? p.c.y - q.c.y : ((q.c.x - ox) * dir.x + (q.c.z - oz) * dir.z) - ((p.c.x - ox) * dir.x + (p.c.z - oz) * dir.z))); /* (les plus en avant d'abord) */
    if (L.length > 7) ext[0].seul = true; /* (un seul bloc isole, et seulement d'un gros morceau) */
    groupes[gI] = { Z, dir, L };
  });
  /* les faces de l'ile qui appartiennent aux blocs choisis : retrouvees par leurs trois sommets (chaque sommet d'un bloc choisi est range dans une grille de 4 mm),
     pour qu'un bloc parte toujours en entier ; les traits (copies un peu plus grosses, dessinees de dos) par la boite du bloc */
  const choisis = B.filter((b) => b.sel >= 0), U = new T.Box3(); choisis.forEach((b) => U.union(b.b)); U.expandByScalar(0.2); DETACHE.boites = choisis.map((b) => b.b.clone().expandByScalar(0.6));
  const grille = new Map(), K = 250, cleG = (x, y, z) => x + ',' + y + ',' + z;
  choisis.forEach((b) => { for (let i = 0; i < b.v.length; i += 3) grille.set(cleG(Math.round(b.v[i] * K), Math.round(b.v[i + 1] * K), Math.round(b.v[i + 2] * K)), b); });
  const blocDe = (p) => { const x = Math.round(p.x * K), y = Math.round(p.y * K), z = Math.round(p.z * K); for (let i = -1; i <= 1; i++) for (let j = -1; j <= 1; j++) for (let k = -1; k <= 1; k++) { const b = grille.get(cleG(x + i, y + j, z + k)); if (b) return b; } return null; };
  const pA = new T.Vector3(), pB = new T.Vector3(), pC = new T.Vector3(), ce = new T.Vector3(), n = new T.Vector3(), e1 = new T.Vector3(), e2 = new T.Vector3(), cc = new T.Color(), nn = new T.Vector3(), N3 = new T.Matrix3();
  const autour = [], pris = new Map(); /* cle : bloc choisi (ou bloc + 'seul'), valeur : ses triangles */
  MODELES.ileMorceaux.forEach((m) => { m.updateMatrixWorld(true); m.traverse((o) => {
    const g = o.geometry; if (!o.isMesh || !g || !g.index) return; const I0 = g.userData.index0 || g.index.array, P = g.attributes.position, C = g.attributes.color, M = o.matrixWorld, contour = o.material.side === T.BackSide;
    const garde = [], f = C && C.normalized ? (C.array instanceof Uint8Array ? 255 : C.array instanceof Uint16Array ? 65535 : 1) : 1, No = g.attributes.normal; let retire = 0; N3.getNormalMatrix(M); /* (les normales des blocs d'origine : le meme ombrage que sur l'ile) */
    for (let i = 0; i < I0.length; i += 3) {
      pA.fromBufferAttribute(P, I0[i]).applyMatrix4(M); pB.fromBufferAttribute(P, I0[i + 1]).applyMatrix4(M); pC.fromBufferAttribute(P, I0[i + 2]).applyMatrix4(M); ce.copy(pA).add(pB).add(pC).multiplyScalar(1 / 3);
      if (!U.containsPoint(ce)) { garde.push(I0[i], I0[i + 1], I0[i + 2]); continue; }
      let meilleur = null;
      if (contour) { e1.subVectors(pB, pA); e2.subVectors(pC, pA); n.crossVectors(e1, e2).normalize();
        meilleur = choisis.find((b) => Math.abs(ce.x - b.c.x) <= b.h.x + 0.15 && Math.abs(ce.y - b.c.y) <= b.h.y + 0.15 && Math.abs(ce.z - b.c.z) <= b.h.z + 0.15 && (ce.x - b.c.x) * n.x + (ce.y - b.c.y) * n.y + (ce.z - b.c.z) * n.z > -0.05) || null; }
      else { const b0 = blocDe(pA); meilleur = b0 && blocDe(pB) === b0 && blocDe(pC) === b0 ? b0 : null; }
      if (!meilleur && !contour && C) autour.push(ce.x, ce.y, ce.z, C.getX(I0[i]) / f, C.getY(I0[i]) / f, C.getZ(I0[i]) / f); /* (les blocs qui restent autour : leur teinte) */
      if (!meilleur || meilleur.sel < 0) { garde.push(I0[i], I0[i + 1], I0[i + 2]); continue; }
      retire++; const cle = meilleur.seul ? meilleur : meilleur.sel; if (!pris.has(cle)) pris.set(cle, { b: meilleur, gI: meilleur.sel, seul: meilleur.seul, P: [], C: [], N: [] }); if (!DETACHE.matIle && !contour && o.material.vertexColors) DETACHE.matIle = o.material; const T3 = pris.get(cle);
      if (contour) continue; /* (le trait du bloc disparait avec lui : les morceaux qui volent n'en ont pas) */
      [pA, pB, pC].forEach((p, k) => { T3.P.push(p.x, p.y, p.z); if (No) { nn.fromBufferAttribute(No, I0[i + k]).applyMatrix3(N3).normalize(); T3.N.push(nn.x, nn.y, nn.z); } if (C) { cc.setRGB(C.getX(I0[i + k]) / f, C.getY(I0[i + k]) / f, C.getZ(I0[i + k]) / f); T3.C.push(cc.r, cc.g, cc.b); } else T3.C.push(0.6, 0.58, 0.55); });
    }
    if (retire) { if (!g.userData.index0) g.userData.index0 = I0; g.setIndex(new T.BufferAttribute(new I0.constructor(garde), 1)); } }); });
  /* les morceaux qui flottent : leurs faces, recentrees, un peu plus loin et plus bas que leur creux */
  const mat = DETACHE.matIle || DETACHE.mat || (DETACHE.mat = new T.MeshToonMaterial({ color: '#ffffff', vertexColors: true, gradientMap: grad })), grp = new T.Group(); grp.name = 'socleDetache'; /* (la matiere meme des blocs de l'ile) */
  pris.forEach((T3) => { const G = groupes[T3.gI]; if (!G || T3.P.length < 9) return; const geo = new T.BufferGeometry(), pos = new Float32Array(T3.P); geo.setAttribute('position', new T.BufferAttribute(pos, 3)); geo.setAttribute('color', new T.BufferAttribute(new Float32Array(T3.C), 3));
    geo.computeBoundingBox(); const c = geo.boundingBox.getCenter(new T.Vector3()); geo.translate(-c.x, -c.y, -c.z);
    { const R2 = Math.pow((G.Z.r || 2) + 2.5, 2), mN = [0, 0, 0], mC = [0, 0, 0]; let nN = 0; for (let i = 0; i < autour.length; i += 6) { const dx = autour[i] - c.x, dy = autour[i + 1] - c.y, dz = autour[i + 2] - c.z; if (dx * dx + dy * dy + dz * dz > R2) continue; mN[0] += autour[i + 3]; mN[1] += autour[i + 4]; mN[2] += autour[i + 5]; nN++; }
      const Cg = geo.attributes.color; for (let i = 0; i < Cg.count; i++) { mC[0] += Cg.getX(i); mC[1] += Cg.getY(i); mC[2] += Cg.getZ(i); }
      const k3 = nN > 20 ? [0, 1, 2].map((j) => Math.min(1.1, Math.max(0.55, (mN[j] / nN) / Math.max(0.01, mC[j] / Cg.count)))) : [1, 1, 1], Pg = geo.attributes.position, hb = geo.boundingBox.max.y - geo.boundingBox.min.y || 1, y0 = geo.boundingBox.min.y - c.y;
      for (let i = 0; i < Cg.count; i++) { const v = 0.6 + 0.16 * Math.min(1, Math.max(0, (Pg.getY(i) - y0) / hb)); Cg.setXYZ(i, Cg.getX(i) * k3[0] * v, Cg.getY(i) * k3[1] * v, Cg.getZ(i) * k3[2] * v); } } /* (la teinte des blocs restes autour du creux, et l'ombre que le bord de l'ile pose sur eux : sorti de cette ombre, le morceau paraissait clair et collait mal ; plus sombre en bas, comme le socle) */ if (T3.N.length === T3.P.length) geo.setAttribute('normal', new T.BufferAttribute(new Float32Array(T3.N), 3)); else geo.computeVertexNormals();
    const mesh = new T.Mesh(geo, mat), Z = G.Z, k = T3.seul ? 1.9 + a() * 0.6 : 1, d = G.dir; mesh.raycast = () => {}; mesh.castShadow = false; mesh.receiveShadow = true; mesh.userData.sansLot = true; /* (l'ombre de l'ile tombe dessus comme sur le reste du socle ; il bouge : jamais dans un lot) */
    const p0 = c.clone().addScaledVector(d, (Z.ecart || 0) * k + (Z.pointe ? 0 : 0)).add(new T.Vector3(0, -(Z.chute || 0) * (T3.seul ? 1.6 + a() : 1), 0));
    if (T3.seul && !Z.pointe) p0.add(new T.Vector3(-d.z, 0, d.x).multiplyScalar((a() - 0.5) * 2.4)); if (T3.seul && Z.pointe) p0.add(new T.Vector3((a() - 0.5) * 3, 0, (a() - 0.5) * 3));
    const q0 = T3.seul ? new T.Quaternion().setFromEuler(new T.Euler((a() - 0.5) * 0.9, (a() - 0.5) * 0.4, (a() - 0.5) * 0.9)) : new T.Quaternion().setFromAxisAngle(new T.Vector3(-d.z, 0, d.x).normalize().lengthSq() ? new T.Vector3(-d.z, 0, d.x).normalize() : new T.Vector3(1, 0, 0), (Z.pente || 0.12) * (a() < 0.5 ? -1 : 1)); /* (le morceau penche un peu en s'eloignant) */
    if (!T3.seul) { /* le fond du creux : le socle est creux dedans, on y remet une couche de roche plus sombre, un bloc plus loin vers l'interieur (on ne voit plus le ciel au travers) */
      const gf = geo.clone(), Cf = gf.attributes.color; for (let i = 0; i < Cf.count; i++) Cf.setXYZ(i, Cf.getX(i) * 0.62, Cf.getY(i) * 0.6, Cf.getZ(i) * 0.6);
      const fond = new T.Mesh(gf, mat); fond.raycast = () => {}; fond.castShadow = false; fond.receiveShadow = true; fond.position.copy(c).addScaledVector(Z.pointe ? new T.Vector3(0, 1, 0) : d, -1.5); if (Z.pointe) fond.position.y += 3; fond.scale.setScalar(0.97); grp.add(fond); }
    mesh.position.copy(p0); mesh.quaternion.copy(q0); grp.add(mesh); DETACHE.flottants.push({ mesh, p0, q0, amp: T3.seul ? 0.22 + a() * 0.15 : 0.16 + a() * 0.1, f: 0.5 + a() * 0.35, p: a() * 6.28, seul: T3.seul }); });
  scene.add(grp); DETACHE.groupe = grp; B.forEach((b) => { if (b.sel < 0) b.v = null; }); /* (seuls les sommets des blocs detaches restent en memoire : ce sont toujours les memes) */
}
const DET_Q = new T.Quaternion(), DET_E = new T.Euler();
function animerSocle(s) { /* ils montent et descendent doucement et se balancent */
  const G = DETACHE.groupe; if (!G) return; G.visible = lieu === 'ferme'; if (!G.visible) return;
  DETACHE.flottants.forEach((F) => { F.mesh.position.set(F.p0.x, F.p0.y + Math.sin(s * F.f + F.p) * F.amp, F.p0.z); DET_E.set(Math.sin(s * F.f * 0.6 + F.p) * (F.seul ? 0.08 : 0.03), s * (F.seul ? 0.12 : 0) , Math.cos(s * F.f * 0.5 + F.p) * (F.seul ? 0.08 : 0.03)); F.mesh.quaternion.copy(F.q0).multiply(DET_Q.setFromEuler(DET_E)); });
}
const DESSOUS_PAL = {
  1: { stops: [[0, '#6a472d'], [0.07, '#7b583a'], [0.2, '#937a62'], [0.55, '#958877'], [1, '#867d70']], contour: '#3f3226' },
  2: { stops: [[0, '#e8dcc2'], [0.25, '#d9d2c0'], [0.55, '#bcc4c6'], [0.82, '#a9c3d6'], [1, '#b9d6ea']], contour: '#6f7f8e' },
  3: { stops: [[0, '#cdb48a'], [1, '#8d8578']], bandes: ['#d4b98e', '#bb855f', '#d8aa68', '#a89c88', '#c79168', '#b8a582'], brume: '#a9c5d8', contour: '#4e4234' },
  4: { stops: [[0, '#6a472d'], [0.07, '#7b583a'], [0.2, '#937a62'], [0.55, '#958877'], [1, '#867d70']], bandes: ['#7d5a3c', '#946c48', '#a8825a', '#8a7462', '#9c7650'], bandesK: 0.4, brume: '#a9c3d6', brumeDe: 0.62, brumeK: 0.5, contour: '#3f3226' } }; /* (4 : le melange, la terre et les racines avec un peu des strates, de la pointe qui bleuit, des lianes et des cristaux) */
function couleurDessous(V, t, x, y, z, out) { /* la couleur de la roche du dessous a la profondeur t (0 sous le bord, 1 a la pointe) */
  const P = DESSOUS_PAL[V], S = P.stops; let k = 0; while (k < S.length - 2 && t > S[k + 1][0]) k++;
  const u = Math.min(1, Math.max(0, (t - S[k][0]) / (S[k + 1][0] - S[k][0]))); out.set(S[k][1]).lerp(couleurDessous.c.set(S[k + 1][1]), u);
  if (P.bandes) { const ondule = Math.sin(x * 0.21) * 0.9 + Math.sin(z * 0.17 + 1.3) * 0.7, b = Math.floor((-y + ondule) / 2.4), c = couleurDessous.c.set(P.bandes[((b % P.bandes.length) + P.bandes.length) % P.bandes.length]);
    out.lerp(c, (P.bandesK || 0.75) * (1 - Math.max(0, t - 0.55) / 0.45)); const de = P.brumeDe || 0.6; if (t > de) out.lerp(couleurDessous.c.set(P.brume), (t - de) / (1 - de) * (P.brumeK || 0.55)); }
  return out;
}
couleurDessous.c = new T.Color();
/* (28/12/2026, la tablette) un seul contour par palette, et il suit le reglage « Contours » : une copie par morceau restait dessinee quand les contours etaient coupes, 180 000 triangles pour rien */
const CONTOURS_DESSOUS = {};
function contourDessous(V) { let m = CONTOURS_DESSOUS[V]; if (!m) { m = CONTOURS_DESSOUS[V] = new T.MeshBasicMaterial({ color: DESSOUS_PAL[V].contour, side: T.BackSide }); } m.visible = GRAPH.contours !== false; return m; }
function majDessous() {
  const V = DESSOUS.variante, act = CIEL_PEINT.actif, cle = V + '|' + (act ? 1 : 0); if (DESSOUS.pose === cle || !MODELES.ileMorceaux || !MODELES.ileMorceaux.length || !MODELES.ileMorceaux[0].parent) return;
  if (act && !DETACHE.blocs) { chargerBlocsIle(); return; } /* (avec le ciel peint, des morceaux du socle se detachent : on attend les blocs du dessous) */
  restaurerSocle();
  const c = new T.Color(), c0 = new T.Color(), sl = (e0, e1, x) => { const t = Math.min(1, Math.max(0, (x - e0) / (e1 - e0))); return t * t * (3 - 2 * t); }, pts = [], v = new T.Vector3(), nm = new T.Vector3(), N3 = new T.Matrix3();
  MODELES.ileMorceaux.forEach((m) => { m.updateMatrixWorld(true); m.traverse((o) => {
    if (!o.isMesh) return;
    if (o.material.side === T.BackSide) { if (!o.userData.contour0) o.userData.contour0 = o.material; o.material = V ? contourDessous(V) : o.userData.contour0; return; }
    const ca = o.geometry.attributes.color; if (!ca) return; if (!o.userData.couleurs0) o.userData.couleurs0 = ca.array.slice(); const A0 = o.userData.couleurs0, A = ca.array, f = ca.normalized ? (A instanceof Uint8Array ? 255 : A instanceof Uint16Array ? 65535 : 1) : 1, p = o.geometry.attributes.position, no = o.geometry.attributes.normal, M = o.matrixWorld; N3.getNormalMatrix(M);
    for (let i = 0; i < p.count; i++) { v.fromBufferAttribute(p, i).applyMatrix4(M); const w = V ? sl(-0.8, -2.6, v.y) : 0;
      if (w <= 0) { A[i * 3] = A0[i * 3]; A[i * 3 + 1] = A0[i * 3 + 1]; A[i * 3 + 2] = A0[i * 3 + 2]; continue; }
      c0.setRGB(A0[i * 3] / f, A0[i * 3 + 1] / f, A0[i * 3 + 2] / f); const l = (c0.r * 0.3 + c0.g * 0.59 + c0.b * 0.11) / 0.5, t = Math.min(1, Math.max(0, (-v.y - 1.5) / 29));
      couleurDessous(V, t, v.x, v.y, v.z, c).multiplyScalar(0.88 + 0.24 * Math.min(1.5, l)); c0.lerp(c, w); A[i * 3] = Math.min(f, c0.r * f); A[i * 3 + 1] = Math.min(f, c0.g * f); A[i * 3 + 2] = Math.min(f, c0.b * f); /* (couleurs en octets : de 0 a 255) */
      if (no && !DESSOUS.points && i % 3 === 0) { nm.fromBufferAttribute(no, i).applyMatrix3(N3).normalize(); if (nm.y < -0.75 && v.y < -1.6) pts.push([v.x, v.y, v.z]); } } /* (les dessous des blocs : la ou pendre quelque chose) */
    ca.needsUpdate = true; }); });
  if (!DESSOUS.points && V && pts.length) { const a = aleaCiel(41), garde = []; pts.sort(() => a() - 0.5); pts.forEach((q) => { if (garde.length < 160 && garde.every((g) => Math.hypot(g[0] - q[0], g[1] - q[1], g[2] - q[2]) > 1.6)) garde.push(q); }); DESSOUS.points = garde; }
  if (DESSOUS.decor) { DESSOUS.decor.parent && DESSOUS.decor.parent.remove(DESSOUS.decor); DESSOUS.decor.traverse((o) => { if (o.geometry) o.geometry.dispose(); }); DESSOUS.decor = null; }
  if (act) detacherSocle();
  if (V) { const q = new T.Vector3(), P2 = (DESSOUS.points || []).filter((x) => !DETACHE.boites.some((b) => b.containsPoint(q.set(x[0], x[1], x[2])))); /* (rien ne pend dans les creux laisses par les morceaux detaches) */
    DESSOUS.decor = decorDessous(V, P2); scene.add(DESSOUS.decor); }
  DESSOUS.pose = cle; if (typeof viderLots === 'function') viderLots(); /* (les lots gardaient les couleurs d'avant : ils se refont avec les nouvelles, 29zzd-lots.js) */
}
function voirDessous() { if (DESSOUS.decor) DESSOUS.decor.visible = lieu === 'ferme'; majDessous(); } /* (le decor ne se voit que sur la ferme) */
function decorDessous(V, P) { /* ce qui pend sous l'ile : racines, cristaux ou lianes (un seul dessin chacun) */
  const g = new T.Group(), a = aleaCiel(17 + V), D = new T.Object3D(); g.name = 'decorDessous';
  const instances = (geo, mat, L, poser) => { const im = new T.InstancedMesh(geo, mat, L.length); L.forEach((q, i) => { poser(D, q, i); D.updateMatrix(); im.setMatrixAt(i, D.matrix); }); im.raycast = () => {}; im.castShadow = im.receiveShadow = false; im.frustumCulled = false; g.add(im); return im; };
  const pris = new Set(), choisir = (n, ymin, ymax) => { const L = P.filter((q) => !pris.has(q) && q[1] <= ymax && q[1] >= ymin).slice(0, n); L.forEach((q) => pris.add(q)); return L; }; /* (une accroche ne sert qu'une fois) */
  const fondre = (L) => { /* des morceaux [geometrie, couleur] en un seul dessin a couleurs sur les sommets */
    const G = L.map(([x, c]) => { const y = x.index ? x.toNonIndexed() : x; if (y.attributes.uv) y.deleteAttribute('uv'); if (!y.attributes.normal) y.computeVertexNormals(); return [y, c]; }), n = G.reduce((s, [x]) => s + x.attributes.position.count, 0);
    const geo = new T.BufferGeometry(), pa = new Float32Array(n * 3), na = new Float32Array(n * 3), ca = new Float32Array(n * 3), cl = new T.Color(); let o = 0;
    G.forEach(([x, c]) => { cl.set(c); pa.set(x.attributes.position.array, o); na.set(x.attributes.normal.array, o); for (let i = 0; i < x.attributes.position.count; i++) cl.toArray(ca, o + i * 3); o += x.attributes.position.count * 3; x.dispose(); });
    geo.setAttribute('position', new T.BufferAttribute(pa, 3)); geo.setAttribute('normal', new T.BufferAttribute(na, 3)); geo.setAttribute('color', new T.BufferAttribute(ca, 3)); return geo; };
  const racines = (nb) => { /* des racines tordues (trois longueurs), plus fines vers le bout, deux radicelles, de la mousse la ou elles sortent de la terre (d'apres la planche de blocs de Mathieu) */
    const tube = (pts, r0, seg) => { const cb = new T.CatmullRomCurve3(pts), geo = new T.TubeGeometry(cb, seg, r0, 5, false), p = geo.attributes.position, n = (seg + 1);
      for (let i = 0; i < p.count; i++) { const u = Math.floor(i / 6) / seg, k = 1 - 0.75 * u, c = cb.getPoint(Math.min(1, u)); p.setXYZ(i, c.x + (p.getX(i) - c.x) * k, c.y + (p.getY(i) - c.y) * k, c.z + (p.getZ(i) - c.z) * k); }
      geo.computeVertexNormals(); return [geo, cb]; };
    const racine = (Lr, gr) => { const b = aleaCiel(gr), V3 = (x, y, z) => new T.Vector3(x, y, z), L = [];
      const [g0, cb] = tube([V3(0, 0.08, 0), V3(0.12 * (b() - 0.3), -0.3 * Lr, 0.08 * (b() - 0.5)), V3(-0.14 * b(), -0.65 * Lr, 0.1 * (b() - 0.5)), V3(0.1 * (b() - 0.5), -Lr, 0.05)], 0.11 + Lr * 0.012, 12); L.push([g0, '#4a3020']);
      [0.32, 0.6].forEach((t2, j) => { const P = cb.getPoint(t2), sx = j ? -1 : 1, l2 = Lr * (0.2 + b() * 0.12); L.push([tube([P, V3(P.x + sx * l2 * 0.45, P.y - l2 * 0.45, P.z + (b() - 0.5) * 0.2), V3(P.x + sx * l2 * 0.6, P.y - l2, P.z + (b() - 0.5) * 0.3)], 0.045, 5)[0], '#563826']); });
      [[0.08, -0.04, 0.06, 0.17], [-0.1, -0.1, -0.05, 0.14], [0.02, -0.16, -0.1, 0.12]].forEach(([x, y, z, r]) => { const m = new T.IcosahedronGeometry(r, 0); m.translate(x, y, z); L.push([m, b() < 0.5 ? '#6c9a3a' : '#5c8a32']); });
      const P3 = cb.getPoint(0.28), m3 = new T.IcosahedronGeometry(0.1, 0); m3.translate(P3.x + 0.05, P3.y, P3.z); L.push([m3, '#7aa844']);
      return fondre(L); };
    const mat = new T.MeshToonMaterial({ color: '#ffffff', vertexColors: true, gradientMap: grad }), L = choisir(nb, -16, -1.6);
    [2.4, 3.8, 5.4].forEach((lg, j) => instances(racine(lg, 61 + j), mat, L.filter((q, i) => i % 3 === j), (o, q) => { o.position.set(q[0], q[1] + 0.05, q[2]); o.rotation.set((a() - 0.5) * 0.3, a() * 6.28, (a() - 0.5) * 0.3); o.scale.setScalar(0.85 + a() * 0.4); }));
  };
  const cristaux = (nb, ech, ymax) => { /* des grappes de cristaux qui pointent vers le bas, un peu vers l'exterieur */
    const morceaux = [], prisme = (r, h, x, z, rx, rz) => { const c = new T.CylinderGeometry(r, r, h, 6, 1, false).toNonIndexed(), b = new T.ConeGeometry(r, r * 1.6, 6).toNonIndexed(); b.rotateX(Math.PI); b.translate(0, -h / 2 - r * 0.8, 0);
      [c, b].forEach((x2) => { x2.deleteAttribute('uv'); x2.translate(0, -h / 2, 0); x2.rotateX(rx); x2.rotateZ(rz); x2.translate(x, 0, z); morceaux.push(x2); }); };
    prisme(0.16, 0.9, 0, 0, 0, 0); prisme(0.11, 0.6, 0.14, 0.05, 0.35, -0.45); prisme(0.1, 0.5, -0.12, -0.08, -0.4, 0.5); prisme(0.07, 0.35, 0.02, 0.15, 0.6, 0.1);
    const n = morceaux.reduce((s, x) => s + x.attributes.position.count, 0), geo = new T.BufferGeometry(), pa = new Float32Array(n * 3); let o2 = 0; morceaux.forEach((x) => { pa.set(x.attributes.position.array, o2); o2 += x.attributes.position.array.length; x.dispose(); });
    geo.setAttribute('position', new T.BufferAttribute(pa, 3)); geo.computeVertexNormals();
    instances(geo, new T.MeshToonMaterial({ color: '#86e4ee', emissive: '#1d8fa2', emissiveIntensity: 0.55, gradientMap: grad }), choisir(nb, -24, ymax || -2), (o, q) => { o.position.set(q[0], q[1] + 0.05, q[2]); const out = Math.atan2(q[2], q[0]); o.rotation.set(0, -out, 0); o.rotateZ(-(0.25 + a() * 0.4)); o.rotateY(a() * 6.28); o.scale.setScalar((1.6 + a() * 1.8) * ech); });
  };
  const lianes = (nb) => { /* des lianes de trois longueurs : une tige et des feuilles en quinconce tous les 13 cm */
    const liane = (L) => { const morceaux = [], tige = new T.CylinderGeometry(0.035, 0.022, L, 4).toNonIndexed(); tige.translate(0, -L / 2, 0); morceaux.push([tige, '#4a7a2c']);
      for (let k = 0; k * 0.13 < L - 0.1; k++) { const f = new T.BoxGeometry(0.28, 0.05, 0.16).toNonIndexed(); f.translate(0.13, 0, 0); f.rotateZ(-0.5); f.rotateY(k * 2.2); f.translate(0, -0.1 - k * 0.13, 0); morceaux.push([f, k % 2 ? '#6fae43' : '#5c9a3a']); }
      const n = morceaux.reduce((s2, [x]) => s2 + x.attributes.position.count, 0), geo = new T.BufferGeometry(), pa = new Float32Array(n * 3), cc = new Float32Array(n * 3), cl = new T.Color(); let o2 = 0;
      morceaux.forEach(([x, col]) => { cl.set(col); pa.set(x.attributes.position.array, o2); for (let i = 0; i < x.attributes.position.count; i++) cl.toArray(cc, o2 + i * 3); o2 += x.attributes.position.array.length; x.dispose(); });
      geo.setAttribute('position', new T.BufferAttribute(pa, 3)); geo.setAttribute('color', new T.BufferAttribute(cc, 3)); geo.computeVertexNormals(); return geo; };
    const mat = new T.MeshToonMaterial({ color: '#ffffff', vertexColors: true, gradientMap: grad }), L = choisir(nb, -10, -1.6);
    [2.5, 4, 6].forEach((lg, j) => instances(liane(lg), mat, L.filter((q, i) => i % 3 === j), (o, q) => { o.position.set(q[0], q[1] + 0.03, q[2]); o.rotation.set((a() - 0.5) * 0.15, a() * 6.28, (a() - 0.5) * 0.15); }));
  };
  if (V === 1) racines(95); else if (V === 2) cristaux(44, 1); else if (V === 3) lianes(90); else { racines(80); lianes(24); cristaux(12, 0.75, -9); } /* (4 : le melange, les racines d'abord) */
  return g;
}
const OISEAUX = [[0.25, 0.18, 0.0], [0.29, 0.2, 1.3], [0.27, 0.23, 2.1], [0.62, 0.12, 3.4]];
const TEINTE = { haut: ['#3f9fe0', '#86c9ef', '#cfe9f3', '#fbe6c4', '#f6cfa6'], soleil: 'rgba(255,248,220,', nuage: '#fffaf2', ombre: '#e9d6c8', ile: 'rgba(120,165,190,', oiseau: 'rgba(40,60,80,0.45)' };
function dessinerCiel(s) {
  const w = innerWidth, h = innerHeight, d = TEINTE;
  if (cielCanvas.width !== w || cielCanvas.height !== h) { cielCanvas.width = w; cielCanvas.height = h; }
  if (!LOIN.charge && !(LOIN.essais >= 3) && LIEUX_CIEL.has(lieu)) chargerIlesLoin(); /* (les iles au loin, chargees une fois la ferme prete) */
  if (typeof majNuitChutes === 'function') majNuitChutes(); /* (les chutes s'assombrissent avec la nuit, meme decor fige, 12-perso.js) */
  if (typeof GRAPH !== 'undefined' && GRAPH.decor === false) { /* (01/12/2026, reglages graphiques : sans les animations du decor, ce grand dessin plein ecran n'est refait que si quelque chose change, la taille, le lieu, les couleurs du ciel) */
    const sig = [w, h, lieu, typeof casinoDedans !== 'undefined' && casinoDedans, d.haut.join(), d.soleil, d.nuage, d.ombre, CIEL_PEINT.actif ? [CIEL_PEINT.mode, Math.round(CIEL_PEINT.nuitK() * 20), Math.round(angleCam * 40), Math.round(elevActuelle() * 40), Math.round(zoom * 40), LOIN.iles.length].join() : ''].join('|'); if (dessinerCiel.sig === sig) return; dessinerCiel.sig = sig; s = 0; }
  else dessinerCiel.sig = null;
  teindreNuagesCiel(); voirDessous(); if (LOIN.quad) LOIN.quad.visible = false; /* (les iles floutees ne se montrent que si on vient de les dessiner, flouterLoin) */
  if ((lieu === 'casino' && typeof casinoDedans !== 'undefined' && casinoDedans) || lieu === 'cabane' || lieu === 'dedans') { /* (la cabane du pecheur aussi, 11/11/2026 : « mets pas le ciel en fond, mais fond noir comme au casino », Mathieu) */ /* (08/11/2026, « l'interieur, mets pas le ciel en arriere-plan, c'est pas une piece qui vole, on est dans le batiment », Mathieu) : l'ombre chaude du palais */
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
