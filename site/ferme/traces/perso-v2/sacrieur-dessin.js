/* LE SACRIEUR JOUABLE (24/12/2026, d'apres le dessin de la copine de Mathieu, tete 1 : « ok on va partir la dessus ») : son modele joue a la place du perso de la classe
   Sacrieur (js/29zzzzi-sacrieur.js), sur le modele d'essai-enutrof.js. Charge seulement pour un Sacrieur : aucun joueur ne telecharge ce fichier ni son modele.
   - un seul fichier (blender/sacrieur-dessin/ : squelette.py, corps.py, gestes.py), quatre etapes dedans : chacune allume ses pieces (visage, criniere, mains, gants de
     sang) et choisit ses allures ; I.etape(n) ne fait que ca, rien n'est charge en plein combat ;
   - une seule matiere : une palette de couleurs franches a quatre tons, le trait d'encre est dans les memes maillages ;
   - ses cinq coups suivent l'ordre du jeu (SACRI_FX.prochainCoup) et leur impact tombe a l'instant ou le jeu compte les degats. */
window.__suivi = window.__suivi || ((G, P) => {   /* (le suivi doux du perso, comme essai-enutrof.js : pas d'a-coup quand le jeu le recale) */
  const S = window.__suiviEtat = window.__suiviEtat || { p: null, r: 0, t: performance.now() }, now = performance.now(), dt = Math.min(0.1, (now - S.t) / 1000); S.t = now;
  if (!S.p || S.p.distanceTo(P.position) > 1.5) { S.p = P.position.clone(); S.r = P.rotation.y; }
  else { S.p.lerp(P.position, 1 - Math.exp(-dt * 22)); let dr = P.rotation.y - S.r; dr = Math.atan2(Math.sin(dr), Math.cos(dr)); S.r += dr * (1 - Math.exp(-dt * 16)); }
  G.position.copy(S.p); G.rotation.y = S.r; });
(() => {
  /* les pieces de chaque etape (COMPO, blender/sacrieur-dessin/squelette.py) ; les mains a part : ouvertes, en poing, ou fermees sur une arme (la Bete a ses griffes, dans gants4) */
  const COMPO = { 1: ['corps', 'avbras', 'tatouage', 'e1'], 2: ['corps', 'avbras', 'tatouage', 'e2'], 3: ['corps', 'avbras', 'tatouage', 'gants3', 'e3', 'bouche3'], 4: ['corps', 'gants4', 'e4'] };
  /* la Bete qui prend une arme de sang : ses griffes se referment sur le manche (les griffes, dans gants4, ne tiennent rien) */
  const COMPO4P = ['corps', 'tatouage', 'gants3', 'e4', 'prise3D', 'prise3G'];
  /* les mains de chaque sort, et ses armes : [modele, point d'attache, ou est la prise sur le manche] ; f : quand l'arme fond (secondes, gestes.py) */
  const MAINS = { saignee: 'main', sacrifice: 'main', transfusion: 'main', fige: 'poing', boucherie: 'prise', maree: 'prise', couperet: 'prise' };
  const TENUES = { boucherie: { a: [['lame', 'tient_lame_D', 0], ['lame', 'tient_lame_G', 0]], f: [0.58, 0.7] }, maree: { a: [['faux', 'tient_faux', 0.552]], f: [0.8, 0.92] }, couperet: { a: [['couperet', 'tient_couperet', -0.397]], f: [0.62, 0.74] } };
  const mainDe = (sorte, e, cote) => (e === 4 ? null : sorte + (e === 3 ? '3' : '') + cote);
  /* son fichier, sa matiere et sa version : SACRI_MODELE, js/29zzzzi-sacrieur.js (partages avec l'ecran de creation et le choix des couleurs) */
  const { dos: DOS, version: VERSION, charger, matiere, rangee } = SACRI_MODELE;
  /* ses armes de sang (lot 2 de l'atelier) : un modele par nom, au meme repere que les formes simples du jeu (FORMES, 29zzzzi) */
  /* la lame de la faux et celle du couperet agrandies depuis le haut du manche (le manche, lui, garde sa taille : ses doigts en font le tour) : a la taille du jeu, il faut les voir */
  const GRAND = { faux: { c: [0, 1.9], k: 1.7, lame: (x, y) => x > 0.12 || y > 1.62 }, couperet: { c: [0, 0], k: 1.65, lame: (x, y) => y > 0.14 || Math.abs(x) > 0.13 } };
  const grandir = (n, m) => { const G_ = GRAND[n]; if (!G_ || m.geometry.userData.grand) return; m.geometry.userData.grand = true; const P = m.geometry.attributes.position, v = new T.Vector3(), inv = m.matrixWorld.clone().invert(); for (let i = 0; i < P.count; i++) { v.fromBufferAttribute(P, i).applyMatrix4(m.matrixWorld); if (!G_.lame(v.x, v.y)) continue; v.set(G_.c[0] + (v.x - G_.c[0]) * G_.k, G_.c[1] + (v.y - G_.c[1]) * G_.k, v.z * 1.25).applyMatrix4(inv); P.setXYZ(i, v.x, v.y, v.z); } P.needsUpdate = true; m.geometry.computeBoundingSphere(); m.geometry.computeBoundingBox(); };
  const armes = () => chargeur.load(DOS + 'armes-sang.glb?v=' + VERSION, (gl) => { let map = null, mat = null; const L = {}; gl.scene.updateMatrixWorld(true);
    ['lame', 'faux', 'couperet', 'lance', 'pavois'].forEach((n) => { const x = gl.scene.getObjectByName(n); if (!x) return; const g = new T.Group(); x.traverse((m) => { if (!m.isMesh) return; map = map || m.material.map; mat = mat || matiere(map, true); grandir(n, m); const y = new T.Mesh(m.geometry, mat); y.applyMatrix4(m.matrixWorld); y.castShadow = true; y.raycast = () => {}; partager(m.geometry); g.add(y); }); L[n] = g; });
    if (mat) { partager(mat); window.SACRI_ARMES = L; } }, undefined, (e) => console.warn('armes de sang', e));   /* (partagees : la fin d'un sort ne les jette pas ; pas encore la : les formes simples) */
  /* l'instant de l'impact dans chaque coup, en secondes (gestes.py) */
  const IMPACT = { direct: 0.17, crochet: 0.185, genou: 0.19, uppercut: 0.2, tournant: 0.19 };
  const VIT = { marche: 1.6, course: 3.6 };   /* (la vitesse du perso ou l'allure se joue telle quelle) */

  /* SES TENUES (25/12/2026) : un fichier par coiffe (blender/sacrieur-dessin/coiffes-jeu.py), charge quand elle est portee.
     Une coiffe cache son bandeau et range sa criniere dessous, aux quatre etapes : les meches qui passaient au-dessus du bord descendent dessous et retombent, les piques dressees de la rage disparaissent.
     tete.json dit la sorte de chaque sommet de e1 a e4 ; le tour du bord (hauteur, rayon) est ecrit dans chaque coiffe. */
  const FAITES = { coiffe: ['bouftou', 'bwork', 'chafer', 'dragoncochon', 'kanniboul', 'p12couvd', 'tortue', 'arakne', 'crachopaud', 'croquevase', 'leg-croc', 'leg-bworker', 'appcouronne', 'craqueleur', 'dragoeuf', 'wabbit', 'boufcoul', 'ecorce', 'p12mechd',
    'apphaut', 'appflammes', 'bonnetnoel', 'apppirate', 'apptofu', 'leg-chafer', 'leg-cochon', 'leg-craq', 'leg-royal', 'appaureole', 'appbob', 'apppepito', 'appsorcier', 'apptoque'],
    cape: ['bouftou', 'bwork', 'chafer', 'dragoncochon', 'kanniboul', 'p12couvD', 'tortue', 'arakne', 'crachopaud', 'croquevase', 'caperoyale', 'capenuit', 'craqueleur', 'dragoeuf', 'wabbit', 'boufcoul', 'ecorce', 'p12mechD', 'labo', 'capefeu', 'capegivre', 'capepirate', 'capeplumes'] };
  const VERSION_T = '20261225m', TENUE = {}, chargerT = (n) => TENUE[n] || (TENUE[n] = new Promise((ok, ko) => chargeur.load(DOS + n + '.glb?v=' + VERSION_T, (gl) => { gl.scene.updateMatrixWorld(true); ok(gl); }, undefined, ko)).catch((e) => { TENUE[n] = null; throw e; }));
  let TETE = null; const chargerTete = () => TETE || (TETE = fetch(DOS + 'tete.json?v=' + VERSION_T).then((r) => r.json()).then((J) => { const L = {}; Object.entries(J).forEach(([n, s]) => { const t = []; for (let i = 0; i < s.length; i += 2) for (let k = 0; k < s[i + 1]; k++) t.push(s[i]); L[n] = Uint8Array.from(t); }); return L; }).catch((e) => { TETE = null; throw e; }));
  /* les matieres des tenues : les memes que celles de l'Enutrof (enutrof-dessin.js), quatre tons a bords nets */
  const net = (t) => { if (t && t.encoding !== T.LinearEncoding) { t.encoding = T.LinearEncoding; t.needsUpdate = true; } return t; };
  const finirT = (m, sortie, cle) => { m.onBeforeCompile = (sh) => { sh.uniforms.uDirB = RENDU_B.dir; sh.fragmentShader = 'uniform vec3 uDirB;\n' + sh.fragmentShader.replace('gl_FragColor = vec4( outgoingLight, diffuseColor.a );', 'float kE = dot(normal, uDirB) * 0.5 + 0.5;\n' + sortie); }; m.customProgramCacheKey = () => cle; return m; };
  const ENCRE = {}; function matiereT(nom, map, peau) { if (nom === 'encre') return ENCRE[+!!peau] || (ENCRE[+!!peau] = new T.MeshBasicMaterial({ color: '#1c1310', skinning: !!peau, side: T.FrontSide })); net(map);
    if (!/^image/.test(nom) && map && map.generateMipmaps) { map.generateMipmaps = false; map.minFilter = map.magFilter = T.NearestFilter; map.needsUpdate = true; } const m = new T.MeshToonMaterial({ color: '#ffffff', map, gradientMap: grad, skinning: !!peau, side: T.DoubleSide });
    return /^image/.test(nom) ? finirT(m, 'vec3 oE = kE < 0.25 ? vec3( 0.63, 0.58, 0.58 ) : kE < 0.55 ? vec3( 0.805, 0.77, 0.775 ) : vec3( 1.0 );\ngl_FragColor = vec4( diffuseColor.rgb * oE + totalEmissiveRadiance, diffuseColor.a );', 'enu-dessin-image')
      : finirT(m, 'float rE = kE < 0.25 ? 0.0 : kE < 0.55 ? 1.0 : kE < 0.94 ? 2.0 : 3.0;\ngl_FragColor = vec4( texture2D( map, vec2( vUv.x, ( rE + 0.5 ) * 0.25 ) ).rgb + totalEmissiveRadiance, diffuseColor.a );', 'enu-dessin-palette'); }
  const habillerT = (x, nom, map) => { x.material = matiereT(nom, map, x.isSkinnedMesh); x.castShadow = nom !== 'encre'; x.receiveShadow = false; x.raycast = () => {}; if (x.isSkinnedMesh) x.frustumCulled = false; };
  /* sa criniere sous le bord d'une coiffe : au-dessus du bord, tout se tasse dessous ; plus loin de la tete, elle descend en pente */
  const AXE = 0.072, HAUT = 1.82, CHEVEU = 42358 / 65535; function rentrer(geo, sortes, B) { const g = new T.BufferGeometry(); Object.entries(geo.attributes).forEach(([n, a]) => g.setAttribute(n, a)); g.setIndex(geo.index); const P0 = geo.attributes.position, P = new Float32Array(P0.count * 3), N = B.Y.length;
    for (let i = 0; i < P0.count; i++) { let x = P0.getX(i), y = P0.getY(i), z = P0.getZ(i); const s = sortes[i];
      if (s === 3 || s === 1) { x = 0; y = 1.5; z = AXE; }   /* (les piques et le bandeau : ranges au milieu du crane) */
      else if (s > 1) { const r = Math.hypot(x, z - AXE), t = ((Math.atan2(x, z - AXE) / (2 * Math.PI)) % 1 + 1) % 1 * N - 0.5, a = (Math.floor(t) + N) % N, b = (a + 1) % N, f = t - Math.floor(t), Y = B.Y[a] + (B.Y[b] - B.Y[a]) * f, R = B.R[a] + (B.R[b] - B.R[a]) * f;
        if (s === 6) { if ((Y < 1.49 || B.oreilles) && r > R - 0.05) { const f_ = (R - 0.05) / r; x *= f_; z = AXE + (z - AXE) * f_; } }   /* (l'oreille, sous une capuche qui descend plus bas qu'elle) */
        else if (s === 4) { const c = x < 0 ? -1 : 1, u = x * c - 0.15, v = y - 1.52; x = c * (0.15 + u * 0.74 + v * 0.67); y = 1.5 - u * 0.67 + v * 0.74; }   /* (les ailes de sang de la Bete : couchees d'un bloc sous le bord) */
        else { const d = r - R, haut = Y + (d < 0 ? Math.min(0.07, -d * 0.9) : -d * 0.38) - 0.012, bas = haut - 0.13, loin = Math.max(0, Math.min(1, (d - 0.04) / 0.08)), w = loin * loin * (3 - 2 * loin);   /* (contre la tete, elle monte un peu dans la coiffe : pas de nuque nue) */
          const yL = y > bas ? bas + (y - bas) * 0.13 / Math.max(HAUT - bas, y - bas) : y, yP = Math.min(y, Y + 0.1), k = Math.max(0, Math.min(1, (y - Y + 0.05) / 0.05)), rP = r + (Math.min(r, R - 0.045) - r) * k, f = (rP + (r - rP) * w) / Math.max(1e-6, r);
          let d2 = r * f - R, y1 = Math.min(yP + (yL - yP) * w, Y - 0.012 - Math.max(-0.2, d2) * 0.38), g_ = s === 5 ? Math.min(1, (Math.abs(y1 - y) + r * Math.abs(1 - f)) / 0.05) : 0, f1 = f - g_ * 0.014 / Math.max(0.05, r); y = y1 - g_ * 0.018; if (s === 5 && y > Y - 0.12 && r * f1 < R + 0.12) f1 *= r * f1 < R + 0.03 ? 0.8 : 0.86; x *= f1; z = AXE + (z - AXE) * f1; } }   /* (les meches des tempes : elles gardent leur longueur, leur racine rentre sous le bord) */
      P[i * 3] = x; P[i * 3 + 1] = y; P[i * 3 + 2] = z; }
    /* (25/12/2026 : le trait d'une meche tres deplacee se retournait, des taches noires dans la mort et le couperet ; ses faces sont retirees, l'ordre des sommets ne change pas) */
    const X_ = geo.index, nX = X_ ? X_.count : P0.count, J_ = [], loin_ = (i) => sortes[i] === 5 && Math.hypot(P[i * 3] - P0.getX(i), P[i * 3 + 1] - P0.getY(i), P[i * 3 + 2] - P0.getZ(i)) > 0.015; for (let i = 0; i < nX; i += 3) { const q = X_ ? X_.getX(i) : i, r = X_ ? X_.getX(i + 1) : i + 1, s = X_ ? X_.getX(i + 2) : i + 2; if (!loin_(q) && !loin_(r) && !loin_(s)) J_.push(q, r, s); } g.setIndex(J_); g.userData.indice = true;
    g.setAttribute('position', new T.BufferAttribute(P, 3)); const i0 = sortes.indexOf(1); if (i0 >= 0) calotte(g, i0, B); g.boundingSphere = geo.boundingSphere; return g; }
  /* ses cheveux sous la coiffe : un fond de meches de l'arriere d'une oreille a l'autre (plus de trou noir entre deux meches) et, sous une couronne ouverte, tout le dessus de la tete.
     Les sommets s'ajoutent a la tete avec les os d'un sommet du bandeau, donc avec sa couleur de cheveux. */
  function calotte(g, i0, B) { const V = [], N = B.Y.length, ouvre = B.h > 0.2, M_ = 26, bord = (t) => { const u = ((t / (2 * Math.PI)) % 1 + 1) % 1 * N - 0.5, a = (Math.floor(u) + N) % N, b = (a + 1) % N, f = u - Math.floor(u); return [B.Y[a] + (B.Y[b] - B.Y[a]) * f, B.R[a] + (B.R[b] - B.R[a]) * f]; };
    const pt = (t, r, y) => [Math.sin(t) * r, y, AXE + Math.cos(t) * r], face = (a, b, c) => V.push(a, b, c);
    for (let k = 0; k < M_; k++) { const t0 = k / M_ * 2 * Math.PI, t1 = (k + 1) / M_ * 2 * Math.PI, m = Math.min(Math.abs(t0 - Math.PI), Math.abs(t1 - Math.PI)), L = [t0, t1].map((t, j) => { const [Y, R] = bord(t), c = (k + j) % 2 ? 0 : 0.03; return { t, Y, r: Math.min(R - 0.02, 0.205) - c }; }), [a, b] = L;
      if (m < 1.25) { const A0 = pt(a.t, a.r, a.Y + 0.03), B0 = pt(b.t, b.r, b.Y + 0.03), A1 = pt(a.t, a.r * 0.8, 1.41), B1 = pt(b.t, b.r * 0.8, 1.41); face(A0, A1, B0); face(B0, A1, B1); }
      if (ouvre) { const Q = [0, 0.4, 0.75, 1].map((q) => [a, b].map((o) => pt(o.t, o.r * Math.cos(q * Math.PI / 2), o.Y + (1.775 - (0.205 - o.r) * (q < 1 ? 0.8 : 0) - (q < 1 ? 0 : 0.012) - o.Y) * Math.sin(q * Math.PI / 2)))); for (let j = 0; j < 3; j++) { face(Q[j][0], Q[j + 1][0], Q[j][1]); if (j < 2) face(Q[j][1], Q[j + 1][0], Q[j + 1][1]); } } }
    const n0 = g.attributes.position.count, nV = V.length; if (!nV) return; const v = [new T.Vector3(), new T.Vector3(), new T.Vector3()], e = new T.Vector3(), NR = [];
    for (let i = 0; i < nV; i += 3) { [0, 1, 2].forEach((j) => v[j].fromArray(V[i + j])); e.copy(v[1]).sub(v[0]).cross(v[2].clone().sub(v[0])).normalize(); const mx = (v[0].x + v[1].x + v[2].x) / 3, mz = (v[0].z + v[1].z + v[2].z) / 3 - AXE, my = (v[0].y + v[1].y + v[2].y) / 3 - 1.5; if (e.x * mx + e.z * mz + e.y * my < 0) { e.negate(); const q = V[i + 1]; V[i + 1] = V[i + 2]; V[i + 2] = q; } NR.push(e.toArray(), e.toArray(), e.toArray()); }
    Object.entries(g.attributes).forEach(([n, a]) => { const K = a.itemSize, src = a.isInterleavedBufferAttribute ? a.data.array : a.array, D = new src.constructor((n0 + nV) * K), G4 = ['getX', 'getY', 'getZ', 'getW'], S4 = ['setX', 'setY', 'setZ', 'setW'], o = new T.BufferAttribute(D, K, a.normalized), ech = !a.normalized ? 1 : D instanceof Int8Array ? 127 : D instanceof Int16Array ? 32767 : D instanceof Uint8Array ? 255 : D instanceof Uint16Array ? 65535 : 1;
      for (let c = 0; c < K; c++) { for (let i = 0; i < n0; i++) o[S4[c]](i, a[G4[c]](i)); for (let i = 0; i < nV; i++) o[S4[c]](n0 + i, n === 'position' ? V[i][c] : n === 'normal' ? NR[i][c] * ech : n === 'uv' && !c ? CHEVEU * ech : a[G4[c]](i0)); } g.setAttribute(n, o); });
    const I0 = g.index, I1 = new Uint32Array((I0 ? I0.count : n0) + nV), c0 = I0 ? I0.count : n0; for (let i = 0; i < c0; i++) I1[i] = I0 ? I0.getX(i) : i; for (let i = 0; i < nV; i++) I1[c0 + i] = n0 + i; g.setIndex(new T.BufferAttribute(I1, 1)); g.userData.propre = true; }
  const COURT = { coiffe: { couverclard: 'p12couvd', mechecourte: 'p12mechd' }, cape: { couverclard: 'p12couvD', mechecourte: 'p12mechD' } };
  /* un habit d'apparat pas encore fait pour lui laisse voir la coiffe ou la cape vraiment portee, plutot que rien */
  const choisir = (quoi, L) => { L = L.filter(Boolean).map((c) => COURT[quoi][c] || c); return L.find((c) => FAITES[quoi].includes(c)) || L[0] || ''; };

  /* o : { local, cible() le perso suivi, etat() sa partie, sacri() la classe Sacrieur, enCombat(), aTerre(), etape() pour un coequipier } */
  async function creerSacri(o) {
    const I = { local: !!o.local, G: null, e: 1, P_: {} }; let G = null, an = null, mainSort = null, etat = null, p0 = null, vit = 0, tAvant = performance.now(), attaqueVue = null, occupe = 0, sorte = 'main', dp = 0, fini = false, dernier = -9e9;
    const M = {};
    const gl = await charger(); if (fini) return I; G = new T.Group(); const corps = T.SkeletonUtils.clone(gl.scene); G.add(corps); let map = null, sk = null;
    corps.traverse((x) => { x.raycast = () => {}; if (!x.isSkinnedMesh) return; M[x.name] = x; map = map || x.material.map; });
    const mat = matiere(map); Object.values(M).forEach((x) => { if (sk) x.bind(sk, x.bindMatrix); else sk = x.skeleton; x.material = mat; x.castShadow = true; x.receiveShadow = false; x.frustumCulled = false; x.visible = false; });   /* (un seul squelette pour toutes les pieces) */
    /* ses meches devant sa cape (25/12/2026) : vu de dos, tout ce qui pend sous la nuque se dessine 14 cm plus pres de la camera, un col de laine ou d'ailes ne le traverse plus.
       Seule la profondeur change, jamais la forme ; de face le decalage est nul. */
    const matT = matiere(map), uDos = { value: 0 }, compT = matT.onBeforeCompile, cleT = matT.customProgramCacheKey() + '-meches', vAv = new T.Vector3(), vCam = new T.Vector3();
    matT.onBeforeCompile = (sh, r) => { compT(sh, r); sh.uniforms.uDos = uDos; sh.vertexShader = 'uniform float uDos;\n' + sh.vertexShader.replace('#include <project_vertex>', '#include <project_vertex>\nvec4 pDos = projectionMatrix * vec4( mvPosition.xy, mvPosition.z + uDos * ( 1.0 - smoothstep( 1.27, 1.4, position.y ) ), 1.0 );\ngl_Position.z = pDos.z / pDos.w * gl_Position.w;'); };
    matT.customProgramCacheKey = () => cleT; matT.name = 'meches';
    const deDos = (r, sc, cam) => { const d = G.userData.capeSq; if (!d || !d.objets.length || window.SACRI_MECHES_NON) { uDos.value = 0; return; } const e = G.matrixWorld.elements, c = cam.matrixWorld.elements; vAv.set(e[8], 0, e[10]).normalize(); vCam.set(c[12] - e[12], 0, c[14] - e[14]); const L = vCam.length(); const k = L > 0.01 ? Math.max(0, Math.min(1, (0.05 - vAv.dot(vCam) / L) / 0.4)) : 0; uDos.value = 0.14 * k * k * (3 - 2 * k); };
    ['e1', 'e2', 'e3', 'e4'].forEach((n) => { if (M[n]) { M[n].material = matT; M[n].onBeforeRender = deDos; } });
    const mixer = new T.AnimationMixer(G), A = {}; gl.animations.forEach((c) => { A[c.name] = mixer.clipAction(c); });
    an = { mixer, A, F: {}, cour: null, fam: null, dernier: {}, peau: [mat, matT], eclat: 0 }; G.userData = { anim: an, nomSq: 'sacriD', raton: I, coiffeInfo: { absente: true }, capeSq: { pano: '', absente: true, objets: [] } }; I.G = G; I.mat = mat; I.mailles = M;
    const composer = () => { const bete = I.e === 4 && sorte === 'prise', L = new Set(bete ? COMPO4P : COMPO[I.e]); if (!bete) ['D', 'G'].forEach((c) => { const n = mainDe(sorte, I.e, c); if (n) L.add(M[n] ? n : mainDe('poing', I.e, c)); }); Object.entries(M).forEach(([n, x]) => { x.visible = L.has(n); }); };
    /* ses armes de sang en main : elles poussent de sa main, tiennent le temps du sort, puis fondent */
    const enMain = {}; let tenu = null;
    const armer = (nom) => { const W = TENUES[nom], B = window.SACRI_ARMES; if (!W || !B) return null; if (!enMain[nom]) { const L = W.a.map(([n, pt, y0]) => { const os = corps.getObjectByName(pt); if (!os || !B[n]) return null; const g = B[n].clone(true); g.traverse((x) => { x.raycast = () => {}; x.frustumCulled = false; }); g.visible = false; os.add(g); return [g, y0]; }); if (L.includes(null)) return null; enMain[nom] = { L, W }; } return enMain[nom]; };
    const ranger = () => { if (!tenu) return; tenu.E.L.forEach(([g]) => { g.visible = false; }); tenu = null; };
    const majArmes = (now) => { if (!tenu) return; const t = (now - tenu.t0) / 1000 * tenu.v, [f0, f1] = tenu.E.W.f, k = t < 0.06 ? t / 0.06 : t > f0 ? 1 - (t - f0) / (f1 - f0) : 1; if (k <= 0 && t > f0) { ranger(); return; } const s = Math.max(0.01, k); tenu.E.L.forEach(([g, y0]) => { g.visible = true; g.scale.setScalar(s); g.position.y = y0 * (1 - s); }); };
    /* ses tenues : une coiffe et une cape a la fois */
    const D = G.userData, TOUR = { coiffe: 0, cape: 0 }, GEO = {}, TETES = ['corps', 'e1', 'e2', 'e3', 'e4']; TETES.forEach((n) => { GEO[n] = M[n].geometry; }); D.coiffeSq = null;
    const cheveux = (B, S) => TETES.forEach((n) => { if (M[n].geometry !== GEO[n]) { if (!M[n].geometry.userData.propre) { if (!M[n].geometry.userData.indice) M[n].geometry.setIndex(null); Object.keys(M[n].geometry.attributes).forEach((k) => { if (k !== 'position') M[n].geometry.deleteAttribute(k); }); } M[n].geometry.dispose(); }   /* (« propre » : tout est a elle, rien de partage avec le modele) */ M[n].geometry = B && !B.ouverte ? rentrer(GEO[n], S[n], B) : GEO[n]; });
    const retirer = (quoi) => { const s = D[quoi + 'Sq']; if (s) (s.objets || []).forEach((r) => { if (r.parent) r.parent.remove(r); r.traverse((x) => { if (x.isMesh) an.peau = an.peau.filter((m) => m !== x.material); }); }); D[quoi + 'Sq'] = null; if (quoi === 'coiffe') cheveux(null); };
    const hausser = () => { const s = D.coiffeSq; if (s && s.cle === 'appaureole') s.objet.position.copy(s.haut0).addScaledVector(s.monte, I.e === 4 ? 0.2 : I.e === 3 ? 0.08 : 0); };   /* (l'aureole reste au-dessus de ses piques) */
    async function porter(quoi, cle) { const mien = ++TOUR[quoi]; if (!cle || !FAITES[quoi].includes(cle)) { retirer(quoi); D[quoi + 'Info'] = { absente: !!cle, cle: cle || '' }; if (cle && quoi === 'cape') D.capeSq = { pano: cle, absente: true, objets: [] }; return; }
      let gl, S; try { [gl, S] = await Promise.all([chargerT('sacri-' + quoi + '-' + cle), chargerTete()]); } catch (e) { console.warn('sacrieur du dessin : tenue', cle, e); D[quoi + 'Info'] = { absente: true, cle }; return; }
      if (fini || TOUR[quoi] !== mien) return; retirer(quoi); const objets = [];
      if (quoi === 'coiffe') { const src = gl.scene.getObjectByName('coiffe'), i = sk.bones.findIndex((b) => b.name === 'mixamorigHead'), r = src.clone(true); r.traverse((x) => { if (x.isMesh) habillerT(x, String(x.material.name), x.material.map); });
        new T.Matrix4().copy(sk.boneInverses[i]).multiply(src.matrixWorld).decompose(r.position, r.quaternion, r.scale); r.name = 'sacri-coiffe'; sk.bones[i].add(r); objets.push(r); cheveux(src.userData, S); D.coiffeSq = { cle, objet: r, objets, haut0: r.position.clone(), monte: new T.Vector3(0, 1, 0).transformDirection(sk.boneInverses[i]) }; hausser(); }
      else { const parNom = {}; sk.bones.forEach((b) => { parNom[b.name] = b; });   /* (la cape suit ses os a elle, animes dans chaque geste du corps : aucun calcul de tissu) */
        gl.scene.traverse((x) => { if (!x.isSkinnedMesh) return; const os = x.skeleton.bones.map((b) => parNom[b.name] || parNom['mixamorig' + b.name]); if (os.some((b) => !b)) { console.warn('sacrieur du dessin : os de cape manquant', cle); return; }
          const r = new T.SkinnedMesh(x.geometry, x.material); r.name = 'sacri-cape'; habillerT(r, String(x.material.name), x.material.map); r.bind(new T.Skeleton(os, x.skeleton.boneInverses), x.bindMatrix); M.corps.parent.add(r); objets.push(r); }); D.capeSq = { pano: cle, objets }; }
      objets.forEach((r) => r.traverse((x) => { if (x.isMesh && x.material.emissive) an.peau.push(x.material); })); D[quoi + 'Info'] = { cle }; }
    let vC = null, vK = null; const tenues = () => { const e = o.etat(); if (!e) return; const eq = e.equip || {}, ap = e.apparat || {}, cl = (n) => (window.coiffesSquelette ? coiffesSquelette.cleEquip(n) : '');
      const c = choisir('coiffe', [o.local ? typeof window.apparatCoiffe === 'function' && window.apparatCoiffe() : ap.coiffe, cl(eq.coiffe)]); if (c !== vC) { vC = c; porter('coiffe', c); }
      const p0 = eq.cape ? String(eq.cape).replace(/-cape.*$/, '') : '', k = choisir('cape', [o.local ? typeof window.apparatCape === 'function' && window.apparatCape() : ap.cape, p0 && typeof window.lookP12 === 'function' && window.lookP12(p0, 'cape'), p0]); if (k !== vK) { vK = k; porter('cape', k); } };
    I.tient = (nom) => !!(tenu && tenu.nom === nom);
    I.mains = (s) => { if (s !== sorte) { sorte = s; composer(); } };
    /* un geste a sa version enragee (R3) ou de Bete (R4) quand elle existe */
    const nomE = (n) => { for (const s of I.e === 4 ? ['R4', 'R3', ''] : I.e === 3 ? ['R3', ''] : ['']) if (A[n + s]) return n + s; return null; };
    function jouer(n0, fondu, vitesse, boucle) { const n = nomE(n0); if (!n) return null; if (boucle && etat === n) { A[n].timeScale = vitesse; return A[n]; }
      const a = A[n], avant = etat && A[etat]; etat = an.cour = n; if (boucle) { a.setLoop(T.LoopRepeat, Infinity); a.clampWhenFinished = false; } else { a.setLoop(T.LoopOnce, 1); a.clampWhenFinished = true; }
      a.reset(); a.setEffectiveWeight(1); a.timeScale = vitesse || 1; a.play(); if (avant && avant !== a) { if (fondu > 0) avant.crossFadeTo(a, fondu, false); else avant.stop(); } return a; }
    const duree = (n0) => { const n = nomE(n0); return n ? A[n].getClip().duration : 0; };
    /* un geste d'un coup, joue par son nom dans la duree demandee (js/29zzzzi-sacrieur.js, gesteS) */
    I.jouerGeste = (nom, d) => { const D = duree(nom); if (!D) return false; const t = d || D; ranger(); const E = armer(nom); if (E) tenu = { nom, E, t0: performance.now(), v: D / t }; mainSort = MAINS[nom] ? (MAINS[nom] === 'prise' && !E ? 'poing' : MAINS[nom]) : null; jouer(nom, 0.05, D / t, false); occupe = dernier = performance.now(); occupe += t * 920; if (mainSort) I.mains(mainSort); majArmes(performance.now()); return true; };
    /* l'attaque : le coup du moment, cale pour que son impact tombe dans « dans » secondes */
    I.coup = (nom, dans) => { const D = duree(nom); if (!D) return false; ranger(); mainSort = null; const v = Math.max(0.85, IMPACT[nom] / Math.max(0.05, dans)); jouer(nom, 0.045, v, false); occupe = dernier = performance.now(); occupe += D / v * 940; return true; };
    /* touche : le haut du corps recule, par-dessus l'allure ou le geste en cours (jamais arrete par un coup recu) */
    const TOUCHE = {}; ['', 'R3', 'R4'].forEach((s) => { const c0 = A['touche' + s] && A['touche' + s].getClip(); if (!c0) return; const c = c0.clone(); c.tracks = c.tracks.filter((t) => !/Hips|UpLeg|Leg|Foot|Toe/.test(t.name)); T.AnimationUtils.makeClipAdditive(c); const a = mixer.clipAction(c); a.setLoop(T.LoopOnce, 1); a.clampWhenFinished = false; TOUCHE[s] = a; }); let tT = -9e9;
    I.toucher = () => { const now = performance.now(), a = TOUCHE[I.e === 4 ? 'R4' : I.e === 3 ? 'R3' : ''] || TOUCHE['']; if (!a || now - tT < 320) return false; tT = now; Object.values(TOUCHE).forEach((x) => x.stop()); a.reset(); a.setEffectiveWeight(1); a.play(); return true; };
    I.etape = (e) => { e = Math.max(1, Math.min(4, e | 0)); if (e === I.e) return; I.e = e; composer(); hausser(); if (performance.now() >= occupe) etat && (etat = etat.replace(/R\d$/, '') + '?'); };   /* (l'allure de la nouvelle etape prend la suite a l'image suivante) */
    I.pose = (n, f, e) => { if (e) { I.e = e; composer(); hausser(); } const a = A[n]; if (!a) return 'absent ' + n; mixer.stopAllAction(); a.reset(); a.play(); a.time = a.getClip().duration * f; mixer.update(0); G.updateMatrixWorld(true); etat = null; return n; };
    I.vit = () => vit;
    I.clips = () => Object.keys(A).map((k) => k + ':' + A[k].getClip().duration.toFixed(2));
    const boucler = (n, fondu, v) => { const avant = etat; if (etat && etat.endsWith('?')) { const n0 = etat.slice(0, -1), x = [n0 + 'R4', n0 + 'R3', n0].find((k) => A[k] && A[k].isRunning()); etat = x || null; } jouer(n, avant === etat ? fondu : 0.12, v, true); };
    function image() { if (fini) return; requestAnimationFrame(image); const now = performance.now(); if (persoAttend(tAvant)) return; const dt = Math.min(0.1, (now - tAvant) / 1000); tAvant = now;
      const P = o.cible(); if (!P) return; if (P.userData.raton !== I) P.userData.raton = I;   /* (meme champ que les autres persos refaits : 29zzw ne le cache pas) */
      if (!o.sacri()) { if (G.visible) { G.visible = false; if (P.userData.raton === I) P.userData.raton = null; P.visible = true; } return; }
      const sous = !!P.userData.sousTerre; if (G.visible === sous) G.visible = !sous; if (P.visible) P.visible = false; if (G.parent !== scene) scene.add(G);
      if (mat.userData.uQ.value !== rangee()) mat.userData.uQ.value = matT.userData.uQ.value = rangee();
      const p = P.position; if (!p0) p0 = p.clone(); const d = Math.hypot(p.x - p0.x, p.z - p0.z); p0.copy(p);
      if (d > 1e-4) dp = now; const arret = now - dp > 130, but = arret ? 0 : dt > 0 ? d / dt : 0; vit += (but - vit) * Math.min(1, dt * (but < vit ? 16 : 6)); if (arret) vit = 0;
      tenues(); if (o.local && window.SACRI_FIGE) return;
      if (o.local) window.__suivi(G, P); else { G.position.copy(p); G.rotation.y = P.rotation.y; if (o.etape) I.etape(o.etape()); }
      const u = P.userData, a = u.attaque || null, combatif = o.enCombat() || now - dernier < 4000;
      if (o.aTerre()) { ranger(); I.mains('main'); if (A.mort) { if (!/^mort/.test(etat || '')) { etat = null; mixer.stopAllAction(); jouer('mort', 0, 1, false); } } else G.rotation.x = -1.4; mixer.update(dt); return; } else if (G.rotation.x) G.rotation.x = 0;
      majArmes(now); if (a && a !== attaqueVue && a.classe !== 'sortbase' && mainSort && now < occupe - 60) attaqueVue = a; /* (un coup automatique ne coupe jamais un sort) */
      if (a && a !== attaqueVue && a.classe !== 'sortbase') { attaqueVue = a; const n = window.SACRI_FX && SACRI_FX.prochainCoup ? SACRI_FX.prochainCoup() : 'direct'; I.mains('poing'); I.coup(n, 0.36 * (a.d || 0.5) - a.t); }
      if (now >= occupe) mainSort = null; I.mains(mainSort || (combatif || vit > 3 ? 'poing' : 'main'));
      if (now < occupe) { mixer.update(dt); return; }
      const nom = (etat || '').replace(/R\d\??$|\?$/, '');
      if (nom === 'marche' || nom === 'course' ? vit > 0.25 : vit > 0.5) { const court = nom === 'course' ? vit > 2.6 : vit > 3.1; boucler(court ? 'course' : 'marche', 0.14, court ? Math.max(0.8, Math.min(1.6, vit / VIT.course)) : Math.max(0.7, Math.min(1.7, vit / VIT.marche))); }
      else boucler('repos', 0.16, 1);
      mixer.update(dt); }
    I.fin = () => { fini = true; const P = o.cible(); if (P && P.userData.raton === I) P.userData.raton = null; if (G.parent) G.parent.remove(G); mat.dispose(); };
    I.couleurs = () => { const e = o.etat(), C = e && e.perso && e.perso.couleurs; return window.couleursPerso ? couleursPerso.habiller(G, 'sacriD', C || {}) : null; }; I.couleurs();   /* (ses couleurs a lui, js/29zzx-couleurs-perso.js) */
    composer(); jouer('repos', 0, 1, true); mixer.update(0); requestAnimationFrame(image); return I;
  }
  window.creerSacri = creerSacri;

  /* le Sacrieur du joueur */
  if (window.__sacriLocalLance) return; window.__sacriLocalLance = true;
  (async () => { const la = () => typeof classeDe === 'function' && classeDe() === 'sacri', c = () => (typeof combat !== 'undefined' ? combat : null);
    const I = await creerSacri({ local: true, cible: () => (typeof paysanMesh !== 'undefined' ? paysanMesh : null), etat: () => (typeof S_ !== 'undefined' ? S_ : null), sacri: la, enCombat: () => !!(c() && !c().fin),
      aTerre: () => !!(window.persoAuSol && typeof paysanMesh !== 'undefined' && persoAuSol(paysanMesh)) });
    armes(); window.SACRI_I = I; window.SACRI2 = I.G; const e = c() && !c().fin && c().sacriE; if (e) I.etape(e);
  })().catch((e) => { window.__sacriLocalLance = false; console.error('sacrieur du dessin', e); });
})();
