window.__suivi = window.__suivi || ((G, P) => {
  const S = window.__suiviEtat = window.__suiviEtat || { p: null, r: 0, t: performance.now() }, now = performance.now(), dt = Math.min(0.1, (now - S.t) / 1000); S.t = now;
  if (!S.p || S.p.distanceTo(P.position) > 1.5) { S.p = P.position.clone(); S.r = P.rotation.y; }
  else { S.p.lerp(P.position, 1 - Math.exp(-dt * 22)); let dr = P.rotation.y - S.r; dr = Math.atan2(Math.sin(dr), Math.cos(dr)); S.r += dr * (1 - Math.exp(-dt * 16)); }
  G.position.copy(S.p); G.rotation.y = S.r; });
/* ESSAI DU ROUBLARD RATON A SQUELETTE A LA PLACE DU PERSO (13/12/2026, copie allegee de essai-osa.js). En local : jeu.html?test=1&rat2=1 (=f : la ratonne).
   Le perso du jeu travaille, invisible ; le raton se cale sur lui et joue attente, marche, course, un tir a chaque attaque (en attendant une vraie animation
   de pistolet : le bras tendu du sort a une main), saut, mort. Ses pieces a part (blender/pieces-raton.py) sont accrochees a ses os : la queue au bassin
   (elle ondule), la grosse bombe au haut du dos, le canon a la main droite (en combat seulement), la houppe de la ratonne sur le crane. Rien n'est sauvegarde. */
(() => {
  const RAT2 = /[?&]rat2=(1|f)/i.test(location.search), FEMME = /[?&]rat2=f/i.test(location.search) || (!RAT2 && typeof sexeDe === 'function' && sexeDe() === 'f'),   /* (13/12 : sans ?rat2, le raton vient de la classe Roublard, 29zzv-roublard.js ; la ratonne si le perso est une femme) */
    NOM = FEMME ? 'ratonF' : 'raton', URL_GLB = 'assets/modeles/essais/persos/' + NOM + '-anime.glb', HAUT = FEMME ? 1.45 : 1.5;
  const PIECES = 'assets/modeles/essais/persos/pieces-raton/';
  const R = { ombre: { value: new T.Vector3(0.78, 0.77, 0.83) }, dir: RENDU_B.dir, cle: 'raton', lisse: [-0.12, 0.32], contour: '#3b2a1c', ep: 0.0045 };
  // (les reglages des pieces, en part de la hauteur du perso, dans son repere : x a sa gauche, y en haut, z devant)
  const REG = window.RATON_REG = window.RATON_REG || {
    queue: { os: 'Hips', pos: [0, -0.05, -0.065], taille: 0.4 },   /* (13/12 : « la queue est pas reliee au corps », Mathieu : rentree dans le bas du dos) */
    bombe: FEMME ? { os: 'Spine2', pos: [0, 0.0, -0.13], taille: 0.33 } : { os: 'Spine2', pos: [0, -0.01, -0.15], taille: 0.45 },   /* (13/12/2026 : +50 % sur le raton, « bombe plus petite » pour la ratonne, plus fine : elle cachait ses capes) */
    canon: { os: 'RightHand', main: true, avance: 0.8, bas: 0.02, taille: 0.29, tourne: 0 },   /* (13/12/2026, « commence le flingue » : tenu dans le repere de la main, canon dans l'axe poignet-doigts, le dessus du cote du pouce ; avance : ou tombe la crosse entre le poignet et la base des doigts ; tourne : roulis en degres ; reglages choisis sur les vues de blender/arme-en-main.py, main fermee, flingue refait a la main) */
    houppe: { os: 'Head', pos: [0, 0.17, -0.1], taille: 0.3, incl: -0.55 },   /* (13/12 : « un peu a l'arriere de sa tete, pas sur le dessus », Mathieu : reculee et penchee vers l'arriere) */
  };
  const att = (ms) => new Promise((r) => setTimeout(r, ms));
  const SANS_HOUPPE = ['craqueleur', 'boufcoul', 'chafer', 'chafervisiere', 'tortue', 'leg-croc', 'leg-cochon', 'croquevase', 'crachopaud'];   /* (13/12/2026, Mathieu : « craqueleur, cochon, squelette, tortue, croca legendaire, dragon cochon legendaire, croquevase, crachopode ») */
  let G = null, an = null, etat = null, p0 = null, vit = 0, tAvant = performance.now(), attaqueVue = null, enCombat = false, occupeJusque = 0;
  const P_ = {};   // (les pieces accrochees)
  function jouer(nom, fondu, vitesse, boucle) {
    if (etat === nom && !boucle) { const a = an.A[nom]; if (a && vitesse) a.timeScale = vitesse; return null; }
    if (etat === nom && boucle) return null;
    etat = nom; const a = jouerAnim(an, nom, fondu == null ? 0.2 : fondu); if (!a) return null;
    if (boucle) { a.setLoop(T.LoopRepeat, Infinity); a.clampWhenFinished = false; }
    if (vitesse) a.timeScale = vitesse; return a;
  }
  const duree = (nom) => (an.A[nom] ? an.A[nom].getClip().duration : 1);
  function geste(nom, vitesse, fondu) { etat = null; jouer(nom, fondu == null ? 0.08 : fondu, vitesse); occupeJusque = performance.now() + duree(nom) / vitesse * 1000 * 0.92; }
  /* LA VISEE (13/12/2026, classe Roublard) : le Gunplay fige a l'image ou le bras est tendu devant lui (38 %), tenue tant qu'il tire (et 0,9 s apres le
     dernier coup) ; le recul de chaque balle est donne par le flingue lui-meme (29zzv-roublard.js, reculFlingue). Il quitte la visee s'il court. */
  let viseJusque = 0;
  const POSE_VISEE = 0.38;
  function viser(s) { viseJusque = Math.max(viseJusque, performance.now() + s * 1000); if (etat === 'visee') return; etat = 'visee'; const A = jouerAnim(an, 'tir_1', 0.1); if (!A) return;
    A.setLoop(T.LoopOnce, 1); A.clampWhenFinished = true; A.time = A.getClip().duration * 0.24; A.timeScale = 1.6; }   /* (fondu de 0,1 s depuis la marche ou l'attente : pas de saut) */
  function tenirVisee() { const A = an.A.tir_1; if (A && A.time >= A.getClip().duration * POSE_VISEE) { A.time = A.getClip().duration * POSE_VISEE; A.timeScale = 0; } }
  window.RATON_DIAG = () => { const A = an.A.tir_1; return { etat, t: A && +A.time.toFixed(2), d: A && +A.getClip().duration.toFixed(2), ts: A && A.timeScale, w: A && +A.getEffectiveWeight().toFixed(2), run: A && A.isRunning(), vise: Math.round(viseJusque - performance.now()) }; };
  window.RATON_TIR = () => viser(1.2); window.RATON_RAFALE = (n, ecart) => viser(n * ecart + 0.9);
  let tQ = 0;
  function queueVivante(dt) {   // (la queue ondule : plus vite et plus fort en courant)
    const q = P_.queue; if (!q) return; tQ += dt * (vit > 3 ? 9 : vit > 0.5 ? 6 : 2.5); const amp = vit > 3 ? 0.35 : vit > 0.5 ? 0.22 : 0.1;
    q.quaternion.copy(q.userData.q0); q.rotateY(Math.sin(tQ) * amp); q.rotateX(Math.sin(tQ * 0.5) * amp * 0.3);
  }
  function image() {
    requestAnimationFrame(image);
    const now = performance.now(), dt = Math.min(0.1, (now - tAvant) / 1000); tAvant = now;
    const P = typeof paysanMesh !== 'undefined' && paysanMesh; if (!G || !P) return; if (window.capesSquelette) try { capesSquelette.maj(G); } catch (e) { console.warn('cape', e); } if (window.coiffesSquelette) try { coiffesSquelette.maj(G); } catch (e) { console.warn('coiffe', e); }
    if (!RAT2 && typeof classeDe === 'function' && classeDe() !== 'roub') { if (G.visible) { G.visible = false; P.visible = true; } return; }   /* (le perso a change de classe : le raton s'efface) */
    if (!G.visible) G.visible = true;
    if (P.visible) P.visible = false;
    if (G.parent !== scene) scene.add(G);
    const p = P.position; if (!p0) p0 = p.clone(); const d = Math.hypot(p.x - p0.x, p.z - p0.z); p0.copy(p);
    if (d > 1e-4) window.__dp = now; const arret = now - (window.__dp || 0) > 130, cibleV = arret ? 0 : (dt > 0 ? d / dt : 0); vit += (cibleV - vit) * Math.min(1, dt * (cibleV < vit ? 16 : 2.5)); if (arret) vit = 0;
    if (window.RATON_FIGE) { if (G.parent !== scene) scene.add(G); return; }   /* (les bancs posent eux-memes le perso, sa place et une image d'un geste) */
    G.position.copy(p); G.rotation.y = P.rotation.y;
    if (!rendu.__rat2) { const r0 = rendu.render.bind(rendu); rendu.__rat2 = true; rendu.render = (s_, c_) => { const P2 = typeof paysanMesh !== 'undefined' && paysanMesh; if (G && P2 && G.parent && !window.RATON_FIGE) { window.__suivi(G, P2); G.updateMatrixWorld(true); } return r0(s_, c_); }; }
    const u = P.userData, c = typeof combat !== 'undefined' ? combat : null, combatActif = !!(c && !c.fin);
    if (window.persoAuSol && persoAuSol(P)) {
      if (etat !== 'mort_1') { etat = null; const am = jouer('mort_1', 0.15, 1); if (am) { am.setLoop(T.LoopOnce, 1); am.clampWhenFinished = true; } etat = 'mort_1'; }
      occupeJusque = 0; an.mixer.update(dt); return; }
    if (combatActif !== enCombat) enCombat = combatActif;
    if (P_.houppe) P_.houppe.visible = !SANS_HOUPPE.includes(G.userData.coiffeVoulue || '');   /* (13/12/2026 : la houppe de la ratonne retiree sous ces coiffes, dans le jeu aussi et plus seulement sur la planche) */
    majCanon();
    if (P_.canon && P_.canon.userData.lueurs && P_.canon.userData.lueurs.length) { const k = 0.45 + 0.3 * Math.sin(now / 1000 * 3.2); P_.canon.userData.lueurs.forEach((o) => { o.material.opacity = k; }); }
    if (P_.canon) P_.canon.visible = enCombat || now - (window.__ratonDernierTir || -1e9) < 6000 || !!(typeof arene !== 'undefined' && arene && arene.active);   /* (13/12, « je vois pas mon arme », Mathieu : le combat de test ne passait pas par combat ; le flingue sort aussi des qu'il attaque, et reste 6 s) */
    const a = u.attaque || null;
    if (u.enVol) { if (etat !== 'bond_1') { etat = null; jouer('bond_1', 0.08, 1.25); } occupeJusque = now + 120; }
    else if (a && a !== attaqueVue) { attaqueVue = a; window.__ratonDernierTir = now; if (P_.canon) P_.canon.visible = true;
      if (typeof classeDe === 'function' && classeDe() === 'roub') viser(0.9);   /* (la classe Roublard : il vise bras tendu, le coup part du flingue, 29zzv-roublard.js) */
      else { geste('tir_1', 1.6); const ang = u.angle; setTimeout(() => tirer(ang), duree('tir_1') / 1.6 * 0.38 * 1000); } }   /* (l'essai ?rat2 sur une autre classe : le geste entier et le tir d'essai) */
    if (typeof classeDe === 'function' && classeDe() === 'roub' && enCombat && c && c.cible && c.cible.etat === 'actif' && vit < 1.2 && !u.enVol) viser(0.4);   /* (13/12 : il vise des qu'il a une cible, les balles partent du flingue deja leve) */
    if (now < viseJusque && vit < 1.2 && !u.enVol) { tenirVisee(dt); queueVivante(dt); an.mixer.update(dt); if (window.capesSquelette) capesSquelette.ressorts(G, dt); return; }
    queueVivante(dt);
    if (now < occupeJusque) { an.mixer.update(dt); if (window.capesSquelette) capesSquelette.ressorts(G, dt); return; }
    if (etat && /^(marche|course)/.test(etat) ? vit > 0.25 : vit > 0.5) {
      const court = (etat === 'course_1' || etat === 'courseH_1') ? vit > 3.0 : vit > 3.9;
      if (court) jouer(enCombat ? 'course_1' : 'courseH_1', 0.2, Math.max(0.7, vit / 5.2), true);
      else jouer(enCombat ? 'marche_1' : 'marcheH_1', 0.2, Math.max(0.6, vit / 2.2), true);
      if (etat === 'course_1' || etat === 'courseH_1') an.A[etat].timeScale = Math.max(0.7, vit / 5.2); else if (an.A[etat]) an.A[etat].timeScale = Math.max(0.6, vit / 2.2);
    } else jouer(enCombat ? 'repos_1' : 'reposH_1', 0.12, 1, true);
    an.mixer.update(dt); if (window.capesSquelette) capesSquelette.ressorts(G, dt);
  }
  // LE TIR DU FLINGUE (13/12/2026, « ajoute-les », Mathieu : le flash a la bouche et la balle explosive) : un eclair jaune et orange a la bouche du canon,
  // une petite fumee, la balle (une grosse cartouche rouge au coeur orange, une trainee) qui file vers le monstre vise, puis une explosion (boule orange
  // qui gonfle, anneau du jeu au sol, fumee grise). Tout est en materiaux simples ajoutes a la liste d'effets du jeu (effets / jeter, 21-combat.js).
  const hautPerso = () => { const ob = (n) => G.getObjectByName('mixamorig' + n) || G.getObjectByName('mixamorig:' + n); return (ob('Head').getWorldPosition(new T.Vector3()).y - ob('LeftToeBase').getWorldPosition(new T.Vector3()).y) / 0.66; };
  const matB = (c, o) => new T.MeshBasicMaterial({ color: c, transparent: true, opacity: o == null ? 1 : o, depthWrite: false });
  function effet(m, duree, maj) { scene.add(m); let t = 0; effets.push((dt) => { t += dt / (duree * (window.RATON_LENT || 1));   /* (RATON_LENT : les bancs ralentissent les effets pour les photographier) */ if (maj(Math.min(1, t)) === true || t >= 1) { jeter(m); return true; } }); }
  function fumee(p, taille, n) {
    for (let k = 0; k < (n || 4); k++) { const b = new T.Mesh(new T.IcosahedronGeometry(1, 1), matB('#8d8a86', 0.55)); b.position.copy(p).add(new T.Vector3((Math.random() - 0.5) * taille, Math.random() * taille * 0.5, (Math.random() - 0.5) * taille)); const v = 0.6 + Math.random() * 0.6;
      effet(b, 0.7 + Math.random() * 0.4, (t) => { b.scale.setScalar(taille * (0.25 + t * v)); b.position.y += 0.004; b.material.opacity = 0.55 * (1 - t); }); }
  }
  function exploser(p, H) {   // (des boules ombrees qui gonflent en jaune, virent a l'orange puis au rouge sombre et retombent en fumee grise)
    const C = [new T.Color('#fff1a8'), new T.Color('#ffb02e'), new T.Color('#f0641e'), new T.Color('#7a3a2a'), new T.Color('#5a5552')];
    const teinte = (t) => { const x = Math.min(0.999, t) * (C.length - 1), i = Math.floor(x); return C[i].clone().lerp(C[i + 1], x - i); };
    for (let k = 0; k < 9; k++) {
      const m = new T.Mesh(new T.SphereGeometry(1, 18, 12), new T.MeshToonMaterial({ color: '#ffb02e', emissive: '#ff7a1a', emissiveIntensity: 0.6, gradientMap: grad, transparent: true }));
      const d = new T.Vector3(Math.random() - 0.5, Math.random() * 0.8 - 0.1, Math.random() - 0.5).normalize().multiplyScalar(k === 0 ? 0 : H * (0.12 + Math.random() * 0.14));
      const r = H * (k === 0 ? 0.3 : 0.15 + Math.random() * 0.12), dl = k === 0 ? 0 : Math.random() * 0.25; m.position.copy(p); m.scale.setScalar(0.001);
      effet(m, 0.55 + Math.random() * 0.2, (t) => { const u = Math.max(0, (t - dl) / (1 - dl)); const g = u < 0.25 ? u / 0.25 : 1 - (u - 0.25) * 0.35;
        m.scale.setScalar(Math.max(0.001, r * g)); m.position.copy(p).addScaledVector(d, 0.4 + u * 1.2); m.position.y += u * H * 0.12;
        const c = teinte(u); m.material.color.copy(c); m.material.emissive.copy(c).multiplyScalar(u < 0.5 ? 0.7 : 0.1); m.material.opacity = u > 0.75 ? (1 - u) / 0.25 : 1; });
    }
    if (typeof pouf === 'function') pouf(p.x, p.y - H * 0.3, p.z, 1.4, '#ff8a3a');
  }
  function tirer(ang, portee) {
    const c = P_.canon; if (!c || !c.visible || !G) return; G.updateMatrixWorld(true);
    const H = hautPerso(), b0 = c.localToWorld((c.userData.bouche || new T.Vector3(0, 0.2, 1)).clone()), dir = new T.Vector3(0, 0, 1).transformDirection(c.matrixWorld);
    // le flash : une boule jaune et une flamme orange tournee vers l'avant
    const flash = new T.Group(), f1 = new T.Mesh(new T.SphereGeometry(1, 16, 12), matB('#fff3a0', 1)), f2 = new T.Mesh(new T.ConeGeometry(0.6, 2.2, 8), matB('#ff9a2a', 0.9));
    f2.rotation.x = Math.PI / 2; f2.position.z = 1.1; flash.add(f1, f2); flash.position.copy(b0); flash.lookAt(b0.clone().add(dir)); flash.rotateZ(Math.random() * 6.28);
    effet(flash, 0.12, (t) => { flash.scale.setScalar(H * 0.13 * (1 + 0.6 * Math.sin(t * Math.PI))); f1.material.opacity = 1 - t; f2.material.opacity = 0.9 * (1 - t); });
    fumee(b0.clone().add(dir.clone().multiplyScalar(H * 0.05)), H * 0.12, 3);
    // la cible : le monstre actif le plus proche dans l'axe du tir, sinon droit devant
    let cible = null; const cb = typeof combat !== 'undefined' && combat && combat.monstres ? combat.monstres : [];
    const avant = new T.Vector3(Math.sin(ang), 0, Math.cos(ang)); let meilleur = 1e9;
    cb.forEach((o) => { if (o.etat !== 'actif') return; const d = new T.Vector3(o.x - b0.x, 0, o.z - b0.z), l = d.length(); if (l > 14 || d.normalize().dot(avant) < 0.5) return; if (l < meilleur) { meilleur = l; cible = o; } });
    const fin = cible ? new T.Vector3(cible.x, (cible.mesh ? cible.mesh.position.y : b0.y - H * 0.4) + H * 0.35, cible.z) : b0.clone().add(avant.clone().multiplyScalar(H * (portee || 5))).setY(b0.y);
    // la balle : une grosse cartouche rouge au coeur orange, et sa trainee
    const balle = new T.Group(), corps = new T.Mesh(new T.SphereGeometry(1, 12, 8), matB('#c8321e', 1)), lueur = new T.Mesh(new T.SphereGeometry(1, 12, 8), matB('#ffb14a', 0.6));
    corps.scale.set(0.6, 0.6, 1); lueur.scale.setScalar(1.25); balle.add(lueur, corps); balle.position.copy(b0); balle.lookAt(fin); balle.scale.setScalar(H * 0.075);
    const L = b0.distanceTo(fin), vit = H * 10, d = Math.max(0.08, L / vit);
    effet(balle, d, (t) => { balle.position.lerpVectors(b0, fin, t); balle.position.y += Math.sin(t * Math.PI) * L * 0.04; lueur.material.opacity = 0.45 + 0.3 * Math.sin(t * 40);
      if (Math.random() < 0.6) { const tr = new T.Mesh(new T.SphereGeometry(1, 6, 4), matB('#ffcf7a', 0.7)); tr.position.copy(balle.position); effet(tr, 0.25, (u2) => { tr.scale.setScalar(H * 0.04 * (1 - u2)); tr.material.opacity = 0.7 * (1 - u2); }); }
      if (t >= 1) { exploser(fin, H); return true; } });
  }
  window.RATON_EXPLOSER = (p) => exploser(p, hautPerso());
  window.RATON_TIRER = (ang, portee) => tirer(ang == null && G ? G.rotation.y : ang, portee);
  // (accroche une piece : posee dans le repere du perso a sa pose d'attente, puis rattachee a l'os en gardant sa place)
  // (une arme tenue en main : posee dans le repere de la main, d'apres ses os ; canon de la piece = son +z, dessus = son +y, crosse a l'origine)
  function poserEnMain(piece, os, r) {
    const ob = (n) => G.getObjectByName('mixamorig' + n) || G.getObjectByName('mixamorig:' + n), loc = (n) => { const o = ob(n); return o ? os.worldToLocal(o.getWorldPosition(new T.Vector3())) : null; };
    const mid = loc('RightHandMiddle1') || loc('RightHandIndex1'), idx = loc('RightHandIndex1'), pin = loc('RightHandPinky1') || loc('RightHandRing1');   /* (le squelette des ratons n'a que l'index : le dessus de l'arme suit alors l'axe x de la main, reglable par tourne) */
    const f = mid.clone().normalize(), up0 = idx && pin ? idx.clone().sub(pin) : new T.Vector3(1, 0, 0), up = up0.sub(f.clone().multiplyScalar(up0.dot(f))).normalize(), x = new T.Vector3().crossVectors(up, f).normalize();
    const m = new T.Matrix4().makeBasis(x, up, f); piece.quaternion.setFromRotationMatrix(m); if (r.tourne) piece.rotateZ(r.tourne * Math.PI / 180);
    const sw = os.getWorldScale(new T.Vector3()).x, H = (ob('Head').getWorldPosition(new T.Vector3()).y - ob('LeftToeBase').getWorldPosition(new T.Vector3()).y) / 0.66;
    piece.position.copy(mid.clone().multiplyScalar(r.avance || 0.5)).add(up.clone().multiplyScalar(-(r.bas || 0) * H / sw)); piece.scale.setScalar(r.taille * H / sw);   /* (bas : la crosse descendue au creux du poing ferme) */ os.add(piece); piece.userData.q0 = piece.quaternion.clone(); return piece;
  }
  /* LE FLINGUE DE L'ARME PORTEE (13/12/2026, « faut faire un flingue par arme et pour les armes legendaires », Mathieu) : un modele par panoplie et par
     legendaire (blender/roublard-flingues.py, pieces-raton/flingues/flingue-<theme>.glb), meme forme et meme prise que celui du raton ; sans arme ou
     sur une arme inconnue, son flingue de base (canon-raton.glb). Le changement se fait une fois le nouveau charge (pas d'image sans flingue). */
  const LEG_FLINGUE = { wa: 'wawabbit', koulosse: 'koulosse', moon: 'moon', corail: 'corail', dcochon: 'dcochon', chene: 'chene', ancestral: 'ancestral' };
  const fichierCanon = () => { const id = (typeof S_ !== 'undefined' && S_ && S_.equip && S_.equip.arme) || '', b = String(id).split('~')[0].replace(/-rare$/, '');
    let m = /^arme-flingue-(.+)$/.exec(b); if (m) return 'flingues/flingue-' + m[1] + '.glb';
    m = /^leg-(.+)-flingue$/.exec(b); if (m && LEG_FLINGUE[m[1]]) return 'flingues/flingue-' + LEG_FLINGUE[m[1]] + '.glb';
    return 'canon-raton.glb'; };
  let canonFichier = 'canon-raton.glb', canonCharge = false;
  function majCanon() { if (!G || canonCharge || !P_.canon) return; const f = fichierCanon(); if (f === canonFichier) return; canonCharge = true; const ancien = P_.canon, vu = ancien.visible;
    accrocher('canon', f).then((n) => { if (n) { n.visible = vu; if (ancien.parent) ancien.parent.remove(ancien); canonFichier = f; } else { P_.canon = ancien; canonFichier = f; } })
      .catch((e) => { console.warn('flingue', f, e); P_.canon = ancien; canonFichier = f; }).finally(() => { canonCharge = false; }); }
  window.RATON_FLINGUE = () => canonFichier;
  async function accrocher(nom, fichier) {
    const r = REG[nom], os = G.getObjectByName('mixamorig' + r.os) || G.getObjectByName('mixamorig:' + r.os); if (!os) { console.warn('raton : os manquant', r.os); return null; }
    const gl = await new Promise((ok, ko) => chargeur.load(PIECES + fichier + '?v=' + Date.now(), ok, undefined, ko)), piece = gl.scene;
    if (r.main) { piece.userData.lueurs = []; piece.traverse((o) => { if (o.isMesh && /^lueur_/.test(o.name)) {   /* (13/12/2026, « un petit effet lumineux sur les parties qui doivent l'etre », Mathieu : cristaux, yeux, lune, bouts des cartouches ; lumiere additive qui pulse) */
        o.material = new T.MeshBasicMaterial({ color: new T.Color('#' + o.name.slice(6, 12)), transparent: true, opacity: 0.6, depthWrite: false, blending: T.AdditiveBlending }); o.raycast = () => {}; o.renderOrder = 2; piece.userData.lueurs.push(o); return; }
      if (o.isMesh) { const map = o.material.map || null; if (map) { map.encoding = T.LinearEncoding; map.needsUpdate = true; } o.material = matiereB(new T.MeshToonMaterial({ color: map ? new T.Color('#ffffff') : (o.material.color || new T.Color('#888')), map, gradientMap: grad, side: T.DoubleSide }), R); o.raycast = () => {}; } }); G.updateMatrixWorld(true); poserEnMain(piece, os, r); piece.name = 'piece-' + nom; P_[nom] = piece;
      { let zmax = -1e9; const pts = []; piece.traverse((o) => { if (!o.isMesh || /^lueur_/.test(o.name)) return; o.updateMatrix(); const A = o.geometry.attributes.position, v = new T.Vector3(); for (let i = 0; i < A.count; i++) { v.fromBufferAttribute(A, i).applyMatrix4(o.matrix); pts.push(v.clone()); if (v.z > zmax) zmax = v.z; } });
        const bord = pts.filter((v) => v.z > zmax - 0.03), y = bord.reduce((a2, v) => a2 + v.y, 0) / Math.max(1, bord.length); piece.userData.bouche = new T.Vector3(0, y, zmax); }   /* (la bouche du canon : le bout le plus avance, a la hauteur moyenne de son bord) */
      return piece; }
    piece.traverse((o) => { if (o.isMesh) { const map = o.material.map || null; if (map) { map.encoding = T.LinearEncoding; map.needsUpdate = true; } o.material = matiereB(new T.MeshToonMaterial({ color: map ? new T.Color('#ffffff') : (o.material.color || new T.Color('#888')), map, gradientMap: grad, side: T.DoubleSide }), R); o.raycast = () => {}; } });
    G.updateMatrixWorld(true); const w = new T.Vector3(); os.getWorldPosition(w);
    const ob = (n) => (G.getObjectByName('mixamorig' + n) || G.getObjectByName('mixamorig:' + n)).getWorldPosition(new T.Vector3());
    const H = (ob('Head').y - ob('LeftToeBase').y) / 0.66;   /* (la hauteur du perso par ses os : la boite du modele ne tient pas compte de son echelle a l'affichage) */
    const qG = G.getWorldQuaternion(new T.Quaternion()), dx = new T.Vector3(r.pos[0], r.pos[1], r.pos[2]).multiplyScalar(H).applyQuaternion(qG);
    piece.position.copy(w).add(dx); piece.quaternion.copy(qG); if (r.incl) piece.rotateX(r.incl); piece.scale.setScalar(r.taille * H); piece.updateMatrixWorld(true);
    os.attach(piece); piece.userData.q0 = piece.quaternion.clone(); piece.name = 'piece-' + nom; P_[nom] = piece; return piece;
  }
  (async () => {
    for (let k = 0; k < 600 && !(typeof paysanMesh !== 'undefined' && paysanMesh && typeof chargerSquelette === 'function' && typeof scene !== 'undefined'); k++) await att(200);
    await chargerSquelette(NOM, URL_GLB, HAUT); G = clonerSquelette(NOM); an = G.userData.anim;
    await new Promise((ok) => { const s3 = document.createElement('script'); s3.src = 'traces/perso-v2/normales-lissees.js?v=' + Date.now(); s3.onload = ok; s3.onerror = ok; document.head.appendChild(s3); });
    G.traverse((o) => { if (o.isSkinnedMesh && o.name !== 'contour' && window.lisserNormales) lisserNormales(o.geometry, 0.022, 0.09, 0.6); });
    G.traverse((o) => { if (!o.isMesh) return;
      if (o.isSkinnedMesh && o.name !== 'contour') { const map = o.material.map || null; if (map) { map.encoding = T.LinearEncoding; map.needsUpdate = true; } o.material = matiereB(new T.MeshToonMaterial({ color: map ? new T.Color('#ffffff') : new T.Color('#888'), map, gradientMap: grad, skinning: true, side: T.DoubleSide }), R); }
      else if (o.isSkinnedMesh && o.name === 'contour') o.visible = false; });
    G.traverse((o) => { o.raycast = () => {}; });
    jouer('reposH_1', 0, 1, true); an.mixer.update(0); G.updateMatrixWorld(true);
    await accrocher('queue', 'queue-raton.glb'); await accrocher('bombe', 'bombe-raton.glb'); await accrocher('canon', 'canon-raton.glb'); if (P_.canon) P_.canon.visible = false;
    if (FEMME) await accrocher('houppe', 'houppe-ratonF.glb');
    await new Promise((ok) => { const s3 = document.createElement('script'); s3.src = 'traces/perso-v2/capes-squelette.js?v=' + Date.now(); s3.onload = ok; s3.onerror = ok; document.head.appendChild(s3); });
    await new Promise((ok) => { const s4 = document.createElement('script'); s4.src = 'traces/perso-v2/coiffes-squelette.js?v=' + Date.now(); s4.onload = ok; s4.onerror = ok; document.head.appendChild(s4); });
    G.userData.nomSq = NOM; window.RATON2 = G; window.RATON_POSE = (nom, f) => { const a = an.A[nom]; if (!a) return 'absent ' + nom; an.mixer.stopAllAction(); a.reset(); a.play(); a.time = a.getClip().duration * f; an.mixer.update(0); G.updateMatrixWorld(true); return nom; }; window.RATON_PIECES = P_; requestAnimationFrame(image);
    try { toast('Essai : Roublard raton a squelette joue a ta place (rien n est sauvegarde en ligne).'); } catch (e) { /* rien */ }
  })().catch((e) => console.error('essai raton', e));
})();
