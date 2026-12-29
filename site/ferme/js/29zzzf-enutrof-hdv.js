/* L'ENUTROF FEMME A L'ETAL DE L'HDV (17/12/2026, « oui, mets-la a l'HDV », Mathieu) : la marchande de l'HDV refaite, une vieille Enutrof (dessins dans
   maquettes/persos-style/marchand/, 3D Tripo, squelette enuF de blender/monstre-anime.py). Sur le compte de Mathieu seulement (AP_ICI) : les joueurs gardent
   l'ancien marchand. L'ancien marchand reste a sa place (sa position, son regard qui tourne, 30-boucle.js ; cache quand l'HDV est en ruine, 13-batiments-pv.js)
   mais invisible : l'Enutrof se cale sur lui a chaque image et joue son attente.
   Ses pieces a part (blender/enutrof-pieces.py, assets/modeles/jeu/enutrof-pieces.glb) sont dans le repere du modele en pose de repos : chacune est accrochee
   a son os par l'inverse de liaison de cet os (coffre et pelle rangee au haut du dos, chignon et lunettes a la tete). La pelle en main ne sert qu'aux coups. */
(() => {
  if (typeof AP_ICI === 'undefined' || !AP_ICI) return;
  const NOM = 'enuF', URL_GLB = 'assets/modeles/jeu/enutrof-femme.glb', URL_P = 'assets/modeles/jeu/enutrof-pieces.glb', HAUT = 1.3;
  const R = { ombre: { value: new T.Vector3(0.8, 0.79, 0.82) }, dir: RENDU_B.dir, cle: 'enutrof', lisse: [-0.12, 0.32], contour: '#3b2a1c', ep: 0.0045 };
  const OS_PIECES = { coffre: 'Spine2', pelledos: 'Spine2', chignon: 'Head', lunettes: 'Head', bonnet: 'Head' };
  /* LA TENUE DE NOEL (17/12/2026, « fait lui une tenue de noel », Mathieu) : en decembre, la tunique rouge (assets/modeles/jeu/enutrof-femme-noel.jpg,
     blender/enutrof-noel-texture.py) et le bonnet a revers de fourrure ; le chignon se range dessous. ?noel=0 ou ?noel=1 pour forcer en local. */
  const COUL_PIECES = { rouge_noel: '#bc2133', rouge_noel_ombre: '#93182a', fourrure: '#f6f1e9' };   /* (17/12, « pas le meme rouge entre la tenue et le bonnet », Mathieu : le rouge et le blanc de la tunique, tels quels ; le glb les donne en lineaire, plus sombres) */
  const NOEL = (() => { const f = /[?&]noel=([01])/.exec(location.search); return f ? f[1] === '1' : new Date().getMonth() === 11; })();
  const E = window.ENUTROF_HDV = { G: null, an: null, suivi: null, echelle: 1.1, decal: 0.8, place: [-0.25, 0.8] };   /* (17/12, « elle est tournee du mauvais cote », Mathieu : decal, un quart de tour de plus que l'ancien marchand, elle fait face aux visiteurs ; place : un pas de cote dans le repere de l'etal, hors des bras de la charrette des HDV 4 et 5 ; echelle : « qu'elle fasse 80 % ou 85 % d'un perso normal », Mathieu, 1,30 x 1,1 = 1,43, 85 % du Cra de 1,68) */
  const att = (ms) => new Promise((r) => setTimeout(r, ms));
  const os_ = (G, n) => G.getObjectByName('mixamorig' + n) || G.getObjectByName('mixamorig:' + n);
  const toon = (couleur, map, skin) => matiereB(new T.MeshToonMaterial({ color: couleur, map: map || null, gradientMap: grad, skinning: !!skin, side: T.DoubleSide }), R);
  /* LA NOUVELLE (29/12/2026, « faudra modifier la enu qui gere le stand de l'hdv aussi », Mathieu) : l'Enutrof du dessin, celle de la classe (traces/perso-v2/enutrof-dessin.js), le coffre au dos, les deux
     mains sur sa pioche posee au sol. Sur son compte seulement (CLASSES_DESSIN_ICI) ; ?etalenu=0 : l'ancienne. Jusqu'au 31 decembre : son bonnet et sa tunique rouges. */
  const NEUVE = typeof CLASSES_DESSIN_ICI !== 'undefined' && CLASSES_DESSIN_ICI && !/[?&]etalenu=0/.test(location.search), DOS_N = 'assets/modeles/jeu/';   /* (enutrof-etal*.glb : la meme, un seul geste et moins de triangles, outils/enutrof-etal.py) */
  /* sa tenue de Noel : les colonnes de sa palette (leur nom, ou leur ton clair) et leur nouvelle couleur ; les quatre tons gardent leur ecart */
  const NOEL_CORPS = { '#584a3b': '#b3202f', pantalon: '#b3202f', '#c4522b': '#f3ece0', '#8a230d': '#d9cdbd', epauliere: '#f3ece0', ceinture: '#5a3a24' }, NOEL_CHEVEUX = { '#c4522b': '#b3202f', '#8a230d': '#8a1822' };
  function repeindre(o, C) { const vues = new Map(); o.traverse((x) => { const m = x.isMesh && x.material && x.material.map; if (!m || !m.image || m.image.width > 128) return; let t = vues.get(m);
    if (!t) { const P = cpLire(m), D = new ImageData(new Uint8ClampedArray(P.src), P.W, P.H), c = document.createElement('canvas'); c.width = P.W; c.height = P.H;
      for (let k = 0; k < P.W; k++) { const but = C[(m.colonnes || P.hexs)[k]]; if (!but) continue; const b = new T.Color(but), v = [b.r, b.g, b.b], base = P.px(k, P.clair); for (let y = 0; y < P.H; y++) { const q = P.px(k, y), i = (y * P.W + k) * 4, r = Math.min(1.12, (q[0] + q[1] + q[2]) / Math.max(0.01, base[0] + base[1] + base[2])); for (let j = 0; j < 3; j++) D.data[i + j] = Math.min(255, v[j] * r * 255); } }
      c.getContext('2d').putImageData(D, 0, 0); t = new T.CanvasTexture(c); t.flipY = false; t.generateMipmaps = false; t.minFilter = t.magFilter = T.NearestFilter; t.encoding = T.LinearEncoding; vues.set(m, t); }
    x.material.map = t; }); }
  const script = (f) => new Promise((ok) => { const s = document.createElement('script'); s.src = 'traces/perso-v2/' + f + '?v=' + VERSION_MODELES; s.onload = s.onerror = ok; document.head.appendChild(s); });
  async function neuve() {
    if (NOEL) { for (let k = 0; k < 40 && !window.coiffesSquelette; k++) await att(200); if (!window.coiffesSquelette) await script('coiffes-squelette.js'); }   /* (le perso le charge souvent lui-meme : on l'attend, pour ne pas l'executer deux fois) */ if (!window.enuDessin) await script('enutrof-dessin.js'); if (!window.enuDessin) return null;
    await chargerSquelette('enuDFetal', DOS_N + 'enutrof-etal.glb', 1.35); if (!MODELES.enuDFetal) return null;
    const G = clonerSquelette('enuDFetal'), an = G.userData.anim, P = {}, peau = enuDessin.corps(G); G.traverse((x) => { x.raycast = () => {}; }); G.updateMatrixWorld(true);
    const gl = await new Promise((ok, ko) => chargeur.load(DOS_N + 'enutrof-etal-pieces.glb?v=' + VERSION_MODELES, (g) => { sansTrait(g).scene.updateMatrixWorld(true); ok(g); }, undefined, ko));
    enuDessin.pieces(G, peau, gl, 0.0454, P);
    if (NOEL) { await enuDessin.porter(G, peau, 'enuDF', 'coiffe', 'bonnetnoel'); enuDessin.ranger(G, peau, 'enuDF', P); repeindre(peau, NOEL_CORPS); if (P.cheveux) repeindre(P.cheveux, NOEL_CHEVEUX); }
    E.echelle = 1; E.place = [-0.8, 1.05]; E.photo = { y: 1.14, z: 4.1, vers: 0.98 };   /* (sa taille de la classe ; un pas plus loin des bras de la charrette, elle est plus large que l'ancienne) */ return { G, an, repos: 'reposH_1' };
  }
  async function charger() {
    for (let k = 0; k < 600 && !(typeof chargerSquelette === 'function' && typeof scene !== 'undefined' && typeof MODELES !== 'undefined'); k++) await att(200);
    if (NEUVE) { const N = await neuve().catch((e) => { console.warn('enutrof hdv : la nouvelle', e); return null; }); if (N) { E.neuve = true; tenirEtal(N.G, N.an, N.repos); return; } }
    await chargerSquelette(NOM, URL_GLB, HAUT); if (!MODELES[NOM]) return;
    const G = clonerSquelette(NOM), an = G.userData.anim; let peau = null;
    G.traverse((x) => { x.raycast = () => {};
      if (x.isSkinnedMesh && x.name === 'contour') { x.visible = false; return; }
      if (x.isSkinnedMesh) { const map = x.material.map || null; if (map) { map.encoding = T.LinearEncoding; map.needsUpdate = true; } x.material = toon(map ? '#ffffff' : '#888888', map, true); x.castShadow = true; if (!peau) peau = x; } });
    if (NOEL && peau) new T.TextureLoader().load('assets/modeles/jeu/enutrof-femme-noel.jpg?v=20261227a', (t) => { const m0 = peau.material.map; t.flipY = false; t.encoding = T.LinearEncoding; if (m0) { t.wrapS = m0.wrapS; t.wrapT = m0.wrapT; } peau.material.map = t; peau.material.needsUpdate = true; });
    const gl = await new Promise((ok, ko) => chargeur.load(URL_P + '?v=' + VERSION_MODELES, ok, undefined, ko)); gl.scene.updateMatrixWorld(true);
    const sk = peau.skeleton;
    for (const [n, o] of Object.entries(OS_PIECES)) {
      const src = gl.scene.getObjectByName(n), b = os_(G, o), i = b ? sk.bones.indexOf(b) : -1; if (!src || i < 0) { console.warn('enutrof : piece ou os manquant', n, o); continue; }
      const p = src.clone(true); p.traverse((x) => { if (x.isMesh) { x.material = toon(COUL_PIECES[x.material.name] || (x.material.color ? x.material.color.clone().convertLinearToSRGB() : '#888888'));   /* (17/12 : le glb donne les couleurs en lineaire, le jeu les affiche telles quelles ; repassees en sRGB, celles choisies dans Blender) */ x.castShadow = true; x.raycast = () => {}; } });
      new T.Matrix4().copy(sk.boneInverses[i]).multiply(src.matrixWorld).decompose(p.position, p.quaternion, p.scale);   /* (sa place dans le repere de l'os, en pose de liaison) */
      p.name = 'piece-' + n; b.add(p); if (n === 'bonnet') p.visible = NOEL; if (n === 'chignon') p.visible = !NOEL;
    }
    tenirEtal(G, an, 'repos_1');
  }
  function tenirEtal(G, an, repos) {
    jouerAnim(an, repos, 0); const a = an.A[repos]; if (a) { a.setLoop(T.LoopRepeat, Infinity); a.clampWhenFinished = false; }
    an.mixer.update(0.01);   /* (sa pose d'attente des le depart : son portrait peut etre pris avant qu'elle passe a l'ecran) */
    E.G = G; E.an = an; let t0 = performance.now();
    /* HORS DE L'ECRAN, ELLE N'EST PLUS DESSINEE (27/12/2026, « optimiser le cout en triangles », Mathieu) : ses 50 000 triangles (et son ombre) partaient a la carte
       graphique a chaque image, partout, meme dans l'Arene ou au laboratoire. 3 m de marge autour d'elle : son ombre et un virage de camera. ?etaltoujours=1 : comme avant */
    const TOUJOURS = /[?&]etaltoujours=1/.test(location.search), CONE = new T.Frustum(), MPV = new T.Matrix4(), BOULE = new T.Sphere(new T.Vector3(), 3);
    const enVue = () => { MPV.multiplyMatrices(camera.projectionMatrix, camera.matrixWorldInverse); CONE.setFromProjectionMatrix(MPV); BOULE.center.copy(G.position); BOULE.center.y += 0.7; return CONE.intersectsSphere(BOULE); };
    (function image() {
      requestAnimationFrame(image);
      const now = performance.now(), dt = Math.min(0.1, (now - t0) / 1000); t0 = now;
      const m = typeof marchandMesh !== 'undefined' ? marchandMesh : null;
      if (!m || !m.parent) { G.visible = false; return; }
      if (m !== E.suivi) { E.suivi = m; m.traverse((x) => { if (x !== m && (x.isMesh || x.isSprite)) x.visible = false; }); if (G.parent !== scene) scene.add(G); }   /* (un nouvel etal, construireBatiments : l'ancien marchand redevient invisible) */
      G.visible = m.visible; if (!G.visible) return;
      m.getWorldPosition(G.position); { const a = (m.userData.ry0 || -0.5) + 0.5, [dx, dz] = tourne(E.place[0], E.place[1], a); G.position.x += dx; G.position.z += dz; } G.rotation.y = m.rotation.y + E.decal; G.scale.setScalar(E.echelle);
      if (!TOUJOURS && !enVue()) { G.visible = false; return; }
      an.mixer.update(dt);
    })();
  }
  charger().catch((e) => console.error('enutrof hdv', e));
})();
/* L'ETAL DE L'HDV REFAIT (17/12/2026, « refais l'etal de l'HDV » puis « mets des ressources qui existent vraiment en jeu, potion, laine, cereale », Mathieu) :
   le meme etal en 5 niveaux (blender/etal-niveaux-v2.py, assets/modeles/jeu/etal-niveaux-v2.glb), garni des vraies ressources du jeu. Sur le compte de
   Mathieu seulement (AP_ICI) : les modeles hdv1 a hdv5 sont remplaces une fois l'ancien etal charge, a la meme echelle (Etal1 sur 3 cases de large). */
(() => {
  if (typeof AP_ICI === 'undefined' || !AP_ICI) return;
  const att = (ms) => new Promise((r) => setTimeout(r, ms));
  (async () => {
    for (let k = 0; k < 900 && !(typeof MODELES !== 'undefined' && MODELES.hdv5 && typeof chargeur !== 'undefined' && typeof gabaritEchelle === 'function'); k++) await att(200);
    if (!MODELES.hdv5 || window.ETAL_V2) return;   /* (27/12/2026 : l'etal refait est maintenant charge du premier coup, ETAL_NEUF dans 09-modeles.js ; ici, seulement avec ?etalneuf=0) */
    const gl = await new Promise((ok, ko) => chargeur.load('assets/modeles/jeu/etal-niveaux-v2.glb?v=' + VERSION_MODELES, ok, undefined, ko)), sc = gl.scene;
    versToon(sc, { normales: 0.01, sansContour: SC_BATI });
    const o = sc.getObjectByName('Etal1').clone(true); o.position.set(0, 0, 0); o.rotation.set(0, 0, 0); o.scale.set(1, 1, 1); o.updateMatrixWorld(true);
    const b = new T.Box3().setFromObject(o), d = new T.Vector3(); b.getSize(d); const k = 3.0 / Math.max(d.x, d.z), c = b.getCenter(new T.Vector3());   /* (comme kDe, 09-modeles.js) */
    for (let n = 1; n <= 5; n++) MODELES['hdv' + n] = gabaritEchelle(sc, 'Etal' + n, k, c);
    MODELES.hdv = MODELES.hdv1; window.ETAL_V2 = true;
    if (typeof construireBatiments === 'function') construireBatiments();
  })().catch((e) => console.error('etal v2', e));
})();
