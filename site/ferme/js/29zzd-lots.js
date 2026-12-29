'use strict';
/* ===================== LES LOTS STATIQUES (chantier fluidité, 01/12/2026) =====================
   Mathieu : « je veux le jeu le plus fluide possible », « tu vas me trouver les meilleures solutions des meilleurs studios », « tu as le droit de me proposer des
   solutions qui nous sortent de notre schéma actuel ». Mesure (CHANTIER-FLUIDITE.md) : 82 à 94 % du temps d'une image part dans l'envoi des objets à la carte
   graphique, un par un. Ce que font les moteurs de jeu (« static batching ») : tout ce qui ne bouge pas et se dessine pareil est recopié dans quelques gros
   maillages, dessinés en un seul envoi chacun.

   Ici, c'est automatique, sans rien demander au reste du jeu :
     - toutes les deux images, on parcourt ce qui est visible dans la scène ; chaque maillage « simple » (toon uni ou à teintes, opaque, sans lueur ; ou contour sans
       vent) reçoit une signature : sa géométrie, sa matière, sa couleur, sa place ;
     - une signature qui n'a pas changé pendant LOTS.attente passages : le maillage est immobile, il entre dans le lot de sa case de carte (LOTS.cote de côté) ;
       le lot est un seul maillage (positions dans le monde, couleurs sur les sommets), l'original passe sur une couche que la caméra ne dessine pas ;
     - un original qui bouge, change de matière, de couleur, devient invisible ou disparaît : son lot est dissous tout de suite (tous ses originaux se redessinent
       eux-mêmes, donc jamais d'image fausse), puis refait sans lui.
   Les originaux restent dans la scène : les clics, les survols et tout le code du jeu les voient comme avant (les lancers de rayon regardent aussi la couche cachée).
   LOTS RELATIFS (01/12/2026) : une pièce qui bouge dans le monde mais reste fixe par rapport à un parent qui bouge (la montgolfière qui se balance d'un bloc,
   94 envois ; un bâtiment animé de 122 pièces) entre dans le lot de ce « porteur » : ses sommets sont recopiés dans le repère du porteur, et le lot prend à
   chaque image la matrice du porteur. Le porteur d'une pièce : son plus proche parent dont la matrice locale change (plusieurs passages de suite).
   Ce qui n'entre jamais dans un lot : les squelettes, les instances, le vent, l'eau, le transparent, les textures, les vitres, le perso et les monstres du combat.

   Interrupteur : ALLUMÉ POUR TOUS depuis la mise à jour globale du 01/12/2026. `?lots=0` dans l'adresse le coupe (et `?teintes=0`, `?allege=0` pour la fusion à
   teintes et les modèles allégés de 09-modeles.js), pour comparer ou dépanner. */
const LOTS = (() => { let on = true; try { on = new URLSearchParams(location.search).get('lots') !== '0'; } catch (e) { on = true; } /* (ALLUME POUR TOUS le 01/12/2026, « Mise a jour d'abord », Mathieu ; ?lots=0 dans l'adresse : le dessin d'avant, pour comparer ou depanner. A la premiere erreur dans son passage, il se coupe tout seul et le jeu continue comme avant) */
  return { on, couche: 5, cote: 24, attente: 1200, periode: 50, budgetMs: 2.5, calme: 300, enCours: null, reposPorteur: 8000, passesPorteur: 4, dodo: 2000, balayage: false, dormeurs: new Set(), journal: [], n: 0, dernier: 0, suivi: new Map(), lots: new Map(), relatifs: new Set(), mats: {}, stats: { passes: 0, msPasse: 0, lots: 0, membres: 0, relatifs: 0, construits: 0, dissous: 0, msConstruction: 0 } }; })();
/* (attente et periode en millisecondes, pas en images : à 144 images par seconde, vingt passages ne faisaient qu'un quart de seconde, et un effet de sort posé une
   demi-seconde entrait dans un lot puis le faisait refaire ; 421 lots construits pendant une vague. Immobile 1,2 s avant d'entrer, un passage toutes les 50 ms) */
const PLAT_LOT = T.Material.prototype.onBeforeCompile;
/* la sorte d'un maillage pour les lots : une lettre de matière + ombre portée + ombre reçue, 'c' (contour), ou null s'il n'y a pas droit.
   Lettres (01/12/2026, le laboratoire : 428 pièces toon et 251 pièces unies refusées pour leur seule matière) : t, v, u = toon vu de face, de dos, des deux côtés ;
   b, e, d = matière unie sans lumière (MeshBasicMaterial) de face, de dos, des deux côtés. Refusé : texture, transparence, nuanceur modifié (vent, eau), lueur,
   facettes, décalage de profondeur, tout ce qui ne s'écrit pas comme une pièce ordinaire. */
function classeLot(m) {
  const M = m.material, g = m.geometry; if (!M || Array.isArray(M) || !M.visible || !g || !g.attributes.position || !g.attributes.normal) return null;
  if (m.isSkinnedMesh || m.isInstancedMesh || m.renderOrder || m.customDepthMaterial || m.userData.lot || m.userData.sansLot || m.morphTargetInfluences) return null;
  const C = M.userData && M.userData.contour; if (C) return C.sp == null && M.side === T.BackSide && !M.transparent ? 'c' : null; /* (27/12/2026 : un contour qui s'efface quitte son lot, comme le reste. Au labo, la tour s'effacait devant le perso mais son contour restait plein dans le lot : le perso, les coequipiers et les monstres derriere elle etaient invisibles, passerelle comprise) */
  if (M.map || M.transparent || M.opacity !== 1 || M.onBeforeCompile !== PLAT_LOT || M.alphaMap || M.alphaTest || M.wireframe || !M.depthTest || !M.depthWrite || !M.colorWrite || M.polygonOffset || M.clippingPlanes || (M.userData && M.userData.vitre)) return null;
  const cote = M.side === T.FrontSide ? 0 : M.side === T.BackSide ? 1 : 2;
  if (M.isMeshToonMaterial) { if (M.emissiveMap || M.emissive.getHex() !== 0 || M.gradientMap !== grad || M.flatShading || M.normalMap || M.bumpMap || M.aoMap || M.lightMap || M.displacementMap) return null; return 'tvu'[cote] + (m.castShadow ? 1 : 0) + (m.receiveShadow ? 1 : 0); }
  if (M.isMeshBasicMaterial) { if (M.envMap || M.lightMap || M.aoMap || M.specularMap || M.fog === false || M.toneMapped === false || M.vertexColors) return null; return 'bed'[cote] + (m.castShadow ? 1 : 0) + '0'; }
  return null;
}
const matDeLot = (k) => { let m = LOTS.mats[k]; if (!m) { const side = k === 't' || k === 'b' ? T.FrontSide : k === 'v' || k === 'e' ? T.BackSide : T.DoubleSide;
    m = LOTS.mats[k] = k === 't' || k === 'u' || k === 'v' ? new T.MeshToonMaterial({ color: '#ffffff', gradientMap: grad, vertexColors: true, side }) : new T.MeshBasicMaterial({ color: '#ffffff', vertexColors: true, side }); } return m; };
function signatureLot(m) { const e = m.matrixWorld.elements, M = m.material; let h = m.geometry.id * 131.7 + M.id * 31.3 + (M.color ? M.color.getHex() : 0) * 0.001; for (let i = 0; i < 15; i++) h += e[i] * (1009.37 + i * 97.13); return h; }
const lotDe = (cle, cl, ep, por) => { let L = LOTS.lots.get(cle); if (!L) { L = { cle, cl, ep, por: por || null, membres: new Set(), mesh: null, sale: false, plages: new Map(), morts: 0, nv: 0, chantier: null }; LOTS.lots.set(cle, L); if (por) LOTS.relatifs.add(L); } return L; };
/* LES LOTS SANS A-COUP (01/12/2026). Le journal d'une vague 99 : un lot de 498 000 sommets refait d'un coup, 42 ms ; un autre de 169 000 sommets refait 8 fois en
   8 s, 15 ms chaque fois, parce qu'une pièce le quittait (un bâtiment qui tombe en ruine, une culture mangée). Deux règles :
   - une pièce qui QUITTE son lot : ses triangles sont retirés du maillage sur place (leurs indices écrasés, des triangles vides), elle se redessine elle-même ;
     rien n'est refait. Le lot n'est refait que s'il porte plus de 35 % de sommets morts ;
   - une pièce qui ARRIVE : elle continue de se dessiner elle-même pendant que le nouveau maillage du lot se construit PAR TRANCHES (LOTS.budgetMs par passage,
     un seul lot à la fois) ; l'ancien maillage reste affiché jusqu'à l'échange, fait en une image.
   L.plages : pour chaque pièce du maillage affiché, [premier indice, nombre d'indices, nombre de sommets]. */
function dissoudreLot(L) { /* tout défaire : le maillage disparaît, ses pièces se redessinent elles-mêmes */
  if (L.mesh) { scene.remove(L.mesh); L.mesh.geometry.dispose(); L.mesh = null; LOTS.stats.dissous++; }
  L.plages.forEach((pl, m) => { const s = LOTS.suivi.get(m); m.layers.mask = s && s.masque != null ? s.masque : 1; }); L.plages.clear(); L.morts = 0; L.nv = 0; L.chantier = null; L.sale = true;
}
function trouerLot(L, pl) { const I = L.mesh.geometry.index, a = I.array, v = a[pl[0]], fin = pl[0] + pl[1]; for (let k = pl[0]; k < fin; k++) a[k] = v;
  const r = I.updateRange; if (r.count !== -1) { const d = Math.min(r.offset, pl[0]), f = Math.max(r.offset + r.count, fin); r.offset = d; r.count = f - d; } else { r.offset = pl[0]; r.count = pl[1]; } /* (seule cette plage est renvoyée à la carte graphique) */
  I.needsUpdate = true; LOTS.stats.troues = (LOTS.stats.troues || 0) + 1; }
function sortirDuLot(m, s) { const L = LOTS.lots.get(s.cle); s.cle = null; s.por = null; if (!L) return; L.membres.delete(m);
  const pl = L.plages.get(m); if (pl) { if (L.mesh) trouerLot(L, pl); L.plages.delete(m); L.morts += pl[2]; m.layers.mask = s.masque != null ? s.masque : 1; }
  L.sale = true; }
const LOT_INV = new T.Matrix4(), LOT_REL = new T.Matrix4(), LOT_NM = new T.Matrix3(), LOT_V = new T.Vector3();
function ouvrirChantier(L) { const M = [], G = []; let nv = 0, ni = 0; L.membres.forEach((m) => { const g = m.geometry; M.push(m); G.push(g); nv += g.attributes.position.count; ni += g.index ? g.index.count : g.attributes.position.count; });
  if (!nv) return false; const teint = L.cl !== 'c';
  L.chantier = { M, G, k: 0, v: 0, nv, ni, ov: 0, oi: 0, teint, P: new Float32Array(nv * 3), N: new Int8Array(nv * 3), C: teint ? new Uint8Array(nv * 3) : null, I: nv > 65535 ? new Uint32Array(ni) : new Uint16Array(ni), plages: new Map(), ms: 0, tranches: 0,
    x0: Infinity, y0: Infinity, z0: Infinity, x1: -Infinity, y1: -Infinity, z1: -Infinity }; return true; }
/* avance le chantier jusqu'à l'heure donnée ; vrai quand tout est recopié */
function avancerChantier(L, fin) { const c = L.chantier, P = c.P, N = c.N, C = c.C, I = c.I, TR = 8000, td = performance.now(); c.tranches++;
  while (c.k < c.M.length) { const m = c.M[c.k], g = c.G[c.k], p = g.attributes.position, nA = g.attributes.normal, n = p.count;
    const mw = L.por ? LOT_REL.multiplyMatrices(LOT_INV.copy(L.por.matrixWorld).invert(), m.matrixWorld) : m.matrixWorld, e = mw.elements;
    if (c.v < n) { const nm = LOT_NM.getNormalMatrix(mw).elements, simple = !p.isInterleavedBufferAttribute && p.itemSize === 3 && !nA.isInterleavedBufferAttribute && nA.itemSize === 3;
      const cA = c.teint && m.material.vertexColors ? g.attributes.color : null, col = m.material.color, kc = cA && cA.normalized ? 1 : 255, cr = Math.round(col.r * 255), cg = Math.round(col.g * 255), cb = Math.round(col.b * 255);
      const e0 = e[0], e1 = e[1], e2 = e[2], e4 = e[4], e5 = e[5], e6 = e[6], e8 = e[8], e9 = e[9], e10 = e[10], e12 = e[12], e13 = e[13], e14 = e[14], ov = c.ov;
      let x0 = c.x0, y0 = c.y0, z0 = c.z0, x1 = c.x1, y1 = c.y1, z1 = c.z1;
      while (c.v < n) { if (performance.now() > fin) { c.x0 = x0; c.y0 = y0; c.z0 = z0; c.x1 = x1; c.y1 = y1; c.z1 = z1; c.ms += performance.now() - td; return false; } const v1 = Math.min(n, c.v + TR);
        if (simple) { const pa = p.array, na = nA.array;
          for (let i = c.v; i < v1; i++) { const a = i * 3, q = (ov + i) * 3, x = pa[a], y = pa[a + 1], z = pa[a + 2], X = e0 * x + e4 * y + e8 * z + e12, Y = e1 * x + e5 * y + e9 * z + e13, Z = e2 * x + e6 * y + e10 * z + e14;
            P[q] = X; P[q + 1] = Y; P[q + 2] = Z; if (X < x0) x0 = X; if (X > x1) x1 = X; if (Y < y0) y0 = Y; if (Y > y1) y1 = Y; if (Z < z0) z0 = Z; if (Z > z1) z1 = Z;
            const nx = na[a], ny = na[a + 1], nz = na[a + 2], tx = nm[0] * nx + nm[3] * ny + nm[6] * nz, ty = nm[1] * nx + nm[4] * ny + nm[7] * nz, tz = nm[2] * nx + nm[5] * ny + nm[8] * nz, l = 127 / (Math.sqrt(tx * tx + ty * ty + tz * tz) || 1);
            N[q] = Math.round(tx * l); N[q + 1] = Math.round(ty * l); N[q + 2] = Math.round(tz * l); } }
        else { const v = LOT_V; for (let i = c.v; i < v1; i++) { const q = (ov + i) * 3; v.fromBufferAttribute(p, i).applyMatrix4(mw); const X = v.x, Y = v.y, Z = v.z; P[q] = X; P[q + 1] = Y; P[q + 2] = Z; if (X < x0) x0 = X; if (X > x1) x1 = X; if (Y < y0) y0 = Y; if (Y > y1) y1 = Y; if (Z < z0) z0 = Z; if (Z > z1) z1 = Z;
            v.fromBufferAttribute(nA, i).applyMatrix3(LOT_NM).normalize(); N[q] = Math.round(v.x * 127); N[q + 1] = Math.round(v.y * 127); N[q + 2] = Math.round(v.z * 127); } }
        if (C) { if (cA) { for (let i = c.v; i < v1; i++) { const q = (ov + i) * 3; C[q] = Math.round(col.r * cA.getX(i) * kc); C[q + 1] = Math.round(col.g * cA.getY(i) * kc); C[q + 2] = Math.round(col.b * cA.getZ(i) * kc); } }
          else for (let i = c.v; i < v1; i++) { const q = (ov + i) * 3; C[q] = cr; C[q + 1] = cg; C[q + 2] = cb; } }
        c.v = v1; }
      c.x0 = x0; c.y0 = y0; c.z0 = z0; c.x1 = x1; c.y1 = y1; c.z1 = z1; }
    /* les triangles de la pièce (retournés si elle est en miroir) */
    const nb = g.index ? g.index.count : n, a = g.index ? g.index.array : null, miroir = mw.determinant() < 0, ov = c.ov, oi = c.oi;
    for (let i = 0; i < nb; i += 3) { const i0 = (a ? a[i] : i) + ov, i1 = (a ? a[i + 1] : i + 1) + ov, i2 = (a ? a[i + 2] : i + 2) + ov; I[oi + i] = i0; I[oi + i + 1] = miroir ? i2 : i1; I[oi + i + 2] = miroir ? i1 : i2; }
    c.plages.set(m, [oi, nb, n]); c.ov += n; c.oi += nb; c.k++; c.v = 0; }
  c.ms += performance.now() - td; return true; }
/* l'échange : le nouveau maillage remplace l'ancien dans la même image */
function finirChantier(L) { const c = L.chantier, tJ = performance.now(); L.chantier = null;
  const G = new T.BufferGeometry(); G.setAttribute('position', new T.BufferAttribute(c.P, 3)); G.setAttribute('normal', new T.BufferAttribute(c.N, 3, true)); if (c.C) G.setAttribute('color', new T.BufferAttribute(c.C, 3, true)); G.setIndex(new T.BufferAttribute(c.I, 1));
  { const cx = (c.x0 + c.x1) / 2, cy = (c.y0 + c.y1) / 2, cz = (c.z0 + c.z1) / 2; G.boundingBox = new T.Box3(new T.Vector3(c.x0, c.y0, c.z0), new T.Vector3(c.x1, c.y1, c.z1)); G.boundingSphere = new T.Sphere(new T.Vector3(cx, cy, cz), Math.hypot(c.x1 - c.x0, c.y1 - c.y0, c.z1 - c.z0) / 2); } /* (la boîte suivie pendant la recopie : pas de second parcours des sommets) */
  const mat = c.teint ? matDeLot(L.cl[0]) : contourMat(L.ep, null, false);
  const f = new T.Mesh(G, mat); f.name = 'lot'; f.userData.lot = true; f.castShadow = c.teint && L.cl[1] === '1'; f.receiveShadow = c.teint && L.cl[2] === '1'; f.raycast = () => {}; f.matrixAutoUpdate = false; if (L.por) { f.name = 'lot-relatif'; f.matrix.copy(L.por.matrixWorld); f.matrixWorld.copy(L.por.matrixWorld); }
  if (L.mesh) { scene.remove(L.mesh); L.mesh.geometry.dispose(); } scene.add(f); L.mesh = f; L.plages = c.plages; L.morts = 0; L.nv = c.nv;
  /* les pièces parties pendant le chantier : leurs triangles retirés tout de suite ; les autres passent sur la couche cachée */
  c.plages.forEach((pl, m) => { const sv = LOTS.suivi.get(m); if (sv && sv.cle === L.cle && L.membres.has(m)) m.layers.set(LOTS.couche); else { trouerLot(L, pl); c.plages.delete(m); L.morts += pl[2]; } });
  L.sale = L.membres.size > L.plages.size; /* (des pièces arrivées pendant le chantier : un autre tour) */ LOTS.stats.construits++;
  LOTS.journal.push([L.cle, L.plages.size, c.nv, +(c.ms + performance.now() - tJ).toFixed(1), Math.round(tJ), c.tranches]); if (LOTS.journal.length > 80) LOTS.journal.shift();
}
/* ---------- LE SOMMEIL DES OBJETS IMMOBILES (01/12/2026) ----------
   Profil d'une vague 99 : 13 % du temps d'une image à recalculer les matrices de TOUS les objets de la scène (three.js recompose la matrice locale de chacun à
   chaque image, puis sa matrice du monde et celles de ses enfants, même si rien n'a bougé ; 2 700 objets en vague). Ici, un sous-arbre dont aucun objet n'a
   changé de place, de rotation, d'échelle ni de parent depuis LOTS.dodo s'endort : sa racine reçoit une fonction updateMatrixWorld à elle, qui ne fait rien
   pendant le balayage que nous lançons avant chaque image (LOTS.balayage), sauf si la matrice de son parent a changé. Tout autre appel (le code du jeu qui
   demande une mise à jour, updateWorldMatrix, les boîtes englobantes) se comporte comme avant. Le passage des lots relit toutes les 50 ms la place de chaque
   objet : au premier changement, le dormeur est réveillé et recalculé tout de suite (au pire 50 ms après le changement, une fois, puis il suit normalement). */
function umwDormeur(force) {
  if (LOTS.balayage) { const P = this.parent; if (!P || P === scene) return; const e = P.matrixWorld.elements; let h = 0; for (let i = 0; i < 16; i++) h += e[i] * (1009.37 + i * 97.13); if (h === this.__hp) return; this.__hp = h; return this.__umw0.call(this, true); }
  return this.__umw0.call(this, force); }
function endormir(o) { if (o.__dort) return; if (!o.__umw0) o.__umw0 = Object.getPrototypeOf(o).updateMatrixWorld; o.__hp = NaN; o.__dort = true; o.updateMatrixWorld = umwDormeur; LOTS.dormeurs.add(o); }
function desinscrireDormeur(o) { if (!o.__dort) return; o.__dort = false; o.updateMatrixWorld = o.__umw0; LOTS.dormeurs.delete(o); } /* (son parent dort à sa place, ou il n'y a plus droit) */
/* LES DORMEURS RETIRES DE LA SCENE (01/12/2026, la nuit, « utilisation élevée de la mémoire : 2 Go », « ça freeze à mort, comme si ma mémoire pc saturait », Mathieu,
   après une demi-heure de laboratoire à quatre) : un objet endormi puis jeté (un cadavre de monstre, une flèche plantée, une marque au sol, un effet resté 2 s en
   place) restait dans LOTS.dormeurs pour toujours, et avec lui tout ce qu'il porte, ses géométries comprises : la mémoire de l'onglet montait sans fin pendant
   un long combat (mesuré à deux navigateurs, traces/chargement/plans-multi-fuite-MODELE.js : 570 objets retenus de plus par minute au laboratoire). Toutes les
   3 s, ceux qui ne tiennent plus à la scène sont rendus : réveillés, sortis de la liste, donc libérables. */
function purgerDormeurs() { let n = 0; LOTS.dormeurs.forEach((o) => { let r = o; while (r.parent) r = r.parent; if (r === scene) return; o.__dort = false; if (o.__umw0) o.updateMatrixWorld = o.__umw0; LOTS.dormeurs.delete(o); n++; }); if (n) LOTS.stats.rendus = (LOTS.stats.rendus || 0) + n; }
function reveiller(o) { if (!o.__dort) return; desinscrireDormeur(o); o.__umw0.call(o, true); LOTS.stats.reveils = (LOTS.stats.reveils || 0) + 1; }
/* LES OS NUS (29/12/2026, « verifie surtout les lag », Mathieu). Un monstre a squelette, c'est une peau et 25 a 60 os, chacun un objet de la scene : 59 monstres au labo ou 40 en vague,
   2 000 a 3 000 objets que chaque image passait en revue trois fois (le dessin, les ombres, ce passage-ci) alors qu'un os ne se dessine pas. Un os qui ne porte que des os est note « nu » :
   three.js ne descend plus dedans pour dessiner (visible = false ; ses matrices et ses gestes n'en dependent pas), et ce passage le saute 19 fois sur 20. Des qu'on lui accroche une piece
   (une arme, une fleche plantee, une flamme), lui et ceux du dessus redeviennent ordinaires, tout de suite. ?osnus=0 : comme avant */
const OS_NUS = { on: !/[?&]osnus=0/.test(location.search) };
function denuderOs(o) { for (let x = o; x && x.isBone; x = x.parent) if (x.__nu) { x.__nu = false; x.visible = true; } }
if (OS_NUS.on && LOTS.on) { const B = T.Bone.prototype;
  B.add = function () { const r = T.Object3D.prototype.add.apply(this, arguments); for (let i = 0; i < arguments.length; i++) { const a = arguments[i]; if (!(a && a.isBone && a.__nu)) { denuderOs(this); break; } } return r; };
  B.copy = function (source, recursif) { const r = T.Object3D.prototype.copy.call(this, source, recursif); if (source.__nu) this.visible = true; return r; }; } /* (la copie d'un os nu est un os ordinaire) */
function majLots() {
  if (!LOTS.on || typeof scene === 'undefined') return; const t0 = performance.now(), dtImage = t0 - (LOTS.tAppel || t0); LOTS.tAppel = t0; if (t0 - LOTS.dernier < LOTS.periode) return; LOTS.dernier = t0; LOTS.n++;
  if (t0 - (LOTS.tPurge || 0) > 3000) { LOTS.tPurge = t0; purgerDormeurs(); } /* (les dormeurs retirés de la scène : plus retenus) */
  const n = LOTS.n, S = LOTS.suivi, exclus = new Set(), sprites = [], plans = [], grains = [];
  if (typeof paysanMesh !== 'undefined' && paysanMesh) exclus.add(paysanMesh);
  if (typeof combat !== 'undefined' && combat && combat.monstres) combat.monstres.forEach((o) => { if (o.m) exclus.add(o.m); });
  const voir = (o, ex, por, tCh, dorm, inv) => { if (!o.visible) inv = true; /* (caché : rien à ranger dans un lot, mais sa place est suivie pour le sommeil) */ if (!ex && exclus.has(o)) ex = true; /* (ex : dans le perso ou un monstre du combat ; jamais de lot statique là, mais ses halos et ses plans comptent) */
    if (ex && o.__nu && o.__ex && !o.__dort && (n + o.id) % 20 && !(dorm && dorm.__dort)) return t0; /* (un os nu : rien a voir dessous ; revu en entier une fois sur vingt) */
    /* la matrice locale de ce noeud a-t-elle changé depuis le dernier passage ? (ml.t : la dernière fois, ml.c : combien de passages de suite, ml.por : le dernier
       passage où une pièce d'un lot relatif l'avait pour porteur). por : le porteur des pièces d'en dessous ; tCh : le dernier changement entre lui et ici */
    let ml = o.__ml; const dIci = dorm && dorm.__dort ? dorm : (o.__dort ? o : null); /* (le dormeur au-dessus d'ici, ou lui-même) */
    { let hl = 0; if (o.matrixAutoUpdate) { const p = o.position, q = o.quaternion, sc = o.scale; hl = p.x * 1009.37 + p.y * 1106.5 + p.z * 1203.63 + q._x * 1300.76 + q._y * 1397.89 + q._z * 1495.02 + q._w * 1592.15 + sc.x * 1689.28 + sc.y * 1786.41 + sc.z * 1883.54; }
      else { const el = o.matrix.elements; for (let i = 0; i < 16; i++) hl += el[i] * (1009.37 + i * 97.13); }
      if (!ml) { ml = o.__ml = { s: hl, t: t0, c: 0, por: 0, par: o.parent, peut: false }; if (dIci) reveiller(dIci); }
      else if (ml.s !== hl || ml.par !== o.parent) { ml.s = hl; ml.par = o.parent; ml.t = t0; ml.c++; if (dIci) reveiller(dIci); } else if (t0 - ml.t >= LOTS.attente) ml.c = 0; }
    const tIci = tCh > ml.t ? tCh : ml.t;
    if (inv) { /* rien à dessiner */ }
    else if (o.isSprite) { if (!ex && spriteEnLot(o)) sprites.push(o); }
    else if (o.isMesh) { if (planEnLot(o)) plans.push(o); else if (ex) { /* rien */ } else { const cl = classeLot(o); if (cl) { const M = o.material, base = o.geometry.id * 131.7 + M.id * 31.3 + (M.color ? M.color.getHex() : 0) * 0.001, sig = signatureLot(o); let s = S.get(o);
        if (!s) S.set(o, { sig, base, depuis: t0, cle: null, vu: n, masque: null, por: null, joint: 0 });
        else { s.vu = n; const bouge = s.sig !== sig; if (bouge) { s.sig = sig; s.depuis = t0; s.mv = 1; /* (mv : elle a bougé au moins une fois depuis qu'on la suit, un grain possible) */ }
          if (s.base !== base) { s.base = base; s.depuis = t0; if (s.cle) sortirDuLot(o, s); } /* (autre matière, autre géométrie, autre couleur) */
          else if (s.cle) { if (s.cle.charCodeAt(0) !== cl.charCodeAt(0) || (cl !== 'c' && s.cle.slice(0, 3) !== cl)) sortirDuLot(o, s);
            else if (s.por) { if (s.por !== por || tIci > s.joint) sortirDuLot(o, s); else s.por.__ml.por = n; } /* (lot relatif : même porteur, rien n'a bougé entre lui et la pièce) */
            else if (bouge) sortirDuLot(o, s); }
          else if (bouge || t0 - s.depuis < LOTS.attente) { /* elle bouge dans le monde : fixe par rapport à un porteur ? */
            if (por && t0 - tIci >= LOTS.attente) { let ep = 0, tete = cl; LOT_REL.multiplyMatrices(LOT_INV.copy(por.matrixWorld).invert(), o.matrixWorld);
              if (cl === 'c') { ep = +(M.userData.contour.ep * LOT_REL.getMaxScaleOnAxis()).toFixed(4); tete = 'c' + ep; }
              const cle = tete + '|R' + por.id, L = lotDe(cle, cl, ep, por); if (o.__grain) lacherGrain(o); /* (un grain qui se pose : il reprend sa couche avant qu'on la note) */ s.cle = cle; s.masque = o.layers.mask; s.por = por; s.joint = t0; por.__ml.por = n; L.membres.add(o); L.sale = true; L.tArr = t0; } }
          else if (t0 - s.depuis >= LOTS.attente) { const e = o.matrixWorld.elements; let ep = 0, tete = cl;
            if (cl === 'c') { ep = +(o.material.userData.contour.ep * o.matrixWorld.getMaxScaleOnAxis()).toFixed(4); tete = 'c' + ep; }
            const cle = tete + '|' + Math.floor(e[12] / LOTS.cote) + '_' + Math.floor(e[14] / LOTS.cote), L = lotDe(cle, cl, ep);
            if (o.__grain) lacherGrain(o); /* (un grain qui se pose : il reprend sa couche avant qu'on la note) */ s.cle = cle; s.masque = o.layers.mask; L.membres.add(o); L.sale = true; L.tArr = t0; } } } } }
    /* ce noeud porte-t-il ? il bouge pour de bon (plusieurs passages de suite, pas un déplacement d'un coup), ou il portait encore au dernier passage et n'est pas
       au repos depuis trop longtemps (au-delà, ses pièces retournent dans les lots du monde) */
    const porte = o !== scene && ((ml.c >= LOTS.passesPorteur && t0 - ml.t < LOTS.attente) || (ml.por >= n - 1 && t0 - ml.t < LOTS.reposPorteur));
    const ch = o.children, por2 = porte ? o : por, tCh2 = porte ? 0 : tIci, dBas = dIci && dIci.__dort ? dIci : null; let tSub = ml.t;
    for (let i = 0; i < ch.length; i++) { const tc = voir(ch[i], ex, por2, tCh2, dBas, inv); if (tc > tSub) tSub = tc; }
    /* le sommeil : ce noeud peut dormir si rien n'a bougé dans tout son sous-arbre depuis LOTS.dodo ; dorment ses enfants qui le peuvent quand lui ne le peut pas
       (les plus grands sous-arbres immobiles), jamais le perso, les monstres du combat, les lumières, les caméras ni nos propres lots */
    if (o.isBone && OS_NUS.on) { o.__ex = ex; if (ex) { let nu = true; for (let i = 0; i < ch.length; i++) if (!(ch[i].isBone && ch[i].__nu)) { nu = false; break; } if (!nu) { if (o.__nu) denuderOs(o); } else if (!o.__nu && o.visible) { o.__nu = true; o.visible = false; } } }
    const peut = ml.peut = !ex && o !== scene && t0 - tSub >= LOTS.dodo && !o.isLight && !o.isCamera && !o.userData.lot;
    for (let i = 0; i < ch.length; i++) { const c = ch[i], mc = c.__ml; if (!mc) continue; if (mc.peut && !peut) { if (!c.__dort) endormir(c); } else if (c.__dort) desinscrireDormeur(c); }
    return tSub; };
  voir(scene, false, null, 0, null, false); recenserSprites(sprites); recenserPlans(plans); LOTS.stats.dormeurs = LOTS.dormeurs.size;
  /* ceux qu'on n'a pas revus : cachés, retirés de la scène, ou plus admissibles */
  S.forEach((s, m) => { if (s.vu !== n) { if (s.cle) sortirDuLot(m, s); if (m.__grain) lacherGrain(m); S.delete(m); } else if (s.mv && !s.cle && grainEnLot(m)) grains.push(m); });
  recenserGrains(grains);
  /* refaire les lots à refaire, dans la limite du temps accordé à ce passage */
  const tb = performance.now(); let membres = 0, lots = 0;
  let relatifs = 0;
  let suivant = null;
  LOTS.lots.forEach((L, cle) => { if (!L.membres.size) { dissoudreLot(L); LOTS.lots.delete(cle); LOTS.relatifs.delete(L); return; }
    if (L.mesh) { lots++; membres += L.plages.size; if (L.por) relatifs++; }
    if (L.sale && !L.chantier) { /* à refaire ? des pièces arrivées, ou trop de sommets morts ; un lot relatif d'une seule pièce ne gagne rien */
      if (!(L.membres.size > L.plages.size || (L.nv && L.morts > 0.35 * L.nv)) || (L.por && L.membres.size < 2)) L.sale = false;
      else if (!suivant && t0 - (L.tArr || 0) >= LOTS.calme) suivant = L; } }); /* (on attend que les arrivées se calment : à l'entrée dans un lieu, les pièces se posent par vagues, et le lot se refaisait à chacune) */
  /* (le temps accordé suit la durée d'une image, 01/12/2026 : 2,5 ms à 60 images par seconde, 15 % de l'image en dessous, 16 ms au plus. Sur une machine à 10 images
     par seconde, celle qu'on veut aider, les lots mettaient sinon dix fois plus longtemps à se former, et c'est eux qui lui rendent ses images) */
  { const fin = tb + Math.max(LOTS.budgetMs, Math.min(16, dtImage * 0.15)); let L = LOTS.enCours; if (L && !L.chantier) L = LOTS.enCours = null;
    while (performance.now() < fin) { if (!L) { L = suivant; suivant = null; if (!L) break; if (!ouvrirChantier(L)) { L.sale = false; L = null; break; } LOTS.enCours = L; }
      if (avancerChantier(L, fin)) { finirChantier(L); L = LOTS.enCours = null; } else break; } }
  LOTS.stats.relatifs = relatifs;
  const st = LOTS.stats; st.passes++; st.msConstruction += performance.now() - tb; st.msPasse += performance.now() - t0; st.lots = lots; st.membres = membres;
}
/* tout défaire d'un coup (un changement de lieu qui vide la scène, ou pour comparer avant / après au banc) */
function viderLots() { LOTS.enCours = null; LOTS.lots.forEach((L) => dissoudreLot(L)); LOTS.lots.clear(); LOTS.relatifs.clear(); LOTS.suivi.clear(); recenserSprites([]); recenserPlans([]); viderGrains(); }
/* à chaque image : chaque lot relatif prend la place de son porteur (et disparaît avec lui) */
function majLotsRelatifs() { LOTS.relatifs.forEach((L) => { const f = L.mesh; if (!f) return; const P = L.por; let vis = true; for (let x = P; x; x = x.parent) { if (!x.visible) { vis = false; break; } if (!x.parent && x !== scene) vis = false; }
  f.visible = vis; if (vis) { f.matrix.copy(P.matrixWorld); f.matrixWorld.copy(P.matrixWorld); } }); }
/* ---------- LES HALOS DE LUMIERE EN UN SEUL ENVOI (01/12/2026) ----------
   En vague de nuit, 167 envois de plus : un sprite par lanterne, par groupe de fenêtres, par Lotus, par étoile d'aura, chacun avec sa propre matière. Comme pour
   les lots, sans toucher à leur code : les sprites à lumière additive (ordre de dessin indifférent) qui partagent une texture sont recopiés à chaque image dans
   un seul maillage de carrés tournés vers la caméra, avec leur place, leur taille, leur couleur et leur opacité du moment ; le sprite d'origine passe sur la
   couche cachée et continue d'être animé par son code. La liste est refaite au passage des lots (toutes les 50 ms), les valeurs à chaque image. */
const LOT_SPRITES = { groupes: new Map(), suivis: new Set(), stats: { sprites: 0, groupes: 0 } };
const spriteEnLot = (o) => { const M = o.material; return !!M && !Array.isArray(M) && M.isSpriteMaterial && M.blending === T.AdditiveBlending && !!M.map && M.visible && M.sizeAttenuation !== false && !M.alphaMap && !o.userData.sansLot; };
function recenserSprites(liste) { /* (liste : les sprites vus par le passage des lots, visibles et admissibles) */
  const G = LOT_SPRITES.groupes, vus = new Set(liste); G.forEach((g) => { g.sprites.length = 0; });
  LOT_SPRITES.suivis.forEach((o) => { if (!vus.has(o)) { o.layers.mask = o.userData.masqueLot != null ? o.userData.masqueLot : 1; LOT_SPRITES.suivis.delete(o); } });
  liste.forEach((o) => { const M = o.material, cle = M.map.id + '|' + (M.depthTest ? 1 : 0) + '|' + (o.renderOrder || 0); let g = G.get(cle);
    if (!g) { const geo = new T.BufferGeometry(), mat = new T.MeshBasicMaterial({ map: M.map, transparent: true, depthWrite: false, depthTest: M.depthTest, blending: T.AdditiveBlending, vertexColors: true, fog: false });
      g = { sprites: [], cap: 0, geo, mesh: new T.Mesh(geo, mat) }; g.mesh.name = 'lot-sprites'; g.mesh.userData.lot = true; g.mesh.frustumCulled = false; g.mesh.renderOrder = o.renderOrder || 0; g.mesh.raycast = () => {}; g.mesh.matrixAutoUpdate = false; scene.add(g.mesh); G.set(cle, g); }
    g.sprites.push(o); if (!LOT_SPRITES.suivis.has(o)) { o.userData.masqueLot = o.layers.mask; LOT_SPRITES.suivis.add(o); } o.layers.set(LOTS.couche); });
  G.forEach((g, cle) => { if (!g.sprites.length) { scene.remove(g.mesh); g.geo.dispose(); g.mesh.material.dispose(); G.delete(cle); } });
}
function majLotSprites() {
  const e = camera.matrixWorld.elements, rx = e[0], ry = e[1], rz = e[2], ux = e[4], uy = e[5], uz = e[6]; let total = 0;
  const QX = [-0.5, 0.5, 0.5, -0.5], QY = [-0.5, -0.5, 0.5, 0.5];
  LOT_SPRITES.groupes.forEach((g) => { const n = g.sprites.length;
    if (n > g.cap) { g.cap = Math.max(16, n * 2); const P = new Float32Array(g.cap * 12), C = new Float32Array(g.cap * 16), U = new Float32Array(g.cap * 8), I = new Uint16Array(g.cap * 6);
      for (let k = 0; k < g.cap; k++) { U.set([0, 0, 1, 0, 1, 1, 0, 1], k * 8); I.set([k * 4, k * 4 + 1, k * 4 + 2, k * 4, k * 4 + 2, k * 4 + 3], k * 6); }
      g.geo.setAttribute('position', new T.BufferAttribute(P, 3)); g.geo.setAttribute('color', new T.BufferAttribute(C, 4)); g.geo.setAttribute('uv', new T.BufferAttribute(U, 2)); g.geo.setIndex(new T.BufferAttribute(I, 1)); g.geo.attributes.position.usage = T.DynamicDrawUsage; g.geo.attributes.color.usage = T.DynamicDrawUsage; }
    const P = g.geo.attributes.position.array, C = g.geo.attributes.color.array; let k = 0;
    for (let i = 0; i < n; i++) { const o = g.sprites[i]; let vis = true; for (let x = o; x; x = x.parent) { if (!x.visible) { vis = false; break; } if (!x.parent && x !== scene) vis = false; } /* (caché ou retiré depuis le dernier passage) */
      const M = o.material, op = M.opacity; if (!vis || !(op > 0.002)) continue;
      const m = o.matrixWorld.elements, sx = Math.hypot(m[0], m[1], m[2]), sy = Math.hypot(m[4], m[5], m[6]), cx = o.center.x - 0.5, cy = o.center.y - 0.5, rot = M.rotation || 0, co = Math.cos(rot), si = Math.sin(rot), col = M.color;
      for (let q = 0; q < 4; q++) { const lx = (QX[q] - cx) * sx, ly = (QY[q] - cy) * sy, x2 = co * lx - si * ly, y2 = si * lx + co * ly, a = (k * 4 + q) * 3, b = (k * 4 + q) * 4;
        P[a] = m[12] + rx * x2 + ux * y2; P[a + 1] = m[13] + ry * x2 + uy * y2; P[a + 2] = m[14] + rz * x2 + uz * y2; C[b] = col.r; C[b + 1] = col.g; C[b + 2] = col.b; C[b + 3] = op; }
      k++; }
    g.geo.setDrawRange(0, k * 6); g.geo.attributes.position.needsUpdate = true; g.geo.attributes.color.needsUpdate = true; g.mesh.visible = k > 0; total += k; });
  LOT_SPRITES.stats.sprites = total; LOT_SPRITES.stats.groupes = LOT_SPRITES.groupes.size;
}
/* ---------- LES PLANS TRANSPARENTS EN UN SEUL ENVOI (01/12/2026) ----------
   Mesure en vague 99, ferme attaquée (plans-perf-effets-qui.js) : 204 envois pour les feux des bâtiments (une braise, une lueur, une bouffée de fumée = un plan
   avec sa propre matière, pour avoir sa propre opacité), 25 pour les ombres rondes des monstres ; et une ferme en ruine garde ses feux après la vague. Comme pour
   les halos : les plans en matière simple (MeshBasicMaterial transparent, sans écriture de profondeur) qui se dessinent pareil (texture, mélange, ordre, face ;
   et couleur quand le mélange n'est pas additif) sont recopiés à chaque image dans un seul maillage, sommets posés par la matrice de chaque plan, couleur et
   opacité du moment sur les sommets. Le plan d'origine passe sur la couche cachée et son code continue de l'animer.
   - À partir de 3 plans pareils seulement : un plan seul (un voile, un fond) reste comme il est.
   - Mélange normal : les plans du groupe sont triés du plus loin au plus près à chaque image, comme le faisait le moteur.
   - (01/12/2026, plus tard) PAS SEULEMENT DES PLANS : les marques au sol des sorts (zones, cercles des graines, anneaux et tirets des attaques : une centaine
     d'envois en vague 99, chacune avec sa matière pour avoir sa propre opacité) sont des disques, des anneaux et des formes plates. Toute petite pièce de cette
     sorte de matière (400 sommets au plus) entre maintenant dans ces groupes, sommets et triangles recopiés tels quels ; le décalage de profondeur de la matière
     (polygonOffset) fait partie de ce qui doit être pareil.
   - Le maillage est centré sur ses plans, pour que le moteur le trie contre les autres objets transparents à sa vraie distance. */
const LOT_PLANS = { groupes: new Map(), suivis: new Set(), mini: 3, sommets: 400, stats: { plans: 0, groupes: 0 } };
const AVANT_RENDU_LOT = T.Object3D.prototype.onBeforeRender;
function planEnLot(o) { const M = o.material, g = o.geometry;
  if (!M || Array.isArray(M) || !M.isMeshBasicMaterial || !M.transparent || M.depthWrite !== false || !M.visible || M.alphaMap || M.alphaTest || M.vertexColors || M.envMap || M.lightMap || M.aoMap || M.specularMap || M.wireframe) return false;
  if (M.blending !== T.AdditiveBlending && M.blending !== T.NormalBlending) return false; if (M.onBeforeCompile !== PLAT_LOT || M.clippingPlanes) return false;
  if (!g || !g.attributes) return false; { const P = g.attributes.position, U = g.attributes.uv, I = g.index; /* (une petite pièce aux tampons ordinaires, dessinée en entier) */
    if (!P || P.isInterleavedBufferAttribute || P.normalized || P.itemSize !== 3 || P.count > LOT_PLANS.sommets || P.count < 3 || (g.morphAttributes && g.morphAttributes.position)) return false;
    if (M.map && (!U || U.isInterleavedBufferAttribute || U.normalized || U.itemSize !== 2)) return false; if (I && I.isInterleavedBufferAttribute) return false;
    if (g.drawRange.start !== 0 || g.drawRange.count !== Infinity) return false; }
  if (o.isSkinnedMesh || o.isInstancedMesh || o.userData.lot || o.userData.sansLot || o.onBeforeRender !== AVANT_RENDU_LOT || o.customDepthMaterial) return false;
  if ((o.layers.mask & 1) === 0 && !LOT_PLANS.suivis.has(o)) return false; /* (un plan rangé exprès sur une autre couche n'est pas pour cette caméra) */
  for (let x = o.parent; x; x = x.parent) if (x.isGroup) return !x.renderOrder; /* (un groupe qui impose son ordre de dessin : on n'y touche pas) */
  return true; }
function recenserPlans(liste) { /* (liste : les plans vus par le passage des lots, visibles et admissibles) */
  const G = LOT_PLANS.groupes, R = new Map();
  liste.forEach((o) => { const M = o.material, add = M.blending === T.AdditiveBlending, cle = (M.map ? M.map.id : 0) + '|' + (add ? 'a' : 'n' + M.color.getHex()) + '|' + (M.depthTest ? 1 : 0) + '|' + M.side + '|' + (o.renderOrder || 0) + '|' + (M.fog ? 1 : 0) + (M.toneMapped ? 1 : 0) + (M.premultipliedAlpha ? 1 : 0) + (M.polygonOffset ? '|' + M.polygonOffsetFactor + ',' + M.polygonOffsetUnits : '');
    let r = R.get(cle); if (!r) R.set(cle, r = []); r.push(o); });
  const vus = new Set(); G.forEach((g) => { g.plans.length = 0; });
  R.forEach((r, cle) => { if (r.length < LOT_PLANS.mini) return; let g = G.get(cle);
    if (!g) { const o = r[0], M = o.material, geo = new T.BufferGeometry(), mat = new T.MeshBasicMaterial({ map: M.map, transparent: true, depthWrite: false, depthTest: M.depthTest, blending: M.blending, side: M.side, vertexColors: true, fog: M.fog, toneMapped: M.toneMapped, premultipliedAlpha: M.premultipliedAlpha, polygonOffset: M.polygonOffset, polygonOffsetFactor: M.polygonOffsetFactor, polygonOffsetUnits: M.polygonOffsetUnits });
      g = { plans: [], vis: [], capV: 0, capI: 0, grand: false, geo, trier: M.blending !== T.AdditiveBlending, mesh: new T.Mesh(geo, mat) }; g.mesh.name = 'lot-plans'; g.mesh.userData.lot = true; g.mesh.frustumCulled = false; g.mesh.renderOrder = o.renderOrder || 0; g.mesh.raycast = () => {}; g.mesh.matrixAutoUpdate = false; g.mesh.visible = false; scene.add(g.mesh); G.set(cle, g); }
    for (let i = 0; i < r.length; i++) { const o = r[i]; g.plans.push(o); vus.add(o); if (!LOT_PLANS.suivis.has(o)) { o.userData.masqueLot = o.layers.mask; LOT_PLANS.suivis.add(o); } o.layers.set(LOTS.couche); } });
  LOT_PLANS.suivis.forEach((o) => { if (!vus.has(o)) { o.layers.mask = o.userData.masqueLot != null ? o.userData.masqueLot : 1; LOT_PLANS.suivis.delete(o); } });
  G.forEach((g, cle) => { if (!g.plans.length) { scene.remove(g.mesh); g.geo.dispose(); g.mesh.material.dispose(); G.delete(cle); } });
}
const triPlans = (a, b) => b.userData.profLot - a.userData.profLot;
function majLotPlans() {
  const ce = camera.matrixWorld.elements, ox = ce[12], oy = ce[13], oz = ce[14], dx = -ce[8], dy = -ce[9], dz = -ce[10]; let total = 0;
  LOT_PLANS.groupes.forEach((g) => { const n = g.plans.length, V = g.vis; V.length = 0;
    let sx = 0, sy = 0, sz = 0, nv = 0, ni = 0;
    for (let i = 0; i < n; i++) { const o = g.plans[i]; let vis = true; for (let x = o; x; x = x.parent) { if (!x.visible) { vis = false; break; } if (!x.parent && x !== scene) vis = false; } /* (caché ou retiré depuis le dernier passage) */
      if (!vis || !(o.material.opacity > 0.002)) continue; const m = o.matrixWorld.elements, G = o.geometry, pc = G.attributes.position.count; sx += m[12]; sy += m[13]; sz += m[14]; o.userData.profLot = (m[12] - ox) * dx + (m[13] - oy) * dy + (m[14] - oz) * dz; nv += pc; ni += G.index ? G.index.count : pc; V.push(o); }
    const k = V.length; if (!k) { g.mesh.visible = false; g.geo.setDrawRange(0, 0); return; }
    if (nv > g.capV || ni > g.capI) { g.capV = Math.max(64, nv * 2); g.capI = Math.max(96, ni * 2); g.grand = g.capV > 65535; /* (plus grand : de nouveaux tampons, deux fois le besoin du moment) */
      g.geo.setAttribute('position', new T.BufferAttribute(new Float32Array(g.capV * 3), 3)); g.geo.setAttribute('color', new T.BufferAttribute(new Float32Array(g.capV * 4), 4)); g.geo.setAttribute('uv', new T.BufferAttribute(new Float32Array(g.capV * 2), 2)); g.geo.setIndex(new T.BufferAttribute(g.grand ? new Uint32Array(g.capI) : new Uint16Array(g.capI), 1));
      g.geo.attributes.position.usage = T.DynamicDrawUsage; g.geo.attributes.color.usage = T.DynamicDrawUsage; g.geo.attributes.uv.usage = T.DynamicDrawUsage; g.geo.index.usage = T.DynamicDrawUsage; }
    const cx = sx / k, cy = sy / k, cz = sz / k; if (g.trier && k > 1) V.sort(triPlans);
    const P = g.geo.attributes.position.array, C = g.geo.attributes.color.array, U = g.geo.attributes.uv.array, I = g.geo.index.array; let v0 = 0, i0 = 0;
    for (let i = 0; i < k; i++) { const o = V[i], m = o.matrixWorld.elements, G = o.geometry, gp = G.attributes.position.array, gu = G.attributes.uv ? G.attributes.uv.array : null, gi = G.index ? G.index.array : null, pc = G.attributes.position.count, M = o.material, col = M.color, cr = col.r, cg = col.g, cb = col.b, op = M.opacity;
      for (let q = 0; q < pc; q++) { const x = gp[q * 3], y = gp[q * 3 + 1], z = gp[q * 3 + 2], a = (v0 + q) * 3, b = (v0 + q) * 4;
        P[a] = m[0] * x + m[4] * y + m[8] * z + m[12] - cx; P[a + 1] = m[1] * x + m[5] * y + m[9] * z + m[13] - cy; P[a + 2] = m[2] * x + m[6] * y + m[10] * z + m[14] - cz;
        C[b] = cr; C[b + 1] = cg; C[b + 2] = cb; C[b + 3] = op; }
      if (gu) { const u = v0 * 2, nu = pc * 2; for (let q = 0; q < nu; q++) U[u + q] = gu[q]; }
      if (gi) { const ng = gi.length; for (let q = 0; q < ng; q++) I[i0 + q] = gi[q] + v0; i0 += ng; } else { for (let q = 0; q < pc; q++) I[i0 + q] = v0 + q; i0 += pc; }
      v0 += pc; }
    g.mesh.matrix.makeTranslation(cx, cy, cz); g.mesh.matrixWorld.copy(g.mesh.matrix);
    g.geo.setDrawRange(0, i0); g.geo.attributes.position.needsUpdate = true; g.geo.attributes.color.needsUpdate = true; g.geo.attributes.uv.needsUpdate = true; g.geo.index.needsUpdate = true; g.mesh.visible = true; total += k; });
  LOT_PLANS.stats.plans = total; LOT_PLANS.stats.groupes = LOT_PLANS.groupes.size;
}
/* ---------- LE PERSO CACHE PAR LE DECOR, SANS A-COUP (laboratoire, 01/12/2026) ----------
   Six fois par seconde, persoCacheLabo (29c-ile-wabbits.js) lance deux rayons du perso vers la caméra contre le décor autour de lui, en essayant TOUS ses triangles
   (plus de 100 000 par morceau de flore) : 5 à 17 ms d'un coup, une image bloquée toutes les 160 ms. Ici, chaque maillage reçoit une fois une grille de 24 x 24
   cases qui range ses triangles ; un rayon ne regarde que les cases qu'il traverse. Même réponse (les faces tournées vers le perso, à plus de 0,35, plus haut que
   1,2 au-dessus de ses pieds), des centaines de fois moins de triangles essayés. */
function grilleDeRayon(m) {
  const g = m.geometry; if (g.userData.grilleR) return g.userData.grilleR; const P = g.attributes.position, A = P.array, S = P.data ? P.data.stride : 3, D = P.offset || 0, /* (S, D : le pas et le depart des sommets ranges avec leur remplissage, les modeles compresses du labo ; lus de 3 en 3, la grille etait fausse et pesait dix fois trop, 28/12/2026) */ I = g.index ? g.index.array : null, nt = Math.floor((I ? I.length : P.count) / 3);
  if (!g.boundingBox) g.computeBoundingBox(); const b = g.boundingBox, N = 24, x0 = b.min.x, z0 = b.min.z, dx = Math.max(1e-9, (b.max.x - x0) / N), dz = Math.max(1e-9, (b.max.z - z0) / N);
  const ci = (x) => Math.min(N - 1, Math.max(0, Math.floor((x - x0) / dx))), cj = (z) => Math.min(N - 1, Math.max(0, Math.floor((z - z0) / dz))), debut = new Uint32Array(N * N + 1);
  const cases = (t, f) => { const a = (I ? I[t * 3] : t * 3) * S + D, bq = (I ? I[t * 3 + 1] : t * 3 + 1) * S + D, c = (I ? I[t * 3 + 2] : t * 3 + 2) * S + D;
    const i0 = ci(Math.min(A[a], A[bq], A[c])), i1 = ci(Math.max(A[a], A[bq], A[c])), j0 = cj(Math.min(A[a + 2], A[bq + 2], A[c + 2])), j1 = cj(Math.max(A[a + 2], A[bq + 2], A[c + 2]));
    for (let j = j0; j <= j1; j++) for (let i = i0; i <= i1; i++) f(j * N + i, t); };
  for (let t = 0; t < nt; t++) cases(t, (c) => { debut[c + 1]++; }); for (let c = 0; c < N * N; c++) debut[c + 1] += debut[c];
  const tris = new Uint32Array(debut[N * N]), pose = debut.slice(0, N * N); for (let t = 0; t < nt; t++) cases(t, (c, tt) => { tris[pose[c]++] = tt; });
  return (g.userData.grilleR = { N, x0, z0, dx, dz, debut, tris, vu: new Uint32Array(N * N), tic: 0, ci, cj });
}
const RAY_L = { inv: new T.Matrix4(), o: new T.Vector3(), d: new T.Vector3(), w: new T.Vector3() };
function rayonCache(m, origine, dir, loin, yMin) { /* vrai si une face du maillage tournée vers l'origine coupe le rayon à plus de 0,35, plus haut que yMin */
  const G = grilleDeRayon(m), g = m.geometry, A = g.attributes.position.array, S = g.attributes.position.data ? g.attributes.position.data.stride : 3, D = g.attributes.position.offset || 0, I = g.index ? g.index.array : null, R = RAY_L, o = R.o, d = R.d;
  R.inv.copy(m.matrixWorld).invert(); o.copy(origine).applyMatrix4(R.inv); d.copy(origine).addScaledVector(dir, loin).applyMatrix4(R.inv).sub(o);
  const N = G.N; G.tic++; if (G.tic > 4e9) { G.tic = 1; G.vu.fill(0); }
  /* (01/12/2026, le soir de la sortie : « j'ai crash salle 1, je peux plus cliquer nulle part », « la page ne répond pas », Mathieu. Le nombre de pas suivait
     la longueur du rayon divisée par la taille d'une case ; pour une pièce PLATE (un panneau, une grille : épaisseur nulle, case de 1e-9), cela faisait des
     dizaines de milliards de pas : la page se figeait pour de bon dès l'entrée dans une salle du laboratoire. Maintenant le rayon est d'abord coupé à la
     boîte de la grille (il ne parcourt que le tronçon qui la traverse), et le nombre de pas est plafonné quoi qu'il arrive) */
  let t0 = 0, t1 = 1; { const coupe = (oo, dd, lo, hi) => { if (Math.abs(dd) < 1e-12) { if (oo < lo || oo > hi) t1 = -1; return; } let a = (lo - oo) / dd, b = (hi - oo) / dd; if (a > b) { const sw = a; a = b; b = sw; } if (a > t0) t0 = a; if (b < t1) t1 = b; };
    coupe(o.x, d.x, G.x0 - G.dx, G.x0 + G.dx * (N + 1)); coupe(o.z, d.z, G.z0 - G.dz, G.z0 + G.dz * (N + 1)); }
  if (!(t1 >= t0)) return false; /* (le rayon passe à côté de la pièce) */
  const dt = t1 - t0, n = Math.min(8 * N, Math.max(1, Math.ceil(Math.max(Math.abs(d.x) * dt / G.dx, Math.abs(d.z) * dt / G.dz) * 2)));
  for (let k = 0; k <= n; k++) { const tk = t0 + dt * k / n, x = o.x + d.x * tk, z = o.z + d.z * tk;
    for (let dj = -1; dj <= 1; dj++) for (let di = -1; di <= 1; di++) { const i = G.ci(x) + di, j = G.cj(z) + dj; if (i < 0 || j < 0 || i >= N || j >= N) continue; const c = j * N + i; if (G.vu[c] === G.tic) continue; G.vu[c] = G.tic;
      for (let q = G.debut[c]; q < G.debut[c + 1]; q++) { const t = G.tris[q], a = (I ? I[t * 3] : t * 3) * S + D, b = (I ? I[t * 3 + 1] : t * 3 + 1) * S + D, cc = (I ? I[t * 3 + 2] : t * 3 + 2) * S + D;
        const e1x = A[b] - A[a], e1y = A[b + 1] - A[a + 1], e1z = A[b + 2] - A[a + 2], e2x = A[cc] - A[a], e2y = A[cc + 1] - A[a + 1], e2z = A[cc + 2] - A[a + 2];
        const px = d.y * e2z - d.z * e2y, py = d.z * e2x - d.x * e2z, pz = d.x * e2y - d.y * e2x, det = e1x * px + e1y * py + e1z * pz; if (det < 1e-12) continue; /* (det > 0 : la face regarde l'origine) */
        const tx = o.x - A[a], ty = o.y - A[a + 1], tz = o.z - A[a + 2], u = (tx * px + ty * py + tz * pz) / det; if (u < 0 || u > 1) continue;
        const qx = ty * e1z - tz * e1y, qy = tz * e1x - tx * e1z, qz = tx * e1y - ty * e1x, v = (d.x * qx + d.y * qy + d.z * qz) / det; if (v < 0 || u + v > 1) continue;
        const tt = (e2x * qx + e2y * qy + e2z * qz) / det; if (tt < 0 || tt > 1 || tt * loin <= 0.35) continue;
        R.w.set(o.x + d.x * tt, o.y + d.y * tt, o.z + d.z * tt).applyMatrix4(m.matrixWorld); if (R.w.y > yMin) return true; } } }
  return false;
}
function persoCacheLaboRapide() { /* la même sélection que persoCacheLabo, le rayon par la grille */
  if (!ileWabbits) return false; const I = ileWabbits.userData, p = paysanMesh.position, P = etatPerso(), dir = TROU_LABO.uDir.value, L = [], px = p.x - DONJON.x, pz = p.z - DONJON.z;
  const prendre = (g, sauf) => g.traverse((m) => { if (m.isMesh && m.visible && m.material && m.material.side !== T.BackSide && !m.isSkinnedMesh && !m.isInstancedMesh && m.geometry && m.geometry.attributes.position && !(sauf && sauf.includes(m))) L.push(m); });
  if (P.mode === 'salle') { const S = I.salles[P.i]; if (S) prendre(S.grp, [S.clic, S.sortie]); }
  else ileWabbits.children.forEach((g) => { const k = /^flore_(-?\d+),(-?\d+)$/.exec(g.name); if (k && Math.hypot((+k[1] + 0.5) * 24 - px, (+k[2] + 0.5) * 24 - pz) < 30) prendre(g); });
  const o = new T.Vector3(); for (const h of [0.9, 1.7]) { o.set(p.x, p.y + h, p.z); for (const m of L) if (rayonCache(m, o, dir, 40, p.y + 1.2)) return true; }
  return false;
}
/* LES GRAINS (01/12/2026, « le problème c'est surtout les vagues, quand y'a bcp de monstres, les animations des sorts », Mathieu ; mesuré en vague 99, tout
   allumé : 94 envois pour les brins, les feuilles et les éclats de bois des impacts, tous de la même forme et de la même matière, chacun dessiné seul parce
   qu'il bouge). Les petites pièces admises par les lots, qui bougent chacune pour soi et partagent géométrie et matière, passent par UN envoi à instances par
   paire géométrie + matière (InstancedMesh, sur la matière copiée : même dessin, mêmes ombres). L'original reste dans la scène, sur la couche cachée, et garde
   sa vie (le jeu continue de le déplacer, de le retirer) ; à chaque image, l'envoi recopie la place de ceux qui sont encore là et visibles. Une pièce qui
   s'arrête rejoint un lot statique comme avant ; une pièce qui change de matière ou devient transparente redevient elle-même au passage suivant (50 ms). */
const LOT_GRAINS = { groupes: new Map(), mini: 3, sommets: 200, stats: { grains: 0, groupes: 0 } };
const grainEnLot = (o) => { const g = o.geometry, M = o.material; return !!g && !!M && !Array.isArray(M) && !(M.userData && M.userData.contour) && g.attributes.position.count <= LOT_GRAINS.sommets && !o.renderOrder && o.onBeforeRender === AVANT_RENDU_LOT && !g.morphAttributes.position; };
function lacherGrain(o) { const G = o.__grain; if (!G) return; o.__grain = null; G.membres.delete(o); o.layers.mask = o.__grainMasque != null ? o.__grainMasque : 1; }
function recenserGrains(liste) { /* (liste : les pièces admises, hors de tout lot, qui ont bougé : vues par le passage des lots) */
  const n = LOTS.n, par = new Map();
  for (let i = 0; i < liste.length; i++) { const o = liste[i], cle = o.geometry.id + '|' + o.material.id + '|' + (o.castShadow ? 1 : 0) + (o.receiveShadow ? 1 : 0); let L = par.get(cle); if (!L) par.set(cle, L = []); L.push(o); o.__grainVu = n; o.__grainCle = cle; }
  LOT_GRAINS.groupes.forEach((G, cle) => { const L = par.get(cle), garde = !!L && L.length >= LOT_GRAINS.mini; /* (ceux qui ne sont plus de ce groupe : posés dans un lot, cachés, partis, autre matière ; ou le groupe est devenu trop petit) */
    G.membres.forEach((o) => { if (!garde || o.__grainVu !== n || o.__grainCle !== cle) lacherGrain(o); });
    if (!garde) { if (G.im) { scene.remove(G.im); G.im.material.dispose(); G.im.dispose(); } LOT_GRAINS.groupes.delete(cle); } });
  par.forEach((L, cle) => { if (L.length < LOT_GRAINS.mini) return; let G = LOT_GRAINS.groupes.get(cle); if (!G) LOT_GRAINS.groupes.set(cle, G = { membres: new Set(), im: null, cap: 0, src: L[0].material, geo: L[0].geometry, ombre: L[0].castShadow, recoit: L[0].receiveShadow });
    for (let i = 0; i < L.length; i++) { const o = L[i]; if (o.__grain === G) continue; if (o.__grain) lacherGrain(o); o.__grain = G; o.__grainMasque = o.layers.mask; o.layers.set(LOTS.couche); G.membres.add(o); } });
}
function majLotGrains() { /* à chaque image : la place de chaque grain encore dans la scène et visible */
  let total = 0;
  LOT_GRAINS.groupes.forEach((G) => { const n = G.membres.size;
    if (!G.im || G.cap < n) { const cap = Math.max(32, 1 << Math.ceil(Math.log2(n + 8))); if (G.im) { scene.remove(G.im); G.im.material.dispose(); G.im.dispose(); }
      const im = new T.InstancedMesh(G.geo, G.src.clone(), cap); im.name = 'lot-grains'; im.userData.lot = true; im.frustumCulled = false; im.matrixAutoUpdate = false; im.castShadow = G.ombre; im.receiveShadow = G.recoit; im.raycast = () => {};
      im.instanceMatrix.setUsage(T.DynamicDrawUsage); im.count = 0; scene.add(im); G.im = im; G.cap = cap; }
    const im = G.im, a = im.instanceMatrix.array; let k = 0;
    G.membres.forEach((o) => { let x = o; for (; x && x !== scene; x = x.parent) if (!x.visible) return; if (x !== scene) return; /* (caché, ou déjà retiré de la scène) */
      const e = o.matrixWorld.elements, b = k * 16; for (let i = 0; i < 16; i++) a[b + i] = e[i]; k++; });
    im.count = k; im.visible = k > 0 && G.src.visible; if (k) { im.instanceMatrix.needsUpdate = true; const C = im.material.color; if (C && G.src.color && !C.equals(G.src.color)) C.copy(G.src.color); } total += k; });
  LOT_GRAINS.stats.grains = total; LOT_GRAINS.stats.groupes = LOT_GRAINS.groupes.size;
}
function viderGrains() { LOT_GRAINS.groupes.forEach((G) => { G.membres.forEach((o) => lacherGrain(o)); if (G.im) { scene.remove(G.im); G.im.material.dispose(); G.im.dispose(); } }); LOT_GRAINS.groupes.clear(); }
if (LOTS.on) {
  /* une copie (clone) d'un objet rangé dans un lot ne doit pas hériter de sa couche cachée : la montgolfière de l'Arène, copiée de celle de la ferme pendant que
     celle-ci était dans un lot, restait invisible pour toujours (trouvé au tour des lieux, 01/12/2026) */
  { const copie0 = T.Object3D.prototype.copy; T.Object3D.prototype.copy = function (source, recursif) { const r = copie0.call(this, source, recursif); if (this.layers.mask === (1 << LOTS.couche)) { const sv = LOTS.suivi.get(source); this.layers.mask = source.__grain ? (source.__grainMasque != null ? source.__grainMasque : 1) : sv && sv.masque != null ? sv.masque : source.userData && source.userData.masqueLot != null ? source.userData.masqueLot : 1; } return r; }; }
  /* les lancers de rayon du jeu voient aussi les originaux passés sur la couche cachée */
  ['intersectObject', 'intersectObjects'].forEach((k) => { const f0 = T.Raycaster.prototype[k]; T.Raycaster.prototype[k] = function () { this.layers.enable(LOTS.couche); return f0.apply(this, arguments); }; });
  /* le test « perso caché » du laboratoire passe par la grille (l'ancien reste sous persoCacheLaboLent, pour comparer au banc) */
  if (typeof persoCacheLabo === 'function') { window.persoCacheLaboLent = persoCacheLabo; persoCacheLabo = function () { try { return persoCacheLaboRapide(); } catch (e) { return window.persoCacheLaboLent(); } }; }
  /* juste avant chaque image de la scène du jeu */
  /* (les matrices du monde sont mises à jour ici, AVANT le passage : les halos et les plans recopient la place du moment, pas celle de l'image d'avant ; le moteur
     ne les refait pas ensuite, autoUpdate coupé le temps du rendu) */
  const rendre0 = rendu.render.bind(rendu); rendu.render = function (s, c) { if (s !== scene || c !== camera || !LOTS.on || s.autoUpdate !== true) return rendre0(s, c); /* (la vue du jeu seulement : la photo des toits, 29r-perf.js, change les matières des bâtiments le temps d'une image, un passage des lots à ce moment-là les sortait de leur lot et de la photo) */
    let pret = false; try { LOTS.balayage = true; try { s.updateMatrixWorld(); } finally { LOTS.balayage = false; } if (c.parent === null) c.updateMatrixWorld(); pret = true; majLots(); majLotsRelatifs(); majLotSprites(); majLotPlans(); majLotGrains(); }
    catch (e) { LOTS.on = false; try { viderLots(); } catch (e2) { /* rien */ } console.error('lots coupés', e); (window.__erreursBoucle = window.__erreursBoucle || []).push('lots : ' + String(e && e.stack || e).slice(0, 300)); pret = false; }
    if (!pret) return rendre0(s, c); s.autoUpdate = false; try { return rendre0(s, c); } finally { s.autoUpdate = true; } };
}
