'use strict';
/* ---------- L'INTERIEUR DE LA GRANGE (21/12/2026) ----------
   « l'achat du pass etc ca doit etre dans la boutique. on pourrait tout mettre a l'interieur du chateau / de la grange, en mode on peut rentrer dedans »,
   « comme au casino » (Mathieu) ; au formulaire : la grange de tous les niveaux (un 2e perso demarre avec une petite grange), qui devient une salle de chateau
   au niveau 6 ; dedans, le coffre commun, la boutique tenue par Pepito et les reserves de la grange ; le bouton Grange de la barre du bas ouvre toujours sa fenetre.
   - Chaque salle a son modele, charge au premier besoin (SALLES_DEDANS) : cinq granges, une par niveau (blender/granges-interieurs.py), et la grande salle du chateau
     (blender/salles-v2/chateau.py, 26 x 20 depuis le 24/12/2026 ; 22/12/2026, « pas tres grand pour un chateau », Mathieu : c'etait la grange aux murs de pierre). Dans la grande
     salle, la camera suit le perso (suivi).
   - Une piece a part, posee loin de la ferme (lieu = 'dedans'), comme la cabane du pecheur (14g-cabane.js) : on y marche au clic, au clavier et a la manette,
     on touche le coffre (le coffre commun), le comptoir (la boutique de Pepito), les etageres et le foin (la fenetre de la grange), la porte pour sortir.
   - Sur le compte de Mathieu seulement pour l'instant (dedansIci : compteTest), comme le pass et le coffre commun (29zzzj-pass-ogrines.js). */
const GRANGE_DEDANS = new T.Vector3(-300, 0, 300); /* la piece, loin de tout */
const dedansIci = () => { try { return !!S_ && !!S_.perso && typeof compteTest === 'function' && compteTest(); } catch (e) { return false; } };
let dedansSalle = null, dedansMarche = null, dedansPas = null, dedansAvant = null;
const DEDANS_CHARGE = {}, DEDANS_POSEES = {};
/* une salle : X, Z ses demi-dimensions ; boites [x0, x1, z0, z1] et ronds [x, z, r], ce qui gene la marche ; places, ou l'on se tient pour agir [x, z, regarder x,
   regarder z, action] ; zone, ce qu'on touche ; feux [x, y, z, taille] ; lueurs [x, y, z, taille] ; haut, la hauteur du sol */
const motsDuFeu = () => toast(['Le feu crépite. On est mieux ici qu\'une nuit de vague.', 'Une bûche s\'effondre dans une gerbe d\'étincelles.', 'Il fait bon, ici.'][Math.floor(Math.random() * 3)]);
const SALLES_DEDANS = {
  /* (24/12/2026, « on peut agrandir l'interieur du chateau aussi », Mathieu : 26 x 20 au lieu de 18 x 14. Au fond, l'estrade, le coffre et le trone entre la bibliotheque (le bestiaire)
     et le cabinet des trophees (les succes) ; a gauche la cheminee et la salle d'armes (la fiche du perso) ; murs : ce que les meubles prennent du mur du fond et du mur de gauche) */
  chateau: { fichier: 'chateau-interieur.glb', v: 5, groupes: ['ChateauInterieur'], X: 13, Z: 10, H: 6.4, porte: 1.0, depart: 8.9, zoom: [1.25, 1.2], vue: [0, 0], suivi: [7.6, 5.6], pepito: [11.1, -7.75, 0], ombre: 20,
    boites: [[-2.0, 2.0, -10, -6.5], [9.2, 13, -10, -6.1], [-13, -8.7, -10, -8.0], [-12.8, -11.85, -8, -5.9], [-13, -10.95, -1.95, 1.95], [-13, -12.35, 6.2, 9.0], [-8.7, -5.2, -10, -8.7], [5.2, 8.7, -10, -9.3], [11.9, 13, -4.55, -2.8]],
    ronds: [[-2.75, -7.0, 0.3], [2.75, -7.0, 0.3], [-3.55, -9.45, 0.5], [3.55, -9.45, 0.5], [-9.25, -7.75, 0.45], [-5, -5.5, 0.62], [5, -5.5, 0.62], [-5, -1.5, 0.56], [5, -1.5, 0.56], [-5, 4.5, 0.56], [5, 4.5, 0.56], [-7.7, -6.55, 0.42], [-12.25, 4.2, 0.45], [-12.35, 9.35, 0.42]],
    murs: { nord: [[-13, -9.2], [-8.7, -5.2], [5.2, 8.7], [9.3, 13]], ouest: [[-1.35, 1.35], [6.15, 9.1]] },
    places: { coffre: [0, -5.95, 0, -10, () => ouvrirCoffreCommun()], boutique: [11.0, -5.55, 11.0, -8, () => ouvrirBoutique()], reserves: [-10.7, -7.35, -11, -10, () => ouvrirGrange()], porte: [0, 9.35, 0, 11, () => sortirDedans()],
      cheminee: [-10.4, 0, -13, 0, motsDuFeu], biblio: [-6.2, -8.0, -6.2, -10, () => ouvrirBestiaire()], trophees: [6.95, -8.7, 6.95, -10, () => { ouvrirPerso(); persoOnglet = 'succes'; ouvrirPerso(); }], armes: [-11.8, 7.6, -13, 7.6, () => ouvrirPerso()] },
    zone: (x, z) => (z > 9.2 && Math.abs(x) < 1.9 ? 'porte' : Math.abs(x) < 2.1 && z < -6.3 ? 'coffre' : x > 9.0 && z < -6.05 ? 'boutique' : x < -8.7 && z < -7.4 ? 'reserves' : x < -5.1 && z < -7.1 ? 'biblio' : x > 5.1 && z < -9.2 ? 'trophees' : x < -10.9 && Math.abs(z) < 2.0 ? 'cheminee' : x < -12.2 && z > 6 ? 'armes' : null),
    feux: [[-12.34, 0.34, 0.0, 1.31], [-12.3, 0.32, -0.48, 0.91], [-12.3, 0.32, 0.48, 0.97]],
    lueurs: [[-12.0, 0.9, 0, 4.1], [-2.75, 2.25, -7.0, 1.5], [2.75, 2.25, -7.0, 1.5], [-1.55, 1.56, 10.15, 0.9], [1.55, 1.56, 10.15, 0.9]],
    haut: (x, z) => (Math.abs(x) < 3.35 && z < -6.35 ? 0.34 : Math.abs(x) < 3.75 && z < -5.7 ? 0.16 : 0) } };
/* LES CINQ GRANGES (22/12/2026, « fais un interieur different pour chaque niveau de grange », Mathieu) : une salle par niveau, qui grandit (blender/granges-interieurs.py :
   la remise en planches, la grange a foyer, la grange de pierre, la grange fortifiee, le QG). Ses mesures viennent du script (outils/granges_interieurs_js.py) :
   boites[0] le coffre, [1] la boutique, [2] les reserves */
const INT_GRANGES = {
/* <interieurs> */
  1: {X:3.0,Z:2.5,H:2.7,boites:[[-0.7,0.7,-2.5,-1.16],[1.2,3.0,-2.5,-0.35],[-3.0,-0.85,-2.5,-1.88],[-3.0,-2.05,0.45,2.5],[1.0,2.7,1.03,1.67]],ronds:[[0.95,1.95,0.2]],feux:[],lueurs:[[1.0,2.05,-2.2,1.8],[-2.75,1.75,0.2,1.8]],marches:[],pepito:[2.06,-1.47,-0.1],porte:0.68,places:{coffre:[0,-0.74],boutique:[1.96,0.25],reserves:[-1.79,-1.11]}},
  2: {X:3.7,Z:2.9,H:3.1,boites:[[-0.83,0.83,-2.9,-1.27],[1.5,3.7,-2.9,-0.55],[-3.7,-0.98,-2.9,-2.28],[-3.7,-3.05,-0.54,0.84],[-2.45,-1.85,2.08,2.9],[-3.7,-2.85,1.14,2.49]],ronds:[[-3.24,0.93,0.22]],feux:[[-3.44,0.2,0.15,0.59],[-3.42,0.2,0.32,0.38]],lueurs:[[-3.27,0.6,0.15,1.61],[0.75,2.3,-2.6,1.84]],marches:[],pepito:[2.67,-1.67,-0.1],foyer:[-2.6,0.15],porte:0.73,places:{coffre:[0,-0.85],boutique:[2.46,0.05],reserves:[-2.06,-1.51]}},
  3: {X:4.4,Z:3.4,H:3.4,boites:[[-1.29,1.29,-3.4,-1.52],[1.8,4.4,-3.4,-0.95],[-4.4,-1.36,-3.4,-2.78],[-4.4,-3.58,-0.77,0.97],[-3.15,-2.55,2.58,3.4],[-4.4,-3.55,1.29,2.64]],ronds:[],feux:[[-4.07,0.2,0.1,0.74],[-4.05,0.2,0.32,0.48]],lueurs:[[-3.85,0.6,0.1,2.03],[1.45,2.4,-3.08,1.86]],marches:[],pepito:[3.17,-2.07,-0.1],foyer:[-3.13,0.1],porte:0.78,places:{coffre:[0,-1.1],boutique:[2.97,-0.35],reserves:[-2.59,-2.01]}},
  4: {X:5.2,Z:4.0,H:3.9,boites:[[-1.36,1.36,-4.0,-1.93],[2.1,5.2,-4.0,-1.4],[-5.2,-1.43,-4.0,-3.38],[-5.2,-4.25,-1.01,1.01],[-5.2,-3.6,2.45,4.0]],ronds:[],feux:[[-4.82,0.2,0.0,0.85],[-4.79,0.2,0.25,0.56]],lueurs:[[-0.95,1.35,4.12,1.82],[0.95,1.35,4.12,1.82],[-4.57,0.6,0.0,2.34],[1.75,2.6,-3.66,1.9],[-1.75,2.9,-3.66,1.9]],marches:[],pepito:[3.72,-2.52,-0.1],foyer:[-3.8,0.0],porte:0.83,places:{coffre:[0,-1.51],boutique:[3.52,-0.8],reserves:[-3.03,-2.61]}},
  5: {X:6.2,Z:4.8,H:4.3,boites:[[-1.48,1.48,-4.8,-2.84],[2.7,6.2,-4.8,-1.95],[-6.2,-2.3,-4.8,-4.18],[-6.2,-5.1,-1.08,1.28],[-6.2,-5.6,1.9,3.6]],ronds:[[-1.95,-2.77,0.25],[1.95,-2.77,0.25]],feux:[[-5.76,0.2,0.1,1.0],[-5.73,0.2,0.39,0.65]],lueurs:[[-1.0,1.45,4.92,1.82],[1.0,1.45,4.92,1.82],[-1.95,1.95,-2.77,1.3],[1.95,1.95,-2.77,1.3],[-5.46,0.6,0.1,2.73]],marches:[[2.1,-2.220999999999999,0.16],[1.8,-2.5909999999999993,0.32]],pepito:[4.51,-3.07,-0.1],foyer:[-4.65,0.1],porte:0.88,places:{coffre:[0,-2.42],boutique:[4.32,-1.35],reserves:[-3.96,-3.41]}},
/* </interieurs> */
};
Object.keys(INT_GRANGES).forEach((n) => { const G = INT_GRANGES[n], b = G.boites, dans = (q, x, z) => x > q[0] - 0.1 && x < q[1] + 0.1 && z < q[3] + 0.12, p = G.places, zm = Math.min(2.3, 26.6 / (2 * G.X + 2 * G.Z));
  SALLES_DEDANS['grange' + n] = { fichier: 'grange-dedans-' + n + '.glb', v: 3, groupes: ['Grange' + n], X: G.X, Z: G.Z, H: G.H, porte: G.porte, depart: G.Z - 0.65, zoom: [zm * 0.62, zm], vue: [0.15, 0], pepito: G.pepito, ombre: G.X + G.Z + 4, boites: b, ronds: G.ronds,
    places: Object.assign({ coffre: [p.coffre[0], p.coffre[1], 0, -G.Z, () => ouvrirCoffreCommun()], boutique: [p.boutique[0], p.boutique[1], p.boutique[0], -G.Z, () => ouvrirBoutique()], reserves: [p.reserves[0], p.reserves[1], p.reserves[0], -G.Z, () => ouvrirGrange()], porte: [0, G.Z - 0.55, 0, G.Z + 1, () => sortirDedans()] },
      G.foyer ? { cheminee: [G.foyer[0], G.foyer[1], -G.X, G.foyer[1], motsDuFeu] } : {}),
    zone: (x, z) => (z > G.Z - 0.65 && Math.abs(x) < G.porte + 0.45 ? 'porte' : dans(b[0], x, z) ? 'coffre' : dans(b[1], x, z) ? 'boutique' : dans(b[2], x, z) ? 'reserves' : G.foyer && x < G.foyer[0] - 0.4 && Math.abs(z - G.foyer[1]) < 1.15 ? 'cheminee' : null),
    feux: G.feux, lueurs: G.lueurs, haut: (x, z) => G.marches.reduce((h, [a, c, y]) => (Math.abs(x) < a && z < c ? Math.max(h, y) : h), 0) }; });
let dedansC = SALLES_DEDANS.grange1; /* (la salle ou l'on est) */
const salleVoulue = () => (aChateau() ? 'chateau' : 'grange' + Math.max(1, Math.min(5, niv('qg') + 1)));
/* LES SALLES REFAITES (22/12/2026, « refait l'interieur du chateau etc pour que ce soit carre », Mathieu, « comme les items de deco ») : blender/salles-v2, chaque salle en
   lots (sol, murs, meubles) a la texture cuite (matieres, creux, lumiere du foyer et des fenetres). Rendu B comme les decos ; le sol et les murs recoivent en plus les ombres
   du perso, de Pepito et des meubles ; pas de contour noir sur le sol */
const VERSION_SALLES = '20261224b', LOTS_SALLE = ['sol', 'murs', 'meubles'];
function geoContour(g) { /* (le contour pousse le long d'une normale par POINT, pas par face : sinon il se dechire aux aretes vives et tache les petites pieces en noir) */
  const P = g.attributes.position, N = g.attributes.normal, n = P.count, C = new Map(), S = new Float32Array(n * 3), id = new Int32Array(n), v = new T.Vector3();
  for (let i = 0; i < n; i++) { const c = Math.round(P.getX(i) * 2000) + '_' + Math.round(P.getY(i) * 2000) + '_' + Math.round(P.getZ(i) * 2000); let k = C.get(c); if (k === undefined) { k = i; C.set(c, i); } id[i] = k; S[k * 3] += N.getX(i); S[k * 3 + 1] += N.getY(i); S[k * 3 + 2] += N.getZ(i); }
  const R = new Float32Array(n * 3); for (let i = 0; i < n; i++) { const k = id[i] * 3; v.set(S[k], S[k + 1], S[k + 2]); if (v.lengthSq() < 1e-6) v.set(N.getX(i), N.getY(i), N.getZ(i)); v.normalize(); R[i * 3] = v.x; R[i * 3 + 1] = v.y; R[i * 3 + 2] = v.z; }
  const q = new T.BufferGeometry(); q.setAttribute('position', P); q.setAttribute('normal', new T.BufferAttribute(R, 3)); if (g.index) q.setIndex(g.index); return q;
}
function habillerSalle(G, lot) {
  const R = { ombre: { value: lot === 'meubles' ? new T.Vector3(0.8, 0.79, 0.82) : new T.Vector3(0.9, 0.88, 0.9) }, dir: RENDU_B.dir, cle: 'salle-' + (lot === 'meubles' ? 'm' : 's'), lisse: [-0.12, 0.32] }, L = []; G.traverse((m) => { if (m.isMesh) L.push(m); });
  /* « trait_... » (blender/alleger-interieurs.py, 22/12/2026) : une copie legere du lot, qui ne sert qu'au contour et aux ombres ; le vrai modele n'est dessine qu'une fois */
  const trait = L.find((m) => /^trait_/.test(m.name || '')); if (trait) { L.splice(L.indexOf(trait), 1); const k = new T.Mesh(geoContour(trait.geometry), contourMat(0.009)); k.userData.ep = 0.009; k.userData.sansLot = true; k.castShadow = true; k.raycast = () => {}; k.position.copy(trait.position); k.quaternion.copy(trait.quaternion); k.scale.copy(trait.scale); trait.parent.add(k); trait.parent.remove(trait); }
  L.forEach((m) => { const n = m.name || '', c = m.material.color;
    if (/^lumiere/.test(n)) { m.material = new T.MeshBasicMaterial({ color: c.clone().convertLinearToSRGB() }); m.castShadow = false; return; }
    if (/^verre/.test(n)) { m.material = new T.MeshToonMaterial({ color: c.clone().convertLinearToSRGB(), gradientMap: grad, transparent: true, opacity: 0.26, depthWrite: false }); m.castShadow = false; m.renderOrder = 4; return; }
    if (!m.material.map) return; m.material.map.encoding = T.LinearEncoding; m.material.map.anisotropy = 4; m.material.map.needsUpdate = true;
    m.material = matiereB(new T.MeshToonMaterial({ color: '#ffffff', map: m.material.map, gradientMap: grad }), R); m.castShadow = lot === 'meubles' && !trait; m.userData.ombreSiTrait = !!trait; m.receiveShadow = lot !== 'meubles';
    if (m.receiveShadow) { const av = m.material.onBeforeCompile; m.material.onBeforeCompile = (sh, r) => { av(sh, r); sh.fragmentShader = sh.fragmentShader.replace('#include <shadowmap_pars_fragment>', '#include <shadowmap_pars_fragment>\n#include <shadowmask_pars_fragment>').replace('+ totalEmissiveRadiance, diffuseColor.a);', '+ totalEmissiveRadiance, diffuseColor.a);\ngl_FragColor.rgb *= mix(vec3(0.62, 0.55, 0.62), vec3(1.0), getShadowMask());'); }; }
    if (lot !== 'sol' && !trait) { const k = new T.Mesh(geoContour(m.geometry), contourMat(0.009)); k.userData.ep = 0.009; k.castShadow = false; m.add(k); } });
  return G;
}
const adresseSalle = (nom, l) => 'assets/modeles/jeu/salles/' + nom + '-' + l + '.glb?v=' + VERSION_SALLES;
/* l'avancee du chargement d'un interieur, pour la petite barre du voile (22/12/2026) */
const AVANCE_DEDANS = { n: 0, fait: 0 };
function suivreDedans(p) { AVANCE_DEDANS.n++; const fini = () => { AVANCE_DEDANS.fait++; barreVoile(); }; p.then(fini, fini); return p; }
function barreVoile(texte) { const v = $('voile'); let b = v.querySelector('.voile-ch'); if (texte === '') { if (b) b.remove(); return; }
  if (texte && !b) { b = document.createElement('div'); b.className = 'voile-ch'; b.innerHTML = '<b></b><i><u></u></i>'; b.firstChild.textContent = texte; v.appendChild(b); }
  if (b) b.querySelector('u').style.width = Math.round(100 * AVANCE_DEDANS.fait / Math.max(1, AVANCE_DEDANS.n)) + '%'; }
function assurerDedans(nom) {
  const C = SALLES_DEDANS[nom], m = 'dedans-' + nom; if (MODELES[m]) return Promise.resolve(); if (DEDANS_CHARGE[nom]) return DEDANS_CHARGE[nom];
  DEDANS_CHARGE[nom] = Promise.all((C.lots || LOTS_SALLE).map((l) => suivreDedans(chargerGlb(adresseSalle(nom, l))).then((G) => habillerSalle(G, l))).concat(assurerPepito('marchand'))).then((L) => { L.pop();
    const env = new T.Group(); L.forEach((G) => env.add(G)); MODELES[m] = env;
  }).catch((e) => { DEDANS_CHARGE[nom] = null; throw e; });
  return DEDANS_CHARGE[nom];
}
const grilleDedans = (C) => { const c = Math.max(9.6, Math.max(C.X, C.Z) + 0.2); return { pas: 0.3, min: -c, n: Math.ceil(c * 2 / 0.3) + 1, libre: null, allee: null }; }; /* (la grille de marche, a la taille de la salle) */
const libreDedans = (x, z, m = 0.3) => { const C = dedansC; return x > -C.X + m && x < C.X - m && z > -C.Z + m && (z < C.Z - m || (Math.abs(x) < C.porte && z < C.Z - 0.15)) && !C.boites.some(([x0, x1, z0, z1]) => x > x0 - m && x < x1 + m && z > z0 - m && z < z1 + m) && !C.ronds.some(([a, b, r]) => Math.hypot(x - a, z - b) < r + m) && !(typeof intGene === 'function' && intGene(x, z, m)); }; /* (intGene : les decos posees, 29zzzn-decos-interieur.js) */
const solDedans = () => { const O = GRANGE_DEDANS, P = paysanMesh.position; return O.y + dedansC.haut(P.x - O.x, P.z - O.z); };
/* LA FERME ET L'INTERIEUR SONT SEPARES (22/12/2026, Mathieu) : la ferme ne charge jamais l'interieur. Une fois le jeu calme, les fichiers de la salle et des decos posees sont
   seulement telecharges (dans le cache du navigateur, un par un, rien en memoire) : la premiere entree n'attend plus la connexion. Et 25 s apres la sortie, la salle est rendue. */
const PRECHARGE_DEDANS = { faits: new Set(), enCours: false };
async function prechargerDedans() {
  const N = navigator.connection; if (PRECHARGE_DEDANS.enCours || !dedansIci() || (N && (N.saveData || /2g/.test(N.effectiveType || '')))) return; PRECHARGE_DEDANS.enCours = true;
  try { const nom = salleVoulue(), C = SALLES_DEDANS[nom], L = (C.lots || LOTS_SALLE).map((l) => adresseSalle(nom, l)); if (pepitoNeuf() && !PEPITO_CHARGE.marchand) L.push('assets/modeles/jeu/pepito-marchand.glb?v=' + PEPITO_NEUF.v, ADRESSE_PEPITE); if (typeof adressesInt === 'function') L.push(...adressesInt());
    for (const u of L) { if (PRECHARGE_DEDANS.faits.has(u)) continue; if (combat || lieu !== 'ferme' || document.hidden) break; const r = await fetch(typeof adresseFine === 'function' ? adresseFine(u) : u, { priority: 'low' }); if (r.ok) { await r.arrayBuffer(); PRECHARGE_DEDANS.faits.add(u); } }
  } catch (e) { /* (pas grave : l'entree chargera) */ } PRECHARGE_DEDANS.enCours = false; }
setInterval(() => { if (typeof S_ !== 'undefined' && S_ && S_.perso && !combat && lieu === 'ferme' && !document.hidden) prechargerDedans(); }, 12000);
function rendreDedans() { clearTimeout(viderDedans.t); viderDedans.t = setTimeout(() => { if (lieu === 'dedans') return; if (lieu === 'ferme' && !combat) viderLieux(); else rendreDedans(); }, 25000); } /* (en plein combat, on attend la fin) */
function viderDedans() { if (lieu === 'dedans' || entrerGrange.enCours) return false; const N = Object.keys(DEDANS_POSEES); if (!N.length) return false; const L = [];
  N.forEach((n) => { L.push(DEDANS_POSEES[n]); if (MODELES['dedans-' + n]) L.push(MODELES['dedans-' + n]); delete DEDANS_POSEES[n]; delete MODELES['dedans-' + n]; delete DEDANS_CHARGE[n]; });
  viderGroupes(L); dedansSalle = null; pepitoBout = null; return true; }
/* (contours coupes dans les reglages : le vrai modele reprend les ombres, que sa copie legere ne porte plus) */
function ombresTrait(g) { g.traverse((m) => { if (m.userData.ombreSiTrait) m.castShadow = !GRAPH.contours; }); }
function poserSalleDedans(nom) {
  if (dedansSalle) dedansSalle.visible = false; dedansC = SALLES_DEDANS[nom];
  if (DEDANS_POSEES[nom]) { ombresTrait(DEDANS_POSEES[nom]); dedansSalle = DEDANS_POSEES[nom]; pepitoBout = dedansSalle.userData.pepito; return; }
  const C = dedansC, g = new T.Group(); g.position.copy(GRANGE_DEDANS); g.add(cloner('dedans-' + nom));
  /* les lueurs : des halos chauds qui vacillent, sans vraie lampe (comme la cabane) ; les flammes : le shader des incendies (FEU_FS, 13-batiments-pv.js) */
  const tex = texCanvas(64, (x, n) => { const r = x.createRadialGradient(n / 2, n / 2, 0, n / 2, n / 2, n / 2); r.addColorStop(0, 'rgba(255,236,190,0.95)'); r.addColorStop(0.3, 'rgba(255,190,90,0.5)'); r.addColorStop(1, 'rgba(255,140,30,0)'); x.fillStyle = r; x.fillRect(0, 0, n, n); });
  g.userData.lueurs = C.lueurs.map(([x, y, z, t]) => { const s = new T.Sprite(new T.SpriteMaterial({ map: tex, transparent: true, depthWrite: false, blending: T.AdditiveBlending })); s.raycast = () => {}; s.position.set(x, y, z); s.scale.setScalar(t); s.renderOrder = 6; s.userData = { t }; g.add(s); return s; });
  g.userData.feux = C.feux.map(([x, y, z, h]) => { const m = new T.Mesh(GEO_PLAN, new T.ShaderMaterial({ uniforms: { uT: { value: 0 }, uS: { value: Math.random() * 10 } }, vertexShader: FEU_VS, fragmentShader: FEU_FS, transparent: true, depthWrite: false, side: T.DoubleSide })); m.raycast = () => {}; m.scale.set(h * 0.85, h, 1); m.position.set(x, y + h * 0.42, z); m.renderOrder = 6; g.add(m); return m; });
  construirePepito(g, C.pepito); g.userData.pepito = pepitoBout; g.visible = false; ombresTrait(g); scene.add(g); DEDANS_POSEES[nom] = dedansSalle = g;
}
/* LA CAMERA LIBRE (27/12/2026, « dans le chateau fais en sorte qu'on soit pas en camera fixe », Mathieu) : on tourne et on incline comme sur la ferme. Les murs du fond et de gauche sont hauts : celui qui passe
   entre la camera et la salle se baisse et devient un muret, le meme que des deux autres cotes, avec ce qui est accroche dessus. Les fichiers des salles ne changent pas : leurs triangles sont tries a l'arrivee
   (nord, ouest, l'angle des deux, le reste), sans copie des points. La vue choisie est gardee d'une entree a l'autre, a part de celle de la ferme */
const vueDedans = { angle: ANGLE_DEPART, elev: ELEV_DEPART }, SANS_RAYON = () => {};
function trierMurs(g, C) { /* g : la salle posee ; rend { nord, ouest, coin : ce qui se baisse, muretN, muretO } */
  g.updateMatrixWorld(true); const inv = new T.Matrix4().copy(g.matrixWorld).invert(), R = { nord: new T.Group(), ouest: new T.Group(), coin: new T.Group(), muretN: new T.Group(), muretO: new T.Group() }, L = [], v = new T.Vector3(), n = -C.Z, o = -C.X;
  g.children[0].traverse((m) => { if (!m.isMesh || !m.geometry.index && !m.geometry.attributes.position) return; let p = m, lot = ''; while (p && p !== g && !lot) { lot = (/-(sol|murs|meubles)$/.exec(p.name || '') || [])[1] || ''; p = p.parent; } if (lot && lot !== 'sol') L.push([m, lot]); });
  L.forEach(([m, lot]) => { const G = m.geometry, P = G.attributes.position, N = P.count, M = new T.Matrix4().multiplyMatrices(inv, m.matrixWorld), X = new Float32Array(N * 3), I = G.index ? G.index.array : Uint32Array.from({ length: N }, (_, i) => i), nt = I.length / 3, ou = new Uint8Array(nt); let bout = 0; /* (0 le reste, 1 nord, 2 ouest, 3 l'angle, 4 le muret de l'est, a copier) */
    for (let i = 0; i < N; i++) { v.fromBufferAttribute(P, i).applyMatrix4(M); X[i * 3] = v.x; X[i * 3 + 1] = v.y; X[i * 3 + 2] = v.z; }
    if (lot === 'murs') for (let t = 0; t < nt; t++) { let xM = -1e9, zM = -1e9, xm = 1e9, ym = 1e9; for (let k = 0; k < 3; k++) { const i = I[t * 3 + k] * 3; xM = Math.max(xM, X[i]); xm = Math.min(xm, X[i]); zM = Math.max(zM, X[i + 2]); ym = Math.min(ym, X[i + 1]); } const e = ym > 1.2 ? 0.85 : 0.36, a = zM < n + e, b = xM < o + e; /* (plus haut : les enseignes et leurs clous dores, en avant du mur) */ ou[t] = a && b ? 3 : a ? 1 : b ? 2 : xm > C.X - 0.06 ? 4 : 0; if (ou[t] === 4) bout = Math.max(bout, zM - C.Z); }
    else { /* les meubles : morceau par morceau, ce qui est accroche au mur */
      const C0 = new Map(), id = new Int32Array(N), pa = []; const rac = (i) => { while (pa[i] !== i) { pa[i] = pa[pa[i]]; i = pa[i]; } return i; };
      for (let i = 0; i < N; i++) { const c = Math.round(X[i * 3] * 400) + '_' + Math.round(X[i * 3 + 1] * 400) + '_' + Math.round(X[i * 3 + 2] * 400); let k = C0.get(c); if (k === undefined) { k = pa.length; pa.push(k); C0.set(c, k); } id[i] = k; }
      for (let t = 0; t < nt; t++) { const a = rac(id[I[t * 3]]), b = rac(id[I[t * 3 + 1]]); if (a !== b) pa[b] = a; const c = rac(id[I[t * 3 + 2]]), d = rac(a); if (c !== d) pa[c] = d; }
      const B = new Map(); for (let i = 0; i < N; i++) { const r = rac(id[i]); let b = B.get(r); if (!b) B.set(r, b = [1e9, 1e9, 1e9, -1e9, -1e9, -1e9]); for (let k = 0; k < 3; k++) { const q = X[i * 3 + k]; if (q < b[k]) b[k] = q; if (q > b[k + 3]) b[k + 3] = q; } }
      /* 1. ce qui est plaque au mur (vitrail, enseigne, ecu), sauf ce qui est range dans un meuble ; 2. ce qui tient au sol, de proche en proche (un livre sur son etagere, une chope sur la cheminee), reste ; 3. ce qui
         ne tient a rien d'autre, ou qui est pose sur une piece plaquee (les lettres d'une enseigne), part avec le mur */
      const E = [...B.entries()].map(([r, b]) => ({ r, b, sol: b[1] < 0.6 })), q = new Map(), jeu = 0.03, meu = E.filter((e) => e.sol && e.b[4] > 0.8), dans = (a, b, m, z) => a[0] > b[0] - m && a[3] < b[3] + m && a[1] > b[1] - m && a[4] < b[4] + m && a[2] > b[2] - z && a[5] < b[5] + z;
      const plat = []; let hors = E.filter((e) => { if (e.sol) return false; const b = e.b, N1 = b[1] > 1 && b[5] < n + 0.25, O1 = b[1] > 1 && b[3] < o + 0.25; if ((N1 || O1) && !meu.some((m) => dans(b, m.b, 0.02, 0.02))) { q.set(e.r, N1 && O1 ? 3 : N1 ? 1 : 2); plat.push(e); return false; } return true; });
      const pile = E.filter((e) => e.sol), tenus = [];
      while (pile.length && hors.length) { const a = pile.pop().b; hors = hors.filter((e) => { const b = e.b; if (b[0] > a[3] + jeu || b[3] < a[0] - jeu || b[1] > a[4] + jeu || b[4] < a[1] - jeu || b[2] > a[5] + jeu || b[5] < a[2] - jeu) return true; pile.push(e); tenus.push(e); return false; }); }
      hors.forEach((e) => { const b = e.b, a = b[2] < n + 1.1 && b[5] < n + 2, d = b[0] < o + 1.1 && b[3] < o + 2; if (a || d) { q.set(e.r, a && d ? (b[5] - n < b[3] - o ? 1 : 2) : a ? 1 : 2); plat.push(e); } });
      tenus.forEach((e) => { const w = e.b[1] > 1.2 && plat.find((x) => { const v = q.get(x.r) === 2, m = v ? 0.45 : 0.08, z = v ? 0.08 : 0.45; return dans([e.b[0], e.b[1] + 0.1, e.b[2], e.b[3], e.b[4] - 0.1, e.b[5]], x.b, m, z); }); if (w) q.set(e.r, q.get(w.r)); });
      for (let t = 0; t < nt; t++) ou[t] = q.get(rac(id[I[t * 3]])) || 0; }
    const part = (k) => { let c = 0; for (let t = 0; t < nt; t++) if (ou[t] === k || (k === 0 && ou[t] === 4)) c++; if (!c) return null; const J = new (N > 65535 ? Uint32Array : Uint16Array)(c * 3); let j = 0; for (let t = 0; t < nt; t++) if (ou[t] === k || (k === 0 && ou[t] === 4)) { J[j++] = I[t * 3]; J[j++] = I[t * 3 + 1]; J[j++] = I[t * 3 + 2]; }
      const q = new T.BufferGeometry(); Object.keys(G.attributes).forEach((a) => q.setAttribute(a, G.attributes[a])); q.setIndex(new T.BufferAttribute(J, 1)); return q; };
    const poser = (q, dans) => { if (!q) return; const k = new T.Mesh(q, m.material); M.decompose(k.position, k.quaternion, k.scale); k.castShadow = m.castShadow; k.receiveShadow = m.receiveShadow; k.renderOrder = m.renderOrder; k.visible = m.visible; Object.assign(k.userData, m.userData); if (m.name) k.name = m.name; if (Object.prototype.hasOwnProperty.call(m, 'raycast') || dans === R.muretN || dans === R.muretO) k.raycast = SANS_RAYON; dans.add(k); };
    poser(part(1), R.nord); poser(part(2), R.ouest); poser(part(3), R.coin); const E = part(4); if (E) { poser(E, R.muretN); poser(E, R.muretO); R.bout = Math.max(R.bout || 0, bout); } if (ou.some((k) => k > 0 && k < 4)) m.geometry = part(0) || new T.BufferGeometry(); });
  R.muretO.rotation.y = Math.PI; { const th = R.bout || 0; R.muretO.scale.z = (2 * C.Z + 2 * th) / (2 * C.Z + th); R.muretO.position.z = C.Z + th - C.Z * R.muretO.scale.z; } /* (allonge d'une epaisseur de mur : il ferme aussi l'angle du bas) */ { const t = new T.Group(); R.muretN.rotation.y = Math.PI / 2; t.add(R.muretN); t.scale.set(C.X / C.Z, 1, C.Z / C.X); g.add(t); } g.add(R.muretO, R.nord, R.ouest, R.coin); R.lueurs = g.children.filter((s) => s.isSprite && s.position.y > 1.3).map((s) => [s, s.position.z < n + 0.6 ? 'kN' : s.position.x < o + 0.6 ? 'kO' : '']).filter((x) => x[1]); R.kN = R.kO = 1; R.muretN.visible = R.muretO.visible = false; return R;
}
function mursVus(k) { /* k : la part du chemin faite a cette image (1 : tout de suite) */
  const g = dedansSalle, C = dedansC; if (!g) return; const M = g.userData.murs || (g.userData.murs = trierMurs(g, C)), vN = Math.sin(angleCam) < -0.1 ? 0 : 1, vO = Math.cos(angleCam) < -0.1 ? 0 : 1, sg = typeof intGroupe !== 'undefined' && intGroupe ? intGroupe.uuid + intGroupe.children.length : '';
  if (M.kN === vN && M.kO === vO && M.sg === sg) return; const va = (a, b) => (Math.abs(b - a) < 0.02 ? b : a + (b - a) * k); M.kN = va(M.kN, vN); M.kO = va(M.kO, vO); M.sg = sg;
  const regler = (G, h) => { G.visible = h > 0.03; G.scale.y = Math.max(0.03, h); G.children.forEach((m) => { if (h < 0.5) { if (!m.userData.sansRayon && !Object.prototype.hasOwnProperty.call(m, 'raycast')) { m.raycast = SANS_RAYON; m.userData.sansRayon = true; } } else if (m.userData.sansRayon) { delete m.raycast; delete m.userData.sansRayon; } }); };
  regler(M.nord, M.kN); regler(M.ouest, M.kO); regler(M.coin, Math.max(M.kN, M.kO)); M.muretN.visible = M.kN < 0.9; M.muretO.visible = M.kO < 0.9;
  M.lueurs.forEach(([s, k1]) => { s.visible = M[k1] > 0.6; });
  if (sg) intGroupe.children.forEach((c) => { const i = c.userData.intI, a = i != null && posees()[i]; if (a && intGenre(a[0]) !== 'mur') return; if (!a && !c.isSprite) return; const p = c.position, nord = p.z < -C.Z + 0.45, ouest = p.x < -C.X + 0.45; if (nord || ouest) c.visible = nord ? M.kN > 0.6 : M.kO > 0.6; });
}
/* PEPITO, derriere son comptoir (21/12/2026, « il ressemble a Pepito quoi, un robot qui adore les pepites », Mathieu) : le Pepito-Tron de l'epouvantail
   (14-epouvantail.js), en marchand : sans canon, le sac de pepites a gauche, une pepite dans la main droite, ses pepites qui tournent autour de lui */
let pepitoBout = null;
function construirePepito(salle, place) {
  const X = copiePepito('marchand');
  if (X) { /* le nouveau marchand (14-epouvantail.js, assurerPepito) */
    const g = new T.Group(), haut = new T.Group(); haut.add(X.haut, X.tete, X.bras); g.add(X.bas, haut); const offerte = X.pepite.clone(true); offerte.scale.setScalar(1.15); offerte.position.set(0.02, -0.65, 0.05); X.bras.add(offerte);
    g.position.set(place[0], 0, place[1]); g.rotation.y = place[2]; g.traverse((o) => { o.raycast = () => {}; }); salle.add(g);
    pepitoBout = { g, haut, tete: X.tete, brasD: X.bras, leve: -2.05, voyant: X.voyant, visiere: X.visiere, offerte, s: 0 }; return; /* (22/12/2026, « la pepite dans la main qui traverse le bureau, pas top, et celles qui gravitent, aucun interet », Mathieu : le bras leve, la pepite au-dessus du comptoir, plus d'orbite) */
  }
  const or = '#e8b84a', acier = '#9aa6ad', fonce = '#3d434a', rouge = new T.MeshBasicMaterial({ color: '#ff2a2a' });
  const g = new T.Group(), corps = new T.Group(); g.add(corps);
  [-1, 1].forEach((sg) => { const cuisse = cyl(0.09, 0.08, 0.45, acier, 10); cuisse.position.set(sg * 0.16, 0.78, 0); corps.add(cuisse); const genou = sphere(0.1, or, 1); genou.position.set(sg * 0.16, 0.55, 0.02); corps.add(genou);
    const tibia = cyl(0.08, 0.09, 0.42, acier, 10); tibia.position.set(sg * 0.16, 0.33, 0); corps.add(tibia); const pied = boite(0.18, 0.1, 0.3, fonce); pied.position.set(sg * 0.16, 0.12, 0.05); corps.add(pied); });
  const bassin = boite(0.46, 0.16, 0.3, fonce); bassin.position.y = 1.02; corps.add(bassin);
  const haut = new T.Group(); corps.add(haut);
  const torse = sphere(0.36, acier, 2); torse.scale.set(1, 1.05, 0.8); torse.position.y = 1.42; haut.add(torse);
  const plastron = boite(0.42, 0.34, 0.08, or); plastron.position.set(0, 1.45, 0.26); haut.add(plastron);
  const coeur = new T.Mesh(new T.CircleGeometry(0.09, 20), rouge); coeur.position.set(0, 1.47, 0.305); haut.add(coeur);
  const cou = cyl(0.08, 0.1, 0.12, fonce, 10); cou.position.y = 1.82; haut.add(cou);
  const tete = new T.Group(); tete.position.y = 1.85; haut.add(tete);
  const crane = sphere(0.24, acier, 2); crane.scale.set(1.05, 0.9, 1); crane.position.y = 0.15; tete.add(crane);
  const visiere = new T.Mesh(new T.BoxGeometry(0.42, 0.08, 0.1), rouge.clone()); visiere.position.set(0, 0.17, 0.19); tete.add(visiere);
  const bord = cyl(0.42, 0.44, 0.04, '#d9b24a', 20); bord.position.y = 0.32; bord.rotation.z = 0.12; tete.add(bord);
  const calotte = cone(0.24, 0.32, '#e8c35a', 14); calotte.position.set(0.02, 0.49, 0); calotte.rotation.z = 0.12; tete.add(calotte);
  const ruban = cyl(0.2, 0.22, 0.05, '#c83a22', 14); ruban.position.set(0.01, 0.37, 0); ruban.rotation.z = 0.12; tete.add(ruban);
  const antenne = cyl(0.015, 0.015, 0.32, fonce, 6); antenne.position.set(-0.16, 0.45, -0.05); tete.add(antenne);
  const voyant = new T.Mesh(new T.SphereGeometry(0.05, 10, 8), new T.MeshBasicMaterial({ color: '#ff4040' })); voyant.position.set(-0.16, 0.63, -0.05); tete.add(voyant);
  [-1, 1].forEach((sg) => { const ep = sphere(0.15, or, 1); ep.position.set(sg * 0.42, 1.62, 0); haut.add(ep); });
  const brasG = cyl(0.06, 0.06, 0.45, acier, 8); brasG.position.set(-0.48, 1.36, 0.06); brasG.rotation.z = -0.25; haut.add(brasG);
  const sac = sphere(0.18, '#a8743f', 1); sac.scale.set(1, 1.1, 1); sac.position.set(-0.56, 1.05, 0.12); haut.add(sac);
  [[-0.5, 1.22, 0.2], [-0.62, 1.2, 0.16], [-0.56, 1.25, 0.08]].forEach(([x, y, z]) => { const pp = maille(new T.DodecahedronGeometry(0.06, 0), or); pp.position.set(x, y, z); haut.add(pp); });
  const brasD = new T.Group(); brasD.position.set(0.46, 1.6, 0.04); haut.add(brasD); /* le bras droit, leve : il tend une pepite */
  const bD = cyl(0.06, 0.06, 0.45, acier, 8); bD.position.set(0, -0.2, 0); brasD.add(bD); brasD.rotation.x = -1.1; brasD.rotation.z = 0.2;
  const main = sphere(0.08, fonce, 1); main.position.set(0, -0.45, 0); brasD.add(main);
  const offerte = maille(new T.DodecahedronGeometry(0.09, 0), or); offerte.position.set(0, -0.55, 0.02); brasD.add(offerte);
  const pepites = new T.Group(); pepites.position.y = 1.5; g.add(pepites);
  for (let k = 0; k < 5; k++) { const pp = maille(new T.DodecahedronGeometry(0.08, 0), or); const a = k / 5 * Math.PI * 2; pp.position.set(Math.cos(a) * 0.75, Math.sin(a * 2) * 0.12, Math.sin(a) * 0.75); pepites.add(pp); }
  g.scale.setScalar(1.0); g.position.set(place[0], 0, place[1]); g.rotation.y = place[2]; g.traverse((o) => { o.raycast = () => {}; });
  salle.add(g); pepitoBout = { g, haut, tete, brasD, pepites, voyant, visiere, offerte, s: 0 };
}
function animerPepito(dt) {
  const P = pepitoBout; if (!P) return; P.s += dt; const s = P.s;
  if (P.pepites) P.pepites.rotation.y += dt * 1.3; if (P.pepites) P.pepites.children.forEach((pp, k) => { pp.rotation.x += dt * 2; pp.rotation.y += dt * (1.5 + k * 0.2); });
  P.haut.rotation.y = Math.sin(s * 0.7) * 0.12; P.tete.rotation.z = Math.sin(s * 1.3) * 0.06; P.tete.rotation.y = Math.sin(s * 0.5) * 0.25;
  P.brasD.rotation.x = (P.leve || -1.1) + Math.sin(s * 2.2) * 0.12; P.offerte.rotation.y += dt * 3;
  P.voyant.visible = (s % 1.2) < 0.7; P.visiere.material.color.setHSL(0, 1, 0.5 + 0.12 * Math.sin(s * 4));
}
function barreDedans(on) {
  let b = $('dedans-sortir');
  if (!b) { b = document.createElement('button'); b.id = 'dedans-sortir'; b.className = 'btn kamas'; b.addEventListener('click', () => { if (lieu === 'dedans') allerPlace('porte'); }); document.body.appendChild(b); }
  b.textContent = aChateau() ? 'Sortir du château' : 'Sortir de la grange'; b.hidden = !on; $('hud').classList.toggle('en-cabane', on);
}
async function entrerGrange() {
  if (combat || lieu !== 'ferme' || entrerGrange.enCours || !dedansIci()) return; entrerGrange.enCours = true;
  $('voile').classList.add('on'); fermerModale(); chemin = []; arrivee = null; fileActions.length = 0;
  const nom = salleVoulue(); Object.assign(AVANCE_DEDANS, { n: 0, fait: 0 }); const attente = setTimeout(() => barreVoile(aChateau() ? 'On entre dans le château…' : 'On entre dans la grange…'), 750); /* (rien a l'ecran si c'est deja charge) */
  try { await Promise.all([assurerDedans(nom), attendreMs(600)]); } catch (e) { /* (le modele n'a pas pu se charger) */ }
  clearTimeout(attente); entrerGrange.enCours = false; setTimeout(() => barreVoile(''), 700);
  if (!MODELES['dedans-' + nom] || combat || simuEnAttente || lieu !== 'ferme') { $('voile').classList.remove('on'); if (!MODELES['dedans-' + nom]) toast('La porte est coincée (chargement), réessaie.', 'alerte'); return; }
  poserSalleDedans(nom); const C = dedansC;
  const u = paysanMesh.userData; dedansAvant = { x: paysanMesh.position.x, y: u.y || 0, z: paysanMesh.position.z, angle: u.angle, cellule: u.cellule, angleCam, zoom, elevCam };
  lieu = 'dedans'; dedansMarche = null; dedansPas = null; montrerIles(); barreDedans(true);
  const O = GRANGE_DEDANS; paysanMesh.position.set(O.x, O.y, O.z + C.depart); u.y = O.y; u.angle = Math.PI; paysanMesh.rotation.y = u.angle;
  angleVise = elevVise = null; angleCam = vueDedans.angle; elevCam = vueDedans.elev; mursVus(1); zoom = C.zoom[innerWidth < innerHeight ? 0 : 1]; cadrer(); if (C.suivi) viserDedans(1); else VISEE.set(O.x + C.vue[0], 0.6, O.z + C.vue[1]); placerCamera(); soleilVers(O);
  Object.assign(soleil.shadow.camera, { left: -C.ombre, right: C.ombre, top: C.ombre, bottom: -C.ombre, far: 100 }); soleil.shadow.camera.updateProjectionMatrix(); suivreOmbres.r = null; rendu.shadowMap.needsUpdate = true;
  setTimeout(() => $('voile').classList.remove('on'), 120);
  if (!(S_.vuDedans)) { S_.vuDedans = 1; toast((aChateau() ? 'Le château' : 'La grange') + ' : le coffre commun au fond, la boutique de Pépito au comptoir, les réserves sur les étagères. La porte : sortir.', 'or'); }
}
/* la grande salle ne tient pas a l'ecran a une taille lisible : la camera suit le perso, sans sortir des murs */
function viserDedans(k) { const O = GRANGE_DEDANS, P = paysanMesh.position, [mx, mz] = dedansC.suivi, tx = O.x + borne(P.x - O.x, -mx, mx), tz = O.z + borne(P.z - O.z, -mz, mz) - 0.4;
  if (k < 1 && Math.hypot(tx - VISEE.x, tz - VISEE.z) < 0.004) return; VISEE.x += (tx - VISEE.x) * k; VISEE.z += (tz - VISEE.z) * k; VISEE.y = 0.9; placerCamera(); }
async function sortirDedans() {
  if (lieu !== 'dedans') return;
  $('voile').classList.add('on'); fermerModale(); await attendreMs(450);
  vueDedans.angle = angleVise != null ? angleVise : angleCam; vueDedans.elev = elevVise != null ? elevVise : elevCam; angleVise = elevVise = null;
  lieu = 'ferme'; dedansMarche = null; dedansPas = null; montrerIles(); barreDedans(false);
  const u = paysanMesh.userData, A = dedansAvant || { x: 0, y: 0, z: 0, angle: 0, angleCam: ANGLE_DEPART, zoom: 1, elevCam: ELEV_DEPART };
  if (A.cellule) u.cellule = A.cellule; u.y = A.y; paysanMesh.position.set(A.x, A.y, A.z); u.angle = A.angle || 0; paysanMesh.rotation.y = u.angle; chemin = []; arrivee = null;
  angleCam = A.angleCam; elevCam = A.elevCam; zoom = A.zoom; dedansAvant = null;
  cadrer(); VISEE.set(A.x, 0.6, A.z); placerCamera(); soleilVers(new T.Vector3(0, 0, 0)); suivreOmbres.r = null; rendu.shadowMap.needsUpdate = true;
  setTimeout(() => $('voile').classList.remove('on'), 120); sauver(); rendreDedans();
}
/* marcher au clic : le chemin autour des meubles, sur une grille propre a la salle (cheminSur, 26b-casino-decor.js) */
function allerDedans(x, z, lx, lz, fn) {
  const O = GRANGE_DEDANS, C = dedansC, px = paysanMesh.position.x - O.x, pz = paysanMesh.position.z - O.z; dedansPas = null;
  C.grille = C.grille || grilleDedans(C); const L = cheminSur(grilleDe(C.grille, libreDedans, null), libreDedans, null, px, pz, x, z); if (!L || !L.length) { dedansMarche = null; return; }
  dedansMarche = { pts: L, i: 0, vers: lx != null ? [lx, lz] : null, fn };
}
const allerPlace = (k) => { const q = dedansC.places[k]; allerDedans(q[0], q[1], q[2], q[3], q[4]); };
/* au clavier et a la manette : comme au Casino (29-casino-jeux.js, casinoClavier) */
function dedansClavier(d) { if (!d) { dedansPas = null; return; }
  const a = angleCam, drx = Math.sin(a), drz = -Math.cos(a), avx = -Math.cos(a), avz = -Math.sin(a), n = Math.hypot(d.x, d.y) || 1, vx = d.x / n, vy = d.y / n;
  dedansPas = { x: drx * vx - avx * vy, z: drz * vx - avz * vy, t: performance.now() }; dedansMarche = null; }
function agirDedans() { /* F, ou A a la manette : l'endroit le plus proche */
  if (lieu !== 'dedans' || modaleOuverte) return false; const O = GRANGE_DEDANS, px = paysanMesh.position.x - O.x, pz = paysanMesh.position.z - O.z;
  let b = null, bd = 2.4; Object.keys(dedansC.places).forEach((k) => { const q = dedansC.places[k], d = Math.hypot(q[0] - px, q[1] - pz); if (d < bd) { bd = d; b = k; } });
  if (!b) return false; dedansPas = null; allerPlace(b); return true;
}
function majDedans(dt) {
  const u = paysanMesh.userData, P = paysanMesh.position, O = GRANGE_DEDANS; animerPepito(dt); mursVus(Math.min(1, dt * 9)); if (dedansC.suivi) viserDedans(Math.min(1, dt * 4));
  { const D = dedansSalle.userData, tf = performance.now() / 1000; D.feux.forEach((m) => { m.material.uniforms.uT.value = tf; m.quaternion.copy(camera.quaternion); }); const s = performance.now() / 1000; D.lueurs.forEach((l, i) => { const v = 0.9 + 0.06 * Math.sin(s * 5.3 + i * 2) + 0.04 * Math.sin(s * 12.7 + i); l.material.opacity = 0.75 * v; l.scale.setScalar(l.userData.t * v); }); }
  if (u.angle !== undefined) { let d = u.angle - paysanMesh.rotation.y; d = Math.atan2(Math.sin(d), Math.cos(d)); paysanMesh.rotation.y += d * Math.min(1, dt * 10); }
  if (dedansPas && performance.now() - dedansPas.t > 150) dedansPas = null; /* (29/12/2026 : comme au Casino ; a la manette, une fenetre ou le curseur ouvert le stick pousse le laissait marcher tout seul) */
  if (dedansPas) { /* le pas au clavier : il glisse le long des meubles */
    const v = vitesse() * 0.8 * dt, ici = libreDedans(P.x - O.x, P.z - O.z); u.angle = Math.atan2(dedansPas.x, dedansPas.z);
    for (const r of [0, 0.6, -0.6, 1.1, -1.1]) { const cs = Math.cos(r), sn = Math.sin(r), dx = dedansPas.x * cs - dedansPas.z * sn, dz = dedansPas.x * sn + dedansPas.z * cs, k = r === 0 ? 1 : Math.cos(r), nx = P.x + dx * v * k, nz = P.z + dz * v * k;
      if (libreDedans(nx - O.x, nz - O.z) || !ici) { P.x = nx; P.z = nz; u.pas = (u.pas || 0) + v * k * 4.6; animerPas(u, dt, 1); P.y += (solDedans() + (1 - Math.cos(u.pas * 2)) * 0.012 * (u.ampl || 0) - P.y) * Math.min(1, dt * 14); return; } }
    animerPas(u, dt, 0); return;
  }
  if (!dedansMarche) { animerPas(u, dt, 0); P.y += (solDedans() - P.y) * Math.min(1, dt * 12); return; }
  const m = dedansMarche, q = m.pts[m.i], tx = O.x + q[0], tz = O.z + q[1], dx = tx - P.x, dz = tz - P.z, d = Math.hypot(dx, dz), v = vitesse() * 0.8 * dt;
  if (d > 0.001) u.angle = Math.atan2(dx, dz);
  if (d <= v) { P.x = tx; P.z = tz; m.i++; if (m.i < m.pts.length) return; dedansMarche = null; if (m.vers) u.angle = Math.atan2(O.x + m.vers[0] - tx, O.z + m.vers[1] - tz); if (m.fn) m.fn(); return; }
  P.x += dx / d * v; P.z += dz / d * v; u.pas = (u.pas || 0) + v * 4.6; animerPas(u, dt, 1);
  P.y += (solDedans() + (1 - Math.cos(u.pas * 2)) * 0.012 * (u.ampl || 0) - P.y) * Math.min(1, dt * 14);
}
function clicDedans(hits) {
  for (const h of hits) {
    let o = h.object, perso = false, ici = false; while (o) { if (o === paysanMesh) perso = true; if (o === dedansSalle) ici = true; o = o.parent; }
    if (perso || !ici) continue;
    const O = GRANGE_DEDANS, lx = h.point.x - O.x, lz = h.point.z - O.z, j = dedansC.zone(lx, lz);
    if (j) { allerPlace(j); return; }
    allerDedans(lx, lz, null, null, null); return;
  }
}
/* toucher la grange sur la ferme : on entre, apres un oui (sur le compte de Mathieu) ; le bouton Grange de la barre du bas ouvre toujours la fenetre */
/* (28/12/2026, « une pop-up, rentrer dans le chateau, oui non, car si on missclick souvent ca peut devenir relou », Mathieu) : Non, la croix ou un toucher a cote laissent sur la ferme */
function demanderEntree() { if (entrerGrange.enCours || modaleOuverte) return; ouvrirModale('entree-grange', entete(aChateau() ? 'Entrer dans le château ?' : 'Entrer dans la grange ?') + '<div class="entree-on"><button class="btn discret" data-fermer>Non</button><button class="btn kamas" data-entree-oui>Oui</button></div>');
  if (!DOIGT) { const b = document.querySelector('#carte [data-entree-oui]'); if (b) b.focus({ preventScroll: true }); } } /* (au clavier : Entree dit oui, Echap dit non) */
document.addEventListener('click', (e) => { if (!(e.target.closest && e.target.closest('[data-entree-oui]'))) return; fermerModale(); entrerGrange(); });
{ const agO = ACTIONS.agirSurCase; ACTIONS.agirSurCase = function (p) {
    if (p && p.type === 'grange' && dedansIci() && !combat && lieu === 'ferme') { const k = cleDeCase(p); if (!(k && enRuine(k))) { demanderEntree(); return; } }
    return agO.apply(this, arguments); }; }
