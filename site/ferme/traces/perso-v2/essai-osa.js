/* (14/12/2026, « pour l'osa on peut refaire son bouftou ? », Mathieu) : le Bouftou invoque refait d'apres son dessin (bouftou-osa.js), avec l'Osamodas refait */
if (!window.__bouftouOsa) { window.__bouftouOsa = true; const sb = document.createElement('script'); sb.src = 'traces/perso-v2/bouftou-osa.js?v=' + Date.now(); document.head.appendChild(sb); }
/* (13/12/2026, « les deplacements pas tres naturels, on dirait qu'on est en x0,7, un peu au ralenti par rapport a la vitesse reelle », Mathieu) : les animations
   de marche et de course jouaient a vit / 5,2 et vit / 2,2 ; elles vont 1,4 fois plus vite (vit / 3,7 et vit / 1,57). window.ALLURE_PERSOS pour les essais */
window.ALLURE_PERSOS = window.ALLURE_PERSOS || { course: 3.7, marche: 1.57 };
window.__suivi = window.__suivi || ((G, P) => { /* (10/12/2026, « il sautille sur place a la course, saccade » : le jeu deplace le perso par a-coups, pas a chaque image ; le modele suit sa position et son orientation avec un lissage court (environ 45 ms de retard), un saut de plus d'une case est suivi tout de suite) */
  const S = window.__suiviEtat = window.__suiviEtat || { p: null, r: 0, t: performance.now() }, now = performance.now(), dt = Math.min(0.1, (now - S.t) / 1000); S.t = now;
  if (!S.p || S.p.distanceTo(P.position) > 1.5) { S.p = P.position.clone(); S.r = P.rotation.y; }
  else { S.p.lerp(P.position, 1 - Math.exp(-dt * 22)); let dr = P.rotation.y - S.r; dr = Math.atan2(Math.sin(dr), Math.cos(dr)); S.r += dr * (1 - Math.exp(-dt * 16)); }
  G.position.copy(S.p); G.rotation.y = S.r; });
/* ESSAI DE L'OSAMODAS A SQUELETTE A LA PLACE DU PERSO (10/12/2026, « faut voir en vrai a quoi ca ressemble », Mathieu ; copie de essai-iop.js)
   En local seulement : jeu.html?test=1&osa2=1. Comme l'essai du Cra (essai-squelette.js) : le perso du jeu travaille, invisible, et le Iop a squelette
   se cale sur lui a chaque image. La ferme d'essai passe en Iop (changerClasseTest) pour qu'il se batte a l'epee.
   Hors combat : epee dans le dos, mains vides (attente, marche, course). Debut de combat : il la sort par-dessus l'epaule ; en combat : garde, marche,
   course epee en main, un coup a chaque attaque (trois gestes a la suite), coup tournoyant, Bond (en l'air), Tempete de lames (il tourne) ; fin de
   combat : il la range. Rien n'est sauvegarde en ligne ; la cape et la coiffe portees sont celles de l equipement (capes-squelette.js, coiffes-squelette.js). */
(() => {
  /* LA FABRIQUE (16/12/2026, « a la sortie tout devra etre comme sur ma partie admin », Mathieu : les coequipiers du labo a plusieurs en perso refait) : ce fichier
     fait un perso refait qui suit un perso du jeu : le sien (opt.local, comme avant, rien ne change) ou l'avatar d'un coequipier (29zr, branche dans 29zzw a la
     sortie de la 1.6.0, comme le raton du Roublard, essai-raton.js). Charge avec data-fabrique, il ne fait que ranger sa fabrique dans FABRIQUES_REFAITS.
     opt : { local, femme, cible() le perso suivi, etat() sa tenue (perso, equip), couleurs(), enCombat(), aTerre() }. Le perso d'un coequipier n'a pas
     userData.anim (les recherches du sien, 29zzw, 29zzx, essai-commun.js, l'ignorent) et porte userData.coequipier. */
  const SEUL = !!(document.currentScript && document.currentScript.dataset && document.currentScript.dataset.fabrique);
  const fabrique = (opt) => {
  const FEMME = opt.local ? /[?&]osa2=f/i.test(window.ESSAI_Q || location.search) : !!opt.femme, NOM = FEMME ? 'osaF' : 'osa', URL_GLB = 'assets/modeles/essais/persos/' + NOM + '-anime.glb', HAUT = FEMME ? 1.5 : 1.6; /* (?osa2=f : l'Osamodas femme, 10/12/2026) */
  const SANS_CONTOUR = window.PERSO_SANS_CONTOUR !== false; /* (10/12/2026 : sans contour, ombre douce : le rendu D de l'essai du 10/12) */ /* (07/12/2026, « je prefere sans les contours noirs partout en vrai », Mathieu : les persos refaits n'ont plus de contour ; window.PERSO_SANS_CONTOUR = false pour les remettre) */
  const R = { ombre: { value: new T.Vector3(0.78, 0.77, 0.83) }, dir: RENDU_B.dir, cle: 'osa-v2', lisse: [-0.12, 0.32], contour: '#3b2a1c', ep: 0.0045 };
  const att = (ms) => new Promise((r) => setTimeout(r, ms));
  let G = null, an = null, etat = null, p0 = null, vit = 0, tAvant = performance.now(), attaqueVue = null, enCombat = false, occupeJusque = 0, bascule = null, kCoup = 0;
  let EM = null, ED = null, JAM = null;
  const epee = (main) => { if (EM) EM.visible = main; if (ED) ED.visible = !main; };
  function jouer(nom, fondu, vitesse, boucle) {
    if (etat === nom && !boucle) { const a = an.A[nom]; if (a && vitesse) a.timeScale = vitesse; return null; }
    if (etat === nom && boucle) return null;
    etat = nom; const a = jouerAnim(an, nom, fondu == null ? 0.2 : fondu); if (!a) return null;
    if (boucle) { a.setLoop(T.LoopRepeat, Infinity); a.clampWhenFinished = false; }
    if (vitesse) a.timeScale = vitesse; return a;
  }
  const duree = (nom) => (an.A[nom] ? an.A[nom].getClip().duration : 1);
  function geste(nom, vitesse, fondu) { etat = null; jouer(nom, fondu == null ? 0.08 : fondu, vitesse); occupeJusque = performance.now() + duree(nom) / vitesse * 1000 * 0.92; }
  let fini = false, dp = 0, FOUET = null; const avecEtat = (f) => { if (opt.local) return f(); const s0 = S_; S_ = opt.etat(); try { return f(); } finally { S_ = s0; } };   /* (la coiffe et la cape d'un coequipier : sa tenue a lui) */
  function image() {
    if (fini) return; requestAnimationFrame(image);
    const now = performance.now(); if (persoAttend(tAvant)) return; const dt = Math.min(0.1, (now - tAvant) / 1000); tAvant = now;
    const P = opt.local ? (typeof paysanMesh !== 'undefined' && paysanMesh) : opt.cible(); if (!G || !P) return; if (!opt.local && FOUET) { P.userData.fouetMain = true; P.userData.boutFouet = FOUET; }   /* (le coup de fouet rejoue part de son fouet) */ avecEtat(() => { if (window.capesSquelette) try { capesSquelette.maj(G); } catch (e) { console.warn('cape', e); } if (window.coiffesSquelette) try { coiffesSquelette.maj(G); } catch (e) { console.warn('coiffe', e); } }); /* (la coiffe portee, ajustee une fois dans Blender, 08/12/2026 : coiffes-squelette.js) */ /* (la cape portee, faite une fois dans Blender, 07/12/2026 : capes-squelette.js) */
    if (P.visible) P.visible = false; /* (le perso du jeu travaille, invisible) */
    if (G.parent !== scene) scene.add(G);
    const p = P.position; if (!p0) p0 = p.clone(); const d = Math.hypot(p.x - p0.x, p.z - p0.z); p0.copy(p);
    if (d > 1e-4) { dp = now; if (opt.local) window.__dp = now; } const arret = now - (opt.local ? (window.__dp || 0) : dp) > 130, cibleV = arret ? 0 : (dt > 0 ? d / dt : 0); vit += (cibleV - vit) * Math.min(1, dt * (cibleV < vit ? 16 : 2.5)); if (arret) vit = 0; /* (10/12/2026, « quand il s'arrete il continue les pieds en ralenti environ 1 s » : la vitesse retombait doucement, la foulee ralentissait ; apres 0,13 s sans avancer, vitesse nulle d'un coup, et la vitesse baisse vite si elle baisse) */  /* (lissee plus fort : le jeu ne deplace pas le perso a chaque image, la vitesse mesuree sautait) */
    G.position.copy(p); G.rotation.y = P.rotation.y; if (!opt.local && opt.aTerre()) G.position.y -= 0.25;   /* (un coequipier a terre : son avatar est souleve et couche, 29zr) */
    if (opt.local && !rendu.__iop2) { const r0 = rendu.render.bind(rendu); rendu.__iop2 = true; rendu.render = (s_, c_) => { const P2 = typeof paysanMesh !== 'undefined' && paysanMesh; if (G && P2 && G.parent) { window.__suivi(G, P2); G.updateMatrixWorld(true); } return r0(s_, c_); }; }  /* (06/12/2026, « il court de maniere saccadee », Mathieu : la boucle de l'essai passait avant celle du jeu, le Iop etait dessine une image en retard sur la camera qui suit le perso ; il est recale juste avant chaque rendu) */
    const u = P.userData, c = typeof combat !== 'undefined' ? combat : null, combatActif = opt.local ? !!(c && !c.fin) : !!opt.enCombat();
    if (opt.local ? (window.persoAuSol && persoAuSol(P)) : opt.aTerre()) { /* (a terre : il tombe et reste au sol, 12/12/2026) */
      if (etat !== 'mort_1') { etat = null; const am = jouer('mort_1', 0.15, 1); if (am) { am.setLoop(T.LoopOnce, 1); am.clampWhenFinished = true; } etat = 'mort_1'; epee(true); bascule = null; }
      occupeJusque = 0; an.mixer.update(dt); if (JAM) JAM.relais(null, null); if (window.capesSquelette) capesSquelette.ressorts(G, dt); return; }
    if (opt.local && !combatActif && S_ && S_.perso && classeDe() !== 'osa' && typeof changerClasseTest === 'function') { try { changerClasseTest('osa'); } catch (e) { /* rien */ } } /* (la partie chargee, elle passe en Iop) */
    if (bascule && now >= bascule.t) { epee(bascule.main); bascule = null; }
    if (combatActif && !enCombat) { enCombat = true; geste('sortir_1', 1.35, 0.15); bascule = { t: now + duree('sortir_1') / 1.35 * 1000 * 0.45, main: true }; }
    if (!combatActif && enCombat) { enCombat = false; geste('ranger_1', 1.35, 0.15); bascule = { t: now + duree('ranger_1') / 1.35 * 1000 * 0.55, main: false }; }
    const a = u.attaque && u.attaque.classe === 'osa' ? u.attaque : null;
    if (u.enVol) { if (etat !== 'bond_1') { etat = null; jouer('bond_1', 0.08, 1.25); } occupeJusque = now + 120; epee(true); bascule = null; }
    else if (u.tempete) { jouer('invocation_1', 0.1, 1.2, true); occupeJusque = now + 120; epee(true); bascule = null; }
    else if (a && a !== attaqueVue) {
      attaqueVue = a; epee(true); bascule = null;
      if (a.tour) geste('coup_3', 1.2);
      else { kCoup = kCoup % 3 + 1; const nom = 'coup_' + kCoup, D = duree(nom); geste(nom, D / Math.max(0.3, (a.d || 0.55) * 1.05)); }
    }
    const court0 = vit > 3.4, loco = enCombat ? (court0 ? 'course_1' : 'marche_1') : (court0 ? 'courseH_1' : 'marcheH_1'), locoV = court0 ? Math.max(0.7, vit / ALLURE_PERSOS.course) : Math.max(0.6, vit / ALLURE_PERSOS.marche);
    if (now < occupeJusque) { an.mixer.update(dt); if (JAM) JAM.maj(dt, loco, locoV, vit > 0.5 && !u.enVol && !u.tempete); if (window.capesSquelette) capesSquelette.ressorts(G, dt); return; }  /* (pendant un coup, les jambes marchent si le perso avance, 12/12/2026) */
    if (etat && /^(marche|course)/.test(etat) ? vit > 0.25 : vit > 0.5) {
      const court = (etat === 'course_1' || etat === 'courseH_1') ? vit > 3.0 : vit > 3.9;  /* (une marge : il ne bascule plus sans arret entre marche et course autour du seuil) */
      if (court) jouer(enCombat ? 'course_1' : 'courseH_1', 0.2, Math.max(0.7, vit / ALLURE_PERSOS.course), true);
      else jouer(enCombat ? 'marche_1' : 'marcheH_1', 0.2, Math.max(0.6, vit / ALLURE_PERSOS.marche), true);
      if (etat === 'course_1' || etat === 'courseH_1') an.A[etat].timeScale = Math.max(0.7, vit / ALLURE_PERSOS.course); else if (an.A[etat]) an.A[etat].timeScale = Math.max(0.6, vit / ALLURE_PERSOS.marche);
    } else jouer(enCombat ? 'repos_1' : 'reposH_1', 0.12, 1, true);
    if (JAM && JAM.poids() > 0) JAM.relais(etat, an.A[etat]);
    an.mixer.update(dt); if (window.capesSquelette) capesSquelette.ressorts(G, dt);
  }
  return (async () => {
    const COULEURS = opt.local ? ((typeof S_ !== 'undefined' && S_ && S_.perso && S_.perso.couleurs) || null) : (opt.couleurs ? opt.couleurs() : null);   /* (les couleurs choisies a la creation : les siennes, ou celles du coequipier) */
    for (let k = 0; k < 600 && !(((!opt.local && typeof ILE_TARD !== 'undefined' && ILE_TARD) || (typeof paysanMesh !== 'undefined' && paysanMesh)) && typeof chargerSquelette === 'function' && typeof scene !== 'undefined'); k++) await att(200);
    const COULS = (window.__coulsRefaits = window.__coulsRefaits || {}), COUL = COULS[NOM] || (COULS[NOM] = {}); if (!COUL.__lu) { const brut = await new Promise((ok, ko) => chargeur.load(URL_GLB + '?v=' + VERSION_MODELES, ok, undefined, ko));   /* (16/12/2026, le temps de chargement : la meme adresse que chargerSquelette juste apres, le navigateur ne le telecharge plus qu'une fois et le garde) */
    brut.scene.traverse((o) => { if (o.isMesh && o.material && !o.material.map && o.material.color) COUL[o.name] = o.material.color.clone().convertLinearToSRGB(); }); COUL.__lu = true; if (!/[?&]corpspartage=0/.test(location.search)) window.corpsLu = { url: URL_GLB, gl: brut }; }   /* (chargerSquelette, juste apres, prend ce corps au lieu de le relire, 22c-squelettes.js, 27/12/2026) */   /* (lues une fois par modele : un coequipier de meme classe ne relit pas le fichier) */
    await chargerSquelette(NOM, URL_GLB, HAUT); G = clonerSquelette(NOM); if (window.csVariante) await csVariante(NOM, G, COULEURS); an = G.userData.anim; if (opt.local || !window.lisserNormales) await new Promise((ok) => { const s3 = document.createElement('script'); s3.src = 'traces/perso-v2/normales-lissees.js?v=' + Date.now(); s3.onload = ok; s3.onerror = ok; document.head.appendChild(s3); }); G.traverse((o) => { if (o.isSkinnedMesh && o.name !== 'contour' && window.lisserNormales) lisserNormales(o.geometry, 0.022, 0.09, 0.6); }); /* (06/12/2026 : eclairage et contour sur des normales lissees, la forme ne bouge pas) */
    const v = new T.Vector3(), statiques = [];
    G.traverse((o) => { if (!o.isMesh) return;
      if (o.isSkinnedMesh && o.name !== 'contour') { const map = o.material.map || null, col = map ? new T.Color('#ffffff') : (COUL[o.name] || new T.Color('#888')); if (map) { map.encoding = T.LinearEncoding; map.needsUpdate = true; } o.material = matiereB(new T.MeshToonMaterial({ color: col, map, gradientMap: grad, skinning: true, side: T.DoubleSide }), R); }  /* (FrontSide, 06/12/2026 : DoubleSide montrait l'envers des fentes du modele Tripo, une entaille sombre sur l'epauliere) */
      else if (o.isSkinnedMesh && o.name === 'contour') o.material = window.contourProfond ? contourProfond(R.ep / 0.5, 0.05, R.contour) : contourB(R.ep / 0.5, true, R.contour), o.visible = !SANS_CONTOUR;  /* (contour recule de 5 cm (3 et 8 essayes : 8 efface des traits des meches) : plus de traits noirs ou deux surfaces se chevauchent, 06/12/2026) */
      else if (o.name !== 'contour-b') statiques.push(o); });
    statiques.forEach((o) => { const col = o.material.color ? o.material.color.clone().convertLinearToSRGB() : new T.Color('#888'); o.material = matiereB(new T.MeshToonMaterial({ color: col, gradientMap: grad, side: T.DoubleSide }), R); if (SANS_CONTOUR) return; const k = new T.Mesh(o.geometry, contourB(R.ep / o.getWorldScale(v).x / 0.5, false, R.contour)); k.name = 'contour-b'; o.add(k); });
    G.traverse((o) => { o.raycast = () => {}; });
    if (window.couleursPerso && COULEURS) couleursPerso.habiller(G, (FEMME ? 'osaF' : 'osa'), COULEURS);   /* (les couleurs choisies a la creation, 29zzx-couleurs-perso.js, 14/12/2026) */
    EM = G.getObjectByName(FEMME ? 'fouet-osaF' : 'fouet-osa'); ED = G.getObjectByName(FEMME ? 'fouet-osaF-hanche' : 'fouet-osa-hanche'); epee(false);
    if (opt.local || !window.jambesEnMarche) await new Promise((ok) => { const s5 = document.createElement('script'); s5.src = 'traces/perso-v2/jambes-en-marche.js?v=' + Date.now(); s5.onload = ok; s5.onerror = ok; document.head.appendChild(s5); }); JAM = window.jambesEnMarche ? jambesEnMarche(G, an) : null; G.userData.jam = JAM; /* (les jambes marchent pendant un coup, 12/12/2026) */
    if (!(opt.local && window.persoJsPris && await persoJsPris('capes-squelette.js') && window.capesSquelette) && (opt.local || !window.capesSquelette)) await new Promise((ok) => { const s3 = document.createElement('script'); s3.src = 'traces/perso-v2/capes-squelette.js?v=' + Date.now(); s3.onload = ok; s3.onerror = ok; document.head.appendChild(s3); }); /* (la cape des persos a squelette, comme le Iop et le Cra, 11/12/2026) */
    if (!(opt.local && window.persoJsPris && await persoJsPris('coiffes-squelette.js') && window.coiffesSquelette) && (opt.local || !window.coiffesSquelette)) await new Promise((ok) => { const s4 = document.createElement('script'); s4.src = 'traces/perso-v2/coiffes-squelette.js?v=' + Date.now(); s4.onload = ok; s4.onerror = ok; document.head.appendChild(s4); }); /* (la coiffe des persos a squelette, 11/12/2026) */
    G.userData.nomSq = FEMME ? 'osaF' : 'osa'; /* (les capes : capes-osa.glb et capes-osaF.glb, 11/12/2026) */ { const w1 = (G.getObjectByName('mixamorigWhip1') || G.getObjectByName('mixamorig:Whip1')); if (w1) { FOUET = w1; if (opt.local) { paysanMesh.userData.fouetMain = true; paysanMesh.userData.boutFouet = w1; } } } /* (le coup de fouet part du haut du manche, pas du ventre) */ if (opt.local) window.OSA2 = G; else { G.userData.coequipier = true; G.userData.anim = null; } jouer('reposH_1', 0, 1, true); requestAnimationFrame(image);
    if (opt.local && !window.ESSAI_Q) try { toast('Essai : Osamodas a squelette joue a ta place (rien n est sauvegarde en ligne).'); } catch (e) { /* rien */ }
    return { G, fin: () => { fini = true; if (G && G.parent) G.parent.remove(G); const C = G && G.userData.corde; if (C) { C.brins.forEach((k) => { if (k.parent) k.parent.remove(k); }); if (C.F.parent) C.F.parent.remove(C.F); } } };   /* (un coequipier qui s'en va : son perso quitte la scene, la corde et la fleche du Cra aussi ; les formes sont partagees, rien n'est libere) */
  })(); };
  window.FABRIQUES_REFAITS = window.FABRIQUES_REFAITS || {}; window.FABRIQUES_REFAITS['osa'] = fabrique;
  if (!SEUL) fabrique({ local: true }).catch((e) => console.error('essai osa', e));
})();
