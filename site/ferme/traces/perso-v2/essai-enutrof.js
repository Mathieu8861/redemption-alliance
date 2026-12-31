/* L'ENUTROF JOUABLE (18/12/2026, Mathieu par Discord : « commence à réaliser des animations de sort et d'attaque, de déplacement etc sur l'enutrof femme »,
   « oublie pas d'adapter les items au perso aussi ») : la vieille Enutrof de l'HDV (blender/monstre-anime.py, squelette enuF, assets/modeles/essais/persos/
   enuF-anime.glb) joue a la place du perso de la classe Enutrof (js/29zzvb-enutrof.js), sur le modele du Roublard (essai-raton.js) :
   - le perso du jeu travaille, invisible ; l'Enutrof se cale sur lui et joue attente, marche (lente, a petits pas), course, saut, mort ;
   - ses gestes de combat : coup de pelle de haut en bas ou en travers (de pres), revers de pelle qui lance les kamas (de loin), moulinet au ras du sol
     (son sort, la Pelle tellurique), combinaison (ses ultis) ; chaque geste est cale pour que son coup tombe a l'instant ou le jeu compte les degats ;
   - ses pieces (blender/enutrof-pieces.py, assets/modeles/jeu/enutrof-pieces.glb) : le coffre au dos (range sous une cape), la pelle au dos hors combat,
     en main en combat (aux couleurs de la panoplie de l'arme portee), le chignon (range sous une coiffe), les lunettes ;
   - coiffes et capes ajustees sur elle (coiffes-enuF*.glb, capes-enuF.glb ; traces/perso-v2/coiffes-enuF.sh et capes-enuF.sh). */
window.__suivi = window.__suivi || ((G, P) => {   /* (le suivi doux du perso, comme essai-raton.js : pas d'a-coup quand le jeu le recale) */
  const S = window.__suiviEtat = window.__suiviEtat || { p: null, r: 0, t: performance.now() }, now = performance.now(), dt = Math.min(0.1, (now - S.t) / 1000); S.t = now;
  if (!S.p || S.p.distanceTo(P.position) > 1.5) { S.p = P.position.clone(); S.r = P.rotation.y; }
  else { S.p.lerp(P.position, 1 - Math.exp(-dt * 22)); let dr = P.rotation.y - S.r; dr = Math.atan2(Math.sin(dr), Math.cos(dr)); S.r += dr * (1 - Math.exp(-dt * 16)); }
  G.position.copy(S.p); G.rotation.y = S.r; });
(() => {
  /* LES DEUX ENUTROF (22/12/2026, l'homme a la barbe pleine, « A, barbe pleine » puis « Oui, lance la 3D », Mathieu) : meme classe, memes gestes, chacun son modele et ses pieces */
  const ENUS = { f: { url: 'assets/modeles/essais/persos/enuF-anime.glb', pieces: 'assets/modeles/jeu/enutrof-pieces.glb', haut: 1.35, cle: 'enuFperso', sq: 'enuF', sens: { canne: 1, epaule: 0, coup: 0 }, paume: true },
    m: { url: 'assets/modeles/essais/persos/enuH-anime.glb', pieces: 'assets/modeles/jeu/enutrof-pieces-h.glb', haut: 1.4, cle: 'enuHperso', sq: 'enuH', vire: -1.64, sens: { canne: 0, epaule: 1, coup: 1 }, tete: [0.25, 0.27] } };   /* (CLE : pas « enuF », que l'HDV charge deja depuis un autre fichier, sans les gestes de combat) */
  /* L'ENUTROF DU DESSIN (24/12/2026, d'apres le dessin de la copine de Mathieu, « tu peux animer les deux ») : un deuxieme couple, a la pioche de chercheur d'or, le coffre
     toujours au dos. ETEINT PAR DEFAUT : window.ENU_DESSIN = true le choisit (en direct aussi). Tout ce qu'il a en propre est dans enutrof-dessin.js, charge a ce moment-la ;
     ses gestes sont ceux de l'ancien (memes noms, memes durees, memes instants), plus ceux du kit : pichenette, planter, wagonnet, creuser, sortir, ruee, grisou. */
  if (window.ENU_DESSIN == null) window.ENU_DESSIN = false;
  const ENUS_DESSIN = { f: { dessin: true, url: 'assets/modeles/essais/persos/enuDF-anime.glb', pieces: 'assets/modeles/essais/persos/enuDF-pieces.glb', haut: 1.35, cle: 'enuDFperso', sq: 'enuDF', recul: 0.0454 },
    m: { dessin: true, url: 'assets/modeles/essais/persos/enuDH-anime.glb', pieces: 'assets/modeles/essais/persos/enuDH-pieces.glb', haut: 1.4, cle: 'enuDHperso', sq: 'enuDH', recul: 0.0469 } };   /* (recul : le coffre s'ecarte du dos de l'epaisseur d'une cape) */
  const R = { ombre: { value: new T.Vector3(0.8, 0.79, 0.82) }, dir: RENDU_B.dir, cle: 'enutrof', lisse: [-0.12, 0.32], contour: '#3b2a1c', ep: 0.0045 };
  const OS_PIECES = { coffre: 'Spine2', pelledos: 'Spine2', chignon: 'Head', lunettes: 'Head', pelle: 'RightHand' };
  const COUL_PIECES = { rouge_noel: '#bc2133', rouge_noel_ombre: '#93182a', fourrure: '#f6f1e9' };
  const SANS_CHIGNON = () => true;   /* (toute coiffe range le chignon dessous : il sort du crane, aucune coiffe ne le laisse passer proprement) */
  const att = (ms) => new Promise((r) => setTimeout(r, ms));
  const script = (src) => new Promise((ok) => { const s = document.createElement('script'); s.src = src + '?v=' + Date.now(); s.onload = ok; s.onerror = ok; document.head.appendChild(s); });
  let SCRIPTS = null;
  const chargerScripts = () => SCRIPTS || (SCRIPTS = (async () => { if (!window.lisserNormales) await script('traces/perso-v2/normales-lissees.js'); if (!window.capesSquelette) await script('traces/perso-v2/capes-squelette.js'); if (!window.coiffesSquelette) await script('traces/perso-v2/coiffes-squelette.js'); })());
  const scriptDessin = () => (window.enuDessin ? Promise.resolve() : script('traces/perso-v2/enutrof-dessin.js'));
  const PIECES = {};
  const chargerPieces = (url) => PIECES[url] || (PIECES[url] = new Promise((ok, ko) => chargeur.load(url + '?v=' + VERSION_MODELES, (gl) => { (/enuD[FH]/.test(url) ? sansTrait(gl) : gl).scene.updateMatrixWorld(true); ok(gl); }, undefined, ko)).catch((e) => { PIECES[url] = null; throw e; }));
  const toon = (couleur, map, skin) => matiereB(new T.MeshToonMaterial({ color: couleur, map: map || null, gradientMap: grad, skinning: !!skin, side: T.DoubleSide }), R);
  /* la couleur de la lame de la pelle, d'apres l'arme portee (la couleur de l'arc de la meme panoplie, blender/pelles-enutrof.py) */
  const COUL_PELLE = { ancestral: '#708047', boufcoul: '#cd8943', bouftou: '#cba646', bwork: '#a43053', chafer: '#d2442d', chene: '#d8ab3a', corail: '#e87051', crachopaud: '#4a81b4', craqueleur: '#65cacb', croquevase: '#dc3c2f', dcochon: '#b59e43', dragoeuf: '#c19f2c', dragoncochon: '#f3bf8e', ecorce: '#7aba3f', kanniboul: '#cbae56', koulosse: '#dd5b3a', moon: '#d13c31', couverclard: '#f98c1e' /* (le Scieur) */, mechecourte: '#8a5ac2' /* (l'Assassin) */, tortue: '#2b53a0', wabbit: '#d1893d', wawabbit: '#d2ac30' };
  const LEG_PELLE = { wa: 'wawabbit', koulosse: 'koulosse', moon: 'moon', corail: 'corail', dcochon: 'dcochon', chene: 'chene', ancestral: 'ancestral' };
  const themePelle = (arme) => { const b = String(arme || '').split('~')[0].replace(/-rare$/, ''); let m = /^arme-pelle-(.+)$/.exec(b); if (m && COUL_PELLE[m[1]]) return m[1]; m = /^leg-(.+)-pelle$/.exec(b); if (m && LEG_PELLE[m[1]]) return 'leg:' + LEG_PELLE[m[1]]; return ''; };
  window.themePelleEnu = themePelle; window.COUL_PELLE_ENU = COUL_PELLE;

  /* o : { local, femme (false : l'homme), cible() le perso suivi, etat() sa partie, enu() la classe Enutrof, enCombat(), aTerre(), cibleCombat() } */
  async function creerEnutrof(o) {
    const E = (window.ENU_DESSIN ? ENUS_DESSIN : ENUS)[o.femme === false ? 'm' : 'f'];
    let G = null, an = null, etat = null, p0 = null, vit = 0, tAvant = performance.now(), attaqueVue = null, enCombat = false, occupeJusque = 0, dp = 0, fini = false, coups = 0, dernierCoup = 0, theme = null;
    const P_ = {}, I = { local: !!o.local, G: null, P_, dessin: !!E.dessin };
    function jouer(nom, fondu, vitesse, boucle) {
      if (etat === nom && boucle) return null;
      etat = nom; const a = jouerAnim(an, nom, fondu == null ? 0.2 : fondu); if (!a) return null;
      if (boucle) { a.setLoop(T.LoopRepeat, Infinity); a.clampWhenFinished = false; } else { a.setLoop(T.LoopOnce, 1); a.clampWhenFinished = true; }
      if (vitesse) a.timeScale = vitesse; return a;
    }
    const duree = (nom) => (an.A[nom] ? an.A[nom].getClip().duration : 1);
    /* un geste joue d'un coup : vitesse, et ou il commence (frac : la part du geste deja passee, pour que le coup tombe tout de suite) */
    function geste(nom, vitesse, frac, fondu) { if (!an || !an.A[nom]) return; etat = null; const a = jouer(nom, fondu == null ? 0.06 : fondu, vitesse); if (!a) return; a.time = duree(nom) * (frac || 0);
      occupeJusque = performance.now() + duree(nom) * (1 - (frac || 0)) / vitesse * 1000 * 0.9; dernierCoup = performance.now(); }
    /* LES GESTES DE COMBAT (le coup tombe 0,18 s apres le debut de l'attaque, 12-perso.js : le geste commence a la bonne image pour tomber pile) */
    const IMPACT = { coup_1: 0.44, coup_2: 0.42, tir_1: 0.43, lancer_1: 0.5, frappe_1: 0.3 };   /* (la part du geste ou la pelle frappe, ou lance, mesuree image par image) */
    function gesteCoup(nom, vitesse, dans) { const v = vitesse || 1.5, d = dans == null ? 0.18 : dans, f = Math.max(0, (IMPACT[nom] || 0.4) - d * v / duree(nom)); geste(nom, v, f); }
    I.coup = () => { coups++; gesteCoup(coups % 2 ? 'coup_1' : 'coup_2', 1.55); };
    I.lancer = () => gesteCoup('tir_1', 1.6);
    I.sort = () => gesteCoup('lancer_1', 1.35, 0.3);
    I.ulti = () => gesteCoup('frappe_1', 1.4, 0.25);
    /* LE KIT CHERCHEUR D'OR (24/12/2026, js/29zzza-mineur.js) : ses gestes sont joues par leur nom, dans la duree demandee ; de loin, une piece part d'une pichenette, bras tendu,
       0,18 s en tout ; les ultis : la pioche abattue a deux mains (Coup de grisou), sinon le cri, pioche brandie (l'averse de kamas, la Fievre de l'or) */
    let piece = -9e9, kit = 0; const parNom = (nom, d) => { if (!an || !an.A[nom]) return false; geste(nom, d ? duree(nom) / d : 1, 0, 0.05); return true; };
    I.jouerGeste = (nom, d) => { if (!parNom(nom, d)) return false; kit = performance.now() + (d || duree(nom)) * 900; return true; };
    if (E.dessin) { const coup0 = I.coup; I.coup = () => { if (performance.now() >= kit) coup0(); };   /* (l'attaque automatique tombe quand meme, mais elle ne coupe pas le geste d'un sort en plein milieu) */
      I.lancer = () => { piece = performance.now(); if (piece >= kit && parNom('pichenette', 0.18)) occupeJusque = piece + 240; };   /* (le bras reste tendu le temps que la piece parte) */
      I.ulti = () => { const e = o.etat(); I.jouerGeste(e && e.ulti === 'mono' ? 'grisou' : 'ruee', e && e.ulti === 'mono' ? 0.6 : 0.45); }; }
    const avecEtat = (f) => { if (o.local) return f(); const s0 = S_; S_ = o.etat(); try { return f(); } finally { S_ = s0; } };
    /* le bout de la pelle en main, dans le monde (d'ou partent les kamas) */
    I.pointe = () => { const p = P_.pelle; if (!G) return null; if (E.dessin && performance.now() - piece < 400) { const m = G.getObjectByName('mixamorigLeftHandIndex1'); if (m) { G.updateMatrixWorld(true); return m.getWorldPosition(new T.Vector3()); } }   /* (la piece part de la main libre) */
      if (p && p.visible && p.userData.bout) { G.updateMatrixWorld(true); return p.localToWorld(p.userData.bout.clone()); }
      const c = o.cible(); return c ? c.position.clone().add(new T.Vector3(0, 0.9, 0)) : null; };
    I.pelleSrc = () => PIECES_SRC.pelle || null;
    const PIECES_SRC = {};
    function majPelle() { const e = o.etat(), th = themePelle(e && e.equip && e.equip.arme); if (th === theme || !P_.pelle) return; theme = th;
      const leg = th.startsWith('leg:'), c = th ? COUL_PELLE[leg ? th.slice(4) : th] : null; if (E.dessin) { enuDessin.pioche(P_.pelle, c, leg, th); return; }
      P_.pelle.traverse((x) => { if (!x.isMesh || !x.userData.mat0) return; const n = x.userData.mat0; let col = x.userData.col0;
        if (c && n === 'laiton') col = new T.Color(c); else if (c && n === 'laiton_fonce') col = new T.Color(c).multiplyScalar(0.72); else if (leg && n === 'bois') col = new T.Color('#3a2416'); else if (leg && n === 'bois_clair') col = new T.Color('#5a3a22');
        x.material.color.copy(col); });
      if (P_.pelledos) P_.pelledos.traverse((x) => { if (!x.isMesh || !x.userData.mat0) return; const n = x.userData.mat0; let col = x.userData.col0;
        if (c && n === 'laiton') col = new T.Color(c); else if (c && n === 'laiton_fonce') col = new T.Color(c).multiplyScalar(0.72); x.material.color.copy(col); }); }
    /* COMMENT ELLE TIENT SA PELLE (22/12/2026, « regarde si tu peux pas ameliorer comment elle tient sa pelle », Mathieu : au repos et en marche, le manche
       etait a l'horizontale et traversait le manteau). Les bras sont replaces apres l'animation, chaque image : au repos, la pelle debout, lame au sol, elle
       s'appuie dessus comme sur une canne ; en marche et en course, la pelle sur l'epaule, lame en l'air ; pendant les coups, la main gauche vient aussi sur
       le manche. La main tourne avec le manche : le poing reste ferme dessus. */
    const V = (x, y, z) => new T.Vector3(x, y, z), OSB = {}, osB = (n) => OSB[n] || (OSB[n] = G.getObjectByName('mixamorig' + n) || G.getObjectByName('mixamorig:' + n));
    const posM = (b) => b.getWorldPosition(V()), quatM = (b) => b.getWorldQuaternion(new T.Quaternion());
    const poserQ = (b, q) => { const qp = quatM(b.parent).invert(); b.quaternion.copy(qp.multiply(q)); b.updateMatrixWorld(true); };
    const versDir = (b, enfant, dir) => { const a = posM(b), c = posM(enfant).sub(a).normalize(); poserQ(b, new T.Quaternion().setFromUnitVectors(c, dir.clone().normalize()).multiply(quatM(b))); };
    /* un bras a deux os : l'epaule, le coude, la main jusqu'a la cible ; coude : de quel cote il plie */
    function brasVers(cote, cible, coude) { const A = osB(cote + 'Arm'), F = osB(cote + 'ForeArm'), H = osB(cote + 'Hand'); if (!A || !F || !H) return;
      const a = posM(A), l1 = posM(F).distanceTo(a), l2 = posM(H).distanceTo(posM(F)), d = cible.clone().sub(a), L = Math.min(d.length(), (l1 + l2) * 0.985); d.normalize();
      const c = Math.max(-1, Math.min(1, (l1 * l1 + L * L - l2 * l2) / (2 * l1 * L))), n = coude.clone().addScaledVector(d, -coude.dot(d)).normalize();
      const e = a.clone().addScaledVector(d, l1 * c).addScaledVector(n, l1 * Math.sqrt(1 - c * c)); versDir(A, F, e.clone().sub(a)); versDir(F, H, a.clone().addScaledVector(d, L).sub(posM(F))); }
    /* LES BRAS SANS VRILLE (22/12/2026, « les bras sont tout tordus nan », Mathieu : le poignet de la pelle tournait jusqu'a 179 degres sur lui-meme, la main etait
       a l'envers). LIE : la place d'un os par rapport a son parent sur le modele sculpte. mainSur : la main suit le manche (« axe », de la lame vers la poignee) dans
       le tour de poignet le plus proche de la main sculptee ; la pelle, elle, se retourne dans le poing (TEN.r, plus bas). adoucir : la vrille qui reste, de l'epaule
       a la main, est etalee a parts egales sur les trois os (comme outils/torsion-bras.py sur les mouvements) */
    const LIE_ = {}, lie = (p, e) => LIE_[e] || (LIE_[e] = (() => { const sk = I.peau.skeleton, q = (n) => new T.Quaternion().setFromRotationMatrix(new T.Matrix4().extractRotation(new T.Matrix4().copy(sk.boneInverses[sk.bones.indexOf(osB(n))]).invert())); return q(p).invert().multiply(q(e)); })());
    const vrille = (p, e) => { const d = lie(p, e).clone().invert().multiply(osB(e).quaternion); let a = 2 * Math.atan2(d.y, d.w); if (a > Math.PI) a -= 2 * Math.PI; if (a < -Math.PI) a += 2 * Math.PI; return a; };
    const tourY = (a) => new T.Quaternion().setFromAxisAngle(new T.Vector3(0, 1, 0), a);
    function adoucir(cote) { const N = ['Shoulder', 'Arm', 'ForeArm', 'Hand'].map((n) => cote + n); if (N.some((n) => !osB(n))) return; const v = [0, 1, 2].map((k) => vrille(N[k], N[k + 1])), part = (v[0] + v[1] + v[2]) / 3;
      for (let k = 0; k < 2; k++) for (let tour = 0; tour < 2; tour++) { const d = vrille(N[k], N[k + 1]) - part; if (Math.abs(d) > 3.2) break; osB(N[k + 1]).quaternion.multiply(tourY(-d)); osB(N[k + 2]).quaternion.premultiply(tourY(d)); } osB(N[0]).updateMatrixWorld(true); }
    /* (ou le poing serre le manche, sur la longueur de la pelle : le milieu de la paume, projete sur le manche a sa place d'origine ; la femme seulement, sa pelle est posee plus haut) */
    function paume(pl, poing) { if (!E.paume) return poing; if (pl.userData.paume == null) { const H = osB('RightHand'), D = ['RightHandIndex1', 'RightHandMiddle1', 'RightHandRing1', 'RightHandPinky1'].map(osB).filter(Boolean); const c = V(0, 0, 0); D.forEach((b) => c.add(b.position)); if (D.length) c.multiplyScalar(1 / D.length);
      pl.userData.paume = c.sub(pl.userData.pos0).applyQuaternion(pl.userData.q0.clone().invert()).y / pl.scale.y; } return pl.userData.paume; }
    function mainSur(cote, axe, qLoc) { const H = osB(cote + 'Hand'), neutre = quatM(osB(cote + 'ForeArm')).multiply(lie(cote + 'ForeArm', cote + 'Hand')), y = V(0, 1, 0); let best = null, bs = -9;
      const q0 = new T.Quaternion().setFromUnitVectors(y, axe), inv = qLoc.clone().invert(); for (let k = 0; k < 72; k++) { const q = q0.clone().multiply(new T.Quaternion().setFromAxisAngle(y, k * Math.PI / 36)).multiply(inv), s = Math.abs(q.dot(neutre)); if (s > bs) { bs = s; best = q; } }
      poserQ(H, best); }
    const DOIGTS = ['Thumb', 'Index', 'Middle', 'Ring', 'Pinky'], TEN = { mode: '', w: 0, g: 0, r: 0 };
    const DEUX_MAINS = { coup_1: 1, coup_2: 1, tir_1: 1, lancer_1: 1, frappe_1: 1 };
    function tenirPelle(nom, dt) { if (E.dessin) { enuDessin.tenir(G, an); return; } /* (la pioche a son os : elle est deja en main dans chaque geste) */ const pl = P_.pelle; if (!pl || !pl.visible || !osB('RightHand') || window.ENU_SANS_TENUE) { TEN.w = TEN.g = 0; return; }
      const mode = /^repos/.test(nom || '') ? 'canne' : /^(marche|course|bond)/.test(nom || '') ? 'epaule' : '', deux = !!DEUX_MAINS[nom], K = Math.min(1, dt * 9);
      if (mode && mode !== TEN.mode) { TEN.mode = mode; if (TEN.w < 0.05) TEN.w = 0; } TEN.w += ((mode ? 1 : 0) - TEN.w) * K; TEN.g += ((deux ? 1 : 0) - TEN.g) * K;
      /* (la pelle se retourne dans le poing : lame en bas quand il s'appuie dessus, lame du cote du pouce sur l'epaule et pour frapper, comme une hache) */
      const sens = mode ? E.sens[mode] : deux ? E.sens.coup : null; if (sens != null) TEN.r += (sens - TEN.r) * (deux ? Math.min(1, dt * 22) : K);   /* (E.sens : 1, la pelle retournee par rapport a sa place dans le modele ; la femme et l'homme n'ont pas la main sculptee dans le meme sens) */
      if (!pl.userData.q0) pl.userData.q0 = pl.quaternion.clone(); pl.quaternion.copy(pl.userData.q0).multiply(new T.Quaternion().setFromAxisAngle(V(0, 0, 1), Math.PI * TEN.r));
      G.updateMatrixWorld(true); const ech = G.getWorldScale(V()).y, qG = quatM(G), oG = posM(G), dansG = (x, y, z) => V(x, y, z).multiplyScalar(ech).applyQuaternion(qG).add(oG), dirG = (x, y, z) => V(x, y, z).normalize().applyQuaternion(qG);
      const poing = pl.userData.poing;
      /* (pendant un coup : le poing de l'homme tient le manche en travers de la paume, le poignet tourne pour que la lame parte devant lui ; avec la pelle retournee, ce tour defait la vrille au lieu de l'ajouter) */
      const vir = (window.ENU_VIRE != null ? window.ENU_VIRE : E.vire || 0) * TEN.g * (1 - TEN.w); if (vir) { const H = osB('RightHand'); H.quaternion.multiply(tourY(vir)); H.updateMatrixWorld(true); }
      if (TEN.w > 0.02) { const garde = ['RightArm', 'RightForeArm', 'RightHand'].map((n) => [osB(n), osB(n).quaternion.clone()]), t = TENUE_PELLE[TEN.mode], ep = posM(osB('RightArm'));
        const axe = dirG(...t.axe), cible = ep.clone().add(V(...t.main).multiplyScalar(ech).applyQuaternion(qG));
        if (t.sol) cible.y = oG.y + t.sol * ech; brasVers('Right', cible, dirG(...t.coude)); mainSur('Right', axe, pl.quaternion);
        garde.forEach(([b, q]) => { const c = b.quaternion.clone(); b.quaternion.copy(q).slerp(c, TEN.w); }); G.updateMatrixWorld(true); }
      /* le poing glisse le long du manche : pres de la poignee quand la pelle est sur l'epaule, au milieu quand la lame touche le sol */
      const pR = paume(pl, poing), g0 = pl.userData.pos0.clone().add(V(0, pR, 0).multiply(pl.scale).applyQuaternion(pl.userData.q0)).sub(V(0, pR, 0).multiply(pl.scale).applyQuaternion(pl.quaternion)), glT = TEN.w > 0.02 ? (TEN.mode === 'canne' ? (() => { const m = posM(osB('RightHand')).y - oG.y; return Math.max(-0.4, Math.min(0.45, pl.userData.bas + m / pl.getWorldScale(V()).y - pR)); })() : TENUE_PELLE.epaule.glisse) * TEN.w : 0, gl = glT + TENUE_PELLE.coup.glisse * TEN.g * (1 - TEN.w);
      pl.position.copy(g0).add(V(0, -gl, 0).multiply(pl.scale).applyQuaternion(pl.quaternion)); pl.updateMatrixWorld(true);
      /* (la pelle reste sur l'epaule pendant le bond : a l'horizontale, elle traversait le manteau, 24/12/2026 ; ils ont une grosse tete : quand le manche ou la main la traversent, la main s'ecarte juste ce qu'il faut ; E.tete : hauteur du centre au-dessus de l'os, rayon) */
      if (E.tete && TEN.g > 0.02 && !window.ENU_SANS_TETE) for (let tour = 0; tour < 3; tour++) { const H = osB('RightHand'), c = V(0, E.tete[0], 0).multiplyScalar(ech).applyQuaternion(quatM(osB('Head'))).add(posM(osB('Head'))), r = E.tete[1] * ech; let pire = 0, sens = null;
        for (let k = 0; k <= 10; k++) { const q = pl.localToWorld(V(0, pl.userData.bas + (0.42 + poing - pl.userData.bas) * k / 10, 0)).sub(c), d = r - q.length(); if (d > pire) { pire = d; sens = q; } }
        if (!sens || pire < 0.004) break; const main = posM(H), qM = quatM(H), dehors = main.clone().sub(c); sens.lerp(dehors, 0.5).normalize(); const vise = main.clone().addScaledVector(sens, pire * 1.15 * TEN.g), coude = posM(osB('RightForeArm')).sub(posM(osB('RightArm'))).add(dirG(-0.4, -0.2, 0).multiplyScalar(0.05 * ech));
        brasVers('Right', vise, coude); poserQ(H, qM); G.updateMatrixWorld(true); TEN.tete = +pire.toFixed(3); }
      if (TEN.g > 0.02 && osB('LeftHand')) { const garde = ['LeftArm', 'LeftForeArm', 'LeftHand'].map((n) => [osB(n), osB(n).quaternion.clone()]), axe = V(0, 1, 0).applyQuaternion(quatM(pl)).normalize(), eg = posM(osB('LeftArm')), port = posM(osB('LeftForeArm')).distanceTo(eg) + posM(osB('LeftHand')).distanceTo(posM(osB('LeftForeArm')));
        let cible = null, dd = 9; for (const y of [0.13, -0.13, -0.2, -0.28]) { const c = pl.localToWorld(V(0, poing + gl + y, 0)), d = c.distanceTo(eg); if (d < dd) { dd = d; cible = c; } }
        TEN.dd = +(dd / port).toFixed(2); const wg = TEN.g * Math.max(0, Math.min(1, (port * 1.25 - dd) / (port * 0.2)));   /* (hors de portee, le bras gauche garde son geste) */
        if (wg > 0.02) { brasVers('Left', cible.clone().addScaledVector(cible.clone().sub(eg).normalize(), -0.06 * ech), dirG(1, -0.6, -0.3));
          garde.forEach(([b, q]) => { const c = b.quaternion.clone(); b.quaternion.copy(q).slerp(c, wg); });
          DOIGTS.forEach((d) => { for (let k = 1; k <= 3; k++) { const r = osB('RightHand' + d + k), l = osB('LeftHand' + d + k); if (r && l) l.quaternion.slerp(new T.Quaternion(r.quaternion.x, -r.quaternion.y, -r.quaternion.z, r.quaternion.w), wg); } }); G.updateMatrixWorld(true); adoucir('Left'); } }
      if (TEN.w > 0.02 || TEN.g > 0.02) adoucir('Right'); }
    /* les reglages, dans le repere du perso (x : sa gauche, y : le haut, z : devant), a sa taille ; main : depuis l'epaule droite */
    const TENUE_PELLE = window.TENUE_PELLE = { canne: { axe: [0.04, 1, -0.1], main: [-0.1, -0.2, 0.27], coude: [-0.8, -0.6, -0.4] }, epaule: { axe: [0.32, -0.62, 0.72], main: [-0.09, -0.1, 0.2], coude: [-0.5, -1, 0.1], glisse: 0.3 }, coup: { glisse: 0.4 } };
    I.TEN = TEN; I.tenir = (nom, w) => { TEN.w = w == null ? TEN.w : w; if (/^repos/.test(nom)) TEN.mode = 'canne'; else if (/^(marche|course|bond)/.test(nom)) TEN.mode = 'epaule'; tenirPelle(nom, 9); };
    function image() {
      if (fini) return; requestAnimationFrame(image);
      const now = performance.now(); if (persoAttend(tAvant)) return; const dt = Math.min(0.1, (now - tAvant) / 1000); tAvant = now;
      const P = o.cible(); if (!G || !P) return;
      if (P.userData.raton !== I) P.userData.raton = I;   /* (meme champ que le Roublard : le perso du jeu sait qui joue a sa place, 29zzw ne le cache pas) */
      if (E.dessin) avecEtat(() => { try { enuDessin.maj(G, I.peau, E.sq, P_); } catch (e) { console.warn('enutrof du dessin', e); } });
      else avecEtat(() => { if (window.capesSquelette) try { capesSquelette.maj(G); } catch (e) { console.warn('cape', e); } if (window.coiffesSquelette) try { coiffesSquelette.maj(G); } catch (e) { console.warn('coiffe', e); } });
      if (!o.enu()) { if (G.visible) { G.visible = false; P.visible = true; } return; }
      const sousTerre = !!P.userData.sousTerre; if (G.visible === sousTerre) G.visible = !sousTerre;   /* (la Galerie, 24/12/2026 : sous terre, on ne voit que la bosse qui file) */
      if (P.visible) P.visible = false;
      if (G.parent !== scene) scene.add(G);
      const p = P.position; if (!p0) p0 = p.clone(); const d = Math.hypot(p.x - p0.x, p.z - p0.z); p0.copy(p);
      if (d > 1e-4) dp = now; const arret = now - dp > 130, cibleV = arret ? 0 : (dt > 0 ? d / dt : 0); vit += (cibleV - vit) * Math.min(1, dt * (cibleV < vit ? 16 : 2.5)); if (arret) vit = 0;
      if (o.local && window.ENU_FIGE) return;
      if (o.local && window.__suivi) window.__suivi(G, P); else { G.position.copy(p); G.rotation.y = P.rotation.y; }
      if (!o.local && o.aTerre()) G.position.y -= 0.25;
      const u = P.userData, e = o.etat() || {}, eq = e.equip || {};
      /* les pieces : le coffre sous une cape, le chignon sous une coiffe, la pelle en main en combat (et 6 s apres un coup), au dos sinon */
      enCombat = o.enCombat(); majPelle();
      const coiffe = G.userData.coiffeVoulue || (window.apparatCoiffe && o.local ? apparatCoiffe() : '');
      if (P_.chignon) P_.chignon.visible = !(coiffe && SANS_CHIGNON(coiffe));
      if (P_.coffre) P_.coffre.visible = E.dessin || (!eq.cape && !G.userData.capeSq);   /* (24/12/2026 : une cape de skin portee seule range aussi le coffre et la pelle, ils passaient par-dessus) */
      const enMain = enCombat || now - dernierCoup < 6000 || !!(o.local && typeof arene !== 'undefined' && arene && arene.active);
      if (P_.pelle) P_.pelle.visible = enMain || !!E.dessin; if (P_.pelledos) P_.pelledos.visible = !enMain && !eq.cape && !G.userData.capeSq;
      if (o.aTerre()) {
        if (etat !== 'mort_1') { etat = null; jouer('mort_1', 0.15, 1); etat = 'mort_1'; }
        occupeJusque = 0; an.mixer.update(dt); return; }
      const a = u.attaque || null;
      if (u.enVol && E.dessin && u.enuVol) { /* (la Galerie : « creuser » puis « sortir » gardent la main) */ }
      else if (u.enVol) { if (etat !== 'bond_1') { etat = null; jouer('bond_1', 0.08, 1.25); } occupeJusque = now + 120; }
      else if (a && a !== attaqueVue) { attaqueVue = a; dernierCoup = now; if (a.enuGeste) a.enuGeste(I); else if (o.enu()) { const c = o.cibleCombat() || a.vers, dd = c ? Math.hypot(c.x - p.x, c.z - p.z) : 99; (dd <= (typeof ENU !== 'undefined' ? ENU.melee + 0.6 : 3.6) ? I.coup : I.lancer)(); } }
      if (now < occupeJusque) { an.mixer.update(dt); tenirPelle(etat, dt); if (window.capesSquelette && !E.dessin) capesSquelette.ressorts(G, dt); return; }
      /* LA MARCHE (« elle est lente ») : la marche de base ralentie, a petits pas ; elle ne court qu'au-dela de 3,6 */
      if (etat && /^(marche|course)/.test(etat) ? vit > 0.25 : vit > 0.5) {
        const court = (etat === 'course_1' || etat === 'courseH_1') ? vit > 3.2 : vit > 3.9;
        if (court) jouer(enCombat ? 'course_1' : 'courseH_1', 0.2, Math.max(0.7, vit / 5.6), true);
        else jouer(enCombat ? 'marche_1' : 'marcheH_1', 0.2, Math.max(0.6, vit / 2.0), true);
        if (an.A[etat]) an.A[etat].timeScale = /^course/.test(etat) ? Math.max(0.7, vit / 5.6) : Math.max(0.6, vit / 2.0);
      } else jouer(enCombat ? 'repos_1' : 'reposH_1', 0.15, 1, true);
      an.mixer.update(dt); tenirPelle(etat, dt); if (window.capesSquelette && !E.dessin) capesSquelette.ressorts(G, dt);
    }
    I.fin = () => { fini = true; const P = o.cible(); if (P && P.userData.raton === I) P.userData.raton = null; if (G && G.parent) G.parent.remove(G); };
    await chargerSquelette(E.cle, E.url, E.haut); if (fini) return I; G = clonerSquelette(E.cle); an = G.userData.anim; I.G = G;
    await chargerScripts();
    let peau = null; if (E.dessin) { await scriptDessin(); peau = I.peau = enuDessin.corps(G); }
    if (!E.dessin) G.traverse((x) => { if (!x.isMesh) return; x.raycast = () => {};
      if (x.isSkinnedMesh && x.name === 'contour') { x.visible = false; return; }
      if (x.isSkinnedMesh) { if (window.lisserNormales && !x.geometry.userData.lisseEnu) { lisserNormales(x.geometry, 0.022, 0.09, 0.6); x.geometry.userData.lisseEnu = true; }
        const map = x.material.map || null; if (map) { map.encoding = T.LinearEncoding; map.needsUpdate = true; } x.material = toon(map ? '#ffffff' : '#888888', map, true); x.castShadow = true; if (!peau) { peau = x; I.peau = x; } } });
    G.traverse((x) => { x.raycast = () => {}; });
    jouer('reposH_1', 0, 1, true); an.mixer.update(0); G.updateMatrixWorld(true);
    /* les pieces, accrochees a leurs os par l'inverse de liaison (comme a l'HDV, 29zzzf) */
    if (E.dessin) { try { const gl = await chargerPieces(E.pieces); enuDessin.pieces(G, peau, gl, E.recul, P_); Object.keys(P_).forEach((n) => { PIECES_SRC[n] = gl.scene.getObjectByName(n); }); I.couleurs = G.userData.teindre = () => { const e = o.etat(), C = e && e.perso && e.perso.couleurs; return window.couleursPerso ? couleursPerso.habiller(G, E.sq, C || {}) : null; }; I.couleurs(); /* (ses couleurs a lui, js/29zzx-couleurs-perso.js) */ } catch (e) { console.warn('enutrof du dessin : pieces', e); } }
    else try { const gl = await chargerPieces(E.pieces), sk = peau.skeleton;
      const os_ = (n) => G.getObjectByName('mixamorig' + n) || G.getObjectByName('mixamorig:' + n);
      for (const [n, b0] of Object.entries(OS_PIECES)) {
        const src = gl.scene.getObjectByName(n), b = os_(b0), i = b ? sk.bones.indexOf(b) : -1; if (!src && o.femme === false && (n === 'chignon' || n === 'lunettes')) continue; /* (l'homme n'en a pas) */ if (!src || i < 0) { console.warn('enutrof : piece ou os manquant', n, b0); continue; }
        PIECES_SRC[n] = src;
        const pc = src.clone(true); pc.traverse((x) => { if (x.isMesh) { const nm = String(x.material.name || '').replace(/\.\d+$/, ''), col = COUL_PIECES[nm] ? new T.Color(COUL_PIECES[nm]) : (x.material.color ? x.material.color.clone().convertLinearToSRGB() : new T.Color('#888888'));
          x.material = toon(col); x.userData.mat0 = nm; x.userData.col0 = col.clone(); x.castShadow = true; x.raycast = () => {}; } });
        new T.Matrix4().copy(sk.boneInverses[i]).multiply(src.matrixWorld).decompose(pc.position, pc.quaternion, pc.scale);
        if (n === 'pelle') { const dy = window.ENU_PELLE_Y != null ? window.ENU_PELLE_Y : -0.33; pc.position.add(new T.Vector3(0, dy, 0).multiply(pc.scale).applyQuaternion(pc.quaternion)); pc.userData.pos0 = pc.position.clone(); pc.userData.poing = -0.3 - dy; }   /* (en combat, la main en haut du manche et la lame au bout, comme une hache : a l'HDV elle la tient par le milieu pour s'appuyer dessus) */
        pc.name = 'piece-' + n; b.add(pc); P_[n] = pc;
      }
      /* le bout de la lame : le point le plus bas de la pelle tenue (la lame pend sous le poing) */
      if (P_.pelle) { let lo = null; P_.pelle.updateMatrixWorld(true); const inv = new T.Matrix4().copy(P_.pelle.matrixWorld).invert(), v = new T.Vector3();
        P_.pelle.traverse((x) => { if (!x.isMesh) return; const A = x.geometry.attributes.position; for (let k = 0; k < A.count; k += 3) { v.fromBufferAttribute(A, k).applyMatrix4(x.matrixWorld); if (!lo || v.y < lo.y) lo = v.clone(); } });
        if (lo) P_.pelle.userData.bout = lo.applyMatrix4(inv); P_.pelle.userData.bas = P_.pelle.userData.bout ? P_.pelle.userData.bout.y : -0.57; P_.pelle.visible = false; }
    } catch (e) { console.warn('enutrof : pieces', e); }
    G.userData.nomSq = E.sq; G.userData.raton = I; if (!o.local) G.userData.coequipier = true;   /* (nomSq : ses coiffes et ses capes, coiffes-enuF*.glb, capes-enuF.glb) */
    I.pose = (nom, f) => { const a = an.A[nom]; if (!a) return 'absent ' + nom; an.mixer.stopAllAction(); a.reset(); a.play(); a.time = a.getClip().duration * f; an.mixer.update(0); G.updateMatrixWorld(true); return nom; };
    I.clips = () => Object.keys(an.A).map((k) => k + ':' + an.A[k].getClip().duration.toFixed(2));
    if (fini) return I; requestAnimationFrame(image); return I;
  }
  window.creerEnutrof = creerEnutrof;

  /* l'Enutrof du joueur (la classe Enutrof) */
  if (document.currentScript && document.currentScript.dataset.fabrique) return;   /* (charge pour un coequipier, js/29zzzzk-coequipiers-dessin.js : il ne fait que ranger sa fabrique) */
  if (window.__enuLocalLance) return; window.__enuLocalLance = true;
  (async () => {
    for (let k = 0; k < 600 && !(typeof paysanMesh !== 'undefined' && paysanMesh && typeof chargerSquelette === 'function' && typeof scene !== 'undefined'); k++) await att(200);
    while (!(typeof classeDe === 'function' && classeDe() === 'enu')) await att(500);
    const lancer = async (femme) => { const I = await creerEnutrof({ local: true, femme, cible: () => (typeof paysanMesh !== 'undefined' ? paysanMesh : null), etat: () => (typeof S_ !== 'undefined' ? S_ : null),
      enu: () => typeof classeDe === 'function' && classeDe() === 'enu', enCombat: () => { const c = typeof combat !== 'undefined' ? combat : null; return !!(c && !c.fin); },
      aTerre: () => !!(window.persoAuSol && typeof paysanMesh !== 'undefined' && persoAuSol(paysanMesh)), cibleCombat: () => (typeof combat !== 'undefined' && combat ? combat.cible : null) });
    window.ENU_I = I; window.ENU2 = I.G; I.femme = femme; return I; };
    /* (l'homme ou la femme, comme choisi dans les Options : le changement se fait en direct) */
    const femmeVoulue = () => !(typeof sexeDe === 'function' && sexeDe() === 'm'); let I = await lancer(femmeVoulue());
    for (;;) { await att(400); if (classeDe() !== 'enu' || (I.femme === femmeVoulue() && I.dessin === !!window.ENU_DESSIN)) continue; const avant = I; I = await lancer(femmeVoulue()); avant.fin(); }
  })().catch((e) => console.error('essai enutrof', e));
})();
