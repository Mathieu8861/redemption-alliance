'use strict';
/* ---------- L'INTERIEUR DE LA GRANGE (21/12/2026) ----------
   « l'achat du pass etc ca doit etre dans la boutique. on pourrait tout mettre a l'interieur du chateau / de la grange, en mode on peut rentrer dedans »,
   « comme au casino » (Mathieu) ; au formulaire : la grange de tous les niveaux (un 2e perso demarre avec une petite grange), qui devient une salle de chateau
   au niveau 6 ; dedans, le coffre commun, la boutique tenue par Pepito et les reserves de la grange ; le bouton Grange de la barre du bas ouvre toujours sa fenetre.
   - Le modele : blender/grange-interieur.py (GrangeInterieur : le sol, la porte, le mobilier ; MursGrange ou MursChateau ; TapisChateau), charge au premier besoin.
   - Une piece a part, posee loin de la ferme (lieu = 'dedans'), comme la cabane du pecheur (14g-cabane.js) : on y marche au clic, au clavier et a la manette,
     on touche le coffre (le coffre commun), le comptoir (la boutique de Pepito), les etageres et le foin (la fenetre de la grange), la porte pour sortir.
   - Sur le compte de Mathieu seulement pour l'instant (dedansIci : compteTest), comme le pass et le coffre commun (29zzzj-pass-ogrines.js). */
const GRANGE_DEDANS = new T.Vector3(-300, 0, 300); /* la piece, loin de tout */
const dedansIci = () => { try { return !!S_ && !!S_.perso && typeof compteTest === 'function' && compteTest(); } catch (e) { return false; } };
let dedansCharge = null, dedansSalle = null, dedansMarche = null, dedansPas = null, dedansAvant = null, dedansLueurs = null;
function assurerDedans() {
  if (MODELES.grangeInterieur) return Promise.resolve(); if (dedansCharge) return dedansCharge;
  dedansCharge = chargerGlb('assets/modeles/jeu/grange-interieur.glb?v=' + VERSION_MODELES + '-2').then((G) => {
    versToon(G, { normales: 0.012, sansContour: SC_BATI });
    const brut = (nom) => { const env = new T.Group(); const n = G.getObjectByName(nom); if (n) { const g = n.clone(true); g.position.set(0, 0, 0); g.rotation.set(0, 0, 0); g.scale.set(1, 1, 1); env.add(g); } return fusionner(env); };
    MODELES.grangeInterieur = brut('GrangeInterieur'); MODELES.grangeMurs = brut('MursGrange'); MODELES.chateauMurs = brut('MursChateau'); MODELES.chateauTapis = brut('TapisChateau');
  }).catch((e) => { dedansCharge = null; throw e; });
  return dedansCharge;
}
/* la piece : x de -4 a 4, z de -3 a 3, la porte au sud ; ce qui gene la marche (en boites x0, x1, z0, z1) */
const OBST_DEDANS = [[-1.2, 1.2, -3, -1.45], [1.15, 4, -3, -0.62], [-4, -3.3, -2.7, -1.1], [-4, -3.3, -0.7, 0.9], [-2.65, -2.45, -2.95, -2.75], [-2.65, -2.45, 0.35, 0.55], [-2.5, -2.2, 0.05, 0.85],
  [-3.25, -2.45, 1.05, 1.85], [-2.55, -1.85, 1.5, 2.2], [-3.85, -3.15, 1.2, 1.9], [-3.85, -2.15, 2.1, 2.8], [-2.2, -1.1, -2.9, -2.25], [-3.25, -2.65, -1.45, -0.45]];
const libreDedans = (x, z, m = 0.3) => x > -4 + m && x < 4 - m && z > -3 + m && (z < 3 - m || (Math.abs(x) < 0.7 && z < 2.85)) && !OBST_DEDANS.some(([x0, x1, z0, z1]) => x > x0 - m && x < x1 + m && z > z0 - m && z < z1 + m);
/* les endroits ou l'on se tient pour agir : [x, z, regarder x, regarder z, action] */
const PLACES_DEDANS = { coffre: [0, -1.05, 0, -3, () => ouvrirCoffreCommun()], boutique: [2.75, -0.2, 2.75, -2, () => ouvrirBoutique()], reserves: [-2.95, -0.05, -4, -0.05, () => ouvrirGrange()],
  porte: [0, 2.45, 0, 3.4, () => sortirDedans()] };
function construireSalleDedans() {
  const g = new T.Group(); g.position.copy(GRANGE_DEDANS); g.add(cloner('grangeInterieur'));
  const mg = cloner('grangeMurs'), mc = cloner('chateauMurs'), tc = cloner('chateauTapis'); g.add(mg, mc, tc); g.userData = { mg, mc, tc };
  /* les lueurs des lanternes : des halos chauds qui vacillent, sans vraie lampe (comme la cabane) */
  const tex = texCanvas(64, (x, n) => { const r = x.createRadialGradient(n / 2, n / 2, 0, n / 2, n / 2, n / 2); r.addColorStop(0, 'rgba(255,236,190,0.95)'); r.addColorStop(0.3, 'rgba(255,190,90,0.5)'); r.addColorStop(1, 'rgba(255,140,30,0)'); x.fillStyle = r; x.fillRect(0, 0, n, n); });
  const halo = (x, y, z, t, ch) => { const s = new T.Sprite(new T.SpriteMaterial({ map: tex, transparent: true, depthWrite: false, blending: T.AdditiveBlending })); s.raycast = () => {}; s.position.set(x, y, z); s.scale.setScalar(t); s.renderOrder = 6; s.userData = { t, ch: !!ch }; g.add(s); return s; };
  dedansLueurs = [halo(0.6, 2.55, 0.2, 1.8), halo(3.65, 1.22, -1.25, 0.7), halo(-2.6, 2.1, -2.72, 1.1, true), halo(2.0, 2.1, -2.72, 1.1, true)];
  construirePepito(g);
  g.visible = false; scene.add(g); dedansSalle = g;
}
/* PEPITO, derriere son comptoir (21/12/2026, « il ressemble a Pepito quoi, un robot qui adore les pepites », Mathieu) : le Pepito-Tron de l'epouvantail
   (14-epouvantail.js), en marchand : sans canon, le sac de pepites a gauche, une pepite dans la main droite, ses pepites qui tournent autour de lui */
let pepitoBout = null;
function construirePepito(salle) {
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
  g.scale.setScalar(1.0); g.position.set(2.95, 0, -1.7); g.rotation.y = -0.3; g.traverse((o) => { o.raycast = () => {}; });
  salle.add(g); pepitoBout = { g, haut, tete, brasD, pepites, voyant, visiere, offerte, s: 0 };
}
function animerPepito(dt) {
  const P = pepitoBout; if (!P) return; P.s += dt; const s = P.s;
  P.pepites.rotation.y += dt * 1.3; P.pepites.children.forEach((pp, k) => { pp.rotation.x += dt * 2; pp.rotation.y += dt * (1.5 + k * 0.2); });
  P.haut.rotation.y = Math.sin(s * 0.7) * 0.12; P.tete.rotation.z = Math.sin(s * 1.3) * 0.06; P.tete.rotation.y = Math.sin(s * 0.5) * 0.25;
  P.brasD.rotation.x = -1.1 + Math.sin(s * 2.2) * 0.12; P.offerte.rotation.y += dt * 3;
  P.voyant.visible = (s % 1.2) < 0.7; P.visiere.material.color.setHSL(0, 1, 0.5 + 0.12 * Math.sin(s * 4));
}
function habillerSalleDedans() { if (!dedansSalle) return; const c = aChateau(), U = dedansSalle.userData; U.mg.visible = !c; U.mc.visible = c; U.tc.visible = c; dedansLueurs.forEach((l) => { if (l.userData.ch) l.visible = c; }); }
function barreDedans(on) {
  let b = $('dedans-sortir');
  if (!b) { b = document.createElement('button'); b.id = 'dedans-sortir'; b.className = 'btn'; b.addEventListener('click', () => { if (lieu === 'dedans') allerDedans(PLACES_DEDANS.porte[0], PLACES_DEDANS.porte[1], 0, 3.4, sortirDedans); }); document.body.appendChild(b); }
  b.textContent = aChateau() ? 'Sortir du château' : 'Sortir de la grange'; b.hidden = !on; $('hud').classList.toggle('en-cabane', on);
}
async function entrerGrange() {
  if (combat || lieu !== 'ferme' || entrerGrange.enCours || !dedansIci()) return; entrerGrange.enCours = true;
  $('voile').classList.add('on'); fermerModale(); chemin = []; arrivee = null; fileActions.length = 0;
  try { await Promise.all([assurerDedans(), attendreMs(600)]); } catch (e) { /* (le modele n'a pas pu se charger) */ }
  entrerGrange.enCours = false;
  if (!MODELES.grangeInterieur || combat || lieu !== 'ferme') { $('voile').classList.remove('on'); if (!MODELES.grangeInterieur) toast('La porte est coincée (chargement), réessaie.', 'alerte'); return; }
  if (!dedansSalle) construireSalleDedans(); habillerSalleDedans();
  const u = paysanMesh.userData; dedansAvant = { x: paysanMesh.position.x, y: u.y || 0, z: paysanMesh.position.z, angle: u.angle, cellule: u.cellule, angleCam, zoom };
  lieu = 'dedans'; dedansMarche = null; dedansPas = null; montrerIles(); barreDedans(true);
  const O = GRANGE_DEDANS; paysanMesh.position.set(O.x, O.y, O.z + 2.35); u.y = O.y; u.angle = Math.PI; paysanMesh.rotation.y = u.angle;
  angleCam = ANGLE_DEPART; zoom = innerWidth < innerHeight ? 1.15 : 1.9; cadrer(); VISEE.set(O.x + 0.2, 0.6, O.z + 0.1); placerCamera(); soleilVers(O);
  Object.assign(soleil.shadow.camera, { left: -12, right: 12, top: 12, bottom: -12, far: 100 }); soleil.shadow.camera.updateProjectionMatrix(); suivreOmbres.r = null; rendu.shadowMap.needsUpdate = true;
  setTimeout(() => $('voile').classList.remove('on'), 120);
  if (!(S_.vuDedans)) { S_.vuDedans = 1; toast((aChateau() ? 'Le château' : 'La grange') + ' : le coffre commun au fond, la boutique de Pépito au comptoir, les réserves sur les étagères. La porte : sortir.', 'or'); }
}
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
/* marcher au clic : tout droit si rien ne gene, sinon par le milieu de la piece */
function allerDedans(x, z, lx, lz, fn) {
  const O = GRANGE_DEDANS, px = paysanMesh.position.x - O.x, pz = paysanMesh.position.z - O.z, M = [0.2, 0.6]; dedansPas = null;
  for (let k = 0; k < 40 && !libreDedans(x, z); k++) { x += (M[0] - x) * 0.1; z += (M[1] - z) * 0.1; }
  const droit = (a, b) => { const n = Math.ceil(Math.hypot(b[0] - a[0], b[1] - a[1]) / 0.15); for (let s = 1; s < n; s++) { const t = s / n; if (!libreDedans(a[0] + (b[0] - a[0]) * t, a[1] + (b[1] - a[1]) * t, 0.22)) return false; } return true; };
  dedansMarche = { pts: droit([px, pz], [x, z]) ? [[x, z]] : droit([px, pz], M) && droit(M, [x, z]) ? [M, [x, z]] : [M, [x, z]], i: 0, vers: lx != null ? [lx, lz] : null, fn };
}
const allerPlace = (k) => { const q = PLACES_DEDANS[k]; allerDedans(q[0], q[1], q[2], q[3], q[4]); };
/* au clavier et a la manette : comme au Casino (29-casino-jeux.js, casinoClavier) */
function dedansClavier(d) { if (!d) { dedansPas = null; return; }
  const a = angleCam, drx = Math.sin(a), drz = -Math.cos(a), avx = -Math.cos(a), avz = -Math.sin(a), n = Math.hypot(d.x, d.y) || 1, vx = d.x / n, vy = d.y / n;
  dedansPas = { x: drx * vx - avx * vy, z: drz * vx - avz * vy }; dedansMarche = null; }
function agirDedans() { /* F, ou A a la manette : l'endroit le plus proche */
  if (lieu !== 'dedans' || modaleOuverte) return false; const O = GRANGE_DEDANS, px = paysanMesh.position.x - O.x, pz = paysanMesh.position.z - O.z;
  let b = null, bd = 2.4; Object.keys(PLACES_DEDANS).forEach((k) => { const q = PLACES_DEDANS[k], d = Math.hypot(q[0] - px, q[1] - pz); if (d < bd) { bd = d; b = k; } });
  if (!b) return false; dedansPas = null; allerPlace(b); return true;
}
function majDedans(dt) {
  const u = paysanMesh.userData, P = paysanMesh.position, O = GRANGE_DEDANS; animerPepito(dt);
  if (dedansLueurs) { const s = performance.now() / 1000; dedansLueurs.forEach((l, i) => { const v = 0.9 + 0.06 * Math.sin(s * 5.3 + i * 2) + 0.04 * Math.sin(s * 12.7 + i); l.material.opacity = 0.75 * v; l.scale.setScalar(l.userData.t * v); }); }
  if (u.angle !== undefined) { let d = u.angle - paysanMesh.rotation.y; d = Math.atan2(Math.sin(d), Math.cos(d)); paysanMesh.rotation.y += d * Math.min(1, dt * 10); }
  if (dedansPas) { /* le pas au clavier : il glisse le long des meubles */
    const v = vitesse() * 0.8 * dt, ici = libreDedans(P.x - O.x, P.z - O.z); u.angle = Math.atan2(dedansPas.x, dedansPas.z);
    for (const r of [0, 0.6, -0.6, 1.1, -1.1]) { const cs = Math.cos(r), sn = Math.sin(r), dx = dedansPas.x * cs - dedansPas.z * sn, dz = dedansPas.x * sn + dedansPas.z * cs, k = r === 0 ? 1 : Math.cos(r), nx = P.x + dx * v * k, nz = P.z + dz * v * k;
      if (libreDedans(nx - O.x, nz - O.z) || !ici) { P.x = nx; P.z = nz; u.pas = (u.pas || 0) + v * k * 4.6; animerPas(u, dt, 1); P.y = O.y + (1 - Math.cos(u.pas * 2)) * 0.012 * (u.ampl || 0); return; } }
    animerPas(u, dt, 0); return;
  }
  if (!dedansMarche) { animerPas(u, dt, 0); P.y += (O.y - P.y) * Math.min(1, dt * 12); return; }
  const m = dedansMarche, q = m.pts[m.i], tx = O.x + q[0], tz = O.z + q[1], dx = tx - P.x, dz = tz - P.z, d = Math.hypot(dx, dz), v = vitesse() * 0.8 * dt;
  if (d > 0.001) u.angle = Math.atan2(dx, dz);
  if (d <= v) { P.x = tx; P.z = tz; m.i++; if (m.i < m.pts.length) return; dedansMarche = null; if (m.vers) u.angle = Math.atan2(O.x + m.vers[0] - tx, O.z + m.vers[1] - tz); if (m.fn) m.fn(); return; }
  P.x += dx / d * v; P.z += dz / d * v; u.pas = (u.pas || 0) + v * 4.6; animerPas(u, dt, 1);
  P.y = O.y + (1 - Math.cos(u.pas * 2)) * 0.012 * (u.ampl || 0);
}
function zoneDedans(x, z) { /* ce qu'on touche dans la piece */
  if (z > 2.3 && Math.abs(x) < 1.1) return 'porte';
  if (x > -1.3 && x < 1.3 && z < -1.3) return 'coffre';
  if (x > 1.4 && z < -0.5) return 'boutique';
  if (x < -2.0) return 'reserves';
  return null;
}
function clicDedans(hits) {
  for (const h of hits) {
    let o = h.object, perso = false, ici = false; while (o) { if (o === paysanMesh) perso = true; if (o === dedansSalle) ici = true; o = o.parent; }
    if (perso || !ici) continue;
    const O = GRANGE_DEDANS, lx = h.point.x - O.x, lz = h.point.z - O.z, j = zoneDedans(lx, lz);
    if (j) { allerPlace(j); return; }
    allerDedans(lx, lz, null, null, null); return;
  }
}
/* toucher la grange sur la ferme : on entre (sur le compte de Mathieu) ; le bouton Grange de la barre du bas ouvre toujours la fenetre */
{ const agO = ACTIONS.agirSurCase; ACTIONS.agirSurCase = function (p) {
    if (p && p.type === 'grange' && dedansIci() && !combat && lieu === 'ferme') { const k = cleDeCase(p); if (!(k && enRuine(k))) { entrerGrange(); return; } }
    return agO.apply(this, arguments); }; }
