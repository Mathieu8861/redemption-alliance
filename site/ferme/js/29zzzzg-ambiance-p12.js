'use strict';
/* L'AMBIANCE DES SOUS-SOLS (24/12/2026), pendant les vagues 111 a 120 : les rats sortent de bouches d'egout au lieu de grimper au bord, de la vapeur monte du sol,
   des bougies brulent sur les margelles. Derriere SORTIE_P12 : le compte de Mathieu seulement. La ferme reste telle qu'elle est (jour, nuit, pluie en direct).
   LA DIFFICULTE NE BOUGE PAS : une bouche est posee sur un des bords libres d'ou les monstres arrivaient deja, il y en a tout autour, et la liste des bords garde ses
   proportions (les bords fermes par un batiment restent, chaque bouche compte pour les bords qu'elle remplace) ; le rat met le meme temps a sortir, au meme endroit.
   Rien ne bloque la marche ni le clic. Tout est range des que le combat s'arrete (majAmb12, appele par la boucle meme sans combat).
   Modeles : blender/decos-v2/decos/trappe_rats.py et trappe_grille.py. Les bouches se dessinent en un seul lot (InstancedMesh) : une dizaine d'appels en tout */
let amb12 = null; /* (les bouches du combat en cours, lu aussi par les essais) */
if (SORTIE_P12) {
const AMB12 = { n: 10, ecart: 3.2, petites: 4, r: 0.42, rVide: 0.2, meches: [[-0.44, 0.40, -0.36, 1], [-0.575, 0.29, -0.13, 0.8], [0.50, 0.34, -0.27, 0.9]] };
let chargeAmb12 = null, annonceAmb12 = false;
const combatSousSols = (c) => !!c && !c.fin && !c.raid && !c.arene && c.genre === 'vague' && c.n > 11 * VAGUES_PALIER && c.n <= 12 * VAGUES_PALIER && lieu === 'ferme';
function chargerAmb12() {
  if (!chargeAmb12) chargeAmb12 = Promise.all(['trappe-rats', 'trappe-grille'].map((f) => chargerGlb('assets/modeles/jeu/' + f + '.glb?v=' + VERSION_MODELES)))
    .then(([a, b]) => { MODELES.trappeRats = habillerSalle(a, 'meubles'); MODELES.trappeGrille = habillerSalle(b, 'meubles'); }).catch(() => { chargeAmb12 = null; });
  return chargeAmb12; }
/* ---------- ou elles s'ouvrent : une dizaine de bords libres, bien repartis autour de la ferme ---------- */
function choisirBouches(L) { /* (quatre-vingts tirages, on garde celui dont la distance moyenne au perso et a la grange est la plus proche de celle de tous les bords : le meme trajet pour les rats) */
  const libres = L.filter((b) => !b.bloque && b.c.type === 'libre').map((b) => { const q = posCase(b.c), r = b.friche ? AMB12.r : AMB12.rVide; return { b, x: q.x + b.di * r, y: q.y, z: q.z + b.dj * r }; });
  if (libres.length < 4) return []; const n = Math.min(AMB12.n, libres.length), direct = new Set(directs0Amb(L)), g = blocBati('grange'), pp = paysanMesh.position, K = [pp, g || pp];
  const base = L.filter((b) => !b.bloque), moy = (T1, p) => { const D = T1.filter((t) => direct.has(t.b)), E = D.length ? D : T1; return E.reduce((s, t) => { const q = posCase(t.b.c); return s + Math.hypot(q.x + t.b.di * 0.55 - p.x, q.z + t.b.dj * 0.55 - p.z); }, 0) / Math.max(1, E.length); }, vise = K.map((p) => moy(base.map((b) => ({ b })), p));
  let mieux = [], note = Infinity;
  for (let e = 0; e < 80; e++) { const T1 = [], ordre = libres.map((t) => [Math.random(), t]).sort((p, q) => p[0] - q[0]).map((x) => x[1]);
    for (let ecart = AMB12.ecart; ecart > 1.5 && T1.length < n; ecart -= 0.6) for (const t of ordre) { if (T1.length >= n) break; if (!T1.includes(t) && T1.every((u) => Math.hypot(u.x - t.x, u.z - t.z) > ecart)) T1.push(t); }
    const N = K.reduce((s, p, i) => s + Math.abs(moy(T1, p) / vise[i] - 1), 0) + Math.abs(T1.filter((t) => direct.has(t.b)).length / T1.length - base.filter((b) => direct.has(b)).length / base.length); if (N < note) { note = N; mieux = T1; } }
  return mieux.map((t) => ({ b: t.b, x: t.x, y: t.y, z: t.z, ry: Math.atan2(-t.b.di, -t.b.dj), k: 1, o: 0, garde: 0, L: [], ph: Math.random() * 6.28, v: Math.random() })); }
function petitesBouches(G) { /* quatre petites grilles fermees, dans l'herbe : la vapeur et une bougie, rien de plus */
  const L = S_.cases.filter((c) => c.type === 'libre' && voisins(c).length >= 4 && voisins(c).every((v) => v.type === 'libre')), P = [];
  for (let i = 0; i < 60 && P.length < AMB12.petites && L.length; i++) { const c = hasard(L), q = posCase(c), x = q.x + 0.5, z = q.z + 0.5; if (G.concat(P).every((u) => Math.hypot(u.x - x, u.z - z) > 4.2)) P.push({ x, y: q.y, z, ry: Math.floor(Math.random() * 4) * Math.PI / 2 + 0.3, k: 0.62, o: 0, garde: 0, L: [], ph: Math.random() * 6.28, v: Math.random() }); }
  return P; }
{ const bords0 = bordsFerme; bordsFerme = function () { const L = bords0.apply(this, arguments); if (!combatSousSols(combat)) return L;
  const A = ouvrirAmb12(L); if (!A.T.length) return L; const reste = L.filter((b) => b.bloque), n = L.length - reste.length;
  for (let i = 0; i < Math.max(n, A.T.length); i++) reste.push(A.T[i % A.T.length].b); return reste; }; }
const directs0Amb = bordsDirects;
{ bordsDirects = function (L) { const R = directs0Amb.apply(this, arguments); return combatSousSols(combat) && new Set(R).size < 3 ? L : R; }; } /* (la regle « au moins trois bords » compte des bords differents) */
/* ---------- un rat arrive par une bouche ---------- */
{ const apA = apparaitre; apparaitre = function () { const c = combat, n0 = c && c.monstres ? c.monstres.length : 0, r = apA.apply(this, arguments);
  try { if (amb12 && amb12.c === c && c.monstres.length > n0) { const o = c.monstres[c.monstres.length - 1]; if (o.etat === 'grimpe') sortirParBouche(o); } } catch (e) { /* il arrive par le bord, comme avant */ } return r; }; }
function sortirParBouche(o) {
  const d = o.dep; if (!d || d.parachute || d.loin || d.haut != null || o.breche || (d.x === o.x && d.z === o.z)) return;
  let t = null, m = 1.1; amb12.T.forEach((u) => { const e = Math.hypot(u.x - o.x, u.z - o.z); if (e < m) { m = e; t = u; } }); if (!t) return;
  if (o.d.boss) { t.L.push(o); t.boss = true; return; } /* (un boss est trop gros pour la bouche : il arrive comme avant, la grille saute et la vapeur jaillit) */
  const di = t.b.di, dj = t.b.dj, s = (Math.random() < 0.5 ? -1 : 1) * (0.6 + Math.random() * 0.4), dans = 0.1 + Math.random() * 0.25;
  const x = t.x - di * dans + (dj ? s : 0), z = t.z - dj * dans + (di ? s : 0), c = caseIci(x, z); if (!c || !praticable(c)) return;
  o.x = x; o.z = z; o.sortie = { x, z }; o.ry = Math.atan2(-di, -dj); o.dep = { x: t.x, y: t.y - (o.haut || 1.5) - 0.1, z: t.z, friche: true, haut: 0.6 }; poser(o.m, o.dep.x, o.dep.y, o.dep.z, o.ry); o.m.visible = false; t.L.push(o); }
/* ---------- la pose : un lot par piece, les flammes des bougies, leur lueur ---------- */
const GEO_FLAMME12 = new T.PlaneGeometry(1, 1); GEO_FLAMME12.translate(0, 0.42, 0); partager(GEO_FLAMME12); /* (les bougies : la flamme du jeu, tournee vers la camera, en un seul lot) */
const VS_FLAMME12 = 'varying vec2 vUv; varying float uS; void main(){ vUv = uv; vec4 o = instanceMatrix[3]; uS = fract(o.x * 1.37 + o.z * 2.11) * 10.0; float k = length(instanceMatrix[1].xyz); vec4 p = modelViewMatrix * vec4(o.xyz, 1.0); p.xy += position.xy * vec2(k * 0.72, k); gl_Position = projectionMatrix * p; }';
const VS_HALO12 = 'varying vec2 vUv; void main(){ vUv = uv; vec4 p = modelViewMatrix * vec4(instanceMatrix[3].xyz, 1.0); p.xy += position.xy * length(instanceMatrix[1].xyz); p.z += 0.6; gl_Position = projectionMatrix * p; }', FS_HALO12 = 'varying vec2 vUv; uniform float uA; void main(){ float d = length(vUv - 0.5) * 2.0, a = max(0.0, 1.0 - d); gl_FragColor = vec4(vec3(1.0, 0.72, 0.34) * (a * a * 0.46 + pow(a, 6.0) * 0.16) * uA, 1.0); }';
function ouvrirAmb12(L) {
  if (amb12 && amb12.c === combat) return amb12; fermerAmb12(true);
  const G = choisirBouches(L), A = amb12 = { c: combat, T: G, P: [], t: 0, k: 0, fin: 0, lots: [], pret: false }; if (!G.length) return A;
  if (GRAPH.decor !== false) A.P = petitesBouches(G); chargerAmb12().then(() => { if (amb12 === A && MODELES.trappeRats && !A.fin) monterAmb12(A); });
  if (!annonceAmb12) { annonceAmb12 = true; toast('Des bouches d\'égout s\'ouvrent autour de ta ferme : les rats sortent de là.', 'alerte'); } return A; }
function monterAmb12(A) {
  const g = A.g = new T.Group(), V = A.V = A.T.concat(A.P), N = V.length; A.lots = [];
  const lot = (M, grille) => { M.updateMatrixWorld(true); const inv = M.matrixWorld.clone().invert(); M.traverse((m) => { if (!m.isMesh) return; let ma = m.material; if (ma.map) { const src = m; ma = matiereB(new T.MeshToonMaterial({ color: '#ffffff', map: src.material.map, gradientMap: grad }), { ombre: { value: new T.Vector3(0.8, 0.79, 0.82) }, dir: RENDU_B.dir, cle: 'salle-m', lisse: [-0.12, 0.32] }); (A.mats = A.mats || []).push(ma); }
    const im = new T.InstancedMesh(m.geometry, ma, N); im.frustumCulled = false; im.raycast = () => {}; im.castShadow = !!m.castShadow && !!ma.map; im.receiveShadow = false; g.add(im); A.lots.push({ im, loc: inv.clone().multiply(m.matrixWorld), grille }); }); };
  lot(MODELES.trappeRats, false); lot(MODELES.trappeGrille, true);
  const F = A.F = new T.InstancedMesh(GEO_FLAMME12, new T.ShaderMaterial({ uniforms: { uT: { value: 0 } }, vertexShader: VS_FLAMME12, fragmentShader: FEU_FS.replace('uniform float uS;', 'varying float uS;'), transparent: true, depthWrite: false }), N * 3); F.frustumCulled = false; F.raycast = () => {}; F.renderOrder = 6; g.add(F);
  if (GRAPH.lumieres !== false) { const mt = new T.MeshBasicMaterial({ map: LUEUR_TEX, transparent: true, depthWrite: false, blending: T.AdditiveBlending, opacity: 0 }), H = A.H = new T.InstancedMesh(GEO_PLAN, mt, N); H.frustumCulled = false; H.raycast = () => {}; H.renderOrder = 2; g.add(H);
    const C = A.C = new T.InstancedMesh(GEO_PLAN, new T.ShaderMaterial({ uniforms: { uA: { value: 0 } }, vertexShader: VS_HALO12, fragmentShader: FS_HALO12, transparent: true, depthWrite: false, blending: T.AdditiveBlending }), N * 3); C.frustumCulled = false; C.raycast = () => {}; C.renderOrder = 5; g.add(C); }
  scene.add(g); A.pret = true; placerAmb12(A, true); }
const M12 = new T.Matrix4(), B12 = new T.Matrix4(), C12 = new T.Matrix4(), P12v = new T.Vector3(), Q12 = new T.Quaternion(), E12 = new T.Euler(), S12v = new T.Vector3();
function placerAmb12(A, tout) { /* les margelles sortent de terre au debut et y rentrent a la fin (A.k) ; les grilles tournent sur leur charniere */
  A.V.forEach((t, i) => { if (!tout && !t.bouge) return; t.bouge = false; const k = t.k, h = (1 - A.k) * 0.45 * k;
    M12.compose(P12v.set(t.x, t.y - h + 0.005, t.z), Q12.setFromEuler(E12.set(0, t.ry, 0)), S12v.set(k, k, k));
    B12.compose(P12v.set(0, 0.085, -0.455), Q12.setFromEuler(E12.set(-t.o * 1.95, 0, 0)), S12v.set(1, 1, 1)).multiply(C12.makeTranslation(0, -0.03, 0.455)).premultiply(M12);
    A.lots.forEach((l) => l.im.setMatrixAt(i, C12.multiplyMatrices(l.grille ? B12 : M12, l.loc)));
    AMB12.meches.forEach((m, j) => { P12v.set(m[0], m[1], m[2]).applyMatrix4(M12); const f = (A.k > 0.9 ? 0.27 : 0.001) * m[3] * (k < 1 ? 0.8 : 1); C12.makeScale(f, f, f); C12.setPosition(P12v); A.F.setMatrixAt(i * 3 + j, C12); if (A.C) { const h = 1.5 * m[3] * (k < 1 ? 0.8 : 1); C12.makeScale(h, h, h); C12.setPosition(P12v.setY(P12v.y + 0.12)); A.C.setMatrixAt(i * 3 + j, C12); } });
    if (A.H) { C12.makeRotationX(-Math.PI / 2); C12.scale(S12v.set(5.4 * k, 5.4 * k, 1)); C12.setPosition(P12v.set(-0.16, 0, -0.25).applyMatrix4(M12).setY(t.y + 0.06)); A.H.setMatrixAt(i, C12); } });
  A.lots.forEach((l) => { l.im.instanceMatrix.needsUpdate = true; }); A.F.instanceMatrix.needsUpdate = true; if (A.H) A.H.instanceMatrix.needsUpdate = A.C.instanceMatrix.needsUpdate = true; }
/* ---------- la vie : les grilles s'ouvrent et retombent, la vapeur, la nuit ---------- */
function vapeur12(t, n, fort) { emettre(FX_FUM, n, { x: t.x, y: t.y + 0.12, z: t.z, r: 0.22 * t.k, plat: true, v: [0.12, fort ? 1.9 : 0.62, 0.06], dv: fort ? 0.8 : 0.12, disperse: 0.3, frein: fort ? 1.6 : 0.2, vie: fort ? [0.5, 1.0] : [1.5, 2.5], taille: fort ? [0.35, 1.2] : [0.28 * t.k, 1.05 * t.k], c: ['#ffffff', '#e3eaee', '#cbd6dd'], a: fort ? 0.5 : 0.34, vrot: 0.5, entree: 0.2 }); }
function majAmb12(dt, s) {
  const A = amb12; if (!A) { if (!combat && lieu === 'ferme' && !chargeAmb12 && S_ && S_.vague && S_.vague.num > 11 * VAGUES_PALIER && s > 8) chargerAmb12(); return; }
  if (lieu !== 'ferme') { fermerAmb12(true); return; } if (!A.fin && (combat !== A.c || combat.fin)) A.fin = 0.001; /* (le gardien : plus de combat, plus de bouches) */
  if (A.fin) { A.fin += dt; if (!A.pret || A.fin > 0.7) { fermerAmb12(true); return; } }
  if (!A.pret) return; const k0 = A.k; A.k = A.fin ? Math.max(0, A.k - dt / 0.6) : Math.min(1, A.k + dt / 0.5); A.t += dt; const fige = GRAPH.decor === false; let bouge = false;
  A.V.forEach((t) => { let ouvre = false;
    if (t.L.length) t.L = t.L.filter((o) => { const la = o.etat === 'grimpe' && A.c.monstres.includes(o); if (la && o.t > -0.22 && !t.ouvert) ouvre = true; else if (la && o.t > -0.22) ouvre = true; return la; });
    if (ouvre) { if (!t.ouvert) { t.ouvert = true; if (!fige) vapeur12(t, t.boss ? 22 : 7, true); } t.garde = 0.35; } else if ((t.garde -= dt) <= 0) t.ouvert = false;
    const o0 = t.o; t.o = t.ouvert ? Math.min(1, t.o + dt / 0.13) : Math.max(0, t.o - dt / 0.28); if (t.o !== o0) t.bouge = bouge = true;
    if (!fige && !A.fin && (t.v -= dt) <= 0) { t.v = (0.34 + 0.3 * (1 + Math.sin(A.t * 0.7 + t.ph))) / Math.max(0.5, GRAPH.particules); vapeur12(t, 1, false); } });
  if (k0 !== A.k || bouge) placerAmb12(A, k0 !== A.k); if (!fige) A.F.material.uniforms.uT.value += dt * 0.55;
  const nuit = typeof NUIT_J !== 'undefined' && NUIT_J ? NUIT_J.k : 0; (A.mats || []).forEach((m) => { const v = 1 - 0.3 * nuit; m.color.setRGB(v, v * (1 - 0.03 * nuit), v * (1 + 0.1 * nuit)); });
  if (A.H) A.H.material.opacity = A.k * (0.08 + 0.92 * nuit) * (0.95 + 0.05 * Math.sin(A.t * 2.3)); if (A.C) A.H.visible = A.C.visible = GRAPH.lumieres !== false; if (A.C) A.C.material.uniforms.uA.value = A.k * (0.12 + 0.88 * nuit) * (0.94 + 0.06 * Math.sin(A.t * 3.1)); }
function fermerAmb12() { const A = amb12; if (!A) return; amb12 = null; if (A.g) { scene.remove(A.g); A.g.children.forEach((im) => { if (im.dispose) im.dispose(); }); (A.mats || []).forEach((m) => m.dispose()); A.F.material.dispose(); if (A.H) A.H.material.dispose(); if (A.C) A.C.material.dispose(); } }
{ const mb = majBouclier; majBouclier = function (dt, s) { const r = mb.apply(this, arguments); try { majAmb12(dt, s); } catch (e) { fermerAmb12(); } return r; }; } /* (dans la boucle du jeu a chaque image, combat ou pas) */
}
