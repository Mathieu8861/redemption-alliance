'use strict';
/* ---------- L'INTERIEUR DE LA GRANGE (21/12/2026) ----------
   « l'achat du pass etc ca doit etre dans la boutique. on pourrait tout mettre a l'interieur du chateau / de la grange, en mode on peut rentrer dedans »,
   « comme au casino » (Mathieu) ; au formulaire : la grange de tous les niveaux (un 2e perso demarre avec une petite grange), qui devient une salle de chateau
   au niveau 6 ; dedans, le coffre commun, la boutique tenue par Pepito et les reserves de la grange ; le bouton Grange de la barre du bas ouvre toujours sa fenetre.
   - Deux salles, chacune son modele, charge au premier besoin (SALLES_DEDANS) : la grange (blender/grange-interieur.py, 8 x 6) et la grande salle du chateau
     (blender/chateau-interieur.py, 18 x 14 ; 22/12/2026, « pas tres grand pour un chateau », Mathieu : c'etait la grange aux murs de pierre). Dans la grande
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
const SALLES_DEDANS = {
  grange: { fichier: 'grange-interieur.glb', v: 3, groupes: ['GrangeInterieur', 'MursGrange'], X: 4, Z: 3, porte: 0.7, depart: 2.35, zoom: [1.15, 1.9], vue: [0.2, 0.1], pepito: [2.95, -1.7, -0.3], ombre: 12,
    boites: [[-1.2, 1.2, -3, -1.45], [1.15, 4, -3, -0.62], [-4, -3.3, -2.7, -1.1], [-4, -3.3, -0.7, 0.9], [-2.65, -2.45, -2.95, -2.75], [-2.65, -2.45, 0.35, 0.55], [-2.5, -2.2, 0.05, 0.85],
      [-3.25, -2.45, 1.05, 1.85], [-2.55, -1.85, 1.5, 2.2], [-3.85, -3.15, 1.2, 1.9], [-3.85, -2.15, 2.1, 2.8], [-2.2, -1.1, -2.9, -2.25], [-3.25, -2.65, -1.45, -0.45]], ronds: [],
    places: { coffre: [0, -1.05, 0, -3, () => ouvrirCoffreCommun()], boutique: [2.75, -0.2, 2.75, -2, () => ouvrirBoutique()], reserves: [-2.95, -0.05, -4, -0.05, () => ouvrirGrange()], porte: [0, 2.45, 0, 3.4, () => sortirDedans()] },
    zone: (x, z) => (z > 2.3 && Math.abs(x) < 1.1 ? 'porte' : x > -1.3 && x < 1.3 && z < -1.3 ? 'coffre' : x > 1.4 && z < -0.5 ? 'boutique' : x < -2.0 ? 'reserves' : null),
    feux: [], lueurs: [[0.6, 2.55, 0.2, 1.8], [3.65, 1.22, -1.25, 0.7]], haut: () => 0 },
  chateau: { fichier: 'chateau-interieur.glb', v: 3, groupes: ['ChateauInterieur'], X: 9, Z: 7, porte: 1.0, depart: 5.9, zoom: [1.25, 1.2], vue: [0, 0], suivi: [3.6, 2.6], pepito: [7.1, -4.75, 0], ombre: 15,
    boites: [[-2.0, 2.0, -7, -5.0], [3.95, 4.95, -7, -5.75], [-4.95, -3.95, -7, -5.75], [5.2, 9, -7, -3.1], [-9, -4.7, -7, -5.0], [-8.8, -7.85, -5, -2.9], [-9, -7.2, -1.7, 1.7], [-9, -8.35, 3.2, 6.0], [3.1, 8.1, 0.85, 3.75]],
    ronds: [[-2.55, -5.2, 0.3], [2.55, -5.2, 0.3], [-3.55, -6.35, 0.5], [3.55, -6.35, 0.5], [-5.25, -4.75, 0.45], [-5.85, -1.15, 0.5], [-6.25, 2.0, 0.5], [-5.3, 3.9, 1.05], [-6.75, 4.0, 0.35], [-5.1, 5.35, 0.35], [-2.1, 4.9, 0.5], [2.1, 4.9, 0.5]],
    places: { coffre: [0, -4.5, 0, -7, () => ouvrirCoffreCommun()], boutique: [7.0, -2.55, 7.0, -5, () => ouvrirBoutique()], reserves: [-6.7, -4.35, -7, -7, () => ouvrirGrange()], porte: [0, 6.35, 0, 8, () => sortirDedans()],
      cheminee: [-6.7, 0, -9, 0, () => toast(['Le feu crépite. On est mieux ici qu\'une nuit de vague.', 'Une bûche s\'effondre dans une gerbe d\'étincelles.', 'Le blason de ta ferme veille au-dessus du feu.'][Math.floor(Math.random() * 3)])] },
    zone: (x, z) => (z > 6.2 && Math.abs(x) < 1.9 ? 'porte' : Math.abs(x) < 2.1 && z < -4.9 ? 'coffre' : x > 5.0 && z < -3.05 ? 'boutique' : x < -4.6 && z < -4.4 ? 'reserves' : x < -7.1 && Math.abs(z) < 1.8 ? 'cheminee' : null),
    feux: [[-8.42, 0.3, 0.0, 1.15], [-8.38, 0.28, -0.42, 0.8], [-8.38, 0.28, 0.42, 0.85], [-2.1, 1.14, 4.9, 0.85], [2.1, 1.14, 4.9, 0.85]],
    lueurs: [[-8.1, 0.8, 0, 3.6], [-2.1, 1.5, 4.9, 2.0], [2.1, 1.5, 4.9, 2.0], [-2.55, 2.25, -5.2, 1.5], [2.55, 2.25, -5.2, 1.5], [0, 4.1, 0.9, 3.0], [-1.55, 1.56, 7.15, 0.9], [1.55, 1.56, 7.15, 0.9], [4.65, 1.4, 2.3, 0.7], [6.55, 1.4, 2.3, 0.7]],
    haut: (x, z) => (Math.abs(x) < 3.35 && z < -4.45 ? 0.34 : Math.abs(x) < 3.75 && z < -3.85 ? 0.16 : 0) } };
let dedansC = SALLES_DEDANS.grange; /* (la salle ou l'on est) */
const salleVoulue = () => (aChateau() ? 'chateau' : 'grange');
function assurerDedans(nom) {
  const C = SALLES_DEDANS[nom], m = 'dedans-' + nom; if (MODELES[m]) return Promise.resolve(); if (DEDANS_CHARGE[nom]) return DEDANS_CHARGE[nom];
  DEDANS_CHARGE[nom] = chargerGlb('assets/modeles/jeu/' + C.fichier + '?v=' + VERSION_MODELES + '-' + C.v).then((G) => {
    versToon(G, { normales: 0.012, sansContour: SC_BATI });
    const env = new T.Group(); C.groupes.forEach((q) => { const n = G.getObjectByName(q); if (!n) return; const g = n.clone(true); g.position.set(0, 0, 0); g.rotation.set(0, 0, 0); g.scale.set(1, 1, 1); env.add(g); }); MODELES[m] = fusionner(env);
  }).catch((e) => { DEDANS_CHARGE[nom] = null; throw e; });
  return DEDANS_CHARGE[nom];
}
const libreDedans = (x, z, m = 0.3) => { const C = dedansC; return x > -C.X + m && x < C.X - m && z > -C.Z + m && (z < C.Z - m || (Math.abs(x) < C.porte && z < C.Z - 0.15)) && !C.boites.some(([x0, x1, z0, z1]) => x > x0 - m && x < x1 + m && z > z0 - m && z < z1 + m) && !C.ronds.some(([a, b, r]) => Math.hypot(x - a, z - b) < r + m); };
const solDedans = () => { const O = GRANGE_DEDANS, P = paysanMesh.position; return O.y + dedansC.haut(P.x - O.x, P.z - O.z); };
function poserSalleDedans(nom) {
  if (dedansSalle) dedansSalle.visible = false; dedansC = SALLES_DEDANS[nom];
  if (DEDANS_POSEES[nom]) { dedansSalle = DEDANS_POSEES[nom]; pepitoBout = dedansSalle.userData.pepito; return; }
  const C = dedansC, g = new T.Group(); g.position.copy(GRANGE_DEDANS); g.add(cloner('dedans-' + nom));
  /* les lueurs : des halos chauds qui vacillent, sans vraie lampe (comme la cabane) ; les flammes : le shader des incendies (FEU_FS, 13-batiments-pv.js) */
  const tex = texCanvas(64, (x, n) => { const r = x.createRadialGradient(n / 2, n / 2, 0, n / 2, n / 2, n / 2); r.addColorStop(0, 'rgba(255,236,190,0.95)'); r.addColorStop(0.3, 'rgba(255,190,90,0.5)'); r.addColorStop(1, 'rgba(255,140,30,0)'); x.fillStyle = r; x.fillRect(0, 0, n, n); });
  g.userData.lueurs = C.lueurs.map(([x, y, z, t]) => { const s = new T.Sprite(new T.SpriteMaterial({ map: tex, transparent: true, depthWrite: false, blending: T.AdditiveBlending })); s.raycast = () => {}; s.position.set(x, y, z); s.scale.setScalar(t); s.renderOrder = 6; s.userData = { t }; g.add(s); return s; });
  g.userData.feux = C.feux.map(([x, y, z, h]) => { const m = new T.Mesh(GEO_PLAN, new T.ShaderMaterial({ uniforms: { uT: { value: 0 }, uS: { value: Math.random() * 10 } }, vertexShader: FEU_VS, fragmentShader: FEU_FS, transparent: true, depthWrite: false, side: T.DoubleSide })); m.raycast = () => {}; m.scale.set(h * 0.85, h, 1); m.position.set(x, y + h * 0.42, z); m.renderOrder = 6; g.add(m); return m; });
  construirePepito(g, C.pepito); g.userData.pepito = pepitoBout; g.visible = false; scene.add(g); DEDANS_POSEES[nom] = dedansSalle = g;
}
/* PEPITO, derriere son comptoir (21/12/2026, « il ressemble a Pepito quoi, un robot qui adore les pepites », Mathieu) : le Pepito-Tron de l'epouvantail
   (14-epouvantail.js), en marchand : sans canon, le sac de pepites a gauche, une pepite dans la main droite, ses pepites qui tournent autour de lui */
let pepitoBout = null;
function construirePepito(salle, place) {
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
  P.pepites.rotation.y += dt * 1.3; P.pepites.children.forEach((pp, k) => { pp.rotation.x += dt * 2; pp.rotation.y += dt * (1.5 + k * 0.2); });
  P.haut.rotation.y = Math.sin(s * 0.7) * 0.12; P.tete.rotation.z = Math.sin(s * 1.3) * 0.06; P.tete.rotation.y = Math.sin(s * 0.5) * 0.25;
  P.brasD.rotation.x = -1.1 + Math.sin(s * 2.2) * 0.12; P.offerte.rotation.y += dt * 3;
  P.voyant.visible = (s % 1.2) < 0.7; P.visiere.material.color.setHSL(0, 1, 0.5 + 0.12 * Math.sin(s * 4));
}
function barreDedans(on) {
  let b = $('dedans-sortir');
  if (!b) { b = document.createElement('button'); b.id = 'dedans-sortir'; b.className = 'btn'; b.addEventListener('click', () => { if (lieu === 'dedans') allerPlace('porte'); }); document.body.appendChild(b); }
  b.textContent = aChateau() ? 'Sortir du château' : 'Sortir de la grange'; b.hidden = !on; $('hud').classList.toggle('en-cabane', on);
}
async function entrerGrange() {
  if (combat || lieu !== 'ferme' || entrerGrange.enCours || !dedansIci()) return; entrerGrange.enCours = true;
  $('voile').classList.add('on'); fermerModale(); chemin = []; arrivee = null; fileActions.length = 0;
  const nom = salleVoulue();
  try { await Promise.all([assurerDedans(nom), attendreMs(600)]); } catch (e) { /* (le modele n'a pas pu se charger) */ }
  entrerGrange.enCours = false;
  if (!MODELES['dedans-' + nom] || combat || lieu !== 'ferme') { $('voile').classList.remove('on'); if (!MODELES['dedans-' + nom]) toast('La porte est coincée (chargement), réessaie.', 'alerte'); return; }
  poserSalleDedans(nom); const C = dedansC;
  const u = paysanMesh.userData; dedansAvant = { x: paysanMesh.position.x, y: u.y || 0, z: paysanMesh.position.z, angle: u.angle, cellule: u.cellule, angleCam, zoom };
  lieu = 'dedans'; dedansMarche = null; dedansPas = null; montrerIles(); barreDedans(true);
  const O = GRANGE_DEDANS; paysanMesh.position.set(O.x, O.y, O.z + C.depart); u.y = O.y; u.angle = Math.PI; paysanMesh.rotation.y = u.angle;
  angleCam = ANGLE_DEPART; zoom = C.zoom[innerWidth < innerHeight ? 0 : 1]; cadrer(); if (C.suivi) viserDedans(1); else VISEE.set(O.x + C.vue[0], 0.6, O.z + C.vue[1]); placerCamera(); soleilVers(O);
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
  lieu = 'ferme'; dedansMarche = null; dedansPas = null; montrerIles(); barreDedans(false);
  const u = paysanMesh.userData, A = dedansAvant || { x: 0, y: 0, z: 0, angle: 0, angleCam: ANGLE_DEPART, zoom: 1 };
  if (A.cellule) u.cellule = A.cellule; u.y = A.y; paysanMesh.position.set(A.x, A.y, A.z); u.angle = A.angle || 0; paysanMesh.rotation.y = u.angle; chemin = []; arrivee = null;
  angleCam = A.angleCam; zoom = A.zoom; dedansAvant = null;
  cadrer(); VISEE.set(A.x, 0.6, A.z); placerCamera(); soleilVers(new T.Vector3(0, 0, 0)); suivreOmbres.r = null; rendu.shadowMap.needsUpdate = true;
  setTimeout(() => $('voile').classList.remove('on'), 120); sauver();
}
/* marcher au clic : le chemin autour des meubles, sur une grille propre a la salle (cheminSur, 26b-casino-decor.js) */
function allerDedans(x, z, lx, lz, fn) {
  const O = GRANGE_DEDANS, C = dedansC, px = paysanMesh.position.x - O.x, pz = paysanMesh.position.z - O.z; dedansPas = null;
  C.grille = C.grille || { pas: 0.3, min: -9.6, n: 65, libre: null, allee: null }; const L = cheminSur(grilleDe(C.grille, libreDedans, null), libreDedans, null, px, pz, x, z); if (!L || !L.length) { dedansMarche = null; return; }
  dedansMarche = { pts: L, i: 0, vers: lx != null ? [lx, lz] : null, fn };
}
const allerPlace = (k) => { const q = dedansC.places[k]; allerDedans(q[0], q[1], q[2], q[3], q[4]); };
/* au clavier et a la manette : comme au Casino (29-casino-jeux.js, casinoClavier) */
function dedansClavier(d) { if (!d) { dedansPas = null; return; }
  const a = angleCam, drx = Math.sin(a), drz = -Math.cos(a), avx = -Math.cos(a), avz = -Math.sin(a), n = Math.hypot(d.x, d.y) || 1, vx = d.x / n, vy = d.y / n;
  dedansPas = { x: drx * vx - avx * vy, z: drz * vx - avz * vy }; dedansMarche = null; }
function agirDedans() { /* F, ou A a la manette : l'endroit le plus proche */
  if (lieu !== 'dedans' || modaleOuverte) return false; const O = GRANGE_DEDANS, px = paysanMesh.position.x - O.x, pz = paysanMesh.position.z - O.z;
  let b = null, bd = 2.4; Object.keys(dedansC.places).forEach((k) => { const q = dedansC.places[k], d = Math.hypot(q[0] - px, q[1] - pz); if (d < bd) { bd = d; b = k; } });
  if (!b) return false; dedansPas = null; allerPlace(b); return true;
}
function majDedans(dt) {
  const u = paysanMesh.userData, P = paysanMesh.position, O = GRANGE_DEDANS; animerPepito(dt); if (dedansC.suivi) viserDedans(Math.min(1, dt * 4));
  { const D = dedansSalle.userData, tf = performance.now() / 1000; D.feux.forEach((m) => { m.material.uniforms.uT.value = tf; m.quaternion.copy(camera.quaternion); }); const s = performance.now() / 1000; D.lueurs.forEach((l, i) => { const v = 0.9 + 0.06 * Math.sin(s * 5.3 + i * 2) + 0.04 * Math.sin(s * 12.7 + i); l.material.opacity = 0.75 * v; l.scale.setScalar(l.userData.t * v); }); }
  if (u.angle !== undefined) { let d = u.angle - paysanMesh.rotation.y; d = Math.atan2(Math.sin(d), Math.cos(d)); paysanMesh.rotation.y += d * Math.min(1, dt * 10); }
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
/* toucher la grange sur la ferme : on entre (sur le compte de Mathieu) ; le bouton Grange de la barre du bas ouvre toujours la fenetre */
{ const agO = ACTIONS.agirSurCase; ACTIONS.agirSurCase = function (p) {
    if (p && p.type === 'grange' && dedansIci() && !combat && lieu === 'ferme') { const k = cleDeCase(p); if (!(k && enRuine(k))) { entrerGrange(); return; } }
    return agO.apply(this, arguments); }; }
