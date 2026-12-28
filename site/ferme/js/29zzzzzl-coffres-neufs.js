'use strict';
/* =====================================================================================================================
   TOUS LES COFFRES DANS NOTRE STYLE (28/12/2026, Mathieu : « on peut refaire tous les coffres dans notre style graphique qu'on a refait complètement ? et aussi quand on les ouvre
   les kamas, les ressources etc. qui s'envolent »). Sur le seul compte de Mathieu (cfnIci) : les autres joueurs gardent leurs coffres.
   - 1. quinze coffres modelés (blender/coffres/, même atelier que les coffres du Repaire des rats) : le coffre du jour, les trois de l'île des boss, les cinq de l'Avent, les six du labo,
        chacun avec ses gestes (la serrure qui bouge à chaque toucher, le cristal qui flotte, le hublot qui bout, le nœud qui remue) ;
   - 2. ce qui s'envole : le vrai kama et les vraies ressources du jeu en 3D (assets/modeles/jeu/envol-coffres.glb). Une fontaine de kamas, et ce que le coffre contient monte et tourne au-dessus ;
        une pièce d'équipement (pas de modèle à part) montre son icône ;
   - 3. leurs images (assets/icones/cn/), prises sur ces modèles par traces/chargement/cn-photo.js.
   Un coffre pas encore chargé, ou qui ne charge pas : l'ancien sert de secours.
   ===================================================================================================================== */
const V_COFFRES_NEUFS = '20261228a', CFN = { src: {}, charge: {}, envol: null, chEnvol: null, neuf: true };
const cfnIci = () => { try { return CFN.neuf && typeof compteTest === 'function' && compteTest(); } catch (e) { return false; } };
/* larg : la largeur du modèle ramenée à 0,82 ; haut : la charnière ; p : son recul ; cri, noeud : la hauteur des pièces qui vivent ; bouf : ce qui s'échappe à chaque toucher */
const OR_CF = ['#fff3c4', '#ffd24a', '#ffffff'], NEIGE_CF = ['#ffffff', '#e4f2ff', '#cfe6fa'], BULLES_CF = (a, b) => [a, b, '#ffffff'];
const RIG_CFN = {
  cojour: { haut: 0.55, p: 0.43, z: 0.44, teinte: '#ffc845', bouf: OR_CF, tourne: true }, corare: { haut: 0.54, p: 0.44, z: 0.46, teinte: '#ff7a4a', bouf: OR_CF, halo: 0.42 },
  coepique: { haut: 0.6, p: 0.44, z: 0.46, teinte: '#3ff0e2', bouf: BULLES_CF('#3ff0e2', '#b8fff2'), cri: 1.23, halo: 0.36 }, colegendaire: { haut: 0.59, p: 0.47, z: 0.5, teinte: '#c08cff', bouf: BULLES_CF('#c08cff', '#e9ccff'), cri: 1.315, halo: 0.44 },
  avcommun: { haut: 0.55, p: 0.44, z: 0.45, teinte: '#e0a96a', bouf: NEIGE_CF }, avrare: { haut: 0.55, p: 0.44, z: 0.47, teinte: '#7cc4ff', bouf: NEIGE_CF, halo: 0.4 }, avprecieux: { haut: 0.58, p: 0.45, z: 0.48, teinte: '#c27dff', bouf: NEIGE_CF, noeud: [0.98, 0.03], halo: 0.36 },
  avlegendaire: { haut: 0.59, p: 0.47, z: 0.5, teinte: '#ff6a5a', bouf: NEIGE_CF, cri: 1.315, halo: 0.4 }, avressources: { haut: 0.62, p: 0.44, z: 0.5, teinte: '#ffc845', bouf: NEIGE_CF, caisse: { rsoie: [-0.38, 0.67, 0.04], recorce: [-0.08, 0.72, -0.12], recailletortue: [0.2, 0.73, -0.1], rplumek: [0.4, 0.79, -0.02], rplume: [0.47, 0.68, 0.12], recailledrag: [0.2, 0.62, 0.17], reclat: [-0.06, 0.61, 0.17], rcouenne: [-0.3, 0.59, 0.2] } },
  labocommun: { haut: 0.55, p: 0.44, z: 0.46, teinte: '#8dff6a', bouf: BULLES_CF('#8dff6a', '#d8ffb8'), bout: true }, laborare: { haut: 0.55, p: 0.44, z: 0.46, teinte: '#5fd4ff', bouf: BULLES_CF('#5fd4ff', '#d0f7ff'), bout: true },
  laboprecieux: { haut: 0.55, p: 0.44, z: 0.46, teinte: '#c27dff', bouf: BULLES_CF('#c27dff', '#f0caff'), bout: true }, labochef: { haut: 0.55, p: 0.44, z: 0.46, teinte: '#ffb02e', bouf: BULLES_CF('#ffb02e', '#ffe6a0'), bout: true },
  labospecimen: { haut: 0.55, p: 0.44, z: 0.46, teinte: '#ff6fc0', bouf: BULLES_CF('#ff6fc0', '#ffd2ec'), bout: true }, labofin: { haut: 0.55, p: 0.44, z: 0.46, teinte: '#ffe27a', bouf: BULLES_CF('#ffc02e', '#fff2b0'), bout: true } };
const CLE_ILE = { rare: 'corare', epique: 'coepique', legendaire: 'colegendaire' }, cleAvent = (r) => 'av' + (RIG_CFN['av' + r] ? r : 'commun'), cleCfLabo = (r) => 'labo' + (RIG_CFN['labo' + r] ? r : 'commun');

/* =====================================================================================================================
   1. LES COFFRES
   ===================================================================================================================== */
const chargerCfn = (k) => (CFN.charge[k] = CFN.charge[k] || chargerGlb('assets/modeles/jeu/coffre-neuf-' + k + '.glb?v=' + V_COFFRES_NEUFS).then((G) => (CFN.src[k] = habillerButin(G))).catch((e) => { delete CFN.charge[k]; throw e; }));
const chargerEnvol = () => (CFN.chEnvol = CFN.chEnvol || chargerGlb('assets/modeles/jeu/envol-coffres.glb?v=' + V_COFFRES_NEUFS).then((G) => { habillerButin(G); const O = {}; G.updateMatrixWorld(true);
  const L = []; G.traverse((o) => { if (/^pan/i.test(o.name || '')) L.push(o); }); L.forEach((o) => { const b = new T.Box3().setFromObject(o), c = b.getCenter(new T.Vector3()), t = b.getSize(new T.Vector3()), g = new T.Group(); g.add(o); o.position.sub(c); g.userData.haut = t.y; O[nomPan(o.name)] = g; }); return (CFN.envol = O); }).catch((e) => { CFN.chEnvol = null; throw e; }));
const chargerCfnEtEnvol = (k) => Promise.all([chargerCfn(k), chargerEnvol().catch(() => null)]);
/* le coffre prêt à servir, au même contrat que coffreIA (29k) : { g, ch, lum, L, P, H, R, couleur, niv, anim, ia } ; ch est son vrai couvercle */
function coffreNeuf(k, e) {
  const src = CFN.src[k], R = RIG_CFN[k]; if (!src || !R) return null; e = e || 1;
  const s = src.clone(true), g = new T.Group(), ech = 0.61 * e, couleur = new T.Color(R.teinte), piv = R.caisse ? Object.assign({}, R.caisse) : { couvercle: [0, R.haut, -R.p], serrure: [0, R.haut, R.z, 'couvercle'] };
  if (R.bout) piv.feu = [0, R.haut, R.z, 'couvercle']; if (k === 'labospecimen') piv.feuh = [0, R.haut, -R.p, 'couvercle']; if (R.cri) piv.cristal = [0, R.cri, 0, 'couvercle']; if (k === 'coepique') piv.anneau = [0, R.cri, 0, 'couvercle']; if (R.noeud) piv.noeud = [0, R.noeud[0], R.noeud[1], 'couvercle'];
  g.add(s); const N = articulerRp(s, piv); s.scale.setScalar(ech); const ch = N.couvercle || g.add(new T.Object3D()).children[g.children.length - 1];
  const d = new T.Group(); d.scale.setScalar(ech); g.add(d); const souffle = bouffeesRp(d, { x: 0, y: R.haut + 0.02, z: 0.3, r: 0.5, v: 0.55, taille: R.bouf === NEIGE_CF ? [0.07, 0.05] : [0.08, 0.03], coul: R.bouf, vie: 0.9, plein: R.bouf === NEIGE_CF });
  const lueur = (t, o) => { const h = new T.Sprite(new T.SpriteMaterial({ map: texHaloSph(), color: couleur, transparent: true, depthWrite: false, blending: T.AdditiveBlending, opacity: o })); h.scale.setScalar(t); h.renderOrder = 5; h.raycast = () => {}; return h; };
  let hS = null, hC = null; if (N.serrure && (R.halo || R.bout)) { hS = lueur(R.halo || 0.5, 0.3); hS.position.set(0, 0, 0.13); N.serrure.add(hS); } if (N.cristal) { hC = lueur(0.8, 0.5); N.cristal.add(hC); }
  const lum = new T.PointLight(couleur, 0.12, 1.8 * e); lum.position.set(0, R.haut * ech + 0.16 * e, 0.06 * e); g.add(lum); const res = R.caisse ? Object.keys(R.caisse).filter((n) => N[n]) : [];
  const A = { t: Math.random() * 3, tap: 0, imp: 0, o: 0, to: 0, vr: 0 }, base = { g, ch, lum, L: 0.8 * e, P: 0.55 * e, H: R.haut * ech, R: 0.1 * e, couleur, niv: { colegendaire: 3, avlegendaire: 3, labofin: 3, coepique: 2, avprecieux: 2, laboprecieux: 2, labochef: 2 }[k] || 1, ia: true, noeuds: N, etat: A, cle: k };
  res.forEach((n) => { N[n].userData.r0 = N[n].rotation.clone(); N[n].userData.p0 = N[n].position.clone(); });
  base.anim = (dt) => { const E = typeof OM !== 'undefined' && OM.etat && OM.etat.B === base ? OM.etat : null, ouvre = E ? E.phase === 'ouverture' || E.phase === 'cartes' || E.phase === 'recap' : -ch.rotation.x > 0.95, n = E ? Math.min(1, E.tapes / Math.max(1, E.nTapes)) : 0;
    A.t += dt; A.imp = E ? E.imp || 0 : 0; A.tap += (n - A.tap) * Math.min(1, dt * 9); if (ouvre) { A.to += dt; A.o = Math.min(1, A.o + dt / 0.5); } else if (A.o > 0) A.o = A.to = 0; const t = A.t, vie = 0.5 + 0.5 * Math.sin(t * 2.4);
    if (N.serrure) { N.serrure.rotation.z = Math.sin(t * 46) * 0.09 * A.imp + (R.tourne ? (A.vr += ((E ? E.tapes : 0) * Math.PI * 2 - A.vr) * Math.min(1, dt * 7)) : 0); N.serrure.scale.setScalar(1 + 0.14 * A.imp + 0.03 * vie * A.tap); }
    if (N.feu) { N.feu.scale.copy(N.serrure.scale); N.feu.rotation.z = N.serrure.rotation.z; lueurRp(N, 'feu', 0.95 + 0.14 * vie + 0.45 * A.imp + 0.2 * A.tap); } lueurRp(N, 'feuc', 0.95 + 0.14 * Math.sin(t * 2.1 + 1) + 0.4 * A.imp); lueurRp(N, 'feuh', 0.95 + 0.14 * Math.sin(t * 1.9 + 2) + 0.4 * A.imp); lueurRp(N, 'cristal', 0.96 + 0.1 * vie + 0.35 * A.imp + 0.15 * A.tap); lueurRp(N, 'signes', 0.55 + 0.12 * vie + 0.5 * A.tap + 0.5 * A.imp);
    if (N.cristal) { N.cristal.rotation.y += dt * (0.9 + 2.2 * A.tap + 5 * A.imp); N.cristal.position.y = N.cristal.userData.y0 + 0.022 * Math.sin(t * 1.9) + 0.05 * A.tap; hC.material.opacity = 0.42 + 0.14 * vie + 0.3 * A.imp; } if (N.anneau) { N.anneau.rotation.y -= dt * (0.7 + 1.6 * A.tap); N.anneau.rotation.x = 0.16 * Math.sin(t * 1.1); N.anneau.rotation.z = 0.16 * Math.cos(t * 0.9); N.anneau.position.y = N.cristal.position.y; }
    if (N.noeud) { const q = A.imp * Math.sin(t * 38); N.noeud.scale.set(1 + 0.1 * q + 0.02 * vie, 1 - 0.12 * q, 1 + 0.1 * q); N.noeud.rotation.z = 0.05 * Math.sin(t * 31) * A.imp; }
    if (hS) hS.material.opacity = (R.bout ? 0.3 : 0.16) + 0.14 * vie + 0.4 * A.imp;
    if (R.caisse) res.forEach((m, i) => { const o = N[m], u = Math.max(0, A.to - i * 0.05), sa = A.o > 0 && u < 0.62 ? Math.sin(u / 0.62 * Math.PI) * (0.42 + 0.12 * (i % 3)) : 0; o.position.set(o.userData.p0.x, o.userData.p0.y + sa + 0.05 * A.imp * Math.abs(Math.sin(t * 24 + i * 1.7)), o.userData.p0.z); o.rotation.z = o.userData.r0.z + 0.12 * Math.sin(t * 27 + i) * A.imp + sa * (i % 2 ? 0.5 : -0.5); }); /* (la caisse n'a pas de couvercle : ses ressources sautent, puis retombent dedans) */
    souffle(dt, (R.bout ? 0.14 : 0) + 1.0 * A.imp + (A.o > 0 && A.to < 0.9 ? 1 : 0)); };
  base.anim(0.001); return base; }

/* ---------- ils prennent la place des anciens : l'île des boss, l'Avent, le labo, le coffre du jour ---------- */
{ const c0 = chargerCoffreIA; chargerCoffreIA = function (rar) { const k = CLE_ILE[rar]; if (!cfnIci() || !k) return c0.apply(this, arguments); return chargerCfnEtEnvol(k).then(() => (COFFRES_IA_PRETS[rar] = COFFRES_IA_PRETS[rar] || CFN.src[k])).catch(() => c0(rar)); };
  const i0 = coffreIA; coffreIA = function (rar) { return (cfnIci() && CLE_ILE[rar] && coffreNeuf(CLE_ILE[rar], 1 + 0.04 * (['rare', 'epique', 'legendaire'].indexOf(rar)))) || (COFFRES_IA_PRETS[rar] === CFN.src[CLE_ILE[rar]] ? null : i0.apply(this, arguments)); }; }
{ const c0 = chargerCoffreAvent; chargerCoffreAvent = function (rang) { return cfnIci() ? chargerCfnEtEnvol(cleAvent(rang)).catch(() => c0(rang)) : c0.apply(this, arguments); };
  const i0 = coffreAventIA; coffreAventIA = function (rang) { return (cfnIci() && coffreNeuf(cleAvent(rang), rang === 'legendaire' ? 1.1 : rang === 'precieux' ? 1.05 : 1)) || i0.apply(this, arguments); }; }
{ const c0 = preparerCoffreLabo; preparerCoffreLabo = function (rang) { return cfnIci() ? chargerCfnEtEnvol(cleCfLabo(rang)).catch(() => c0(rang)) : c0.apply(this, arguments); };
  const i0 = coffreLaboIA; coffreLaboIA = function (rang, teinte, echelle) { return (cfnIci() && coffreNeuf(cleCfLabo(rang), echelle)) || i0.apply(this, arguments); };
  const m0 = montrerCoffreLabo; montrerCoffreLabo = function (teinte, echelle, titre, sousTitre, cartes, fin) { if (!cfnIci()) return m0.apply(this, arguments);
    const rang = Object.keys(TEINTES_LABO).find((r) => TEINTES_LABO[r] === teinte) || 'commun', go = () => montrerCoffreLaboMaintenant(rang, teinte, echelle, titre, sousTitre, cartes, fin); if (CFN.src[cleCfLabo(rang)]) go(); else apresChargement(preparerCoffreLabo(rang), go); };
  /* ceux qui attendent sur l'île : le modèle d'abord, puis l'île ; soudés comme l'ancien (deux ou trois dessins par coffre) */
  const p0 = poserButinLabo; poserButinLabo = async function () { if (cfnIci()) { try { await Promise.race([chargerCfn('labocommun'), new Promise((ok) => setTimeout(ok, 6000))]); } catch (e) { /* (la caisse en blocs) */ } } return p0.apply(this, arguments); };
  const l0 = coffreLaboMesh; coffreLaboMesh = function () { const src = cfnIci() && CFN.src.labocommun; if (!src || (typeof OM !== 'undefined' && OM.etat)) return l0.apply(this, arguments);
    const R = RIG_CFN.labocommun, g = new T.Group(), s = src.clone(true), ch = articulerRp(s, { couvercle: [0, R.haut, -R.p], serrure: [0, R.haut, R.z, 'couvercle'], feu: [0, R.haut, R.z, 'couvercle'] }).couvercle; s.scale.setScalar(0.78); g.add(s); ch.userData.articule = true; g.traverse((o) => { if (o.isMesh) { o.castShadow = true; o.receiveShadow = false; } }); return { g, ch }; }; }
{ const f0 = construireCoffre3d; construireCoffre3d = function () { return (cfnIci() && coffreNeuf('cojour')) || f0.apply(this, arguments); };
  const a0 = animerCoffre; animerCoffre = function () { const a = arguments; if (!cfnIci() || (CFN.src.cojour && CFN.envol)) return a0.apply(this, a); apresChargement(chargerCfnEtEnvol('cojour'), () => a0.apply(null, a)); };
  const j0 = jouerCoffre; jouerCoffre = function (cle, base) { const a = arguments; if (!cfnIci() || (CFN.envol && (base || CFN.src.cojour))) return j0.apply(this, a); apresChargement(chargerCfnEtEnvol('cojour'), () => j0.apply(null, a)); };
  const m0 = montrerCoffre; montrerCoffre = function (rar) { const a = arguments; if (!cfnIci() || CLE_ILE[rar] || (CFN.src.cojour && CFN.envol)) return m0.apply(this, a); apresChargement(chargerCfnEtEnvol('cojour'), () => m0.apply(null, a)); };
  const p0 = prechargerCoffres; prechargerCoffres = function (L) { const r = p0.apply(this, arguments); try { if (cfnIci() && L && L.length) chargerCfnEtEnvol('cojour').catch(() => {}); } catch (e) { /* rien */ } return r; };
  const o0 = ouvertureMobile; ouvertureMobile = function () { const ici = cfnIci(); if (ici) chargerEnvol().catch(() => {}); const r = o0.apply(this, arguments); if (ici && r && OM.etat) OM.etat.recapY = 0.21; return r; }; } /* (recapY : au récapitulatif, le coffre s'arrête sous son titre au lieu de passer derrière) */

/* =====================================================================================================================
   2. CE QUI S'ENVOLE
   ===================================================================================================================== */
const ENVOL_ICO = { kama: 'kama', 'rune-forge': 'runeforge', 'rune-parfaite': 'runeparfaite', 'rune-cristal': 'cristal', 'jeton-legendaire': 'jeton', soie_arakne: 'soie', ecorce_abraknyde: 'ecorce', ecaille_tortue: 'ecailletortue', ecaille_drag: 'ecailledrag', plume_doree: 'plume', plume: 'plume', plume_kanniboul: 'plumek', couenne: 'couenne',
  eclat_craq: 'eclat', bananagrume: 'banane', poil_wabbit: 'poil', 'pot-grand': 'potgrand', 'pot-petit': 'potgrand', 'pot-menthe': 'potmenthe', 'pot-fraise': 'potfraise', 'pot-citron': 'potcitron', 'pot-royale': 'potroyale', 'carreaux-acier': 'carreaux', 'bon-xp': 'bonxp', 'bon-prospection': 'bonpros', 'bouclier-ecailles': 'carapace', 'ressources-choix': ['soie', 'ecorce', 'ecailletortue'] };
/* le kama couché à plat, de rayon 0,1, et la gemme taillée à sa couleur : les mêmes services que cofPiece et cofGemme (16-progression.js), donc les tas et les sauts des autres coffres en profitent */
{ const p0 = cofPiece; cofPiece = function () { const O = cfnIci() && CFN.envol; if (!O || !O.kama) return p0.apply(this, arguments); const g = new T.Group(), k = O.kama.clone(true); k.rotation.x = -Math.PI / 2; k.scale.setScalar(0.1 / 0.152); g.add(k); return g; };
  const g0 = cofGemme; cofGemme = function (c, t) { const O = cfnIci() && CFN.envol; if (!O || !O.gemme) return g0.apply(this, arguments); const g = new T.Group(), k = O.gemme.clone(true); k.traverse((m) => { if (m.isMesh) { m.material = m.material.clone(); m.material.color.set(c).lerp(new T.Color('#ffffff'), 0.12); } }); k.scale.setScalar(t * 1.25 / 0.13); g.add(k); return g; }; }
/* le faisceau : la même colonne de lumière, mais qui s'éteint sur ses bords (elle était coupée net) */
{ const c0 = omCreer; omCreer = function () { const r = c0.apply(this, arguments), F = OM.fx && OM.fx.faisceau; if (!r || !F || F.userData.cnf || !cfnIci()) return r; F.userData.cnf = true; const map = F.material.map, col = F.material.color.clone(); F.geometry.computeVertexNormals();
    const M = new T.ShaderMaterial({ transparent: true, depthWrite: false, blending: T.AdditiveBlending, side: T.FrontSide, uniforms: { map: { value: map }, color: { value: col }, op: { value: 0 } },
      vertexShader: 'varying vec2 vUv; varying vec3 vN; varying vec3 vV; void main(){ vUv = uv; vec4 p = modelViewMatrix * vec4(position, 1.0); vN = normalize(normalMatrix * vec3(normal.x, 0.0, normal.z)); vV = normalize(-p.xyz); gl_Position = projectionMatrix * p; }',
      fragmentShader: 'uniform sampler2D map; uniform vec3 color; uniform float op; varying vec2 vUv; varying vec3 vN; varying vec3 vV; void main(){ float k = smoothstep(0.05, 0.95, abs(dot(normalize(vN), normalize(vV)))); gl_FragColor = vec4(color, texture2D(map, vUv).a * op * k); }' });
    M.color = M.uniforms.color.value; Object.defineProperty(M, 'opacity', { get: () => M.uniforms.op.value, set: (v) => { if (M.uniforms) M.uniforms.op.value = v; } }); F.material = M; return r; }; }
const IMG_ENVOL = {};
function objetEnvol(ico, i) { /* un exemplaire de ce que montre une carte, haut d'environ 0,3 */
  let n = ENVOL_ICO[ico]; if (Array.isArray(n)) n = n[(i || 0) % n.length]; const O = CFN.envol, g = new T.Group();
  if (n && O && O[n]) { const o = O[n].clone(true); g.add(o); return g; }
  if (!ico) return null; const src = 'assets/icones/' + ico + '.png?v=' + VERSION_MODELES, s = new T.Sprite(new T.SpriteMaterial({ map: IMG_ENVOL[src] || (IMG_ENVOL[src] = new T.TextureLoader().load(src)), transparent: true, depthWrite: false })); s.material.map.encoding = T.LinearEncoding; s.scale.setScalar(0.36); g.add(s); g.userData.image = true; return g; }
{ const o0 = omOuvrir; omOuvrir = function () { const r = o0.apply(this, arguments), E = OM.etat; if (!E || !cfnIci() || !CFN.envol) return r; const B = E.B;
    const cs = E.cartes || [], sansKama = cs.length > 0 && !cs.some((c) => c.ico === 'kama') && cs.some((c) => ENVOL_ICO[c.ico]); /* (un coffre sans kamas, comme celui des ressources : ce sont ses ressources qui jaillissent) */
    const petit = () => { if (!sansKama) return cofPiece(); const L = cs.filter((c) => ENVOL_ICO[c.ico]), c = L[E.jetR = ((E.jetR || 0) + 1) % L.length], g = objetEnvol(c.ico, E.jetR); if (g) g.scale.setScalar(0.62); return g; };
    if (sansKama) E.sauts.forEach((s) => { const n = petit(); if (!n) return; n.position.copy(s.o.position); if (s.o.parent) s.o.parent.remove(s.o); B.g.add(n); s.o = n; });
    E.jet = { t: 0, n: 0, max: sansKama ? 8 : 22, un: petit, plat: !sansKama }; E.vols = []; /* (le contenu : une à trois fois chaque récompense, huit objets au plus ; les kamas, eux, jaillissent) */
    const L = []; (E.cartes || []).forEach((c) => { if (c.ico && c.ico !== 'kama') { const n = typeof c.n === 'number' ? Math.min(3, c.n) : 1; for (let i = 0; i < n; i++) L.push([c.ico, i, !!c.brille]); } }); L.sort((a, b) => a[1] - b[1]); const M = L.slice(0, 8);
    M.forEach(([ico, i, brille], k) => { const g = objetEnvol(ico, i); if (!g) return; if (brille) { const h = new T.Sprite(new T.SpriteMaterial({ map: texHaloSph(), color: E.couleur, transparent: true, depthWrite: false, blending: T.AdditiveBlending, opacity: 0.6 })); h.scale.setScalar(0.62); h.renderOrder = -1; g.add(h); }
      g.scale.setScalar(0.01); g.position.set(0, B.H, 0); B.g.add(g); E.sauts.push({ o: g, pose: true }); E.vols.push({ g, t: -0.06 * k, a: k / M.length * Math.PI * 2 + 0.5, k, n: M.length, brille }); });
    return r; };
  const b0 = omBoucle; omBoucle = function () { const E0 = OM.etat, r = b0.apply(this, arguments), E = OM.etat; if (!E || E !== E0 || !E.vols) return r; try { volerEnvol(E); } catch (e) { E.vols = null; console.warn('envol', e); } return r; }; }
function volerEnvol(E) { const B = E.B, dt = Math.min(0.05, Math.max(0, E.t - (E.volT == null ? E.t : E.volT))); E.volT = E.t;
  /* la fontaine : des kamas de plus pendant une seconde, l'un après l'autre */
  const J = E.jet; if (J && J.n < J.max) { J.t += dt; while (J.n < J.max && J.t > J.n * 0.045) { J.n++; const q = J.un(); if (!q) break; const a = Math.random() * Math.PI * 2, v = 0.35 + Math.random() * 0.5; q.scale.multiplyScalar(0.95); q.position.set((Math.random() - 0.5) * B.L * 0.3, B.H * 1.05, (Math.random() - 0.5) * B.P * 0.25); B.g.add(q);
      E.sauts.push({ o: q, kama: true, v: new T.Vector3(Math.cos(a) * v * 0.5, 1.7 + Math.random() * 0.9, Math.sin(a) * v * 0.36 + 0.1), w: new T.Vector3(4 + Math.random() * 7, Math.random() * 5, 3 + Math.random() * 6), pose: false }); } }
  /* un kama retombé se couche, au lieu de rester planté dans le sol */
  if (J && J.plat) E.sauts.forEach((s) => { if (!s.pose || !s.w || s.couche === 1) return; const o = s.o.rotation, vers = (x) => Math.round(x / Math.PI) * Math.PI; s.couche = Math.min(1, (s.couche || 0) + dt * 6); o.x += (vers(o.x) - o.x) * Math.min(1, dt * 16); o.z += (vers(o.z) - o.z) * Math.min(1, dt * 16); if (s.couche === 1) { o.x = vers(o.x); o.z = vers(o.z); } s.o.position.y = B.R * 0.1; });
  /* le contenu : il jaillit avec les kamas, puis reste en l'air et tourne doucement autour de la lumière */
  E.vols.forEach((V) => { V.t += dt; const u = Math.max(0, Math.min(1, V.t / 0.85)), m = 1 - Math.pow(1 - u, 3), rec = E.phase === 'recap' ? 1 : 0; V.rec = (V.rec || 0) + (rec - (V.rec || 0)) * Math.min(1, dt * 5); V.a += dt * 0.42 * u;
    const ray = B.L * (0.98 + 0.12 * (V.k % 2)) * Math.min(1, OM.vue[0] / Math.max(240, Math.min(OM.vue[0] * 0.96, OM.vue[1] * 0.66, 720)) / 1.42) * m, haut = B.H + B.L * (0.5 + 0.2 * (V.k % 3)) * m + 0.03 * B.L * Math.sin(E.t * 1.9 + V.k * 1.3) + Math.sin(u * Math.PI) * B.L * 0.35;
    V.g.position.set(Math.cos(V.a) * ray, haut, Math.sin(V.a) * ray * 0.5); V.g.rotation.y = -B.g.rotation.y + 0.55 * Math.sin(E.t * 1.2 + V.k) + (1 - m) * 9; V.g.rotation.z = 0.12 * Math.sin(E.t * 1.4 + V.k * 2); V.g.scale.setScalar(Math.max(0.01, m * (1 - V.rec)) * B.L * (V.brille ? 1.05 : 0.85)); V.g.visible = V.rec < 0.97; }); } /* (au récapitulatif ils s'effacent : les cartes disent tout) */

/* =====================================================================================================================
   3. LEURS IMAGES (assets/icones/cn/) : chaque image d'un ancien coffre prend la nouvelle, sur son seul compte
   ===================================================================================================================== */
const CN_IMAGES = new Set(['coffre', 'coffre-ferme', 'coffre-ouvert', 'coffre-rare', 'coffre-epique', 'coffre-legendaire', 'coffre-avent-commun', 'coffre-avent-rare', 'coffre-avent-precieux', 'coffre-avent-legendaire', 'coffre-avent-ressources', 'coffre-labo-commun', 'coffre-labo-rare', 'coffre-labo-precieux', 'coffre-labo-chef', 'coffre-labo-specimen', 'coffre-labo-fin']);
const cnVers = (u) => (!u || u.indexOf('assets/icones/') < 0 ? u : u.replace(/assets\/icones\/([\w-]+)\.png(\?v=[\w-]*)?/g, (m, f) => (CN_IMAGES.has(f) ? 'assets/icones/cn/' + f + '.png?v=' + V_COFFRES_NEUFS : m)));
function cnPoser() { if (CFN.images || !cfnIci()) return; CFN.images = true; { const st = document.createElement('style'); st.textContent = 'html.tel-neuf #hud:not(.en-combat) .plie .hd-poignee { background-image: url(assets/icones/cn/coffre-rare.png?v=' + V_COFFRES_NEUFS + '); }'; document.head.appendChild(st); } /* (la poignée du panneau au téléphone : css/telephone.css) */
  const un = (e) => { if (e.tagName === 'IMG') { const s = e.getAttribute('src'), n = cnVers(s); if (n !== s) e.setAttribute('src', n); } const st = e.getAttribute('style'); if (st && st.indexOf('assets/icones/') >= 0) { const n = cnVers(st); if (n !== st) e.setAttribute('style', n); } };
  const fixer = (el) => { if (!el || el.nodeType !== 1) return; un(el); el.querySelectorAll('img[src*="assets/icones/"],[style*="assets/icones/"]').forEach(un); };
  new MutationObserver((L) => { if (!cfnIci()) return; L.forEach((m) => { if (m.type === 'attributes') un(m.target); else m.addedNodes.forEach(fixer); }); }).observe(document.documentElement, { childList: true, subtree: true, attributes: true, attributeFilter: ['src', 'style'] }); fixer(document.documentElement); }
{ const t = setInterval(() => { cnPoser(); if (CFN.images) { clearInterval(t); setTimeout(() => { chargerCfnEtEnvol('cojour').catch(() => {}); }, 20000); } }, 1000); setTimeout(() => clearInterval(t), 600000); }
