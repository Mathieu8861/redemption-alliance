'use strict';
/* LES COFFRES DANS LE SAC (26/11/2026, « ce serait bien que les coffres, on les gagne dans notre inventaire et c'est a nous de les ouvrir, au fur et a mesure ;
   peut-etre j'ai envie de me faire une session ou je les ouvre tous d'un coup, quelque chose qui ne s'ouvre pas tout seul ; ca rajouterait un petit cote fun »,
   Mathieu ; au formulaire : « Dans le sac du perso », « Tous les coffres ») :
   - un coffre gagne ne s'ouvre plus tout seul : il se range dans le sac (Perso), en haut de la colonne du sac, avec « Ouvrir » et « Tout ouvrir » ;
   - a l'ouverture, ce qu'il contient est tire et donne a ce moment-la, avec l'animation des coffres facon jeux mobiles (29m-ouverture-coffre.js) ;
   - « Tout ouvrir » les ouvre l'un apres l'autre, chacun avec son animation ;
   - les coffres concernes : celui de l'ile des boss (la semaine finie : il apparait dans le sac au lieu de s'ouvrir a la ferme), et ceux du labo (les coffres de
     l'ile, celui d'un chef de camp, celui de la fin du labo). Le coffre des trois defis du jour s'ouvrait deja a la main : il ne change pas.
   COFFRES_SAC[type] : le titre, la rarete (l'image du coffre), l'ouverture (ouvrir(d, fin) : donne, montre, puis fin()). */
const COFFRES_SAC = {};
const coffresSac = () => { if (!S_) return []; if (!Array.isArray(S_.coffresSac)) S_.coffresSac = []; return S_.coffresSac; };
const coffreIleEnAttente = () => { try { return typeof aReclamerIle === 'function' && enLigneSv && enLigneSv.compte && aReclamerIle().length > 0; } catch (e) { return false; } };
function rangerCoffre(type, d, calme) {
  const L = coffresSac(); L.push({ id: Date.now().toString(36) + Math.random().toString(36).slice(2, 6), type, d: d || {}, quand: Date.now() }); sauver(); majPastilleCoffres();
  if (!calme && COFFRES_SAC[type]) toast('🎁 ' + COFFRES_SAC[type].titre(d || {}) + ' : rangé dans ton sac (Perso). Ouvre-le quand tu veux !', 'or');
}
function listeCoffresSac() { const L = coffresSac().filter((c) => COFFRES_SAC[c.type]).map((c) => Object.assign({}, c));
  if (coffreIleEnAttente()) L.push({ id: 'ile', type: 'ile', d: {} }); prechargerCoffres(L); return L; }
/* (30/11/2026) les modeles 3D des coffres se chargent des que le sac les montre : sans cela, le premier coffre ouvert depuis le sac montrait le coffre
   « de secours » construit en blocs (le modele genere n'arrivait qu'apres) */
function prechargerCoffres(L) { try {
  if (L.some((c) => /labo/i.test(c.type)) && typeof preparerCoffreLabo === 'function') L.forEach((c) => { if (/labo/i.test(c.type)) preparerCoffreLabo(c.type === 'chefLabo' ? 'chef' : c.type === 'finLabo' ? 'fin' : (TEINTES_LABO[c.d && c.d.rang] ? c.d.rang : 'commun')).catch(() => {}); });
  if (typeof chargerCoffreAvent === 'function') L.forEach((c) => { if (c.type === 'calendrier') chargerCoffreAvent(rangAvent(c.d && c.d.rang)).catch(() => {}); }); /* (les coffres de l'Avent, 29zzb) */
  if (typeof chargerCoffreIA === 'function' && L.some((c) => !/labo/i.test(c.type) && c.type !== 'calendrier' && c.type !== 'bon')) ['legendaire', 'epique', 'rare'].forEach((r) => chargerCoffreIA(r).catch(() => {}));
} catch (e) { /* (rien : le coffre de secours reste la) */ } }
/* attend un chargement au plus 2,5 s, puis montre quand meme (le coffre de secours si le modele n'est pas la) */
function apresChargement(promesse, montrer) { let fait = false; const go = () => { if (!fait) { fait = true; montrer(); } }; Promise.resolve(promesse).then(go, go); setTimeout(go, 2500); }
function ouvrirCoffreSac(id, fin) {
  if (id === 'ile') { fermerModale(); COFFRES_SAC.ile.ouvrir({}, fin); return; }
  const L = coffresSac(), i = L.findIndex((c) => c.id === id); if (i < 0) { if (fin) fin(); return; } const C = L.splice(i, 1)[0]; const T0 = COFFRES_SAC[C.type];
  sauver(); majPastilleCoffres(); fermerModale(); if (!T0) { if (fin) fin(); return; }
  try { T0.ouvrir(C.d || {}, fin); } catch (e) { console.warn('coffre du sac', e); if (fin) fin(); }
}
function toutOuvrirCoffres() { /* l'un apres l'autre ; celui de l'ile en dernier (il a ses ressources a choisir) ; jamais les bons (06/12/2026, « pour moi c'est deux choses
     differentes, les coffres et les bonus », Mathieu : un bon se garde pour le bon moment, il s'ouvre seul avec son bouton) */
  const L = listeCoffresSac().filter((c) => c.type !== 'bon').sort((a, b) => (a.type === 'ile') - (b.type === 'ile')); let k = 0;
  const suivant = () => { if (k >= L.length) return; const C = L[k++]; ouvrirCoffreSac(C.id, C.type === 'ile' ? null : () => setTimeout(suivant, 300)); };
  suivant();
}
/* l'ouverture commune : l'animation des coffres (rar : normal, rare, epique, legendaire) ; sans elle, un message, puis la suite */
function montrerCoffre(rar, titre, sousTitre, cartes, fin, lignes) {
  if (typeof chargerCoffreIA === 'function' && typeof COFFRES_IA_PRETS !== 'undefined' && ['legendaire', 'epique', 'rare'].includes(rar) && !COFFRES_IA_PRETS[rar]) { /* (30/11/2026 : le modele genere d'abord, plus le coffre de secours) */
    apresChargement(chargerCoffreIA(rar), () => montrerCoffreMaintenant(rar, titre, sousTitre, cartes, fin, lignes)); return; }
  montrerCoffreMaintenant(rar, titre, sousTitre, cartes, fin, lignes);
}
function montrerCoffreMaintenant(rar, titre, sousTitre, cartes, fin, lignes) {
  const ok = typeof ouvertureMobile === 'function' && ouvertureMobile({ rar, titre, sousTitre, cartes, fin: () => { if (fin) fin(); }, base: typeof coffrePodium === 'function' && typeof RANG_COFFRE !== 'undefined' ? coffrePodium(['legendaire', 'epique', 'rare'].indexOf(rar)) : null });
  if (!ok) { toast('🎁 ' + titre + ' : ' + (lignes || cartes.map((c) => (c.n != null ? fmt(c.n) + ' ' : '') + c.t)).join(', ') + '.', 'or'); if (fin) setTimeout(fin, 600); }
}
/* ---------- les coffres du labo ---------- */
/* (26/11/2026, « pour les coffres de l'ile des Wabbits, fais-leur une esthetique, ne reprends pas ceux de l'ile du boss, c'est bof », Mathieu) : la caisse de fer
   cerclee de cuivre et sa fenetre de mutagene (coffreLaboMesh, 29u-labo-ile.js), sur un fond vert de labo ; sa lueur dit son rang : vert le petit, cyan le rare,
   violet le precieux, orange celui d'un chef de camp, dore et plus gros celui de la fin du labo. Ses images dans le sac : assets/icones/coffre-labo-*.png */
const TEINTES_LABO = { commun: '#8dff6a', rare: '#5fd4ff', precieux: '#c27dff', chef: '#ffb02e', fin: '#ffe27a' };
if (typeof OM_COUL !== 'undefined') { OM_COUL.labo = ['#8dff6a', '#0e3a1c', 'Coffre du labo'];
  /* (30/11/2026, « le fond, quand on ouvre un coffre, c'est cense etre a la couleur du coffre », Mathieu) : le fond et les rayons a la couleur du rang */
  const FONDS_LABO = { commun: '#0e3a1c', rare: '#0b3550', precieux: '#2e1260', chef: '#5a2a08', fin: '#5a3d0c' };
  Object.keys(TEINTES_LABO).forEach((r) => { OM_COUL['labo-' + r] = [TEINTES_LABO[r], FONDS_LABO[r], 'Coffre du labo']; }); }
function coffreLaboOuverture(teinte, echelle) {
  if (typeof coffreLaboMesh !== 'function') return null; const M = coffreLaboMesh(), g = M.g, e = echelle || 1, k = 0.8 * e; g.scale.setScalar(k);
  g.traverse((o) => { if (o.isMesh && o.material && o.material.isMeshBasicMaterial) { o.material = o.material.clone(); const c = new T.Color(teinte); if (o.material.color.g < 0.75) c.multiplyScalar(0.72); o.material.color.copy(c); } }); /* (la fenetre et la lueur dedans, a sa couleur) */
  /* ce qui en fait un coffre du labo : la cawotte du Docteur sur le couvercle, deux tubes de mutagene aux coins de devant, la bande jaune et noire du danger au pied */
  const ajoute = (geo, c, x, y, z, par, brille) => { const o = new T.Mesh(geo, brille ? new T.MeshBasicMaterial({ color: c }) : mat(c)); o.position.set(x, y, z); (par || g).add(o); o.castShadow = true; return o; };
  { const cw = new T.Group(); cw.position.set(0.22, 0.24, 0.42); cw.rotation.set(0, 0.55, Math.PI / 2); /* (en travers, a droite de la poignee) */ M.ch.add(cw);
    ajoute(new T.ConeGeometry(0.075, 0.38, 8), '#ff6a12', 0, -0.05, 0, cw); [[-0.08, 0], [0, 0.05], [0.08, 0]].forEach(([dx, dz], i) => { const f = ajoute(new T.ConeGeometry(0.035, 0.16, 5), i === 1 ? '#5fbf3a' : '#3f9a2a', dx * 0.6, 0.19, dz, cw); f.rotation.z = dx * 3.5; });
    for (let i = 0; i < 3; i++) ajoute(new T.BoxGeometry(0.11 - i * 0.02, 0.012, 0.08), '#c8621a', 0, -0.12 + i * 0.09, 0.0, cw); } /* (ses stries) */
  [-1, 1].forEach((sx) => { const x = sx * 0.44, z = 0.37;
    const verre = new T.Mesh(new T.CylinderGeometry(0.055, 0.055, 0.34, 12), new T.MeshBasicMaterial({ color: '#e8fff0', transparent: true, opacity: 0.28, depthWrite: false })); verre.position.set(x, 0.3, z); g.add(verre);
    ajoute(new T.CylinderGeometry(0.043, 0.043, 0.24, 10), teinte, x, 0.27, z, g, true); [0.13, 0.47].forEach((y) => ajoute(new T.CylinderGeometry(0.068, 0.068, 0.05, 10), '#b8743a', x, y, z)); });
  for (let i = 0; i < 9; i++) ajoute(new T.BoxGeometry(0.09, 0.05, 0.02), i % 2 ? '#2b2e33' : '#f2c23a', -0.4 + i * 0.1, 0.085, 0.342); /* (la bande du danger) */
  const lum = new T.PointLight(teinte, 0.4, 4 * e); lum.position.set(0, 0.5, 0.1); g.add(lum);
  return { g, ch: M.ch, lum, L: 1.0 * k, P: 0.66 * k, H: 0.56 * k, R: 0.1 * e, couleur: new T.Color(teinte) };
}
/* LE COFFRE DU LABO EN 3D GENERE (30/11/2026, « Oui, le labo », Mathieu : l'animation montrait encore la caisse en blocs, pas le coffre des icones) :
   le modele Rodin tire de l'icone (fer, cuivre, hublot, cawotte), allege et coupe (couvercle articule) par blender/coffres-ia-alleger.py puis
   coffres-ia-decouper.py ; une texture par rang ou le cuivre et le liquide du hublot prennent la couleur du rang, la cawotte non
   (blender/coffre-labo-zones.py + outils/coffre_labo_textures.py ; sources dans maquettes/coffre-labo-3d/). La caisse en blocs reste la roue de secours. */
const V_COFFRE_LABO = '20261130a', COFFRE_LABO_IA = { p: null, src: null, tex: {}, prets: {} };
function preparerCoffreLabo(rang) {
  if (!COFFRE_LABO_IA.p) COFFRE_LABO_IA.p = chargerGlb('assets/modeles/jeu/coffre-labo.glb?v=' + V_COFFRE_LABO).then((sc) => (COFFRE_LABO_IA.src = sc)).catch((e) => { COFFRE_LABO_IA.p = null; throw e; });
  if (!COFFRE_LABO_IA.tex[rang]) COFFRE_LABO_IA.tex[rang] = new Promise((ok, ko) => new T.TextureLoader().load('assets/modeles/jeu/coffre-labo-' + rang + '.jpg?v=' + V_COFFRE_LABO,
    (t) => { t.flipY = false; t.encoding = T.LinearEncoding; t.anisotropy = 4; COFFRE_LABO_IA.prets[rang] = t; ok(t); }, undefined, (e) => { delete COFFRE_LABO_IA.tex[rang]; ko(e); }));
  return Promise.all([COFFRE_LABO_IA.p, COFFRE_LABO_IA.tex[rang]]);
}
function coffreLaboIA(rang, teinte, echelle) { /* -> { g, ch, lum, L, P, H, R, couleur, anim, ia } comme coffreIA (29k) ; null si le modele ou sa texture manque */
  const src = COFFRE_LABO_IA.src, tex = COFFRE_LABO_IA.prets[rang]; if (!src || !tex) return null;
  const e = echelle || 1, R = 0.1 * e, s = src.clone(true), g = new T.Group();
  s.traverse((m) => { if (!m.isMesh) return;
    m.material = m.material.map ? new T.MeshToonMaterial({ color: '#ffffff', map: tex, gradientMap: grad, side: T.DoubleSide }) : new T.MeshBasicMaterial({ color: '#140d08', side: T.DoubleSide }); }); /* (le dedans, sombre) */
  const b0 = new T.Box3().setFromObject(s), t0 = b0.getSize(new T.Vector3()), k = 0.8 * e / t0.x; /* (aussi large que l'ancienne caisse) */
  s.scale.setScalar(k); s.position.set(-(b0.min.x + b0.max.x) / 2 * k, -b0.min.y * k, -(b0.min.z + b0.max.z) / 2 * k); g.add(s); g.updateMatrixWorld(true);
  const ch = s.getObjectByName('couvercle'); if (!ch) return null;
  const H = ch.getWorldPosition(new T.Vector3()).y, L = t0.x * k, P = t0.z * k, couleur = new T.Color(teinte);
  if (!TEX_HALO_COFFRE) TEX_HALO_COFFRE = texCanvas(64, (c2, n) => { const r = c2.createRadialGradient(n / 2, n / 2, 0, n / 2, n / 2, n / 2); r.addColorStop(0, 'rgba(255,255,255,0.9)'); r.addColorStop(0.35, 'rgba(255,255,255,0.35)'); r.addColorStop(1, 'rgba(255,255,255,0)'); c2.fillStyle = r; c2.fillRect(0, 0, n, n); });
  /* la lueur du hublot, a sa couleur : il est devant, au centre, a un peu plus de la moitie de la hauteur */
  const halo = new T.Sprite(new T.SpriteMaterial({ map: TEX_HALO_COFFRE, color: couleur, transparent: true, depthWrite: false, blending: T.AdditiveBlending, opacity: 0.55 }));
  halo.scale.setScalar(L * 0.38); halo.position.set(0, t0.y * k * 0.52, P / 2 + R * 0.25); halo.renderOrder = 5; g.add(halo);
  const lum = new T.PointLight(couleur, 0.15, R * 18); lum.position.set(0, H + R * 1.6, R * 0.6); g.add(lum);
  let tA = 0; const anim = (dt) => { tA += dt; halo.material.opacity = 0.45 + 0.2 * Math.sin(tA * 2.6); };
  return { g, ch, lum, L, P, H, R, couleur, niv: rang === 'fin' ? 3 : rang === 'precieux' || rang === 'chef' ? 2 : 1, anim, ia: true };
}
function montrerCoffreLabo(teinte, echelle, titre, sousTitre, cartes, fin) {
  const rang = Object.keys(TEINTES_LABO).find((r) => TEINTES_LABO[r] === teinte) || 'commun';
  if (!COFFRE_LABO_IA.src || !COFFRE_LABO_IA.prets[rang]) { apresChargement(preparerCoffreLabo(rang), () => montrerCoffreLaboMaintenant(rang, teinte, echelle, titre, sousTitre, cartes, fin)); return; }
  montrerCoffreLaboMaintenant(rang, teinte, echelle, titre, sousTitre, cartes, fin);
}
function montrerCoffreLaboMaintenant(rang, teinte, echelle, titre, sousTitre, cartes, fin) {
  const base = coffreLaboIA(rang, teinte, echelle) || coffreLaboOuverture(teinte, echelle), ok = base && typeof ouvertureMobile === 'function' && ouvertureMobile({ rar: 'labo-' + rang, base, titre, sousTitre, cartes, fin: () => { if (fin) fin(); } });
  if (!ok) montrerCoffre('normal', titre, sousTitre, cartes, fin);
}
COFFRES_SAC.labo = { titre: (d) => (COFFRES_ILE_LABO[d.rang] || COFFRES_ILE_LABO.commun).nom, rar: (d) => ({ precieux: 'epique', rare: 'rare' })[d.rang] || 'normal', image: (d) => 'coffre-labo-' + (TEINTES_LABO[d.rang] ? d.rang : 'commun'),
  ouvrir: (d, fin) => { const T0 = COFFRES_ILE_LABO[d.rang] || COFFRES_ILE_LABO.commun, pros = 1 /* (sans la Prospection : LA PROSPECTION N'INFLUE JAMAIS SUR LES COFFRES (26/11/2026, Mathieu : « sur aucun coffre, ceux qu'on a crees jusque-la ou ceux qui arriveront a l'avenir ; jamais »)) */, G = S_.grange = S_.grange || {}, cartes = [], hasard = (a, b) => a + Math.floor(Math.random() * (b - a + 1));
    const kamas = kamasGagnes(hasard(T0.kamas[0], T0.kamas[1])); S_.kamas += kamas; cartes.push({ ico: 'kama', n: kamas, t: 'kamas', son: 'kamas' });
    T0.L.forEach(([p, type, a, b, c]) => { if (Math.random() >= Math.min(1, p * pros)) return;
      if (type === 'pot') { const t = a[Math.floor(Math.random() * a.length)], n = hasard(b, c); S_.pots[t] = (S_.pots[t] || 0) + n; cartes.push({ ico: 'pot-' + t, n, t: (n > 1 ? POTS[t].court : POTS[t].nom).toLowerCase() }); }
      else if (type === 'res') { const id = a === '?' ? resHasardLabo() : a, n = hasard(b, c), deja = cartes.find((q) => q.ico === id); G[id] = (G[id] || 0) + n; if (deja) { deja.n += n; deja.t = nomRessources(id, deja.n); } else cartes.push({ ico: id, n, t: nomRessources(id, n) }); } /* ('?' : une ressource au hasard, 03/12/2026, resHasardLabo, 29u) */
      else if (type === 'forge') { runes().forge = (runes().forge || 0) + a; cartes.push({ ico: 'rune-forge', n: a, t: 'rune de forgemagie', son: 'quete' }); }
      else if (type === 'parfaite') { runes().parfaite = (runes().parfaite || 0) + a; cartes.push({ ico: 'rune-parfaite', n: a, t: 'rune parfaite', brille: true }); }
      else if (type === 'cristal' && typeof gagnerCristaux === 'function') { gagnerCristaux(a); cartes.push({ ico: 'rune-cristal', n: a, t: a > 1 ? 'cristaux runiques' : 'cristal runique', brille: true }); } });
    sauver(); rendreHaut(); rendreGrange(); montrerCoffreLabo(TEINTES_LABO[d.rang] || TEINTES_LABO.commun, d.rang === 'precieux' ? 1.12 : d.rang === 'rare' ? 1.05 : 1, T0.nom, 'Un coffre de l\'île des Wabbits', cartes, fin); } };
COFFRES_SAC.chefLabo = { titre: (d) => 'Coffre de ' + (d.nom || 'chef'), rar: () => 'epique', image: () => 'coffre-labo-chef',
  ouvrir: (d, fin) => { const R = LOOT_LABO.chef, G = S_.grange = S_.grange || {}, cartes = [];
    if (R.kamas) { S_.kamas += R.kamas; cartes.push({ ico: 'kama', n: R.kamas, t: 'kamas', son: 'kamas' }); }
    if (R.poils) { G.poil_wabbit = (G.poil_wabbit || 0) + R.poils; cartes.push({ ico: 'poil_wabbit', n: R.poils, t: 'Poils de Wabbit' }); }
    if (R.forge) { runes().forge = (runes().forge || 0) + R.forge; cartes.push({ ico: 'rune-forge', n: R.forge, t: 'rune de forgemagie', son: 'quete' }); }
    if (R.parfaite && Math.random() < R.parfaite) { runes().parfaite = (runes().parfaite || 0) + 1; cartes.push({ ico: 'rune-parfaite', n: 1, t: 'rune parfaite', brille: true }); }
    { const nC = d.cristal != null ? d.cristal : typeof tirerCristaux === 'function' ? tirerCristaux(R.cristal) : 0; /* (une chance, tiree a l'ouverture, 26/11/2026) */
      if (nC && typeof gagnerCristaux === 'function') { gagnerCristaux(nC); cartes.push({ ico: 'rune-cristal', n: nC, t: nC > 1 ? 'cristaux runiques' : 'cristal runique', brille: true }); } }
    sauver(); rendreHaut(); rendreGrange(); montrerCoffreLabo(TEINTES_LABO.chef, 1.15, 'Coffre de ' + (d.nom || 'chef'), 'Un chef de camp du labo', cartes, fin); } };
COFFRES_SAC.finLabo = { titre: () => 'Le coffre du labo', rar: (d) => (d.premier ? 'legendaire' : 'epique'), image: () => 'coffre-labo-fin',
  ouvrir: (d, fin) => { const C = FIN_LABO.coffre, G = S_.grange = S_.grange || {}, parfaite = d.parfaite ? 1 : 0, nC = d.cristal != null ? d.cristal : typeof tirerCristaux === 'function' ? tirerCristaux(C.cristal) : 0; /* (le cristal : une chance tiree a la victoire, 26/11/2026) */
    S_.kamas += C.kamas; G.poil_wabbit = (G.poil_wabbit || 0) + C.poils; if (nC && typeof gagnerCristaux === 'function') gagnerCristaux(nC); runes().forge = (runes().forge || 0) + C.forge; if (parfaite) runes().parfaite = (runes().parfaite || 0) + 1;
    sauver(); rendreHaut(); rendreGrange();
    const cartes = [{ ico: 'kama', n: C.kamas, t: 'kamas', son: 'kamas' }, { ico: 'poil_wabbit', n: C.poils, t: 'Poils de Wabbit' }, { ico: 'rune-forge', n: C.forge, t: 'runes de forgemagie', son: 'quete' }].concat(nC ? [{ ico: 'rune-cristal', n: nC, t: nC > 1 ? 'cristaux runiques' : 'cristal runique', brille: true }] : []).concat(parfaite ? [{ ico: 'rune-parfaite', n: 1, t: 'rune parfaite', brille: true }] : []);
    montrerCoffreLabo(TEINTES_LABO.fin, 1.3, 'Le coffre du labo', d.sous || 'Les Wabbits sont libres !', cartes, fin); } };
/* le coffre de terre du labo : au contact, il s'ouvre un instant (son couvercle, un eclat) et file dans le sac */
{ const ouvrirCoffreLaboSac = ouvrirCoffreLabo; ouvrirCoffreLabo = function (C) {
    if (C.ouvert) return; C.ouvert = true; C.rang = rangCoffreLabo(); const T0 = COFFRES_ILE_LABO[C.rang], y = hTerrainLabo(C.x, C.z);
    son('quete'); if (typeof chiffre === 'function') chiffre('🎁 ' + T0.nom, new T.Vector3(DONJON.x + C.x, y + 1.8, DONJON.z + C.z), 'butin');
    emettre(FX_VIF, 14, { x: DONJON.x + C.x, y: y + 0.6, z: DONJON.z + C.z, r: 0.3, dv: 3, haut: true, vie: [0.4, 0.8], taille: [0.14, 0.05], c: ['#fff3c4', '#ffd27a', '#ffffff'], grav: 6 });
    rangerCoffre('labo', { rang: C.rang });
    let t = 0; effets.push((dt) => { t += dt; if (C.ch) C.ch.rotation.x = -1.9 * Math.min(1, t / 0.45); return t >= 0.45; }); }; }
/* le coffre d'un chef de camp : il tombe dans le sac */
{ const gagnerLaboSac = gagnerLabo; gagnerLabo = function (mo, R, titre) {
    if (R === LOOT_LABO.chef) { if (typeof chefDejaPris === 'function' && chefDejaPris(mo.d.nom)) titre = titre + ' (déjà pris cette semaine)'; if (typeof chiffre === 'function') chiffre('🎁 ' + titre, new T.Vector3(mo.x, (mo.m ? mo.m.position.y : 0) + (mo.haut || 2) + 0.6, mo.z), 'butin'); son('quete'); rangerCoffre('chefLabo', { nom: mo.d.nom }); return; }
    return gagnerLaboSac.apply(this, arguments); }; }
/* ---------- le coffre de l'ile des boss : il attend dans le sac au lieu de s'ouvrir tout seul a la ferme ---------- */
COFFRES_SAC.ile = { titre: () => 'Le coffre de l\'île des boss', rar: () => 'legendaire', ouvrir: (d, fin) => { reclamerIleBoss(false); if (fin) fin(); } };
{ const coffreIleAutoSac = coffreIleAuto; coffreIleAuto = function () {
    if (!S_ || !S_.perso || enAccueil || combat || modaleOuverte || lieu !== 'ferme' || (typeof lecon !== 'undefined' && lecon.ouverte) || reclamerIleBoss.enCours || !ENLIGNE || !enLigneSv.compte) { try { compensationAuto(); } catch (e) { /* rien */ } return; }
    if ((etatIleBoss().aChoisir || 0) > 0 && !aReclamerIle().length) return coffreIleAutoSac.apply(this, arguments); /* (des ressources au choix pas encore prises : comme avant) */
    try { compensationAuto(); } catch (e) { /* rien */ }
    if (coffreIleEnAttente() && !coffreIleAuto.vu) { coffreIleAuto.vu = true; majPastilleCoffres(); toast('🎁 Le coffre de l\'île des boss est arrivé dans ton sac (Perso) : ouvre-le quand tu veux !', 'or'); } }; }
/* ---------- le sac : les coffres en haut, et une pastille sur le bouton Perso ---------- */
function blocCoffresSac() {
  const L = listeCoffresSac(); if (!L.length) return '';
  const img = (C) => { if (COFFRES_SAC[C.type].image) return 'assets/icones/' + COFFRES_SAC[C.type].image(C.d) + '.png?v=' + VERSION_MODELES; const rar = COFFRES_SAC[C.type].rar(C.d), look = typeof lookCoffre === 'function' && rar !== 'normal' ? lookCoffre(rar) : rar === 'normal' ? 'ferme' : rar; return 'assets/icones/coffre-' + look + '.png?v=' + VERSION_MODELES; };
  return '<div class="fp-coffres"><h3>Coffres <small>' + L.length + ' à ouvrir</small></h3><div class="fpc-liste">' + L.map((C) => '<div class="fpc"><img src="' + img(C) + '" alt=""><span>' + COFFRES_SAC[C.type].titre(C.d) + '</span><button class="btn kamas mini" data-coffre-sac="' + C.id + '">Ouvrir</button></div>').join('') + '</div>' +
    (L.filter((c) => c.type !== 'bon').length > 1 ? '<button class="btn kamas" data-coffres-tout="1">Tout ouvrir (' + L.filter((c) => c.type !== 'bon').length + ')</button>' : '') /* (les coffres seulement, pas les bons, 06/12/2026) */ + '</div>';
}
{ const ouvrirPersoSac = ouvrirPerso; ouvrirPerso = function () { const r = ouvrirPersoSac.apply(this, arguments);
    try { const h = blocCoffresSac(); if (h) { const blocs = document.querySelectorAll('#carte .fp-corps > .fp-bloc'), d = blocs[blocs.length - 1]; if (d) { const t = d.querySelector('h3'); if (t) t.insertAdjacentHTML('beforebegin', h); } } } catch (e) { /* rien */ }
    try { S_.coffresVus = listeCoffresSac().length; majPastilleCoffres(); } catch (e) { /* rien */ } /* (04/12/2026 : la fiche ouverte, les coffres sont vus, la pastille s’en va jusqu’au prochain coffre) */
    return r; }; }
function majPastilleCoffres() { const b = document.getElementById('b-perso'); if (!b) return; const tout = S_ ? listeCoffresSac().length : 0; let p = b.querySelector('.pastille-coffres');
  /* (04/12/2026, « la notif elle est coupée / pas belle, et une fois qu’on ouvre la page perso la notif reste », Mathieu : la pastille dans la tuile, en haut à gauche,
     avec l’image du coffre ; elle ne compte que les coffres arrivés depuis la dernière ouverture de la fiche) */
  if (S_ && (S_.coffresVus || 0) > tout) S_.coffresVus = tout; const n = S_ ? tout - (S_.coffresVus || 0) : 0;
  if (n <= 0) { if (p) p.remove(); return; } const tu = b.querySelector('.tuile') || b;
  if (!p) { p = document.createElement('span'); p.className = 'pastille-coffres'; p.innerHTML = '<img src="assets/icones/coffre.png" alt=""><i></i>'; tu.appendChild(p); }
  const t = n > 1 ? String(n) : '', i = p.querySelector('i'); if (i.textContent !== t) i.textContent = t; }
document.addEventListener('click', (e) => { const b = e.target.closest('[data-coffre-sac], [data-coffres-tout]'); if (!b) return; e.preventDefault(); e.stopPropagation();
  if (b.dataset.coffreSac) ouvrirCoffreSac(b.dataset.coffreSac); else toutOuvrirCoffres(); }, true);
setInterval(() => { try { majPastilleCoffres(); } catch (e) { /* rien */ } }, 4000);
