/* (13/12/2026, « les deplacements pas tres naturels, on dirait qu'on est en x0,7, un peu au ralenti par rapport a la vitesse reelle », Mathieu) : les animations
   de marche et de course jouaient a vit / 5,2 et vit / 2,2 ; elles vont 1,4 fois plus vite (vit / 3,7 et vit / 1,57). window.ALLURE_PERSOS pour les essais */
window.ALLURE_PERSOS = window.ALLURE_PERSOS || { course: 3.7, marche: 1.57 };
window.__suivi = window.__suivi || ((G, P) => { /* (10/12/2026, « il sautille sur place a la course, saccade » : le jeu deplace le perso par a-coups, pas a chaque image ; le modele suit sa position et son orientation avec un lissage court (environ 45 ms de retard), un saut de plus d'une case est suivi tout de suite) */
  const S = window.__suiviEtat = window.__suiviEtat || { p: null, r: 0, t: performance.now() }, now = performance.now(), dt = Math.min(0.1, (now - S.t) / 1000); S.t = now;
  if (!S.p || S.p.distanceTo(P.position) > 1.5) { S.p = P.position.clone(); S.r = P.rotation.y; }
  else { S.p.lerp(P.position, 1 - Math.exp(-dt * 22)); let dr = P.rotation.y - S.r; dr = Math.atan2(Math.sin(dr), Math.cos(dr)); S.r += dr * (1 - Math.exp(-dt * 16)); }
  G.position.copy(S.p); G.rotation.y = S.r; });
/* ESSAI DU CRA ELFE A SQUELETTE A LA PLACE DU PERSO (06/12/2026, « ou alors je peux le tester ? », Mathieu)
   En local seulement : jeu.html?test=1&cra2=1. Le perso du jeu reste la (deplacements, combat, fleches), mais invisible ; le Cra elfe a squelette se place
   sur lui a chaque image et joue le mouvement qui va avec ce qu'il fait : attente, marche, course, arc sorti au debut d'un combat, visee, tir a chaque
   fleche, grande visee pendant le Tir percant, marche en visant. Rien n'est sauvegarde, rien ne part en ligne. La corde suit la main et la fleche
   encochee est visible (corde-arc.js) ; la cape et la coiffe portees sont celles de l equipement (capes-squelette.js, coiffes-squelette.js). */
(() => {
  /* LA FABRIQUE (16/12/2026, « a la sortie tout devra etre comme sur ma partie admin », Mathieu : les coequipiers du labo a plusieurs en perso refait) : ce fichier
     fait un perso refait qui suit un perso du jeu : le sien (opt.local, comme avant, rien ne change) ou l'avatar d'un coequipier (29zr, branche dans 29zzw a la
     sortie de la 1.6.0, comme le raton du Roublard, essai-raton.js). Charge avec data-fabrique, il ne fait que ranger sa fabrique dans FABRIQUES_REFAITS.
     opt : { local, femme, cible() le perso suivi, etat() sa tenue (perso, equip), couleurs(), enCombat(), aTerre() }. Le perso d'un coequipier n'a pas
     userData.anim (les recherches du sien, 29zzw, 29zzx, essai-commun.js, l'ignorent) et porte userData.coequipier. */
  const SEUL = !!(document.currentScript && document.currentScript.dataset && document.currentScript.dataset.fabrique);
  const fabrique = (opt) => {
  const FEMME = opt.local ? /[?&]cra2=f/i.test(window.ESSAI_Q || location.search) : !!opt.femme, NOM = FEMME ? 'craElfeF' : 'craElfe'; /* (?cra2=f : la Cra femme, 06/12/2026) */
  const URL_GLB = 'assets/modeles/essais/persos/' + NOM + '-anime.glb';
  const R = { ombre: { value: new T.Vector3(0.8, 0.79, 0.82) }, dir: RENDU_B.dir, cle: 'cra-elfe', lisse: [-0.12, 0.32], contour: '#3b2a1c', ep: 0.0045 };
  const att = (ms) => new Promise((r) => setTimeout(r, ms));
  let G = null, an = null, etat = null, p0 = null, vit = 0, tAvant = performance.now(), attaqueVue = null, enCombat = false, sortiJusque = 0, JAM = null;
  function jouer(nom, fondu, vitesse, boucle) {
    if (etat === nom && !boucle) { const a = an.A[nom]; if (a && vitesse) a.timeScale = vitesse; return; }
    etat = nom; const a = jouerAnim(an, nom, fondu == null ? 0.2 : fondu); if (!a) return;
    if (boucle) { a.setLoop(T.LoopRepeat, Infinity); a.clampWhenFinished = false; }
    if (vitesse) a.timeScale = vitesse;
  }
  let fini = false, dp = 0; const avecEtat = (f) => { if (opt.local) return f(); const s0 = S_; S_ = opt.etat(); try { return f(); } finally { S_ = s0; } };   /* (la coiffe et la cape d'un coequipier : sa tenue a lui) */
  function image() {
    if (fini) return; requestAnimationFrame(image);
    const now = performance.now(); if (persoAttend(tAvant)) return; const dt = Math.min(0.1, (now - tAvant) / 1000); tAvant = now;
    const P = opt.local ? (typeof paysanMesh !== 'undefined' && paysanMesh) : opt.cible(); if (!G || !P) return; avecEtat(() => { if (window.capesSquelette) try { capesSquelette.maj(G); } catch (e) { console.warn('cape', e); } if (window.coiffesSquelette) try { coiffesSquelette.maj(G); } catch (e) { console.warn('coiffe', e); } }); /* (la coiffe portee, ajustee une fois dans Blender, 08/12/2026 : coiffes-squelette.js) */ /* (la cape portee, faite une fois dans Blender, 07/12/2026 : capes-squelette.js) */
    if (P.visible) P.visible = false; /* (le perso du jeu travaille, invisible) */
    if (G.parent !== scene) scene.add(G);
    const p = P.position; if (!p0) p0 = p.clone(); const d = Math.hypot(p.x - p0.x, p.z - p0.z); p0.copy(p);
    if (d > 1e-4) { dp = now; if (opt.local) window.__dp = now; } const arret = now - (opt.local ? (window.__dp || 0) : dp) > 130, cibleV = arret ? 0 : (dt > 0 ? d / dt : 0); vit += (cibleV - vit) * Math.min(1, dt * (cibleV < vit ? 16 : 2.5)); if (arret) vit = 0; /* (10/12/2026, « quand il s'arrete il continue les pieds en ralenti environ 1 s » : la vitesse retombait doucement, la foulee ralentissait ; apres 0,13 s sans avancer, vitesse nulle d'un coup, et la vitesse baisse vite si elle baisse) */ /* (sa vitesse, lissee ; plus fort depuis le 06/12/2026 : le jeu ne deplace pas le perso a chaque image) */
    G.position.copy(p); G.rotation.y = P.rotation.y; if (!opt.local && opt.aTerre()) G.position.y -= 0.25;   /* (un coequipier a terre : son avatar est souleve et couche, 29zr) */
    if (opt.local && !rendu.__cra2) { const r0 = rendu.render.bind(rendu); rendu.__cra2 = true; rendu.render = (s_, c_) => { const P2 = typeof paysanMesh !== 'undefined' && paysanMesh; if (G && P2 && G.parent) { window.__suivi(G, P2); G.updateMatrixWorld(true); } return r0(s_, c_); }; }  /* (06/12/2026, comme pour le Iop : recale juste avant chaque rendu, il etait dessine une image en retard sur la camera, d'ou une course saccadee) */
    const u = P.userData, c = typeof combat !== 'undefined' ? combat : null, combatActif = opt.local ? !!(c && !c.fin) : !!opt.enCombat();
    if (opt.local && !combatActif && S_ && S_.perso && classeDe() !== 'cra' && typeof changerClasseTest === 'function') { try { changerClasseTest('cra'); } catch (e) { /* rien */ } } /* (apres un essai du Iop, la ferme d'essai redevient Cra) */
    const cible = opt.local ? (combatActif && c.cible && c.cible.etat === 'actif') : false;   /* (un coequipier : pas de visee sur la cible de celui qui regarde) */
    if (opt.local ? (window.persoAuSol && persoAuSol(P)) : opt.aTerre()) { /* (a terre : il tombe et reste au sol, 12/12/2026) */
      if (etat !== 'mort_1') { etat = null; jouer('mort_1', 0.15, 1); const am = an.A.mort_1; if (am) { am.setLoop(T.LoopOnce, 1); am.clampWhenFinished = true; } etat = 'mort_1'; }
      sortiJusque = 0; an.mixer.update(dt); if (JAM) JAM.relais(null, null); if (window.capesSquelette) capesSquelette.ressorts(G, dt); corde(); return; }
    if (combatActif && !enCombat) { enCombat = true; sortiJusque = now + 900; jouer('sortir_1', 0.15, 1.4); }
    if (!combatActif && enCombat) { enCombat = false; jouer('ranger_1', 0.15, 1.4); sortiJusque = now + 800; }
    const a = u.attaque && u.attaque.classe === 'cra' ? u.attaque : null;
    if (a && a !== attaqueVue) { attaqueVue = a; const D = an.A.tir_1.getClip().duration; etat = null; jouer('tir_1', 0.08, D / Math.max(0.25, (a.d || 0.5) * 1.05)); sortiJusque = now + (a.d || 0.5) * 1000; }
    if (u.tirPercant) { if (etat !== 'vise_1') jouer('vise_1', 0.12, 1); sortiJusque = now + 150; }
    const loco = vit > 3.4 ? 'course_1' : 'marche_1', locoV = loco === 'course_1' ? Math.max(0.7, vit / ALLURE_PERSOS.course) : Math.max(0.6, vit / ALLURE_PERSOS.marche);   /* (jamais viseMarche_1 pour les jambes : elles y sont figees) */
    if (now < sortiJusque) { an.mixer.update(dt); if (JAM) JAM.maj(dt, loco, locoV, vit > 0.4 && !u.tirPercant); if (window.capesSquelette) capesSquelette.ressorts(G, dt); corde(); return; }  /* (pendant un tir, les jambes marchent si le perso avance, 12/12/2026) */
    if (vit > 0.4) {
      if (cible) jouer('viseMarche_1', 0.2, Math.max(0.6, vit / ALLURE_PERSOS.marche), true);
      else if ((etat === 'course_1') ? vit > 3.0 : vit > 3.9) jouer('course_1', 0.2, Math.max(0.7, vit / ALLURE_PERSOS.course), true);  /* (une marge entre marche et course, 06/12/2026) */
      else jouer('marche_1', 0.2, Math.max(0.6, vit / ALLURE_PERSOS.marche), true);
    } else if (cible) jouer('vise_1', 0.25, 1);
    else jouer(an.A.reposH_1 && !enCombat ? 'reposH_1' : 'repos_1', 0.12, 1, true);   /* (hors combat, debout comme les autres, 14/12/2026 ; en combat, sa garde d'archer) */
    const viseEnMarche = etat === 'viseMarche_1';   /* (12/12/2026, « le Cra en combat, les jambes bougent plus, il levite en se deplacant », Mathieu : la marche en visant
       (viseMarche_1) a les jambes figees, la cuisse ne bouge pas d'un degre ; le haut du corps vise, les jambes marchent ou courent par-dessous) */
    if (JAM && JAM.poids() > 0 && !viseEnMarche) JAM.relais(etat, an.A[etat]);
    an.mixer.update(dt); if (JAM && viseEnMarche) JAM.maj(dt, loco, locoV, true); if (window.capesSquelette) capesSquelette.ressorts(G, dt); corde();
  }
  const corde = () => { if (!window.cordeArc) return; const t = etat === 'tir_1' && an.A.tir_1, d = t && t.getClip().duration; cordeArc.maj(G, /^(tir|vise)/.test(etat || '') && !(t && t.time < d * 0.45)); };   /* (24/12/2026 : au debut du tir, la main est encore basse ou va au carquois ; la corde partait deja a ses doigts, a travers le corps) */
  return (async () => {
    const COULEURS = opt.local ? ((typeof S_ !== 'undefined' && S_ && S_.perso && S_.perso.couleurs) || null) : (opt.couleurs ? opt.couleurs() : null);   /* (les couleurs choisies a la creation : les siennes, ou celles du coequipier) */
    for (let k = 0; k < 600 && !(((!opt.local && typeof ILE_TARD !== 'undefined' && ILE_TARD) || (typeof paysanMesh !== 'undefined' && paysanMesh)) && typeof chargerSquelette === 'function' && typeof scene !== 'undefined'); k++) await att(200);
    const COULS = (window.__coulsRefaits = window.__coulsRefaits || {}), COUL = COULS[NOM] || (COULS[NOM] = {}); if (!COUL.__lu) { const brut = await new Promise((ok, ko) => chargeur.load(URL_GLB + '?v=' + VERSION_MODELES, ok, undefined, ko));   /* (16/12/2026, le temps de chargement : la meme adresse que chargerSquelette juste apres, le navigateur ne le telecharge plus qu'une fois et le garde) */
    brut.scene.traverse((o) => { if (o.isMesh && o.material && !o.material.map && o.material.color) COUL[o.name] = o.material.color.clone().convertLinearToSRGB(); }); COUL.__lu = true; if (!/[?&]corpspartage=0/.test(location.search)) window.corpsLu = { url: URL_GLB, gl: brut }; }   /* (chargerSquelette, juste apres, prend ce corps au lieu de le relire, 22c-squelettes.js, 27/12/2026) */   /* (lues une fois par modele : un coequipier de meme classe ne relit pas le fichier) */
    await chargerSquelette(NOM, URL_GLB, FEMME ? 1.6 : 1.68); G = clonerSquelette(NOM); if (window.csVariante) await csVariante(NOM, G, COULEURS); an = G.userData.anim;
    const v = new T.Vector3(), statiques = [];
    G.traverse((o) => { if (!o.isMesh) return;
      if (o.isSkinnedMesh && o.name !== 'contour') { const map = o.material.map || null, col = map ? new T.Color('#ffffff') : (COUL[o.name] || new T.Color('#888')); if (map) { map.encoding = T.LinearEncoding; map.needsUpdate = true; } o.material = matiereB(new T.MeshToonMaterial({ color: col, map, gradientMap: grad, skinning: true, side: T.DoubleSide }), R); }
      else if (o.isSkinnedMesh && o.name === 'contour') o.material = contourB(R.ep / 0.5, true, R.contour), o.visible = window.PERSO_SANS_CONTOUR === false; /* (07/12/2026 : plus de contour sur les persos refaits, Mathieu) */
      else if (o.name !== 'contour-b') statiques.push(o); });
    statiques.forEach((o) => { const col = o.material.color ? o.material.color.clone().convertLinearToSRGB() : new T.Color('#888'); o.material = matiereB(new T.MeshToonMaterial({ color: col, gradientMap: grad, side: T.DoubleSide }), R); if (window.PERSO_SANS_CONTOUR !== false) return; const k = new T.Mesh(o.geometry, contourB(R.ep / o.getWorldScale(v).x / 0.5, false, R.contour)); k.name = 'contour-b'; o.add(k); });
    G.traverse((o) => { o.raycast = () => {}; });
    if (window.couleursPerso && COULEURS) couleursPerso.habiller(G, NOM, COULEURS);   /* (les couleurs choisies a la creation, 29zzx-couleurs-perso.js, 14/12/2026) */ /* (on clique a travers lui, comme sur le perso) */
    if (opt.local || !window.cordeArc) await new Promise((ok) => { const s2 = document.createElement('script'); s2.src = 'traces/perso-v2/corde-arc.js?v=' + Date.now(); s2.onload = ok; s2.onerror = ok; document.head.appendChild(s2); });
    if (window.cordeArc) cordeArc.preparer(G, scene); /* (la corde qui suit la main et la fleche encochee) */
    if (!(opt.local && window.persoJsPris && await persoJsPris('capes-squelette.js') && window.capesSquelette) && (opt.local || !window.capesSquelette)) await new Promise((ok) => { const s3 = document.createElement('script'); s3.src = 'traces/perso-v2/capes-squelette.js?v=' + Date.now(); s3.onload = ok; s3.onerror = ok; document.head.appendChild(s3); });
    if (!(opt.local && window.persoJsPris && await persoJsPris('coiffes-squelette.js') && window.coiffesSquelette) && (opt.local || !window.coiffesSquelette)) await new Promise((ok) => { const s4 = document.createElement('script'); s4.src = 'traces/perso-v2/coiffes-squelette.js?v=' + Date.now(); s4.onload = ok; s4.onerror = ok; document.head.appendChild(s4); }); /* (la coiffe des persos a squelette, 08/12/2026) */ /* (la cape des persos a squelette, 06/12/2026) */
    if (opt.local || !window.jambesEnMarche) await new Promise((ok) => { const s5 = document.createElement('script'); s5.src = 'traces/perso-v2/jambes-en-marche.js?v=' + Date.now(); s5.onload = ok; s5.onerror = ok; document.head.appendChild(s5); }); JAM = window.jambesEnMarche ? jambesEnMarche(G, an) : null; G.userData.jam = JAM; /* (les jambes marchent pendant un tir, 12/12/2026) */
    /* L'ATTENTE DROITE (14/12/2026, « le Cra faudrait le redresser, il est tout le temps dos courbe ; a l'arret, dans le profil, le launcher, qu'il soit droit
       comme les autres », Mathieu) : il n'a que sa garde d'archer (repos_1) ; l'attente hors combat du Iop (de la Iopette pour la Cra), reposH_1, rejouee sur son
       squelette (memes os, rotations seules : outils/extraire-anim-glb.py), sert a l'arret hors combat et aux photos (fiche, cartes « Tes parties ») */
    try { const rq = await fetch('assets/modeles/essais/persos/' + NOM + '-reposH.json?v=20261214a'); if (rq.ok) { const clip = T.AnimationClip.parse(await rq.json());
      if (!G.userData.clips.some((c) => c.name === 'reposH_1')) G.userData.clips.push(clip); an.A.reposH_1 = an.mixer.clipAction(G.userData.clips.find((c) => c.name === 'reposH_1')); } } catch (e) { /* rien : sa garde d'archer */ }
    G.userData.nomSq = NOM; if (opt.local) window.CRA2 = G; else { G.userData.coequipier = true; G.userData.anim = null; } jouer(an.A.reposH_1 ? 'reposH_1' : 'repos_1', 0, 1, true); requestAnimationFrame(image);
    if (opt.local && !window.ESSAI_Q) try { toast('Essai : le Cra elfe a squelette joue a ta place (rien n est sauvegarde).'); } catch (e) { /* rien */ }
    return { G, fin: () => { fini = true; if (G && G.parent) G.parent.remove(G); const C = G && G.userData.corde; if (C) { C.brins.forEach((k) => { if (k.parent) k.parent.remove(k); }); if (C.F.parent) C.F.parent.remove(C.F); } } };   /* (un coequipier qui s'en va : son perso quitte la scene, la corde et la fleche du Cra aussi ; les formes sont partagees, rien n'est libere) */
  })(); };
  window.FABRIQUES_REFAITS = window.FABRIQUES_REFAITS || {}; window.FABRIQUES_REFAITS.cra = fabrique;
  if (!SEUL) fabrique({ local: true }).catch((e) => console.error('essai squelette', e));
})();
