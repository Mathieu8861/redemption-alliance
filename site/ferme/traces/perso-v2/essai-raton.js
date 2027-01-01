window.__suivi = window.__suivi || ((G, P) => {
  const S = window.__suiviEtat = window.__suiviEtat || { p: null, r: 0, t: performance.now() }, now = performance.now(), dt = Math.min(0.1, (now - S.t) / 1000); S.t = now;
  if (!S.p || S.p.distanceTo(P.position) > 1.5) { S.p = P.position.clone(); S.r = P.rotation.y; }
  else { S.p.lerp(P.position, 1 - Math.exp(-dt * 22)); let dr = P.rotation.y - S.r; dr = Math.atan2(Math.sin(dr), Math.cos(dr)); S.r += dr * (1 - Math.exp(-dt * 16)); }
  G.position.copy(S.p); G.rotation.y = S.r; });
/* ESSAI DU ROUBLARD RATON A SQUELETTE A LA PLACE DU PERSO (13/12/2026, copie allegee de essai-osa.js). En local : jeu.html?test=1&rat2=1 (=f : la ratonne).
   Le perso du jeu travaille, invisible ; le raton se cale sur lui et joue attente, marche, course, un tir a chaque attaque (en attendant une vraie animation
   de pistolet : le bras tendu du sort a une main), saut, mort. Ses pieces a part (blender/pieces-raton.py) sont accrochees a ses os : la queue au bassin
   (elle ondule), la grosse bombe au haut du dos, le canon a la main droite (en combat seulement), la houppe de la ratonne sur le crane. Rien n'est sauvegarde.
   UNE FABRIQUE (14/12/2026, le labo a plusieurs : « pour le labo vas-y, mets tout ce qu'il faut faire », Mathieu) : creerRaton fait un raton qui suit un perso
   (le sien, ou l'avatar d'un coequipier Roublard, 29zr) ; chaque raton a ses pieces, son flingue, sa visee et ses animations. Le raton est range dans
   userData.raton du perso qu'il suit : les tirs et les sorts (29zzv-roublard.js) partent du flingue du raton du perso en train d'agir (le sien, ou celui de
   l'avatar pendant un rejeu). Les pieces (queue, bombe, flingues) sont chargees une fois et copiees pour chaque raton. */
(() => {
  const RAT2 = /[?&]rat2=(1|f)/i.test(location.search);   /* (13/12 : sans ?rat2, le raton vient de la classe Roublard, 29zzv-roublard.js ; la ratonne si le perso est une femme) */
  const PIECES = 'assets/modeles/essais/persos/pieces-raton/';
  const R = { ombre: { value: new T.Vector3(0.78, 0.77, 0.83) }, dir: RENDU_B.dir, cle: 'raton', lisse: [-0.12, 0.32], contour: '#3b2a1c', ep: 0.0045 };
  // (les reglages des pieces, en part de la hauteur du perso, dans son repere : x a sa gauche, y en haut, z devant)
  const regDe = (femme) => ({
    queue: { os: 'Hips', pos: [0, -0.05, -0.065], taille: 0.4 },   /* (13/12 : « la queue est pas reliee au corps », Mathieu : rentree dans le bas du dos) */
    bombe: femme ? { os: 'Spine2', pos: [0, 0.0, -0.13], taille: 0.33 } : { os: 'Spine2', pos: [0, -0.01, -0.15], taille: 0.45 },   /* (13/12/2026 : +50 % sur le raton, « bombe plus petite » pour la ratonne, plus fine : elle cachait ses capes) */
    canon: { os: 'RightHand', main: true, avance: 0.8, bas: 0.02, taille: 0.29, tourne: 0 },   /* (13/12/2026, « commence le flingue » : tenu dans le repere de la main, canon dans l'axe poignet-doigts, le dessus du cote du pouce ; avance : ou tombe la crosse entre le poignet et la base des doigts ; tourne : roulis en degres ; reglages choisis sur les vues de blender/arme-en-main.py, main fermee, flingue refait a la main) */
    houppe: { os: 'Head', pos: [0, 0.17, -0.1], taille: 0.3, incl: -0.55 },   /* (13/12 : « un peu a l'arriere de sa tete, pas sur le dessus », Mathieu : reculee et penchee vers l'arriere) */
  });
  const serre = (R_, femme) => { if (typeof CLASSES_STYLE_ICI !== 'undefined' && CLASSES_STYLE_ICI) R_.bombe.pos[2] += femme ? 0.034 : 0.012; return R_; };   /* (26/12/2026 : le corps refait est plus fin, la bombe flottait derriere le dos ; anciens corps inchanges) */
  const att = (ms) => new Promise((r) => setTimeout(r, ms));
  const SANS_HOUPPE = ['craqueleur', 'boufcoul', 'chafer', 'chafervisiere', 'tortue', 'leg-croc', 'leg-cochon', 'croquevase', 'crachopaud'];   /* (13/12/2026, Mathieu : « craqueleur, cochon, squelette, tortue, croca legendaire, dragon cochon legendaire, croquevase, crachopode ») */
  const vEssai = (f) => (/^(localhost|127\.0\.0\.1|\[::1\])$/.test(location.hostname) ? Date.now() : ((typeof VERSIONS_FICHIERS !== 'undefined' && VERSIONS_FICHIERS[f]) || VERSION_MODELES));   /* (14/12/2026, le poids : en ligne une version fixe, le cache sert) */
  const PIECES_CHARGEES = {};
  const chargerPiece = (f) => PIECES_CHARGEES[f] || (PIECES_CHARGEES[f] = new Promise((ok, ko) => chargeur.load(PIECES + f + '?v=' + vEssai(f), ok, undefined, ko)).catch((e) => { delete PIECES_CHARGEES[f]; throw e; }));
  const script = (src) => new Promise((ok) => { const s = document.createElement('script'); s.src = src + '?v=' + Date.now(); s.onload = ok; s.onerror = ok; document.head.appendChild(s); });
  let SCRIPTS = null;
  const chargerScripts = () => SCRIPTS || (SCRIPTS = (async () => { if (!window.lisserNormales) await script('traces/perso-v2/normales-lissees.js'); if (!window.capesSquelette) await script('traces/perso-v2/capes-squelette.js'); if (!window.coiffesSquelette) await script('traces/perso-v2/coiffes-squelette.js'); })());
  const LEG_FLINGUE = { wa: 'wawabbit', koulosse: 'koulosse', moon: 'moon', corail: 'corail', dcochon: 'dcochon', chene: 'chene', ancestral: 'ancestral' };
  const fichierCanonDe = (arme) => { const b = String(arme || '').split('~')[0].replace(/-rare$/, '');
    let m = /^arme-flingue-(.+)$/.exec(b); if (m) return 'flingues/flingue-' + m[1] + '.glb';
    m = /^leg-(.+)-flingue$/.exec(b); if (m && LEG_FLINGUE[m[1]]) return 'flingues/flingue-' + LEG_FLINGUE[m[1]] + '.glb';
    return 'canon-raton.glb'; };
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

  /* o : { local, femme, cible() le perso suivi, etat() sa partie (perso, equip), roub() la classe Roublard, enCombat(), aTerre(), cibleCombat() } */
  async function creerRaton(o) {
    const NOM = o.femme ? 'ratonF' : 'raton', URL_GLB = 'assets/modeles/essais/persos/' + NOM + '-anime.glb', HAUT = o.femme ? 1.45 : 1.5;
    const REG = o.local ? (window.RATON_REG = window.RATON_REG || serre(regDe(o.femme), o.femme)) : serre(regDe(o.femme), o.femme);
    let G = null, an = null, etat = null, p0 = null, vit = 0, tAvant = performance.now(), attaqueVue = null, enCombat = false, occupeJusque = 0, dp = 0, viseJusque = 0, tQ = 0, fini = false;
    const P_ = {};   // (les pieces accrochees)
    const I = { local: !!o.local, G: null, P_, dernierTir: 0 };
    const dernierTir = () => Math.max(I.dernierTir, o.local ? (window.__ratonDernierTir || 0) : 0);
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
    const POSE_VISEE = 0.38;
    function viser(s) { if (!an) return; viseJusque = Math.max(viseJusque, performance.now() + s * 1000); if (etat === 'visee') return; etat = 'visee'; const A = jouerAnim(an, 'tir_1', 0.1); if (!A) return;
      A.setLoop(T.LoopOnce, 1); A.clampWhenFinished = true; A.time = A.getClip().duration * 0.24; A.timeScale = 1.6; }   /* (fondu de 0,1 s depuis la marche ou l'attente : pas de saut) */
    function tenirVisee() { const A = an.A.tir_1; if (A && A.time >= A.getClip().duration * POSE_VISEE) { A.time = A.getClip().duration * POSE_VISEE; A.timeScale = 0; } }
    I.viser = viser; I.tir = () => { I.dernierTir = performance.now(); viser(1.2); }; I.rafale = (n, ecart) => { I.dernierTir = performance.now(); viser(n * ecart + 0.9); };
    function queueVivante(dt) {   // (la queue ondule : plus vite et plus fort en courant)
      const q = P_.queue; if (!q) return; tQ += dt * (vit > 3 ? 9 : vit > 0.5 ? 6 : 2.5); const amp = vit > 3 ? 0.35 : vit > 0.5 ? 0.22 : 0.1;
      q.quaternion.copy(q.userData.q0); q.rotateY(Math.sin(tQ) * amp); q.rotateX(Math.sin(tQ * 0.5) * amp * 0.3);
    }
    const avecEtat = (f) => { if (o.local) return f(); const s0 = S_; S_ = o.etat(); try { return f(); } finally { S_ = s0; } };   /* (la coiffe et la cape d'un coequipier : sa tenue a lui) */
    function image() {
      if (fini) return; requestAnimationFrame(image);
      const now = performance.now(); if (persoAttend(tAvant)) return; const dt = Math.min(0.1, (now - tAvant) / 1000); tAvant = now;
      const P = o.cible(); if (!G || !P) return;
      if (P.userData.raton !== I) P.userData.raton = I;
      avecEtat(() => { if (window.capesSquelette) try { capesSquelette.maj(G); } catch (e) { console.warn('cape', e); } if (window.coiffesSquelette) try { coiffesSquelette.maj(G); } catch (e) { console.warn('coiffe', e); } });
      if (!o.roub()) { if (G.visible) { G.visible = false; P.visible = true; } return; }   /* (le perso a change de classe : le raton s'efface) */
      if (!G.visible) G.visible = true;
      if (P.visible) P.visible = false;
      if (G.parent !== scene) scene.add(G);
      const p = P.position; if (!p0) p0 = p.clone(); const d = Math.hypot(p.x - p0.x, p.z - p0.z); p0.copy(p);
      if (d > 1e-4) { dp = now; if (o.local) window.__dp = now; } const arret = now - dp > 130, cibleV = arret ? 0 : (dt > 0 ? d / dt : 0); vit += (cibleV - vit) * Math.min(1, dt * (cibleV < vit ? 16 : 2.5)); if (arret) vit = 0;
      if (o.local && window.RATON_FIGE) { if (G.parent !== scene) scene.add(G); return; }   /* (les bancs posent eux-memes le perso, sa place et une image d'un geste) */
      G.position.copy(p); G.rotation.y = P.rotation.y; if (!o.local && o.aTerre()) G.position.y -= 0.25;   /* (un coequipier a terre : son avatar est souleve et couche, 29zr ; le raton joue sa mort au sol) */
      if (o.local && !rendu.__rat2) { const r0 = rendu.render.bind(rendu); rendu.__rat2 = true; rendu.render = (s_, c_) => { const L = window.RATON2, P2 = typeof paysanMesh !== 'undefined' && paysanMesh; if (L && P2 && L.parent && !window.RATON_FIGE && P2.userData.raton && P2.userData.raton.G === L) { window.__suivi(L, P2); L.updateMatrixWorld(true); } return r0(s_, c_); }; }
      const u = P.userData;
      if (o.aTerre()) {
        if (etat !== 'mort_1') { etat = null; const am = jouer('mort_1', 0.15, 1); if (am) { am.setLoop(T.LoopOnce, 1); am.clampWhenFinished = true; } etat = 'mort_1'; }
        occupeJusque = 0; an.mixer.update(dt); return; }
      enCombat = o.enCombat();
      if (P_.houppe) P_.houppe.visible = !(SANS_HOUPPE.includes(G.userData.coiffeVoulue || '') || (G.userData.coiffeVoulue === 'labo-viseur' && !!G.userData.coiffeSq) || /^(p12|app(?!flammes|aureole|bandeau))/.test(G.userData.coiffeVoulue || ''));   /* (13/12/2026 : la houppe de la ratonne retiree sous ces coiffes, dans le jeu aussi et plus seulement sur la planche) */
      majCanon();
      if (P_.canon && P_.canon.userData.lueurs && P_.canon.userData.lueurs.length) { const k = 0.45 + 0.3 * Math.sin(now / 1000 * 3.2); P_.canon.userData.lueurs.forEach((x) => { x.material.opacity = k; }); }
      if (P_.canon) P_.canon.visible = enCombat || now - dernierTir() < 6000 || !!(o.local && typeof arene !== 'undefined' && arene && arene.active);   /* (13/12, « je vois pas mon arme », Mathieu : le combat de test ne passait pas par combat ; le flingue sort aussi des qu'il attaque, et reste 6 s) */
      const a = u.attaque || null;
      if (u.enVol) { if (etat !== 'bond_1') { etat = null; jouer('bond_1', 0.08, 1.25); } occupeJusque = now + 120; }
      else if (a && a !== attaqueVue) { attaqueVue = a; I.dernierTir = now; if (P_.canon) P_.canon.visible = true;
        if (o.roub() && (!RAT2 || !o.local || (typeof classeDe === 'function' && classeDe() === 'roub'))) viser(0.9);   /* (la classe Roublard : il vise bras tendu, le coup part du flingue, 29zzv-roublard.js) */
        else { geste('tir_1', 1.6); const ang = u.angle; setTimeout(() => tirer(ang), duree('tir_1') / 1.6 * 0.38 * 1000); } }   /* (l'essai ?rat2 sur une autre classe : le geste entier et le tir d'essai) */
      { const cb = o.cibleCombat(); if (o.local && typeof classeDe === 'function' && classeDe() === 'roub' && enCombat && cb && cb.etat === 'actif' && vit < 1.2 && !u.enVol) viser(0.4); }   /* (13/12 : il vise des qu'il a une cible, les balles partent du flingue deja leve) */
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
    // LE TIR DU FLINGUE D'ESSAI (13/12/2026 : le flash a la bouche et la balle explosive ; seulement l'essai ?rat2 sur une autre classe, le Roublard tire par 29zzv)
    const hautPerso = () => { const ob = (n) => G.getObjectByName('mixamorig' + n) || G.getObjectByName('mixamorig:' + n); return (ob('Head').getWorldPosition(new T.Vector3()).y - ob('LeftToeBase').getWorldPosition(new T.Vector3()).y) / 0.66; };
    function tirer(ang, portee) {
      const c = P_.canon; if (!c || !c.visible || !G) return; G.updateMatrixWorld(true);
      const H = hautPerso(), b0 = c.localToWorld((c.userData.bouche || new T.Vector3(0, 0.2, 1)).clone()), dir = new T.Vector3(0, 0, 1).transformDirection(c.matrixWorld);
      const flash = new T.Group(), f1 = new T.Mesh(new T.SphereGeometry(1, 16, 12), matB('#fff3a0', 1)), f2 = new T.Mesh(new T.ConeGeometry(0.6, 2.2, 8), matB('#ff9a2a', 0.9));
      f2.rotation.x = Math.PI / 2; f2.position.z = 1.1; flash.add(f1, f2); flash.position.copy(b0); flash.lookAt(b0.clone().add(dir)); flash.rotateZ(Math.random() * 6.28);
      effet(flash, 0.12, (t) => { flash.scale.setScalar(H * 0.13 * (1 + 0.6 * Math.sin(t * Math.PI))); f1.material.opacity = 1 - t; f2.material.opacity = 0.9 * (1 - t); });
      fumee(b0.clone().add(dir.clone().multiplyScalar(H * 0.05)), H * 0.12, 3);
      let cible = null; const cb = typeof combat !== 'undefined' && combat && combat.monstres ? combat.monstres : [];
      const avant = new T.Vector3(Math.sin(ang), 0, Math.cos(ang)); let meilleur = 1e9;
      cb.forEach((x) => { if (x.etat !== 'actif') return; const d = new T.Vector3(x.x - b0.x, 0, x.z - b0.z), l = d.length(); if (l > 14 || d.normalize().dot(avant) < 0.5) return; if (l < meilleur) { meilleur = l; cible = x; } });
      const fin = cible ? new T.Vector3(cible.x, (cible.mesh ? cible.mesh.position.y : b0.y - H * 0.4) + H * 0.35, cible.z) : b0.clone().add(avant.clone().multiplyScalar(H * (portee || 5))).setY(b0.y);
      const balle = new T.Group(), corps = new T.Mesh(new T.SphereGeometry(1, 12, 8), matB('#c8321e', 1)), lueur = new T.Mesh(new T.SphereGeometry(1, 12, 8), matB('#ffb14a', 0.6));
      corps.scale.set(0.6, 0.6, 1); lueur.scale.setScalar(1.25); balle.add(lueur, corps); balle.position.copy(b0); balle.lookAt(fin); balle.scale.setScalar(H * 0.075);
      const L = b0.distanceTo(fin), v = H * 10, d = Math.max(0.08, L / v);
      effet(balle, d, (t) => { balle.position.lerpVectors(b0, fin, t); balle.position.y += Math.sin(t * Math.PI) * L * 0.04; lueur.material.opacity = 0.45 + 0.3 * Math.sin(t * 40);
        if (Math.random() < 0.6) { const tr = new T.Mesh(new T.SphereGeometry(1, 6, 4), matB('#ffcf7a', 0.7)); tr.position.copy(balle.position); effet(tr, 0.25, (u2) => { tr.scale.setScalar(H * 0.04 * (1 - u2)); tr.material.opacity = 0.7 * (1 - u2); }); }
        if (t >= 1) { exploser(fin, H); return true; } });
    }
    I.tirer = (ang, portee) => tirer(ang == null && G ? G.rotation.y : ang, portee); I.exploser = (p) => exploser(p, hautPerso());
    // (une arme tenue en main : posee dans le repere de la main, d'apres ses os ; canon de la piece = son +z, dessus = son +y, crosse a l'origine)
    function poserEnMain(piece, os, r) {
      const ob = (n) => G.getObjectByName('mixamorig' + n) || G.getObjectByName('mixamorig:' + n), loc = (n) => { const x = ob(n); return x ? os.worldToLocal(x.getWorldPosition(new T.Vector3())) : null; };
      const mid = loc('RightHandMiddle1') || loc('RightHandIndex1'), idx = loc('RightHandIndex1'), pin = loc('RightHandPinky1') || loc('RightHandRing1');   /* (le squelette des ratons n'a que l'index : le dessus de l'arme suit alors l'axe x de la main, reglable par tourne) */
      const f = mid.clone().normalize(), up0 = idx && pin ? idx.clone().sub(pin) : new T.Vector3(1, 0, 0), up = up0.sub(f.clone().multiplyScalar(up0.dot(f))).normalize(), x = new T.Vector3().crossVectors(up, f).normalize();
      const m = new T.Matrix4().makeBasis(x, up, f); piece.quaternion.setFromRotationMatrix(m); if (r.tourne) piece.rotateZ(r.tourne * Math.PI / 180);
      const sw = os.getWorldScale(new T.Vector3()).x, H = G.userData.hMain || (G.userData.hMain = (ob('Head').getWorldPosition(new T.Vector3()).y - ob('LeftToeBase').getWorldPosition(new T.Vector3()).y) / 0.66);   /* (13/12/2026, « il tient pas son arme dans sa main », Mathieu : la hauteur est prise une fois, a la pose d'attente du chargement ; un changement d'arme en pleine visee ou en course la mesurait fausse, le flingue sortait petit et loin de la main) */
      piece.position.copy(mid.clone().multiplyScalar(r.avance || 0.5)).add(up.clone().multiplyScalar(-(r.bas || 0) * H / sw)); piece.scale.setScalar(r.taille * H / sw);   /* (bas : la crosse descendue au creux du poing ferme) */ os.add(piece); piece.userData.q0 = piece.quaternion.clone(); return piece;
    }
    /* LE FLINGUE DE L'ARME PORTEE (13/12/2026, « faut faire un flingue par arme et pour les armes legendaires », Mathieu) : un modele par panoplie et par
       legendaire (blender/roublard-flingues.py, pieces-raton/flingues/flingue-<theme>.glb), meme forme et meme prise que celui du raton ; sans arme ou
       sur une arme inconnue, son flingue de base (canon-raton.glb). Le changement se fait une fois le nouveau charge (pas d'image sans flingue). */
    const fichierCanon = () => { const e = o.etat(); return fichierCanonDe(e && e.equip && e.equip.arme); };
    let canonFichier = 'canon-raton.glb', canonCharge = false;
    function majCanon() { if (!G || canonCharge || !P_.canon) return; const f = fichierCanon(); if (f === canonFichier) return; canonCharge = true; const ancien = P_.canon, vu = ancien.visible;
      accrocher('canon', f).then((n) => { if (n) { n.visible = vu; if (ancien.parent) ancien.parent.remove(ancien); canonFichier = f; } else { P_.canon = ancien; canonFichier = f; } })
        .catch((e) => { console.warn('flingue', f, e); P_.canon = ancien; canonFichier = f; }).finally(() => { canonCharge = false; }); }
    I.flingue = () => canonFichier;
    async function accrocher(nom, fichier) {
      const r = REG[nom], os = G.getObjectByName('mixamorig' + r.os) || G.getObjectByName('mixamorig:' + r.os); if (!os) { console.warn('raton : os manquant', r.os); return null; }
      const gl = await chargerPiece(fichier), piece = gl.scene.clone(true);   /* (une copie : la piece chargee une fois sert a tous les ratons) */
      if (r.main) { piece.userData.lueurs = []; piece.traverse((x) => { if (x.isMesh && /^lueur_/.test(x.name)) {   /* (13/12/2026, « un petit effet lumineux sur les parties qui doivent l'etre », Mathieu : cristaux, yeux, lune, bouts des cartouches ; lumiere additive qui pulse) */
          x.material = new T.MeshBasicMaterial({ color: new T.Color('#' + x.name.slice(6, 12)), transparent: true, opacity: 0.6, depthWrite: false, blending: T.AdditiveBlending }); x.raycast = () => {}; x.renderOrder = 2; piece.userData.lueurs.push(x); return; }
        if (x.isMesh) { const map = x.material.map || null; if (map) { map.encoding = T.LinearEncoding; map.needsUpdate = true; } x.material = matiereB(new T.MeshToonMaterial({ color: map ? new T.Color('#ffffff') : (x.material.color || new T.Color('#888')), map, gradientMap: grad, side: T.DoubleSide }), R); x.raycast = () => {}; } }); G.updateMatrixWorld(true); poserEnMain(piece, os, r); piece.name = 'piece-' + nom; P_[nom] = piece;
        { let zmax = -1e9; const pts = []; piece.traverse((x) => { if (!x.isMesh || /^lueur_/.test(x.name)) return; x.updateMatrix(); const A = x.geometry.attributes.position, v = new T.Vector3(); for (let i = 0; i < A.count; i++) { v.fromBufferAttribute(A, i).applyMatrix4(x.matrix); pts.push(v.clone()); if (v.z > zmax) zmax = v.z; } });
          const bord = pts.filter((v) => v.z > zmax - 0.03), y = bord.reduce((a2, v) => a2 + v.y, 0) / Math.max(1, bord.length); piece.userData.bouche = new T.Vector3(0, y, zmax); }   /* (la bouche du canon : le bout le plus avance, a la hauteur moyenne de son bord) */
        return piece; }
      piece.traverse((x) => { if (x.isMesh) { const map = x.material.map || null; x.userData.matPiece = nom + (map ? '' : '-' + x.material.name); if (map) { map.encoding = T.LinearEncoding; map.needsUpdate = true; } x.material = matiereB(new T.MeshToonMaterial({ color: map ? new T.Color('#ffffff') : (x.material.color || new T.Color('#888')), map, gradientMap: grad, side: T.DoubleSide }), R); x.raycast = () => {}; } });
      G.updateMatrixWorld(true); const w = new T.Vector3(); os.getWorldPosition(w);
      const ob = (n) => (G.getObjectByName('mixamorig' + n) || G.getObjectByName('mixamorig:' + n)).getWorldPosition(new T.Vector3());
      const H = (ob('Head').y - ob('LeftToeBase').y) / 0.66;   /* (la hauteur du perso par ses os : la boite du modele ne tient pas compte de son echelle a l'affichage) */
      const qG = G.getWorldQuaternion(new T.Quaternion()), dx = new T.Vector3(r.pos[0], r.pos[1], r.pos[2]).multiplyScalar(H).applyQuaternion(qG);
      piece.position.copy(w).add(dx); piece.quaternion.copy(qG); if (r.incl) piece.rotateX(r.incl); piece.scale.setScalar(r.taille * H); piece.updateMatrixWorld(true);
      os.attach(piece); piece.userData.q0 = piece.quaternion.clone(); piece.name = 'piece-' + nom; P_[nom] = piece; return piece;
    }
    I.fin = () => { fini = true; const P = o.cible(); if (P && P.userData.raton === I) P.userData.raton = null; if (G && G.parent) G.parent.remove(G); };   /* (un coequipier qui s'en va : son raton quitte la scene ; ses formes sont partagees, rien n'est libere) */
    await chargerSquelette(NOM, URL_GLB, HAUT); if (fini) return I; G = clonerSquelette(NOM); an = G.userData.anim; I.G = G;
    await chargerScripts();
    G.traverse((x) => { if (x.isSkinnedMesh && x.name !== 'contour' && window.lisserNormales && !x.geometry.userData.lisseRaton) { lisserNormales(x.geometry, 0.022, 0.09, 0.6); x.geometry.userData.lisseRaton = true; } });   /* (les formes sont partagees entre les ratons : lissees une seule fois) */
    G.traverse((x) => { if (!x.isMesh) return;
      if (x.isSkinnedMesh && x.name !== 'contour') { const map = x.material.map || null; if (map) { map.encoding = T.LinearEncoding; map.needsUpdate = true; } x.material = matiereB(new T.MeshToonMaterial({ color: map ? new T.Color('#ffffff') : new T.Color('#888'), map, gradientMap: grad, skinning: true, side: T.DoubleSide }), R); }
      else if (x.isSkinnedMesh && x.name === 'contour') x.visible = false; });
    G.traverse((x) => { x.raycast = () => {}; });
    if (o.local && window.couleursPerso && typeof S_ !== 'undefined' && S_ && S_.perso && S_.perso.couleurs) couleursPerso.habiller(G, NOM, S_.perso.couleurs);   /* (les couleurs choisies a la creation, 29zzx, 14/12/2026 ; celles des coequipiers ne passent pas encore) */
    jouer('reposH_1', 0, 1, true); an.mixer.update(0); G.updateMatrixWorld(true);
    await accrocher('queue', 'queue-raton.glb'); await accrocher('bombe', 'bombe-raton.glb'); await accrocher('canon', 'canon-raton.glb'); if (P_.canon) P_.canon.visible = false;
    if (o.femme) await accrocher('houppe', 'houppe-ratonF.glb');
    if (o.local && window.couleursPerso && typeof S_ !== 'undefined' && S_ && S_.perso && S_.perso.couleurs) couleursPerso.habiller(G, NOM, S_.perso.couleurs);   /* (encore une fois, pieces accrochees : la queue et la touffe prennent les couleurs de la fourrure, 14/12/2026) */
    G.userData.nomSq = NOM; G.userData.raton = I; if (!o.local) G.userData.coequipier = true;
    I.pose = (nom, f) => { const a = an.A[nom]; if (!a) return 'absent ' + nom; an.mixer.stopAllAction(); a.reset(); a.play(); a.time = a.getClip().duration * f; an.mixer.update(0); G.updateMatrixWorld(true); return nom; };
    I.diag = () => { const A = an.A.tir_1; return { etat, t: A && +A.time.toFixed(2), d: A && +A.getClip().duration.toFixed(2), ts: A && A.timeScale, w: A && +A.getEffectiveWeight().toFixed(2), run: A && A.isRunning(), vise: Math.round(viseJusque - performance.now()) }; };
    if (fini) return I; requestAnimationFrame(image); return I;
  }
  window.creerRaton = creerRaton;

  /* le raton du joueur (la classe Roublard, ou l'essai ?rat2) */
  if (window.__ratonLocalLance) return; window.__ratonLocalLance = true;
  (async () => {
    for (let k = 0; k < 600 && !(typeof paysanMesh !== 'undefined' && paysanMesh && typeof chargerSquelette === 'function' && typeof scene !== 'undefined'); k++) await att(200);
    while (!(RAT2 || (typeof classeDe === 'function' && classeDe() === 'roub'))) await att(500);   /* (le script peut venir pour le raton d'un coequipier : le sien n'est fait que si le perso est un Roublard) */
    const femme = /[?&]rat2=f/i.test(location.search) || (!RAT2 && typeof sexeDe === 'function' && sexeDe() === 'f');
    const I = await creerRaton({ local: true, femme, cible: () => (typeof paysanMesh !== 'undefined' ? paysanMesh : null), etat: () => (typeof S_ !== 'undefined' ? S_ : null),
      roub: () => RAT2 || (typeof classeDe === 'function' && classeDe() === 'roub'), enCombat: () => { const c = typeof combat !== 'undefined' ? combat : null; return !!(c && !c.fin); },
      aTerre: () => !!(window.persoAuSol && typeof paysanMesh !== 'undefined' && persoAuSol(paysanMesh)), cibleCombat: () => (typeof combat !== 'undefined' && combat ? combat.cible : null) });
    window.RATON = I; window.RATON2 = I.G; window.RATON_PIECES = I.P_; window.RATON_TIR = I.tir; window.RATON_RAFALE = I.rafale; window.RATON_FLINGUE = I.flingue; window.RATON_POSE = I.pose; window.RATON_DIAG = I.diag;
    window.RATON_EXPLOSER = I.exploser; window.RATON_TIRER = I.tirer;
    try { toast('Essai : Roublard raton a squelette joue a ta place (rien n est sauvegarde en ligne).'); } catch (e) { /* rien */ }
  })().catch((e) => console.error('essai raton', e));
})();
