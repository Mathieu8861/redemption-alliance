'use strict';
/* ===================== LA FERME PLUS LEGERE (29/12/2026) =====================
   Mathieu : « reduire autant qu'on peut le cout en triangles des elements ». Les modeles eux-memes sont affines avant (outils/alleger-maillages.py, fichiers X-fin.glb, 09-modeles.js).
   Ici, ce qui se fait pendant le jeu, sans rien changer a l'image : 1. l'ombre des gros objets fixes dessinee avec moins de triangles ; 2. les Bouftous de l'enclos sans leurs morceaux de laine
   caches, un seul modele pour tous ceux qui se ressemblent ; 3. le Tofu de la voliere ; 4. les places vides des champs qui ne sont plus dessinees.
   Dans l'adresse, pour comparer : ?ombrelegere=0 (l'ombre), ?allege=1 ou 0 (tout le reste, comme les modeles). Mesures : PERF.md, section du 29/12/2026. */
const FERME_LEGERE = { on: typeof FICHIERS_FINS !== 'undefined' && FICHIERS_FINS.size > 0, ombre: !/[?&]ombrelegere=0\b/.test(location.search) && !/[?&]allege=[01]\b/.test(location.search), ecart: 0.02, petit: 0.03, mini: 1200, faits: 0, refus: 0, attente: 0, tri0: 0, tri1: 0, servis: 0 };

/* ---------- 1. L'OMBRE ----------
   La carte des ombres a au mieux un point tous les 0,021 unite (2048 points pour 44 unites ; une case = 2 unites), adoucie sur trois points : un detail plus fin n'y laisse rien. Chaque gros maillage fixe (lots, champs en
   instances, batiments) recoit donc une deuxieme liste de triangles, a 0,02 unite pres au plus, sur LES MEMES points (rien de plus en memoire que cette liste), calculee une fois hors du calcul du jeu
   par l'ouvrier de 29zzzx-fluide.js. Elle ne sert que pendant le dessin de l'ombre ; l'image, elle, garde tous ses triangles. Un lot dont une piece part (son index change) reprend sa vraie liste
   aussitot, puis une nouvelle quatre secondes apres. Les morceaux trop petits pour laisser une ombre (moins d'un point et demi en tout) n'y sont pas. */
if (FERME_LEGERE.ombre && typeof FL_OUVRIER === 'function') { const F = FERME_LEGERE, SOEUR = new WeakMap(), ENC = new Map(), _m = new T.Matrix4(); let ouv = null, id = 0, dernier = 0, liste = [];
  /* (avant l'ouvrier commun : les morceaux relies entre eux qui tiennent dans D.petit sont retires) */
  const petits = function (D) { const P = D.pos, I = D.idx, n = P.length / 3, w = new Int32Array(n), H = new Map(); for (let i = 0; i < n; i++) { const k = P[i * 3] + '_' + P[i * 3 + 1] + '_' + P[i * 3 + 2], v = H.get(k); if (v === undefined) { H.set(k, i); w[i] = i; } else w[i] = v; } H.clear();
    const pr = new Int32Array(n); for (let i = 0; i < n; i++) pr[i] = i; const rac = (a) => { while (pr[a] !== a) { pr[a] = pr[pr[a]]; a = pr[a]; } return a; }; for (let t = 0; t < I.length; t += 3) { const a = rac(w[I[t]]); pr[rac(w[I[t + 1]])] = a; pr[rac(w[I[t + 2]])] = a; }
    const B = new Float32Array(n * 6); for (let i = 0; i < n; i++) for (let a = 0; a < 3; a++) { B[i * 6 + a] = 1e9; B[i * 6 + 3 + a] = -1e9; } for (let k = 0; k < I.length; k++) { const v = I[k], r = rac(w[v]) * 6; for (let a = 0; a < 3; a++) { const x = P[v * 3 + a]; if (x < B[r + a]) B[r + a] = x; if (x > B[r + 3 + a]) B[r + 3 + a] = x; } }
    const R = []; for (let t = 0; t < I.length; t += 3) { const r = rac(w[I[t]]) * 6; if (Math.max(B[r + 3] - B[r], B[r + 4] - B[r + 1], B[r + 5] - B[r + 2]) >= D.petit) R.push(I[t], I[t + 1], I[t + 2]); } D.idx = Uint32Array.from(R); };
  const creer = () => { ouv = new Worker(URL.createObjectURL(new Blob(['const petits = ' + petits.toString() + ';(' + FL_OUVRIER.toString() + ')();const base = onmessage; onmessage = (e) => { const n0 = e.data.idx.length; petits(e.data); if (!e.data.idx.length) { postMessage({ id: e.data.id, idx: null }); return; } base({ data: e.data }); };'], { type: 'text/javascript' })));
    ouv.onmessage = recevoir; ouv.onerror = () => { F.ombre = false; liste = []; }; };
  const echelle = (o) => { if (o.isInstancedMesh) { let k = 0; for (let i = 0; i < o.count; i++) { o.getMatrixAt(i, _m); k = Math.max(k, _m.getMaxScaleOnAxis()); } return k * o.matrixWorld.getMaxScaleOnAxis(); } return o.matrixWorld.getMaxScaleOnAxis(); };
  /* une geometrie qui ne bouge pas, d'un seul morceau, assez lourde ; ni os, ni tampon refait a chaque image */
  const bonne = (o) => { const g = o.geometry, p = g && g.attributes.position; if (!p || !g.index || o.isSkinnedMesh || o.morphTargetInfluences || p.isInterleavedBufferAttribute || p.usage === T.DynamicDrawUsage || g.index.usage === T.DynamicDrawUsage || (g.groups && g.groups.length > 1) || Array.isArray(o.material) || g.drawRange.count !== Infinity || g.isInstancedBufferGeometry) return false; return g.index.count >= 300; };
  const lue = (g) => { const S = SOEUR.get(g); return S && S.g && S.iv === g.index.version && S.i === g.index && S.p === g.attributes.position && S.pv === g.attributes.position.version ? S.g : null; };
  const jeter = (l) => { for (const k in l.attributes) l.deleteAttribute(k); l.dispose(); }; /* (ses points sont ceux de l'original : les lui retirer d'abord, sinon ils partiraient de la carte graphique avec elle) */
  const recevoir = (e) => { const D = e.data, g = ENC.get(D.id); ENC.delete(D.id); F.attente = ENC.size; dernier = 0; const S = g && SOEUR.get(g); if (!S || S.id !== D.id) return; if (S.iv !== g.index.version || S.i !== g.index || S.p !== g.attributes.position) { S.bouge = performance.now(); S.id = 0; return; }
    if (!D.idx || !D.idx.length) { S.non = true; F.refus++; return; } const n = D.idx.length, X = g.attributes.position.count > 65535 ? new Uint32Array(n) : new Uint16Array(n); for (let k = 0; k < n; k++) X[k] = D.src[D.idx[k]];
    const L = new T.BufferGeometry(); for (const k in g.attributes) L.setAttribute(k, g.attributes[k]); L.setIndex(new T.BufferAttribute(X, 1)); L.boundingSphere = g.boundingSphere; L.boundingBox = g.boundingBox; L.name = 'ombre'; S.g = L; F.faits++; F.tri0 += g.index.count / 3; F.tri1 += n / 3;
    if (!S.ecoute) { S.ecoute = true; g.addEventListener('dispose', () => { const s = SOEUR.get(g); if (s && s.g) { const l = s.g; s.g = null; jeter(l); } SOEUR.delete(g); }); } };
  const demander = (o) => { const g = o.geometry, k = echelle(o); if (!(k > 0)) return false; if (!ouv) creer(); const p = g.attributes.position, P = p.array instanceof Float32Array && p.itemSize === 3 ? p.array.slice() : Float32Array.from(p.array), n = ++id; ENC.set(n, g); F.attente = ENC.size;
    const S = SOEUR.get(g) || {}; if (S.g) { const l = S.g; S.g = null; jeter(l); } /* (l'ancienne liste, celle d'avant un depart) */ Object.assign(S, { id: n, i: g.index, iv: g.index.version, p, pv: p.version, non: false, bouge: 0 }); SOEUR.set(g, S);
    const idx = Uint32Array.from(g.index.array); ouv.postMessage({ id: n, pos: P, nor: P, col: null, nc: 0, uv: null, idx, c: F.ecart * Math.max(1, 2048 / soleil.shadow.mapSize.x) /* (une carte deux fois plus grossiere : deux fois l'ecart) */ / k, petit: F.petit / k }); return true; };
  /* deux fois par seconde : la liste des maillages concernes, une demande a la fois, jamais pendant un combat ni pendant un chargement */
  function passer(t) { if (t - dernier < 500) return; dernier = t; liste = []; const vus = [], poids = new Map(), libre = !combat && lieu === 'ferme' && !(typeof enAccueil !== 'undefined' && enAccueil); let dem = ENC.size;
    scene.traverseVisible((o) => { if (!o.isMesh || !o.castShadow || !o.layers.test(camera.layers) || !bonne(o)) return; vus.push(o); poids.set(o.geometry, (poids.get(o.geometry) || 0) + o.geometry.index.count / 3 * (o.isInstancedMesh ? o.count : 1)); });
    vus.forEach((o) => { const g = o.geometry; if (poids.get(g) < F.mini) return; /* (le poids de tous ses exemplaires) */ if (typeof FLUIDE !== 'undefined' && FLUIDE.originale(g) !== g) return; /* (deja allege pour tout l'ecran) */ const S = SOEUR.get(g);
      if (lue(g)) { liste.push(o); return; } if (!libre || dem || (S && S.non && S.iv === g.index.version)) return; if (S && S.iv !== g.index.version) { if (S.dv !== g.index.version) { S.dv = g.index.version; S.bouge = t; return; } if (t - S.bouge < 4000) return; } else if (!S) { SOEUR.set(g, { vu: t, iv: g.index.version, dv: g.index.version, bouge: t }); return; } else if (S.vu && t - S.vu < 1500) return; else if (S.id && !S.g && !S.bouge && !S.vu) return;
      if (demander(o)) { SOEUR.get(g).vu = 0; dem++; } });  }
  const o0 = rendu.shadowMap.render; rendu.shadowMap.render = function (L, s) { if (!F.ombre || s !== scene || (!this.autoUpdate && !this.needsUpdate) || !this.enabled) return o0.apply(this, arguments); passer(performance.now()); const pris = [];
    for (const o of liste) { const g = o.geometry, l = g && g.index ? lue(g) : null; if (l) { pris.push(o, g); o.geometry = l; } } F.servis = pris.length / 2;
    try { return o0.apply(this, arguments); } finally { for (let k = 0; k < pris.length; k += 2) pris[k].geometry = pris[k + 1]; } }; }

/* ---------- 2. LES BOUFTOUS DE L'ENCLOS ----------
   Le Bouftou est une quarantaine de boules de laine posees les unes dans les autres : plus de la moitie de leurs triangles sont a l'interieur, on ne les voit d'aucun cote. Ils sont retires ici (seulement ceux
   dont les trois points sont dans une autre boule : la forme et l'image ne changent pas), les boucles et les cornes, larges d'un ou deux points d'ecran, sont moins decoupees dans leur longueur. Un seul
   modele par allure (adulte, bebe, noir), partage : chaque Bouftou avait le sien, refait et jamais rendu a chaque nourrissage. Les Bouftous des vagues ne passent pas par ici. */
function bouftouSansCaches(g) {
  /* une boule de quelques points d'ecran n'a pas besoin de seize cotes : assez pour rester a moins de 0,0045 unite du vrai rond (un demi-point au plus fort zoom), jamais plus qu'avant */
  g.updateMatrixWorld(true); const e = new T.Vector3(); g.traverse((o) => { const p = o.isMesh && o.geometry.type === 'SphereGeometry' ? o.geometry.parameters : null; if (!p || o.material.side === T.BackSide || (p.phiLength != null && p.phiLength < 6.28) || (p.thetaLength != null && p.thetaLength < 3.14)) return; e.setFromMatrixScale(o.matrixWorld);
    const R = p.radius * Math.max(e.x, e.y, e.z) * TAILLE_ADULTE, n = Math.min(p.widthSegments, Math.max(8, Math.ceil(Math.PI / Math.acos(Math.max(0, 1 - 0.0045 / R))))); if (n < p.widthSegments) o.geometry = new T.SphereGeometry(p.radius, n, Math.max(6, Math.round(n * p.heightSegments / p.widthSegments))); });
  const art = (o) => { for (let x = o; x && x !== g; x = x.parent) if (x.userData && x.userData.articule) return true; return false; }, boules = [], L = [], v = new T.Vector3(), q = new T.Vector3();
  g.traverse((o) => { if (!o.isMesh || !o.geometry.index || !o.material || o.material.side === T.BackSide || o.material.transparent || art(o)) return; L.push(o); const p = o.geometry.parameters; if (o.geometry.type === 'SphereGeometry' && p && (p.phiLength == null || p.phiLength > 6.28) && (p.thetaLength == null || p.thetaLength > 3.14)) boules.push({ o, inv: new T.Matrix4().copy(o.matrixWorld).invert(), r2: Math.pow(p.radius * Math.cos(Math.PI / p.widthSegments) * Math.cos(Math.PI / 2 / p.heightSegments) * 0.999, 2) }); });
  L.forEach((o) => { let G = o.geometry; const pa = G.parameters || {};
    if (G.type === 'TorusGeometry' && pa.tube < 0.03) G = new T.TorusGeometry(pa.radius, pa.tube, 4, Math.max(8, Math.round(pa.tubularSegments * 0.6)), pa.arc);
    const P = G.attributes.position, n = P.count; let I = G.index.array;
    if (G.type === 'TubeGeometry' && pa.tubularSegments >= 30 && pa.radialSegments >= 10) { const N = pa.radialSegments + 1, J = []; for (let i = 0; i < pa.tubularSegments; i += 2) { const h = Math.min(pa.tubularSegments, i + 2); for (let j = 1; j < N; j++) { const a = N * h + j - 1, b = N * i + j - 1, c = N * i + j, d = N * h + j; J.push(b, a, c, a, d, c); } } I = J; } /* (un anneau sur deux ; les memes sens que TubeGeometry) */
    const dans = boules.filter((b) => b.o !== o).map((b) => { const t = new Uint8Array(n), M = _bfM.multiplyMatrices(b.inv, o.matrixWorld); for (let i = 0; i < n; i++) t[i] = v.fromBufferAttribute(P, i).applyMatrix4(M).lengthSq() < b.r2 ? 1 : 0; return t; });
    const J = [], nv = new Int32Array(n).fill(-1), vu = []; for (let k = 0; k < I.length; k += 3) { const a = I[k], b = I[k + 1], c = I[k + 2]; if (dans.some((t) => t[a] && t[b] && t[c])) continue; [a, b, c].forEach((x) => { if (nv[x] < 0) { nv[x] = vu.length; vu.push(x); } J.push(nv[x]); }); }
    const R = new T.BufferGeometry(); for (const k in G.attributes) { const A = G.attributes[k], s = A.itemSize, t = new A.array.constructor(vu.length * s); vu.forEach((x, i) => { for (let j = 0; j < s; j++) t[i * s + j] = A.array[x * s + j]; }); R.setAttribute(k, new T.BufferAttribute(t, s, A.normalized)); }
    R.setIndex(J); if (!J.length) o.parent.remove(o); else o.geometry = R; });
  return g;
}
const _bfM = new T.Matrix4();
function bouftouFerme(o) { if (!FERME_LEGERE.on) return fusionnerBouftou(creerBouftou(T, mailleVive, o)); const neuf = !!(window.bouftouNuageIci && window.bouftouNuageIci());
  return copieGabarit('boufFerme' + (neuf ? 'N' : 'A') + JSON.stringify(o), () => { const g = creerBouftou(T, mailleVive, o); if (sansTraitVivant()) { sansFaceArriere(g); bouftouSansCaches(g); } return fusionnerBouftou(g); }); }

/* ---------- 3. LE TOFU DE LA VOLIERE ----------
   Le meme Tofu que celui des vagues, moins decoupe (6 034 triangles, 1 295 ici) : il y mesure un tiers de case, on ne va jamais le voir d'aussi pres qu'en combat. Celui des vagues ne change pas. */
if (FERME_LEGERE.on) { let demande = false; const v0 = rendreTofusVoliere; rendreTofusVoliere = function () { if (!demande && MODELES.tofu && S_.tofus && volieresMesh.length) { demande = true; chargeur.load('assets/modeles/jeu/tofu-voliere-fin.glb?v=' + VERSION_FINS, (r) => { try { versToon(r.scene, { normales: 0.01, sansContour: SC_MONSTRES }); MODELES.tofuVoliere = gabarit(r.scene, 'Tofu', 0.75, 'y'); rendreTofusVoliere(); } catch (e) { MODELES.tofuVoliere = null; } }, undefined, () => {}); } return v0.apply(this, arguments); }; }

/* ---------- 4. LES CHAMPS EN INSTANCES : les places vides ----------
   Une culture arrosee quitte la pile de la terre seche pour celle de la terre mouillee : sa place restait dans la pile, a l'echelle zero, et la carte graphique en calculait quand meme tous les points.
   Une fois par seconde, les piles qui ont des trous sont tassees. */
function tasserChamps() { const V = new Map(); INST_CHAMPS.pools.forEach((P) => { if (P.libres.length) V.set(P, []); }); if (!V.size) return 0; INST_CHAMPS.cases.forEach((L) => L.forEach((x) => { const A = V.get(x.P); if (A) A.push(x); })); let n = 0; const m = new T.Matrix4();
  V.forEach((A, P) => { if (A.length + P.libres.length !== P.im.count) return; const trous = P.libres.slice().sort((a, b) => a - b), n1 = A.length; A.sort((a, b) => b.i - a.i); let k = 0; for (const x of A) { if (x.i < n1 || k >= trous.length || trous[k] >= n1) break; P.im.getMatrixAt(x.i, m); P.im.setMatrixAt(trous[k], m); x.i = trous[k++]; } n += P.im.count - n1; P.im.count = n1; P.libres = []; P.im.instanceMatrix.needsUpdate = true; bornesInst(P); }); return n; }
if (FERME_LEGERE.on && typeof INST_CHAMPS !== 'undefined') setInterval(() => { if (document.hidden) return; try { tasserChamps(); } catch (e) { /* (la pile reste comme avant) */ } }, 1000);
