'use strict';
/* LES SPHERES RUNIQUES, LES LEGENDAIRES DU PALIER 11 (21/11/2026, « est-ce qu'on ne ferait pas des spheres runiques ? », puis « les designs 1 sont bien, faut voir
   comment on arrive a les rendre en jeu », Mathieu). Un nouvel emplacement (la Relique de IDEES-APRES-100.md) : pas de stats, un effet permanent.
   - Sphere des Marees (le Croco, vague 110) : une bulle d'eau absorbe un coup, toutes les 12 s a distance (Cra, Osamodas) et toutes les 8 s au corps a corps (Iop)
     (22/11/2026, Mathieu ; 15 et 10 s avant) ;
   - Sphere de la Couvee (la Mere Crapustule, vague 105) : une petite grenouille crache a distance (portee du Cra), 20 % des degats de son porteur, a sa vitesse
     d'attaque (22/11/2026, Mathieu ; 15 % et un coup par seconde avant).
   (Leur rendu d'abord, le 21/11 ; puis, le 22/11, leurs effets, la case Relique et leur chute sur les boss : plus bas. Tout est fait, en version dev.) La sphere SUIT le perso (22/11/2026, « la sphere nous suit, mais elle ne tourne pas autour de nous »,
   Mathieu) : elle flotte a cote de son epaule (celle qui ne tient pas l'arc du Cra), un peu en arriere, le rattrape en douceur quand il bouge et se balance ; son
   halo a sa couleur, des gouttes (Marees) ou des bulles (Couvee) qui s'en echappent. Modeles : Rodin d'apres les dessins 1 (maquettes/spheres-runiques/),
   blender/sphere-ia-preparer.py. Mode test : « Sphere runique (apercu) » dans le panneau. */
const SPHERES_RUNIQUES = {
  marees: { nom: 'Sphère des Marées', fichier: 'sphere-marees.glb', fichierB: 'sphere-marees-b.glb', fichierC: 'sphere-marees-c.glb', couleur: '#3ff0e2', part: '#9ff6ff', taille: 0.62 },
  couvee: { nom: 'Sphère de la Couvée', fichier: 'sphere-couvee-eclose.glb', fichierB: 'sphere-couvee-eclose-b.glb', fichierC: 'sphere-couvee-eclose-c.glb', couleur: '#8fe03a', part: '#d8ff8a', taille: 0.72, grenouille: 'dedans' } }; /* (22/11/2026 : la version « grenouille assise sur la sphere fermee » a ete essayee a cote ; « eclose c'est niquel », Mathieu) */
/* LA DA DU JEU, EN ESSAI (22/11/2026, « tout est plutot bien realise, juste tu trouves que c'est notre DA ou pas ? Teste de modifier un peu en aplat / toon /
   contraste pour voir », Mathieu) : la version B, comme les Bworks et la tribu de la mare (27d-bworks-v2.js) : aplats cuits dans la texture
   (outils/spheres/cuire_aplats.py, blender/remplacer-texture.py), ombre teintee a seuil net (matiereB) et contour fin vert fonce (contourB). A : la texture de Rodin.
   Au choix dans le mode test, B par defaut le temps que Mathieu tranche. */
const daSph = () => ((typeof ETAT_TEST !== 'undefined' && ETAT_TEST.sphDA) || 'C'); /* (C, l'entre-deux : texture a moitie en aplats, ombre plus douce, contour plus fin ; « un entre deux ? », Mathieu, 22/11/2026) */
const RENDU_SPH = { ombre: { value: new T.Vector3(0.74, 0.75, 0.78) }, dir: RENDU_B.dir, cle: 'sph', contour: '#1f3a12', ep: 0.007 };
const RENDU_SPH_C = { ombre: { value: new T.Vector3(0.8, 0.81, 0.84) }, dir: RENDU_B.dir, cle: 'sphc', lisse: [-0.12, 0.32], contour: '#2a4a1a', ep: 0.0045 };
function habillerSphB(racine, mats, R) { R = R || RENDU_SPH; /* la matiere B et le contour, sur les morceaux du modele (apres sa mise a l'echelle : l'epaisseur du contour est en unites du jeu) */
  racine.updateMatrixWorld(true); const v = new T.Vector3(), L = []; racine.traverse((o) => { if (o.isMesh && o.name !== 'contour-b' && mats.has(o.material)) L.push(o); });
  L.forEach((o) => { matiereB(o.material, R); const k = new T.Mesh(o.geometry, contourB(R.ep / o.getWorldScale(v).x, false, R.contour)); k.name = 'contour-b'; o.add(k); }); }
const SPH = { cle: null, g: null, modele: null, halo: null, parts: [], t: 0, prec: performance.now(), charge: {}, suivi: null };
const texHaloSph = () => TEX_HALO_COFFRE || (TEX_HALO_COFFRE = texCanvas(64, (c2, n) => { const r = c2.createRadialGradient(n / 2, n / 2, 0, n / 2, n / 2, n / 2); r.addColorStop(0, 'rgba(255,255,255,0.9)'); r.addColorStop(0.35, 'rgba(255,255,255,0.35)'); r.addColorStop(1, 'rgba(255,255,255,0)'); c2.fillStyle = r; c2.fillRect(0, 0, n, n); }));
function chargerSphere(cle) {
  const S = SPHERES_RUNIQUES[cle]; if (!S) return Promise.reject(new Error('sphere ' + cle));
  const f = daSph() === 'B' && S.fichierB ? S.fichierB : daSph() === 'C' && S.fichierC ? S.fichierC : S.fichier;
  if (!SPH.charge[f]) SPH.charge[f] = chargerGlb('assets/modeles/jeu/' + f + '?v=' + VERSION_MODELES).catch((e) => { delete SPH.charge[f]; throw e; });
  return SPH.charge[f];
}
/* LA COUVEE ECLOSE (22/11/2026, « mets la grenouille dans la sphere, mais comme si la sphere avait eclos, genre le haut est ouvert et la grenouille dedans sur un
   support », Mathieu ; « nos epaules sont pas tres larges pour accueillir une petite grenouille ») : le haut de la sphere est casse en dents de scie
   (blender/sphere-eclore.py), le dedans est rempli d'un liquide vert lumineux, un nenuphar y flotte et la grenouille est assise dessus. Le tetard a eclos :
   c'est elle. */
const NIV_LIQUIDE = 0.02; /* (la surface du liquide, en unites du modele de la sphere : son centre est a 0, son rayon a 0,5) */
function garnirCouvee(m) {
  const liq = new T.Mesh(new T.CircleGeometry(0.39, 40), new T.MeshBasicMaterial({ color: '#b4ff3c', transparent: true, opacity: 0.9 }));
  liq.rotation.x = -Math.PI / 2; liq.position.y = NIV_LIQUIDE; m.add(liq);
  const reflet = new T.Mesh(new T.RingGeometry(0.3, 0.385, 40), new T.MeshBasicMaterial({ color: '#efffb8', transparent: true, opacity: 0.45, depthWrite: false }));
  reflet.rotation.x = -Math.PI / 2; reflet.position.y = NIV_LIQUIDE + 0.004; m.add(reflet); /* (un liseré clair au bord, comme une surface d'eau) */
  const pad = new T.Mesh(new T.CylinderGeometry(0.2, 0.21, 0.025, 28, 1, false, 0.35, Math.PI * 2 - 0.7), new T.MeshToonMaterial({ color: '#3f8f2a', gradientMap: grad }));
  pad.position.y = NIV_LIQUIDE + 0.012; m.add(pad); /* (le nenuphar, avec son encoche) */
  const veines = new T.Mesh(new T.CircleGeometry(0.17, 28, -Math.PI / 2 + 0.35, Math.PI * 2 - 0.7), new T.MeshToonMaterial({ color: '#5cb83a', gradientMap: grad }));
  veines.rotation.x = -Math.PI / 2; veines.rotation.z = 0; veines.position.y = NIV_LIQUIDE + 0.026; m.add(veines);
}
async function porterSphere(cle) { /* montre (ou retire, cle = null) la sphere qui suit le perso */
  if (SPH.g) { scene.remove(SPH.g); SPH.g = null; SPH.parts.forEach((p) => scene.remove(p.s)); SPH.parts = []; } SPH.cle = cle || null; SPH.suivi = null; porterGrenouille(!!(SPHERES_RUNIQUES[cle] && SPHERES_RUNIQUES[cle].grenouille)).catch(() => {}); if (!cle) return;
  const S = SPHERES_RUNIQUES[cle], src = await chargerSphere(cle); if (SPH.cle !== cle) return;
  const g = new T.Group(), m = src.clone(true), dedans = S.grenouille === 'dedans', dessus = S.grenouille === 'dessus', da = daSph(), B = (da === 'B' && !!S.fichierB) || (da === 'C' && !!S.fichierC), mats = new Set();
  m.traverse((o) => { if (!o.isMesh) return; const map = o.material.map; if (map) { map.encoding = T.LinearEncoding; map.needsUpdate = true; } o.material = new T.MeshToonMaterial({ color: '#ffffff', map: map || null, gradientMap: grad, emissive: '#ffffff', emissiveMap: map || null, emissiveIntensity: B ? 0.22 : 0.38, side: dedans ? T.DoubleSide : T.FrontSide }); mats.add(o.material); o.castShadow = true; }); /* (une lueur propre : c'est un objet magique ; la Couvee ouverte montre aussi son dedans) */
  m.scale.setScalar(S.taille); g.add(m); if (B) habillerSphB(g, mats, da === 'C' ? RENDU_SPH_C : RENDU_SPH); if (sansTraitVivant()) sansFaceArriere(g); /* (25/12/2026, « plus de contour noir partout », Mathieu) */
  if (dedans) garnirCouvee(m);
  if (dessus) m.add(new T.Mesh(new T.SphereGeometry(0.435, 32, 24), new T.MeshBasicMaterial({ color: '#b4ff3c', transparent: true, opacity: 0.42, depthWrite: false }))); /* (la sphère fermee : sa poche de liquide vert vif, la grenouille assise sur le dessus) */
  const plus = { transparent: true, depthWrite: false, blending: T.AdditiveBlending };
  const halo = new T.Sprite(new T.SpriteMaterial(Object.assign({ map: texHaloSph(), color: S.couleur, opacity: 0.55 }, plus))); halo.scale.setScalar(dedans ? 1.25 : 1.35); g.add(halo);
  SPH.parts = []; for (let i = 0; i < 7; i++) { const p = new T.Sprite(new T.SpriteMaterial(Object.assign({ map: texHaloSph(), color: S.part, opacity: 0 }, plus))); p.scale.setScalar(0.1); scene.add(p); SPH.parts.push({ s: p, vie: Math.random() * 1.2, d: 1.2, v: new T.Vector3() }); }
  scene.add(g); SPH.g = g; SPH.modele = m; SPH.halo = halo; SPH.dedans = dedans; SPH.dessus = dessus; SPH.taille = S.taille; accrocherGrenouille();
}
function coteLibre() { /* le cote du perso qui ne tient pas l'arc du Cra (1 ou -1, dans son repere) */
  const arc = paysanMesh.getObjectByName('arc'); if (!arc) return 1;
  const c = new T.Box3().setFromObject(arc).getCenter(new T.Vector3()); paysanMesh.worldToLocal(c); return c.x > 0 ? -1 : 1;
}
function animerSphere(dt) {
  const g = SPH.g; if (!g || !paysanMesh) { SPH.parts.forEach((p) => { p.s.visible = false; }); return; } SPH.t += dt; const t = SPH.t, P = paysanMesh.position;
  g.visible = paysanMesh.visible !== false || [window.IOP2, window.CRA2, window.OSA2, window.RATON2, window.ENU2, window.SACRI2].some((x) => x && x.visible && x.parent);   /* (14/12/2026, « sur les nouveaux persos, les reliques ne sont pas visibles en jeu », Mathieu : le perso refait cache l'ancien, pas sa relique) */
  if (SPH.cote == null || SPH.coteDe !== paysanMesh) { SPH.cote = coteLibre(); SPH.coteDe = paysanMesh; }
  const th = paysanMesh.rotation.y, x = SPH.cote * 0.8, z = -0.35, h = (paysanMesh.userData.hanche || 0.5) + 1.35; /* (a cote de l'epaule, un peu en arriere) */
  const cible = new T.Vector3(P.x + x * Math.cos(th) + z * Math.sin(th), P.y + h, P.z - x * Math.sin(th) + z * Math.cos(th));
  if (!SPH.suivi) SPH.suivi = cible.clone(); else SPH.suivi.lerp(cible, 1 - Math.exp(-dt * 4)); /* (elle le rattrape en douceur) */
  g.position.copy(SPH.suivi); g.position.y += Math.sin(t * 2.3) * 0.06;
  g.rotation.z = Math.sin(t * 1.3) * (SPH.dedans ? 0.06 : 0.1); g.rotation.x = Math.sin(t * 1.1 + 1) * (SPH.dedans ? 0.05 : 0.08); /* (elle se balance) */
  if (SPHERES_RUNIQUES[SPH.cle] && SPHERES_RUNIQUES[SPH.cle].fixe) { const d = th - SPH.modele.rotation.y; SPH.modele.rotation.y += Math.atan2(Math.sin(d), Math.cos(d)) * Math.min(1, dt * 5); } /* (les spheres du palier 12 regardent du meme cote que le perso, 24/12/2026) */
  else if (!SPH.dedans && !SPH.dessus) SPH.modele.rotation.y += dt * 0.8; /* (les anneaux de la Marees tournent ; la Couvee ouverte reste droite) */
  SPH.halo.material.opacity = (SPH.dedans ? 0.25 : 0.45) + 0.12 * Math.sin(t * 3);
  SPH.parts.forEach((p) => { p.vie -= dt; if (p.vie <= 0) { p.vie = p.d = 0.8 + Math.random() * 0.7; p.s.position.copy(g.position).add(new T.Vector3((Math.random() - 0.5) * 0.25, SPH.dedans ? 0.05 : (Math.random() - 0.5) * 0.2, (Math.random() - 0.5) * 0.25));
      p.v.set((Math.random() - 0.5) * 0.25, SPH.cle === 'marees' ? -0.35 - Math.random() * 0.3 : 0.25 + Math.random() * 0.3, (Math.random() - 0.5) * 0.25); } /* (des gouttes qui tombent, ou des bulles qui montent du liquide) */
    p.s.position.addScaledVector(p.v, dt); const k = Math.max(0, p.vie / p.d); p.s.material.opacity = 0.9 * Math.sin(k * Math.PI); p.s.visible = g.visible; });
}
/* LA GRENOUILLE DE LA COUVEE (22/11/2026, « il ressemblera a quoi le tetard sur notre epaule ? j'aurais plutot vu une jeune petite grenouille mignonne mais un peu
   rebelle », puis au formulaire « 1. Le petit punk », Mathieu : crete de roseaux, croc, cicatrice, regard blase, rune verte sur l'epaule). D'abord sur l'epaule, trop
   etroite (« nos epaules sont pas tres larges ») : elle est maintenant assise sur le nenuphar de la sphere eclose, regarde dans le sens du perso et autour d'elle,
   respire, et crache une bulle verte : en combat sur le monstre le plus proche, une par seconde (son effet viendra avec l'emplacement Relique : 15 % des degats du
   perso), sinon devant elle de temps en temps. Modele : Rodin d'apres maquettes/spheres-runiques/grenouille/g1-punk-face-net.png, blender/sphere-ia-preparer.py */
const GREN = { g: null, corps: null, charge: null, oui: false, t: 0, crache: 2, squash: 0, vise: 0, viseT: 0, bulles: [], fx: [] };
const HAUT_GREN = 0.8, ROT_GREN = 0, TAILLE_GREN = 0.3; /* (HAUT_GREN : sa hauteur dans son groupe ; TAILLE_GREN : 30 cm en jeu, assise dans la sphere ; ROT_GREN : de quel cote le modele regarde) */
async function porterGrenouille(oui) {
  if (GREN.g) { if (GREN.g.parent) GREN.g.parent.remove(GREN.g); GREN.g = null; } GREN.oui = !!oui; if (!oui) return;
  const da = daSph(), B = da !== 'A', f = 'grenouille-couvee' + (da === 'A' ? '' : '-' + da.toLowerCase()) + '.glb'; GREN.chargeDe = GREN.chargeDe || {};
  if (!GREN.chargeDe[f]) GREN.chargeDe[f] = chargerGlb('assets/modeles/jeu/' + f + '?v=' + VERSION_MODELES).catch((e) => { delete GREN.chargeDe[f]; throw e; });
  const src = await GREN.chargeDe[f]; if (!GREN.oui || GREN.g) return; const mats = new Set();
  const m = src.clone(true); m.traverse((o) => { if (!o.isMesh) return; const map = o.material.map; if (map) { map.encoding = T.LinearEncoding; map.needsUpdate = true; } o.material = new T.MeshToonMaterial({ color: '#ffffff', map: map || null, gradientMap: grad }); mats.add(o.material); o.castShadow = true; });
  const b = new T.Box3().setFromObject(m), s = HAUT_GREN / Math.max(0.001, b.max.y - b.min.y); m.scale.setScalar(s); m.position.y = -b.min.y * s; m.rotation.y = ROT_GREN; /* (les pattes posees sur le nenuphar) */
  const g = new T.Group(), corps = new T.Group(); corps.rotation.order = 'YXZ'; corps.add(m); /* (YXZ : elle se penche vers ou elle regarde) */ g.add(corps); g.scale.setScalar(TAILLE_GREN / HAUT_GREN); if (B) habillerSphB(g, mats, da === 'C' ? RENDU_SPH_C : RENDU_SPH); if (sansTraitVivant()) sansFaceArriere(g); GREN.g = g; GREN.corps = corps; accrocherGrenouille();
}
function accrocherGrenouille() { /* sur le nenuphar de la Couvee eclose (la grenouille et la sphere se chargent chacune de leur cote : la premiere arrivee attend l'autre) */
  if (!GREN.g || !SPH.g || !(SPH.dedans || SPH.dessus) || GREN.g.parent === SPH.g) return;
  SPH.g.add(GREN.g); GREN.g.position.set(0, SPH.dessus ? 0.47 * SPH.taille : (NIV_LIQUIDE + 0.025) * SPH.taille, 0); /* (dessus : sur les bouts de la cage) */
}
/* SON ATTAQUE (22/11/2026, par Discord : « pour la petite grenouille qu'on vient de faire, refais son attaque visuellement », Mathieu) : elle se ramasse (0,14 s),
   puis se detend en avant en crachant, la tete basculee vers sa cible. Puis « refais le projectile, il est trop rond, trop flashy pour etre un crachat » : une
   glaire etiree dans le sens du vol (une goutte allongee, une queue de bave et deux petits paquets qui suivent), d'un vert vase, presque sans lueur, cerclee de
   vert tres fonce ; elle se deforme en vol sur un petit arc et laisse tomber quelques gouttes ; a l'impact, un petit paquet de bave qui s'ecrase, des gouttes
   qui retombent et une tache de bave au sol qui seche en 1,6 s. Toujours sans degats (l'effet viendra avec l'emplacement Relique) */
const CRACHAT = { prepa: 0.14, geo: null, cone: null, mat: null, matF: null, matR: null, contour: null, texGoutte: null, texTache: null };
function cibleCrachat() { /* le monstre le plus proche (en combat, a la portee du Cra), sinon un point au sol devant elle ; null en combat sans cible */
  const dep = GREN.corps.localToWorld(new T.Vector3(0, HAUT_GREN * 0.55, HAUT_GREN * 0.35)); let fin = null, sol = 0, mo = null;
  if (combat && combat.monstres) { let best = STATS_CLASSE.cra.portee; /* (la portee du Cra, 5 cases : « mets-lui la meme portee d'attaque que le Cra », Mathieu, 22/11/2026) */ combat.monstres.forEach((o) => { if (o.etat !== 'actif') return; const d = Math.hypot(o.x - dep.x, o.z - dep.z); if (d < best) { best = d; mo = o; fin = new T.Vector3(o.x, o.m.position.y + (o.haut || 1) * 0.45, o.z); sol = o.m.position.y; } }); }
  if (!fin) { if (combat) return null; fin = GREN.corps.localToWorld(new T.Vector3(0, 0, 2.4 * HAUT_GREN / TAILLE_GREN)); fin.y = sol = (paysanMesh ? paysanMesh.position.y : 0) + 0.03; }
  return { dep, fin, sol, mo };
}
function crachatGrenouille() { /* elle se ramasse : le crachat part au bout de CRACHAT.prepa (animerGrenouille) */
  const g = GREN.g; if (!g || !g.parent || GREN.tir) return; g.updateMatrixWorld(true); const C = cibleCrachat(); if (!C) return;
  const loc = g.worldToLocal(C.fin.clone()); GREN.vise = Math.atan2(loc.x, loc.z); GREN.viseT = 1; GREN.tir = { t: 0, lance: false };
}
function preparerCrachat() {
  if (CRACHAT.geo) return; CRACHAT.geo = new T.SphereGeometry(1, 16, 12); CRACHAT.cone = new T.ConeGeometry(0.55, 1.6, 10); CRACHAT.cone.rotateX(-Math.PI / 2); /* (la queue pointe vers l'arriere) */
  CRACHAT.mat = new T.MeshToonMaterial({ color: '#6f9f2c', emissive: '#22400a', emissiveIntensity: 0.25, gradientMap: grad, transparent: true, opacity: 0.94 });
  CRACHAT.matF = new T.MeshToonMaterial({ color: '#577f22', gradientMap: grad, transparent: true, opacity: 0.9 });
  CRACHAT.matR = new T.MeshBasicMaterial({ color: '#e4f2c0', transparent: true, opacity: 0.6 });
  CRACHAT.contour = typeof contourB === 'function' && !SANS_TRAIT_DECOR ? contourB(0.09, false, '#22380f') : null;
  CRACHAT.texGoutte = texCanvas(32, (c2, n) => { const g2 = c2.createRadialGradient(n * 0.42, n * 0.38, 1, n / 2, n / 2, n / 2 - 1); g2.addColorStop(0, '#c9e08a'); g2.addColorStop(0.55, '#6f9f2c'); g2.addColorStop(1, '#2f4f10'); c2.fillStyle = g2; c2.beginPath(); c2.arc(n / 2, n / 2, n / 2 - 1, 0, Math.PI * 2); c2.fill(); });
  CRACHAT.texTache = texCanvas(64, (c2, n) => { let x = 7; const h = () => { x = (x * 16807) % 2147483647; return (x - 1) / 2147483646; }; /* (toujours la meme tache) */
    c2.fillStyle = '#4f7a1c'; c2.beginPath(); c2.arc(n / 2, n / 2, n * 0.27, 0, Math.PI * 2); c2.fill();
    for (let i = 0; i < 9; i++) { const a = h() * Math.PI * 2, r = n * (0.22 + h() * 0.18), t = n * (0.04 + h() * 0.07); c2.beginPath(); c2.arc(n / 2 + Math.cos(a) * r, n / 2 + Math.sin(a) * r, t, 0, Math.PI * 2); c2.fill(); }
    const g2 = c2.createRadialGradient(n * 0.45, n * 0.45, 1, n / 2, n / 2, n * 0.26); g2.addColorStop(0, 'rgba(201,224,138,0.55)'); g2.addColorStop(1, 'rgba(201,224,138,0)'); c2.fillStyle = g2; c2.beginPath(); c2.arc(n / 2, n / 2, n * 0.26, 0, Math.PI * 2); c2.fill(); });
}
function lancerCrachat() {
  GREN.g.updateMatrixWorld(true); const C = cibleCrachat(); if (!C) return; preparerCrachat();
  const b = new T.Group(), corps = new T.Group(); b.add(corps);
  const tete = new T.Mesh(CRACHAT.geo, CRACHAT.mat); tete.scale.set(0.85, 0.75, 1.25); corps.add(tete);
  if (CRACHAT.contour) { const k = new T.Mesh(CRACHAT.geo, CRACHAT.contour); k.scale.copy(tete.scale); corps.add(k); }
  const queue = new T.Mesh(CRACHAT.cone, CRACHAT.matF); queue.position.z = -1.35; queue.scale.set(0.9, 0.7, 1); corps.add(queue);
  [[0.38, 0.12, -0.05, -2.5], [0.24, -0.1, 0.06, -3.2]].forEach(([s, x, y, z]) => { const p = new T.Mesh(CRACHAT.geo, CRACHAT.matF); p.scale.setScalar(s); p.position.set(x, y, z); corps.add(p); }); /* (deux petits paquets de bave qui suivent) */
  const r = new T.Mesh(CRACHAT.geo, CRACHAT.matR); r.scale.set(0.16, 0.1, 0.32); r.position.set(-0.32, 0.5, 0.3); corps.add(r); /* (un reflet discret) */
  b.scale.setScalar(0.075); b.position.copy(C.dep); scene.add(b);
  GREN.bulles.push({ b, corps, mo: C.mo, dep: C.dep, fin: C.fin, sol: C.sol, t: 0, d: Math.max(0.3, Math.min(0.6, C.dep.distanceTo(C.fin) / 10)), trace: 0.05 });
}
function goutteCrachat(p, v, vie, taille, grav) { /* une goutte de bave (sprite) : celles qui tombent en vol et celles de l'impact */
  preparerCrachat(); const s = new T.Sprite(new T.SpriteMaterial({ map: CRACHAT.texGoutte, transparent: true, depthWrite: false }));
  s.position.copy(p); s.scale.setScalar(taille); scene.add(s); GREN.fx.push({ s, v: v.clone(), t: 0, d: vie, taille, grav: grav || 0 });
}
function eclaboussureCrachat(C) { /* l'impact : un paquet de bave qui s'ecrase, des gouttes qui retombent, une tache au sol qui seche */
  const e = new T.Sprite(new T.SpriteMaterial({ map: CRACHAT.texTache, transparent: true, depthWrite: false })); e.position.copy(C.fin); e.scale.setScalar(0.12); scene.add(e);
  GREN.fx.push({ s: e, v: new T.Vector3(), t: 0, d: 0.18, taille: 0.12, grandit: 0.38, grav: 0 });
  for (let i = 0; i < 7; i++) { const a = (i / 7) * Math.PI * 2 + Math.random() * 0.5; goutteCrachat(C.fin, new T.Vector3(Math.cos(a) * (0.7 + Math.random() * 0.8), 1 + Math.random() * 1.2, Math.sin(a) * (0.7 + Math.random() * 0.8)), 0.4 + Math.random() * 0.2, 0.045 + Math.random() * 0.035, 8); }
  const ta = new T.Mesh(new T.PlaneGeometry(1, 1), new T.MeshBasicMaterial({ map: CRACHAT.texTache, transparent: true, opacity: 0.85, depthWrite: false }));
  ta.rotation.set(-Math.PI / 2, 0, Math.random() * Math.PI * 2); ta.position.set(C.fin.x, C.sol + 0.025, C.fin.z); ta.scale.setScalar(0.1); scene.add(ta);
  GREN.fx.push({ s: ta, v: new T.Vector3(), t: 0, d: 1.6, taille: 0.1, tache: 0.5, grav: 0 });
}
function animerGrenouille(dt) {
  GREN.fx = (GREN.fx || []).filter((f) => { f.t += dt; const k = f.t / f.d; if (k >= 1) { scene.remove(f.s); f.s.material.dispose(); if (f.tache) f.s.geometry.dispose(); return false; }
    if (f.grav) f.v.y -= f.grav * dt; f.s.position.addScaledVector(f.v, dt);
    if (f.tache) { f.s.scale.setScalar(f.taille + f.tache * Math.min(1, f.t / 0.12)); f.s.material.opacity = k < 0.55 ? 0.85 : 0.85 * (1 - (k - 0.55) / 0.45); return true; } /* (la tache s'etale vite, reste, puis seche) */
    if (f.grandit) f.s.scale.setScalar(f.taille + f.grandit * Math.sqrt(k)); else f.s.scale.setScalar(f.taille * (1 - 0.4 * k));
    f.s.material.opacity = 1 - k * k; return true; });
  GREN.bulles = GREN.bulles.filter((b) => { b.t += dt; const k = Math.min(1, b.t / b.d), av = b.b.position.clone();
    if (b.mo && b.mo.etat === 'actif') { b.fin.set(b.mo.x, b.mo.m.position.y + (b.mo.haut || 1) * 0.45, b.mo.z); b.sol = b.mo.m.position.y; } /* (il suit sa cible) */
    b.b.position.lerpVectors(b.dep, b.fin, k); b.b.position.y += Math.sin(k * Math.PI) * Math.min(0.9, 0.25 + b.dep.distanceTo(b.fin) * 0.12); /* (un petit arc) */
    if (b.b.position.distanceToSquared(av) > 1e-8) b.b.lookAt(b.b.position.clone().multiplyScalar(2).sub(av)); /* (etiree dans le sens du vol) */
    const w1 = Math.sin(b.t * 29), w2 = Math.sin(b.t * 17 + 1); b.corps.scale.set(1 + 0.12 * w1, 1 - 0.1 * w1, 1 + 0.15 * w2); /* (elle se deforme) */
    b.trace -= dt; if (b.trace <= 0 && k < 0.9) { b.trace = 0.07; goutteCrachat(b.b.position, new T.Vector3(0, -0.2, 0), 0.4, 0.035, 5); } /* (quelques gouttes qui tombent) */
    if (k < 1) return true; toucherCrachat(b); eclaboussureCrachat(b); scene.remove(b.b); return false; });
  if (!GREN.g || !paysanMesh) return; if (GREN.g.parent !== SPH.g) accrocherGrenouille(); if (!GREN.g.parent) return;
  GREN.g.rotation.y = paysanMesh.rotation.y; /* (elle regarde dans le sens du perso) */
  GREN.t += dt; const t = GREN.t, c = GREN.corps; GREN.viseT = Math.max(0, GREN.viseT - dt);
  let sx = 1, sy = 1 + 0.04 * Math.sin(t * 3.1), pench = 0; /* (elle respire) */
  if (GREN.tir) { const T0 = GREN.tir.t += dt, P = CRACHAT.prepa;
    if (T0 < P) { const k = T0 / P; sx = 1 + 0.16 * k; sy = 1 - 0.2 * k; pench = -0.12 * k; } /* (elle se ramasse, un peu en arriere) */
    else { if (!GREN.tir.lance) { GREN.tir.lance = true; lancerCrachat(); } const k = Math.min(1, (T0 - P) / 0.32), e = Math.sin(k * Math.PI);
      sx = 1 - 0.1 * e; sy = 1 + 0.18 * e; pench = 0.42 * e; if (k >= 1) GREN.tir = null; } } /* (elle se detend en avant en crachant, puis revient) */
  c.scale.set(sx, sy, sx); c.rotation.x = pench;
  const regard = GREN.viseT > 0 ? GREN.vise : Math.sin(t * 0.45) * 0.5 + Math.sin(t * 1.7) * 0.08; c.rotation.y += (regard - c.rotation.y) * Math.min(1, dt * (GREN.viseT > 0 ? 14 : 8)); /* (elle regarde autour d'elle, ou sa cible) */
  GREN.crache -= dt; if (GREN.crache <= 0) { GREN.crache = combat ? (typeof statsPerso === 'function' ? statsPerso().cadence : 1) : 3 + Math.random() * 2; crachatGrenouille(); } /* (en combat, au rythme des coups de son porteur : « elle reprend la vitesse d'attaque du porteur », Mathieu, 22/11/2026) */
}
/* LES EFFETS DES SPHERES (22/11/2026, « 20 % des degats et elle reprend la vitesse d'attaque du porteur ; la sphere d'eau, au final, pour les cac reduit une
   attaque toutes les 8 secondes, et a distance 12 secondes », Mathieu). Version dev : ils marchent quand la sphere est portee dans le mode test, en attendant
   l'emplacement Relique de la fiche du perso.
   - Couvee : chaque crachat qui touche un monstre lui fait 20 % des degats d'un coup du perso (« Grenouille de la Couvee » dans le detail des degats) ; le crachat
     suit sa cible en vol.
   - Marees : une bulle d'eau entoure le perso ; elle absorbe entierement le prochain coup recu, eclate, puis se reforme au bout de 8 s pour le Iop (au corps a
     corps), 12 s pour le Cra et l'Osamodas. Pleine au debut de chaque combat. */
const EFFETS_SPH = { couvee: { part: 0.2 }, marees: { cac: 8, distance: 12 } };
const spherePortee = (cle) => !!(sphereVoulue() === cle && SPH.cle === cle && SPH.g); /* (la relique portee, ou celle du mode test) */
const delaiBulle = () => (classeDe() === 'iop' ? EFFETS_SPH.marees.cac : EFFETS_SPH.marees.distance);
const BULLE_MAR = { prete: true, charge: 0, combat: null, m: null, pop: null, n: 0 };
function meshBulle() { /* une bulle d'eau : transparente au centre, son bord bleu qui brille (le bord est calcule face a la camera) */
  const mat = new T.ShaderMaterial({ transparent: true, depthWrite: false, uniforms: { uC: { value: new T.Color('#6fe6ff') }, uA: { value: 1 } },
    vertexShader: 'varying vec3 vN; varying vec3 vV; void main() { vec4 mv = modelViewMatrix * vec4(position, 1.0); vN = normalize(normalMatrix * normal); vV = normalize(-mv.xyz); gl_Position = projectionMatrix * mv; }',
    fragmentShader: 'uniform vec3 uC; uniform float uA; varying vec3 vN; varying vec3 vV; void main() { float f = pow(1.0 - abs(dot(vN, vV)), 2.2); gl_FragColor = vec4(mix(uC, vec3(1.0), f * 0.35), (0.07 + 0.7 * f) * uA); }' });
  const g = new T.Group(), m = new T.Mesh(new T.SphereGeometry(1, 28, 20), mat); g.add(m);
  const r = new T.Sprite(new T.SpriteMaterial({ map: texHaloSph(), color: '#ffffff', transparent: true, depthWrite: false, opacity: 0.55 })); r.scale.setScalar(0.35); r.position.set(-0.45, 0.5, 0.55); g.add(r); /* (un reflet) */
  g.userData.mat = mat; g.userData.reflet = r; return g;
}
function eclaterBulle() { /* elle absorbe le coup : elle grossit, s'efface, des gouttes partent */
  const B = BULLE_MAR.m; if (!B) return; B.visible = false; const p = B.position.clone();
  const e = meshBulle(); e.position.copy(p); e.scale.copy(B.scale); scene.add(e); BULLE_MAR.pop = { g: e, t: 0 };
  preparerCrachat(); for (let i = 0; i < 10; i++) { const a = i / 10 * Math.PI * 2, s = new T.Sprite(new T.SpriteMaterial({ map: texHaloSph(), color: '#9ff2ff', transparent: true, depthWrite: false }));
    s.position.copy(p).add(new T.Vector3(Math.cos(a) * 0.8, (Math.random() - 0.3) * 0.8, Math.sin(a) * 0.8)); s.scale.setScalar(0.12); scene.add(s); GREN.fx.push({ s, v: new T.Vector3(Math.cos(a) * 1.6, 1 + Math.random(), Math.sin(a) * 1.6), t: 0, d: 0.5, taille: 0.12, grav: 6 }); }
  const q = paysanMesh.position.clone(); q.y += 1.7; chiffre('Bulle !', q, 'perso'); son('boire');
}
function animerBulle(dt) {
  if (BULLE_MAR.pop) { const P = BULLE_MAR.pop; P.t += dt; const k = P.t / 0.28; P.g.scale.multiplyScalar(1 + dt * 1.6); P.g.userData.mat.uniforms.uA.value = Math.max(0, 1 - k); P.g.userData.reflet.material.opacity = Math.max(0, 0.55 * (1 - k)); if (k >= 1) { scene.remove(P.g); BULLE_MAR.pop = null; } }
  const actif = spherePortee('marees') && combat && !combat.fin && paysanMesh;
  if (!actif) { if (BULLE_MAR.m) BULLE_MAR.m.visible = false; return; }
  if (BULLE_MAR.combat !== combat) { BULLE_MAR.combat = combat; BULLE_MAR.prete = true; BULLE_MAR.charge = 0; } /* (pleine au debut de chaque combat) */
  if (!BULLE_MAR.prete) { BULLE_MAR.charge += dt; if (BULLE_MAR.charge >= delaiBulle()) { BULLE_MAR.prete = true; BULLE_MAR.charge = 0; BULLE_MAR.nait = 0; } }
  if (!BULLE_MAR.m) { BULLE_MAR.m = meshBulle(); scene.add(BULLE_MAR.m); }
  const B = BULLE_MAR.m, h = paysanMesh.userData.hanche || 0.5; B.visible = BULLE_MAR.prete && paysanMesh.visible !== false;
  if (B.visible) { BULLE_MAR.nait = Math.min(1, (BULLE_MAR.nait == null ? 1 : BULLE_MAR.nait) + dt * 4); const t = performance.now() / 1000, s = 0.95 * (0.4 + 0.6 * BULLE_MAR.nait);
    B.position.set(paysanMesh.position.x, paysanMesh.position.y + h + 0.35, paysanMesh.position.z); B.scale.set(s * (1 + 0.03 * Math.sin(t * 3.3)), s * (1.05 + 0.03 * Math.sin(t * 2.7 + 1)), s * (1 + 0.03 * Math.sin(t * 3.1 + 2))); } /* (elle se forme en 0,25 s, puis ondule) */
}
const blesserPersoSph = blesserPerso; blesserPerso = function (n, mo) { /* la bulle de la Marees prend le coup a sa place */
  if (combat && !combat.fin && combat.deroute == null && !(combat.invincible > 0) && !(paysanMesh && paysanMesh.userData.enVol) && spherePortee('marees') && BULLE_MAR.prete && BULLE_MAR.combat === combat) {
    BULLE_MAR.prete = false; BULLE_MAR.charge = 0; BULLE_MAR.n++; eclaterBulle(); return; }
  return blesserPersoSph(n, mo);
};
function toucherCrachat(b) { /* le crachat arrive sur son monstre : 20 % des degats d'un coup du perso */
  if (!b.mo || !combat || combat.fin || b.mo.etat !== 'actif' || !spherePortee('couvee')) return;
  const n = Math.max(1, Math.round(EFFETS_SPH.couvee.part * statsPerso().deg)), p0 = SRC_DEG; SRC_DEG = 'Grenouille de la Couvée'; blesser(b.mo, n, false, 'sphere'); SRC_DEG = p0;
}
/* LA RELIQUE (22/11/2026, « ok ! », Mathieu, a « je fais l'emplacement Relique dans la fiche du perso ? ») : un 8e emplacement, a part de l'equipement (ni stats,
   ni panoplie, ni revente, ni forgemagie : les pieces n'en savent rien) : S_.reliques (les spheres gagnees) et S_.relique (celle qui est portee). Une case ronde
   « Relique » dans la fiche du perso, a droite de l'arme, ouvre le choix. Visible seulement dans le mode test, ou pour un joueur qui a deja une sphere (version
   dev : personne pour l'instant). Icones : rendues depuis les modeles du jeu (blender/icone-glb.py), la grenouille posee dans la Couvee. */
const INFOS_RELIQUES = { marees: { boss: 'le Mâchefange, vague 110', effet: () => 'Une bulle d\'eau t\'entoure et absorbe entièrement le prochain coup reçu, puis se reforme ' + EFFETS_SPH.marees.cac + ' s après au corps à corps (Iop), ' + EFFETS_SPH.marees.distance + ' s à distance (Cra, Osamodas).' },
  couvee: { boss: 'la Mère Crapustule, vague 105', effet: () => 'Une petite grenouille crache sur le monstre le plus proche, à la portée du Cra : ' + Math.round(EFFETS_SPH.couvee.part * 100) + ' % des dégâts de tes coups, à ta vitesse d\'attaque.' } };
const reliquesDe = () => ((typeof S_ !== 'undefined' && S_ && S_.reliques) || []).filter((c) => SPHERES_RUNIQUES[c]);
const reliqueVisible = () => (typeof SORTIE_P11 !== 'undefined' && SORTIE_P11) || (typeof MODE_TEST !== 'undefined' && MODE_TEST) || reliquesDe().length > 0; /* (30/11/2026, « visible pour tous », Mathieu, au formulaire : avant, elle n'apparaissait qu'au premier drop) */
const sphereVoulue = () => (typeof MODE_TEST !== 'undefined' && MODE_TEST && ETAT_TEST.sphere) || (typeof S_ !== 'undefined' && S_ && S_.relique && reliquesDe().includes(S_.relique) ? S_.relique : null);
function htmlCaseRelique() { const c = S_.relique && reliquesDe().includes(S_.relique) ? S_.relique : null;
  return '<div class="fp-relique"><button class="fp-slot relique' + (c ? '' : ' vide') + '" data-relique data-info="' + (c ? SPHERES_RUNIQUES[c].nom : 'Relique : vide') + '">' + (c ? '<img src="assets/icones/relique-' + c + '.png?v=' + VERSION_MODELES + '" alt="">' : '<span>Relique</span>') +
    (relNeuves().length && !c ? '<i class="fp-neuve">Nouveau</i>' : reliquesDe().length && !c ? '<i class="fp-n">!</i>' : '') + '<small>Relique</small></button></div>'; }
function ouvrirReliques() {
  const L = reliquesDe(), porte = S_.relique, neuves = relNeuves();
  const carte = (c) => '<div class="art relique-art' + (c === porte ? ' portee' : '') + '"><span class="pic img"><img src="assets/icones/relique-' + c + '.png?v=' + VERSION_MODELES + '" alt=""></span><div><b>' + SPHERES_RUNIQUES[c].nom + (c === porte ? ' <span class="puce bonne">portée</span>' : neuves.includes(c) ? ' <span class="puce neuf">nouvelle</span>' : '') + '</b>' +
    '<div class="desc">' + INFOS_RELIQUES[c].effet() + '</div><div class="desc relique-src">Tombe sur ' + INFOS_RELIQUES[c].boss + ' : ' + Math.round(CHANCE_SPHERE * 100) + ' % de chance, ' + Math.round(CHANCE_SPHERE * DUR.leg * 100) + ' % en revanche difficile.</div></div><div class="act"><button class="btn ' + (c === porte ? 'discret' : 'kamas') + '" data-relique-porter="' + (c === porte ? '' : c) + '">' + (c === porte ? 'Retirer' : 'Porter') + '</button></div></div>';
  ouvrirModale('reliques', entete('La relique') + '<p class="hdv-aide">Une sphère runique se porte à part de ton équipement : pas de caractéristiques, mais un effet permanent en combat. Elle flotte à côté de toi. Une seule à la fois.</p>' +
    (L.length ? '' : '<p class="hdv-aide">Tu n\'as encore aucune sphère runique. Elles tombent sur les boss ' + (SPHERES_RUNIQUES.cire ? 'des paliers 11 et 12' : 'du palier 11') + ' :</p>') +
    Object.keys(SPHERES_RUNIQUES).filter((c) => INFOS_RELIQUES[c]).map((c) => L.includes(c) ? carte(c) : '<div class="art relique-art manque"><span class="pic img"><img src="assets/icones/relique-' + c + '.png?v=' + VERSION_MODELES + '" alt="" style="filter:grayscale(1) brightness(.8);opacity:.75"></span><div><b>' + SPHERES_RUNIQUES[c].nom + ' <span class="puce">à trouver</span></b>' +
      '<div class="desc">' + INFOS_RELIQUES[c].effet() + '</div><div class="desc relique-src">Tombe sur ' + INFOS_RELIQUES[c].boss + ' : ' + Math.round(CHANCE_SPHERE * 100) + ' % de chance, ' + Math.round(CHANCE_SPHERE * DUR.leg * 100) + ' % en revanche difficile.</div></div></div>').join('') + /* (30/11/2026 : celles qui manquent, grisees, avec ou les trouver) */
    '<div class="act-bas">' + (MODE_TEST ? '<small>Version dev (mode test)</small>' : '') + '<button class="btn discret" data-relique-retour>Retour à la fiche</button></div>');
  if (neuves.length) { S_.reliquesVues = Array.from(new Set((S_.reliquesVues || []).concat(L))); sauver(); } /* (vue : plus de « Nouveau » sur la case, 13/12/2026) */
}
const ouvrirPersoRel = ouvrirPerso; ouvrirPerso = function (sel) { ouvrirPersoRel(sel); /* la case Relique, a droite de l'arme */
  try { if (persoOnglet === 'equip' && reliqueVisible()) { const p = document.querySelector('#carte .fp-poupee'); if (p && !p.querySelector('.fp-relique')) p.insertAdjacentHTML('beforeend', htmlCaseRelique()); } } catch (e) { /* rien */ } };
document.addEventListener('click', (e) => {
  if (e.target.closest('[data-relique]')) { ouvrirReliques(); return; }
  if (e.target.closest('[data-relique-retour]')) { ouvrirPerso(); return; }
  const b = e.target.closest('[data-relique-porter]'); if (b) { if (combat) { toast('Pas pendant un combat.'); return; } const c = b.dataset.reliquePorter || null; S_.relique = c; sauver(); son('poser'); if (c) toast(SPHERES_RUNIQUES[c].nom + ' : elle te suit.', 'or'); ouvrirReliques(); return; }
  if (e.target.closest('[data-test-reliques]')) { S_.reliques = Array.from(new Set(reliquesDe().concat(Object.keys(SPHERES_RUNIQUES)))); sauver(); toast((SPHERES_RUNIQUES.cire ? 'Les quatre' : 'Les deux') + ' sphères runiques sont dans ta collection : fiche du perso, case Relique.', 'or'); }
});
(function boucleSphere(now) { const dt = Math.min(0.05, Math.max(0, (now - SPH.prec) / 1000)); SPH.prec = now; try { const v = sphereVoulue(); if (v !== SPH.voulu) { SPH.voulu = v; porterSphere(v).catch(() => {}); } } catch (e) { /* rien */ } /* (la sphere portee suit la relique, ou le choix du mode test) */ try { animerSphere(dt); } catch (e) { /* rien */ } try { animerGrenouille(dt); } catch (e) { /* rien */ } try { animerBulle(dt); } catch (e) { /* rien */ } requestAnimationFrame(boucleSphere); })(performance.now());
/* l'apercu du mode test (27b-arene-dev.js) */
document.addEventListener('click', (e) => { const d = e.target.closest('[data-test-sphere-da]'); if (d) { ETAT_TEST.sphDA = d.dataset.testSphereDa; if (ETAT_TEST.sphere) porterSphere(ETAT_TEST.sphere).catch(() => {}); if (typeof ouvrirModeTest === 'function' && modaleOuverte === 'mode-test') ouvrirModeTest(); return; } /* (la DA A ou B, 22/11/2026) */
  const b = e.target.closest('[data-test-sphere]'); if (!b) return; const c = b.dataset.testSphere;
  ETAT_TEST.sphere = c === 'aucune' || ETAT_TEST.sphere === c ? null : c; /* (la boucle la pose : sphereVoulue) */
  if (typeof ouvrirModeTest === 'function' && modaleOuverte === 'mode-test') ouvrirModeTest(); });

/* LA CHUTE DES SPHERES (22/11/2026, par Discord : « oui c'est bon et 4 % en difficile », Mathieu, sur 2 % proposes) : la Mere Crapustule lache la Sphere
   de la Couvee (a la 105, et a la 110 ou elle ouvre le combat), le Machefange la Sphere des Marees (110) ; 2 % comme les legendaires (la Prospection
   compte), 4 % en revanche difficile (DUR.leg). Ni sur l'ile des boss ni a l'Arene (le butin n'y tombe pas). Une sphere deja dans la collection ne
   retombe pas (une relique ne se revend pas, un double ne servirait a rien) */
const SPHERE_DU_BOSS = { mereCrapaude: 'couvee', crocoBoss: 'marees' }, CHANCE_SPHERE = 0.02;
function tomberSphere(mo) {
  const c = mo && SPHERE_DU_BOSS[mo.type]; if (!c || !combat || combat.genre === 'ile' || combat.arene || mo.invoque || reliquesDe().includes(c)) return;
  const pros = 1 + caracs().prospection / 100; if (Math.random() >= CHANCE_SPHERE * prosLeg(pros) * (combat.difficile ? DUR.leg : 1)) return; /* (le plafond des legendaires, 23/11/2026) */
  S_.reliques = reliquesDe().concat(c); const I = SPHERES_RUNIQUES[c]; compter('legendaires'); (combat.reliquesTombees || (combat.reliquesTombees = [])).push(c); /* (le bilan de fin la montre, 12/12/2026) */
  chiffre('✦ ' + I.nom, new T.Vector3(mo.x, mo.m.position.y + mo.haut + 0.6, mo.z), 'butin'); pouf(mo.x, mo.m.position.y, mo.z, 4, I.couleur); son('niveau');
  toast('✦ RELIQUE : ' + I.nom + ' ! Porte-la dans la fiche du perso, case Relique. ' + INFOS_RELIQUES[c].effet(), 'or'); rendreHaut(); sauver();
}
const butinSph = butin; butin = function (mo) { butinSph(mo); try { tomberSphere(mo); } catch (e) { /* rien */ } };

/* LA RELIQUE DANS LE BESTIAIRE ET LE BILAN (12/12/2026, « la relique doit apparaitre dans le bestiaire / panoplie », « quand on la drop on a pas de message ni
   d'affichage de l'item dans l'historique de fin », Mathieu) : une ligne dans le butin de la fiche du boss, une carte dans l'onglet Panoplies (palier 11), et
   une section « Relique » dans le bilan du combat ou elle est tombee (combat.reliquesTombees). Le toast seul se perdait sous l'ecran de fin.
   13/12/2026 : plus de section a part, la relique ouvre le butin, en tete comme les legendaires (23-fin-combat.js) */
const PALIER_SPHERE = { couvee: 10, marees: 10 }; /* (le palier 11, vagues 101 a 110) */
const pcSph = (x) => { const v = Math.min(1, x) * 100; return (v < 10 ? Math.round(v * 10) / 10 : Math.round(v)).toString().replace('.', ',') + ' %'; };
function chanceSphereTexte(long) { const p = CHANCE_SPHERE * prosLeg(1 + caracs().prospection / 100); return pcSph(p) + (long ? ' de chance' : '') + ', ' + pcSph(p * DUR.leg) + ' en revanche difficile'; }
const icoRelique = (c) => '<span class="pic img leg"><img src="assets/icones/relique-' + c + '.png?v=' + VERSION_MODELES + '" alt=""></span>';
function dropReliqueFiche(t) { const c = SPHERE_DU_BOSS[t]; if (!c || !SPHERES_RUNIQUES[c] || !reliqueVisible()) return '';
  return '<div class="bx-drop"><img src="assets/icones/relique-' + c + '.png?v=' + VERSION_MODELES + '" alt=""><span>✦ ' + SPHERES_RUNIQUES[c].nom + ' (relique) · ' + (reliquesDe().includes(c) ? 'déjà trouvée' : chanceSphereTexte()) + '</span></div>'; }
function reliquesPalier(P) { if (!reliqueVisible()) return '';
  return Object.keys(PALIER_SPHERE).filter((c) => PALIER_SPHERE[c] === P && INFOS_RELIQUES[c]).map((c) => { const eu = reliquesDe().includes(c);
    return '<div class="art' + (eu ? '' : ' pas-eu') + '">' + icoRelique(c) + '<div><b>✦ ' + SPHERES_RUNIQUES[c].nom + ' (relique)' + (eu ? ' <span class="puce bonne">✓ obtenue</span>' : '') + '</b><div class="desc">' + INFOS_RELIQUES[c].effet() + '</div>' +
      '<div class="desc">Tombe sur ' + INFOS_RELIQUES[c].boss + ' : ' + chanceSphereTexte(true) + '. Elle se porte dans la case Relique de la fiche du perso, à part de l\'équipement, et ne compte dans aucune panoplie.</div></div><div></div></div>'; }).join(''); }
function htmlReliquesTombees(c) { const L = ((c && c.reliquesTombees) || []).filter((k) => SPHERES_RUNIQUES[k]); if (!L.length) return '';
  return L.map((k) => '<div class="art butin leg">' + icoRelique(k) + '<div><b><span class="badge-butin leg">✦ Relique</span>' + SPHERES_RUNIQUES[k].nom + '</b><div class="desc">' + INFOS_RELIQUES[k].effet() + ' Porte-la dans la fiche du perso, case Relique.</div></div><div class="act"><button class="btn kamas" data-relique>Voir</button></div></div>').join(''); }

/* LA RELIQUE QUE PERSONNE NE VOIT (13/12/2026, « je viens de remarquer que j'avais une relique uniquement en ayant clique sur relique et ensuite porter,
   je ne savais meme pas que je l'avais drop, c'etait affiche nulle part », Mathieu) : tombee avant le bilan du 12/12, elle n'avait laisse qu'un toast cache sous
   l'ecran de fin, et dans la fiche un point orange de 13 px. Maintenant, chaque relique obtenue et pas encore portee compte UNE fois dans le chiffre du bouton
   Perso (S_.nouveaux, comme une piece neuve), y compris celles tombees avant ce jour (S_.reliquesSignalees, rattrapage au premier affichage) ; dans la fiche,
   la case Relique brille et porte « Nouveau » jusqu'a l'ouverture du choix des reliques (S_.reliquesVues) ; la carte de la relique y dit « nouvelle ».
   Une relique deja portee compte comme vue. */
const relNeuves = () => (typeof S_ !== 'undefined' && S_ ? reliquesDe().filter((c) => c !== S_.relique && !(S_.reliquesVues || []).includes(c)) : []);
function signalerReliques() { if (typeof S_ === 'undefined' || !S_) return; const L = reliquesDe(); if (!L.length) return;
  const V = S_.reliquesSignalees || (S_.reliquesSignalees = []); let n = 0;
  L.forEach((c) => { if (V.includes(c)) return; V.push(c); if (c === S_.relique) S_.reliquesVues = Array.from(new Set((S_.reliquesVues || []).concat(c))); else n++; });
  if (n) { S_.nouveaux = (S_.nouveaux || 0) + n; sauver(); } }
{ const rendreHautRel = rendreHaut; rendreHaut = function () { try { signalerReliques(); } catch (e) { /* rien */ } return rendreHautRel.apply(this, arguments); }; }
