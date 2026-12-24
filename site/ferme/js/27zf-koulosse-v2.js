'use strict';
/* LE KOULOSSE REFAIT, « LA MONTAGNE QUI FUME » (24/12/2026, « refais-moi le design du Koulosse bien beau bien propre comme tu as fait pour les Bworks et les rats »,
   Mathieu). Modele et gestes faits a la main dans Blender (blender/koulosse-v3/), avec le rendu des rats elances (27zc). Charge seulement sur le compte de Mathieu
   (P12_LA) ; dans l'Arene dev, « Les nouvelles versions » permet de revenir a La Montagne, au Chaman ou a l'ancien.
   Rien ne change au combat : memes degats, memes zones, memes delais, meme vitesse, meme taille. L'elan de ses coups est joue AVANT, pendant la fin de sa recharge :
   ils tombent au meme instant qu'avant. Le fourneau de son calumet brule pour de vrai : une flamme et des bouffees tant qu'il vit. */
if (P12_LA && window.ELANCES12 && typeof choisirVersionKoul === 'function') {
const { EL_MODELE, sillageEl } = window.ELANCES12, VERSION_KE = '20261224d', CLE_KE = 'koulosse-el', K_KE = 4.281 / 2.248; /* (4,281 : la hauteur de La Montagne, il garde sa taille) */
const KE = { type: 'koulosseV2', modele: CLE_KE, n: 'koulosse', h: 4.281, h0: 2.248, teinte: '#ffb866', lames: [], flamme: { h: 0.5, braises: 4 },
  impacts: { coup_1: 0.95, coup_2: 0.95, coup_3: 0.95, coup_4: 0.95, tir_1: 1.05, sort_1: 0.95, bond_1: 1.2, rugir_1: 1.0, rage_1: 1.35, appel_1: 0.95 },
  sillage: { coup_1: [0.78, 0.99], coup_2: [0.76, 1.06], coup_3: [0.76, 1.06], coup_4: [-1, 0], bond_1: [0.98, 1.22] } };
const COUPS_KE = ['coup_1', 'coup_2', 'coup_3', 'coup_4'], T_ELAN_KE = 0.72, T_SEC_KE = 0.12, APRES_KE = 0.95, RUGIR_KE = 1.53; /* (RUGIR_KE : le temps d'arret du cri de La Montagne ; T_SEC_KE : sans elan possible, le geste se prend juste avant l'impact, comme elle) */
const koulV2 = (mo) => !!(mo && mo.d && mo.d.modele === CLE_KE);
EL_MODELE[CLE_KE] = KE; SQUELETTES_A_CHARGER.push([CLE_KE, 'assets/modeles/jeu/koulosse-elance.glb?f=' + VERSION_KE, KE.h]); VITESSE_FAMILLE[CLE_KE] = 1.0; ALLURE_MAX_PAR[CLE_KE] = 2.0;
ALLURES[CLE_KE] = { marche: 0.47 * K_KE, course: 1.45 * K_KE }; /* (la vitesse de ses appuis, blender/koulosse-v3/gestes.py : ils ne glissent pas) */

/* ---------------- AU CHARGEMENT ---------------- */
const RAGE_KE = { '#ff6a1e': '#ff3a10', '#ffc24a': '#fff2b0' }; /* (en rage, ses braises et ses yeux chauffent a blanc) */
function paletteKoul(map, change) { const im = map.image, c = document.createElement('canvas'); c.width = im.width; c.height = im.height; const x = c.getContext('2d'); x.drawImage(im, 0, 0); const D = x.getImageData(0, 0, c.width, c.height), P = D.data, L = Object.entries(change).map(([a, b]) => [parseInt(a.slice(1), 16), parseInt(b.slice(1), 16)]);
  for (let i = 0; i < P.length; i += 4) for (const [a, b] of L) if (Math.abs(P[i] - (a >> 16)) + Math.abs(P[i + 1] - (a >> 8 & 255)) + Math.abs(P[i + 2] - (a & 255)) < 5) { P[i] = b >> 16; P[i + 1] = b >> 8 & 255; P[i + 2] = b & 255; break; }
  x.putImageData(D, 0, 0); const t = new T.CanvasTexture(c); t.flipY = map.flipY; t.encoding = map.encoding; t.wrapS = map.wrapS; t.wrapT = map.wrapT; t.magFilter = t.minFilter = T.NearestFilter; t.generateMipmaps = false; return t; }
{ const ch = chargerSquelette; chargerSquelette = async function (nom, url, h) { await ch(nom, url, h); const M = MODELES[nom]; if (nom !== CLE_KE || !M || M.userData.carteRageKoul) return; let map = null; M.traverse((o) => { if (o.isSkinnedMesh && o.name !== 'contour' && o.material.map) map = o.material.map; });
    if (map) { M.userData.carteRageKoul = paletteKoul(map, RAGE_KE); try { partager(M.userData.carteRageKoul); } catch (e) { /* rien */ } }
    const arme = M.getObjectByName('armeM'), tete = M.getObjectByName('tete'); if (arme) { const f = new T.Object3D(); f.name = 'flamme'; f.position.set(0, 0.98, 0.27); arme.add(f); } if (tete) { const b = new T.Object3D(); b.name = 'bouche-koul'; b.position.set(0, -0.08, 0.5); tete.add(b); } /* (le coeur du brasier, ses levres : unites du modele) */
    M.userData.lames = [['armeM', new T.Vector3(0, 0.6, 0), new T.Vector3(0, 1.16, 0.1)]]; }; }

/* ---------------- SA FUMEE ----------------
   Des bouffees rondes, comme la cheminee de la grange : elles montent du fourneau sans arret, et sortent de sa bouche quand il souffle */
const GEO_BOUF_KE = new T.IcosahedronGeometry(1, 2), N_BOUF_KE = 13;
const matBouf = (c) => new T.MeshToonMaterial({ color: c, gradientMap: grad, transparent: true, depthWrite: false });
function fumerFourneau(mo) { const os = mo.m.getObjectByName('flamme'); if (!os) return; const c0 = combat, g = new T.Group(), p = new T.Vector3(), d = new T.Vector3(), q = new T.Quaternion(); scene.add(g);
  for (let k = 0; k < N_BOUF_KE; k++) { const b = new T.Mesh(GEO_BOUF_KE, matBouf(k % 3 ? '#efeadb' : '#cfd8b8')); b.userData = { k, t: 1 - k / N_BOUF_KE, v: (k * 0.618) % 1, o: new T.Vector3() }; b.visible = b.castShadow = false; b.raycast = () => {}; g.add(b); }
  let s = 0, fin = 0; effets.push((dt) => { s += dt; const mort = !combat || combat !== c0 || mo.etat === 'mort' || !mo.m.parent; if (mort) fin += dt; if (fin > 1.4 || !combat || combat !== c0) { g.children.forEach((b) => b.material.dispose()); scene.remove(g); return true; }
    os.getWorldPosition(p); os.getWorldQuaternion(q); d.set(0, 0, 1).applyQuaternion(q); const e = mo.m.scale.x, rage = mo.enrage ? 1.35 : 1, F = mo.m.userData.flammeP;
    if (F && !mort) { const but = Math.max(0.25, Math.min(1, 0.55 + 0.75 * d.y)) * (mo.enrage ? 1.3 : 1); F.k += (but - F.k) * Math.min(1, dt * 9); } /* (la flamme se couche quand le fourneau se retourne, elle enfle en rage) */
    g.children.forEach((b) => { const u = b.userData; u.t += dt * 0.5; if (u.t >= 1) { if (mort) { b.visible = false; return; } u.t = 0; u.o.copy(p); b.visible = true; } /* (chaque bouffee nait au fourneau et reste ou elle est nee : elle ne suit pas ses gestes) */
      const t = Math.min(1, u.t), m = 1 - Math.pow(1 - t, 1.5); b.position.set(u.o.x + (Math.sin(u.k * 2.1 + s * 0.9) * 0.16 + 0.35 * u.v) * m * e, u.o.y + (0.25 + 2.0 * m) * e, u.o.z + (Math.cos(u.k * 1.7 + s * 0.8) * 0.14 - 0.2) * m * e);
      b.scale.setScalar((0.1 + 0.42 * m) * (0.75 + 0.5 * u.v) * rage * e); b.material.opacity = Math.min(1, t / 0.08) * (1 - Math.max(0, (t - 0.4) / 0.6)) * 0.85 * Math.max(0, 1 - fin / 1.4); }); return false; }); }
/* il souffle : n bouffees partent de ses levres vers l'avant ; gros : la taille, vert : la fumee de ses sorts */
function souffler(mo, n, force, gros, vert) { const os = mo.m && mo.m.getObjectByName('bouche-koul'); if (!os) return; const c0 = combat, e = mo.m.scale.x; for (let i = 0; i < n; i++) { let t = -i * 0.055, b = null; const v = new T.Vector3(), al = Math.random(), p = new T.Vector3(), q = new T.Quaternion();
    effets.push((dt) => { t += dt; if (t < 0) return false; if (combat !== c0 || !mo.m.parent) { if (b) { b.material.dispose(); scene.remove(b); } return true; }
      if (!b) { os.getWorldPosition(p); os.getWorldQuaternion(q); v.set((al - 0.5) * 0.5, -0.05 + (al * 7 % 1 - 0.5) * 0.35, 1).normalize().applyQuaternion(q); b = new T.Mesh(GEO_BOUF_KE, matBouf(vert ? (i % 2 ? '#a9d977' : '#d6efb4') : (i % 2 ? '#efeadb' : '#dfe3cf'))); b.castShadow = false; b.raycast = () => {}; scene.add(b); }
      const u = t / 0.95; if (u >= 1) { b.material.dispose(); scene.remove(b); return true; } const m = 1 - Math.pow(1 - u, 2.4); b.position.copy(p).addScaledVector(v, m * force * e); b.position.y += u * u * 0.7 * e; b.scale.setScalar((0.09 + gros * m) * e * (0.8 + 0.4 * al)); b.material.opacity = (1 - Math.max(0, (u - 0.45) / 0.55)) * 0.88; return false; }); } }
/* les nuages de ses sorts partent de ses levres (l'ancien les faisait naitre au-dessus de sa tete) ; meme trajet au sol, meme instant */
{ const cr = cracherFumee; cracherFumee = function (mo, x, z, r, duree, delai) { const os = koulV2(mo) && mo.m && mo.m.getObjectByName('bouche-koul'); if (!os) return cr(mo, x, z, r, duree, delai); const p = new T.Vector3(), pr = Object.create(mo), dm = Object.create(mo.d), lire = () => os.getWorldPosition(p);
  Object.defineProperties(dm, { ombre: { value: 0 } }); Object.defineProperties(pr, { d: { value: dm }, x: { get: () => lire().x }, z: { get: () => lire().z }, haut: { get: () => (lire().y - mo.m.position.y) / 0.8 } }); return cr(pr, x, z, r, duree, delai); }; }
/* geste -> [instant ou il souffle, bouffees, elan, taille, verte] (secondes du geste) ; lu sur l'image jouee, jamais deux fois par geste */
const SOUFFLES_KE = { repos_2: [[3.0, 14, 1.5, 0.32, false]], tir_1: [[1.05, 14, 2.3, 0.42, true]], rage_1: [[1.35, 18, 2.5, 0.5, false]], sort_1: [[0.95, 8, 1.6, 0.34, true]], rugir_1: [[1.0, 10, 1.9, 0.36, false]] };
/* une bouffee tiree : le brasier rougeoie, des braises sautent */
const TIRES_KE = { repos_2: [1.5, 2.5], tir_1: [0.4, 0.85], rage_1: [0.45, 1.0], appel_1: [0.9, 1.6] };
function vieKoul(mo, an, dt) { const n = an.cour, a = an.A[n]; if (!a) return; const t = a.time, V = mo.vieK = mo.vieK || { n: null, t: 0 }; if (V.n !== n || t < V.t - 0.05) { V.n = n; V.t = t; return; } (SOUFFLES_KE[n] || []).forEach((S) => { if (V.t < S[0] && t >= S[0]) souffler(mo, ...S.slice(1)); }); V.t = t;
  const F = mo.m.userData.flammeP, R = TIRES_KE[n], tire = R && t > R[0] && t < R[1]; if (F && tire) F.vif = Math.min(1, F.vif + dt * 7); if (!tire && !mo.enrage) return; if ((mo.braiseK = (mo.braiseK || 0) + dt) < (tire ? 0.06 : 0.13)) return; mo.braiseK = 0;
  const os = mo.m.getObjectByName('flamme'); if (!os) return; const p = os.getWorldPosition(new T.Vector3()), e = mo.m.scale.x; emettre(FX_LUM, 2, { x: p.x, y: p.y, z: p.z, r: 0.3 * e, v: [0, 1.6 * e, 0], dv: 0.8, vie: [0.3, 0.8], taille: [0.16 * e, 0.03], c: mo.enrage ? ['#fff2b0', '#ff9a3a', '#ff3a10'] : ['#ffe9a8', '#ffb04a', '#ff6a1e'], a: 0.9 }); }

/* ---------------- SES COUPS ----------------
   Quatre coups differents, jamais deux fois le meme d'affilee. Les degats tombent des que sa recharge est finie, comme avant : c'est l'elan (0,72 s) qui part plus tot, pendant la recharge,
   sans la retenir */
const tirerCoup = (an) => { const L = COUPS_KE.filter((n) => n !== an.dernierKoul); return (an.dernierKoul = L[Math.floor(Math.random() * L.length)]); };
function poserCoup(mo, nom, dans) { const c0 = combat; let t = 0; effets.push((dt) => { t += dt; if (t < dans) return false; const an = mo.m && mo.m.userData.anim, L = (mo.m && mo.m.userData.lames || [])[0]; if (combat !== c0 || !c0 || c0.fin || mo.etat !== 'actif' || !an || an.cour !== nom) return true;
  const o = nom === 'coup_4' ? mo.m.getObjectByName('mainG') : L && mo.m.getObjectByName(L[0]); if (!o) return true; o.updateWorldMatrix(true, false); const p = (nom === 'coup_4' ? new T.Vector3(0, -0.1, 0.05) : L[2].clone()).applyMatrix4(o.matrixWorld), y = solA(p.x, p.z);
  if (p.y - y < 1.3) { poussiere(p.x, y, p.z, 9, 1.1, '#d8c6a0'); secousse(0.09, 0.18); } if (nom !== 'coup_4') emettre(FX_LUM, 9, { x: p.x, y: Math.max(p.y, y + 0.3), z: p.z, r: 0.25, v: [0, 1.6, 0], dv: 2.6, vie: [0.25, 0.6], taille: [0.17, 0.03], c: ['#ffe9a8', '#ffb04a', '#ff6a1e'], a: 0.95 }); return true; }); } /* (des braises sautent du fourneau quand il cogne) */
function elanKoul(mo, an, dt) { const vite = mo.cdK != null && mo.cdK > mo.cd && dt > 0 ? Math.max(0.3, Math.min(5, (mo.cdK - mo.cd) / dt)) : 1; mo.cdK = mo.cd;
  if (mo.elanK) { mo.elanK.t -= dt; if (!mo.arrete || mo.bloqueT > 0 || mo.elanK.t < -0.3) { if (mo.geste === mo.elanK.g) mo.geste = null; mo.elanK = null; } return; }
  if ((mo.geste && !(mo.geste.coup && mo.geste.t > mo.geste.ti + 0.6)) || mo.etat !== 'actif' || !mo.arrete || mo.bloqueT > 0 || !(mo.cd > 0) || !combat || combat.fin) return; const reste = mo.cd / vite; if (reste > T_ELAN_KE || reste < 0.05) return;
  const nom = tirerCoup(an), a = jouerAnim(an, nom, 0.14); if (!a) return; const D = reste; a.timeScale = KE.impacts[nom] / D; mo.geste = { t: 0, d: D + APRES_KE, coup: true, ti: D }; mo.elanK = { t: reste, g: mo.geste, nom }; sillageEl(mo, nom); }
{ const at = attaqueSquelette; attaqueSquelette = function (mo, fam, frapper) { if (!koulV2(mo)) return at(mo, fam, frapper); const an = mo.m && mo.m.userData.anim, E = mo.elanK; mo.elanK = null; let nom = E && E.nom;
    if (an && !E && (!mo.geste || (mo.geste.coup && mo.geste.t > mo.geste.ti + 0.4))) { nom = tirerCoup(an); const a = jouerAnim(an, nom, 0.07), k = 1.4; if (a) { a.time = KE.impacts[nom] - T_SEC_KE * k; a.timeScale = k; mo.geste = { t: 0, d: T_SEC_KE + APRES_KE, coup: true, ti: T_SEC_KE }; sillageEl(mo, nom); poserCoup(mo, nom, T_SEC_KE); } }
    else if (E) { const a = an.A[nom]; if (a) a.timeScale = 1.2; poserCoup(mo, nom, 0.01); }
    frapper(); }; }

/* ---------------- SES SORTS ----------------
   La fumee (il tire sa bouffee et crache), l'attraction (son calumet tendu crochete l'air et tire), l'appel de ses Boufcouls (il souffle dans le calumet comme dans une
   corne), le bond. Aucun geste ne retient le sort : les nuages, les bandes et les cercles partent quand ils partaient */
function jouerSortKoul(mo, nom, dans, depuis) { const an = mo.m.userData.anim, a = jouerAnim(an, nom, 0.14); if (!a) return; const D = a.getClip().duration, t1 = KE.impacts[nom], t0 = depuis || 0; a.time = t0; const ts = Math.max(0.5, Math.min(2.2, (t1 - t0) / dans)), c0 = combat; a.timeScale = ts; mo.elanK = null; const g = mo.geste = { t: 0, d: dans + (D - t1) / 1.15 - 0.12, ts, sortK: true }; mo.vieK = null;
  let t = 0; effets.push((dt) => { t += dt; if (combat !== c0 || mo.geste !== g || an.cour !== nom) return true; if (t < dans) return false; a.timeScale = 1.15; return true; }); }
{ const gs = gesteSort; gesteSort = function (mo, fam, dans) { if (!koulV2(mo)) return gs(mo, fam, dans); const an = mo.m && mo.m.userData.anim; if (!an || (mo.geste && !mo.geste.coup)) return; const c0 = combat;
    if (fam === 'rugir') return jouerSortKoul(mo, 'appel_1', 0.6, 0.35);
    if (fam === 'sort') return jouerSortKoul(mo, 'sort_1', 1.0); /* (la bande verte dure 1 s : le calumet tire quand elle se referme) */
    if (fam !== 'tir') return gs(mo, fam, dans);
    if (!(dans > 1)) return jouerSortKoul(mo, 'tir_1', 0.18, 0.78); /* (les nuages partent tout de suite : il a deja sa bouffee en bouche) */
    const K = (mo.d.titan || {}).anneaux || { n: 1, ecart: 1 }; jouerSortKoul(mo, 'tir_1', dans); let t = 0, n = 1; effets.push((dt) => { t += dt; if (combat !== c0 || !c0 || c0.fin || mo.etat !== 'actif' || n >= K.n) return true; if (t >= dans + n * K.ecart - 0.5) { n++; jouerSortKoul(mo, 'tir_1', 0.5, 0.55); } return false; }); /* (l'ile : un souffle par anneau) */ };
  /* son cri d'arrivee, et sa rage : il tire une enorme bouffee et disparait dans sa fumee ; il s'arrete aussi longtemps que La Montagne */
  const gg = geste; geste = function (mo, fam, bloque, choisi, tsMax) { if (!koulV2(mo) || fam !== 'rugir') return gg(mo, fam, bloque, choisi, tsMax); const an = mo.m.userData.anim, nom = mo.enrage ? 'rage_1' : 'rugir_1', a = jouerAnim(an, nom, 0.15); if (!a) return 0; const D = a.getClip().duration, d = mo.enrage ? 2.0 : 1.7; a.timeScale = D / d; mo.elanK = null; mo.vieK = null; mo.geste = { t: 0, d: d - 0.12, ts: D / d, fam }; if (bloque) mo.bloqueT = Math.max(mo.bloqueT || 0, RUGIR_KE - 0.25); return d; }; }

/* ---------------- CHAQUE IMAGE ---------------- */
{ const mj = majSquelette; majSquelette = function (mo, v, dt) { const an = koulV2(mo) && mo.m && mo.m.userData.anim; if (!an) return mj(mo, v, dt);
    if (!mo.fumeK && mo.etat === 'actif') { mo.fumeK = true; fumerFourneau(mo); }
    if (mo.kRueeT != null) { if (mo.kRueeT < (mo.kRueeP || 0) && (!mo.geste || mo.geste.coup)) { jouerSortKoul(mo, 'appel_1', 0.4, 0.45); let t = 0; effets.push((d) => { t += d; mo.penche = 0; return t > 1.2; }); } mo.kRueeP = mo.kRueeT; } /* (l'ile : il sonne ses Boufcouls dans le calumet, au lieu de se pencher en arriere) */
    if (mo.geste && mo.geste.sortK && !(mo.bloqueT > 0) && (mo.vReel || 0) > 0.6) mo.geste = null; /* (des qu'il repart, sa marche reprend : jamais de glissade) */
    { const pp = paysanMesh.position, loin = Math.hypot(pp.x - mo.x, pp.z - mo.z) > 5.5; if (an.loinK !== loin) { an.loinK = loin; an.F.repos = loin ? ['repos_2', 'repos_1'] : ['repos_1']; if (!loin && an.cour === 'repos_2') an.repT = 0; } } /* (il ne tire sur son calumet, bras tendu, que si tu n'es pas contre lui) */
    elanKoul(mo, an, dt); const r = mj(mo, v, dt); if (mo.etat === 'actif') { vieKoul(mo, an, dt); if (mo.enrage && !mo.rageK) { mo.rageK = true; const C = mo.m.userData.carteRageKoul; if (C) an.peau.forEach((m) => { m.map = C; }); } } return r; }; }

/* ---------------- LE CHOIX DE VERSION (Arene dev), L'ILE ET LES ICONES ---------------- */
let neuf = true; const DKE = MONSTRES.koulosse; if (!('modeleV1K' in DKE)) DKE.modeleV1K = DKE.modele; DKE.modele = CLE_KE;
const ICONES_KE = [[DKE, 'koulosse', 'koulosse-elance', () => neuf], [MONSTRES.moon, 'moon', 'moon-elance', () => !!window.MOON_V2 && window.MOON_V2.version() === 'elancee']];
ICONES_KE.forEach(([d, a, b, la]) => { if (!d) return; const vue = () => (la() ? b : a); Object.defineProperty(d, 'icone', { get: vue, set: () => {}, enumerable: true, configurable: true }); PALIERS.filter((P) => P.icone === a).forEach((P) => Object.defineProperty(P, 'icone', { get: vue, set: () => {}, enumerable: true, configurable: true })); }); /* (leurs portraits suivent la version affichee ; les fichiers des joueurs ne bougent pas) */
{ const cv = choisirVersionKoul; choisirVersionKoul = async function (v) { if (v !== 'elancee') { neuf = false; return cv(v); } await chargerSquelettes([CLE_KE]); prechaufferSquelettes([CLE_KE]); neuf = true; DKE.modele = CLE_KE; toast('Koulosse : la montagne qui fume.', 'or'); }; }
{ const li = lancerIleBoss; lancerIleBoss = function () { let manque = false; try { manque = bossDuJour(semaineIleBoss()) === 'koulosse' && neuf && !MODELES[CLE_KE]; } catch (e) { manque = false; } if (!manque) return li(); if (lancerIleBoss.chargeK) return; lancerIleBoss.chargeK = true; chargerSquelettes([CLE_KE]).then(() => prechaufferSquelettes([CLE_KE])).catch(() => {}).finally(() => { lancerIleBoss.chargeK = false; li(); }); }; }
window.KOUL_V2 = { KE, koulV2, version: () => (neuf ? 'elancee' : VERSION_KOUL) };
}
