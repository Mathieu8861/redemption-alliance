'use strict';
/* LE KOULOSSE COLOSSAL, BOSS DE L'ILE (05/12/2026, « le boss colossal de la semaine pro c'est qui ? » ; « ouais on peut commencer a le faire, il me semble qu'on avait
   deja fait une version, juste elle serait peut-etre trop facile aujourd'hui », Mathieu). Sa semaine : celle du samedi 12/12/2026 (cle du vendredi 11/12), dans la
   rotation (ROTATION_ILE_BOSS, 27-arene.js). Il avait ouvert l'ile la semaine du 16/10/2026, dans sa version de vague agrandie : les renforts de l'ile n'existaient
   pas encore (07/11, le Craqueleur). Aujourd'hui il marchait a 2,2 (4,5 pour Moon et le Dragon Cochon titans, 4,8 pour Scorpal) et n'avait que deux sorts.
   Au formulaire, Mathieu : « Ruee des Boufcouls » et « Calumet des le debut », les chiffres « comme les titans », la fumee verte gardee.
   - Renforce sur l'ile comme les titans (RENFORT_ILE) : fumee toutes les 5 s au lieu de 10 (9 nuages au lieu de 7), attraction toutes les 7 s au lieu de 13, un
     coup toutes les 1,6 s (2,3), armure 45 % (35), coups +30 %, Boufcouls toutes les 12 s (16), 4,5 de vitesse sur l'ile.
   - Deux choses en plus, sur l'ile seulement :
     . la RUEE DES BOUFCOULS (MONSTRES.koulosse.titan.boufcouls) : il siffle, cinq Boufcouls traversent l'ile en ligne droite, en bandes paralleles centrees pres de
       toi, chacune annoncee par une bande jaune ; il faut se glisser entre deux bandes ;
     . le CALUMET DES LE DEBUT : sur l'ile, sa vie ne baisse jamais (les paliers de l'alliance), son calumet (sous 30 % de vie) ne se lancait donc jamais. Il y fume
       des son arrivee : un nuage le suit, ses coups +25 % (le meme calumet qu'en vague).
   D'abord a l'essai dans le mode test (RENFORT_ILE_ESSAI, VITESSE_ILE_ESSAI) ; KOUL_TITAN_POUR_TOUS le sortira pour tous. Ses chiffres se reglent aussi dans le
   bestiaire admin, onglet Colossal (29zzl). */
const KOUL_TITAN_POUR_TOUS = true; /* (12/12/2026, « pour l'ile du boss, importe le kouloss colossal qu'on a refait stp », Mathieu : sorti pour tous, sa semaine du samedi 12/12) */
const KOUL_TITAN = { boufcouls: { periode: 9, n: 5, prepa: 1.2, larg: 1.8, ecart: 3.5, vitesse: 20, x: 0.9, portee: 26, decale: 0.12 }, /* (decale : chaque bande part 0,12 s apres la precedente) */
  anneaux: { periode: 12, n: 3, prepa: 1.1, ecart: 1.0, vitesse: 7, larg: 1.4, breche: 1.0, x: 0.6, portee: 20, decale0: [0.5, 1.0], decale: [0.7, 1.1] } }; /* (les anneaux de fumee, 09/12/2026 : 3 anneaux, une breche d'un radian (57 degres), la premiere a 30 a 57 degres de toi, les suivantes 40 a 63 degres plus loin) */
MONSTRES.koulosse.titan = KOUL_TITAN;
/* LES DEUX SORTS EN PLUS (09/12/2026, « on avait pas deja eu le kouloss en arene de boss ? », puis « ok commence a faire ses sorts supplementaires du coup », Mathieu : les
   joueurs l'ont deja affronte la semaine du 16/10, il revient avec du neuf ; les deux sorts proposes au formulaire du 05/12 et pas retenus alors) :
   - les ANNEAUX DE FUMEE (KOUL_TITAN.anneaux, plus bas) ;
   - le BOND DU COLOSSE (dans ses renforts de l'ile, le bond des autres boss, 21-combat.js) : de loin (a 7 unites et plus, 3,5 cases, jusqu'a 18, 9 cases), il saute sur toi ; un cercle de 3,2 (1,6 case),
     son ombre qui grandit, 1,2 s pour en sortir ; il ecrase le sol et laisse un nuage de sa fumee (2,6 de rayon, 7 s) la ou il retombe (bonditMin, bondFumee : 21-combat.js). Contre ceux qui le fuient */
{ const R = { d: { cadence: 1.6, armure: 0.45, fumee: 5, fumeeN: 9, appel: 7, bondit: 8, bondPrepa: 1.2, bonditR: 3.2, bonditPortee: 18, bonditMin: 7, bondVolSq: true, bondFumee: { R: 2.6, duree: 7 }, sortsX: { bond: 1 },
    bonditNom: 'Bond du colosse (île des boss)', bonditTexte: 'De loin, il saute sur toi : un cercle rouge et son ombre qui grandit, sors-en. Il écrase le sol et laisse un nuage de fumée là où il retombe.' }, deg: 1.3, vit: 1.15, rappel: 12 };
  (KOUL_TITAN_POUR_TOUS ? RENFORT_ILE : RENFORT_ILE_ESSAI).koulosse = R;
  (KOUL_TITAN_POUR_TOUS ? VITESSE_ILE : VITESSE_ILE_ESSAI).koulosse = 4.5 * VITESSE_X_MONSTRES / (vitesseMonstre(MONSTRES.koulosse) * R.vit); } /* (4,5 de vitesse sur l'ile ; sa marche de base est sous le plancher des monstres, vitesseMonstre le compte) */ /* (09/12/2026, « Oui, +10 % », Mathieu : 4,95 avec les 10 % de marche de tous les monstres, VITESSE_X_MONSTRES, 20-monstres.js ; Scorpal (5,28) et Moon (4,95) les prennent deja, leur calcul ne passe pas par vitesseMonstre) */
/* le titan se voit (fiche, description) la ou il joue : pour tous une fois sorti, sinon dans le mode test */
const titanKoulVisible = () => KOUL_TITAN_POUR_TOUS || (typeof MODE_TEST !== 'undefined' && MODE_TEST);
{ const D0 = MONSTRES.koulosse.desc, plus = ' ; sur l\'île des boss, en colosse, il fume son calumet dès son arrivée, siffle ses Boufcouls (cinq bandes jaunes traversent l\'île, glisse-toi entre deux avant qu\'ils chargent), souffle des anneaux de fumée (place-toi dans la brèche quand l\'anneau passe) et, de loin, bondit sur toi'; /* (anneaux et bond ajoutes le 09/12/2026) */
  Object.defineProperty(MONSTRES.koulosse, 'desc', { get: () => D0 + (titanKoulVisible() ? plus : ''), enumerable: true, configurable: true }); }
/* SA FICHE AU BESTIAIRE (09/12/2026, « le Koulosse colossal dans le bestiaire il est bien a jour ? », Mathieu) : ses sorts de l'ile y donnaient les degats
   de la vague 70 (446 pour la Ruee au lieu de 1 262). Ici, ses chiffres a son arrivee sur l'ile, comme regleIleBoss et renforcerIle les posent : coup de la vague
   remis au niveau de l'ile (niveauIle), fois le deg de son renfort, fois 1,25 du calumet ; un sort = ce coup / BOSS_DEG de son palier x degSort (degSort, 20-monstres.js).
   Mesure en combat le 09/12 : coup 148, sort 1 402, les memes. Il enrage ensuite toutes les 15 s (ENRAGE_ILE, 27-arene.js) */
function ileKoulFiche() { const t = 'koulosse', d = MONSTRES[t], R = (typeof renfortIle === 'function' && renfortIle(t)) || RENFORT_ILE[t] || RENFORT_ILE_ESSAI[t] || {}, n = vagueDuBoss(t), a = forceRefIle(niveauIle()), b = forceRefIle(niveauRequis(n));
  const coup = Math.round(Math.max(1, Math.round(Math.max(1, Math.round(degMonstre(t, n) * a.pv / b.pv)) * (R.deg || 1))) * 1.25);
  return { d: R.d || {}, rappel: R.rappel, coup, sort: Math.max(1, Math.round(coup / BOSS_DEG[palierDe(n)] * (d.degSort || 0))) }; }
const titanKoulIci = (mo) => !!(combat && combat.genre === 'ile' && mo && mo.type === 'koulosse' && mo.d.titan && renfortIle('koulosse') && mo.etat === 'actif' && combat.deroute == null);

/* ---------------- la ruee des Boufcouls ---------------- */
function capKoulBoufcouls(mo, ctx) {
  if (!titanKoulIci(mo) || !mo.d.titan.boufcouls) return; const K = mo.d.titan.boufcouls, { pp, sortPret } = ctx;
  if (Math.hypot(pp.x - mo.x, pp.z - mo.z) > K.portee || !sortPret('kRueeT', K.periode)) return;
  const c0 = combat; mo.kRueeT = 0; mo.ry = Math.atan2(pp.x - mo.x, pp.z - mo.z); mo.bloqueT = Math.max(mo.bloqueT || 0, 0.8); mo.cd = Math.max(mo.cd || 0, 0.8); mo.frappe = 0;
  if (!c0.kRueeVu) { c0.kRueeVu = true; toast(leNom(mo.d) + ' siffle ses Boufcouls : ils vont traverser l\'île le long des bandes jaunes. Glisse-toi entre deux !', 'alerte'); }
  /* il se redresse, deux doigts a la bouche, et siffle : un petit souffle vert monte de sa tete */
  { let t = 0; const k = Math.max(1, (mo.haut || 4) / 4); effets.push((dt) => { t += dt; if (combat !== c0 || c0.fin || mo.etat !== 'actif') { mo.penche = 0; return true; }
      if (t < 0.35) mo.penche = -0.25 * (t / 0.35); else if (t < 0.8) { mo.penche = -0.25; if (Math.random() < 0.5) emettre(FX_FUM, 1, { x: mo.x, y: mo.m.position.y + (mo.haut || 4) * 0.95, z: mo.z, r: 0.2 * k, v: [0, 1.6 * k, 0], dv: 0.4, vie: [0.4, 0.7], taille: [0.4 * k, 0.9 * k], c: ['#cfeeb0', '#8fcf5a'], a: 0.6, frein: 1 }); }
      else { const a = Math.min(1, (t - 0.8) / 0.3); mo.penche = -0.25 * (1 - a); if (a >= 1) return true; } return false; }); }
  /* les bandes : paralleles, en travers de la ligne entre le Koulosse et toi, centrees pres de toi (un peu decalees au hasard : la bonne place change a chaque fois) */
  const a = Math.atan2(pp.x - mo.x, pp.z - mo.z) + Math.PI / 2 + (Math.random() - 0.5) * 0.6, dx = Math.sin(a), dz = Math.cos(a), nx = dz, nz = -dx, L = K.portee, dec = (Math.random() - 0.5) * K.ecart * 0.6;
  for (let i = 0; i < K.n; i++) {
    const o = (i - (K.n - 1) / 2) * K.ecart + dec, cx = pp.x + nx * o, cz = pp.z + nz * o, sens = Math.random() < 0.5 ? 1 : -1;
    const p0 = pointValide(cx, cz, cx - dx * sens * L / 2, cz - dz * sens * L / 2), p1 = pointValide(cx, cz, cx + dx * sens * L / 2, cz + dz * sens * L / 2);
    if (Math.hypot(p1.x - p0.x, p1.z - p0.z) < 2) continue;
    zoneDanger({ mo, x: p0.x, z: p0.z, x2: p1.x, z2: p1.z, larg: K.larg, duree: K.prepa + i * K.decale, couleur: '#ffc928', fort: 0.9, bord: true, /* (jaune, la laine de ses Boufcouls : une bande verte se perdait dans sa fumee, essai du 05/12/2026) */ effet: () => { if (combat === c0 && !c0.fin) courseBoufcoul(mo, p0, p1, K, c0); } });
  }
}
function courseBoufcoul(mo, p0, p1, K, c0) { /* un Boufcoul file d'un bout a l'autre de sa bande ; il touche une fois celui qu'il croise */
  let m; try { m = fabriquerBoufcoul(); } catch (e) { return; } const L = Math.hypot(p1.x - p0.x, p1.z - p0.z), dx = (p1.x - p0.x) / L, dz = (p1.z - p0.z) / L, ry = Math.atan2(dx, dz);
  m.traverse((o) => { o.raycast = () => {}; }); m.rotation.y = ry; m.position.set(p0.x, solA(p0.x, p0.z), p0.z); scene.add(m); pouf(p0.x, solA(p0.x, p0.z) + 0.3, p0.z, 1.1, '#8fcf5a');
  let d = 0, touche = false, poussiere = 0;
  effets.push((dt) => {
    if (combat !== c0 || c0.fin) { jeter(m); return true; }
    d += K.vitesse * dt; const k = Math.min(1, d / L), x = p0.x + dx * L * k, z = p0.z + dz * L * k;
    m.position.set(x, solA(x, z) + Math.abs(Math.sin(d * 1.6)) * 0.28, z); m.rotation.x = -0.12 + Math.sin(d * 3.2) * 0.05;
    if ((poussiere -= dt) <= 0) { poussiere = 0.06; emettre(FX_FUM, 1, { x: x - dx * 0.5, y: solA(x, z) + 0.15, z: z - dz * 0.5, r: 0.25, v: [0, 0.6, 0], dv: 0.5, vie: [0.3, 0.5], taille: [0.3, 0.8], c: ['#c8b28a', '#9e8a66'], a: 0.5, frein: 2 }); }
    const p = paysanMesh.position; if (!touche && Math.hypot(p.x - x, p.z - z) < Math.max(0.9, K.larg * 0.55)) { touche = true; blesserPerso(Math.max(1, Math.round(degSort(mo) * K.x)), mo); secousse(0.12, 0.2); pouf(p.x, p.y + 0.6, p.z, 1.2, '#8fcf5a'); }
    if (k >= 1) { pouf(x, solA(x, z) + 0.3, z, 1.1, '#8fcf5a'); jeter(m); return true; }
    return false; });
}
CAPACITES.push(capKoulBoufcouls);

/* ---------------- les anneaux de fumee (09/12/2026) ----------------
   Il tire sur sa pipe et souffle K.n anneaux de fumee verte, l'un apres l'autre ; chacun se forme autour de lui (son annonce, K.prepa pour le premier, K.ecart pour
   les suivants), puis s'elargit a K.vitesse unites par seconde (une case : 2 unites) jusqu'a K.portee. Chaque anneau a une breche (K.breche, en radians), jamais au meme endroit que la
   precedente : il faut se placer dans la breche quand l'anneau passe. Touche : ses degats de sort x K.x et 2 s de poison de sa fumee (le meme poison, 5 cumuls au plus).
   Le centre reste la ou il a souffle ; colle a lui, les breches sont plus courtes a rejoindre (comme le tambour de Moon, le corps a corps est la bonne place) */
function anneauFumeeGeo(n) { /* un anneau ouvert, n segments ; ses points sont recalcules a chaque image (rayon, breche) */
  const g = new T.BufferGeometry(), pos = new Float32Array((n + 1) * 2 * 3), idx = [];
  for (let i = 0; i < n; i++) { const a = i * 2, b = a + 1, c = a + 2, d = a + 3; idx.push(a, b, c, b, d, c); }
  g.setAttribute('position', new T.BufferAttribute(pos, 3)); g.setIndex(idx); return g;
}
function poserAnneauFumee(g, n, r, larg, ag, br) { /* ag : l'angle du jeu (atan2(dx, dz)) du milieu de la breche ; br : sa largeur */
  const P = g.attributes.position.array, a0 = ag + br / 2, da = (Math.PI * 2 - br) / n, r0 = Math.max(0.05, r - larg / 2), r1 = r + larg / 2;
  for (let i = 0; i <= n; i++) { const a = a0 + i * da, s = Math.sin(a), c = Math.cos(a), k = i * 6; P[k] = s * r0; P[k + 1] = 0; P[k + 2] = c * r0; P[k + 3] = s * r1; P[k + 4] = 0; P[k + 5] = c * r1; }
  g.attributes.position.needsUpdate = true; g.computeBoundingSphere();
}
function capKoulAnneaux(mo, ctx) {
  if (!titanKoulIci(mo) || !mo.d.titan.anneaux) return; const K = mo.d.titan.anneaux, { pp, sortPret } = ctx, dP = Math.hypot(pp.x - mo.x, pp.z - mo.z);
  if (dP > K.portee - 2 || !sortPret('kAnneauxT', K.periode)) return;
  const c0 = combat, cx = mo.x, cz = mo.z, R0 = Math.max(1.6, (mo.d.ombre || 4) * 0.5), N = K.n, SEG = 72; mo.kAnneauxT = 0;
  mo.ry = Math.atan2(pp.x - mo.x, pp.z - mo.z); mo.bloqueT = Math.max(mo.bloqueT || 0, K.prepa + (N - 1) * K.ecart + 0.3); mo.cd = Math.max(mo.cd || 0, K.prepa + (N - 1) * K.ecart + 0.4); mo.frappe = 0;
  if (!c0.kAnneauxVu) { c0.kAnneauxVu = true; toast(leNom(mo.d) + ' souffle des anneaux de fumée : chacun a une brèche. Place-toi dedans quand l\'anneau passe !', 'alerte'); }
  if (mo.m && mo.m.userData.anim) gesteSort(mo, gesteDe(mo, 'fumee', 'tir'), K.prepa); else inspireKoulosse(mo, K.prepa);
  /* les breches : la premiere a cote de toi, les suivantes toujours plus loin dans le meme sens (en allant et venant, la troisieme retombait pres de la premiere : on esquivait sans bouger) */
  const aP = Math.atan2(pp.x - cx, pp.z - cz), sg = Math.random() < 0.5 ? 1 : -1, sens = Math.random() < 0.5 ? 1 : -1, B = [];
  for (let i = 0; i < N; i++) B.push(i === 0 ? aP + sg * (K.decale0[0] + Math.random() * (K.decale0[1] - K.decale0[0])) : B[i - 1] + sens * (K.decale[0] + Math.random() * (K.decale[1] - K.decale[0])));
  mo.kBreches = { B, x: cx, z: cz, R0, t: performance.now() }; /* (pour le banc : ou sont les breches) */
  const y0 = solA(cx, cz) + 0.12, bouche = () => ({ x: mo.x + Math.sin(mo.ry) * (mo.d.ombre || 4) * 0.35, y: mo.m.position.y + (mo.haut || 4) * 0.8, z: mo.z + Math.cos(mo.ry) * (mo.d.ombre || 4) * 0.35 });
  for (let i = 0; i < N; i++) {
    const t1 = i === 0 ? 0 : K.prepa + (i - 1) * K.ecart, t2 = K.prepa + i * K.ecart; /* (il se forme a t1, part a t2) */
    const geo = anneauFumeeGeo(SEG), matB = new T.MeshBasicMaterial({ color: '#3d9a2e', transparent: true, opacity: 0, depthWrite: false, side: T.DoubleSide }), bande = new T.Mesh(geo, matB);
    const geoL = anneauFumeeGeo(SEG), geoL2 = anneauFumeeGeo(SEG), matL = new T.MeshBasicMaterial({ color: '#f2ffe0', transparent: true, opacity: 0, depthWrite: false, side: T.DoubleSide }), lis = new T.Mesh(geoL, matL), lis2 = new T.Mesh(geoL2, matL); /* (deux liseres clairs, dehors et dedans : un vert plus fonce et ses bords se lisent sur sa fumee claire ; le premier essai, vert clair, s'y perdait comme la bande de la Ruee le 05/12/2026) */
    const matP = new T.MeshBasicMaterial({ color: '#ffe14a', transparent: true, opacity: 0, depthWrite: false, side: T.DoubleSide }), poteaux = [0, 1].map(() => { const m = new T.Mesh(new T.PlaneGeometry(0.26, 1), matP); m.geometry.rotateX(-Math.PI / 2); return m; }); /* (les deux bords de la breche, deux traits jaunes) */
    const coin = new T.Mesh(new T.CircleGeometry(K.portee, 24, 0, 1), new T.MeshBasicMaterial({ color: '#f4ffe6', transparent: true, opacity: 0, depthWrite: false, side: T.DoubleSide })); /* (la breche, une part plus claire au sol pendant l'annonce) */
    coin.geometry.rotateX(-Math.PI / 2); coin.rotation.y = B[i] - Math.PI / 2 - K.breche / 2;
    { const gc = coin.geometry, P = gc.attributes.position.array, n = P.length / 3; for (let v = 1; v < n; v++) { const a = (v - 1) / (n - 2) * K.breche, k = v * 3; P[k] = Math.cos(a) * K.portee; P[k + 2] = -Math.sin(a) * K.portee; } gc.attributes.position.needsUpdate = true; } /* (l'ouverture exacte de la breche) */
    const g = new T.Group(); g.add(coin, bande, lis, lis2, ...poteaux); [coin, bande, lis, lis2, ...poteaux].forEach((m, j) => { m.renderOrder = 3 + Math.min(j, 3); }); g.position.set(cx, y0, cz); g.visible = false; sansClic(g); scene.add(g);
    let t = 0, touche = false, fum = 0, parti = false;
    effets.push((dt) => {
      t += dt; if (combat !== c0 || c0.fin || mo.etat === 'mort') { jeter(g); return true; }
      if (t < t1) return false; g.visible = true;
      const r = t < t2 ? R0 : R0 + (t - t2) * K.vitesse, ann = t < t2 ? Math.min(1, (t - t1) / Math.max(0.2, t2 - t1)) : 1;
      if (r > K.portee) { jeter(g); return true; }
      const fin = Math.max(0, Math.min(1, (K.portee - r) / 3)); /* (il se dissipe sur les 3 dernieres cases) */
      poserAnneauFumee(geo, SEG, r, K.larg, B[i], K.breche); poserAnneauFumee(geoL, SEG, r + K.larg / 2 - 0.08, 0.16, B[i], K.breche); poserAnneauFumee(geoL2, SEG, Math.max(0.1, r - K.larg / 2 + 0.08), 0.16, B[i], K.breche);
      poteaux.forEach((m, j) => { const a = B[i] + (j ? -1 : 1) * K.breche / 2; m.position.set(Math.sin(a) * r, 0.02, Math.cos(a) * r); m.rotation.y = a; m.scale.set(1, 1, K.larg + 0.7); });
      matB.opacity = (t < t2 ? 0.3 + 0.2 * ann + 0.12 * Math.abs(Math.sin(t * 9)) : 0.68) * fin; matL.opacity = (t < t2 ? 0.5 * ann : 0.9) * fin; matP.opacity = (t < t2 ? 0.6 + 0.35 * Math.abs(Math.sin(t * 9)) : 0.95) * ann * fin;
      coin.material.opacity = t < t2 ? 0.2 * ann : Math.max(0, 0.2 * (1 - (t - t2) / 0.8)); coin.visible = coin.material.opacity > 0.01;
      if (t >= t2 && !parti) { parti = true; const b = bouche(); emettre(FX_FUM, 10, { x: b.x, y: b.y, z: b.z, r: 0.4, v: [Math.sin(mo.ry) * 2, 0.4, Math.cos(mo.ry) * 2], dv: 1.2, vie: [0.4, 0.8], taille: [0.6, 1.6], c: ['#c8f0a0', '#8ac85a'], a: 0.6, frein: 2 }); onde(cx, y0, cz, R0 + 1.2, '#a8de78', 0.35, 0.6, true); }
      fum = Math.max(-0.1, fum - Math.min(0.1, dt || 0)); for (let q = 0; q < 6 && fum <= 0 && fin > 0.3; q++) { fum += t < t2 ? 0.06 : 0.016 * Math.max(0.5, 8 / Math.max(4, r)); const a = B[i] + K.breche / 2 + 0.06 + Math.random() * (Math.PI * 2 - K.breche - 0.12); emettre(FX_FUM, 1, { x: cx + Math.sin(a) * r, y: y0 + 0.3, z: cz + Math.cos(a) * r, r: K.larg * 0.3, v: [Math.sin(a) * 1.2, 0.6, Math.cos(a) * 1.2], vie: [0.35, 0.6], taille: [0.7, 1.6], c: ['#c8f0a0', '#6cc43c'], a: 0.55, frein: 1.5 }); } /* (des bouffees le long de l'anneau, jamais dans la breche ; plus serrees quand il est grand) */
      if (parti && !touche && fin > 0.2) { const p = paysanMesh.position, d = Math.hypot(p.x - cx, p.z - cz);
        if (Math.abs(d - r) < K.larg / 2 + 0.3) { let e = Math.atan2(p.x - cx, p.z - cz) - B[i]; e = Math.atan2(Math.sin(e), Math.cos(e));
          if (Math.abs(e) > K.breche / 2 - 0.25 / Math.max(1, d)) { touche = true; blesserPerso(Math.max(1, Math.round(degSort(mo) * K.x)), mo); if (combat === c0 && !c0.fin) { poisonFumeePlus(c0); pouf(p.x, p.y + 0.6, p.z, 1.3, '#9ad86a'); } } } }
      return false; });
  }
}
CAPACITES.push(capKoulAnneaux);

/* JOUABLE AU CORPS A CORPS (09/12/2026, « faut que ce boss reste jouable aussi pour les classes cac quoi, sinon c'est chaud », Mathieu) : mesure sur l'ile, un Iop
   le frappe a 2,61 de son centre (porteeSur), et le nuage de sa pipe faisait 2,8 de rayon : au contact, un Iop restait dans le poison sans fin (3 % de sa vie par
   seconde, la vie du boss ne baissant jamais). Les nuages qui collent au Koulosse (sa pipe, son bond) s'arretent 0,6 avant la portee du Iop */
const rayonHorsIop = (o, r) => Math.min(r, Math.max(1.4, porteeSur(o, STATS_CLASSE.iop) - 0.6));
/* ---------------- le calumet des son arrivee ---------------- */
const regleIleBossKoul = regleIleBoss; regleIleBoss = function (o) { regleIleBossKoul.apply(this, arguments);
  if (!(o && o.type === 'koulosse' && o.d && o.d.boss && renfortIle('koulosse') && o.d.calumet)) return; const c0 = combat; o.d.calumet = false; /* (o.d : la copie de l'ile, renforcerIle ; le calumet ne repart pas en rage) */
  effets.push(() => { if (combat !== c0 || c0.fin || o.etat === 'mort') return true; if (o.etat !== 'actif') return false;
    o.deg = Math.round(o.deg * 1.25); if (o.deg0 != null) o.deg0 = Math.round(o.deg0 * 1.25); poserFumee(o.x, o.z, rayonHorsIop(o, 2.8), 0, o); o.kCalumet = true; /* (sur l'ile, la rage repart de deg0 : le calumet y reste) */
    toast('Le Koulosse colossal tire sur ' + pipeKoul(o.d) + ' : il s\'entoure de fumée et frappe plus fort !', 'alerte'); return true; });
};
