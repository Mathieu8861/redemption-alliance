/* LES CAPES DES PERSOS REFAITS, A LA FACON DES JEUX (07/12/2026) : les capes sont ajustees une fois dans Blender (blender/capes-perso.py) et liees au squelette
   du perso (haut epingle au haut du dos et aux epaules, le reste sur une chaine d'os de cape) ; le jeu charge assets/modeles/essais/persos/capes-<perso>.glb,
   ajoute les os de cape sous le haut du dos du perso, rattache la cape choisie a ses os par leurs noms, et remet les objets du dos (carquois, epee) a la place
   prevue pour cette cape. Le balancement (os a ressort, capsules sur les jambes et les bras) est fait par capesSquelette.ressorts (plus bas).
   Recherche et methode : maquettes/persos-style/RECHERCHE-ITEMS-PERSOS.md. Remplace habiller-squelette.js (cape reconstruite au chargement, abandonnee). */
window.capesSquelette = (() => {
  const SOURCES = {};
  const vEssaiCape = (f) => (/^(localhost|127\.0\.0\.1|\[::1\])$/.test(location.hostname) ? Date.now() : ((typeof VERSIONS_FICHIERS !== 'undefined' && VERSIONS_FICHIERS[f]) || VERSION_MODELES));   /* (14/12/2026, le poids : en ligne, une version fixe, le cache du navigateur sert ; en local, toujours le fichier du disque) */
  const charger = (nom) => SOURCES[nom] || (SOURCES[nom] = new Promise((ok, ko) => chargeur.load('assets/modeles/essais/persos/capes-' + nom + (window.__CAPES_SUFFIXE || '') + '.glb?v=' + vEssaiCape('capes-' + nom + (window.__CAPES_SUFFIXE || '') + '.glb'), (g) => { g.scene.updateMatrixWorld(true); ok(g.scene); }, undefined, ko)));
  const R0 = { ombre: { value: new T.Vector3(0.8, 0.79, 0.82) }, dir: RENDU_B.dir, cle: 'cape-sq', lisse: [-0.12, 0.32], contour: '#3b2a1c', ep: 0.0045 };
  /* les os de cape, une fois par perso : copies a leur place de repos, sous l'os de meme parent */
  function grefferOs(G, src) {
    if (G.userData.osCape && (G.userData.osCapeSrc === src || !G.userData.osCapeSrc)) return G.userData.osCape;
    if (G.userData.osCape) { src.traverse((b) => { const nb = b.isBone && G.userData.osCape[b.name]; if (nb) { nb.position.copy(b.position); nb.quaternion.copy(b.quaternion); nb.scale.copy(b.scale); nb.userData.repos = b.quaternion.clone(); } }); G.userData.osCapeSrc = src; G.updateMatrixWorld(true); return G.userData.osCape; }   /* (22/12/2026 : une cape d'apparat vient d'un autre fichier, ses os prennent leur place a elle) */
    G.userData.osCapeSrc = src; const os = {}; const L = []; src.traverse((b) => { if (b.isBone && /^cape_/.test(b.name)) L.push(b); });
    L.forEach((b) => { const nb = new T.Bone(); nb.name = b.name; nb.position.copy(b.position); nb.quaternion.copy(b.quaternion); nb.scale.copy(b.scale); nb.userData.repos = b.quaternion.clone(); os[b.name] = nb; });
    L.forEach((b) => { const p = os[b.parent.name] || G.getObjectByName(b.parent.name); if (p) p.add(os[b.name]); });
    G.updateMatrixWorld(true); return (G.userData.osCape = os);
  }
  const osDe = (G, nom) => (G.userData.osCape && G.userData.osCape[nom]) || G.getObjectByName(nom);
  const CS = () => window.coiffesSquelette;   /* (le glissement des objets du dos sous une coiffe se retire avant de remettre leur place, puis se redemande) */
  function retirer(G) {
    const h = G.userData.capeSq; if (h) { h.objets.forEach((o) => o.parent && o.parent.remove(o)); G.userData.capeSq = null; }
    if (CS()) CS().dosRetirer(G);
    const d = G.userData.dosOrig; if (d) { d.forEach(([o, p, q, s]) => { o.position.copy(p); o.quaternion.copy(q); o.scale.copy(s); }); G.userData.dosOrig = null; }
  }
  /* la forme « sans col » du perso (morph target fait dans Blender, monstre-anime.py) : active quand une cape est portee, sur le corps et sur son contour */
  /* forme « sans col » : le corps ET son contour (meme geometrie, mais le contour a perdu le nom de la forme) */
  function sansCol(G, on) { const geos = new Map();
    G.traverse((o) => { if (o.isSkinnedMesh && o.name !== 'cape_sq' && o.name !== 'contour' && !o.userData.estTete && o.morphTargetDictionary && o.morphTargetDictionary.sans_col != null) geos.set(o.geometry, o.morphTargetDictionary.sans_col); });
    G.traverse((o) => { if (!o.isSkinnedMesh || o.name === 'cape_sq' || !geos.has(o.geometry) || !o.morphTargetInfluences) return; const i = geos.get(o.geometry), mn = !!o.geometry.morphAttributes.normal;
      if (o.name === 'contour') { if (!o.userData.matMorph) { const m0 = o.material, m = m0.clone(); m.onBeforeCompile = m0.onBeforeCompile; const k0 = m0.customProgramCacheKey ? m0.customProgramCacheKey() : 'c';
          m.customProgramCacheKey = () => k0 + '-morph'; m.morphTargets = true; m.morphNormals = mn; o.material = o.userData.matMorph = m; } }
      else { const mats = Array.isArray(o.material) ? o.material : [o.material]; mats.forEach((m) => { if (!m.morphTargets) { m.morphTargets = true; m.morphNormals = mn; m.needsUpdate = true; } }); }
      o.morphTargetInfluences[i] = on ? 1 : 0; }); }
  /* LES OBJETS TOUJOURS PAR-DESSUS LA CAPE (07/12/2026, « l'epee, le carquois et l'arc doivent passer a travers et passer proprement », Mathieu) : la technique
     des calques au pochoir (stencil). Le corps est dessine d'abord, puis les objets du perso (arc, carquois, fleches, epee) qui marquent le pochoir la ou ils
     se voient (cache par le corps : pas de marque), puis la cape et son contour, qui ne se dessinent pas sur les marques de CE perso. Un objet qui passe
     sous le tissu reste donc dessine par-dessus, net ; un objet cache par le corps reste cache. Chaque perso a son numero de pochoir (1 a 250). */
  /* (23/12/2026) la forme de la tete, tiree de n'importe quelle version du corps (pleine ou allegee, 29zzzx-fluide.js) : memes points, seulement les triangles de la tete */
  const TETES = new WeakMap();
  const versIdx = (g) => (g.index ? g.index.version : 0);
  function teteDe(g, B) { const deja = TETES.get(g); if (deja && deja.v === versIdx(g)) return deja.g2; const I = g.attributes.skinIndex, W = g.attributes.skinWeight, n = g.attributes.position.count, tete = new Uint8Array(n);
    for (let v = 0; v < n; v++) { let bi = 0, wm = -1; for (let c = 0; c < 4; c++) { const w = W.array[v * 4 + c]; if (w > wm) { wm = w; bi = I.array[v * 4 + c]; } } tete[v] = /Head/.test(B[bi] ? B[bi].name : '') ? 1 : 0; }
    const idx = g.index ? g.index.array : null, nt = (idx ? idx.length : n) / 3, sel = [];
    for (let t = 0; t < nt; t++) { const a = idx ? idx[t * 3] : t * 3, b = idx ? idx[t * 3 + 1] : t * 3 + 1, c = idx ? idx[t * 3 + 2] : t * 3 + 2; if (tete[a] && tete[b] && tete[c]) sel.push(a, b, c); }
    let g2 = null; if (deja && deja.g2) { g2 = deja.g2; const X = g2.index; if (sel.length <= X.count) { X.array.set(sel); X.needsUpdate = true; g2.setDrawRange(0, sel.length); } }   /* (memes points, d'autres triangles : la liste est reecrite sur place ; jamais « dispose » ici, ses points sont ceux du corps) */
    else if (sel.length >= 30) { g2 = new T.BufferGeometry(); Object.keys(g.attributes).forEach((k) => g2.setAttribute(k, g.attributes[k])); g2.morphAttributes = g.morphAttributes; g2.morphTargetsRelative = g.morphTargetsRelative; { const X = new Uint32Array(Math.max(sel.length, nt * 3)); X.set(sel); g2.setIndex(new T.BufferAttribute(X, 1)); g2.setDrawRange(0, sel.length); } }
    TETES.set(g, { g2, v: versIdx(g) }); return g2; }
  let numPochoir = 0;
  function pochoir(G) {
    if (!G.userData.pochoir) G.userData.pochoir = 1 + (numPochoir++ % 250); const ref = G.userData.pochoir;
    const un = (m0) => { if (m0.userData && m0.userData.pochoirObjet === ref) return m0; const m = m0.clone(); if (m0.onBeforeCompile) m.onBeforeCompile = m0.onBeforeCompile; if (m0.customProgramCacheKey) m.customProgramCacheKey = m0.customProgramCacheKey;
      m.userData = Object.assign({}, m0.userData, { pochoirObjet: ref }); m.stencilWrite = true; m.stencilRef = ref; m.stencilFunc = T.AlwaysStencilFunc; m.stencilZPass = T.ReplaceStencilOp; m.stencilWriteMask = 0xff; return m; };
    /* (13/12/2026, « la garde de l'epee traverse la carapace », Mathieu, Iop et Iopette) : un objet TENU EN MAIN (sous un os de main) ne marque plus le pochoir ;
       il passe devant la cape quand il est devant, et la cape le cache quand il passe derriere. Seuls les objets ranges (dos, flanc, ceinture) restent par-dessus. */
    const enMain = (o) => { for (let p = o.parent; p; p = p.parent) if (/Hand$/.test(p.name || '')) return true; return false; };
    /* (13/12/2026, « comme pour le Iop on a le fouet qui passe a travers le dos / cape », Mathieu, Osamodas) : un objet range A LA HANCHE ou a la ceinture (le fouet
       de l'Osa hors combat) est sous la cape, pas dessus : il ne marque plus le pochoir non plus, la cape le cache quand elle passe devant */
    const premierOs = (o) => { for (let p = o.parent; p; p = p.parent) if (p.isBone || /^mixamorig/.test(p.name || '')) return p; return null; };
    const aLaHanche = (o) => { for (let p = o; p; p = p.parent) { if (/hanche/i.test(p.name || '')) return true; if (p.isBone) break; } const b = premierOs(o); return !!b && /(Hips|UpLeg)$/.test(b.name); };
    const marquer = (o) => { o.material = Array.isArray(o.material) ? o.material.map(un) : un(o.material); o.renderOrder = 1;
      const avant = o.onBeforeRender; o.onBeforeRender = function (r, s, c, g, m) { if (m && m.userData && m.userData.pochoirObjet != null) m.stencilWrite = !enMain(this) && !aLaHanche(this); if (avant) avant.call(this, r, s, c, g, m); }; };
    G.traverse((o) => { if (!o.isMesh || o.isSkinnedMesh || o.type === 'Points' || o.userData.pochoirFait === ref) return; marquer(o); o.userData.pochoirFait = ref; });
    /* la tete (cheveux, visage, oreilles) marque aussi le pochoir : la cape et ses ornements de col ne passent jamais par-dessus les cheveux (relecture du 07/12 :
       meches dans la laine, cristaux et crocs plantes dans la chevelure, patte d'Arakne en travers du visage). Une copie invisible des triangles de la tete,
       sur le meme squelette et la meme forme sans col, ecrit le pochoir la ou la tete se voit. */
    const corps = []; G.traverse((o) => { if (o.isSkinnedMesh && o.name !== 'contour' && o.name !== 'cape_sq' && !o.userData.estTete && !o.userData.teteFaite) corps.push(o); });
    corps.forEach((o) => { o.userData.teteFaite = true; const g = o.geometry, B = o.skeleton.bones, g2 = teteDe(g, B); if (!g2) return;
      const morph = !!(g.morphAttributes.position && g.morphAttributes.position.length);
      const m = new T.MeshBasicMaterial({ skinning: true, morphTargets: morph, colorWrite: false, depthWrite: false, depthFunc: T.LessEqualDepth, polygonOffset: true, polygonOffsetFactor: -1, polygonOffsetUnits: -4,
        stencilWrite: true, stencilRef: ref, stencilFunc: T.AlwaysStencilFunc, stencilZPass: T.ReplaceStencilOp, stencilWriteMask: 0xff });
      const k = new T.SkinnedMesh(g2, m); k.name = 'tete-pochoir'; k.userData.estTete = true; k.position.copy(o.position); k.quaternion.copy(o.quaternion); k.scale.copy(o.scale); k.bindMode = o.bindMode;
      k.bind(o.skeleton, o.bindMatrix); if (o.morphTargetInfluences) k.morphTargetInfluences = o.morphTargetInfluences; k.frustumCulled = false; k.castShadow = false; k.raycast = () => {}; k.renderOrder = 1; o.parent.add(k); /* LE MASQUE SUIT LA TETE (30/12/2026, vu sur le Cra de Mathieu, 5e tete, cape Bouftou : le haut de la cape manquait dans la nuque, decoupe a la forme des anciens cheveux longs). Une tete choisie ou
         une coiffe posee change la forme du corps (ou ses triangles, sur place) ; le masque n'etait repris qu'en mode leger (29zzzx-fluide.js). Il se compare maintenant a chaque image, sans calcul si rien n'a bouge. */
      k.userData.suivre = () => { const v = versIdx(o.geometry); if (k.userData.de === o.geometry && k.userData.v === v) return; const t = teteDe(o.geometry, B); k.userData.de = o.geometry; k.userData.v = v; if (t) k.geometry = t; }; k.userData.de = g; k.userData.v = versIdx(g); k.onBeforeRender = k.userData.suivre; });
    G.traverse((o) => { if (o.userData.estTete && o.userData.suivre) o.userData.suivre(); });
    return ref;
  }
  function souspochoir(o, ref) { const m0 = o.material, m = m0.clone(); if (m0.onBeforeCompile) m.onBeforeCompile = m0.onBeforeCompile; if (m0.customProgramCacheKey) m.customProgramCacheKey = m0.customProgramCacheKey;
    m.stencilWrite = true; m.stencilRef = ref; m.stencilFunc = T.NotEqualStencilFunc; m.stencilFuncMask = 0xff;
    /* (masque d'ecriture laisse a 0xff, operations « garder » : un masque a 0 restait actif apres la cape, et three.js r128 n'effacait plus le pochoir a
       l'image suivante (gl.clear respecte ce masque) : les marques des objets s'accumulaient et trouaient la cape) */
    m.stencilWriteMask = 0xff; m.stencilFail = m.stencilZFail = m.stencilZPass = T.KeepStencilOp; o.material = m; o.renderOrder = 2; }
  /* (12/12/2026, « verifie qu'elle est bien adaptee dans le dos, pas trop decollee », Mathieu : par-dessus une cape, l'epee etait posee a la place
     calculee par Blender, bien au-dela du tissu (de profil, un vide entre la cape et l'epee) ; elle ne fait plus que la moitie du chemin entre sa place
     sans cape et celle-la. Elle est dessinee par-dessus la cape au pochoir, elle ne disparait jamais dedans) */
  const DOS_ECART = window.DOS_ECART != null ? window.DOS_ECART : 0.5;
  /* (12/12/2026, « attention a l'epee du Iop homme et la carapace », Mathieu) : une cape epaisse (la carapace de Tortue) a besoin de tout son recul, sinon
     la lame entre dans la coque ; ECART_CAPE[pano] remplace DOS_ECART pour elle (window.ECART_CAPE pour les essais) */
  /* (13/12/2026, capture de Mathieu : l'epee flottait a cote de la carapace, pointe au sol ; a 1 elle se posait a deux epaisseurs de coque du dos. 0,55 la pose
     sur la coque, essais 0,4 / 0,55 / 0,7 / 1 dans traces/perso-v2/ecarts-tortue.png) */
  const ECART_CAPE = window.ECART_CAPE || (window.ECART_CAPE = { tortue: 0.55 });
  /* (12/12/2026, « mets la meme couleur de la coiffe pour la cape », Mathieu) : la laine de la cape Bouftou prend le ton de la laine de la coiffe
     Bouftou eclaircie (BLANCHIR_COIFFES, coiffes-squelette.js : #EAD8C1 en moyenne) ; son ombre (d_bouftou) suit, un cran plus sombre */
  const COUL_CAPES = window.COUL_CAPES || (window.COUL_CAPES = { a_bouftou: '#ead8c1', d_bouftou: '#d3bea3' });
  /* (24/12/2026, relecture des capes sur les dix persos, sur sa partie seulement) LA CAPE AJUSTEE AU PERSO, dans la pose de liaison (x cote, y haut, z avant), sur une copie de sa
     forme : 1. rien sous le sol : les franges de Boufcoul descendaient a 26 cm sous les pieds du Iop, la queue du Crachopaud a 20 ; le bas de la cape est raccourci pour finir a 3 cm du sol.
     2. DEGAGER : le tissu repousse derriere le vetement qui le traversait (le volant de la tunique de l'Osa femme sortait en bande turquoise au milieu de toutes les capes minces) ; une
     bosse de plus de 7 cm (la queue) ne compte pas. */
  const DEGAGER = window.DEGAGER_CAPE || (window.DEGAGER_CAPE = { iopF: 0.014, osaF: 0.014, enuH: 0.016, enuF: 0.016 }), SOL_CAPE = window.SOL_CAPE != null ? window.SOL_CAPE : 0.03, AJUSTEES = new WeakMap();
  function ajuster(G, nomPerso, racine) {
    const marge = DEGAGER[nomPerso] || 0, R = new Map(), v = new T.Vector3(), L = []; let bas = 9;
    racine.traverse((sm) => { if (!sm.isSkinnedMesh) return; if (AJUSTEES.has(sm.geometry)) { R.set(sm.geometry, AJUSTEES.get(sm.geometry)); return; } const P = sm.geometry.attributes.position, Q = []; for (let i = 0; i < P.count; i++) { v.set(P.getX(i), P.getY(i), P.getZ(i)).applyMatrix4(sm.bindMatrix); Q.push(v.x, v.y, v.z); if (v.y < bas) bas = v.y; } L.push([sm, Q]); });
    if (!L.length) return R; const pas = 0.02, cle = (x, y) => Math.round(x / pas) * 1000 + Math.round(y / pas), pousse = new Map();
    if (marge) { const dos = new Map(), y1 = (() => { const b = racine.parent && racine.parent.getObjectByName('mixamorigSpine2'); return b ? b.getWorldPosition(v).y : 0.9; })();
      G.traverse((o) => { if (!o.isSkinnedMesh || o.name === 'contour' || o.name === 'cape_sq' || o.userData.estTete || !o.geometry.attributes.skinIndex) return; const P = o.geometry.attributes.position, I = o.geometry.attributes.skinIndex, W = o.geometry.attributes.skinWeight, B = o.skeleton.bones;
        for (let i = 0; i < P.count; i++) { let bi = 0, wm = -1; for (let c = 0; c < 4; c++) { const w = W.array[i * 4 + c]; if (w > wm) { wm = w; bi = I.array[i * 4 + c]; } } if (!/(Spine\d?|Hips|UpLeg)$/.test(B[bi] ? B[bi].name : '')) continue; v.set(P.getX(i), P.getY(i), P.getZ(i)).applyMatrix4(o.bindMatrix); if (v.y > y1) continue; const k = cle(v.x, v.y), z = dos.get(k); if (z == null || v.z < z) dos.set(k, v.z); } });
      const besoin = new Map(); L.forEach(([, Q]) => { for (let i = 0; i < Q.length; i += 3) { const k = cle(Q[i], Q[i + 1]); let z = null; for (const d of [0, 1, -1, 1000, -1000]) { const q = dos.get(k + d); if (q != null && Q[i + 2] - q < 0.07 && (z == null || q < z)) z = q; } if (z == null) continue; const n = Q[i + 2] - (z - marge); if (n > 0 && n > (besoin.get(k) || 0)) besoin.set(k, n); } });
      /* (la poussee s'etale sur les cases voisines, en pente douce : pas de marche dans le tissu) */
      besoin.forEach((n, k) => { for (let a = -4; a <= 4; a++) for (let b = -4; b <= 4; b++) { const d = Math.hypot(a, b), f = d <= 1.5 ? 1 : Math.max(0, 1 - (d - 1.5) / 3), q = k + a * 1000 + b; if (f && n * f > (pousse.get(q) || 0)) pousse.set(q, n * f); } }); }
    if (!pousse.size && bas >= SOL_CAPE - 0.01) { L.forEach(([sm]) => AJUSTEES.set(sm.geometry, sm.geometry)); return R; }
    const yc = Math.max(0.42, bas + 0.42), k0 = bas < SOL_CAPE - 0.01 ? (yc - SOL_CAPE) / (yc - bas) : 1, inv = new T.Matrix4();
    L.forEach(([sm, Q]) => { const g = sm.geometry.clone(), A = new Float32Array(Q.length); inv.copy(sm.bindMatrix).invert(); for (let i = 0; i < Q.length; i += 3) { const y = Q[i + 1], d = pousse.get(cle(Q[i], y)) || 0; v.set(Q[i], y < yc ? yc - (yc - y) * k0 : y, Q[i + 2] - d).applyMatrix4(inv); A[i] = v.x; A[i + 1] = v.y; A[i + 2] = v.z; } g.setAttribute('position', new T.BufferAttribute(A, 3)); AJUSTEES.set(sm.geometry, g); R.set(sm.geometry, g); });
    return R; }
  /* (29/12/2026, les trois capes du donjon de l'Ambre, blender/coiffes-ambre/capes.py) : peintes par points, sans image ; les ailes du Lumignon sont translucides, sa lampe et le bout de son
     abdomen ne prennent pas l'ombre. Chargees seulement quand la cape est portee (sur sa partie). */
  const R_LUEUR = { ombre: { value: new T.Vector3(1, 0.97, 0.94) }, dir: RENDU_B.dir, cle: 'cape-lueur', lisse: [-0.12, 0.32] };
  const AMBRE = /^(lucane|moissonneuse|lumignon)$/; const AMBRE_ICI = () => typeof AMBRE_LA !== 'undefined' && AMBRE_LA;   /* (chez un joueur, le fichier ne se charge pas, meme si la cape etait forcee) */
  const matAmbre = (nom, R) => { const m = matiereB(new T.MeshToonMaterial({ color: '#ffffff', vertexColors: true, gradientMap: grad, skinning: true, side: T.DoubleSide }), nom === 'lueur' ? R_LUEUR : R); if (nom === 'ailes') { m.transparent = true; m.opacity = 0.62; m.depthWrite = false; } return m; };
  async function porter(G, nomPerso, pano, R) {
    retirer(G); sansCol(G, false); if (!pano) { if (CS()) CS().dosPoser(G); return null; }
    const src = await charger(nomPerso + (/^p12/.test(pano) ? '-p12' : pano === 'capesoie' ? '-soie' : /^cape[a-z]/.test(pano) ? '-app' : AMBRE.test(pano) && AMBRE_ICI() ? '-ambre' : '')), racine = src.getObjectByName('cape_' + pano); if (!racine) { if (CS()) CS().dosPoser(G); return { absente: pano }; }
    grefferOs(G, src); R = R || R0; const FORMES = surSaPartie() ? ajuster(G, nomPerso, racine) : new Map(), forme = (g) => FORMES.get(g) || g;
    const objets = [], v = new T.Vector3();
    racine.traverse((sm) => { if (!sm.isSkinnedMesh) return;
      const bones = sm.skeleton.bones.map((b) => osDe(G, b.name)); if (bones.some((b) => !b)) { console.warn('cape : os manquant', sm.skeleton.bones.filter((b) => !osDe(G, b.name)).map((b) => b.name)); return; }
      const skel = new T.Skeleton(bones, sm.skeleton.boneInverses.map((m) => m.clone()));
      const nomM = (sm.material.name || '').split('.')[0], c0 = COUL_CAPES[nomM] ? new T.Color(COUL_CAPES[nomM]) : sm.material.color ? sm.material.color.clone().convertLinearToSRGB() : new T.Color('#ccc');
      if (sm.material.map && /^peint_/.test(sm.material.name || '')) sm.material.map.encoding = T.LinearEncoding;   /* (22/12/2026 : les capes de skin a la texture cuite ; ses couleurs sont deja celles de l'ecran, comme les decos) */
      const m = new T.SkinnedMesh(forme(sm.geometry), AMBRE.test(pano) ? matAmbre(nomM, R) : matiereB(new T.MeshToonMaterial({ color: c0, map: sm.material.map || null, gradientMap: grad, skinning: true, side: T.DoubleSide }), R));
      m.name = 'cape_sq'; m.bind(skel, sm.bindMatrix.clone()); m.frustumCulled = false; m.castShadow = false; m.raycast = () => {};
      const k = new T.SkinnedMesh(forme(sm.geometry), contourB(R.ep / 0.5, true, R.contour)); k.name = 'contour'; k.bind(skel, sm.bindMatrix.clone()); k.frustumCulled = false; k.raycast = () => {}; k.visible = window.PERSO_SANS_CONTOUR === false; /* (pas de contour sur les persos refaits, 07/12/2026) */
      if (window.__SANS_POCHOIR !== true) { const ref = pochoir(G); souspochoir(m, ref); souspochoir(k, ref); }
      G.add(m); G.add(k); objets.push(m, k); });
    /* les objets du dos a leur place pour cette cape (reperes « dos_<cape>__<objet> » ranges par Blender sur le meme os) */
    const orig = []; src.traverse((o) => { const mm = /^dos_(.+?)__(.+)$/.exec(o.name); if (!mm || mm[1] !== pano) return; const cible = G.getObjectByName(mm[2]); if (!cible) return;
      orig.push([cible, cible.position.clone(), cible.quaternion.clone(), cible.scale.clone()]); cible.position.lerp(o.position, ECART_CAPE[pano] != null ? ECART_CAPE[pano] : DOS_ECART); cible.quaternion.copy(o.quaternion); cible.scale.copy(o.scale).multiplyScalar((cible.userData.kEpee || 1) * (cible.userData.kDos || 1)); });
    G.userData.dosOrig = orig; G.userData.capeSq = { pano, objets, src }; if (CS()) CS().dosPoser(G); sansCol(G, true); G.userData.ressorts = null; return { pano, morceaux: objets.length / 2, dos: orig.length };
  }
  /* a chaque image : la cape portee suit l'equipement (S_.equip.cape, « bouftou-cape » -> « bouftou ») */
  function maj(G) {
    if (!G || typeof S_ === 'undefined' || !S_) return; const id = S_.equip && S_.equip.cape, pano = (typeof window.apparatCape === 'function' && window.apparatCape()) || ((x) => (typeof window.lookP12 === 'function' && window.lookP12(x, 'cape')) || x)(id ? ((window.lookPiece && window.lookPiece(id)) || String(id).replace(/-cape.*$/, '')) : '');   /* (l'apparat de cape, par-dessus la cape portee, 29zzzo) */
    if (G.userData.capeVoulue === pano) return; G.userData.capeVoulue = pano;
    porter(G, G.userData.nomSq, pano).then((r) => { G.userData.capeInfo = r; }).catch((e) => console.warn('cape', e));
  }
  /* LES OS A RESSORT (07/12/2026, algorithme des avatars VRM, la reference des capes et des jupes dans les jeux stylises, porte d'apres three-vrm 3.6) :
     chaque os de cape garde sa direction de repos par rapport a son parent (raideur), la gravite le tire vers le bas, une trainee l'amortit. Le calcul se fait
     dans le repere du perso (G) : ses deplacements dans le monde ne fouettent pas la cape, seuls ses mouvements la font balancer.
     Ajouts aux VRM (leurs defauts mesures) :
     - pas fixe (1/120 s) aux coefficients equivalents a 60 images par seconde : la cape se comporte pareil quelle que soit la machine ;
     - collision de TOUT l'os, pas seulement de son bout, en 3 passes (la jambe passait entre deux bouts) ;
     - des points temoins pris sur le tissu de chaque os (ses bords, le plus pres du corps, le plus en arriere) : c'est le tissu qui ne doit pas entrer dans
       les cuisses et les tibias, pas seulement la ligne de l'os (contre les bras, les temoins soulevaient la cape du Iop en aile quand il ecarte les bras :
       les bras ne touchent que l'os) ;
     - les objets du dos (carquois, epee) retiennent le tissu : a leur hauteur, il ne passe jamais derriere eux (l'epee reste par-dessus la cape) ;
     - le tissu ne se replie pas vers l'avant au-dela de quelques degres de sa direction de repos. Reglages : RESSORT. */
  const RESSORT = { amorti: 0.8, ampObjet: 1, raideur: 3.0, gravite: 0.9, trainee: 0.4, rayonBout: 0.012, pas: 1 / 120, maxPas: 8, passes: 3, avantMax: 0.21, coneMax: 0.7, coteMax: 0.35, suitBassin: 0.35, marge: 0.012, off: !!window.__RESSORT_OFF };   /* (raideur 1,4 puis 2,4 et cone de 40° le 07/12 : la relecture voyait des pans partir en planche a l'horizontale en course) */
  /* (12/12/2026, « la cape Wabbit, je voulais juste que tu la places bien », Mathieu) : sur les deux Cra, la posture d'archer tourne le buste de 45° par
     rapport aux hanches ; la cape suivait le buste et partait en aile sur le cote. Reglages du balancement propres a un perso (window.RESSORT_PERSO pour les essais) */
  const RESSORT_PERSO = window.RESSORT_PERSO || (window.RESSORT_PERSO = { craElfe: { torsion: 2.0, coneMax: 1.1, jambes: 0.4 }, craElfeF: { torsion: 2.0, coneMax: 1.1, jambes: 0.4 } });
  /* (22 et 23/12/2026, Mathieu, sur sa partie seulement pour l'instant) : les capes qui vibrent, s'enfoncent ou partent en aile. Mesure de profil avec et sans le calcul (plans-prof-*.js) :
     - les Cra : le carquois ecrasait le tissu de toutes les capes dans la tunique, jusqu'a 108 degres d'une image a l'autre (carquois false, il reste pose et dessine par-dessus) ;
     - le Iop : la capsule du bassin (rayon 0,24, trapu) repoussait le milieu de la cape a 25 degres quand les bords pendaient a 3 (tronc 0,6) ;
     - le Roublard : la cuisse et la queue la soulevaient sous la plaque de la bombe (jambes 0,4).
     - les autres : memes reglages (Osa femme 13 degres, Enutrof homme 20, ramenes a 0) ;
     - bras 0,6 : les gros avant-bras du Iop faisaient trembler le tissu (Ecorce 6,9 degres par image, 0,7 ensuite). */
  const T_ = { tronc: 0.6, jambes: 0.4, vitesse: 0.12 }, RESSORT_ESSAI = window.RESSORT_ESSAI || (window.RESSORT_ESSAI = { craElfe: { carquois: false, vitesse: 0.12 }, craElfeF: { carquois: false, vitesse: 0.12 }, iop: Object.assign({ bras: 0.6 }, T_), iopF: Object.assign({ bras: 0.6 }, T_), raton: T_, ratonF: T_, osa: T_, osaF: T_, enuF: T_, enuH: T_ });
  const surSaPartie = () => { try { return compteTest(); } catch (e) { return false; } };
  const MEMBRES = [['LeftUpLeg', 'LeftLeg'], ['LeftLeg', 'LeftFoot'], ['RightUpLeg', 'RightLeg'], ['RightLeg', 'RightFoot'], ['LeftArm', 'LeftForeArm'], ['LeftForeArm', 'LeftHand'], ['RightArm', 'RightForeArm'], ['RightForeArm', 'RightHand']];
  const TRONC = [['Hips', 'Spine1'], ['Spine1', 'Neck']];   /* (le tronc ne touche que les bouts : ses capsules debordent sur les flancs, le tissu se decollerait) */
  function preparerRessorts(G) {
    if (G.userData.ressorts) return G.userData.ressorts; const os = G.userData.osCape, cs = G.userData.capeSq; if (!os || !cs) return null;
    G.updateMatrixWorld(true); const gi = new T.Matrix4().copy(G.matrixWorld).invert();
    const chaines = {}; Object.values(os).forEach((b) => { const m = /^cape_(\w)(\d)$/.exec(b.name); if (m) (chaines[m[1]] = chaines[m[1]] || [])[+m[2] - 1] = b; });
    const L = [], parOs = new Map();
    Object.values(chaines).forEach((ch) => ch.forEach((b, j) => { const suiv = ch[j + 1], long = suiv ? suiv.position.length() : (ch[j - 1] ? ch[j].position.length() : 0.15);
      const J = { rang: j, b, suiv, long, axe: suiv ? suiv.position.clone().normalize() : (ch[j - 1] ? ch[j].position.clone().normalize() : new T.Vector3(0, 1, 0)), repos: b.userData.repos.clone(), bout: null, avant: null, temoins: [] };
      /* l'arriere du corps vu du parent de l'os, pris sur la pose de repos du fichier des capes (face vers +Z) */
      const sp = cs.src.getObjectByName(b.parent.name); J.dosP = new T.Vector3(0, 0, -1).applyQuaternion(sp ? sp.getWorldQuaternion(new T.Quaternion()).invert() : new T.Quaternion()).normalize();
      L.push(J); parOs.set(b, J); }));
    /* les points temoins de chaque os, pris sur le tissu de la cape portee (repere de l'os ; choisis dans la pose de liaison : x cote, y haut, z avant) */
    const sm = cs.objets.find((o) => o.name === 'cape_sq');
    if (sm) { const P = sm.geometry.attributes.position, I = sm.geometry.attributes.skinIndex, W = sm.geometry.attributes.skinWeight, Bs = sm.skeleton.bones, inv = sm.skeleton.boneInverses, cand = new Map();
      for (let v = 0; v < P.count; v++) { let bi = -1, wm = 0; for (let c = 0; c < 4; c++) { const w = W.getComponent ? W.getComponent(v, c) : W.array[v * 4 + c]; if (w > wm && parOs.has(Bs[I.array[v * 4 + c]])) { wm = w; bi = I.array[v * 4 + c]; } }
        if (bi < 0 || wm < 0.3) continue; const lie = new T.Vector3(P.getX(v), P.getY(v), P.getZ(v)).applyMatrix4(sm.bindMatrix), J = parOs.get(Bs[bi]);
        (cand.get(J) || cand.set(J, []).get(J)).push({ lie, loc: lie.clone().applyMatrix4(inv[bi]) }); }
      cand.forEach((cs_, J) => { const choix = new Set(), arg = (f) => cs_.reduce((m, c) => (f(c) > f(m) ? c : m), cs_[0]);
        [(c) => c.lie.z, (c) => -c.lie.z, (c) => c.lie.x, (c) => -c.lie.x, (c) => c.lie.z + c.lie.x, (c) => c.lie.z - c.lie.x, (c) => -c.lie.y + 0.5 * c.lie.z, (c) => -c.lie.y - 0.5 * c.lie.z].forEach((f) => choix.add(arg(f)));
        const lb = J.long; J.temoins = [...choix].map((c) => c.loc).filter((p) => p.length() > 0.25 * lb); }); }
    /* les capsules : rayon a 85 % des sommets du membre (dans la pose de liaison, comme le corps) */
    const corps = []; G.traverse((o) => { if (o.isSkinnedMesh && o.name !== 'contour' && o.name !== 'cape_sq' && !o.userData.estTete && o.geometry.attributes.skinIndex) corps.push(o); });
    const faire = (liste, tronc) => liste.map(([a, b]) => [G.getObjectByName('mixamorig' + a), G.getObjectByName('mixamorig' + b)]).filter(([a, b]) => a && b).map(([a, b]) => ({ a, b, r: 0.06, tronc }));
    const caps = faire(MEMBRES, false).concat(faire(TRONC, true));
    { const dist = caps.map(() => []), A = new T.Vector3(), B = new T.Vector3(), w = new T.Vector3(), Q = new T.Vector3();
      corps.forEach((m) => { const P = m.geometry.attributes.position, J = m.geometry.attributes.skinIndex, W = m.geometry.attributes.skinWeight, Bs = m.skeleton.bones;
        for (let i = 0; i < P.count; i += 3) { let jm = 0, wm = -1; for (let c = 0; c < 4; c++) { const x = W.array[i * 4 + c]; if (x > wm) { wm = x; jm = J.array[i * 4 + c]; } }
          const k = caps.findIndex((c) => c.a === Bs[jm]); if (k < 0) continue; m.boneTransform(i, w); w.applyMatrix4(m.matrixWorld);
          caps[k].a.getWorldPosition(A); caps[k].b.getWorldPosition(B); const ab = B.clone().sub(A), h = Math.min(1, Math.max(0, w.clone().sub(A).dot(ab) / Math.max(1e-6, ab.lengthSq()))); Q.copy(A).addScaledVector(ab, h); dist[k].push(w.distanceTo(Q)); } });
      dist.forEach((L_, k) => { if (L_.length > 8) { L_.sort((x, y) => x - y); caps[k].r = L_[Math.floor(L_.length * (caps[k].tronc ? 0.5 : 0.85))] * (/Leg|Foot/.test(caps[k].a.name) ? 1.25 : 1);   /* (12/12/2026 : le tronc a la mediane : la queue et la criniere de l'Osa homme gonflaient la capsule du bassin, la cape partait loin en arriere) */ } }); }
      /* (11/12/2026 : un membre gauche et son jumeau droit ont le meme rayon, le plus petit des deux quand l'ecart passe 30 % : sur l'Osa femme, des sommets de la queue et de la jupe pesaient sur la cuisse gauche (capsule de 0,33 contre 0,13 a droite) et repoussaient la cape en aile derriere elle) */
      caps.forEach((c) => { if (!/^mixamorigLeft/.test(c.a.name)) return; const j = caps.find((d) => d.a.name === c.a.name.replace('Left', 'Right')); if (!j) return; const m = Math.min(c.r, j.r); if (Math.max(c.r, j.r) > 1.3 * m) c.r = j.r = m; });   /* (jambes 1,25 fois : le revers des bottes passait devant l'ourlet en course) */
    /* les objets du dos : leur face cote corps, par tranches de hauteur, dans le repere de l'os qui les porte */
    const objets = [];
    (G.userData.dosOrig || []).forEach(([o]) => { const par = o.parent; if (!par || (o.userData.kEpee && o.userData.kEpee < 1)) return;   /* (12/12/2026 : l'epee reduite de l'Iop femme ne retient plus le tissu, la cape se repliait contre les jambes ; elle reste dessinee par-dessus au pochoir) */ const sp = cs.src.getObjectByName(par.name); if (!sp) return;
      const q = sp.getWorldQuaternion(new T.Quaternion()).invert(), dos = new T.Vector3(0, 0, -1).applyQuaternion(q).normalize(), bas = new T.Vector3(0, -1, 0).applyQuaternion(q).normalize(), cote = new T.Vector3(1, 0, 0).applyQuaternion(q).normalize();
      const ip = new T.Matrix4().copy(par.matrixWorld).invert(), pts = []; o.updateMatrixWorld(true);
      o.traverse((m) => { if (!m.isMesh || m.name === 'contour-b' || !m.geometry.attributes.position) return; const P = m.geometry.attributes.position, pas_ = Math.max(1, Math.floor(P.count / 1500));
        for (let i = 0; i < P.count; i += pas_) pts.push(new T.Vector3(P.getX(i), P.getY(i), P.getZ(i)).applyMatrix4(m.matrixWorld).applyMatrix4(ip)); });
      if (pts.length < 4) return; const hs = pts.map((p) => p.dot(bas)), h0 = Math.min(...hs), h1 = Math.max(...hs), n = 24, tr = (h1 - h0) / n || 1, face = new Array(n).fill(Infinity), lmin = new Array(n).fill(Infinity), lmax = new Array(n).fill(-Infinity);
      pts.forEach((p, i) => { const k = Math.min(n - 1, Math.floor((hs[i] - h0) / tr)), l = p.dot(cote); face[k] = Math.min(face[k], p.dot(dos)); lmin[k] = Math.min(lmin[k], l); lmax[k] = Math.max(lmax[k], l); });
      objets.push({ o, par, dos, bas, cote, h0, tr, n, face, lmin, lmax, k: par.getWorldScale(new T.Vector3()).x }); });
    /* l'avant du bassin et du haut du dos, dans le repere de leur os : le bas de la cape suit en partie la rotation du bassin (posture d'archer : le haut du
       corps face a la cible, les hanches de cote ; la cape ne suivait que le haut du dos et decouvrait toute une moitie du bas du dos, 4e relecture) */
    const avantDe = (n) => { const so = cs.src.getObjectByName(n), o = G.getObjectByName(n); return so && o ? { o, v: new T.Vector3(0, 0, 1).applyQuaternion(so.getWorldQuaternion(new T.Quaternion()).invert()) } : null; };
    return (G.userData.ressorts = { joints: L, caps, objets, acc: 0, bassin: avantDe('mixamorigHips'), dos2: avantDe('mixamorigSpine2') });
  }
  const _v = new T.Vector3(), _h = new T.Vector3(), _a = new T.Vector3(), _b = new T.Vector3(), _c = new T.Vector3(), _d = new T.Vector3(), _n = new T.Vector3(), _q = new T.Quaternion(), _qp = new T.Quaternion(), _dir = new T.Vector3(), _rest = new T.Vector3(), _dos = new T.Vector3(), _gi = new T.Matrix4(), _gq = new T.Quaternion(), _mo = new T.Matrix4(), _ms = new T.Vector3(), _md = new T.Vector3(), _mq = new T.Quaternion(), _P = new T.Vector3();
  /* points les plus proches de deux segments (Ericson 5.1.9) ; renvoie s, la position sur le premier */
  function prochesSegments(p1, q1, p2, q2, c1, c2) {
    const d1 = _a.copy(q1).sub(p1), d2 = _b.copy(q2).sub(p2), r = _n.copy(p1).sub(p2), A = d1.dot(d1), E = d2.dot(d2), F = d2.dot(r); let s, t;
    if (A <= 1e-12 && E <= 1e-12) { s = 0; t = 0; } else if (A <= 1e-12) { s = 0; t = Math.min(1, Math.max(0, F / E)); }
    else { const C = d1.dot(r); if (E <= 1e-12) { t = 0; s = Math.min(1, Math.max(0, -C / A)); } else { const B = d1.dot(d2), den = A * E - B * B; s = den !== 0 ? Math.min(1, Math.max(0, (B * F - C * E) / den)) : 0; t = (B * s + F) / E; if (t < 0) { t = 0; s = Math.min(1, Math.max(0, -C / A)); } else if (t > 1) { t = 1; s = Math.min(1, Math.max(0, (B - C) / A)); } } }
    c1.copy(p1).addScaledVector(d1, s); c2.copy(p2).addScaledVector(d2, t); return s;
  }
  function ressorts(G, dt, opts) {
    const S = G.userData.capeSq && preparerRessorts(G); if (!S || !(dt > 0)) return; const R_ = Object.assign({}, RESSORT, RESSORT_PERSO[G.userData.nomSq] || {}, surSaPartie() ? RESSORT_ESSAI[G.userData.nomSq] || {} : {}, typeof FLUIDE !== 'undefined' && FLUIDE.leger ? { pas: 1 / 60, maxPas: 3, passes: 2 } : {}, opts || {});   /* (22/12/2026 : jeu leger, tablette et telephone : le tissu se calcule quatre fois moins) */
    if (R_.off) { S.joints.forEach((J) => { J.b.quaternion.copy(J.repos); J.bout = null; J.local = null; }); return; }   /* (methode « rigide » de la comparaison : les os de cape restent au repos) */
    S.acc = Math.min(S.acc + dt, R_.pas * R_.maxPas); if (S.acc < R_.pas) return;
    G.updateMatrixWorld(true); _gi.copy(G.matrixWorld).invert(); G.getWorldQuaternion(_gq); const gqi = _gq.clone().invert(), echelle = G.getWorldScale(_v).x || 1;
    const loc = (obj, out) => obj.getWorldPosition(out).applyMatrix4(_gi);   // (en repere du perso)
    const caps = S.caps.map((c) => ({ a: loc(c.a, new T.Vector3()), b: loc(c.b, new T.Vector3()), r: c.r / echelle * (/Leg|Foot/.test(c.a.name) && R_.jambes != null ? R_.jambes : c.tronc && R_.tronc != null ? R_.tronc : /Arm|Hand/.test(c.a.name) && R_.bras != null ? R_.bras : 1), tronc: c.tronc, bras: /Arm|Hand/.test(c.a.name), avantBras: /ForeArm/.test(c.a.name) }));   /* (l'avant-bras et la main touchent le tissu : le gant de l'arc passait a travers en course ; le haut du bras non, il soulevait la cape du Iop en aile) */
    /* les objets du dos : repere de leur os (en repere du perso) et son inverse */
    /* (13/12/2026, « la cape vampire bouge / vibre toute seule dans le dos sans bouger », Mathieu) : l'epee du dos poussait le tissu vers le corps, la jambe le
       repoussait en arriere, et le bas de la cape sautait de 30 a 40° a chaque image entre les deux (vampire, Ecorce, Bouftou), sans position stable possible.
       L'epee ne retient plus le tissu (comme celle de l'Iop femme depuis le 12/12) : elle est posee sur la cape par les reperes dos_<cape> et dessinee par-dessus
       au pochoir. Le carquois du Cra retient toujours le tissu. RESSORT.objets = true pour remettre l'epee (essais) */
    /* (22/12/2026 : sur une cape de skin, le carquois du Cra ne retient plus le tissu non plus : il l'ecrasait dans la tunique, qui passait au travers ; il reste pose et dessine par-dessus) */
    const objs = S.objets.filter((o) => o.o.visible && (R_.objets || R_.carquois !== false && !/^cape[a-z]/.test(G.userData.capeSq.pano)) && (R_.objets || !/^epee/.test(o.o.name))).map((o) => { const m = new T.Matrix4().multiplyMatrices(_gi, o.par.matrixWorld); return Object.assign({ m, mi: m.clone().invert() }, o); });   /* (l'epee du Iop n'est au dos qu'hors combat) */
    const grav = new T.Vector3(0, -1, 0).applyQuaternion(gqi);   // (la gravite du monde, vue du perso)
    const k60 = R_.pas * 60, garde = Math.pow(1 - R_.trainee, k60), force = R_.pas * k60, rb = R_.rayonBout / echelle, marge = R_.marge / echelle;
    /* le tissu de l'os : tourner l'os pour sortir le point P (de bras de levier depuis la tete) de la penetration pen, le long de n */
    const pousser = (suivant, P, n, pen, longL, ampMax) => { const bras = Math.max(0.3 * longL, P.distanceTo(_h)); suivant.addScaledVector(n, pen * Math.min(ampMax || 3, longL / bras)); _dir.copy(suivant).sub(_h).normalize(); suivant.copy(_h).addScaledVector(_dir, longL); };
    while (S.acc >= R_.pas) { S.acc -= R_.pas;
      let qChaine = null, lacet = 0;
      if (S.bassin && S.dos2) { const fv = (a) => a.v.clone().applyQuaternion(a.o.getWorldQuaternion(new T.Quaternion()).premultiply(gqi)); const fb = fv(S.bassin), fd = fv(S.dos2);
        lacet = Math.atan2(fb.x, fb.z) - Math.atan2(fd.x, fd.z); while (lacet > Math.PI) lacet -= 2 * Math.PI; while (lacet < -Math.PI) lacet += 2 * Math.PI; lacet = Math.max(-1.2, Math.min(1.2, lacet));
        S.avantDos = fd.setY(0).normalize(); }
      /* quand le bassin tourne par rapport au haut du dos, l'arriere du bassin glisse de cote : le bas de la cape penche de ce cote (bascule autour de l'axe
         avant du dos, repartie sur les 4 os) */
      const bascule = lacet && R_.suitBassin && S.avantDos ? -R_.suitBassin * Math.sin(lacet) : 0;
      /* TORSION (12/12/2026, « verifie encore, surtout Cra », Mathieu) : le buste de l'archer tourne de 45° par rapport aux hanches, toute la cape tournait avec lui et
         se voyait de chant, en aile. Chaque colonne de cote penche vers l'arriere ou l'avant (autour de l'axe lateral du dos), en sens contraire l'une de
         l'autre, d'autant plus bas qu'elle descend : le bas de la cape se remet derriere le bassin. R_.torsion : part de la rotation reprise (0 : rien). */
      const torsion = lacet && R_.torsion && S.avantDos ? R_.torsion * Math.sin(lacet) : 0, cote_ = torsion ? new T.Vector3(0, 1, 0).cross(S.avantDos).normalize() : null;
      S.joints.forEach((J) => {
        const b = J.b; b.parent.updateMatrixWorld(true); loc(b, _h);
        b.parent.getWorldQuaternion(_qp); _qp.premultiply(gqi);   // (rotation du parent, en repere du perso)
        _rest.copy(J.axe).applyQuaternion(_q.copy(_qp).multiply(J.repos)).normalize();   // (direction de repos)
        /* la direction de repos de toute la chaine (rotations de repos cumulees depuis le haut du dos) : les limites s'y rapportent, sinon 4 os a 17° chacun
           faisaient un pan a l'horizontale (4e relecture) */
        if (J.rang === 0 || !qChaine) qChaine = _qp.clone().multiply(J.repos); else qChaine.multiply(J.repos);
        const _restC = J.axe.clone().applyQuaternion(qChaine).normalize();
        if (bascule) { _rest.applyAxisAngle(S.avantDos, bascule / 4).normalize(); _restC.applyAxisAngle(S.avantDos, bascule * (J.rang + 1) / 4).normalize(); }
        if (torsion) { const col = /^cape_G/.test(b.name) ? 1 : /^cape_D/.test(b.name) ? -1 : 0; if (col) { _rest.applyAxisAngle(cote_, col * torsion / 4).normalize(); _restC.applyAxisAngle(cote_, col * torsion * (J.rang + 1) / 4).normalize(); } }
        _dos.copy(J.dosP).applyQuaternion(_qp).normalize();   // (l'arriere du corps, vu du parent)
        const longL = J.long * b.getWorldScale(_v).x / echelle;
        if (!J.bout) { J.bout = _h.clone().addScaledVector(_rest, longL); J.avant = J.bout.clone(); }
        const suivant = _c.copy(J.bout).add(_a.copy(J.bout).sub(J.avant).multiplyScalar(garde)).addScaledVector(_rest, R_.raideur * force * longL * 8).addScaledVector(grav, R_.gravite * force * longL * 8);
        _dir.copy(suivant).sub(_h).normalize(); suivant.copy(_h).addScaledVector(_dir, longL);
        /* matrice de l'os pour une direction donnee (en repere du perso) : pour placer ses points temoins */
        let contreObjet = false, touche = false;
        const ech = b.getWorldScale(_ms).x / echelle, matrice = () => { _mq.setFromUnitVectors(_rest, _md.copy(suivant).sub(_h).normalize()); _mq.multiply(_qp.clone().multiply(J.repos)); return _mo.compose(_h, _mq, _ms.set(ech, ech, ech)); };
        for (let it = 0; it < R_.passes; it++) {
          /* 1. pas de repli vers l'avant au-dela d'avantMax (rad) */
          { _d.copy(suivant).sub(_h).normalize(); const u = _n.copy(_dos).addScaledVector(_restC, -_dos.dot(_restC)); if (u.lengthSq() > 1e-8) { u.normalize(); const dr = _d.dot(_restC), du = _d.dot(u), mag = Math.hypot(dr, du), ang = Math.atan2(-du, dr);
              if (ang > R_.avantMax) { const lat = _a.copy(_d).addScaledVector(_restC, -dr).addScaledVector(u, -du); _d.copy(lat).addScaledVector(_restC, mag * Math.cos(R_.avantMax)).addScaledVector(u, -mag * Math.sin(R_.avantMax)).normalize(); suivant.copy(_h).addScaledVector(_d, longL); } } }
          /* 1 ter. peu de balancement de cote (coteMax) : en course la cape glissait d'un cote et son pan partait en dalle raide (relecture du 07/12) */
          { _d.copy(suivant).sub(_h).normalize(); const sd = _n.crossVectors(_restC, _dos); if (sd.lengthSq() > 1e-8) { sd.normalize(); const ds = _d.dot(sd), dr = _d.dot(_restC), ang = Math.atan2(ds, dr);
              if (Math.abs(ang) > R_.coteMax) { const reste = _a.copy(_d).addScaledVector(sd, -ds).addScaledVector(_restC, -dr), mag = Math.hypot(ds, dr), cible = Math.sign(ang) * R_.coteMax;
                _d.copy(reste).addScaledVector(_restC, mag * Math.cos(cible)).addScaledVector(sd, mag * Math.sin(cible)).normalize(); suivant.copy(_h).addScaledVector(_d, longL); } } }
          /* 1 bis. jamais plus de coneMax (rad) de sa direction de repos, de tous cotes (pas de pan a l'horizontale) */
          { _d.copy(suivant).sub(_h).normalize(); const c = _d.dot(_restC); if (c < Math.cos(R_.coneMax)) { const per = _a.copy(_d).addScaledVector(_restC, -c); if (per.lengthSq() > 1e-10) { per.normalize(); _d.copy(_restC).multiplyScalar(Math.cos(R_.coneMax)).addScaledVector(per, Math.sin(R_.coneMax)); suivant.copy(_h).addScaledVector(_d, longL); } } }
          /* 2. les membres et le tronc : l'os entier (segment) */
          caps.forEach((c) => { const s = prochesSegments(_h, suivant, c.a, c.b, _d, _v); if (s < 0.1) return; const dd = _d.distanceTo(_v), rr = c.r + rb; if (dd < rr && dd > 1e-9) { touche = true; const n = _n.copy(_d).sub(_v).divideScalar(dd); pousser(suivant, _d.clone(), n, (rr - dd) / s * Math.min(1, s), longL); } });
          /* 3. le tissu (points temoins) contre les membres et les objets du dos */
          if (J.temoins.length && R_.temoins !== false) { const M = matrice();
            J.temoins.forEach((t) => { const P = _P.copy(t).applyMatrix4(M);
              caps.forEach((c) => { if (c.tronc || (c.bras && !c.avantBras)) return; const ab = _v.copy(c.b).sub(c.a), tt = Math.min(1, Math.max(0, _a.copy(P).sub(c.a).dot(ab) / Math.max(1e-9, ab.lengthSq()))), Q = _a.copy(c.a).addScaledVector(ab, tt), dd = P.distanceTo(Q), rr = c.r + rb;
                if (dd < rr && dd > 1e-9) { touche = true; pousser(suivant, P.clone(), _n.copy(P).sub(Q).divideScalar(dd).clone(), rr - dd, longL); P.copy(t).applyMatrix4(matrice()); } });
              objs.forEach((o) => { const pl = _a.copy(P).applyMatrix4(o.mi), h = pl.dot(o.bas), k = Math.floor((h - o.h0) / o.tr); if (k < -1 || k > o.n) return;
                /* (seulement dans la largeur de l'objet a cette hauteur, plus 3 cm : retenir toute la largeur ecrasait la cape du Iop contre son dos et l'aplatissait
                   en plateau aux hanches, sous la pointe de l'epee) */
                const l = pl.dot(o.cote), ml = 0.03 * echelle / o.k; let f = Infinity; for (let q = k - 1; q <= k + 1; q++) if (q >= 0 && q < o.n && l > o.lmin[q] - ml && l < o.lmax[q] + ml) f = Math.min(f, o.face[q]); if (f === Infinity) return;
                const ex = pl.dot(o.dos) - (f - marge * echelle / o.k); if (ex <= 0) return;
                const n = _n.copy(o.dos).negate().transformDirection(o.m).clone(); pousser(suivant, P.clone(), n, ex * o.k / echelle, longL, R_.ampObjet); contreObjet = true; P.copy(t).applyMatrix4(matrice()); }); }); }
        }
        /* (13/12/2026, « la cape vampire vibre aussi sur Cra », Mathieu) : le tissu retenu par le carquois et repousse par la jambe sautait d'une image a l'autre
           entre deux places (Ecorce, Wabbit, Bouftou, vampire). Quand un objet du dos le retient, il ne fait que 20 % du chemin vers sa nouvelle place, et la poussee de l'objet
           n'est plus amplifiee (bras de levier, ampObjet 1 au lieu de 3) : l'aller-retour s'eteint. Grille d'essais sur les deux Cra : amorti 0 / 0,5 / 0,8 et
           poussee 3 / 1 ; 0,8 et 1 : vampire de 1,6 a 0,01° par image, Ecorce 0,4 a 0,01, Bouftou 0,8 a 0,07, Wabbit 4,6 a 0,4 (RESSORT.amorti 0 et ampObjet 3 : l'ancien) */
        if ((contreObjet && R_.amorti) || (touche && R_.amortiTout)) { suivant.lerp(J.bout, contreObjet ? R_.amorti : R_.amortiTout); _dir.copy(suivant).sub(_h).normalize(); suivant.copy(_h).addScaledVector(_dir, longL); }
        /* (24/12/2026, relecture des capes) : en course et pendant les coups, le bas de la cape de l'Osa femme sautait de 30 a 70 degres en une image quand la jambe le croisait.
           Le tissu ne tourne plus par rapport a son parent de plus de R_.vitesse (rad par 1/60 s) : il s'ecarte en deux ou trois images au lieu de sauter. */
        if (R_.vitesse && J.local) { const av = J.local.clone().applyQuaternion(_qp).normalize(); _dir.copy(suivant).sub(_h).normalize(); const an = av.angleTo(_dir), mx = R_.vitesse * k60; if (an > mx) { _q.setFromUnitVectors(av, _dir); _dir.copy(av).applyQuaternion(new T.Quaternion().slerp(_q, mx / an)).normalize(); suivant.copy(_h).addScaledVector(_dir, longL); } }
        if (R_.vitesse) J.local = (J.local || new T.Vector3()).copy(suivant).sub(_h).normalize().applyQuaternion(_qp.clone().invert());
        J.avant.copy(J.bout); J.bout.copy(suivant);
        /* la rotation de l'os : celle qui amene sa direction de repos sur la direction simulee */
        _dir.copy(suivant).sub(_h).normalize(); _q.setFromUnitVectors(_rest, _dir); const monde = _q.multiply(_qp.clone().multiply(J.repos)); b.quaternion.copy(_qp.clone().invert().multiply(monde)); b.updateMatrixWorld(true);
      });
    }
  }
  /* pour les poses figees (planches) : laisser la cape se poser */
  function poser(G, secondes) { if (G.userData.ressorts) { G.userData.ressorts.joints.forEach((J) => { J.bout = null; J.local = null; }); G.userData.ressorts.acc = 0; } const n = Math.round((secondes || 1.5) * 60); for (let i = 0; i < n; i++) ressorts(G, 1 / 60); }
  return { charger, porter, retirer, maj, grefferOs, ressorts, poser, RESSORT, sansCol };
})();
