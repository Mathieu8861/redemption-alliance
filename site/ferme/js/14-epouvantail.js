'use strict';
/* ===================== L'EPOUVANTAIL CHASSEUR =====================
   Niveau 3 : une arbalete sur l'epaule, il tire sur un Tofu qui picore depuis un moment (portee 8 cases, une fleche de la reserve par tir).
   Niveau 4 : il reagit vite et couvre toute l'ile. Niveau 5 : le PEPITO-TRON, le mini terminator du bot de Redemption : armure doree,
   visiere rouge, canon laser, pepites en orbite ; il couvre toute la ferme. Il ne s'occupe que des Tofus (et, au niveau 6, des voleurs de VSA) :
   plus des monstres des vagues depuis le 05/11/2026 (« au niveau 5 apparemment ca tape les mobs des vagues, retire ca », Mathieu). */
const DEG_PEPITO_VSA = 90; /* le niveau 6 : son laser sur les voleurs de VSA (14/10/2026) */
const pepitoTire = (k) => !(S_ && S_.pepito && S_.pepito[k] === false); /* les reglages du Pepito-Tron : 'champs' (les Tofus qui picorent), 'sauvage' (le Tofu sauvage) */
const EPOU = [null, null, null, { portee: 8 * S, delai: 3 * SEC, cadence: 3.5, deg: 40 }, { portee: 99, delai: 1 * SEC, cadence: 2.2, deg: 60 }, /* (« l'epouvantail tape pas les Tofus » : portee 8 en unites du jeu, soit 4 cases, pour « 8 cases » promises ; le niveau 4 couvre toute l'ile, comme annonce) */ { portee: 99, delai: 0.45 * SEC, cadence: 1.0, deg: 150 }];
const plumeDuLaser = () => { S_.grange.plume = (S_.grange.plume || 0) + 1; rendreGrange(); }; /* (niveau 5 : chaque Tofu abattu hors vague laisse sa Plume de Tofu, 05/11/2026) */
const PEPITO_TRON = ['PÉPITO-TRON en ligne. Les Tofus ont été prévenus. Ils n\'ont pas aimé.', 'le laser est offert. oui, offert. ne t\'habitue pas.', 'un Tofu abattu, c\'est une récolte sauvée et une plume pour ta grange. de rien.', 'mode terminator activé. je reviendrai... avec des plumes.', 'j\'ai scanné ta ferme : 0 Tofu, que des plumes.'];
/* PEPITO REFAIT (22/12/2026, « refait bien Pepito aussi, le robot qui tue les Tofus et celui dans notre grange », Mathieu) : deux modeles cuits comme les decos et les salles
   (blender/pepito/pepito.py), le Tron a la ferme et le marchand au comptoir. Un noeud par piece qui bouge (bas, haut, tete, bras, pepite), les lueurs rouges a part.
   PEPITO_NEUF.tous = true : pour tous les joueurs ; sinon sur le seul compte de Mathieu, l'ancien robot reste ailleurs. */
const PEPITO_NEUF = { tous: false, v: '20261222c' }, PEPITO_CHARGE = {};
const pepitoNeuf = () => PEPITO_NEUF.tous || (typeof compteTest === 'function' && compteTest());
/* la vraie pepite d'or (22/12/2026, blender/pepite/pepite.py), a la place du petit caillou du modele : dans sa main, et celles qui tournent autour de lui */
const ADRESSE_PEPITE = 'assets/modeles/jeu/pepite.glb?v=20261222';
function vraiePepite(G, Q) { const N = G.getObjectByName('pepite'); let q = null; Q.traverse((m) => { if (m.isMesh) q = m; }); if (!N || !q) return; const ici = new T.Box3().setFromObject(N).getSize(new T.Vector3()).length() / N.getWorldScale(new T.Vector3()).x;
  const H = new T.Group(); H.name = 'pepite'; H.position.copy(N.position); H.quaternion.copy(N.quaternion); H.scale.copy(N.scale); q.material = new T.MeshToonMaterial({ vertexColors: true, gradientMap: grad }); q.material.color.setRGB(1.08, 1.24, 1.3); /* (le meme or que son tas sur le comptoir) */ q.castShadow = true; q.name = 'or'; q.geometry.computeBoundingBox(); q.scale.setScalar(1.35 * ici / q.geometry.boundingBox.getSize(new T.Vector3()).length());
  const ep = 0.012 / q.scale.x, k = new T.Mesh(geoContour(q.geometry), contourMat(ep)); k.userData.ep = ep; k.castShadow = false; q.add(k); H.add(q); N.parent.add(H); N.parent.remove(N); }
function assurerPepito(qui) {
  if (PEPITO_CHARGE[qui]) return PEPITO_CHARGE[qui]; if (!pepitoNeuf()) return Promise.resolve(null);
  return (PEPITO_CHARGE[qui] = chargerGlb('assets/modeles/jeu/pepito-' + qui + '.glb?v=' + PEPITO_NEUF.v).then((G) => { const L = [], R = { ombre: { value: new T.Vector3(0.74, 0.74, 0.82) }, dir: RENDU_B.dir, cle: 'pepito', lisse: [-0.12, 0.32] }; G.traverse((m) => { if (m.isMesh) L.push(m); });
    let mat = null; L.forEach((m) => { if (!m.material.map) { m.material = new T.MeshBasicMaterial({ color: m.name === 'yeux' ? '#ffe3d6' : '#ff2a2a' }); return; }
      if (!mat) { const t = m.material.map; t.encoding = T.LinearEncoding; t.anisotropy = 4; t.needsUpdate = true; mat = matiereB(new T.MeshToonMaterial({ color: '#ffffff', map: t, gradientMap: grad }), R); }
      m.material = mat; m.castShadow = true; const k = new T.Mesh(geoContour(m.geometry), contourMat(0.009)); k.userData.ep = 0.009; k.castShadow = false; m.add(k); });
    if (qui !== 'marchand') return (MODELES['pepito-' + qui] = G);
    return chargerGlb(ADRESSE_PEPITE).then((Q) => vraiePepite(G, Q)).catch(() => {}).then(() => (MODELES['pepito-' + qui] = G)); }).catch(() => { delete PEPITO_CHARGE[qui]; return null; }));
}
/* une copie prete a animer : { bas, haut, tete, bras, pepite, visiere, coeur, voyant, bout } ; les lueurs ont leur propre matiere */
function copiePepito(qui) {
  const G = MODELES['pepito-' + qui]; if (!G || !pepitoNeuf()) return null; const C = G.clone(true), P = {};
  C.traverse((o) => { if (['bas', 'haut', 'tete', 'bras', 'pepite', 'visiere', 'coeur', 'voyant', 'bout', 'visee', 'noyau'].includes(o.name)) P[o.name] = o; if (o.isMesh && o.material.isMeshBasicMaterial && !o.material.userData.contour) o.material = o.material.clone(); });
  P.pepite.position.set(0, 0, 0); return P;
}
function rondePepites(P, n, R, y) { const G = new T.Group(); G.position.y = y; for (let k = 0; k < n; k++) { const q = P.pepite.clone(true), a = k / n * Math.PI * 2; q.position.set(Math.cos(a) * R, Math.sin(a * 2) * 0.12, Math.sin(a) * R); q.rotation.set(k, k * 2, 0); G.add(q); } return G; }
let epou = null; /* { g: arme et armure posees sur l'epouvantail, tete, canon, pepites, cd, base } */
const epouvantailMesh = () => batisMesh.find((m) => { const c = S_.cases.find((x) => x.id === m.userData.cellule); return c && c.type === 'epouvantail'; });
function equiperEpouvantail() {
  if (epou) { scene.remove(epou.g); if (epou.remplace) epou.remplace.visible = !enRuine('epouvantail'); if (epou.corps) epou.corps.rotation.y = epou.ry0; epou = null; } delete ancres.epouvantail;
  const n = niv('epouvantail'), m = epouvantailMesh(); if (!m || n < 3) return;
  const b = new T.Box3().setFromObject(m), H = b.max.y - b.min.y, g = new T.Group(); g.position.set(m.position.x, m.position.y, m.position.z); scene.add(g);
  const tete = new T.Group(); tete.position.y = H * 0.62; g.add(tete); /* la tourelle qui vise, a hauteur d'epaule */
  let canon;
  const X = n >= 5 ? copiePepito('tron') : null; if (n >= 5 && !X && pepitoNeuf()) assurerPepito('tron').then((G) => { if (G && S_) equiperEpouvantail(); });
  if (X) { /* le nouveau : les jambes suivent le quart de tour de l'amenagement, le haut pivote vers la cible */
    const ry0 = m.rotation.y, up = 0.1; tete.position.y = up; X.bas.position.y = up; X.bas.rotation.y = ry0; g.add(X.bas); tete.add(X.haut, X.tete, X.bras); tete.rotation.y = ry0;
    canon = X.bras; const bout = new T.Object3D(); bout.position.set(0, -0.11, 0.72); canon.add(bout); canon.userData.bout = bout;
    const pepites = rondePepites(X, 5, 0.8, 1.4); g.add(pepites); g.scale.setScalar(H / 2.6);
    epou = { g, tete, canon, pepites, voyant: X.voyant, visiere: X.visiere, coeur: X.coeur, crane: X.tete, noyau: X.noyau, gueule: X.bout, zc: canon.position.z, recul: 0, cd: 1, n, remplace: m, ry0 }; ancres.epouvantail = new T.Vector3(m.position.x, m.position.y + H + 0.35, m.position.z);
  } else if (n >= 5) { /* le PEPITO-TRON : un vrai petit robot a la place de l'epouvantail (il garde son chapeau de paille) */
    const or = '#e8b84a', acier = '#9aa6ad', fonce = '#3d434a', rouge = new T.MeshBasicMaterial({ color: '#ff2a2a' });
    tete.position.y = 0; /* tout le haut du corps pivote vers la cible */
    const bas = new T.Group(); g.add(bas); /* (05/11/2026 : les jambes suivent le quart de tour de l'amenagement, le haut scanne autour) */
    const socle = cyl(0.42, 0.48, 0.1, or, 16); socle.position.y = 0.05; g.add(socle);
    [-1, 1].forEach((sg) => { /* deux jambes d'acier */
      const cuisse = cyl(0.09, 0.08, 0.45, acier, 10); cuisse.position.set(sg * 0.16, 0.78, 0); bas.add(cuisse);
      const genou = sphere(0.1, or, 1); genou.position.set(sg * 0.16, 0.55, 0.02); bas.add(genou);
      const tibia = cyl(0.08, 0.09, 0.42, acier, 10); tibia.position.set(sg * 0.16, 0.33, 0); bas.add(tibia);
      const pied = boite(0.18, 0.1, 0.3, fonce); pied.position.set(sg * 0.16, 0.12, 0.05); bas.add(pied);
    });
    const bassin = boite(0.46, 0.16, 0.3, fonce); bassin.position.y = 1.02; bas.add(bassin);
    const torse = sphere(0.36, acier, 2); torse.scale.set(1, 1.05, 0.8); torse.position.y = 1.42; tete.add(torse);
    const plastron = boite(0.42, 0.34, 0.08, or); plastron.position.set(0, 1.45, 0.26); tete.add(plastron);
    const coeurR = new T.Mesh(new T.CircleGeometry(0.09, 20), rouge); coeurR.position.set(0, 1.47, 0.305); tete.add(coeurR); /* le coeur du reacteur */
    const P = cyl(0.06, 0.06, 0.03, '#fff3c4', 12); P.rotation.x = Math.PI / 2; P.position.set(0, 1.3, 0.3); tete.add(P);
    const cou = cyl(0.08, 0.1, 0.12, fonce, 10); cou.position.y = 1.82; tete.add(cou);
    const crane = sphere(0.24, acier, 2); crane.scale.set(1.05, 0.9, 1); crane.position.y = 2.0; tete.add(crane);
    const visiere = new T.Mesh(new T.BoxGeometry(0.42, 0.08, 0.1), rouge.clone()); visiere.position.set(0, 2.02, 0.19); tete.add(visiere);
    const bord = cyl(0.42, 0.44, 0.04, '#d9b24a', 20); bord.position.y = 2.17; bord.rotation.z = 0.12; tete.add(bord); /* le chapeau de paille de l'epouvantail */
    const calotte = cone(0.24, 0.32, '#e8c35a', 14); calotte.position.set(0.02, 2.34, 0); calotte.rotation.z = 0.12; tete.add(calotte);
    const ruban = cyl(0.2, 0.22, 0.05, '#c83a22', 14); ruban.position.set(0.01, 2.22, 0); ruban.rotation.z = 0.12; tete.add(ruban);
    const antenne = cyl(0.015, 0.015, 0.32, fonce, 6); antenne.position.set(-0.16, 2.3, -0.05); tete.add(antenne);
    const voyant = new T.Mesh(new T.SphereGeometry(0.05, 10, 8), new T.MeshBasicMaterial({ color: '#ff4040' })); voyant.position.set(-0.16, 2.48, -0.05); tete.add(voyant);
    [-1, 1].forEach((sg) => { const ep = sphere(0.15, or, 1); ep.position.set(sg * 0.42, 1.62, 0); tete.add(ep); });
    /* bras gauche : un sac de pepites */
    const brasG = cyl(0.06, 0.06, 0.45, acier, 8); brasG.position.set(-0.48, 1.36, 0.06); brasG.rotation.z = -0.25; tete.add(brasG);
    const sac = sphere(0.18, '#a8743f', 1); sac.scale.set(1, 1.1, 1); sac.position.set(-0.56, 1.05, 0.12); tete.add(sac);
    [[-0.5, 1.22, 0.2], [-0.62, 1.2, 0.16], [-0.56, 1.25, 0.08]].forEach(([x, y, z]) => { const pp = maille(new T.DodecahedronGeometry(0.06, 0), or); pp.position.set(x, y, z); tete.add(pp); });
    /* bras droit : le canon laser, pointe vers l'avant */
    canon = new T.Group(); canon.position.set(0.5, 1.45, 0.05); tete.add(canon);
    const tube = cyl(0.08, 0.1, 0.7, fonce, 12); tube.rotation.x = Math.PI / 2; tube.position.z = 0.25; canon.add(tube);
    [0.02, 0.28, 0.48].forEach((z) => { const a = cyl(0.11, 0.11, 0.05, or, 14); a.rotation.x = Math.PI / 2; a.position.z = z; canon.add(a); });
    const bout = new T.Mesh(new T.SphereGeometry(0.07, 10, 8), rouge.clone()); bout.position.z = 0.62; canon.add(bout); canon.userData.bout = bout;
    const pepites = new T.Group(); pepites.position.y = 1.5; g.add(pepites);
    for (let k = 0; k < 5; k++) { const pp = maille(new T.DodecahedronGeometry(0.08, 0), or); const a = k / 5 * Math.PI * 2; pp.position.set(Math.cos(a) * 0.75, Math.sin(a * 2) * 0.12, Math.sin(a) * 0.75); pepites.add(pp); }
    g.scale.setScalar(H / 2.6); /* a la taille de l'epouvantail qu'il remplace */
    const ry0 = m.rotation.y; bas.rotation.y = ry0; tete.rotation.y = ry0;
    epou = { g, tete, canon, pepites, voyant, visiere, coeur: coeurR, cd: 1, n, remplace: m, ry0 }; ancres.epouvantail = new T.Vector3(m.position.x, m.position.y + H + 0.35, m.position.z);
  } else { /* niveaux 3 et 4 : il tient l'arbalete contre sa poitrine et pivote tout entier sur son piquet vers sa cible
       (11/10/2026, « l'animation de l'arbalete n'est pas tres clean » : avant, l'arbalete et son socle tournaient autour de lui en le traversant) */
    const a = modeleArbalete(), arme = a.userData.tete; a.remove(arme); arme.position.set(0, -0.08, 0.5); arme.scale.setScalar(n >= 4 ? 1.05 : 0.92); tete.add(arme);
    const ry0 = m.rotation.y; tete.rotation.y = ry0;
    canon = arme; canon.userData.bout = a.userData.pointe; epou = { g, tete, canon, cd: 1, n, corps: m, ry0 };
  }
  epou.g.visible = !enRuine('epouvantail');
}
/* chaque image : il guette, pivote vers sa cible, tire */
function majEpouvantail(dt, s) { if (lieu === 'arene' || lieu === 'ile' || (MODE_TEST && ETAT_TEST.sansDef)) return; /* (le mode test : Pepito-Tron coupe) */ /* (Pepito reste a la ferme) */
  if (!epou || !S_) return;
  const n = niv('epouvantail'), E = EPOU[Math.min(5, n)], pos = epou.g.position; epou.g.visible = !enRuine('epouvantail'); /* (le niveau 6 garde les reglages du 5, plus les voleurs) */
  if (epou.remplace) epou.remplace.visible = false;
  if (epou.pepites && GRAPH.decor !== false) { epou.pepites.rotation.y += dt * 1.6; epou.coeur.material.color.setHSL(0, 1, 0.5 + Math.sin(s * 5) * 0.12); epou.voyant.visible = Math.sin(s * 6) > -0.3; epou.visiere.material.color.setHSL(0, 1, 0.5 + Math.sin(s * 4) * 0.08); }
  if (epou.crane && GRAPH.decor !== false) { epou.crane.rotation.z = Math.sin(s * 1.3) * 0.05; epou.crane.rotation.x = Math.sin(s * 0.9) * 0.04; epou.recul = Math.max(0, epou.recul - dt * 3.2); epou.canon.position.z = epou.zc - 0.2 * epou.recul * epou.recul; epou.canon.rotation.x = -0.16 * epou.recul; { const ch = 1 - Math.min(1, epou.cd / ((EPOU[Math.min(5, n)] || {}).cadence || 1)); epou.noyau.material.color.setHSL(0.01 + 0.04 * ch * (0.5 + 0.5 * Math.sin(s * 9)), 1, 0.26 + 0.3 * ch); epou.gueule.material.color.setHSL(0.02, 1, epou.recul > 0.5 ? 0.86 : 0.3 + 0.2 * ch); } epou.pepites.children.forEach((q, k) => { q.rotation.x += dt * 1.6; q.rotation.y += dt * (1.2 + k * 0.2); }); } /* (sa tete dodeline ; son canon recule a chaque tir, son coeur d'energie se vide puis se recharge) */
  if (!E || enRuine('epouvantail')) return;
  epou.cd = Math.max(0, epou.cd - dt);
  /* la cible : hors vague, un Tofu qui picore un champ depuis assez longtemps, le Tofu sauvage ; au niveau 6, les voleurs de VSA (ceux des raids
     compris). Pendant une vague, plus rien depuis le 05/11/2026 (« au niveau 5 apparemment ca tape les mobs des vagues, retire ca », Mathieu) */
  let cible = null, x = 0, z = 0, y = 0;
  if (combat && n >= 6) { const t = combat.monstres.filter((o) => o.etat === 'actif' && o.m && o.d.vole).sort((a, b) => Math.hypot(a.x - pos.x, a.z - pos.z) - Math.hypot(b.x - pos.x, b.z - pos.z))[0]; if (t) { cible = { mo: t, vsa: !!t.d.vole }; x = t.x; z = t.z; y = t.m.position.y + (t.d.vole ? 1.0 : 0.4); } } /* (niveau 6 : les voleurs des raids d'abord) */
  if (!cible && !combat && n >= 4 && S_.sauvage && !S_.sauvage.dore && pepitoTire('sauvage')) { /* (jamais sur un Tofu dore, 07/11/2026) */ /* (des le niveau 4 depuis le 05/11/2026 : « au niveau 4, qu'il tire sur les Tofus sur toute la ferme », Mathieu) */ /* le Tofu sauvage pose dans l'herbe (« pepito tire pas sur le tofu », Mathieu, 14/10/2026), a vue, sauf si on le lui interdit (reglage) */
    const c = S_.cases.find((x) => x.id === S_.sauvage.id); if (c) { const q = posCase(c); cible = { sauvage: true }; x = q.x; z = q.z; y = q.y + 0.6; } }
  if (!cible && !combat && n >= 6 && voleurCiblable()) { const q = voleur.m.position; cible = { voleur: true }; x = q.x; z = q.z; y = q.y + 1.0; } /* niveau 6 : le voleur de VSA qui file a ta grange */
  if (!cible && !combat && (n < 4 || pepitoTire('champs'))) { const now = Date.now(); const p = S_.cases.filter((c) => c.type === 'champ' && c.tofu && c.nuisible !== 'wabbit' && now - c.tofu >= E.delai).map((c) => [c, posCase(c)]).filter(([, q]) => Math.hypot(q.x - pos.x, q.z - pos.z) <= E.portee).sort((a, b) => a[0].tofu - b[0].tofu)[0]; if (p) { cible = { champ: p[0] }; x = p[1].x; z = p[1].z; y = p[1].y + 0.7; } }
  let ang = (epou.ry0 || 0) + Math.sin(s * (n >= 5 ? 1.3 : 0.5)) * (n >= 5 ? 2.2 : 0.8); if (cible) ang = Math.atan2(x - pos.x, z - pos.z); /* il scanne, puis se fige sur sa cible */
  let d = ang - epou.tete.rotation.y; d = Math.atan2(Math.sin(d), Math.cos(d)); epou.tete.rotation.y += d * Math.min(1, dt * (cible ? 8 : 1.5));
  if (epou.corps) epou.corps.rotation.y = epou.tete.rotation.y; /* l'epouvantail entier pivote sur son piquet */
  if (!cible || epou.cd > 0 || Math.abs(d) > 0.2) return;
  if (n < 5) { if (S_.fleches <= 0) { if (!majEpouvantail.vide) { majEpouvantail.vide = true; toast('L\'épouvantail n\'a plus de flèches : achète-en à l\'HDV.', 'alerte'); } return; } S_.fleches--; majEpouvantail.vide = false; }
  epou.cd = E.cadence;
  const de = new T.Vector3(); (epou.canon.userData.bout || epou.canon).getWorldPosition(de); const vers = new T.Vector3(x, y, z);
  const touche = () => {
    if (cible.sauvage) { if (!S_.sauvage) return; compter('tofusChasses'); S_.sauvage = null; rendreSauvage(); gagnerXp(1); if (n >= 5) plumeDuLaser(); toast(n >= 5 ? 'PÉPITO-TRON : Tofu sauvage neutralisé. +1 Plume de Tofu à la grange.' : 'L\'épouvantail a chassé le Tofu sauvage !', 'or'); sauver(); return; }
    if (cible.voleur) { blesserVoleur(DEG_PEPITO_VSA, 'PÉPITO-TRON : voleur de VSA neutralisé.', 0.5); return; }
    if (cible.mo) { if (combat && cible.mo.etat === 'actif') blesser(cible.mo, cible.vsa ? DEG_PEPITO_VSA : E.deg, true, 'def'); return; }
    const p = cible.champ; if (!p.tofu) return; const nuisible = p.nuisible; p.tofu = 0; p.nuisible = null; p.tofuParti = Date.now(); rendreCase(p.id); gagnerXp(1); p.nuisible = nuisible; /* (le nom du toast, puis on l'oublie) */
    const bete = p.nuisible === 'wabbit' ? 'Wabbit' : 'Tofu'; p.nuisible = null; if (n >= 5 && bete === 'Tofu') plumeDuLaser(); toast(n >= 5 ? 'PÉPITO-TRON : ' + bete + ' neutralisé sur ton ' + PAR_ID[p.c].nom + (bete === 'Tofu' ? '. +1 Plume de Tofu à la grange.' : '.') : 'L\'épouvantail a chassé un ' + bete + ' de ton ' + PAR_ID[p.c].nom + ' !', 'or'); sauver();
  };
  if (epou.crane) epou.recul = 1;
  if (n >= 5) { /* le laser : un trait rouge instantane qui s'eteint */
    const L = de.distanceTo(vers), rayon = new T.Mesh(new T.CylinderGeometry(0.045, 0.045, L, 6, 1, true), new T.MeshBasicMaterial({ color: '#ff2a2a', transparent: true, opacity: 0.95, depthWrite: false }));
    const coeur = new T.Mesh(new T.CylinderGeometry(0.018, 0.018, L, 6, 1, true), new T.MeshBasicMaterial({ color: '#fff0f0', transparent: true, depthWrite: false })); rayon.add(coeur);
    if (epou.crane) { rayon.scale.x = rayon.scale.z = 1.5; const halo = new T.Mesh(new T.CylinderGeometry(0.13, 0.13, L, 8, 1, true), new T.MeshBasicMaterial({ color: '#ff5a2a', transparent: true, opacity: 0.35, depthWrite: false, blending: T.AdditiveBlending })); rayon.add(halo); rayon.userData.halo = halo; pouf(de.x, de.y - 0.3, de.z, 1.4, '#ff7a3a'); }
    rayon.position.copy(de).lerp(vers, 0.5); rayon.quaternion.setFromUnitVectors(new T.Vector3(0, 1, 0), vers.clone().sub(de).normalize()); scene.add(rayon);
    pouf(x, y - 0.6, z, 2, '#ff3a3a'); pouf(x, y - 0.6, z, 1.2, '#f2b630'); touche();
    let t = 0; effets.push((dt2) => { t += dt2 / 0.25; rayon.material.opacity = 0.95 * (1 - t); coeur.material.opacity = 1 - t; if (rayon.userData.halo) rayon.userData.halo.material.opacity = 0.35 * (1 - t); rayon.scale.x = rayon.scale.z = (rayon.userData.halo ? 1.5 : 1) + t; if (t >= 1) { jeter(rayon); return true; } });
    return;
  }
  const fl = boite(0.035, 0.035, 0.5, '#d9c08a'); scene.add(fl); fl.position.copy(de); fl.lookAt(vers); let t = 0;
  effets.push((dt2) => { t += dt2 / 0.32; fl.position.lerpVectors(de, vers, Math.min(1, t)); fl.position.y += Math.sin(Math.min(1, t) * Math.PI) * 0.4; if (t >= 1) { jeter(fl); touche(); return true; } });
}

