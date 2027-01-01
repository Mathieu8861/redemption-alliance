'use strict';
/* ===================== MODELES BLENDER (rendu toon, contour, vent) ===================== */
/* LES POIDS COMPRIMES (26/12/2026) : les modeles alleges rangent leurs poids d'os sur 0 a 255 (attribut « normalized »). La carte graphique les ramene entre 0 et 1, mais pas boneTransform de
   three r128 : le sommet mesure partait 255 fois trop loin, les capsules du corps devenaient geantes et toutes les capes se relevaient en combat (l'arene est loin du centre du monde) */
{ const bt0 = T.SkinnedMesh.prototype.boneTransform, p = new T.Vector3(), q = new T.Vector3(), M = new T.Matrix4();
  T.SkinnedMesh.prototype.boneTransform = function (i, v) { const G = this.geometry.attributes, W = G.skinWeight; if (!W || !W.normalized) return bt0.call(this, i, v);
    const S = this.skeleton, L = [W.getX(i), W.getY(i), W.getZ(i), W.getW(i)], J = [G.skinIndex.getX(i), G.skinIndex.getY(i), G.skinIndex.getZ(i), G.skinIndex.getW(i)], t = L[0] + L[1] + L[2] + L[3] || 1; p.fromBufferAttribute(G.position, i).applyMatrix4(this.bindMatrix); v.set(0, 0, 0);
    for (let k = 0; k < 4; k++) if (L[k]) { M.multiplyMatrices(S.bones[J[k]].matrixWorld, S.boneInverses[J[k]]); v.addScaledVector(q.copy(p).applyMatrix4(M), L[k] / t); }
    return v.applyMatrix4(this.bindMatrixInverse); }; }
const vent = creerVent(T, { sol: 0, plafond: 1.3 });
const toon = (c, sp) => { const m = new T.MeshToonMaterial({ color: c, gradientMap: grad }); return sp != null ? vent.materiau(m, sp) : m; };
/* le contour : la face arriere, soit agrandie depuis le centre de l'objet (pieces separees), soit poussee le long des normales (pieces assemblees) */
const contours = {};
function contourMat(ep, sp, origine) {
  const k = ep + '|' + sp + '|' + !!origine; if (contours[k]) return contours[k];
  const m = new T.MeshBasicMaterial({ color: '#3a2b1f', side: T.BackSide });
  const pousser = (sh) => { if (ep) sh.vertexShader = sh.vertexShader.replace('#include <begin_vertex>', '#include <begin_vertex>\ntransformed += normalize(normal) * ' + ep.toFixed(4) + ';'); };
  if (sp != null) { vent.materiau(m, sp, origine); const f = m.onBeforeCompile; m.onBeforeCompile = (sh) => { f(sh); pousser(sh); }; } else m.onBeforeCompile = pousser;
  m.customProgramCacheKey = () => 'contour' + k; m.visible = typeof GRAPH === 'undefined' || GRAPH.contours !== false; m.userData.contour = { ep, sp, origine: !!origine }; return (contours[k] = m);
}
/* l'eau de l'ile : des bandes claires descendent la cascade, des rides s'ecartent sur la mare (periodique sur 6 s) */
const MARE = [9.1, 6.1];
function eauAnimee(m) {
  m.onBeforeCompile = (sh) => {
    sh.uniforms.uTemps = vent.temps;
    sh.vertexShader = 'varying vec3 vEauWp; varying vec3 vEauN;\n' + sh.vertexShader.replace('#include <project_vertex>', '#include <project_vertex>\nvEauWp = (modelMatrix * vec4(transformed, 1.0)).xyz; vEauN = normalize(mat3(modelMatrix) * objectNormal);');
    sh.fragmentShader = 'uniform float uTemps; varying vec3 vEauWp; varying vec3 vEauN;\n' + sh.fragmentShader.replace('#include <dithering_fragment>', [
      '#include <dithering_fragment>',
      'float vertical = 1.0 - abs(vEauN.y);',
      'float chute = smoothstep(0.55, 1.0, sin(vEauWp.y * 4.0 + uTemps * 8.37758 + sin(vEauWp.x * 3.0) * 1.5));',
      'float rides = smoothstep(0.82, 1.0, sin(length(vEauWp.xz - vec2(' + MARE[0].toFixed(2) + ', ' + MARE[1].toFixed(2) + ')) * 9.0 - uTemps * 4.18879));',
      'gl_FragColor.rgb = mix(gl_FragColor.rgb, vec3(0.93, 0.98, 1.0), vertical > 0.5 ? chute * 0.5 : rides * 0.3);'
    ].join('\n'));
  };
  m.customProgramCacheKey = () => 'eau';
}
const SOUPLE_ILE = { herbe: 1, tige: 1, feuille: 1, brin: 1, pousse: 1, fleur: 1, fleurs: 0.15, tronc: 0.12, branche: 0.12, noeud: 0.12, feuillage: 0.12, feuillageClair: 0.12, feuillageSombre: 0.12, etage: 0.12, cime: 0.12, pomme: 0.12, pommeReflet: 0.12 };
const SOUPLE_CULTURES = { tige: 1, epi: 1, barbe: 1, feuille: 1, brin: 1, pousse: 1, grain: 1, fleur: 1, capsule: 1, liane: 0.1, feuille_houblon: 0.1, cone: 0.1,
  /* le bananier (05/11/2026, « des qu'il y a du vent, le truc qui brille est decale par rapport a l'arbre », Mathieu) : la meme souplesse partout et une seule origine
     (blender/cultures4.py, PlanteBloc), il plie d'un bloc depuis le pied ; avant, feuilles a 1, nervures et tronc immobiles, chaque couleur a son rythme */
  ban_tronc: 0.35, ban_tige: 0.35, ban_feuille: 0.35, ban_nervure: 0.35, ban_fruit: 0.35, ban_bout: 0.35, ban_point: 0.35, ban_fleur: 0.35 };
const SC_ILE = new Set(['pierre_fond', 'terre_dessous', 'feuillageClair', 'feuillageSombre', 'pommeReflet', 'ecume_filet', 'nenuphar', 'galet', 'barbe', 'pousse', 'herbe', 'caillou', 'reflet', 'joint', 'fleur', 'tige', 'champi_point', 'petale', 'ecume']);
const SC_PERSO = new Set(['peinture', 'muscle', 'cicatrice', 'paupiere', 'croc', 'anneau_barbe', 'reflet', 'pupille', 'iris', 'joue', 'sourcil', 'bouche', 'croix_v', 'croix_h', 'boucle_trou', 'paille_nervure', 'paille_brin', 'gorge', 'clou']);
const SC_BATI = new Set(['craie', 'graine', 'fil', 'carreau', 'grillage', 'feu', 'flamme', 'lueur', 'etincelle', 'visage', 'joue', 'plume', 'tache', 'oeil', 'tige', 'epi', 'maille', 'tressage', 'clou', 'caisse_fond', 'chaume_rang', 'ligature', 'brin', 'fleur', 'vitre', 'lanterne', 'buche_bout', 'botte_bout', 'tonneau_dessus',
  'corde_tour', 'douelle', 'lierre', 'grain_ble', 'trou', 'paille', 'barbe', 'kama_cran', 'kama_motif', 'couture', 'pousse', 'trou_serrure', 'rivet', 'reflet', 'eau']);
const SC_CULT = new Set(['barbe', 'pousse', 'ficelle', 'brin']);
const SC_MONSTRES = new Set(['griffe', 'joue', 'gorge', 'bec_coin', 'pupille', 'reflet', 'iris', 'point_front', 'aile_coeur', 'fissure', 'dent', 'gueule', 'narine', 'orbite', 'gravure', 'lame_fil', 'bouche', 'sourcil', 'flamme_coeur', 'couronne_rouge', 'gemme', 'phalange']);
const SANS_OMBRE = new Set(['cone', 'cone_bord', 'paille_nervure', 'paille_brin', 'eau', 'ecume', 'fumee', 'ecume_filet']);
const BRILLE = new Set(['feu', 'flamme', 'lueur', 'etincelle', 'lanterne']);
const VITRES = new Set(['vitre', 'fenetre', 'oeil_vitre', 'lampe_verre']); /* (les fenetres et les verres de lampe des batiments : leur matiere reste a part, marquee userData.vitre, pour s'eclairer la nuit ; 14i-nuit.js, 11/11/2026) */
/* o : { normales: epaisseur du contour pousse, echelle: epaisseur du contour agrandi, souple: souplesses au vent, sansContour, eauIle, centre } */
/* centre (02/11/2026, « l'ombre collee a l'arbre ca fait bizarre », Mathieu) : le contour agrandi l'etait autour de l'origine de la piece. Les pieces de l'ile
   et des decorations (blender/iles.py, deco.py) ont leur origine au centre de la scene Blender, a plusieurs metres : leur contour glissait d'autant sur le
   cote (l'arbre rond, fait a 20 m du centre, trainait une tache brune de 24 cm a sa droite). Il s'agrandit maintenant autour du milieu de la piece */
/* (25/12/2026, Mathieu : « on avait pas dit qu'on arretait les contours noirs partout ? ») les vivants (monstres, betes, gardiens, marchands) n'ont plus de
   contour ; les batiments, le decor et les cultures gardent le leur. Un vivant se reconnait a sa liste de pieces (SC_MONSTRES et ses suites, SC_PERSO). */
const sansTraitVivant = () => window.MONSTRES_SANS_CONTOUR !== false, SC_VIVANTS = new Set();
function versToon(g, o) {
  if (SANS_TRAIT_DECOR || (o.sansContour && SC_VIVANTS.has(o.sansContour) && sansTraitVivant())) o = Object.assign({}, o, { sansTrait: true });
  const ajouts = [], retirer = [];
  g.traverse((m) => {
    if (!m.isMesh) return;
    const nom = m.name.replace(/\.?\d+$/, '').replace(/_\d+$/, '');
    if (nom === 'terre_battue') { retirer.push(m); return; }
    const sp = o.souple ? o.souple[nom] : undefined;
    const c = m.material.color ? m.material.color.clone().convertLinearToSRGB() : new T.Color('#ffffff');
    if (o.douce) { const h = {}; c.getHSL(h); if (h.h > 0.17 && h.h < 0.45 && h.s > 0.35) c.setHSL(h.h, h.s * 0.7, h.l * 0.93); } /* le vert de l'ile, moins flashy (retour de Mathieu) */
    if (nom.startsWith('lumiere') || (BRILLE.has(nom) && !o.eauIle)) { /* sur l'ile, 'lanterne' est la lanterne de pierre : elle reste en pierre */ m.material = new T.MeshBasicMaterial({ color: nom === 'lanterne' ? '#ffe08a' : c }); m.castShadow = false; return; }
    if (nom === 'eau' && !o.eauIle) { m.material = new T.MeshBasicMaterial({ color: '#86ecbd' }); m.castShadow = false; return; }
    if (nom === 'reflet' && !o.eauIle && o.sansContour === SC_BATI) { m.material = new T.MeshBasicMaterial({ color: '#dcfff0' }); return; }
    if (o.textures && nom === 'calotte' && !m.material.map) { m.visible = false; m.castShadow = false; m.userData.gabarit = true; return; } /* (le gabarit invisible d'une coiffe generee : le jeu le mesure pour la caler, on ne le voit pas) */
    if (o.textures && m.material.map) { const map = m.material.map; map.encoding = T.LinearEncoding; map.needsUpdate = true; m.material = new T.MeshToonMaterial({ color: '#ffffff', map, gradientMap: grad, side: T.DoubleSide }); m.castShadow = true; m.receiveShadow = true; } /* (o.textures : une piece generee en 3D d'apres un dessin garde son image, comme les monstres ; les panoplies du palier 11, 21/11/2026) */
    else m.material = toon(c, sp); m.castShadow = !SANS_OMBRE.has(nom); m.receiveShadow = true; m.userData.souple = sp;
    if (VITRES.has(nom) && sp == null) { m.material = m.material.clone(); m.material.userData.vitre = true; }
    if (sp != null) m.customDepthMaterial = vent.ombre(sp);
    if (nom === 'eau') { m.material.transparent = true; m.material.opacity = 0.85; eauAnimee(m.material); return; }
    if (!o.sansTrait && !(o.sansContour && o.sansContour.has(nom)) && !(o.textures && m.material.map)) { const k = new T.Mesh(m.geometry, contourMat(o.normales || 0, sp)); k.userData.ep = o.normales || 0; if (o.echelle) { k.scale.setScalar(1 + o.echelle); if (o.centre) { if (!m.geometry.boundingBox) m.geometry.computeBoundingBox(); m.geometry.boundingBox.getCenter(k.position).multiplyScalar(-o.echelle); } } ajouts.push([m, k]); }
  });
  retirer.forEach((m) => m.parent.remove(m));
  ajouts.forEach(([m, k]) => m.add(k)); return g;
}
/* ---------- fusion : les milliers de petits morceaux immobiles d'un modele deviennent quelques gros objets, un par materiau
   (l'ile seule faisait pres de 8 000 appels de dessin). Le vent garde le rythme de chaque morceau (attribut aOrigine),
   les touffes d'une case de jeu restent a part (on les cache quand on laboure), et parNom garde les noms (terre des parcelles). ---------- */
/* LES NORMALES EN 8 BITS (27/11/2026, la memoire : « on peut continuer a alleger », Mathieu) : les normales (la direction de chaque sommet, pour la lumiere et le
   contour) pesaient autant que les positions, 47 Mo sur 134 de geometries, en nombres a virgule de 32 bits ; une direction tient dans 3 octets (-127 a 127,
   « normalized » : la carte graphique les relit entre -1 et 1). Tout ce qui sort d'une fusion (l'ile, les batiments, les cultures, les decors, le perso soude)
   les range ainsi : 4 fois moins de place, en memoire et sur la carte graphique. Les fusions relisent les normales en les renormalisant (peu importe leur
   longueur) ; les deux fonctions de Three qui ECRIVENT dans les normales (computeVertexNormals, applyMatrix4 : translate, rotate, scale) les remettent d'abord
   en nombres a virgule (sinon elles y ecriraient des 0 et des 1). */
const NORMALES_8 = true;
const tableauNormales = (n) => (NORMALES_8 ? new Int8Array(n) : new Float32Array(n)), KN = NORMALES_8 ? 127 : 1, attributNormales = (nor) => new T.BufferAttribute(nor, 3, NORMALES_8);
{ const enFlottant = (g) => { const N = g.attributes && g.attributes.normal; if (!N || !N.array || N.array instanceof Float32Array) return; const a = new Float32Array(N.count * 3), k = N.normalized ? 1 / 127 : 1; for (let i = 0; i < a.length; i++) a[i] = N.array[i] * k; g.setAttribute('normal', new T.BufferAttribute(a, 3)); };
  const cvn = T.BufferGeometry.prototype.computeVertexNormals; T.BufferGeometry.prototype.computeVertexNormals = function () { enFlottant(this); return cvn.apply(this, arguments); };
  const am4 = T.BufferGeometry.prototype.applyMatrix4; T.BufferGeometry.prototype.applyMatrix4 = function () { enFlottant(this); return am4.apply(this, arguments); }; }
/* LES POSITIONS EN 16 BITS (27/11/2026, « la 47 Mo, plus delicat : vas-y, fais-le, on verra ce que ca donne », Mathieu) : apres les normales, les positions
   des modeles fusionnes (37 Mo sur 40) : des nombres a virgule de 32 bits, 12 octets par sommet. Une fusion les range en entiers de 16 bits, 6 octets, au pas
   de 1/512 (2 mm pour une case de 2 de cote, jusqu'a 64 de chaque cote ; la plus grande piece du jeu fait 31,6), et le maillage fusionne porte l'echelle 1/512 :
   tout ce qui passe par sa matrice (le dessin, les clics, les boites, les ombres, le vent, calcule dans le repere du monde, les autres fusions) voit les memes
   positions qu'avant. Seul le contour pousse ses sommets dans le repere de la piece : sa matiere prend une epaisseur multipliee d'autant (contourMat). Ne sont
   PAS ranges ainsi : les pieces a peau (pattes), les matieres a effet propre (l'eau, qui lit les positions dans son shader), une piece trop grande pour le pas.
   POSITIONS_16 = false : tout redevient comme avant. */
const POSITIONS_16 = true, PAS_POS = 1 / 512;
function fusionGeo(liste, inv, avecOrigine, pas, teintes) {
  let nv = 0, ni = 0; liste.forEach(({ m }) => { const g = m.geometry; nv += g.attributes.position.count; ni += g.index ? g.index.count : g.attributes.position.count; });
  const pos = new Float32Array(nv * 3), nor = tableauNormales(nv * 3), org = avecOrigine ? new Float32Array(nv * 3) : null, cou = teintes ? new Uint8Array(nv * 3) : null, /* (la couleur de chaque piece, sur ses sommets : fusion a teintes, 01/12/2026) */ idx = nv > 65535 ? new Uint32Array(ni) : new Uint16Array(ni);
  let ov = 0, oi = 0; const v = new T.Vector3(), mt = new T.Matrix4(), nm = new T.Matrix3(), o = new T.Vector3();
  liste.forEach(({ m, porteur }) => {
    mt.multiplyMatrices(inv, m.matrixWorld); nm.getNormalMatrix(mt); const g = m.geometry, P = g.attributes.position, N = g.attributes.normal;
    if (org) o.setFromMatrixPosition(porteur.matrixWorld).applyMatrix4(inv);
    const cM = cou && m.material.color ? m.material.color : null, cr = cM ? Math.round(cM.r * 255) : 255, cg = cM ? Math.round(cM.g * 255) : 255, cb = cM ? Math.round(cM.b * 255) : 255;
    for (let i = 0; i < P.count; i++) {
      v.fromBufferAttribute(P, i).applyMatrix4(mt); const q = (ov + i) * 3; pos[q] = v.x; pos[q + 1] = v.y; pos[q + 2] = v.z;
      if (N) { v.fromBufferAttribute(N, i).applyMatrix3(nm).normalize(); nor[q] = Math.round(v.x * KN); nor[q + 1] = Math.round(v.y * KN); nor[q + 2] = Math.round(v.z * KN); }
      if (org) { org[q] = o.x; org[q + 1] = o.y; org[q + 2] = o.z; }
      if (cou) { cou[q] = cr; cou[q + 1] = cg; cou[q + 2] = cb; }
    }
    /* « pourquoi une partie de la tete du Bouftou est toute noire ? » (Mathieu, 12/10/2026) : une piece faite en miroir (echelle negative, l'oreille
       ou la meche de l'autre cote) a ses triangles a l'envers une fois « cuite » dans la fusion ; Three les retournait tout seul sur la piece
       d'origine, pas ici, donc la piece ne s'affichait plus et son contour noir passait devant. On les retourne. */
    const miroir = mt.determinant() < 0, nb = g.index ? g.index.count : P.count, id = (i) => (g.index ? g.index.getX(i) : i) + ov;
    for (let i = 0; i < nb; i += 3) { idx[oi + i] = id(i); idx[oi + i + 1] = id(miroir ? i + 2 : i + 1); idx[oi + i + 2] = id(miroir ? i + 1 : i + 2); }
    ov += P.count; oi += g.index ? g.index.count : P.count;
  });
  const geo = new T.BufferGeometry(); let pos16 = null;
  if (pas) { let mx = 0; for (let i = 0; i < pos.length; i++) { const a = pos[i] < 0 ? -pos[i] : pos[i]; if (a > mx) mx = a; } if (mx / pas < 32760) { pos16 = new Int16Array(pos.length); for (let i = 0; i < pos.length; i++) pos16[i] = Math.round(pos[i] / pas); geo.userData.pas = pas; } }
  geo.setAttribute('position', new T.BufferAttribute(pos16 || pos, 3)); geo.setAttribute('normal', attributNormales(nor));
  if (org) geo.setAttribute('aOrigine', new T.BufferAttribute(org, 3)); if (cou) geo.setAttribute('color', new T.BufferAttribute(cou, 3, true)); geo.setIndex(new T.BufferAttribute(idx, 1)); geo.computeBoundingSphere(); geo.computeBoundingBox(); return geo;
}
/* un Bouftou fusionne, pattes comprises : ses 4 pattes deviennent un seul maillage anime par 8 os (une hanche et un genou chacune), une couleur
   par maillage (pattes, sabots, contour), soit 3 dessins au lieu de 24 ; le corps se fusionne comme avant */
/* COPIER UN MODELE ARTICULE (16/10/2026) : clone() partage le squelette du modele ; ici, chaque os de la copie est retrouve par sa place dans l'arbre
   (les os des pattes n'ont pas de nom) et les maillages a peau sont lies a ces nouveaux os. userData.pattes pointe vers les os de la copie. */
function clonerArticule(g0) {
  const ud = g0.userData; g0.userData = {}; const g = g0.clone(true); g0.userData = ud; /* (clone recopie userData en JSON : pas les os) */
  const a = [], b = []; g0.traverse((o) => a.push(o)); g.traverse((o) => b.push(o)); const lien = new Map(a.map((o, i) => [o, b[i]]));
  b.forEach((o, i) => { if (!o.isSkinnedMesh) return; const s = a[i].skeleton; o.bind(new T.Skeleton(s.bones.map((x) => lien.get(x)), s.boneInverses.map((x) => x.clone())), a[i].bindMatrix); });
  g.userData = Object.assign({}, ud, ud.pattes ? { pattes: ud.pattes.map((p) => ({ hanche: lien.get(p.hanche), genou: lien.get(p.genou) })) } : {}); return g;
}
/* un gabarit fabrique une fois, partage (jeter ne le libere jamais), puis copie a chaque usage */
const GABARITS = {};
const copieGabarit = (nom, fabriquer) => clonerArticule(GABARITS[nom] || (GABARITS[nom] = partagerGabarit(fabriquer())));
const partagerGabarit = (g) => { partager(g); return g; };
function sansFaceArriere(g) { const L = []; g.traverse((m) => { if (m.isMesh && m.material && m.material.side === T.BackSide && !m.material.transparent) L.push(m); }); L.forEach((m) => m.parent.remove(m)); return g; } /* (retire les contours deja poses d'un vivant, 25/12/2026) */
function fusionnerBouftou(g) { if (sansTraitVivant()) sansFaceArriere(g); souderPattes(g); return fusionner(g); }
function souderPattes(g) {
  const P = g.userData.pattes; if (!P || !P.length || P[0].hanche.isBone) return;
  g.updateMatrixWorld(true); const inv = new T.Matrix4().copy(g.matrixWorld).invert();
  const boite = new T.Group(); boite.name = 'pattes'; boite.userData.articule = true; g.add(boite);
  const os = [], paquets = new Map();
  P.forEach((p, i) => {
    const h = new T.Bone(), k = new T.Bone(); h.position.copy(p.hanche.position); k.position.copy(p.genou.position); h.add(k); boite.add(h); os.push(h, k);
    [[p.hanche, 2 * i], [p.genou, 2 * i + 1]].forEach(([grp, b]) => grp.traverse((m) => {
      if (!m.isMesh) return; for (let x = m.parent; x && x !== grp; x = x.parent) if (x.userData.articule) return; /* (les pieces du genou se comptent avec le genou) */
      const cle = m.material === CONTOUR ? 'contour' : m.material.color.getHexString(); if (!paquets.has(cle)) paquets.set(cle, { M: m.material, pieces: [] }); paquets.get(cle).pieces.push({ m, b });
    }));
  });
  g.updateMatrixWorld(true); const squelette = new T.Skeleton(os), mt = new T.Matrix4(), nm = new T.Matrix3(), v = new T.Vector3();
  paquets.forEach(({ M, pieces }) => {
    let nv = 0, ni = 0; pieces.forEach(({ m }) => { const G = m.geometry; nv += G.attributes.position.count; ni += G.index ? G.index.count : G.attributes.position.count; });
    const pos = new Float32Array(nv * 3), nor = tableauNormales(nv * 3), si = new Uint16Array(nv * 4), sw = new Float32Array(nv * 4), idx = nv > 65535 ? new Uint32Array(ni) : new Uint16Array(ni);
    let ov = 0, oi = 0;
    pieces.forEach(({ m, b }) => {
      mt.multiplyMatrices(inv, m.matrixWorld); nm.getNormalMatrix(mt); const G = m.geometry, Pp = G.attributes.position, N = G.attributes.normal;
      for (let i = 0; i < Pp.count; i++) { const q = (ov + i) * 3; v.fromBufferAttribute(Pp, i).applyMatrix4(mt); pos[q] = v.x; pos[q + 1] = v.y; pos[q + 2] = v.z; v.fromBufferAttribute(N, i).applyMatrix3(nm).normalize(); nor[q] = Math.round(v.x * KN); nor[q + 1] = Math.round(v.y * KN); nor[q + 2] = Math.round(v.z * KN); si[(ov + i) * 4] = b; sw[(ov + i) * 4] = 1; }
      const nb = G.index ? G.index.count : Pp.count; for (let i = 0; i < nb; i++) idx[oi + i] = (G.index ? G.index.getX(i) : i) + ov;
      ov += Pp.count; oi += nb;
    });
    const geo = new T.BufferGeometry(); geo.setAttribute('position', new T.BufferAttribute(pos, 3)); geo.setAttribute('normal', attributNormales(nor));
    geo.setAttribute('skinIndex', new T.Uint16BufferAttribute(si, 4)); geo.setAttribute('skinWeight', new T.Float32BufferAttribute(sw, 4)); geo.setIndex(new T.BufferAttribute(idx, 1));
    const M2 = M.clone(); M2.skinning = true; const sm = new T.SkinnedMesh(geo, M2); sm.name = 'patte'; sm.castShadow = M !== CONTOUR; sm.receiveShadow = M !== CONTOUR; boite.add(sm);
    sm.updateMatrixWorld(true); sm.bind(squelette, sm.matrixWorld);
  });
  P.forEach((p) => { if (p.hanche.parent) p.hanche.parent.remove(p.hanche); });
  g.userData.pattes = P.map((_, i) => ({ hanche: os[2 * i], genou: os[2 * i + 1] }));
}
/* l'interrupteur de la fusion a teintes : a l'essai par l'adresse (?teintes=1 ou =0), puis pour tous quand les images avant / apres sont identiques partout.
   ALLUME POUR TOUS le 01/12/2026 (« Mise a jour d'abord », Mathieu : la mise a jour globale du chantier fluidite) ; ?teintes=0 dans l'adresse le coupe, pour comparer ou depanner */
const TEINTES_TOUT = (() => { try { return new URLSearchParams(location.search).get('teintes') !== '0'; } catch (e) { return true; } })();
/* l'interrupteur des modeles alleges (01/12/2026, chantier fluidite : la carte graphique dessinait 3,15 millions de triangles par image sur une grande ferme, dont
   1,1 million pour 32 champs de Lotus) : les memes formes avec moins de facettes, dans des fichiers a part (suffixe -allege). A l'essai par l'adresse (?allege=1),
   puis pour tous quand Mathieu a valide les images avant / apres. Le chargeur (plus bas) remplace de lui-meme chaque fichier de FICHIERS_ALLEGES par sa version
   allegee : cultures6 (blender/cultures6.py avec CULTURES_LEGER=1), les Gelees et le Tofu (blender/alleger2.py, noms en -allege). */
const MODELES_ALLEGES = (() => { try { return new URLSearchParams(location.search).get('allege') !== '0'; } catch (e) { return true; } })(); /* (ALLUME POUR TOUS le 01/12/2026, planches validees par Mathieu : « ouais tres bien » ; ?allege=0 : les modeles d'avant) */
/* LES MODELES DE LA FERME PLUS FINS (29/12/2026, « reduire autant qu'on peut le cout en triangles des elements », Mathieu) : X.glb est remplace par X-fin.glb, le meme modele sans les triangles qui ne se
   voient pas (aucun point ne bouge de plus de 0,005 unite, un demi-point d'ecran au plus fort zoom ; outils/alleger-maillages.py --ferme). ?allege=1 : ceux d'avant le 29/12 ; ?allege=0 : les tout premiers.
   Un modele refait : relancer l'outil sur son nom et changer VERSION_FINS, ou retirer son nom d'ici */
const VERSION_FINS = '20261229h', FICHIERS_FINS = new Set(/[?&]allege=[01]\b/.test(location.search) ? [] : ['geliere5', 'geliere-niveaux', 'etal-niveaux-v2', 'etal-niveaux', 'etal6', 'puits6', 'puits7', 'puits-niveaux', 'granges-niveaux', 'voliere-niveaux', 'enclos6', 'enclos-modules',
  'tour-filet-pistes', 'forgemagie2-niv2', 'eveil-concasseur', 'objets', 'batiments', 'mangeoire-tofu', 'coin_jeu', 'cultures', 'cultures2', 'cultures3', 'cultures4', 'cultures5', 'cultures6', 'cultures7', 'ble-planche', 'deco', 'gelees-cubes', 'enutrof-femme', 'grenouille-couvee-c', 'sphere-couvee-eclose-c',
  'f-route_pavee_a', 'f-fleurs_a', 'f-champignons_a', 'f-fontaine', 'f-lanterne_pied', 'f-lanterne_sol', 'f-lanterne_uv', 'f-lanterne', 'f-torche', 'f-banc', 'f-foin', 'f-cloture', 'f-banniere', 'f-statue_gelee', 'f-rocher_a', 'f-gros_rocher_a']);
const adresseFine = (url) => (FICHIERS_FINS.size ? url.replace(/([^/?]+)\.glb\?v=20\d{6}[a-z][-\w]*$/, (m, f) => (FICHIERS_FINS.has(f) ? f + '-fin.glb?v=' + VERSION_FINS : m)) : url);
const FICHIERS_ALLEGES = new Set(['cultures6.glb', 'gelees-cubes.glb', 'monstres.glb', 'deco.glb', 'enutrof-femme.glb' /* (la marchande de l'etal : sans ses 11 mouvements jamais joues ni les attributs de fabrication, texture a 1024 comme au chargement, 27/12/2026) */]); /* (deco.glb, 27/12/2026 : une dalle de la route pavee faisait 40 380 triangles avec son contour, 13 544 maintenant, la meme image ; blender/alleger2.py) */
function fusionner(racine, o) {
  o = Object.assign({}, o || {}); if (o.teintes == null) o.teintes = TEINTES_TOUT; racine.updateMatrixWorld(true); const inv = new T.Matrix4().copy(racine.matrixWorld).invert();
  const base = (x) => ((x && x.name) || '').replace(/\.?\d+$/, '').replace(/_\d+$/, ''), paquets = new Map(), porteurs = new Set();
  const articule = (m) => { for (let x = m.parent; x && x !== racine; x = x.parent) if (x.userData && x.userData.articule) return true; return false; }; /* (une patte de Bouftou : elle bouge, on ne la soude pas au corps) */
  racine.traverse((m) => {
    if (!m.isMesh || articule(m) || (o.garder && o.garder(m))) return;
    if (m.userData.gabarit || m.material.map || (m.material.side === T.BackSide && m.parent && m.parent.isMesh && m.parent.material && m.parent.material.map)) return; /* (le gabarit cache d'une coiffe generee reste cache, la fusion le rendait visible en noir ; une piece texturee et son contour restent a part : la fusion ne garde pas les coordonnees de texture, la piece sortait d'une seule couleur ; les panoplies du palier 11, 21/11/2026) */
    /* (garder : ce qui s'anime seul reste a part, l'eau et les drapeaux du Casino, 07/11/2026) */
    const contour = m.material.side === T.BackSide, porteur = contour && m.parent && m.parent.isMesh ? m.parent : m; /* un contour de maille() (frere de sa piece) se fusionne seul */
    const M = m.material, sp = porteur.userData.souple; /* meme apparence = meme paquet (chaque morceau avait son propre exemplaire de materiau) */
    const unie = !!o.teintes && !contour && M.isMeshToonMaterial && !M.transparent && M.opacity === 1 && !M.vertexColors && !M.emissiveMap && M.emissive.getHex() === 0 && !(M.userData && M.userData.vitre) && (sp != null || M.onBeforeCompile === T.Material.prototype.onBeforeCompile);
    /* (01/12/2026, LA FUSION A TEINTES : « je veux le jeu le plus fluide possible », Mathieu ; une image de la ferme, c'etait 2 700 envois a la carte graphique, un par
       couleur de chaque modele. Avec o.teintes, les pieces unies d'un modele (toon, opaques, sans lueur ni vitre) partagent UN maillage : leur couleur est ecrite
       sur leurs sommets, la matiere est blanche et lit ces couleurs. Meme image, 5 a 10 fois moins d'envois par modele. Tout code qui lisait ou changeait
       material.color sur une piece fusionnee doit s'en passer : garder o.teintes a faux pour ces modeles-la) */
    let cle = contour ? M.uuid + '|c|' + sp : [M.type, unie ? 'teintes' : M.color ? M.color.getHexString() : '', M.transparent ? 't' : '', M.onBeforeCompile && M.customProgramCacheKey ? M.customProgramCacheKey() : '', sp, M.side, M.userData && M.userData.vitre ? 'vitre' : ''].join('|'), cas = null; /* (le cote dessine compte : la cape portee est visible des deux cotes, 12/10/2026) */
    if (o.parNom) cle += '|' + base(porteur);
    if (o.caseDe) { let h = porteur; while (h && h !== racine && base(h) !== 'herbe') h = h.parent; if (h && h !== racine) { cas = o.caseDe(h); if (cas) cle += '|' + cas; } }
    if (!paquets.has(cle)) paquets.set(cle, { liste: [], contour, cas, ex: m, porteur, unie });
    paquets.get(cle).liste.push({ m, porteur }); porteurs.add(porteur);
  });
  paquets.forEach((pq) => {
    const sp = pq.porteur.userData.souple, souple = sp != null;
    let materiau = pq.ex.material;
    if (pq.contour && souple) materiau = contourMat(pq.ex.userData.ep || 0, sp, true);
    else if (!pq.contour && souple) materiau = vent.materiau(new T.MeshToonMaterial(pq.unie ? { color: '#ffffff', gradientMap: grad, vertexColors: true } : { color: pq.ex.material.color, gradientMap: grad }), sp, true);
    else if (pq.unie) { materiau = new T.MeshToonMaterial({ color: '#ffffff', gradientMap: grad, vertexColors: true, side: pq.ex.material.side }); materiau.userData.teintes = true; }
    const Cq = pq.contour ? pq.ex.material.userData && pq.ex.material.userData.contour : null; /* (un contour de contourMat : ses reglages ; un autre contour reste en nombres a virgule) */
    const quant = POSITIONS_16 && !o.sansQuant && (pq.contour ? !!Cq : souple || (pq.ex.material.onBeforeCompile === T.Material.prototype.onBeforeCompile && !pq.ex.material.map));
    const geoF = fusionGeo(pq.liste, inv, souple, quant ? PAS_POS : 0, pq.unie), pasF = geoF.userData.pas || 0;
    if (pasF && pq.contour) materiau = contourMat((souple ? pq.ex.userData.ep || 0 : Cq.ep) / pasF, souple ? sp : Cq.sp, souple ? true : Cq.origine); /* (l'epaisseur dans le repere de la piece, qui est 512 fois plus grand) */
    const f = new T.Mesh(geoF, materiau); if (pasF) f.scale.setScalar(pasF);
    f.name = o.parNom ? base(pq.porteur) : ''; f.castShadow = !pq.contour && pq.porteur.castShadow; f.receiveShadow = !pq.contour;
    if (!pq.contour && souple) f.customDepthMaterial = vent.ombre(sp, true);
    if (pq.cas) f.userData.case = pq.cas;
    racine.add(f);
  });
  porteurs.forEach((m) => { if (m.parent) m.parent.remove(m); });
  /* les groupes vides restants (touffes, morceaux) ne servent plus */
  const vides = []; racine.traverse((x) => { if (x !== racine && !x.isMesh && !x.isBone && x.children.length === 0) vides.push(x); }); vides.forEach((x) => x.parent && x.parent.remove(x));
  return racine;
}
const chargeur = new T.GLTFLoader();
/* les modeles du jeu sont compresses (Draco, blender/compresser.py) dans assets/modeles/jeu/ */
const draco = new T.DRACOLoader(); draco.setDecoderPath('https://cdn.jsdelivr.net/npm/three@0.128.0/examples/js/libs/draco/gltf/'); chargeur.setDRACOLoader(draco);
/* LES OUVRIERS DU DECODEUR NE RESTENT PAS OUVERTS (01/12/2026, chantier fluidite, etape 5, la memoire : « l'onglet coute 1,5 giga », Mathieu). Le chargeur Draco
   garde ses quatre ouvriers ouverts pour toujours, chacun avec la memoire de son plus gros decodage : mesure de l'exterieur (plans-memoire-draco.js,
   outils/banc/memoire-processus.ps1), la page rend 170 Mo quand on les ferme. Ici : des qu'ils n'ont plus rien a decoder depuis 6 s, on les ferme ; le prochain
   modele a charger (un voyage, un monstre charge a la demande) en rouvre, le decodeur lui-meme reste en memoire. */
if (!/[?&]ouvriers=1/.test(location.search)) /* (?ouvriers=1 dans l'adresse : ils restent ouverts comme avant, pour comparer la memoire) */ { let minuterie = 0; const prendre0 = draco._getWorker.bind(draco), rendre0 = draco._releaseTask.bind(draco);
  const fermer = () => { minuterie = 0; try { if (draco.workerPool.every((w) => !w._taskLoad && !Object.keys(w._callbacks || {}).length)) draco.dispose(); else minuterie = setTimeout(fermer, 6000); } catch (e) { /* (ils restent ouverts, comme avant) */ } };
  draco._getWorker = function () { if (minuterie) { clearTimeout(minuterie); minuterie = 0; } return prendre0.apply(null, arguments); };
  draco._releaseTask = function () { const r = rendre0.apply(null, arguments); if (minuterie) clearTimeout(minuterie); minuterie = setTimeout(fermer, 6000); return r; }; }
/* UNE IMAGE, UNE FOIS (29/12/2026, « je veux pas que ca bouffe trop de memoire », Mathieu). Quand plusieurs matieres d'un meme fichier peignent avec la meme image, le chargeur la decompresse et l'envoie
   sur la carte graphique une fois par matiere : le coffre de Vapozerat gardait cinq copies de son image (6,7 Mo au lieu de 1,3). Les copies aux memes reglages partagent la premiere */
function uneImage(gl) { const J = gl.parser && gl.parser.json, A = gl.parser && gl.parser.associations; if (!J || !A || !J.textures || J.textures.length < 2) return 0; const V = new Map(), trop = new Set();
  gl.scene.traverse((o) => [].concat(o.material || []).forEach((m) => { if (m) Object.keys(m).forEach((k) => { const t = m[k], a = t && t.isTexture && A.get(t), d = a && a.type === 'textures' && J.textures[a.index]; if (!d) return;
    const x = d.extensions && Object.values(d.extensions)[0], cle = [x && x.source !== undefined ? x.source : d.source, t.wrapS, t.wrapT, t.magFilter, t.minFilter, t.flipY, t.encoding, t.offset.x, t.offset.y, t.repeat.x, t.repeat.y, t.rotation].join(), v = V.get(cle);
    if (!v) V.set(cle, t); else if (v !== t) { m[k] = v; trop.add(t); } }); }));
  trop.forEach((t) => { if ([...V.values()].includes(t)) return; const im = t.image; t.dispose(); if (im && im.close && ![...V.values()].some((v) => v.image === im)) im.close(); }); return trop.size; }
{ const lire0 = chargeur.parse; chargeur.parse = function (d, chemin, ok, ko) { return lire0.call(this, d, chemin, (gl) => { try { uneImage(gl); } catch (e) { console.warn('images en double', e); } ok(gl); }, ko); }; }
const chargerGlbUneFois = (url) => new Promise((ok, ko) => chargeur.load(url, (gl) => ok(gl.scene), undefined, ko));
const chargerGlb = (url, essais = 3) => chargerGlbUneFois(url).catch((e) => (essais > 1 ? new Promise((r) => setTimeout(r, 800)).then(() => chargerGlb(url, essais - 1)) : Promise.reject(e))); /* (trois essais : un modele rate ne fait plus planter le jeu plus tard, 16/10/2026) */
const MODELES = {};
const VERSION_MODELES = '20261119f'; /* la version commune des modeles et des icones. NE PLUS LA CHANGER pour un seul modele (19/11/2026, « le jeu lag de malade,
   meme le chargement », Mathieu) : chaque changement faisait retelecharger tous les modeles (27,6 Mo au demarrage, plus ceux charges a la demande). Un modele
   qui change recoit sa propre version dans VERSIONS_FICHIERS, les autres restent dans le cache du navigateur */
const VERSIONS_FICHIERS = { 'enuDH-anime.glb': '20270102a', 'enuDF-anime.glb': '20270102a', 'grande-arene.glb': '20261231a', 'ile-ferme-2.glb': '20261229a', 'enutrof-etal.glb': '20261229b', 'donjon-ambre/archipel.glb': '20261229c', 'donjon-ambre/archipel.json': '20261229b', 'labo-salle-cages.glb': '20261228b', 'labo-salle-commun.glb': '20261228c', 'labo-salle-serre.glb': '20261228c', 'labo-salle-chirurgie.glb': '20261228c', 'labo-salle-cuves.glb': '20261228c', 'labo-salle-labo.glb': '20261228c', 'public-arene.glb': '20261228a', 'ile-labo-v2.glb': '20261228a', 'ile-labo-flore-v2.glb': '20261228a', 'deco-allege.glb': '20261227a', 'enutrof-femme-allege.glb': '20261227a', 'ark-anime.glb': '20261227a', 'axolotl-anime-v2.glb': '20261227a', 'axolotl-anime.glb': '20261227a', 'brochet-anime.glb': '20261227a', 'bwork-anime-v2.glb': '20261227a', 'bwork-archer-anime-v2.glb': '20261227a', 'bwork-mage-anime-v2.glb': '20261227a', 'bworker-anime-v2.glb': '20261227a', 'bworkette-anime-v2.glb': '20261227a', 'crapaud-anime-v2.glb': '20261227a', 'crapaud-anime.glb': '20261227a', 'craqCristal-anime-v2.glb': '20261227a', 'craqLanceur-anime-v2.glb': '20261227a', 'craqLegendaire-anime-v2.glb': '20261227a', 'craqueleur-anime-v2.glb': '20261227a', 'croco-boss-anime.glb': '20261227a', 'ebil-anime.glb': '20261227a', 'fouette-anime-v2.glb': '20261227a', 'fouette-anime.glb': '20261227a', 'golem-lune-anime.glb': '20261227a', 'gorille-roi-anime.glb': '20261227a', 'gratte-fond-anime.glb': '20261227a', 'jav-anime.glb': '20261227a', 'lemurien-anime.glb': '20261227a', 'mere-anime.glb': '20261227a', 'moon-anime.glb': '20261227a', 'piranha-anime.glb': '20261227a', 'ratacire-g-anime.glb': '20261227a', 'ratasuie-e-anime.glb': '20261227a', 'sarbak-anime.glb': '20261227a', 'silure-anime.glb': '20261227a', 'tam-anime.glb': '20261227a', 'tetard-anime-v2.glb': '20261227a', 'tetard-anime.glb': '20261227a', 'tortue-bleue-anime.glb': '20261227a', 'tortue-corail-anime.glb': '20261227a', 'tortue-jaune-anime.glb': '20261227a', 'tortue-rouge-anime.glb': '20261227a', 'tortue-verte-anime.glb': '20261227a', 'triton-anime-v2.glb': '20261227a', 'triton-anime.glb': '20261227a', 'wa-wabbit-anime.glb': '20261227a', 'wab-enrage-anime.glb': '20261227a', 'wab-garde-anime.glb': '20261227a', 'wab-garou-anime.glb': '20261227a', /* (27/12/2026 : textures a 1024 dans le fichier, comme le jeu les reduisait deja au chargement ; os, mouvements et formes identiques, traces/chargement/pf-verif-anime.py) */ /* (la relecture des gestes, 24/12/2026) */ 'iop-anime.glb': '20261224a', 'iopF-anime.glb': '20261224a', 'craElfe-anime.glb': '20261224a', 'craElfeF-anime.glb': '20261224a', 'raton-anime.glb': '20261224a', 'ratonF-anime.glb': '20261224a', 'osaF-anime.glb': '20261224a', /* (les pieces du Scieur et de l'Assassin, 23/12/2026) */ 'coiffes-iop-p12.glb': '20261223d', 'coiffes-iop-p12.json': '20261223d', 'capes-iop-p12.glb': '20261223d', 'coiffes-iopF-p12.glb': '20261223d', 'coiffes-iopF-p12.json': '20261223d', 'capes-iopF-p12.glb': '20261223d', 'coiffes-craElfe-p12.glb': '20261223d', 'coiffes-craElfe-p12.json': '20261223d', 'capes-craElfe-p12.glb': '20261223d', 'coiffes-craElfeF-p12.glb': '20261223d', 'coiffes-craElfeF-p12.json': '20261223d', 'capes-craElfeF-p12.glb': '20261223d', 'coiffes-osa-p12.glb': '20261223d', 'coiffes-osa-p12.json': '20261223d', 'capes-osa-p12.glb': '20261223d', 'coiffes-osaF-p12.glb': '20261223d', 'coiffes-osaF-p12.json': '20261223d', 'capes-osaF-p12.glb': '20261223d', 'coiffes-raton-p12.glb': '20261223d', 'coiffes-raton-p12.json': '20261223d', 'capes-raton-p12.glb': '20261223d', 'coiffes-ratonF-p12.glb': '20261223d', 'coiffes-ratonF-p12.json': '20261223d', 'capes-ratonF-p12.glb': '20261223d', 'coiffes-enuF-p12.glb': '20261223d', 'coiffes-enuF-p12.json': '20261223d', 'capes-enuF-p12.glb': '20261223d', 'coiffes-enuH-p12.glb': '20261223d', 'coiffes-enuH-p12.json': '20261223d', 'capes-enuH-p12.glb': '20261223d', /* (les bras de l'Enutrof, 22/12/2026) */ 'enuH-anime.glb': '20261227a', 'enuF-anime.glb': '20261227a', /* (les 10 coiffes et les 6 capes de skin refaites en matieres cuites, 22/12/2026) */ 'coiffes-iop-v6.glb': '20261222a', 'capes-iop-app.glb': '20261222a', 'coiffes-iopF-v6.glb': '20261222a', 'capes-iopF-app.glb': '20261222a', 'coiffes-craElfe-v6.glb': '20261222a', 'capes-craElfe-app.glb': '20261222a', 'coiffes-craElfeF-v6.glb': '20261222a', 'capes-craElfeF-app.glb': '20261222a', 'coiffes-osa-v6.glb': '20261222a', 'capes-osa-app.glb': '20261222a', 'coiffes-osaF-v6.glb': '20261222a', 'capes-osaF-app.glb': '20261222a', 'coiffes-raton-v6.glb': '20261222a', 'capes-raton-app.glb': '20261222a', 'coiffes-ratonF-v6.glb': '20261222a', 'capes-ratonF-app.glb': '20261222a', 'coiffes-enuF-v6.glb': '20261222a', 'capes-enuF-app.glb': '20261222a', 'coiffes-enuH-v6.glb': '20261222a', 'capes-enuH-app.glb': '20261222a', /* (le Craqueleur de Cristal a sa propre version de fichier, VERSION_CRISTAL_CQ, 27f) */ 'atelier-tours.glb': '20261217a', /* (17/12/2026 : le grand rouage relie, traverse, axe, courroie et meule) */ 'wabbits.glb': '20261208a', /* (les sept Wabbits refaits dans Blender, peints, 08/12/2026) */ 'iles-loin.glb': '20261205a', /* (les iles au loin en 3D allegee, outils/iles_loin.py, 05/12/2026) */ 'boss-ile.glb': '20261201a', /* (01/12/2026 : le haut de l'arche du portail refait, ici et sur l'ile du desert : une vraie arche a claveaux, le crane sur son socle ; et les doublons de cette table releves au plus recent : dans un objet, la DERNIERE cle gagne, les anciennes versions de la mine et du ciel l'emportaient) */ 'arene-mine.glb': '20261130b', 'arene-ciel.glb': '20261202a', /* (la mine : la crevasse traverse l'arene, deux ponts, deux escaliers au belvedere, plancher sans scintillement ; les ruines : quatre ponts et deux petits ilots de plus, 30/11/2026) */ 'croco-vase-anime.glb': '20261227a', /* (le Croquevase refait : squelette, jambe gauche, queue au sol, mouvements debout, 30/11/2026) */ 'ile-ronde-jeu.glb': '20261127a', /* (l'ile creuse : 333 dalles de pierre jamais visibles retirees du dessous, outils/ile-creuse.js, 27/11/2026) */ 'koalaks.glb': '20261127a', /* (le Chevaucheur a pied, 27/11/2026) */ 'arene-temple.glb': '20261126c', 'arene-volcan.glb': '20261126c', /* (le cratere volcanique, troisieme carte de l'Arene) */ /* (la mine des Craqueleurs, carte a relief) */ /* (les ruines celestes, carte a relief) */ 'wab-greffe-anime.glb': '20261227a', /* (son oeil bionique ne se deforme plus quand il frappe, 25/11/2026) */ /* (le temple de la jungle, deuxieme carte de l'Arene, 25/11/2026) */ 'puits6.glb': '20261125a', /* (le canal courbe et l'eau qui coule du puits niveau 6, 25/11/2026) */ 'enclos6.glb': '20261124d', 'wab-fluo-anime.glb': '20261227a', 'wab-vampire-anime.glb': '20261227a', 'wab-drone.glb': '20261227a', /* (le fluo et le vampire relies, 24/11/2026 : mains d'un bloc, blouse sur le bassin) */ 'gardien-chat-r1.glb': '20261123a', 'gardien-chat-r2.glb': '20261123a', 'gardien-chat-r3.glb': '20261123a', 'gardien-chien-r1.glb': '20261123a', 'gardien-chien-r2.glb': '20261123a', 'gardien-chien-r3.glb': '20261123a', /* (l'armure sur la forme de tous les jours, 23/11/2026) */ 'libeclair-c.glb': '20261122a', 'sphere-marees-b.glb': '20261122a', 'sphere-marees-c.glb': '20261122a', 'grenouille-couvee-c.glb': '20261122a', 'sphere-couvee-eclose-c.glb': '20261122a', 'grenouille-couvee-b.glb': '20261122a', 'sphere-couvee-eclose-b.glb': '20261122a', 'sphere-couvee-eclose.glb': '20261122a', 'grenouille-couvee.glb': '20261122a', 'sphere-marees.glb': '20261121a', 'sphere-couvee.glb': '20261121a', 'coffre-podium-legendaire.glb': '20261121a', 'coffre-podium-epique.glb': '20261121a', 'coffre-podium-rare.glb': '20261121a', 'tour-filet-pistes.glb': '20261119h', 'scorpion-anime.glb': '20261227a', 'wabbenstein-anime.glb': '20261227a', 'boss-ile-desert.glb': '20261201a', 'equipements-mare.glb': '20261122b', 'ile-labo.glb': '20261124a', 'ile-labo-flore.glb': '20261124a', 'ile-labo-salles.glb': '20261124l' }; /* (scorpion-anime : les pinces de Scorpal refaites d'apres le dessin, 20/11/2026) */
{ const charge0 = chargeur.load.bind(chargeur), re = new RegExp('([^/?]+\\.glb)\\?v=' + VERSION_MODELES + '(?![0-9a-z])'); /* (seulement les chargements normaux : un essai en ?v=Date.now() reste tel quel) */
  chargeur.load = (url, ...r) => charge0(adresseFine(String(url)).replace(re, (m, f) => { if (MODELES_ALLEGES && FICHIERS_ALLEGES.has(f)) f = f.replace(/\.glb$/, '-allege.glb'); return f + '?v=' + (VERSIONS_FICHIERS[f] || VERSION_MODELES); }), ...r); }
/* un modele tire d'une planche : on le recentre, on le remet droit, on l'ajuste a la taille voulue (pied au sol, centre en 0) */
/* comme gabarit, mais a une echelle donnee et centre sur un point donne (non mis a l'echelle) : les 5 niveaux d'un batiment gardent la meme echelle,
   le niveau 1 a la taille d'avant et les suivants grandissent vraiment */
function gabaritEchelle(racine, nom, k, centre) {
  const n = racine.getObjectByName(nom); if (!n) { console.warn('modele introuvable', nom); return new T.Group(); }
  const g = n.clone(true); g.position.set(0, 0, 0); g.rotation.set(0, 0, 0); g.scale.set(1, 1, 1); g.updateMatrixWorld(true);
  const b = new T.Box3().setFromObject(g), d = new T.Vector3(); b.getSize(d); g.scale.setScalar(k);
  const c = centre || b.getCenter(new T.Vector3()); g.position.set(-c.x * k, -b.min.y * k, -c.z * k);
  const enveloppe = new T.Group(); enveloppe.add(g); enveloppe.userData.hauteur = d.y * k; enveloppe.userData.solY = b.min.y; return fusionner(enveloppe);
}
const nomBase = (o) => (o.name || '').replace(/[._]?\d+$/, ''); /* (le glTF colle le numero : socle001) */
/* retire d'un modele les pieces dont le nom est dans la liste ; renvoie le bas de ce qui a ete retire (en coordonnees du modele) */
function retirerPieces(racine, nom, noms) {
  const g = racine.getObjectByName(nom); if (!g) return null; g.updateMatrixWorld(true); const L = [], b = new T.Box3(), bb = new T.Box3();
  g.traverse((o) => { if (o.isMesh && noms.has(nomBase(o))) L.push(o); });
  L.forEach((o) => { bb.setFromObject(o); b.union(bb); o.parent.remove(o); });
  return L.length ? b.min.y : null;
}
const ARME_TOUR = new Set(['socle', 'pivot', 'fut', 'crosse', 'arc', 'corde', 'carreau', 'treuil']), TOFUS_DECOR = new Set(['tofu', 'aile', 'bec']);
/* LA FUMEE DE LA CHEMINEE (14/10/2026, « on peut faire en sorte que la fumee de la cheminee ait des mouvements, comme l'eau ? que ca fasse plus naturel », Mathieu) :
   les trois boules figees du modele sont remplacees par des bouffees qui sortent de la cheminee, montent en grossissant, partent avec le vent et s'effacent, en boucle */
const FUMEE_FIGEE = new Set(['fumee']), FUMEE_GRANGE = [], N_BOUFFEES = 6;
let fumeesCheminee = [];
function fumerCheminee(bat, n, ici) { /* (ici : une autre cheminee que celle de la grange, la cabane du pecheur ; rend le groupe des bouffees) */
  const p = ici || FUMEE_GRANGE[n]; if (!p) return null;
  const g = new T.Group(); g.position.copy(p); bat.add(g);
  for (let k = 0; k < N_BOUFFEES; k++) { const m = new T.Mesh(new T.IcosahedronGeometry(1, 1), new T.MeshToonMaterial({ color: '#f4f1ea', gradientMap: grad, transparent: true, depthWrite: false })); m.castShadow = false; m.userData.k = k; g.add(m); }
  bougerBouffees(g, 0); fumeesCheminee.push(g); return g; /* (30/12/2026, « la cheminee de la grange fait une grosse bulle blanche sur le toit qui reste bloquee » : posees a leur place des la creation, jamais six boules de taille 1 en attente d'une image) */
}
function animerFumees(s) {
  fumeesCheminee.forEach((g) => bougerBouffees(g, s));
}
function bougerBouffees(g, s) {
  g.children.forEach((m) => {
    const t = (s * 0.32 + m.userData.k / N_BOUFFEES) % 1, e = 1 - Math.pow(1 - t, 1.6); /* (vite a la sortie, puis elle ralentit en montant) */
    const v = (m.userData.k * 0.618) % 1; /* (chaque bouffee a sa taille et sa derive : pas une colonne de boules toutes pareilles) */
    m.position.set(e * (0.45 + 0.3 * v) + Math.sin(s * 1.3 + m.userData.k * 2.1) * 0.08 * t, e * (1.6 + 0.4 * v), -e * 0.18 + Math.cos(s * 1.1 + m.userData.k) * 0.07 * t);
    m.scale.setScalar((0.11 + 0.3 * e) * (0.8 + 0.4 * v)); m.rotation.y = m.userData.k + t * 1.5;
    m.material.opacity = Math.min(1, t / 0.06) * (1 - Math.max(0, (t - 0.45) / 0.55)) * 0.92;
  });
}
const BAS_TOUR = [0, 0, 0, 0, 0], ECH_TOUR = 0.72;
function modelesNiveaux(G) {
  [G.tours, G['granges-niveaux'], G['puits-niveaux'], G['voliere-niveaux'], G['etal-niveaux'], G.arbaletes, G['enclos-modules']].forEach((sc) => versToon(sc, { normales: 0.01, sansContour: SC_BATI }));
  const kDe = (sc, nom, taille) => { const o = sc.getObjectByName(nom).clone(true); o.position.set(0, 0, 0); o.rotation.set(0, 0, 0); o.scale.set(1, 1, 1); o.updateMatrixWorld(true); const b = new T.Box3().setFromObject(o), d = new T.Vector3(); b.getSize(d); return [taille / Math.max(d.x, d.z), b.getCenter(new T.Vector3())]; }; /* (mesure a l'origine, comme gabaritEchelle) */
  const [kg, cg] = kDe(G['granges-niveaux'], 'Grange1', 3.9), [kp, cp] = kDe(G['puits-niveaux'], 'Puits1', 1.75), [ke, ce] = kDe(G['etal-niveaux'], 'Etal1', 3.0), [kv, cv] = kDe(G['voliere-niveaux'], 'Voliere1', 1.85);
  for (let n = 1; n <= 5; n++) {
    { const o = G['granges-niveaux'].getObjectByName('Grange' + n).clone(true); o.position.set(0, 0, 0); o.rotation.set(0, 0, 0); o.scale.set(1, 1, 1); o.updateMatrixWorld(true);
      const b = new T.Box3().setFromObject(o), pts = []; o.traverse((m) => { if (m.isMesh && nomBase(m) === 'fumee') pts.push(new T.Box3().setFromObject(m).getCenter(new T.Vector3())); });
      pts.sort((p, q) => p.y - q.y); FUMEE_GRANGE[n] = pts.length ? new T.Vector3((pts[0].x - cg.x) * kg, (pts[0].y - b.min.y) * kg - 0.38, (pts[0].z - cg.z) * kg) : null;
      retirerPieces(G['granges-niveaux'], 'Grange' + n, FUMEE_FIGEE); }
    MODELES['grange' + n] = gabaritEchelle(G['granges-niveaux'], 'Grange' + n, kg, cg);
    MODELES['puits' + n] = gabaritEchelle(G['puits-niveaux'], 'Puits' + n, kp, cp);
    MODELES['hdv' + n] = gabaritEchelle(G['etal-niveaux'], 'Etal' + n, ke, ce);
    retirerPieces(G['voliere-niveaux'], 'Voliere' + n, TOFUS_DECOR); /* le jeu montre ses vrais Tofus */
    MODELES['voliere' + n] = gabaritEchelle(G['voliere-niveaux'], 'Voliere' + n, kv, n === 1 ? cv : new T.Vector3(0, 0, 0));
    const bas = retirerPieces(G.tours, 'Tour' + n, ARME_TOUR); /* le jeu y met l'arbalete du meme niveau, qui vise */
    MODELES['tour' + n] = gabaritEchelle(G.tours, 'Tour' + n, ECH_TOUR, new T.Vector3(0, 0, 0)); BAS_TOUR[n - 1] = ((bas || 2) - (MODELES['tour' + n].userData.solY || 0)) * ECH_TOUR;
    MODELES['arbalete' + n] = gabaritEchelle(G.arbaletes, 'Arbalete' + n, 1, new T.Vector3(0, 0, 0));
  }
  if (G.arbaletes.getObjectByName('Arbalete6')) MODELES.arbalete6 = gabaritEchelle(G.arbaletes, 'Arbalete6', 1, new T.Vector3(0, 0, 0)); /* (la baliste d'acier, la tourelle blindee, 09/11/2026) */
  /* l'enclos : ses modules par niveau, a l'echelle de la cloture du jeu */
  const Ge = G['enclos-modules'], [kc] = kDe(Ge, 'Cloture1', 2.0), O = new T.Vector3(0, 0, 0);
  [1, 2, 3, 5].forEach((n) => { MODELES['cloture' + n] = gabaritEchelle(Ge, 'Cloture' + n, kc, O); });
  [2, 3, 5].forEach((n) => { MODELES['portique' + n] = gabaritEchelle(Ge, 'Portique' + n, kc, O); });
  MODELES.abreuvoir = gabaritEchelle(Ge, 'Abreuvoir', kc, O); MODELES.mangeoire = gabaritEchelle(Ge, 'Mangeoire', kc, O);
  [4, 5].forEach((n) => { MODELES['bergerie' + n] = gabaritEchelle(Ge, 'Bergerie' + n, kc * 0.9, O); });
  MODELES.grange = MODELES.grange1; MODELES.puits = MODELES.puits1; MODELES.hdv = MODELES.hdv1; MODELES.voliere = MODELES.voliere1; MODELES.voliereK = kv; MODELES.voliereC = cv; /* (les Tofus se posent d'apres les cotes du modele, 08/11/2026) */
  MODELES.toitGrange = MODELES.grange1.userData.hauteur; MODELES.leveGrange = 0.55 * kg; /* le faitage du niveau 1, et de combien la grange monte au niveau 3 */
}
/* LES MONSTRES PEINTS FAITS DANS BLENDER (les Wabbits refaits, 08/12/2026, blender/wabbits-v2.py) : leur piece peinte passe en rendu B doux (matiereB,
   27d-bworks-v2.js : une ombre douce dans une direction fixe, sans ombre portee sur soi ; en toon simple, l'ombre du soleil dessinait des facettes sur les
   grands triangles) et garde le contour noir des monstres ; leurs petites pieces en couleurs unies restent en toon, comme avant */
function peintsRenduB(g, ep) {
  const R = { ombre: { value: new T.Vector3(0.8, 0.79, 0.82) }, dir: RENDU_B.dir, cle: 'peint-doux', lisse: [-0.12, 0.32] }; ep = ep || 0.01;
  g.traverse((m) => { if (!m.isMesh || !m.material || !m.material.map || m.userData.peint) return; m.userData.peint = true;
    m.material = matiereB(new T.MeshToonMaterial({ color: '#ffffff', map: m.material.map, gradientMap: grad, side: T.DoubleSide }), R); m.receiveShadow = false; if (sansTraitVivant()) return;
    const k = new T.Mesh(m.geometry, contourMat(ep)); k.userData.ep = ep; k.castShadow = false; m.add(k); });
  return g;
}
function gabarit(racine, nom, taille, axe) {
  const n = racine.getObjectByName(nom); if (!n) { console.warn('modele introuvable', nom); return new T.Group(); }
  const g = n.clone(true); g.position.set(0, 0, 0); g.rotation.set(0, 0, 0); g.scale.set(1, 1, 1); g.updateMatrixWorld(true);
  const b = new T.Box3().setFromObject(g), d = new T.Vector3(); b.getSize(d);
  const k = taille / (axe === 'y' ? d.y : Math.max(d.x, d.z)); g.scale.setScalar(k);
  const c = new T.Vector3(); b.getCenter(c); g.position.set(-c.x * k, -b.min.y * k, -c.z * k);
  const enveloppe = new T.Group(); enveloppe.add(g); enveloppe.userData.hauteur = d.y * k; return fusionner(enveloppe);
}
/* le personnage marche vraiment : on regroupe chaque jambe (jambe, botte, bande) sous un pivot a la hanche,
   chaque bras (bras, brassard, main) sous un pivot a l'epaule ; le bras qui tient l'arc du Cra ne bouge pas */
function articuler(racine) {
  racine.updateMatrixWorld(true);
  const base = (o) => ((o && o.name) || '').replace(/\.?\d+$/, ''), box = new T.Box3(), c = new T.Vector3();
  const pieces = []; racine.traverse((o) => { if ((o.isMesh || o.isGroup || o.type === 'Object3D') && base(o) && !(o.parent && o.parent.isMesh)) pieces.push(o); });
  let hanche = 0; pieces.filter((o) => o.isMesh && base(o) === 'jambe').forEach((j) => { box.setFromObject(j); hanche = Math.max(hanche, box.max.y); });
  if (!hanche) return;
  const haut = racine.getObjectByName('haut'), corps = pieces.find((o) => o.isMesh && base(o) === 'jambe').parent; /* le groupe du personnage */
  const rHa = racine.getObjectByName('repere_hanche'), HX = rHa ? Math.abs(rHa.getWorldPosition(new T.Vector3()).x) : 0.19; /* (la hanche posee dans le modele, le Cra elfe du 06/12/2026 ; sinon celle d'avant) */
  [-1, 1].forEach((sg) => {
    const piv = new T.Group(); piv.name = 'pivot_jambe' + (sg < 0 ? 'G' : 'D'); corps.add(piv); piv.position.copy(corps.worldToLocal(new T.Vector3(sg * HX, hanche, 0))); piv.updateMatrixWorld(true);
    pieces.filter((o) => o.isMesh && o.parent === corps && ['jambe', 'tibia', 'botte', 'bande', 'short_jambe', 'ourlet_jambe'].includes(base(o))).forEach((o) => { box.setFromObject(o); box.getCenter(c); if (Math.sign(c.x) === sg && box.max.y <= hanche + 0.05) piv.attach(o); });
    /* un genou, si le modele a un tibia (l'Osa refait, 23/10/2026) : le tibia, la botte et sa bande plient ensemble sous la cuisse */
    const tib = piv.children.find((o) => base(o) === 'tibia');
    if (tib) { box.setFromObject(tib); const yg = box.max.y - (box.max.x - box.min.x) * 0.5, gen = new T.Group(); gen.name = 'pivot_genou' + (sg < 0 ? 'G' : 'D'); piv.add(gen);
      gen.position.copy(piv.worldToLocal(new T.Vector3((box.min.x + box.max.x) / 2, yg, (box.min.z + box.max.z) / 2))); gen.updateMatrixWorld(true);
      piv.children.slice().forEach((o) => { if (o === gen || !['tibia', 'botte', 'bande'].includes(base(o))) return; box.setFromObject(o); if (base(o) === 'tibia' || box.max.y <= yg + 0.12) gen.attach(o); }); }
  });
  if (!haut) return;
  const arc = racine.getObjectByName('arc'); let coteArc = 0; if (arc && !racine.getObjectByName('repere_epaule')) { /* (les persos refaits portent l'arc dans le dos, 06/12/2026 : leurs deux bras s'articulent) */ box.setFromObject(arc); box.getCenter(c); coteArc = Math.sign(c.x); }
  const rE = haut.getObjectByName('repere_epaule'), rP = haut.getObjectByName('repere_poignet'), E = rE ? [Math.abs(rE.position.x), rE.position.y, rE.position.z] : [0.46, 1.2, 0.02], W = rP ? [Math.abs(rP.position.x), rP.position.y, rP.position.z] : [0.6, 0.62, 0.1]; /* (l'epaule et le poignet poses dans le modele, le Cra fin du 06/12/2026 ; sinon ceux d'avant) */
  [-1, 1].forEach((sg) => {
    if (sg === coteArc) return;
    const piv = new T.Group(); piv.name = 'pivot_bras' + (sg < 0 ? 'G' : 'D'); piv.position.set(sg * E[0], E[1], E[2]); haut.add(piv); piv.updateMatrixWorld(true);
    const epaule = haut.localToWorld(new T.Vector3(sg * E[0], E[1], E[2])), poignet = haut.localToWorld(new T.Vector3(sg * W[0], W[1], W[2]));
    haut.children.slice().forEach((o) => {
      if (o === piv || /^pivot|epauliere|pointe|col|arc|carquois|fouet|sac|dague|epee|fourreau/.test(base(o))) return;
      box.setFromObject(o); box.getCenter(c); const t = new T.Vector3(); box.getSize(t);
      const seg = new T.Line3(epaule, poignet), proche = seg.closestPointToPoint(c, true, new T.Vector3()).distanceTo(c); /* colle le long du bras (lacets, bracelets, mitaines) */
      const surBras = ['bras', 'avantbras', 'brassard', 'main', 'mancheronne'].includes(base(o)) || (proche < 0.17 && Math.max(t.x, t.y, t.z) < 0.4 && !/queue|garde|kama|bourse|cordon|attache|pelerine|foulard|ceinture|boucle|tunique|baudrier/.test(base(o)));
      if (surBras && Math.sign(c.x) === sg) piv.attach(o);
    });
    /* LE COUDE des persos refaits (06/12/2026, le Cra elfe : « le positionnement des mains n'est pas tres naturel », Mathieu) : l'avant-bras et la main sur un pivot
       au coude, que le Cra plie pour tirer la corde jusqu'au visage ; il reste droit en marchant */
    const rC = haut.getObjectByName('repere_coude');
    if (rC) { const gC = new T.Group(); gC.name = 'pivot_coude' + (sg < 0 ? 'G' : 'D'); piv.add(gC); gC.position.copy(piv.worldToLocal(haut.localToWorld(new T.Vector3(sg * Math.abs(rC.position.x), rC.position.y, rC.position.z)))); gC.updateMatrixWorld(true);
      piv.children.slice().forEach((o) => { if (o !== gC && ['avantbras', 'main'].includes(base(o))) gC.attach(o); }); }
  });
}
/* une ombre douce sous les pieds : sans elle, l'ombre du soleil tombe de biais et on croit que le personnage flotte */
const OMBRE_PIEDS = (() => { const c = document.createElement('canvas'); c.width = c.height = 64; const x = c.getContext('2d'); const g = x.createRadialGradient(32, 32, 0, 32, 32, 32); g.addColorStop(0, 'rgba(40,30,20,0.55)'); g.addColorStop(0.6, 'rgba(40,30,20,0.25)'); g.addColorStop(1, 'rgba(40,30,20,0)'); x.fillStyle = g; x.fillRect(0, 0, 64, 64); return new T.MeshBasicMaterial({ map: new T.CanvasTexture(c), transparent: true, depthWrite: false }); })();
partager(OMBRE_PIEDS);
function ombrePieds(g, taille) { g.traverse((o) => { if (o.isMesh) { o.castShadow = false; o.receiveShadow = false; } }); /* une seule ombre, ronde, sous les pieds ; et plus d'ombre recue : sur tablette, les ombres moins precises noircissaient la tete des Bouftous (photo de Mathieu, 11/10/2026) */ const o = new T.Mesh(new T.PlaneGeometry(1, 1), OMBRE_PIEDS); o.rotation.x = -Math.PI / 2; o.position.y = 0.03; o.scale.setScalar(taille); o.renderOrder = 1; g.add(o); return o; }
/* les pivots d'un modele du palier 8, retrouves par leur nom dans une copie (le glTF colle un numero aux doublons : hanche_G001) */
const PIVOT_P8 = /^(hanche_|genou_|epaule_|aile_(G|D)|queue_pivot|segment_|tete_pivot)/, SC_P8 = new Set([...SC_MONSTRES, 'papier', 'peinture', 'brillant', 'losange', 'spirale', 'clou', 'rivet', 'corde_arc']); [SC_MONSTRES, SC_PERSO, SC_P8].forEach((s) => SC_VIVANTS.add(s));
function lierPivots(g) {
  const u = { membres: true, bras: [], ailes: [], anneaux: [] }, H = {}, K = {};
  g.traverse((o) => { let r;
    if ((r = /^hanche_(AG|AD|RG|RD|G|D)\d*$/.exec(o.name))) H[r[1]] = o; else if ((r = /^genou_(AG|AD|RG|RD|G|D)\d*$/.exec(o.name))) K[r[1]] = o;
    else if ((r = /^epaule_(G|D)\d*$/.exec(o.name))) u.bras[r[1] === 'G' ? 0 : 1] = o; else if ((r = /^aile_(G|D)\d*$/.exec(o.name))) u.ailes[r[1] === 'G' ? 0 : 1] = o;
    else if (/^segment_\d/.test(o.name)) u.anneaux.push(o); else if (/^queue_pivot/.test(o.name)) u.queue = o; else if (/^tete_pivot/.test(o.name)) u.tete = o; });
  const P = ['AG', 'AD', 'RG', 'RD', 'G', 'D'].filter((k) => H[k] && K[k]).map((k) => ({ hanche: H[k], genou: K[k] })); if (P.length) u.pattes = P;
  u.anneaux.sort((a, b) => (a.name < b.name ? -1 : 1)); u.anneaux.forEach((o) => { o.userData.y0 = o.position.y; });
  return u;
}
function cloner(nom) { if (MODELES[nom].userData.squelette) return clonerSquelette(nom); /* (un modele a squelette, 22c-squelettes.js) */
  const M = MODELES[nom]; if (M.userData.aPeau == null) { let p = false; if (M.getObjectByName('repere_epaule')) M.traverse((o) => { if (o.isSkinnedMesh) p = true; }); M.userData.aPeau = p; } /* (les mains articulees des persos refaits, 06/12/2026 : une copie a ses propres os) */
  const g = M.userData.aPeau ? clonerArticule(M) : M.clone(true); if (!M.userData.aPeau) g.userData = Object.assign({}, M.userData); if (g.userData.pivots) Object.assign(g.userData, lierPivots(g)); return g; }
function marquer(g, cellule) { g.traverse((o) => { o.userData.cellule = cellule; }); return g; }
/* LES PERSONNAGES DE LA SIMU VSA (Omeho, le voleur, le voleur monte) et le marchand, charges a part (16/10/2026) : un modele rate (connexion) se recharge
   a l'annonce d'une simu, au lieu de faire planter la simu a l'apparition de ses voleurs. Ne charge que ce qui manque. */
const TAILLE_VOLEUR = 0.72; /* les voleurs de VSA, a 72 % d'un perso (17/10/2026 : « reduis la taille de ceux qui attaquent », Mathieu ; c'etait deja celle du cavalier) */
let chargementVsa = null; /* (un seul rechargement a la fois) */
/* (27/11/2026, la memoire : au demarrage, seul le marchand est charge ; les personnages de la simu arrivent a son annonce et repartent apres elle, le voleur de
   la ferme a sa premiere visite : 29zm-memoire.js. seuls : la liste de ceux qu'on veut ; sans elle, tous) */
function chargerPersonnagesVsa(seuls) { if (seuls) return chargerPersonnagesVsa0(seuls); return chargementVsa || (chargementVsa = chargerPersonnagesVsa0().finally(() => { chargementVsa = null; })); }
async function chargerPersonnagesVsa0(seuls) { const veut = (f) => !seuls || seuls.includes(f);
  if (veut('omeho') && !MODELES.omeho) try { const sc = await chargerGlb('assets/modeles/jeu/omeho.glb?v=' + VERSION_MODELES); MODELES.omeho = versToon(sc, { echelle: 0.025, sansContour: SC_PERSO }); MODELES.omeho.scale.setScalar(0.6); MODELES.omeho.userData.hauteur = 1.75; /* (un peu plus grand que le voleur : c'est un repere) */ } catch (err) { /* pas encore de modele */ }
  for (const f of ['voleur', 'marchand']) { if (MODELES[f] || !veut(f)) continue; try { const sc = await chargerGlb('assets/modeles/jeu/' + f + '.glb?v=' + VERSION_MODELES); MODELES[f] = versToon(sc, { echelle: 0.025, sansContour: SC_PERSO }); articuler(MODELES[f]); MODELES[f].scale.setScalar(0.5 * (f === 'voleur' ? TAILLE_VOLEUR : 1)); MODELES[f].userData.hauteur = 1.7 * (f === 'voleur' ? TAILLE_VOLEUR : 1); } catch (err) { /* pas encore de modele */ } }
  if (veut('parachutiste') && !MODELES.parachutiste) try { const sc = await chargerGlb('assets/modeles/jeu/parachutiste.glb?v=' + VERSION_MODELES); MODELES.parachutiste = versToon(sc, { echelle: 0.025, sansContour: SC_PERSO }); articuler(MODELES.parachutiste); MODELES.parachutiste.scale.setScalar(0.5 * TAILLE_VOLEUR); MODELES.parachutiste.userData.hauteur = 1.7 * TAILLE_VOLEUR; } catch (err) { /* sans lui, la simu part sans parachutistes */ } /* le Parachutiste de VSA, en aviateur (blender/parachutiste.py, 06/11/2026) */
  if (typeof vsaDev === 'function' && vsaDev()) for (const f of ['fumigene', 'saboteur']) { if (MODELES[f] || !veut(f)) continue; /* (version dev : seulement dans le mode test, 2,5 Mo chacun) */ try { const sc = await chargerGlb('assets/modeles/jeu/' + f + '.glb?v=' + VERSION_MODELES); MODELES[f] = versToon(sc, { echelle: 0.025, sansContour: SC_PERSO }); articuler(MODELES[f]); MODELES[f].scale.setScalar(0.5 * TAILLE_VOLEUR); MODELES[f].userData.hauteur = 1.7 * TAILLE_VOLEUR; } catch (err) { /* sans lui, la simu part avec des voleurs ordinaires */ } } /* (le Fumigene et le Saboteur de VSA, 15/11/2026 : blender/fumigene.py et saboteur.py, sur le gabarit du parachutiste) */
  if (veut('demenageur') && !MODELES.demenageur) try { const sc = await chargerGlb('assets/modeles/jeu/demenageur.glb?v=' + VERSION_MODELES); MODELES.demenageur = versToon(sc, { echelle: 0.025, sansContour: SC_PERSO }); articuler(MODELES.demenageur); MODELES.demenageur.scale.setScalar(0.5); MODELES.demenageur.userData.hauteur = 1.85; } catch (err) { /* sans lui, la simu part sans Demenageur */ } /* le Demenageur de VSA, a la taille d'un perso (19/10/2026) */
  if (veut('voleurMonte') && MODELES.voleur && MODELES.monture && !MODELES.voleurMonte) { /* le voleur en selle sur sa Dragodinde */
    const g = new T.Group(), mt = cloner('monture'), v = cloner('voleur'); g.add(mt); v.position.set(0, 0.84, 0.02); v.rotation.x = 0.1; /* assis sur la selle (a 1,28 du sol), a la taille de tous les voleurs */ g.add(v); g.userData.hauteur = 2.4; MODELES.voleurMonte = g;
  }
}
const personnagesVsaPrets = () => !!(MODELES.voleur && MODELES.voleurMonte);
const ETAPES_CHARGEMENT = ['On réveille les Bouftous...', 'On arrose les cultures...', 'On cire les tours de défense...', 'On allume les lanternes...', 'On ouvre la grange...']; /* (les etapes du chargement, 15/11/2026) */
/* L'ETAL DE L'HDV REFAIT, CHARGE DU PREMIER COUP (27/12/2026, « optimiser le chargement », Mathieu) : l'ancien etal partait chez tout le monde (1 Mo), puis 29zzzf-enutrof-hdv.js le
   remplacait par le nouveau et reconstruisait tous les batiments. ?etalneuf=0 : comme avant */
const ETAL_NEUF = typeof AP_ICI !== 'undefined' && AP_ICI && !/[?&]etalneuf=0/.test(location.search);
async function chargerModeles() {
  const texte = document.getElementById('chargement-texte');
  const fichiers = ['ile-ronde-jeu', 'batiments', 'tours', 'granges-niveaux', 'puits-niveaux', 'voliere-niveaux', 'etal-niveaux', 'arbaletes', 'enclos-modules', 'objets', 'ble-planche', 'cultures', 'cultures2', 'cultures3', 'cultures4', 'cultures5', 'montgolfiere', /* ('casino-jeu' retire le 27/11/2026 : l'ancien Casino, charge au demarrage pour sa seule montgolfiere, qui a son propre fichier ; son decor ne servait plus, 29zm-memoire.js) */ 'wabbits', 'monstres', 'monture', /* (les familles de monstres de combat : chargees au besoin, FAMILLES_MONSTRES, 27/11/2026) */ 'iop3', 'osa', 'cra', 'forgemagie2', 'atelier'];
  let faits = 0;
  const scenes = await Promise.all(fichiers.map((f) => chargerGlb('assets/modeles/jeu/' + (f === 'etal-niveaux' && ETAL_NEUF ? 'etal-niveaux-v2' : f === 'ile-ronde-jeu' && ILE2 ? 'ile-ferme-2' : f) + '.glb?v=' + VERSION_MODELES).then((sc) => { faits++; const pc = Math.round(100 * faits / fichiers.length), pct = document.getElementById('chargement-pct'); texte.textContent = ETAPES_CHARGEMENT[Math.min(ETAPES_CHARGEMENT.length - 1, Math.floor(pc / 100 * ETAPES_CHARGEMENT.length))]; if (pct) pct.textContent = pc + ' %'; else texte.textContent += ' ' + pc + ' %'; document.getElementById('chargement-barre').style.width = pc + '%'; return sc; })));
  const G = Object.fromEntries(fichiers.map((f, k) => [f, scenes[k]]));
  /* L'ILE RONDE (blender/ile-ronde-jeu.py) : chaque terrain existe en herbe (herbe_Tn) et en friche (friche_Tn), on montre l'un ou l'autre (majTerrains) ;
     le reste (le depart, le pourtour, l'eau, la roche du dessous) est fusionne en un seul modele. Plus d'arbres ni de pieces a extraire : ceux des
     anciennes sauvegardes sont devenus des decorations (migrerIleRonde) */
  if (ILE2) monterIle2(G['ile-ronde-jeu']); /* (29/12/2026 : l'ile refaite, un autre fichier et un autre montage, 29zzzzzzb-ferme-da.js) */ else {
  const ileT = versToon(G['ile-ronde-jeu'], { echelle: 0.012, souple: SOUPLE_ILE, sansContour: SC_ILE, eauIle: true, douce: true, centre: true }); ileT.updateMatrixWorld(true);
  /* LES CHUTES DU BORD (09/12/2026, « ameliore visuellement cet endroit », Mathieu, capture de la chute de l'etang) : les deux rubans de Blender qui tombaient du bord
     (le bout de la riviere, l'etang) et leurs boules d'ecume pendues dans le vide sont retires ; le jeu dessine de vraies chutes (chutesBord, 12-perso.js). Quelques
     rochers du pourtour sont gardes comme modeles, pour refermer le bord de ces deux cases avec les memes pierres (MODELES.rocsChute) */
  { const b = new T.Box3(), jeter = [], rocs = { rebord: [], rocher: [], mousse: [] };
    ileT.traverse((o) => { if (!o.isMesh || o.material.side === T.BackSide) return; const nom = o.name.replace(/\.?\d+$/, '').replace(/_\d+$/, '');
      if (nom === 'eau' || nom === 'ecume') { b.setFromObject(o); if (b.min.y < -2) jeter.push(o); } else if (rocs[nom] && rocs[nom].length < 12) rocs[nom].push(o); });
    jeter.forEach((o) => o.parent.remove(o));
    /* LE QUADRILLAGE DE L'EAU (09/12/2026, retire a la demande de Mathieu) : chaque case d'eau est une boite de Blender posee sur une dalle de sable ; a travers l'eau
       (transparente a 85 %), les joints des dalles de sable dessinaient un quadrillage sur l'etang et la riviere. L'eau devient opaque, dans la couleur qu'elle
       avait a l'ecran (#7FEDF4 : le bleu de l'eau et un peu du sable dessous, d'ou #5EB7D1) ; ses faces verticales sont retirees, elle n'est plus qu'une nappe */
    const sansCotes = new Set(); ileT.traverse((o) => { if (!o.isMesh || o.name.replace(/\.?\d+$/, '').replace(/_\d+$/, '') !== 'eau') return; o.material.color.set('#5eb7d1'); o.material.opacity = 1; if (sansCotes.has(o.geometry)) return; const g = o.geometry, n = g.attributes.normal; sansCotes.add(g); if (!n) return;
      const I = g.index ? g.index.array : null, nb = I ? I.length : g.attributes.position.count, garde = [];
      for (let i = 0; i < nb; i += 3) { const a = I ? I[i] : i, b = I ? I[i + 1] : i + 1, c = I ? I[i + 2] : i + 2; if (Math.abs(n.getY(a) + n.getY(b) + n.getY(c)) / 3 > 0.5) garde.push(a, b, c); }
      g.setIndex(garde); });
    MODELES.rocsChute = {}; Object.keys(rocs).forEach((k) => { MODELES.rocsChute[k] = rocs[k].map((o) => { const c = o.clone(true); o.matrixWorld.decompose(c.position, c.quaternion, c.scale); return c; }); }); }
  MODELES.arbres = []; MODELES.piecesIle = []; MODELES.ileTerrains = {};
  const detacher = (nom, touffes) => { const g = ileT.getObjectByName(nom); if (!g) return null; const e = new T.Group(); e.name = nom; g.parent.remove(g); e.add(g); return fusionner(e, touffes ? { caseDe: caseDeTouffe() } : {}); };
  TERRAINS.forEach((t) => { MODELES.ileTerrains[t.id] = { herbe: detacher('herbe_' + t.id, true), friche: detacher('friche_' + t.id, false) }; });
  /* le pourtour et la roche du dessous, en morceaux de 18 de cote : ce qui sort de l'ecran n'est pas dessine (fusionnes d'un bloc, ils l'etaient toujours) */
  MODELES.ileMorceaux = []; ['pourtour', 'dessous'].forEach((nom) => { const g = ileT.getObjectByName(nom); if (!g) return; const paquets = new Map(), v = new T.Vector3();
    g.children.slice().forEach((o) => { o.getWorldPosition(v); const k = Math.floor(v.x / 18) + '_' + Math.floor(v.z / 18); if (!paquets.has(k)) paquets.set(k, new T.Group()); paquets.get(k).attach(o); });
    g.parent.remove(g); paquets.forEach((e) => MODELES.ileMorceaux.push(fusionner(e))); });
  MODELES.ile = fusionner(ileT, { caseDe: caseDeTouffe() }); }
  const BATI = { normales: 0.012, sansContour: SC_BATI };
  versToon(G.batiments, BATI); versToon(G.objets, BATI);
  if (G.forgemagie2) { versToon(G.forgemagie2, BATI); MODELES.forge = gabaritEchelle(G.forgemagie2, 'AtelierForge2', 1, new T.Vector3(0, 0, 0)); MODELES.forge.userData.v2 = true; } /* (la forge a runes, blender/forgemagie2.py : pour tous depuis le 12/11/2026 ; l'ancienne, atelier-forge.glb, n'est plus chargee) */
  if (G.atelier) { versToon(G.atelier, BATI); MODELES.atelier = gabaritEchelle(G.atelier, 'Atelier', 1, new T.Vector3(0, 0, 0)); } /* l'atelier (blender/atelier.py, la piste A, 09/11/2026), d'une case */ /* l'atelier de forgemagie (blender/atelier-forge.py), d'une case */
  if (G['casino-jeu']) versToon(G['casino-jeu'], BATI); if (G.montgolfiere) versToon(G.montgolfiere, BATI); /* (la montgolfiere de la ferme, refaite a part le 11/11/2026 : nacelle creuse ; blender/casino.py --montgolfiere) */
  MODELES.montgolfiere = (G.montgolfiere && G.montgolfiere.getObjectByName('MontgolfiereSol')) || (G['casino-jeu'] && (G['casino-jeu'].getObjectByName('MontgolfiereSol') || G['casino-jeu'].getObjectByName('Montgolfiere'))); /* (l'ile ronde : posee dans l'herbe, amarree a ses piquets ; plus de ponton au-dessus du vide) */ if (G['casino-jeu']) MODELES.decorCasino = G['casino-jeu'].getObjectByName('DecorVisite'); /* (blender/casino.py --jeu) */
  modelesNiveaux(G); if (ETAL_NEUF) window.ETAL_V2 = true; /* 11/10/2026 : les batiments du niveau 1 au niveau 5 */
  MODELES.epouvantail = gabarit(G.batiments, 'epouvantail', 2.6, 'y');
  MODELES.kamaPiece = G.objets.getObjectByName('kama'); /* (le kama du jeu, pour le coffre en 3D : 16-progression.js, coffre3d) */
  MODELES.botte = gabarit(G.objets, 'botte', 1.0);
  MODELES.auge = gabarit(G.objets, 'auge', 1.5);
  MODELES.cloture = gabarit(G.objets, 'clotureDroite', 2.0);
  MODELES.panneau = gabarit(G.objets, 'panneau', 1.1);
  MODELES.portillon = gabarit(G.objets, 'portillonFerme', 2.0); /* ferme : l'enclos ne reste pas ouvert */
  versToon(G['ble-planche'], { normales: 0.008, souple: SOUPLE_CULTURES, sansContour: SC_CULT });
  versToon(G.cultures, { normales: 0.008, souple: SOUPLE_CULTURES, sansContour: SC_CULT });
  versToon(G.cultures2, { normales: 0.008, souple: SOUPLE_CULTURES, sansContour: SC_CULT }); /* les cultures de haut niveau (12/10/2026) */
  versToon(G.cultures3, { normales: 0.008, souple: SOUPLE_CULTURES, sansContour: SC_CULT }); versToon(G.cultures4, { normales: 0.008, souple: SOUPLE_CULTURES, sansContour: SC_CULT }); /* (le Sorgho de Moon, 02/11/2026) */ versToon(G.cultures5, { normales: 0.008, souple: SOUPLE_CULTURES, sansContour: SC_CULT }); /* (la Noctiflore, 11/11/2026) */ /* la Cawotte et la Fraise : oubliees jusqu'au 11/10/2026, leurs couleurs
    restaient brutes (terre #280d03 au lieu de #6e3f20), d'ou des sillons presque noirs (« ca fait un truc bizarre nan ? », Mathieu) */
  CULTURES.filter((c) => !c.p11 && !c.p12 /* (p12 : cultures7, 29zzzzc) */).forEach((c) => [0, 1, 2].forEach((k) => { /* (!c.p11 : le Lotus et la Courge de pluie ont leur propre fichier, charge par activerCulturesP11 ; a la sortie du palier 11, ils sont deja dans CULTURES, 23/11/2026) */ const n = c.id === 'ble' ? 'parcelle_A' + k : 'parcelle_' + (c.copie || c.id) + '_' + k; const src = (c.id === 'ble' ? G['ble-planche'] : G[c.glb || 'cultures']).getObjectByName(n); const g = src.clone(true); g.position.set(0, 0.02, 0); g.rotation.set(0, 0, 0);
    if (c.copie && c.teinte) { const t = new T.Color(c.teinte); g.traverse((o) => { const nom = (o.name || '').replace(/\.?\d+$/, ''); if (o.isMesh && o.material && o.material.color && nom !== 'terre' && nom !== 'sillon') { o.material = o.material.clone(); o.material.color.lerp(t, 0.72); } }); } /* (un modele d'attente : celui d'une autre culture, reteinte ; la plante de nuit, 11/11/2026) */
    MODELES[c.id + k] = g; }));
  const nu = MODELES.ble0.clone(true); /* (la parcelle nue, avant la fusion du ble) */ const enlever = []; nu.children.forEach((o) => { const nom = o.name.replace(/\.?\d+$/, ''); if (nom !== 'terre' && nom !== 'sillon') enlever.push(o); }); enlever.forEach((o) => nu.remove(o)); MODELES.nu = fusionner(nu, { parNom: true });
  CULTURES.filter((c) => !c.p11 && !c.p12 /* (p12 : cultures7, 29zzzzc) */).forEach((c) => [0, 1, 2].forEach((k) => { MODELES[c.id + k] = fusionner(MODELES[c.id + k], { parNom: true }); })); /* (!c.p11, 30/11/2026, « c'est quoi ce gros truc noir au milieu de mon ecran, sur mon ile ? », Mathieu : le Lotus et la Courge de pluie sont fusionnes par activerCulturesP11 ; quand leur fichier arrivait avant les autres modeles, ils etaient fusionnes une deuxieme fois ici, l'epaisseur de leurs contours etait divisee deux fois par le pas des positions en 16 bits : 4 unites au lieu de 8 mm, d'enormes taches brunes sur la ferme) */
  versToon(G.monstres, { normales: 0.01, sansContour: SC_MONSTRES });
  MODELES.tofu = gabarit(G.monstres, 'Tofu', 0.75, 'y'); /* (0,75 et non plus 0,85 depuis ses pattes et sa petite houppe, 22/10/2026 : le corps garde la meme taille) */
  MODELES.chafer = gabarit(G.monstres, 'Chafer', 1.5, 'y'); MODELES.royal = gabarit(G.monstres, 'BouftouRoyal', 2.7, 'y'); /* les vagues */
  versToon(G.monture, { normales: 0.01, sansContour: SC_MONSTRES }); MODELES.monture = gabarit(G.monture, 'Monture', 2.0, 'y'); /* la Dragodinde des raids (blender/monture.py) */
  versToon(G.wabbits, { normales: 0.01, sansContour: SC_MONSTRES, textures: true }); peintsRenduB(G.wabbits); /* Phase 2, palier 1 ; refaits le 08/12/2026 dans Blender, peints (blender/wabbits-v2.py) */
  [['wabbit', 'Wabbit', 1.35], ['wabbitNoir', 'WabbitNoir', 1.45], ['wabbitSquelette', 'WabbitSquelette', 1.45], ['woWabbit', 'WoWabbit', 1.8], ['wabbitSorciere', 'WabbitSorciere', 1.75], ['gwandWabbit', 'GwandWabbit', 2.3], ['waWabbit', 'WaWabbit', 2.7]].forEach(([k, n, h]) => { MODELES[k] = gabarit(G.wabbits, n, h, 'y'); });
  try { const sc = await chargerGlb('assets/modeles/jeu/sortie-vsa.glb?v=' + VERSION_MODELES); versToon(sc, { normales: 0.012, sansContour: SC_BATI }); MODELES.caleche = sc.getObjectByName('SortieCaleche'); } catch (err) { /* pas encore de modele */ }
  await chargerPersonnagesVsa(['marchand']); /* (les autres : a l'annonce d'une simu, 29zm-memoire.js) */
  ['iop3', 'osa', 'cra'].forEach((f) => { MODELES[f] = versToon(G[f], { echelle: 0.025, sansContour: SC_PERSO }); articuler(MODELES[f]); MODELES[f].scale.setScalar(0.5); });
  /* (les monstres a squelette du palier 9 et Moon ne se chargent plus au demarrage : seulement a l'Arene dev, chargerSquelettes, 26/10/2026) */
}
/* LES MONSTRES CHARGES AU BESOIN (27/11/2026, « on charge les choses au fur et a mesure, quand on lance quelque chose », Mathieu ; la memoire, 29zm-memoire.js) :
   les familles de monstres qui ne servent qu'en combat (Chafers, Bworks, Craqueleurs, Dragoeufs, Koalaks et Koulosse, le palier du Dragon Cochon) ne se chargent
   plus au demarrage : chargerFamille les charge quand une vague, une revanche, l'Arene ou l'ile des boss en a besoin (chargerSquelettes les demande, 22c), avec
   exactement les memes reglages qu'avant ; libererFamille les rend. Restent au demarrage : les Tofus, les Chafers de base et le Bouftou Royal (fichier monstres),
   les Wabbits (ils grignotent les champs) et la Dragodinde des raids */
const FAMILLES_MONSTRES = {
  chafers: { fichiers: ['chafers'], modeles: ['fantassin', 'gardien', 'archer', 'cuirasse'], faire: (G) => {
    versToon(G.chafers, { normales: 0.01, sansContour: SC_MONSTRES }); /* palier 2 (blender/chafers.py) */
    MODELES.fantassin = gabarit(G.chafers, 'ChaferFantassin', 1.75, 'y'); MODELES.gardien = gabarit(G.chafers, 'ChaferGardien', 2.1, 'y'); MODELES.archer = gabarit(G.chafers, 'ChaferArcher', 1.75, 'y'); G.chafers.traverse((o) => { if (/^bras_lance/.test(o.name)) o.userData.articule = true; }); MODELES.cuirasse = gabarit(G.chafers, 'ChaferCuirasse', 3.0, 'y'); fusionnerPivots(MODELES.cuirasse); /* (son bras libre lance la lance d'os, 31/10/2026) */
  } },
  bworks: { fichiers: ['bworks'], modeles: ['bwork', 'bworkArcher', 'bworkMage', 'bworkette', 'bworker'], faire: (G) => {
    versToon(G.bworks, { normales: 0.01, sansContour: SC_MONSTRES }); /* palier 3 : la Horde des Bworks (blender/bworks.py) */
    MODELES.bwork = gabarit(G.bworks, 'Bwork', 1.9, 'y'); MODELES.bworkArcher = gabarit(G.bworks, 'BworkArcher', 2.0, 'y'); MODELES.bworkMage = gabarit(G.bworks, 'BworkMage', 2.0, 'y'); MODELES.bworkette = gabarit(G.bworks, 'Bworkette', 1.65, 'y'); MODELES.bworker = gabarit(G.bworks, 'Bworker', 3.3, 'y');
  } },
  craqueleurs: { fichiers: ['craqueleurs'], modeles: ['craqueleur', 'craqueboule', 'craqLanceur', 'craqCristal', 'craqLegendaire'], faire: (G) => {
    versToon(G.craqueleurs, { normales: 0.01, sansContour: SC_MONSTRES });
    [['craqueleur', 'Craqueleur', 2.1], ['craqueboule', 'Craqueboule', 1.25], ['craqLanceur', 'CraqLanceur', 2.5], ['craqCristal', 'CraqCristal', 2.2], ['craqLegendaire', 'CraqLegendaire', 3.7]].forEach(([k, n, h]) => { MODELES[k] = gabarit(G.craqueleurs, n, h, 'y'); });
  } },
  dragoeufs: { fichiers: ['dragoeufs'], modeles: ['dragBlanc', 'dragNoir', 'dragArdoise', 'dragDore', 'crocabulia'], faire: (G) => {
    versToon(G.dragoeufs, { normales: 0.01, sansContour: SC_MONSTRES });
    G.dragoeufs.traverse((o) => { if (/^aile_pivot/.test(o.name)) o.userData.articule = true; }); /* (les grandes ailes de Crocabulia battent : pas soudees au corps, blender/dragoeufs.py, 31/10/2026) */
    [['dragBlanc', 'DragBlanc', 1.6], ['dragNoir', 'DragNoir', 2.0], ['dragArdoise', 'DragArdoise', 1.8], ['dragDore', 'DragDore', 1.9], ['crocabulia', 'Crocabulia', 4.2]].forEach(([k, n, h]) => { MODELES[k] = gabarit(G.dragoeufs, n, h, 'y'); });
    fusionnerPivots(MODELES.crocabulia); /* (chaque aile d'un seul tenant) */
  } },
  koalaks: { fichiers: ['koalaks', 'koulosse'], modeles: ['koalakImmature', 'koalakForestier', 'koalakFossoyeur', 'guerrierKoalak', 'koalakFarouche', 'mamaKoalak', 'maitreKoalak', 'dokAlako', 'momieKoalak', 'koalakGriotte', 'koalakReinette', 'koalakIndigo', 'koalakCoco', 'drakoalak', 'chevaucheurKoalak', 'chevaucheurKoalakPied', 'koulosse'], faire: (G) => {
    versToon(G.koalaks, { normales: 0.01, sansContour: SC_MONSTRES }); versToon(G.koulosse, { normales: 0.01, sansContour: SC_MONSTRES }); /* Phase 2, palier 2 (blender/koalaks.py, koulosse.py) */
    [['koalakImmature', 'KoalakImmature', 1.25], ['koalakForestier', 'KoalakForestier', 1.7], ['koalakFossoyeur', 'KoalakFossoyeur', 1.6], ['guerrierKoalak', 'GuerrierKoalak', 2.0], ['koalakFarouche', 'KoalakFarouche', 1.6],
    ['mamaKoalak', 'MamaKoalak', 1.75], ['maitreKoalak', 'MaitreKoalak', 1.7], ['dokAlako', 'DokAlako', 1.75], ['momieKoalak', 'MomieKoalak', 1.65], ['koalakGriotte', 'KoalakGriotte', 1.6], ['koalakReinette', 'KoalakReinette', 1.6],
    ['koalakIndigo', 'KoalakIndigo', 1.6], ['koalakCoco', 'KoalakCoco', 1.6], ['drakoalak', 'Drakoalak', 3.1], ['chevaucheurKoalak', 'ChevaucheurKoalak', 3.1], /* (27/11/2026, « ceux a monture devraient etre un peu plus grands », Mathieu : 2,6 avant) */ ['chevaucheurKoalakPied', 'ChevaucheurKoalakPied', 2.0]].forEach(([k, n, h]) => { MODELES[k] = gabarit(G.koalaks, n, h, 'y'); });
    MODELES.koulosse = gabarit(G.koulosse, 'Koulosse', 4.2, 'y');
  } },
  palier8: { fichiers: ['palier8', 'dragon-cochon'], modeles: ['cochonFarle', 'sanglier', 'sanglierFouisseur', 'donDorgan', 'donDussAng', 'gorgouille', 'porsalu', 'dragonCochon'], faire: (G) => {
    /* LE PALIER 8, le Repaire du Dragon Cochon (20/10/2026, blender/palier8.py et dragon-cochon.py) : des modeles a pivots (hanches, genoux, epaules, ailes,
    queue, anneaux de la larve) qui ne se soudent pas au corps ; cloner les relie sur chaque copie, le combat les anime (animerPattes) */
    [G.palier8, G['dragon-cochon']].forEach((sc) => { sc.traverse((o) => { if (PIVOT_P8.test(o.name)) o.userData.articule = true; }); versToon(sc, { normales: 0.01, sansContour: SC_P8 }); });
    [['cochonFarle', 'CochonFarle', 0.66], ['sanglier', 'Sanglier', 1.7], ['sanglierFouisseur', 'SanglierFouisseur', 1.7], ['donDorgan', 'DonDorgan', 2.875], ['donDussAng', 'DonDussAng', 2.875], /* (09/12/2026, Mathieu : le Cochon de Farle 40 % plus petit, les deux Dons 25 % plus grands) */ ['gorgouille', 'Gorgouille', 2.8], ['porsalu', 'Porsalu', 2.0]].forEach(([k, n, ht]) => { MODELES[k] = gabarit(G.palier8, n, ht, 'y'); MODELES[k].userData.pivots = true; });
    MODELES.dragonCochon = gabarit(G['dragon-cochon'], 'DragonCochon', 4.0, 'y'); MODELES.dragonCochon.userData.pivots = true;
  } } };
const familleDuModele = (m) => { for (const k in FAMILLES_MONSTRES) if (FAMILLES_MONSTRES[k].modeles.includes(m) || (FAMILLES_MONSTRES[k].cles || []).includes(m)) return k; return null; };
function chargerFamille(nom) { const F = FAMILLES_MONSTRES[nom]; if (!F || F.pret) return Promise.resolve(); if (F.p) return F.p;
  F.p = Promise.all(F.fichiers.map((f) => chargerGlb('assets/modeles/jeu/' + f + '.glb?v=' + VERSION_MODELES))).then((S) => { const G = Object.fromEntries(F.fichiers.map((f, k) => [f, S[k]])), avant = new Set(Object.keys(MODELES));
    F.faire(G); F.cles = Object.keys(MODELES).filter((k) => !avant.has(k)); F.pret = true; }).finally(() => { F.p = null; });
  return F.p; }
function chargerModelesMonstres(noms) { const fs = [...new Set((noms || []).map(familleDuModele).filter(Boolean))].filter((k) => !FAMILLES_MONSTRES[k].pret); return Promise.all(fs.map(chargerFamille)); }
function libererFamille(nom, garder) { const F = FAMILLES_MONSTRES[nom]; if (!F || !F.pret || F.p) return false; const cles = F.cles || F.modeles, M = cles.map((k) => MODELES[k]).filter(Boolean);
  cles.forEach((k) => { delete MODELES[k]; }); F.pret = false; if (typeof jeterTout === 'function') { const G = garder || ressourcesGardees([]); M.forEach((x) => jeterTout(x, G)); } return true; }
/* terre plus sombre quand le champ est arrose */
const MOUILLE = new Map();
function terreMouillee(m) { if (!MOUILLE.has(m.uuid)) { const n = m.clone(); n.color.multiplyScalar(0.62); MOUILLE.set(m.uuid, n); } return MOUILLE.get(m.uuid); }

