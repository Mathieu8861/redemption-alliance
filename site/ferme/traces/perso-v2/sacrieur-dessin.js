/* LE SACRIEUR JOUABLE (24/12/2026, d'apres le dessin de la copine de Mathieu, tete 1 : « ok on va partir la dessus ») : son modele joue a la place du perso de la classe
   Sacrieur (js/29zzzzi-sacrieur.js), sur le modele d'essai-enutrof.js. Charge seulement pour un Sacrieur : aucun joueur ne telecharge ce fichier ni son modele.
   - un seul fichier (blender/sacrieur-dessin/ : squelette.py, corps.py, gestes.py), quatre etapes dedans : chacune allume ses pieces (visage, criniere, mains, gants de
     sang) et choisit ses allures ; I.etape(n) ne fait que ca, rien n'est charge en plein combat ;
   - une seule matiere : une palette de couleurs franches a quatre tons, le trait d'encre est dans les memes maillages ;
   - ses cinq coups suivent l'ordre du jeu (SACRI_FX.prochainCoup) et leur impact tombe a l'instant ou le jeu compte les degats. */
window.__suivi = window.__suivi || ((G, P) => {   /* (le suivi doux du perso, comme essai-enutrof.js : pas d'a-coup quand le jeu le recale) */
  const S = window.__suiviEtat = window.__suiviEtat || { p: null, r: 0, t: performance.now() }, now = performance.now(), dt = Math.min(0.1, (now - S.t) / 1000); S.t = now;
  if (!S.p || S.p.distanceTo(P.position) > 1.5) { S.p = P.position.clone(); S.r = P.rotation.y; }
  else { S.p.lerp(P.position, 1 - Math.exp(-dt * 22)); let dr = P.rotation.y - S.r; dr = Math.atan2(Math.sin(dr), Math.cos(dr)); S.r += dr * (1 - Math.exp(-dt * 16)); }
  G.position.copy(S.p); G.rotation.y = S.r; });
(() => {
  /* les pieces de chaque etape (COMPO, blender/sacrieur-dessin/squelette.py) ; les mains a part : ouvertes, en poing, ou fermees sur une arme (la Bete a ses griffes, dans gants4) */
  const COMPO = { 1: ['corps', 'avbras', 'tatouage', 'e1'], 2: ['corps', 'avbras', 'tatouage', 'e2'], 3: ['corps', 'avbras', 'tatouage', 'gants3', 'e3', 'bouche3'], 4: ['corps', 'gants4', 'e4'] };
  /* la Bete qui prend une arme de sang : ses griffes se referment sur le manche (les griffes, dans gants4, ne tiennent rien) */
  const COMPO4P = ['corps', 'tatouage', 'gants3', 'e4', 'prise3D', 'prise3G'];
  /* les mains de chaque sort, et ses armes : [modele, point d'attache, ou est la prise sur le manche] ; f : quand l'arme fond (secondes, gestes.py) */
  const MAINS = { saignee: 'main', sacrifice: 'main', transfusion: 'main', fige: 'poing', boucherie: 'prise', maree: 'prise', couperet: 'prise' };
  const TENUES = { boucherie: { a: [['lame', 'tient_lame_D', 0], ['lame', 'tient_lame_G', 0]], f: [0.58, 0.7] }, maree: { a: [['faux', 'tient_faux', 0.552]], f: [0.8, 0.92] }, couperet: { a: [['couperet', 'tient_couperet', -0.397]], f: [0.62, 0.74] } };
  const mainDe = (sorte, e, cote) => (e === 4 ? null : sorte + (e === 3 ? '3' : '') + cote);
  /* son fichier, sa matiere et sa version : SACRI_MODELE, js/29zzzzi-sacrieur.js (partages avec l'ecran de creation et le choix des couleurs) */
  const { dos: DOS, version: VERSION, charger, matiere, rangee } = SACRI_MODELE;
  /* ses armes de sang (lot 2 de l'atelier) : un modele par nom, au meme repere que les formes simples du jeu (FORMES, 29zzzzi) */
  /* la lame de la faux et celle du couperet agrandies depuis le haut du manche (le manche, lui, garde sa taille : ses doigts en font le tour) : a la taille du jeu, il faut les voir */
  const GRAND = { faux: { c: [0, 1.9], k: 1.7, lame: (x, y) => x > 0.12 || y > 1.62 }, couperet: { c: [0, 0], k: 1.65, lame: (x, y) => y > 0.14 || Math.abs(x) > 0.13 } };
  const grandir = (n, m) => { const G_ = GRAND[n]; if (!G_ || m.geometry.userData.grand) return; m.geometry.userData.grand = true; const P = m.geometry.attributes.position, v = new T.Vector3(), inv = m.matrixWorld.clone().invert(); for (let i = 0; i < P.count; i++) { v.fromBufferAttribute(P, i).applyMatrix4(m.matrixWorld); if (!G_.lame(v.x, v.y)) continue; v.set(G_.c[0] + (v.x - G_.c[0]) * G_.k, G_.c[1] + (v.y - G_.c[1]) * G_.k, v.z * 1.25).applyMatrix4(inv); P.setXYZ(i, v.x, v.y, v.z); } P.needsUpdate = true; m.geometry.computeBoundingSphere(); m.geometry.computeBoundingBox(); };
  const armes = () => chargeur.load(DOS + 'armes-sang.glb?v=' + VERSION, (gl) => { let map = null, mat = null; const L = {}; gl.scene.updateMatrixWorld(true);
    ['lame', 'faux', 'couperet', 'lance', 'pavois'].forEach((n) => { const x = gl.scene.getObjectByName(n); if (!x) return; const g = new T.Group(); x.traverse((m) => { if (!m.isMesh) return; map = map || m.material.map; mat = mat || matiere(map, true); grandir(n, m); const y = new T.Mesh(m.geometry, mat); y.applyMatrix4(m.matrixWorld); y.castShadow = true; y.raycast = () => {}; partager(m.geometry); g.add(y); }); L[n] = g; });
    if (mat) { partager(mat); window.SACRI_ARMES = L; } }, undefined, (e) => console.warn('armes de sang', e));   /* (partagees : la fin d'un sort ne les jette pas ; pas encore la : les formes simples) */
  /* l'instant de l'impact dans chaque coup, en secondes (gestes.py) */
  const IMPACT = { direct: 0.17, crochet: 0.185, genou: 0.19, uppercut: 0.2, tournant: 0.19 };
  const VIT = { marche: 1.6, course: 3.6 };   /* (la vitesse du perso ou l'allure se joue telle quelle) */

  /* o : { local, cible() le perso suivi, etat() sa partie, sacri() la classe Sacrieur, enCombat(), aTerre(), etape() pour un coequipier } */
  async function creerSacri(o) {
    const I = { local: !!o.local, G: null, e: 1, P_: {} }; let G = null, an = null, mainSort = null, etat = null, p0 = null, vit = 0, tAvant = performance.now(), attaqueVue = null, occupe = 0, sorte = 'main', dp = 0, fini = false, dernier = -9e9;
    const M = {};
    const gl = await charger(); if (fini) return I; G = new T.Group(); const corps = T.SkeletonUtils.clone(gl.scene); G.add(corps); let map = null, sk = null;
    corps.traverse((x) => { x.raycast = () => {}; if (!x.isSkinnedMesh) return; M[x.name] = x; map = map || x.material.map; });
    const mat = matiere(map); Object.values(M).forEach((x) => { if (sk) x.bind(sk, x.bindMatrix); else sk = x.skeleton; x.material = mat; x.castShadow = true; x.receiveShadow = false; x.frustumCulled = false; x.visible = false; });   /* (un seul squelette pour toutes les pieces) */
    const mixer = new T.AnimationMixer(G), A = {}; gl.animations.forEach((c) => { A[c.name] = mixer.clipAction(c); });
    an = { mixer, A, F: {}, cour: null, fam: null, dernier: {}, peau: [mat], eclat: 0 }; G.userData = { anim: an, nomSq: 'sacriD', raton: I, coiffeInfo: { absente: true }, capeSq: { pano: '', absente: true, objets: [] } }; I.G = G; I.mat = mat; I.mailles = M;
    const composer = () => { const bete = I.e === 4 && sorte === 'prise', L = new Set(bete ? COMPO4P : COMPO[I.e]); if (!bete) ['D', 'G'].forEach((c) => { const n = mainDe(sorte, I.e, c); if (n) L.add(M[n] ? n : mainDe('poing', I.e, c)); }); Object.entries(M).forEach(([n, x]) => { x.visible = L.has(n); }); };
    /* ses armes de sang en main : elles poussent de sa main, tiennent le temps du sort, puis fondent */
    const enMain = {}; let tenu = null;
    const armer = (nom) => { const W = TENUES[nom], B = window.SACRI_ARMES; if (!W || !B) return null; if (!enMain[nom]) { const L = W.a.map(([n, pt, y0]) => { const os = corps.getObjectByName(pt); if (!os || !B[n]) return null; const g = B[n].clone(true); g.traverse((x) => { x.raycast = () => {}; x.frustumCulled = false; }); g.visible = false; os.add(g); return [g, y0]; }); if (L.includes(null)) return null; enMain[nom] = { L, W }; } return enMain[nom]; };
    const ranger = () => { if (!tenu) return; tenu.E.L.forEach(([g]) => { g.visible = false; }); tenu = null; };
    const majArmes = (now) => { if (!tenu) return; const t = (now - tenu.t0) / 1000 * tenu.v, [f0, f1] = tenu.E.W.f, k = t < 0.06 ? t / 0.06 : t > f0 ? 1 - (t - f0) / (f1 - f0) : 1; if (k <= 0 && t > f0) { ranger(); return; } const s = Math.max(0.01, k); tenu.E.L.forEach(([g, y0]) => { g.visible = true; g.scale.setScalar(s); g.position.y = y0 * (1 - s); }); };
    I.tient = (nom) => !!(tenu && tenu.nom === nom);
    I.mains = (s) => { if (s !== sorte) { sorte = s; composer(); } };
    /* un geste a sa version enragee (R3) ou de Bete (R4) quand elle existe */
    const nomE = (n) => { for (const s of I.e === 4 ? ['R4', 'R3', ''] : I.e === 3 ? ['R3', ''] : ['']) if (A[n + s]) return n + s; return null; };
    function jouer(n0, fondu, vitesse, boucle) { const n = nomE(n0); if (!n) return null; if (boucle && etat === n) { A[n].timeScale = vitesse; return A[n]; }
      const a = A[n], avant = etat && A[etat]; etat = an.cour = n; if (boucle) { a.setLoop(T.LoopRepeat, Infinity); a.clampWhenFinished = false; } else { a.setLoop(T.LoopOnce, 1); a.clampWhenFinished = true; }
      a.reset(); a.setEffectiveWeight(1); a.timeScale = vitesse || 1; a.play(); if (avant && avant !== a) { if (fondu > 0) avant.crossFadeTo(a, fondu, false); else avant.stop(); } return a; }
    const duree = (n0) => { const n = nomE(n0); return n ? A[n].getClip().duration : 0; };
    /* un geste d'un coup, joue par son nom dans la duree demandee (js/29zzzzi-sacrieur.js, gesteS) */
    I.jouerGeste = (nom, d) => { const D = duree(nom); if (!D) return false; const t = d || D; ranger(); const E = armer(nom); if (E) tenu = { nom, E, t0: performance.now(), v: D / t }; mainSort = MAINS[nom] ? (MAINS[nom] === 'prise' && !E ? 'poing' : MAINS[nom]) : null; jouer(nom, 0.05, D / t, false); occupe = dernier = performance.now(); occupe += t * 920; if (mainSort) I.mains(mainSort); majArmes(performance.now()); return true; };
    /* l'attaque : le coup du moment, cale pour que son impact tombe dans « dans » secondes */
    I.coup = (nom, dans) => { const D = duree(nom); if (!D) return false; ranger(); mainSort = null; const v = Math.max(0.85, IMPACT[nom] / Math.max(0.05, dans)); jouer(nom, 0.045, v, false); occupe = dernier = performance.now(); occupe += D / v * 940; return true; };
    /* touche : le haut du corps recule, par-dessus l'allure ou le geste en cours (jamais arrete par un coup recu) */
    const TOUCHE = {}; ['', 'R3', 'R4'].forEach((s) => { const c0 = A['touche' + s] && A['touche' + s].getClip(); if (!c0) return; const c = c0.clone(); c.tracks = c.tracks.filter((t) => !/Hips|UpLeg|Leg|Foot|Toe/.test(t.name)); T.AnimationUtils.makeClipAdditive(c); const a = mixer.clipAction(c); a.setLoop(T.LoopOnce, 1); a.clampWhenFinished = false; TOUCHE[s] = a; }); let tT = -9e9;
    I.toucher = () => { const now = performance.now(), a = TOUCHE[I.e === 4 ? 'R4' : I.e === 3 ? 'R3' : ''] || TOUCHE['']; if (!a || now - tT < 320) return false; tT = now; Object.values(TOUCHE).forEach((x) => x.stop()); a.reset(); a.setEffectiveWeight(1); a.play(); return true; };
    I.etape = (e) => { e = Math.max(1, Math.min(4, e | 0)); if (e === I.e) return; I.e = e; composer(); if (performance.now() >= occupe) etat && (etat = etat.replace(/R\d$/, '') + '?'); };   /* (l'allure de la nouvelle etape prend la suite a l'image suivante) */
    I.pose = (n, f, e) => { if (e) { I.e = e; composer(); } const a = A[n]; if (!a) return 'absent ' + n; mixer.stopAllAction(); a.reset(); a.play(); a.time = a.getClip().duration * f; mixer.update(0); G.updateMatrixWorld(true); etat = null; return n; };
    I.vit = () => vit;
    I.clips = () => Object.keys(A).map((k) => k + ':' + A[k].getClip().duration.toFixed(2));
    const boucler = (n, fondu, v) => { const avant = etat; if (etat && etat.endsWith('?')) { const n0 = etat.slice(0, -1), x = [n0 + 'R4', n0 + 'R3', n0].find((k) => A[k] && A[k].isRunning()); etat = x || null; } jouer(n, avant === etat ? fondu : 0.12, v, true); };
    function image() { if (fini) return; requestAnimationFrame(image); const now = performance.now(); if (persoAttend(tAvant)) return; const dt = Math.min(0.1, (now - tAvant) / 1000); tAvant = now;
      const P = o.cible(); if (!P) return; if (P.userData.raton !== I) P.userData.raton = I;   /* (meme champ que les autres persos refaits : 29zzw ne le cache pas) */
      if (!o.sacri()) { if (G.visible) { G.visible = false; if (P.userData.raton === I) P.userData.raton = null; P.visible = true; } return; }
      const sous = !!P.userData.sousTerre; if (G.visible === sous) G.visible = !sous; if (P.visible) P.visible = false; if (G.parent !== scene) scene.add(G);
      if (mat.userData.uQ.value !== rangee()) mat.userData.uQ.value = rangee();
      const p = P.position; if (!p0) p0 = p.clone(); const d = Math.hypot(p.x - p0.x, p.z - p0.z); p0.copy(p);
      if (d > 1e-4) dp = now; const arret = now - dp > 130, but = arret ? 0 : dt > 0 ? d / dt : 0; vit += (but - vit) * Math.min(1, dt * (but < vit ? 16 : 6)); if (arret) vit = 0;
      if (o.local && window.SACRI_FIGE) return;
      if (o.local) window.__suivi(G, P); else { G.position.copy(p); G.rotation.y = P.rotation.y; if (o.etape) I.etape(o.etape()); }
      const u = P.userData, a = u.attaque || null, combatif = o.enCombat() || now - dernier < 4000;
      if (o.aTerre()) { ranger(); I.mains('main'); if (A.mort) { if (!/^mort/.test(etat || '')) { etat = null; mixer.stopAllAction(); jouer('mort', 0, 1, false); } } else G.rotation.x = -1.4; mixer.update(dt); return; } else if (G.rotation.x) G.rotation.x = 0;
      majArmes(now); if (a && a !== attaqueVue && a.classe !== 'sortbase' && mainSort && now < occupe - 60) attaqueVue = a; /* (un coup automatique ne coupe jamais un sort) */
      if (a && a !== attaqueVue && a.classe !== 'sortbase') { attaqueVue = a; const n = window.SACRI_FX && SACRI_FX.prochainCoup ? SACRI_FX.prochainCoup() : 'direct'; I.mains('poing'); I.coup(n, 0.36 * (a.d || 0.5) - a.t); }
      if (now >= occupe) mainSort = null; I.mains(mainSort || (combatif || vit > 3 ? 'poing' : 'main'));
      if (now < occupe) { mixer.update(dt); return; }
      const nom = (etat || '').replace(/R\d\??$|\?$/, '');
      if (nom === 'marche' || nom === 'course' ? vit > 0.25 : vit > 0.5) { const court = nom === 'course' ? vit > 2.6 : vit > 3.1; boucler(court ? 'course' : 'marche', 0.14, court ? Math.max(0.8, Math.min(1.6, vit / VIT.course)) : Math.max(0.7, Math.min(1.7, vit / VIT.marche))); }
      else boucler('repos', 0.16, 1);
      mixer.update(dt); }
    I.fin = () => { fini = true; const P = o.cible(); if (P && P.userData.raton === I) P.userData.raton = null; if (G.parent) G.parent.remove(G); mat.dispose(); };
    I.couleurs = () => { const e = o.etat(), C = e && e.perso && e.perso.couleurs; return window.couleursPerso ? couleursPerso.habiller(G, 'sacriD', C || {}) : null; }; I.couleurs();   /* (ses couleurs a lui, js/29zzx-couleurs-perso.js) */
    composer(); jouer('repos', 0, 1, true); mixer.update(0); requestAnimationFrame(image); return I;
  }
  window.creerSacri = creerSacri;

  /* le Sacrieur du joueur */
  if (window.__sacriLocalLance) return; window.__sacriLocalLance = true;
  (async () => { const la = () => typeof classeDe === 'function' && classeDe() === 'sacri', c = () => (typeof combat !== 'undefined' ? combat : null);
    const I = await creerSacri({ local: true, cible: () => (typeof paysanMesh !== 'undefined' ? paysanMesh : null), etat: () => (typeof S_ !== 'undefined' ? S_ : null), sacri: la, enCombat: () => !!(c() && !c().fin),
      aTerre: () => !!(window.persoAuSol && typeof paysanMesh !== 'undefined' && persoAuSol(paysanMesh)) });
    armes(); window.SACRI_I = I; window.SACRI2 = I.G; const e = c() && !c().fin && c().sacriE; if (e) I.etape(e);
  })().catch((e) => { window.__sacriLocalLance = false; console.error('sacrieur du dessin', e); });
})();
